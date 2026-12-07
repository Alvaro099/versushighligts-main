/**
 * Broadcast Preset Browser: galería 16:9, filtros, guardar custom e importar/exportar JSON.
 */
import { toHexFallback, loadCustomDesigns, persistCustomDesigns, syncDesignsRegistry } from './storage.js';

const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
const MAX_IMPORT_ITEMS = 50;
const SAFE_DATA_IMG_RE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const SAFE_CSS_VAL_RE = /^[#a-zA-Z0-9(),.%\s-]+$/;
const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;

function cleanStr(val, fallback, maxLen = 80) {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim().slice(0, maxLen);
  return trimmed || fallback;
}

function cleanNum(val, fallback, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function cleanCssValue(val, fallback, maxLen = 220) {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim().slice(0, maxLen);
  if (!trimmed || /url\s*\(|expression\s*\(|;|[{}<>]/i.test(trimmed)) return fallback;
  return SAFE_CSS_VAL_RE.test(trimmed) ? trimmed : fallback;
}

function cleanBgDataUrl(val) {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > MAX_IMPORT_BYTES) return '';
  return SAFE_DATA_IMG_RE.test(trimmed) ? trimmed : '';
}

function sanitizeImportedPreset(raw, idx, designMap) {
  const rawId = typeof raw.id === 'string' && SAFE_ID_RE.test(raw.id) ? raw.id : '';
  const canReuseId = Boolean(rawId && (!designMap[rawId] || designMap[rawId].isCustom));
  const id = canReuseId ? rawId : `custom-${Date.now()}-${idx}`;

  const p1 = cleanCssValue(raw.p1, '#e8004e', 40);
  const p2 = cleanCssValue(raw.p2, '#3b82f6', 40);
  const accent = cleanCssValue(raw.accent, '#facc15', 40);

  return {
    id,
    name: cleanStr(raw.name, 'Diseño Importado', 80),
    cat: 'custom',
    tier: 'CUSTOM',
    isCustom: true,
    desc: cleanStr(raw.desc, 'Diseño personalizado importado.', 180),
    split: cleanStr(raw.split, 'vertical', 40),
    frame: cleanStr(raw.frame, 'none', 40),
    divider: cleanStr(raw.divider, 'solid-glow', 40),
    divAnim: cleanStr(raw.divAnim, 'pulse', 40),
    divW: cleanNum(raw.divW, 12, 0, 60),
    divTilt: cleanNum(raw.divTilt, 0, -18, 18),
    emblem: cleanStr(raw.emblem, 'winged', 40),
    embAnim: cleanStr(raw.embAnim, 'pulse', 40),
    plate: cleanStr(raw.plate, 't8-blade', 40),
    plateBottom: cleanNum(raw.plateBottom, 158, 30, 420),
    header: cleanStr(raw.header, 'trapezoid', 40),
    pat: cleanStr(raw.pat, 'none', 40),
    patOp: cleanNum(raw.patOp, 18, 0, 60),
    wmOp: cleanNum(raw.wmOp, 0, 0, 45),
    ambient: cleanStr(raw.ambient, 'none', 40),
    postFx: cleanStr(raw.postFx, 'none', 40),
    font: cleanStr(raw.font, 'Barlow Condensed', 60),
    useClassicBars: Boolean(raw.useClassicBars),
    lightBg: Boolean(raw.lightBg),
    bgLeft: cleanCssValue(raw.bgLeft, `radial-gradient(circle at 40% 45%, ${p1} 0%, #1e293b 58%, #070910 100%)`),
    bgRight: cleanCssValue(raw.bgRight, `radial-gradient(circle at 60% 45%, ${p2} 0%, #1e293b 58%, #070910 100%)`),
    customBgDataUrl: cleanBgDataUrl(raw.customBgDataUrl),
    p1,
    p2,
    accent,
    divColor: cleanCssValue(raw.divColor, '#ffffff', 40),
    plateBg: cleanCssValue(raw.plateBg, 'rgba(10, 12, 20, 0.94)', 80),
    plateText: cleanCssValue(raw.plateText, '#ffffff', 40),
    headerBg: cleanCssValue(raw.headerBg, '#0a0c13', 80),
    headerText: cleanCssValue(raw.headerText, '#ffffff', 40),
    frameColor: cleanCssValue(raw.frameColor, accent, 40),
    frameAccent: cleanCssValue(raw.frameAccent, '#ffffff', 40),
    swatch: cleanCssValue(raw.swatch, `linear-gradient(125deg, ${p1} 0%, #070910 50%, ${p2} 100%)`)
  };
}

const $ = (id) => document.getElementById(id);

const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvgIcon(shapes, strokeWidth = '2', rounded = false) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', String(strokeWidth));
  if (rounded) {
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
  }
  for (const [tag, attrs] of shapes) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, v);
    }
    svg.appendChild(node);
  }
  return svg;
}

