// Metres and seconds. Flick the gilli up, then hit it on the way down.
export const G = 9.8, REACH = [0.45, 1.75], SWEET = 1.05, OUTS = 3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rad = Math.PI / 180;
export const meter = (t) => 1 - Math.abs(((t * 1.05) % 2) - 1); // 0 to 1 and back
export const newGame = (rand = Math.random) => { const s = { rand, outs: 0, total: 0, best: 0, hits: 0, level: 0, phase: 'aim', t: 0, end: false }; field(s); return s; };
function field(s) { const n = Math.min(6, 2 + Math.floor(s.hits / 2)); s.wind = Math.round((s.rand() * 2 - 1) * Math.min(6, 1 + s.hits * 0.6) * 10) / 10; s.men = Array.from({ length: n }, (_, i) => ({ x: 18 + ((i + 0.15 + s.rand() * 0.7) * 84) / n, reach: 2.1 })); s.phase = 'aim'; s.t = 0; s.fly = null; s.note = ''; }
export function flick(s) { if (s.phase !== 'aim') return; const p = meter(s.t); s.phase = 'up'; s.t = 0; s.y = 0.15; s.vy = 4.6 + p * 3.2; s.spin = p; s.power = p; }
export function swing(s) {
  if (s.phase !== 'up') return; s.swung = s.t; if (s.y < REACH[0] || s.y > REACH[1]) return out(s, s.y > REACH[1] ? 'Too early. You hit the air.' : 'Too late. It is on the ground.'); const off = (s.y - SWEET) / 0.7, angle = clamp(40 + off * 34, 8, 74), v = (22 + s.power * 7) * (1 - Math.abs(off) * 0.28); s.fly = { x: 0, y: s.y, vx: Math.cos(angle * rad) * v, vy: Math.sin(angle * rad) * v, angle, bounced: 0 }; s.clean = Math.abs(off) < 0.16; s.phase = 'fly'; s.t = 0;
}
const out = (s, why) => { s.phase = 'done'; s.t = 0; s.outs++; s.note = why; s.good = false; if (s.outs >= OUTS) s.end = true; };
export function step(s, dt) {
  s.t += dt; if (s.phase === 'up') { s.y += s.vy * dt; s.vy -= G * dt; if (s.y <= 0.05) { s.y = 0.05; out(s, 'You never swung. The gilli is laughing.'); } }
  if (s.phase === 'fly') { const f = s.fly; f.vx += s.wind * 0.22 * dt; f.vy -= G * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (!f.bounced && f.vy < 0 && f.y < 2.3) { const m = s.men.find((q) => Math.abs(q.x - f.x) < q.reach); if (m) { m.caught = true; return out(s, 'Caught! Aim for the gaps.'); } } if (f.y <= 0) { f.y = 0; f.bounced++; f.vy = -f.vy * 0.36; f.vx *= 0.62; if (f.bounced > 3 || Math.abs(f.vy) < 0.6) { const d = Math.round(f.x * 10) / 10; s.phase = 'done'; s.t = 0; s.good = true; s.dist = d; s.total = Math.round((s.total + d) * 10) / 10; s.best = Math.max(s.best, d); s.hits++; s.note = `${d} metres!`; } } }
  return s;
}
export const again = (s) => { if (s.phase === 'done' && !s.end) field(s); };
