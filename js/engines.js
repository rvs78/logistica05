// Motors d'activitat. Contracte: engine(task, host, ctx) → { ready(), check(), destroy() }.
// check() retorna { ok, err, detail: [{ text, ok, good }] } i bloqueja la interacció.
// ctx = { nese, rnd, changed(), level, ra }.
import { $, $$, esc, rich, ic, img } from './ui.js';
import { placer } from './dnd.js';
import { shuffle, normalize, openScore } from './logic.js';
import { scene3d } from './scene3d.js';

const noop = () => {};

/* ---------- Test d'una resposta ---------- */
function mc(t, host, ctx) {
  let opts = t.opts.map((x, i) => ({ x, i }));
  if (ctx.nese && opts.length > 2) { const wrong = opts.filter(o => o.i !== t.a); opts = opts.filter(o => o !== wrong[wrong.length - 1]); }
  opts = shuffle(opts, ctx.rnd);
  host.innerHTML = `<div class="mc ${t.img ? 'with-img' : ''}">
    ${t.img ? `<figure class="taskimg">${img(t.img, t.imgAlt)}<figcaption>${esc(t.imgAlt || '')}</figcaption></figure>` : ''}
    <div class="opts" role="radiogroup" aria-label="Respostes">${opts.map((o, k) => `
      <button type="button" class="opt" role="radio" aria-checked="false" data-i="${o.i}"><span class="key">${'ABCD'[k]}</span><span>${rich(o.x)}</span></button>`).join('')}</div></div>`;
  let pick = null, done = false;
  const btns = $$('.opt', host);
  host.onclick = e => {
    const b = e.target.closest('.opt'); if (!b || done) return;
    pick = +b.dataset.i;
    btns.forEach(x => x.setAttribute('aria-checked', String(x === b)));
    ctx.changed();
  };
  host.onkeydown = e => {
    const k = e.key.toUpperCase(); const n = 'ABCD'.indexOf(k);
    if (n >= 0 && btns[n] && !done) { btns[n].click(); btns[n].focus(); }
  };
  return {
    ready: () => pick != null,
    check() {
      done = true;
      btns.forEach(b => { const i = +b.dataset.i; b.disabled = true; if (i === t.a) b.classList.add('ok'); else if (i === pick) b.classList.add('ko'); });
      const ok = pick === t.a;
      return { ok: ok ? 1 : 0, err: ok ? 0 : 1, detail: [{ text: t.q, ok, good: t.opts[t.a], given: t.opts[pick] }] };
    },
    destroy: noop,
  };
}

/* ---------- Vertader o fals ---------- */
function tf(t, host, ctx) {
  const ans = {};
  host.innerHTML = `<div class="tf ${t.img ? 'with-img' : ''}">
    ${t.img ? `<figure class="taskimg">${img(t.img, t.imgAlt)}</figure>` : ''}
    <ol class="tflist">${t.items.map(([s], i) => `
    <li data-i="${i}"><p>${rich(s)}</p><div class="vf" role="radiogroup" aria-label="Vertader o fals">
      <button type="button" class="vbtn" role="radio" aria-checked="false" data-v="1">${ic('check')}<span>V</span></button>
      <button type="button" class="vbtn" role="radio" aria-checked="false" data-v="0">${ic('x')}<span>F</span></button></div>
      <p class="why" hidden></p></li>`).join('')}</ol></div>`;
  let done = false;
  host.onclick = e => {
    const b = e.target.closest('.vbtn'); if (!b || done) return;
    const li = b.closest('li'); ans[li.dataset.i] = b.dataset.v === '1';
    $$('.vbtn', li).forEach(x => x.setAttribute('aria-checked', String(x === b)));
    ctx.changed();
  };
  return {
    ready: () => Object.keys(ans).length === t.items.length,
    check() {
      done = true; let ok = 0;
      const detail = t.items.map(([s, v, why], i) => {
        const li = $(`li[data-i="${i}"]`, host), good = ans[i] === v;
        li.classList.add(good ? 'ok' : 'ko'); $$('.vbtn', li).forEach(b => b.disabled = true);
        const w = $('.why', li); w.hidden = false; w.innerHTML = `${ic(good ? 'circle-check' : 'circle-x')} <b>${v ? 'Vertader' : 'Fals'}.</b> ${rich(why)}`;
        if (good) ok++;
        return { text: s, ok: good, good: v ? 'V' : 'F', given: ans[i] ? 'V' : 'F' };
      });
      return { ok, err: t.items.length - ok, detail };
    },
    destroy: noop,
  };
}

