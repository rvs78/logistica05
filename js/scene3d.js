// Escenes 3D (three.js r128 a vendor/). «escenaris»: diorama amb 4 zones per identificar el tipus d'escenari (unitat 1, N3).
// «piramide»: piràmide de la protecció civil amb 3 àmbits on es deixen les fitxes (unitat 2, N2).
// Si no hi ha WebGL, es mostra una alternativa 2D amb el mateix exercici.
import { $, $$, esc, ic, img } from './ui.js';
import { placer } from './dnd.js';
import { shuffle } from './logic.js';
import { reduced } from './fx.js';

const hasGL = () => { try { const c = document.createElement('canvas'); return !!(window.THREE && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch { return false; } };

/* ---------- Petit motor comú: escena, càmera orbital, bucle ---------- */
function stage(canvasHost, { dist = 46, height = 24, target = [0, 2, 0], bg = 0xEEF2EC } = {}) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  canvasHost.appendChild(renderer.domElement);
  const scene = new T.Scene(); scene.background = new T.Color(bg); scene.fog = new T.Fog(bg, 80, 160);
  const cam = new T.PerspectiveCamera(40, 1, 0.1, 400);
  scene.add(new T.HemisphereLight(0xffffff, 0x8a9a8a, 0.75));
  const sun = new T.DirectionalLight(0xffffff, 0.8); sun.position.set(30, 50, 20); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); scene.add(sun);
  const st = { yaw: 0.65, pitch: 0.55, dist, auto: !reduced() };
  const tgt = new T.Vector3(...target);
  const place = () => { cam.position.set(tgt.x + st.dist * Math.cos(st.pitch) * Math.sin(st.yaw), tgt.y + st.dist * Math.sin(st.pitch), tgt.z + st.dist * Math.cos(st.pitch) * Math.cos(st.yaw)); cam.lookAt(tgt); };
  const size = () => { const w = canvasHost.clientWidth, h = canvasHost.clientHeight || w * 0.62; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 55 : 40; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(canvasHost); size();
  let drag = null, raf = 0, alive = true;
  const el = renderer.domElement;
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch, moved: false }; st.auto = false; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 5) drag.moved = true; st.yaw = drag.yaw - dx * 0.008; st.pitch = Math.min(1.25, Math.max(0.18, drag.pitch + dy * 0.006)); });
  el.addEventListener('pointerup', () => { setTimeout(() => { drag = null; }, 0); });
  el.addEventListener('wheel', e => { e.preventDefault(); st.dist = Math.min(dist * 1.6, Math.max(dist * 0.55, st.dist * (e.deltaY > 0 ? 1.08 : 0.92))); }, { passive: false });
  const hooks = [];
  (function loop() { if (!alive) return; if (st.auto) st.yaw += 0.0025; place(); hooks.forEach(h => h()); renderer.render(scene, cam); raf = requestAnimationFrame(loop); })();
  const ray = new T.Raycaster();
  return {
    T, scene, cam, renderer, st, el, onFrame: f => hooks.push(f),
    isDrag: () => drag && drag.moved,
    pick(e, objs) { const r = el.getBoundingClientRect(); ray.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, cam); const h = ray.intersectObjects(objs, true)[0]; return h && h.object; },
    project(v) { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * 100, y: (1 - p.y) / 2 * 100, behind: p.z > 1 }; },
    destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.remove(); },
  };
}

const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true, ...o });
function box(T, g, w, h, d, c, x, y, z, ry = 0, rz = 0) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(T, c)); m.position.set(x, y, z); m.rotation.set(0, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; }

