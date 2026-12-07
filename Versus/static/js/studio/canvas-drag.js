/**
 * Drag-and-drop directo sobre el lienzo Canvas 2D (1920x1080).
 */
const $ = (id) => document.getElementById(id);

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

export function initCanvasDrag({ canvas, hoverPill, state, getHitBoxes, setSelectedKey, syncPlayerInputs, scheduleRender }) {
  let drag = null;

  function toCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1920,
      y: ((e.clientY - rect.top) / rect.height) * 1080
    };
  }

  function findHit(cx, cy) {
    const boxes = getHitBoxes();
    for (const key of HIT_ORDER) {
      const b = boxes[key];
      if (b && cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
        return key;
      }
    }
    return null;
  }

  function endDrag(e) {
    if (!drag) return;
    if (e && e.pointerId !== undefined && e.pointerId !== drag.pointerId) return;
    if (drag.pointerId !== undefined && canvas.hasPointerCapture?.(drag.pointerId)) {
      try { canvas.releasePointerCapture(drag.pointerId); } catch (_) { /* noop */ }
    }
    drag = null;
    setSelectedKey(null);
    scheduleRender();
  }

  canvas.addEventListener('pointermove', (e) => {
    const pt = toCanvasCoords(e);
    if (drag) {
      if (e.pointerId !== drag.pointerId) return;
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

    if (e.pointerType === 'touch') {
      hoverPill.style.display = 'none';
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

  canvas.addEventListener('pointerleave', () => {
    hoverPill.style.display = 'none';
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const pt = toCanvasCoords(e);
    const hit = findHit(pt.x, pt.y);
    if (!hit) {
      setSelectedKey(null);
      scheduleRender();
      return;
    }
    e.preventDefault();
    hoverPill.style.display = 'none';
    setSelectedKey(hit);
    const base = {};
    if (hit === 'p1-char') { base.x = state.p1.x; base.y = state.p1.y; }
    else if (hit === 'p2-char') { base.x = state.p2.x; base.y = state.p2.y; }
    else if (hit === 'p1-char2') { base.x = state.p1.x2; base.y = state.p1.y2; }
    else if (hit === 'p2-char2') { base.x = state.p2.x2; base.y = state.p2.y2; }
    else if (hit === 'p1-plate' || hit === 'p2-plate') { base.plateB = state.plateBottom; }
    else if (hit === 'header') { base.hdrY = state.headerOffsetY; }
    else if (hit === 'emblem') { base.embY = state.emblemOffsetY; }
    else if (hit === 'h2h') { base.h2hB = state.h2hOffsetY; }

    drag = { key: hit, pointerId: e.pointerId, startX: pt.x, startY: pt.y, base };
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
    scheduleRender();
  });

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', endDrag);
  window.addEventListener('blur', () => endDrag());
}