/* ---------- Classificar en columnes ---------- */
function sort(t, host, ctx) {
  const items = shuffle(t.cards.map(([x, b], i) => ({ id: 'c' + i, html: `<span>${rich(x)}</span>`, b, x })), ctx.rnd);
  const cols = t.bins.length;
  host.innerHTML = `<div class="sort cols-${cols}">
    <div class="tray" aria-label="Fitxes per classificar"></div>
    <div class="bins">${t.bins.map(b => `
      <div class="bin" data-slot="${b.id}" aria-label="Columna ${esc(b.label)}">
        <header>${b.img ? `<span class="binimg">${img(b.img, '')}</span>` : ''}${b.icon ? ic(b.icon) : ''}<b>${esc(b.label)}</b></header>
        <div class="drop"></div></div>`).join('')}</div></div>`;
  const p = placer({ root: host, tray: $('.tray', host), items, onChange: ctx.changed });
  return {
    ready: p.complete,
    check() {
      p.lock(); let ok = 0;
      const detail = items.map(it => {
        const good = p.place[it.id] === it.b, el = p.els.get(it.id);
        el.classList.add(good ? 'ok' : 'ko');
        if (!good) el.insertAdjacentHTML('beforeend', `<small class="fix">${ic('arrow-right')} ${esc(t.bins.find(b => b.id === it.b).label)}</small>`);
        if (good) ok++;
        return { text: it.x, ok: good, good: t.bins.find(b => b.id === it.b).label, given: t.bins.find(b => b.id === p.place[it.id])?.label };
      });
      return { ok, err: items.length - ok, detail };
    },
    destroy: p.destroy,
  };
}

/* ---------- Relacionar parelles (terme fix → definició arrossegable) ---------- */
function match(t, host, ctx) {
  const items = shuffle(t.pairs.map(([, d], i) => ({ id: 'd' + i, html: `<span>${rich(d)}</span>`, cls: 'def' })), ctx.rnd);
  host.innerHTML = `<div class="match">
    <ol class="pairs">${t.pairs.map(([term], i) => `
      <li class="pair"><span class="term">${rich(term)}</span><span class="link" aria-hidden="true">${ic('arrow-right')}</span>
      <div class="slot" data-slot="d${i}" aria-label="Definició de ${esc(term)}"><div class="drop"></div><span class="ph">Deixa-hi la definició</span></div></li>`).join('')}</ol>
    <div class="tray" aria-label="Definicions"></div></div>`;
  const p = placer({ root: host, tray: $('.tray', host), items, cap: 1, onChange: ctx.changed });
  return {
    ready: p.complete,
    check() {
      p.lock(); let ok = 0;
      const detail = t.pairs.map(([term, d], i) => {
        const placed = Object.keys(p.place).find(k => p.place[k] === 'd' + i);
        const good = placed === 'd' + i;
        const slot = $(`[data-slot="d${i}"]`, host); slot.classList.add(good ? 'ok' : 'ko');
        if (!good) slot.insertAdjacentHTML('beforeend', `<small class="fix">${ic('arrow-right')} ${rich(d)}</small>`);
        if (good) ok++;
        return { text: term, ok: good, good: d, given: placed ? t.pairs[+placed.slice(1)][1] : '' };
      });
      return { ok, err: t.pairs.length - ok, detail };
    },
    destroy: p.destroy,
  };
}

