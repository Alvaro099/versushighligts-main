/**
 * VersusHighlights — Motor 100% Canvas 2D (1920x1080)
 * Renderiza y exporta todos los ejes arquitectónicos de vs-designs.js + flags.js + 2v2 (2XKO).
 */
(function (global) {
  'use strict';

  const W = 1920;
  const H = 1080;

  const FONT_STACKS = {
    'Barlow Condensed': '"Barlow Condensed", "Bahnschrift", sans-serif',
    'Chakra Petch': '"Chakra Petch", "Bahnschrift", sans-serif',
    'Orbitron': '"Orbitron", "Chakra Petch", sans-serif',
    'Teko': '"Teko", "Barlow Condensed", sans-serif',
    'Russo One': '"Russo One", "Impact", sans-serif',
    'Oswald': '"Oswald", "Barlow Condensed", sans-serif',
    'Bebas Neue': '"Bebas Neue", "Impact", sans-serif',
    'Anton': '"Anton", "Impact", sans-serif',
    'Exo 2': '"Exo 2", "Segoe UI", sans-serif',
    'Black Ops One': '"Black Ops One", "Impact", sans-serif',
    'Montserrat': '"Montserrat", "Segoe UI", sans-serif',
    'Uni Sans Heavy': '"Uni Sans Heavy", "Barlow Condensed", sans-serif'
  };

  // Caché de imágenes y SVGs de banderas para render a 60fps
  const imgCache = new Map();
  const svgCache = new Map();

  function loadImage(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise((resolve) => {
      const im = new Image();
      if (!src.startsWith('blob:') && !src.startsWith('data:')) {
        im.crossOrigin = 'anonymous';
      }
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
    imgCache.set(src, p);
    return p;
  }

  function loadSvg(svgText) {
    if (!svgText) return Promise.resolve(null);
    if (svgCache.has(svgText)) return svgCache.get(svgText);
    const p = new Promise((resolve) => {
      const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const im = new Image();
      im.onload = () => {
        URL.revokeObjectURL(url);
        resolve(im);
      };
      im.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      im.src = url;
    });
    svgCache.set(svgText, p);
    return p;
  }

  // ===========================================================================
  // PARSER DE GRADIENTES CSS -> CANVAS 2D
  // ===========================================================================
  function splitTopLevelCommas(str) {
    const out = [];
    let depth = 0, cur = '';
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      if (ch === ',' && depth === 0) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function parseColorStops(tokens) {
    const stops = [];
    tokens.forEach((tok, idx) => {
      const m = tok.match(/^(.*?)\s+(\d+(?:\.\d+)?)%\s*$/);
      if (m) {
        stops.push({ color: m[1].trim(), pos: Math.max(0, Math.min(1, parseFloat(m[2]) / 100)) });
      } else {
        stops.push({ color: tok.trim(), pos: null });
      }
    });
    if (stops.length === 1) {
      stops[0].pos = 0;
      stops.push({ color: stops[0].color, pos: 1 });
    } else {
      for (let i = 0; i < stops.length; i++) {
        if (stops[i].pos === null) {
          stops[i].pos = i / (stops.length - 1);
        }
      }
    }
    return stops;
  }

  function resolveCssFill(ctx, cssVal, rx, ry, rw, rh, fallback) {
    if (!cssVal || cssVal === 'transparent') return fallback || 'transparent';
    const val = String(cssVal).trim();

    if (val.startsWith('linear-gradient(')) {
      const inner = val.slice('linear-gradient('.length, -1);
      const parts = splitTopLevelCommas(inner);
      let angleDeg = 180;
      let startIdx = 0;
      if (/deg$/i.test(parts[0])) {
        angleDeg = parseFloat(parts[0]);
        startIdx = 1;
      } else if (parts[0].startsWith('to ')) {
        const dir = parts[0].toLowerCase();
        if (dir.includes('right') && dir.includes('bottom')) angleDeg = 135;
        else if (dir.includes('right')) angleDeg = 90;
        else if (dir.includes('left')) angleDeg = 270;
        else if (dir.includes('top')) angleDeg = 0;
        startIdx = 1;
      }
      const rad = (angleDeg - 90) * Math.PI / 180;
      const cx = rx + rw / 2, cy = ry + rh / 2;
      const halfLen = (Math.abs(rw * Math.cos(rad)) + Math.abs(rh * Math.sin(rad))) / 2;
      const dx = Math.cos(rad) * halfLen;
      const dy = Math.sin(rad) * halfLen;
      const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
      for (const s of parseColorStops(parts.slice(startIdx))) {
        try { grad.addColorStop(s.pos, s.color); } catch {}
      }
      return grad;
    }

    if (val.startsWith('radial-gradient(')) {
      const inner = val.slice('radial-gradient('.length, -1);
      const parts = splitTopLevelCommas(inner);
      let cx = rx + rw * 0.5, cy = ry + rh * 0.5;
      let startIdx = 0;
      if (parts[0].includes('at ') || parts[0].includes('circle') || parts[0].includes('ellipse')) {
        const atM = parts[0].match(/at\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/i);
        if (atM) {
          cx = rx + rw * (parseFloat(atM[1]) / 100);
          cy = ry + rh * (parseFloat(atM[2]) / 100);
        }
        startIdx = 1;
      }
      const maxR = Math.hypot(rw, rh) * 0.62;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
      for (const s of parseColorStops(parts.slice(startIdx))) {
        try { grad.addColorStop(s.pos, s.color); } catch {}
      }
      return grad;
    }

    return val;
  }

  function extractUrlFromCss(cssVal) {
    const m = String(cssVal || '').match(/url\(['"]?([^'")]+)['"]?\)/i);
    return m ? m[1] : null;
  }

  function drawCoverImage(ctx, im, x, y, w, h) {
    if (!im || !im.naturalWidth) return;
    const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
    const dw = im.naturalWidth * s;
    const dh = im.naturalHeight * s;
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function clipPolygon(ctx, pts) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.clip();
  }

  // ===========================================================================
  // 1. PATRONES DE FONDO (9 PATRONES)
  // ===========================================================================
  function createPatternTile(pat, lightBg) {
    if (!pat || pat === 'none') return null;
    const stroke = lightBg ? 'rgba(0,0,0,0.42)' : 'rgba(255,255,255,0.42)';
    const fill = lightBg ? 'rgba(0,0,0,0.38)' : 'rgba(255,255,255,0.38)';
    const c = document.createElement('canvas');
    const g = c.getContext('2d');

    if (pat === 'symbols') {
      c.width = 140; c.height = 140;
      g.strokeStyle = stroke; g.lineWidth = 4;
      g.beginPath(); g.moveTo(35, 18); g.lineTo(51, 46); g.lineTo(19, 46); g.closePath(); g.stroke();
      g.beginPath(); g.arc(105, 32, 14, 0, Math.PI * 2); g.stroke();
      g.strokeRect(21, 90, 26, 26);
      g.beginPath(); g.moveTo(92, 90); g.lineTo(118, 116); g.moveTo(118, 90); g.lineTo(92, 116); g.stroke();
    } else if (pat === 'grid') {
      c.width = 70; c.height = 70;
      g.strokeStyle = stroke; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(0, 0.8); g.lineTo(70, 0.8); g.moveTo(0.8, 0); g.lineTo(0.8, 70); g.stroke();
    } else if (pat === 'halftone') {
      c.width = 28; c.height = 28;
      g.fillStyle = fill;
      g.beginPath(); g.arc(14, 14, 4.6, 0, Math.PI * 2); g.fill();
    } else if (pat === 'diagonal') {
      c.width = 64; c.height = 64;
      g.strokeStyle = stroke; g.lineWidth = 16;
      g.beginPath();
      g.moveTo(-16, 80); g.lineTo(80, -16);
      g.moveTo(-16, 16); g.lineTo(16, -16);
      g.moveTo(48, 80); g.lineTo(80, 48);
      g.stroke();
    } else if (pat === 'hex') {
      c.width = 90; c.height = 78;
      g.strokeStyle = stroke; g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(22, 2); g.lineTo(68, 2); g.lineTo(88, 39);
      g.lineTo(68, 76); g.lineTo(22, 76); g.lineTo(2, 39); g.closePath();
      g.stroke();
    } else if (pat === 'chevrons') {
      c.width = 80; c.height = 80;
      g.strokeStyle = stroke; g.lineWidth = 5;
      g.beginPath(); g.moveTo(8, 52); g.lineTo(40, 22); g.lineTo(72, 52); g.stroke();
    } else if (pat === 'rings') {
      c.width = 120; c.height = 120;
      g.strokeStyle = stroke; g.lineWidth = 3;
      g.beginPath(); g.arc(60, 60, 40, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 2.2;
      g.beginPath(); g.arc(60, 60, 16, 0, Math.PI * 2); g.stroke();
    } else if (pat === 'stars') {
      c.width = 120; c.height = 120;
      g.fillStyle = fill;
      g.beginPath();
      g.moveTo(30, 10); g.lineTo(34, 26); g.lineTo(50, 30); g.lineTo(34, 34);
      g.lineTo(30, 50); g.lineTo(26, 34); g.lineTo(10, 30); g.lineTo(26, 26); g.closePath();
      g.fill();
      g.beginPath(); g.arc(92, 86, 4, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(96, 28, 2.5, 0, Math.PI * 2); g.fill();
    } else {
      return null;
    }
    return c;
  }

  // ===========================================================================
  // 2. BACKDROP + 9 SPLITS
  // ===========================================================================
  function drawBackdrop(ctx, st, d, customBgIm, bgLeftIm, bgRightIm) {
    if (st.bgMode === 'transparent') return;

    const split = st.split || d.split || 'vertical';
    const isCustomMode = st.bgMode === 'custom';

    const drawHalf = (side, clipPts) => {
      ctx.save();
      if (clipPts) clipPolygon(ctx, clipPts);

      if (customBgIm) {
        drawCoverImage(ctx, customBgIm, 0, 0, W, H);
        if (isCustomMode) {
          ctx.fillStyle = side === 'left' ? st.p1Color : st.p2Color;
          ctx.globalAlpha = 0.25;
          ctx.fillRect(0, 0, W, H);
          ctx.globalAlpha = 1;
        }
      } else if (isCustomMode) {
        const cx = side === 'left' ? W * 0.25 : W * 0.75;
        const g = ctx.createRadialGradient(cx, H * 0.45, 0, cx, H * 0.45, W * 0.55);
        g.addColorStop(0, side === 'left' ? st.p1Color : st.p2Color);
        g.addColorStop(0.58, st.bgColor1 || '#1e293b');
        g.addColorStop(1, st.bgColor2 || '#070910');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      } else {
        const sideIm = side === 'left' ? bgLeftIm : bgRightIm;
        if (sideIm) {
          drawCoverImage(ctx, sideIm, 0, 0, W, H);
        } else {
          const cssBg = side === 'left' ? d.bgLeft : d.bgRight;
          const rx = side === 'left' ? 0 : W / 2;
          const rw = (split === 'diag-left' || split === 'diag-right' || split === 'chevron') ? W : W / 2;
          const rStart = (split === 'diag-left' || split === 'diag-right' || split === 'chevron') ? 0 : rx;
          ctx.fillStyle = resolveCssFill(ctx, cssBg, rStart, 0, rw, H, side === 'left' ? d.p1 : d.p2);
          ctx.fillRect(0, 0, W, H);
        }
      }
      ctx.restore();
    };

    if (split === 'framed-cards') {
      ctx.fillStyle = '#070910';
      ctx.fillRect(0, 0, W, H);
      if (customBgIm) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        drawCoverImage(ctx, customBgIm, 0, 0, W, H);
        ctx.restore();
      }
      const drawCard = (side, x) => {
        const cw = W * 0.47, ch = H - 80, y = 40;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
        ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 26);
        ctx.fillStyle = '#0c0f18'; ctx.fill();
        ctx.shadowBlur = 0;
        ctx.clip();
        if (customBgIm) {
          drawCoverImage(ctx, customBgIm, x, y, cw, ch);
        } else {
          const cssBg = side === 'left' ? d.bgLeft : d.bgRight;
          ctx.fillStyle = isCustomMode
            ? resolveCssFill(ctx, `radial-gradient(circle at 50% 40%, ${side === 'left' ? st.p1Color : st.p2Color} 0%, ${st.bgColor2 || '#0c0f18'} 72%)`, x, y, cw, ch)
            : resolveCssFill(ctx, cssBg, x, y, cw, ch, '#0c0f18');
          ctx.fillRect(x, y, cw, ch);
        }
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 26); ctx.stroke();
        ctx.restore();
      };
      drawCard('left', W * 0.02);
      drawCard('right', W * 0.51);
    } else if (split === 'diag-left') {
      drawHalf('left', [[0, 0], [W * 0.5348, 0], [W * 0.4607, H], [0, H]]);
      drawHalf('right', [[W * 0.5348, 0], [W, 0], [W, H], [W * 0.4607, H]]);
    } else if (split === 'diag-right') {
      drawHalf('left', [[0, 0], [W * 0.4652, 0], [W * 0.5393, H], [0, H]]);
      drawHalf('right', [[W * 0.4652, 0], [W, 0], [W, H], [W * 0.5393, H]]);
    } else if (split === 'chevron') {
      drawHalf('left', [[0, 0], [W * 0.482, 0], [W * 0.518, H * 0.47], [W * 0.482, H], [0, H]]);
      drawHalf('right', [[W * 0.482, 0], [W, 0], [W, H], [W * 0.482, H], [W * 0.518, H * 0.47]]);
    } else {
      drawHalf('left', [[0, 0], [W / 2, 0], [W / 2, H], [0, H]]);
      drawHalf('right', [[W / 2, 0], [W, 0], [W, H], [W / 2, H]]);
    }

    // Overlays propios de splits especiales
    if (split === 'horizon') {
      const hg = ctx.createLinearGradient(0, H * 0.58, 0, H);
      hg.addColorStop(0, 'transparent');
      hg.addColorStop(1, 'rgba(0,0,0,0.65)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, H * 0.58, W, H * 0.42);
    } else if (split === 'radial-clash') {
      const rg = ctx.createRadialGradient(960, 507.6, 0, 960, 507.6, 450);
      rg.addColorStop(0, 'rgba(255,255,255,0.18)');
      rg.addColorStop(0.62, 'transparent');
      ctx.fillStyle = rg;
      ctx.fillRect(510, 57.6, 900, 900);
    } else if (split === 'triple-stripe') {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-55 * Math.PI / 180);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let x = -1800; x < 1800; x += 420) {
        ctx.fillRect(x, -1600, 30, 3200);
      }
      ctx.restore();
    }
  }

  // ===========================================================================
  // 3. PATRÓN + AMBIENT FX (6 MODOS) + MARCAS DE AGUA DE BANDERAS
  // ===========================================================================
  function drawPatternLayer(ctx, pat, patOp, patScale, lightBg) {
    if (!pat || pat === 'none' || patOp <= 0) return;
    const tile = createPatternTile(pat, lightBg);
    if (!tile) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, patOp / 100));
    const pattern = ctx.createPattern(tile, 'repeat');
    if (pattern && patScale !== 1 && typeof DOMMatrix !== 'undefined') {
      pattern.setTransform(new DOMMatrix().scale(patScale));
    }
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawAmbientLayer(ctx, ambient, p1Color, p2Color, accent) {
    if (!ambient || ambient === 'none') return;
    ctx.save();
    if (ambient === 'pulse-glow') {
      ctx.globalAlpha = 0.24;
      const g1 = ctx.createRadialGradient(W * 0.26, H * 0.45, 0, W * 0.26, H * 0.45, 700);
      g1.addColorStop(0, p1Color); g1.addColorStop(1, 'transparent');
      ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
      const g2 = ctx.createRadialGradient(W * 0.74, H * 0.45, 0, W * 0.74, H * 0.45, 700);
      g2.addColorStop(0, p2Color); g2.addColorStop(1, 'transparent');
      ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    } else if (ambient === 'shimmer-sweep') {
      ctx.save();
      ctx.translate(W * 0.48, H * 0.5);
      ctx.transform(1, 0, -0.36, 1, 0, 0);
      const sg = ctx.createLinearGradient(-260, 0, 260, 0);
      sg.addColorStop(0, 'transparent');
      sg.addColorStop(0.5, 'rgba(255,255,255,0.14)');
      sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg;
      ctx.fillRect(-260, -800, 520, 1600);
      ctx.restore();
    } else if (ambient === 'energy-sparks') {
      const sparks = [
        [0.14, 0.25, 14, '#ffffff'], [0.32, 0.72, 20, p1Color], [0.46, 0.38, 18, accent],
        [0.68, 0.64, 22, p2Color], [0.84, 0.22, 16, '#ffffff'], [0.54, 0.84, 14, accent],
        [0.22, 0.55, 16, p1Color], [0.78, 0.44, 18, p2Color], [0.42, 0.16, 12, '#ffffff']
      ];
      ctx.globalAlpha = 0.55;
      for (const [rx, ry, len, col] of sparks) {
        const sx = W * rx, sy = H * ry;
        const sg = ctx.createLinearGradient(sx, sy - len, sx, sy + len);
        sg.addColorStop(0, 'transparent');
        sg.addColorStop(0.5, col);
        sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg;
        ctx.fillRect(sx - 2, sy - len, 4, len * 2);
      }
    } else if (ambient === 'spotlight-sway') {
      ctx.globalAlpha = 0.26;
      const drawSpot = (cx, col) => {
        const sg = ctx.createLinearGradient(cx, -80, cx, 1180);
        sg.addColorStop(0, col); sg.addColorStop(0.78, 'transparent');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(cx - 38, -80); ctx.lineTo(cx + 38, -80);
        ctx.lineTo(cx + 310, 1180); ctx.lineTo(cx - 310, 1180);
        ctx.closePath(); ctx.fill();
      };
      drawSpot(W * 0.28, p1Color);
      drawSpot(W * 0.72, p2Color);
    } else if (ambient === 'scanline-crt') {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 2);
      const cg = ctx.createLinearGradient(0, 320, 0, 430);
      cg.addColorStop(0, 'transparent');
      cg.addColorStop(0.5, 'rgba(255,255,255,0.08)');
      cg.addColorStop(1, 'transparent');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 320, W, 110);
    }
    ctx.restore();
  }

  function drawFlagWatermark(ctx, flagIm, side, wmOp) {
    if (!flagIm || wmOp <= 0) return;
    const wmW = 820, wmH = 540;
    const tmp = document.createElement('canvas');
    tmp.width = wmW; tmp.height = wmH;
    const tg = tmp.getContext('2d');
    drawCoverImage(tg, flagIm, 0, 0, wmW, wmH);
    tg.globalCompositeOperation = 'destination-in';
    const mx = side === 'left' ? wmW * 0.45 : wmW * 0.55;
    const my = wmH * 0.5;
    const mg = tg.createRadialGradient(mx, my, wmW * 0.1, mx, my, wmW * 0.45);
    mg.addColorStop(0, 'rgba(0,0,0,1)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    tg.fillStyle = mg;
    tg.fillRect(0, 0, wmW, wmH);

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, wmOp / 100));
    ctx.drawImage(tmp, side === 'left' ? 40 : (W - 40 - wmW), 120);
    ctx.restore();
  }

  // ===========================================================================
  // 4. PERSONAJES, AVATARES Y BARRAS CLÁSICAS
  // ===========================================================================
  function drawCharacterSlot(ctx, im, cx, zoom, offX, offY, flip, shadowAlpha, dim) {
    if (!im || !im.naturalHeight) return null;
    const maxH = 920;
    const baseScale = Math.min((960 * 0.94) / im.naturalWidth, maxH / im.naturalHeight);
    const scale = baseScale * (zoom / 100);
    const dw = im.naturalWidth * scale;
    const dh = im.naturalHeight * scale;
    const dx = cx + offX;
    const dy = H * 0.5 + offY;

    ctx.save();
    if (dim) {
      ctx.globalAlpha = 0.24;
      ctx.filter = 'blur(2px) saturate(1.1)';
    } else if (shadowAlpha > 0) {
      ctx.shadowColor = `rgba(0,0,0,${shadowAlpha.toFixed(2)})`;
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 18;
    }
    ctx.translate(dx, dy);
    ctx.scale(flip ? -1 : 1, 1);
    ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    return { x: dx - dw / 2, y: dy - dh / 2, w: dw, h: dh };
  }

  function drawHeroAvatar(ctx, im, cx, borderColor) {
    if (!im || !im.naturalWidth) return;
    const sz = 450;
    const x = cx - sz / 2;
    const y = (H - sz) / 2 - 60;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.68)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
    ctx.beginPath(); ctx.roundRect(x, y, sz, sz, 28);
    ctx.fillStyle = '#10131e'; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.clip();
    drawCoverImage(ctx, im, x, y, sz, sz);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(x, y, sz, sz, 28); ctx.stroke();
    ctx.restore();
  }

  function drawFallbackEmblem(ctx, label, cx, fontFamily) {
    const r = 170, cy = H / 2 - 60;
    ctx.save();
    ctx.fillStyle = 'rgba(12,15,24,0.55)';
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = `900 132px ${fontFamily}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + 6);
    ctx.restore();
  }

  function drawClassicBarsOverlay(ctx, barsIm, bar1Color, bar2Color) {
    if (!barsIm || !barsIm.naturalWidth) return;
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = H;
    const tg = tmp.getContext('2d');

    // Contorno negro sutil + colorización por mitades
    tg.drawImage(barsIm, 0, 0, W, H);
    tg.globalCompositeOperation = 'source-in';
    tg.fillStyle = bar1Color || '#ffffff';
    tg.fillRect(0, 0, W / 2, H);
    tg.fillStyle = bar2Color || '#ffffff';
    tg.fillRect(W / 2, 0, W / 2, H);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.92)';
    ctx.shadowBlur = 8;
    ctx.drawImage(tmp, 0, 0);
    ctx.restore();
  }

  // ===========================================================================
  // 5. DIVIDER CENTRAL (10 ESTILOS CON divW Y divTilt)
  // ===========================================================================
  function drawDivider(ctx, style, divW, divTilt, divColor, p1Color, p2Color, emblemText, fontFamily) {
    if (!style || style === 'none' || divW <= 0) return;

    ctx.save();
    // Pivote exacto en el centro del emblema (960, 507.6 = 47% de 1080)
    const pivotX = 960, pivotY = H * 0.47;
    const skewRad = (divTilt || 0) * Math.PI / 180;
    ctx.translate(pivotX, pivotY);
    ctx.transform(1, 0, Math.tan(skewRad), 1, 0, 0);

    const x = -divW / 2, y = -700, h = 1400;

    if (style === 'x-tape') {
      ctx.fillStyle = divColor;
      ctx.fillRect(x, y, divW, h);
      ctx.strokeStyle = '#0a0b10'; ctx.lineWidth = 3;
      ctx.strokeRect(x, y, divW, h);
      ctx.beginPath();
      for (let yy = y; yy < y + h; yy += 30) {
        ctx.moveTo(-6, yy + 9); ctx.lineTo(6, yy + 21);
        ctx.moveTo(6, yy + 9); ctx.lineTo(-6, yy + 21);
      }
      ctx.strokeStyle = '#0a0b10'; ctx.lineWidth = 3.2; ctx.stroke();
    } else if (style === 'chevron-stream') {
      ctx.fillStyle = '#0a0b10';
      ctx.fillRect(x, y, divW, h);
      ctx.strokeStyle = divColor; ctx.lineWidth = 2.5;
      ctx.strokeRect(x, y, divW, h);
      ctx.beginPath();
      for (let yy = y; yy < y + h; yy += 28) {
        ctx.moveTo(-8, yy + 8); ctx.lineTo(0, yy + 18); ctx.lineTo(8, yy + 8);
      }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.stroke();
    } else if (style === 'hazard-scroll') {
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, divW, h); ctx.clip();
      ctx.fillStyle = '#09090d'; ctx.fillRect(x, y, divW, h);
      ctx.fillStyle = divColor;
      for (let yy = y - 60; yy < y + h + 60; yy += 32) {
        ctx.beginPath();
        ctx.moveTo(x - 10, yy); ctx.lineTo(x + divW + 10, yy - 24);
        ctx.lineTo(x + divW + 10, yy - 8); ctx.lineTo(x - 10, yy + 16);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#09090d'; ctx.lineWidth = 3; ctx.strokeRect(x, y, divW, h);
    } else if (style === 'energy-beam') {
      ctx.shadowColor = divColor; ctx.shadowBlur = 32;
      const eg = ctx.createLinearGradient(0, -540, 0, 540);
      eg.addColorStop(0, p1Color); eg.addColorStop(0.25, '#ffffff');
      eg.addColorStop(0.5, divColor); eg.addColorStop(0.75, '#ffffff'); eg.addColorStop(1, p2Color);
      ctx.fillStyle = eg;
      ctx.fillRect(x, y, divW, h);
    } else if (style === 'lightning-crack') {
      ctx.shadowColor = divColor; ctx.shadowBlur = 18;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(3, divW * 0.22);
      ctx.beginPath();
      for (let yy = y; yy < y + h; yy += 120) {
        ctx.moveTo(0, yy);
        ctx.lineTo(divW * 0.35, yy + 22);
        ctx.lineTo(-divW * 0.35, yy + 48);
        ctx.lineTo(divW * 0.3, yy + 74);
        ctx.lineTo(-divW * 0.28, yy + 98);
        ctx.lineTo(0, yy + 120);
      }
      ctx.stroke();
    } else if (style === 'scan-rail') {
      ctx.fillStyle = 'rgba(8,12,20,0.72)';
      ctx.fillRect(x, y, divW, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, divW, h);
      for (let yy = y; yy < y + h; yy += 160) {
        ctx.fillStyle = divColor; ctx.fillRect(x + 2, yy + 40, divW - 4, 26);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2, yy + 66, divW - 4, 6);
        ctx.fillStyle = divColor; ctx.fillRect(x + 2, yy + 72, divW - 4, 12);
      }
    } else if (style === 'ticker-vs') {
      ctx.fillStyle = '#0a0b10';
      ctx.fillRect(x, y, divW, h);
      ctx.strokeStyle = divColor; ctx.lineWidth = 2.5;
      ctx.strokeRect(x, y, divW, h);
      ctx.save();
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = divColor;
      ctx.font = `900 18px ${fontFamily}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const label = `${(emblemText || 'VS').toUpperCase()}  ·  FIGHT  ·  `.repeat(12);
      ctx.fillText(label, 0, 0);
      ctx.restore();
    } else if (style === 'solid-glow') {
      ctx.shadowColor = divColor; ctx.shadowBlur = 20;
      const sg = ctx.createLinearGradient(0, -500, 0, 500);
      sg.addColorStop(0, 'transparent');
      sg.addColorStop(0.2, divColor);
      sg.addColorStop(0.5, '#ffffff');
      sg.addColorStop(0.8, divColor);
      sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg;
      ctx.fillRect(x, y, divW, h);
    } else if (style === 'hairline') {
      const hg = ctx.createLinearGradient(0, -500, 0, 500);
      hg.addColorStop(0, 'transparent');
      hg.addColorStop(0.5, divColor);
      hg.addColorStop(1, 'transparent');
      ctx.fillStyle = hg;
      ctx.fillRect(x, y, divW, h);
    }
    ctx.restore();
  }

  // ===========================================================================
  // 6. MARCOS EXTERIORES (9 FRAMES)
  // ===========================================================================
  function drawFrame(ctx, frame, frameColor, frameAccent) {
    if (!frame || frame === 'none') return;
    ctx.save();
    if (frame === 'arcade-teeth') {
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 66);
      ctx.lineTo(W * 0.91, 66); ctx.lineTo(W * 0.88, 38); ctx.lineTo(W * 0.63, 38);
      ctx.lineTo(W * 0.60, 66); ctx.lineTo(W * 0.40, 66); ctx.lineTo(W * 0.37, 38);
      ctx.lineTo(W * 0.12, 38); ctx.lineTo(W * 0.09, 66); ctx.lineTo(0, 66);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = frameAccent; ctx.lineWidth = 4; ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, H - 60); ctx.lineTo(W * 0.09, H - 60); ctx.lineTo(W * 0.12, H - 33);
      ctx.lineTo(W * 0.37, H - 33); ctx.lineTo(W * 0.40, H - 60); ctx.lineTo(W * 0.60, H - 60);
      ctx.lineTo(W * 0.63, H - 33); ctx.lineTo(W * 0.88, H - 33); ctx.lineTo(W * 0.91, H - 60);
      ctx.lineTo(W, H - 60); ctx.lineTo(W, H); ctx.lineTo(0, H);
      ctx.closePath(); ctx.fill();
    } else if (frame === 'cinematic-bars') {
      ctx.fillStyle = frameColor;
      ctx.fillRect(0, 0, W, 42);
      ctx.fillRect(0, H - 48, W, 48);
      ctx.fillStyle = frameAccent;
      ctx.fillRect(0, 40, W, 2);
      ctx.fillRect(0, H - 48, W, 2);
    } else if (frame === 'double-gold') {
      ctx.strokeStyle = frameColor; ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, W - 36, H - 36);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(24, 24, W - 48, H - 48);
    } else if (frame === 'cyber-corners') {
      const m = 22, l = 70, t = 4;
      ctx.fillStyle = frameColor;
      ctx.fillRect(m, m, l, t); ctx.fillRect(m, m, t, l);
      ctx.fillRect(m, H - m - t, l, t); ctx.fillRect(m, H - m - l, t, l);
      ctx.fillStyle = frameAccent;
      ctx.fillRect(W - m - l, m, l, t); ctx.fillRect(W - m - t, m, t, l);
      ctx.fillRect(W - m - l, H - m - t, l, t); ctx.fillRect(W - m - t, H - m - l, t, l);
    } else if (frame === 'hazard-tape') {
      const drawBand = (yy) => {
        ctx.save();
        ctx.beginPath(); ctx.rect(0, yy, W, 22); ctx.clip();
        ctx.fillStyle = frameColor; ctx.fillRect(0, yy, W, 22);
        ctx.fillStyle = frameAccent;
        for (let x = -40; x < W + 40; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x, yy + 22); ctx.lineTo(x + 18, yy);
          ctx.lineTo(x + 36, yy); ctx.lineTo(x + 18, yy + 22);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      };
      drawBand(0);
      drawBand(H - 22);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 22, W, 3);
      ctx.fillRect(0, H - 25, W, 3);
    } else if (frame === 'manga-ink') {
      ctx.strokeStyle = frameAccent; ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, W - 14, H - 14);
      ctx.strokeStyle = frameColor; ctx.lineWidth = 8;
      ctx.strokeRect(18, 18, W - 36, H - 36);
    } else if (frame === 'neon-tube') {
      ctx.shadowColor = frameColor; ctx.shadowBlur = 22;
      ctx.strokeStyle = frameColor; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(16, 16, W - 32, H - 32, 12); ctx.stroke();
      ctx.shadowColor = frameAccent; ctx.shadowBlur = 12;
      ctx.stroke();
    } else if (frame === 'minimal-line') {
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = frameColor; ctx.lineWidth = 1.5;
      ctx.strokeRect(18, 18, W - 36, H - 36);
    }
    ctx.restore();
  }

  // ===========================================================================
  // 7. TOP HEADER (6 CABECERAS)
  // ===========================================================================
  function drawHeader(ctx, st, d, fontFamily) {
    const style = st.headerStyle || d.header || 'trapezoid';
    if (style === 'none') return null;

    const scale = (st.headerScale ?? 100) / 100;
    const hdrY = st.headerOffsetY ?? 0;
    const eyebrow = (st.tournament || '').trim().toUpperCase();
    const round = (st.matchPhase || '').trim().toUpperCase();
    const format = (st.format || '').trim().toUpperCase();
    if (!eyebrow && !round && !format) return null;

    ctx.save();
    ctx.translate(W / 2, hdrY);
    ctx.scale(scale, scale);

    ctx.font = `900 40px ${fontFamily}`;
    const roundW = round ? ctx.measureText(round).width : 0;
    ctx.font = `900 22px ${fontFamily}`;
    const fmtW = format ? ctx.measureText(format).width + 24 : 0;
    ctx.font = `800 20px "Barlow Condensed", sans-serif`;
    const eyeW = eyebrow ? ctx.measureText(eyebrow).width + eyebrow.length * 4 : 0;

    const contentW = Math.max(roundW + (fmtW ? fmtW + 14 : 0), eyeW, 240);
    const boxW = style === 'full-ribbon' ? W / scale : Math.min(W * 0.9 / scale, contentW + 130);
    const topMargin = style === 'floating-pill' ? 14 : (style === 'hex-crest' ? 8 : (style === 'skew-tag' ? 12 : (style === 'minimal-text' ? 18 : 0)));
    const boxH = (eyebrow && round) ? 98 : 68;
    const left = -boxW / 2;

    if (style !== 'minimal-text') {
      ctx.save();
      if (style === 'skew-tag') ctx.transform(1, 0, -0.21, 1, 0, 0);
      ctx.shadowColor = 'rgba(0,0,0,0.52)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;

      ctx.beginPath();
      if (style === 'trapezoid') {
        ctx.moveTo(left, topMargin);
        ctx.lineTo(left + boxW, topMargin);
        ctx.lineTo(left + boxW - 34, topMargin + boxH);
        ctx.lineTo(left + 34, topMargin + boxH);
        ctx.closePath();
      } else if (style === 'floating-pill') {
        ctx.roundRect(left, topMargin, boxW, boxH, 999);
      } else if (style === 'hex-crest') {
        const my = topMargin + boxH / 2;
        ctx.moveTo(left + 30, topMargin);
        ctx.lineTo(left + boxW - 30, topMargin);
        ctx.lineTo(left + boxW, my);
        ctx.lineTo(left + boxW - 30, topMargin + boxH);
        ctx.lineTo(left + 30, topMargin + boxH);
        ctx.lineTo(left, my);
        ctx.closePath();
      } else {
        ctx.rect(left, topMargin, boxW, boxH);
      }

      ctx.fillStyle = resolveCssFill(ctx, st.headerBg || d.headerBg, left, topMargin, boxW, boxH, '#0a0c13');
      ctx.fill();
      ctx.shadowBlur = 0;

      if (style === 'floating-pill') {
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.stroke();
      }
      if (style !== 'hex-crest') {
        ctx.strokeStyle = st.accentColor || d.accent; ctx.lineWidth = 4;
        ctx.beginPath();
        if (style === 'trapezoid') {
          ctx.moveTo(left + 34, topMargin + boxH); ctx.lineTo(left + boxW - 34, topMargin + boxH);
        } else if (style === 'floating-pill') {
          ctx.moveTo(left + 30, topMargin + boxH); ctx.lineTo(left + boxW - 30, topMargin + boxH);
        } else {
          ctx.moveTo(left, topMargin + boxH); ctx.lineTo(left + boxW, topMargin + boxH);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    let textY = topMargin + (eyebrow && round ? 28 : boxH / 2 + 2);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (eyebrow) {
      ctx.fillStyle = st.accentColor || d.accent;
      ctx.font = `800 20px "Barlow Condensed", sans-serif`;
      ctx.fillText(eyebrow, 0, textY);
      textY += 38;
    }

    if (round || format) {
      const totalRowW = roundW + (format ? fmtW + 14 : 0);
      let rx = -totalRowW / 2;
      if (round) {
        ctx.fillStyle = st.headerText || d.headerText || '#ffffff';
        ctx.font = `900 40px ${fontFamily}`;
        ctx.textAlign = 'left';
        ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
        ctx.fillText(round, rx, textY);
        ctx.shadowBlur = 0;
        rx += roundW + 14;
      }
      if (format) {
        const py = textY - 15;
        ctx.fillStyle = st.accentColor || d.accent;
        ctx.beginPath(); ctx.roundRect(rx, py, fmtW, 30, 5); ctx.fill();
        ctx.fillStyle = '#090b10';
        ctx.font = `900 21px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.fillText(format, rx + fmtW / 2, textY + 1);
      }
    }
    ctx.restore();

    return {
      x: W / 2 - (boxW * scale) / 2,
      y: hdrY + topMargin * scale,
      w: boxW * scale,
      h: boxH * scale
    };
  }

  // ===========================================================================
  // 8. EMBLEMA CENTRAL VS (10 ESTILOS)
  // ===========================================================================
  function drawEmblem(ctx, st, d, fontFamily) {
    const style = st.emblemStyle || d.emblem || 'winged';
    if (style === 'none') return null;

    const scale = (st.emblemScale ?? 100) / 100;
    const cy = H * 0.47 + (st.emblemOffsetY ?? 0);
    const txt = (st.emblemText && st.emblemText.trim()) ? st.emblemText.trim() : 'VS';
    const accent = st.accentColor || d.accent;

    ctx.save();
    ctx.translate(W / 2, cy);
    ctx.scale(scale, scale);

    if (style === 'winged') {
      const drawWing = (dir) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.translate(92, -14);
        ctx.transform(1, 0, -0.53, 1, 0, 0);
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
        ctx.fillRect(0, 2, 112, 7); ctx.strokeRect(0, 2, 112, 7);
        ctx.fillRect(0, 19, 80, 7); ctx.strokeRect(0, 19, 80, 7);
        ctx.restore();
      };
      drawWing(-1);
      drawWing(1);
    } else if (style === 'diamond-shield') {
      ctx.save();
      ctx.rotate(Math.PI / 4);
      ctx.shadowColor = accent; ctx.shadowBlur = 26;
      const g = ctx.createLinearGradient(-85, -85, 85, 85);
      g.addColorStop(0, '#121726'); g.addColorStop(1, '#06080f');
      ctx.fillStyle = g;
      ctx.fillRect(-85, -85, 170, 170);
      ctx.strokeStyle = accent; ctx.lineWidth = 4;
      ctx.strokeRect(-85, -85, 170, 170);
      ctx.restore();
    } else if (style === 'circle-ring') {
      ctx.save();
      ctx.shadowColor = accent; ctx.shadowBlur = 24;
      const cg = ctx.createRadialGradient(0, 0, 40, 0, 0, 96);
      cg.addColorStop(0, 'rgba(10,14,26,0.92)'); cg.addColorStop(1, 'transparent');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.fill();
      ctx.setLineDash([16, 10]);
      ctx.strokeStyle = accent; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    } else if (style === 'hex-core') {
      ctx.save();
      ctx.shadowColor = accent; ctx.shadowBlur = 22;
      const hg = ctx.createLinearGradient(-90, -80, 90, 80);
      hg.addColorStop(0, st.p1Color || d.p1);
      hg.addColorStop(0.45, '#0b1020');
      hg.addColorStop(1, st.p2Color || d.p2);
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(-51, -90); ctx.lineTo(51, -90); ctx.lineTo(102, 0);
      ctx.lineTo(51, 90); ctx.lineTo(-51, 90); ctx.lineTo(-102, 0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (style === 'comic-burst') {
      ctx.save();
      ctx.shadowColor = '#09090d'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 8;
      ctx.fillStyle = accent;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI * 2) / 16 - Math.PI / 2;
        const rad = i % 2 === 0 ? 120 : 62;
        const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (style === 'slash-bolt') {
      ctx.save();
      ctx.rotate(-28 * Math.PI / 180);
      ctx.shadowColor = accent; ctx.shadowBlur = 24;
      const sg = ctx.createLinearGradient(-115, 0, 115, 0);
      sg.addColorStop(0, 'transparent'); sg.addColorStop(0.25, accent);
      sg.addColorStop(0.5, '#ffffff'); sg.addColorStop(0.75, accent); sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg;
      ctx.fillRect(-115, -7, 230, 14);
      ctx.restore();
    }

    // Texto del emblema
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (style === 'pill-tag') {
      ctx.font = `900 76px ${fontFamily}`;
      const tw = ctx.measureText(txt).width + 64;
      ctx.fillStyle = resolveCssFill(ctx, st.headerBg || d.headerBg, -tw / 2, -46, tw, 92, '#0a0c13');
      ctx.beginPath(); ctx.roundRect(-tw / 2, -46, tw, 92, 14); ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = st.headerText || d.headerText || '#ffffff';
      ctx.fillText(txt, 0, 3);
    } else if (style === 'monolith') {
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.font = `900 210px ${fontFamily}`;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.strokeText(txt, 0, 0);
      ctx.restore();
    } else if (style === 'minimal-text') {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.font = `900 84px ${fontFamily}`;
      ctx.fillStyle = st.headerText || d.headerText || '#ffffff';
      ctx.fillText(txt, 0, 0);
      ctx.restore();
    } else {
      const fSize = style === 'diamond-shield' ? 84 : (style === 'circle-ring' || style === 'hex-core' ? 82 : (style === 'comic-burst' ? 92 : (style === 'slash-bolt' ? 118 : 108)));
      ctx.font = `italic 900 ${fSize}px ${fontFamily}`;
      ctx.lineJoin = 'round';
      if (style === 'comic-burst') {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.strokeText(txt, 0, 2);
        ctx.fillStyle = '#09090d'; ctx.fillText(txt, 0, 2);
      } else if (style === 'slash-bolt') {
        ctx.strokeStyle = '#0c0806'; ctx.lineWidth = 10; ctx.strokeText(txt, 0, 2);
        const tg = ctx.createLinearGradient(0, -50, 0, 50);
        tg.addColorStop(0.1, '#ffffff');
        tg.addColorStop(0.62, accent);
        tg.addColorStop(1, st.p1Color || d.p1);
        ctx.fillStyle = tg; ctx.fillText(txt, 0, 2);
      } else {
        ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
        if (style !== 'diamond-shield') {
          ctx.strokeStyle = '#0a0c12'; ctx.lineWidth = style === 'circle-ring' ? 4 : 11;
          ctx.strokeText(txt, 0, 2);
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillText(txt, 0, 2);
      }
    }
    ctx.restore();

    const hitSz = 220 * scale;
    return { x: W / 2 - hitSz / 2, y: cy - hitSz / 2, w: hitSz, h: hitSz };
  }

  // ===========================================================================
  // 9. PLACAS DE JUGADOR (9 ESTILOS + BANDERAS + TWITTER + SPONSOR + SCORE)
  // ===========================================================================
  function buildPlatePath(style, x, y, w, h, isLeft) {
    const p = new Path2D();
    if (style === 't8-blade') {
      if (isLeft) {
        p.moveTo(x + 24, y); p.lineTo(x + w, y);
        p.lineTo(x + w - 24, y + h); p.lineTo(x, y + h);
      } else {
        p.moveTo(x, y); p.lineTo(x + w - 24, y);
        p.lineTo(x + w, y + h); p.lineTo(x + 24, y + h);
      }
      p.closePath();
    } else if (style === 'hex-plate') {
      p.moveTo(x + 28, y); p.lineTo(x + w - 28, y); p.lineTo(x + w, y + h / 2);
      p.lineTo(x + w - 28, y + h); p.lineTo(x + 28, y + h); p.lineTo(x, y + h / 2);
      p.closePath();
    } else if (style === 'glass-pill') {
      p.roundRect(x, y, w, h, 20);
    } else if (style === 'stacked-banner') {
      p.roundRect(x, y, w, h, 12);
    } else if (style === 'corner-ribbon') {
      p.roundRect(x, y, w, h, isLeft ? [0, 12, 12, 0] : [12, 0, 0, 12]);
    } else if (style === 'arcade-box') {
      p.roundRect(x, y, w, h, 6);
    } else if (style === 'floating-clean') {
      p.roundRect(x, y, w, h, 4);
    } else {
      p.rect(x, y, w, h);
    }
    return p;
  }

  function applyGlassBackdrop(ctx, clipPath, x, y, w, h) {
    // Copia la región del fondo ya dibujada y aplica blur para simular frosted glass
    const pad = 20;
    const sx = Math.max(0, Math.floor(x - pad));
    const sy = Math.max(0, Math.floor(y - pad));
    const sw = Math.min(W - sx, Math.ceil(w + pad * 2));
    const sh = Math.min(H - sy, Math.ceil(h + pad * 2));
    if (sw <= 0 || sh <= 0) return;

    const tmp = document.createElement('canvas');
    tmp.width = sw; tmp.height = sh;
    tmp.getContext('2d').drawImage(ctx.canvas, sx, sy, sw, sh, 0, 0, sw, sh);

    ctx.save();
    ctx.clip(clipPath);
    ctx.filter = 'blur(14px) saturate(135%)';
    ctx.drawImage(tmp, sx, sy);
    ctx.restore();
  }

  async function drawPlate(ctx, side, player, st, d, avIm, flagIms, isHero, fontFamily) {
    const isLeft = side === 'p1';
    const style = st.plateStyle || d.plate || 'arcade-box';
    const pScale = (st.plateScale ?? 100) / 100;
    const pW = st.plateWidth ?? 790;
    const pH = 142;
    const pBot = st.plateBottom ?? d.plateBottom ?? 158;
    const pColor = isLeft ? (st.p1Color || d.p1) : (st.p2Color || d.p2);
    const accent = st.accentColor || d.accent;
    const pTextCol = st.plateText || d.plateText || '#ffffff';

    const rawX = style === 'corner-ribbon'
      ? (isLeft ? 0 : W - pW)
      : (isLeft ? 62 : W - 62 - pW);
    const rawY = H - pBot - pH;

    const originX = isLeft ? rawX : rawX + pW;
    const originY = rawY + pH;

    ctx.save();
    ctx.globalAlpha = Math.max(0.1, Math.min(1, (st.plateOpacity ?? 96) / 100));
    ctx.translate(originX, originY);
    ctx.scale(pScale, pScale);
    if (style === 'comic-skew') ctx.transform(1, 0, -0.122, 1, 0, 0);
    ctx.translate(-originX, -originY);

    const path = buildPlatePath(style, rawX, rawY, pW, pH, isLeft);

    if (style === 'glass-pill' || style === 'luxury-thin') {
      applyGlassBackdrop(ctx, path, rawX, rawY, pW, pH);
    }

    // Sombra + Fondo
    ctx.save();
    if (style === 'comic-skew') {
      ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 10; ctx.shadowOffsetY = 10;
    } else if (style === 'arcade-box') {
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 32; ctx.shadowOffsetY = 16;
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.58)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
    }
    ctx.fillStyle = resolveCssFill(ctx, st.plateBg || d.plateBg, rawX, rawY, pW, pH, 'rgba(8,10,16,0.95)');
    ctx.fill(path);
    ctx.restore();

    // Bordes según arquitectura de placa
    ctx.save();
    if (style === 'arcade-box') {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2.5; ctx.stroke(path);
      ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fillRect(rawX + 2, rawY, pW - 4, 4);
      ctx.fillStyle = pColor; ctx.fillRect(isLeft ? rawX : rawX + pW - 10, rawY, 10, pH);
    } else if (style === 't8-blade') {
      ctx.clip(path);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(rawX, rawY, pW, 2);
      ctx.fillStyle = pColor; ctx.fillRect(rawX, rawY + pH - 5, pW, 5);
    } else if (style === 'glass-pill') {
      ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.lineWidth = 1.5; ctx.stroke(path);
      ctx.clip(path);
      ctx.fillStyle = pColor; ctx.fillRect(isLeft ? rawX : rawX + pW - 7, rawY, 7, pH);
    } else if (style === 'floating-clean') {
      ctx.fillStyle = pColor; ctx.fillRect(rawX, rawY + pH - 4, pW, 4);
    } else if (style === 'corner-ribbon') {
      ctx.fillStyle = pColor; ctx.fillRect(isLeft ? rawX + pW - 8 : rawX, rawY, 8, pH);
    } else if (style === 'hex-plate') {
      ctx.clip(path);
      ctx.fillStyle = pColor;
      ctx.fillRect(rawX, rawY, pW, 2);
      ctx.fillRect(rawX, rawY + pH - 4, pW, 4);
    } else if (style === 'comic-skew') {
      ctx.strokeStyle = accent; ctx.lineWidth = 3.5; ctx.stroke(path);
    } else if (style === 'stacked-banner') {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2; ctx.stroke(path);
      ctx.clip(path);
      ctx.fillStyle = pColor; ctx.fillRect(rawX, rawY, pW, 4);
    } else if (style === 'luxury-thin') {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke(path);
      ctx.fillStyle = pColor; ctx.fillRect(rawX, rawY + pH - 2, pW, 2);
    }
    ctx.restore();

    // Des-inclinar contenido en comic-skew para legibilidad
    if (style === 'comic-skew') {
      ctx.translate(originX, originY);
      ctx.transform(1, 0, 0.122, 1, 0, 0);
      ctx.translate(-originX, -originY);
    }

    const padSide = (style === 't8-blade' || style === 'hex-plate' || style === 'corner-ribbon') ? 44 : 28;
    const avMode = st.avatarMode || 'hero-fallback';
    const showBadge = Boolean(avIm && !isHero && avMode !== 'off');
    const showScore = Boolean(st.showScore);

    let innerLeft = rawX + padSide;
    let innerRight = rawX + pW - padSide;

    if (showScore) {
      const sbW = 84, sbH = 94;
      const sbX = isLeft ? (innerRight - sbW) : innerLeft;
      const sbY = rawY + (pH - sbH) / 2;
      ctx.fillStyle = pColor;
      ctx.beginPath(); ctx.roundRect(sbX, sbY, sbW, sbH, 10); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 54px ${fontFamily}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(player.score ?? 0), sbX + sbW / 2, sbY + sbH / 2 + 2);
      if (isLeft) innerRight -= sbW + 18;
      else innerLeft += sbW + 18;
    }

    if (showBadge) {
      const bSz = 98;
      const bx = isLeft ? innerLeft : (innerRight - bSz);
      const by = rawY + (pH - bSz) / 2;
      const rad = style === 'glass-pill' ? 49 : 14;
      ctx.save();
      ctx.beginPath(); ctx.roundRect(bx, by, bSz, bSz, rad); ctx.clip();
      drawCoverImage(ctx, avIm, bx, by, bSz, bSz);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(bx, by, bSz, bSz, rad); ctx.stroke();
      if (isLeft) innerLeft += bSz + 20;
      else innerRight -= bSz + 20;
    }

    const textAnchorX = isLeft ? innerLeft : innerRight;
    const maxTextW = Math.max(120, innerRight - innerLeft);

    // Fila superior: Banderas + Sponsor + Bracket + @Twitter
    const fScale = (st.flagSize ?? 100) / 100;
    const fw = 44 * fScale, fh = 29 * fScale;
    let metaOffset = 0;

    for (const fim of flagIms) {
      if (!fim) continue;
      const fx = isLeft ? textAnchorX + metaOffset : textAnchorX - metaOffset - fw;
      const fy = rawY + 18;
      ctx.save();
      ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 3); ctx.clip();
      ctx.drawImage(fim, fx, fy, fw, fh);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1;
      ctx.strokeRect(fx, fy, fw, fh);
      metaOffset += fw + 8;
    }

    const metaParts = [];
    if (st.showSponsor !== false && player.sponsor) metaParts.push(player.sponsor.toUpperCase());
    if (player.bracket) metaParts.push(`[${player.bracket.toUpperCase()}]`);
    if (player.twitter) {
      const tw = player.twitter.trim().replace(/^@+/, '');
      if (tw) metaParts.push(`@${tw}`);
    }
    if (metaParts.length) {
      ctx.fillStyle = accent;
      ctx.font = '800 24px "Barlow Condensed", sans-serif';
      ctx.textAlign = isLeft ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(metaParts.join('  ·  '), isLeft ? textAnchorX + metaOffset : textAnchorX - metaOffset, rawY + 32, maxTextW - metaOffset);
    }

    // Nombre del Jugador (con auto-ajuste si es muy largo)
    const pName = (player.name || (isLeft ? 'JUGADOR 1' : 'JUGADOR 2')).trim();
    const baseNameSize = Math.round(60 * ((st.nameScale ?? 100) / 100));
    let nameSize = baseNameSize;
    ctx.font = `900 ${nameSize}px ${fontFamily}`;
    while (ctx.measureText(pName).width > maxTextW && nameSize > 26) {
      nameSize -= 2;
      ctx.font = `900 ${nameSize}px ${fontFamily}`;
    }
    ctx.fillStyle = pTextCol;
    ctx.textAlign = isLeft ? 'left' : 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
    ctx.fillText(pName, textAnchorX, rawY + 96);
    ctx.shadowBlur = 0;

    // Subtítulo de personaje(s)
    if (st.showCharName !== false) {
      const chars = [player.character, player.character2].filter(Boolean).join(' / ');
      if (chars) {
        ctx.save();
        ctx.globalAlpha = 0.76;
        ctx.fillStyle = pTextCol;
        ctx.font = '800 22px "Barlow Condensed", sans-serif';
        ctx.fillText(chars.toUpperCase(), textAnchorX, rawY + 124, maxTextW);
        ctx.restore();
      }
    }

    ctx.restore();

    return {
      x: isLeft ? rawX : rawX + pW * (1 - pScale),
      y: rawY + pH * (1 - pScale),
      w: pW * pScale,
      h: pH * pScale
    };
  }

  // ===========================================================================
  // 10. H2H PILL, LOGO Y SUBTÍTULO
  // ===========================================================================
  function drawExtras(ctx, st, d, logoIm, fontFamily) {
    const boxes = {};
    const accent = st.accentColor || d.accent;

    if (st.showH2H && (st.h2hP1 > 0 || st.h2hP2 > 0)) {
      const h2hBot = st.h2hOffsetY ?? 84;
      const txt = `HEAD-TO-HEAD   ${st.h2hP1} - ${st.h2hP2}`;
      ctx.save();
      ctx.font = '800 26px "Barlow Condensed", sans-serif';
      const tw = ctx.measureText(txt).width + 64;
      const bw = Math.max(260, tw), bh = 52;
      const bx = W / 2 - bw / 2, by = H - h2hBot - bh;
      ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      ctx.fillStyle = 'rgba(8,10,18,0.92)';
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 999); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(txt, W / 2, by + bh / 2 + 1);
      ctx.restore();
      boxes.h2h = { x: bx, y: by, w: bw, h: bh };
    }

    if (st.showLogo !== false && logoIm && logoIm.naturalWidth) {
      const lScale = (st.logoScale ?? 100) / 100;
      const baseScale = Math.min(260 / logoIm.naturalWidth, 120 / logoIm.naturalHeight, 1) * lScale;
      const lw = logoIm.naturalWidth * baseScale;
      const lh = logoIm.naturalHeight * baseScale;
      const pos = st.logoPos || 'bottom-left';
      const lx = pos === 'bottom-center' ? (W / 2 - lw / 2) : (pos.endsWith('right') ? (W - 44 - lw) : 44);
      const ly = pos.startsWith('top') ? 24 : (pos === 'bottom-right' ? (H - 56 - lh) : (H - 24 - lh));
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
      ctx.drawImage(logoIm, lx, ly, lw, lh);
      ctx.restore();
      boxes.logo = { x: lx, y: ly, w: lw, h: lh };
    }

    if (st.subtitle && st.subtitle.trim()) {
      ctx.save();
      ctx.font = '800 24px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 10;
      ctx.fillText(st.subtitle.trim().toUpperCase(), W - 48, H - 22);
      ctx.restore();
    }

    return boxes;
  }

  // ===========================================================================
  // RENDER PRINCIPAL (DEVUELVE HIT-BOXES PARA INTERACCIÓN EN STUDIO)
  // ===========================================================================
  async function renderToCanvas(canvas, state, options = {}) {
    if (!canvas || !state) return {};
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const designMap = global.FGC_VS_DESIGN_MAP || {};
    const d = designMap[state.design] || (global.FGC_VS_DESIGNS && global.FGC_VS_DESIGNS[0]) || {};
    const effFontName = (state.font && state.font !== 'theme') ? state.font : (d.font || 'Russo One');
    const fontFamily = FONT_STACKS[effFontName] || FONT_STACKS['Russo One'];

    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch {}
    }

    const flagsMap = global.FGC_FLAGS || {};
    const getFlagsFor = (p) => {
      if (state.flagMode === 'none') return [];
      const res = [];
      if ((state.flagMode === 'both' || state.flagMode === 'country') && p.flag && flagsMap[p.flag]) {
        res.push(flagsMap[p.flag]);
      }
      if ((state.flagMode === 'both' || state.flagMode === 'region') && p.region && p.region !== p.flag && flagsMap[p.region]) {
        res.push(flagsMap[p.region]);
      }
      return res;
    };

    const p1FlagsMeta = getFlagsFor(state.p1);
    const p2FlagsMeta = getFlagsFor(state.p2);

    const useClassicBars = state.useClassicBars === 'theme' ? Boolean(d.useClassicBars) : Boolean(state.useClassicBars);

    const [
      customBgIm, bgLeftIm, bgRightIm, barsIm, logoIm,
      p1CharIm, p1Char2Im, p2CharIm, p2Char2Im,
      p1AvIm, p2AvIm,
      p1FlagIms, p2FlagIms
    ] = await Promise.all([
      loadImage(state.customBgUrl || d.customBgDataUrl || ''),
      loadImage(extractUrlFromCss(d.bgLeft)),
      loadImage(extractUrlFromCss(d.bgRight)),
      useClassicBars ? loadImage('/static/Barras.png') : Promise.resolve(null),
      (state.showLogo !== false && state.logoUrl) ? loadImage(state.logoUrl) : Promise.resolve(null),
      loadImage(state.p1.charUrl || ''),
      loadImage(state.p1.char2Url || ''),
      loadImage(state.p2.charUrl || ''),
      loadImage(state.p2.char2Url || ''),
      loadImage(state.p1.avatarUrl || ''),
      loadImage(state.p2.avatarUrl || ''),
      Promise.all(p1FlagsMeta.map(f => loadSvg(f.svg))),
      Promise.all(p2FlagsMeta.map(f => loadSvg(f.svg)))
    ]);

    const effSplit = (state.split && state.split !== 'theme') ? state.split : (d.split || 'vertical');
    const effFrame = (state.frameStyle && state.frameStyle !== 'theme') ? state.frameStyle : (d.frame || 'none');
    const effDivider = (state.dividerStyle && state.dividerStyle !== 'theme') ? state.dividerStyle : (d.divider || 'none');
    const effEmblem = (state.emblemStyle && state.emblemStyle !== 'theme') ? state.emblemStyle : (d.emblem || 'winged');
    const effPlate = (state.plateStyle && state.plateStyle !== 'theme') ? state.plateStyle : (d.plate || 'arcade-box');
    const effHeader = (state.headerStyle && state.headerStyle !== 'theme') ? state.headerStyle : (d.header || 'trapezoid');
    const effPat = (state.pattern && state.pattern !== 'theme') ? state.pattern : (d.pat || 'none');
    const effAmbient = (state.ambient && state.ambient !== 'theme') ? state.ambient : (d.ambient || 'none');

    const effLightBg = (state.lightBgOverride !== null && state.lightBgOverride !== undefined && state.lightBgOverride !== 'theme')
      ? Boolean(state.lightBgOverride === true || state.lightBgOverride === 'true')
      : Boolean(d.lightBg);

    const st = {
      ...state,
      split: effSplit,
      frameStyle: effFrame,
      dividerStyle: effDivider,
      emblemStyle: effEmblem,
      plateStyle: effPlate,
      headerStyle: effHeader,
      pattern: effPat,
      ambient: effAmbient,
      p1Color: state.bgMode === 'custom' ? state.p1Color : (state.p1ColorOverride || d.p1),
      p2Color: state.bgMode === 'custom' ? state.p2Color : (state.p2ColorOverride || d.p2),
      accentColor: state.accentColor || d.accent,
      divColor: state.dividerColor || d.divColor,
      plateBg: state.plateBgOverride || d.plateBg,
      plateText: state.plateTextOverride || d.plateText,
      headerBg: state.headerBgOverride || d.headerBg,
      headerText: state.headerTextOverride || d.headerText,
      frameColor: state.frameColorOverride || d.frameColor || state.accentColor || d.accent,
      frameAccent: state.frameAccentOverride || d.frameAccent || '#ffffff',
      divW: (state.dividerWidth !== null && state.dividerWidth !== undefined && state.dividerWidth !== '') ? Number(state.dividerWidth) : (d.divW ?? 12),
      divTilt: (state.dividerTilt !== null && state.dividerTilt !== undefined && state.dividerTilt !== '') ? Number(state.dividerTilt) : (d.divTilt ?? 0),
      patOp: (state.patternOpacity !== null && state.patternOpacity !== undefined && state.patternOpacity !== '') ? Number(state.patternOpacity) : (d.patOp ?? 18),
      patScale: Number(state.patternScale ?? 100) / 100,
      wmOp: (state.wmOpacity !== null && state.wmOpacity !== undefined && state.wmOpacity !== '') ? Number(state.wmOpacity) : (d.wmOp ?? 0)
    };

    const hitBoxes = {};

    // 1. Backdrop + Splits
    drawBackdrop(ctx, st, d, customBgIm, bgLeftIm, bgRightIm);

    // 2. Patrón + Ambient FX
    if (st.bgMode !== 'transparent') {
      drawPatternLayer(ctx, st.pattern, st.patOp, st.patScale, effLightBg);
      drawAmbientLayer(ctx, st.ambient, st.p1Color, st.p2Color, st.accentColor);
    }

    // 3. Marcas de agua de banderas
    drawFlagWatermark(ctx, p1FlagIms[0], 'left', st.wmOp);
    drawFlagWatermark(ctx, p2FlagIms[0], 'right', st.wmOp);

    // 4. Divisor central
    drawDivider(ctx, st.dividerStyle, st.divW, st.divTilt, st.divColor, st.p1Color, st.p2Color, st.emblemText, fontFamily);

    // 5. Marco exterior
    drawFrame(ctx, st.frameStyle, st.frameColor, st.frameAccent);

    // 6. Personajes y Hero Avatars (con soporte 2v2 para 2XKO)
    const shadowAlpha = ((st.charShadow ?? 60) / 100) * 0.9;
    const avMode = (st.design === 'portrait-cards' && st.avatarMode === 'badge') ? 'portrait-hero' : (st.avatarMode || 'hero-fallback');
    const p1Hero = Boolean(p1AvIm && (avMode === 'portrait-hero' || (avMode === 'hero-fallback' && !p1CharIm && !p1Char2Im)));
    const p2Hero = Boolean(p2AvIm && (avMode === 'portrait-hero' || (avMode === 'hero-fallback' && !p2CharIm && !p2Char2Im)));

    if (p1Char2Im) {
      hitBoxes['p1-char2'] = drawCharacterSlot(ctx, p1Char2Im, 320, st.p1.zoom2 ?? 95, st.p1.x2 ?? -80, st.p1.y2 ?? 20, Boolean(st.p1.flip2), shadowAlpha, p1Hero);
    }
    if (p2Char2Im) {
      hitBoxes['p2-char2'] = drawCharacterSlot(ctx, p2Char2Im, 1600, st.p2.zoom2 ?? 95, st.p2.x2 ?? 80, st.p2.y2 ?? 20, st.p2.flip2 !== false, shadowAlpha, p2Hero);
    }
    if (p1CharIm) {
      hitBoxes['p1-char'] = drawCharacterSlot(ctx, p1CharIm, 480, st.p1.zoom ?? 100, st.p1.x ?? 0, st.p1.y ?? 0, Boolean(st.p1.flip), shadowAlpha, p1Hero);
    }
    if (p2CharIm) {
      hitBoxes['p2-char'] = drawCharacterSlot(ctx, p2CharIm, 1440, st.p2.zoom ?? 100, st.p2.x ?? 0, st.p2.y ?? 0, st.p2.flip !== false, shadowAlpha, p2Hero);
    }

    if (p1Hero) drawHeroAvatar(ctx, p1AvIm, 480, st.p1Color);
    else if (!p1CharIm && !p1Char2Im) drawFallbackEmblem(ctx, (st.p1.name || 'P1').slice(0, 2).toUpperCase(), 480, fontFamily);

    if (p2Hero) drawHeroAvatar(ctx, p2AvIm, 1440, st.p2Color);
    else if (!p2CharIm && !p2Char2Im) drawFallbackEmblem(ctx, (st.p2.name || 'P2').slice(0, 2).toUpperCase(), 1440, fontFamily);

    // 7. Barras Clásicas opcionales
    if (useClassicBars && barsIm) {
      drawClassicBarsOverlay(ctx, barsIm, st.bar1Color, st.bar2Color);
    }

    // 8. Header, Emblema VS, Placas y Extras
    hitBoxes.header = drawHeader(ctx, st, d, fontFamily);
    hitBoxes.emblem = drawEmblem(ctx, st, d, fontFamily);
    hitBoxes['p1-plate'] = await drawPlate(ctx, 'p1', st.p1, st, d, p1AvIm, p1FlagIms, p1Hero, fontFamily);
    hitBoxes['p2-plate'] = await drawPlate(ctx, 'p2', st.p2, st, d, p2AvIm, p2FlagIms, p2Hero, fontFamily);

    const extraBoxes = drawExtras(ctx, st, d, logoIm, fontFamily);
    Object.assign(hitBoxes, extraBoxes);

    // 9. Resaltado de selección solo en modo preview
    if (options.selectedKey && hitBoxes[options.selectedKey]) {
      const b = hitBoxes[options.selectedKey];
      ctx.save();
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.restore();
    }

    return hitBoxes;
  }

  async function exportGraphic(state, format = 'image/png', quality = 0.92, filePrefix = 'versus') {
    const offscreen = document.createElement('canvas');
    offscreen.width = W;
    offscreen.height = H;
    await renderToCanvas(offscreen, state, { selectedKey: null });

    return new Promise((resolve) => {
      offscreen.toBlob((blob) => {
        if (!blob) return resolve(false);
        const ext = format === 'image/jpeg' ? 'jpg' : (format === 'image/webp' ? 'webp' : 'png');
        const safe = `${state.p1?.name || 'p1'}-vs-${state.p2?.name || 'p2'}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filePrefix}-${safe}.${ext}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        resolve(true);
      }, format, quality);
    });
  }

  global.VersusCanvasEngine = {
    WIDTH: W,
    HEIGHT: H,
    FONT_STACKS,
    renderToCanvas,
    exportGraphic
  };
})(typeof window !== 'undefined' ? window : globalThis);
