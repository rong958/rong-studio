import datetime
import json
import re
import shutil
import time
import uuid
from pathlib import Path
from typing import Any, Dict, List, Tuple

from backend.db import EXPORTS_DIR, UPLOADS_DIR, get_ip_profile, get_settings


def _safe_folder_name(title: str) -> str:
    cleaned = re.sub(r'[\\/:*?"<>|\r\n]+', "", title).strip()
    cleaned = re.sub(r"\s+", "_", cleaned)[:32] or "RongStudio_Draft"
    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M")
    return f"{stamp}_{cleaned}"


def _script_to_subtitle_blocks(script: str) -> List[Dict[str, Any]]:
    """Split voiceover script into clean subtitle segments with estimated microsecond timings."""
    raw_lines = [ln.strip() for ln in script.splitlines() if ln.strip()]
    sentences: List[str] = []
    for ln in raw_lines:
        clean = re.sub(r"^【[^】]*】\s*", "", ln).strip()
        if not clean:
            continue
        parts = [p.strip() for p in re.split(r"[。！？!?；;]", clean) if p.strip()]
        sentences.extend(parts)

    if not sentences:
        sentences = ["歡迎來到 Rong Studio，這是自動生成的剪映草稿字幕預覽"]

    blocks = []
    cursor_us = 0
    for s in sentences:
        # Estimate ~4.5 chars/sec for natural Chinese speech, min 1.5s
        dur_sec = max(1.5, min(6.0, len(s) / 4.5))
        dur_us = int(dur_sec * 1_000_000)
        blocks.append({"text": s, "start_us": cursor_us, "duration_us": dur_us})
        cursor_us += dur_us
    return blocks


def _format_srt_time(us: int) -> str:
    ms_total = us // 1000
    h = ms_total // 3_600_000
    m = (ms_total % 3_600_000) // 60_000
    s = (ms_total % 60_000) // 1000
    ms = ms_total % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def _write_srt(blocks: List[Dict[str, Any]], srt_path: Path) -> None:
    lines = []
    for i, b in enumerate(blocks, 1):
        start = _format_srt_time(b["start_us"])
        end = _format_srt_time(b["start_us"] + b["duration_us"])
        lines.append(f"{i}\n{start} --> {end}\n{b['text']}\n")
    srt_path.write_text("\n".join(lines), encoding="utf-8")


def _resolve_upload(rel_or_url: str) -> Path:
    clean = rel_or_url.replace("/uploads/", "").lstrip("/\\")
    return UPLOADS_DIR / clean


