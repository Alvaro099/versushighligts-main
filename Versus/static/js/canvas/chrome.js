/**
 * Chrome arquitectónico: Divisor central (10), Marco exterior (9), Cabecera (6) y Emblema VS (10).
 */
import { W, H, resolveCssFill } from './utils.js';

export function drawDivider(ctx, style, divW, divTilt, divColor, p1Color, p2Color, emblemText, fontFamily) {
  if (!style || style === 'none' || divW <= 0) return;

  ctx.save();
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

export function drawFrame(ctx, frame, frameColor, frameAccent) {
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
  } else if (frame === 'corner-slashes') {
    const s = 110;
    ctx.fillStyle = frameColor;
    [[0, 0, s, 0, 0, s], [W, 0, W - s, 0, W, s], [0, H, s, H, 0, H - s], [W, H, W - s, H, W, H - s]].forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = frameAccent; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(s, 0); ctx.lineTo(0, s);
    ctx.moveTo(W - s, 0); ctx.lineTo(W, s);
    ctx.moveTo(s, H); ctx.lineTo(0, H - s);
    ctx.moveTo(W - s, H); ctx.lineTo(W, H - s);
    ctx.stroke();
  } else if (frame === 'chamfered-hud') {
    const c = 46, m = 18;
    ctx.strokeStyle = frameColor; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(m + c, m); ctx.lineTo(W - m - c, m); ctx.lineTo(W - m, m + c);
    ctx.lineTo(W - m, H - m - c); ctx.lineTo(W - m - c, H - m); ctx.lineTo(m + c, H - m);
    ctx.lineTo(m, H - m - c); ctx.lineTo(m, m + c); ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = frameAccent; ctx.lineWidth = 1.5;
    ctx.strokeRect(m + 8, m + 8, W - (m + 8) * 2, H - (m + 8) * 2);
  } else if (frame === 'film-frame') {
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, W, 38);
    ctx.fillRect(0, H - 38, W, 38);
    ctx.fillStyle = frameColor;
    for (let x = 24; x < W - 24; x += 64) {
      ctx.beginPath(); ctx.roundRect(x, 10, 28, 18, 3); ctx.fill();
      ctx.beginPath(); ctx.roundRect(x, H - 28, 28, 18, 3); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawHeader(ctx, st, d, fontFamily) {
  const style = st.headerStyle || d.header || 'trapezoid';
  if (style === 'none') return null;

  const scale = (st.headerScale ?? 100) / 100;
  const hdrY = st.headerOffsetY ?? 0;
  const eyebrow = (st.tournament || '').trim().toUpperCase();
  const round = (st.matchPhase || '').trim().toUpperCase();
  const format = (st.format || '').trim().toUpperCase();
  if (!eyebrow && !round && !format) return null;

  if (style === 'corner-vod-tag') {
    ctx.save();
    ctx.translate(44, 34 + hdrY);
    ctx.scale(scale, scale);
    ctx.font = `900 34px ${fontFamily}`;
    const rW = round ? ctx.measureText(round).width : 0;
    const cw = Math.max(260, rW + 90), ch = (eyebrow && round) ? 84 : 58;
    ctx.fillStyle = resolveCssFill(ctx, st.headerBg || d.headerBg, 0, 0, cw, ch, '#0a0c13');
    ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, 8); ctx.fill();
    ctx.fillStyle = st.accentColor || d.accent;
    ctx.fillRect(0, 0, 8, ch);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    let ty = (eyebrow && round) ? 24 : ch / 2;
    if (eyebrow) {
      ctx.fillStyle = st.accentColor || d.accent;
      ctx.font = '800 18px "Barlow Condensed", sans-serif';
      ctx.fillText(eyebrow, 22, ty);
      ty += 32;
    }
    if (round || format) {
      ctx.fillStyle = st.headerText || d.headerText || '#ffffff';
      ctx.font = `900 34px ${fontFamily}`;
      ctx.fillText(`${round}${format ? ` · ${format}` : ''}`, 22, ty);
    }
    ctx.restore();
    return { x: 44, y: 34 + hdrY, w: 340 * scale, h: 84 * scale };
  }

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

    if (style === 'split-duotone') {
      ctx.beginPath();
      ctx.moveTo(left, topMargin); ctx.lineTo(0, topMargin);
      ctx.lineTo(0, topMargin + boxH); ctx.lineTo(left + 26, topMargin + boxH);
      ctx.closePath();
      ctx.fillStyle = st.p1Color || d.p1; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, topMargin); ctx.lineTo(left + boxW, topMargin);
      ctx.lineTo(left + boxW - 26, topMargin + boxH); ctx.lineTo(0, topMargin + boxH);
      ctx.closePath();
      ctx.fillStyle = st.p2Color || d.p2; ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.beginPath();
      if (style === 'trapezoid') {
        ctx.moveTo(left, topMargin);
        ctx.lineTo(left + boxW, topMargin);
        ctx.lineTo(left + boxW - 34, topMargin + boxH);
        ctx.lineTo(left + 34, topMargin + boxH);
        ctx.closePath();
      } else if (style === 'ribbon-tails') {
        ctx.moveTo(left - 24, topMargin + 10);
        ctx.lineTo(left + boxW + 24, topMargin + 10);
        ctx.lineTo(left + boxW + 2, topMargin + 10 + boxH / 2);
        ctx.lineTo(left + boxW + 24, topMargin + 10 + boxH);
        ctx.lineTo(left - 24, topMargin + 10 + boxH);
        ctx.lineTo(left - 2, topMargin + 10 + boxH / 2);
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
      if (style !== 'hex-crest' && style !== 'ribbon-tails') {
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

export function drawEmblem(ctx, st, d, fontFamily) {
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
  } else if (style === 'crossed-blades') {
    [-34, 34].forEach((deg, idx) => {
      ctx.save();
      ctx.rotate((deg * Math.PI) / 180);
      ctx.shadowColor = idx === 0 ? (st.p1Color || accent) : (st.p2Color || accent);
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-130, 0); ctx.lineTo(0, -10); ctx.lineTo(130, 0); ctx.lineTo(0, 10);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    });
  } else if (style === 'impact-shockwave') {
    [116, 86, 56].forEach((rad, i) => {
      ctx.save();
      ctx.globalAlpha = 0.25 + i * 0.22;
      ctx.strokeStyle = i === 1 ? '#ffffff' : accent;
      ctx.lineWidth = 4 - i;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });
  } else if (style === 'crest-ribbon') {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 20;
    ctx.fillStyle = '#0b0f1a';
    ctx.strokeStyle = accent; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-76, -82); ctx.lineTo(76, -82); ctx.lineTo(76, 18);
    ctx.lineTo(0, 92); ctx.lineTo(-76, 18); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(-108, 42, 216, 22);
    ctx.restore();
  }

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (style === 'versus-stacked') {
    ctx.font = `900 84px ${fontFamily}`;
    ctx.strokeStyle = '#090b10'; ctx.lineWidth = 10;
    const topChar = txt.slice(0, 1) || 'V';
    const botChar = txt.slice(1, 2) || 'S';
    ctx.strokeText(topChar, 0, -40); ctx.fillStyle = st.p1Color || '#ffffff'; ctx.fillText(topChar, 0, -40);
    ctx.strokeText(botChar, 0, 44); ctx.fillStyle = st.p2Color || accent; ctx.fillText(botChar, 0, 44);
  } else if (style === 'pill-tag') {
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
