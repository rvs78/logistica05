// Lògica pura (sense DOM): puntuació, encert, nota i correcció tolerant. La fan servir app.js i tests/check.mjs.
// Puntuació idèntica a les apps de FAR (Sentits Clínic, Gran Repàs).
import { WEIGHTS, PASS } from './config.js';

export const SCORE = { hit: 10, miss: -3, hint: -5, streakEvery: 3, streakBonus: 15 };

export function normalize(text) {
  return String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/l·l|l\.l/g, 'll').replace(/[^a-z0-9]+/g, ' ').trim();
}
export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function seeded(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }

/** Aplica una acció de puntuació. s = {points, streak, correct, errors, hints}. */
export function applyScore(s, kind, freeHints = false) {
  if (kind === 'hint' && freeHints) { s.hints++; return { gained: 0, bonus: false }; }
  let gained = SCORE[kind];
  if (kind === 'hit') {
    s.correct++; s.streak++;
    if (s.streak % SCORE.streakEvery === 0) gained += SCORE.streakBonus;
  } else {
    s.streak = 0;
    if (kind === 'hint') s.hints++; else s.errors++;
  }
  s.points = Math.max(0, s.points + gained);
  return { gained, bonus: kind === 'hit' && gained > SCORE.hit };
}

/** Encert d'un comptador {ok, err, hints}: ok / (ok + err + ½ pistes). null si no hi ha dades. */
export function accuracy({ ok = 0, err = 0, hints = 0 } = {}) {
  const d = ok + err + 0.5 * hints;
  return d ? ok / d : null;
}
export const passed = acc => acc != null && acc >= PASS;
export const starsFor = acc => acc == null ? 0 : acc >= 0.9 ? 3 : acc >= 0.75 ? 2 : acc >= PASS ? 1 : 0;
export const addTally = (a = {}, b = {}) => ({ ok: (a.ok || 0) + (b.ok || 0), err: (a.err || 0) + (b.err || 0), hints: (a.hints || 0) + (b.hints || 0) });
const round1 = x => Math.round(x * 10) / 10;
export const toGrade = acc => round1(1 + 9 * Math.min(1, Math.max(0, acc ?? 0)));
const mean = xs => xs.length ? xs.reduce((a, b) => a + (b ?? 0), 0) / xs.length : 0;

/** Nota 1–10. levels: encerts de N1–N3 (6 valors, null = no fet); cases: encerts dels 2 casos. */
export function grade(levels, cases, w = WEIGHTS) {
  const lv = mean(levels), cs = mean(cases);
  const final = toGrade(w.levels * lv + w.cases * cs);
  return { final, levels: toGrade(lv), cases: toGrade(cs), weights: w,
    label: final < 5 ? 'Insuficient' : final < 6 ? 'Suficient' : final < 7 ? 'Bé' : final < 9 ? 'Notable' : 'Excel·lent' };
}
export const mastery = acc => acc == null ? 'none' : acc >= 0.75 ? 'done' : acc >= 0.5 ? 'mid' : 'no';

/** Resposta oberta: ½ conceptes clau detectats + ½ autoavaluació. keys = [[alternatives], ...]. */
export function openScore(text, keys, checks, total) {
  const n = normalize(text);
  const hit = keys.map(alts => alts.some(k => n.includes(normalize(k))));
  const kAcc = keys.length ? hit.filter(Boolean).length / keys.length : 0;
  const cAcc = total ? checks / total : 0;
  return { hit, acc: 0.5 * kAcc + 0.5 * cAcc, kAcc, cAcc };
}
export function formatTime(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min ${String(s % 60).padStart(2, '0')} s`;
}
