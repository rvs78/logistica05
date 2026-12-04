// Sons sintetitzats (Web Audio) i moviment. Tot es desactiva amb «Sense animacions» o prefers-reduced-motion.
let ctx = null, on = true;
try { on = localStorage.getItem('lse-sound') !== '0'; } catch { /* */ }
export const reduced = () => document.documentElement.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;

const NOTES = {
  hit: [[660, 0, .08], [880, .07, .12]],
  miss: [[220, 0, .16], [180, .12, .18]],
  hint: [[520, 0, .1]],
  open: [[392, 0, .1], [523, .08, .1], [659, .16, .16]],
  unlock: [[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .25]],
  done: [[523, 0, .12], [659, .12, .12], [784, .24, .3]],
  alert: [[880, 0, .14], [660, .18, .14], [880, .36, .14], [660, .54, .2]],
};
export const sound = {
  enabled: () => on,
  toggle() { on = !on; try { localStorage.setItem('lse-sound', on ? '1' : '0'); } catch { /* */ } },
  play(name) {
    if (!on) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = ctx.currentTime;
      for (const [f, d, len] of NOTES[name] || []) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = name === 'miss' ? 'triangle' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.18, t0 + d + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + len);
        o.connect(g).connect(ctx.destination); o.start(t0 + d); o.stop(t0 + d + len + 0.05);
      }
    } catch { /* sense àudio */ }
  },
};
export function shake(el) { if (!el || reduced()) return; el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 360, easing: 'ease-out' }); }
export function pop(el) { if (!el || reduced()) return; el.animate([{ transform: 'scale(.96)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
export function confetti(colors = ['#2F6B3E', '#3F4F8F', '#A9502A', '#F2B48F']) {
  if (reduced()) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, g = c.getContext('2d');
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .4, y: H * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: 4 + Math.random() * 6, c: colors[Math.random() * colors.length | 0], a: Math.random() * 6 }));
  let f = 0;
  (function tick() {
    g.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += .45; p.x += p.vx; p.y += p.vy; p.a += .2; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore(); }
    if (++f < 110) requestAnimationFrame(tick); else c.remove();
  })();
}