def _build_native_jianying_json(
    draft_name: str,
    width: int,
    height: int,
    total_duration_us: int,
    video_materials: List[Dict[str, Any]],
    audio_materials: List[Dict[str, Any]],
    text_blocks: List[Dict[str, Any]],
) -> Tuple[Dict[str, Any], Dict[str, Any]]:
    now_us = int(time.time() * 1_000_000)
    draft_id = str(uuid.uuid4()).upper()

    # Build tracks
    tracks = []

    # 1. Video / image track
    video_segments = []
    mat_videos = []
    v_cursor = 0
    for vm in video_materials:
        mat_id = str(uuid.uuid4()).upper()
        seg_id = str(uuid.uuid4()).upper()
        dur = vm["duration_us"]
        mat_videos.append(
            {
                "id": mat_id,
                "type": vm["type"],  # "video" or "photo"
                "path": vm["abs_path"],
                "material_name": vm["name"],
                "duration": dur,
                "width": width,
                "height": height,
                "has_audio": vm["type"] == "video",
            }
        )
        video_segments.append(
            {
                "id": seg_id,
                "material_id": mat_id,
                "source_timerange": {"start": 0, "duration": dur},
                "target_timerange": {"start": v_cursor, "duration": dur},
                "speed": 1.0,
                "volume": 1.0,
                "visible": True,
                "clip": {
                    "alpha": 1.0,
                    "flip": {"horizontal": False, "vertical": False},
                    "rotation": 0.0,
                    "scale": {"x": 1.0, "y": 1.0},
                    "transform": {"x": 0.0, "y": 0.0},
                },
            }
        )
        v_cursor += dur

    tracks.append({"id": str(uuid.uuid4()).upper(), "type": "video", "flag": 0, "attribute": 0, "segments": video_segments})

    # 2. Audio track
    audio_segments = []
    mat_audios = []
    a_cursor = 0
    for am in audio_materials:
        mat_id = str(uuid.uuid4()).upper()
        seg_id = str(uuid.uuid4()).upper()
        dur = am["duration_us"]
        mat_audios.append(
            {
                "id": mat_id,
                "type": "extract_music",
                "path": am["abs_path"],
                "name": am["name"],
                "duration": dur,
            }
        )
        audio_segments.append(
            {
                "id": seg_id,
                "material_id": mat_id,
                "source_timerange": {"start": 0, "duration": dur},
                "target_timerange": {"start": a_cursor, "duration": dur},
                "speed": 1.0,
                "volume": 1.0,
                "visible": True,
            }
        )
        a_cursor += dur

    if audio_segments:
        tracks.append({"id": str(uuid.uuid4()).upper(), "type": "audio", "flag": 0, "attribute": 0, "segments": audio_segments})

    # 3. Text / Subtitle track
    text_segments = []
    mat_texts = []
    for tb in text_blocks:
        mat_id = str(uuid.uuid4()).upper()
        seg_id = str(uuid.uuid4()).upper()
        content_json = json.dumps(
            {
                "text": tb["text"],
                "styles": [
                    {
                        "fill": {"content": {"solid": {"color": [1.0, 1.0, 1.0]}}},
                        "size": 7.0,
                        "range": [0, len(tb["text"])],
                    }
                ],
            },
            ensure_ascii=False,
        )
        mat_texts.append(
            {
                "id": mat_id,
                "type": "subtitle",
                "content": content_json,
                "font_size": 7.0,
                "alignment": 1,
            }
        )
        text_segments.append(
            {
                "id": seg_id,
                "material_id": mat_id,
                "target_timerange": {"start": tb["start_us"], "duration": tb["duration_us"]},
                "visible": True,
                "clip": {
                    "alpha": 1.0,
                    "flip": {"horizontal": False, "vertical": False},
                    "rotation": 0.0,
                    "scale": {"x": 1.0, "y": 1.0},
                    "transform": {"x": 0.0, "y": -0.72},
                },
            }
        )

    tracks.append({"id": str(uuid.uuid4()).upper(), "type": "text", "flag": 0, "attribute": 0, "segments": text_segments})

    draft_content = {
        "id": draft_id,
        "name": draft_name,
        "version": 360000,
        "fps": 30.0,
        "duration": total_duration_us,
        "canvas_config": {"width": width, "height": height, "ratio": "original"},
        "materials": {
            "videos": mat_videos,
            "audios": mat_audios,
            "texts": mat_texts,
            "effects": [],
            "transitions": [],
            "stickers": [],
        },
        "tracks": tracks,
        "platform": {"os": "windows", "app_source": "rong-studio"},
    }

    draft_meta = {
        "draft_id": draft_id,
        "draft_name": draft_name,
        "draft_fold_path": "",
        "tm_draft_create": now_us,
        "tm_draft_modified": now_us,
        "tm_duration": total_duration_us,
        "draft_materials": [],
    }
    return draft_content, draft_meta