/* ---------- Diorama d'escenaris ---------- */
function buildDiorama(S) {
  const { T, scene } = S, zones = {};
  const ground = new T.Mesh(new T.BoxGeometry(64, 2, 64), mat(T, 0xb9cdb3)); ground.position.y = -1; ground.receiveShadow = true; scene.add(ground);
  const mk = (id, cx, cz, tint) => { const g = new T.Group(); g.position.set(cx, 0, cz); g.userData.zone = id; scene.add(g); const pad = new T.Mesh(new T.BoxGeometry(28, 0.4, 28), mat(T, tint)); pad.position.y = 0.2; pad.receiveShadow = true; g.add(pad); zones[id] = g; return g; };
  // 1 · Tren descarrilat (medis de transport)
  let g = mk('tren', -15, -15, 0xc9c2b2);
  for (let i = -1; i <= 1; i += 2) box(T, g, 26, 0.3, 0.5, 0x6f6a62, 0, 0.6, i * 1.6);
  for (let k = -12; k <= 12; k += 2) box(T, g, 0.6, 0.3, 5, 0x7b5a3c, k, 0.45, 0);
  box(T, g, 7, 3, 3, 0xd9774b, -8, 2.2, 0); box(T, g, 7, 3, 3, 0xe6e1d6, -0.5, 2.2, 0.4, 0.08);
  box(T, g, 7, 3, 3, 0xe6e1d6, 6, 1.7, 3.5, 0.6, 1.25); // vagó bolcat
  // 2 · Planta industrial
  g = mk('fabrica', 15, -15, 0xc8c8c4);
  box(T, g, 12, 6, 9, 0x9aa3ad, -3, 3.2, -2); box(T, g, 8, 4, 6, 0xb6bdc4, 6, 2.2, -4);
  const ch = new T.Mesh(new T.CylinderGeometry(0.9, 1.1, 14, 10), mat(T, 0x8a5a44)); ch.position.set(-6, 7.2, -5); ch.castShadow = true; g.add(ch);
  for (let i = 0; i < 2; i++) { const tk = new T.Mesh(new T.CylinderGeometry(2.4, 2.4, 4, 18), mat(T, 0xe8e8e8)); tk.position.set(4 + i * 5.5, 2.2, 6); tk.castShadow = true; g.add(tk); }
  const smoke = [];
  for (let i = 0; i < 7; i++) { const s = new T.Mesh(new T.SphereGeometry(1.2 + i * 0.25, 8, 6), mat(T, 0x7d7d80, { transparent: true, opacity: 0.55 })); s.position.set(-6, 15 + i * 1.6, -5); g.add(s); smoke.push(s); }
  // 3 · Ciutat amb un edifici ensulsiat
  g = mk('ciutat', -15, 15, 0xd6d2c8);
  [[-8, -7, 10], [-1, -8, 14], [7, -7, 8], [-8, 2, 7], [8, 4, 12], [-7, 9, 9]].forEach(([x, z, h], i) => box(T, g, 5, h, 5, [0xe3d9c6, 0xd2c4ad, 0xeae3d6][i % 3], x, h / 2 + 0.4, z));
  for (let i = 0; i < 14; i++) box(T, g, 1.2 + (i % 3) * 0.6, 1, 1.4, 0xbfb29b, (i % 5) - 2 + 0.5, 0.9 + (i % 4) * 0.5, 4 + (i % 3) - 1, i * 0.7, (i % 2) * 0.4);
  const dust = new T.Mesh(new T.SphereGeometry(4.5, 10, 8), mat(T, 0xcbbfa9, { transparent: true, opacity: 0.35 })); dust.position.set(0.5, 3, 4); g.add(dust);
  // 4 · Vall amb esllavissada i riu (desastre natural obert)
  g = mk('vall', 15, 15, 0xa9c39d);
  [[-6, -6, 10, 7], [5, -7, 13, 8], [-8, 6, 8, 6], [8, 7, 11, 7]].forEach(([x, z, h, r]) => { const m = new T.Mesh(new T.ConeGeometry(r, h, 7), mat(T, 0x7f9a6e)); m.position.set(x, h / 2 + 0.4, z); m.castShadow = true; g.add(m); });
  const river = new T.Mesh(new T.BoxGeometry(4, 0.3, 28), mat(T, 0x5b8fc2, { roughness: 0.3 })); river.position.set(0, 0.55, 0); river.rotation.y = 0.35; g.add(river);
  for (let i = 0; i < 9; i++) box(T, g, 1.4, 0.9, 1.4, 0x8b6f4e, 2.5 + (i % 3), 0.9, -2 + i * 0.6, i);
  S.onFrame(() => smoke.forEach((s, i) => { s.position.y += 0.03; s.position.x = -6 + Math.sin(s.position.y * 0.3 + i) * 0.8; if (s.position.y > 26) s.position.y = 14; }));
  const markers = { tren: [-15, 7, -15], fabrica: [15, 12, -15], ciutat: [-15, 16, 15], vall: [15, 15, 15] };
  return { zones, markers };
}

