/* Rong Studio V1 — Remotion Feature Explainer Studio (Live 60fps Canvas Preview + WebM Recorder + Real Remotion .tsx Exporter) */
window.RongRemotion = (() => {
  const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  const easeOutBack = (t) => {
    const x = Math.max(0, Math.min(1, t));
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  const DEFAULT_THEME = {
    name: "深海霓虹科技",
    bg_start: "#0b1120",
    bg_end: "#111c36",
    card_bg: "#1e293b",
    card_border: "#334155",
    accent: "#22d3ee",
    highlight: "#fde047",
    text_primary: "#f8fafc",
    text_muted: "#94a3b8",
    grid_style: "tech_grid", // "tech_grid" | "dots" | "clean"
    corner_radius: 16,
  };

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
      return `rgba(34, 211, 238, ${alpha})`;
    }
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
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

  function drawBackground(ctx, W, H, theme) {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.bg_start || "#0b1120");
    grad.addColorStop(1, theme.bg_end || "#111c36");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const step = Math.round(Math.min(W, H) / 14);
    const gridStyle = theme.grid_style || "tech_grid";
    if (gridStyle === "tech_grid") {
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

    const rad = ctx.createRadialGradient(W * 0.8, H * 0.2, 10, W * 0.8, H * 0.2, Math.max(W, H) * 0.55);
    rad.addColorStop(0, hexToRgba(theme.accent, 0.2));
    rad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);
  }

  function renderFrame(ctx, W, H, cfg, progress) {
    const theme = resolveTheme(cfg);
    const radius = Math.max(4, Math.min(32, Number(theme.corner_radius || 16)));
    const isPortrait = H > W;
    const pad = Math.round(Math.min(W, H) * 0.075);
    drawBackground(ctx, W, H, theme);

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
        const t = easeOutCubic((progress - 0.14 - i * 0.14) / 0.35);
        const y = contentTop + i * (barH + gap);
        const pct = Math.max(12, Math.min(100, Number(it.score || (i + 1) * 30)));

        ctx.save();
        ctx.globalAlpha = Math.min(1, t * 1.6);
        ctx.fillStyle = hexToRgba(theme.card_bg, 0.82);
        ctx.strokeStyle = hexToRgba(theme.card_border, 0.6);
        ctx.lineWidth = 1.5;
        roundRect(ctx, pad, y, contentW, barH, radius);
        ctx.fill();
        ctx.stroke();

        const fillW = Math.max(20, (contentW - 24) * (pct / 100) * t);
        ctx.fillStyle = colors[i % colors.length];
        roundRect(ctx, pad + 12, y + barH - 24, fillW, 14, Math.min(radius, 7));
        ctx.fill();

        ctx.fillStyle = theme.text_primary;
        ctx.font = `700 ${isPortrait ? 20 : 21}px 'Segoe UI', 'Microsoft JhengHei', sans-serif`;
        ctx.fillText((it.label || "").slice(0, 18), pad + 16, y + 32);

        ctx.fillStyle = theme.highlight;
        ctx.font = `800 ${isPortrait ? 20 : 22}px ui-monospace, Consolas, monospace`;
        const valText = it.value || `${Math.round(pct * t)}%`;
        const vw = ctx.measureText(valText).width;
        ctx.fillText(valText, pad + contentW - vw - 16, y + 32);

        ctx.fillStyle = theme.text_muted;
        ctx.font = "500 14px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        ctx.fillText((it.desc || "").slice(0, 34), pad + 16, y + 58);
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
        { data: left, x: pad, y: contentTop, border: "#ef4444", bg: hexToRgba(theme.card_bg, 0.86), tag: "❌ 痛點對比", accent: "#f87171", delay: 0.12 },
        { data: right, x: cols === 2 ? pad + cardW + 20 : pad, y: cols === 2 ? contentTop : contentTop + cardH + 20, border: theme.accent, bg: hexToRgba(theme.card_bg, 0.86), tag: "✅ AI 方案", accent: theme.accent, delay: 0.36 },
      ];

      for (const p of panels) {
        const t = easeOutBack((progress - p.delay) / 0.28);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, t));
        const lift = (1 - Math.min(1, t)) * 24;
        ctx.fillStyle = p.bg;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 2.5;
        roundRect(ctx, p.x, p.y + lift, cardW, cardH, radius);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = p.accent;
        ctx.font = "800 17px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        ctx.fillText(p.tag, p.x + 22, p.y + lift + 40);

        ctx.fillStyle = theme.text_primary;
        ctx.font = "800 24px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        ctx.fillText((p.data.label || "").slice(0, 14), p.x + 22, p.y + lift + 82);

        ctx.fillStyle = theme.highlight;
        ctx.font = "900 36px ui-monospace, Consolas, sans-serif";
        ctx.fillText(p.data.value || "", p.x + 22, p.y + lift + 132);

        ctx.fillStyle = theme.text_muted;
        ctx.font = "500 16px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        wrapLines(ctx, p.data.desc || "", cardW - 44).slice(0, 4).forEach((ln, idx) => {
          ctx.fillText(ln, p.x + 22, p.y + lift + 174 + idx * 25);
        });
        ctx.restore();
      }
    } else {
      const count = Math.min(items.length, 3);
      const cols = isPortrait ? 1 : count;
      const gap = 16;
      const cardW = cols === 1 ? contentW : (contentW - gap * (cols - 1)) / cols;
      const cardH = cols === 1 ? Math.min(200, (contentH - gap * (count - 1)) / count) : Math.min(contentH, 320);

      for (let i = 0; i < count; i++) {
        const it = items[i];
        const t = easeOutBack((progress - 0.14 - i * 0.2) / 0.26);
        const x = cols === 1 ? pad : pad + i * (cardW + gap);
        const y = cols === 1 ? contentTop + i * (cardH + gap) : contentTop;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, t));
        const lift = (1 - Math.min(1, t)) * 28;
        ctx.fillStyle = hexToRgba(theme.card_bg, 0.88);
        ctx.strokeStyle = i === count - 1 ? theme.accent : hexToRgba(theme.card_border, 0.75);
        ctx.lineWidth = i === count - 1 ? 3 : 1.5;
        roundRect(ctx, x, y + lift, cardW, cardH, radius);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = theme.accent;
        ctx.font = "800 16px ui-monospace, Consolas, sans-serif";
        ctx.fillText(`0${i + 1} · ${it.value || "FEATURE"}`, x + 18, y + lift + 36);

        ctx.fillStyle = theme.text_primary;
        ctx.font = "800 22px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        wrapLines(ctx, it.label || "", cardW - 36).slice(0, 2).forEach((ln, li) => {
          ctx.fillText(ln, x + 18, y + lift + 72 + li * 28);
        });

        ctx.fillStyle = theme.text_muted;
        ctx.font = "500 15px 'Segoe UI', 'Microsoft JhengHei', sans-serif";
        wrapLines(ctx, it.desc || "", cardW - 36).slice(0, 3).forEach((ln, li) => {
          ctx.fillText(ln, x + 18, y + lift + 128 + li * 22);
        });
        ctx.restore();
      }
    }
  }

  function generateRemotionTsx(cfg) {
    const theme = resolveTheme(cfg);
    const radius = Math.max(4, Math.min(32, Number(theme.corner_radius || 16)));
    const jsonItems = JSON.stringify(cfg.items || [], null, 2);
    return `import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const THEME = ${JSON.stringify(theme, null, 2)};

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

  return { renderFrame, generateRemotionTsx, recordCanvasToWebm };
})();
