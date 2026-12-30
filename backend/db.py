import json
import os
import sqlite3
import time
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
UPLOADS_DIR = DATA_DIR / "uploads"
EXPORTS_DIR = DATA_DIR / "exports"
DB_PATH = DATA_DIR / "rong_studio.db"

DEFAULT_SETTINGS = {
    "ai_mode": "agy",  # "agy" (Antigravity CLI) | "aistudio" (Google AI Studio API)
    "gemini_api_key": "",
    "gemini_model": "gemini-2.5-flash",
    "image_engine": "nanobanana",  # "nanobanana" | "aistudio"
    "image_model_nanobanana": "gemini-2.5-flash-image",
    "image_model_aistudio": "imagen-3.0-generate-002",
    "jianying_draft_dir": str(
        Path.home()
        / "AppData"
        / "Local"
        / "JianyingPro"
        / "User Data"
        / "Projects"
        / "com.lveditor.draft"
    ),
    "capcut_draft_dir": str(
        Path.home()
        / "AppData"
        / "Local"
        / "CapCut"
        / "User Data"
        / "Projects"
        / "com.lveditor.draft"
    ),
    "persona_prompt": (
        "大學生自學 AI 實測博主，全程不露臉。說話直接、少術語、有真實踩坑感，"
        "重點強調省時、學習提效或大學生能實際落地的靠 AI 變現方式。"
    ),
    "youtube_channels": json.dumps(
        [
            {"name": "Matt Wolfe", "channel_id": "UChpleBmo18P08aKCIgti38g"},
            {"name": "Matthew Berman", "channel_id": "UCawZsQWqfGSbCI5yjkdVkTA"},
            {"name": "AI Jason", "channel_id": "UCrXSVX9a1mj8l0CMLwKgMVw"},
            {"name": "Greg Isenberg", "channel_id": "UCPjNBjflYl0-HQtUvOx0Ibw"},
        ],
        ensure_ascii=False,
    ),
    "github_keywords": "ai agent,mcp,automation,video,jianying,capcut,n8n",
}

DEFAULT_IP_PROFILE = {
    "name": "Rong 卡通分身",
    "style_prompt": (
        "2D 扁平科技感卡通插畫風格，穿深藍連帽衛衣、脖子掛無線耳機的大學生角色，"
        "旁邊漂浮一顆發光小方塊 AI 助手。線條俐落、高對比清爽配色、乾淨純色背景。"
    ),
    "reference_image": "",
    "stickers": [
        {"id": "explain", "label": "① 實操講解", "pose": "單手指著螢幕講解、表情自信微笑", "image": ""},
        {"id": "shock", "label": "② 發現新神器", "pose": "雙手抱頭震驚、眼睛睜大發現寶藏", "image": ""},
        {"id": "money", "label": "③ 變現/省錢", "pose": "雙眼發光、手拿筆電與金色閃光符號", "image": ""},
        {"id": "pitfall", "label": "④ 踩坑/避雷", "pose": "額頭冒冷汗、舉起紅色叉叉警告牌", "image": ""},
        {"id": "coding", "label": "⑤ 實測敲代碼", "pose": "戴耳機專注敲擊筆電鍵盤、周圍有程式碼氣泡", "image": ""},
        {"id": "like", "label": "⑥ 結尾引導", "pose": "雙手比讚、開心眨眼求關注收藏", "image": ""},
    ],
}

