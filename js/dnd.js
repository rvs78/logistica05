// Arrossegar i deixar genèric: ratolí i tàctil (Pointer Events), toc-toc (tria la fitxa i després el lloc) i teclat (Retorn).
// El fan servir classificar, relacionar, ordenar, etiquetar, completar i la piràmide 3D.
import { reduced } from './fx.js';

export function placer({ root, tray, items, cap = Infinity, onChange = () => {}, slotSel = '[data-slot]' }) {
  const place = {};            // id de fitxa → id de lloc
  const els = new Map();
  let sel = null, drag = null, locked = false;
  for (const it of items) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `chip ${it.cls || ''}`; b.dataset.id = it.id; b.innerHTML = it.html;
    b.setAttribute('aria-pressed', 'false');
    els.set(it.id, b); tray.appendChild(b);
  }
  const slots = () => [...root.querySelectorAll(slotSel)];
  const slotEl = id => root.querySelector(`${slotSel}[data-slot="${CSS.escape(id)}"]`);
  const dropZone = s => s.querySelector('.drop') || s;

  function render() {
    for (const [id, el] of els) {
      const s = place[id] != null ? slotEl(place[id]) : null;
      const host = s ? dropZone(s) : tray;
      if (el.parentNode !== host) host.appendChild(el);
      el.classList.toggle('sel', sel === id);
      el.setAttribute('aria-pressed', String(sel === id));
    }
    for (const s of slots()) s.classList.toggle('filled', !!dropZone(s).querySelector('.chip'));
    tray.classList.toggle('empty', !tray.querySelector('.chip'));
    root.classList.toggle('selecting', sel != null);
  }
  function put(id, slot) {
    if (locked) return;
    if (slot != null && cap === 1) for (const k in place) if (place[k] === slot && k !== id) delete place[k];
    if (slot == null) delete place[id]; else place[id] = slot;
    sel = null; render(); onChange(place);
  }

  /* toc-toc i teclat */
  function onClick(e) {
    if (locked || (drag && drag.moved)) return;
    const chip = e.target.closest('.chip');
    if (chip && root.contains(chip)) {
      const id = chip.dataset.id;
      const inSlot = chip.closest(slotSel);
      if (sel != null && sel !== id && inSlot) { put(sel, inSlot.dataset.slot); return; } // deixa la seleccionada al lloc d'aquesta fitxa
      sel = sel === id ? null : id; render(); els.get(id).focus(); return;
    }
    const s = e.target.closest(slotSel);
    if (s && sel != null) { const id = sel; put(id, s.dataset.slot); els.get(id)?.focus(); return; }
    if (e.target.closest('.tray') && sel != null) put(sel, null);
  }
  function onKey(e) {
    if (locked || (e.key !== 'Enter' && e.key !== ' ')) return;
    const s = e.target.closest(slotSel);
    if (s && !e.target.closest('.chip') && sel != null) { e.preventDefault(); put(sel, s.dataset.slot); s.focus(); }
  }

  /* arrossegar */
  function onDown(e) {
    const chip = e.target.closest('.chip');
    if (!chip || locked || e.button > 0 || !root.contains(chip)) return;
    drag = { id: chip.dataset.id, x: e.clientX, y: e.clientY, src: chip, moved: false };
  }
  function under(x, y) {
    const el = document.elementFromPoint(x, y);
    return el && (el.closest(slotSel) || el.closest('.tray'));
  }
  function onMove(e) {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 8) return;
    e.preventDefault();
    if (!drag.moved) {
      drag.moved = true;
      const r = drag.src.getBoundingClientRect();
      drag.ox = drag.x - r.left; drag.oy = drag.y - r.top;
      drag.ghost = drag.src.cloneNode(true); drag.ghost.classList.add('ghost'); drag.ghost.style.width = r.width + 'px';
      document.body.appendChild(drag.ghost); drag.src.classList.add('lifted');
      document.body.classList.add('dragging');
    }
    drag.ghost.style.transform = `translate(${e.clientX - drag.ox}px, ${e.clientY - drag.oy}px)${reduced() ? '' : ' rotate(-1.5deg) scale(1.03)'}`;
    drag.ghost.style.display = 'none'; const t = under(e.clientX, e.clientY); drag.ghost.style.display = '';
    for (const s of slots()) s.classList.toggle('over', s === t);
    const edge = 70;
    if (e.clientY > innerHeight - edge) scrollBy(0, 14); else if (e.clientY < edge + 40) scrollBy(0, -14);
  }
  function onUp(e) {
    if (!drag) return;
    const d = drag;
    if (d.moved) {
      d.ghost.style.display = 'none'; const t = under(e.clientX, e.clientY); d.ghost.remove();
      d.src.classList.remove('lifted'); document.body.classList.remove('dragging');
      for (const s of slots()) s.classList.remove('over');
      if (t && t.matches(slotSel) && root.contains(t)) put(d.id, t.dataset.slot);
      else if (t && t.classList.contains('tray')) put(d.id, null);
      setTimeout(() => { drag = null; }, 0);
    } else drag = null;
  }
  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);
  root.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove, { passive: false });
  addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  for (const s of slots()) { if (!s.hasAttribute('tabindex')) s.tabIndex = 0; s.setAttribute('role', 'button'); }
  render();

  return {
    place, els, render, put,
    lock() { locked = true; sel = null; render(); for (const el of els.values()) el.disabled = true; },
    complete: () => Object.keys(place).length === items.length,
    destroy() {
      removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
      drag?.ghost?.remove(); document.body.classList.remove('dragging');
    },
  };
}
