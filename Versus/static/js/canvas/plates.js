/**
 * Personajes, Avatares, Barras Clásicas, Placas de Jugador (9) y Extras (H2H, Logo, Subtítulo).
 */
import { W, H, resolveCssFill, drawCoverImage } from './utils.js';

export function drawCharacterSlot(ctx, im, cx, zoom, offX, offY, flip, shadowAlpha, dim) {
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

export function drawHeroAvatar(ctx, im, cx, borderColor) {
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

export function drawFallbackEmblem(ctx, label, cx, fontFamily) {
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

export function drawClassicBarsOverlay(ctx, barsIm, bar1Color, bar2Color) {
  if (!barsIm || !barsIm.naturalWidth) return;
  const tmp = document.createElement('canvas');
  tmp.width = W; tmp.height = H;
  const tg = tmp.getContext('2d');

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
  } else if (style === 'yt-bold') {
    p.roundRect(x, y, w, h, 14);
  } else if (style === 'brush-ink') {
    p.moveTo(x + 14, y + 4);
    p.lineTo(x + w * 0.45, y); p.lineTo(x + w - 8, y + 6);
    p.lineTo(x + w, y + h * 0.48); p.lineTo(x + w - 16, y + h - 2);
    p.lineTo(x + w * 0.35, y + h); p.lineTo(x + 6, y + h - 5);
    p.lineTo(x, y + h * 0.4); p.closePath();
  } else if (style === 'tag-duo') {
    p.roundRect(x, y, w, h, 10);
  } else {
    p.rect(x, y, w, h);
  }
  return p;
}

function applyGlassBackdrop(ctx, clipPath, x, y, w, h) {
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

export async function drawPlate(ctx, side, player, st, d, avIm, flagIms, isHero, fontFamily) {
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

  ctx.save();
  if (style === 'floating-shadow') {
    ctx.fillStyle = pColor;
    ctx.fillRect(isLeft ? rawX : rawX + pW - 220, rawY + pH - 5, 220, 5);
  } else {
    if (style === 'comic-skew' || style === 'yt-bold') {
      ctx.shadowColor = 'rgba(0,0,0,0.88)'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 10; ctx.shadowOffsetY = 10;
    } else if (style === 'arcade-box') {
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 32; ctx.shadowOffsetY = 16;
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.58)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
    }
    ctx.fillStyle = resolveCssFill(ctx, st.plateBg || d.plateBg, rawX, rawY, pW, pH, 'rgba(8,10,16,0.95)');
    ctx.fill(path);
  }
  ctx.restore();

  ctx.save();
  if (style === 'arcade-box') {
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2.5; ctx.stroke(path);
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fillRect(rawX + 2, rawY, pW - 4, 4);
    ctx.fillStyle = pColor; ctx.fillRect(isLeft ? rawX : rawX + pW - 10, rawY, 10, pH);
  } else if (style === 'yt-bold') {
    ctx.strokeStyle = pColor; ctx.lineWidth = 5; ctx.stroke(path);
  } else if (style === 'brush-ink') {
    ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke(path);
    ctx.fillStyle = pColor; ctx.fillRect(isLeft ? rawX : rawX + pW - 12, rawY + 6, 12, pH - 12);
  } else if (style === 'tag-duo') {
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.stroke(path);
    ctx.fillStyle = pColor; ctx.fillRect(rawX, rawY, pW, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(rawX + 16, rawY + pH - 36, pW - 32, 2);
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

  const pName = (player.name || (isLeft ? 'JUGADOR 1' : 'JUGADOR 2')).trim();
  const baseNameSize = Math.round((style === 'yt-bold' || style === 'floating-shadow' ? 68 : 60) * ((st.nameScale ?? 100) / 100));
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

export function drawExtras(ctx, st, d, logoIm) {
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
