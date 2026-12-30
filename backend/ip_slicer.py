from collections import deque
from pathlib import Path
from typing import Dict, List, Tuple

STICKER_ORDER = ["explain", "shock", "money", "pitfall", "coding", "like"]


def _flood_remove_outer_white(img, white_thresh: int = 246):
    """Remove only connected near-white background starting from outer edges (preserves interior white)."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    def is_bg(r: int, g: int, b: int, a: int) -> bool:
        return a == 0 or (r >= white_thresh and g >= white_thresh and b >= white_thresh)

    visited = bytearray(w * h)
    q = deque()

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, a = px[x, y]
            if is_bg(r, g, b, a):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, a = px[x, y]
            if is_bg(r, g, b, a):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (255, 255, 255, 0)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx]:
                    r, g, b, a = px[nx, ny]
                    if is_bg(r, g, b, a):
                        visited[idx] = 1
                        q.append((nx, ny))
    return rgba


def slice_sticker_sheet(
    sheet_path: Path,
    out_dir: Path,
    layout: str = "auto",
    remove_bg: bool = True,
) -> Dict[str, str]:
    """
    Slice a 6-panel sticker sheet (2x3 portrait or 3x2 landscape) into 6 clean square PNG stickers.
    Returns mapping of sticker_id -> relative path 'ip/filename.png'.
    """
    from PIL import Image  # type: ignore

    out_dir.mkdir(parents=True, exist_ok=True)
    img = Image.open(sheet_path).convert("RGBA")
    w, h = img.size

    if layout == "2x3":
        cols, rows = 2, 3
    elif layout == "3x2":
        cols, rows = 3, 2
    else:
        cols, rows = (2, 3) if h >= w else (3, 2)

    cell_w = w / cols
    cell_h = h / rows
    result: Dict[str, str] = {}

    idx = 0
    for r in range(rows):
        for c in range(cols):
            if idx >= len(STICKER_ORDER):
                break
            sid = STICKER_ORDER[idx]
            idx += 1

            x0 = int(round(c * cell_w))
            y0 = int(round(r * cell_h))
            x1 = int(round((c + 1) * cell_w))
            y1 = int(round((r + 1) * cell_h))
            crop = img.crop((x0, y0, x1, y1))

            if remove_bg:
                crop = _flood_remove_outer_white(crop, white_thresh=246)
                bbox = crop.getbbox()
                if bbox:
                    crop = crop.crop(bbox)

            # Center on clean 1:1 square transparent canvas with 4% breathing padding
            cw, ch = crop.size
            side = int(max(cw, ch) * 1.08) or 512
            canvas = Image.new("RGBA", (side, side), (255, 255, 255, 0))
            canvas.paste(crop, ((side - cw) // 2, (side - ch) // 2), crop)

            fname = f"flow_sticker_{sid}.png"
            out_path = out_dir / fname
            canvas.save(out_path, "PNG")
            result[sid] = f"ip/{fname}"

    return result
