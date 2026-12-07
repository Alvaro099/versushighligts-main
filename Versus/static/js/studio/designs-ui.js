/**
 * Broadcast Preset Browser: galería 16:9, filtros, guardar custom e importar/exportar JSON.
 */
import { escapeHtml, toHexFallback, loadCustomDesigns, persistCustomDesigns, syncDesignsRegistry } from './storage.js';

const $ = (id) => document.getElementById(id);

export function createDesignsController({ state, baseDesigns, designs, designMap, categories, applyDesignPreset, switchTab }) {
  let activeCategory = 'all';
  let designSearchQuery = '';
  let designToneFilter = 'all';

  function showDesignStatus(msg, isError = false) {
    const el = $('design-status-msg');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('is-error', isError);
    el.style.display = 'block';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.display = 'none'; }, 4000);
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
        <div class="design-active-name">${escapeHtml(d.name)}</div>
        <div class="design-active-meta">${escapeHtml(d.split)} · ${escapeHtml(d.plate)} · ${escapeHtml(d.font)}</div>
      </div>
      <button type="button" class="ctrl-mini-btn" id="btn-goto-arch">Ajustar ejes</button>
    `;

    const goBtn = $('btn-goto-arch');
    if (goBtn) goBtn.onclick = () => switchTab('arch');
  }

  function buildDesignMiniHtml(d, isActive) {
    const divDisplay = d.divider === 'none' ? 'display:none;' : `background:${escapeHtml(d.divColor || '#fff')};`;
    const hdrBg = d.header === 'none' ? 'display:none;' : `background:${d.headerBg === 'transparent' ? 'rgba(255,255,255,0.2)' : escapeHtml(d.headerBg)}; border-bottom-color:${escapeHtml(d.accent)};`;
    const frameStyle = d.frame === 'none' ? 'display:none;' : `border-color:${escapeHtml(d.frameColor || d.accent)};`;
    const pBg = escapeHtml(d.plateBg || 'rgba(10,12,20,0.92)');
    const badge = isActive
      ? `<span class="dm-active-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Activo</span>`
      : '';

    return `
      <div class="design-mini" data-split="${escapeHtml(d.split)}" data-plate="${escapeHtml(d.plate)}">
        <div class="dm-half left" style="background:${escapeHtml(d.bgLeft)};"></div>
        <div class="dm-half right" style="background:${escapeHtml(d.bgRight)};"></div>
        <div class="dm-divider" style="${divDisplay}"></div>
        <div class="dm-frame" style="${frameStyle}"></div>
        <div class="dm-header" style="${hdrBg}"></div>
        <div class="dm-emblem" style="border-color:${escapeHtml(d.accent)};">VS</div>
        <div class="dm-plate left" style="background:${pBg}; border-color:${escapeHtml(d.p1)};"></div>
        <div class="dm-plate right" style="background:${pBg}; border-color:${escapeHtml(d.p2)};"></div>
        ${badge}
      </div>
    `;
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

    filtered.forEach((d) => {
      const isActive = state.design === d.id;
      const card = document.createElement('div');
      card.className = `design-card ${isActive ? 'active' : ''}`;

      const actionsHtml = d.isCustom
        ? `<div class="design-card-actions">
            <button type="button" class="design-icon-btn" data-action="export" title="Exportar JSON" aria-label="Exportar ${escapeHtml(d.name)} a JSON"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></button>
            <button type="button" class="design-icon-btn is-danger" data-action="delete" title="Eliminar diseño" aria-label="Eliminar ${escapeHtml(d.name)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></button>
           </div>`
        : `<div class="design-card-actions">
            <button type="button" class="design-icon-btn" data-action="export" title="Exportar JSON" aria-label="Exportar ${escapeHtml(d.name)} a JSON"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></button>
           </div>`;

      card.innerHTML = `
        <button type="button" class="design-card-preview-btn" data-action="select" title="${escapeHtml(d.desc || d.name)}" aria-pressed="${isActive}">
          ${buildDesignMiniHtml(d, isActive)}
        </button>
        <div class="design-card-footer">
          <button type="button" class="design-card-body-btn ctrl-min-w-0" data-action="select">
            <div class="design-card-name">${escapeHtml(d.name)}</div>
            <div class="design-card-meta">${escapeHtml(d.split)} · ${escapeHtml(d.plate)} · ${escapeHtml(d.font)}</div>
          </button>
          ${actionsHtml}
        </div>
      `;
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
        if (e.key === 'Escape' && modal.style.display !== 'none') {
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
