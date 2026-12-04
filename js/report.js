// Informe PDF A4 per a Classroom (jsPDF 2.5.1, vendor/jspdf.umd.min.js). Lletra Helvetica (WinAnsi): es netegen els caràcters que no hi són.
import { MODULE, COURSE, GROUP, SCHOOL, APP_NAME } from './config.js';
import { CA } from '../data/content.js';
import { accuracy, addTally, formatTime } from './logic.js';

const clean = t => String(t ?? '').replace(/<\/?[a-z][^>]*>/gi, '').replace(/[→⇒]/g, '->').replace(/[−–]/g, '-').replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/…/g, '...').replace(/[^\x00-\xFF·]/g, '');
const pct = x => x == null ? '-' : Math.round(x * 100) + ' %';
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

export function buildReport(s, { RAS, LEVEL_NAMES, grade, partial }) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 14, CW = W - 2 * M;
  let y = 0, page = 1;
  const NAVY = hex('#1E2742'), INK = hex('#2B3142'), MUTED = [110, 116, 130];
  const foot = () => { doc.setFontSize(8); doc.setTextColor(...MUTED); doc.text(clean(`${APP_NAME} · ${MODULE} · ${s.name} · pàgina ${page}`), M, 289); };
  const need = h => { if (y + h > 280) { foot(); doc.addPage(); page++; y = 16; } };
  const text = (t, x, size = 10, { bold = false, color = INK, w = CW, lh = 1.35 } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(...color);
    const lines = doc.splitTextToSize(clean(t), w);
    for (const ln of lines) { need(size * 0.36 * lh); doc.text(ln, x, y + size * 0.3); y += size * 0.36 * lh; }
  };
  const h2 = (t, c = NAVY) => { need(12); y += 3; doc.setFillColor(...c); doc.rect(M, y, 2, 6, 'F'); text(t, M + 4, 12.5, { bold: true, color: c }); y += 1.5; };

  /* Capçalera */
  doc.setFillColor(...NAVY); doc.rect(0, 0, W, 34, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.text(clean(`${APP_NAME} · Informe de repàs`), M, 13);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
  doc.text(clean(`RA1 · Unitats 1 i 2 · ${MODULE} · ${GROUP}`), M, 20); doc.text(clean(`${COURSE} · ${SCHOOL}`), M, 25);
  doc.text(clean(`Data: ${new Date().toLocaleString('ca-ES')}`), M, 30);
  // nota
  doc.setFillColor(169, 80, 42); doc.roundedRect(W - M - 40, 6, 40, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.text(grade.final.toFixed(1).replace('.', ','), W - M - 20, 19, { align: 'center' });
  doc.setFontSize(9); doc.text(clean(grade.label), W - M - 20, 25, { align: 'center' });
  y = 40;
  text(`Alumne/a: ${s.name}`, M, 11.5, { bold: true });
  text(`Correu: ${s.email} · Temps actiu: ${formatTime(s.active)} · Punts de joc: ${s.points}`, M, 9.5, { color: MUTED });
  if (partial) { y += 1; text('INFORME PARCIAL: no s\'han fet els dos casos pràctics. Els nivells no fets compten com a 0.', M, 9.5, { bold: true, color: [179, 38, 30] }); }
  y += 1;
  text(`Nota = 1 + 9 x (0,6 x mitjana nivells 1-3 [${grade.levels.toFixed(1).replace('.', ',')}] + 0,4 x mitjana casos [${grade.cases.toFixed(1).replace('.', ',')}]). Encert = encerts / (encerts + errors + 1/2 pistes). Nivell superat >= 60 %.`, M, 8.5, { color: MUTED });

  /* Taula per nivells */
  h2('Resultats per nivell');
  const cols = [M, M + 70, M + 100, M + 122, M + 144, M + 166];
  need(8); doc.setFillColor(238, 240, 245); doc.rect(M, y, CW, 6.5, 'F');
  ['Nivell', 'Encert', 'Estat', 'Intents', 'Temps', 'Pistes'].forEach((h, i) => { doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...INK); doc.text(h, cols[i] + 1, y + 4.5); });
  y += 7.5;
  for (const r of RAS) {
    need(7); doc.setFillColor(...hex(r.tint)); doc.rect(M, y, CW, 6, 'F'); doc.setTextColor(...hex(r.color)); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5);
    doc.text(clean(`Unitat ${r.n} · ${r.title}`), M + 1, y + 4.2); y += 7;
    r.levels.forEach((l, i) => {
      const R = s.levels[l.id]; need(6);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...INK);
      doc.text(clean(`N${i + 1} ${LEVEL_NAMES[i]}${l.case ? ' (cas)' : ''}`), cols[0] + 1, y + 3.5);
      doc.text(pct(R?.acc), cols[1] + 1, y + 3.5);
      doc.text(R ? (R.acc >= 0.6 ? 'Superat' : 'No superat') : 'No fet', cols[2] + 1, y + 3.5);
      doc.text(String(R?.tries ?? 0), cols[3] + 1, y + 3.5);
      doc.text(R ? clean(formatTime(R.ms)) : '-', cols[4] + 1, y + 3.5);
      doc.text(String(R?.tally?.hints ?? 0), cols[5] + 1, y + 3.5);
      doc.setDrawColor(225, 228, 235); doc.line(M, y + 5.2, M + CW, y + 5.2); y += 6;
    });
  }

  /* Domini per criteri d'avaluació i per tema */
  const all = RAS.flatMap(r => r.levels.flatMap(l => (s.levels[l.id]?.results || []).filter(x => x.type !== 'video').map(x => ({ ...x, ra: r.n }))));
  const byCA = {}, byTopic = {};
  for (const x of all) { if (x.ca) byCA[x.ca] = addTally(byCA[x.ca], x); byTopic[`U${x.ra} · ${x.topic}`] = addTally(byTopic[`U${x.ra} · ${x.topic}`], x); }
  h2('Domini per criteri d\'avaluació (programació 0053)');
  for (const [k, v] of Object.entries(byCA).sort()) {
    const a = accuracy(v) ?? 0; need(7);
    const y0 = y; text(`CA ${k} · ${CA[k] || ''}`, M, 9, { w: CW - 50 }); const y1 = y; y = y0;
    doc.setFillColor(230, 232, 238); doc.rect(M + CW - 44, y + 0.6, 28, 3.6, 'F');
    doc.setFillColor(...(a >= 0.75 ? [31, 122, 74] : a >= 0.5 ? [201, 138, 20] : [179, 38, 30])); doc.rect(M + CW - 44, y + 0.6, 28 * a, 3.6, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...INK); doc.text(pct(a), M + CW, y + 3.6, { align: 'right' }); y = Math.max(y1, y + 5) + 1.5;
  }
  const weak = Object.entries(byTopic).map(([k, v]) => [k, accuracy(v) ?? 0]).filter(([, a]) => a < 0.6).sort((a, b) => a[1] - b[1]);
  h2('Temes per repassar');
  text(weak.length ? weak.map(([k, a]) => `${k} (${pct(a)})`).join(' · ') : 'Cap tema per sota del 60 %. Molt bé!', M, 9.5);

  /* Respostes obertes */
  h2('Informes escrits dels casos pràctics', hex('#A9502A'));
  for (const r of RAS) {
    const c = r.levels[3], R = s.levels[c.id];
    const o = R?.results?.find(x => x.open)?.open;
    need(14); text(`Unitat ${r.n} · ${c.title}`, M, 10, { bold: true });
    if (!o) { text('No fet.', M, 9.5, { color: MUTED }); continue; }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(clean(o.text || '(buit)'), CW - 6), lh = 9.5 * 0.36 * 1.35;
    let i = 0;
    while (i < lines.length) {
      need(lh * 2 + 3); const y0 = y; y += 1.5;
      while (i < lines.length && y + lh <= 280) { doc.setTextColor(...INK); doc.text(lines[i], M + 3, y + 9.5 * 0.3); y += lh; i++; }
      y += 1.5; doc.setDrawColor(200, 204, 214); doc.rect(M, y0, CW, y - y0);
    }
    y += 1.5;
    text(`Conceptes clau detectats: ${o.keys} de ${o.nkeys} · Autoavaluació: ${o.checks} de ${o.nchecks} · Puntuació automàtica: ${pct(o.acc)}`, M, 8.8, { color: MUTED });
    need(10); text('Valoració del professor: ______ / 10   Comentari: __________________________________________', M, 9.5); y += 2;
  }

  /* Errors */
  h2('Respostes a revisar');
  const errs = RAS.flatMap(r => r.levels.flatMap((l, i) => (s.levels[l.id]?.results || []).flatMap(x => (x.detail || []).filter(d => !d.ok && !x.open).map(d => `U${r.n} N${i + 1} · ${d.text}: ha posat «${d.given ?? '-'}», era «${d.good}»`))));
  if (!errs.length) text('Cap error en el millor intent de cada nivell.', M, 9.5);
  for (const e of errs.slice(0, 40)) text('- ' + e, M, 8.6, { w: CW });
  if (errs.length > 40) text(`... i ${errs.length - 40} més.`, M, 8.6, { color: MUTED });

  /* Adaptacions */
  h2('Adaptacions i validació');
  const a = s.a11y, ad = [a.nese && 'Mode NESE (pistes sense penalització, una opció menys)', a.easy && 'Lletra de lectura fàcil', +a.size && 'Lletra gran', a.contrast && 'Contrast alt', a.read && 'Lectura en veu alta', a.still && 'Sense animacions'].filter(Boolean);
  text(`Adaptacions actives: ${ad.length ? ad.join(' · ') : 'cap'}.`, M, 9.5);
  const code = (() => { let h = 0; const t = s.email + grade.final + s.points + s.active; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36).toUpperCase(); })();
  text(`Codi de validació: ${code} · Encerts ${s.correct} · Errors ${s.errors} · Pistes ${s.hints}`, M, 9, { color: MUTED });
  foot();
  doc.save(`Informe_RA1_U1-U2_${s.name.replace(/[^A-Za-zÀ-ÿ0-9]+/g, '_')}.pdf`);
  return doc;
}