SEED_RADAR = [
    {
        "id": "seed_gh_1",
        "source": "GitHub",
        "title": "GuanYixuan/pyJianYingDraft — 用 Python 批次生成剪映/CapCut 多軌道草稿",
        "url": "https://github.com/GuanYixuan/pyJianYingDraft",
        "author": "GuanYixuan",
        "summary": "適合大學生不露臉實測「10 分鐘半自動出片」教學，視覺反差極強，留言區轉換率高。",
        "money_tag": "效率神器 / 漲粉教學",
        "ai_score": 9.5,
        "published_at": "精選推薦",
        "status": "new",
    },
    {
        "id": "seed_yt_1",
        "source": "YouTube",
        "title": "大學生週末用 AI 做課堂錄音自動轉複習卡片工具（真實變現拆解）",
        "url": "https://www.youtube.com/results?search_query=AI+study+tool+build+business",
        "author": "AI Indie Builders",
        "summary": "切中大學生考前剛需，可翻拍成「我花 2 小時免費復刻這個 AI 學習神器」實錄。",
        "money_tag": "大學生變現思路",
        "ai_score": 9.1,
        "published_at": "精選推薦",
        "status": "new",
    },
    {
        "id": "seed_x_1",
        "source": "X",
        "title": "不露臉 AI 科普博主都在用的動態圖表神器 Remotion + 免費開源配音組合",
        "url": "https://x.com/search?q=remotion%20ai%20video",
        "author": "@ai_workflow_daily",
        "summary": "解決不露臉影片「只有錄屏太單調」的痛點，非常適合拍工具對比評測。",
        "money_tag": "不露臉必備工具",
        "ai_score": 8.8,
        "published_at": "精選推薦",
        "status": "new",
    },
]

SEED_TOPIC = {
    "id": "topic_welcome_1",
    "source": "GitHub",
    "source_url": "https://github.com/GuanYixuan/pyJianYingDraft",
    "title": "大學生不露臉做 AI 自媒體：我做了一個半自動出剪映草稿的工作台",
    "status": "script_ready",
    "title_candidates": [
        "大學生不露臉做 AI 帳號：我用開源工具把剪輯時間砍掉 80%",
        "別再手動上字幕了！我把抓新聞、寫稿到生剪映草稿做成一套工作台",
        "0 元自學 AI 實錄 #01：從零搭建我的個人自媒體自動化系統 Rong Studio",
    ],
    "selected_title_index": 0,
    "cover_text": "0元自建｜AI自動出剪映草稿",
    "script": (
        "【0-5秒 鉤子】如果你跟我一樣是大學生，想靠自學 AI 做自媒體賺點生活費、但又不想露臉，剪片絕對是最勸退你的那關。\n"
        "【5-25秒 痛點】以前我錄完一段操作畫面，光是找選題、剪空白氣口、對字幕、做封面，一條片就要花掉整個晚上。\n"
        "【25-70秒 實操演示】所以我這週乾脆自己寫了一個叫 Rong Studio 的工作台：早上自動幫我抓 GitHub 和 YouTube 的 AI 熱門項目，看到想拍的一鍵加進選題清單，讓 AI 整理好逐字稿跟錄屏清單。\n"
        "【70-90秒 結尾與引導】我只要對著提詞器錄完音、把操作錄屏拖進來，按一下「生成剪映草稿」，字幕、配音、我的卡通 IP 貼紙全自動排好軌道。想看完整開源代碼的同學，點讚收藏留言「工作台」！"
    ),
    "shots": [
        {
            "id": "s1",
            "time_range": "0-5s",
            "type": "AI配圖",
            "prompt": "大學生宿舍書桌筆電螢幕滿滿剪輯軌道，卡通IP角色抱頭崩潰表情，乾淨2D扁平科技插畫",
            "sticker": "pitfall",
            "status": "pending",
            "asset_file": "",
        },
        {
            "id": "s2",
            "time_range": "5-45s",
            "type": "實操錄屏",
            "prompt": "展示 Rong Studio 情報雷達一鍵加選題、AI 生成腳本的畫面",
            "sticker": "explain",
            "status": "pending",
            "asset_file": "",
        },
        {
            "id": "s3",
            "time_range": "45-90s",
            "type": "實操錄屏",
            "prompt": "點擊生成剪映草稿按鈕，切換到剪映專業版展示自動排好的多軌道工程",
            "sticker": "like",
            "status": "pending",
            "asset_file": "",
        },
    ],
    "voiceover_file": "",
    "cover_file": "",
    "ai_engine_used": "預設範例",
    "last_export_path": "",
}


