/**
 * VersusHighlights — Controlador Principal del Studio Interactivo Canvas 2D
 */
import { renderToCanvas, exportGraphic } from './vs-canvas-engine.js';
import { toHexFallback, syncDesignsRegistry, createInitialState, initCustomFonts } from './studio/storage.js';
import { createDesignsController } from './studio/designs-ui.js';
import { initCanvasDrag } from './studio/canvas-drag.js';

function readStudioBoot() {
  const el = document.getElementById('studio-boot-data');
  if (el && el.textContent) {
    try {
      return JSON.parse(el.textContent);
    } catch {
      return {};
    }
  }
  return window.STUDIO_BOOT || {};
}

const boot = readStudioBoot();
const game = boot.game || {};
const charMap = boot.charMap || {};
const initial = boot.initialData || {};
const baseDesigns = [...(window.FGC_VS_DESIGNS || [])];
const designs = window.FGC_VS_DESIGNS || [];
const designMap = window.FGC_VS_DESIGN_MAP || {};
const categories = window.FGC_VS_CATEGORIES || [];
const flagCatalog = window.FGC_FLAG_CATALOG || [];

syncDesignsRegistry(baseDesigns, designs, designMap);

const $ = (id) => document.getElementById(id);
const canvas = $('vs-canvas');
const hoverPill = $('canvas-hover-pill');
const defaultDesign = designMap[game.default_design] || designs[0] || {};
const state = createInitialState(game, initial, defaultDesign);

let renderQueued = false;
let hitBoxes = {};
let selectedKey = null;

function resolvePlayerCharUrls() {
  state.p1.charUrl = state.p1.customCharUrl || charMap[state.p1.character] || '';
  state.p1.char2Url = state.p1.customChar2Url || charMap[state.p1.character2] || '';
  state.p2.charUrl = state.p2.customCharUrl || charMap[state.p2.character] || '';
  state.p2.char2Url = state.p2.customChar2Url || charMap[state.p2.character2] || '';
}

function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(async () => {
    renderQueued = false;
    resolvePlayerCharUrls();
    hitBoxes = await renderToCanvas(canvas, state, { selectedKey });
  });
}

