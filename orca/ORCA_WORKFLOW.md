# Orca × Rong Studio 黃金組合工作流指南

把 **Orca（`stablyai/orca`）** 當作你的「背景 AI 員工＋多分屏指揮艙」，把 **Rong Studio 純網頁版**（[https://rong958.github.io/rong-studio/](https://rong958.github.io/rong-studio/)）當作你的「免啟動、點按鈕出片前台」。

---

## 1. 推薦的 Orca 分屏佈局（徹底告別切分頁！）

在 Orca 桌面版開啟一個專案視窗，切出三個面板：
* **左面板（內建瀏覽器）**：固定開著 `https://rong958.github.io/rong-studio/`
* **右面板（內建瀏覽器）**：固定開著 `https://labs.google/fx/tools/flow`（生封面／B-roll／IP 貼紙，右鍵複製圖直接到左面板按 `Ctrl+V`！）
* **底欄（Orca Agent / Bot）**：掛上你的 Gemini CLI / Antigravity / Claude Code 訂閱額度，負責定時抓情報、整理腳本與幫你開發 Rong Studio 新功能。

---

## 2. 可直接貼進 Orca 的常駐 Bot 指令模板

### Bot A：每日 AI 情報與選題雷達員（排程每天早上 08:30 跑）

```text
你是我的「大學生不露臉 AI 自媒體選題助手」。
每天早上幫我搜尋過去 24 小時在 GitHub Trending、YouTube AI 熱門頻道、X (Twitter) 上最值得拍的 AI 新工具、開源項目或變現案例。

篩選標準：
1. 免費或低成本，大學生能 0 基礎上手
2. 視覺演示反差強（適合螢幕錄製、全程不露臉）
3. 切中「學習提效 / 省時間 / 靠 AI 變現接單」

請精選前 3 名，幫我整理成：
- 爆款標題候選（3 個）
- 60-90 秒口語化逐字稿（大學生實測口吻、少術語）
- 3 段分鏡錄屏清單（標註每段該錄什麼畫面）

同時輸出一份可直接匯入 Rong Studio 的 JSON 檔案 `orca/today_topics.json`（格式含 `topics` 陣列），完成後透過手機推播通知我挑選今天要拍的那一條！
```

### Bot B：Rong Studio 專案維護工程師（開發 V2 / V3 用）

```text
你是 Rong Studio（c:\Users\hpenv\Downloads\git\rong-studio）的全端工程師。
前端純網頁位於 `docs/`（GitHub Pages 直接部署），支援 IndexedDB、瀏覽器 Canvas 透明去背切 6 格貼紙、以及 File System Access API 直寫剪映草稿資料夾。
每次改完功能請先跑 `node --check docs/app.js` 與 `node --check docs/storage.js` 驗證語法，沒問題再提交到 main 分支。
```

---

## 3. 如何把 Orca 產出的選題匯入 Rong Studio 純網頁？

1. 在 Rong Studio 右上角點 **`⚙ 系統設定`**。
2. 點左下角 **`⬆ 匯入備份 / Orca 選題`**，選取 Orca Bot 產出的 JSON 檔案，選題與逐字稿就會直接出現在「② 選題與 AI 腳本」！
