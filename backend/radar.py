import datetime
import json
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from typing import Any, Dict, List, Tuple

from backend.db import get_settings, upsert_radar_items

USER_AGENT = "RongStudio-V1/1.0 (+https://github.com/rong958/rong-studio)"


def _http_get(url: str, timeout: int = 12) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json, application/xml, text/html, */*",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def _score_and_tag(title: str, desc: str, stars: int = 0) -> Tuple[float, str]:
    text = f"{title} {desc}".lower()
    score = 7.6
    tag = "AI 學習/效率"

    if any(k in text for k in ["money", "saas", "business", "賺錢", "變現", "副業", "freelance", "client", "income"]):
        score += 1.2
        tag = "變現/副業思路"
    elif any(k in text for k in ["jianying", "capcut", "video", "short", "youtube", "tiktok", "自媒體", "剪映"]):
        score += 1.1
        tag = "自媒體效率神器"
    elif any(k in text for k in ["agent", "mcp", "claude", "gemini", "workflow", "n8n", "automation", "自動化"]):
        score += 0.9
        tag = "AI 自動化必學"
    elif any(k in text for k in ["free", "local", "open-source", "開源", "免費", "study", "notes", "筆記"]):
        score += 0.7
        tag = "大學生白嫖/學習"

    if stars >= 2000:
        score += 0.6
    elif stars >= 500:
        score += 0.3

    return round(min(score, 9.8), 1), tag


def fetch_github_trending() -> List[Dict[str, Any]]:
    """Fetch recent high-growth AI / automation repos using GitHub public Search API (no key needed)."""
    since = (datetime.date.today() - datetime.timedelta(days=30)).isoformat()
    q = urllib.parse.quote(f"(ai OR agent OR automation OR mcp OR video) created:>{since} stars:>150")
    url = f"https://api.github.com/search/repositories?q={q}&sort=stars&order=desc&per_page=10"
    raw = _http_get(url)
    data = json.loads(raw.decode("utf-8", errors="ignore"))
    results = []
    for repo in data.get("items", []):
        full_name = repo.get("full_name", "")
        desc = repo.get("description") or "熱門 AI 開源專案（點擊查看 README 詳情）"
        stars = int(repo.get("stargazers_count", 0))
        score, tag = _score_and_tag(full_name, desc, stars)
        results.append(
            {
                "source": "GitHub",
                "title": f"{full_name} (★ {stars:,})",
                "url": repo.get("html_url", ""),
                "author": repo.get("owner", {}).get("login", ""),
                "summary": f"{desc[:180]}｜適合拆解成大學生實操教學或效率評測。",
                "money_tag": tag,
                "ai_score": score,
                "published_at": (repo.get("created_at") or "")[:10],
            }
        )
    return results


def fetch_youtube_rss(channels: List[Dict[str, str]]) -> List[Dict[str, Any]]:
    """Fetch latest uploads from curated AI YouTube channels via free official RSS feeds."""
    ns = {
        "atom": "http://www.w3.org/2005/Atom",
        "media": "http://search.yahoo.com/mrss/",
    }
    results = []
    for ch in channels[:6]:
        cid = ch.get("channel_id", "").strip()
        if not cid:
            continue
        url = f"https://www.youtube.com/feeds/videos.xml?channel_id={cid}"
        try:
            raw = _http_get(url, timeout=10)
            root = ET.fromstring(raw)
            for entry in root.findall("atom:entry", ns)[:3]:
                title_el = entry.find("atom:title", ns)
                link_el = entry.find("atom:link", ns)
                pub_el = entry.find("atom:published", ns)
                desc_el = entry.find("media:group/media:description", ns)
                title = (title_el.text or "").strip() if title_el is not None else ""
                link = link_el.attrib.get("href", "") if link_el is not None else ""
                pub = (pub_el.text or "")[:10] if pub_el is not None else ""
                desc = (desc_el.text or "").strip() if desc_el is not None else ""
                if not title or not link:
                    continue
                score, tag = _score_and_tag(title, desc)
                short_desc = re.sub(r"\s+", " ", desc)[:160]
                results.append(
                    {
                        "source": "YouTube",
                        "title": title,
                        "url": link,
                        "author": ch.get("name", "YouTube"),
                        "summary": short_desc or f"來自 {ch.get('name', 'AI 頻道')} 的最新 AI 教學／案例影片。",
                        "money_tag": tag,
                        "ai_score": score,
                        "published_at": pub,
                    }
                )
        except Exception:
            continue
    return results


def sync_all_radar() -> Dict[str, Any]:
    settings = get_settings()
    try:
        channels = json.loads(settings.get("youtube_channels", "[]"))
    except Exception:
        channels = []

    fetched: List[Dict[str, Any]] = []
    errors: List[str] = []

    try:
        gh_items = fetch_github_trending()
        fetched.extend(gh_items)
    except Exception as e:
        errors.append(f"GitHub 抓取失敗：{e}")

    try:
        yt_items = fetch_youtube_rss(channels)
        fetched.extend(yt_items)
    except Exception as e:
        errors.append(f"YouTube RSS 抓取失敗：{e}")

    added_count = upsert_radar_items(fetched)
    return {
        "fetched_total": len(fetched),
        "added_new": added_count,
        "errors": errors,
        "note": "X (Twitter) 因平台反爬嚴格，V1 建議直接點「+ 手動貼入連結」一鍵收入看到的好帖。",
    }


def parse_manual_url(url: str, custom_title: str = "", custom_note: str = "") -> Dict[str, Any]:
    url = url.strip()
    lower = url.lower()
    if "github.com" in lower:
        source = "GitHub"
    elif "youtube.com" in lower or "youtu.be" in lower:
        source = "YouTube"
    elif "x.com" in lower or "twitter.com" in lower:
        source = "X"
    else:
        source = "其他來源"

    title = custom_title.strip()
    author = ""
    if not title:
        try:
            html = _http_get(url, timeout=8).decode("utf-8", errors="ignore")
            m = re.search(r"<title[^>]*>(.*?)</title>", html, re.IGNORECASE | re.DOTALL)
            if m:
                title = re.sub(r"\s+", " ", m.group(1)).strip()[:140]
        except Exception:
            pass
    if not title:
        title = url

    score, tag = _score_and_tag(title, custom_note)
    item = {
        "source": source,
        "title": title,
        "url": url,
        "author": author or source,
        "summary": custom_note.strip() or "手動收藏的高價值選題素材，點擊加入選題清單由 AI 整理腳本。",
        "money_tag": tag,
        "ai_score": max(score, 8.8),
        "published_at": datetime.date.today().isoformat(),
    }
    upsert_radar_items([item])
    return item
