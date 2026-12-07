/**
 * Canvas 2D Utilities: constantes, caché de imágenes/SVG, parser de gradientes CSS y helpers geométricos.
 */
export const W = 1920;
export const H = 1080;

export const FONT_STACKS = {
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

const imgCache = new Map();
const svgCache = new Map();

export function loadImage(src) {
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

export function loadSvg(svgText) {
  if (!svgText) return Promise.resolve(null);
  if (svgCache.has(svgText)) return svgCache.get(svgText);
  const normalized = svgText.includes('xmlns=')
    ? svgText
    : svgText.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80" ');
  const p = new Promise((resolve) => {
    const blob = new Blob([normalized], { type: 'image/svg+xml;charset=utf-8' });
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
  const stops = tokens.map((tok) => {
    const m = tok.match(/^(.*?)\s+(\d+(?:\.\d+)?)%\s*$/);
    return m
      ? { color: m[1].trim(), pos: Math.max(0, Math.min(1, parseFloat(m[2]) / 100)) }
      : { color: tok.trim(), pos: null };
  });
  if (stops.length === 1) {
    stops[0].pos = 0;
    stops.push({ color: stops[0].color, pos: 1 });
  } else {
    for (let i = 0; i < stops.length; i++) {
      if (stops[i].pos === null) stops[i].pos = i / (stops.length - 1);
    }
  }
  return stops;
}

export function resolveCssFill(ctx, cssVal, rx, ry, rw, rh, fallback) {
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

export function extractUrlFromCss(cssVal) {
  const m = String(cssVal || '').match(/url\(['"]?([^'")]+)['"]?\)/i);
  return m ? m[1] : null;
}

export function drawCoverImage(ctx, im, x, y, w, h) {
  if (!im || !im.naturalWidth) return;
  const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
  const dw = im.naturalWidth * s;
  const dh = im.naturalHeight * s;
  ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

export function clipPolygon(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.clip();
}
