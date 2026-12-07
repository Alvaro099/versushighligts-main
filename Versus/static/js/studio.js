/**
 * VersusHighlights — Controlador del Studio Interactivo Canvas 2D
 */
(() => {
  'use strict';

  const boot = window.STUDIO_BOOT || {};
  const game = boot.game || {};
  const charMap = boot.charMap || {};
  const initial = boot.initialData || {};
  const baseDesigns = [...(window.FGC_VS_DESIGNS || [])];
  const designs = window.FGC_VS_DESIGNS || [];
  const designMap = window.FGC_VS_DESIGN_MAP || {};
  const categories = window.FGC_VS_CATEGORIES || [];
  const flagCatalog = window.FGC_FLAG_CATALOG || [];
  const CUSTOM_DESIGNS_KEY = 'vh_custom_designs_v1';

  function loadCustomDesigns() {
    try {
      const raw = localStorage.getItem(CUSTOM_DESIGNS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter(d => d && d.id && d.name) : [];
    } catch {
      return [];
    }
  }

  function persistCustomDesigns(customList) {
    try {
      localStorage.setItem(CUSTOM_DESIGNS_KEY, JSON.stringify(customList));
      return true;
    } catch {
      return false;
    }
  }

  function syncDesignsRegistry() {
    const customList = loadCustomDesigns();
    designs.length = 0;
    designs.push(...customList, ...baseDesigns);
    Object.keys(designMap).forEach(k => delete designMap[k]);
    designs.forEach(d => { designMap[d.id] = d; });
  }
  syncDesignsRegistry();

  const $ = (id) => document.getElementById(id);
  const canvas = $('vs-canvas');
  const hoverPill = $('canvas-hover-pill');

  const defaultDesign = designMap[game.default_design] || designs[0] || {};
  const roster = game.roster || [];

  const state = {
    design: defaultDesign.id || 'valquiria-aurora',
    bgMode: 'theme',
    customBgUrl: '',
    bgColor1: '#1e293b',
    bgColor2: '#070910',
    p1Color: defaultDesign.p1 || '#e8004e',
    p2Color: defaultDesign.p2 || '#3b82f6',
    p1ColorOverride: '',
    p2ColorOverride: '',
    accentColor: '',
    dividerColor: '',
    plateBgOverride: '',
    plateTextOverride: '',
    headerBgOverride: '',
    headerTextOverride: '',
    frameColorOverride: '',
    frameAccentOverride: '',
    lightBgOverride: 'theme',

    split: 'theme',
    frameStyle: 'theme',
    dividerStyle: 'theme',
    emblemStyle: 'theme',
    plateStyle: 'theme',
    headerStyle: 'theme',
    pattern: 'theme',
    ambient: 'theme',
    font: 'theme',

    useClassicBars: 'theme',
    bar1Color: '#ffffff',
    bar2Color: '#ffffff',

    patternOpacity: '',
    patternScale: 100,
    wmOpacity: '',
    dividerWidth: '',
    dividerTilt: '',

    emblemText: 'VS',
    emblemScale: 100,
    emblemOffsetY: 0,
    headerScale: 100,
    headerOffsetY: 0,
    plateBottom: defaultDesign.plateBottom ?? 158,
    plateWidth: 790,
    plateScale: 100,
    plateOpacity: 96,
    nameScale: 100,
    flagSize: 100,
    charShadow: 60,

    avatarMode: 'hero-fallback',
    flagMode: 'both',
    showSponsor: true,
    showCharName: true,
    showScore: false,

    tournament: initial.tournament || 'VALQUIRIA SEMANALES',
    matchPhase: initial.matchPhase || 'GRAND FINALS',
    format: 'FT3',
    subtitle: '',
    showH2H: false,
    h2hP1: 0,
    h2hP2: 0,
    h2hOffsetY: 84,

    showLogo: true,
    logoUrl: game.logo || '',
    logoPos: 'bottom-left',
    logoScale: 100,

    p1: {
      name: initial.p1Name || 'JUGADOR 1',
      sponsor: '',
      twitter: initial.p1Twitter || '',
      bracket: '',
      score: 0,
      flag: '',
      region: '',
      character: initial.p1Char || roster[0] || '',
      character2: initial.p1Char2 || (game.team_size === 2 ? (roster[1] || '') : ''),
      charUrl: '',
      char2Url: '',
      customCharUrl: '',
      customChar2Url: '',
      avatarUrl: '',
      zoom: 100, x: 0, y: 0, flip: false,
      zoom2: 95, x2: -80, y2: 20, flip2: false
    },
    p2: {
      name: initial.p2Name || 'JUGADOR 2',
      sponsor: '',
      twitter: initial.p2Twitter || '',
      bracket: '',
      score: 0,
      flag: '',
      region: '',
      character: initial.p2Char || roster[1] || roster[0] || '',
      character2: initial.p2Char2 || (game.team_size === 2 ? (roster[2] || '') : ''),
      charUrl: '',
      char2Url: '',
      customCharUrl: '',
      customChar2Url: '',
      avatarUrl: '',
      zoom: 100, x: 0, y: 0, flip: true,
      zoom2: 95, x2: 80, y2: 20, flip2: true
    }
  };

  function resolvePlayerCharUrls() {
    state.p1.charUrl = state.p1.customCharUrl || charMap[state.p1.character] || '';
    state.p1.char2Url = state.p1.customChar2Url || charMap[state.p1.character2] || '';
    state.p2.charUrl = state.p2.customCharUrl || charMap[state.p2.character] || '';
    state.p2.char2Url = state.p2.customChar2Url || charMap[state.p2.character2] || '';
  }

  let renderQueued = false;
  let hitBoxes = {};
  let selectedKey = null;

  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(async () => {
      renderQueued = false;
      resolvePlayerCharUrls();
      hitBoxes = await window.VersusCanvasEngine.renderToCanvas(canvas, state, { selectedKey });
    });
  }

  // ===========================================================================
  // POBLAR SELECTORES DE BANDERAS Y GALERÍA DE DISEÑOS
  // ===========================================================================
  function populateFlagSelects() {
    const groups = {
      es_ccaa: 'España (CCAA)',
      europe: 'Europa',
      usa: 'Estados Unidos',
      world: 'Mundo'
    };
    document.querySelectorAll('.flag-select').forEach((sel) => {
      sel.innerHTML = '<option value="">— Ninguna —</option>';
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

  let activeCategory = 'all';
  let designSearchQuery = '';
  let designToneFilter = 'all';

  function switchTab(tabName) {
    document.querySelectorAll('.studio-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    document.querySelectorAll('.studio-tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tabName}`);
    });
  }

  function renderDesignActiveBanner() {
    const bannerEl = $('design-active-banner');
    if (!bannerEl) return;
    const d = designMap[state.design] || designs[0];
    if (!d) return;

    const p1c = toHexFallback(d.p1, '#e8004e');
    const acc = toHexFallback(d.accent, '#facc15');
    const p2c = toHexFallback(d.p2, '#3b82f6');

    bannerEl.innerHTML = `
      <div class="design-active-info">
        <div class="design-active-kicker">
          <span>Diseño activo</span>
          <span class="design-active-dots">
            <span class="design-dot" style="background:${p1c};"></span>
            <span class="design-dot" style="background:${acc};"></span>
            <span class="design-dot" style="background:${p2c};"></span>
          </span>
        </div>
        <div class="design-active-name">${d.name}</div>
        <div class="design-active-meta">${d.split} · ${d.plate} · ${d.font}</div>
      </div>
      <button type="button" class="ctrl-mini-btn" id="btn-goto-arch">Ajustar ejes</button>
    `;

    const goBtn = $('btn-goto-arch');
    if (goBtn) goBtn.onclick = () => switchTab('arch');
  }

  function buildDesignMiniHtml(d, isActive) {
    const divDisplay = d.divider === 'none' ? 'display:none;' : `background:${d.divColor || '#fff'};`;
    const hdrBg = d.header === 'none' ? 'display:none;' : `background:${d.headerBg === 'transparent' ? 'rgba(255,255,255,0.2)' : d.headerBg}; border-bottom-color:${d.accent};`;
    const frameStyle = d.frame === 'none' ? 'display:none;' : `border-color:${d.frameColor || d.accent};`;
    const pBg = d.plateBg || 'rgba(10,12,20,0.92)';
    const badge = isActive
      ? `<span class="dm-active-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Activo</span>`
      : '';

    return `
      <div class="design-mini" data-split="${d.split}" data-plate="${d.plate}">
        <div class="dm-half left" style="background:${d.bgLeft};"></div>
        <div class="dm-half right" style="background:${d.bgRight};"></div>
        <div class="dm-divider" style="${divDisplay}"></div>
        <div class="dm-frame" style="${frameStyle}"></div>
        <div class="dm-header" style="${hdrBg}"></div>
        <div class="dm-emblem" style="border-color:${d.accent};">VS</div>
        <div class="dm-plate left" style="background:${pBg}; border-color:${d.p1};"></div>
        <div class="dm-plate right" style="background:${pBg}; border-color:${d.p2};"></div>
        ${badge}
      </div>
    `;
  }

  function renderDesignGallery() {
    renderDesignActiveBanner();

    const catsEl = $('design-cats');
    const gridEl = $('design-grid');
    const emptyEl = $('design-empty');

    catsEl.innerHTML = '';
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

    gridEl.innerHTML = '';
    if (emptyEl) emptyEl.style.display = filtered.length ? 'none' : 'block';

    const cardMeta = `${d.split} · ${d.plate} · ${d.font}`;
    filtered.forEach((d) => {
      const isActive = state.design === d.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `design-card ${isActive ? 'active' : ''}`;
      card.title = d.desc || d.name;

      const actionsHtml = d.isCustom
        ? `<div class="design-card-actions">
            <span class="design-icon-btn" data-action="export" title="Exportar JSON"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></span>
            <span class="design-icon-btn is-danger" data-action="delete" title="Eliminar diseño"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></span>
           </div>`
        : `<div class="design-card-actions">
            <span class="design-icon-btn" data-action="export" title="Exportar JSON"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></span>
           </div>`;

      card.innerHTML = `
        ${buildDesignMiniHtml(d, isActive)}
        <div class="design-card-footer">
          <div class="design-card-body" style="min-width:0;">
            <div class="design-card-name">${d.name}</div>
            <div class="design-card-meta">${d.split} · ${d.plate} · ${d.font}</div>
          </div>
          ${actionsHtml}
        </div>
      `;
      card.onclick = (e) => {
        const actBtn = e.target.closest('[data-action]');
        if (actBtn) {
          e.stopPropagation();
          const act = actBtn.dataset.action;
          if (act === 'export') downloadDesignJson(d);
          else if (act === 'delete') deleteCustomDesign(d.id);
          return;
        }
        applyDesignPreset(d);
      };
      gridEl.appendChild(card);
    });
  }

  function showDesignStatus(msg, isError = false) {
    const el = $('design-status-msg');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('is-error', isError);
    el.style.display = 'block';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.display = 'none'; }, 4000);
  }

  function downloadDesignJson(d) {
    const clean = { ...d };
    const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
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
    syncDesignsRegistry();
    if (state.design === id && designs.length) {
      applyDesignPreset(designs[0]);
    } else {
      renderDesignGallery();
    }
    showDesignStatus('Diseño eliminado de Mis Diseños.');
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

    let bgDataUrl = '';
    if (includeBg) {
      bgDataUrl = await compressBgToDataUrl(state.customBgUrl || d.customBgDataUrl || '');
    }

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
    $('cd-include-bg-wrap').style.display = hasBg ? 'inline-flex' : 'none';
    $('cd-include-bg').checked = hasBg;
    $('cd-save-update-btn').style.display = activeD.isCustom ? 'inline-flex' : 'none';
    modal.style.display = 'flex';
  }

  function closeCustomDesignModal() {
    const modal = $('custom-design-modal');
    if (modal) modal.style.display = 'none';
  }

  function savePresetToStorage(preset, alsoDownloadJson = false) {
    const customList = loadCustomDesigns();
    const idx = customList.findIndex(item => item.id === preset.id);
    if (idx >= 0) customList[idx] = preset;
    else customList.unshift(preset);

    const ok = persistCustomDesigns(customList);
    if (!ok) {
      showDesignStatus('No se pudo guardar en localStorage (la imagen de fondo puede ser muy pesada).', true);
      if (alsoDownloadJson) downloadDesignJson(preset);
      return;
    }
    syncDesignsRegistry();
    activeCategory = 'custom';
    applyDesignPreset(preset);
    closeCustomDesignModal();
    if (alsoDownloadJson) {
      downloadDesignJson(preset);
    } else {
      showDesignStatus(`Diseño "${preset.name}" guardado en Mis Diseños.`);
    }
  }

  function importDesignsFromFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const items = Array.isArray(parsed) ? parsed : [parsed];
        const valid = items.filter(x => x && typeof x === 'object' && x.name && x.split);
        if (!valid.length) {
          showDesignStatus('El archivo JSON no contiene un diseño válido.', true);
          return;
        }
        const customList = loadCustomDesigns();
        let firstImported = null;
        valid.forEach((raw, i) => {
          const id = (raw.id && !designMap[raw.id]?.isCustom === false) ? raw.id : `custom-${Date.now()}-${i}`;
          const normalized = { ...raw, id, cat: 'custom', isCustom: true, tier: 'CUSTOM' };
          const idx = customList.findIndex(c => c.id === normalized.id);
          if (idx >= 0) customList[idx] = normalized;
          else customList.unshift(normalized);
          if (!firstImported) firstImported = normalized;
        });
        persistCustomDesigns(customList);
        syncDesignsRegistry();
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

    renderDesignGallery();
    scheduleRender();
  }

  function toHexFallback(c, fb) {
    return /^#[0-9a-fA-F]{6}$/.test(String(c || '').trim()) ? c.trim() : fb;
  }

  // ===========================================================================
  // TABS Y ENLACE DE CONTROLES
  // ===========================================================================
  function initTabs() {
    document.querySelectorAll('.studio-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.studio-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.studio-tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        $(`tab-${btn.dataset.tab}`).classList.add('active');
      });
    });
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
    const el = $(id);
    const valEl = $(valId);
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
      const url = URL.createObjectURL(file);
      onUrl(url);
      scheduleRender();
    });
  }

  function bindAllControls() {
    // Match & Torneo
    bindValue('in-tournament', () => state.tournament, v => { state.tournament = v; });
    bindValue('in-phase', () => state.matchPhase, v => { state.matchPhase = v; });
    bindValue('in-format', () => state.format, v => { state.format = v; });
    bindValue('in-subtitle', () => state.subtitle, v => { state.subtitle = v; });
    bindValue('in-show-h2h', () => state.showH2H, v => { state.showH2H = v; }, 'change');
    bindValue('in-h2h-p1', () => state.h2hP1, v => { state.h2hP1 = Number(v) || 0; });
    bindValue('in-h2h-p2', () => state.h2hP2, v => { state.h2hP2 = Number(v) || 0; });

    // Jugador 1 & 2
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
          [`${side}-char-file`, `${side}-char2-file`, `${side}-avatar-file`].forEach((fid) => {
            if ($(fid)) $(fid).value = '';
          });
          scheduleRender();
        };
      }
    });

    // Intercambiar P1 <-> P2
    $('btn-swap-players').onclick = () => {
      const tmp = { ...state.p1 };
      state.p1 = { ...state.p2, flip: !state.p2.flip, flip2: !state.p2.flip2 };
      state.p2 = { ...tmp, flip: !tmp.flip, flip2: !tmp.flip2 };
      syncPlayerInputs();
      scheduleRender();
    };

    // Ejes de arquitectura
    bindValue('ax-split', () => state.split, v => { state.split = v; }, 'change');
    bindValue('ax-frame', () => state.frameStyle, v => { state.frameStyle = v; }, 'change');
    bindValue('ax-divider', () => state.dividerStyle, v => { state.dividerStyle = v; }, 'change');
    bindValue('ax-emblem', () => state.emblemStyle, v => { state.emblemStyle = v; }, 'change');
    bindValue('ax-plate', () => state.plateStyle, v => { state.plateStyle = v; }, 'change');
    bindValue('ax-header', () => state.headerStyle, v => { state.headerStyle = v; }, 'change');

    $('btn-reset-axes').onclick = () => {
      ['split', 'frameStyle', 'dividerStyle', 'emblemStyle', 'plateStyle', 'headerStyle'].forEach(k => { state[k] = 'theme'; });
      ['ax-split', 'ax-frame', 'ax-divider', 'ax-emblem', 'ax-plate', 'ax-header'].forEach(id => { $(id).value = 'theme'; });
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

    // Fondo, Patrón & Colores
    bindValue('fx-bg-mode', () => state.bgMode, v => { state.bgMode = v; }, 'change');
    bindFile('fx-bg-file', url => { state.customBgUrl = url; });
    $('fx-bg-clear').onclick = () => { state.customBgUrl = ''; $('fx-bg-file').value = ''; scheduleRender(); };
    bindValue('fx-pat', () => state.pattern, v => { state.pattern = v; }, 'change');
    bindValue('fx-ambient', () => state.ambient, v => { state.ambient = v; }, 'change');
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
    if (resetPalBtn) {
      resetPalBtn.onclick = () => {
        const d = designMap[state.design] || {};
        applyDesignPreset(d);
      };
    }

    // Logo
    bindValue('logo-show', () => state.showLogo, v => { state.showLogo = v; }, 'change');
    bindValue('logo-pos', () => state.logoPos, v => { state.logoPos = v; }, 'change');
    bindRange('logo-scale', 'logo-scale-val', '%', () => state.logoScale, v => { state.logoScale = v; });
    bindFile('logo-file', url => { state.logoUrl = url; });

    // Reset posiciones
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

  // ===========================================================================
  // DRAG-AND-DROP DIRECTO SOBRE EL CANVAS 2D
  // ===========================================================================
  const HIT_LABELS = {
    'p1-char': 'P1 Personaje',
    'p2-char': 'P2 Personaje',
    'p1-char2': 'P1 Secundario',
    'p2-char2': 'P2 Secundario',
    'p1-plate': 'Placa P1 (Arrastra Y)',
    'p2-plate': 'Placa P2 (Arrastra Y)',
    'header': 'Cabecera (Arrastra Y)',
    'emblem': 'Emblema VS (Arrastra Y)',
    'h2h': 'Historial H2H (Arrastra Y)'
  };
  const HIT_ORDER = ['emblem', 'header', 'h2h', 'p1-plate', 'p2-plate', 'p1-char', 'p2-char', 'p1-char2', 'p2-char2'];

  function toCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1920,
      y: ((e.clientY - rect.top) / rect.height) * 1080
    };
  }

  function findHit(cx, cy) {
    for (const key of HIT_ORDER) {
      const b = hitBoxes[key];
      if (b && cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
        return key;
      }
    }
    return null;
  }

  function initCanvasDrag() {
    let drag = null;

    canvas.addEventListener('mousemove', (e) => {
      const pt = toCanvasCoords(e);
      if (drag) {
        const dx = Math.round(pt.x - drag.startX);
        const dy = Math.round(pt.y - drag.startY);
        const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

        if (drag.key === 'p1-char') {
          state.p1.x = clamp(drag.base.x + dx, -450, 450);
          state.p1.y = clamp(drag.base.y + dy, -350, 350);
        } else if (drag.key === 'p2-char') {
          state.p2.x = clamp(drag.base.x + dx, -450, 450);
          state.p2.y = clamp(drag.base.y + dy, -350, 350);
        } else if (drag.key === 'p1-char2') {
          state.p1.x2 = clamp(drag.base.x + dx, -450, 450);
          state.p1.y2 = clamp(drag.base.y + dy, -350, 350);
        } else if (drag.key === 'p2-char2') {
          state.p2.x2 = clamp(drag.base.x + dx, -450, 450);
          state.p2.y2 = clamp(drag.base.y + dy, -350, 350);
        } else if (drag.key === 'p1-plate' || drag.key === 'p2-plate') {
          state.plateBottom = clamp(drag.base.plateB - dy, 30, 420);
          $('in-plate-bottom').value = state.plateBottom;
          $('in-plate-bottom-val').textContent = `${state.plateBottom}px`;
        } else if (drag.key === 'header') {
          state.headerOffsetY = clamp(drag.base.hdrY + dy, 0, 220);
        } else if (drag.key === 'emblem') {
          state.emblemOffsetY = clamp(drag.base.embY + dy, -320, 320);
        } else if (drag.key === 'h2h') {
          state.h2hOffsetY = clamp(drag.base.h2hB - dy, 20, 260);
        }

        syncPlayerInputs();
        scheduleRender();
        return;
      }

      const hit = findHit(pt.x, pt.y);
      if (hit && HIT_LABELS[hit]) {
        const rect = canvas.getBoundingClientRect();
        hoverPill.textContent = HIT_LABELS[hit];
        hoverPill.style.display = 'block';
        hoverPill.style.left = `${Math.min(rect.width - 180, e.clientX - rect.left + 14)}px`;
        hoverPill.style.top = `${Math.max(8, e.clientY - rect.top - 32)}px`;
      } else {
        hoverPill.style.display = 'none';
      }
    });

    canvas.addEventListener('mouseleave', () => {
      hoverPill.style.display = 'none';
    });

    canvas.addEventListener('mousedown', (e) => {
      const pt = toCanvasCoords(e);
      const hit = findHit(pt.x, pt.y);
      if (!hit) {
        selectedKey = null;
        scheduleRender();
        return;
      }
      selectedKey = hit;
      const base = {};
      if (hit === 'p1-char') { base.x = state.p1.x; base.y = state.p1.y; }
      else if (hit === 'p2-char') { base.x = state.p2.x; base.y = state.p2.y; }
      else if (hit === 'p1-char2') { base.x = state.p1.x2; base.y = state.p1.y2; }
      else if (hit === 'p2-char2') { base.x = state.p2.x2; base.y = state.p2.y2; }
      else if (hit === 'p1-plate' || hit === 'p2-plate') { base.plateB = state.plateBottom; }
      else if (hit === 'header') { base.hdrY = state.headerOffsetY; }
      else if (hit === 'emblem') { base.embY = state.emblemOffsetY; }
      else if (hit === 'h2h') { base.h2hB = state.h2hOffsetY; }

      drag = { key: hit, startX: pt.x, startY: pt.y, base };
      scheduleRender();
    });

    window.addEventListener('mouseup', () => {
      if (drag) {
        drag = null;
        selectedKey = null;
        scheduleRender();
      }
    });
  }

  // ===========================================================================
  // EXPORTACIÓN 100% CANVAS 2D
  // ===========================================================================
  function initExportButtons() {
    const prefix = `versus-${game.key || 'fgc'}`;
    $('btn-export-png').onclick = () => window.VersusCanvasEngine.exportGraphic(state, 'image/png', 1.0, prefix);
    $('btn-export-webp').onclick = () => window.VersusCanvasEngine.exportGraphic(state, 'image/webp', 0.92, prefix);
    $('btn-export-jpg').onclick = () => window.VersusCanvasEngine.exportGraphic(state, 'image/jpeg', 0.92, prefix);
  }

  // ===========================================================================
  // BOOT
  // ===========================================================================
  populateFlagSelects();
  initTabs();
  initDesignToolbar();
  renderDesignGallery();
  bindAllControls();
  initCanvasDrag();
  initExportButtons();
  scheduleRender();
})();