/* ---------- Ordenar una seqüència (xebrons) ---------- */
function order(t, host, ctx) {
  const items = shuffle(t.items.map(([n, d], i) => ({ id: 'o' + i, html: `<b>${esc(n)}</b>${d ? `<small>${rich(d)}</small>` : ''}`, cls: 'step' })), ctx.rnd);
  host.innerHTML = `<div class="order">
    <ol class="chain">${t.items.map((_, i) => `<li class="slot chev" data-slot="o${i}" aria-label="Posició ${i + 1}"><span class="num">${i + 1}</span><div class="drop"></div></li>`).join('')}</ol>
    <div class="tray" aria-label="Passos per ordenar"></div></div>`;
  const p = placer({ root: host, tray: $('.tray', host), items, cap: 1, onChange: ctx.changed });
  return {
    ready: p.complete,
    check() {
      p.lock(); let ok = 0;
      const detail = t.items.map(([n], i) => {
        const placed = Object.keys(p.place).find(k => p.place[k] === 'o' + i);
        const good = placed === 'o' + i;
        $(`[data-slot="o${i}"]`, host).classList.add(good ? 'ok' : 'ko');
        if (good) ok++;
        return { text: `Posició ${i + 1}`, ok: good, good: n, given: placed ? t.items[+placed.slice(1)][0] : '' };
      });
      if (ok < t.items.length) host.insertAdjacentHTML('beforeend', `<p class="solution">${ic('info-circle')} Ordre correcte: <b>${t.items.map(x => esc(x[0])).join(' → ')}</b></p>`);
      return { ok, err: t.items.length - ok, detail };
    },
    destroy: p.destroy,
  };
}

/* ---------- Etiquetar una imatge ---------- */
function label(t, host, ctx) {
  const words = shuffle([...t.spots.map(s => s.a), ...(t.extra || [])], ctx.rnd);
  const items = words.map((w, i) => ({ id: 'l' + i, html: esc(w), w, cls: 'tag' }));
  host.innerHTML = `<div class="label">
    <figure class="plate">${img(t.img, t.imgAlt)}
      ${t.spots.map((s, i) => `<div class="spot slot" data-slot="s${i}" style="left:${s.x}%;top:${s.y}%" aria-label="Punt ${i + 1}"><span class="pin">${i + 1}</span><div class="drop"></div></div>`).join('')}
    </figure>
    <div class="tray" aria-label="Etiquetes"></div></div>`;
  const p = placer({ root: host, tray: $('.tray', host), items, cap: 1, onChange: ctx.changed });
  return {
    ready: () => t.spots.every((_, i) => Object.values(p.place).includes('s' + i)),
    check() {
      p.lock(); let ok = 0;
      const detail = t.spots.map((s, i) => {
        const id = Object.keys(p.place).find(k => p.place[k] === 's' + i);
        const given = id ? items.find(x => x.id === id).w : '';
        const good = given === s.a;
        const slot = $(`[data-slot="s${i}"]`, host); slot.classList.add(good ? 'ok' : 'ko');
        if (!good) slot.insertAdjacentHTML('beforeend', `<small class="fix">${esc(s.a)}</small>`);
        if (good) ok++;
        return { text: `Punt ${i + 1}`, ok: good, good: s.a, given };
      });
      return { ok, err: t.spots.length - ok, detail };
    },
    destroy: p.destroy,
  };
}