def ensure_dirs() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    EXPORTS_DIR.mkdir(parents=True, exist_ok=True)
    (UPLOADS_DIR / "audio").mkdir(parents=True, exist_ok=True)
    (UPLOADS_DIR / "video").mkdir(parents=True, exist_ok=True)
    (UPLOADS_DIR / "images").mkdir(parents=True, exist_ok=True)
    (UPLOADS_DIR / "ip").mkdir(parents=True, exist_ok=True)


def get_conn() -> sqlite3.Connection:
    ensure_dirs()
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_conn()
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS radar_items (
            id TEXT PRIMARY KEY,
            source TEXT NOT NULL,
            title TEXT NOT NULL,
            url TEXT NOT NULL,
            author TEXT DEFAULT '',
            summary TEXT DEFAULT '',
            money_tag TEXT DEFAULT '值得學習',
            ai_score REAL DEFAULT 8.0,
            published_at TEXT DEFAULT '',
            status TEXT DEFAULT 'new',
            created_at REAL NOT NULL
        );

        CREATE TABLE IF NOT EXISTS topics (
            id TEXT PRIMARY KEY,
            radar_id TEXT DEFAULT '',
            source TEXT DEFAULT '自訂靈感',
            source_url TEXT DEFAULT '',
            title TEXT NOT NULL,
            status TEXT DEFAULT 'todo',
            title_candidates TEXT DEFAULT '[]',
            selected_title_index INTEGER DEFAULT 0,
            cover_text TEXT DEFAULT '',
            script TEXT DEFAULT '',
            shots TEXT DEFAULT '[]',
            voiceover_file TEXT DEFAULT '',
            cover_file TEXT DEFAULT '',
            ai_engine_used TEXT DEFAULT '',
            last_export_path TEXT DEFAULT '',
            created_at REAL NOT NULL,
            updated_at REAL NOT NULL
        );

        CREATE TABLE IF NOT EXISTS ip_profile (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            data TEXT NOT NULL
        );
        """
    )

    for k, v in DEFAULT_SETTINGS.items():
        cur.execute("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", (k, v))

    cur.execute("SELECT COUNT(*) FROM ip_profile")
    if cur.fetchone()[0] == 0:
        cur.execute(
            "INSERT INTO ip_profile (id, data) VALUES (1, ?)",
            (json.dumps(DEFAULT_IP_PROFILE, ensure_ascii=False),),
        )

    cur.execute("SELECT COUNT(*) FROM radar_items")
    if cur.fetchone()[0] == 0:
        now = time.time()
        for idx, item in enumerate(SEED_RADAR):
            cur.execute(
                """
                INSERT INTO radar_items
                (id, source, title, url, author, summary, money_tag, ai_score, published_at, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    item["id"],
                    item["source"],
                    item["title"],
                    item["url"],
                    item["author"],
                    item["summary"],
                    item["money_tag"],
                    item["ai_score"],
                    item["published_at"],
                    item["status"],
                    now - idx * 60,
                ),
            )

    cur.execute("SELECT COUNT(*) FROM topics")
    if cur.fetchone()[0] == 0:
        now = time.time()
        t = SEED_TOPIC
        cur.execute(
            """
            INSERT INTO topics
            (id, radar_id, source, source_url, title, status, title_candidates, selected_title_index,
             cover_text, script, shots, voiceover_file, cover_file, ai_engine_used, last_export_path,
             created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                t["id"],
                "seed_gh_1",
                t["source"],
                t["source_url"],
                t["title"],
                t["status"],
                json.dumps(t["title_candidates"], ensure_ascii=False),
                t["selected_title_index"],
                t["cover_text"],
                t["script"],
                json.dumps(t["shots"], ensure_ascii=False),
                t["voiceover_file"],
                t["cover_file"],
                t["ai_engine_used"],
                t["last_export_path"],
                now,
                now,
            ),
        )
        cur.execute("UPDATE radar_items SET status = 'added' WHERE id = 'seed_gh_1'")

    conn.commit()
    conn.close()


def get_settings() -> Dict[str, str]:
    conn = get_conn()
    rows = conn.execute("SELECT key, value FROM settings").fetchall()
    conn.close()
    res = dict(DEFAULT_SETTINGS)
    for r in rows:
        res[r["key"]] = r["value"]
    return res


def update_settings(updates: Dict[str, Any]) -> Dict[str, str]:
    conn = get_conn()
    for k, v in updates.items():
        if k in DEFAULT_SETTINGS:
            val = v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)
            conn.execute(
                "INSERT INTO settings (key, value) VALUES (?, ?) "
                "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                (k, val),
            )
    conn.commit()
    conn.close()
    return get_settings()


def list_radar(source: str = "ALL", query: str = "", include_ignored: bool = False) -> List[Dict[str, Any]]:
    conn = get_conn()
    sql = "SELECT * FROM radar_items WHERE 1=1"
    params: List[Any] = []
    if not include_ignored:
        sql += " AND status != 'ignored'"
    if source and source != "ALL":
        sql += " AND source = ?"
        params.append(source)
    if query:
        sql += " AND (LOWER(title) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(money_tag) LIKE ?)"
        q = f"%{query.lower()}%"
        params.extend([q, q, q])
    sql += " ORDER BY ai_score DESC, created_at DESC LIMIT 100"
    rows = conn.execute(sql, params).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def upsert_radar_items(items: List[Dict[str, Any]]) -> int:
    conn = get_conn()
    inserted = 0
    now = time.time()
    for idx, item in enumerate(items):
        existing = conn.execute("SELECT id FROM radar_items WHERE url = ?", (item["url"],)).fetchone()
        if existing:
            continue
        item_id = item.get("id") or f"r_{uuid.uuid4().hex[:10]}"
        conn.execute(
            """
            INSERT INTO radar_items
            (id, source, title, url, author, summary, money_tag, ai_score, published_at, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
            """,
            (
                item_id,
                item.get("source", "GitHub"),
                item["title"],
                item["url"],
                item.get("author", ""),
                item.get("summary", ""),
                item.get("money_tag", "AI 學習/效率"),
                float(item.get("ai_score", 8.2)),
                item.get("published_at", "剛剛"),
                now - idx,
            ),
        )
        inserted += 1
    conn.commit()
    conn.close()
    return inserted


def update_radar_status(radar_id: str, status: str) -> Optional[Dict[str, Any]]:
    conn = get_conn()
    conn.execute("UPDATE radar_items SET status = ? WHERE id = ?", (status, radar_id))
    conn.commit()
    row = conn.execute("SELECT * FROM radar_items WHERE id = ?", (radar_id,)).fetchone()
    conn.close()
    return dict(row) if row else None


def _decode_topic(row: sqlite3.Row) -> Dict[str, Any]:
    d = dict(row)
    for field, default in [("title_candidates", []), ("shots", [])]:
        try:
            d[field] = json.loads(d[field] or "[]")
        except Exception:
            d[field] = default
    return d


def list_topics(status: str = "ALL") -> List[Dict[str, Any]]:
    conn = get_conn()
    if status and status != "ALL":
        rows = conn.execute(
            "SELECT * FROM topics WHERE status = ? ORDER BY updated_at DESC", (status,)
        ).fetchall()
    else:
        rows = conn.execute("SELECT * FROM topics ORDER BY updated_at DESC").fetchall()
    conn.close()
    return [_decode_topic(r) for r in rows]


def get_topic(topic_id: str) -> Optional[Dict[str, Any]]:
    conn = get_conn()
    row = conn.execute("SELECT * FROM topics WHERE id = ?", (topic_id,)).fetchone()
    conn.close()
    return _decode_topic(row) if row else None


def create_topic(data: Dict[str, Any]) -> Dict[str, Any]:
    conn = get_conn()
    now = time.time()
    topic_id = f"t_{uuid.uuid4().hex[:10]}"
    radar_id = data.get("radar_id", "")
    shots = data.get("shots") or [
        {
            "id": "s1",
            "time_range": "0-5s",
            "type": "AI配圖",
            "prompt": f"開場痛點配圖：{data.get('title', 'AI 效率工具')}",
            "sticker": "shock",
            "status": "pending",
            "asset_file": "",
        },
        {
            "id": "s2",
            "time_range": "5-50s",
            "type": "實操錄屏",
            "prompt": "核心實操步驟錄屏演示",
            "sticker": "explain",
            "status": "pending",
            "asset_file": "",
        },
        {
            "id": "s3",
            "time_range": "50-80s",
            "type": "實操錄屏",
            "prompt": "最終成果展示與結尾引導",
            "sticker": "like",
            "status": "pending",
            "asset_file": "",
        },
    ]
    conn.execute(
        """
        INSERT INTO topics
        (id, radar_id, source, source_url, title, status, title_candidates, selected_title_index,
         cover_text, script, shots, voiceover_file, cover_file, ai_engine_used, last_export_path,
         created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', '', '', '', ?, ?)
        """,
        (
            topic_id,
            radar_id,
            data.get("source", "自訂靈感"),
            data.get("source_url", ""),
            data.get("title", "未命名選題"),
            data.get("status", "todo"),
            json.dumps(data.get("title_candidates", []), ensure_ascii=False),
            int(data.get("selected_title_index", 0)),
            data.get("cover_text", ""),
            data.get("script", ""),
            json.dumps(shots, ensure_ascii=False),
            now,
            now,
        ),
    )
    if radar_id:
        conn.execute("UPDATE radar_items SET status = 'added' WHERE id = ?", (radar_id,))
    conn.commit()
    conn.close()
    return get_topic(topic_id)  # type: ignore


def update_topic(topic_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    allowed = {
        "title",
        "status",
        "title_candidates",
        "selected_title_index",
        "cover_text",
        "script",
        "shots",
        "voiceover_file",
        "cover_file",
        "ai_engine_used",
        "last_export_path",
        "source_url",
    }
    fields = []
    values = []
    for k, v in updates.items():
        if k not in allowed:
            continue
        if k in ("title_candidates", "shots") and not isinstance(v, str):
            v = json.dumps(v, ensure_ascii=False)
        fields.append(f"{k} = ?")
        values.append(v)
    if not fields:
        return get_topic(topic_id)
    fields.append("updated_at = ?")
    values.append(time.time())
    values.append(topic_id)
    conn = get_conn()
    conn.execute(f"UPDATE topics SET {', '.join(fields)} WHERE id = ?", values)
    conn.commit()
    conn.close()
    return get_topic(topic_id)


def delete_topic(topic_id: str) -> None:
    conn = get_conn()
    conn.execute("DELETE FROM topics WHERE id = ?", (topic_id,))
    conn.commit()
    conn.close()


def get_ip_profile() -> Dict[str, Any]:
    conn = get_conn()
    row = conn.execute("SELECT data FROM ip_profile WHERE id = 1").fetchone()
    conn.close()
    if not row:
        return dict(DEFAULT_IP_PROFILE)
    try:
        return json.loads(row["data"])
    except Exception:
        return dict(DEFAULT_IP_PROFILE)


def update_ip_profile(profile: Dict[str, Any]) -> Dict[str, Any]:
    conn = get_conn()
    conn.execute(
        "INSERT INTO ip_profile (id, data) VALUES (1, ?) "
        "ON CONFLICT(id) DO UPDATE SET data = excluded.data",
        (json.dumps(profile, ensure_ascii=False),),
    )
    conn.commit()
    conn.close()
    return get_ip_profile()
