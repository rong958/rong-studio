import base64
import json
import os
import re
import shutil
import subprocess
import urllib.error
import urllib.request
import uuid
from pathlib import Path
from typing import Any, Dict, Optional, Tuple

from backend.db import UPLOADS_DIR, get_ip_profile, get_settings


def _extract_json_block(text: str) -> Optional[Dict[str, Any]]:
    text = text.strip()
    # Try direct parse first
    try:
        obj = json.loads(text)
        if isinstance(obj, dict):
            return obj
    except Exception:
        pass
    # Try ```json ... ``` fenced block
    m = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if m:
        try:
            return json.loads(m.group(1))
        except Exception:
            pass
    # Try first { to last }
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end > start:
        try:
            return json.loads(text[start : end + 1])
        except Exception:
            pass
    return None


def call_gemini_aistudio(prompt: str, api_key: str, model: str = "gemini-2.5-flash") -> str:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{model}:generateContent?key={api_key}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.7},
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    candidates = data.get("candidates", [])
    if not candidates:
        raise RuntimeError("Gemini API 沒有回傳內容")
    parts = candidates[0].get("content", {}).get("parts", [])
    return "".join(p.get("text", "") for p in parts).strip()


def call_antigravity_cli(prompt: str) -> str:
    agy_bin = shutil.which("agy") or shutil.which("agy.cmd")
    if not agy_bin:
        raise RuntimeError("本機找不到 agy CLI（請確認已安裝 Antigravity CLI，或改在反重力對話中直接整理，或於設定填入免費 Google AI Studio API Key）")
    proc = subprocess.run(
        [agy_bin, "-p", prompt, "--output-format", "text"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="ignore",
        timeout=90,
    )
    if proc.returncode != 0:
        err = (proc.stderr or proc.stdout or "").strip()
        raise RuntimeError(f"agy 執行失敗：{err[:240]}")
    out = proc.stdout.strip()
    if not out:
        raise RuntimeError("agy 回傳空白內容")
    return out


def _offline_script_fallback(topic: Dict[str, Any], action: str = "full") -> Dict[str, Any]:
    title = topic.get("title", "AI 實操選題")
    if action == "hook":
        script = topic.get("script", "")
        lines = script.splitlines()
        new_hook = f"【0-5秒 新開場鉤子】大學生別再花 3 小時硬幹了！我剛剛實測「{title[:24]}」，不露臉 10 分鐘直接搞定！"
        if lines:
            lines[0] = new_hook
            return {"script": "\n".join(lines), "engine": "離線模板（可接入反重力 agy 或免費 AI Studio Key 升級）"}
        return {"script": new_hook, "engine": "離線模板"}

    if action == "concise":
        script = topic.get("script", "")
        cleaned = re.sub(r"（.*?）", "", script).strip()
        return {"script": cleaned or f"今天實測 {title}，不講廢話直接上步驟！", "engine": "離線精簡"}

    return {
        "title_candidates": [
            f"大學生不露臉實測：{title[:28]}，效率直接翻倍！",
            f"別再手動做了！這個 AI 工具讓我省下一整晚（{title[:20]}）",
            f"靠 AI 變現/提效實錄：0 基礎實測 {title[:22]}",
        ],
        "cover_text": "大學生實測｜不露臉AI神器",
        "script": (
            f"【0-5秒 鉤子】如果你跟我一樣是大學生，不想露臉但又想靠自學 AI 提效甚至賺點零花錢，今天這個「{title[:28]}」你一定要看！\n"
            f"【5-25秒 痛點】以前這件事至少要花兩小時摸索，還要擔心工具太貴用不起。\n"
            f"【25-65秒 實操演示】我直接螢幕錄製給你看：第一步打開專案/工具，第二步套用我整理好的模板，不到三分鐘結果就出來了。\n"
            f"【65-85秒 變現與延伸】除了拿來幫自己省時間，這套流程也可以直接打包成小服務去接單，或做成模板分享漲粉。\n"
            f"【85-95秒 結尾互動】想拿我這期實測的完整連結和設定檔，點讚收藏留言「想要」，下期見！"
        ),
        "shots": [
            {
                "id": "s1",
                "time_range": "0-5s",
                "type": "AI配圖",
                "prompt": f"開場吸睛配圖：{title}，大學生不露臉視角、桌電與科技元素",
                "sticker": "shock",
                "status": "pending",
                "asset_file": "",
            },
            {
                "id": "s2",
                "time_range": "5-50s",
                "type": "實操錄屏",
                "prompt": f"實際操作 {title} 的完整步驟錄屏（建議用 FocuSee 自動縮放滑鼠）",
                "sticker": "explain",
                "status": "pending",
                "asset_file": "",
            },
            {
                "id": "s3",
                "time_range": "50-95s",
                "type": "實操錄屏",
                "prompt": "展示最終成品效果＋變現／學習提效前後對比",
                "sticker": "money",
                "status": "pending",
                "asset_file": "",
            },
        ],
        "engine": "結構化模板（尚未偵測到 agy 或 API Key，已先幫你生成可用骨架）",
    }


def generate_topic_script(topic: Dict[str, Any], action: str = "full") -> Dict[str, Any]:
    settings = get_settings()
    ai_mode = settings.get("ai_mode", "agy")
    api_key = settings.get("gemini_api_key", "").strip()
    model = settings.get("gemini_model", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
    persona = settings.get("persona_prompt", "")

    if action == "hook":
        prompt = (
            f"你是短影片腳本導演。人設：{persona}\n"
            f"請幫下面這份不露臉短影片逐字稿重寫更抓眼球的前 5 秒開場鉤子（保留後續段落，只改開頭），"
            f"以 JSON 回傳：{{\"script\": \"完整更新後逐字稿\"}}\n\n"
            f"選題：{topic.get('title')}\n原逐字稿：\n{topic.get('script')}"
        )
    elif action == "concise":
        prompt = (
            f"你是短影片腳本導演。人設：{persona}\n"
            f"請把下面逐字稿改得更口語、更精簡、更有節奏感，適合不露臉口播（控制 60-90 秒內），"
            f"以 JSON 回傳：{{\"script\": \"完整更新後逐字稿\"}}\n\n"
            f"原逐字稿：\n{topic.get('script')}"
        )
    else:
        prompt = (
            f"你是一位擅長不露臉科技/AI 自媒體的腳本策劃。人設：{persona}\n"
            f"請針對以下選題，整理成一份可直接開錄的繁體中文腳本企劃。\n"
            f"選題標題：{topic.get('title')}\n"
            f"來源：{topic.get('source')} | 連結：{topic.get('source_url')}\n\n"
            f"嚴格只回傳一個合法 JSON 物件，格式如下：\n"
            f"{{\n"
            f'  "title_candidates": ["爆款標題1", "爆款標題2", "爆款標題3"],\n'
            f'  "cover_text": "12字內高點擊封面大字",\n'
            f'  "script": "含時間標記的完整口播逐字稿（60-90秒，口語自然）",\n'
            f'  "shots": [\n'
            f'    {{"id": "s1", "time_range": "0-5s", "type": "AI配圖", "prompt": "具體畫面/生圖提示", "sticker": "shock", "status": "pending", "asset_file": ""}},\n'
            f'    {{"id": "s2", "time_range": "5-45s", "type": "實操錄屏", "prompt": "需要你錄製的操作畫面說明", "sticker": "explain", "status": "pending", "asset_file": ""}},\n'
            f'    {{"id": "s3", "time_range": "45-85s", "type": "實操錄屏", "prompt": "成果展示與總結畫面說明", "sticker": "like", "status": "pending", "asset_file": ""}}\n'
            f"  ]\n"
            f"}}"
        )

    engine_label = ""
    raw_text = ""
    error_note = ""

    try:
        if ai_mode == "aistudio" and api_key:
            raw_text = call_gemini_aistudio(prompt, api_key, model)
            engine_label = f"Google AI Studio ({model})"
        elif ai_mode == "agy":
            try:
                raw_text = call_antigravity_cli(prompt)
                engine_label = "Antigravity 反重力額度 (agy CLI)"
            except Exception as agy_err:
                if api_key:
                    raw_text = call_gemini_aistudio(prompt, api_key, model)
                    engine_label = f"Google AI Studio 備援 ({model})"
                else:
                    raise agy_err
        else:
            raise RuntimeError("尚未填寫 Google AI Studio API Key，已改用結構化模板。")

        parsed = _extract_json_block(raw_text)
        if not parsed:
            raise RuntimeError("模型回傳格式非 JSON，已改用保底結構。")
        parsed["engine"] = engine_label
        return parsed
    except Exception as e:
        error_note = str(e)
        fb = _offline_script_fallback(topic, action)
        fb["warning"] = error_note
        return fb


def generate_image_asset(
    prompt: str,
    engine: str = "nanobanana",
    use_ip_character: bool = True,
    emotion: str = "explain",
    aspect_ratio: str = "16:9",
    save_kind: str = "images",
) -> Dict[str, Any]:
    """
    Generate image using either:
    - engine == 'nanobanana': Gemini native image model (Nano Banana) via Gemini API
    - engine == 'aistudio': Google AI Studio Imagen / Gemini API (or returns polished ready-to-paste prompt if no API key)
    """
    settings = get_settings()
    ip_profile = get_ip_profile()
    api_key = settings.get("gemini_api_key", "").strip()

    sticker_pose = ""
    for st in ip_profile.get("stickers", []):
        if st.get("id") == emotion:
            sticker_pose = st.get("pose", "")
            break

    full_prompt = prompt.strip()
    if use_ip_character:
        style_desc = ip_profile.get("style_prompt", "")
        full_prompt = (
            f"角色外觀固定設定：{style_desc}。"
            f"表情與動作：{sticker_pose or '自信講解'}。"
            f"場景與主題：{full_prompt}。"
            f"畫幅比例：{aspect_ratio}，構圖乾淨，適合自媒體封面或影片插圖。"
        )

    if engine == "flow":
        flow_prompt = (
            f"[Google Flow · Ingredients 角色一致模式]\n"
            f"{full_prompt}\n"
            f"（若用於 Veo 生成 3-5 秒 B-roll 動態鏡頭：加入輕微鏡頭推進與角色微表情動態，保持畫面俐落不閃爍。）"
        )
        return {
            "generated": False,
            "mode": "prompt_ready",
            "engine": "flow",
            "final_prompt": flow_prompt,
            "flow_url": "https://labs.google/fx/tools/flow",
            "message": (
                "已組好 Google Flow 專用提示詞！點「複製提示詞」並開啟 Google Flow，"
                "把你的基準圖加入 Ingredients 後貼上即可直接生成圖片或 Veo 動態 B-roll（直接走 Google 訂閱額度，免 API Key）！"
            ),
        }

    if not api_key:
        return {
            "generated": False,
            "mode": "prompt_ready",
            "engine": engine,
            "final_prompt": full_prompt,
            "aistudio_url": "https://aistudio.google.com/",
            "message": (
                "目前尚未填入 Google AI Studio API Key："
                "你可以「一鍵複製提示詞」直接貼到 Antigravity 對話（用內建 Nano Banana 免費生圖）"
                "或貼到 Google AI Studio 網頁生圖後，拖曳上傳回來！"
            ),
        }

    # Build parts (optionally attach IP reference image for Gemini/Nano Banana consistency)
    parts = [{"text": full_prompt}]
    ref_rel = (ip_profile.get("reference_image") or "").replace("/uploads/", "").lstrip("/\\")
    if use_ip_character and ref_rel:
        ref_path = UPLOADS_DIR / ref_rel
        if ref_path.exists() and ref_path.is_file():
            b64 = base64.b64encode(ref_path.read_bytes()).decode("ascii")
            mime = "image/png" if ref_path.suffix.lower() == ".png" else "image/jpeg"
            parts.insert(0, {"inlineData": {"mimeType": mime, "data": b64}})

    model_name = (
        settings.get("image_model_nanobanana", "gemini-2.5-flash-image")
        if engine == "nanobanana"
        else settings.get("image_model_aistudio", "gemini-2.5-flash-image")
    )

    try:
        if "imagen" in model_name.lower():
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:predict?key={api_key}"
            payload = {
                "instances": [{"prompt": full_prompt}],
                "parameters": {"sampleCount": 1, "aspectRatio": aspect_ratio},
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            b64_img = data["predictions"][0]["bytesBase64Encoded"]
            img_bytes = base64.b64decode(b64_img)
            ext = ".png"
        else:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
            payload = {
                "contents": [{"parts": parts}],
                "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]},
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            img_bytes = None
            ext = ".png"
            for cand in data.get("candidates", []):
                for p in cand.get("content", {}).get("parts", []):
                    inline = p.get("inlineData") or p.get("inline_data")
                    if inline and inline.get("data"):
                        img_bytes = base64.b64decode(inline["data"])
                        mime = inline.get("mimeType") or inline.get("mime_type") or "image/png"
                        ext = ".jpg" if "jpeg" in mime else ".png"
                        break
            if not img_bytes:
                raise RuntimeError("模型未回傳圖片數據，請確認模型名稱或額度。")

        target_kind = "ip" if save_kind == "ip" else "images"
        filename = f"gen_{engine}_{uuid.uuid4().hex[:8]}{ext}"
        out_path = UPLOADS_DIR / target_kind / filename
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_bytes(img_bytes)
        rel_url = f"/uploads/{target_kind}/{filename}"
        return {
            "generated": True,
            "engine": f"{engine} ({model_name})",
            "file_url": rel_url,
            "relative_path": f"{target_kind}/{filename}",
            "final_prompt": full_prompt,
        }
    except Exception as e:
        return {
            "generated": False,
            "mode": "prompt_ready",
            "engine": engine,
            "final_prompt": full_prompt,
            "aistudio_url": "https://aistudio.google.com/",
            "message": f"線上 API 生圖失敗（{e}）。已為你準備好完整提示詞，可一鍵複製到反重力或 Google AI Studio 生成！",
        }