function escenaris(t, host, ctx) {
  const zones = shuffle(t.zones.map(z => z.id), ctx.rnd); // l'ordre dels números és aleatori
  const num = Object.fromEntries(zones.map((id, i) => [id, i + 1]));
  const choices = t.zones.map(z => z.a);
  const ans = {};
  host.innerHTML = `<div class="s3d">
    <div class="stage" aria-label="Diorama 3D amb quatre zones numerades"><div class="markers"></div>
      <div class="chooser" hidden role="dialog" aria-label="Tria el tipus d'escenari"><h4></h4><div class="cbtns">${choices.map((c, i) => `<button type="button" class="gopt" data-c="${i}">${esc(c)}</button>`).join('')}</div></div>
      <p class="stagehelp">${ic('rotate-360')} Arrossega per girar · ${ic('hand-click')} toca una zona</p></div>
    <ol class="zonelist">${[1, 2, 3, 4].map(n => { const id = zones[n - 1]; return `<li><button type="button" class="zbtn" data-z="${id}"><span class="pin">${n}</span><span class="zans">Sense resposta</span></button></li>`; }).join('')}</ol></div>`;
  const stageEl = $('.stage', host), chooser = $('.chooser', host);
  let S = null, current = null;
  const openChooser = id => {
    current = id; chooser.hidden = false; $('h4', chooser).textContent = `Zona ${num[id]}: quin tipus d'escenari és?`;
    $$('.gopt', chooser).forEach(b => b.setAttribute('aria-pressed', String(ans[id] === +b.dataset.c)));
    $('.gopt', chooser).focus();
  };
  const refresh = () => {
    $$('.zbtn', host).forEach(b => { const id = b.dataset.z; b.classList.toggle('done', ans[id] != null); $('.zans', b).textContent = ans[id] != null ? choices[ans[id]] : 'Sense resposta'; });
    $$('.marker', host).forEach(m => m.classList.toggle('done', ans[m.dataset.z] != null));
  };
  chooser.onclick = e => { const b = e.target.closest('.gopt'); if (!b || current == null) return; ans[current] = +b.dataset.c; chooser.hidden = true; refresh(); ctx.changed(); $(`.zbtn[data-z="${current}"]`, host).focus(); };
  host.addEventListener('click', e => { const b = e.target.closest('.zbtn, .marker'); if (b && !host.classList.contains('locked')) openChooser(b.dataset.z); });
  if (hasGL()) {
    S = stage(stageEl, { dist: 70, target: [0, 3, 0] });
    const { zones: groups, markers } = buildDiorama(S);
    const mk = $('.markers', host);
    mk.innerHTML = Object.keys(markers).map(id => `<button type="button" class="marker" data-z="${id}" aria-label="Zona ${num[id]}">${num[id]}</button>`).join('');
    S.onFrame(() => { for (const [id, p] of Object.entries(markers)) { const q = S.project(new S.T.Vector3(...p)); const m = $(`.marker[data-z="${id}"]`, mk); m.style.left = q.x + '%'; m.style.top = q.y + '%'; m.hidden = q.behind; } });
    S.el.addEventListener('click', e => { if (S.isDrag() || host.classList.contains('locked')) return; const o = S.pick(e, Object.values(groups)); let g = o; while (g && !g.userData.zone) g = g.parent; if (g) openChooser(g.userData.zone); });
  } else {
    stageEl.classList.add('flat');
    const pics = { tren: 'slides/ra1-tren.webp', fabrica: 'gen/magatzem.webp', ciutat: 'slides/ra1-efecte-d.webp', vall: 'slides/ra1-efecte-i.webp' };
    $('.markers', host).innerHTML = `<div class="flatgrid">${zones.map(id => `<button type="button" class="marker flatz" data-z="${id}">${img(pics[id], '')}<span class="pin">${num[id]}</span></button>`).join('')}</div>`;
  }
  return {
    ready: () => t.zones.every(z => ans[z.id] != null),
    check() {
      host.classList.add('locked'); chooser.hidden = true; let ok = 0;
      const detail = t.zones.map(z => {
        const good = choices[ans[z.id]] === z.a; if (good) ok++;
        const b = $(`.zbtn[data-z="${z.id}"]`, host); b.classList.add(good ? 'ok' : 'ko'); b.disabled = true;
        $('.zans', b).innerHTML = `${esc(choices[ans[z.id]])}${good ? '' : ` → <b>${esc(z.a)}</b>`}<small>${esc(z.risk)}</small>`;
        $$(`.marker[data-z="${z.id}"]`, host).forEach(m => m.classList.add(good ? 'ok' : 'ko'));
        return { text: `Zona ${num[z.id]}`, ok: good, good: z.a, given: choices[ans[z.id]] };
      });
      return { ok, err: t.zones.length - ok, detail };
    },
    destroy: () => S && S.destroy(),
  };
}

