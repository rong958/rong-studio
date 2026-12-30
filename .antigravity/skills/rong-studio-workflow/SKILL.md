---
name: rong-studio-workflow
description: 在 Antigravity（反重力）內直接驅動 Rong Studio V1 自媒體工作台：免額外 Gemini API Key，直接利用反重力額度抓情報、整理大學生不露臉腳本、用內建 Nano Banana 生個人 IP 角色與封面圖、並匯出剪映草稿。
---

# Rong Studio V1 — 反重力工作流指南

當使用者在 Antigravity 對話中要求處理 Rong Studio 任務時（例如「幫我抓今天的 AI 情報」、「整理待策劃選題的腳本」、「用 Nano Banana 幫我生個人 IP 角色圖」），按以下步驟操作：

1. **資料庫位置**：`data/rong_studio.db`（SQLite，含 `radar_items`、`topics`、`ip_profile`、`settings` 表）。
2. **抓取情報**：執行 `python -c "from backend.db import init_db; from backend.radar import sync_all_radar; init_db(); print(sync_all_radar())"`。
3. **整理選題腳本（吃反重力額度、免 API Key）**：
   - 讀取 `topics` 表中 `status = 'todo'` 的選題。
   - 以「大學生自學 AI、不露臉實測、強調效率與變現」口吻，撰寫 3 個爆款標題、`cover_text`、60–90 秒 `script` 與結構化 `shots` 分鏡清單，寫回 SQLite 並將狀態更新為 `script_ready`。
4. **個人 IP 角色與封面生圖**：
   - 調用內建 `image-generator`（Nano Banana），參考 `ip_profile` 中的固定角色風格描述生成角色基準圖、6 連情緒貼紙或封面圖，儲存至 `data/uploads/ip/` 或 `data/uploads/images/` 並更新資料庫路徑。
5. **匯出剪映草稿**：
   - 執行 `backend/jianying_exporter.py` 的 `export_jianying_draft(topic)`，輸出剪映多軌道草稿與 `subtitles.srt`。
