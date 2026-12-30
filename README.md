# Rong Studio — 不露臉 AI 自媒體工作台 V1（純網頁完全體）

專為「大學生自學 AI、靠 AI 提效與變現、全程不露臉（Faceless）」打造的個人內容生產工作台。

🌐 **直接開啟即用（免啟動、免裝 Python）**：**[https://rong958.github.io/rong-studio/](https://rong958.github.io/rong-studio/)**

---

## 為什麼不用再點 `start.bat`？

V1 已全面升級為 **100% 純網頁完全體**，用 Chrome / Edge 打開網址即可完成全流程：

1. **① 即時 AI 情報雷達**：純網頁直接抓取 **GitHub** 最新熱門 AI 開源專案＋**YouTube** AI 博主更新，並支援手動貼入 X / 任何網址。
2. **② 選題與 AI 腳本整理**：支援在設定填入 **Google AI Studio 免費文字 API Key**（免綁卡）直接呼叫 Gemini Flash 產出爆款標題、口播逐字稿與分鏡清單；也支援匯入 **Orca Bot** 產出的選題 JSON。
3. **③ 錄製素材 & 純網頁直寫剪映草稿**：
   * 內建提詞器＋瀏覽器直接錄音、錄屏分段上傳（全部持久化於瀏覽器 **IndexedDB** 大容量資料庫，刷新不會遺失）。
   * 支援 **`🍌 Nano Banana` / `🧪 Google AI Studio` / `🎬 Google Flow`** 切換＋全域 **`Ctrl+V` 免下載貼圖**。
   * 透過 Chrome / Edge 原生 **本機資料夾授權（File System Access API）**：點一次左側 **`📂 授權本機剪映草稿夾`**，之後一鍵直接寫出 `draft_content.json`、`draft_meta_info.json`、`subtitles.srt` 與素材到你的剪映草稿目錄！
4. **④ 個人 IP 卡通角色庫（自動切 6 格透明貼紙）**：
   * 在 Google Flow 生完一張 2×3（或 3×2）6 格貼紙合圖，右鍵複製圖片回到工作台按 **`Ctrl+V`**，純前端 Canvas 自動切分 6 張＋去除外圍白底變透明 PNG！
5. **⑤ 搭配 Orca 指揮艙使用**：詳見 [orca/ORCA_WORKFLOW.md](orca/ORCA_WORKFLOW.md)。