/* ---------- Completar text amb banc de paraules ---------- */
function gaps(t, host, ctx) {
  const answers = [...t.text.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]);
  let k = 0;
  const html = esc(t.text).replace(/\[([^\]]+)\]/g, () => `<span class="gap slot" data-slot="g${k++}"><span class="drop"></span></span>`);
  const words = shuffle([...answers, ...(t.extra || [])], ctx.rnd);
  const items = words.map((w, i) => ({ id: 'w' + i, html: esc(w), w, cls: 'word' }));
  host.innerHTML = `<div class="gaps"><p class="gaptext">${html}</p><div class="tray" aria-label="Banc de paraules"></div></div>`;
  const p = placer({ root: host, tray: $('.tray', host), items, cap: 1, onChange: ctx.changed });
  return {
    ready: () => answers.every((_, i) => Object.values(p.place).includes('g' + i)),
    check() {
      p.lock(); let ok = 0;
      const detail = answers.map((a, i) => {
        const id = Object.keys(p.place).find(x => p.place[x] === 'g' + i);
        const given = id ? items.find(x => x.id === id).w : '';
        const good = normalize(given) === normalize(a);
        const slot = $(`[data-slot="g${i}"]`, host); slot.classList.add(good ? 'ok' : 'ko');
        if (!good) slot.insertAdjacentHTML('beforeend', `<small class="fix">${esc(a)}</small>`);
        if (good) ok++;
        return { text: `Buit ${i + 1}`, ok: good, good: a, given };
      });
      return { ok, err: answers.length - ok, detail };
    },
    destroy: p.destroy,
  };
}

/* ---------- Graella: una opció per fila ---------- */
function grid(t, host, ctx) {
  const ans = {};
  host.innerHTML = `<div class="grid">${t.rows.map(([lab, opts], r) => `
    <div class="grrow" data-r="${r}" role="radiogroup" aria-label="${esc(lab)}"><span class="glab">${esc(lab)}</span>
      <div class="gopts">${opts.map((o, i) => `<button type="button" class="gopt" role="radio" aria-checked="false" data-i="${i}">${esc(o)}</button>`).join('')}</div></div>`).join('')}</div>`;
  let done = false;
  host.onclick = e => {
    const b = e.target.closest('.gopt'); if (!b || done) return;
    const row = b.closest(".grrow"); ans[row.dataset.r] = +b.dataset.i;
    $$('.gopt', row).forEach(x => x.setAttribute('aria-checked', String(x === b))); ctx.changed();
  };
  return {
    ready: () => Object.keys(ans).length === t.rows.length,
    check() {
      done = true; let ok = 0;
      const detail = t.rows.map(([lab, opts, a], r) => {
        const row = $(`.grrow[data-r="${r}"]`, host), good = ans[r] === a;
        $$('.gopt', row).forEach(b => { b.disabled = true; const i = +b.dataset.i; if (i === a) b.classList.add('ok'); else if (i === ans[r]) b.classList.add('ko'); });
        if (good) ok++;
        return { text: lab, ok: good, good: opts[a], given: opts[ans[r]] };
      });
      return { ok, err: t.rows.length - ok, detail };
    },
    destroy: noop,
  };
}

/* ---------- Resposta oberta amb autoavaluació ---------- */
function open(t, host, ctx) {
  host.innerHTML = `<div class="open">
    <label class="field big"><span>La teva resposta</span><textarea rows="7" maxlength="1600" placeholder="Escriu aquí. Fes servir les sigles i els termes de la unitat."></textarea></label>
    <p class="count muted"><span>0</span> paraules · mínim 30</p>
    <fieldset class="checklist"><legend>Abans de comprovar, revisa-la i marca el que hi has posat:</legend>
      ${t.check.map((c, i) => `<label><input type="checkbox" data-i="${i}"> ${esc(c)}</label>`).join('')}</fieldset></div>`;
  const ta = $('textarea', host);
  const words = () => ta.value.trim().split(/\s+/).filter(Boolean).length;
  if (ctx.saved) ta.value = ctx.saved;
  ta.oninput = () => { $('.count span', host).textContent = words(); ctx.changed(); ctx.draft && ctx.draft(ta.value); };
  host.onchange = () => ctx.changed();
  $('.count span', host).textContent = words();
  return {
    ready: () => words() >= 30,
    check() {
      ta.readOnly = true; $$('input', host).forEach(i => i.disabled = true);
      const checks = $$('input:checked', host).length;
      const r = openScore(ta.value, t.keys, checks, t.check.length);
      host.insertAdjacentHTML('beforeend', `<div class="model"><h4>${ic('bulb')} Resposta model</h4><p>${rich(t.model)}</p>
        <p class="muted">Conceptes clau detectats: ${r.hit.filter(Boolean).length} de ${t.keys.length} · Autoavaluació: ${checks} de ${t.check.length}</p></div>`);
      const okN = Math.round(r.acc * 4);
      return { ok: okN, err: 4 - okN, open: { text: ta.value, keys: r.hit.filter(Boolean).length, nkeys: t.keys.length, checks, nchecks: t.check.length, acc: r.acc }, detail: [{ text: 'Resposta oberta', ok: r.acc >= 0.6, good: t.model, given: ta.value }] };
    },
    destroy: noop,
  };
}

