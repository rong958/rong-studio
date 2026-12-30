/* Rong Studio V1 — Pure-Web Storage (IndexedDB), Transparent 6-Grid Slicer & Direct Jianying Draft Writer */
window.RongWeb = (() => {
  const DB_NAME = "rong_studio_web_v1";
  const DB_VERSION = 1;
  const STORE_KV = "kv";
  const STORE_BLOBS = "blobs";

  let _dbPromise = null;

  function openDB() {
    if (_dbPromise) return _dbPromise;
    _dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_KV)) db.createObjectStore(STORE_KV);
        if (!db.objectStoreNames.contains(STORE_BLOBS)) db.createObjectStore(STORE_BLOBS);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return _dbPromise;
  }

  async function kvGet(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KV, "readonly");
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function kvSet(key, value) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KV, "readwrite");
      tx.objectStore(STORE_KV).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function saveBlob(id, blob, filename) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, "readwrite");
      tx.objectStore(STORE_BLOBS).put({ blob, filename: filename || id, type: blob.type || "application/octet-stream" }, id);
      tx.oncomplete = () => resolve(id);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getBlobRecord(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, "readonly");
      const req = tx.objectStore(STORE_BLOBS).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  // ==================== Pure-JS Canvas Transparent 6-Grid Auto-Slicer ====================
  function floodRemoveOuterWhite(imageData, whiteThresh = 246) {
    const { width: w, height: h, data } = imageData;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    function isBg(idx) {
      const o = idx * 4;
      const a = data[o + 3];
      if (a === 0) return true;
      return data[o] >= whiteThresh && data[o + 1] >= whiteThresh && data[o + 2] >= whiteThresh;
    }

    function enqueue(idx) {
      if (!visited[idx] && isBg(idx)) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }

    for (let x = 0; x < w; x++) {
      enqueue(x);
      enqueue((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      enqueue(y * w);
      enqueue(y * w + (w - 1));
    }

    while (head < tail) {
      const idx = queue[head++];
      data[idx * 4 + 3] = 0;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) enqueue(idx - 1);
      if (x + 1 < w) enqueue(idx + 1);
      if (y > 0) enqueue(idx - w);
      if (y + 1 < h) enqueue(idx + w);
    }
    return imageData;
  }

  function findAlphaBBox(imageData) {
    const { width: w, height: h, data } = imageData;
    let minX = w, minY = h, maxX = -1, maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return null;
    return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
  }

  async function sliceStickerSheetBrowser(file) {
    const imgUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = imgUrl;
      });
      const cols = img.height >= img.width ? 2 : 3;
      const rows = img.height >= img.width ? 3 : 2;
      const cw = Math.floor(img.width / cols);
      const ch = Math.floor(img.height / rows);
      const order = ["explain", "shock", "money", "pitfall", "coding", "like"];
      const results = {};

      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (idx >= order.length) break;
          const sid = order[idx++];

          const cellCanvas = document.createElement("canvas");
          cellCanvas.width = cw;
          cellCanvas.height = ch;
          const cctx = cellCanvas.getContext("2d", { willReadFrequently: true });
          cctx.drawImage(img, c * cw, r * ch, cw, ch, 0, 0, cw, ch);

          const imgData = cctx.getImageData(0, 0, cw, ch);
          floodRemoveOuterWhite(imgData, 246);
          cctx.putImageData(imgData, 0, 0);

          const bbox = findAlphaBBox(imgData) || { x: 0, y: 0, w: cw, h: ch };
          const side = Math.min(768, Math.round(Math.max(bbox.w, bbox.h) * 1.08)) || 512;
          const outCanvas = document.createElement("canvas");
          outCanvas.width = side;
          outCanvas.height = side;
          const octx = outCanvas.getContext("2d");
          const scale = (side * 0.92) / Math.max(bbox.w, bbox.h);
          const dw = bbox.w * scale;
          const dh = bbox.h * scale;
          octx.drawImage(cellCanvas, bbox.x, bbox.y, bbox.w, bbox.h, (side - dw) / 2, (side - dh) / 2, dw, dh);

          results[sid] = outCanvas.toDataURL("image/png");
        }
      }
      return results;
    } finally {
      URL.revokeObjectURL(imgUrl);
    }
  }

  // ==================== File System Access API: Direct Jianying Draft Export ====================
  function supportsDirectoryPicker() {
    return typeof window.showDirectoryPicker === "function";
  }

  async function pickJianyingDirectory() {
    if (!supportsDirectoryPicker()) {
      throw new Error("此瀏覽器不支援本機資料夾直寫，請改用 Chrome 或 Edge 瀏覽器。");
    }
    const handle = await window.showDirectoryPicker({ mode: "readwrite" });
    await kvSet("jianying_dir_handle", handle);
    return handle;
  }

  async function getSavedJianyingDirectory() {
    try {
      return (await kvGet("jianying_dir_handle")) || null;
    } catch (_) {
      return null;
    }
  }

  async function ensureDirPermission(handle) {
    if (!handle) return false;
    const opts = { mode: "readwrite" };
    if ((await handle.queryPermission(opts)) === "granted") return true;
    return (await handle.requestPermission(opts)) === "granted";
  }

  function safeDraftFolderName(title) {
    const clean = (title || "RongStudio")
      .replace(/[\\/:*?"<>|\r\n]+/g, "")
      .trim()
      .replace(/\s+/g, "_")
      .slice(0, 32) || "RongStudio_Draft";
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
    return `${stamp}_${clean}`;
  }

  function scriptToSubtitleBlocks(script) {
    const lines = String(script || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const sentences = [];
    for (const ln of lines) {
      const clean = ln.replace(/^【[^】]*】\s*/, "").trim();
      if (!clean) continue;
      clean.split(/[。！？!?；;]/).map((s) => s.trim()).filter(Boolean).forEach((s) => sentences.push(s));
    }
    if (!sentences.length) sentences.push("歡迎來到 Rong Studio，這是自動生成的剪映草稿字幕");

    let cursorUs = 0;
    return sentences.map((text) => {
      const durSec = Math.max(1.5, Math.min(6.0, text.length / 4.5));
      const durationUs = Math.round(durSec * 1_000_000);
      const block = { text, start_us: cursorUs, duration_us: durationUs };
      cursorUs += durationUs;
      return block;
    });
  }

  function formatSrtTime(us) {
    const msTotal = Math.floor(us / 1000);
    const h = Math.floor(msTotal / 3_600_000);
    const m = Math.floor((msTotal % 3_600_000) / 60_000);
    const s = Math.floor((msTotal % 60_000) / 1000);
    const ms = msTotal % 1000;
    const p2 = (n) => String(n).padStart(2, "0");
    const p3 = (n) => String(n).padStart(3, "0");
    return `${p2(h)}:${p2(m)}:${p2(s)},${p3(ms)}`;
  }

  function buildSrtText(blocks) {
    return blocks
      .map((b, i) => `${i + 1}\n${formatSrtTime(b.start_us)} --> ${formatSrtTime(b.start_us + b.duration_us)}\n${b.text}\n`)
      .join("\n");
  }

  function genUuid() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID().toUpperCase();
    return "XXXXXXXX-XXXX-4XXX-YXXX-XXXXXXXXXXXX".replace(/[XY]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "X" ? r : (r & 0x3) | 0x8).toString(16).toUpperCase();
    });
  }

  function buildJianyingDraftFiles({ draftName, basePathStr, width, height, totalUs, videoMats, audioMats, textBlocks }) {
    const draftId = genUuid();
    const nowUs = Date.now() * 1000;
    const tracks = [];

    const matVideos = [];
    const videoSegments = [];
    let vCursor = 0;
    for (const vm of videoMats) {
      const matId = genUuid();
      matVideos.push({
        id: matId,
        type: vm.type,
        path: vm.absPath,
        material_name: vm.name,
        duration: vm.durationUs,
        width,
        height,
        has_audio: vm.type === "video",
      });
      videoSegments.push({
        id: genUuid(),
        material_id: matId,
        source_timerange: { start: 0, duration: vm.durationUs },
        target_timerange: { start: vCursor, duration: vm.durationUs },
        speed: 1.0,
        volume: 1.0,
        visible: true,
        clip: {
          alpha: 1.0,
          flip: { horizontal: false, vertical: false },
          rotation: 0.0,
          scale: { x: vm.type === "photo" ? 1.04 : 1.0, y: vm.type === "photo" ? 1.04 : 1.0 },
          transform: { x: 0.0, y: 0.0 },
        },
        common_keyframes: vm.type === "photo" ? [
          {
            id: genUuid(),
            property_type: "KFTypeScaleX",
            keyframe_list: [
              { id: genUuid(), time_offset: 0, values: [1.0] },
              { id: genUuid(), time_offset: vm.durationUs, values: [1.08] },
            ],
          },
          {
            id: genUuid(),
            property_type: "KFTypeScaleY",
            keyframe_list: [
              { id: genUuid(), time_offset: 0, values: [1.0] },
              { id: genUuid(), time_offset: vm.durationUs, values: [1.08] },
            ],
          },
        ] : [],
      });
      vCursor += vm.durationUs;
    }
    tracks.push({ id: genUuid(), type: "video", flag: 0, attribute: 0, segments: videoSegments });

    const matAudios = [];
    const audioSegments = [];
    let aCursor = 0;
    for (const am of audioMats) {
      const matId = genUuid();
      matAudios.push({
        id: matId,
        type: "extract_music",
        path: am.absPath,
        name: am.name,
        duration: am.durationUs,
      });
      audioSegments.push({
        id: genUuid(),
        material_id: matId,
        source_timerange: { start: 0, duration: am.durationUs },
        target_timerange: { start: aCursor, duration: am.durationUs },
        speed: 1.0,
        volume: 1.0,
        visible: true,
      });
      aCursor += am.durationUs;
    }
    if (audioSegments.length) {
      tracks.push({ id: genUuid(), type: "audio", flag: 0, attribute: 0, segments: audioSegments });
    }

    const matTexts = [];
    const textSegments = [];
    for (const tb of textBlocks) {
      const matId = genUuid();
      const contentJson = JSON.stringify({
        text: tb.text,
        styles: [{ fill: { content: { solid: { color: [1.0, 1.0, 1.0] } } }, size: 7.0, range: [0, tb.text.length] }],
      });
      matTexts.push({ id: matId, type: "subtitle", content: contentJson, font_size: 7.0, alignment: 1 });
      textSegments.push({
        id: genUuid(),
        material_id: matId,
        target_timerange: { start: tb.start_us, duration: tb.duration_us },
        visible: true,
        clip: {
          alpha: 1.0,
          flip: { horizontal: false, vertical: false },
          rotation: 0.0,
          scale: { x: 1.0, y: 1.0 },
          transform: { x: 0.0, y: -0.72 },
        },
      });
    }
    tracks.push({ id: genUuid(), type: "text", flag: 0, attribute: 0, segments: textSegments });

    const sep = basePathStr.includes("\\") ? "\\" : "/";
    const draftFoldPath = basePathStr ? `${basePathStr.replace(/[\\/]+$/, "")}${sep}${draftName}` : draftName;

    const draftContent = {
      id: draftId,
      name: draftName,
      version: 360000,
      fps: 30.0,
      duration: totalUs,
      canvas_config: { width, height, ratio: "original" },
      materials: { videos: matVideos, audios: matAudios, texts: matTexts, effects: [], transitions: [], stickers: [] },
      tracks,
      platform: { os: "windows", app_source: "rong-studio-web" },
    };

    const draftMeta = {
      draft_id: draftId,
      draft_name: draftName,
      draft_fold_path: draftFoldPath,
      tm_draft_create: nowUs,
      tm_draft_modified: nowUs,
      tm_duration: totalUs,
      draft_materials: [],
    };
    return { draftContent, draftMeta, draftFoldPath };
  }

  async function writeFileToDir(dirHandle, filename, contentOrBlob) {
    const fh = await dirHandle.getFileHandle(filename, { create: true });
    const writable = await fh.createWritable();
    await writable.write(contentOrBlob);
    await writable.close();
  }

  async function dataUrlToBlob(dataUrl) {
    const resp = await fetch(dataUrl);
    return await resp.blob();
  }

  async function exportJianyingFromBrowser({ topic, ipProfile, settings, editor, aspectRatio, includeIpStickers }) {
    const rootHandle = await getSavedJianyingDirectory();
    const width = aspectRatio === "9:16" ? 1080 : 1920;
    const height = aspectRatio === "9:16" ? 1920 : 1080;
    const draftName = safeDraftFolderName(topic.title);
    const subtitleBlocks = scriptToSubtitleBlocks(topic.script);
    const totalUs = subtitleBlocks.reduce((acc, b) => acc + b.duration_us, 0) || 15_000_000;
    const srtText = buildSrtText(subtitleBlocks);

    const basePathStr = (
      editor === "capcut" ? settings.capcut_draft_dir : settings.jianying_draft_dir
    ) || "";
    const sep = basePathStr.includes("\\") ? "\\" : "/";
    const assetsAbsPrefix = basePathStr
      ? `${basePathStr.replace(/[\\/]+$/, "")}${sep}${draftName}${sep}rong_studio_assets${sep}`
      : `${draftName}/rong_studio_assets/`;

    // If user granted direct folder access (Chrome/Edge), write the REAL draft folder directly!
    if (rootHandle && (await ensureDirPermission(rootHandle))) {
      const draftDir = await rootHandle.getDirectoryHandle(draftName, { create: true });
      const assetsDir = await draftDir.getDirectoryHandle("rong_studio_assets", { create: true });

      const audioMats = [];
      const videoMats = [];
      let stickerCount = 0;

      // 1. Copy recorded/uploaded voiceover blob
      if (topic.voiceover_blob_id) {
        const rec = await getBlobRecord(topic.voiceover_blob_id);
        if (rec?.blob) {
          const fname = rec.filename || "voiceover.webm";
          await writeFileToDir(assetsDir, fname, rec.blob);
          audioMats.push({ name: fname, absPath: assetsAbsPrefix + fname, durationUs: totalUs });
        }
      }

      // 2. Copy shot recordings / images & IP stickers
      const shots = topic.shots || [];
      const perShotUs = Math.max(3_000_000, Math.floor(totalUs / Math.max(shots.length, 1)));
      const stickerMap = {};
      for (const s of ipProfile.stickers || []) stickerMap[s.id] = s.image || "";

      for (let i = 0; i < shots.length; i++) {
        const sh = shots[i];
        if (sh.blob_id) {
          const rec = await getBlobRecord(sh.blob_id);
          if (rec?.blob) {
            const fname = `shot_${i + 1}_${rec.filename || "clip.mp4"}`;
            await writeFileToDir(assetsDir, fname, rec.blob);
            const isImg = (rec.type || "").startsWith("image/") || /\.(png|jpe?g|webp)$/i.test(fname);
            videoMats.push({
              name: fname,
              absPath: assetsAbsPrefix + fname,
              type: isImg ? "photo" : "video",
              durationUs: perShotUs,
            });
          }
        } else if (sh.asset_file && sh.asset_file.startsWith("data:image/")) {
          const blob = await dataUrlToBlob(sh.asset_file);
          const fname = `shot_${i + 1}_ai.png`;
          await writeFileToDir(assetsDir, fname, blob);
          videoMats.push({ name: fname, absPath: assetsAbsPrefix + fname, type: "photo", durationUs: perShotUs });
        }

        if (includeIpStickers && sh.sticker && stickerMap[sh.sticker]?.startsWith("data:image/")) {
          const blob = await dataUrlToBlob(stickerMap[sh.sticker]);
          const fname = `ip_sticker_${i + 1}_${sh.sticker}.png`;
          await writeFileToDir(assetsDir, fname, blob);
          stickerCount++;
        }
      }

      const { draftContent, draftMeta, draftFoldPath } = buildJianyingDraftFiles({
        draftName,
        basePathStr,
        width,
        height,
        totalUs,
        videoMats,
        audioMats,
        textBlocks: subtitleBlocks,
      });

      await writeFileToDir(draftDir, "draft_content.json", JSON.stringify(draftContent, null, 2));
      await writeFileToDir(draftDir, "draft_meta_info.json", JSON.stringify(draftMeta, null, 2));
      await writeFileToDir(draftDir, "subtitles.srt", srtText);
      await writeFileToDir(
        draftDir,
        "rong_studio_manifest.json",
        JSON.stringify({ project: "Rong Studio V1 Pure-Web", draftName, editor, aspectRatio, topic }, null, 2)
      );

      return {
        wroteDirect: true,
        draft_name: draftName,
        draft_path: draftFoldPath,
        tracks_summary: {
          subtitles: subtitleBlocks.length,
          videos_or_images: videoMats.length,
          audios: audioMats.length,
          ip_stickers: stickerCount,
        },
        tip: "🎉 純網頁直接寫入你的本機剪映草稿資料夾成功！現在打開剪映專業版就能直接看到新草稿！",
      };
    }

    // Fallback when no folder is bound yet: download subtitles.srt + draft_content.json directly!
    const { draftContent } = buildJianyingDraftFiles({
      draftName,
      basePathStr,
      width,
      height,
      totalUs,
      videoMats: [],
      audioMats: [],
      textBlocks: subtitleBlocks,
    });
    const dl = (name, text, type) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type }));
      a.download = name;
      a.click();
    };
    dl(`${draftName}_subtitles.srt`, srtText, "text/plain;charset=utf-8");
    dl(`${draftName}_draft_content.json`, JSON.stringify(draftContent, null, 2), "application/json");
    return {
      wroteDirect: false,
      draft_name: draftName,
      draft_path: "（瀏覽器下載資料夾）",
      tracks_summary: { subtitles: subtitleBlocks.length, videos_or_images: 0, audios: 0, ip_stickers: 0 },
      tip: "已下載 subtitles.srt 與 draft_content.json！建議點左側「📂 授權剪映草稿夾」，下次點一下就會直接寫進剪映目錄。",
    };
  }

  async function removeOuterWhiteFromDataUrl(dataUrl) {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });
    const w = img.width;
    const h = img.height;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, w, h);
    floodRemoveOuterWhite(imgData, 246);
    ctx.putImageData(imgData, 0, 0);
    const bbox = findAlphaBBox(imgData) || { x: 0, y: 0, w, h };
    const side = Math.min(768, Math.round(Math.max(bbox.w, bbox.h) * 1.08)) || 512;
    const out = document.createElement("canvas");
    out.width = side;
    out.height = side;
    const octx = out.getContext("2d");
    const scale = (side * 0.92) / Math.max(bbox.w, bbox.h);
    const dw = bbox.w * scale;
    const dh = bbox.h * scale;
    octx.drawImage(canvas, bbox.x, bbox.y, bbox.w, bbox.h, (side - dw) / 2, (side - dh) / 2, dw, dh);
    return out.toDataURL("image/png");
  }

  function pcmBase64ToWavBlob(base64Str, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
    const bin = atob(base64Str);
    const pcmLen = bin.length;
    const buffer = new ArrayBuffer(44 + pcmLen);
    const view = new DataView(buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + pcmLen, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, (sampleRate * numChannels * bitsPerSample) / 8, true);
    view.setUint16(32, (numChannels * bitsPerSample) / 8, true);
    view.setUint16(34, bitsPerSample, true);
    writeStr(36, "data");
    view.setUint32(40, pcmLen, true);
    const bytes = new Uint8Array(buffer, 44);
    for (let i = 0; i < pcmLen; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([buffer], { type: "audio/wav" });
  }

  return {
    kvGet,
    kvSet,
    saveBlob,
    getBlobRecord,
    sliceStickerSheetBrowser,
    removeOuterWhiteFromDataUrl,
    pcmBase64ToWavBlob,
    supportsDirectoryPicker,
    pickJianyingDirectory,
    getSavedJianyingDirectory,
    exportJianyingFromBrowser,
  };
})();
