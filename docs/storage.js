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

  // Minimal pure-JS Store ZIP builder (zero dependencies, handles binary images/audio + UTF-8 filenames)
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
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
    // entries: [{ path: string, bytes: Uint8Array }]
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
      lv.setUint16(6, 0x0800, true); // UTF-8 flag
      lv.setUint16(8, 0, true); // STORE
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

  function buildJianyingDraftFiles({ draftName, basePathStr, width, height, totalUs, videoMats, stickerMats = [], audioMats, textBlocks }) {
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

    // 2nd Video Overlay Track: Personal IP Transparent PNG Stickers in bottom-right corner
    if (stickerMats.length) {
      const overlaySegments = [];
      for (const sm of stickerMats) {
        const matId = genUuid();
        matVideos.push({
          id: matId,
          type: "photo",
          path: sm.absPath,
          material_name: sm.name,
          duration: sm.durationUs,
          width: 512,
          height: 512,
          has_audio: false,
        });
        overlaySegments.push({
          id: genUuid(),
          material_id: matId,
          source_timerange: { start: 0, duration: sm.durationUs },
          target_timerange: { start: sm.startUs, duration: sm.durationUs },
          speed: 1.0,
          volume: 0.0,
          visible: true,
          clip: {
            alpha: 1.0,
            flip: { horizontal: false, vertical: false },
            rotation: 0.0,
            scale: { x: 0.28, y: 0.28 },
            transform: { x: 0.65, y: -0.58 },
          },
        });
      }
      tracks.push({ id: genUuid(), type: "video", flag: 0, attribute: 0, segments: overlaySegments });
    }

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

  async function getAudioDurationUs(blob) {
    try {
      const url = URL.createObjectURL(blob);
      const dur = await new Promise((resolve) => {
        const a = new Audio();
        a.preload = "metadata";
        a.onloadedmetadata = () => {
          const d = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 0;
          resolve(d);
        };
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
    // If no folder is bound yet in Chrome/Edge, prompt immediately so the user can directly write into JianyingPro Drafts!
    if (!rootHandle && supportsDirectoryPicker()) {
      try {
        rootHandle = await pickJianyingDirectory();
      } catch (_) {
        rootHandle = null; // User cancelled picker -> cleanly fall back to full ZIP download with all assets!
      }
    }

    const width = aspectRatio === "9:16" ? 1080 : 1920;
    const height = aspectRatio === "9:16" ? 1920 : 1080;
    const draftName = safeDraftFolderName(topic.title);
    const subtitleBlocks = scriptToSubtitleBlocks(topic.script);
    let totalUs = subtitleBlocks.reduce((acc, b) => acc + b.duration_us, 0) || 15_000_000;

    const basePathStr = (
      editor === "capcut" ? settings.capcut_draft_dir : settings.jianying_draft_dir
    ) || "";
    const sep = basePathStr.includes("\\") ? "\\" : "/";
    const assetsAbsPrefix = basePathStr
      ? `${basePathStr.replace(/[\\/]+$/, "")}${sep}${draftName}${sep}rong_studio_assets${sep}`
      : `${draftName}/rong_studio_assets/`;

    // Always collect ALL real assets (voiceover, all B shots, cover, transparent IP stickers) for BOTH direct write AND ZIP export!
    const assetFiles = []; // [{ name, blob }]
    const audioMats = [];
    const videoMats = [];
    const stickerMats = [];

    // 1. Collect recorded/uploaded/TTS voiceover blob
    if (topic.voiceover_blob_id) {
      const rec = await getBlobRecord(topic.voiceover_blob_id);
      if (rec?.blob) {
        const realAudioUs = await getAudioDurationUs(rec.blob);
        if (realAudioUs > totalUs) totalUs = realAudioUs;
        const fname = rec.filename || "voiceover.webm";
        assetFiles.push({ name: fname, blob: rec.blob });
        audioMats.push({ name: fname, absPath: assetsAbsPrefix + fname, durationUs: realAudioUs || totalUs });
      }
    }

    // 2. Collect all B-section storyboard shots (videos OR AI generated images) + matching IP stickers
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
        videoMats.push({
          name: fname,
          absPath: assetsAbsPrefix + fname,
          type: "photo",
          durationUs: perShotUs,
        });
      }

      if (includeIpStickers && sh.sticker && typeof stickerMap[sh.sticker] === "string" && stickerMap[sh.sticker].startsWith("data:image/")) {
        const blob = await dataUrlToBlob(stickerMap[sh.sticker]);
        const fname = `ip_sticker_${i + 1}_${sh.sticker}.png`;
        assetFiles.push({ name: fname, blob });
        stickerMats.push({
          name: fname,
          absPath: assetsAbsPrefix + fname,
          startUs: i * perShotUs,
          durationUs: perShotUs,
        });
      }
    }

    // 3. Also include cover image in assets folder if generated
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
    const manifestStr = JSON.stringify(
      {
        project: "Rong Studio V1",
        draftName,
        editor,
        aspectRatio,
        title: topic.title,
        cover_text: topic.cover_text,
        tracks_summary: {
          subtitles: subtitleBlocks.length,
          videos_or_images: videoMats.length,
          audios: audioMats.length,
          ip_stickers: stickerMats.length,
        },
      },
      null,
      2
    );

    const summary = {
      subtitles: subtitleBlocks.length,
      videos_or_images: videoMats.length,
      audios: audioMats.length,
      ip_stickers: stickerMats.length,
    };

    // Path A: Write directly into the user's authorized JianyingPro Drafts folder!
    if (rootHandle && (await ensureDirPermission(rootHandle))) {
      const draftDir = await rootHandle.getDirectoryHandle(draftName, { create: true });
      const assetsDir = await draftDir.getDirectoryHandle("rong_studio_assets", { create: true });

      for (const af of assetFiles) {
        await writeFileToDir(assetsDir, af.name, af.blob);
      }
      await writeFileToDir(draftDir, "draft_content.json", draftContentStr);
      await writeFileToDir(draftDir, "draft_meta_info.json", draftMetaStr);
      await writeFileToDir(draftDir, "subtitles.srt", srtText);
      await writeFileToDir(draftDir, "rong_studio_manifest.json", manifestStr);

      return {
        wroteDirect: true,
        draft_name: draftName,
        draft_path: draftFoldPath,
        tracks_summary: summary,
        tip: "🎉 已將全部畫面分鏡、配音、透明IP貼紙與字幕直接寫入本機剪映草稿資料夾！現在打開剪映就能看到新草稿！",
      };
    }

    // Path B: Download ONE complete .zip containing ALL shots, audio, stickers, draft JSON & SRT!
    const enc = new TextEncoder();
    const zipEntries = [
      { path: `${draftName}/draft_content.json`, bytes: enc.encode(draftContentStr) },
      { path: `${draftName}/draft_meta_info.json`, bytes: enc.encode(draftMetaStr) },
      { path: `${draftName}/subtitles.srt`, bytes: enc.encode(srtText) },
      { path: `${draftName}/rong_studio_manifest.json`, bytes: enc.encode(manifestStr) },
    ];
    for (const af of assetFiles) {
      const buf = await af.blob.arrayBuffer();
      zipEntries.push({ path: `${draftName}/rong_studio_assets/${af.name}`, bytes: new Uint8Array(buf) });
    }
    const zipBlob = buildStoreZip(zipEntries);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(zipBlob);
    a.download = `${draftName}_剪映完整草稿包.zip`;
    a.click();

    return {
      wroteDirect: false,
      draft_name: draftName,
      draft_path: `${draftName}_剪映完整草稿包.zip（解壓丟進剪映草稿資料夾即可）`,
      tracks_summary: summary,
      tip: "📦 已打包下載完整 .zip 草稿包（含全部畫面圖、配音、IP貼紙、字幕與剪映工程檔）！下次授權剪映資料夾可免解壓直接寫入。",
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