/* ---------- Piràmide de la protecció civil ---------- */
function piramide(t, host, ctx) {
  const items = shuffle(t.cards.map(([x, tier], i) => ({ id: 'p' + i, html: `<span>${esc(x)}</span>`, tier, x })), ctx.rnd);
  host.innerHTML = `<div class="pyr">
    <div class="stage pstage" aria-hidden="true"><p class="stagehelp">${ic('rotate-360')} Arrossega per girar</p></div>
    <div class="tiers">${t.tiers.map((n, i) => `<div class="tier slot t${i}" data-slot="${i}" aria-label="Àmbit ${esc(n)}"><header><b>${esc(n)}</b></header><div class="drop"></div></div>`).join('')}</div>
    <div class="tray" aria-label="Fitxes"></div></div>`;
  let S = null;
  if (hasGL()) {
    S = stage($('.pstage', host), { dist: 34, target: [0, 5, 0], bg: 0xE3E6F2 });
    const T = S.T, cols = [0x5F6DAA, 0x3F4F8F, 0x1E2742], meshes = [];
    for (let i = 0; i < 3; i++) {
      const rb = 9 - i * 3, rt = rb - 3, h = 3.4;
      const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, 4, 1), mat(T, cols[i]));
      m.rotation.y = Math.PI / 4; m.position.y = 0.2 + h / 2 + i * (h + 0.35); m.castShadow = m.receiveShadow = true; S.scene.add(m); meshes.push(m);
    }
    S.st.pitch = 0.32;
    // il·lumina el pis quan s'arrossega una fitxa sobre el seu àmbit
    S.onFrame(() => { const over = $('.tier.over, .tier.focus', host); meshes.forEach((m, i) => { const lvl = 2 - i; const on = over && +over.dataset.slot === lvl; m.material.emissive.setHex(on ? 0xA9502A : 0x000000); m.scale.setScalar(on ? 1.06 : 1); }); });
  } else $('.pstage', host).classList.add('flat');
  host.addEventListener('focusin', e => { const tr = e.target.closest('.tier'); $$('.tier', host).forEach(x => x.classList.toggle('focus', x === tr)); });
  const p = placer({ root: host, tray: $('.tray', host), items, onChange: ctx.changed });
  return {
    ready: p.complete,
    check() {
      p.lock(); let ok = 0;
      const detail = items.map(it => {
        const good = +p.place[it.id] === it.tier, el = p.els.get(it.id); el.classList.add(good ? 'ok' : 'ko');
        if (!good) el.insertAdjacentHTML('beforeend', `<small class="fix">${ic('arrow-right')} ${esc(t.tiers[it.tier])}</small>`);
        if (good) ok++;
        return { text: it.x, ok: good, good: t.tiers[it.tier], given: t.tiers[+p.place[it.id]] };
      });
      return { ok, err: items.length - ok, detail };
    },
    destroy() { p.destroy(); S && S.destroy(); },
  };
}

export function scene3d(t, host, ctx) { return t.scene === 'piramide' ? piramide(t, host, ctx) : escenaris(t, host, ctx); }
