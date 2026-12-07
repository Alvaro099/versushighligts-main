/**
 * Studio Storage & State: estado inicial, localStorage de diseños custom y fuentes (FontFace API).
 */
export const CUSTOM_DESIGNS_KEY = 'vh_custom_designs_v1';
export const CUSTOM_FONTS_KEY = 'vh_custom_fonts_v1';

const $ = (id) => document.getElementById(id);

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function toHexFallback(c, fb) {
  return /^#[0-9a-fA-F]{6}$/.test(String(c || '').trim()) ? c.trim() : fb;
}

export function loadCustomDesigns() {
  try {
    const raw = localStorage.getItem(CUSTOM_DESIGNS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(d => d && d.id && d.name) : [];
  } catch {
    return [];
  }
}

export function persistCustomDesigns(customList) {
  try {
    localStorage.setItem(CUSTOM_DESIGNS_KEY, JSON.stringify(customList));
    return true;
  } catch {
    return false;
  }
}

export function syncDesignsRegistry(baseDesigns, designs, designMap) {
  const customList = loadCustomDesigns();
  designs.length = 0;
  designs.push(...customList, ...baseDesigns);
  Object.keys(designMap).forEach(k => delete designMap[k]);
  designs.forEach(d => { designMap[d.id] = d; });
}

export function createInitialState(game, initial, defaultDesign) {
  const roster = game.roster || [];
  return {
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
    postFx: 'theme',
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
      character: initial.p1Char || (game.is_custom ? '' : (roster[0] || '')),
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
      character: initial.p2Char || (game.is_custom ? '' : (roster[1] || roster[0] || '')),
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
}

const MAX_FONT_BYTES = 5 * 1024 * 1024;
const SAFE_FONT_FAMILY_RE = /^VH_CF_[0-9]{1,20}$/;
const SAFE_FONT_DATA_URL_RE = /^data:(?:font\/[a-z0-9.+-]+|application\/(?:font-[a-z0-9.+-]+|x-font-[a-z0-9.+-]+|vnd\.ms-fontobject|octet-stream));base64,[A-Za-z0-9+/=]+$/i;

function isValidStoredFont(f) {
  return Boolean(
    f
    && typeof f.family === 'string' && SAFE_FONT_FAMILY_RE.test(f.family)
    && typeof f.dataUrl === 'string' && SAFE_FONT_DATA_URL_RE.test(f.dataUrl)
  );
}

function loadStoredFonts() {
  try {
    const raw = localStorage.getItem(CUSTOM_FONTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isValidStoredFont) : [];
  } catch {
    return [];
  }
}

function appendCustomFontOption(family, label) {
  const sel = $('fx-font');
  if (!sel) return;
  let og = sel.querySelector('optgroup[data-custom-fonts]');
  if (!og) {
    og = document.createElement('optgroup');
    og.label = 'Fuentes Personalizadas';
    og.dataset.customFonts = '1';
    sel.appendChild(og);
  }
  const exists = Array.from(og.children).some(opt => opt.value === family);
  if (!exists) {
    const opt = document.createElement('option');
    opt.value = family;
    opt.textContent = String(label || 'Fuente Custom').slice(0, 60);
    og.appendChild(opt);
  }
}

async function registerFontFromDataUrl(family, label, dataUrl) {
  if (!SAFE_FONT_FAMILY_RE.test(String(family || '')) || !SAFE_FONT_DATA_URL_RE.test(String(dataUrl || ''))) {
    throw new Error('Invalid font payload');
  }
  const face = new FontFace(family, `url("${dataUrl}")`);
  await face.load();
  document.fonts.add(face);
  appendCustomFontOption(family, label);
}

export async function initCustomFonts(state, scheduleRender) {
  for (const f of loadStoredFonts()) {
    try { await registerFontFromDataUrl(f.family, f.label, f.dataUrl); } catch {}
  }

  const fileInput = $('fx-font-file');
  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (file.size > MAX_FONT_BYTES) {
        alert('El archivo de fuente supera el límite máximo permitido (5 MB).');
        fileInput.value = '';
        return;
      }
      const label = (file.name.replace(/\.[^.]+$/, '') || 'Fuente Custom').slice(0, 60);
      const family = `VH_CF_${Date.now()}`;
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = String(reader.result || '');
        try {
          await registerFontFromDataUrl(family, label, dataUrl);
          const list = loadStoredFonts();
          list.unshift({ family, label, dataUrl });
          try { localStorage.setItem(CUSTOM_FONTS_KEY, JSON.stringify(list.slice(0, 8))); } catch {}
          state.font = family;
          if ($('fx-font')) $('fx-font').value = family;
          scheduleRender();
        } catch {
          alert('No se pudo cargar la fuente. Verificá que sea un archivo .ttf, .otf, .woff o .woff2 válido.');
        }
        fileInput.value = '';
      };
      reader.readAsDataURL(file);
    });
  }

  const clearBtn = $('fx-font-clear');
  if (clearBtn) {
    clearBtn.onclick = () => {
      try { localStorage.removeItem(CUSTOM_FONTS_KEY); } catch {}
      const sel = $('fx-font');
      sel?.querySelector('optgroup[data-custom-fonts]')?.remove();
      if (String(state.font || '').startsWith('VH_CF_')) {
        state.font = 'theme';
        if (sel) sel.value = 'theme';
        scheduleRender();
      }
    };
  }
}
