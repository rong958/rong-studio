(() => {
  const LS_KEY = "rong_studio_v1_cloud_state";

  const state = {
    page: "radar",
    radarSource: "ALL",
    radarSearch: "",
    radarItems: [],
    topicStatusFilter: "ALL",
    topics: [],
    selectedTopicId: null,
    settings: {
      gemini_api_key: "",
      gemini_model: "gemini-helium",
      image_model: "gemini-nano-banana-2.1",
      tts_accent: "mandarin_natural",
      jianying_draft_dir: "C:\\Users\\你的使用者名\\AppData\\Local\\JianyingPro\\User Data\\Projects\\com.lveditor.draft",
      capcut_draft_dir: "C:\\Users\\你的使用者名\\AppData\\Local\\CapCut\\User Data\\Projects\\com.lveditor.draft",
      persona_prompt:
        "大學生自學 AI 實測博主，全程不露臉。說話直接、少術語、有真實踩坑感，重點強調省時、學習提效或大學生能實際落地的靠 AI 變現方式。",
    },
    ipProfile: {
      name: "Rong 卡通分身",
      style_prompt:
        "2D 扁平科技感卡通插畫風格，穿深藍連帽衛衣、戴無線耳機與後背包肩帶的大學生角色，旁邊漂浮一顆發光青藍色方塊 AI 助手。粗黑線條、清爽高對比賽璐璐上色、白色貼紙描邊、乾淨純白背景。",
      reference_image: "",
      stickers: [
        { id: "explain", label: "① 實操講解", pose: "單手指著浮空全息螢幕講解、表情自信微笑", image: "" },
        { id: "shock", label: "② 發現新神器", pose: "雙手抱頭震驚、眼睛睜大發現超強 AI 寶藏", image: "" },
        { id: "money", label: "③ 變現/省錢", pose: "雙眼閃耀金色光芒、手拿筆電與金幣閃光符號", image: "" },
        { id: "pitfall", label: "④ 踩坑/避雷", pose: "額頭冒冷汗、舉起紅色叉叉警告牌提醒避雷", image: "" },
        { id: "coding", label: "⑤ 實測敲代碼", pose: "專注敲擊筆電鍵盤、周圍飄著簡潔程式碼符號氣泡", image: "" },
        { id: "like", label: "⑥ 結尾引導", pose: "雙手比讚、開心眨眼求點讚收藏關注", image: "" },
      ],
    },
    lastGenImageUrl: "",
    lastExportPath: "",
    mediaRecorder: null,
    audioChunks: [],
    recInterval: null,
    recSeconds: 0,
    tpFontSize: 16,
    tpScrollTimer: null,
    styles: [],
    activeStyleId: "style_cel_tech",
    selectedStyleId: "style_cel_tech",
    drafts: [],
    memory: { rules: "", approved_samples: [] },
    clonedVoices: [],
    ttsSegments: [],
    ttsTopicId: null,
    voiceCloneBlobs: { source: null, consent: null },
    voiceCloneRecorder: null,
    remotionStyles: [],
    activeRemotionStyleId: "rm_style_rag_pastel",
    customMotionTemplates: [],
    activeCustomMotionId: null,
    rmPromptRefImage: "",
    remotionCfg: {
      template: "flow_cards",
      motionStyle: "camera_tour",
      ratio: "16:9",
      durationSec: 7,
      badge: "RONG STUDIO · 原理拆解",
      title: "RAG 的運作流程",
      footer: "將用戶提問向量化，從資料庫檢索相關內容，重組上下文並生成精準回答。",
      prompt: "",
      items: [
        {
          label: "提問向量化",
          value: "Embedding",
          desc: "把問題轉成 AI 看懂的數字向量",
          score: 35,
          art_prompt: "cute 2D anime tech college student girl in dark hoodie holding phone with question mark bubble and glowing floating translucent cyan vector cube",
          image: "",
        },
        {
          label: "向量庫檢索",
          value: "Search",
          desc: "從知識庫快速找出最相關片段",
          score: 65,
          art_prompt: "isometric stacked blue-purple cylindrical vector database servers with small glowing data cubes and a clean magnifying glass searching them",
          image: "",
        },
        {
          label: "上下文重構",
          value: "Augment",
          desc: "把檢索資料與提問整合成提示詞",
          score: 85,
          art_prompt: "cute floating mini round white-blue AI robot holding a glowing parchment scroll document in one hand and an AI microchip in the other",
          image: "",
        },
        {
          label: "精準生成回答",
          value: "Generate",
          desc: "大模型依據資料輸出正確答案",
          score: 100,
          art_prompt: "cute mini AI robot typing on a compact desktop monitor showing a clean document answer with a glowing yellow lightbulb icon floating above",
          image: "",
        },
      ],
    },
    rmRafId: null,
  };

  const DEFAULT_REMOTION_STYLES = [
    {
      id: "rm_style_rag_pastel",
      name: "🧊 日系藍紫科普風",
      bg_start: "#cfe9f7",
      bg_end: "#e5d8f8",
      card_bg: "#ffffff",
      card_border: "#93c5fd",
      accent: "#4a78c2",
      highlight: "#7c5cbf",
      text_primary: "#1e294b",
      text_muted: "#475569",
      grid_style: "circuit",
      corner_radius: 20,
      ref_image: "",
    },
    {
      id: "rm_style_neon",
      name: "🌌 深海霓虹科技",
      bg_start: "#0b1120",
      bg_end: "#111c36",
      card_bg: "#1e293b",
      card_border: "#334155",
      accent: "#22d3ee",
      highlight: "#fde047",
      text_primary: "#f8fafc",
      text_muted: "#94a3b8",
      grid_style: "tech_grid",
      corner_radius: 16,
      ref_image: "",
    },
    {
      id: "rm_style_apple",
      name: "☀️ 極簡蘋果白",
      bg_start: "#f8fafc",
      bg_end: "#e2e8f0",
      card_bg: "#ffffff",
      card_border: "#cbd5e1",
      accent: "#2563eb",
      highlight: "#d97706",
      text_primary: "#0f172a",
      text_muted: "#64748b",
      grid_style: "dots",
      corner_radius: 20,
      ref_image: "",
    },
    {
      id: "rm_style_cyber_red",
      name: "🔥 賽博紅金衝擊",
      bg_start: "#140910",
      bg_end: "#240d1b",
      card_bg: "#261321",
      card_border: "#4c1d3d",
      accent: "#f43f5e",
      highlight: "#fbbf24",
      text_primary: "#fff1f2",
      text_muted: "#fda4af",
      grid_style: "tech_grid",
      corner_radius: 12,
      ref_image: "",
    },
    {
      id: "rm_style_warm_note",
      name: "📒 暖系筆記紙",
      bg_start: "#fffbeb",
      bg_end: "#fef3c7",
      card_bg: "#ffffff",
      card_border: "#fcd34d",
      accent: "#ea580c",
      highlight: "#059669",
      text_primary: "#1c1917",
      text_muted: "#78716c",
      grid_style: "dots",
      corner_radius: 16,
      ref_image: "",
    },
  ];

  const ACCENT_PROMPTS = {
    mandarin_natural:
      "Speak in clear, natural standard Mainland Mandarin Chinese with a steady conversational creator pace, without Taiwanese accent.",
    mandarin_casual:
      "Speak in natural, friendly, youthful Mainland Mandarin Chinese like a college student chatting with friends, without Taiwanese accent.",
    mandarin_tech:
      "Speak in crisp, energetic tech-review standard Mainland Mandarin Chinese with clear emphasis on key terms, without Taiwanese accent.",
    taiwan_casual:
      "Speak in natural, warm, conversational Taiwanese Mandarin Chinese.",
    english_natural:
      "Speak in clear, natural, engaging American English creator tone.",
  };

  const PRESET_VOICES = [
    { id: "Puck", label: "Puck（活力男聲・推薦）" },
    { id: "Orus", label: "Orus（沉穩科技解說）" },
    { id: "Fenrir", label: "Fenrir（磁性低沉男聲）" },
    { id: "Kore", label: "Kore（清晰知性女聲）" },
    { id: "Zephyr", label: "Zephyr（輕快活潑女聲）" },
  ];

  const DEFAULT_STYLES = [
    {
      id: "style_cel_tech",
      name: "⚡ 賽璐璐科技動畫風",
      tags: "AI工具實測、不露臉科技、高點擊",
      palette: "深海藍 #0F172A + 科技青 #06B6D4 + 亮黃 #FACC15 + 純白高光",
      negative: "禁止寫實照片質感、禁止 3D 寫實皮膚、禁止亂碼文字、禁止畫面雜亂",
      bible:
        "現代日系 2D 賽璐璐動畫影集風格：均勻俐落的 2px 深炭灰描邊、兩層硬邊賽璐璐陰影、乾淨科技感漸層背景與微發光全息 UI 元素，人物表情生動有張力，構圖留出上下安全區。",
      anchor_image: "",
    },
    {
      id: "style_kurzgesagt",
      name: "🖍️ 扁平幾何科普動畫風",
      tags: "知識解說、原理科普、YouTube爆款",
      palette: "深靛紫 #1E1B4B + 霓虹青 #22D3EE + 珊瑚橘 #FB7185 + 暖黃 #FDE047",
      negative: "禁止黑色粗描邊、禁止寫實紋理、禁止複雜文字、禁止暗沉灰濛",
      bible:
        "Kurzgesagt 風格極簡無邊線扁平向量動畫：純幾何圓潤造型、高飽和撞色漸層、發光點點星塵與流暢視覺隱喻圖表，適合一眼看懂抽象 AI 概念與數據對比。",
      anchor_image: "",
    },
    {
      id: "style_warm_comic",
      name: "📒 暖系大學生漫畫日常風",
      tags: "自學日記、宿舍日常、副業故事",
      palette: "暖米白 #FFFBEB + 丹寧藍 #2563EB + 橘紅 #F97316 + 柔和木色",
      negative: "禁止冰冷賽博暗黑、禁止過度誇張恐怖臉、禁止模糊雜點",
      bible:
        "治癒系輕漫畫動畫風格：柔和手繪感線條、微紙紋水彩平塗質感、大學宿舍書桌與筆電咖啡生活細節，親切有共鳴，像跟同學面對面聊天講故事。",
      anchor_image: "",
    },
    {
      id: "style_whiteboard_neon",
      name: "🖤 黑白手繪線稿＋螢光點綴",
      tags: "思維拆解、賺錢邏輯、高完播率",
      palette: "純白紙底 #FFFFFF + 炭黑墨線 #111827 + 螢光黃 #FACC15 + 強調紅 #EF4444",
      negative: "禁止全彩複雜背景、禁止寫實人物、禁止雜亂陰影",
      bible:
        "極簡手繪白板漫畫動畫風：乾淨純白背景、俐落馬克筆黑色線條與極簡 Q 版人物，只用螢光黃與紅色高亮最關鍵的 1 個核心道具或箭頭，視覺極度聚焦。",
      anchor_image: "",
    },
  ];

  const DEFAULT_DATA = {
    radarItems: [
      {
        id: "seed_gh_1",
        source: "GitHub",
        title: "GuanYixuan/pyJianYingDraft — 用 Python 批次生成剪映/CapCut 多軌道草稿",
        url: "https://github.com/GuanYixuan/pyJianYingDraft",
        author: "GuanYixuan",
        summary: "適合大學生不露臉實測「10 分鐘半自動出片」教學，視覺反差極強，留言區轉換率高。",
        money_tag: "效率神器 / 漲粉教學",
        ai_score: 9.5,
        published_at: "精選推薦",
        status: "added",
      },
      {
        id: "seed_yt_1",
        source: "YouTube",
        title: "大學生週末用 AI 做課堂錄音自動轉複習卡片工具（真實變現拆解）",
        url: "https://www.youtube.com/results?search_query=AI+study+tool",
        author: "AI Indie Builders",
        summary: "切中大學生考前剛需，可翻拍成「我花 2 小時免費復刻這個 AI 學習神器」實錄。",
        money_tag: "大學生變現思路",
        ai_score: 9.1,
        published_at: "精選推薦",
        status: "new",
      },
      {
        id: "seed_x_1",
        source: "X",
        title: "不露臉 AI 科普博主都在用的動態圖表神器 Remotion + 免費開源配音組合",
        url: "https://x.com/search?q=remotion%20ai%20video",
        author: "@ai_workflow_daily",
        summary: "解決不露臉影片「只有錄屏太單調」的痛點，非常適合拍工具對比評測。",
        money_tag: "不露臉必備工具",
        ai_score: 8.8,
        published_at: "精選推薦",
        status: "new",
      },
    ],
    topics: [
      {
        id: "topic_welcome_1",
        source: "GitHub",
        source_url: "https://github.com/GuanYixuan/pyJianYingDraft",
        title: "大學生不露臉做 AI 自媒體：我做了一個一鍵出剪映草稿的純網頁工作台",
        status: "script_ready",
        title_candidates: [
          "大學生不露臉做 AI 帳號：我用 Gemini API 把剪輯時間砍掉 80%",
          "別再手動上字幕了！我把抓新聞、寫稿、生IP貼紙到剪映草稿做成純網頁工作台",
          "0 基礎自學 AI 實錄 #01：用每月 $10 贈金打造我的 Rong Studio 工作台",
        ],
        selected_title_index: 0,
        cover_text: "不露臉AI｜一鍵出剪映草稿",
        script:
          "【0-5秒 鉤子】如果你跟我一樣是大學生，想靠自學 AI 做自媒體賺點生活費、但又不想露臉，剪片絕對是最勸退你的那關。\n" +
          "【5-25秒 痛點】以前我錄完一段操作畫面，光是找選題、寫口播稿、生封面跟對字幕，一條片就要花掉整個晚上。\n" +
          "【25-70秒 實操演示】所以我乾脆做了一個純網頁工作台 Rong Studio，接上谷歌每月送的 API 贈金：自動抓 GitHub 跟 YouTube 熱門 AI 項目，一鍵整理逐字稿、一鍵生我的專屬卡通 IP 6 連貼紙。\n" +
          "【70-90秒 結尾引導】對著提詞器錄完音、把錄屏拖進來，點一下「生成剪映草稿」，字幕、配音、透明貼紙直接寫進剪映資料夾！點讚收藏留言「工作台」領開源連結！",
        shots: [
          { id: "s1", time_range: "0-5s", type: "AI配圖", prompt: "大學生宿舍書桌筆電螢幕滿滿剪輯軌道，卡通IP角色抱頭崩潰表情", sticker: "pitfall", status: "pending", asset_file: "" },
          { id: "s2", time_range: "5-45s", type: "實操錄屏", prompt: "展示 Rong Studio 情報雷達一鍵加選題、Gemini 生成腳本的畫面", sticker: "explain", status: "pending", asset_file: "" },
          { id: "s3", time_range: "45-90s", type: "實操錄屏", prompt: "點擊生成剪映草稿，打開剪映展示自動排好的多軌道工程", sticker: "like", status: "pending", asset_file: "" },
        ],
        voiceover_file: "",
        cover_file: "",
        ai_engine_used: "範例選題",
        last_export_path: "",
      },
    ],
  };

  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(window._rsToast);
    window._rsToast = setTimeout(() => el.classList.add("hidden"), 3600);
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function statusLabel(s) {
    if (s === "script_ready") return "腳本完成";
    if (s === "draft_exported") return "已產草稿";
    return "待策劃";
  }

  function imageModelShortName(m) {
    if (m === "gemini-nano-banana-3") return "Nano Banana 3";
    if (m === "gemini-3-pro-image") return "Nano Banana Pro";
    if (m === "gemini-3.1-flash-lite-image") return "Nano Banana 2 Lite";
    return "Nano Banana 2.1";
  }

  function migrateDeprecatedModels() {
    const validText = new Set(["gemini-helium", "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-4-neon", "gemini-4-carbon"]);
    const validImg = new Set(["gemini-nano-banana-2.1", "gemini-nano-banana-3", "gemini-3-pro-image", "gemini-3.1-flash-lite-image"]);
    if (!validText.has(state.settings.gemini_model)) {
      state.settings.gemini_model = "gemini-helium";
    }
    if (!validImg.has(state.settings.image_model)) {
      state.settings.image_model = "gemini-nano-banana-2.1";
    }
  }

  function requireApiKey() {
    const key = (state.settings.gemini_api_key || "").trim();
    if (!key) {
      toast("請先填入你的 Google Gemini API Key！");
      syncSettingsUI();
      $("settingsModal").classList.remove("hidden");
      setTimeout(() => $("setGeminiKey").focus(), 60);
      return null;
    }
    return key;
  }

  // ==================== Storage (IndexedDB) ====================
  async function saveState() {
    const payload = {
      radarItems: state.radarItems,
      topics: state.topics,
      settings: state.settings,
      ipProfile: state.ipProfile,
      styles: state.styles,
      activeStyleId: state.activeStyleId,
      drafts: state.drafts,
      memory: state.memory,
      clonedVoices: state.clonedVoices,
      remotionCfg: state.remotionCfg,
      remotionStyles: state.remotionStyles,
      activeRemotionStyleId: state.activeRemotionStyleId,
      customMotionTemplates: state.customMotionTemplates,
      activeCustomMotionId: state.activeCustomMotionId,
    };
    try {
      if (window.RongWeb) {
        await window.RongWeb.kvSet("app_state", payload);
      } else {
        localStorage.setItem(LS_KEY, JSON.stringify(payload));
      }
    } catch (_) {}
  }

  async function loadState() {
    try {
      let parsed = window.RongWeb ? await window.RongWeb.kvGet("app_state") : null;
      if (!parsed) {
        const raw = localStorage.getItem(LS_KEY);
        if (raw) parsed = JSON.parse(raw);
      }
      if (parsed) {
        state.radarItems = parsed.radarItems || DEFAULT_DATA.radarItems;
        state.topics = parsed.topics || DEFAULT_DATA.topics;
        state.settings = { ...state.settings, ...(parsed.settings || {}) };
        state.ipProfile = { ...state.ipProfile, ...(parsed.ipProfile || {}) };
        state.styles = Array.isArray(parsed.styles) && parsed.styles.length ? parsed.styles : structuredClone(DEFAULT_STYLES);
        state.activeStyleId = parsed.activeStyleId || state.styles[0].id;
        state.selectedStyleId = state.activeStyleId;
        state.drafts = Array.isArray(parsed.drafts) ? parsed.drafts : [];
        state.memory = parsed.memory && typeof parsed.memory === "object"
          ? { rules: parsed.memory.rules || "", approved_samples: Array.isArray(parsed.memory.approved_samples) ? parsed.memory.approved_samples : [] }
          : { rules: "", approved_samples: [] };
        state.clonedVoices = Array.isArray(parsed.clonedVoices) ? parsed.clonedVoices : [];
        if (parsed.remotionCfg && typeof parsed.remotionCfg === "object") {
          state.remotionCfg = { ...state.remotionCfg, ...parsed.remotionCfg };
        }
        state.remotionStyles = Array.isArray(parsed.remotionStyles) && parsed.remotionStyles.length
          ? parsed.remotionStyles
          : structuredClone(DEFAULT_REMOTION_STYLES);
        if (!state.remotionStyles.some((s) => s.id === "rm_style_rag_pastel")) {
          state.remotionStyles.unshift(structuredClone(DEFAULT_REMOTION_STYLES[0]));
        }
        state.activeRemotionStyleId = parsed.activeRemotionStyleId || state.remotionStyles[0].id;
        state.customMotionTemplates = Array.isArray(parsed.customMotionTemplates) ? parsed.customMotionTemplates : [];
        state.activeCustomMotionId = parsed.activeCustomMotionId || state.customMotionTemplates[0]?.id || null;
        if (!state.remotionCfg.motionStyle) state.remotionCfg.motionStyle = "camera_tour";
        migrateDeprecatedModels();
        return;
      }
    } catch (_) {}
    state.radarItems = structuredClone(DEFAULT_DATA.radarItems);
    state.topics = structuredClone(DEFAULT_DATA.topics);
    state.styles = structuredClone(DEFAULT_STYLES);
    state.remotionStyles = structuredClone(DEFAULT_REMOTION_STYLES);
    state.activeRemotionStyleId = state.remotionStyles[0].id;
    state.customMotionTemplates = [];
    state.activeCustomMotionId = null;
    state.activeStyleId = state.styles[0].id;
    state.selectedStyleId = state.activeStyleId;
  }

  function buildCreatorMemoryBlock() {
    const rules = (state.memory?.rules || "").trim();
    const samples = (state.memory?.approved_samples || []).slice(0, 2);
    if (!rules && !samples.length) return "";
    let block = "\n【創作者長期記憶庫（必須嚴格遵守你的個人改稿習慣）】\n";
    if (rules) block += `習慣與禁忌規則：\n${rules}\n`;
    if (samples.length) {
      block += "你過去親自審定喜歡的腳本口吻範例：\n";
      samples.forEach((sm, idx) => {
        block += `範例${idx + 1}：「${String(sm.script || "").slice(0, 240)}」\n`;
      });
    }
    return block + "\n";
  }

  function getActiveStyle() {
    return state.styles.find((s) => s.id === state.activeStyleId) || state.styles[0] || DEFAULT_STYLES[0];
  }

  function buildStyleBibleBlock(styleObj) {
    if (!styleObj) return "";
    return (
      `【全片強制視覺一致性聖經：${styleObj.name}】\n` +
      `- 畫風與線條光影：${styleObj.bible}\n` +
      `- 固定色盤：${styleObj.palette}\n` +
      `- 嚴格禁止事項：${styleObj.negative}\n`
    );
  }

  // ==================== Direct Google Gemini API Calls ====================
  async function callGeminiTextJson(prompt) {
    const key = requireApiKey();
    if (!key) throw new Error("尚未設定 Gemini API Key");
    const model = (state.settings.gemini_model || "gemini-helium").trim();
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: "application/json",
          },
        }),
      }
    );
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
    const txt = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    const match = txt.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (!match) throw new Error("模型未回傳合法 JSON 格式");
    return { parsed: JSON.parse(match[0]), model };
  }

  async function callGeminiVisionJson(prompt, imageDataUrl) {
    const key = requireApiKey();
    if (!key) throw new Error("尚未設定 Gemini API Key");
    const model = (state.settings.gemini_model || "gemini-helium").trim();
    const parts = [{ text: prompt }];
    if (imageDataUrl && imageDataUrl.startsWith("data:image/")) {
      const m = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (m) parts.unshift({ inlineData: { mimeType: m[1], data: m[2] } });
    }
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { temperature: 0.4, responseMimeType: "application/json" },
        }),
      }
    );
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
    const txt = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    const match = txt.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("視覺模型未回傳合法 JSON");
    return JSON.parse(match[0]);
  }

  async function callGeminiImage({ prompt, referenceDataUrl = "", referenceDataUrls = [], modelOverride = "" }) {
    const key = requireApiKey();
    if (!key) throw new Error("尚未設定 Gemini API Key");
    const model = (modelOverride || state.settings.image_model || "gemini-nano-banana-2.1").trim();

    const parts = [];
    const allRefs = [...referenceDataUrls];
    if (referenceDataUrl) allRefs.push(referenceDataUrl);
    const seen = new Set();
    for (const ref of allRefs) {
      if (!ref || seen.has(ref) || !ref.startsWith("data:image/")) continue;
      seen.add(ref);
      const m = ref.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (m) parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
    }
    parts.push({ text: prompt });

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
        }),
      }
    );
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);

    for (const cand of data.candidates || []) {
      for (const p of cand?.content?.parts || []) {
        const inline = p.inlineData || p.inline_data;
        if (inline?.data) {
          const mime = inline.mimeType || inline.mime_type || "image/png";
          return { dataUrl: `data:${mime};base64,${inline.data}`, model };
        }
      }
    }
    throw new Error("模型未回傳圖片（請嘗試切換 Nano Banana 模型或簡化描述）");
  }

  function openLightbox(src, title, filename = "rong_studio_image.png") {
    if (!src) return;
    $("lightboxTitle").textContent = title || "大圖預覽";
    $("lightboxImg").src = src;
    $("lightboxDownload").href = src;
    $("lightboxDownload").setAttribute("download", filename);
    $("imageLightboxModal").classList.remove("hidden");
  }

  function closeLightbox() {
    $("imageLightboxModal").classList.add("hidden");
  }

  // ==================== Navigation ====================
  function switchPage(page) {
    state.page = page;
    document.querySelectorAll(".page-section").forEach((el) => el.classList.add("hidden"));
    const target = $("page-" + page);
    if (target) target.classList.remove("hidden");
    document.querySelectorAll(".nav-btn, .nav-mobile-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === page);
    });
    if (page === "studio") renderStudio();
    if (page === "ip") renderIpPage();
    if (page === "styles") renderStylesPage();
    if (page === "remotion") renderRemotionPage();
  }

  // ==================== Page 1: Radar ====================
  function renderRadar() {
    const q = state.radarSearch.trim().toLowerCase();
    const visible = state.radarItems.filter((item) => {
      if (item.status === "ignored") return false;
      const okSrc = state.radarSource === "ALL" || item.source === state.radarSource;
      const okQ =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.summary || "").toLowerCase().includes(q) ||
        (item.money_tag || "").toLowerCase().includes(q);
      return okSrc && okQ;
    });
    visible.sort((a, b) => Number(b.ai_score || 0) - Number(a.ai_score || 0));

    $("radarCountBadge").textContent = String(state.radarItems.filter((i) => i.status !== "ignored").length);
    const grid = $("radarGrid");
    if (!visible.length) {
      grid.innerHTML = `<div class="card muted" style="grid-column: 1 / -1; text-align:center; padding: 32px;">目前沒有符合條件的情報，點擊右上角「↻ 立即抓取情報」或「+ 手動貼入連結」。</div>`;
      return;
    }

    grid.innerHTML = visible
      .map((item) => {
        const added = item.status === "added";
        return `
        <article class="card radar-card">
          <div class="stack-sm">
            <div class="tag-row">
              <div class="row-wrap">
                <span class="pill">${escapeHtml(item.source)}</span>
                <span class="pill pill-accent">${escapeHtml(item.money_tag || "AI 效率")}</span>
              </div>
              <span class="mono muted">AI分 ${Number(item.ai_score || 8.0).toFixed(1)} · ${escapeHtml(item.published_at || "")}</span>
            </div>
            <h3 class="radar-title">${escapeHtml(item.title)}</h3>
            <p class="radar-summary">${escapeHtml(item.summary)}</p>
          </div>
          <div class="radar-foot">
            <div class="row-wrap">
              <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener" class="btn btn-sm" style="text-decoration:none;">查看原文 ↗</a>
              <button class="btn btn-sm muted" type="button" data-ignore-id="${escapeHtml(item.id)}">忽略</button>
            </div>
            <button class="btn btn-sm ${added ? "btn-soft" : "btn-primary"}" type="button" data-add-radar="${escapeHtml(item.id)}">
              ${added ? "✓ 前往選題" : "+ 加入選題清單"}
            </button>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-ignore-id]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const item = state.radarItems.find((i) => i.id === btn.dataset.ignoreId);
        if (item) item.status = "ignored";
        await saveState();
        renderRadar();
        toast("已隱藏該情報");
      })
    );
    grid.querySelectorAll("[data-add-radar]").forEach((btn) =>
      btn.addEventListener("click", () => addRadarToTopic(btn.dataset.addRadar))
    );
  }

  async function syncRadar() {
    const btn = $("syncRadarBtn");
    btn.disabled = true;
    btn.textContent = "抓取中...";
    try {
      let added = 0;
      try {
        const d = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
        const r = await fetch(
          `https://api.github.com/search/repositories?q=${encodeURIComponent(`(ai OR agent OR automation OR mcp) created:>${d} stars:>200`)}&sort=stars&order=desc&per_page=8`
        );
        const data = await r.json();
        for (const repo of data.items || []) {
          if (state.radarItems.some((x) => x.url === repo.html_url)) continue;
          state.radarItems.unshift({
            id: "gh_" + repo.id,
            source: "GitHub",
            title: `${repo.full_name} (★ ${repo.stargazers_count.toLocaleString()})`,
            url: repo.html_url,
            author: repo.owner?.login || "",
            summary: repo.description || "熱門開源 AI 項目",
            money_tag: "待 AI 評分",
            ai_score: 8.5,
            published_at: (repo.created_at || "").slice(0, 10),
            status: "new",
          });
          added++;
        }
      } catch (_) {}

      const ytChannels = [
        { name: "Matt Wolfe", id: "UChpleBmo18P08aKCIgti38g" },
        { name: "Matthew Berman", id: "UCawZsQWqfGSbCI5yjkdVkTA" },
        { name: "AI Jason", id: "UCrXSVX9a1mj8l0CMLwKgMVw" },
      ];
      for (const ch of ytChannels) {
        try {
          const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${ch.id}`;
          const r = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`);
          const data = await r.json();
          for (const it of (data.items || []).slice(0, 2)) {
            if (!it.link || state.radarItems.some((x) => x.url === it.link)) continue;
            state.radarItems.unshift({
              id: "yt_" + btoa(it.link).slice(-10),
              source: "YouTube",
              title: it.title || "YouTube AI 新片",
              url: it.link,
              author: ch.name,
              summary: `來自 ${ch.name} 的最新 AI 教學／案例影片`,
              money_tag: "待 AI 評分",
              ai_score: 8.4,
              published_at: (it.pubDate || "").slice(0, 10),
              status: "new",
            });
            added++;
          }
        } catch (_) {}
      }

      await saveState();
      renderRadar();
      toast(`抓取完成！新增 ${added} 筆 GitHub / YouTube 情報，可點「✨ AI 翻譯與評分」篩選！`);
    } catch (e) {
      toast("抓取失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "↻ 立即抓取情報";
    }
  }

  async function aiScoreRadar() {
    const targets = state.radarItems.filter((i) => i.status !== "ignored").slice(0, 12);
    if (!targets.length) return toast("目前沒有情報可以評分");
    const btn = $("aiScoreRadarBtn");
    btn.disabled = true;
    btn.textContent = "Gemini 評分中...";
    try {
      const compact = targets.map((t) => ({ id: t.id, source: t.source, title: t.title, summary: t.summary }));
      const prompt =
        `你是大學生不露臉 AI 自媒體選題總監。請閱讀以下 AI 情報清單，幫每一筆翻譯成吸引人的繁體中文重點摘要（說明為什麼適合大學生學習或靠 AI 變現），給予 6.0~9.9 的推薦評分，並標註一個 4~8 字標籤。${buildCreatorMemoryBlock()}\n` +
        `嚴格回傳 JSON 物件：{"items":[{"id":"原id","summary":"繁體中文一句話切入摘要","money_tag":"變現/效率標籤","ai_score":9.2}]}\n\n` +
        JSON.stringify(compact);
      const { parsed } = await callGeminiTextJson(prompt);
      const map = {};
      for (const row of parsed.items || []) map[row.id] = row;
      let updated = 0;
      for (const item of state.radarItems) {
        const hit = map[item.id];
        if (hit) {
          if (hit.summary) item.summary = hit.summary;
          if (hit.money_tag) item.money_tag = hit.money_tag;
          if (hit.ai_score) item.ai_score = Number(hit.ai_score);
          updated++;
        }
      }
      await saveState();
      renderRadar();
      toast(`✓ Gemini 已完成 ${updated} 筆情報的中文翻譯摘要與變現評分！`);
    } catch (e) {
      toast("AI 評分失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ AI 翻譯與評分";
    }
  }

  async function addRadarToTopic(id) {
    const item = state.radarItems.find((i) => i.id === id);
    if (!item) return;
    if (item.status === "added") {
      switchPage("topics");
      return;
    }
    const created = {
      id: "t_" + Date.now(),
      source: item.source,
      source_url: item.url,
      title: item.title,
      status: "todo",
      title_candidates: [],
      selected_title_index: 0,
      cover_text: "",
      script: "",
      shots: [
        { id: "s1", time_range: "0-5s", type: "AI配圖", prompt: `開場痛點：${item.title}`, sticker: "shock", status: "pending", asset_file: "" },
        { id: "s2", time_range: "5-50s", type: "實操錄屏", prompt: "核心操作流程錄屏", sticker: "explain", status: "pending", asset_file: "" },
        { id: "s3", time_range: "50-85s", type: "實操錄屏", prompt: "最終成果展示與結尾引導", sticker: "like", status: "pending", asset_file: "" },
      ],
      voiceover_file: "",
      cover_file: "",
      ai_engine_used: "",
      last_export_path: "",
    };
    state.topics.unshift(created);
    item.status = "added";
    state.selectedTopicId = created.id;
    await saveState();
    renderRadar();
    renderTopics();
    toast("已加入選題清單！切到「② 選題與 AI 腳本」一鍵整理。");
  }

  // ==================== Page 2: Topics ====================
  function getCurrentTopic() {
    if (!state.topics.length) return null;
    return state.topics.find((t) => t.id === state.selectedTopicId) || state.topics[0];
  }

  function renderTopics() {
    $("topicCountBadge").textContent = String(state.topics.length);
    const list = state.topics.filter(
      (t) => state.topicStatusFilter === "ALL" || t.status === state.topicStatusFilter
    );
    const cur = getCurrentTopic();
    if (cur) state.selectedTopicId = cur.id;

    const container = $("topicListContainer");
    container.innerHTML =
      list
        .map(
          (t) => `
      <div class="topic-item ${cur && cur.id === t.id ? "active" : ""}" role="button" tabindex="0" data-select-topic="${escapeHtml(t.id)}">
        <div class="row-between" style="font-size: 11.5px; gap: 6px;">
          <span class="muted mono">${escapeHtml(t.source || "自訂")}</span>
          <div class="row-wrap" style="gap: 4px;">
            <span class="pill ${t.status === "draft_exported" ? "pill-success" : ""}">${statusLabel(t.status)}</span>
            <button type="button" class="btn btn-sm btn-danger" data-del-topic="${escapeHtml(t.id)}" title="刪除此選題與腳本" style="padding: 2px 6px; font-size: 11px; line-height: 1.2;">🗑️</button>
          </div>
        </div>
        <div class="topic-item-title">${escapeHtml(t.title)}</div>
      </div>`
        )
        .join("") || `<div class="muted" style="text-align:center; padding: 20px; font-size: 12.5px;">暫無選題</div>`;

    container.querySelectorAll("[data-select-topic]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedTopicId = el.dataset.selectTopic;
        renderTopics();
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          state.selectedTopicId = el.dataset.selectTopic;
          renderTopics();
        }
      });
    });

    container.querySelectorAll("[data-del-topic]").forEach((btn) =>
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const delId = btn.dataset.delTopic;
        state.topics = state.topics.filter((t) => t.id !== delId);
        if (state.selectedTopicId === delId) {
          state.selectedTopicId = state.topics[0]?.id || null;
        }
        if (state.ttsTopicId === delId) {
          state.ttsTopicId = null;
          state.ttsSegments = [];
        }
        await saveState();
        renderTopics();
        toast("已刪除該選題與腳本");
      })
    );

    if (!cur) {
      $("topicDetailCard").classList.add("hidden");
      return;
    }
    $("topicDetailCard").classList.remove("hidden");
    $("tdSourceBadge").textContent = cur.source || "自訂靈感";
    $("tdStatusBadge").textContent = statusLabel(cur.status);
    $("tdEngineBadge").textContent = cur.ai_engine_used ? `模型：${cur.ai_engine_used}` : "";
    $("tdTitleInput").value = cur.title || "";
    $("tdCoverTextInput").value = cur.cover_text || "";
    $("tdScriptInput").value = cur.script || "";
    updateDurationEst(cur.script || "");

    const link = $("tdSourceLink");
    if (cur.source_url) {
      link.href = cur.source_url;
      link.classList.remove("hidden");
    } else {
      link.classList.add("hidden");
    }

    const cands = cur.title_candidates || [];
    $("tdTitleCandidates").innerHTML = cands.length
      ? cands
          .map(
            (c, idx) => `
        <label class="row-wrap" style="font-size: 13px; cursor: pointer;">
          <input type="radio" name="tdTitlePick" value="${idx}" ${idx === (cur.selected_title_index || 0) ? "checked" : ""} />
          <span>${escapeHtml(c)}</span>
        </label>`
          )
          .join("")
      : `<div class="muted" style="font-size: 12.5px;">點擊「✨ AI 一鍵整理腳本」由 Gemini 自動生成 3 個爆款標題</div>`;

    $("tdTitleCandidates").querySelectorAll("input[name='tdTitlePick']").forEach((r) =>
      r.addEventListener("change", () => {
        const idx = Number(r.value);
        cur.selected_title_index = idx;
        if (cur.title_candidates[idx]) {
          cur.title = cur.title_candidates[idx];
          $("tdTitleInput").value = cur.title;
        }
        persistCurrentTopic(true);
      })
    );

    renderShotsTable(cur);
  }

  function updateDurationEst(script) {
    const chars = (script || "").replace(/【[^】]*】|\s+/g, "").length;
    const sec = Math.max(10, Math.round(chars / 4.5));
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    $("tdDurationEst").textContent = `約 ${chars} 字 · 預估 ${m}:${s}`;
  }

  function renderShotsTable(cur) {
    const tbody = $("tdShotsTbody");
    const shots = cur.shots || [];
    const stickerOpts = (state.ipProfile.stickers || [])
      .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.label)}</option>`)
      .join("");

    tbody.innerHTML = shots
      .map(
        (sh, i) => `
      <tr>
        <td><input class="input" style="padding:4px 6px;" data-shot-idx="${i}" data-shot-field="time_range" value="${escapeHtml(sh.time_range || "")}" /></td>
        <td>
          <select class="select" style="padding:4px 6px;" data-shot-idx="${i}" data-shot-field="type">
            <option value="動畫分鏡" ${sh.type === "動畫分鏡" ? "selected" : ""}>動畫分鏡</option>
            <option value="AI配圖" ${sh.type === "AI配圖" ? "selected" : ""}>AI配圖</option>
            <option value="實操錄屏" ${sh.type === "實操錄屏" ? "selected" : ""}>實操錄屏</option>
            <option value="動效卡片" ${sh.type === "動效卡片" ? "selected" : ""}>動效卡片</option>
          </select>
        </td>
        <td><input class="input" style="padding:4px 8px;" data-shot-idx="${i}" data-shot-field="prompt" value="${escapeHtml(sh.prompt || "")}" /></td>
        <td>
          <select class="select" style="padding:4px 6px;" data-shot-idx="${i}" data-shot-field="sticker">
            ${stickerOpts}
          </select>
        </td>
        <td><button type="button" class="btn btn-sm btn-danger" data-del-shot="${i}">✕</button></td>
      </tr>`
      )
      .join("");

    shots.forEach((sh, i) => {
      const sel = tbody.querySelector(`select[data-shot-idx="${i}"][data-shot-field="sticker"]`);
      if (sel && sh.sticker) sel.value = sh.sticker;
    });

    tbody.querySelectorAll("[data-shot-field]").forEach((el) =>
      el.addEventListener("change", () => {
        cur.shots[Number(el.dataset.shotIdx)][el.dataset.shotField] = el.value;
        persistCurrentTopic(true);
      })
    );
    tbody.querySelectorAll("[data-del-shot]").forEach((btn) =>
      btn.addEventListener("click", () => {
        cur.shots.splice(Number(btn.dataset.delShot), 1);
        persistCurrentTopic(true);
        renderShotsTable(cur);
      })
    );
  }

  async function persistCurrentTopic(silent = false) {
    const cur = getCurrentTopic();
    if (!cur) return;
    cur.title = $("tdTitleInput").value.trim() || cur.title;
    cur.cover_text = $("tdCoverTextInput").value.trim();
    cur.script = $("tdScriptInput").value;
    await saveState();
    if (!silent) toast("選題修改已儲存");
  }

  async function runAiScript(action = "full") {
    const cur = getCurrentTopic();
    if (!cur) return;
    await persistCurrentTopic(true);

    const btn = $("btnAiGenerateScript");
    btn.disabled = true;
    btn.textContent = "Gemini 專業編劇中...";
    try {
      const persona = state.settings.persona_prompt || "";
      const styleMode = $("scriptSkillSelect")?.value || "cartoon_anim";
      const activeStyle = getActiveStyle();
      const styleRules = {
        cartoon_anim:
          `採用【全動畫／卡通解說短片架構（無需錄屏、5-6格連貫動畫分鏡）】：全程用生動的卡通故事畫面＋視覺隱喻講解！每格分鏡 type 統一填「動畫分鏡」，並嚴格遵守目前選用的風格聖經「${activeStyle.name}」，每格 visual_prompt 必須標註與上一格的場景連貫性與固定主角動作，讓整支片像一部連貫動畫。`,
        viral_hook:
          "採用【爆款痛點實測架構 (ShortVideo-AI + Vyral 5拍留存法)】：0-3秒直接拋出強反差結果或大學生痛點鉤子（絕不說廢話開場），3-15秒放大傳統做法有多浪費時間，15-55秒分 3 步直給核心實操（每 10 秒埋一個小反轉/視覺刺激），55-75秒秀出成果前後對比，75-85秒用低門檻福利引導留言收藏。",
        tutorial_step:
          "採用【高收藏實操教學架構】：0-3秒先展示最終做好的驚豔成果畫面，3-15秒一句話說明「免費/0基礎/幾分鐘搞定」，15-65秒精準拆解 3 個傻瓜步驟（每步一句口語人話＋具體畫面指令），65-80秒總結 1 個最容易踩的坑並引導收藏照做。",
        money_case:
          "採用【大學生副業變現拆解架構】：0-3秒用具體省錢或接單變現數字鉤住注意力，3-20秒講清楚「為什麼別人願意付錢買這個 AI 服務/效率」，20-60秒拆解整個交付流程與工具鏈，60-85秒誠實給出新手門檻與避雷建議，引導評論區領工具清單。",
      }[styleMode];

      let prompt = "";
      const memBlock = buildCreatorMemoryBlock();
      if (action === "hook") {
        prompt =
          `你是百萬播放短影片口播總監。人設：${persona}${memBlock}\n` +
          `請運用高留存鉤子公式（反常識數字 / 強烈痛點自嘲 / 直接先看震撼成果），重寫以下逐字稿的前 3-5 秒開場（保留後面段落，口語犀利、禁止「大家好」「在當今時代」等 AI 味套話）。\n` +
          `回傳 JSON：{"script":"更新後完整逐字稿"}\n\n選題：${cur.title}\n原逐字稿：\n${cur.script}`;
      } else if (action === "concise") {
        prompt =
          `你是百萬播放短影片口播總監。人設：${persona}${memBlock}\n` +
          `請把以下逐字稿極致口語化、刪掉所有冗詞與書面語，改成短句高節奏（每句不超過 15 字方便不露臉氣口剪輯，總長控制 60-80 秒），回傳 JSON：{"script":"更新後完整逐字稿"}\n\n原逐字稿：\n${cur.script}`;
      } else {
        prompt =
          `你是頂級短影片編劇兼視覺分鏡導演（融合 ShortVideo-AI、yt-thumbnail-brief 與 baoyu-article-illustrator 專業方法論）。\n` +
          `創作者人設：${persona}${memBlock}\n` +
          `腳本框架要求：${styleRules}\n` +
          `強制規則：\n` +
          `1. 禁止一切 AI 腔（嚴禁「在這個AI時代」「今天我要跟大家分享」「總而言之」），必須像大學生跟室友安利寶藏工具一樣自然、直接、有情緒節奏。\n` +
          `2. 標題與封面大字必須「互補聯動」：封面大字控制在 6-10 字內、高衝擊力；標題補充懸念與人群。\n` +
          `3. 每個分鏡除了「prompt（中文簡述）」，必須額外產出專業級「visual_prompt（具體視覺構圖指令：主體動作、畫面隱喻、景別、光影色盤、高對比視覺焦點，直接讓 Nano Banana 畫出電影級/雜誌級插畫）」。\n\n` +
          `選題：${cur.title}\n來源：${cur.source} | ${cur.source_url || ""}\n\n` +
          `嚴格只回傳以下 JSON：\n` +
          `{\n` +
          `  "title_candidates": ["高點擊標題1（痛點反差型）", "高點擊標題2（結果震撼型）", "高點擊標題3（大學生實測型）"],\n` +
          `  "cover_text": "6-10字高點擊封面大字（例如：剪片省80%｜0元AI神器）",\n` +
          `  "cover_visual_brief": "封面構圖指令：主體視覺焦點、左右對比元素、情緒張力與色彩搭配",\n` +
          `  "script": "含【0-3s 鉤子】【3-18s 痛點】【18-55s 實操】【55-75s 成果】【75-85s 互動】的分段口語逐字稿",\n` +
          `  "shots": [\n` +
          `    {"id":"s1","time_range":"0-5s","type":"AI配圖","prompt":"開場衝擊視覺（一句話）","visual_prompt":"詳細畫面構圖、主體姿勢、道具隱喻、光影色調與情緒張力","sticker":"shock","status":"pending","asset_file":""},\n` +
          `    {"id":"s2","time_range":"5-25s","type":"AI配圖","prompt":"痛點對比資訊圖（一句話）","visual_prompt":"詳細左右前後對比視覺圖解、科技感扁平插畫構圖","sticker":"pitfall","status":"pending","asset_file":""},\n` +
          `    {"id":"s3","time_range":"25-60s","type":"實操錄屏","prompt":"螢幕實操核心步驟錄屏指引","visual_prompt":"對應步驟的簡潔概念插畫備用視覺","sticker":"explain","status":"pending","asset_file":""},\n` +
          `    {"id":"s4","time_range":"60-85s","type":"實操錄屏","prompt":"成果展示與變現/效率總結","visual_prompt":"成果數據爆發與雙眼發光高光時刻插畫","sticker":"money","status":"pending","asset_file":""}\n` +
          `  ]\n` +
          `}`;
      }

      const { parsed, model } = await callGeminiTextJson(prompt);
      if (parsed.script) cur.script = parsed.script;
      if (Array.isArray(parsed.title_candidates)) cur.title_candidates = parsed.title_candidates;
      if (parsed.cover_text) cur.cover_text = parsed.cover_text;
      if (parsed.cover_visual_brief) cur.cover_visual_brief = parsed.cover_visual_brief;
      if (Array.isArray(parsed.shots) && parsed.shots.length) cur.shots = parsed.shots;
      if (action === "full") cur.status = "script_ready";
      cur.ai_engine_used = `${model} · 專業編劇`;
      await saveState();
      renderTopics();
      toast(`✓ Gemini 專業腳本與視覺分鏡已生成！`);
    } catch (e) {
      toast("AI 整理失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ AI 專業寫稿";
    }
  }

  // ==================== Page 3: Studio ====================
  function renderStudio() {
    const sel = $("studioTopicSelect");
    sel.innerHTML = state.topics
      .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.title)}</option>`)
      .join("");
    const cur = getCurrentTopic();
    if (!cur) return;
    sel.value = cur.id;
    $("studioActiveTopicLabel").textContent = `目前製作：${cur.title}`;
    $("teleprompterBox").textContent = cur.script || "（尚未寫入逐字稿，請先回到 ② 選題與腳本生成）";
    $("imgPromptInput").value =
      (cur.shots && cur.shots[0] && cur.shots[0].prompt) || `不露臉 AI 自媒體封面：${cur.title}`;

    if (cur.voiceover_file || cur.voiceover_blob_id) {
      $("voPlayerWrap").classList.remove("hidden");
      const name = (cur.voiceover_filename || cur.voiceover_file || "voiceover.webm").split("/").pop();
      $("voFileName").textContent = `已綁定配音：${name}`;
      if (cur.voiceover_blob_id && window.RongWeb) {
        window.RongWeb.getBlobRecord(cur.voiceover_blob_id).then((rec) => {
          if (rec?.blob) $("voAudioPlayer").src = URL.createObjectURL(rec.blob);
        });
      }
      $("tlAudio").textContent = `✓ 已就緒：${name}`;
      $("tlAudio").classList.add("highlight");
    } else {
      $("voPlayerWrap").classList.add("hidden");
      $("tlAudio").textContent = "尚未綁定旁白音頻（請在左側錄音或上傳）";
      $("tlAudio").classList.remove("highlight");
    }

    // Sync Studio Style selector dropdown
    const styleSel = $("studioStyleSelect");
    if (styleSel) {
      styleSel.innerHTML = state.styles
        .map((st) => `<option value="${escapeHtml(st.id)}">${escapeHtml(st.name)}</option>`)
        .join("");
      styleSel.value = state.activeStyleId;
    }

    // Sync TTS Voice selector (including cloned voices) + Accent + Per-Segment checklist
    renderTtsVoiceOptions();
    if ($("ttsAccentSelect")) $("ttsAccentSelect").value = state.settings.tts_accent || "mandarin_natural";
    renderTtsSegments(cur);
    renderClonedVoicesList();

    const wrap = $("studioShotUploads");
    const shots = cur.shots || [];
    wrap.innerHTML = shots
      .map((sh, i) => {
        const isImgData = typeof sh.asset_file === "string" && sh.asset_file.startsWith("data:image/");
        const hasAsset = Boolean(sh.asset_file || sh.blob_id);
        return `
      <div class="card row-between" style="background: var(--bg); padding: 10px 12px; gap: 10px;">
        <div class="row-wrap" style="flex:1; min-width: 190px; align-items: flex-start;">
          ${isImgData ? `<div class="preview-img-box" style="width:58px; height:58px; flex-shrink:0;"><img src="${escapeHtml(sh.asset_file)}" alt="分鏡#${i + 1}" title="點擊放大" data-zoom-title="分鏡 #${i + 1} 配圖" data-zoom-file="shot_${i + 1}.png" /></div>` : ""}
          <div style="flex:1; min-width: 150px;">
            <div class="row-wrap">
              <span class="pill mono">#${i + 1} ${escapeHtml(sh.time_range)}</span>
              <span class="pill">${escapeHtml(sh.type)}</span>
              ${hasAsset ? `<span class="pill pill-success">✓ 已就緒</span>` : `<span class="muted" style="font-size:12px;">尚未準備</span>`}
            </div>
            <div style="font-size: 12.5px; margin-top: 4px; font-weight: 500;">${escapeHtml(sh.prompt)}</div>
            ${sh.visual_prompt ? `<div class="muted" style="font-size: 11.5px; margin-top: 2px;">視覺設計：${escapeHtml(sh.visual_prompt.slice(0, 75))}${sh.visual_prompt.length > 75 ? "..." : ""}</div>` : ""}
          </div>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-sm btn-soft" data-gen-shot-img="${i}">⚡ AI 生本段圖</button>
          ${isImgData ? `<button type="button" class="btn btn-sm" data-flow-shot="${i}" title="下載首幀圖並複製 Google Flow 運鏡詞">🎥 存圖去動起來</button>` : ""}
          ${isImgData ? `<button type="button" class="btn btn-sm" data-save-shot-style="${i}" title="將此圖存進風格知識庫">⭐ 存風格</button>` : ""}
          <label class="btn btn-sm" style="cursor:pointer;">
            上傳
            <input type="file" accept="video/*,image/*" class="hidden" data-shot-upload="${i}" />
          </label>
          ${hasAsset ? `<button type="button" class="btn btn-sm btn-danger" data-clear-shot="${i}" title="移除素材">🗑️</button>` : ""}
        </div>
      </div>`;
      })
      .join("");

    wrap.querySelectorAll("[data-gen-shot-img]").forEach((btn) =>
      btn.addEventListener("click", () => generateShotImage(Number(btn.dataset.genShotImg), btn))
    );
    wrap.querySelectorAll("[data-flow-shot]").forEach((btn) =>
      btn.addEventListener("click", () => downloadShotForFlow(Number(btn.dataset.flowShot)))
    );
    wrap.querySelectorAll("[data-save-shot-style]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const sh = cur.shots[Number(btn.dataset.saveShotStyle)];
        if (sh?.asset_file) saveImageToStyleVault(sh.asset_file, `${cur.title.slice(0, 10)} 動畫風格`);
      })
    );
    wrap.querySelectorAll("[data-clear-shot]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const idx = Number(btn.dataset.clearShot);
        cur.shots[idx].asset_file = "";
        cur.shots[idx].blob_id = "";
        cur.shots[idx].status = "pending";
        await persistCurrentTopic(true);
        renderStudio();
        toast(`已移除分鏡 #${idx + 1} 素材`);
      })
    );
    wrap.querySelectorAll("[data-shot-upload]").forEach((inp) =>
      inp.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const idx = Number(inp.dataset.shotUpload);
        const kind = file.type.startsWith("video/") ? "video" : "images";
        const uploaded = await storeLocalBrowserFile(file, kind);
        cur.shots[idx].asset_file = uploaded.relative_path || uploaded.file_url;
        if (uploaded.blob_id) cur.shots[idx].blob_id = uploaded.blob_id;
        cur.shots[idx].status = "ready";
        await persistCurrentTopic(true);
        renderStudio();
        toast(`分鏡 #${idx + 1} 素材已存入並綁定：${file.name}`);
      })
    );

    // Live Track Diagnostics in Card D
    const boundCount = shots.filter((s) => s.asset_file || s.blob_id).length;
    $("tlVideo").textContent = boundCount > 0
      ? `✓ 已綁定 ${boundCount} / ${shots.length} 段畫面素材`
      : "尚未準備畫面素材（請在 B 區生成或上傳）";
    $("tlVideo").classList.toggle("highlight", boundCount > 0);

    const stickerMap = {};
    for (const s of state.ipProfile.stickers || []) stickerMap[s.id] = s.image || "";
    const stickerReadyCount = shots.filter((s) => {
      const img = (s.sticker && stickerMap[s.sticker]) || state.ipProfile.reference_image || "";
      return typeof img === "string" && img.startsWith("data:image/");
    }).length;
    if (stickerReadyCount > 0) {
      $("tlSticker").textContent = `✓ 已就緒 ${stickerReadyCount} / ${shots.length} 段透明 IP 貼紙`;
      $("tlSticker").classList.add("highlight");
    } else {
      $("tlSticker").textContent = "⚠️ 尚未在「④ 個人 IP 角色庫」上傳或生成貼紙（匯出將為 0 張）";
      $("tlSticker").classList.remove("highlight");
    }

    const warnBox = $("draftConfigWarn");
    if (warnBox) {
      const warns = [];
      if ((state.settings.jianying_draft_dir || "").includes("你的使用者名")) {
        warns.push("你的「剪映草稿路徑」仍為預設「你的使用者名」，匯出 JSON 打開可能會找不到素材（可點右上角 ⚙ 填入真實使用者名，或直接把草稿包裡的 rong_studio_assets 全選拖進剪映）。");
      }
      if (stickerReadyCount === 0) {
        warns.push("目前尚未設定任何透明 IP 貼紙，請先去「④ 個人 IP 角色庫」上傳或生成，才能自動加入貼紙軌。");
      }
      if (warns.length) {
        warnBox.innerHTML = warns.map((w) => `<div>⚠️ ${escapeHtml(w)}</div>`).join("");
        warnBox.classList.remove("hidden");
      } else {
        warnBox.classList.add("hidden");
      }
    }

    renderDraftsArchive();

    if (cur.cover_file) {
      state.lastGenImageUrl = cur.cover_file;
      $("imgGenPreview").innerHTML = `<img src="${escapeHtml(cur.cover_file)}" alt="封面預覽" title="點擊放大查看" data-zoom-title="本集封面預覽" data-zoom-file="rong_studio_cover.png" />`;
      $("imgGenBindRow").classList.remove("hidden");
    }

    if (cur.last_export_path) {
      $("exportResultBox").classList.remove("hidden");
      $("exportResultPath").textContent = cur.last_export_path;
      state.lastExportPath = cur.last_export_path;
    } else {
      $("exportResultBox").classList.add("hidden");
    }
  }

  async function storeLocalBrowserFile(file, kind) {
    if (kind === "images" || kind === "ip") {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      return { file_url: dataUrl, relative_path: dataUrl, filename: file.name };
    }
    const blobId = `${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    if (window.RongWeb) await window.RongWeb.saveBlob(blobId, file, file.name);
    const url = URL.createObjectURL(file);
    return { file_url: url, relative_path: file.name, blob_id: blobId, filename: file.name };
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.audioChunks = [];
      const mr = new MediaRecorder(stream);
      state.mediaRecorder = mr;
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) state.audioChunks.push(e.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(state.audioChunks, { type: "audio/webm" });
        const file = new File([blob], `voiceover_${Date.now()}.webm`, { type: "audio/webm" });
        const uploaded = await storeLocalBrowserFile(file, "audio");
        const cur = getCurrentTopic();
        if (cur) {
          cur.voiceover_file = uploaded.file_url;
          cur.voiceover_filename = uploaded.filename;
          cur.voiceover_blob_id = uploaded.blob_id;
          await persistCurrentTopic(true);
          renderStudio();
        }
        toast("錄音已儲存並綁定到配音軌！");
      };
      mr.start();
      state.recSeconds = 0;
      $("btnStartRecord").classList.add("hidden");
      $("btnStopRecord").classList.remove("hidden");
      state.recInterval = setInterval(() => {
        state.recSeconds++;
        const m = String(Math.floor(state.recSeconds / 60)).padStart(2, "0");
        const s = String(state.recSeconds % 60).padStart(2, "0");
        $("recordTimerLabel").textContent = `${m}:${s} 錄音中...`;
      }, 1000);
      // Optional smooth auto-scroll teleprompter while recording
      clearInterval(state.tpScrollTimer);
      if ($("chkAutoScroll")?.checked) {
        const box = $("teleprompterBox");
        state.tpScrollTimer = setInterval(() => {
          if (box && box.scrollTop + box.clientHeight < box.scrollHeight) {
            box.scrollTop += 1;
          }
        }, 55);
      }
    } catch (e) {
      toast("無法存取麥克風：" + e.message);
    }
  }

  function stopRecording() {
    clearInterval(state.recInterval);
    clearInterval(state.tpScrollTimer);
    const m = String(Math.floor(state.recSeconds / 60)).padStart(2, "0");
    const s = String(state.recSeconds % 60).padStart(2, "0");
    $("recordTimerLabel").textContent = `已錄製 ${m}:${s}`;
    $("btnStartRecord").classList.remove("hidden");
    $("btnStopRecord").classList.add("hidden");
    if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
      state.mediaRecorder.stop();
    }
  }

  async function deleteVoiceover() {
    const cur = getCurrentTopic();
    if (!cur) return;
    cur.voiceover_file = "";
    cur.voiceover_filename = "";
    cur.voiceover_blob_id = "";
    $("voAudioPlayer").pause();
    $("voAudioPlayer").removeAttribute("src");
    $("voAudioPlayer").load();
    $("recordTimerLabel").textContent = "00:00";
    await persistCurrentTopic(true);
    renderStudio();
    toast("✓ 已刪除本集錄音，可以重新錄製！");
  }

  async function generateProCover() {
    const cur = getCurrentTopic();
    if (!cur) return;
    const useIp = $("chkUseIpRef").checked;
    const renderText = $("chkRenderCoverText").checked;
    const styleKey = $("coverStyleSelect")?.value || "ctr_tech";
    const emotion = $("imgEmotionSelect").value;
    const ratio = document.querySelector("input[name='exportRatio']:checked")?.value || "16:9";
    const st = (state.ipProfile.stickers || []).find((s) => s.id === emotion);
    const extraHint = $("imgPromptInput").value.trim();

    const coverStyles = {
      ctr_tech:
        "YouTube/抖音高點擊率（CTR）科技爆款封面設計：深藍科技漸層背景＋強烈霓虹青藍與明黃高對比光效、單一超清晰視覺焦點、景深虛化、立體漂浮 3D UI 卡片/工具圖示，強烈視覺張力。",
      editorial_card:
        "現代 2D 扁平雜誌封面插畫風（Baoyu 5 維度設計）：俐落幾何構圖、高飽和對比色盤、乾淨留白與大膽視覺隱喻、極具辨識度的科技自媒體設計感。",
      pain_contrast:
        "強烈左右前後反差對比構圖：左側暗沉紅色混亂痛點（崩潰時間軸/雜亂任務），右側明亮青金色極速完成（自動化發光介面），中間一道閃電分割線製造點擊慾望。",
      minimal_apple:
        "極簡高級科技感卡片風：純淨淺灰白／深空黑高級質感背景、俐落玻璃擬態介面元件、極度克制的高級視覺層級。",
    }[styleKey];

    const coverHeadline = (cur.cover_text || cur.title.slice(0, 12)).trim();
    const textInstruction = renderText
      ? `封面大字排版：在安全區（偏上或偏左，避開右下角 20% 平台按鈕遮擋區）放置超大號、粗黑體、高對比描邊繁體中文主標題「${coverHeadline}」，字體筆畫清晰正確、零亂碼、一眼看清！`
      : "畫面保持純視覺構圖，不要放入任何文字，並預留 35% 乾淨安全區方便後續在剪映加字。";

    const prompt =
      `你是頂級 YouTube / 抖音自媒體封面美術總監（融合 yt-thumbnail-brief 與 baoyu-cover-image 法則）。\n` +
      `主題選題：${cur.title}\n` +
      `視覺方向：${coverStyles}\n` +
      (cur.cover_visual_brief ? `策劃構圖建議：${cur.cover_visual_brief}\n` : "") +
      (extraHint ? `補充畫面要求：${extraHint}\n` : "") +
      (useIp
        ? `核心主角：嚴格保持參考圖中卡通 IP 角色的臉型、髮型、深色連帽衛衣與畫風 100% 一致（${state.ipProfile.style_prompt}），放在黃金三分線右側或下側，做出強烈情緒動作「${st?.pose || "震驚興奮"}」。\n`
        : "") +
      `${textInstruction}\n` +
      `畫幅比例：${ratio}，整體畫面一眼看懂主題、對比強烈、手機小縮圖下依然超吸睛。`;

    const btn = $("btnGenCoverPro");
    btn.disabled = true;
    btn.textContent = "封面設計生成中...";
    $("imgGenFeedback").textContent = `🎨 正在用 ${imageModelShortName(state.settings.image_model)} 依高點擊率封面規範繪製...`;
    try {
      const refUrl = useIp ? state.ipProfile.reference_image || "" : "";
      const { dataUrl, model } = await callGeminiImage({ prompt, referenceDataUrl: refUrl });
      state.lastGenImageUrl = dataUrl;
      $("imgGenPreview").innerHTML = `<img src="${escapeHtml(dataUrl)}" alt="爆款封面" title="點擊放大查看" data-zoom-title="爆款封面（${coverHeadline}）" data-zoom-file="rong_cover.png" />`;
      $("imgGenBindRow").classList.remove("hidden");
      $("imgGenFeedback").textContent = `✓ 已由 ${model} 完成爆款封面設計（點圖可放大檢視）！`;
      toast("🎨 爆款封面生成完成！");
    } catch (e) {
      $("imgGenFeedback").textContent = `封面生成失敗：${e.message}`;
      toast("封面生成失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🎨 一鍵生成爆款封面";
    }
  }

  async function downloadShotForFlow(idx) {
    const cur = getCurrentTopic();
    const sh = cur?.shots?.[idx];
    if (!sh?.asset_file?.startsWith("data:image/")) return;
    const a = document.createElement("a");
    a.href = sh.asset_file;
    a.download = `shot_${idx + 1}_start_frame.png`;
    a.click();

    const activeStyle = getActiveStyle();
    const motionPrompt =
      `Animate this exact start frame in the identical ${activeStyle?.name || "2D cartoon"} style (preserve character face, outfit, colors, and outlines strictly). ` +
      `Scene action: ${sh.prompt}. ${sh.visual_prompt ? `Visual details: ${sh.visual_prompt}. ` : ""}` +
      `Motion direction: smooth cinematic slow push-in camera, expressive eye blink and subtle hand gesture, gently glowing ambient particles, clean 4-6 second loop-friendly clip, no text deformation, no style drift.`;

    try {
      await navigator.clipboard.writeText(motionPrompt);
      toast(`✓ 已下載第 #${idx + 1} 格首幀圖並複製運鏡詞！直接丟進 Google Flow 生動畫即可！`);
    } catch (_) {
      toast(`✓ 已下載第 #${idx + 1} 格首幀圖（請手動開啟 Google Flow 丟入首幀圖）。`);
    }
  }

  function renderDraftsArchive() {
    const badge = $("draftsCountBadge");
    const box = $("draftsArchiveList");
    if (!box) return;
    if (badge) badge.textContent = String(state.drafts.length);
    if (!state.drafts.length) {
      box.innerHTML = `<div class="muted" style="font-size: 12px; padding: 8px 0;">尚未產生任何草稿紀錄。點上方「🎬 一鍵生成剪映草稿」後會自動存放在這裡！</div>`;
      return;
    }
    box.innerHTML = state.drafts
      .map(
        (d, idx) => `
      <div class="card row-between" style="padding: 9px 10px; gap: 8px;">
        <div style="flex:1; min-width: 140px;">
          <div style="font-weight: 700; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(d.draft_name)}</div>
          <div class="muted" style="font-size: 11px;">${escapeHtml(d.created_at || "")} · 畫面 ${d.tracks_summary?.videos_or_images ?? 0} / 貼紙 ${d.tracks_summary?.ip_stickers ?? 0} / 配音 ${d.tracks_summary?.audios ?? 0} / 字幕 ${d.tracks_summary?.subtitles ?? 0}</div>
        </div>
        <div class="row-wrap" style="gap: 4px;">
          <button type="button" class="btn btn-sm btn-soft" data-dl-draft="${idx}">⬇ 下載</button>
          ${d.topic_id ? `<button type="button" class="btn btn-sm" data-jump-draft-topic="${escapeHtml(d.topic_id)}">選題</button>` : ""}
          <button type="button" class="btn btn-sm btn-danger" data-del-draft="${idx}">🗑️</button>
        </div>
      </div>`
      )
      .join("");

    box.querySelectorAll("[data-dl-draft]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const d = state.drafts[Number(btn.dataset.dlDraft)];
        if (!d?.archive_blob_id || !window.RongWeb) return toast("找不到此草稿壓縮檔");
        const rec = await window.RongWeb.getBlobRecord(d.archive_blob_id);
        if (!rec?.blob) return toast("此草稿檔案已被清理");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(rec.blob);
        a.download = rec.filename || `${d.draft_name}_剪映完整草稿包.zip`;
        a.click();
        toast("✓ 已重新下載草稿完整包 (.zip)！");
      })
    );
    box.querySelectorAll("[data-jump-draft-topic]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const tid = btn.dataset.jumpDraftTopic;
        if (state.topics.some((t) => t.id === tid)) {
          state.selectedTopicId = tid;
          renderStudio();
          toast("已切換到該草稿對應選題");
        }
      })
    );
    box.querySelectorAll("[data-del-draft]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const idx = Number(btn.dataset.delDraft);
        const removed = state.drafts.splice(idx, 1)[0];
        if (removed?.archive_blob_id && window.RongWeb?.deleteBlob) {
          try { await window.RongWeb.deleteBlob(removed.archive_blob_id); } catch (_) {}
        }
        await saveState();
        renderDraftsArchive();
        toast("已移除草稿紀錄");
      })
    );
  }

  function renderTtsVoiceOptions() {
    const sel = $("ttsVoiceSelect");
    if (!sel) return;
    const prev = sel.value;
    const clonedOpts = (state.clonedVoices || []).map(
      (v) => `<option value="${escapeHtml(v.id)}">⭐ ${escapeHtml(v.name)}（我的克隆音）</option>`
    );
    const presetOpts = PRESET_VOICES.map(
      (v) => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.label)}</option>`
    );
    sel.innerHTML = [...clonedOpts, ...presetOpts].join("");
    if (prev && [...sel.options].some((o) => o.value === prev)) sel.value = prev;
  }

  function parseScriptSegments(script) {
    const lines = String(script || "")
      .split(/\r?\n/)
      .map((ln) => ln.trim())
      .filter(Boolean);
    return lines.map((ln, idx) => {
      const m = ln.match(/^【([^】]+)】\s*(.*)$/);
      const label = m ? m[1] : `第 ${idx + 1} 段`;
      const text = (m ? m[2] : ln).trim();
      return { idx, label, text, checked: true, blob: null };
    }).filter((s) => s.text.length > 0);
  }

  function renderTtsSegments(cur) {
    const box = $("ttsSegmentList");
    if (!box || !cur) return;
    if (state.ttsTopicId !== cur.id) {
      state.ttsTopicId = cur.id;
      state.ttsSegments = parseScriptSegments(cur.script);
    }
    const segs = state.ttsSegments;
    if (!segs.length) {
      box.innerHTML = `<div class="muted" style="font-size: 12px;">尚未有逐字稿段落，請先到 ② 選題與腳本生成逐字稿。</div>`;
      return;
    }
    box.innerHTML = segs
      .map(
        (seg, i) => `
      <div class="row-between" style="gap: 8px; padding: 6px 8px; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; font-size: 12px;">
        <label class="row-wrap" style="flex:1; min-width: 150px; cursor: pointer;">
          <input type="checkbox" data-tts-chk="${i}" ${seg.checked ? "checked" : ""} />
          <span class="pill mono">${escapeHtml(seg.label)}</span>
          <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 240px;">${escapeHtml(seg.text)}</span>
        </label>
        <div class="row-wrap" style="gap: 4px;">
          ${seg.blob ? `<span class="pill pill-success">✓ 已配</span>` : ""}
          <button type="button" class="btn btn-sm btn-soft" data-tts-one="${i}">⚡ 單配此段</button>
        </div>
      </div>`
      )
      .join("");

    box.querySelectorAll("[data-tts-chk]").forEach((chk) =>
      chk.addEventListener("change", () => {
        state.ttsSegments[Number(chk.dataset.ttsChk)].checked = chk.checked;
      })
    );
    box.querySelectorAll("[data-tts-one]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const i = Number(btn.dataset.ttsOne);
        const seg = state.ttsSegments[i];
        if (!seg) return;
        const voiceName = $("ttsVoiceSelect")?.value || "Puck";
        const accentKey = $("ttsAccentSelect")?.value || "mandarin_natural";
        btn.disabled = true;
        btn.textContent = "配音中...";
        try {
          const blob = await synthesizeSingleTtsSegment(seg.text, voiceName, accentKey);
          seg.blob = blob;
          seg.checked = true;
          // Bind preview immediately so user can listen right away
          const file = new File([blob], `tts_seg${i + 1}_${voiceName}.wav`, { type: "audio/wav" });
          const uploaded = await storeLocalBrowserFile(file, "audio");
          cur.voiceover_file = uploaded.file_url;
          cur.voiceover_filename = uploaded.filename;
          cur.voiceover_blob_id = uploaded.blob_id;
          await persistCurrentTopic(true);
          renderStudio();
          toast(`✓「${seg.label}」單段配音完成，已可試聽！`);
        } catch (e) {
          toast(`單段配音失敗：${e.message}`);
        } finally {
          btn.disabled = false;
          btn.textContent = "⚡ 單配此段";
        }
      })
    );
  }

  async function synthesizeSingleTtsSegment(text, voiceName, accentKey) {
    const key = requireApiKey();
    if (!key) throw new Error("尚未設定 Gemini API Key");
    const cleanText = String(text || "").replace(/【[^】]*】/g, "").trim();
    if (!cleanText) throw new Error("段落文字為空，無可配音內容");
    const styleDesc = ACCENT_PROMPTS[accentKey] || ACCENT_PROMPTS.mandarin_natural;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key=${encodeURIComponent(key)}`;
    const generationConfig = {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    const sendTtsRequest = async (withSpeechMeta) => {
      const part = withSpeechMeta
        ? { text: cleanText, speechMetadata: { style: styleDesc, speaker: voiceName } }
        : { text: cleanText };
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [part] }],
          generationConfig,
        }),
      });
      const data = await resp.json();
      return { resp, data };
    };

    try {
      let { resp, data } = await sendTtsRequest(true);
      if (resp.status === 400) {
        ({ resp, data } = await sendTtsRequest(false));
      }
      if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);

      let audioInline = null;
      for (const cand of data.candidates || []) {
        for (const p of cand?.content?.parts || []) {
          const inl = p.inlineData || p.inline_data;
          if (inl?.data) {
            audioInline = inl;
            break;
          }
        }
      }
      if (!audioInline) throw new Error("TTS 模型未回傳音頻資料");

      const mime = (audioInline.mimeType || audioInline.mime_type || "audio/wav").toLowerCase();
      if (mime.includes("l16") || mime.includes("pcm")) {
        const rateMatch = mime.match(/rate=(\d+)/);
        const rate = rateMatch ? Number(rateMatch[1]) : 24000;
        return window.RongWeb.pcmBase64ToWavBlob(audioInline.data, rate);
      }
      const bin = atob(audioInline.data);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: mime });
    } catch (e) {
      if (e.name === "AbortError") throw new Error("請求逾時（45秒），請勾選較少段落重試");
      throw e;
    } finally {
      clearTimeout(timer);
    }
  }

  async function generateTtsVoiceover() {
    const cur = getCurrentTopic();
    if (!cur || !cur.script?.trim()) return toast("請先在 ② 選題與腳本生成逐字稿！");
    if (!requireApiKey()) return;

    if (state.ttsTopicId !== cur.id) {
      state.ttsTopicId = cur.id;
      state.ttsSegments = parseScriptSegments(cur.script);
    }
    const selected = state.ttsSegments.filter((s) => s.checked);
    if (!selected.length) return toast("請至少勾選 1 個要配音的段落！");

    const voiceName = $("ttsVoiceSelect")?.value || "Puck";
    const accentKey = $("ttsAccentSelect")?.value || "mandarin_natural";
    const btn = $("btnGenTtsAudio");
    btn.disabled = true;

    try {
      const blobs = [];
      for (let i = 0; i < selected.length; i++) {
        const seg = selected[i];
        btn.textContent = `配音中 (${i + 1}/${selected.length}) ${seg.label}...`;
        const b = await synthesizeSingleTtsSegment(seg.text, voiceName, accentKey);
        seg.blob = b;
        blobs.push(b);
      }

      btn.textContent = "正在無縫拼接音軌...";
      const mergedWav = blobs.length === 1
        ? blobs[0]
        : await window.RongWeb.concatAudioBlobsToWav(blobs, 200);
      const file = new File([mergedWav], `tts_${voiceName}_${Date.now()}.wav`, { type: "audio/wav" });
      const uploaded = await storeLocalBrowserFile(file, "audio");
      cur.voiceover_file = uploaded.file_url;
      cur.voiceover_filename = uploaded.filename;
      cur.voiceover_blob_id = uploaded.blob_id;
      await persistCurrentTopic(true);
      renderStudio();
      toast(`✓ 已逐段完成 ${selected.length} 段配音並無縫拼接綁定！`);
    } catch (e) {
      toast("AI 配音失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "⚡ 逐段生成勾選段落並無縫拼接（防卡死）";
    }
  }

  function renderClonedVoicesList() {
    const box = $("clonedVoicesList");
    if (!box) return;
    if (!state.clonedVoices.length) {
      box.innerHTML = "";
      return;
    }
    box.innerHTML = state.clonedVoices
      .map(
        (v, idx) => `
      <div class="row-between" style="font-size:12px; padding:5px 8px; background:var(--surface); border:1px solid var(--border); border-radius:6px;">
        <span>⭐ ${escapeHtml(v.name)} <span class="mono muted">(${escapeHtml(v.id)})</span></span>
        <button type="button" class="btn btn-sm btn-danger" data-del-voice="${idx}">移除</button>
      </div>`
      )
      .join("");
    box.querySelectorAll("[data-del-voice]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        state.clonedVoices.splice(Number(btn.dataset.delVoice), 1);
        await saveState();
        renderTtsVoiceOptions();
        renderClonedVoicesList();
      })
    );
  }

  async function recordCloneSample(slot, startBtnId, stopBtnId, statusId) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const mr = new MediaRecorder(stream);
      state.voiceCloneRecorder = mr;
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: "audio/webm" });
        state.voiceCloneBlobs[slot] = blob;
        $(statusId).textContent = `✓ 已錄製 (${Math.round(blob.size / 1024)} KB)`;
        $(startBtnId).classList.remove("hidden");
        $(stopBtnId).classList.add("hidden");
      };
      mr.start();
      $(startBtnId).classList.add("hidden");
      $(stopBtnId).classList.remove("hidden");
      $(statusId).textContent = "● 錄音中...";
    } catch (e) {
      toast("無法存取麥克風：" + e.message);
    }
  }

  async function createClonedVoice() {
    const key = requireApiKey();
    if (!key) return;
    if (!state.voiceCloneBlobs.source || !state.voiceCloneBlobs.consent) {
      return toast("請先錄製或上傳「1. 聲音樣本」與「2. 授權聲明錄音」兩段音檔！");
    }
    const displayName = ($("voiceCloneNameInput")?.value || "我的專屬聲音").trim();
    const btn = $("btnCreateVoiceClone");
    const status = $("voiceCloneStatus");
    btn.disabled = true;
    btn.textContent = "轉碼並上傳克隆中...";
    status.textContent = "正在將兩段音檔轉為 24kHz mono WAV 並呼叫 Gemini Voice Replication API...";
    try {
      const [srcB64, consentB64] = await Promise.all([
        window.RongWeb.audioBlobToWav24kBase64(state.voiceCloneBlobs.source),
        window.RongWeb.audioBlobToWav24kBase64(state.voiceCloneBlobs.consent),
      ]);
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/voices?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            store: true,
            voice: {
              model: "gemini-3.8-flash-tts",
              type: "replicated",
              display_name: displayName,
              replicated: {
                source_audio: { mime_type: "audio/wav", data: srcB64 },
                consent_audio: { mime_type: "audio/wav", data: consentB64 },
              },
            },
          }),
        }
      );
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
      const voiceId = data.id || (data.name || "").split("/").pop();
      if (!voiceId) throw new Error("API 未回傳 voice_id");
      state.clonedVoices.unshift({ id: voiceId, name: displayName });
      await saveState();
      renderTtsVoiceOptions();
      renderClonedVoicesList();
      $("ttsVoiceSelect").value = voiceId;
      status.textContent = `✅ 克隆成功！已加入上方選單並自動選用（ID: ${voiceId}）`;
      toast(`🎉 聲音克隆成功！以後配音都能直接選「⭐ ${displayName}」！`);
    } catch (e) {
      status.textContent = `❌ 克隆失敗：${e.message}（若提示權限/帳單層級不足，亦可改用 Fish Audio / CosyVoice 生成後透過「📁 上傳」分頁綁定）`;
      toast("聲音克隆失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🧬 一鍵克隆我的聲音（Gemini TTS）";
    }
  }

  async function learnFromCurrentTopic() {
    const cur = getCurrentTopic();
    if (!cur) return;
    await persistCurrentTopic(true);
    if (!cur.script?.trim()) return toast("請先有逐字稿內容再讓 AI 學習！");
    const btn = $("btnLearnFromTopic");
    btn.disabled = true;
    btn.textContent = "記憶中...";
    try {
      const prompt =
        `請分析以下這位不露臉大學生 AI 自媒體博主親自修改定稿的腳本，提煉出 2–3 條「可複用的寫作習慣、語氣偏好、句型特色與禁忌」：\n` +
        `嚴格回傳 JSON：{"rules":"用條列簡短寫出2-3條寫作習慣"}\n\n` +
        `既有規則：${state.memory.rules || "無"}\n本次定稿腳本：\n${cur.script}`;
      const { parsed } = await callGeminiTextJson(prompt);
      if (parsed.rules) {
        const merged = [state.memory.rules.trim(), String(parsed.rules).trim()].filter(Boolean).join("\n");
        state.memory.rules = merged.slice(-1200);
      }
      state.memory.approved_samples.unshift({
        title: cur.title,
        script: cur.script.slice(0, 400),
        saved_at: new Date().toLocaleDateString(),
      });
      state.memory.approved_samples = state.memory.approved_samples.slice(0, 3);
      await saveState();
      syncSettingsUI();
      toast("🧠 已記住你的修改習慣！未來每次 AI 寫稿與評分都會自動套用！");
    } catch (e) {
      toast("記憶分析失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🧠 記住我的修改習慣";
    }
  }

  // ==================== Page 6: Remotion Feature-Explainer Studio ====================
  function sanitizeHex(val, fallback) {
    const s = String(val || "").trim();
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(s)) {
      return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toLowerCase();
    }
    return fallback;
  }

  function getActiveRemotionStyle() {
    if (!Array.isArray(state.remotionStyles) || !state.remotionStyles.length) {
      state.remotionStyles = structuredClone(DEFAULT_REMOTION_STYLES);
    }
    return (
      state.remotionStyles.find((s) => s.id === state.activeRemotionStyleId) ||
      state.remotionStyles[0]
    );
  }

  function getActiveCustomMotion() {
    if (!Array.isArray(state.customMotionTemplates) || !state.customMotionTemplates.length) return null;
    return (
      state.customMotionTemplates.find((m) => m.id === state.activeCustomMotionId) ||
      state.customMotionTemplates[0]
    );
  }

  function getRemotionRenderCfg() {
    const activeCustom = getActiveCustomMotion();
    return {
      ...state.remotionCfg,
      theme: getActiveRemotionStyle(),
      motionStyle: state.remotionCfg.motionStyle || "camera_tour",
      footer: state.remotionCfg.footer || "",
      customCode: state.remotionCfg.template === "custom_ai" ? activeCustom?.code || "" : "",
      customTsx: state.remotionCfg.template === "custom_ai" ? activeCustom?.tsx || "" : "",
    };
  }

  function renderCustomMotionUI() {
    const box = $("rmCustomMotionBox");
    if (!box) return;
    box.classList.toggle("hidden", state.remotionCfg.template !== "custom_ai");
    const chips = $("rmCustomMotionChips");
    if (!chips) return;
    const active = getActiveCustomMotion();
    if (!state.customMotionTemplates.length) {
      chips.innerHTML = `<span class="muted" style="font-size:12px;">尚無客製動效。請在上方輸入提示詞後點「🤖 AI 依提示詞自由寫新動效」生成！</span>`;
      if ($("rmCustomName")) $("rmCustomName").value = "";
      if ($("rmCustomCode")) $("rmCustomCode").value = "";
      return;
    }
    state.activeCustomMotionId = active.id;
    chips.innerHTML = state.customMotionTemplates
      .map(
        (m) =>
          `<button type="button" class="chip ${m.id === active.id ? "active" : ""}" data-rmcustom="${escapeHtml(m.id)}">${escapeHtml(m.name)}</button>`
      )
      .join("");
    chips.querySelectorAll("[data-rmcustom]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        state.activeCustomMotionId = btn.dataset.rmcustom;
        await saveState();
        renderCustomMotionUI();
        if ($("rmTsxCode") && window.RongRemotion) {
          $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
        }
        playRemotionPreview();
      })
    );
    if ($("rmCustomName")) $("rmCustomName").value = active.name || "";
    if ($("rmCustomCode")) $("rmCustomCode").value = active.code || "";
  }

  function renderRemotionStylesUI() {
    const chipsBox = $("rmStyleChips");
    if (!chipsBox) return;
    const active = getActiveRemotionStyle();
    state.activeRemotionStyleId = active.id;

    chipsBox.innerHTML = state.remotionStyles
      .map(
        (s) =>
          `<button type="button" class="chip ${s.id === active.id ? "active" : ""}" data-rmstyle="${escapeHtml(s.id)}">${escapeHtml(s.name)}</button>`
      )
      .join("");

    chipsBox.querySelectorAll("[data-rmstyle]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        state.activeRemotionStyleId = btn.dataset.rmstyle;
        await saveState();
        renderRemotionStylesUI();
        if ($("rmTsxCode") && window.RongRemotion) {
          $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
        }
        playRemotionPreview();
      })
    );

    if ($("rmStyleName")) $("rmStyleName").value = active.name || "";
    if ($("rmStyleGrid")) $("rmStyleGrid").value = active.grid_style || "tech_grid";
    if ($("rmStyleRadius")) $("rmStyleRadius").value = String(active.corner_radius || 16);
    if ($("rmColBgStart")) $("rmColBgStart").value = sanitizeHex(active.bg_start, "#0b1120");
    if ($("rmColBgEnd")) $("rmColBgEnd").value = sanitizeHex(active.bg_end, "#111c36");
    if ($("rmColCardBg")) $("rmColCardBg").value = sanitizeHex(active.card_bg, "#1e293b");
    if ($("rmColCardBorder")) $("rmColCardBorder").value = sanitizeHex(active.card_border, "#334155");
    if ($("rmColAccent")) $("rmColAccent").value = sanitizeHex(active.accent, "#22d3ee");
    if ($("rmColHighlight")) $("rmColHighlight").value = sanitizeHex(active.highlight, "#fde047");
    if ($("rmColText")) $("rmColText").value = sanitizeHex(active.text_primary, "#f8fafc");
    if ($("rmColMuted")) $("rmColMuted").value = sanitizeHex(active.text_muted, "#94a3b8");

    const thumb = $("rmStyleRefThumb");
    const lbl = $("rmStyleRefLabel");
    if (thumb && lbl) {
      if (active.ref_image) {
        thumb.src = active.ref_image;
        thumb.classList.remove("hidden");
        lbl.classList.remove("hidden");
      } else {
        thumb.src = "";
        thumb.classList.add("hidden");
        lbl.classList.add("hidden");
      }
    }
  }

  async function extractRemotionStyleFromImage(dataUrl) {
    const status = $("rmStyleStatus");
    if (status) status.textContent = "✨ AI 正在分析截圖配色、網格與圓角風格...";
    try {
      const prompt =
        "你是專業 UI 動態圖表視覺總監。請仔細觀察這張參考截圖／動畫畫面，萃取出最適合套用到 Remotion 動態圖表模板的色彩系統與版型質感。\n" +
        "非常重要：text_primary 必須與 bg_start、card_bg 保持高對比可讀性（淺色背景配深色文字，深色背景配淺色文字）。\n" +
        "嚴格回傳純 JSON，格式如下：\n" +
        '{"name":"簡短中文風格名(4-10字)","bg_start":"#RRGGBB","bg_end":"#RRGGBB","card_bg":"#RRGGBB","card_border":"#RRGGBB","accent":"#RRGGBB","highlight":"#RRGGBB","text_primary":"#RRGGBB","text_muted":"#RRGGBB","grid_style":"tech_grid","corner_radius":16}\n' +
        '其中 grid_style 只能是 "tech_grid"、"dots"、"clean" 三選一，corner_radius 建議為 8、16 或 24。';
      const parsed = await callGeminiVisionJson(prompt, dataUrl);
      const gridVal = ["circuit", "tech_grid", "dots", "clean"].includes(parsed.grid_style) ? parsed.grid_style : "circuit";
      const radiusVal = [8, 16, 20, 24].includes(Number(parsed.corner_radius)) ? Number(parsed.corner_radius) : 20;
      const newStyle = {
        id: "rm_style_" + Date.now(),
        name: String(parsed.name || "✨ AI 識別風格").slice(0, 18),
        bg_start: sanitizeHex(parsed.bg_start, "#0b1120"),
        bg_end: sanitizeHex(parsed.bg_end, "#111c36"),
        card_bg: sanitizeHex(parsed.card_bg, "#1e293b"),
        card_border: sanitizeHex(parsed.card_border, "#334155"),
        accent: sanitizeHex(parsed.accent, "#22d3ee"),
        highlight: sanitizeHex(parsed.highlight, "#fde047"),
        text_primary: sanitizeHex(parsed.text_primary, "#f8fafc"),
        text_muted: sanitizeHex(parsed.text_muted, "#94a3b8"),
        grid_style: gridVal,
        corner_radius: radiusVal,
        ref_image: dataUrl,
      };
      state.remotionStyles.unshift(newStyle);
      state.activeRemotionStyleId = newStyle.id;
      await saveState();
      renderRemotionPage();
      playRemotionPreview();
      if (status) status.textContent = `✓ 已識別並新增風格「${newStyle.name}」，可隨時微調顏色或儲存！`;
      toast(`✓ AI 已識別同款風格「${newStyle.name}」！`);
    } catch (e) {
      if (status) status.textContent = `❌ AI 識別失敗：${e.message}`;
      toast("AI 風格識別失敗：" + e.message);
    }
  }

  function renderRemotionPage() {
    const topicSel = $("rmTopicSelect");
    const shotSel = $("rmTargetShotSelect");
    if (topicSel) {
      topicSel.innerHTML = state.topics
        .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.title)}</option>`)
        .join("");
      const cur = getCurrentTopic();
      if (cur) topicSel.value = cur.id;
    }
    if (shotSel) {
      const cur = getCurrentTopic();
      const shots = cur?.shots || [];
      shotSel.innerHTML = shots.length
        ? shots.map((sh, i) => `<option value="${i}">綁定到分鏡 #${i + 1} (${escapeHtml(sh.time_range)})</option>`).join("")
        : `<option value="-1">目前選題無分鏡</option>`;
    }

    const cfg = state.remotionCfg;
    document.querySelectorAll("#rmTemplateChips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.rmtpl === cfg.template);
    });
    document.querySelectorAll("#rmMotionChips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.rmmotion === (cfg.motionStyle || "camera_tour"));
    });
    if ($("rmFlowArtBar")) {
      $("rmFlowArtBar").classList.toggle("hidden", cfg.template !== "flow_cards");
    }
    if ($("rmPromptInput") && $("rmPromptInput").value !== (cfg.prompt || "")) {
      $("rmPromptInput").value = cfg.prompt || "";
    }
    if ($("rmPromptRefBadge")) {
      $("rmPromptRefBadge").classList.toggle("hidden", !state.rmPromptRefImage);
    }
    $("rmRatioSelect").value = cfg.ratio || "16:9";
    $("rmDurationSelect").value = String(cfg.durationSec || 7);
    $("rmBadgeInput").value = cfg.badge || "";
    $("rmTitleInput").value = cfg.title || "";
    if ($("rmFooterInput")) $("rmFooterInput").value = cfg.footer || "";

    const canvas = $("rmCanvas");
    if (canvas) {
      if (cfg.ratio === "16:9") {
        canvas.width = 960;
        canvas.height = 540;
      } else {
        canvas.width = 540;
        canvas.height = 960;
      }
    }

    renderRemotionStylesUI();
    renderCustomMotionUI();
    renderRemotionItemsEditor();
    if (window.RongRemotion?.preloadImages) {
      window.RongRemotion.preloadImages(cfg.items || []).then(() => drawRemotionStaticPreview(0.95));
    } else {
      drawRemotionStaticPreview(0.95);
    }
    if ($("rmTsxCode") && window.RongRemotion) {
      $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
    }
  }

  function renderRemotionItemsEditor() {
    const box = $("rmItemsEditor");
    if (!box) return;
    const items = state.remotionCfg.items || [];
    box.innerHTML = items
      .map(
        (it, i) => `
      <div class="card stack-sm" style="padding:10px; background:var(--bg);">
        <div class="row-between">
          <div class="row-wrap" style="gap:8px;">
            ${it.image ? `<img src="${escapeHtml(it.image)}" class="shot-thumb" style="width:42px; height:42px; background:#fff;" data-rm-zoom="${i}" title="點擊放大預覽插圖" alt="步驟${i + 1}插圖" />` : ""}
            <strong style="font-size:12px;">步驟 / 條目 #${i + 1}</strong>
          </div>
          <div class="row-wrap" style="gap:4px;">
            <button type="button" class="btn btn-sm btn-soft" data-rm-art="${i}">🎨 生此格圖</button>
            <label class="btn btn-sm" style="cursor:pointer;">📁 上傳<input type="file" accept="image/*" class="hidden" data-rm-upload="${i}" /></label>
            ${it.image ? `<button type="button" class="btn btn-sm" data-rm-clrimg="${i}" title="清除插圖">× 圖</button>` : ""}
            <button type="button" class="btn btn-sm btn-danger" data-rm-del="${i}">刪除</button>
          </div>
        </div>
        <div class="grid-2" style="gap:8px;">
          <input class="input" style="padding:5px 8px;" data-rm-idx="${i}" data-rm-field="label" value="${escapeHtml(it.label || "")}" placeholder="卡片標題 / 指令" />
          <input class="input" style="padding:5px 8px;" data-rm-idx="${i}" data-rm-field="value" value="${escapeHtml(it.value || "")}" placeholder="數值 / 亮點標籤" />
        </div>
        <div class="row-wrap" style="gap:8px;">
          <input class="input" style="flex:1; padding:5px 8px;" data-rm-idx="${i}" data-rm-field="desc" value="${escapeHtml(it.desc || "")}" placeholder="一句話說明" />
          <input class="input" type="number" min="10" max="100" style="width:74px; padding:5px 8px;" data-rm-idx="${i}" data-rm-field="score" value="${Number(it.score || 70)}" title="柱狀圖比例 10-100" />
        </div>
        <input class="input" style="padding:5px 8px; font-size:12px;" data-rm-idx="${i}" data-rm-field="art_prompt" value="${escapeHtml(it.art_prompt || "")}" placeholder="插圖提示詞 (英文更準，例：cute AI robot holding scroll on pure white bg)" />
      </div>`
      )
      .join("");

    box.querySelectorAll("[data-rm-field]").forEach((el) =>
      el.addEventListener("input", () => {
        const idx = Number(el.dataset.rmIdx);
        const f = el.dataset.rmField;
        state.remotionCfg.items[idx][f] = f === "score" ? Number(el.value || 50) : el.value;
        saveState();
        drawRemotionStaticPreview(0.95);
        if ($("rmTsxCode") && window.RongRemotion) {
          $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
        }
      })
    );
    box.querySelectorAll("[data-rm-zoom]").forEach((img) =>
      img.addEventListener("click", () => {
        const idx = Number(img.dataset.rmZoom);
        const it = state.remotionCfg.items[idx];
        if (it?.image) openLightbox(it.image, `步驟 #${idx + 1} 卡片插圖`, `flow_card_${idx + 1}.png`);
      })
    );
    box.querySelectorAll("[data-rm-art]").forEach((btn) =>
      btn.addEventListener("click", () => generateSingleFlowCardArt(Number(btn.dataset.rmArt), btn))
    );
    box.querySelectorAll("[data-rm-upload]").forEach((inp) =>
      inp.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const idx = Number(inp.dataset.rmUpload);
        const uploaded = await storeLocalBrowserFile(file, "images");
        state.remotionCfg.items[idx].image = uploaded.file_url;
        await window.RongRemotion?.preloadImages(state.remotionCfg.items);
        await saveState();
        renderRemotionItemsEditor();
        drawRemotionStaticPreview(0.95);
        toast(`✓ 已替換步驟 #${idx + 1} 插圖！`);
      })
    );
    box.querySelectorAll("[data-rm-clrimg]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const idx = Number(btn.dataset.rmClrimg);
        state.remotionCfg.items[idx].image = "";
        await saveState();
        renderRemotionItemsEditor();
        drawRemotionStaticPreview(0.95);
      })
    );
    box.querySelectorAll("[data-rm-del]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.remotionCfg.items.splice(Number(btn.dataset.rmDel), 1);
        saveState();
        renderRemotionItemsEditor();
        drawRemotionStaticPreview(0.95);
        if ($("rmTsxCode") && window.RongRemotion) {
          $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
        }
      })
    );
  }

  async function planRemotionFromPrompt() {
    const promptInput = ($("rmPromptInput")?.value || "").trim();
    const cur = getCurrentTopic();
    const sourceText = promptInput || (cur ? `請把這個選題做成高質感圖解動效：${cur.title}\n${cur.script || ""}` : "");
    if (!sourceText) return toast("請先在提示詞框輸入想做的內容或動效需求！");

    const btn = $("btnRmPromptPlan");
    const status = $("rmPromptStatus");
    btn.disabled = true;
    btn.textContent = "策劃中...";
    if (status) status.textContent = "✨ Gemini 正在規劃分鏡結構、動效模式、配色與每格插圖提示詞...";
    try {
      const instruction =
        "你是頂級 Remotion 科普動畫導演（擅長做出日系圖解流程卡、鏡頭推拉巡航、數據對比與動態功能解說）。\n" +
        `請依據使用者需求設計一套完整的動態圖解方案：\n${sourceText}\n\n` +
        "嚴格回傳 JSON 物件：\n" +
        '{\n' +
        '  "template": "flow_cards|steps|bars|terminal|compare",\n' +
        '  "motionStyle": "camera_tour|flow_cascade|spotlight|flip_reveal",\n' +
        '  "ratio": "16:9|9:16",\n' +
        '  "badge": "4-12字標籤",\n' +
        '  "title": "8-16字吸睛主標題",\n' +
        '  "footer": "底部一句話總結(18-40字)",\n' +
        '  "theme": {"name":"風格名","bg_start":"#RRGGBB","bg_end":"#RRGGBB","card_bg":"#RRGGBB","card_border":"#RRGGBB","accent":"#RRGGBB","highlight":"#RRGGBB","text_primary":"#RRGGBB","text_muted":"#RRGGBB","grid_style":"circuit|tech_grid|dots|clean","corner_radius":20},\n' +
        '  "items": [{"label":"步驟標題(3-9字)","value":"亮點","desc":"16字內說明","score":40,"art_prompt":"concise English 2D cute anime-tech illustration prompt for this card on pure white background, no text"}]\n' +
        '}\n' +
        "注意：若使用者要求流程圖/原理圖解/RAG類似風格，template 優先選 flow_cards、ratio 選 16:9、items 給 4 個步驟；若要強調高對比可讀性，淺底配深字、深底配淺字。";

      let parsed;
      if (state.rmPromptRefImage) {
        parsed = await callGeminiVisionJson(instruction, state.rmPromptRefImage);
      } else {
        ({ parsed } = await callGeminiTextJson(instruction));
      }

      if (["flow_cards", "steps", "bars", "terminal", "compare"].includes(parsed.template)) {
        state.remotionCfg.template = parsed.template;
      }
      if (["camera_tour", "flow_cascade", "spotlight", "flip_reveal"].includes(parsed.motionStyle)) {
        state.remotionCfg.motionStyle = parsed.motionStyle;
      }
      if (["16:9", "9:16"].includes(parsed.ratio)) state.remotionCfg.ratio = parsed.ratio;
      if (parsed.badge !== undefined) state.remotionCfg.badge = parsed.badge;
      if (parsed.title) state.remotionCfg.title = parsed.title;
      if (parsed.footer !== undefined) state.remotionCfg.footer = parsed.footer;
      state.remotionCfg.prompt = promptInput;

      if (Array.isArray(parsed.items) && parsed.items.length) {
        state.remotionCfg.items = parsed.items.slice(0, 4).map((it, i) => ({
          label: it.label || `步驟 ${i + 1}`,
          value: it.value || "",
          desc: it.desc || "",
          score: Number(it.score || (i + 1) * 25),
          art_prompt: it.art_prompt || "",
          image: "",
        }));
      }

      if (parsed.theme?.bg_start) {
        const t = parsed.theme;
        const gridVal = ["circuit", "tech_grid", "dots", "clean"].includes(t.grid_style) ? t.grid_style : "circuit";
        const newStyle = {
          id: "rm_style_" + Date.now(),
          name: String(t.name || "✨ 提示詞配色").slice(0, 16),
          bg_start: sanitizeHex(t.bg_start, "#cfe9f7"),
          bg_end: sanitizeHex(t.bg_end, "#e5d8f8"),
          card_bg: sanitizeHex(t.card_bg, "#ffffff"),
          card_border: sanitizeHex(t.card_border, "#93c5fd"),
          accent: sanitizeHex(t.accent, "#4a78c2"),
          highlight: sanitizeHex(t.highlight, "#7c5cbf"),
          text_primary: sanitizeHex(t.text_primary, "#1e294b"),
          text_muted: sanitizeHex(t.text_muted, "#475569"),
          grid_style: gridVal,
          corner_radius: [8, 16, 20, 24].includes(Number(t.corner_radius)) ? Number(t.corner_radius) : 20,
          ref_image: state.rmPromptRefImage || "",
        };
        state.remotionStyles.unshift(newStyle);
        state.activeRemotionStyleId = newStyle.id;
      }

      await saveState();
      renderRemotionPage();
      playRemotionPreview();
      if (status) status.textContent = "✓ 策劃完成！現在可直接播放預覽，或點下方「🎨 一鍵生成全套同畫風卡片插圖」繪製精美插畫！";
      toast("✨ 已依提示詞更新動效與圖解結構！");
    } catch (e) {
      if (status) status.textContent = `❌ 策劃失敗：${e.message}`;
      toast("提示詞策劃失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ 依提示詞策劃圖解與動效";
    }
  }

  async function generateFlowCardIllustrations() {
    const items = state.remotionCfg.items || [];
    if (!items.length) return toast("請先新增至少 1 個步驟條目！");
    if (!requireApiKey()) return;

    const useIp = $("chkRmUseIp")?.checked && Boolean(state.ipProfile.reference_image);
    const activeStyle = getActiveStyle();
    const userPrompt = ($("rmPromptInput")?.value || "").trim();
    const slotPrompts = [0, 1, 2, 3].map((i) => {
      const it = items[i];
      if (!it) return "minimal soft glowing spark icon on pure white background";
      return it.art_prompt || `${it.label}: ${it.desc || "tech explainer illustration"}`;
    });

    const refs = [];
    if (useIp) refs.push(state.ipProfile.reference_image);
    if (state.rmPromptRefImage) refs.push(state.rmPromptRefImage);

    const artPrompt =
      `Create a single clean 2x2 grid sprite sheet containing exactly 4 separate, isolated cute 2D anime-tech explainer illustrations arranged evenly in 2 rows and 2 columns on a solid pure #FFFFFF white background.\n` +
      `IMPORTANT RULES: NO borders, NO panel boxes, NO dividing lines, NO text, NO numbers, NO watermarks. Keep wide pure white margin around each of the 4 illustrations so they can be cleanly sliced.\n` +
      `Art style consistency: ${userPrompt ? `Match requested visual vibe (${userPrompt}). ` : ""}${activeStyle?.bible || "Clean pastel Japanese 2D cel-shaded tech illustration with crisp dark slate outlines, soft cyan/blue/lavender highlights, friendly modern look."}\n` +
      (useIp ? `Main character consistency: Use the character from the reference image (${state.ipProfile.style_prompt}) in relevant panels while keeping face, hair, and hoodie identical.\n` : "") +
      `Top-Left panel: ${slotPrompts[0]}\n` +
      `Top-Right panel: ${slotPrompts[1]}\n` +
      `Bottom-Left panel: ${slotPrompts[2]}\n` +
      `Bottom-Right panel: ${slotPrompts[3]}`;

    const btn = $("btnRmGenFlowArt");
    const status = $("rmFlowArtStatus");
    btn.disabled = true;
    btn.textContent = "生成 2×2 插圖並切分去背中...";
    if (status) status.textContent = "🎨 正在呼叫 Nano Banana 生成 4 格同畫風合圖...";
    try {
      const { dataUrl } = await callGeminiImage({ prompt: artPrompt, referenceDataUrls: refs });
      if (status) status.textContent = "✂️ 正在自動切分 4 格並去除純白背景...";
      const slices = await window.RongWeb.sliceGridDataUrl(dataUrl, 2, 2, true);
      for (let i = 0; i < Math.min(4, items.length); i++) {
        items[i].image = slices[i];
      }
      await window.RongRemotion.preloadImages(items);
      await saveState();
      renderRemotionItemsEditor();
      playRemotionPreview();
      if (status) status.textContent = "✓ 4 格同畫風插圖已自動切分去背並套進卡片！點「▶ 播放預覽」看動效";
      toast("🎉 卡片插圖已生成並套用！");
    } catch (e) {
      if (status) status.textContent = `❌ 插圖生成失敗：${e.message}`;
      toast("插圖生成失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🎨 一鍵生成全套同畫風卡片插圖（2×2 切分去背）";
    }
  }

  async function generateSingleFlowCardArt(idx, btnEl) {
    const it = state.remotionCfg.items?.[idx];
    if (!it) return;
    if (!requireApiKey()) return;
    const useIp = $("chkRmUseIp")?.checked && Boolean(state.ipProfile.reference_image);
    const activeStyle = getActiveStyle();
    const refs = [];
    if (useIp) refs.push(state.ipProfile.reference_image);
    if (state.rmPromptRefImage) refs.push(state.rmPromptRefImage);

    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "生圖中...";
    }
    try {
      const prompt =
        `Create one single centered cute 2D anime-tech explainer illustration isolated on a solid pure #FFFFFF white background. NO text, NO frame, NO borders, NO watermark.\n` +
        `Style: ${activeStyle?.bible || "Clean pastel Japanese 2D cel-shaded tech illustration with crisp dark slate outlines and soft blue-purple glow."}\n` +
        (useIp ? `Character consistency: Keep the character from the reference image consistent (${state.ipProfile.style_prompt}).\n` : "") +
        `Subject: ${it.art_prompt || `${it.label}: ${it.desc || ""}`}`;
      const { dataUrl } = await callGeminiImage({ prompt, referenceDataUrls: refs });
      const cleanUrl = await window.RongWeb.removeOuterWhiteFromDataUrl(dataUrl);
      it.image = cleanUrl;
      await window.RongRemotion.preloadImages(state.remotionCfg.items);
      await saveState();
      renderRemotionItemsEditor();
      drawRemotionStaticPreview(0.95);
      toast(`✓ 步驟 #${idx + 1} 插圖已生成並去背套用！`);
    } catch (e) {
      toast("單格插圖生成失敗：" + e.message);
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = "🎨 生此格圖";
      }
    }
  }

  async function generateCustomMotionFromPrompt() {
    const promptInput = ($("rmPromptInput")?.value || "").trim();
    const cur = getCurrentTopic();
    const goal = promptInput || (cur ? `為「${cur.title}」設計一個酷炫吸睛的科技感功能解說動效` : "設計節點連線發光與數字滾動的科技動效");
    if (!requireApiKey()) return;

    const btn = $("btnRmGenCustomMotion");
    const status = $("rmPromptStatus");
    btn.disabled = true;
    btn.textContent = "AI 編寫動效中...";
    if (status) status.textContent = "🤖 Gemini 正在編寫專屬 Canvas 2D 動效渲染引擎並執行語法測試...";

    const systemSpec =
      "你是頂級 Motion Graphics 與 Remotion 動畫工程師。請根據使用者的提示詞，寫出一段「可在 HTML5 Canvas 2D 直接執行」的高質感 60fps 動效函數本體（renderBody）。\n" +
      "函數簽名為 (ctx, W, H, progress, data, theme, helpers)，注意：只需要回傳函數本體，不要寫 function 包裝。\n" +
      "可用變數：\n" +
      "- ctx: CanvasRenderingContext2D（背景漸層已畫好，你可直接畫前景元素與動態）\n" +
      "- W, H: 畫布寬高（請用比例計算座標以同時支援 16:9 與 9:16）\n" +
      "- progress: 0..1 的時間進度（一定要設計真正豐富的動態演出：推拉縮放、彈簧位移、路徑描邊、粒子軌跡、數字滾動、翻牌或聚光燈！）\n" +
      "- data: { badge, title, footer, items: [{label, value, desc, score, image}] }\n" +
      "- theme: { bg_start, bg_end, card_bg, card_border, accent, highlight, text_primary, text_muted, corner_radius }\n" +
      "- helpers: { easeOutCubic, easeOutBack, easeInOutCubic, roundRect, wrapLines, hexToRgba, drawFlowArrow, drawImageFit, drawSparkle, getImage }\n" +
      "安全禁忌：絕對禁止使用 window, document, fetch, XMLHttpRequest, localStorage, eval, Function, setTimeout, setInterval, requestAnimationFrame, navigator。\n" +
      "嚴格回傳 JSON：{\"name\":\"6-12字動效名稱\",\"description\":\"一句動效亮點\",\"renderBody\":\"JS函數本體\",\"tsxCode\":\"對應的 Remotion React TSX 示意程式碼\"}";

    const callModel = async (msg) => {
      if (state.rmPromptRefImage) {
        return await callGeminiVisionJson(msg, state.rmPromptRefImage);
      }
      const { parsed } = await callGeminiTextJson(msg);
      return parsed;
    };

    try {
      let parsed = await callModel(`${systemSpec}\n\n使用者提示詞：${goal}\n目前標題：${state.remotionCfg.title}\n條目數量：${(state.remotionCfg.items || []).length}`);
      let body = String(parsed.renderBody || "").trim();
      let check = window.RongRemotion.validateCustomRenderer(body, getRemotionRenderCfg());

      // 1-shot auto-repair if syntax/runtime error occurs
      if (!check.ok) {
        if (status) status.textContent = `🔧 偵測到語法錯誤（${check.error}），自動請 AI 修復一次...`;
        const repaired = await callModel(
          `${systemSpec}\n\n以下 renderBody 執行發生錯誤：${check.error}\n請修復並回傳完整 JSON。\n原程式碼：\n${body}`
        );
        body = String(repaired.renderBody || "").trim();
        parsed = { ...parsed, ...repaired };
        check = window.RongRemotion.validateCustomRenderer(body, getRemotionRenderCfg());
      }

      if (!check.ok) throw new Error(`動效程式碼驗證失敗：${check.error}`);

      const tpl = {
        id: "rm_custom_" + Date.now(),
        name: String(parsed.name || "🤖 AI 客製動效").slice(0, 18),
        description: parsed.description || goal.slice(0, 40),
        code: body,
        tsx: parsed.tsxCode || "",
      };
      state.customMotionTemplates.unshift(tpl);
      state.activeCustomMotionId = tpl.id;
      state.remotionCfg.template = "custom_ai";
      state.remotionCfg.prompt = promptInput;
      await saveState();
      renderRemotionPage();
      playRemotionPreview();
      if (status) status.textContent = `✅ 已生成並通過實測驗證！客製動效「${tpl.name}」已存進模板庫並開始播放預覽`;
      toast(`🎉 新動效「${tpl.name}」已生成！`);
    } catch (e) {
      if (status) status.textContent = `❌ AI 動效生成失敗：${e.message}`;
      toast("AI 客製動效失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🤖 AI 依提示詞自由寫新動效";
    }
  }

  function drawRemotionStaticPreview(progress = 0.95) {
    const canvas = $("rmCanvas");
    if (!canvas || !window.RongRemotion) return;
    window.RongRemotion.renderFrame(canvas.getContext("2d"), canvas.width, canvas.height, getRemotionRenderCfg(), progress);
  }

  function playRemotionPreview() {
    const canvas = $("rmCanvas");
    if (!canvas || !window.RongRemotion) return;
    if (state.rmRafId) cancelAnimationFrame(state.rmRafId);
    const durMs = Math.max(2000, Number(state.remotionCfg.durationSec || 5) * 1000);
    const start = performance.now();
    const ctx = canvas.getContext("2d");
    const renderCfg = getRemotionRenderCfg();

    const tick = (now) => {
      const p = Math.min(1, (now - start) / durMs);
      window.RongRemotion.renderFrame(ctx, canvas.width, canvas.height, renderCfg, p);
      if (p < 1) {
        state.rmRafId = requestAnimationFrame(tick);
      } else {
        state.rmRafId = null;
      }
    };
    state.rmRafId = requestAnimationFrame(tick);
  }

  async function aiFillRemotionFromTopic() {
    const cur = getCurrentTopic();
    if (!cur) return toast("請先選擇一個選題！");
    const btn = $("btnRmAiFill");
    btn.disabled = true;
    btn.textContent = "Gemini 設計動畫數據中...";
    try {
      const prompt =
        `你是頂級 Remotion 動態圖表編導。請根據以下選題與腳本，提煉出最適合做成「${state.remotionCfg.template}」動態功能介紹動畫的精簡文案。${buildCreatorMemoryBlock()}\n` +
        `選題：${cur.title}\n腳本：\n${cur.script || ""}\n\n` +
        `嚴格回傳 JSON：\n` +
        `{"badge":"6-12字標籤","title":"10-16字吸睛主標題","items":[{"label":"精簡標題","value":"亮點數據或時間","desc":"18字內說明","score":45},{"label":"...","value":"...","desc":"...","score":75},{"label":"...","value":"...","desc":"...","score":100}]}`;
      const { parsed } = await callGeminiTextJson(prompt);
      if (parsed.badge) state.remotionCfg.badge = parsed.badge;
      if (parsed.title) state.remotionCfg.title = parsed.title;
      if (Array.isArray(parsed.items) && parsed.items.length) state.remotionCfg.items = parsed.items.slice(0, 4);
      await saveState();
      renderRemotionPage();
      playRemotionPreview();
      toast("✓ 已自動填入選題動畫內容並開始預覽！");
    } catch (e) {
      toast("AI 填入失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ AI 根據目前選題自動填內容";
    }
  }

  async function recordAndBindRemotion(bindToShot = true) {
    const canvas = $("rmCanvas");
    if (!canvas || !window.RongRemotion) return;
    const status = $("rmRecordStatus");
    const btn = bindToShot ? $("btnRmRecordBind") : $("btnRmDownloadWebm");
    const dur = Number(state.remotionCfg.durationSec || 5);
    btn.disabled = true;
    status.textContent = `🎥 正在即時錄製 ${dur} 秒動畫短片（.webm）...請保持此分頁在前景`;
    try {
      const blob = await window.RongRemotion.recordCanvasToWebm(canvas, getRemotionRenderCfg(), dur, 30);
      const fname = `remotion_${state.remotionCfg.template}_${Date.now()}.webm`;
      if (bindToShot) {
        const cur = getCurrentTopic();
        const shotIdx = Number($("rmTargetShotSelect")?.value ?? -1);
        if (cur && shotIdx >= 0 && cur.shots?.[shotIdx]) {
          const file = new File([blob], fname, { type: "video/webm" });
          const uploaded = await storeLocalBrowserFile(file, "video");
          cur.shots[shotIdx].blob_id = uploaded.blob_id;
          cur.shots[shotIdx].asset_file = uploaded.filename;
          cur.shots[shotIdx].status = "ready";
          await persistCurrentTopic(true);
          status.textContent = `✅ 已錄製完成並成功綁定到「分鏡 #${shotIdx + 1}」！現在回 ③ 匯出剪映草稿會直接帶入這段動畫影片！`;
          toast(`🎉 動畫短片已綁定到分鏡 #${shotIdx + 1}！`);
        } else {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = fname;
          a.click();
          status.textContent = "✅ 已下載動畫短片 (.webm)！";
        }
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        a.click();
        status.textContent = `✅ 已下載動畫短片：${fname}`;
        toast("✓ 已下載動畫短片 (.webm)！");
      }
    } catch (e) {
      status.textContent = `❌ 錄製失敗：${e.message}`;
      toast("錄製失敗：" + e.message);
    } finally {
      btn.disabled = false;
    }
  }

  async function generateShotImage(idx, btnEl) {
    const cur = getCurrentTopic();
    if (!cur || !cur.shots?.[idx]) return false;
    const sh = cur.shots[idx];
    const useIp = $("chkUseIpRef").checked;
    const chainScene1 = $("chkChainScene1")?.checked ?? true;
    const ratio = document.querySelector("input[name='exportRatio']:checked")?.value || "9:16";
    const st = (state.ipProfile.stickers || []).find((s) => s.id === sh.sticker);
    const activeStyle = getActiveStyle();

    const refs = [];
    // Visual Consistency Skill: Dual-Reference + Scene #1 Anchor Chaining!
    if (chainScene1 && idx > 0 && cur.shots[0]?.asset_file?.startsWith("data:image/")) {
      refs.push(cur.shots[0].asset_file);
    } else if (activeStyle?.anchor_image?.startsWith("data:image/")) {
      refs.push(activeStyle.anchor_image);
    }
    if (useIp && state.ipProfile.reference_image) {
      refs.push(state.ipProfile.reference_image);
    }

    const prompt =
      `你是頂級動畫影集分鏡美術總監（嚴格執行 Visual Consistency Director 規範）。\n` +
      `${buildStyleBibleBlock(activeStyle)}\n` +
      `【重要一致性規則】若附帶了參考圖，請嚴格鎖定參考圖的筆觸線條粗細、著色光影質感、色盤色溫與主角外觀，讓第 ${idx + 1} 格與本片其他分鏡像同一部動畫影集的連續畫面！\n` +
      `影片主題：${cur.title}\n` +
      `目前分鏡（第 ${idx + 1} / ${cur.shots.length} 格，${sh.time_range}）：${sh.prompt}\n` +
      (sh.visual_prompt ? `專業鏡頭與畫面描述：${sh.visual_prompt}\n` : "") +
      (useIp ? `主角動作與表情：${st?.pose || "自然生動"}（保留連帽衛衣、髮型與發光 AI 小方塊夥伴）。\n` : "") +
      `畫幅比例：${ratio}，主體突出、無任何文字或浮水印。`;

    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "生圖中...";
    }
    try {
      const { dataUrl } = await callGeminiImage({ prompt, referenceDataUrls: refs });
      cur.shots[idx].asset_file = dataUrl;
      cur.shots[idx].status = "ready";
      await persistCurrentTopic(true);
      renderStudio();
      toast(`✓ 分鏡 #${idx + 1} 已依「${activeStyle.name}」生成（點縮圖可放大）！`);
      return true;
    } catch (e) {
      toast(`分鏡 #${idx + 1} 生圖失敗：${e.message}`);
      return false;
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = "⚡ AI 生本段圖";
      }
    }
  }

  async function generateAllCartoonShots() {
    const cur = getCurrentTopic();
    if (!cur || !cur.shots?.length) return toast("目前沒有分鏡清單，請先在 ② 選題頁生成腳本！");
    if (!requireApiKey()) return;

    const btn = $("btnGenAllShots");
    const prog = $("shotBatchProgress");
    btn.disabled = true;
    let okCount = 0;
    const total = cur.shots.length;
    const styleName = getActiveStyle().name;

    for (let i = 0; i < total; i++) {
      btn.textContent = `生成中 (${i + 1}/${total})...`;
      prog.classList.remove("hidden");
      prog.textContent = `🎬 正在鎖定「${styleName}」＋${i > 0 ? "第 1 格首幀連鎖" : "風格錨點"}，繪製第 ${i + 1} / ${total} 格動畫分鏡...`;
      const ok = await generateShotImage(i);
      if (ok) okCount++;
      else break;
    }

    prog.classList.add("hidden");
    btn.disabled = false;
    btn.textContent = "🎬 一鍵生成全套動畫分鏡";
    if (okCount === total) {
      toast(`🎉 全套 ${total} 格同風格動畫分鏡已生成完畢！點「🎬 一鍵生成剪映草稿」直接帶推拉動效匯出！`);
    }
  }

  // ==================== Page 5: Style Knowledge Base (Style Vault) ====================
  function getSelectedStyle() {
    return state.styles.find((s) => s.id === state.selectedStyleId) || state.styles[0];
  }

  function renderStylesPage() {
    $("styleCountBadge").textContent = String(state.styles.length);
    const cur = getSelectedStyle();
    if (cur) state.selectedStyleId = cur.id;

    const list = $("styleListContainer");
    list.innerHTML = state.styles
      .map((st) => {
        const isSelected = cur && st.id === cur.id;
        const isActive = st.id === state.activeStyleId;
        return `
        <button type="button" class="topic-item ${isSelected ? "active" : ""} ${isActive ? "style-card-active" : ""}" data-select-style="${escapeHtml(st.id)}">
          <div class="row-between" style="font-size: 11.5px;">
            <span class="muted">${escapeHtml(st.tags || "自訂風格")}</span>
            ${isActive ? `<span class="pill pill-success">目前使用中</span>` : ""}
          </div>
          <div class="row-wrap" style="margin-top: 4px;">
            ${st.anchor_image ? `<img src="${escapeHtml(st.anchor_image)}" style="width:36px; height:36px; border-radius:6px; object-fit:cover; border:1px solid var(--border);" />` : ""}
            <div class="topic-item-title">${escapeHtml(st.name)}</div>
          </div>
        </button>`;
      })
      .join("");

    list.querySelectorAll("[data-select-style]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.selectedStyleId = btn.dataset.selectStyle;
        renderStylesPage();
      })
    );

    if (!cur) return;
    const isAct = cur.id === state.activeStyleId;
    $("sdActiveBadge").classList.toggle("hidden", !isAct);
    $("sdNameInput").value = cur.name || "";
    $("sdTagsInput").value = cur.tags || "";
    $("sdPaletteInput").value = cur.palette || "";
    $("sdNegativeInput").value = cur.negative || "";
    $("sdBibleInput").value = cur.bible || "";
    if (cur.anchor_image) {
      $("sdAnchorPreview").innerHTML = `<img src="${escapeHtml(cur.anchor_image)}" alt="${escapeHtml(cur.name)}" title="點擊放大查看" data-zoom-title="風格樣圖：${escapeHtml(cur.name)}" data-zoom-file="style_${escapeHtml(cur.id)}.png" />`;
    } else {
      $("sdAnchorPreview").textContent = "尚未上傳樣圖（可上傳喜歡博主的截圖，或點下方生成一張測試樣圖）";
    }
  }

  async function saveSelectedStyle(silent = false) {
    const cur = getSelectedStyle();
    if (!cur) return;
    cur.name = $("sdNameInput").value.trim() || cur.name;
    cur.tags = $("sdTagsInput").value.trim();
    cur.palette = $("sdPaletteInput").value.trim();
    cur.negative = $("sdNegativeInput").value.trim();
    cur.bible = $("sdBibleInput").value.trim();
    await saveState();
    syncSettingsUI();
    renderStylesPage();
    if (!silent) toast("✓ 風格聖經已儲存至知識庫！");
  }

  async function extractStyleFromImage(dataUrl, createNew = false) {
    if (!requireApiKey()) return;
    const prog = $("styleVaultProgress");
    prog.classList.remove("hidden");
    prog.textContent = "✨ 正在用 Gemini 視覺模型深度分析這張圖的畫風線條、色盤、光影與構圖，建立風格聖經...";
    try {
      const prompt =
        `你是頂級動畫與插畫美術總監。請仔細分析這張參考圖的視覺畫風，提煉出一份可供 Nano Banana 精準復刻同款風格的「6 維度風格聖經」，嚴格回傳 JSON：\n` +
        `{\n` +
        `  "name": "簡短精準的中文風格名（含一個貼切emoji，如 🎨 暖調日系漫畫風）",\n` +
        `  "tags": "3個適用場景標籤，用頓號隔開",\n` +
        `  "palette": "精準色盤描述與主要色碼（如 深靛藍 #1E293B + 亮青 #22D3EE + 暖白）",\n` +
        `  "negative": "避免畫風跑偏的 3-4 條禁止事項",\n` +
        `  "bible": "100-160字完整風格聖經：詳細描述線條粗細、著色方式、陰影層次、光影氛圍、材質紋理、鏡頭景深與人物比例特徵"\n` +
        `}`;
      const extracted = await callGeminiVisionJson(prompt, dataUrl);
      if (createNew) {
        const newStyle = {
          id: "style_" + Date.now(),
          name: extracted.name || "✨ AI 反推收藏風格",
          tags: extracted.tags || "動畫解說、自訂收藏",
          palette: extracted.palette || "",
          negative: extracted.negative || "",
          bible: extracted.bible || "",
          anchor_image: dataUrl,
        };
        state.styles.unshift(newStyle);
        state.selectedStyleId = newStyle.id;
        state.activeStyleId = newStyle.id;
      } else {
        const cur = getSelectedStyle();
        if (cur) {
          cur.anchor_image = dataUrl;
          if (extracted.palette) cur.palette = extracted.palette;
          if (extracted.negative) cur.negative = extracted.negative;
          if (extracted.bible) cur.bible = extracted.bible;
          if (extracted.tags) cur.tags = extracted.tags;
        }
      }
      await saveState();
      syncSettingsUI();
      renderStylesPage();
      toast("🎉 AI 已成功反推該圖畫風並存入你的風格知識庫！");
    } catch (e) {
      toast("風格反推失敗：" + e.message);
    } finally {
      prog.classList.add("hidden");
    }
  }

  async function saveImageToStyleVault(dataUrl, suggestedName) {
    const newStyle = {
      id: "style_" + Date.now(),
      name: `⭐ ${suggestedName || "我收藏的畫風"}`,
      tags: "過往作品收藏、一鍵複用",
      palette: getActiveStyle()?.palette || "",
      negative: getActiveStyle()?.negative || "",
      bible: getActiveStyle()?.bible || "延續樣圖的完整線條、光影與角色畫風",
      anchor_image: dataUrl,
    };
    state.styles.unshift(newStyle);
    state.selectedStyleId = newStyle.id;
    state.activeStyleId = newStyle.id;
    await saveState();
    syncSettingsUI();
    toast("⭐ 已收藏進「⑤ 風格知識庫」並設為目前風格！下次可直接用同風格出片！");
  }

  async function generateStyleTestSample() {
    await saveSelectedStyle(true);
    const cur = getSelectedStyle();
    if (!cur || !requireApiKey()) return;
    const btn = $("btnTestStyleSample");
    btn.disabled = true;
    btn.textContent = "生成樣圖中...";
    try {
      const prompt =
        `${buildStyleBibleBlock(cur)}\n` +
        `請依據這套風格聖經，畫一張代表性的 16:9 動畫場景樣圖：大學生角色在書桌筆電前與發光 AI 小助手一起發現酷炫靈感，無任何文字。`;
      const refs = [];
      if (cur.anchor_image) refs.push(cur.anchor_image);
      if (state.ipProfile.reference_image) refs.push(state.ipProfile.reference_image);
      const { dataUrl } = await callGeminiImage({ prompt, referenceDataUrls: refs });
      cur.anchor_image = dataUrl;
      await saveState();
      renderStylesPage();
      toast("✓ 已生成風格錨點樣圖並存檔！");
    } catch (e) {
      toast("測試樣圖生成失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🎨 生成一張此風格測試樣圖";
    }
  }

  async function generateStudioImage() {
    const basePrompt = $("imgPromptInput").value.trim();
    if (!basePrompt) return toast("請先輸入畫面描述");
    const useIp = $("chkUseIpRef").checked;
    const emotion = $("imgEmotionSelect").value;
    const ratio = document.querySelector("input[name='exportRatio']:checked")?.value || "16:9";
    const st = (state.ipProfile.stickers || []).find((s) => s.id === emotion);

    const prompt = useIp
      ? `嚴格保持參考圖中卡通 IP 角色的臉型、髮型、服裝與畫風 100% 一致。角色外觀：${state.ipProfile.style_prompt}。表情動作：${st?.pose || "自信講解"}。畫面場景：${basePrompt}。構圖比例：${ratio}，高對比清晰質感，適合自媒體封面或影片插圖。`
      : `${basePrompt}。構圖比例：${ratio}，現代清爽科技感插畫風格。`;

    const btn = $("btnGenImage");
    btn.disabled = true;
    btn.textContent = "Nano Banana 生成中...";
    $("imgGenFeedback").textContent = `正在呼叫 ${imageModelShortName(state.settings.image_model)} 生成圖片...`;
    try {
      const refUrl = useIp ? state.ipProfile.reference_image || "" : "";
      const { dataUrl, model } = await callGeminiImage({ prompt, referenceDataUrl: refUrl });
      state.lastGenImageUrl = dataUrl;
      $("imgGenPreview").innerHTML = `<img src="${escapeHtml(dataUrl)}" alt="AI生成圖" title="點擊放大查看" data-zoom-title="AI 生成素材預覽" data-zoom-file="rong_studio_cover.png" />`;
      $("imgGenBindRow").classList.remove("hidden");
      $("imgGenFeedback").textContent = `✓ 已由 ${model} 生成完成！`;
      toast("圖片一鍵生成成功！");
    } catch (e) {
      $("imgGenFeedback").textContent = `生成失敗：${e.message}`;
      toast("生圖失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "⚡ 一鍵生成圖片";
    }
  }

  async function exportJianying() {
    const cur = getCurrentTopic();
    if (!cur) return;
    const editor = document.querySelector("input[name='exportEditor']:checked")?.value || "jianying";
    const aspect_ratio = document.querySelector("input[name='exportRatio']:checked")?.value || "9:16";
    const include_ip_stickers = $("chkIncludeStickers").checked;

    const btn = $("btnExportJianying");
    btn.disabled = true;
    btn.textContent = "正在生成剪映草稿...";
    try {
      const res = await window.RongWeb.exportJianyingFromBrowser({
        topic: cur,
        ipProfile: state.ipProfile,
        settings: state.settings,
        editor,
        aspectRatio: aspect_ratio,
        includeIpStickers: include_ip_stickers,
      });
      cur.status = "draft_exported";
      cur.last_export_path = res.draft_path;
      state.lastExportPath = res.draft_path;
      state.drafts.unshift({
        archive_blob_id: res.archive_blob_id,
        draft_name: res.draft_name,
        draft_path: res.draft_path,
        tracks_summary: res.tracks_summary,
        created_at: res.created_at,
        editor: res.editor,
        aspect_ratio: res.aspect_ratio,
        topic_id: res.topic_id,
        topic_title: res.topic_title,
      });
      await saveState();
      $("exportResultBox").classList.remove("hidden");
      $("exportResultTip").textContent = `${res.tip}（字幕 ${res.tracks_summary.subtitles} 句 · 畫面 ${res.tracks_summary.videos_or_images} 段 · 音頻 ${res.tracks_summary.audios} 段 · 透明IP貼紙 ${res.tracks_summary.ip_stickers} 張）`;
      $("exportResultPath").textContent = res.draft_path;
      renderTopics();
      renderDraftsArchive();
      toast(res.wroteDirect ? "🎉 已直接寫入剪映草稿資料夾並備份至存放箱！" : "📦 已下載完整草稿包 (.zip) 並備份至存放箱！");
    } catch (e) {
      toast("匯出失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🎬 一鍵生成剪映草稿";
    }
  }

  // ==================== Page 4: Personal IP (Direct 1-Click Generation!) ====================
  function renderIpPage() {
    const ip = state.ipProfile;
    $("ipNameInput").value = ip.name || "";
    $("ipStylePromptInput").value = ip.style_prompt || "";

    if (ip.reference_image) {
      $("ipRefPreview").innerHTML = `<img src="${escapeHtml(ip.reference_image)}" alt="IP基準圖" title="點擊放大查看" data-zoom-title="個人 IP 主基準圖" data-zoom-file="rong_ip_master.png" style="object-fit:contain;" />`;
    } else {
      $("ipRefPreview").textContent = "尚未設定主基準圖：上傳自拍或填寫下方描述，點「⚡ 一鍵生成卡通基準圖」";
    }

    const grid = $("ipStickersGrid");
    grid.innerHTML = (ip.stickers || [])
      .map((st, idx) => {
        const imgHtml = st.image
          ? `<img src="${escapeHtml(st.image)}" alt="${escapeHtml(st.label)}" title="點擊放大查看" data-zoom-title="${escapeHtml(st.label)}" data-zoom-file="rong_sticker_${escapeHtml(st.id)}.png" style="object-fit:contain;" />`
          : `<span>[ 待生成 ]</span>`;
        return `
        <div class="card stack-sm" style="padding: 10px; background: var(--bg);">
          <div class="preview-img-box ${st.image ? "checkerboard-bg" : ""}" style="height: 120px;">
            ${imgHtml}
          </div>
          <div style="font-weight: 700; font-size: 12.5px;">${escapeHtml(st.label)}</div>
          <div class="muted" style="font-size: 11.5px; min-height: 32px;">${escapeHtml(st.pose)}</div>
          <div class="row-wrap" style="gap: 6px; margin-top: 2px;">
            <button type="button" class="btn btn-sm btn-primary" style="flex:1;" data-gen-sticker="${idx}">⚡ 單張重抽</button>
            ${st.image ? `<a href="${escapeHtml(st.image)}" download="rong_sticker_${escapeHtml(st.id)}.png" class="btn btn-sm" style="text-decoration:none;" title="下載透明PNG">⬇</a>` : ""}
            <label class="btn btn-sm" style="cursor: pointer;">
              上傳
              <input type="file" accept="image/*" class="hidden" data-sticker-idx="${idx}" />
            </label>
          </div>
        </div>`;
      })
      .join("");

    grid.querySelectorAll("[data-gen-sticker]").forEach((btn) =>
      btn.addEventListener("click", () => generateSingleIpSticker(Number(btn.dataset.genSticker), btn))
    );
    grid.querySelectorAll("[data-sticker-idx]").forEach((inp) =>
      inp.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const idx = Number(inp.dataset.stickerIdx);
        const uploaded = await storeLocalBrowserFile(file, "ip");
        state.ipProfile.stickers[idx].image = uploaded.file_url;
        await saveIpProfile(true);
        renderIpPage();
        toast(`已上傳貼紙：${state.ipProfile.stickers[idx].label}`);
      })
    );
  }

  function setIpProgress(msg) {
    if (!msg) {
      $("ipProgressBanner").classList.add("hidden");
    } else {
      $("ipProgressText").textContent = msg;
      $("ipProgressBanner").classList.remove("hidden");
    }
  }

  async function saveIpProfile(silent = false) {
    state.ipProfile.name = $("ipNameInput").value.trim() || "Rong 卡通分身";
    state.ipProfile.style_prompt = $("ipStylePromptInput").value.trim();
    await saveState();
    if (!silent) toast("個人 IP 角色設定已儲存！");
  }

  async function generateIpMasterCharacter() {
    await saveIpProfile(true);
    if (!requireApiKey()) return;

    const btn = $("btnGenIpBase");
    btn.disabled = true;
    btn.textContent = "生成中...";
    setIpProgress(`🍌 正在呼叫 ${imageModelShortName(state.settings.image_model)} 生成你的卡通 IP 主基準圖...`);
    try {
      const hasPhoto = Boolean(state.ipProfile.reference_image);
      const prompt = hasPhoto
        ? `請參考我提供的照片中人物的臉型、髮型、眉眼特徵與穿搭氣質，將其設計為一個超有辨識度的 1:1 個人自媒體卡通 IP 主基準圖（半身正面偏四分之三側面、友善自信微笑）。風格要求：${state.ipProfile.style_prompt}。乾淨純白背景（#FFFFFF），白色貼紙描邊，完全無文字、無水印。`
        : `設計一個 1:1 個人 AI 自媒體卡通 IP 角色主基準圖（半身正面偏四分之三側面、友善自信微笑）。風格要求：${state.ipProfile.style_prompt}。乾淨純白背景（#FFFFFF），白色貼紙描邊，完全無文字、無水印。`;

      const { dataUrl } = await callGeminiImage({
        prompt,
        referenceDataUrl: state.ipProfile.reference_image || "",
      });
      const cleanPng = window.RongWeb ? await window.RongWeb.removeOuterWhiteFromDataUrl(dataUrl) : dataUrl;
      state.ipProfile.reference_image = cleanPng;
      await saveIpProfile(true);
      renderIpPage();
      toast("✓ 卡通 IP 主基準圖生成完成！現在可點右側「⚡ 一鍵生成 6 連情緒貼紙」！");
    } catch (e) {
      toast("基準圖生成失敗：" + e.message);
    } finally {
      setIpProgress("");
      btn.disabled = false;
      btn.textContent = "⚡ 一鍵生成卡通基準圖";
    }
  }

  async function generateSingleIpSticker(idx, btnEl) {
    await saveIpProfile(true);
    if (!requireApiKey()) return false;
    const st = state.ipProfile.stickers[idx];
    if (!st) return false;

    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "生成中...";
    }
    setIpProgress(`🍌 正在生成「${st.label}」貼紙（自動保持基準圖一致並透明去背）...`);
    try {
      const prompt =
        `嚴格保持參考圖中卡通角色的臉型、髮型、連帽衛衣、配件與畫風 100% 一致。` +
        `角色設定：${state.ipProfile.style_prompt}。` +
        `請生成一張 1:1 影片角落情緒貼紙「${st.label}」，動作與表情：${st.pose}。` +
        `半身 Q 版卡通貼紙構圖、保留外圍清晰白色貼紙白邊、外部純白背景（#FFFFFF）、完全不要任何文字或浮水印。`;

      const { dataUrl } = await callGeminiImage({
        prompt,
        referenceDataUrl: state.ipProfile.reference_image || "",
      });
      const transparentPng = window.RongWeb ? await window.RongWeb.removeOuterWhiteFromDataUrl(dataUrl) : dataUrl;
      state.ipProfile.stickers[idx].image = transparentPng;
      await saveIpProfile(true);
      renderIpPage();
      toast(`✓ 已生成透明貼紙：${st.label}`);
      return true;
    } catch (e) {
      toast(`「${st.label}」生成失敗：${e.message}`);
      return false;
    } finally {
      setIpProgress("");
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = "⚡ 一鍵生成";
      }
    }
  }

  async function sliceUploadedStickerSheet(file) {
    if (!file) return;
    setIpProgress("✂️ 正在自動切分 6 格合圖並去除外圍白底成透明 PNG...");
    try {
      const sliced = await window.RongWeb.sliceStickerSheetBrowser(file);
      for (const st of state.ipProfile.stickers) {
        if (sliced[st.id]) st.image = sliced[st.id];
      }
      if (!state.ipProfile.reference_image && sliced.explain) {
        state.ipProfile.reference_image = sliced.explain;
      }
      await saveIpProfile(true);
      renderIpPage();
      toast("✓ 已將 6 格合圖自動切分成 6 張透明 PNG 貼紙並存檔！");
    } catch (e) {
      toast("切分失敗：" + e.message);
    } finally {
      setIpProgress("");
    }
  }

  async function generateAllIpStickers() {
    await saveIpProfile(true);
    if (!requireApiKey()) return;

    const btn = $("btnGenAllStickers");
    btn.disabled = true;
    btn.textContent = "生成 6 格合圖並切分中...";
    setIpProgress(`🍌 正在用 ${imageModelShortName(state.settings.image_model)} 一次生成 2×3 同風格六格貼紙合圖（只扣 1 次生圖額度）...`);

    try {
      const poseLines = state.ipProfile.stickers
        .map((s, idx) => `第 ${idx + 1} 格 (${s.label})：${s.pose}`)
        .join("\n");

      const prompt =
        `嚴格保持參考圖中人物的臉型、髮型、深色連帽衛衣、配件與畫風 100% 一致。\n` +
        `外觀設定：${state.ipProfile.style_prompt}\n` +
        `請生成一張高解析度、直式 2 欄 × 3 列的「6 格卡通貼紙合圖」（純白背景 #FFFFFF，6 個角色平均整齊排列在 2×3 網格內、彼此留有清楚白邊間距、不要畫網格黑線、每個角色外圍保留白色貼紙描邊、完全不要任何文字）：\n` +
        poseLines;

      const { dataUrl } = await callGeminiImage({
        prompt,
        referenceDataUrl: state.ipProfile.reference_image || "",
      });

      setIpProgress("✂️ 合圖生成完成！正在自動切分成 6 張透明底 PNG 貼紙...");
      const resp = await fetch(dataUrl);
      const blob = await resp.blob();
      const file = new File([blob], "ip_6pack_sheet.png", { type: blob.type || "image/png" });
      const sliced = await window.RongWeb.sliceStickerSheetBrowser(file);

      for (const st of state.ipProfile.stickers) {
        if (sliced[st.id]) st.image = sliced[st.id];
      }
      await saveIpProfile(true);
      renderIpPage();
      toast("🎉 同風格 6 連情緒貼紙已一次生成並自動切分去背完成！");
    } catch (e) {
      toast("6 連生成失敗：" + e.message);
    } finally {
      setIpProgress("");
      btn.disabled = false;
      btn.textContent = "⚡ 一鍵生成 6 連並切分";
    }
  }

  // ==================== Settings ====================
  function syncSettingsUI() {
    migrateDeprecatedModels();
    const s = state.settings;
    $("setGeminiKey").value = s.gemini_api_key || "";
    $("setGeminiModel").value = s.gemini_model || "gemini-helium";
    $("setImageModel").value = s.image_model || "gemini-nano-banana-2.1";
    $("setJianyingDir").value = s.jianying_draft_dir || "";
    $("setCapcutDir").value = s.capcut_draft_dir || "";
    $("setPersonaPrompt").value = s.persona_prompt || "";
    if ($("setMemoryRules")) $("setMemoryRules").value = state.memory?.rules || "";
    const memCount = (state.memory?.approved_samples || []).length;
    if ($("memoryExamplesCount")) $("memoryExamplesCount").textContent = `已記住 ${memCount} 篇範文`;
    if ($("statusMemoryCount")) {
      const ruleCount = (state.memory?.rules || "").split(/\r?\n/).filter((l) => l.trim()).length;
      $("statusMemoryCount").textContent = `記憶：${ruleCount} 條習慣 / ${memCount} 篇範文`;
    }

    const hasKey = Boolean((s.gemini_api_key || "").trim());
    const pill = $("apiStatusPill");
    if (hasKey) {
      pill.textContent = "🟢 Gemini API 已連線";
      pill.classList.add("local");
      $("apiKeyBanner").classList.add("hidden");
    } else {
      pill.textContent = "🔑 未填 API Key";
      pill.classList.remove("local");
      $("apiKeyBanner").classList.remove("hidden");
    }

    $("statusTextModel").textContent = `文字：${s.gemini_model || "gemini-helium"}`;
    $("statusImgModel").textContent = `生圖：${imageModelShortName(s.image_model)}`;
    const actStyle = getActiveStyle();
    if ($("statusActiveStyle") && actStyle) $("statusActiveStyle").textContent = `風格：${actStyle.name}`;
    if ($("styleCountBadge")) $("styleCountBadge").textContent = String(state.styles.length);

    document.querySelectorAll("#imgModelChips .chip, #ipImgModelChips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.imgmodel === (s.image_model || "gemini-nano-banana-2.1"));
    });
  }

  async function testApiKeyConnection() {
    const key = $("setGeminiKey").value.trim();
    if (!key) {
      $("apiTestResult").textContent = "請先貼上 API Key 再測試。";
      return;
    }
    const btn = $("btnTestApiKey");
    btn.disabled = true;
    btn.textContent = "測試中...";
    try {
      const model = $("setGeminiModel").value || "gemini-helium";
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: "回覆 OK" }] }] }),
        }
      );
      const data = await r.json();
      if (!r.ok) throw new Error(data?.error?.message || `HTTP ${r.status}`);
      $("apiTestResult").textContent = `✅ 連線成功！你的 Google API Key 可以正常呼叫 ${model} 與 Nano Banana！`;
      toast("API Key 測試通過！");
    } catch (e) {
      $("apiTestResult").textContent = `❌ 連線失敗：${e.message}`;
    } finally {
      btn.disabled = false;
      btn.textContent = "🔌 測試連線";
    }
  }

  async function saveSettings() {
    state.settings = {
      ...state.settings,
      gemini_api_key: $("setGeminiKey").value.trim(),
      gemini_model: $("setGeminiModel").value || "gemini-helium",
      image_model: $("setImageModel").value || "gemini-nano-banana-2.1",
      jianying_draft_dir: $("setJianyingDir").value.trim(),
      capcut_draft_dir: $("setCapcutDir").value.trim(),
      persona_prompt: $("setPersonaPrompt").value.trim(),
    };
    if ($("setMemoryRules")) {
      state.memory.rules = $("setMemoryRules").value.trim();
    }
    await saveState();
    syncSettingsUI();
    $("settingsModal").classList.add("hidden");
    toast("設定已儲存！");
  }

  // ==================== Bootstrap ====================
  async function init() {
    const savedTheme = localStorage.getItem("rs_theme") || "light";
    if (savedTheme === "dark") document.documentElement.setAttribute("data-theme", "dark");
    $("themeToggleBtn").addEventListener("click", () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      document.documentElement.setAttribute("data-theme", dark ? "light" : "dark");
      localStorage.setItem("rs_theme", dark ? "light" : "dark");
    });

    await loadState();
    const savedHandle = window.RongWeb ? await window.RongWeb.getSavedJianyingDirectory() : null;
    $("statusDraftDir").textContent = savedHandle ? `剪映夾：✓ ${savedHandle.name}` : "剪映夾：點下方授權一次";

    if (state.topics.length) state.selectedTopicId = state.topics[0].id;
    syncSettingsUI();
    renderRadar();
    renderTopics();
    bindEvents();
  }

  function bindEvents() {
    document.querySelectorAll("[data-nav]").forEach((btn) =>
      btn.addEventListener("click", () => switchPage(btn.dataset.nav))
    );

    // Radar
    $("radarSourceChips").querySelectorAll(".chip").forEach((c) =>
      c.addEventListener("click", () => {
        state.radarSource = c.dataset.source;
        $("radarSourceChips").querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === c));
        renderRadar();
      })
    );
    $("radarSearchInput").addEventListener("input", (e) => {
      state.radarSearch = e.target.value;
      renderRadar();
    });
    $("syncRadarBtn").addEventListener("click", syncRadar);
    $("aiScoreRadarBtn").addEventListener("click", aiScoreRadar);
    $("sidebarSyncBtn").addEventListener("click", () => {
      switchPage("radar");
      syncRadar();
    });

    // Manual URL modal
    $("openManualUrlBtn").addEventListener("click", () => $("manualUrlModal").classList.remove("hidden"));
    $("closeManualModalBtn").addEventListener("click", () => $("manualUrlModal").classList.add("hidden"));
    $("submitManualUrlBtn").addEventListener("click", async () => {
      const url = $("manualUrlInput").value.trim();
      const title = $("manualTitleInput").value.trim();
      const note = $("manualNoteInput").value.trim();
      if (!url) return toast("請貼上網址");
      const src = url.includes("github.com")
        ? "GitHub"
        : url.includes("youtu")
          ? "YouTube"
          : url.includes("x.com") || url.includes("twitter.com")
            ? "X"
            : "其他";
      state.radarItems.unshift({
        id: "m_" + Date.now(),
        source: src,
        title: title || url,
        url,
        summary: note || "手動收藏的選題連結",
        money_tag: "手動精選",
        ai_score: 9.0,
        published_at: "剛剛",
        status: "new",
      });
      await saveState();
      $("manualUrlInput").value = "";
      $("manualTitleInput").value = "";
      $("manualNoteInput").value = "";
      $("manualUrlModal").classList.add("hidden");
      renderRadar();
      toast("已加入情報雷達！");
    });

    // Topics
    $("topicFilterChips").querySelectorAll(".chip").forEach((c) =>
      c.addEventListener("click", () => {
        state.topicStatusFilter = c.dataset.tstatus;
        $("topicFilterChips").querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === c));
        renderTopics();
      })
    );
    $("createBlankTopicBtn").addEventListener("click", async () => {
      const created = {
        id: "t_" + Date.now(),
        title: "新選題（點右側由 Gemini 整理腳本）",
        source: "自訂靈感",
        source_url: "",
        status: "todo",
        title_candidates: [],
        selected_title_index: 0,
        cover_text: "",
        script: "",
        shots: [{ id: "s1", time_range: "0-15s", type: "實操錄屏", prompt: "主要演示畫面", sticker: "explain", status: "pending", asset_file: "" }],
        voiceover_file: "",
        cover_file: "",
        ai_engine_used: "",
        last_export_path: "",
      };
      state.topics.unshift(created);
      state.selectedTopicId = created.id;
      await saveState();
      renderTopics();
      toast("已新建空白選題");
    });
    $("btnSaveTopic").addEventListener("click", () => persistCurrentTopic(false));
    $("btnLearnFromTopic").addEventListener("click", learnFromCurrentTopic);
    $("tdScriptInput").addEventListener("input", (e) => updateDurationEst(e.target.value));
    $("btnAiGenerateScript").addEventListener("click", () => runAiScript("full"));
    $("btnConciseScript").addEventListener("click", () => runAiScript("concise"));
    $("btnRewriteHook").addEventListener("click", () => runAiScript("hook"));
    $("btnClearScript").addEventListener("click", async () => {
      const cur = getCurrentTopic();
      if (!cur) return;
      cur.script = "";
      $("tdScriptInput").value = "";
      state.ttsTopicId = null;
      state.ttsSegments = [];
      if (cur.status === "script_ready") cur.status = "todo";
      updateDurationEst("");
      await persistCurrentTopic(true);
      renderTopics();
      toast("✓ 已清空本選題口播腳本！");
    });
    $("btnGoStudio").addEventListener("click", async () => {
      await persistCurrentTopic(true);
      switchPage("studio");
    });
    $("btnAddShot").addEventListener("click", () => {
      const cur = getCurrentTopic();
      if (!cur) return;
      cur.shots.push({
        id: "s" + Date.now(),
        time_range: "新段落",
        type: "實操錄屏",
        prompt: "輸入這段要錄製或生成的畫面",
        sticker: "explain",
        status: "pending",
        asset_file: "",
      });
      persistCurrentTopic(true);
      renderShotsTable(cur);
    });
    $("btnDeleteTopic").addEventListener("click", async () => {
      const cur = getCurrentTopic();
      if (!cur) return;
      state.topics = state.topics.filter((t) => t.id !== cur.id);
      state.selectedTopicId = state.topics[0]?.id || null;
      await saveState();
      renderTopics();
      toast("已刪除該選題");
    });

    // Studio
    $("studioTopicSelect").addEventListener("change", (e) => {
      state.selectedTopicId = e.target.value;
      renderStudio();
    });
    $("voModeChips").querySelectorAll(".chip").forEach((c) =>
      c.addEventListener("click", () => {
        $("voModeChips").querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === c));
        $("voRecordBox").classList.toggle("hidden", c.dataset.vomode !== "record");
        $("voTtsBox").classList.toggle("hidden", c.dataset.vomode !== "tts");
        $("voUploadBox").classList.toggle("hidden", c.dataset.vomode !== "upload");
      })
    );
    $("btnGenTtsAudio").addEventListener("click", generateTtsVoiceover);
    $("ttsAccentSelect").addEventListener("change", async (e) => {
      state.settings.tts_accent = e.target.value;
      await saveState();
    });
    $("chkTtsSelectAll").addEventListener("change", (e) => {
      const checked = e.target.checked;
      state.ttsSegments.forEach((s) => (s.checked = checked));
      const cur = getCurrentTopic();
      if (cur) renderTtsSegments(cur);
    });
    $("btnToggleVoiceClone").addEventListener("click", () => $("voiceClonePanel").classList.toggle("hidden"));
    $("btnCloseVoiceClone").addEventListener("click", () => $("voiceClonePanel").classList.add("hidden"));
    $("btnRecVoiceSrc").addEventListener("click", () => recordCloneSample("source", "btnRecVoiceSrc", "btnStopVoiceSrc", "voiceSrcStatus"));
    $("btnStopVoiceSrc").addEventListener("click", () => state.voiceCloneRecorder?.stop());
    $("btnRecVoiceConsent").addEventListener("click", () => recordCloneSample("consent", "btnRecVoiceConsent", "btnStopVoiceConsent", "voiceConsentStatus"));
    $("btnStopVoiceConsent").addEventListener("click", () => state.voiceCloneRecorder?.stop());
    $("voiceSrcFileInput").addEventListener("change", (e) => {
      const f = e.target.files[0];
      if (!f) return;
      state.voiceCloneBlobs.source = f;
      $("voiceSrcStatus").textContent = `✓ 已選擇：${f.name}`;
    });
    $("voiceConsentFileInput").addEventListener("change", (e) => {
      const f = e.target.files[0];
      if (!f) return;
      state.voiceCloneBlobs.consent = f;
      $("voiceConsentStatus").textContent = `✓ 已選擇：${f.name}`;
    });
    $("btnCreateVoiceClone").addEventListener("click", createClonedVoice);

    // Remotion Studio bindings
    $("rmTopicSelect").addEventListener("change", (e) => {
      state.selectedTopicId = e.target.value;
      renderRemotionPage();
    });
    $("btnRmAiFill").addEventListener("click", aiFillRemotionFromTopic);
    $("rmTemplateChips").querySelectorAll(".chip").forEach((c) =>
      c.addEventListener("click", () => {
        state.remotionCfg.template = c.dataset.rmtpl;
        saveState();
        renderRemotionPage();
        playRemotionPreview();
      })
    );
    $("rmRatioSelect").addEventListener("change", (e) => {
      state.remotionCfg.ratio = e.target.value;
      saveState();
      renderRemotionPage();
    });
    $("rmDurationSelect").addEventListener("change", (e) => {
      state.remotionCfg.durationSec = Number(e.target.value || 5);
      saveState();
    });
    $("rmBadgeInput").addEventListener("input", (e) => {
      state.remotionCfg.badge = e.target.value;
      saveState();
      drawRemotionStaticPreview(0.95);
    });
    $("rmTitleInput").addEventListener("input", (e) => {
      state.remotionCfg.title = e.target.value;
      saveState();
      drawRemotionStaticPreview(0.95);
      if ($("rmTsxCode") && window.RongRemotion) {
        $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
      }
    });
    $("rmFooterInput").addEventListener("input", (e) => {
      state.remotionCfg.footer = e.target.value;
      saveState();
      drawRemotionStaticPreview(0.95);
      if ($("rmTsxCode") && window.RongRemotion) {
        $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
      }
    });
    $("rmPromptInput").addEventListener("input", (e) => {
      state.remotionCfg.prompt = e.target.value;
      saveState();
    });
    $("rmPromptRefInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const uploaded = await storeLocalBrowserFile(file, "images");
      state.rmPromptRefImage = uploaded.file_url;
      $("rmPromptRefBadge").classList.remove("hidden");
      toast("✓ 已附加參考圖，策劃動效／寫新動效／生插圖都會參考這張圖！");
      e.target.value = "";
    });
    $("btnClearRmPromptRef").addEventListener("click", () => {
      state.rmPromptRefImage = "";
      $("rmPromptRefBadge").classList.add("hidden");
    });
    $("btnRmPromptPlan").addEventListener("click", planRemotionFromPrompt);
    $("btnRmGenCustomMotion").addEventListener("click", generateCustomMotionFromPrompt);
    $("btnRmGenFlowArt").addEventListener("click", generateFlowCardIllustrations);
    $("rmMotionChips").querySelectorAll(".chip").forEach((c) =>
      c.addEventListener("click", () => {
        state.remotionCfg.motionStyle = c.dataset.rmmotion;
        saveState();
        renderRemotionPage();
        playRemotionPreview();
      })
    );
    $("btnRmSaveCustom").addEventListener("click", async () => {
      const active = getActiveCustomMotion();
      if (!active) return toast("目前沒有可儲存的客製動效");
      active.name = ($("rmCustomName").value || active.name).trim();
      active.code = $("rmCustomCode").value || active.code;
      await saveState();
      renderCustomMotionUI();
      toast("✓ 已儲存客製動效模板！");
    });
    $("btnRmDelCustom").addEventListener("click", async () => {
      const active = getActiveCustomMotion();
      if (!active) return;
      state.customMotionTemplates = state.customMotionTemplates.filter((m) => m.id !== active.id);
      state.activeCustomMotionId = state.customMotionTemplates[0]?.id || null;
      await saveState();
      renderCustomMotionUI();
      drawRemotionStaticPreview(0.95);
      toast("已刪除該客製動效模板");
    });
    $("btnRmApplyCustomCode").addEventListener("click", async () => {
      const active = getActiveCustomMotion();
      const code = $("rmCustomCode").value;
      const check = window.RongRemotion.validateCustomRenderer(code, getRemotionRenderCfg());
      if (!check.ok) return toast(`程式碼有誤：${check.error}`);
      if (active) {
        active.code = code;
      } else {
        const created = { id: "rm_custom_" + Date.now(), name: $("rmCustomName").value || "手動客製動效", description: "", code, tsx: "" };
        state.customMotionTemplates.unshift(created);
        state.activeCustomMotionId = created.id;
      }
      await saveState();
      renderCustomMotionUI();
      playRemotionPreview();
      toast("✓ 客製動效程式碼驗證通過並已套用預覽！");
    });
    $("btnRmAddItem").addEventListener("click", () => {
      state.remotionCfg.items.push({ label: "新步驟", value: "重點", desc: "輸入一句說明", score: 80, art_prompt: "", image: "" });
      saveState();
      renderRemotionItemsEditor();
      drawRemotionStaticPreview(0.95);
    });
    $("btnRmPlay").addEventListener("click", playRemotionPreview);
    $("btnRmRecordBind").addEventListener("click", () => recordAndBindRemotion(true));
    $("btnRmDownloadWebm").addEventListener("click", () => recordAndBindRemotion(false));

    // Remotion visual style recognition & CRUD
    $("rmStyleExtractInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const uploaded = await storeLocalBrowserFile(file, "images");
      await extractRemotionStyleFromImage(uploaded.file_url);
      e.target.value = "";
    });
    $("btnRmNewStyle").addEventListener("click", async () => {
      const base = getActiveRemotionStyle();
      const ns = {
        ...base,
        id: "rm_style_" + Date.now(),
        name: "✨ 自訂 Remotion 風格",
        ref_image: "",
      };
      state.remotionStyles.unshift(ns);
      state.activeRemotionStyleId = ns.id;
      await saveState();
      renderRemotionStylesUI();
      drawRemotionStaticPreview(0.95);
      if ($("rmTsxCode") && window.RongRemotion) {
        $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
      }
      toast("已新建自訂風格，調整配色與圓角後點「💾 儲存風格」即可！");
    });
    const rmStyleFieldMap = [
      ["rmStyleName", "name", "input"],
      ["rmStyleGrid", "grid_style", "change"],
      ["rmStyleRadius", "corner_radius", "change"],
      ["rmColBgStart", "bg_start", "input"],
      ["rmColBgEnd", "bg_end", "input"],
      ["rmColCardBg", "card_bg", "input"],
      ["rmColCardBorder", "card_border", "input"],
      ["rmColAccent", "accent", "input"],
      ["rmColHighlight", "highlight", "input"],
      ["rmColText", "text_primary", "input"],
      ["rmColMuted", "text_muted", "input"],
    ];
    for (const [elId, field, evt] of rmStyleFieldMap) {
      const el = $(elId);
      if (!el) continue;
      el.addEventListener(evt, () => {
        const active = getActiveRemotionStyle();
        active[field] = field === "corner_radius" ? Number(el.value || 16) : el.value;
        if (field === "name") {
          const activeChip = document.querySelector(`#rmStyleChips [data-rmstyle="${active.id}"]`);
          if (activeChip) activeChip.textContent = el.value || "未命名風格";
        }
        drawRemotionStaticPreview(0.95);
        if ($("rmTsxCode") && window.RongRemotion) {
          $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
        }
      });
    }
    $("btnRmSaveStyle").addEventListener("click", async () => {
      await saveState();
      renderRemotionStylesUI();
      toast("✓ 已儲存此 Remotion 視覺風格！");
    });
    $("btnRmDelStyle").addEventListener("click", async () => {
      if (state.remotionStyles.length <= 1) {
        return toast("至少需保留 1 套 Remotion 風格");
      }
      const cur = getActiveRemotionStyle();
      state.remotionStyles = state.remotionStyles.filter((s) => s.id !== cur.id);
      state.activeRemotionStyleId = state.remotionStyles[0].id;
      await saveState();
      renderRemotionStylesUI();
      drawRemotionStaticPreview(0.95);
      if ($("rmTsxCode") && window.RongRemotion) {
        $("rmTsxCode").value = window.RongRemotion.generateRemotionTsx(getRemotionRenderCfg());
      }
      toast("已刪除該 Remotion 風格");
    });
    $("rmStyleRefThumb").addEventListener("click", () => {
      const active = getActiveRemotionStyle();
      if (active?.ref_image) openLightbox(active.ref_image, `${active.name} 參考截圖`, "remotion_style_ref.png");
    });
    $("btnCopyRmTsx").addEventListener("click", async () => {
      await navigator.clipboard.writeText($("rmTsxCode").value);
      toast("✓ 已複製標準 Remotion React (.tsx) 程式碼！");
    });
    $("btnClearMemorySamples").addEventListener("click", async () => {
      state.memory.approved_samples = [];
      await saveState();
      syncSettingsUI();
      toast("已清空已儲存的範文範例");
    });
    $("btnGenAllShots").addEventListener("click", generateAllCartoonShots);
    $("studioStyleSelect").addEventListener("change", async (e) => {
      state.activeStyleId = e.target.value;
      await saveState();
      syncSettingsUI();
      toast(`已切換全片鎖定風格：${getActiveStyle().name}`);
    });
    $("btnSavePreviewToStyleVault").addEventListener("click", () => {
      if (state.lastGenImageUrl) saveImageToStyleVault(state.lastGenImageUrl, "收藏封面畫風");
    });

    // Page 5: Style Vault bindings
    $("styleExtractFileInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const uploaded = await storeLocalBrowserFile(file, "images");
      await extractStyleFromImage(uploaded.file_url, true);
      e.target.value = "";
    });
    $("btnNewStylePreset").addEventListener("click", async () => {
      const ns = {
        id: "style_" + Date.now(),
        name: "✨ 新自訂動畫風格",
        tags: "動畫解說",
        palette: "主色 + 輔色 + 高亮點綴色",
        negative: "禁止寫實照片質感、禁止亂碼文字",
        bible: "描述這套風格的線條粗細、著色方式、光影與鏡頭感...",
        anchor_image: "",
      };
      state.styles.unshift(ns);
      state.selectedStyleId = ns.id;
      await saveState();
      renderStylesPage();
      toast("已新建空白風格，可上傳樣圖讓 AI 反推或直接編輯！");
    });
    $("btnSetActiveStyle").addEventListener("click", async () => {
      const cur = getSelectedStyle();
      if (!cur) return;
      await saveSelectedStyle(true);
      state.activeStyleId = cur.id;
      await saveState();
      syncSettingsUI();
      renderStylesPage();
      toast(`✓ 已將「${cur.name}」設為目前全片出片風格！`);
    });
    $("btnSaveStyleItem").addEventListener("click", () => saveSelectedStyle(false));
    $("sdAnchorFileInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const uploaded = await storeLocalBrowserFile(file, "images");
      const cur = getSelectedStyle();
      if (cur) {
        cur.anchor_image = uploaded.file_url;
        await saveState();
        renderStylesPage();
        toast("已上傳風格錨點樣圖！可點「✨ AI 反推聖經」自動解析這張圖的畫風。");
      }
      e.target.value = "";
    });
    $("btnExtractFromAnchor").addEventListener("click", async () => {
      const cur = getSelectedStyle();
      if (!cur?.anchor_image) return toast("請先上傳一張風格樣圖！");
      await extractStyleFromImage(cur.anchor_image, false);
    });
    $("btnTestStyleSample").addEventListener("click", generateStyleTestSample);
    $("btnDeleteStyleItem").addEventListener("click", async () => {
      if (state.styles.length <= 1) return toast("至少需保留 1 套風格模板");
      const cur = getSelectedStyle();
      state.styles = state.styles.filter((s) => s.id !== cur.id);
      state.selectedStyleId = state.styles[0].id;
      if (state.activeStyleId === cur.id) state.activeStyleId = state.styles[0].id;
      await saveState();
      syncSettingsUI();
      renderStylesPage();
      toast("已刪除該風格");
    });
    $("btnStartRecord").addEventListener("click", startRecording);
    $("btnStopRecord").addEventListener("click", stopRecording);
    $("btnDeleteVoiceover").addEventListener("click", deleteVoiceover);
    $("btnTpFontUp").addEventListener("click", () => {
      state.tpFontSize = Math.min(28, state.tpFontSize + 2);
      $("teleprompterBox").style.fontSize = `${state.tpFontSize}px`;
    });
    $("btnTpFontDown").addEventListener("click", () => {
      state.tpFontSize = Math.max(12, state.tpFontSize - 2);
      $("teleprompterBox").style.fontSize = `${state.tpFontSize}px`;
    });

    // Expand / Restore any Studio work card to full width
    document.querySelectorAll("[data-expand-card]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const card = $(btn.dataset.expandCard);
        if (!card) return;
        const expanded = card.classList.toggle("card-expanded");
        const parentCol = card.parentElement;
        if (parentCol && (parentCol.id === "studioColLeft" || parentCol.id === "studioColRight")) {
          const grid = $("studioGrid");
          if (expanded) {
            grid.style.gridTemplateColumns = "1fr";
          } else if (!grid.querySelector(".card-expanded")) {
            grid.style.gridTemplateColumns = "";
          }
        }
        btn.textContent = expanded ? "⤡ 還原" : "⤢ 放大";
      })
    );
    $("audioFileInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const uploaded = await storeLocalBrowserFile(file, "audio");
      const cur = getCurrentTopic();
      if (cur) {
        cur.voiceover_file = uploaded.file_url;
        cur.voiceover_filename = uploaded.filename;
        cur.voiceover_blob_id = uploaded.blob_id;
        await persistCurrentTopic(true);
        renderStudio();
        toast("音頻已存入並綁定！");
      }
    });

    // Sync Nano Banana model selector across Studio & IP pages
    document.querySelectorAll("#imgModelChips .chip, #ipImgModelChips .chip").forEach((c) =>
      c.addEventListener("click", async () => {
        state.settings.image_model = c.dataset.imgmodel;
        await saveState();
        syncSettingsUI();
        toast(`已切換生圖模型：${imageModelShortName(c.dataset.imgmodel)}`);
      })
    );
    $("btnGenCoverPro").addEventListener("click", generateProCover);
    $("btnGenImage").addEventListener("click", generateStudioImage);
    $("btnBindCover").addEventListener("click", async () => {
      const cur = getCurrentTopic();
      if (!cur || !state.lastGenImageUrl) return;
      cur.cover_file = state.lastGenImageUrl;
      await persistCurrentTopic(true);
      toast("✓ 已設為本集封面！");
    });
    $("btnBindShot1").addEventListener("click", async () => {
      const cur = getCurrentTopic();
      if (!cur || !cur.shots?.length || !state.lastGenImageUrl) return;
      cur.shots[0].asset_file = state.lastGenImageUrl;
      cur.shots[0].status = "ready";
      await persistCurrentTopic(true);
      renderStudio();
      toast("✓ 已綁定到分鏡 #1！");
    });

    $("btnExportJianying").addEventListener("click", exportJianying);
    async function bindJianyingFolder() {
      try {
        const handle = await window.RongWeb.pickJianyingDirectory();
        $("statusDraftDir").textContent = `剪映夾：✓ ${handle.name}`;
        toast(`✓ 已授權本機資料夾「${handle.name}」，匯出時會直接寫進去！`);
      } catch (e) {
        if (e.name !== "AbortError") toast(e.message);
      }
    }
    $("btnBindJianyingDir").addEventListener("click", bindJianyingFolder);
    $("btnOpenDraftFolder").addEventListener("click", bindJianyingFolder);
    $("btnCopyPublishCopy").addEventListener("click", async () => {
      const cur = getCurrentTopic();
      if (!cur) return;
      const copy = `${cur.title}\n\n封面字：${cur.cover_text || ""}\n\n${cur.script || ""}\n\n#AI自學 #不露臉自媒體 #大學生副業 #RongStudio`;
      await navigator.clipboard.writeText(copy);
      toast("已複製標題與發佈文案！");
    });

    // IP Page
    $("ipRefFileInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const uploaded = await storeLocalBrowserFile(file, "ip");
      state.ipProfile.reference_image = uploaded.file_url;
      await saveIpProfile(true);
      renderIpPage();
      toast("參考圖已上傳！點「⚡ 一鍵生成卡通基準圖」或直接「⚡ 一鍵生成 6 連情緒貼紙」！");
    });
    $("btnGenIpBase").addEventListener("click", generateIpMasterCharacter);
    $("btnGenAllStickers").addEventListener("click", generateAllIpStickers);
    $("ipSliceSheetInput").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) sliceUploadedStickerSheet(file);
      e.target.value = "";
    });
    $("btnSaveIpProfile").addEventListener("click", () => saveIpProfile(false));

    // Settings
    const openSettings = () => {
      syncSettingsUI();
      $("settingsModal").classList.remove("hidden");
    };
    $("openSettingsBtn").addEventListener("click", openSettings);
    $("btnBannerOpenSettings").addEventListener("click", openSettings);
    $("closeSettingsBtn").addEventListener("click", () => $("settingsModal").classList.add("hidden"));
    $("btnTestApiKey").addEventListener("click", testApiKeyConnection);
    $("saveSettingsBtn").addEventListener("click", saveSettings);

    // Click any preview image to open Lightbox zoom viewer
    document.addEventListener("click", (e) => {
      const img = e.target.closest(".preview-img-box img");
      if (img && img.src) {
        openLightbox(img.src, img.dataset.zoomTitle || img.alt, img.dataset.zoomFile || "rong_studio_image.png");
      }
    });
    $("closeLightboxBtn").addEventListener("click", closeLightbox);
    $("imageLightboxModal").addEventListener("click", (e) => {
      if (e.target.id === "imageLightboxModal") closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });

    $("btnExportBackup").addEventListener("click", () => {
      const data = {
        exported_at: new Date().toISOString(),
        radarItems: state.radarItems,
        topics: state.topics,
        ipProfile: state.ipProfile,
        styles: state.styles,
        activeStyleId: state.activeStyleId,
        drafts: state.drafts,
        memory: state.memory,
        clonedVoices: state.clonedVoices,
        remotionCfg: state.remotionCfg,
        remotionStyles: state.remotionStyles,
        activeRemotionStyleId: state.activeRemotionStyleId,
        customMotionTemplates: state.customMotionTemplates,
        activeCustomMotionId: state.activeCustomMotionId,
      };
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      a.download = `rong_studio_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      toast("已匯出工作台備份 JSON！");
    });
    $("importBackupInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (Array.isArray(parsed.radarItems)) state.radarItems = parsed.radarItems;
        if (Array.isArray(parsed.topics)) state.topics = parsed.topics;
        if (parsed.ipProfile) state.ipProfile = parsed.ipProfile;
        if (Array.isArray(parsed.styles) && parsed.styles.length) state.styles = parsed.styles;
        if (parsed.activeStyleId) state.activeStyleId = parsed.activeStyleId;
        if (Array.isArray(parsed.drafts)) state.drafts = parsed.drafts;
        if (parsed.memory) state.memory = parsed.memory;
        if (Array.isArray(parsed.clonedVoices)) state.clonedVoices = parsed.clonedVoices;
        if (parsed.remotionCfg) state.remotionCfg = parsed.remotionCfg;
        if (Array.isArray(parsed.remotionStyles) && parsed.remotionStyles.length) {
          state.remotionStyles = parsed.remotionStyles;
        }
        if (parsed.activeRemotionStyleId) state.activeRemotionStyleId = parsed.activeRemotionStyleId;
        if (Array.isArray(parsed.customMotionTemplates)) state.customMotionTemplates = parsed.customMotionTemplates;
        if (parsed.activeCustomMotionId !== undefined) state.activeCustomMotionId = parsed.activeCustomMotionId;
        if (state.topics.length) state.selectedTopicId = state.topics[0].id;
        await saveState();
        syncSettingsUI();
        renderRadar();
        renderTopics();
        renderIpPage();
        renderStylesPage();
        renderRemotionPage();
        toast("✓ 備份資料已匯入完成！");
      } catch (_) {
        toast("匯入失敗：JSON 格式錯誤");
      }
      e.target.value = "";
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