function createCheckIcon() {
  return createSvgIcon([['polyline', { points: '20 6 9 17 4 12' }]], '3', true);
}

function createExportIcon() {
  return createSvgIcon([
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ['polyline', { points: '7 10 12 15 17 10' }],
    ['line', { x1: '12', y1: '15', x2: '12', y2: '3' }]
  ]);
}

function createDeleteIcon() {
  return createSvgIcon([
    ['polyline', { points: '3 6 5 6 21 6' }],
    ['path', { d: 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' }],
    ['path', { d: 'M10 11v6' }],
    ['path', { d: 'M14 11v6' }]
  ]);
}

export function createDesignsController({ state, baseDesigns, designs, designMap, categories, applyDesignPreset, switchTab }) {
  let activeCategory = 'all';
  let designSearchQuery = '';
  let designToneFilter = 'all';

  function showDesignStatus(msg, isError = false) {
    const el = $('design-status-msg');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('is-error', isError);
    el.classList.remove('is-hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.classList.add('is-hidden'); }, 4000);
  }

  function renderDesignActiveBanner() {
    const bannerEl = $('design-active-banner');
    if (!bannerEl) return;
    const d = designMap[state.design] || designs[0];
    if (!d) return;

    const p1c = toHexFallback(d.p1, '#e8004e');
    const acc = toHexFallback(d.accent, '#facc15');
    const p2c = toHexFallback(d.p2, '#3b82f6');

    const info = document.createElement('div');
    info.className = 'design-active-info';

    const kicker = document.createElement('div');
    kicker.className = 'design-active-kicker';
    const kickerLabel = document.createElement('span');
    kickerLabel.textContent = 'Diseño activo';
    const dotsWrap = document.createElement('span');
    dotsWrap.className = 'design-active-dots';
    [p1c, acc, p2c].forEach((color) => {
      const dot = document.createElement('span');
      dot.className = 'design-dot';
      dot.style.background = color;
      dotsWrap.appendChild(dot);
    });
    kicker.append(kickerLabel, dotsWrap);

    const nameEl = document.createElement('div');
    nameEl.className = 'design-active-name';
    nameEl.textContent = d.name || '';

    const metaEl = document.createElement('div');
    metaEl.className = 'design-active-meta';
    metaEl.textContent = `${d.split || ''} · ${d.plate || ''} · ${d.font || ''}`;

    info.append(kicker, nameEl, metaEl);

    const goBtn = document.createElement('button');
    goBtn.type = 'button';
    goBtn.className = 'ctrl-mini-btn';
    goBtn.id = 'btn-goto-arch';
    goBtn.textContent = 'Ajustar ejes';
    goBtn.onclick = () => switchTab('arch');

    bannerEl.replaceChildren(info, goBtn);
  }

  function buildDesignMiniNode(d, isActive) {
    const mini = document.createElement('div');
    mini.className = 'design-mini';
    mini.dataset.split = String(d.split || '');
    mini.dataset.plate = String(d.plate || '');

    const leftHalf = document.createElement('div');
    leftHalf.className = 'dm-half left';
    leftHalf.style.background = String(d.bgLeft || '');

    const rightHalf = document.createElement('div');
    rightHalf.className = 'dm-half right';
    rightHalf.style.background = String(d.bgRight || '');

    const divider = document.createElement('div');
    divider.className = 'dm-divider';
    if (d.divider === 'none') divider.classList.add('is-hidden');
    else divider.style.background = String(d.divColor || '#fff');

    const frame = document.createElement('div');
    frame.className = 'dm-frame';
    if (d.frame === 'none') frame.classList.add('is-hidden');
    else frame.style.borderColor = String(d.frameColor || d.accent || '');

    const header = document.createElement('div');
    header.className = 'dm-header';
    if (d.header === 'none') {
      header.classList.add('is-hidden');
    } else {
      header.style.background = d.headerBg === 'transparent' ? 'rgba(255,255,255,0.2)' : String(d.headerBg || '');
      header.style.borderBottomColor = String(d.accent || '');
    }

    const emblem = document.createElement('div');
    emblem.className = 'dm-emblem';
    emblem.style.borderColor = String(d.accent || '');
    emblem.textContent = 'VS';

    const pBg = String(d.plateBg || 'rgba(10,12,20,0.92)');
    const plateLeft = document.createElement('div');
    plateLeft.className = 'dm-plate left';
    plateLeft.style.background = pBg;
    plateLeft.style.borderColor = String(d.p1 || '');

    const plateRight = document.createElement('div');
    plateRight.className = 'dm-plate right';
    plateRight.style.background = pBg;
    plateRight.style.borderColor = String(d.p2 || '');

    mini.append(leftHalf, rightHalf, divider, frame, header, emblem, plateLeft, plateRight);

    if (isActive) {
      const badge = document.createElement('span');
      badge.className = 'dm-active-badge';
      badge.append(createCheckIcon(), document.createTextNode('Activo'));
      mini.appendChild(badge);
    }

    return mini;
  }

  function downloadDesignJson(d) {
    const blob = new Blob([JSON.stringify({ ...d }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safe = (d.name || d.id || 'design').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    a.href = url;
    a.download = `versus-design-${safe}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    showDesignStatus(`Diseño "${d.name}" exportado a JSON.`);
  }

  function deleteCustomDesign(id) {
    const customList = loadCustomDesigns().filter(item => item.id !== id);
    persistCustomDesigns(customList);
    syncDesignsRegistry(baseDesigns, designs, designMap);
    if (state.design === id && designs.length) {
      applyDesignPreset(designs[0]);
    } else {
      renderDesignGallery();
    }
    showDesignStatus('Diseño eliminado de Mis Diseños.');
  }

  function renderDesignGallery() {
    renderDesignActiveBanner();

    const catsEl = $('design-cats');
    const gridEl = $('design-grid');
    const emptyEl = $('design-empty');

    catsEl.replaceChildren();
    categories.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `design-cat-pill ${activeCategory === c.id ? 'active' : ''}`;
      btn.textContent = c.id === 'all' ? `Todos (${designs.length})` : c.label;
      btn.onclick = () => {
        activeCategory = c.id;
        renderDesignGallery();
      };
      catsEl.appendChild(btn);
    });

    const q = designSearchQuery.trim().toLowerCase();
    const filtered = designs.filter((d) => {
      if (activeCategory !== 'all' && d.cat !== activeCategory) return false;
      if (designToneFilter === 'dark' && d.lightBg) return false;
      if (designToneFilter === 'light' && !d.lightBg) return false;
      if (q) {
        const hay = `${d.name} ${d.desc} ${d.split} ${d.plate} ${d.font}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    gridEl.replaceChildren();
    if (emptyEl) emptyEl.classList.toggle('is-hidden', filtered.length > 0);

    filtered.forEach((d) => {
      const isActive = state.design === d.id;
      const card = document.createElement('div');
      card.className = `design-card ${isActive ? 'active' : ''}`;

      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = 'design-card-preview-btn';
      previewBtn.dataset.action = 'select';
      previewBtn.title = String(d.desc || d.name || '');
      previewBtn.setAttribute('aria-pressed', String(isActive));
      previewBtn.appendChild(buildDesignMiniNode(d, isActive));

      const footer = document.createElement('div');
      footer.className = 'design-card-footer';

      const bodyBtn = document.createElement('button');
      bodyBtn.type = 'button';
      bodyBtn.className = 'design-card-body-btn ctrl-min-w-0';
      bodyBtn.dataset.action = 'select';

      const cardName = document.createElement('div');
      cardName.className = 'design-card-name';
      cardName.textContent = d.name || '';

      const cardMeta = document.createElement('div');
      cardMeta.className = 'design-card-meta';
      cardMeta.textContent = `${d.split || ''} · ${d.plate || ''} · ${d.font || ''}`;

      bodyBtn.append(cardName, cardMeta);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'design-card-actions';

      const exportBtn = document.createElement('button');
      exportBtn.type = 'button';
      exportBtn.className = 'design-icon-btn';
      exportBtn.dataset.action = 'export';
      exportBtn.title = 'Exportar JSON';
      exportBtn.setAttribute('aria-label', `Exportar ${d.name || 'diseño'} a JSON`);
      exportBtn.appendChild(createExportIcon());
      actionsDiv.appendChild(exportBtn);

      if (d.isCustom) {
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'design-icon-btn is-danger';
        deleteBtn.dataset.action = 'delete';
        deleteBtn.title = 'Eliminar diseño';
        deleteBtn.setAttribute('aria-label', `Eliminar ${d.name || 'diseño'}`);
        deleteBtn.appendChild(createDeleteIcon());
        actionsDiv.appendChild(deleteBtn);
      }

      footer.append(bodyBtn, actionsDiv);
      card.append(previewBtn, footer);
      card.addEventListener('click', (e) => {
        const actBtn = e.target.closest('[data-action]');
        if (!actBtn) return;
        const action = actBtn.dataset.action;
        if (action === 'export') downloadDesignJson(d);
        else if (action === 'delete') deleteCustomDesign(d.id);
        else if (action === 'select') applyDesignPreset(d);
      });
      gridEl.appendChild(card);
    });
  }

  async function compressBgToDataUrl(url) {
    if (!url) return '';
    if (url.startsWith('data:')) return url;
    const im = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
    if (!im || !im.naturalWidth) return '';
    const c = document.createElement('canvas');
    const scale = Math.min(1920 / im.naturalWidth, 1080 / im.naturalHeight, 1);
    c.width = Math.round(im.naturalWidth * scale);
    c.height = Math.round(im.naturalHeight * scale);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', 0.82);
  }

  async function buildPresetFromState(name, desc, includeBg, existingId = null) {
    const d = designMap[state.design] || designs[0] || {};
    const p1c = state.bgMode === 'custom' ? state.p1Color : (state.p1ColorOverride || d.p1 || '#e8004e');
    const p2c = state.bgMode === 'custom' ? state.p2Color : (state.p2ColorOverride || d.p2 || '#3b82f6');
    const acc = state.accentColor || d.accent || '#facc15';
    const divC = state.dividerColor || d.divColor || '#ffffff';

    const bgLeft = state.bgMode === 'custom'
      ? `radial-gradient(circle at 40% 45%, ${p1c} 0%, ${state.bgColor1} 58%, ${state.bgColor2} 100%)`
      : (d.bgLeft || `radial-gradient(circle at 40% 45%, ${p1c} 0%, ${state.bgColor1} 58%, ${state.bgColor2} 100%)`);
    const bgRight = state.bgMode === 'custom'
      ? `radial-gradient(circle at 60% 45%, ${p2c} 0%, ${state.bgColor1} 58%, ${state.bgColor2} 100%)`
      : (d.bgRight || `radial-gradient(circle at 60% 45%, ${p2c} 0%, ${state.bgColor1} 58%, ${state.bgColor2} 100%)`);

    const bgDataUrl = includeBg ? await compressBgToDataUrl(state.customBgUrl || d.customBgDataUrl || '') : '';
    const effLight = state.lightBgOverride === 'theme' ? Boolean(d.lightBg) : Boolean(state.lightBgOverride);

    return {
      id: existingId || `custom-${Date.now()}`,
      name: (name || 'Mi Diseño Custom').trim(),
      cat: 'custom',
      tier: 'CUSTOM',
      isCustom: true,
      desc: (desc || 'Diseño personalizado creado en VersusHighlights Studio.').trim(),
      split: state.split !== 'theme' ? state.split : (d.split || 'vertical'),
      frame: state.frameStyle !== 'theme' ? state.frameStyle : (d.frame || 'none'),
      divider: state.dividerStyle !== 'theme' ? state.dividerStyle : (d.divider || 'solid-glow'),
      divAnim: d.divAnim || 'pulse',
      divW: state.dividerWidth !== '' ? Number(state.dividerWidth) : (d.divW ?? 12),
      divTilt: state.dividerTilt !== '' ? Number(state.dividerTilt) : (d.divTilt ?? 0),
      emblem: state.emblemStyle !== 'theme' ? state.emblemStyle : (d.emblem || 'winged'),
      embAnim: d.embAnim || 'pulse',
      plate: state.plateStyle !== 'theme' ? state.plateStyle : (d.plate || 't8-blade'),
      plateBottom: Number(state.plateBottom ?? d.plateBottom ?? 158),
      header: state.headerStyle !== 'theme' ? state.headerStyle : (d.header || 'trapezoid'),
      pat: state.pattern !== 'theme' ? state.pattern : (d.pat || 'none'),
      patOp: state.patternOpacity !== '' ? Number(state.patternOpacity) : (d.patOp ?? 18),
      wmOp: state.wmOpacity !== '' ? Number(state.wmOpacity) : (d.wmOp ?? 0),
      ambient: state.ambient !== 'theme' ? state.ambient : (d.ambient || 'none'),
      postFx: state.postFx !== 'theme' ? state.postFx : (d.postFx || 'none'),
      font: state.font !== 'theme' ? state.font : (d.font || 'Barlow Condensed'),
      useClassicBars: state.useClassicBars === 'theme' ? Boolean(d.useClassicBars) : (state.useClassicBars === 'on'),
      lightBg: effLight,
      bgLeft,
      bgRight,
      customBgDataUrl: bgDataUrl,
      p1: p1c,
      p2: p2c,
      accent: acc,
      divColor: divC,
      plateBg: state.plateBgOverride || d.plateBg || 'rgba(10, 12, 20, 0.94)',
      plateText: state.plateTextOverride || d.plateText || '#ffffff',
      headerBg: state.headerBgOverride || d.headerBg || '#0a0c13',
      headerText: state.headerTextOverride || d.headerText || '#ffffff',
      frameColor: state.frameColorOverride || d.frameColor || acc,
      frameAccent: state.frameAccentOverride || d.frameAccent || '#ffffff',
      swatch: `linear-gradient(125deg, ${p1c} 0%, ${state.bgColor2} 50%, ${p2c} 100%)`
    };
  }

  function openCustomDesignModal() {
    const modal = $('custom-design-modal');
    if (!modal) return;
    const activeD = designMap[state.design] || {};
    $('cd-name').value = activeD.isCustom ? activeD.name : `${activeD.name || 'Custom'} Remix`;
    $('cd-desc').value = activeD.isCustom ? (activeD.desc || '') : '';
    const hasBg = Boolean(state.customBgUrl || activeD.customBgDataUrl);
    $('cd-include-bg-wrap').classList.toggle('is-hidden', !hasBg);
    $('cd-include-bg').checked = hasBg;
    $('cd-save-update-btn').classList.toggle('is-hidden', !activeD.isCustom);
    modal.classList.remove('is-hidden');
  }

  function closeCustomDesignModal() {
    const modal = $('custom-design-modal');
    if (modal) modal.classList.add('is-hidden');
  }

  function savePresetToStorage(preset, alsoDownloadJson = false) {
    const customList = loadCustomDesigns();
    const idx = customList.findIndex(item => item.id === preset.id);
    if (idx >= 0) customList[idx] = preset;
    else customList.unshift(preset);

    if (!persistCustomDesigns(customList)) {
      showDesignStatus('No se pudo guardar en localStorage (la imagen de fondo puede ser muy pesada).', true);
      if (alsoDownloadJson) downloadDesignJson(preset);
      return;
    }
    syncDesignsRegistry(baseDesigns, designs, designMap);
    activeCategory = 'custom';
    applyDesignPreset(preset);
    closeCustomDesignModal();
    if (alsoDownloadJson) downloadDesignJson(preset);
    else showDesignStatus(`Diseño "${preset.name}" guardado en Mis Diseños.`);
  }

  function importDesignsFromFile(file) {
    if (file.size > MAX_IMPORT_BYTES) {
      showDesignStatus('El archivo JSON supera el límite máximo permitido (5 MB).', true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const items = Array.isArray(parsed) ? parsed : [parsed];
        const valid = items
          .filter(x => x && typeof x === 'object' && !Array.isArray(x) && typeof x.name === 'string' && typeof x.split === 'string')
          .slice(0, MAX_IMPORT_ITEMS);
        if (!valid.length) {
          showDesignStatus('El archivo JSON no contiene un diseño válido.', true);
          return;
        }
        const customList = loadCustomDesigns();
        let firstImported = null;
        valid.forEach((raw, i) => {
          const normalized = sanitizeImportedPreset(raw, i, designMap);
          const idx = customList.findIndex(c => c.id === normalized.id);
          if (idx >= 0) customList[idx] = normalized;
          else customList.unshift(normalized);
          if (!firstImported) firstImported = normalized;
        });
        persistCustomDesigns(customList);
        syncDesignsRegistry(baseDesigns, designs, designMap);
        activeCategory = 'custom';
        if (firstImported) applyDesignPreset(firstImported);
        showDesignStatus(`Importado${valid.length > 1 ? `s ${valid.length} diseños` : ` "${firstImported.name}"`} correctamente.`);
      } catch {
        showDesignStatus('Error al leer el archivo JSON.', true);
      }
    };
    reader.readAsText(file);
  }

  function initDesignToolbar() {
    const searchEl = $('design-search');
    if (searchEl) {
      searchEl.addEventListener('input', () => {
        designSearchQuery = searchEl.value;
        renderDesignGallery();
      });
    }
    document.querySelectorAll('.design-tone-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        designToneFilter = btn.dataset.tone || 'all';
        document.querySelectorAll('.design-tone-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderDesignGallery();
      });
    });
    const rndBtn = $('btn-random-design');
    if (rndBtn && designs.length > 1) {
      rndBtn.onclick = () => {
        const pool = designs.filter(d => d.id !== state.design);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) applyDesignPreset(pick);
      };
    }

    const saveBtn = $('btn-save-custom-design');
    if (saveBtn) saveBtn.onclick = openCustomDesignModal;

    const importBtn = $('btn-import-designs');
    const importInput = $('design-import-file');
    if (importBtn && importInput) {
      importBtn.onclick = () => importInput.click();
      importInput.onchange = () => {
        const file = importInput.files && importInput.files[0];
        if (file) importDesignsFromFile(file);
        importInput.value = '';
      };
    }

    const closeBtn = $('cd-close-btn');
    if (closeBtn) closeBtn.onclick = closeCustomDesignModal;

    const modal = $('custom-design-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeCustomDesignModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('is-hidden')) {
          closeCustomDesignModal();
        }
      });
    }

    const saveNewBtn = $('cd-save-new-btn');
    if (saveNewBtn) {
      saveNewBtn.onclick = async () => {
        const preset = await buildPresetFromState($('cd-name').value, $('cd-desc').value, $('cd-include-bg').checked, null);
        savePresetToStorage(preset, false);
      };
    }

    const saveUpdateBtn = $('cd-save-update-btn');
    if (saveUpdateBtn) {
      saveUpdateBtn.onclick = async () => {
        const activeD = designMap[state.design];
        const preset = await buildPresetFromState($('cd-name').value, $('cd-desc').value, $('cd-include-bg').checked, activeD?.isCustom ? activeD.id : null);
        savePresetToStorage(preset, false);
      };
    }

    const saveJsonBtn = $('cd-save-json-btn');
    if (saveJsonBtn) {
      saveJsonBtn.onclick = async () => {
        const preset = await buildPresetFromState($('cd-name').value, $('cd-desc').value, $('cd-include-bg').checked, null);
        savePresetToStorage(preset, true);
      };
    }
  }

  return { initDesignToolbar, renderDesignGallery };
}
