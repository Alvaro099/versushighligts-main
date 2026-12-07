/**
 * Backdrop (9 splits), Patrones (9), Ambient FX (6) y Marcas de Agua de Banderas.
 */
import { W, H, resolveCssFill, drawCoverImage, clipPolygon } from './utils.js';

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
  } else if (pat === 'speedlines') {
    c.width = 160; c.height = 48;
    g.fillStyle = fill;
    g.fillRect(0, 6, 130, 3);
    g.fillRect(30, 20, 110, 2);
    g.fillRect(10, 36, 145, 4);
  } else if (pat === 'crosshatch') {
    c.width = 48; c.height = 48;
    g.strokeStyle = stroke; g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, 48); g.lineTo(48, 0);
    g.moveTo(0, 0); g.lineTo(48, 48);
    g.stroke();
  } else if (pat === 'circuit') {
    c.width = 120; c.height = 120;
    g.strokeStyle = stroke; g.fillStyle = fill; g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(0, 30); g.lineTo(42, 30); g.lineTo(64, 52); g.lineTo(120, 52);
    g.moveTo(24, 120); g.lineTo(24, 82); g.lineTo(48, 82);
    g.stroke();
    g.beginPath(); g.arc(48, 82, 5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(92, 52, 4, 0, Math.PI * 2); g.fill();
  } else {
    return null;
  }
  return c;
}

export function drawBackdrop(ctx, st, d, customBgIm, bgLeftIm, bgRightIm) {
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
  } else if (split === 'shatter-crack') {
    const crack = [
      [W * 0.52, 0], [W * 0.47, H * 0.18], [W * 0.535, H * 0.34],
      [W * 0.485, H * 0.50], [W * 0.54, H * 0.68], [W * 0.465, H * 0.85], [W * 0.51, H]
    ];
    drawHalf('left', [[0, 0], ...crack, [0, H]]);
    drawHalf('right', [...crack, [W, H], [W, 0]]);
  } else if (split === 'asymmetric-slash') {
    drawHalf('left', [[0, 0], [W * 0.64, 0], [W * 0.54, H], [0, H]]);
    drawHalf('right', [[W * 0.64, 0], [W, 0], [W, H], [W * 0.54, H]]);
  } else if (split === 'spotlight-duel') {
    ctx.fillStyle = '#06080f';
    ctx.fillRect(0, 0, W, H);
    if (customBgIm) {
      ctx.save(); ctx.globalAlpha = 0.28; drawCoverImage(ctx, customBgIm, 0, 0, W, H); ctx.restore();
    }
    const drawPool = (cx, col) => {
      const g = ctx.createRadialGradient(cx, H * 0.46, 20, cx, H * 0.46, 520);
      g.addColorStop(0, col); g.addColorStop(0.75, 'rgba(6,8,15,0.2)'); g.addColorStop(1, 'transparent');
      ctx.save(); ctx.globalAlpha = 0.62; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    };
    drawPool(W * 0.25, st.p1Color);
    drawPool(W * 0.75, st.p2Color);
  } else if (split === 'cinema-band') {
    ctx.fillStyle = '#07090e';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, H * 0.14, W, H * 0.72); ctx.clip();
    drawHalf('left', [[0, 0], [W * 0.52, 0], [W * 0.48, H], [0, H]]);
    drawHalf('right', [[W * 0.52, 0], [W, 0], [W, H], [W * 0.48, H]]);
    ctx.restore();
  } else {
    drawHalf('left', [[0, 0], [W / 2, 0], [W / 2, H], [0, H]]);
    drawHalf('right', [[W / 2, 0], [W, 0], [W, H], [W / 2, H]]);
  }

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

export function drawPatternLayer(ctx, pat, patOp, patScale, lightBg) {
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

export function drawAmbientLayer(ctx, ambient, p1Color, p2Color, accent) {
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

export function drawFlagWatermark(ctx, flagIm, side, wmOp) {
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

export function drawPostFxLayer(ctx, postFx, p1Color, p2Color) {
  if (!postFx || postFx === 'none') return;
  ctx.save();
  if (postFx === 'vignette-heavy') {
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.5, W * 0.68);
    vg.addColorStop(0, 'transparent');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  } else if (postFx === 'speedlines-radial') {
    const cx = W * 0.5, cy = H * 0.47;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    for (let i = 0; i < 64; i++) {
      const ang = (i * Math.PI * 2) / 64;
      const rIn = 340 + (i % 3) * 90;
      const rOut = 1250;
      ctx.lineWidth = (i % 4 === 0) ? 4 : 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
      ctx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
      ctx.stroke();
    }
  } else if (postFx === 'rim-glow') {
    ctx.globalCompositeOperation = 'screen';
    const g1 = ctx.createRadialGradient(W * 0.24, H * 0.46, 30, W * 0.24, H * 0.46, 440);
    g1.addColorStop(0, p1Color); g1.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.34; ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(W * 0.76, H * 0.46, 30, W * 0.76, H * 0.46, 440);
    g2.addColorStop(0, p2Color); g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
