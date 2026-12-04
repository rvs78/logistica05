// «Cadena de resposta» · Repàs RA1 (unitats 1 i 2) · 0053 Logística sanitària en emergències (TES 1M).
// Entrada → tauler amb dues cadenes (unitat 1, unitat 2) → nivells N1–N3 (fitxa + 6 reptes) → N4 cas pràctic → informe PDF.
import { PASS_SHA256, EMAIL_RE, STORE, APP_NAME, MODULE, GROUP } from './config.js';
import { $, $$, esc, rich, ic, img, dialog, toast, speak, stopSpeak, stars } from './ui.js';
import { applyScore, accuracy, passed, starsFor, addTally, grade, formatTime, seeded } from './logic.js';
import { RAS, LEVEL, LEVEL_NAMES } from '../data/content.js';
import { ENGINES, TYPE_NAMES, TYPE_HELP } from './engines.js';
import * as fx from './fx.js';
import { buildReport } from './report.js';

const app = $('#app');
const VERSION = 1;

/* ---------------- Estat ---------------- */
const fresh = (email, name) => ({
  v: VERSION, email, name, start: Date.now(), active: 0,
  points: 0, streak: 0, correct: 0, errors: 0, hints: 0,
  levels: {}, run: null, drafts: {}, seen: {}, view: { screen: 'board' },
  a11y: { size: 0, contrast: false, easy: false, still: false, read: false, nese: false },
});
let s = null;
try { s = JSON.parse(localStorage.getItem(STORE)); if (!s || s.v !== VERSION) s = null; } catch { s = null; }
let tick = Date.now();
const save = () => {
  if (!s) return;
  const now = Date.now(); if (document.visibilityState === 'visible') s.active += Math.min(now - tick, 120000); tick = now;
  try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* mode privat */ }
};
setInterval(save, 30000);
document.addEventListener('visibilitychange', () => { tick = Date.now(); });

let cleanup = () => {};
const rec = id => s.levels[id];
const isDone = id => !!rec(id)?.done;
const raOf = id => RAS.find(r => r.levels.some(l => l.id === id));
function isOpen(id) {
  const ra = raOf(id), i = ra.levels.findIndex(l => l.id === id);
  if (i === 0) return true;
  if (ra.levels[i].case) return ra.levels.slice(0, 3).every(l => isDone(l.id));
  return isDone(ra.levels[i - 1].id);
}
const allCasesDone = () => RAS.every(r => isDone(r.levels[3].id));

