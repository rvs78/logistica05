// Comprovacions de contingut i lògica (node tests/check.mjs). Surt amb codi 1 si hi ha errors.
import { existsSync } from 'node:fs';
import { RAS, CA, ALL_LEVELS } from '../data/content.js';
import { ICONS } from '../js/icons.js';
import { grade, accuracy, openScore, applyScore } from '../js/logic.js';

const errs = [], root = new URL('..', import.meta.url).pathname;
const need = (c, m) => { if (!c) errs.push(m); };
const file = p => existsSync(root + p);
const icon = n => need(!n || ICONS[n], `icona inexistent: ${n}`);

need(RAS.length === 2, 'calen 2 RA');
for (const ra of RAS) {
  need(ra.levels.length === 4, `${ra.id}: calen 4 nivells`);
  need(ra.levels[3].case, `${ra.id}: el nivell 4 ha de ser un cas`);
  need(file(`assets/img/${ra.hero}`), `${ra.id}: falta la imatge ${ra.hero}`);
}
for (const L of ALL_LEVELS) {
  const id = L.id;
  need(file(`assets/img/${L.img}`), `${id}: falta ${L.img}`);
  need(file(`assets/audio/${L.audio}.mp3`), `${id}: falta l'àudio ${L.audio}`);
  if (L.capsule) need(file(`assets/video/${L.capsule}.mp4`) && file(`assets/video/${L.capsule}.webp`), `${id}: falta la càpsula`);
  if (!L.case) { need(L.tasks.length === 6, `${id}: calen 6 reptes (${L.tasks.length})`); L.ideas.forEach(([i]) => icon(i)); }
  else need(L.tasks.filter(t => t.type === 'video').length === 3, `${id}: calen 3 clips`);
  L.tasks.forEach((t, k) => {
    const w = `${id} #${k + 1} (${t.type})`;
    if (t.type !== 'video') { need(t.q && t.hint, `${w}: falta consigna o pista`); need(t.ca && CA[t.ca], `${w}: criteri ${t.ca} desconegut`); need(t.topic, `${w}: falta tema`); }
    if (t.img) need(file(`assets/img/${t.img}`), `${w}: falta ${t.img}`);
    switch (t.type) {
      case 'mc': need(t.opts.length >= 3 && t.a >= 0 && t.a < t.opts.length, `${w}: opcions`); need(new Set(t.opts).size === t.opts.length, `${w}: opcions repetides`); break;
      case 'tf': need(t.items.length >= 3 && t.items.some(x => x[1]) && t.items.some(x => !x[1]), `${w}: cal barrejar V i F`); break;
      case 'sort': {
        const ids = new Set(t.bins.map(b => b.id)); t.bins.forEach(b => { icon(b.icon); if (b.img) need(file(`assets/img/${b.img}`), `${w}: falta ${b.img}`); });
        need(t.cards.every(([, b]) => ids.has(b)), `${w}: fitxa amb columna inexistent`);
        need(t.bins.every(b => t.cards.some(([, x]) => x === b.id)), `${w}: columna buida`);
        need(new Set(t.cards.map(c => c[0])).size === t.cards.length, `${w}: fitxes repetides`); break; }
      case 'match': need(t.pairs.length >= 3 && new Set(t.pairs.map(p => p[1])).size === t.pairs.length, `${w}: parelles`); break;
      case 'order': need(t.items.length >= 3, `${w}: passos`); break;
      case 'label': need(t.spots.every(s => s.x >= 0 && s.x <= 100 && s.y >= 0 && s.y <= 100), `${w}: punts fora de la imatge`); break;
      case 'gaps': { const a = [...t.text.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]); need(a.length >= 3 && new Set(a).size === a.length, `${w}: buits`); break; }
      case 'grid': need(t.rows.every(([, o, a]) => a >= 0 && a < o.length), `${w}: files`); break;
      case 'open': need(t.keys.length >= 4 && t.check.length >= 4 && t.model, `${w}: resposta oberta`);
        need(openScore(t.model, t.keys, t.check.length, t.check.length).kAcc >= 0.8, `${w}: la resposta model no detecta els conceptes clau`); break;
      case 'video': need(file(`assets/video/${t.clip}.mp4`) && file(`assets/video/${t.clip}.webp`), `${w}: falta el clip ${t.clip}`); need(file(`assets/audio/${t.clip}.mp3`), `${w}: falta l'àudio del clip`); break;
      case 'scene3d': need(t.scene === 'escenaris' ? t.zones.length === 4 : t.tiers.length === 3 && t.cards.every(c => c[1] >= 0 && c[1] < 3), `${w}: escena`); break;
      default: errs.push(`${w}: tipus desconegut`);
    }
  });
}
need(file('assets/video/portada.mp4') && file('vendor/three.min.js') && file('vendor/jspdf.umd.min.js'), 'falten la portada o les llibreries');
// lògica
need(grade([1, 1, 1, 1, 1, 1], [1, 1]).final === 10 && grade([0, 0, 0, 0, 0, 0], [0, 0]).final === 1, 'nota extrems');
need(Math.abs(grade([0.5, 0.5, 0.5, 0.5, 0.5, 0.5], [1, 1]).final - 7.3) < 0.01, 'nota ponderada');
need(Math.abs(accuracy({ ok: 3, err: 1, hints: 2 }) - 0.6) < 1e-9, 'encert amb pistes');
const s = { points: 0, streak: 0, correct: 0, errors: 0, hints: 0 }; ['hit', 'hit', 'hit'].forEach(k => applyScore(s, k));
need(s.points === 45, `ratxa: ${s.points}`);

const nTasks = ALL_LEVELS.reduce((a, l) => a + l.tasks.filter(t => t.type !== 'video').length, 0);
const used = new Set(ALL_LEVELS.flatMap(l => l.tasks.map(t => t.type)));
console.log(`${ALL_LEVELS.length} nivells · ${nTasks} reptes puntuables · motors: ${[...used].join(', ')}`);
console.log(`criteris: ${[...new Set(ALL_LEVELS.flatMap(l => l.tasks.map(t => t.ca)).filter(Boolean))].sort().join(', ')}`);
if (errs.length) { console.error('ERRORS:\n- ' + errs.join('\n- ')); process.exit(1); } else console.log('OK');
