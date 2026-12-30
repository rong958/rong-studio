import json
import mimetypes
import os
import re
import shutil
import subprocess
import sys
import urllib.parse
import uuid
import webbrowser
from email.parser import BytesParser
from email.policy import default as email_default_policy
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict

from backend.ai_engine import generate_image_asset, generate_topic_script
from backend.ip_slicer import slice_sticker_sheet
from backend.db import (
    BASE_DIR,
    UPLOADS_DIR,
    create_topic,
    delete_topic,
    get_ip_profile,
    get_settings,
    get_topic,
    init_db,
    list_radar,
    list_topics,
    update_ip_profile,
    update_radar_status,
    update_settings,
    update_topic,
)
from backend.jianying_exporter import export_jianying_draft
from backend.radar import parse_manual_url, sync_all_radar

DOCS_DIR = BASE_DIR / "docs"
HOST = os.environ.get("RONG_STUDIO_HOST", "127.0.0.1")
PORT = int(os.environ.get("RONG_STUDIO_PORT", "8765"))


def _safe_filename(name: str, fallback_ext: str = ".bin") -> str:
    base = Path(name or f"file{fallback_ext}").name
    stem = re.sub(r"[^a-zA-Z0-9_\-\u4e00-\u9fff]+", "_", Path(base).stem)[:40] or "upload"
    ext = Path(base).suffix.lower() or fallback_ext
    if not re.match(r"^\.[a-z0-9]{1,8}$", ext):
        ext = fallback_ext
    return f"{stem}_{uuid.uuid4().hex[:6]}{ext}"