/* ---------------- Accessibilitat ---------------- */
function applyA11y() {
  const a = s?.a11y || {}, h = document.documentElement;
  h.dataset.size = a.size || 0;
  h.classList.toggle('hc', !!a.contrast); h.classList.toggle('easy', !!a.easy); h.classList.toggle('no-motion', !!a.still);
}
function a11yPanel() {
  const a = s.a11y;
  const row = (k, label, desc) => `<label class="sw"><input type="checkbox" data-k="${k}" ${a[k] ? 'checked' : ''}><span><b>${label}</b><small>${desc}</small></span></label>`;
  const d = dialog(`${ic('accessible')} Accessibilitat`, `
    <div class="a11y">
      <fieldset class="sizes"><legend>Mida de la lletra</legend>${['Normal', 'Gran', 'Molt gran'].map((n, i) => `<label><input type="radio" name="sz" value="${i}" ${+a.size === i ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
      ${row('contrast', 'Contrast alt', 'Text negre sobre blanc i vores més gruixudes.')}
      ${row('easy', 'Lletra de lectura fàcil', 'Atkinson Hyperlegible, pensada per a baixa visió.')}
      ${row('still', 'Sense animacions', 'Atura el moviment i els vídeos automàtics.')}
      ${row('read', 'Llegeix en veu alta', 'Cada repte es llegeix en obrir-lo (veu del navegador).')}
      ${row('nese', 'Mode NESE', 'Pistes sense penalització i una opció incorrecta menys als tests. Surt a l\'informe.')}
    </div>`, { onClose: save });
  d.el.addEventListener('change', e => {
    const i = e.target;
    if (i.name === 'sz') a.size = +i.value; else if (i.dataset.k) a[i.dataset.k] = i.checked;
    applyA11y(); save();
  });
}

/* ---------------- Capçalera ---------------- */
function header() {
  const on = fx.sound.enabled();
  $('#hdr').innerHTML = `
    <a class="brand" href="#" id="home" aria-label="${APP_NAME}: torna al tauler">${chainMark()}<span><b>${APP_NAME}</b><small>Repàs RA1 · Unitats 1 i 2 · ${GROUP}</small></span></a>
    ${s ? `<div class="score" aria-live="polite"><span class="who" title="${esc(s.email)}">${esc(s.name)}</span>
      <span class="pts">${ic('trophy')}<b id="pts">${s.points}</b><small>punts</small></span>
      <span class="streak" title="Encerts seguits">${ic('flame')}<b id="streak">${s.streak}</b></span></div>` : '<span></span>'}
    <nav class="tools">
      ${s ? `<button class="iconbtn" id="b-a11y" aria-label="Accessibilitat" title="Accessibilitat">${ic('accessible')}</button>
      <button class="iconbtn" id="b-help" aria-label="Com es juga" title="Com es juga">${ic('help')}</button>` : ''}
      <button class="iconbtn" id="b-sound" aria-pressed="${on}" aria-label="${on ? 'Silencia els sons' : 'Activa els sons'}" title="Sons">${ic(on ? 'volume' : 'volume-off')}</button>
      ${s ? `<button class="iconbtn" id="b-out" aria-label="Surt" title="Surt">${ic('logout')}</button>` : ''}
    </nav>`;
  $('#home').onclick = e => { e.preventDefault(); if (s) go({ screen: 'board' }); };
  $('#b-sound').onclick = () => { fx.sound.toggle(); header(); };
  if (!s) return;
  $('#b-a11y').onclick = a11yPanel;
  $('#b-help').onclick = intro;
  $('#b-out').onclick = () => {
    const d = dialog('Vols sortir?', `<p>El progrés queda desat en aquest navegador. Per continuar en un altre ordinador, abans <b>descarrega la partida</b> des del tauler.</p>
      <div class="row end"><button class="btn ghost" data-close>Cancel·la</button><button class="btn" id="bye">${ic('logout')} Surt</button></div>`);
    $('#bye', d.el).onclick = () => { save(); s = null; d.close(); render(); };
  };
}
const chainMark = () => `<svg class="mark" viewBox="0 0 64 28" aria-hidden="true"><path d="M2 2h14l8 12-8 12H2l8-12z" fill="#2F6B3E"/><path d="M20 2h14l8 12-8 12H20l8-12z" fill="#5E8F68"/><path d="M38 2h14l8 12-8 12H38l8-12z" fill="#3F4F8F"/></svg>`;
const updScore = () => { const p = $('#pts'), k = $('#streak'); if (p) p.textContent = s.points; if (k) k.textContent = s.streak; };

/* ---------------- Encaminament ---------------- */
function render() {
  cleanup(); cleanup = () => {}; stopSpeak();
  applyA11y(); header();
  if (!s) return login();
  const v = s.view || { screen: 'board' };
  if (v.screen === 'level' && LEVEL[v.id] && isOpen(v.id)) levelScreen(v.id);
  else if (v.screen === 'report') reportScreen();
  else board();
  if (!s.seen.intro) intro();
}
const go = view => { s.view = view; save(); render(); scrollTo({ top: 0 }); $('#app')?.focus({ preventScroll: true }); };

/* ---------------- Entrada ---------------- */
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function login() {
  document.body.dataset.screen = 'login';
  app.innerHTML = `
  <section class="login">
    <div class="lcol">
      <p class="kicker">${esc(MODULE)} · ${GROUP}</p>
      <h1>Cadena <em>de resposta</em></h1>
      <p class="lead">Repàs de l'RA1 en dues unitats: <b>Unitat 1 · Les emergències extraordinàries</b> i <b>Unitat 2 · La gestió dels desastres</b>. Té 8 nivells, dos casos pràctics amb vídeo i un informe per lliurar a Classroom.</p>
      <form id="lg" novalidate>
        <label class="field">Nom i cognoms<input name="name" autocomplete="name" required placeholder="Com sortirà a l'informe"></label>
        <label class="field">Correu de l'institut<input name="email" type="email" autocomplete="email" required placeholder="nom@isvh.cat"></label>
        <label class="field">Contrasenya de classe<input name="pass" type="password" autocomplete="current-password" required></label>
        <button class="btn big">${ic('player-play')} Entra</button>
        <p class="err" id="lgErr" role="alert"></p>
      </form>
      <p class="note">${ic('device-floppy')} El progrés es desa en aquest navegador. Si tornes a entrar amb el mateix correu, continues on ho havies deixat.</p>
      <button class="linkbtn" id="loadg">${ic('upload')} Tinc una partida descarregada</button>
    </div>
    <div class="lart" aria-hidden="true">
      <video class="cover" autoplay muted loop playsinline poster="./assets/video/portada.webp"><source src="./assets/video/portada.mp4" type="video/mp4"></video>
    </div>
  </section>`;
  if (fx.reduced()) $('.cover')?.removeAttribute('autoplay');
  $('#loadg').onclick = () => loadGame(true);
  $('#lg').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target), err = $('#lgErr');
    const name = String(f.get('name')).trim().replace(/\s+/g, ' ');
    const email = String(f.get('email')).trim().toLowerCase();
    const fail = m => { err.innerHTML = `${ic('circle-x')} ${m}`; fx.shake($('#lg')); fx.sound.play('miss'); };
    if (name.split(' ').length < 2) return fail('Escriu el nom i almenys un cognom: sortiran a l\'informe.');
    if (!EMAIL_RE.test(email)) return fail('El correu ha d\'acabar en @isvh.cat.');
    if (!window.crypto?.subtle) return fail('Aquest navegador no pot validar l\'accés. Fes servir Chrome, Edge, Firefox o Safari actualitzats.');
    if (await sha(String(f.get('pass'))) !== PASS_SHA256) return fail('La contrasenya no és correcta.');
    let prev = null; try { prev = JSON.parse(localStorage.getItem(STORE)); } catch { /* */ }
    s = prev && prev.v === VERSION && prev.email === email ? prev : fresh(email, name);
    s.name = name; s.view = { screen: 'board' }; save(); fx.sound.play('open'); render();
  };
}

/* ---------------- Instruccions ---------------- */
function intro() {
  const d = dialog('Com funciona', `
    <div class="intro">
      <video class="tut" controls playsinline preload="metadata" poster="./assets/video/portada.webp"><source src="./assets/video/portada.mp4" type="video/mp4"></video>
      <ol class="how">
        <li>${ic('map-2')}<div><b>Dues cadenes, 8 nivells.</b> Cada unitat té 4 nivells: <i>Identifica, Classifica, Analitza</i> i <i>Actua</i>. Pots començar per la unitat que vulguis.</div></li>
        <li>${ic('file-text')}<div><b>Fitxa i 6 reptes.</b> Abans de cada nivell, repassa la fitxa (amb veu i imatges de la presentació). Després, 6 reptes: arrossegar, etiquetar, ordenar, 3D…</div></li>
        <li>${ic('lock')}<div><b>El nivell 4 és un cas pràctic.</b> S'obre quan acabes els nivells 1, 2 i 3 de la mateixa unitat. Té vídeos, una targeta d'evolució i un informe escrit.</div></li>
        <li>${ic('trophy')}<div><b>Punts:</b> +10 per encert · −3 per error · −5 per pista · +15 cada 3 encerts seguits. Un nivell se supera amb el 60 %.</div></li>
        <li>${ic('report-medical')}<div><b>Informe PDF.</b> Quan acabis els dos casos, descarrega l'informe i lliura'l a Classroom.</div></li>
      </ol>
      <div class="row end"><button class="btn" data-close autofocus>${ic('player-play')} Som-hi</button></div>
    </div>`, { wide: true, onClose: () => { s.seen.intro = true; save(); } });
  if (fx.reduced()) $('video', d.el)?.removeAttribute('autoplay');
}

/* ---------------- Tauler ---------------- */
function board() {
  document.body.dataset.screen = 'board';
  const firstPaint = !board.painted; board.painted = true;
  const card = r => {
    const lv = r.levels.map((l, i) => {
      const R = rec(l.id), open = isOpen(l.id), done = !!R?.done;
      const st = done ? stars(R.stars) : open ? '<span class="pill">Disponible</span>' : `<span class="pill lock">${ic('lock')} ${l.case ? 'Acaba 1, 2 i 3' : 'Bloquejat'}</span>`;
      return `<li class="chev ${l.case ? 'case' : ''} ${done ? 'done' : ''} ${open ? 'open' : 'locked'}" style="--i:${i}">
        <button type="button" data-l="${l.id}" ${open ? '' : 'aria-disabled="true"'} aria-label="Nivell ${i + 1}, ${LEVEL_NAMES[i]}: ${esc(l.title)}${done ? `, acabat amb ${Math.round(R.acc * 100)} %` : open ? '' : ', bloquejat'}">
          <span class="n">${l.case ? ic(open ? 'mail-opened' : 'mail') : i + 1}</span>
          <span class="t"><small>${LEVEL_NAMES[i]}</small><b>${esc(l.case ? 'Cas pràctic' : l.title)}</b></span>
          <span class="st">${st}</span></button></li>`;
    }).join('');
    const doneN = r.levels.filter(l => isDone(l.id)).length;
    return `<section class="ra" style="--c:${r.color};--t:${r.tint}" aria-labelledby="h-${r.id}">
      <div class="rahead">${img(r.hero, '', 'rahero')}<div><p class="kicker">Unitat ${r.n} · ${doneN} de 4 nivells</p><h2 id="h-${r.id}">${esc(r.title)}</h2><p>${esc(r.lead)}</p></div></div>
      <ol class="chain big">${lv}</ol></section>`;
  };
  const totals = RAS.flatMap(r => r.levels).filter(l => isDone(l.id)).length;
  app.innerHTML = `
    <div class="board ${firstPaint ? 'reveal' : ''}">
      <header class="bhead"><div><h1>Hola, ${esc(s.name.split(' ')[0])}</h1><p class="muted">${totals} de 8 nivells fets · temps actiu ${formatTime(s.active)}</p></div>
        <div class="row"><button class="btn ghost" id="dl">${ic('download')} Descarrega la partida</button><button class="btn ghost" id="ul">${ic('upload')} Carrega una partida</button>
        <button class="btn ${allCasesDone() ? '' : 'ghost'}" id="rep">${ic('report-medical')} Informe</button></div></header>
      <div class="ras">${RAS.map(card).join('')}</div>
    </div>`;
  app.onclick = e => {
    const b = e.target.closest('[data-l]'); if (!b) return;
    const id = b.dataset.l;
    if (!isOpen(id)) { const l = LEVEL[id]; toast(`${ic('lock')} ${l.case ? 'Acaba primer els nivells 1, 2 i 3 d\'aquesta unitat.' : 'Acaba primer el nivell anterior.'}`); fx.shake(b); return; }
    go({ screen: 'level', id, step: 'brief' });
  };
  $('#dl').onclick = downloadGame; $('#ul').onclick = () => loadGame(false);
  $('#rep').onclick = () => go({ screen: 'report' });
  // segell del cas que s'acaba d'obrir
  for (const r of RAS) { const c = r.levels[3]; if (isOpen(c.id) && !s.seen['unlock-' + c.id]) { s.seen['unlock-' + c.id] = true; save(); setTimeout(() => { fx.sound.play('unlock'); const el = $(`[data-l="${c.id}"]`)?.closest('.chev'); el?.classList.add('unseal'); toast(`${ic('lock-open')} S'ha obert el cas pràctic de la unitat ${r.n}`, 'ok'); }, 700); } }
  cleanup = () => { app.onclick = null; };
}

/* ---------------- Nivell ---------------- */
function levelScreen(id) {
  const L = LEVEL[id], ra = raOf(id), idx = ra.levels.indexOf(ra.levels.find(l => l.id === id));
  document.body.dataset.screen = 'level';
  document.body.style.setProperty('--c', ra.color); document.body.style.setProperty('--t', ra.tint);
  const v = s.view;
  if (v.step === 'brief' || !s.run || s.run.id !== id) return brief(L, ra, idx);
  if (v.step === 'done') return summary(L, ra, idx);
  return taskScreen(L, ra, idx);
}

function crumbs(L, ra, idx, extra = '') {
  return `<nav class="crumbs" aria-label="On ets"><button class="linkbtn" id="back">${ic('arrow-left')} Tauler</button>
    <span class="rapill">Unitat ${ra.n}</span><span>Nivell ${idx + 1} · ${LEVEL_NAMES[idx]}</span>${extra}</nav>`;
}

function audioBtn(name) { return name ? `<button class="btn ghost" id="listen" data-a="${name}">${ic('headphones')} Escolta</button><audio id="narr" preload="none" src="./assets/audio/${name}.mp3"></audio>` : ''; }
function wireAudio(text) {
  const b = $('#listen'), a = $('#narr'); if (!b) return;
  let playing = false;
  b.onclick = () => {
    if (playing) { a.pause(); stopSpeak(); playing = false; b.innerHTML = `${ic('headphones')} Escolta`; return; }
    playing = true; b.innerHTML = `${ic('player-pause')} Atura`;
    a.play().catch(() => speak(text));
  };
  a.onended = () => { playing = false; b.innerHTML = `${ic('headphones')} Escolta`; };
  a.onerror = () => { if (playing) speak(text); };
  cleanup = (prev => () => { prev(); a.pause(); })(cleanup);
}

function brief(L, ra, idx) {
  const R = rec(L.id);
  if (L.case) return caseBrief(L, ra, idx);
  app.innerHTML = `
    <article class="brief">
      ${crumbs(L, ra, idx)}
      <header class="lhead"><h1>${esc(L.title)}</h1><p class="goal">${ic('target-arrow')} ${esc(L.goal)}</p></header>
      <div class="bgrid">
        <div class="media">
          ${L.capsule ? `<figure class="capsule"><video controls playsinline preload="metadata" poster="./assets/video/${L.capsule}.webp"><source src="./assets/video/${L.capsule}.mp4" type="video/mp4"><track kind="captions" srclang="ca" label="Català" src="./assets/video/${L.capsule}.vtt"></video><figcaption>Càpsula de vídeo · Unitat ${ra.n}</figcaption></figure>` : ''}
          <figure class="slide">${img(L.img, L.imgAlt)}<figcaption>${esc(L.imgAlt)}</figcaption></figure>
        </div>
        <div class="ideas">
          <h2>Idees clau</h2>
          <ul>${L.ideas.map(([i, t]) => `<li>${ic(i)}<p>${rich(t)}</p></li>`).join('')}</ul>
          <div class="row">${audioBtn(L.audio)}<button class="btn big" id="start">${ic('player-play')} ${R ? 'Torna a fer els reptes' : 'Comença els reptes'}</button></div>
          ${R ? `<p class="muted">Millor intent: ${Math.round(R.acc * 100)} % ${stars(R.stars)}</p>` : ''}
        </div>
      </div>
    </article>`;
  $('#back').onclick = () => go({ screen: 'board' });
  wireAudio(L.ideas.map(x => x[1]).join('. '));
  $('#start').onclick = () => startRun(L);
  if (s.a11y.read) speak(`${L.title}. ${L.goal}`);
}

function caseBrief(L, ra, idx) {
  app.innerHTML = `
    <article class="brief casefile">
      ${crumbs(L, ra, idx, `<span class="code">${esc(L.code)}</span>`)}
      <div class="folder">
        <div class="tab">${ic('mail-opened')} Expedient · ${esc(L.code)}</div>
        <div class="fgrid">
          <figure class="cover">${img(L.img, 'Imatge del cas (generada amb IA)')}<figcaption>Imatge generada amb IA</figcaption></figure>
          <div>
            <h1>${esc(L.title.replace('Cas pràctic · ', ''))}</h1>
            <p class="goal">${ic('target-arrow')} ${esc(L.goal)}</p>
            <p class="narr big">${rich(L.intro)}</p>
            <ul class="facts"><li>${ic('video')} 3 clips de vídeo</li><li>${ic('alert-triangle')} 1 targeta d'evolució</li><li>${ic('file-text')} ${L.tasks.filter(t => t.type !== 'video').length} decisions i un informe escrit</li></ul>
            <div class="row">${audioBtn(L.audio)}<button class="btn big case" id="start">${ic('player-play')} Obre l'expedient</button></div>
          </div>
        </div>
      </div>
    </article>`;
  $('#back').onclick = () => go({ screen: 'board' });
  wireAudio(L.intro);
  $('#start').onclick = () => startRun(L);
}

function startRun(L) {
  s.run = { id: L.id, i: 0, seed: (Math.random() * 1e9) | 0, tally: { ok: 0, err: 0, hints: 0 }, results: [], t0: Date.now(), nese: !!s.a11y.nese };
  go({ screen: 'level', id: L.id, step: 'task' });
}

function taskScreen(L, ra, idx) {
  const run = s.run, t = L.tasks[run.i], N = L.tasks.length;
  const scored = L.tasks.filter(x => x.type !== 'video');
  const dots = L.tasks.map((x, k) => `<li class="${k < run.i ? 'past' : k === run.i ? 'now' : ''} ${x.type === 'video' ? 'vid' : ''}" aria-hidden="true"></li>`).join('');
  const isVideo = t.type === 'video';
  app.innerHTML = `
    <article class="task ${L.case ? 'incase' : ''}">
      ${crumbs(L, ra, idx, L.case ? `<span class="code">${esc(L.code)}</span>` : '')}
      <div class="tbar"><ol class="dots" aria-label="Repte ${run.i + 1} de ${N}">${dots}</ol><span class="muted">${run.i + 1} / ${N}</span></div>
      <header class="thead">
        <p class="ttype">${ic(isVideo ? 'video' : 'sparkles')} ${isVideo ? esc(t.title) : TYPE_NAMES[t.type]}${t.example && !L.case ? ' · primer exemple: la pista és gratuïta' : ''}</p>
        ${isVideo ? '' : `<h1>${rich(t.q)}</h1><p class="help">${esc(TYPE_HELP[t.type] || '')}</p>`}
        <button class="iconbtn read" id="say" aria-label="Llegeix en veu alta" title="Llegeix en veu alta">${ic('volume')}</button>
      </header>
      <div class="stagebox" id="eng"></div>
      <div class="fb" id="fb" aria-live="polite"></div>
      <footer class="tfoot">
        ${isVideo ? '' : `<button class="btn ghost" id="hint">${ic('bulb')} Pista ${run.nese || t.example ? '' : '<small>−5</small>'}</button>`}
        <span class="grow"></span>
        ${isVideo ? `<button class="btn big" id="next">${ic('arrow-right')} Continua</button>` : `<button class="btn big" id="check" disabled>${ic('check')} Comprova</button>`}
      </footer>
    </article>`;
  $('#back').onclick = () => { save(); go({ screen: 'board' }); };
  $('#say').onclick = () => speak(isVideo ? t.q : `${t.q}. ${TYPE_HELP[t.type] || ''}`);
  if (s.a11y.read) speak(isVideo ? t.q : t.q);
  const host = $('#eng');
  const ctx = {
    nese: run.nese, rnd: seeded(run.seed + run.i * 97),
    changed: () => { const c = $('#check'); if (c) c.disabled = !eng.ready(); },
    sound: n => fx.sound.play(n), soundOn: () => fx.sound.enabled(), still: () => fx.reduced(),
    saved: s.drafts[L.id + ':' + run.i], draft: v => { s.drafts[L.id + ':' + run.i] = v; save(); },
  };
  const eng = ENGINES[t.type](t, host, ctx);
  cleanup = (prev => () => { prev(); eng.destroy(); })(cleanup);
  ctx.changed();
  if (isVideo) { $('#next').onclick = () => advance(L); $('#next').focus(); return; }
  let hinted = false;
  $('#hint').onclick = () => {
    if (hinted) return; hinted = true;
    const free = run.nese || t.example;
    if (!free) { applyScore(s, 'hint'); run.tally.hints++; } else s.hints++;
    updScore(); fx.sound.play('hint');
    $('#fb').innerHTML = `<div class="hintbox">${ic('bulb')}<p>${rich(t.hint)}</p></div>`;
    $('#hint').disabled = true; save();
  };
  $('#check').onclick = () => {
    const r = eng.check();
    for (let k = 0; k < r.ok; k++) applyScore(s, 'hit');
    for (let k = 0; k < r.err; k++) applyScore(s, 'miss');
    run.tally.ok += r.ok; run.tally.err += r.err;
    run.results.push({ i: run.i, ca: t.ca, topic: t.topic, type: t.type, ok: r.ok, err: r.err, hinted, detail: r.detail, open: r.open, q: t.q });
    if (r.open) delete s.drafts[L.id + ':' + run.i];
    updScore();
    const all = r.err === 0;
    fx.sound.play(all ? 'hit' : r.ok ? 'hint' : 'miss');
    all ? fx.pop(host) : fx.shake(host);
    $('#fb').innerHTML = `<div class="result ${all ? 'ok' : r.ok ? 'mid' : 'ko'}">${ic(all ? 'circle-check' : 'info-circle')}
      <div><b>${r.open ? `Resposta revisada · ${Math.round(r.open.acc * 100)} %` : all ? 'Tot correcte!' : r.ok + r.err === 1 ? 'Resposta incorrecta' : `${r.ok} de ${r.ok + r.err} correctes`}</b>${t.why ? `<p>${rich(t.why)}</p>` : ''}</div></div>`;
    const foot = $('.tfoot');
    foot.innerHTML = `<span class="grow"></span><button class="btn big" id="next">${run.i + 1 < N ? `${ic('arrow-right')} Continua` : `${ic('check')} Acaba el nivell`}</button>`;
    $('#next').onclick = () => advance(L); $('#next').focus({ preventScroll: true });
    save();
  };
}

function advance(L) {
  const run = s.run;
  run.i++;
  if (run.i < L.tasks.length) { save(); render(); scrollTo({ top: 0 }); return; }
  const acc = accuracy(run.tally) ?? 0, prev = rec(L.id);
  const ms = Date.now() - run.t0;
  const att = { done: true, acc, stars: starsFor(acc), tally: run.tally, results: run.results, ms, tries: (prev?.tries || 0) + 1, nese: run.nese, at: Date.now() };
  if (!prev || acc >= prev.acc) s.levels[L.id] = att; else { prev.tries = att.tries; prev.done = true; }
  s.lastAcc = acc;
  go({ screen: 'level', id: L.id, step: 'done' });
}

function summary(L, ra, idx) {
  const R = rec(L.id), acc = s.lastAcc ?? R.acc, ok = passed(acc);
  const next = ra.levels[idx + 1];
  app.innerHTML = `
    <article class="summary">
      ${crumbs(L, ra, idx)}
      <div class="sumcard ${ok ? 'ok' : 'ko'}">
        <p class="kicker">Nivell ${idx + 1} · ${LEVEL_NAMES[idx]}</p>
        <h1>${ok ? (L.case ? 'Cas resolt' : 'Nivell superat') : 'Nivell acabat'}</h1>
        <p class="big">${Math.round(acc * 100)} % d'encert ${stars(starsFor(acc))}</p>
        <p>${ok ? 'Molt bé. Ja pots continuar la cadena.' : 'Has acabat el nivell i s\'obre el següent, però et convé repetir-lo per arribar al 60 %.'}</p>
        <ul class="topics">${topicsOf(s.run?.results || R.results).map(([k, v]) => `<li class="${v >= 0.75 ? 'ok' : v >= 0.5 ? 'mid' : 'ko'}"><span>${esc(k)}</span><b>${Math.round(v * 100)} %</b></li>`).join('')}</ul>
        <div class="row">
          <button class="btn ghost" id="again">${ic('refresh')} Repeteix</button>
          ${next && isOpen(next.id) ? `<button class="btn big" id="nextL">${ic('arrow-right')} ${next.case ? 'Obre el cas pràctic' : `Nivell ${idx + 2}`}</button>` : ''}
          <button class="btn ${next && isOpen(next.id) ? 'ghost' : 'big'}" id="toBoard">${ic('map-2')} Tauler</button>
          ${L.case && allCasesDone() ? `<button class="btn big" id="toRep">${ic('report-medical')} Informe</button>` : ''}
        </div>
      </div>
    </article>`;
  if (ok) { fx.sound.play('done'); if (acc >= 0.8) fx.confetti([ra.color, '#A9502A', '#F2B48F', '#FFFFFF']); }
  $('#back').onclick = $('#toBoard').onclick = () => go({ screen: 'board' });
  $('#again').onclick = () => startRun(L);
  $('#nextL') && ($('#nextL').onclick = () => go({ screen: 'level', id: next.id, step: 'brief' }));
  $('#toRep') && ($('#toRep').onclick = () => go({ screen: 'report' }));
}
function topicsOf(results) {
  const m = {};
  for (const r of results || []) { if (r.type === 'video') continue; m[r.topic] = addTally(m[r.topic], { ok: r.ok, err: r.err }); }
  return Object.entries(m).map(([k, v]) => [k, accuracy(v) ?? 0]);
}

/* ---------------- Informe ---------------- */
function reportScreen() {
  document.body.dataset.screen = 'report';
  const lv = RAS.flatMap(r => r.levels.slice(0, 3).map(l => rec(l.id)?.acc ?? null));
  const cs = RAS.map(r => rec(r.levels[3].id)?.acc ?? null);
  const G = grade(lv, cs);
  const partial = !allCasesDone();
  app.innerHTML = `
    <article class="report">
      <nav class="crumbs"><button class="linkbtn" id="back">${ic('arrow-left')} Tauler</button><span>Informe</span></nav>
      <header class="rhead"><div><h1>Informe de ${esc(s.name)}</h1><p class="muted">${esc(s.email)} · ${esc(MODULE)} · ${GROUP}</p></div>
        <div class="grade"><b>${G.final.toFixed(1).replace('.', ',')}</b><span>${G.label}</span></div></header>
      ${partial ? `<p class="warn">${ic('alert-triangle')} Informe parcial: encara no has fet els dos casos pràctics. Els nivells no fets compten com a 0.</p>` : ''}
      <div class="rgrid">${RAS.map(r => `
        <section class="rcard" style="--c:${r.color};--t:${r.tint}"><h2>Unitat ${r.n} · ${esc(r.title)}</h2>
          <ol>${r.levels.map((l, i) => { const R = rec(l.id); return `<li><span>${LEVEL_NAMES[i]}${l.case ? ' · cas' : ''}</span><b>${R ? Math.round(R.acc * 100) + ' %' : '—'}</b>${R ? stars(R.stars) : ''}</li>`; }).join('')}</ol></section>`).join('')}</div>
      <p class="muted">Nota = 1 + 9 × (0,6 × mitjana dels nivells 1–3 + 0,4 × mitjana dels dos casos). Temps actiu: ${formatTime(s.active)}.</p>
      <div class="row"><button class="btn big" id="pdf">${ic('file-download')} Descarrega l'informe PDF</button></div>
      <p class="note">${ic('info-circle')} Lliura el PDF a la tasca de Google Classroom.</p>
    </article>`;
  $('#back').onclick = () => go({ screen: 'board' });
  $('#pdf').onclick = () => { save(); try { buildReport(s, { RAS, LEVEL_NAMES, grade: G, partial }); fx.sound.play('done'); } catch (e) { console.error(e); toast(`${ic('circle-x')} No s'ha pogut generar el PDF.`, 'ko'); } };
}

/* ---------------- Desa / carrega partida ---------------- */
const sig = txt => { let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
function downloadGame() {
  save();
  const body = JSON.stringify(s), file = JSON.stringify({ app: 'lse-repas', sig: sig(body + 'lse'), body });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([file], { type: 'application/json' }));
  a.download = `${s.email.split('@')[0]}.cadena.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(`${ic('download')} Partida descarregada`, 'ok');
}
function loadGame(fromLogin) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    try {
      const f = JSON.parse(await inp.files[0].text());
      if (f.app !== 'lse-repas' || sig(f.body + 'lse') !== f.sig) throw new Error('sig');
      const data = JSON.parse(f.body); if (data.v !== VERSION) throw new Error('v');
      if (fromLogin) { toast(`${ic('circle-check')} Partida de ${esc(data.email)} carregada. Entra amb aquest correu.`, 'ok'); try { localStorage.setItem(STORE, JSON.stringify(data)); } catch { /* */ } return; }
      if (data.email !== s.email) { toast(`${ic('circle-x')} Aquesta partida és d'un altre correu.`, 'ko'); return; }
      s = data; save(); render(); toast(`${ic('circle-check')} Partida carregada`, 'ok');
    } catch { toast(`${ic('circle-x')} El fitxer no és una partida vàlida o s'ha modificat.`, 'ko'); }
  };
  inp.click();
}

addEventListener('beforeunload', save);
applyA11y();
render();
window.__app = { get state() { return s; } };
