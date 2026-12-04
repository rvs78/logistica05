// Utilitats de DOM: selectors, escapament, icones, diàlegs, veu, avisos.
import { ICONS } from './icons.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Text amb <b> i <i> permesos (contingut propi). */
export const rich = s => String(s ?? '');
export const strip = s => String(s ?? '').replace(/<\/?[a-z][^>]*>/gi, '');
export function ic(name, cls = '') {
  const p = ICONS[name] || ICONS['info-circle'];
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
export const img = (src, alt = '', cls = '') => `<img class="${cls}" src="./assets/img/${src}" alt="${esc(alt)}" loading="lazy" decoding="async">`;

let lastFocus = null;
/** Diàleg modal accessible. Retorna {el, close}. */
export function dialog(title, html, { wide = false, onClose } = {}) {
  lastFocus = document.activeElement;
  const wrap = document.createElement('div');
  wrap.className = 'modal';
  wrap.innerHTML = `<div class="dlg${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="dlgT">
    <header><h2 id="dlgT">${title}</h2><button class="iconbtn" data-close aria-label="Tanca">${ic('x')}</button></header>
    <div class="dlg-body">${html}</div></div>`;
  document.body.appendChild(wrap);
  document.body.classList.add('has-modal');
  const close = () => {
    wrap.remove(); document.body.classList.remove('has-modal');
    document.removeEventListener('keydown', onKey);
    onClose && onClose(); lastFocus && lastFocus.focus && lastFocus.focus();
  };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  setTimeout(() => (wrap.querySelector('.dlg-body [autofocus]') || wrap.querySelector('[data-close]')).focus(), 30);
  return { el: wrap, close };
}

export function toast(html, kind = '') {
  const t = document.createElement('div');
  t.className = `toast ${kind}`; t.setAttribute('role', 'status'); t.innerHTML = html;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3200);
}

/* ---------- Lectura en veu alta (veu del sistema) ---------- */
export function speak(text) {
  try {
    const synth = window.speechSynthesis; if (!synth) return false;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(strip(text));
    const v = synth.getVoices().find(x => /^ca/i.test(x.lang)) || synth.getVoices().find(x => /^es/i.test(x.lang));
    if (v) u.voice = v; u.lang = v ? v.lang : 'ca-ES'; u.rate = 0.95;
    synth.speak(u); return true;
  } catch { return false; }
}
export const stopSpeak = () => { try { window.speechSynthesis?.cancel(); } catch { /* */ } };

export function stars(n, max = 3) {
  return `<span class="stars" aria-label="${n} de ${max} estrelles">${Array.from({ length: max }, (_, i) => `<span class="${i < n ? 'on' : ''}">${ic('star')}</span>`).join('')}</span>`;
}