/* ---------- Clip de vídeo o targeta d'evolució (no puntua) ---------- */
function video(t, host, ctx) {
  const poster = `./assets/video/${t.clip}.webp`;
  host.innerHTML = `<div class="clip ${t.alert ? 'alert' : ''}">
    ${t.alert ? `<div class="alertbar" role="alert">${ic('alert-triangle')}<b>Targeta d'evolució</b><span>Centre de coordinació</span></div>` : ''}
    <div class="player"><video controls playsinline preload="metadata" poster="${poster}">
      <source src="./assets/video/${t.clip}.mp4" type="video/mp4"></video>
      <img class="fallback" src="${poster}" alt="" hidden></div>
    <div class="narrow"><p class="narr">${rich(t.q)}</p>
      <button type="button" class="btn ghost listen">${ic('headphones')} Escolta l'avís</button>
      <audio preload="none" src="./assets/audio/${t.clip}.mp3"></audio></div></div>`;
  const v = $('video', host), au = $('audio', host), lb = $('.listen', host);
  $('source', v).onerror = () => { v.hidden = true; $('.fallback', host).hidden = false; };
  const play = () => { v.pause(); au.currentTime = 0; au.play().catch(() => {}); };
  lb.onclick = play;
  v.addEventListener('ended', () => { if (ctx.soundOn()) play(); });
  if (t.alert) ctx.sound('alert');
  if (ctx.soundOn() && !ctx.still()) { v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); }
  return { ready: () => true, check: () => ({ ok: 0, err: 0, detail: [], nonscored: true }), destroy: () => { v.pause(); au.pause(); } };
}

/* ---------- Escena 3D ---------- */
function three(t, host, ctx) { return scene3d(t, host, ctx); }

export const ENGINES = { mc, tf, sort, match, order, label, gaps, grid, open, video, scene3d: three };
export const TYPE_NAMES = { mc: 'Tria la resposta', tf: 'Vertader o fals', sort: 'Classifica', match: 'Relaciona', order: 'Ordena', label: 'Etiqueta la imatge', gaps: 'Completa el text', grid: 'Caracteritza', open: 'Resposta oberta', video: 'Vídeo', scene3d: 'Escena 3D' };
export const TYPE_HELP = {
  mc: 'Toca la resposta correcta (o prem A, B, C, D).',
  tf: 'Marca V o F a cada afirmació.',
  sort: 'Arrossega cada fitxa a la seva columna, o toca la fitxa i després la columna.',
  match: 'Arrossega cada definició al costat del seu terme, o toca-la i després el lloc.',
  order: 'Arrossega cada pas a la seva posició de la cadena, o toca\'l i després la posició.',
  label: 'Arrossega cada etiqueta al punt de la imatge. Hi ha una etiqueta que sobra.',
  gaps: 'Arrossega cada paraula al seu buit. Hi ha una paraula que sobra.',
  grid: 'Tria una opció a cada fila.',
  open: 'Escriu almenys 30 paraules i marca la llista de control.',
  scene3d: 'Gira l\'escena amb el dit o el ratolí. Toca una zona i tria la resposta.',
};