def export_jianying_draft(
    topic: Dict[str, Any],
    editor: str = "jianying",
    aspect_ratio: str = "9:16",
    include_ip_stickers: bool = True,
) -> Dict[str, Any]:
    settings = get_settings()
    ip_profile = get_ip_profile()

    width, height = (1080, 1920) if aspect_ratio == "9:16" else (1920, 1080)
    target_root_str = (
        settings.get("jianying_draft_dir", "")
        if editor == "jianying"
        else settings.get("capcut_draft_dir", "")
    ).strip()

    target_root = Path(target_root_str) if target_root_str else EXPORTS_DIR
    wrote_to_editor_dir = False
    draft_name = _safe_folder_name(topic.get("title", "RongStudio"))

    try:
        if target_root.exists() and target_root.is_dir():
            candidate_dir = target_root / draft_name
            (candidate_dir / "rong_studio_assets").mkdir(parents=True, exist_ok=True)
            draft_dir = candidate_dir
            assets_dir = draft_dir / "rong_studio_assets"
            wrote_to_editor_dir = True
        else:
            raise OSError("Editor draft directory not found")
    except (PermissionError, OSError):
        EXPORTS_DIR.mkdir(parents=True, exist_ok=True)
        draft_dir = EXPORTS_DIR / draft_name
        assets_dir = draft_dir / "rong_studio_assets"
        assets_dir.mkdir(parents=True, exist_ok=True)
        wrote_to_editor_dir = False

    subtitle_blocks = _script_to_subtitle_blocks(topic.get("script", ""))
    total_us = sum(b["duration_us"] for b in subtitle_blocks) or 15_000_000

    # Copy topic assets into draft folder so Jianying never loses links
    video_materials: List[Dict[str, Any]] = []
    audio_materials: List[Dict[str, Any]] = []

    vo_file = topic.get("voiceover_file", "")
    if vo_file:
        src = _resolve_upload(vo_file)
        if src.exists():
            dst = assets_dir / src.name
            shutil.copy2(src, dst)
            audio_materials.append({"name": dst.name, "abs_path": str(dst.resolve()), "duration_us": total_us})

    shots = topic.get("shots", [])
    per_shot_us = max(3_000_000, total_us // max(len(shots), 1))
    sticker_map = {s.get("id"): s.get("image", "") for s in ip_profile.get("stickers", [])}

    copied_stickers = []
    for idx, sh in enumerate(shots):
        af = sh.get("asset_file", "")
        if af:
            src = _resolve_upload(af)
            if src.exists():
                dst = assets_dir / f"shot_{idx+1}_{src.name}"
                shutil.copy2(src, dst)
                is_img = src.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
                video_materials.append(
                    {
                        "name": dst.name,
                        "abs_path": str(dst.resolve()),
                        "type": "photo" if is_img else "video",
                        "duration_us": per_shot_us,
                    }
                )
        if include_ip_stickers:
            st_img = sticker_map.get(sh.get("sticker", ""), "")
            if st_img:
                st_src = _resolve_upload(st_img)
                if st_src.exists():
                    st_dst = assets_dir / f"ip_sticker_{idx+1}_{st_src.name}"
                    shutil.copy2(st_src, st_dst)
                    copied_stickers.append(str(st_dst.resolve()))

    # Always write SRT subtitles and an editable production manifest
    srt_path = draft_dir / "subtitles.srt"
    _write_srt(subtitle_blocks, srt_path)

    manifest = {
        "project": "Rong Studio V1",
        "draft_name": draft_name,
        "editor": editor,
        "aspect_ratio": aspect_ratio,
        "title": topic.get("title"),
        "cover_text": topic.get("cover_text"),
        "script": topic.get("script"),
        "shots": shots,
        "voiceover_copied": [a["abs_path"] for a in audio_materials],
        "video_or_image_copied": [v["abs_path"] for v in video_materials],
        "ip_stickers_copied": copied_stickers,
        "srt_file": str(srt_path.resolve()),
    }
    (draft_dir / "rong_studio_manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    # Try pyJianYingDraft if user installed it; otherwise generate clean native Jianying draft JSON
    used_engine = "Rong Studio 內建剪映草稿引擎 (JSON + SRT + 素材包)"
    try:
        import pyJianYingDraft as draft  # type: ignore

        script_obj = draft.ScriptFile(width, height)
        script_obj.add_track(draft.TrackType.video)
        script_obj.add_track(draft.TrackType.audio)
        script_obj.add_track(draft.TrackType.text)
        script_obj.dump(str(draft_dir / "draft_content.json"))
        used_engine = "pyJianYingDraft"
    except Exception:
        draft_content, draft_meta = _build_native_jianying_json(
            draft_name, width, height, total_us, video_materials, audio_materials, subtitle_blocks
        )
        draft_meta["draft_fold_path"] = str(draft_dir.resolve())
        (draft_dir / "draft_content.json").write_text(
            json.dumps(draft_content, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        (draft_dir / "draft_meta_info.json").write_text(
            json.dumps(draft_meta, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    return {
        "draft_name": draft_name,
        "draft_path": str(draft_dir.resolve()),
        "srt_path": str(srt_path.resolve()),
        "wrote_to_editor_dir": wrote_to_editor_dir,
        "engine": used_engine,
        "tracks_summary": {
            "subtitles": len(subtitle_blocks),
            "videos_or_images": len(video_materials),
            "audios": len(audio_materials),
            "ip_stickers": len(copied_stickers),
        },
        "tip": (
            "已直接寫入剪映草稿目錄，現在打開剪映專業版就能看到新草稿！"
            if wrote_to_editor_dir
            else "未偵測到本機剪映目錄，已匯出至專案 data/exports/ 資料夾（內含 draft_content.json、subtitles.srt 與完整素材）。"
        ),
    }
