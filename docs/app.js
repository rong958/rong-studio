(() => {
  const LS_KEY = "rong_studio_v1_cloud_state";

  const state = {
    isLocal: false,
    agyAvailable: false,
    page: "radar",
    radarSource: "ALL",
    radarSearch: "",
    radarItems: [],
    topicStatusFilter: "ALL",
    topics: [],
    selectedTopicId: null,
    settings: {
      ai_mode: "aistudio",
      gemini_api_key: "",
      gemini_model: "gemini-2.5-flash",
      image_engine: "flow",
      jianying_draft_dir: "C:\\Users\\你的使用者名\\AppData\\Local\\JianyingPro\\User Data\\Projects\\com.lveditor.draft",
      capcut_draft_dir: "C:\\Users\\你的使用者名\\AppData\\Local\\CapCut\\User Data\\Projects\\com.lveditor.draft",
      persona_prompt: "大學生自學 AI 實測博主，全程不露臉。說話直接、少術語、有真實踩坑感，重點強調省時、學習提效或能落地的變現方式。",
    },
    ipProfile: {
      name: "Rong 卡通分身",
      style_prompt: "2D 扁平科技感卡通插畫風格，穿深藍連帽衛衣、脖子掛無線耳機的大學生角色，旁邊漂浮一顆發光小方塊 AI 助手。線條俐落、高對比清爽配色、乾淨純色背景。",
      reference_image: "",
      stickers: [
        { id: "explain", label: "① 實操講解", pose: "單手指著螢幕講解、表情自信微笑", image: "" },
        { id: "shock", label: "② 發現新神器", pose: "雙手抱頭震驚、眼睛睜大發現寶藏", image: "" },
        { id: "money", label: "③ 變現/省錢", pose: "雙眼發光、手拿筆電與金色閃光符號", image: "" },
        { id: "pitfall", label: "④ 踩坑/避雷", pose: "額頭冒冷汗、舉起紅色叉叉警告牌", image: "" },
        { id: "coding", label: "⑤ 實測敲代碼", pose: "戴耳機專注敲擊筆電鍵盤、周圍有程式碼氣泡", image: "" },
        { id: "like", label: "⑥ 結尾引導", pose: "雙手比讚、開心眨眼求關注收藏", image: "" },
      ],
    },
    lastGenImageUrl: "",
    lastGenPrompt: "",
    lastExportPath: "",
    mediaRecorder: null,
    audioChunks: [],
    recInterval: null,
    recSeconds: 0,
  };

  const DEFAULT_CLOUD_DATA = {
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
        title: "大學生不露臉做 AI 自媒體：我做了一個半自動出剪映草稿的工作台",
        status: "script_ready",
        title_candidates: [
          "大學生不露臉做 AI 帳號：我用開源工具把剪輯時間砍掉 80%",
          "別再手動上字幕了！我把抓新聞、寫稿到生剪映草稿做成一套工作台",
          "0 元自學 AI 實錄 #01：從零搭建我的個人自媒體自動化系統 Rong Studio",
        ],
        selected_title_index: 0,
        cover_text: "0元自建｜AI自動出剪映草稿",
        script:
          "【0-5秒 鉤子】如果你跟我一樣是大學生，想靠自學 AI 做自媒體賺點生活費、但又不想露臉，剪片絕對是最勸退你的那關。\n" +
          "【5-25秒 痛點】以前我錄完一段操作畫面，光是找選題、剪空白氣口、對字幕、做封面，一條片就要花掉整個晚上。\n" +
          "【25-70秒 實操演示】所以我這週乾脆自己寫了一個叫 Rong Studio 的工作台：早上自動幫我抓 GitHub 和 YouTube 的 AI 熱門項目，看到想拍的一鍵加進選題清單，讓 AI 整理好逐字稿跟錄屏清單。\n" +
          "【70-90秒 結尾與引導】我只要對著提詞器錄完音、把操作錄屏拖進來，按一下「生成剪映草稿」，字幕、配音、我的卡通 IP 貼紙全自動排好軌道。想看完整開源代碼的同學，點讚收藏留言「工作台」！",
        shots: [
          { id: "s1", time_range: "0-5s", type: "AI配圖", prompt: "大學生宿舍書桌筆電螢幕滿滿剪輯軌道，卡通IP角色抱頭崩潰表情", sticker: "pitfall", status: "pending", asset_file: "" },
          { id: "s2", time_range: "5-45s", type: "實操錄屏", prompt: "展示 Rong Studio 情報雷達一鍵加選題、AI 生成腳本的畫面", sticker: "explain", status: "pending", asset_file: "" },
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
    window._rsToast = setTimeout(() => el.classList.add("hidden"), 3400);
  }

  async function saveCloudState() {
    if (state.isLocal) return;
    const payload = {
      radarItems: state.radarItems,
      topics: state.topics,
      settings: state.settings,
      ipProfile: state.ipProfile,
    };
    try {
      if (window.RongWeb) {
        await window.RongWeb.kvSet("app_state", payload);
      } else {
        localStorage.setItem(LS_KEY, JSON.stringify(payload));
      }
    } catch (_) {}
  }

  async function loadCloudState() {
    try {
      let parsed = null;
      if (window.RongWeb) {
        parsed = await window.RongWeb.kvGet("app_state");
      }
      if (!parsed) {
        const raw = localStorage.getItem(LS_KEY);
        if (raw) parsed = JSON.parse(raw);
      }
      if (parsed) {
        state.radarItems = parsed.radarItems || DEFAULT_CLOUD_DATA.radarItems;
        state.topics = parsed.topics || DEFAULT_CLOUD_DATA.topics;
        state.settings = { ...state.settings, ...(parsed.settings || {}) };
        state.ipProfile = { ...state.ipProfile, ...(parsed.ipProfile || {}) };
        return;
      }
    } catch (_) {}
    state.radarItems = structuredClone(DEFAULT_CLOUD_DATA.radarItems);
    state.topics = structuredClone(DEFAULT_CLOUD_DATA.topics);
  }

  async function api(path, options = {}) {
    const res = await fetch(path, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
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
  }

  // ==================== Radar ====================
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
    $("radarCountBadge").textContent = String(state.radarItems.filter((i) => i.status !== "ignored").length);
    const grid = $("radarGrid");
    if (!visible.length) {
      grid.innerHTML = `<div class="card muted" style="grid-column: 1 / -1; text-align:center; padding: 32px;">目前沒有符合篩選條件的情報，可點右上角「↻ 立即抓取情報」或「+ 手動貼入連結」。</div>`;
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
      btn.addEventListener("click", () => ignoreRadarItem(btn.dataset.ignoreId))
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
      if (state.isLocal) {
        const res = await api("/api/radar/sync", { method: "POST" });
        const list = await api("/api/radar");
        state.radarItems = list.items || [];
        renderRadar();
        toast(`抓取完成：取得 ${res.fetched_total} 筆，新增 ${res.added_new} 筆情報！`);
      } else {
        // Pure-Web mode: fetch live GitHub AI repos + YouTube AI creator RSS directly in browser!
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
              summary: (repo.description || "熱門開源 AI 項目") + "｜可拆解成大學生實操教學。",
              money_tag: "熱門開源 AI",
              ai_score: 8.9,
              published_at: (repo.created_at || "").slice(0, 10),
              status: "new",
            });
            added++;
          }
        } catch (_) {}

        // YouTube RSS via public rss2json CORS bridge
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
                summary: `來自 ${ch.name} 的最新 AI 教學／實測影片，適合拆解成中文不露臉精簡版。`,
                money_tag: "YouTube 熱門 AI",
                ai_score: 8.8,
                published_at: (it.pubDate || "").slice(0, 10),
                status: "new",
              });
              added++;
            }
          } catch (_) {}
        }

        await saveCloudState();
        renderRadar();
        toast(`純網頁同步完成！即時抓取 GitHub + YouTube（新增 ${added} 筆情報）！`);
      }
    } catch (e) {
      toast("抓取失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "↻ 立即抓取情報";
    }
  }

  async function ignoreRadarItem(id) {
    if (state.isLocal) {
      await api(`/api/radar/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ignored" }),
      });
    }
    const item = state.radarItems.find((i) => i.id === id);
    if (item) item.status = "ignored";
    saveCloudState();
    renderRadar();
    toast("已隱藏該情報");
  }

  async function addRadarToTopic(id) {
    const item = state.radarItems.find((i) => i.id === id);
    if (!item) return;
    if (item.status === "added") {
      switchPage("topics");
      return;
    }
    const payload = {
      radar_id: item.id,
      source: item.source,
      source_url: item.url,
      title: item.title,
    };
    let created;
    if (state.isLocal) {
      created = await api("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      state.topics.unshift(created);
    } else {
      created = {
        id: "t_" + Date.now(),
        ...payload,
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
    }
    item.status = "added";
    state.selectedTopicId = created.id;
    saveCloudState();
    renderRadar();
    renderTopics();
    toast("已加入選題清單！切換到「② 選題與 AI 腳本」即可一鍵整理。");
  }

  // ==================== Topics ====================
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
      <button type="button" class="topic-item ${cur && cur.id === t.id ? "active" : ""}" data-select-topic="${escapeHtml(t.id)}">
        <div class="row-between" style="font-size: 11.5px;">
          <span class="muted mono">${escapeHtml(t.source || "自訂")}</span>
          <span class="pill ${t.status === "draft_exported" ? "pill-success" : ""}">${statusLabel(t.status)}</span>
        </div>
        <div class="topic-item-title">${escapeHtml(t.title)}</div>
      </button>`
        )
        .join("") || `<div class="muted" style="text-align:center; padding: 20px; font-size: 12.5px;">暫無選題</div>`;

    container.querySelectorAll("[data-select-topic]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.selectedTopicId = btn.dataset.selectTopic;
        renderTopics();
      })
    );

    if (!cur) {
      $("topicDetailCard").classList.add("hidden");
      return;
    }
    $("topicDetailCard").classList.remove("hidden");
    $("tdSourceBadge").textContent = cur.source || "自訂靈感";
    $("tdStatusBadge").textContent = statusLabel(cur.status);
    $("tdEngineBadge").textContent = cur.ai_engine_used ? `上次引擎：${cur.ai_engine_used}` : "";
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
      : `<div class="muted" style="font-size: 12.5px;">點擊「✨ AI 一鍵整理腳本」將自動生成 3 個高點擊標題</div>`;

    $("tdTitleCandidates").querySelectorAll("input[name='tdTitlePick']").forEach((r) =>
      r.addEventListener("change", () => {
        const idx = Number(r.value);
        cur.selected_title_index = idx;
        if (cur.title_candidates[idx]) {
          cur.title = cur.title_candidates[idx];
          $("tdTitleInput").value = cur.title;
        }
        persistCurrentTopic();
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
            <option value="實操錄屏" ${sh.type === "實操錄屏" ? "selected" : ""}>實操錄屏</option>
            <option value="AI配圖" ${sh.type === "AI配圖" ? "selected" : ""}>AI配圖</option>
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
        const idx = Number(el.dataset.shotIdx);
        cur.shots[idx][el.dataset.shotField] = el.value;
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
    if (state.isLocal) {
      await api(`/api/topics/${cur.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cur.title,
          status: cur.status,
          title_candidates: cur.title_candidates,
          selected_title_index: cur.selected_title_index,
          cover_text: cur.cover_text,
          script: cur.script,
          shots: cur.shots,
          voiceover_file: cur.voiceover_file,
          cover_file: cur.cover_file,
        }),
      });
    } else {
      saveCloudState();
    }
    if (!silent) toast("選題修改已儲存");
  }

  async function runAiScript(action = "full") {
    const cur = getCurrentTopic();
    if (!cur) return;
    const btn = $("btnAiGenerateScript");
    btn.disabled = true;
    btn.textContent = "AI 整理中...";
    try {
      await persistCurrentTopic(true);
      if (state.isLocal) {
        const res = await api(`/api/topics/${cur.id}/generate-script`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        const idx = state.topics.findIndex((t) => t.id === cur.id);
        if (idx > -1) state.topics[idx] = res.topic;
        renderTopics();
        toast(res.warning ? `已使用保底整理（${res.warning}）` : `AI 整理完成！引擎：${res.engine}`);
      } else {
        // Cloud mode: call Gemini directly if user pasted API key in settings, else structured template
        const key = (state.settings.gemini_api_key || "").trim();
        if (key && action === "full") {
          const prompt = `你是大學生不露臉AI自媒體腳本策劃。針對選題「${cur.title}」回傳JSON：{"title_candidates":["標題1","標題2","標題3"],"cover_text":"10字內封面大字","script":"60-90秒口播逐字稿"}`;
          const r = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${state.settings.gemini_model || "gemini-2.5-flash"}:generateContent?key=${encodeURIComponent(key)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
            }
          );
          const data = await r.json();
          const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const m = txt.match(/\{[\s\S]*\}/);
          if (m) {
            const parsed = JSON.parse(m[0]);
            cur.title_candidates = parsed.title_candidates || cur.title_candidates;
            cur.cover_text = parsed.cover_text || cur.cover_text;
            cur.script = parsed.script || cur.script;
            cur.status = "script_ready";
            cur.ai_engine_used = "Google AI Studio (瀏覽器直連)";
          }
        } else {
          cur.title_candidates = [
            `大學生不露臉實測：${cur.title.slice(0, 26)}，省下 80% 時間！`,
            `別再硬幹了！這個 AI 工作流讓我 10 分鐘搞定（${cur.title.slice(0, 18)}）`,
            `0 成本靠 AI 提效實錄：${cur.title.slice(0, 24)}`,
          ];
          cur.cover_text = "大學生實測｜不露臉AI神器";
          cur.script =
            `【0-5秒 鉤子】如果你是不想露臉的大學生，想靠自學 AI 提效甚至接單變現，今天實測的「${cur.title.slice(0, 26)}」千萬別錯過！\n` +
            `【5-30秒 痛點】以前手動整理加剪輯至少兩小時起跳...\n` +
            `【30-70秒 實操演示】打開工具直接套用模板，三步出結果，全過程螢幕錄製帶你走一遍。\n` +
            `【70-85秒 結尾引導】點讚收藏，留言「工作台」領取我的完整筆記！`;
          cur.status = "script_ready";
          cur.ai_engine_used = "雲端預覽模板（本機模式可用反重力 agy 或 AI Studio Key）";
        }
        saveCloudState();
        renderTopics();
        toast("腳本整理完成！");
      }
    } catch (e) {
      toast("AI 整理失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ AI 一鍵整理腳本";
    }
  }

  // ==================== Studio (Recording + Assets + Jianying Export) ====================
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

    // Voiceover player (supports IndexedDB persisted audio blobs in Pure-Web mode!)
    if (cur.voiceover_file || cur.voiceover_blob_id) {
      $("voPlayerWrap").classList.remove("hidden");
      $("voFileName").textContent = `已綁定配音：${(cur.voiceover_filename || cur.voiceover_file || "voiceover.webm").split("/").pop()}`;
      if (!state.isLocal && cur.voiceover_blob_id && window.RongWeb) {
        window.RongWeb.getBlobRecord(cur.voiceover_blob_id).then((rec) => {
          if (rec?.blob) $("voAudioPlayer").src = URL.createObjectURL(rec.blob);
        });
      } else if (cur.voiceover_file) {
        $("voAudioPlayer").src = cur.voiceover_file.startsWith("blob:") || cur.voiceover_file.startsWith("data:")
          ? cur.voiceover_file
          : cur.voiceover_file.startsWith("/uploads/")
            ? cur.voiceover_file
            : `/uploads/${cur.voiceover_file}`;
      }
      $("tlAudio").textContent = `✓ 已就緒：${(cur.voiceover_filename || cur.voiceover_file || "voiceover.webm").split("/").pop()}`;
      $("tlAudio").classList.add("highlight");
    } else {
      $("voPlayerWrap").classList.add("hidden");
      $("tlAudio").textContent = "尚未綁定旁白音頻（請在左側錄音或上傳）";
      $("tlAudio").classList.remove("highlight");
    }

    // Shot upload rows
    const wrap = $("studioShotUploads");
    const shots = cur.shots || [];
    wrap.innerHTML = shots
      .map(
        (sh, i) => `
      <div class="card row-between" style="background: var(--bg); padding: 10px 12px;">
        <div style="flex:1; min-width: 180px;">
          <div class="row-wrap">
            <span class="pill mono">#${i + 1} ${escapeHtml(sh.time_range)}</span>
            <span class="pill">${escapeHtml(sh.type)}</span>
            ${sh.asset_file ? `<span class="pill pill-success">✓ 已綁定素材</span>` : `<span class="muted" style="font-size:12px;">尚未上傳</span>`}
          </div>
          <div class="muted" style="font-size: 12px; margin-top: 4px;">${escapeHtml(sh.prompt)}</div>
        </div>
        <label class="btn btn-sm" style="cursor:pointer;">
          上傳錄屏/圖片
          <input type="file" accept="video/*,image/*" class="hidden" data-shot-upload="${i}" />
        </label>
      </div>`
      )
      .join("");

    wrap.querySelectorAll("[data-shot-upload]").forEach((inp) =>
      inp.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const idx = Number(inp.dataset.shotUpload);
        const kind = file.type.startsWith("video/") ? "video" : "images";
        const uploaded = await uploadFile(file, kind);
        cur.shots[idx].asset_file = uploaded.relative_path || uploaded.file_url;
        if (uploaded.blob_id) cur.shots[idx].blob_id = uploaded.blob_id;
        cur.shots[idx].status = "ready";
        await persistCurrentTopic(true);
        renderStudio();
        toast(`分鏡 #${idx + 1} 素材已永久存入瀏覽器並綁定：${file.name}`);
      })
    );

    const boundCount = shots.filter((s) => s.asset_file).length;
    $("tlVideo").textContent = `已綁定 ${boundCount} / ${shots.length} 段分鏡畫面素材`;
    if (cur.last_export_path) {
      $("exportResultBox").classList.remove("hidden");
      $("exportResultPath").textContent = cur.last_export_path;
      state.lastExportPath = cur.last_export_path;
    } else {
      $("exportResultBox").classList.add("hidden");
    }
  }

  async function uploadFile(file, kind) {
    if (state.isLocal) {
      const fd = new FormData();
      fd.append("kind", kind);
      fd.append("file", file);
      return await api("/api/upload", { method: "POST", body: fd });
    }
    // Pure-Web mode: persist big audio/video blobs in IndexedDB & images as DataURL
    if (kind === "images" || kind === "ip") {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      return { file_url: dataUrl, relative_path: dataUrl, filename: file.name };
    }
    const blobId = `${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    if (window.RongWeb) {
      await window.RongWeb.saveBlob(blobId, file, file.name);
    }
    const url = URL.createObjectURL(file);
    return { file_url: url, relative_path: file.name, blob_id: blobId, filename: file.name };
  }

  // Real browser audio recording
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
        const uploaded = await uploadFile(file, "audio");
        const cur = getCurrentTopic();
        if (cur) {
          cur.voiceover_file = uploaded.file_url;
          cur.voiceover_filename = uploaded.filename;
          if (uploaded.blob_id) cur.voiceover_blob_id = uploaded.blob_id;
          await persistCurrentTopic(true);
          renderStudio();
        }
        toast("錄音已儲存並自動綁定到配音軌！");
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
    } catch (e) {
      toast("無法存取麥克風：" + e.message);
    }
  }

  function stopRecording() {
    clearInterval(state.recInterval);
    $("btnStartRecord").classList.remove("hidden");
    $("btnStopRecord").classList.add("hidden");
    if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
      state.mediaRecorder.stop();
    }
  }

  function imageEngineLabel(eng) {
    if (eng === "aistudio") return "🧪 Google AI Studio";
    if (eng === "flow") return "🎬 Google Flow";
    return "🍌 Nano Banana";
  }

  // Shared image generator (supports Local backend + Cloud browser-direct Gemini Nano Banana when API key is set)
  async function requestImageGeneration({ prompt, useIp = true, emotion = "explain", aspectRatio = "1:1", saveKind = "images" }) {
    const engine = state.settings.image_engine || "nanobanana";
    if (state.isLocal) {
      return await api("/api/images/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          engine,
          use_ip_character: useIp,
          emotion,
          aspect_ratio: aspectRatio,
          save_kind: saveKind,
        }),
      });
    }

    const st = (state.ipProfile.stickers || []).find((s) => s.id === emotion);
    const finalPrompt = useIp
      ? `嚴格保持參考圖的角色長相、髮型與服裝一致。角色固定設定：${state.ipProfile.style_prompt}。表情動作：${st?.pose || "自信講解"}。畫面需求：${prompt}。比例：${aspectRatio}，乾淨純白背景方便去背。`
      : prompt;

    if (engine === "flow") {
      const flowPrompt =
        `[Google Flow · Ingredients 角色一致模式]\n${finalPrompt}\n（若用於 Veo 生成 B-roll 動態鏡頭：加入輕微鏡頭推進與自然微表情動態。）`;
      return {
        generated: false,
        mode: "prompt_ready",
        engine: "flow",
        final_prompt: flowPrompt,
        message:
          "已組好 Google Flow 專用提示詞！點「複製提示詞」→ 開啟 Google Flow，把你的基準圖加進 Ingredients 後貼上，即可直接生成角色一致圖或 Veo 動態短片（免 API Key）！",
      };
    }

    const apiKey = (state.settings.gemini_api_key || "").trim();
    if (!apiKey) {
      return {
        generated: false,
        mode: "prompt_ready",
        engine,
        final_prompt: finalPrompt,
        message:
          "目前尚未填入 Google AI Studio API Key（零成本免綁卡可到 aistudio.google.com 領取）。" +
          "你可以直接點「一鍵複製提示詞」貼到反重力對話（用內建 Nano Banana 直接幫你生圖），或在右上角 ⚙ 系統設定填入免費 Key 後即可在網頁內直接一鍵出圖！",
      };
    }

    // Browser-direct Gemini Nano Banana image generation in Cloud mode!
    const parts = [{ text: finalPrompt }];
    const refImg = state.ipProfile.reference_image || "";
    if (useIp && refImg.startsWith("data:image/")) {
      const match = refImg.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (match) {
        parts.unshift({ inlineData: { mimeType: match[1], data: match[2] } });
      }
    }
    const modelName = engine === "nanobanana" ? "gemini-2.5-flash-image" : "gemini-2.5-flash-image";
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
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
      let dataUrl = "";
      for (const cand of data.candidates || []) {
        for (const p of cand?.content?.parts || []) {
          const inline = p.inlineData || p.inline_data;
          if (inline?.data) {
            const mime = inline.mimeType || inline.mime_type || "image/png";
            dataUrl = `data:${mime};base64,${inline.data}`;
            break;
          }
        }
      }
      if (!dataUrl) throw new Error("模型未回傳圖片，請檢查模型權限或額度");
      return {
        generated: true,
        engine: `${engine} (${modelName})`,
        file_url: dataUrl,
        relative_path: dataUrl,
        final_prompt: finalPrompt,
      };
    } catch (err) {
      return {
        generated: false,
        mode: "prompt_ready",
        engine,
        final_prompt: finalPrompt,
        message: `線上直連生圖失敗（${err.message}）。已組好完整提示詞，可一鍵複製到反重力或 Google AI Studio 生成！`,
      };
    }
  }

  // Image generation (Nano Banana / Google AI Studio switcher)
  async function generateImage() {
    const prompt = $("imgPromptInput").value.trim();
    if (!prompt) return toast("請先輸入畫面描述");
    const useIp = $("chkUseIpRef").checked;
    const emotion = $("imgEmotionSelect").value;
    const ratio = document.querySelector("input[name='exportRatio']:checked")?.value || "16:9";
    const btn = $("btnGenImage");
    btn.disabled = true;
    btn.textContent = "處理中...";

    try {
      const res = await requestImageGeneration({ prompt, useIp, emotion, aspectRatio: ratio, saveKind: "images" });

      state.lastGenPrompt = res.final_prompt || prompt;
      if (res.generated && res.file_url) {
        state.lastGenImageUrl = res.file_url;
        $("imgGenPreview").innerHTML = `<img src="${escapeHtml(res.file_url)}" alt="AI生成圖" />`;
        $("imgGenBindRow").classList.remove("hidden");
        $("imgGenFeedback").textContent = `✓ 已透過 ${res.engine} 生成成功！`;
        toast("圖片生成成功！");
      } else {
        $("imgGenFeedback").textContent = res.message || "已準備好完整提示詞";
        $("imgGenPreview").innerHTML = `<div style="padding:10px; text-align:left; font-size:11.5px; overflow-y:auto; max-height:100%;"><strong>已自動複製提示詞（生完後回來按 Ctrl+V 直接貼圖）：</strong><br/>${escapeHtml(state.lastGenPrompt)}</div>`;
        try {
          await navigator.clipboard.writeText(state.lastGenPrompt);
        } catch (_) {}
        if (state.settings.image_engine === "flow") {
          window.open("https://labs.google/fx/tools/flow", "_blank", "noopener");
          toast("已自動複製提示詞並為你開啟 Google Flow！生完右鍵複製圖片回來按 Ctrl+V 即可！");
        } else {
          toast("已自動複製提示詞！生完後回來直接按 Ctrl+V 貼圖即可！");
        }
      }
    } catch (e) {
      toast("生圖失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "⚡ 生成 / 複製並開引擎";
    }
  }

  async function exportJianying() {
    const cur = getCurrentTopic();
    if (!cur) return;
    const editor = document.querySelector("input[name='exportEditor']:checked")?.value || "jianying";
    const aspect_ratio = document.querySelector("input[name='exportRatio']:checked")?.value || "9:16";
    const include_ip_stickers = $("chkIncludeStickers").checked;

    if (!state.isLocal) {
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
        await saveCloudState();
        $("exportResultBox").classList.remove("hidden");
        $("exportResultTip").textContent = `${res.tip}（字幕 ${res.tracks_summary.subtitles} 句 · 畫面 ${res.tracks_summary.videos_or_images} 段 · 音頻 ${res.tracks_summary.audios} 段 · IP貼紙 ${res.tracks_summary.ip_stickers} 張）`;
        $("exportResultPath").textContent = res.draft_path;
        renderTopics();
        toast(res.wroteDirect ? "🎉 已從純網頁直接寫入剪映草稿資料夾！" : "已下載字幕與草稿檔（建議綁定剪映夾直接寫入）");
      } catch (e) {
        toast("匯出失敗：" + e.message);
      } finally {
        btn.disabled = false;
        btn.textContent = "🎬 一鍵生成剪映草稿";
      }
      return;
    }

    const btn = $("btnExportJianying");
    btn.disabled = true;
    btn.textContent = "正在寫入剪映草稿...";
    try {
      const res = await api(`/api/topics/${cur.id}/export-jianying`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ editor, aspect_ratio, include_ip_stickers }),
      });
      cur.status = "draft_exported";
      cur.last_export_path = res.draft_path;
      state.lastExportPath = res.draft_path;
      $("exportResultBox").classList.remove("hidden");
      $("exportResultTip").textContent = `${res.tip}（字幕 ${res.tracks_summary.subtitles} 句 · 畫面 ${res.tracks_summary.videos_or_images} 段 · 音頻 ${res.tracks_summary.audios} 段 · IP貼紙 ${res.tracks_summary.ip_stickers} 張）`;
      $("exportResultPath").textContent = res.draft_path;
      renderTopics();
      toast("剪映草稿已生成！");
    } catch (e) {
      toast("匯出失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🎬 一鍵生成剪映草稿";
    }
  }

  // ==================== Personal IP Page ====================
  function renderIpPage() {
    const ip = state.ipProfile;
    $("ipNameInput").value = ip.name || "";
    $("ipStylePromptInput").value = ip.style_prompt || "";
    if (ip.reference_image) {
      const src = ip.reference_image.startsWith("data:") || ip.reference_image.startsWith("/uploads/")
        ? ip.reference_image
        : `/uploads/${ip.reference_image}`;
      $("ipRefPreview").innerHTML = `<img src="${escapeHtml(src)}" alt="IP基準圖" />`;
    } else {
      $("ipRefPreview").textContent = "尚未上傳主基準圖（可用反重力 Nano Banana 生完直接上傳）";
    }

    const grid = $("ipStickersGrid");
    grid.innerHTML = (ip.stickers || [])
      .map((st, idx) => {
        const imgHtml = st.image
          ? `<img src="${escapeHtml(st.image.startsWith("data:") || st.image.startsWith("/uploads/") ? st.image : `/uploads/${st.image}`)}" alt="${escapeHtml(st.label)}" />`
          : `<span>[ 尚未生成 ]</span>`;
        return `
        <div class="card stack-sm" style="padding: 10px; background: var(--bg);">
          <div class="preview-img-box" style="height: 112px;">
            ${imgHtml}
          </div>
          <div style="font-weight: 700; font-size: 12.5px;">${escapeHtml(st.label)}</div>
          <div class="muted" style="font-size: 11.5px; min-height: 32px;">${escapeHtml(st.pose)}</div>
          <div class="row-wrap" style="gap: 6px; margin-top: 2px;">
            <button type="button" class="btn btn-sm btn-primary" style="flex:1;" data-gen-sticker="${idx}">⚡ AI 生成</button>
            <label class="btn btn-sm" style="cursor: pointer;">
              上傳
              <input type="file" accept="image/*" class="hidden" data-sticker-idx="${idx}" />
            </label>
          </div>
        </div>`;
      })
      .join("");

    grid.querySelectorAll("[data-gen-sticker]").forEach((btn) =>
      btn.addEventListener("click", () => generateIpSticker(Number(btn.dataset.genSticker), btn))
    );

    grid.querySelectorAll("[data-sticker-idx]").forEach((inp) =>
      inp.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const idx = Number(inp.dataset.stickerIdx);
        const uploaded = await uploadFile(file, "ip");
        state.ipProfile.stickers[idx].image = uploaded.relative_path || uploaded.file_url;
        await saveIpProfile(true);
        renderIpPage();
        toast(`已更新貼紙：${state.ipProfile.stickers[idx].label}`);
      })
    );
  }

  function showIpPromptBanner(title, desc, promptText) {
    state.lastIpGenPrompt = promptText;
    $("ipGenBannerTitle").textContent = title;
    $("ipGenBannerDesc").textContent = desc;
    $("ipGenPromptPreview").textContent = promptText;
    $("ipGenResultBanner").classList.remove("hidden");
  }

  async function generateIpBaseImage() {
    await saveIpProfile(true);
    const btn = $("btnGenIpBase");
    btn.disabled = true;
    btn.textContent = "生成中...";
    try {
      const style = state.ipProfile.style_prompt || "2D 扁平科技感卡通插畫大學生角色";
      const res = await requestImageGeneration({
        prompt: `個人自媒體 IP 卡通角色主基準設定圖（半身正面、表情友善自然、乾淨純白背景）：${style}`,
        useIp: false,
        emotion: "explain",
        aspectRatio: "1:1",
        saveKind: "ip",
      });
      if (res.generated && res.file_url) {
        state.ipProfile.reference_image = res.relative_path || res.file_url;
        await saveIpProfile(true);
        renderIpPage();
        $("ipGenResultBanner").classList.add("hidden");
        toast("✓ 個人 IP 主基準圖已生成並自動套用！");
      } else {
        showIpPromptBanner("🍌 基準圖提示詞已準備好（尚未填入 API Key）", res.message, res.final_prompt);
        toast("請填入免費 Google AI Studio API Key，或點上方複製提示詞貼回反重力生成！");
      }
    } catch (e) {
      toast("基準圖生成失敗：" + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "⚡ AI 生成基準圖";
    }
  }

  async function generateIpSticker(idx, btnEl) {
    await saveIpProfile(true);
    const st = state.ipProfile.stickers[idx];
    if (!st) return;
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "生成中...";
    }
    try {
      const res = await requestImageGeneration({
        prompt: `根據我上傳的個人 IP 參考圖，畫一張「${st.label}」情緒貼紙：${st.pose}。半身 Q 版卡通貼紙風格、純白乾淨背景、無文字、適合放在影片角落。`,
        useIp: true,
        emotion: st.id,
        aspectRatio: "1:1",
        saveKind: "ip",
      });
      if (res.generated && res.file_url) {
        state.ipProfile.stickers[idx].image = res.relative_path || res.file_url;
        await saveIpProfile(true);
        renderIpPage();
        toast(`✓ 已生成貼紙：${st.label}`);
        return true;
      } else {
        showIpPromptBanner(`🍌「${st.label}」生圖提示詞已就緒`, res.message, res.final_prompt);
        toast("未填 API Key：已為你組好基準圖一致性提示詞，可直接複製使用！");
        return false;
      }
    } catch (e) {
      toast(`生成失敗：${e.message}`);
      return false;
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = "⚡ AI 生成";
      }
    }
  }

  async function handleSliceStickerSheet(file) {
    if (!file) return;
    toast("正在自動切分 6 格貼紙並去除外圍白底...");
    try {
      if (state.isLocal) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("layout", "auto");
        const res = await api("/api/ip/slice-sheet", { method: "POST", body: fd });
        state.ipProfile = res.profile;
        renderIpPage();
        toast("✓ 6 張透明底貼紙已自動切好並存入工作台！");
      } else {
        // Pure-Web mode: transparent flood-fill background removal + 6-grid slicing in browser Canvas!
        const sliced = await window.RongWeb.sliceStickerSheetBrowser(file);
        for (const st of state.ipProfile.stickers) {
          if (sliced[st.id]) st.image = sliced[st.id];
        }
        if (sliced.explain) state.ipProfile.reference_image = sliced.explain;
        await saveCloudState();
        renderIpPage();
        toast("✓ 純網頁已自動切分 6 張＋去外圍白底透明 PNG，並永久存入瀏覽器！");
      }
    } catch (e) {
      toast("合圖切分失敗：" + e.message);
    }
  }

  async function generateAllIpStickers() {
    await saveIpProfile(true);
    const engine = state.settings.image_engine || "nanobanana";
    const apiKey = (state.settings.gemini_api_key || "").trim();
    if (engine === "flow" || !apiKey) {
      const listText = (state.ipProfile.stickers || [])
        .map((s) => `${s.label}：${s.pose}`)
        .join("\n");
      const isFlow = engine === "flow";
      const batchPrompt =
        (isFlow ? "[Google Flow · Ingredients 角色一致模式 · 2列×3行 6 格純白背景貼紙合圖]\n" : "") +
        `請依據我上傳的個人 IP 卡通角色基準圖，保持臉型、髮型、服裝與畫風 100% 一致（${state.ipProfile.style_prompt}），生成一張 2 欄 × 3 列的 6 格純白背景、白色貼紙白邊、無文字的影片角落情緒貼紙合圖：\n` +
        listText;
      showIpPromptBanner(
        isFlow
          ? "🎬 已自動複製提示詞！生完後右鍵複製合圖，回來按 Ctrl+V 自動切 6 張"
          : "⚡ 已自動複製 6 連貼紙提示詞（生完後回來按 Ctrl+V 自動切 6 張）",
        "免下載、免手動裁切：在 Google Flow / AI Studio 生完 6 格合圖 → 右鍵「複製圖片」→ 切回這個頁面直接按 Ctrl+V，就會自動切分並去背填滿全部 6 格！",
        batchPrompt
      );
      try {
        await navigator.clipboard.writeText(batchPrompt);
      } catch (_) {}
      if (isFlow) {
        window.open("https://labs.google/fx/tools/flow", "_blank", "noopener");
        toast("已複製提示詞並直接開啟 Google Flow！生完合圖右鍵複製回來按 Ctrl+V 即可自動切 6 張！");
      } else {
        toast("已自動複製 6 連貼紙提示詞！");
      }
      return;
    }

    const btn = $("btnGenAllStickers");
    btn.disabled = true;
    let okCount = 0;
    for (let i = 0; i < state.ipProfile.stickers.length; i++) {
      btn.textContent = `生成中 (${i + 1}/${state.ipProfile.stickers.length})...`;
      const ok = await generateIpSticker(i);
      if (ok) okCount++;
      else break;
    }
    btn.disabled = false;
    btn.textContent = "⚡ 一鍵生成 6 連貼紙";
    if (okCount > 0) toast(`批量生成完成！成功生成 ${okCount} 張情緒貼紙！`);
  }

  async function saveIpProfile(silent = false) {
    state.ipProfile.name = $("ipNameInput").value.trim() || "Rong 卡通分身";
    state.ipProfile.style_prompt = $("ipStylePromptInput").value.trim();
    if (state.isLocal) {
      state.ipProfile = await api("/api/ip", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state.ipProfile),
      });
    } else {
      saveCloudState();
    }
    if (!silent) toast("個人 IP 角色設定已儲存！");
  }

  // ==================== Settings ====================
  function syncSettingsUI() {
    const s = state.settings;
    const radio = document.querySelector(`input[name='setAiMode'][value='${s.ai_mode || "agy"}']`);
    if (radio) radio.checked = true;
    $("setGeminiKey").value = s.gemini_api_key || "";
    $("setImageEngine").value = s.image_engine || "nanobanana";
    $("setGeminiModel").value = s.gemini_model || "gemini-2.5-flash";
    $("setJianyingDir").value = s.jianying_draft_dir || "";
    $("setCapcutDir").value = s.capcut_draft_dir || "";
    $("setPersonaPrompt").value = s.persona_prompt || "";

    $("statusAiEngine").textContent =
      s.ai_mode === "aistudio" ? "AI：Google AI Studio API" : "AI：Antigravity 反重力額度";
    $("statusImgEngine").textContent = `生圖：${imageEngineLabel(s.image_engine || "nanobanana")}`;

    document.querySelectorAll("#imgEngineChips .chip, #ipImgEngineChips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.imgeng === (s.image_engine || "nanobanana"));
    });
  }

  async function saveSettings() {
    const updates = {
      ai_mode: document.querySelector("input[name='setAiMode']:checked")?.value || "agy",
      gemini_api_key: $("setGeminiKey").value.trim(),
      image_engine: $("setImageEngine").value,
      gemini_model: $("setGeminiModel").value.trim() || "gemini-2.5-flash",
      jianying_draft_dir: $("setJianyingDir").value.trim(),
      capcut_draft_dir: $("setCapcutDir").value.trim(),
      persona_prompt: $("setPersonaPrompt").value.trim(),
    };
    if (state.isLocal) {
      state.settings = await api("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
    } else {
      state.settings = { ...state.settings, ...updates };
      saveCloudState();
    }
    syncSettingsUI();
    $("settingsModal").classList.add("hidden");
    toast("系統設定已儲存！");
  }

  // ==================== Bootstrap ====================
  async function init() {
    // Theme
    const savedTheme = localStorage.getItem("rs_theme") || "light";
    if (savedTheme === "dark") document.documentElement.setAttribute("data-theme", "dark");
    $("themeToggleBtn").addEventListener("click", () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      document.documentElement.setAttribute("data-theme", dark ? "light" : "dark");
      localStorage.setItem("rs_theme", dark ? "light" : "dark");
    });

    // Check if local Python server is running
    try {
      const health = await api("/api/health");
      if (health && health.ok) {
        state.isLocal = true;
        state.agyAvailable = Boolean(health.agy_available);
      }
    } catch (_) {
      state.isLocal = false;
    }

    const pill = $("modePill");
    if (state.isLocal) {
      pill.textContent = "🟢 本機同步模式";
      pill.classList.add("local");
      const [settings, radarRes, topicsRes, ip] = await Promise.all([
        api("/api/settings"),
        api("/api/radar"),
        api("/api/topics"),
        api("/api/ip"),
      ]);
      state.settings = settings;
      state.radarItems = radarRes.items || [];
      state.topics = topicsRes.items || [];
      state.ipProfile = ip;
      $("statusDraftDir").textContent = "剪映夾：由本機路徑寫入";
      $("btnBindJianyingDir").classList.add("hidden");
    } else {
      pill.textContent = "🌐 純網頁完全體 (免啟動)";
      pill.classList.add("local");
      await loadCloudState();
      const savedHandle = window.RongWeb ? await window.RongWeb.getSavedJianyingDirectory() : null;
      if (savedHandle) {
        $("statusDraftDir").textContent = `剪映夾：✓ ${savedHandle.name}`;
      } else {
        $("cloudBanner").classList.remove("hidden");
        $("statusDraftDir").textContent = "剪映夾：點下方授權一次";
      }
    }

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

    // Radar filters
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
      try {
        if (state.isLocal) {
          await api("/api/radar/manual", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url, title, note }),
          });
          const list = await api("/api/radar");
          state.radarItems = list.items || [];
        } else {
          const src = url.includes("github.com") ? "GitHub" : url.includes("youtu") ? "YouTube" : url.includes("x.com") || url.includes("twitter.com") ? "X" : "其他";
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
          saveCloudState();
        }
        $("manualUrlInput").value = "";
        $("manualTitleInput").value = "";
        $("manualNoteInput").value = "";
        $("manualUrlModal").classList.add("hidden");
        renderRadar();
        toast("已成功加入情報雷達！");
      } catch (e) {
        toast("新增失敗：" + e.message);
      }
    });

    // Topic filters & actions
    $("topicFilterChips").querySelectorAll(".chip").forEach((c) =>
      c.addEventListener("click", () => {
        state.topicStatusFilter = c.dataset.tstatus;
        $("topicFilterChips").querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === c));
        renderTopics();
      })
    );
    $("createBlankTopicBtn").addEventListener("click", async () => {
      const payload = { title: "新選題（點右側讓 AI 整理腳本）", source: "自訂靈感" };
      let created;
      if (state.isLocal) {
        created = await api("/api/topics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        created = {
          id: "t_" + Date.now(),
          ...payload,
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
      }
      state.topics.unshift(created);
      state.selectedTopicId = created.id;
      saveCloudState();
      renderTopics();
      toast("已新建空白選題");
    });
    $("btnSaveTopic").addEventListener("click", () => persistCurrentTopic(false));
    $("tdScriptInput").addEventListener("input", (e) => updateDurationEst(e.target.value));
    $("btnAiGenerateScript").addEventListener("click", () => runAiScript("full"));
    $("btnConciseScript").addEventListener("click", () => runAiScript("concise"));
    $("btnRewriteHook").addEventListener("click", () => runAiScript("hook"));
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
      if (state.isLocal) await api(`/api/topics/${cur.id}`, { method: "DELETE" });
      state.topics = state.topics.filter((t) => t.id !== cur.id);
      state.selectedTopicId = state.topics[0]?.id || null;
      saveCloudState();
      renderTopics();
      toast("已刪除該選題");
    });

    // Studio bindings
    $("studioTopicSelect").addEventListener("change", (e) => {
      state.selectedTopicId = e.target.value;
      renderStudio();
    });
    $("voModeChips").querySelectorAll(".chip").forEach((c) =>
      c.addEventListener("click", () => {
        $("voModeChips").querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === c));
        $("voRecordBox").classList.toggle("hidden", c.dataset.vomode !== "record");
        $("voUploadBox").classList.toggle("hidden", c.dataset.vomode !== "upload");
      })
    );
    $("btnStartRecord").addEventListener("click", startRecording);
    $("btnStopRecord").addEventListener("click", stopRecording);
    $("audioFileInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const uploaded = await uploadFile(file, "audio");
      const cur = getCurrentTopic();
      if (cur) {
        cur.voiceover_file = uploaded.file_url;
        cur.voiceover_filename = uploaded.filename;
        if (uploaded.blob_id) cur.voiceover_blob_id = uploaded.blob_id;
        await persistCurrentTopic(true);
        renderStudio();
        toast("音頻已永久存入瀏覽器並綁定！");
      }
    });

    // Image engine switcher (synced between Studio & IP pages)
    document.querySelectorAll("#imgEngineChips .chip, #ipImgEngineChips .chip").forEach((c) =>
      c.addEventListener("click", async () => {
        state.settings.image_engine = c.dataset.imgeng;
        if (state.isLocal) {
          await api("/api/settings", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image_engine: c.dataset.imgeng }),
          });
        } else {
          saveCloudState();
        }
        syncSettingsUI();
        toast(`生圖引擎已切換為：${imageEngineLabel(c.dataset.imgeng)}`);
      })
    );
    $("btnGenImage").addEventListener("click", generateImage);
    $("btnCopyImgPrompt").addEventListener("click", async () => {
      const txt = state.lastGenPrompt || $("imgPromptInput").value.trim();
      if (!txt) return;
      await navigator.clipboard.writeText(txt);
      toast("已複製完整提示詞！");
    });
    $("btnBindCover").addEventListener("click", async () => {
      const cur = getCurrentTopic();
      if (!cur || !state.lastGenImageUrl) return;
      cur.cover_file = state.lastGenImageUrl;
      await persistCurrentTopic(true);
      toast("已設為本集封面！");
    });
    $("btnBindShot1").addEventListener("click", async () => {
      const cur = getCurrentTopic();
      if (!cur || !cur.shots?.length || !state.lastGenImageUrl) return;
      cur.shots[0].asset_file = state.lastGenImageUrl;
      cur.shots[0].status = "ready";
      await persistCurrentTopic(true);
      renderStudio();
      toast("已綁定到分鏡 #1！");
    });

    $("btnExportJianying").addEventListener("click", exportJianying);
    async function bindJianyingFolder() {
      try {
        const handle = await window.RongWeb.pickJianyingDirectory();
        $("statusDraftDir").textContent = `剪映夾：✓ ${handle.name}`;
        $("cloudBanner").classList.add("hidden");
        toast(`✓ 已綁定本機資料夾「${handle.name}」！現在點生成剪映草稿會直接寫進去！`);
      } catch (e) {
        if (e.name !== "AbortError") toast(e.message);
      }
    }
    $("btnBindJianyingDir").addEventListener("click", bindJianyingFolder);
    $("btnBannerBindDir").addEventListener("click", bindJianyingFolder);
    $("btnOpenDraftFolder").addEventListener("click", async () => {
      if (!state.isLocal) {
        await bindJianyingFolder();
        return;
      }
      if (!state.lastExportPath) return;
      await api("/api/open-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: state.lastExportPath }),
      });
    });

    // Backup export / import (also lets you import topics generated by Orca Bots!)
    $("btnExportBackup").addEventListener("click", () => {
      const data = {
        exported_at: new Date().toISOString(),
        radarItems: state.radarItems,
        topics: state.topics,
        ipProfile: state.ipProfile,
      };
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      a.download = `rong_studio_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      toast("已下載工作台備份 JSON！");
    });
    $("importBackupInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (Array.isArray(parsed.radarItems)) state.radarItems = parsed.radarItems;
        if (Array.isArray(parsed.topics)) state.topics = parsed.topics;
        if (parsed.ipProfile) state.ipProfile = parsed.ipProfile;
        if (state.topics.length) state.selectedTopicId = state.topics[0].id;
        await saveCloudState();
        renderRadar();
        renderTopics();
        renderIpPage();
        toast("✓ 備份／Orca 選題資料已匯入完成！");
      } catch (err) {
        toast("匯入失敗：JSON 格式錯誤");
      }
      e.target.value = "";
    });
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
      const uploaded = await uploadFile(file, "ip");
      state.ipProfile.reference_image = uploaded.relative_path || uploaded.file_url;
      await saveIpProfile(true);
      renderIpPage();
      toast("個人 IP 基準圖已上傳！現在可以點右側「⚡ 一鍵生成 6 連貼紙」或單張「⚡ AI 生成」！");
    });
    $("btnGenIpBase").addEventListener("click", generateIpBaseImage);
    $("btnGenAllStickers").addEventListener("click", generateAllIpStickers);
    $("ipSliceSheetInput").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) handleSliceStickerSheet(file);
      e.target.value = "";
    });

    // Global Ctrl+V clipboard image paste (zero-download workflow from Google Flow / AI Studio!)
    document.addEventListener("paste", async (e) => {
      const items = e.clipboardData?.items || [];
      let imgFile = null;
      for (const it of items) {
        if (it.type && it.type.startsWith("image/")) {
          imgFile = it.getAsFile();
          break;
        }
      }
      if (!imgFile) return;

      if (state.page === "ip") {
        e.preventDefault();
        await handleSliceStickerSheet(imgFile);
      } else if (state.page === "studio") {
        e.preventDefault();
        const uploaded = await uploadFile(imgFile, "images");
        state.lastGenImageUrl = uploaded.file_url;
        $("imgGenPreview").innerHTML = `<img src="${escapeHtml(uploaded.file_url)}" alt="貼上的素材圖" />`;
        $("imgGenBindRow").classList.remove("hidden");
        $("imgGenFeedback").textContent = "✓ 已從剪貼簿直接接收圖片！點下方按鈕立即設為封面或分鏡 #1。";
        toast("已透過 Ctrl+V 直接貼入素材圖！");
      }
    });
    $("btnCopyIpGenPrompt").addEventListener("click", async () => {
      if (!state.lastIpGenPrompt) return;
      await navigator.clipboard.writeText(state.lastIpGenPrompt);
      toast("已複製完整生圖提示詞！");
    });
    $("btnCloseIpBanner").addEventListener("click", () => $("ipGenResultBanner").classList.add("hidden"));
    $("btnSaveIpProfile").addEventListener("click", () => saveIpProfile(false));
    $("btnCopyIpPrompt").addEventListener("click", async () => {
      await navigator.clipboard.writeText($("ipStylePromptInput").value.trim());
      toast("已複製角色固定提示詞！");
    });

    // Settings modal
    $("openSettingsBtn").addEventListener("click", () => {
      syncSettingsUI();
      $("settingsModal").classList.remove("hidden");
    });
    $("closeSettingsBtn").addEventListener("click", () => $("settingsModal").classList.add("hidden"));
    $("saveSettingsBtn").addEventListener("click", saveSettings);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
