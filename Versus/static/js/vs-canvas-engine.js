/**
 * VersusHighlights — Orquestador del Motor Canvas 2D (1920x1080)
 */
import { W, H, FONT_STACKS, loadImage, loadSvg, extractUrlFromCss } from './canvas/utils.js';
import { drawBackdrop, drawPatternLayer, drawAmbientLayer, drawFlagWatermark, drawPostFxLayer } from './canvas/backdrop.js';
import { drawDivider, drawFrame, drawHeader, drawEmblem } from './canvas/chrome.js';
import { drawCharacterSlot, drawHeroAvatar, drawFallbackEmblem, drawClassicBarsOverlay, drawPlate, drawExtras } from './canvas/plates.js';

export async function renderToCanvas(canvas, state, options = {}) {
  if (!canvas || !state) return {};
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  const designMap = window.FGC_VS_DESIGN_MAP || {};
  const d = designMap[state.design] || (window.FGC_VS_DESIGNS && window.FGC_VS_DESIGNS[0]) || {};
  const effFontName = (state.font && state.font !== 'theme') ? state.font : (d.font || 'Russo One');
  const fontFamily = FONT_STACKS[effFontName] || (effFontName ? `"${String(effFontName).replace(/"/g, '')}", "Barlow Condensed", sans-serif` : FONT_STACKS['Russo One']);

  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch {}
  }

  const flagsMap = window.FGC_FLAGS || {};
  const getFlagsFor = (p) => {
    if (state.flagMode === 'none') return [];
    const res = [];
    if ((state.flagMode === 'both' || state.flagMode === 'country') && p.flag && flagsMap[p.flag]) res.push(flagsMap[p.flag]);
    if ((state.flagMode === 'both' || state.flagMode === 'region') && p.region && p.region !== p.flag && flagsMap[p.region]) res.push(flagsMap[p.region]);
    return res;
  };

  const p1FlagsMeta = getFlagsFor(state.p1);
  const p2FlagsMeta = getFlagsFor(state.p2);
  const useClassicBars = state.useClassicBars === 'theme' ? Boolean(d.useClassicBars) : (state.useClassicBars === 'on' || state.useClassicBars === true);

  const [
    customBgIm, bgLeftIm, bgRightIm, barsIm, logoIm,
    p1CharIm, p1Char2Im, p2CharIm, p2Char2Im,
    p1AvIm, p2AvIm, p1FlagIms, p2FlagIms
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

  const effLightBg = (state.lightBgOverride !== null && state.lightBgOverride !== undefined && state.lightBgOverride !== 'theme')
    ? Boolean(state.lightBgOverride === true || state.lightBgOverride === 'true')
    : Boolean(d.lightBg);

  const st = {
    ...state,
    split: (state.split && state.split !== 'theme') ? state.split : (d.split || 'vertical'),
    frameStyle: (state.frameStyle && state.frameStyle !== 'theme') ? state.frameStyle : (d.frame || 'none'),
    dividerStyle: (state.dividerStyle && state.dividerStyle !== 'theme') ? state.dividerStyle : (d.divider || 'none'),
    emblemStyle: (state.emblemStyle && state.emblemStyle !== 'theme') ? state.emblemStyle : (d.emblem || 'winged'),
    plateStyle: (state.plateStyle && state.plateStyle !== 'theme') ? state.plateStyle : (d.plate || 'arcade-box'),
    headerStyle: (state.headerStyle && state.headerStyle !== 'theme') ? state.headerStyle : (d.header || 'trapezoid'),
    pattern: (state.pattern && state.pattern !== 'theme') ? state.pattern : (d.pat || 'none'),
    ambient: (state.ambient && state.ambient !== 'theme') ? state.ambient : (d.ambient || 'none'),
    postFx: (state.postFx && state.postFx !== 'theme') ? state.postFx : (d.postFx || 'none'),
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

  drawBackdrop(ctx, st, d, customBgIm, bgLeftIm, bgRightIm);
  if (st.bgMode !== 'transparent') {
    drawPatternLayer(ctx, st.pattern, st.patOp, st.patScale, effLightBg);
    drawAmbientLayer(ctx, st.ambient, st.p1Color, st.p2Color, st.accentColor);
  }
  drawFlagWatermark(ctx, p1FlagIms[0], 'left', st.wmOp);
  drawFlagWatermark(ctx, p2FlagIms[0], 'right', st.wmOp);
  drawDivider(ctx, st.dividerStyle, st.divW, st.divTilt, st.divColor, st.p1Color, st.p2Color, st.emblemText, fontFamily);
  drawFrame(ctx, st.frameStyle, st.frameColor, st.frameAccent);

  const shadowAlpha = ((st.charShadow ?? 60) / 100) * 0.9;
  const avMode = (st.design === 'portrait-cards' && st.avatarMode === 'badge') ? 'portrait-hero' : (st.avatarMode || 'hero-fallback');
  const p1Hero = Boolean(p1AvIm && (avMode === 'portrait-hero' || (avMode === 'hero-fallback' && !p1CharIm && !p1Char2Im)));
  const p2Hero = Boolean(p2AvIm && (avMode === 'portrait-hero' || (avMode === 'hero-fallback' && !p2CharIm && !p2Char2Im)));

  if (p1Char2Im) hitBoxes['p1-char2'] = drawCharacterSlot(ctx, p1Char2Im, 320, st.p1.zoom2 ?? 95, st.p1.x2 ?? -80, st.p1.y2 ?? 20, Boolean(st.p1.flip2), shadowAlpha, p1Hero);
  if (p2Char2Im) hitBoxes['p2-char2'] = drawCharacterSlot(ctx, p2Char2Im, 1600, st.p2.zoom2 ?? 95, st.p2.x2 ?? 80, st.p2.y2 ?? 20, st.p2.flip2 !== false, shadowAlpha, p2Hero);
  if (p1CharIm) hitBoxes['p1-char'] = drawCharacterSlot(ctx, p1CharIm, 480, st.p1.zoom ?? 100, st.p1.x ?? 0, st.p1.y ?? 0, Boolean(st.p1.flip), shadowAlpha, p1Hero);
  if (p2CharIm) hitBoxes['p2-char'] = drawCharacterSlot(ctx, p2CharIm, 1440, st.p2.zoom ?? 100, st.p2.x ?? 0, st.p2.y ?? 0, st.p2.flip !== false, shadowAlpha, p2Hero);

  if (p1Hero) drawHeroAvatar(ctx, p1AvIm, 480, st.p1Color);
  else if (!p1CharIm && !p1Char2Im) drawFallbackEmblem(ctx, (st.p1.name || 'P1').slice(0, 2).toUpperCase(), 480, fontFamily);

  if (p2Hero) drawHeroAvatar(ctx, p2AvIm, 1440, st.p2Color);
  else if (!p2CharIm && !p2Char2Im) drawFallbackEmblem(ctx, (st.p2.name || 'P2').slice(0, 2).toUpperCase(), 1440, fontFamily);

  if (useClassicBars && barsIm) drawClassicBarsOverlay(ctx, barsIm, st.bar1Color, st.bar2Color);
  drawPostFxLayer(ctx, st.postFx, st.p1Color, st.p2Color);

  hitBoxes.header = drawHeader(ctx, st, d, fontFamily);
  hitBoxes.emblem = drawEmblem(ctx, st, d, fontFamily);
  hitBoxes['p1-plate'] = await drawPlate(ctx, 'p1', st.p1, st, d, p1AvIm, p1FlagIms, p1Hero, fontFamily);
  hitBoxes['p2-plate'] = await drawPlate(ctx, 'p2', st.p2, st, d, p2AvIm, p2FlagIms, p2Hero, fontFamily);
  Object.assign(hitBoxes, drawExtras(ctx, st, d, logoIm));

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

export async function exportGraphic(state, format = 'image/png', quality = 0.92, filePrefix = 'versus') {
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

window.VersusCanvasEngine = { WIDTH: W, HEIGHT: H, FONT_STACKS, renderToCanvas, exportGraphic };
