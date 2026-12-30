# Rong Studio — 不露臉 AI 自媒體工作台 V1

專為「大學生自學 AI、靠 AI 提效與變現、全程不露臉（Faceless）」打造的個人內容生產工作台。

🌐 **線上預覽網站**：[https://rong958.github.io/rong-studio/](https://rong958.github.io/rong-studio/)

---

## 核心功能（V1）

1. **① AI 情報雷達**：
   * 自動抓取 **GitHub** 最新高增長 AI／自動化開源專案、**YouTube** AI 博主官方 RSS 更新。
   * 支援 **手動貼入 X / YouTube / GitHub 任何連結** 一鍵收入，並按 AI 價值評分篩選。
   * 一鍵點擊 **`+ 加入選題清單`** 送入策劃區。
2. **② 選題清單與 AI 腳本整理**：
   * 支援雙引擎切換：**Antigravity 反重力額度（免 API Key）** 或 **Google AI Studio 免費 Gemini API Key**。
   * 一鍵生成 **3 個爆款標題 + 封面大字 + 大學生口播逐字稿 + 實操分鏡清單**，內建「精簡口語化」「重寫開頭鉤子」。
3. **③ 錄製素材 & 一鍵生成剪映草稿**：
   * **內建提詞器 + 瀏覽器直接錄音**（或上傳音頻檔）。
   * **實操錄屏分段綁定**（推薦搭配 FocuSee / OBS）。
   * **生圖引擎切換**：支援 **`🍌 Nano Banana`** 與 **`🧪 Google AI Studio`** 切換，自動帶入你的個人 IP 角色一致性設定。
   * **一鍵匯出剪映 / CapCut 草稿**：自動寫入多軌道 `draft_content.json`、`draft_meta_info.json`、`subtitles.srt` 與打包素材（如本機安裝 `pyJianYingDraft` 會自動優先調用）。
4. **④ 個人 IP 卡通角色庫**：
   * 集中管理你的角色主基準圖（Reference）、固定外觀提示詞、以及 6 張常用情緒貼紙（講解、震驚、變現發光、踩坑、敲筆電、結尾比讚）。
5. **⑤ 多平台發佈與數據復盤（V3 預留）**：
   * 預留抖音 / TikTok / YouTube / X 數據看板與自動分發介面。

---

## 本機一鍵啟動（零額外依賴）

需要 Python 3.10+（核心服務使用標準庫，無需 `pip install` 即可啟動）：

```bash
git clone https://github.com/rong958/rong-studio.git
cd rong-studio
python server.py
```

Windows 使用者可直接雙擊 **`start.bat`**，會自動開啟 `http://127.0.0.1:8765`。

### 在 Antigravity（反重力）中使用（0 API Key 方案）
專案內建 `.antigravity/skills/rong-studio-workflow/SKILL.md`：
* 在設定頁將 AI 模式保持為 **Antigravity 反重力額度**；
* 或直接在反重力對話中對本專案說「幫我抓今天的 AI 情報／整理待策劃選題／用 Nano Banana 生成我的卡通 IP 角色圖」，即可零成本驅動整套工作台。
