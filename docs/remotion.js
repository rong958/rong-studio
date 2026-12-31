/* Rong Studio V1 — Remotion Combo Motion Engine
 * - Illustrated Flow Cards (RAG-style) with Nano Banana 2x2 art + vector fallbacks
 * - 4 distinct Motion Choreography styles: camera_tour, flow_cascade, spotlight, flip_reveal
 * - AI Custom Motion Engine (sandboxed Canvas 2D renderer with validation & auto-repair)
 * - 60fps live preview + WebM recorder + Remotion .tsx exporter
 */
window.RongRemotion = (() => {
  const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  const easeInOutCubic = (t) => {
    const x = Math.max(0, Math.min(1, t));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const easeOutBack = (t) => {
    const x = Math.max(0, Math.min(1, t));
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  const DEFAULT_THEME = {
    name: "🧊 日系藍紫科普風",
    bg_start: "#cfe9f7",
    bg_end: "#e5d8f8",
    card_bg: "#ffffff",
    card_border: "#93c5fd",
    accent: "#4a78c2",
    highlight: "#7c5cbf",
    text_primary: "#1e294b",
    text_muted: "#475569",
    grid_style: "circuit", // "circuit" | "tech_grid" | "dots" | "clean"
    corner_radius: 20,
  };

  const imgCache = new Map();
  let lastCustomSource = "";
  let lastCustomFn = null;
  let lastCustomErr = null;

  function resolveTheme(cfg) {
    const t = cfg?.theme && typeof cfg.theme === "object" ? cfg.theme : {};
    return { ...DEFAULT_THEME, ...t };
  }

  function hexToRgba(hex, alpha = 1) {
    const raw = String(hex || "").trim().replace(/^#/, "");
    let full = raw;
    if (/^[0-9a-fA-F]{3}$/.test(raw)) {
      full = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(full)) {
      return `rgba(74, 120, 194, ${alpha})`;
    }
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth) {
    const chars = Array.from(String(text || ""));
    const lines = [];
    let cur = "";
    for (const ch of chars) {
      if (ch === "\n") {
        lines.push(cur);
        cur = "";
        continue;
      }
      const test = cur + ch;
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = ch;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  async function preloadImages(items = []) {
    const tasks = [];
    for (const it of items || []) {
      const src = it?.image;
      if (!src || typeof src !== "string" || imgCache.has(src)) continue;
      tasks.push(
        new Promise((resolve) => {
          const el = new Image();
          el.onload = () => {
            imgCache.set(src, el);
            resolve(true);
          };
          el.onerror = () => resolve(false);
          el.src = src;
        })
      );
    }
    if (tasks.length) await Promise.all(tasks);
  }

  function drawImageFit(ctx, img, x, y, w, h) {
    if (!img || !img.width || !img.height) return;
    const scale = Math.min(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function drawSparkle(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBackground(ctx, W, H, theme) {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.bg_start || "#cfe9f7");
    grad.addColorStop(1, theme.bg_end || "#e5d8f8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const step = Math.round(Math.min(W, H) / 14);
    const gridStyle = theme.grid_style || "circuit";

    if (gridStyle === "circuit") {
      ctx.save();
      ctx.strokeStyle = hexToRgba(theme.accent, 0.14);
      ctx.fillStyle = hexToRgba(theme.accent, 0.2);
      ctx.lineWidth = 2;
      const traces = [
        [[0, H * 0.22], [W * 0.08, H * 0.22], [W * 0.12, H * 0.17], [W * 0.18, H * 0.17]],
        [[0, H * 0.78], [W * 0.07, H * 0.78], [W * 0.11, H * 0.84]],
        [[W, H * 0.2], [W * 0.91, H * 0.2], [W * 0.87, H * 0.25], [W * 0.81, H * 0.25]],
        [[W, H * 0.76], [W * 0.92, H * 0.76], [W * 0.88, H * 0.7], [W * 0.84, H * 0.7]],
      ];
      for (const pts of traces) {
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.stroke();
        const end = pts[pts.length - 1];
        ctx.beginPath();
        ctx.arc(end[0], end[1], 4, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSparkle(ctx, W * 0.93, H * 0.88, Math.min(W, H) * 0.045, hexToRgba("#ffffff", 0.75));
      drawSparkle(ctx, W * 0.07, H * 0.12, Math.min(W, H) * 0.032, hexToRgba(theme.highlight, 0.3));
      drawSparkle(ctx, W * 0.86, H * 0.1, Math.min(W, H) * 0.025, hexToRgba(theme.accent, 0.28));
      ctx.restore();
    } else if (gridStyle === "tech_grid") {
      ctx.strokeStyle = hexToRgba(theme.text_muted, 0.14);
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    } else if (gridStyle === "dots") {
      ctx.fillStyle = hexToRgba(theme.text_muted, 0.22);
      for (let x = Math.round(step / 2); x < W; x += step) {
        for (let y = Math.round(step / 2); y < H; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const rad = ctx.createRadialGradient(W * 0.8, H * 0.18, 10, W * 0.8, H * 0.18, Math.max(W, H) * 0.55);
    rad.addColorStop(0, hexToRgba(theme.accent, 0.16));
    rad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);
  }

  function drawFlowArrow(ctx, x1, y1, x2, y2, theme, t = 1, progress = 0) {
    const rev = Math.max(0, Math.min(1, t));
    if (rev <= 0.02) return;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 6) return;
    const ang = Math.atan2(dy, dx);
    const drawLen = len * easeOutCubic(rev);

    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(ang);

    const grad = ctx.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, theme.accent);
    grad.addColorStop(1, theme.highlight);

    const head = Math.min(14, Math.max(9, len * 0.38));
    const shaftH = Math.min(10, Math.max(6, head * 0.65));
    const bodyEnd = Math.max(2, drawLen - head);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -shaftH / 2);
    ctx.lineTo(bodyEnd, -shaftH / 2);
    ctx.lineTo(bodyEnd, -head * 0.8);
    ctx.lineTo(drawLen, 0);
    ctx.lineTo(bodyEnd, head * 0.8);
    ctx.lineTo(bodyEnd, shaftH / 2);
    ctx.lineTo(0, shaftH / 2);
    ctx.closePath();
    ctx.fill();

    if (rev >= 0.78) {
      const pulse = (progress * 2.4) % 1;
      const px = pulse * Math.max(4, drawLen - 4);
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.arc(px, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Stylized vector fallback art for flow cards before AI images are generated
  function drawVectorStepIcon(ctx, idx, cx, cy, size, theme, progress) {
    const bob = Math.sin(progress * Math.PI * 4 + idx * 1.1) * 4;
    const y = cy + bob;
    const s = size;
    ctx.save();
    ctx.translate(cx, y);

    const halo = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 0.8);
    halo.addColorStop(0, hexToRgba(idx % 2 === 0 ? theme.accent : theme.highlight, 0.24));
    halo.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.8, 0, Math.PI * 2);
    ctx.fill();

    const kind = idx % 4;
    if (kind === 0) {
      // Glowing 3D cube + speech bubble "?"
      const c = s * 0.42;
      ctx.lineJoin = "round";
      ctx.fillStyle = hexToRgba(theme.accent, 0.88);
      ctx.beginPath();
      ctx.moveTo(0, -c);
      ctx.lineTo(c, -c * 0.42);
      ctx.lineTo(0, c * 0.16);
      ctx.lineTo(-c, -c * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hexToRgba(theme.highlight, 0.9);
      ctx.beginPath();
      ctx.moveTo(0, c * 0.16);
      ctx.lineTo(c, -c * 0.42);
      ctx.lineTo(c, c * 0.58);
      ctx.lineTo(0, c * 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hexToRgba(theme.accent, 0.6);
      ctx.beginPath();
      ctx.moveTo(0, c * 0.16);
      ctx.lineTo(-c, -c * 0.42);
      ctx.lineTo(-c, c * 0.58);
      ctx.lineTo(0, c * 1.1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2.5;
      roundRect(ctx, -s * 0.16, -s * 0.82, s * 0.42, s * 0.34, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = theme.text_primary;
      ctx.font = `900 ${Math.round(s * 0.24)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("?", s * 0.05, -s * 0.57);
    } else if (kind === 1) {
      // Vector DB stack + orbiting magnifying glass
      for (let k = 2; k >= 0; k--) {
        const dy = (k - 1) * s * 0.28;
        ctx.fillStyle = k === 0 ? theme.accent : hexToRgba(theme.accent, 0.72 - k * 0.12);
        roundRect(ctx, -s * 0.46, dy - s * 0.14, s * 0.92, s * 0.3, s * 0.14);
        ctx.fill();
        ctx.fillStyle = "#dbeafe";
        ctx.beginPath();
        ctx.ellipse(0, dy - s * 0.06, s * 0.46, s * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const ox = Math.cos(progress * Math.PI * 2) * 5;
      const oy = Math.sin(progress * Math.PI * 2) * 5;
      ctx.strokeStyle = theme.highlight;
      ctx.lineWidth = 5;
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      ctx.beginPath();
      ctx.arc(s * 0.28 + ox, s * 0.16 + oy, s * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.45 + ox, s * 0.33 + oy);
      ctx.lineTo(s * 0.66 + ox, s * 0.54 + oy);
      ctx.stroke();
    } else if (kind === 2) {
      // Cute AI robot head + floating doc
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.44);
      ctx.lineTo(0, -s * 0.68);
      ctx.stroke();
      ctx.fillStyle = theme.highlight;
      ctx.beginPath();
      ctx.arc(0, -s * 0.72, s * 0.09, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e0f2fe";
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 3;
      roundRect(ctx, -s * 0.44, -s * 0.42, s * 0.88, s * 0.66, s * 0.22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1e293b";
      roundRect(ctx, -s * 0.3, -s * 0.26, s * 0.6, s * 0.34, s * 0.12);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(-s * 0.12, -s * 0.09, s * 0.07, 0, Math.PI * 2);
      ctx.arc(s * 0.12, -s * 0.09, s * 0.07, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = theme.highlight;
      ctx.lineWidth = 2;
      roundRect(ctx, -s * 0.58, s * 0.26, s * 0.52, s * 0.38, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = theme.highlight;
      ctx.fillRect(-s * 0.48, s * 0.36, s * 0.32, 4);
      ctx.fillRect(-s * 0.48, s * 0.46, s * 0.22, 4);
    } else {
      // Monitor screen + glowing lightbulb
      ctx.fillStyle = theme.text_primary;
      roundRect(ctx, -s * 0.48, -s * 0.16, s * 0.96, s * 0.64, 10);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      roundRect(ctx, -s * 0.4, -s * 0.08, s * 0.8, s * 0.48, 6);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.fillRect(-s * 0.28, s * 0.05, s * 0.48, 6);
      ctx.fillStyle = theme.highlight;
      ctx.fillRect(-s * 0.28, s * 0.18, s * 0.56, 6);
      ctx.fillStyle = "#10b981";
      ctx.fillRect(-s * 0.28, s * 0.3, s * 0.34, 6);
      ctx.fillStyle = theme.text_primary;
      ctx.fillRect(-s * 0.14, s * 0.48, s * 0.28, s * 0.12);

      const pulse = 1 + Math.sin(progress * Math.PI * 6) * 0.08;
      ctx.save();
      ctx.translate(0, -s * 0.5);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function computeCameraTour(cards, W, H, progress, isPortrait) {
    const count = cards.length;
    if (!count) return { x: W / 2, y: H / 2, scale: 1, activeIdx: -1 };
    if (progress < 0.1) return { x: W / 2, y: H / 2, scale: 1, activeIdx: -1 };
    if (progress >= 0.84) {
      const k = easeInOutCubic((progress - 0.84) / 0.16);
      const last = cards[count - 1];
      const lcx = last.x + last.w / 2;
      const lcy = last.y + last.h / 2;
      const z = isPortrait ? 1.5 : 1.72;
      return {
        x: lcx + (W / 2 - lcx) * k,
        y: lcy + (H / 2 - lcy) * k,
        scale: z + (1 - z) * k,
        activeIdx: -1,
      };
    }
    const tourP = (progress - 0.1) / 0.74;
    const seg = 1 / count;
    const idx = Math.min(count - 1, Math.floor(tourP / seg));
    const localT = (tourP - idx * seg) / seg;
    const z = isPortrait ? 1.5 : 1.72;
    const cur = cards[idx];
    const cx = cur.x + cur.w / 2;
    const cy = cur.y + cur.h / 2;

    if (localT < 0.34) {
      const k = easeInOutCubic(localT / 0.34);
      const prev = idx === 0 ? { x: W / 2, y: H / 2, s: 1 } : { x: cards[idx - 1].x + cards[idx - 1].w / 2, y: cards[idx - 1].y + cards[idx - 1].h / 2, s: z };
      return {
        x: prev.x + (cx - prev.x) * k,
        y: prev.y + (cy - prev.y) * k,
        scale: prev.s + (z - prev.s) * k,
        activeIdx: idx,
      };
    }
    return { x: cx, y: cy, scale: z, activeIdx: idx };
  }

  function computeMotionState(motionStyle, i, count, progress) {
    if (motionStyle === "camera_tour") {
      const activeIdx = progress < 0.1 || progress >= 0.84 ? -1 : Math.min(count - 1, Math.floor(((progress - 0.1) / 0.74) * count));
      return {
        alpha: 1,
        scaleX: 1,
        scaleY: 1,
        liftY: 0,
        flippedBack: false,
        highlighted: activeIdx === i,
        arrowT: progress < 0.1 ? 0.2 : activeIdx >= i ? 1 : 0.15,
      };
    }
    if (motionStyle === "spotlight") {
      const enter = easeOutCubic(progress / 0.16);
      if (progress < 0.16) {
        return { alpha: enter, scaleX: 0.94 + 0.06 * enter, scaleY: 0.94 + 0.06 * enter, liftY: (1 - enter) * 18, flippedBack: false, highlighted: false, arrowT: enter };
      }
      if (progress >= 0.88) {
        return { alpha: 1, scaleX: 1, scaleY: 1, liftY: 0, flippedBack: false, highlighted: false, arrowT: 1 };
      }
      const sweep = ((progress - 0.16) / 0.72) * count;
      const activeIdx = Math.min(count - 1, Math.floor(sweep));
      const isAct = activeIdx === i;
      return {
        alpha: isAct ? 1 : 0.44,
        scaleX: isAct ? 1.06 : 0.96,
        scaleY: isAct ? 1.06 : 0.96,
        liftY: isAct ? -6 : 0,
        flippedBack: false,
        highlighted: isAct,
        arrowT: activeIdx >= i ? 1 : 0.2,
      };
    }
    if (motionStyle === "flip_reveal") {
      const start = 0.08 + i * 0.17;
      const t = Math.max(0, Math.min(1, (progress - start) / 0.26));
      if (t <= 0) return { alpha: 0, scaleX: 0.1, scaleY: 1, liftY: 0, flippedBack: true, highlighted: false, arrowT: 0 };
      const cos = Math.cos((1 - easeOutCubic(t)) * Math.PI);
      return {
        alpha: Math.min(1, t * 4),
        scaleX: Math.max(0.05, Math.abs(cos)),
        scaleY: 1,
        liftY: 0,
        flippedBack: cos < 0,
        highlighted: t > 0.75 && t < 1,
        arrowT: Math.max(0, Math.min(1, (progress - (start + 0.14)) / 0.18)),
      };
    }
    // default: flow_cascade
    const start = 0.08 + i * 0.16;
    const t = easeOutBack((progress - start) / 0.24);
    const arrowT = Math.max(0, Math.min(1, (progress - (start + 0.12)) / 0.18));
    return {
      alpha: Math.max(0, Math.min(1, t * 1.4)),
      scaleX: 0.85 + 0.15 * Math.max(0, t),
      scaleY: 0.85 + 0.15 * Math.max(0, t),
      liftY: (1 - Math.min(1, t)) * 34,
      flippedBack: false,
      highlighted: i === count - 1 && progress > 0.7,
      arrowT,
    };
  }

  function renderFlowCards(ctx, W, H, cfg, theme, progress) {
    const isPortrait = H > W;
    const motionStyle = cfg.motionStyle || "camera_tour";
    const radius = Math.max(8, Math.min(30, Number(theme.corner_radius || 20)));
    const items = (cfg.items || []).slice(0, 4);
    const count = items.length || 4;
    const padX = Math.round(W * (isPortrait ? 0.065 : 0.045));
    const titleTop = Math.round(H * 0.06);
    const headerH = Math.round(H * (isPortrait ? 0.12 : 0.17));
    const footerH = cfg.footer ? Math.round(H * 0.11) : Math.round(H * 0.05);
    const areaTop = headerH + 8;
    const areaH = H - areaTop - footerH - 12;
    const areaW = W - padX * 2;

    const cards = [];
    if (!isPortrait) {
      const gap = count >= 4 ? 26 : 34;
      const cardW = (areaW - gap * (count - 1)) / count;
      const cardH = Math.min(areaH, 340);
      const y = areaTop + (areaH - cardH) / 2;
      for (let i = 0; i < count; i++) {
        cards.push({ x: padX + i * (cardW + gap), y, w: cardW, h: cardH });
      }
    } else if (count === 4) {
      const gapX = 28;
      const gapY = 44;
      const cardW = (areaW - gapX) / 2;
      const cardH = Math.min((areaH - gapY) / 2, 310);
      const startY = areaTop + (areaH - (cardH * 2 + gapY)) / 2;
      cards.push({ x: padX, y: startY, w: cardW, h: cardH });
      cards.push({ x: padX + cardW + gapX, y: startY, w: cardW, h: cardH });
      cards.push({ x: padX, y: startY + cardH + gapY, w: cardW, h: cardH });
      cards.push({ x: padX + cardW + gapX, y: startY + cardH + gapY, w: cardW, h: cardH });
    } else {
      const gap = 36;
      const cardH = Math.min((areaH - gap * (count - 1)) / count, 220);
      const startY = areaTop + (areaH - (cardH * count + gap * (count - 1))) / 2;
      for (let i = 0; i < count; i++) {
        cards.push({ x: padX, y: startY + i * (cardH + gap), w: areaW, h: cardH });
      }
    }

    const cam = motionStyle === "camera_tour" ? computeCameraTour(cards, W, H, progress, isPortrait) : null;

    ctx.save();
    if (cam) {
      ctx.translate(W / 2, H / 2);
      ctx.scale(cam.scale, cam.scale);
      ctx.translate(-cam.x, -cam.y);
    }

    // Header Title (inside world space during zoom so it feels like a real infographic camera!)
    const titleAlpha = motionStyle === "camera_tour" ? 1 : easeOutCubic(progress / 0.14);
    ctx.save();
    ctx.globalAlpha = titleAlpha;
    ctx.textAlign = "center";
    if (cfg.badge) {
      ctx.font = `700 ${isPortrait ? 13 : 13}px 'Segoe UI', 'Microsoft JhengHei', sans-serif`;
      const bw = Math.min(W - padX * 2, ctx.measureText(cfg.badge).width + 26);
      ctx.fillStyle = hexToRgba(theme.accent, 0.14);
      roundRect(ctx, W / 2 - bw / 2, titleTop - 10, bw, 24, 12);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.fillText(cfg.badge, W / 2, titleTop + 7);
    }
    ctx.fillStyle = theme.text_primary;
    ctx.font = `900 ${isPortrait ? 30 : 38}px 'Segoe UI', 'Microsoft JhengHei', sans-serif`;
    ctx.fillText(cfg.title || "RAG 的運作流程", W / 2, titleTop + (cfg.badge ? 48 : 34));
    ctx.restore();

    // Draw connecting arrows
    for (let i = 0; i < cards.length - 1; i++) {
      const a = cards[i];
      const b = cards[i + 1];
      const ms = computeMotionState(motionStyle, i + 1, count, progress);
      if (!isPortrait) {
        drawFlowArrow(ctx, a.x + a.w + 3, a.y + a.h * 0.45, b.x - 3, b.y + b.h * 0.45, theme, ms.arrowT, progress);
      } else if (count === 4) {
        if (i === 0) drawFlowArrow(ctx, a.x + a.w + 3, a.y + a.h * 0.45, b.x - 3, b.y + b.h * 0.45, theme, ms.arrowT, progress);
        if (i === 1) drawFlowArrow(ctx, a.x + a.w * 0.5, a.y + a.h + 4, b.x + b.w * 0.5, b.y - 4, theme, ms.arrowT, progress);
        if (i === 2) drawFlowArrow(ctx, a.x + a.w + 3, a.y + a.h * 0.45, b.x - 3, b.y + b.h * 0.45, theme, ms.arrowT, progress);
      } else {
        drawFlowArrow(ctx, a.x + a.w * 0.5, a.y + a.h + 4, b.x + b.w * 0.5, b.y - 4, theme, ms.arrowT, progress);
      }
    }

    // Draw cards
    for (let i = 0; i < cards.length; i++) {
      const rect = cards[i];
      const it = items[i] || { label: `步驟 ${i + 1}`, desc: "" };
      const ms = computeMotionState(motionStyle, i, count, progress);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2 + ms.liftY;

      ctx.save();
      ctx.globalAlpha = ms.alpha;
      ctx.translate(cx, cy);
      ctx.scale(ms.scaleX, ms.scaleY);
      ctx.translate(-rect.w / 2, -rect.h / 2);

      // Soft shadow
      ctx.shadowColor = ms.highlighted ? hexToRgba(theme.accent, 0.42) : "rgba(15, 23, 42, 0.14)";
      ctx.shadowBlur = ms.highlighted ? 28 : 16;
      ctx.shadowOffsetY = ms.highlighted ? 10 : 6;

      if (ms.flippedBack) {
        const bg = ctx.createLinearGradient(0, 0, rect.w, rect.h);
        bg.addColorStop(0, theme.accent);
        bg.addColorStop(1, theme.highlight);
        ctx.fillStyle = bg;
        roundRect(ctx, 0, 0, rect.w, rect.h, radius);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = `900 ${Math.round(Math.min(rect.w, rect.h) * 0.3)}px ui-monospace, Consolas, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(`0${i + 1}`, rect.w / 2, rect.h / 2 + 12);
        ctx.restore();
        continue;
      }

      // Frosted card body
      ctx.fillStyle = hexToRgba(theme.card_bg, 0.94);
      roundRect(ctx, 0, 0, rect.w, rect.h, radius);
      ctx.fill();

      ctx.shadowColor = "transparent";
      ctx.strokeStyle = ms.highlighted ? theme.accent : hexToRgba(theme.card_border, 0.85);
      ctx.lineWidth = ms.highlighted ? 4 : 2;
      ctx.stroke();

      // Clip inside card for clean bottom gradient strip
      ctx.save();
      roundRect(ctx, 0, 0, rect.w, rect.h, radius);
      ctx.clip();

      const bannerH = Math.round(rect.h * 0.28);
      const artH = rect.h - bannerH;
      const loadedImg = it.image ? imgCache.get(it.image) : null;
      const bob = Math.sin(progress * Math.PI * 4 + i * 1.3) * 4;

      if (loadedImg) {
        drawImageFit(ctx, loadedImg, 12, 10 + bob, rect.w - 24, artH - 18);
      } else {
        drawVectorStepIcon(ctx, i, rect.w / 2, artH * 0.52, Math.min(rect.w, artH) * 0.44, theme, progress);
      }

      // Bottom label strip
      const bGrad = ctx.createLinearGradient(0, artH, rect.w, rect.h);
      bGrad.addColorStop(0, theme.accent);
      bGrad.addColorStop(1, theme.highlight);
      ctx.fillStyle = bGrad;
      ctx.fillRect(0, artH, rect.w, bannerH + 2);

      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      const labelFontSize = isPortrait ? 15 : 17;
      ctx.font = `800 ${labelFontSize}px 'Segoe UI', 'Microsoft JhengHei', sans-serif`;
      const labelText = `${i + 1}. ${it.label || `步驟 ${i + 1}`}`;
      const lines = wrapLines(ctx, labelText, rect.w - 20).slice(0, 2);
      const totalH = lines.length * (labelFontSize + 5);
      lines.forEach((ln, li) => {
        ctx.fillText(ln, rect.w / 2, artH + (bannerH - totalH) / 2 + labelFontSize + li * (labelFontSize + 5) - 2);
      });

      ctx.restore();
      ctx.restore();
    }

    // Footer summary text
    if (cfg.footer) {
      const fAlpha = motionStyle === "camera_tour" ? (progress > 0.8 ? easeOutCubic((progress - 0.8) / 0.16) : 0.7) : easeOutCubic((progress - 0.65) / 0.25);
      ctx.save();
      ctx.globalAlpha = fAlpha;
      ctx.textAlign = "center";
      ctx.fillStyle = theme.text_primary;
      const fs = isPortrait ? 15 : 18;
      ctx.font = `700 ${fs}px 'Segoe UI', 'Microsoft JhengHei', sans-serif`;
      const flines = wrapLines(ctx, cfg.footer, W - padX * 2).slice(0, 2);
      flines.forEach((ln, i) => {
        ctx.fillText(ln, W / 2, H - footerH * 0.55 + i * (fs + 6));
      });
      ctx.restore();
    }

    ctx.restore();
  }

  function compileCustomRenderer(code) {
    const src = String(code || "").trim();
    if (!src) return { fn: null, error: "程式碼為空" };
    const forbidden = /\b(window|document|fetch|XMLHttpRequest|localStorage|sessionStorage|indexedDB|eval|Function|setTimeout|setInterval|requestAnimationFrame|importScripts|navigator)\b/;
    const hit = src.match(forbidden);
    if (hit) return { fn: null, error: `基於安全考量，禁止使用 ${hit[0]}` };
    if (src === lastCustomSource && lastCustomFn) return { fn: lastCustomFn, error: null };
    if (src === lastCustomSource && lastCustomErr) return { fn: null, error: lastCustomErr };
    try {
      const fn = new Function("ctx", "W", "H", "progress", "data", "theme", "helpers", src);
      lastCustomSource = src;
      lastCustomFn = fn;
      lastCustomErr = null;
      return { fn, error: null };
    } catch (e) {
      lastCustomSource = src;
      lastCustomFn = null;
      lastCustomErr = e.message;
      return { fn: null, error: e.message };
    }
  }

  function buildHelpers() {
    return {
      easeOutCubic,
      easeOutBack,
      easeInOutCubic,
      roundRect,
      wrapLines,
      hexToRgba,
      drawFlowArrow,
      drawImageFit,
      drawSparkle,
      getImage: (url) => imgCache.get(url) || null,
    };
  }

  function validateCustomRenderer(code, cfg) {
    const { fn, error } = compileCustomRenderer(code);
    if (error || !fn) return { ok: false, error: error || "編譯失敗" };
    try {
      const testCanvas = document.createElement("canvas");
      testCanvas.width = 320;
      testCanvas.height = 180;
      const tctx = testCanvas.getContext("2d");
      const theme = resolveTheme(cfg);
      const data = {
        badge: cfg?.badge || "",
        title: cfg?.title || "測試標題",
        footer: cfg?.footer || "",
        items: cfg?.items || [],
      };
      fn(tctx, 320, 180, 0.5, data, theme, buildHelpers());
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message || String(e) };
    }
  }

  function renderFrame(ctx, W, H, cfg, progress) {
    const theme = resolveTheme(cfg);
    const radius = Math.max(4, Math.min(32, Number(theme.corner_radius || 16)));
    const isPortrait = H > W;
    const motionStyle = cfg.motionStyle || "flow_cascade";
    drawBackground(ctx, W, H, theme);

    if (cfg.template === "flow_cards") {
      renderFlowCards(ctx, W, H, cfg, theme, progress);
      return;
    }

    if (cfg.template === "custom_ai") {
      const { fn, error } = compileCustomRenderer(cfg.customCode || "");
      if (fn) {
        const data = {
          badge: cfg.badge || "",
          title: cfg.title || "AI 客製動效",
          footer: cfg.footer || "",
          items: cfg.items || [],
        };
        ctx.save();
        try {
          fn(ctx, W, H, progress, data, theme, buildHelpers());
        } catch (e) {
          ctx.restore();
          ctx.fillStyle = "#ef4444";
          ctx.font = "700 18px sans-serif";
          ctx.fillText(`客製動效執行錯誤：${e.message}`, 28, H / 2);
          return;
        }
        ctx.restore();
        return;
      }
      ctx.fillStyle = theme.text_primary;
      ctx.font = "700 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(error || "請輸入提示詞並點「🤖 AI 依提示詞自由寫新動效」", W / 2, H / 2);
      ctx.textAlign = "left";
      return;
    }

    const pad = Math.round(Math.min(W, H) * 0.075);
    const titleAlpha = easeOutCubic(progress / 0.16);
    const titleY = pad + (1 - titleAlpha) * 24;
    ctx.save();
    ctx.globalAlpha = titleAlpha;

    ctx.fillStyle = hexToRgba(theme.accent, 0.18);
    const badgeText = cfg.badge || "RONG STUDIO · AI 實測";
    ctx.font = `700 ${isPortrait ? 15 : 16}px 'Segoe UI', 'Microsoft JhengHei', sans-serif`;
    const bw = Math.min(W - pad * 2, ctx.measureText(badgeText).width + 32);
    roundRect(ctx, pad, titleY, bw, 32, Math.min(radius, 16));
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.fillText(badgeText, pad + 16, titleY + 21);

    ctx.fillStyle = theme.text_primary;
    const titleSize = isPortrait ? 32 : 36;
    ctx.font = `800 ${titleSize}px 'Segoe UI', 'Microsoft JhengHei', sans-serif`;
    const titleLines = wrapLines(ctx, cfg.title || "AI 功能實測對比", W - pad * 2);
    titleLines.slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, pad, titleY + 72 + i * (titleSize + 8));
    });
    ctx.restore();

    const contentTop = titleY + 86 + Math.min(2, titleLines.length) * (titleSize + 8);
    const contentH = H - contentTop - pad;
    const contentW = W - pad * 2;
    const items = (cfg.items || []).length ? cfg.items : [
      { label: "步驟 1：抓情報", value: "30秒", desc: "自動掃描 GitHub 與 YouTube 最新 AI 工具", score: 40 },
      { label: "步驟 2：寫腳本", value: "1分鐘", desc: "套用 5 拍留存模板生成口播逐字稿與分鏡", score: 75 },
      { label: "步驟 3：出草稿", value: "一鍵完成", desc: "動畫＋字幕＋配音＋IP貼紙打包進剪映", score: 100 },
    ];

    if (cfg.template === "bars") {
      const count = Math.min(items.length, 4);
      const gap = 18;
      const barH = Math.min(115, (contentH - gap * (count - 1)) / count);
      const colors = [theme.text_muted, theme.card_border, theme.accent, theme.highlight];
      for (let i = 0; i < count; i++) {
        const it = items[i];
        const ms = computeMotionState(motionStyle, i, count, progress);
        const t = easeOutCubic((progress - 0.14 - i * 0.14) / 0.35);
        const y = contentTop + i * (barH + gap);
        const pct = Math.max(12, Math.min(100, Number(it.score || (i + 1) * 30)));

        ctx.save();
        ctx.globalAlpha = ms.alpha;
        ctx.translate(pad + contentW / 2, y + barH / 2 + ms.liftY);
        ctx.scale(ms.scaleX, ms.scaleY);
        ctx.translate(-contentW / 2, -barH / 2);

        ctx.fillStyle = hexToRgba(theme.card_bg, 0.85);
        ctx.strokeStyle = ms.highlighted ? theme.accent : hexToRgba(theme.card_border, 0.65);
        ctx.lineWidth = ms.highlighted ? 3 : 1.5;
        roundRect(ctx, 0, 0, contentW, barH, radius);
        ctx.fill();
        ctx.stroke();

        const fillW = Math.max(20, (contentW - 24) * (pct / 100) * t);
        ctx.fillStyle = colors[i % colors.length];
        roundRect(ctx, 12, barH - 24, fillW, 14, Math.min(radius, 7));
        ctx.fill();

        ctx.fillStyle = theme.text_primary;
        ctx.font = `700 ${isPortrait ? 20 : 21}px 'Segoe UI', 'Microsoft JhengHei', sans-serif`;
        ctx.fillText((it.label || "").slice(0, 18), 16, 32);

        ctx.fillStyle = theme.highlight;
        ctx.font = `800 ${isPortrait ? 20 : 22}px ui-monospace, Consolas, monospace`;
        const valText = it.value || `${Math.round(pct * t)}%`;
        const vw = ctx.measureText(valText).width;
        ctx.fillText(valText, contentW - vw - 16, 32);

        ctx.fillStyle = theme.text_muted;
        ctx.font = "500 14px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        ctx.fillText((it.desc || "").slice(0, 34), 16, 58);
        ctx.restore();
      }
    } else if (cfg.template === "terminal") {
      const termH = Math.min(contentH, isPortrait ? 580 : 340);
      const tIn = easeOutBack(Math.min(1, (progress - 0.08) / 0.2));
      ctx.save();
      ctx.translate(W / 2, contentTop + termH / 2);
      ctx.scale(0.92 + 0.08 * tIn, 0.92 + 0.08 * tIn);
      ctx.translate(-W / 2, -(contentTop + termH / 2));

      ctx.fillStyle = hexToRgba(theme.card_bg, 0.96);
      ctx.strokeStyle = hexToRgba(theme.accent, 0.65);
      ctx.lineWidth = 2;
      roundRect(ctx, pad, contentTop, contentW, termH, radius);
      ctx.fill();
      ctx.stroke();

      ["#ef4444", "#f59e0b", "#10b981"].forEach((col, idx) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(pad + 24 + idx * 20, contentTop + 24, 6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = theme.text_muted;
      ctx.font = "600 13px ui-monospace, Consolas, monospace";
      ctx.fillText("rong-studio — bash", pad + 92, contentTop + 28);

      const scriptLines = items.flatMap((it) => [
        { type: "cmd", text: `$ ${it.label || "run"} ${it.value || ""}`.trim() },
        { type: "out", text: `✓ ${it.desc || "Done!"}` },
      ]);
      const totalChars = scriptLines.reduce((s, l) => s + l.text.length, 0) || 1;
      let budget = Math.floor(totalChars * Math.max(0, Math.min(1, (progress - 0.16) / 0.72)));

      let ly = contentTop + 70;
      for (const ln of scriptLines) {
        if (budget <= 0) break;
        const shown = ln.text.slice(0, budget);
        budget -= ln.text.length;
        ctx.fillStyle = ln.type === "cmd" ? theme.accent : theme.highlight;
        ctx.font = `600 ${isPortrait ? 17 : 18}px ui-monospace, Consolas, 'Microsoft JhengHei', monospace`;
        const wrapped = wrapLines(ctx, shown, contentW - 44);
        for (const wln of wrapped) {
          ctx.fillText(wln, pad + 22, ly);
          ly += 27;
        }
        ly += 8;
      }
      ctx.restore();
    } else if (cfg.template === "compare") {
      const cols = isPortrait ? 1 : 2;
      const cardW = cols === 2 ? (contentW - 20) / 2 : contentW;
      const cardH = cols === 2 ? Math.min(contentH, 340) : (contentH - 20) / 2;
      const left = items[0] || { label: "傳統手動做法", value: "2 小時", desc: "熬夜找素材、手動打字幕、拉關鍵幀拉到崩潰" };
      const right = items[1] || { label: "AI 自動化方案", value: "5 分鐘", desc: "一鍵生成腳本、配音、動態圖表與剪映草稿" };

      const panels = [
        { data: left, x: pad, y: contentTop, border: "#ef4444", bg: hexToRgba(theme.card_bg, 0.9), tag: "❌ 痛點對比", accent: "#f87171" },
        { data: right, x: cols === 2 ? pad + cardW + 20 : pad, y: cols === 2 ? contentTop : contentTop + cardH + 20, border: theme.accent, bg: hexToRgba(theme.card_bg, 0.9), tag: "✅ AI 方案", accent: theme.accent },
      ];

      panels.forEach((p, idx) => {
        const ms = computeMotionState(motionStyle, idx, 2, progress);
        ctx.save();
        ctx.globalAlpha = ms.alpha;
        ctx.translate(p.x + cardW / 2, p.y + cardH / 2 + ms.liftY);
        ctx.scale(ms.scaleX, ms.scaleY);
        ctx.translate(-cardW / 2, -cardH / 2);

        ctx.fillStyle = p.bg;
        ctx.strokeStyle = ms.highlighted ? theme.highlight : p.border;
        ctx.lineWidth = ms.highlighted ? 4 : 2.5;
        roundRect(ctx, 0, 0, cardW, cardH, radius);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = p.accent;
        ctx.font = "800 17px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        ctx.fillText(p.tag, 22, 40);

        ctx.fillStyle = theme.text_primary;
        ctx.font = "800 24px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        ctx.fillText((p.data.label || "").slice(0, 14), 22, 82);

        ctx.fillStyle = theme.highlight;
        ctx.font = "900 36px ui-monospace, Consolas, sans-serif";
        ctx.fillText(p.data.value || "", 22, 132);

        ctx.fillStyle = theme.text_muted;
        ctx.font = "500 16px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        wrapLines(ctx, p.data.desc || "", cardW - 44).slice(0, 4).forEach((ln, li) => {
          ctx.fillText(ln, 22, 174 + li * 25);
        });
        ctx.restore();
      });
    } else {
      const count = Math.min(items.length, 3);
      const cols = isPortrait ? 1 : count;
      const gap = 16;
      const cardW = cols === 1 ? contentW : (contentW - gap * (cols - 1)) / cols;
      const cardH = cols === 1 ? Math.min(200, (contentH - gap * (count - 1)) / count) : Math.min(contentH, 320);

      for (let i = 0; i < count; i++) {
        const it = items[i];
        const ms = computeMotionState(motionStyle, i, count, progress);
        const x = cols === 1 ? pad : pad + i * (cardW + gap);
        const y = cols === 1 ? contentTop + i * (cardH + gap) : contentTop;

        ctx.save();
        ctx.globalAlpha = ms.alpha;
        ctx.translate(x + cardW / 2, y + cardH / 2 + ms.liftY);
        ctx.scale(ms.scaleX, ms.scaleY);
        ctx.translate(-cardW / 2, -cardH / 2);

        ctx.fillStyle = hexToRgba(theme.card_bg, 0.9);
        ctx.strokeStyle = ms.highlighted || i === count - 1 ? theme.accent : hexToRgba(theme.card_border, 0.75);
        ctx.lineWidth = ms.highlighted ? 3.5 : 1.5;
        roundRect(ctx, 0, 0, cardW, cardH, radius);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = theme.accent;
        ctx.font = "800 16px ui-monospace, Consolas, sans-serif";
        ctx.fillText(`0${i + 1} · ${it.value || "FEATURE"}`, 18, 36);

        ctx.fillStyle = theme.text_primary;
        ctx.font = "800 22px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        wrapLines(ctx, it.label || "", cardW - 36).slice(0, 2).forEach((ln, li) => {
          ctx.fillText(ln, 18, 72 + li * 28);
        });

        ctx.fillStyle = theme.text_muted;
        ctx.font = "500 15px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        wrapLines(ctx, it.desc || "", cardW - 36).slice(0, 3).forEach((ln, li) => {
          ctx.fillText(ln, 18, 128 + li * 22);
        });
        ctx.restore();
      }
    }
  }

  function generateRemotionTsx(cfg) {
    if (cfg.template === "custom_ai" && cfg.customTsx && String(cfg.customTsx).trim()) {
      return cfg.customTsx;
    }
    const theme = resolveTheme(cfg);
    const radius = Math.max(4, Math.min(32, Number(theme.corner_radius || 16)));
    const safeItems = (cfg.items || []).map(({ image, ...rest }) => rest);
    const jsonItems = JSON.stringify(safeItems, null, 2);

    if (cfg.template === "flow_cards") {
      return `import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const THEME = ${JSON.stringify(theme, null, 2)};
const MOTION = ${JSON.stringify(cfg.motionStyle || "camera_tour")};
const DATA = {
  badge: ${JSON.stringify(cfg.badge || "")},
  title: ${JSON.stringify(cfg.title || "RAG 的運作流程")},
  footer: ${JSON.stringify(cfg.footer || "")},
  items: ${jsonItems},
};

export const RongFlowCardsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const progress = frame / durationInFrames;

  const camScale = MOTION === 'camera_tour'
    ? interpolate(progress, [0, 0.1, 0.25, 0.75, 0.88, 1], [1, 1, 1.45, 1.45, 1, 1])
    : 1;

  return (
    <AbsoluteFill style={{
      background: \`linear-gradient(135deg, \${THEME.bg_start}, \${THEME.bg_end})\`,
      padding: 48,
      justifyContent: 'space-between',
      fontFamily: 'sans-serif',
      transform: \`scale(\${camScale})\`,
    }}>
      <div style={{ textAlign: 'center' }}>
        {DATA.badge && (
          <span style={{ background: '${hexToRgba(theme.accent, 0.16)}', color: THEME.accent, padding: '4px 14px', borderRadius: 999, fontWeight: 700, fontSize: 18 }}>
            {DATA.badge}
          </span>
        )}
        <h1 style={{ color: THEME.text_primary, fontSize: 48, fontWeight: 900, marginTop: 12 }}>{DATA.title}</h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        {DATA.items.slice(0, 4).map((item, idx) => {
          const s = spring({ frame: frame - idx * 14, fps, config: { damping: 14 } });
          return (
            <React.Fragment key={idx}>
              <div style={{
                flex: 1,
                height: 360,
                background: THEME.card_bg,
                border: \`2px solid \${THEME.card_border}\`,
                borderRadius: ${radius},
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                transform: \`translateY(\${(1 - s) * 36}px) scale(\${0.92 + 0.08 * s})\`,
                opacity: s,
              }}>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, color: THEME.text_muted }}>
                  {/* 在此放入 Nano Banana 產出的第 {idx + 1} 格插圖 */}
                  [Illustration #{idx + 1}]
                </div>
                <div style={{
                  background: \`linear-gradient(90deg, \${THEME.accent}, \${THEME.highlight})\`,
                  color: '#fff',
                  padding: '16px 12px',
                  fontWeight: 800,
                  fontSize: 22,
                  textAlign: 'center',
                }}>
                  {idx + 1}. {item.label}
                </div>
              </div>
              {idx < DATA.items.slice(0, 4).length - 1 && (
                <div style={{ color: THEME.accent, fontSize: 36, fontWeight: 900 }}>➜</div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div style={{ textAlign: 'center', color: THEME.text_primary, fontSize: 22, fontWeight: 700 }}>
        {DATA.footer}
      </div>
    </AbsoluteFill>
  );
};
`;
    }

    return `import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const THEME = ${JSON.stringify(theme, null, 2)};
const MOTION = ${JSON.stringify(cfg.motionStyle || "flow_cascade")};

const DATA = {
  badge: ${JSON.stringify(cfg.badge || "RONG STUDIO · AI 實測")},
  title: ${JSON.stringify(cfg.title || "功能介紹動畫")},
  template: ${JSON.stringify(cfg.template || "steps")},
  items: ${jsonItems},
};

export const RongFeatureScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: \`linear-gradient(135deg, \${THEME.bg_start}, \${THEME.bg_end})\`, padding: 64, color: THEME.text_primary, fontFamily: 'sans-serif' }}>
      <div style={{ opacity: titleOpacity }}>
        <span style={{ background: '${hexToRgba(theme.accent, 0.18)}', color: THEME.accent, padding: '6px 16px', borderRadius: 999, fontWeight: 700, fontSize: 20 }}>
          {DATA.badge}
        </span>
        <h1 style={{ fontSize: 54, fontWeight: 800, marginTop: 20 }}>{DATA.title}</h1>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 32 }}>
        {DATA.items.map((item, idx) => {
          const s = spring({ frame: frame - 18 - idx * 18, fps, config: { damping: 14 } });
          return (
            <div key={idx} style={{
              transform: \`translateY(\${(1 - s) * 40}px) scale(\${0.95 + 0.05 * s})\`,
              opacity: s,
              background: THEME.card_bg,
              border: \`2px solid \${THEME.accent}\`,
              borderRadius: ${radius},
              padding: 28,
            }}>
              <div style={{ color: THEME.accent, fontWeight: 800, fontSize: 22 }}>0{idx + 1} · {item.value}</div>
              <div style={{ color: THEME.text_primary, fontSize: 34, fontWeight: 800, marginTop: 8 }}>{item.label}</div>
              <div style={{ color: THEME.text_muted, fontSize: 24, marginTop: 8 }}>{item.desc}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
`;
  }

  async function recordCanvasToWebm(canvas, cfg, durationSec = 5, fps = 30) {
    await preloadImages(cfg.items || []);
    const stream = canvas.captureStream(fps);
    const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_500_000 });
    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
    });

    const ctx = canvas.getContext("2d");
    recorder.start();
    const totalFrames = Math.round(durationSec * fps);
    const frameMs = 1000 / fps;
    for (let f = 0; f <= totalFrames; f++) {
      renderFrame(ctx, canvas.width, canvas.height, cfg, f / totalFrames);
      await new Promise((r) => setTimeout(r, frameMs));
    }
    recorder.stop();
    return await donePromise;
  }

  return {
    renderFrame,
    generateRemotionTsx,
    recordCanvasToWebm,
    preloadImages,
    validateCustomRenderer,
  };
})();