function switchTab(tabName) {
  document.querySelectorAll('.studio-tab-btn').forEach((b) => {
    const isActive = b.dataset.tab === tabName;
    b.classList.toggle('active', isActive);
    b.setAttribute('aria-selected', String(isActive));
  });
  document.querySelectorAll('.studio-tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
}

function populateFlagSelects() {
  const groups = { es_ccaa: 'España (CCAA)', europe: 'Europa', usa: 'Estados Unidos', world: 'Mundo' };
  document.querySelectorAll('.flag-select').forEach((sel) => {
    const emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = '— Ninguna —';
    sel.replaceChildren(emptyOpt);
    Object.entries(groups).forEach(([catKey, label]) => {
      const items = flagCatalog.filter(f => f.cat === catKey);
      if (!items.length) return;
      const og = document.createElement('optgroup');
      og.label = label;
      items.forEach((f) => {
        const opt = document.createElement('option');
        opt.value = f.code;
        opt.textContent = `${f.iso3} · ${f.name}`;
        og.appendChild(opt);
      });
      sel.appendChild(og);
    });
  });
}

let designsCtrl = null;

function applyDesignPreset(d) {
  state.design = d.id;
  state.p1Color = d.p1;
  state.p2Color = d.p2;
  state.p1ColorOverride = '';
  state.p2ColorOverride = '';
  state.accentColor = '';
  state.dividerColor = '';
  state.plateBgOverride = '';
  state.plateTextOverride = '';
  state.headerBgOverride = '';
  state.headerTextOverride = '';
  state.frameColorOverride = '';
  state.frameAccentOverride = '';
  state.lightBgOverride = 'theme';
  state.plateBottom = d.plateBottom ?? 158;

  if (d.isCustom) {
    state.split = d.split || 'theme';
    state.frameStyle = d.frame || 'theme';
    state.dividerStyle = d.divider || 'theme';
    state.emblemStyle = d.emblem || 'theme';
    state.plateStyle = d.plate || 'theme';
    state.headerStyle = d.header || 'theme';
    state.pattern = d.pat || 'theme';
    state.ambient = d.ambient || 'theme';
    state.postFx = d.postFx || 'theme';
    state.font = d.font || 'theme';
  }

  $('col-p1').value = toHexFallback(d.p1, '#e8004e');
  $('col-p2').value = toHexFallback(d.p2, '#3b82f6');
  $('col-accent').value = toHexFallback(d.accent, '#facc15');
  $('col-div').value = toHexFallback(d.divColor, '#ffffff');
  $('col-plate-bg').value = toHexFallback(d.plateBg, '#0a0c13');
  $('col-plate-text').value = toHexFallback(d.plateText, '#ffffff');
  $('col-header-bg').value = toHexFallback(d.headerBg, '#0a0c13');
  $('col-header-text').value = toHexFallback(d.headerText, '#ffffff');
  $('col-frame').value = toHexFallback(d.frameColor, '#e8004e');
  $('col-frame-accent').value = toHexFallback(d.frameAccent, '#ffffff');
  $('fx-light-bg').checked = Boolean(d.lightBg);
  $('in-plate-bottom').value = state.plateBottom;
  $('in-plate-bottom-val').textContent = `${state.plateBottom}px`;

  designsCtrl?.renderDesignGallery();
  scheduleRender();
}

function bindValue(id, getter, setter, event = 'input') {
  const el = $(id);
  if (!el) return;
  const initVal = getter();
  if (el.type === 'checkbox') el.checked = Boolean(initVal);
  else if (initVal !== undefined && initVal !== null) el.value = initVal;

  el.addEventListener(event, () => {
    setter(el.type === 'checkbox' ? el.checked : el.value);
    scheduleRender();
  });
}

function bindRange(id, valId, suffix, getter, setter) {
  const el = $(id), valEl = $(valId);
  if (!el) return;
  const v = getter();
  if (v !== '' && v !== undefined && v !== null) {
    el.value = v;
    if (valEl) valEl.textContent = `${v}${suffix}`;
  }
  el.addEventListener('input', () => {
    const nv = Number(el.value);
    setter(nv);
    if (valEl) valEl.textContent = `${nv}${suffix}`;
    scheduleRender();
  });
}

function bindFile(id, onUrl) {
  const el = $(id);
  if (!el) return;
  el.addEventListener('change', () => {
    const file = el.files && el.files[0];
    if (!file) return;
    onUrl(URL.createObjectURL(file));
    scheduleRender();
  });
}

function syncPlayerInputs() {
  ['p1', 'p2'].forEach((side) => {
    const p = state[side];
    $(`${side}-name`).value = p.name;
    $(`${side}-sponsor`).value = p.sponsor;
    $(`${side}-twitter`).value = p.twitter;
    $(`${side}-bracket`).value = p.bracket;
    $(`${side}-score`).value = p.score;
    $(`${side}-flag`).value = p.flag;
    $(`${side}-region`).value = p.region;
    $(`${side}-char`).value = p.character;
    if ($(`${side}-char2`)) $(`${side}-char2`).value = p.character2;
    $(`${side}-zoom`).value = p.zoom; $(`${side}-zoom-val`).textContent = `${p.zoom}%`;
    $(`${side}-x`).value = p.x; $(`${side}-x-val`).textContent = `${p.x}px`;
    $(`${side}-y`).value = p.y; $(`${side}-y-val`).textContent = `${p.y}px`;
    $(`${side}-flip`).checked = Boolean(p.flip);
    if ($(`${side}-zoom2`)) {
      $(`${side}-zoom2`).value = p.zoom2; $(`${side}-zoom2-val`).textContent = `${p.zoom2}%`;
      $(`${side}-x2`).value = p.x2; $(`${side}-x2-val`).textContent = `${p.x2}px`;
      $(`${side}-y2`).value = p.y2; $(`${side}-y2-val`).textContent = `${p.y2}px`;
      $(`${side}-flip2`).checked = Boolean(p.flip2);
    }
  });
}

function bindAllControls() {
  document.querySelectorAll('.studio-tab-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));

  bindValue('in-tournament', () => state.tournament, v => { state.tournament = v; });
  bindValue('in-phase', () => state.matchPhase, v => { state.matchPhase = v; });
  bindValue('in-format', () => state.format, v => { state.format = v; });
  bindValue('in-subtitle', () => state.subtitle, v => { state.subtitle = v; });
  bindValue('in-show-h2h', () => state.showH2H, v => { state.showH2H = v; }, 'change');
  bindValue('in-h2h-p1', () => state.h2hP1, v => { state.h2hP1 = Number(v) || 0; });
  bindValue('in-h2h-p2', () => state.h2hP2, v => { state.h2hP2 = Number(v) || 0; });

  ['p1', 'p2'].forEach((side) => {
    const p = state[side];
    bindValue(`${side}-name`, () => p.name, v => { p.name = v; });
    bindValue(`${side}-sponsor`, () => p.sponsor, v => { p.sponsor = v; });
    bindValue(`${side}-twitter`, () => p.twitter, v => { p.twitter = v; });
    bindValue(`${side}-bracket`, () => p.bracket, v => { p.bracket = v; }, 'change');
    bindValue(`${side}-score`, () => p.score, v => { p.score = Number(v) || 0; });
    bindValue(`${side}-flag`, () => p.flag, v => { p.flag = v; }, 'change');
    bindValue(`${side}-region`, () => p.region, v => { p.region = v; }, 'change');
    bindValue(`${side}-char`, () => p.character, v => { p.character = v; });
    bindValue(`${side}-char2`, () => p.character2, v => { p.character2 = v; }, 'change');

    bindFile(`${side}-char-file`, url => { p.customCharUrl = url; });
    bindFile(`${side}-char2-file`, url => { p.customChar2Url = url; });
    bindFile(`${side}-avatar-file`, url => { p.avatarUrl = url; });

    bindRange(`${side}-zoom`, `${side}-zoom-val`, '%', () => p.zoom, v => { p.zoom = v; });
    bindRange(`${side}-x`, `${side}-x-val`, 'px', () => p.x, v => { p.x = v; });
    bindRange(`${side}-y`, `${side}-y-val`, 'px', () => p.y, v => { p.y = v; });
    bindValue(`${side}-flip`, () => p.flip, v => { p.flip = v; }, 'change');
    bindRange(`${side}-zoom2`, `${side}-zoom2-val`, '%', () => p.zoom2, v => { p.zoom2 = v; });
    bindRange(`${side}-x2`, `${side}-x2-val`, 'px', () => p.x2, v => { p.x2 = v; });
    bindRange(`${side}-y2`, `${side}-y2-val`, 'px', () => p.y2, v => { p.y2 = v; });
    bindValue(`${side}-flip2`, () => p.flip2, v => { p.flip2 = v; }, 'change');

    const clr = $(`${side}-clear-uploads`);
    if (clr) {
      clr.onclick = () => {
        p.customCharUrl = ''; p.customChar2Url = ''; p.avatarUrl = '';
        [`${side}-char-file`, `${side}-char2-file`, `${side}-avatar-file`].forEach(fid => { if ($(fid)) $(fid).value = ''; });
        scheduleRender();
      };
    }
  });

  $('btn-swap-players').onclick = () => {
    const tmp = { ...state.p1 };
    state.p1 = { ...state.p2, flip: !state.p2.flip, flip2: !state.p2.flip2 };
    state.p2 = { ...tmp, flip: !tmp.flip, flip2: !tmp.flip2 };
    syncPlayerInputs();
    scheduleRender();
  };

  bindValue('ax-split', () => state.split, v => { state.split = v; }, 'change');
  bindValue('ax-frame', () => state.frameStyle, v => { state.frameStyle = v; }, 'change');
  bindValue('ax-divider', () => state.dividerStyle, v => { state.dividerStyle = v; }, 'change');
  bindValue('ax-emblem', () => state.emblemStyle, v => { state.emblemStyle = v; }, 'change');
  bindValue('ax-plate', () => state.plateStyle, v => { state.plateStyle = v; }, 'change');
  bindValue('ax-header', () => state.headerStyle, v => { state.headerStyle = v; }, 'change');

  $('btn-reset-axes').onclick = () => {
    ['split', 'frameStyle', 'dividerStyle', 'emblemStyle', 'plateStyle', 'headerStyle', 'postFx'].forEach(k => { state[k] = 'theme'; });
    ['ax-split', 'ax-frame', 'ax-divider', 'ax-emblem', 'ax-plate', 'ax-header', 'fx-post'].forEach(id => { $(id).value = 'theme'; });
    state.dividerWidth = ''; state.dividerTilt = '';
    $('in-div-w-val').textContent = 'Tema';
    $('in-div-tilt-val').textContent = 'Tema';
    scheduleRender();
  };

  bindValue('in-emblem-text', () => state.emblemText, v => { state.emblemText = v; });
  bindRange('in-emblem-scale', 'in-emblem-scale-val', '%', () => state.emblemScale, v => { state.emblemScale = v; });
  bindRange('in-plate-bottom', 'in-plate-bottom-val', 'px', () => state.plateBottom, v => { state.plateBottom = v; });
  bindRange('in-plate-width', 'in-plate-width-val', 'px', () => state.plateWidth, v => { state.plateWidth = v; });
  bindRange('in-plate-scale', 'in-plate-scale-val', '%', () => state.plateScale, v => { state.plateScale = v; });
  bindRange('in-name-scale', 'in-name-scale-val', '%', () => state.nameScale, v => { state.nameScale = v; });
  bindRange('in-div-w', 'in-div-w-val', 'px', () => state.dividerWidth, v => { state.dividerWidth = v; });
  bindRange('in-div-tilt', 'in-div-tilt-val', '°', () => state.dividerTilt, v => { state.dividerTilt = v; });

  bindValue('in-show-sponsor', () => state.showSponsor, v => { state.showSponsor = v; }, 'change');
  bindValue('in-show-char', () => state.showCharName, v => { state.showCharName = v; }, 'change');
  bindValue('in-show-score', () => state.showScore, v => { state.showScore = v; }, 'change');

  bindValue('fx-bg-mode', () => state.bgMode, v => { state.bgMode = v; }, 'change');
  bindFile('fx-bg-file', url => { state.customBgUrl = url; });
  $('fx-bg-clear').onclick = () => { state.customBgUrl = ''; $('fx-bg-file').value = ''; scheduleRender(); };
  bindValue('fx-pat', () => state.pattern, v => { state.pattern = v; }, 'change');
  bindValue('fx-ambient', () => state.ambient, v => { state.ambient = v; }, 'change');
  bindValue('fx-post', () => state.postFx, v => { state.postFx = v; }, 'change');
  bindRange('fx-pat-op', 'fx-pat-op-val', '%', () => state.patternOpacity, v => { state.patternOpacity = v; });
  bindRange('fx-wm-op', 'fx-wm-op-val', '%', () => state.wmOpacity, v => { state.wmOpacity = v; });
  bindValue('fx-avatar-mode', () => state.avatarMode, v => { state.avatarMode = v; }, 'change');
  bindValue('fx-flag-mode', () => state.flagMode, v => { state.flagMode = v; }, 'change');
  bindValue('fx-font', () => state.font, v => { state.font = v; }, 'change');
  bindValue('fx-classic-bars', () => state.useClassicBars, v => { state.useClassicBars = v; }, 'change');

  bindValue('col-p1', () => toHexFallback(state.p1Color, '#e8004e'), v => { state.p1Color = v; state.p1ColorOverride = v; });
  bindValue('col-p2', () => toHexFallback(state.p2Color, '#3b82f6'), v => { state.p2Color = v; state.p2ColorOverride = v; });
  bindValue('col-bar1', () => state.bar1Color, v => { state.bar1Color = v; });
  bindValue('col-bar2', () => state.bar2Color, v => { state.bar2Color = v; });
  bindValue('col-accent', () => '#facc15', v => { state.accentColor = v; });
  bindValue('col-div', () => '#ffffff', v => { state.dividerColor = v; });
  bindValue('col-bg1', () => state.bgColor1, v => { state.bgColor1 = v; });
  bindValue('col-bg2', () => state.bgColor2, v => { state.bgColor2 = v; });
  bindValue('col-plate-bg', () => '#0a0c13', v => { state.plateBgOverride = v; });
  bindValue('col-plate-text', () => '#ffffff', v => { state.plateTextOverride = v; });
  bindValue('col-header-bg', () => '#0a0c13', v => { state.headerBgOverride = v; });
  bindValue('col-header-text', () => '#ffffff', v => { state.headerTextOverride = v; });
  bindValue('col-frame', () => '#e8004e', v => { state.frameColorOverride = v; });
  bindValue('col-frame-accent', () => '#ffffff', v => { state.frameAccentOverride = v; });
  bindValue('fx-light-bg', () => false, v => { state.lightBgOverride = v; }, 'change');

  const resetPalBtn = $('btn-reset-palette');
  if (resetPalBtn) resetPalBtn.onclick = () => applyDesignPreset(designMap[state.design] || {});

  bindValue('logo-show', () => state.showLogo, v => { state.showLogo = v; }, 'change');
  bindValue('logo-pos', () => state.logoPos, v => { state.logoPos = v; }, 'change');
  bindRange('logo-scale', 'logo-scale-val', '%', () => state.logoScale, v => { state.logoScale = v; });
  bindFile('logo-file', url => { state.logoUrl = url; });

  $('btn-reset-pos').onclick = () => {
    state.p1.x = 0; state.p1.y = 0; state.p1.zoom = 100;
    state.p2.x = 0; state.p2.y = 0; state.p2.zoom = 100;
    state.p1.x2 = -80; state.p1.y2 = 20; state.p1.zoom2 = 95;
    state.p2.x2 = 80; state.p2.y2 = 20; state.p2.zoom2 = 95;
    state.emblemOffsetY = 0; state.headerOffsetY = 0;
    const d = designMap[state.design] || {};
    state.plateBottom = d.plateBottom ?? 158;
    state.h2hOffsetY = 84;
    syncPlayerInputs();
    $('in-plate-bottom').value = state.plateBottom;
    $('in-plate-bottom-val').textContent = `${state.plateBottom}px`;
    scheduleRender();
  };

  const prefix = `versus-${game.key || 'fgc'}`;
  $('btn-export-png').onclick = () => exportGraphic(state, 'image/png', 1.0, prefix);
  $('btn-export-webp').onclick = () => exportGraphic(state, 'image/webp', 0.92, prefix);
  $('btn-export-jpg').onclick = () => exportGraphic(state, 'image/jpeg', 0.92, prefix);
}

populateFlagSelects();
designsCtrl = createDesignsController({ state, baseDesigns, designs, designMap, categories, applyDesignPreset, switchTab });
designsCtrl.initDesignToolbar();
designsCtrl.renderDesignGallery();
bindAllControls();
initCustomFonts(state, scheduleRender);
initCanvasDrag({
  canvas,
  hoverPill,
  state,
  getHitBoxes: () => hitBoxes,
  setSelectedKey: (k) => { selectedKey = k; },
  syncPlayerInputs,
  scheduleRender
});
scheduleRender();
