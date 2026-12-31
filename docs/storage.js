/* Rong Studio V1 — IndexedDB Storage, Transparent Slicer, WAV/TTS Helpers, Draft Archive & Jianying Exporter */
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
      tx.objectStore(STORE_BLOBS).put(
        { blob, filename: filename || id, type: blob.type || "application/octet-stream" },
        id
      );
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

  async function deleteBlob(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, "readwrite");
      tx.objectStore(STORE_BLOBS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // ==================== Transparent Background Removal & 6-Grid Auto-Slicer ====================
  function floodRemoveOuterWhite(imageData, whiteThresh = 246) {
    const { width: w, height: h, data } = imageData;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    function isBg(idx) {
      const o = idx * 4;
      if (data[o + 3] === 0) return true;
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

  async function sliceGridDataUrl(dataUrl, cols = 2, rows = 2, removeWhite = true) {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });
    const cw = Math.floor(img.width / cols);
    const ch = Math.floor(img.height / rows);
    const results = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cellCanvas = document.createElement("canvas");
        cellCanvas.width = cw;
        cellCanvas.height = ch;
        const cctx = cellCanvas.getContext("2d", { willReadFrequently: true });
        cctx.drawImage(img, c * cw, r * ch, cw, ch, 0, 0, cw, ch);

        const imgData = cctx.getImageData(0, 0, cw, ch);
        if (removeWhite) {
          floodRemoveOuterWhite(imgData, 244);
          cctx.putImageData(imgData, 0, 0);
        }

        const bbox = (removeWhite ? findAlphaBBox(imgData) : null) || { x: 0, y: 0, w: cw, h: ch };
        const side = 512;
        const out = document.createElement("canvas");
        out.width = side;
        out.height = side;
        const octx = out.getContext("2d");
        const scale = (side * 0.94) / Math.max(bbox.w, bbox.h);
        const dw = bbox.w * scale;
        const dh = bbox.h * scale;
        octx.drawImage(cellCanvas, bbox.x, bbox.y, bbox.w, bbox.h, (side - dw) / 2, (side - dh) / 2, dw, dh);
        results.push(out.toDataURL("image/png"));
      }
    }
    return results;
  }

  // ==================== WAV & Audio Helpers (for Gemini TTS & Voice Replication) ====================
  function encodeMonoInt16Wav(int16Samples, sampleRate = 24000) {
    const pcmLen = int16Samples.length * 2;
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
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, pcmLen, true);
    let offset = 44;
    for (let i = 0; i < int16Samples.length; i++) {
      view.setInt16(offset, int16Samples[i], true);
      offset += 2;
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  function pcmBase64ToWavBlob(base64Str, sampleRate = 24000) {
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
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, pcmLen, true);
    const bytes = new Uint8Array(buffer, 44);
    for (let i = 0; i < pcmLen; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([buffer], { type: "audio/wav" });
  }

  async function audioBlobToWav24kBase64(blob) {
    const arrBuf = await blob.arrayBuffer();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const decoded = await ctx.decodeAudioData(arrBuf.slice(0));
    await ctx.close();

    const targetRate = 24000;
    const frameCount = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offline = new OfflineAudioContext(1, frameCount, targetRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();
    const ch0 = rendered.getChannelData(0);
    const int16 = new Int16Array(ch0.length);
    for (let i = 0; i < ch0.length; i++) {
      const s = Math.max(-1, Math.min(1, ch0[i]));
      int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const wavBlob = encodeMonoInt16Wav(int16, targetRate);
    const wavBytes = new Uint8Array(await wavBlob.arrayBuffer());
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < wavBytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, wavBytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  async function concatAudioBlobsToWav(blobs, pauseMs = 220) {
    const targetRate = 24000;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const decodedList = [];
    for (const b of blobs) {
      const buf = await b.arrayBuffer();
      const dec = await ctx.decodeAudioData(buf.slice(0));
      decodedList.push(dec);
    }
    await ctx.close();

    const pauseFrames = Math.round((pauseMs / 1000) * targetRate);
    const chunks = [];
    let totalLen = 0;
    for (let idx = 0; idx < decodedList.length; idx++) {
      const dec = decodedList[idx];
      const frames = Math.max(1, Math.ceil(dec.duration * targetRate));
      const offline = new OfflineAudioContext(1, frames, targetRate);
      const src = offline.createBufferSource();
      src.buffer = dec;
      src.connect(offline.destination);
      src.start(0);
      const rendered = await offline.startRendering();
      const ch0 = rendered.getChannelData(0);
      chunks.push(ch0);
      totalLen += ch0.length;
      if (idx < decodedList.length - 1) totalLen += pauseFrames;
    }

    const int16 = new Int16Array(totalLen);
    let offset = 0;
    for (let idx = 0; idx < chunks.length; idx++) {
      const ch0 = chunks[idx];
      for (let i = 0; i < ch0.length; i++) {
        const s = Math.max(-1, Math.min(1, ch0[i]));
        int16[offset++] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      if (idx < chunks.length - 1) offset += pauseFrames;
    }
    return encodeMonoInt16Wav(int16, targetRate);
  }

  // ==================== Pure-JS Store ZIP Builder ====================
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildStoreZip(entries) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = enc.encode(entry.path.replace(/\\/g, "/"));
      const data = entry.bytes;
      const crc = crc32(data);
      const size = data.length;

      const lh = new ArrayBuffer(30);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localParts.push(new Uint8Array(lh), nameBytes, data);

      const ch = new ArrayBuffer(46);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      centralParts.push(new Uint8Array(ch), nameBytes);
      offset += 30 + nameBytes.length + size;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], { type: "application/zip" });
  }

  // ==================== Jianying / CapCut Draft Export (Strict Schema + Draft Archive) ====================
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

  function buildJianyingDraftFiles({ draftName, basePathStr, width, height, totalUs, videoMats, stickerMats = [], audioMats, textBlocks }) {
    const draftId = genUuid();
    const nowUs = Date.now() * 1000;
    const tracks = [];

    const matVideos = [];
    const matAudios = [];
    const matTexts = [];
    const matSpeeds = [];
    const matCanvases = [];
    const matSoundMappings = [];
    const metaMaterials = [];

    function makeExtraRefs(isVideo) {
      const speedId = genUuid();
      matSpeeds.push({ id: speedId, mode: 0, speed: 1.0, type: "speed", curve_speed: null });
      const soundMapId = genUuid();
      matSoundMappings.push({ id: soundMapId, audio_channel_mapping: 0, is_config_open: false, type: "" });
      const refs = [speedId, soundMapId];
      if (isVideo) {
        const canvasId = genUuid();
        matCanvases.push({ id: canvasId, type: "canvas_color", color: "#000000", album_image: "", blur: 0.0, image: "" });
        refs.push(canvasId);
      }
      return refs;
    }

    // Track 1: Main Video / Storyboard Images
    const videoSegments = [];
    let vCursor = 0;
    for (const vm of videoMats) {
      const matId = genUuid();
      const extraRefs = makeExtraRefs(true);
      matVideos.push({
        id: matId,
        type: vm.type,
        path: vm.absPath,
        material_name: vm.name,
        duration: vm.durationUs,
        width,
        height,
        has_audio: vm.type === "video",
        category_name: "local",
        check_flag: 63487,
        crop: { lower_left_x: 0, lower_left_y: 1, lower_right_x: 1, lower_right_y: 1, upper_left_x: 0, upper_left_y: 0, upper_right_x: 1, upper_right_y: 0 },
      });
      metaMaterials.push({
        create_time: Math.floor(Date.now() / 1000),
        duration: vm.durationUs,
        extra_info: vm.name,
        file_Path: vm.absPath,
        height,
        id: matId,
        import_time: Math.floor(Date.now() / 1000),
        metetype: vm.type,
        type: 0,
        width,
      });
      videoSegments.push({
        id: genUuid(),
        material_id: matId,
        extra_material_refs: extraRefs,
        source_timerange: { start: 0, duration: vm.durationUs },
        target_timerange: { start: vCursor, duration: vm.durationUs },
        speed: 1.0,
        volume: 1.0,
        render_index: 0,
        track_render_index: 0,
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

    // Track 2: Personal IP Overlay Stickers
    if (stickerMats.length) {
      const overlaySegments = [];
      for (const sm of stickerMats) {
        const matId = genUuid();
        const extraRefs = makeExtraRefs(true);
        matVideos.push({
          id: matId,
          type: "photo",
          path: sm.absPath,
          material_name: sm.name,
          duration: sm.durationUs,
          width: 512,
          height: 512,
          has_audio: false,
          category_name: "local",
          check_flag: 63487,
        });
        metaMaterials.push({
          create_time: Math.floor(Date.now() / 1000),
          duration: sm.durationUs,
          extra_info: sm.name,
          file_Path: sm.absPath,
          height: 512,
          id: matId,
          import_time: Math.floor(Date.now() / 1000),
          metetype: "photo",
          type: 0,
          width: 512,
        });
        overlaySegments.push({
          id: genUuid(),
          material_id: matId,
          extra_material_refs: extraRefs,
          source_timerange: { start: 0, duration: sm.durationUs },
          target_timerange: { start: sm.startUs, duration: sm.durationUs },
          speed: 1.0,
          volume: 0.0,
          render_index: 1,
          track_render_index: 1,
          visible: true,
          clip: {
            alpha: 1.0,
            flip: { horizontal: false, vertical: false },
            rotation: 0.0,
            scale: { x: 0.28, y: 0.28 },
            transform: { x: 0.62, y: -0.56 },
          },
        });
      }
      tracks.push({ id: genUuid(), type: "video", flag: 0, attribute: 0, segments: overlaySegments });
    }

    // Track 3: Audio
    const audioSegments = [];
    let aCursor = 0;
    for (const am of audioMats) {
      const matId = genUuid();
      const extraRefs = makeExtraRefs(false);
      matAudios.push({
        id: matId,
        type: "extract_music",
        path: am.absPath,
        name: am.name,
        duration: am.durationUs,
        category_name: "local",
        check_flag: 1,
      });
      audioSegments.push({
        id: genUuid(),
        material_id: matId,
        extra_material_refs: extraRefs,
        source_timerange: { start: 0, duration: am.durationUs },
        target_timerange: { start: aCursor, duration: am.durationUs },
        speed: 1.0,
        volume: 1.0,
        render_index: 0,
        visible: true,
      });
      aCursor += am.durationUs;
    }
    if (audioSegments.length) {
      tracks.push({ id: genUuid(), type: "audio", flag: 0, attribute: 0, segments: audioSegments });
    }

    // Track 4: Subtitles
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
        extra_material_refs: [],
        target_timerange: { start: tb.start_us, duration: tb.duration_us },
        render_index: 14000,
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
    const cleanRoot = basePathStr ? basePathStr.replace(/[\\/]+$/, "") : "";
    const draftFoldPath = cleanRoot ? `${cleanRoot}${sep}${draftName}` : draftName;

    const draftContent = {
      id: draftId,
      name: draftName,
      version: 360000,
      new_version: "110.0.0",
      fps: 30.0,
      duration: totalUs,
      canvas_config: { width, height, ratio: "original" },
      materials: {
        videos: matVideos,
        audios: matAudios,
        texts: matTexts,
        speeds: matSpeeds,
        canvases: matCanvases,
        sound_channel_mappings: matSoundMappings,
        effects: [],
        transitions: [],
        stickers: [],
      },
      tracks,
      platform: { os: "windows", app_source: "rong-studio-web" },
    };

    const draftMeta = {
      draft_id: draftId,
      draft_name: draftName,
      draft_fold_path: draftFoldPath,
      draft_root_path: cleanRoot,
      tm_draft_create: nowUs,
      tm_draft_modified: nowUs,
      tm_duration: totalUs,
      draft_materials: [{ type: 0, value: metaMaterials }],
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

  async function getAudioDurationUs(blob) {
    try {
      const url = URL.createObjectURL(blob);
      const dur = await new Promise((resolve) => {
        const a = new Audio();
        a.preload = "metadata";
        a.onloadedmetadata = () => resolve(Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 0);
        a.onerror = () => resolve(0);
        a.src = url;
      });
      URL.revokeObjectURL(url);
      return dur > 0 ? Math.round(dur * 1_000_000) : 0;
    } catch (_) {
      return 0;
    }
  }

  async function exportJianyingFromBrowser({ topic, ipProfile, settings, editor, aspectRatio, includeIpStickers }) {
    let rootHandle = await getSavedJianyingDirectory();
    if (!rootHandle && supportsDirectoryPicker()) {
      try {
        rootHandle = await pickJianyingDirectory();
      } catch (_) {
        rootHandle = null;
      }
    }

    const width = aspectRatio === "9:16" ? 1080 : 1920;
    const height = aspectRatio === "9:16" ? 1920 : 1080;
    const draftName = safeDraftFolderName(topic.title);
    const subtitleBlocks = scriptToSubtitleBlocks(topic.script);
    let totalUs = subtitleBlocks.reduce((acc, b) => acc + b.duration_us, 0) || 15_000_000;

    const basePathStr = (editor === "capcut" ? settings.capcut_draft_dir : settings.jianying_draft_dir) || "";
    const hasPlaceholderUser = basePathStr.includes("你的使用者名");
    const sep = basePathStr.includes("\\") ? "\\" : "/";
    const assetsAbsPrefix = basePathStr
      ? `${basePathStr.replace(/[\\/]+$/, "")}${sep}${draftName}${sep}rong_studio_assets${sep}`
      : `${draftName}/rong_studio_assets/`;

    const assetFiles = [];
    const audioMats = [];
    const videoMats = [];
    const stickerMats = [];

    // 1. Voiceover
    if (topic.voiceover_blob_id) {
      const rec = await getBlobRecord(topic.voiceover_blob_id);
      if (rec?.blob) {
        const realAudioUs = await getAudioDurationUs(rec.blob);
        if (realAudioUs > totalUs) totalUs = realAudioUs;
        const fname = rec.filename || "voiceover.wav";
        assetFiles.push({ name: fname, blob: rec.blob });
        audioMats.push({ name: fname, absPath: assetsAbsPrefix + fname, durationUs: realAudioUs || totalUs });
      }
    }

    // 2. Shots (video blobs, Remotion recorded animations, OR AI-generated images) + IP Stickers
    const shots = topic.shots || [];
    const perShotUs = Math.max(3_000_000, Math.floor(totalUs / Math.max(shots.length, 1)));
    const stickerMap = {};
    for (const s of ipProfile.stickers || []) stickerMap[s.id] = s.image || "";

    for (let i = 0; i < shots.length; i++) {
      const sh = shots[i];
      if (sh.blob_id) {
        const rec = await getBlobRecord(sh.blob_id);
        if (rec?.blob) {
          const fname = `shot_${i + 1}_${rec.filename || "clip.webm"}`;
          assetFiles.push({ name: fname, blob: rec.blob });
          const isImg = (rec.type || "").startsWith("image/") || /\.(png|jpe?g|webp)$/i.test(fname);
          videoMats.push({
            name: fname,
            absPath: assetsAbsPrefix + fname,
            type: isImg ? "photo" : "video",
            durationUs: perShotUs,
          });
        }
      } else if (typeof sh.asset_file === "string" && sh.asset_file.startsWith("data:image/")) {
        const blob = await dataUrlToBlob(sh.asset_file);
        const ext = blob.type.includes("jpeg") ? "jpg" : "png";
        const fname = `shot_${i + 1}_ai.${ext}`;
        assetFiles.push({ name: fname, blob });
        videoMats.push({ name: fname, absPath: assetsAbsPrefix + fname, type: "photo", durationUs: perShotUs });
      }

      if (includeIpStickers) {
        const chosenStickerImg =
          (sh.sticker && stickerMap[sh.sticker]) ||
          ipProfile.reference_image ||
          "";
        if (typeof chosenStickerImg === "string" && chosenStickerImg.startsWith("data:image/")) {
          const blob = await dataUrlToBlob(chosenStickerImg);
          const fname = `ip_sticker_${i + 1}_${sh.sticker || "master"}.png`;
          assetFiles.push({ name: fname, blob });
          stickerMats.push({
            name: fname,
            absPath: assetsAbsPrefix + fname,
            startUs: i * perShotUs,
            durationUs: perShotUs,
          });
        }
      }
    }

    if (typeof topic.cover_file === "string" && topic.cover_file.startsWith("data:image/")) {
      const cBlob = await dataUrlToBlob(topic.cover_file);
      assetFiles.push({ name: "cover_image.png", blob: cBlob });
    }

    const srtText = buildSrtText(subtitleBlocks);
    const { draftContent, draftMeta, draftFoldPath } = buildJianyingDraftFiles({
      draftName,
      basePathStr,
      width,
      height,
      totalUs,
      videoMats,
      stickerMats,
      audioMats,
      textBlocks: subtitleBlocks,
    });
    const draftContentStr = JSON.stringify(draftContent, null, 2);
    const draftMetaStr = JSON.stringify(draftMeta, null, 2);
    const readmeTxt =
      `Rong Studio 剪映草稿匯入說明\n` +
      `============================\n` +
      `草稿名稱：${draftName}\n` +
      `包含素材：畫面 ${videoMats.length} 段 / 透明IP貼紙 ${stickerMats.length} 張 / 配音 ${audioMats.length} 段 / 字幕 ${subtitleBlocks.length} 句\n\n` +
      `1. 如果剪映 5.9 及以下版本：確保系統設定中的草稿路徑已換成真實 Windows 使用者名稱，重啟剪映即可直接看到草稿。\n` +
      `2. 如果剪映 6.0+ 新版加密了草稿檔導致無法直接識別 JSON：只需在剪映新建空白草稿，將本資料夾內的「rong_studio_assets」全部素材＋「subtitles.srt」直接全選拖進剪映時間軸即可 10 秒完成！\n`;

    const summary = {
      subtitles: subtitleBlocks.length,
      videos_or_images: videoMats.length,
      audios: audioMats.length,
      ip_stickers: stickerMats.length,
    };

    // Always build the complete portable ZIP and save it into IndexedDB Drafts Archive!
    const enc = new TextEncoder();
    const zipEntries = [
      { path: `${draftName}/draft_content.json`, bytes: enc.encode(draftContentStr) },
      { path: `${draftName}/draft_meta_info.json`, bytes: enc.encode(draftMetaStr) },
      { path: `${draftName}/subtitles.srt`, bytes: enc.encode(srtText) },
      { path: `${draftName}/README_匯入剪映說明.txt`, bytes: enc.encode(readmeTxt) },
    ];
    for (const af of assetFiles) {
      const buf = await af.blob.arrayBuffer();
      zipEntries.push({ path: `${draftName}/rong_studio_assets/${af.name}`, bytes: new Uint8Array(buf) });
    }
    const zipBlob = buildStoreZip(zipEntries);
    const archiveBlobId = `draft_zip_${Date.now()}`;
    await saveBlob(archiveBlobId, zipBlob, `${draftName}_剪映完整草稿包.zip`);

    let wroteDirect = false;
    if (rootHandle && (await ensureDirPermission(rootHandle))) {
      const draftDir = await rootHandle.getDirectoryHandle(draftName, { create: true });
      const assetsDir = await draftDir.getDirectoryHandle("rong_studio_assets", { create: true });
      for (const af of assetFiles) {
        await writeFileToDir(assetsDir, af.name, af.blob);
      }
      await writeFileToDir(draftDir, "draft_content.json", draftContentStr);
      await writeFileToDir(draftDir, "draft_meta_info.json", draftMetaStr);
      await writeFileToDir(draftDir, "subtitles.srt", srtText);
      await writeFileToDir(draftDir, "README_匯入剪映說明.txt", readmeTxt);
      wroteDirect = true;
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(zipBlob);
      a.download = `${draftName}_剪映完整草稿包.zip`;
      a.click();
    }

    const pathWarning = hasPlaceholderUser
      ? " ⚠️ 注意：你設定頁的剪映路徑還寫著「你的使用者名」，建議改成真實使用者名稱，否則剪映 JSON 找不到素材（或直接把 rong_studio_assets 拖進剪映）。"
      : "";

    return {
      wroteDirect,
      archive_blob_id: archiveBlobId,
      draft_name: draftName,
      draft_path: wroteDirect ? draftFoldPath : `${draftName}_剪映完整草稿包.zip`,
      tracks_summary: summary,
      created_at: new Date().toLocaleString(),
      editor,
      aspect_ratio: aspectRatio,
      topic_id: topic.id,
      topic_title: topic.title,
      tip:
        (wroteDirect
          ? "🎉 已直接寫入本機草稿夾並自動備份進「📦 我的草稿存放箱」！"
          : "📦 已下載完整草稿包 (.zip) 並自動備份進「📦 我的草稿存放箱」！") + pathWarning,
    };
  }

  return {
    kvGet,
    kvSet,
    saveBlob,
    getBlobRecord,
    deleteBlob,
    sliceStickerSheetBrowser,
    sliceGridDataUrl,
    removeOuterWhiteFromDataUrl,
    pcmBase64ToWavBlob,
    audioBlobToWav24kBase64,
    concatAudioBlobsToWav,
    supportsDirectoryPicker,
    pickJianyingDirectory,
    getSavedJianyingDirectory,
    exportJianyingFromBrowser,
  };
})();