class RongStudioHandler(BaseHTTPRequestHandler):
    server_version = "RongStudio/1.0"

    def log_message(self, format: str, *args: Any) -> None:
        sys.stderr.write(f"[Rong Studio] {self.address_string()} - {format % args}\n")

    def _send_json(self, data: Any, status: int = 200) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, path: Path) -> None:
        if not path.exists() or not path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return
        ctype, _ = mimetypes.guess_type(str(path))
        if not ctype:
            ctype = "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
            ctype = f"{ctype}; charset=utf-8"
        raw = path.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(raw)

    def _read_json_body(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/api/health":
            settings = get_settings()
            agy_available = bool(shutil.which("agy") or shutil.which("agy.cmd"))
            self._send_json(
                {
                    "ok": True,
                    "app": "Rong Studio V1",
                    "mode": "local",
                    "agy_available": agy_available,
                    "ai_mode": settings.get("ai_mode", "agy"),
                    "image_engine": settings.get("image_engine", "nanobanana"),
                }
            )
            return

        if path == "/api/settings":
            s = get_settings()
            # Mask api key slightly? Keep raw on localhost so user can edit cleanly
            self._send_json(s)
            return

        if path == "/api/radar":
            source = qs.get("source", ["ALL"])[0]
            q = qs.get("q", [""])[0]
            self._send_json({"items": list_radar(source=source, query=q)})
            return

        if path == "/api/topics":
            status = qs.get("status", ["ALL"])[0]
            self._send_json({"items": list_topics(status=status)})
            return

        if path.startswith("/api/topics/"):
            topic_id = path.split("/api/topics/", 1)[1].strip("/")
            t = get_topic(topic_id)
            if not t:
                self._send_json({"error": "找不到選題"}, 404)
            else:
                self._send_json(t)
            return

        if path == "/api/ip":
            self._send_json(get_ip_profile())
            return

        if path.startswith("/uploads/"):
            rel = urllib.parse.unquote(path[len("/uploads/") :]).lstrip("/\\")
            target = (UPLOADS_DIR / rel).resolve()
            if UPLOADS_DIR.resolve() not in target.parents:
                self.send_error(HTTPStatus.FORBIDDEN, "Forbidden")
                return
            self._send_file(target)
            return

        # Serve static frontend from docs/
        rel_static = "index.html" if path in ("/", "") else path.lstrip("/")
        static_file = (DOCS_DIR / rel_static).resolve()
        if DOCS_DIR.resolve() not in static_file.parents and static_file != DOCS_DIR.resolve():
            self.send_error(HTTPStatus.FORBIDDEN, "Forbidden")
            return
        if not static_file.exists():
            static_file = DOCS_DIR / "index.html"
        self._send_file(static_file)

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        try:
            if path == "/api/radar/sync":
                res = sync_all_radar()
                self._send_json(res)
                return

            if path == "/api/radar/manual":
                body = self._read_json_body()
                url = body.get("url", "").strip()
                if not url:
                    self._send_json({"error": "請貼上有效網址"}, 400)
                    return
                item = parse_manual_url(url, body.get("title", ""), body.get("note", ""))
                self._send_json({"ok": True, "item": item})
                return

            if path == "/api/topics":
                body = self._read_json_body()
                created = create_topic(body)
                self._send_json(created, 201)
                return

            if path.startswith("/api/topics/") and path.endswith("/generate-script"):
                topic_id = path[len("/api/topics/") : -len("/generate-script")].strip("/")
                topic = get_topic(topic_id)
                if not topic:
                    self._send_json({"error": "找不到選題"}, 404)
                    return
                body = self._read_json_body()
                action = body.get("action", "full")
                res = generate_topic_script(topic, action=action)
                updates: Dict[str, Any] = {"ai_engine_used": res.get("engine", "")}
                if "script" in res:
                    updates["script"] = res["script"]
                if "title_candidates" in res:
                    updates["title_candidates"] = res["title_candidates"]
                if "cover_text" in res:
                    updates["cover_text"] = res["cover_text"]
                if "shots" in res:
                    updates["shots"] = res["shots"]
                if action == "full":
                    updates["status"] = "script_ready"
                updated = update_topic(topic_id, updates)
                self._send_json({"topic": updated, "engine": res.get("engine"), "warning": res.get("warning", "")})
                return

            if path.startswith("/api/topics/") and path.endswith("/export-jianying"):
                topic_id = path[len("/api/topics/") : -len("/export-jianying")].strip("/")
                topic = get_topic(topic_id)
                if not topic:
                    self._send_json({"error": "找不到選題"}, 404)
                    return
                body = self._read_json_body()
                result = export_jianying_draft(
                    topic,
                    editor=body.get("editor", "jianying"),
                    aspect_ratio=body.get("aspect_ratio", "9:16"),
                    include_ip_stickers=bool(body.get("include_ip_stickers", True)),
                )
                update_topic(topic_id, {"status": "draft_exported", "last_export_path": result["draft_path"]})
                self._send_json(result)
                return

            if path == "/api/images/generate":
                body = self._read_json_body()
                res = generate_image_asset(
                    prompt=body.get("prompt", ""),
                    engine=body.get("engine", "nanobanana"),
                    use_ip_character=bool(body.get("use_ip_character", True)),
                    emotion=body.get("emotion", "explain"),
                    aspect_ratio=body.get("aspect_ratio", "16:9"),
                    save_kind=body.get("save_kind", "images"),
                )
                self._send_json(res)
                return

            if path == "/api/upload":
                self._handle_upload()
                return

            if path == "/api/ip/slice-sheet":
                self._handle_slice_sheet()
                return

            if path == "/api/open-folder":
                body = self._read_json_body()
                folder = body.get("path", "").strip()
                if folder and Path(folder).exists():
                    if sys.platform == "win32":
                        os.startfile(folder)  # type: ignore
                    elif sys.platform == "darwin":
                        subprocess.Popen(["open", folder])
                    else:
                        subprocess.Popen(["xdg-open", folder])
                    self._send_json({"ok": True})
                else:
                    self._send_json({"error": "資料夾不存在"}, 404)
                return

            self._send_json({"error": "Unknown POST endpoint"}, 404)
        except Exception as e:
            self._send_json({"error": str(e)}, 500)

    def do_PATCH(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        try:
            body = self._read_json_body()
            if path == "/api/settings":
                self._send_json(update_settings(body))
                return
            if path == "/api/ip":
                self._send_json(update_ip_profile(body))
                return
            if path.startswith("/api/radar/"):
                radar_id = path.split("/api/radar/", 1)[1].strip("/")
                res = update_radar_status(radar_id, body.get("status", "ignored"))
                self._send_json(res or {"error": "Not found"}, 200 if res else 404)
                return
            if path.startswith("/api/topics/"):
                topic_id = path.split("/api/topics/", 1)[1].strip("/")
                res = update_topic(topic_id, body)
                self._send_json(res or {"error": "Not found"}, 200 if res else 404)
                return
            self._send_json({"error": "Unknown PATCH endpoint"}, 404)
        except Exception as e:
            self._send_json({"error": str(e)}, 500)

    def do_DELETE(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        if path.startswith("/api/topics/"):
            topic_id = path.split("/api/topics/", 1)[1].strip("/")
            delete_topic(topic_id)
            self._send_json({"ok": True})
            return
        self._send_json({"error": "Unknown DELETE endpoint"}, 404)

    def _handle_upload(self) -> None:
        ctype = self.headers.get("Content-Type", "")
        if "multipart/form-data" not in ctype:
            self._send_json({"error": "需要 multipart/form-data 上傳"}, 400)
            return

        length = int(self.headers.get("Content-Length", "0") or "0")
        raw = self.rfile.read(length)
        header_bytes = f"Content-Type: {ctype}\r\nMIME-Version: 1.0\r\n\r\n".encode("utf-8")
        msg = BytesParser(policy=email_default_policy).parsebytes(header_bytes + raw)

        kind = "images"
        file_bytes = None
        orig_filename = "upload.bin"

        if msg.is_multipart():
            for part in msg.iter_parts():
                cd = part.get("Content-Disposition", "")
                name_match = re.search(r'name="([^"]+)"', cd)
                field_name = name_match.group(1) if name_match else ""
                if field_name == "kind":
                    kind = (part.get_content() or "images").strip()
                elif field_name == "file":
                    orig_filename = part.get_filename() or "upload.bin"
                    file_bytes = part.get_payload(decode=True)

        if kind not in ("audio", "video", "images", "ip"):
            kind = "images"
        if file_bytes is None:
            self._send_json({"error": "缺少 file 欄位"}, 400)
            return

        filename = _safe_filename(orig_filename)
        dest_dir = UPLOADS_DIR / kind
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest_path = dest_dir / filename
        dest_path.write_bytes(file_bytes)

        self._send_json(
            {
                "ok": True,
                "filename": filename,
                "kind": kind,
                "size": len(file_bytes),
                "relative_path": f"{kind}/{filename}",
                "file_url": f"/uploads/{kind}/{filename}",
            }
        )

    def _handle_slice_sheet(self) -> None:
        ctype = self.headers.get("Content-Type", "")
        if "multipart/form-data" not in ctype:
            self._send_json({"error": "需要 multipart/form-data 上傳 6 格合圖"}, 400)
            return

        length = int(self.headers.get("Content-Length", "0") or "0")
        raw = self.rfile.read(length)
        header_bytes = f"Content-Type: {ctype}\r\nMIME-Version: 1.0\r\n\r\n".encode("utf-8")
        msg = BytesParser(policy=email_default_policy).parsebytes(header_bytes + raw)

        file_bytes = None
        orig_filename = "sheet.png"
        layout = "auto"

        if msg.is_multipart():
            for part in msg.iter_parts():
                cd = part.get("Content-Disposition", "")
                name_match = re.search(r'name="([^"]+)"', cd)
                field_name = name_match.group(1) if name_match else ""
                if field_name == "layout":
                    layout = (part.get_content() or "auto").strip()
                elif field_name == "file":
                    orig_filename = part.get_filename() or "sheet.png"
                    file_bytes = part.get_payload(decode=True)

        if file_bytes is None:
            self._send_json({"error": "缺少 file 欄位"}, 400)
            return

        ip_dir = UPLOADS_DIR / "ip"
        ip_dir.mkdir(parents=True, exist_ok=True)
        sheet_path = ip_dir / _safe_filename(orig_filename, ".png")
        sheet_path.write_bytes(file_bytes)

        sliced = slice_sticker_sheet(sheet_path, ip_dir, layout=layout, remove_bg=True)
        profile = get_ip_profile()
        if sliced.get("explain"):
            profile["reference_image"] = sliced["explain"]
        for st in profile.get("stickers", []):
            if st.get("id") in sliced:
                st["image"] = sliced[st["id"]]
        updated = update_ip_profile(profile)
        self._send_json({"ok": True, "profile": updated, "sliced": sliced})


def main() -> None:
    init_db()
    server = ThreadingHTTPServer((HOST, PORT), RongStudioHandler)
    url = f"http://{HOST}:{PORT}"
    print(f"========================================")
    print(f"  Rong Studio V1 已啟動！")
    print(f"  本機網址：{url}")
    print(f"  按 Ctrl+C 停止服務")
    print(f"========================================")
    if "--no-browser" not in sys.argv:
        try:
            webbrowser.open(url)
        except Exception:
            pass
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nRong Studio 已關閉。")
        server.server_close()


if __name__ == "__main__":
    main()
