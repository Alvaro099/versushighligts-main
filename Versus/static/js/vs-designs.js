/**
 * VersusHighlights — Catálogo de 10 Estilos Nuevos VS (Canvas 2D 1920x1080)
 * Además de los diseños custom creados/importados desde la interfaz.
 */
(function (global) {
  'use strict';

  const VS_CATEGORIES = [
    { id: 'all',       label: 'Todos (10)' },
    { id: 'custom',    label: 'Mis Diseños' },
    { id: 'valquiria', label: 'Valquiria' },
    { id: 'arcade',    label: 'Arcade' },
    { id: 'esports',   label: 'Esports Pro' },
    { id: 'anime',     label: 'Anime & Cyber' },
    { id: 'minimal',   label: 'Minimal & Glass' }
  ];

  const VS_DESIGNS = [
    {
      id: 'valquiria-aurora', name: 'Valquiria Aurora', cat: 'valquiria', tier: 'EPIC',
      desc: 'Evolución moderna de Valquiria: carmesí eléctrico vs. cian frío con tarjetas glass y aura radial.',
      split: 'radial-clash', frame: 'neon-tube', divider: 'energy-beam', divAnim: 'pulse', divW: 10, divTilt: 0,
      emblem: 'slash-bolt', embAnim: 'pulse', plate: 'glass-pill', plateBottom: 154, header: 'floating-pill',
      pat: 'stars', patOp: 14, wmOp: 10, ambient: 'pulse-glow', font: 'Montserrat', lightBg: false,
      bgLeft: 'radial-gradient(circle at 32% 42%, #e8004e 0%, #2a0616 58%, #07040a 100%)',
      bgRight: 'radial-gradient(circle at 68% 42%, #06b6d4 0%, #072235 58%, #05080f 100%)',
      p1: '#e8004e', p2: '#06b6d4', accent: '#f43f5e', divColor: '#ffffff',
      plateBg: 'rgba(10, 12, 22, 0.78)', plateText: '#ffffff',
      headerBg: 'rgba(14, 10, 22, 0.88)', headerText: '#ffffff', frameColor: '#e8004e', frameAccent: '#06b6d4',
      swatch: 'linear-gradient(125deg, #e8004e 0%, #120816 50%, #06b6d4 100%)'
    },
    {
      id: 'sf6-metro-drive', name: 'Metro City Drive', cat: 'arcade', tier: 'EPIC',
      desc: 'Choque urbano con graffiti naranja Drive vs. azul cian y puntos halftone.',
      split: 'diag-right', frame: 'manga-ink', divider: 'energy-beam', divAnim: 'scroll-down', divW: 16, divTilt: 7,
      emblem: 'comic-burst', embAnim: 'pulse', plate: 'comic-skew', plateBottom: 166, header: 'skew-tag',
      pat: 'halftone', patOp: 20, wmOp: 8, ambient: 'energy-sparks', font: 'Anton', lightBg: false,
      bgLeft: 'linear-gradient(135deg, #f97316 0%, #9a3412 58%, #1c0a04 100%)',
      bgRight: 'linear-gradient(225deg, #06b6d4 0%, #1e3a8a 58%, #060d24 100%)',
      p1: '#fb923c', p2: '#22d3ee', accent: '#fde047', divColor: '#fde047',
      plateBg: 'rgba(9, 10, 16, 0.96)', plateText: '#ffffff',
      headerBg: '#fde047', headerText: '#090a10', frameColor: '#090a10', frameAccent: '#fb923c',
      swatch: 'linear-gradient(125deg, #f97316 0%, #fde047 50%, #06b6d4 100%)'
    },
    {
      id: 'strive-heaven-hell', name: 'Heaven or Hell', cat: 'anime', tier: 'EPIC',
      desc: 'Duelo rock carmesí sangre vs. acero oscuro con divisor de peligro y alas metálicas.',
      split: 'chevron', frame: 'hazard-tape', divider: 'hazard-scroll', divAnim: 'scroll-down', divW: 22, divTilt: 0,
      emblem: 'winged', embAnim: 'pulse', plate: 't8-blade', plateBottom: 164, header: 'trapezoid',
      pat: 'diagonal', patOp: 16, wmOp: 0, ambient: 'energy-sparks', font: 'Black Ops One', lightBg: false,
      bgLeft: 'radial-gradient(circle at 35% 44%, #dc2626 0%, #450a0a 56%, #090202 100%)',
      bgRight: 'radial-gradient(circle at 65% 44%, #475569 0%, #1e293b 56%, #090b10 100%)',
      p1: '#ef4444', p2: '#e2e8f0', accent: '#f59e0b', divColor: '#f59e0b',
      plateBg: 'rgba(14, 6, 8, 0.96)', plateText: '#ffffff',
      headerBg: '#7f1d1d', headerText: '#fef08a', frameColor: '#090202', frameAccent: '#f59e0b',
      swatch: 'linear-gradient(90deg, #dc2626 0%, #f59e0b 50%, #1e293b 100%)'
    },
    {
      id: '2xko-tag-clash', name: 'Tag Team Neon', cat: 'esports', tier: 'EPIC',
      desc: 'Pensado para duelos 2v2: lima eléctrico vs. violeta profundo con placas en esquina.',
      split: 'diag-left', frame: 'cyber-corners', divider: 'chevron-stream', divAnim: 'scroll-down', divW: 22, divTilt: -7,
      emblem: 'hex-core', embAnim: 'pulse', plate: 'corner-ribbon', plateBottom: 150, header: 'skew-tag',
      pat: 'chevrons', patOp: 16, wmOp: 10, ambient: 'pulse-glow', font: 'Chakra Petch', lightBg: false,
      bgLeft: 'radial-gradient(circle at 34% 42%, #84cc16 0%, #1a2e05 60%, #070d03 100%)',
      bgRight: 'radial-gradient(circle at 66% 42%, #8b5cf6 0%, #2e1065 60%, #080414 100%)',
      p1: '#a3e635', p2: '#a78bfa', accent: '#bef264', divColor: '#bef264',
      plateBg: 'rgba(10, 12, 18, 0.94)', plateText: '#ffffff',
      headerBg: '#141a0d', headerText: '#bef264', frameColor: '#a3e635', frameAccent: '#a78bfa',
      swatch: 'linear-gradient(120deg, #84cc16 0%, #0c0e14 50%, #8b5cf6 100%)'
    },
    {
      id: 'olympus-marble', name: 'Olympus Marble & Gold', cat: 'minimal', tier: 'PRO',
      desc: 'Editorial luminoso en marfil cálido, doble marco dorado y tipografía carbón de alto contraste.',
      split: 'vertical', frame: 'double-gold', divider: 'hairline', divAnim: 'static', divW: 3, divTilt: 0,
      emblem: 'diamond-shield', embAnim: 'none', plate: 'luxury-thin', plateBottom: 146, header: 'minimal-text',
      pat: 'rings', patOp: 10, wmOp: 8, ambient: 'none', font: 'Montserrat', lightBg: true,
      bgLeft: 'radial-gradient(circle at 38% 40%, #ffffff 0%, #f5f0e6 62%, #e6dcc8 100%)',
      bgRight: 'radial-gradient(circle at 62% 40%, #ffffff 0%, #f5f0e6 62%, #e6dcc8 100%)',
      p1: '#b45309', p2: '#18181b', accent: '#d97706', divColor: '#b45309',
      plateBg: 'rgba(255, 255, 255, 0.92)', plateText: '#18181b',
      headerBg: 'transparent', headerText: '#18181b', frameColor: '#d97706', frameAccent: '#18181b',
      swatch: 'linear-gradient(90deg, #f5f0e6 0%, #d97706 50%, #e6dcc8 100%)'
    },
    {
      id: 'kof-crimson-98', name: 'King of Fighters \'98', cat: 'arcade', tier: 'PRO',
      desc: 'Homenaje clásico de salón arcade: horizonte rojo vs. cobalto con cinta X blanca y grilla.',
      split: 'horizon', frame: 'arcade-teeth', divider: 'x-tape', divAnim: 'scroll-down', divW: 24, divTilt: 0,
      emblem: 'pill-tag', embAnim: 'none', plate: 'arcade-box', plateBottom: 162, header: 'full-ribbon',
      pat: 'grid', patOp: 16, wmOp: 12, ambient: 'scanline-crt', font: 'Oswald', lightBg: false,
      bgLeft: 'linear-gradient(180deg, #dc2626 0%, #7f1d1d 65%, #1c0505 100%)',
      bgRight: 'linear-gradient(180deg, #2563eb 0%, #1e3a8a 65%, #08122e 100%)',
      p1: '#f87171', p2: '#60a5fa', accent: '#facc15', divColor: '#ffffff',
      plateBg: 'rgba(10, 12, 20, 0.95)', plateText: '#ffffff',
      headerBg: '#111827', headerText: '#facc15', frameColor: '#090b10', frameAccent: '#facc15',
      swatch: 'linear-gradient(90deg, #dc2626 0%, #ffffff 50%, #2563eb 100%)'
    },
    {
      id: 'cyberpunk-edgerun', name: 'Night City Chrome', cat: 'anime', tier: 'EPIC',
      desc: 'Amarillo cibernético vs. cian neón con telemetría HUD, escuadras y anillo segmentado.',
      split: 'diag-right', frame: 'cyber-corners', divider: 'scan-rail', divAnim: 'scroll-up', divW: 14, divTilt: 6,
      emblem: 'circle-ring', embAnim: 'spin-ring', plate: 'hex-plate', plateBottom: 158, header: 'hex-crest',
      pat: 'hex', patOp: 18, wmOp: 8, ambient: 'scanline-crt', font: 'Orbitron', lightBg: false,
      bgLeft: 'radial-gradient(circle at 36% 42%, #eab308 0%, #422006 58%, #0a0802 100%)',
      bgRight: 'radial-gradient(circle at 64% 42%, #06b6d4 0%, #083344 58%, #030c12 100%)',
      p1: '#facc15', p2: '#22d3ee', accent: '#facc15', divColor: '#22d3ee',
      plateBg: 'rgba(8, 10, 16, 0.95)', plateText: '#f8fafc',
      headerBg: '#0c1018', headerText: '#facc15', frameColor: '#facc15', frameAccent: '#22d3ee',
      swatch: 'linear-gradient(125deg, #eab308 0%, #090b10 50%, #06b6d4 100%)'
    },
    {
      id: 'emerald-grand-slam', name: 'Grand Slam Emerald', cat: 'esports', tier: 'PRO',
      desc: 'Producción deportiva de élite en verde esmeralda profundo, franjas diagonales y acentos oro.',
      split: 'triple-stripe', frame: 'cinematic-bars', divider: 'solid-glow', divAnim: 'shimmer', divW: 6, divTilt: 0,
      emblem: 'diamond-shield', embAnim: 'none', plate: 'stacked-banner', plateBottom: 150, header: 'trapezoid',
      pat: 'diagonal', patOp: 10, wmOp: 18, ambient: 'shimmer-sweep', font: 'Barlow Condensed', lightBg: false,
      bgLeft: 'linear-gradient(135deg, #059669 0%, #064e3b 55%, #02140f 100%)',
      bgRight: 'linear-gradient(225deg, #0d9488 0%, #134e4a 55%, #041413 100%)',
      p1: '#34d399', p2: '#2dd4bf', accent: '#fbbf24', divColor: '#fbbf24',
      plateBg: 'rgba(5, 20, 16, 0.94)', plateText: '#ecfdf5',
      headerBg: '#062c22', headerText: '#fbbf24', frameColor: '#03120e', frameAccent: '#fbbf24',
      swatch: 'linear-gradient(90deg, #059669 0%, #fbbf24 50%, #0d9488 100%)'
    },
    {
      id: 'obsidian-monolith', name: 'Obsidian Monolith', cat: 'minimal', tier: 'SIMPLE',
      desc: 'Minimalismo extremo negro mate, tipografía VS monolítica translúcida y placas ultrafinas.',
      split: 'minimal-clean', frame: 'minimal-line', divider: 'none', divAnim: 'static', divW: 0, divTilt: 0,
      emblem: 'monolith', embAnim: 'none', plate: 'luxury-thin', plateBottom: 134, header: 'minimal-text',
      pat: 'none', patOp: 0, wmOp: 12, ambient: 'none', font: 'Bebas Neue', lightBg: false,
      bgLeft: 'linear-gradient(180deg, #18181b 0%, #09090b 100%)',
      bgRight: 'linear-gradient(180deg, #18181b 0%, #09090b 100%)',
      p1: '#f4f4f5', p2: '#a1a1aa', accent: '#e4e4e7', divColor: 'transparent',
      plateBg: 'rgba(12, 12, 15, 0.88)', plateText: '#ffffff',
      headerBg: 'transparent', headerText: '#f4f4f5', frameColor: 'rgba(255,255,255,0.18)', frameAccent: '#ffffff',
      swatch: 'linear-gradient(135deg, #27272a 0%, #09090b 100%)'
    },
    {
      id: 'sunset-tokyo-drift', name: 'Tokyo Sunset Drift', cat: 'anime', tier: 'PRO',
      desc: 'Atardecer coral cálido contra noche índigo con marco neón suave y tarjetas de cristal.',
      split: 'horizon', frame: 'neon-tube', divider: 'solid-glow', divAnim: 'pulse', divW: 4, divTilt: 0,
      emblem: 'circle-ring', embAnim: 'float', plate: 'glass-pill', plateBottom: 150, header: 'floating-pill',
      pat: 'stars', patOp: 16, wmOp: 0, ambient: 'pulse-glow', font: 'Exo 2', lightBg: false,
      bgLeft: 'linear-gradient(160deg, #fb7185 0%, #c026d3 52%, #1e1b4b 100%)',
      bgRight: 'linear-gradient(200deg, #38bdf8 0%, #4338ca 52%, #0f172a 100%)',
      p1: '#fda4af', p2: '#7dd3fc', accent: '#fde68a', divColor: '#fde68a',
      plateBg: 'rgba(16, 14, 36, 0.76)', plateText: '#ffffff',
      headerBg: 'rgba(18, 16, 42, 0.88)', headerText: '#fde68a', frameColor: '#fb7185', frameAccent: '#38bdf8',
      swatch: 'linear-gradient(135deg, #fb7185 0%, #4338ca 50%, #38bdf8 100%)'
    }
  ];

  global.FGC_VS_CATEGORIES = VS_CATEGORIES;
  global.FGC_VS_DESIGNS = VS_DESIGNS;
  global.FGC_VS_DESIGN_MAP = Object.fromEntries(VS_DESIGNS.map(d => [d.id, d]));
})(typeof window !== 'undefined' ? window : globalThis);
