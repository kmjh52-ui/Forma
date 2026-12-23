// 별들의 무덤(4-5): 작은 별 둘레를 빙글빙글 걷는다 · 별마다 다른 중력(가벼운 별·무거운 별) · 가시·도는 돌 · 보스 작은 별의 왕(별 뒤에 숨고, 떨어진 왕을 돌아가서 때리기), 그리고 구역
import { newBG } from './scene.js';
import { body } from './bossart.js';
import { MORE_ENEMY, SEA_ENEMY } from './sea.js';
import { S, area3, theme3, plus, flies, HS, MORE_AI } from './world3.js';
import { noxSky } from './sky.js';
import { ell, eye, star5Path } from './hd.js';
const TAU = Math.PI * 2, OL = '#161030', wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
flies('tombBat');
theme3('starfield', 'haunt', { sky: ['#0a0820', '#2a1e50', '#7a4a6a'], stars: true, noSun: true, far: '#1c1840', farLit: '#2c2660', mid: '#191539', midLit: '#272250', near: '#151130', nearLit: '#231d48', cloud: 'rgba(0,0,0,0)', cloudShade: 'rgba(0,0,0,0)', dirt: '#5a4a80', dirtDk: '#1c1638', pebble: '#443868', pebbleLit: '#9a88c8', grass: '#e8b85a', grassLit: '#fff0b0', grassDk: '#80582a', flowers: ['#ffffff', '#ffe08a', '#c8a8ff'] });
/** 별 둘레를 도는 것: 가장 가까운 별 */
const nearest = (W, X, Y) => { let q = null, d = 1e9; for (const z of W.planets || []) { const u = Math.hypot(X - z.x, Y - z.y) - z.r; if (u < d) { d = u; q = z; } } return [q, d]; };
const put = (o, q, a, h) => { o.x = q.x + Math.sin(a) * (q.r + h) - o.w / 2; o.y = q.y - Math.cos(a) * (q.r + h) - o.h / 2; };
export function starProps(C) {
  const { W, T, cx, cy, sfx, FX, clamp } = C, P = () => C.P();
  const solid = v => v === 1 || (v >= 4 && v <= 12), wall = (x, y) => solid(W.map.get(Math.floor(x / T), Math.floor(y / T)));
  const toWorld = p => { const c = Math.cos(p.pa), s = Math.sin(p.pa); return [p.vx * c - p.vy * s, p.vx * s + p.vy * c]; };
  const aim = p => { p.pa = Math.atan2(cx(p) - p.pl.x, p.pl.y - cy(p)); }, local = (p, wx, wy) => { const c = Math.cos(p.pa), s = Math.sin(p.pa); p.vx = wx * c + wy * s; p.vy = -wx * s + wy * c; };
  const begin = p => {
    if (!W.planets.length) { p.pl = null; return false; } const X = cx(p), z = W.spaces.find(z => X > z.x && X < z.x1);
    if (!z) { if (p.pl) { const [wx, wy] = toWorld(p), f = Math.cos(p.pa) < 0 ? -1 : 1; p.pl = null; p.swT = 0; p.pa = 0; p.vx = clamp(wx, -3, 3); p.vy = clamp(wy, -5.4, 4); p.face *= f; p.pr = 0; p.airJ = Math.max(1, p.airJ); p.topY = p.y; } return false; }
    if (!p.pl) { const wx = p.vx, wy = p.vy; p.pl = nearest(W, X, cy(p))[0]; aim(p); local(p, wx, wy); if (Math.cos(p.pa) < 0) p.face *= -1; p.pr = 0; p.on = false; if (!W.spTold && !W.boss) { W.spTold = true; C.toast('별 둘레를 걸어 봐요! 다른 별로 뛰면 옮겨 가요', 2200); } }
    else { aim(p); if (p.swT > 0) p.swT--; if (!p.on) { const [q, d] = nearest(W, X, cy(p)), d0 = Math.hypot(X - p.pl.x, cy(p) - p.pl.y) - p.pl.r; if (q !== p.pl && d < d0 - 5) { const [wx, wy] = toWorld(p), f = Math.cos(p.pa) < 0 ? -1 : 1; p.pl = q; aim(p); local(p, wx, wy); if ((Math.cos(p.pa) < 0 ? -1 : 1) !== f) p.face *= -1; p.pr = 0; if (!p.swJ) { p.swJ = true; p.airJ = Math.max(1, p.airJ); } p.djT = 0; p.swT = 24; sfx.flap(); q.pulse = 20; } } }
    return true;
  };
  const move = p => {
    const q = p.pl, z = W.spaces.find(z => cx(p) > z.x - 2 && cx(p) < z.x1 + 2) || W.spaces[0], h = p.h / 2; let D = Math.hypot(cx(p) - q.x, cy(p) - q.y), a = p.pa; p.on = false; p.wall = 0; D -= p.vy; a += p.vx / Math.max(D, q.r); if (D <= q.r + h) { D = q.r + h; if (p.vy >= 0) { if (!q.lit) { q.lit = 1; sfx.heal && FX.stars(cx(p), cy(p), 5, '#ffe08a'); } p.on = true; p.ground = 2; p.swJ = false; p.swT = 0; } p.vy = Math.min(0, p.vy); }
    let X = q.x + Math.sin(a) * D, Y = q.y - Math.cos(a) * D; if (Y > 212 && !W.boss) X = clamp(X, z.x + 8, z.x1 - 8); if (W.boss) { X = clamp(X, 12, W.map.pw - 12); Y = clamp(Y, 14, W.map.ph - 6); } Y = clamp(Y, -30, W.map.ph - 6);
    p.x = X - p.w / 2; p.y = Y - h; p.pa = Math.atan2(X - q.x, q.y - Y); p.topY = p.y; p.flip = false;
  };
  Object.assign(W, { starBegin: begin, starMove: move, starDir(p, r) { if (!r) { p.pr = 0; return 0; } if (r !== p.pr) { p.pr = r; p.ps = Math.cos(p.pa) >= -.15 ? 1 : -1; } return r * p.ps; } });
  // 별 위의 앞쪽으로 돌려놓기: 주인공을 가운데로 pa만큼 돌린다
  W.starTurn = (p, x, y, k = 1) => { const c = Math.cos(p.pa), s = Math.sin(p.pa) * k, X = cx(p), Y = cy(p); return [X + (x - X) * c - (y - Y) * s, Y + (x - X) * s + (y - Y) * c]; };
  return {
    reset() { W.planets = []; W.spaces = []; const p = P(); if (p) { p.pl = null; p.pa = 0; p.pr = 0; } },
    add(e, x, y) {
      if (e.t === 'space') W.spaces.push({ x, x1: e.x1 * T });
      else if (e.t === 'planet') W.planets.push({ x: x + 8, y: y + 8, x0: x + 8, y0: y + 8, r: (e.r || 2.6) * T, g: e.g || 1, sp: (e.sp || []).map(a => a * Math.PI / 180), orb: e.orb || 0, od: e.od || 1, seed: W.planets.length, lit: 0, pulse: 0 });
      else return false; return true;
    },
    update() {
      if (!W.planets.length) return; const p = P(), f = C.frame();
      for (const q of W.planets) {
        if (q.pulse > 0) q.pulse--; if (Math.abs(q.x - p.x) > 420) continue; const X = cx(p) - q.x, Y = cy(p) - q.y, D = Math.hypot(X, Y), a = Math.atan2(X, -Y);
        for (const s of q.sp) if (D < q.r + 13 && Math.abs(wrap(a - s)) * q.r < 8) C.hurtPlayer(9, q.x + Math.sin(s) * q.r);
        if (q.orb) { q.oa = f * .026 * q.od + q.seed; const R = q.r + 9; q.ox = q.x + Math.sin(q.oa) * R; q.oy = q.y - Math.cos(q.oa) * R; if (Math.hypot(cx(p) - q.ox, cy(p) - q.oy) < 12) C.hurtPlayer(9, q.ox); }
      }
      for (const it of W.items) { if (!it.phys || it.sucked > 0 || !W.spaces.some(z => it.x > z.x && it.x < z.x1)) continue; if (it.sX === undefined) { it.sX = it.x; it.sY = it.y; } const [q] = nearest(W, it.sX + it.w / 2, it.sY + it.h / 2), dx = it.sX + it.w / 2 - q.x, dy = it.sY + it.h / 2 - q.y, D = Math.hypot(dx, dy) || 1, k = D - Math.max(q.r + it.h / 2, D - 2); it.sX -= dx / D * k; it.sY -= dy / D * k; it.x = it.sX; it.y = it.sY; it.vx = it.vy = 0; }
    },
    drawBack(g, x, y, w, h, t) {
      if (!W.area || W.area.theme !== 'starfield' || newBG()) return; noxSky(g, x, y, w, h, t, 0, { a: '#070518', b: '#241a4c', c: '#6a4068' }); const lay = (par, st, fn) => { const o = x * par; for (let i = Math.floor((x - o) / st) - 1; i < (x - o + w) / st + 1; i++) fn(i * st + o, i); };
      lay(.82, 170, (X, i) => { const r = 9 + HS(i, 2) * 13, Y = y + h * (.35 + HS(i, 3) * .5); g.save(); g.translate(X + 60, Y); g.rotate(HS(i, 4) * 6); g.fillStyle = '#3a2c66'; g.strokeStyle = '#3a2c66'; g.lineWidth = r * .5; g.lineJoin = 'round'; star5Path(g, 0, 0, r, 0); g.fill(); g.stroke(); g.restore(); g.strokeStyle = 'rgba(190,170,240,.55)'; g.lineWidth = 1.3; for (const d of [-1, 1]) { g.beginPath(); g.arc(X + 60 + d * r * .34, Y - r * .1, r * .16, .2, Math.PI - .2); g.stroke(); } });
      lay(.62, 240, (X, i) => { const r = 26 + HS(i, 5) * 22, Y = y + h * (.72 + HS(i, 6) * .3); g.fillStyle = '#1d1740'; g.beginPath(); g.arc(X + 100, Y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(140,110,210,.35)'; g.lineWidth = 3; g.beginPath(); g.ellipse(X + 100, Y, r * 1.6, r * .4, -.3, 0, TAU); g.stroke(); });
    },
    draw(g, x, w, t) { for (const q of W.planets) if (q.x + q.r > x - 60 && q.x - q.r < x + w + 60) planet(g, q, t); }
  };
}
MORE_AI.orbit = (e, d, C) => { const { W } = C, X = C.cx(e), Y = C.cy(e), [q] = nearest(W, X, Y); if (!q) return; if (!e.od) e.od = e.x > q.x ? -1 : 1; const D = Math.hypot(X - q.x, Y - q.y); let a = Math.atan2(X - q.x, q.y - Y); if (D < q.r + e.h) { a += e.od * (d.sp || .5) / q.r; if (q.sp.some(s => Math.abs(wrap(a - s)) * q.r < 13 && wrap(s - a) * e.od > 0)) e.od *= -1; } put(e, q, a, Math.max(e.h / 2, D - q.r - 1.6)); e.rot = a; e.face = e.od; e.vx = e.vy = 0; e.on = true; };
/** 잠든 별: g로 색이 다르다(가벼움 하늘·보통 금·무거움 보라). 밟으면 은은히 빛난다 */
function planet(g, q, t) {
  const lt = q.g < .8, hv = q.g > 1.25, c = lt ? ['#c8f4ff', '#5aa8d8', '#28487e'] : hv ? ['#e0a8ff', '#8a4ac0', '#3a1a66'] : ['#ffe8b0', '#b8864a', '#5a3a44'], r = q.r; g.save(); g.translate(q.x, q.y);
  const R = r + 34, G0 = g.createRadialGradient(0, 0, r * .9, 0, 0, R); G0.addColorStop(0, lt ? 'rgba(110,210,255,.34)' : hv ? 'rgba(190,100,255,.42)' : 'rgba(255,200,110,.3)'); G0.addColorStop(1, 'rgba(120,90,200,0)'); g.fillStyle = G0; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  g.strokeStyle = lt ? 'rgba(150,230,255,.5)' : hv ? 'rgba(220,150,255,.6)' : 'rgba(255,220,150,.4)'; g.lineWidth = 1.4; g.setLineDash([4, 8]); g.lineDashOffset = -t * .2; g.beginPath(); g.arc(0, 0, r + 26, 0, TAU); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .3, u = (t * (lt ? .008 : hv ? .022 : .012) + i * .37) % 1, d = r + 30 * (lt ? u : 1 - u); g.globalAlpha = Math.sin(u * Math.PI) * .8; g.strokeStyle = c[0]; g.lineWidth = 1.8; g.lineCap = 'round'; g.save(); g.rotate(a); g.translate(0, -d); const s = lt ? -1 : 1; g.beginPath(); g.moveTo(-3, -s * 1.6); g.lineTo(0, s * 1.6); g.lineTo(3, -s * 1.6); g.stroke(); g.restore(); } g.globalAlpha = 1;
  const G = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.05); G.addColorStop(0, c[0]); G.addColorStop(.45, c[1]); G.addColorStop(1, c[2]); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); if (q.lit) { g.fillStyle = `rgba(255,236,150,${.2 + .08 * Math.sin(t * .06)})`; g.fill(); }
  for (let i = 0; i < 5; i++) { const a = HS(i, q.seed) * TAU, d = r * (.35 + HS(i, q.seed + 9) * .42), s = r * (.08 + HS(i, q.seed + 5) * .08); if (Math.abs(Math.cos(a) * d) < r * .5 && Math.abs(Math.sin(a) * d + r * .02) < r * .34) continue; g.fillStyle = 'rgba(30,16,60,.3)'; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, TAU); g.fill(); }
  const grass = lt ? '#e8fcff' : hv ? '#c88aff' : '#ffd86a'; g.fillStyle = grass; const n = Math.floor(r * TAU / 7); for (let i = 0; i < n; i++) { const a = i * TAU / n; if (HS(i, q.seed) < .45) continue; g.save(); g.rotate(a); g.beginPath(); g.moveTo(-2.4, -r + .4); g.lineTo(Math.sin(t * .05 + i) * 1.2, -r - 3.6); g.lineTo(2.4, -r + .4); g.fill(); g.restore(); }
  g.strokeStyle = OL; g.lineWidth = 2; g.lineCap = 'round'; for (const d of [-1, 1]) { if (q.lit) { g.fillStyle = OL; g.beginPath(); g.ellipse(d * r * .26, -r * .04, r * .07, r * .1, 0, 0, TAU); g.fill(); } else { g.beginPath(); g.arc(d * r * .26, -r * .06, r * .12, .25, Math.PI - .25); g.stroke(); } } g.beginPath(); if (q.lit) g.arc(0, r * .12, r * .12, .2, Math.PI - .2); else g.arc(0, r * .24, r * .06, 0, TAU); g.stroke(); if (q.lit) { g.fillStyle = 'rgba(255,120,140,.5)'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * r * .44, r * .14, r * .09, 0, TAU); g.fill(); } }
  for (const s of q.sp) { g.save(); g.rotate(s); g.lineJoin = 'round'; for (const k of [-6, 0, 6]) { g.fillStyle = '#ff5a5a'; g.strokeStyle = OL; g.lineWidth = 1.4; g.beginPath(); g.moveTo(k - 3.6, -r + 1.4); g.lineTo(k, -r - (k ? 8 : 11)); g.lineTo(k + 3.6, -r + 1.4); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
  g.restore(); if (q.orb && q.ox) { g.strokeStyle = 'rgba(255,110,90,.35)'; g.lineWidth = 1.6; g.beginPath(); g.arc(q.x, q.y, r + 9, 0, TAU); g.stroke(); for (let i = 4; i > 0; i--) { const a = q.oa - q.od * i * .1; g.fillStyle = `rgba(255,150,80,${.5 - i * .1})`; g.beginPath(); g.arc(q.x + Math.sin(a) * (r + 9), q.y - Math.cos(a) * (r + 9), 7 - i, 0, TAU); g.fill(); } g.save(); g.translate(q.ox, q.oy); g.rotate(t * .12); g.fillStyle = '#ff7a4a'; g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); for (let i = 0; i < 8; i++) { const R1 = i % 2 ? 6 : 8; g.lineTo(Math.cos(i * TAU / 8) * R1, Math.sin(i * TAU / 8) * R1); } g.closePath(); g.fill(); g.stroke(); g.restore(); }
}

/* ---------- 적 ---------- */
Object.assign(SEA_ENEMY, {
  ringSnail: { name: '별 달팽이', hp: 14, ab: 'stone', w: 15, h: 12, ai: 'orbit', sp: .5, col: '#ffe08a' },
  starSnail: { name: '별 달팽이', hp: 16, ab: 'stone', w: 15, h: 12, ai: 'walk', sp: .4, col: '#ffe08a' },
  dimStar: { name: '별무덤 마법사', hp: 18, ab: 'beam', w: 15, h: 15, ai: 'hop', col: '#a898e0' },
  tombBat: { name: '호박 박쥐', hp: 14, ab: 'ninja', w: 18, h: 13, ai: 'fly', air: true, col: '#8a6ae0' }
});
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'ringSnail' || e.k === 'starSnail') { const s = Math.sin(t * .16) * 1.2; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = OL; g.lineWidth = 1.4; g.fillStyle = '#c8b0ff'; g.beginPath(); g.moveTo(-8 - s, 0); g.quadraticCurveTo(-6, -4, 3, -4); g.lineTo(4, -9); g.quadraticCurveTo(9, -11, 9.4, -6); g.quadraticCurveTo(9.4, 0, 6 + s, 0); g.closePath(); g.fill(); g.stroke(); for (const x of [5, 8]) { g.beginPath(); g.moveTo(x, -9); g.lineTo(x + 1, -13); g.stroke(); } eye(g, 6.4, -13.6, 1.4, 1, 0); eye(g, 9.4, -13.4, 1.3, 1, 0); g.fillStyle = '#ffd34a'; g.lineWidth = 1.6; star5Path(g, -2, -8, 7.4, Math.sin(t * .05) * .1); g.fill(); g.stroke(); g.strokeStyle = '#c8862a'; g.lineWidth = 1.2; g.beginPath(); for (let a = 0; a < 8; a += .5) g.lineTo(-2 + Math.cos(a) * a * .42, -8 + Math.sin(a) * a * .42); g.stroke(); g.restore(); return true; }
  if (e.k === 'dimStar') { const u = e.on ? 0 : 1.6; g.save(); g.translate(0, -8 - u); g.rotate(Math.sin(t * .1 + e.x0) * .12); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 4.6; star5Path(g, 0, 0, 8, 0); g.stroke(); g.fillStyle = '#9a8ad8'; g.strokeStyle = '#9a8ad8'; g.lineWidth = 2; star5Path(g, 0, 0, 8, 0); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(-2.4, -4, 1.8, 0, TAU); g.fill(); eye(g, -.6, -.4, 1.5, 1, 0); eye(g, 3.4, -.4, 1.4, 1, 0); g.restore(); return true; }
  if (e.k === 'tombBat') { const f = Math.sin(t * .4) * 6; g.save(); g.translate(0, -7); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.4; g.fillStyle = '#5a3cb0'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 3, -2); g.quadraticCurveTo(d * 9, -10 - f, d * 14, -4 - f); g.quadraticCurveTo(d * 10, -2 - f * .4, d * 9, 3 - f * .3); g.quadraticCurveTo(d * 6, 1, d * 3, 4); g.closePath(); g.fill(); g.stroke(); } ell(g, 0, 0, 6, 6, '#7a5ad8', '#b8a0ff', OL); g.fillStyle = '#7a5ad8'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 1.4, -5); g.lineTo(d * 4.6, -9.6); g.lineTo(d * 5, -3.4); g.closePath(); g.fill(); g.stroke(); } g.fillStyle = '#ffe066'; star5Path(g, -2.6, 2.6, 2, 0); g.fill(); eye(g, .4, -1, 1.6, 1, 0); eye(g, 3.8, -1, 1.5, 1, 0); g.restore(); return true; }
  return false;
});

/* ---------- 보스: 작은 별의 왕(꺼진 별). 별 뒤에 숨고, 별에 처박히면 돌아가서 때린다 ---------- */
export function starkingBoss(C, H) {
  const { W, cx, cy, sfx, FX, Cam, rnd, clamp, bossBrain, dropBits, toast, hurtPlayer, overlap } = C, P = () => C.P(), go = (b, x, y, k = .06) => { b.x += (x - b.w / 2 - b.x) * k; b.y += (y - b.h / 2 - b.y) * k; };
  const home = b => P().pl || nearest(W, cx(P()), cy(P()))[0];
  /** 왕과 주인공 사이를 별이 막고 있나 */
  const hid = (X, Y, x, y) => W.planets.some(q => { const dx = x - X, dy = y - Y, L = dx * dx + dy * dy || 1, u = clamp(((q.x - X) * dx + (q.y - Y) * dy) / L, 0, 1); return Math.hypot(X + dx * u - q.x, Y + dy * u - q.y) < q.r - 1; });
  const crawl = (q, a, sp, k, life, dmg) => W.eshots.push({ k, q, a, sp, x: 0, y: -99, w: 12, h: 12, vx: 0, vy: 0, life, dmg });
  const ACTS = [
    { id: 'crash', w: 1.4, must: b => (b.since || 0) >= 2, run(b, t) {   // 주인공이 있는 별로 곤두박질 → 박혀서 어질어질
      if (t === 1) { b.tq = home(b); b.warn = 50; sfx.guard(); b.since = 0; } const q = b.tq; if (t < 42) { const X = cx(P()) - q.x, Y = cy(P()) - q.y; b.ak = Math.atan2(X, -Y); b.mk = q; go(b, 224, 96, .1); return; } if (t < 54) return; if (t === 54) { b.sx0 = cx(b); b.sy0 = cy(b); sfx.dash(); b.fast = true; } const u = Math.min(1, (t - 54) / 13), X = q.x + Math.sin(b.ak) * (q.r + 14), Y = q.y - Math.cos(b.ak) * (q.r + 14); b.x = b.sx0 + (X - b.sx0) * u * u - b.w / 2; b.y = b.sy0 + (Y - b.sy0) * u * u - b.h / 2; if (Math.hypot(cx(P()) - cx(b), cy(P()) - cy(b)) < 26) hurtPlayer(13, cx(b));
      if (u >= 1) { b.fast = false; b.mk = null; b.stq = q; b.dizzy = b.phase === 1 ? 170 : 145; sfx.boom(); Cam.shake(6, 14); FX.burst(X, Y, '#ffe08a', 18, 3); const L = Math.round(Math.PI * q.r / 2.1); for (const d of [-1, 1]) crawl(q, b.ak + d * .5, d * 2.1, 'pwave', L, 9); dropBits(X, Y, 1); return true; } } },
    { id: 'beam', w: 2.4, must: b => !b.bSeen, run(b, t) {   // 등대처럼 도는 빛줄기: 별이 막아 준다
      go(b, 224, 104, .1); if (t === 1) { b.bSeen = true; b.tele = 50; b.bd = Math.random() < .5 ? 1 : -1; b.ba = Math.atan2(cy(P()) - 104, cx(P()) - 224) - b.bd * 1.5; sfx.void(); toast('별 뒤에 숨어요!', 1500); } b.bon = t > 50 ? 2 : 1; if (t > 50) { b.ba += b.bd * (b.phase === 1 ? .024 : .03); if (t % 26 === 0) sfx.beam ? sfx.beam() : 0; const n = b.phase, A = Math.atan2(cy(P()) - cy(b), cx(P()) - cx(b)); for (let i = 0; i < n; i++) if (Math.abs(wrap(A - b.ba - i * Math.PI)) < .1 && !hid(cx(b), cy(b), cx(P()), cy(P()))) hurtPlayer(11, cx(b)); } if (t > (b.phase === 1 ? 300 : 210)) { b.bon = 0; return true; } } },
    { id: 'comet', w: 2.6, run(b, t) {   // 별똥별: 점선이 보이면 비켜서거나 별 뒤로
      go(b, 224 + Math.sin(t * .03) * 50, 100); const n = b.phase === 1 ? 3 : 5; if (t === 1) b.tele = 24; if (t >= 20 && (t - 20) % 34 === 0 && (t - 20) / 34 < n) { const a = -Math.PI / 2 + rnd(-1.25, 1.25), X = cx(P()), Y = cy(P()); W.eshots.push({ k: 'comet', w: 16, h: 16, x: X + Math.cos(a) * 300 - 8, y: Y + Math.sin(a) * 300 - 8, tx: X, ty: Y, ca: a + Math.PI, vx: 0, vy: 0, hold: 46, life: 170, dmg: 0 }); sfx.feather(); } return t > 70 + n * 34; } },
    { id: 'seeds', w: 2.2, run(b, t) {   // 별 둘레를 도는 불씨: 뛰어넘기
      go(b, 224, 102); if (t === 1) { b.tele = 30; b.tq = home(b); } if (t === 32) { const q = b.tq, a = Math.atan2(cx(P()) - q.x, q.y - cy(P())), n = b.phase; crawl(q, a + Math.PI, 1.15, 'pseed', 300, 8); if (n > 1) crawl(q, a + Math.PI * .7, -1.15, 'pseed', 300, 8); sfx.fire(); } return t > (b.phase === 1 ? 150 : 170); } },
    { id: 'nova', w: 2.6, p2: true, must: b => !b.nSeen, run(b, t) {   // 온 하늘이 번쩍: 별 그림자 속으로
      go(b, 224, 104, .1); if (t === 1) { b.nSeen = true; b.tele = 96; sfx.void(); toast('초록 그림자 속으로!', 1500); } b.nv = Math.min(1, t / 96); if (t === 97) { sfx.boom(); Cam.shake(6, 18); } if (t > 96 && t < 112 && !hid(cx(b), cy(b), cx(P()), cy(P()))) hurtPlayer(13, cx(b)); if (t > 124) { b.nv = 0; return true; } } }
  ];
  return b => {
    if (!b.init) { b.init = true; b.cap = 16; b.idle = 60; b.since = 0; b.x = 224 - b.w / 2; b.y = 40; } b.vy = 0; const id = b.act && b.act.id; if (id !== 'crash') { b.mk = null; b.fast = false; } if (id !== 'beam') b.bon = 0; if (id !== 'nova') b.nv = 0; const p = P();
    if (b.t === 16) toast('왕이 별에 박히면 돌아가서 때려요!', 2600);
    if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('별들이 움직이기 시작해요!'); sfx.boom(); Cam.shake(5, 14); }
    b.orbT = Math.min(1, (b.orbT || 0) + (b.phase === 2 ? .004 : 0)); if (b.phase === 2) { b.oA = (b.oA || 0) + .006 * b.orbT; W.planets.forEach((q, i) => { const X = q.x0 + Math.sin(b.oA * 2 + i * 2.1) * 26 * b.orbT, Y = q.y0 + Math.cos(b.oA * 2 + i * 2.1) * 14 * b.orbT - 6 * b.orbT, dx = X - q.x, dy = Y - q.y; q.x = X; q.y = Y; if (p.pl === q) { p.x += dx; p.y += dy; } if (b.dizzy > 0 && b.stq === q) { b.x += dx; b.y += dy; } }); }
    for (const s of W.eshots) {
      if (s.k === 'pwave' || s.k === 'pseed') { s.a += s.sp / s.q.r; put(s, s.q, s.a, 6); }
      if (s.k === 'comet') { if (s.hold > 0) { if (--s.hold === 0) { s.vx = Math.cos(s.ca) * 6.4; s.vy = Math.sin(s.ca) * 6.4; s.dmg = 10; sfx.slide(); } } else { const q = W.planets.find(q => Math.hypot(cx(s) - q.x, cy(s) - q.y) < q.r + 4); if (q) { s.life = 0; sfx.stone(); FX.burst(cx(s), cy(s), '#ffb04a', 14, 2.6); Cam.shake(2, 6); } } }
    }
    if (b.dizzy > 0) { b.dizzy--; if (b.stq) { const q = b.stq; b.rot = b.ak; put(b, q, b.ak, 14 + (b.dizzy < 20 ? (20 - b.dizzy) * 1.4 : 0)); } if (!b.dizzy) { b.act = null; b.stq = null; b.rot = 0; } return; }
    b.rot = 0; b.face = Math.sign(cx(p) - cx(b)) || 1; if (!b.act) go(b, 224 + Math.sin(b.t * .02) * 60, 102 + Math.sin(b.t * .043) * 8, .05); const a0 = b.act; bossBrain(b, ACTS, [48, 30]); if (a0 && !b.act && a0.id !== 'crash') b.since++;
  };
}
export function drawStarking(g, b, t, calmFace, W) {
  const X = b.x + b.w / 2, Y = b.y + b.h / 2, mad = b.phase === 2 && !b.calm, diz = b.dizzy > 0, PL = W && W.planets || [];
  if (b.mk) { const q = b.mk; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 2.4; const x = q.x + Math.sin(b.ak) * q.r, y = q.y - Math.cos(b.ak) * q.r; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(X, Y); g.lineTo(x, y); g.stroke(); g.setLineDash([]); g.lineWidth = 4; g.beginPath(); g.arc(q.x, q.y, q.r + 3, b.ak - Math.PI / 2 - .7, b.ak - Math.PI / 2 + .7); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 13 + Math.sin(t * .3) * 2, 0, TAU); g.stroke(); }
  const cone = q => { const dx = q.x - X, dy = q.y - Y, D = Math.hypot(dx, dy), a = Math.atan2(dy, dx), k = Math.asin(Math.min(.98, q.r / D)), L = Math.sqrt(Math.max(1, D * D - q.r * q.r)); return [a, k, L]; };
  if (b.nv > 0) { for (const q of PL) { const [a, k, L] = cone(q); g.fillStyle = 'rgba(120,255,220,.3)'; g.beginPath(); g.moveTo(X + Math.cos(a - k) * L, Y + Math.sin(a - k) * L); g.lineTo(X + Math.cos(a - k) * 520, Y + Math.sin(a - k) * 520); g.lineTo(X + Math.cos(a + k) * 520, Y + Math.sin(a + k) * 520); g.lineTo(X + Math.cos(a + k) * L, Y + Math.sin(a + k) * L); g.fill(); } if (b.nv < 1) { g.strokeStyle = 'rgba(255,230,150,.8)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const u = (t * .03 + i / 3) % 1; g.beginPath(); g.arc(X, Y, 90 * (1 - u) + 10, 0, TAU); g.stroke(); } } else { g.save(); g.beginPath(); g.rect(-60, -60, 580, 420); for (const q of PL) { const [a, k, L] = cone(q); g.moveTo(X + Math.cos(a - k) * L, Y + Math.sin(a - k) * L); g.lineTo(X + Math.cos(a - k) * 520, Y + Math.sin(a - k) * 520); g.lineTo(X + Math.cos(a + k) * 520, Y + Math.sin(a + k) * 520); g.lineTo(X + Math.cos(a + k) * L, Y + Math.sin(a + k) * L); g.closePath(); } g.clip('evenodd'); g.fillStyle = 'rgba(255,244,190,.62)'; g.fillRect(-60, -60, 580, 420); g.restore(); } }
  if (b.bon) for (let i = 0; i < (b.phase || 1); i++) { const A = b.ba + i * Math.PI, ray = a => { let L = 440; for (const q of PL) { const dx = q.x - X, dy = q.y - Y, u = dx * Math.cos(a) + dy * Math.sin(a), h = Math.abs(dy * Math.cos(a) - dx * Math.sin(a)); if (u > 0 && h < q.r) L = Math.min(L, u - Math.sqrt(q.r * q.r - h * h)); } return L; }, w = b.bon > 1 ? .1 : .02; for (const [c, k] of b.bon > 1 ? [['rgba(255,220,110,.45)', 1], ['rgba(255,250,215,.85)', .5]] : [['rgba(255,150,90,.55)', 1]]) { g.fillStyle = c; g.beginPath(); g.moveTo(X, Y); for (let j = -5; j <= 5; j++) { const a = A + w * k * j / 5, L = ray(a); g.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); } g.closePath(); g.fill(); } }
  if (!b.calm && body(g, 'star', b, t)) return; g.save(); g.translate(X, Y); if (b.rot) g.rotate(b.rot); if (b.fast) g.rotate(t * .4); else if (!diz) g.rotate(Math.sin(t * .04) * .07); if (diz) g.scale(1.12, .86); const s = b.calm ? 24 : 23 + (b.tele > 0 ? Math.sin(t * .5) * 1.4 : 0);
  const L = g.createRadialGradient(0, 0, 8, 0, 0, 58); L.addColorStop(0, b.calm ? 'rgba(255,236,150,.8)' : mad ? 'rgba(255,130,80,.6)' : 'rgba(150,130,255,.45)'); L.addColorStop(1, 'rgba(120,90,220,0)'); g.fillStyle = L; g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.fill();
  g.lineJoin = g.lineCap = 'round'; g.fillStyle = b.calm ? '#ff7a9a' : '#5a2a6a'; g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.moveTo(-13, 2); g.quadraticCurveTo(-30, 18 + Math.sin(t * .1) * 3, -25, 34); g.lineTo(-13, 28); g.lineTo(0, 35 + Math.sin(t * .12) * 2); g.lineTo(13, 28); g.lineTo(25, 34); g.quadraticCurveTo(30, 18 - Math.sin(t * .1) * 3, 13, 2); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = OL; g.lineWidth = 12; star5Path(g, 0, 0, s, 0); g.stroke(); const G = g.createLinearGradient(0, -s, 0, s); G.addColorStop(0, b.calm ? '#fff6c0' : mad ? '#ffb070' : '#b8aef0'); G.addColorStop(1, b.calm ? '#ffc23a' : mad ? '#a83a4a' : '#5a4aa0'); g.fillStyle = G; g.strokeStyle = G; g.lineWidth = 7.6; star5Path(g, 0, 0, s, 0); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-7, -11, 3, 5, .5, 0, TAU); g.fill();
  if (!b.calm) { g.strokeStyle = mad ? '#ffe08a' : 'rgba(30,16,60,.6)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(14, -6); g.lineTo(9, -10); g.lineTo(11, -15); g.moveTo(-13, 10); g.lineTo(-9, 13); g.lineTo(-11, 18); g.stroke(); }
  if (b.calm) calmFace(g, 0, 1, 8, 4.2, t, 11); else if (diz) { g.strokeStyle = OL; g.lineWidth = 2.2; for (const d of [-1, 1]) { g.beginPath(); for (let a = 0; a < 9; a++) g.lineTo(d * 7.4 + Math.cos(a + t * .2) * a * .42, Math.sin(a + t * .2) * a * .42); g.stroke(); } g.beginPath(); g.arc(0, 11, 3, 0, TAU); g.stroke(); } else { for (const d of [-1, 1]) { ell(g, d * 7.4, 0, 4.8, 5.4, '#ffffff', '#ffffff', OL); g.fillStyle = b.tele > 0 || b.warn > 0 ? '#ff4a3a' : '#3a1a6a'; g.beginPath(); g.arc(d * 7.4 + (b.face || 1) * 1.3, .8, 2.7, 0, TAU); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.2; g.beginPath(); g.moveTo(d * 13, -7.6); g.lineTo(d * 3.6, -4.6); g.stroke(); } g.lineWidth = 1.9; g.beginPath(); g.arc(0, 12.6, 3.4, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  g.fillStyle = b.calm ? '#ffe066' : '#c8a04a'; g.strokeStyle = OL; g.lineWidth = 1.9; g.beginPath(); g.moveTo(-10, -20); g.lineTo(-12, -34); g.lineTo(-5, -27); g.lineTo(0, -37); g.lineTo(5, -27); g.lineTo(12, -34); g.lineTo(10, -20); g.quadraticCurveTo(0, -24, -10, -20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = b.calm ? '#ff7a9a' : '#7ae0ff'; g.beginPath(); g.arc(0, -26, 2.4, 0, TAU); g.fill(); g.stroke(); g.restore();
}
export function drawStarShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'pwave' || s.k === 'pseed') { g.save(); g.translate(X, Y); g.rotate(s.a); const f = t % 6 < 3 ? 1 : .85; if (s.k === 'pwave') { for (const [c, k] of [['#ff8a4a', 1], ['#fff0b0', .6]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-9 * k, 7); g.quadraticCurveTo(0, -20 * k * f, 9 * k, 7); g.fill(); } } else { g.fillStyle = 'rgba(255,120,80,.35)'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.rotate(t * .16 * Math.sign(s.sp)); g.fillStyle = '#ff9a4a'; g.strokeStyle = OL; g.lineWidth = 1.6; g.lineJoin = 'round'; star5Path(g, 0, 0, 7.6, 0); g.fill(); g.stroke(); } g.restore(); return true; }
  if (s.k === 'comet') { if (s.hold > 0) { g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 2; g.setLineDash([7, 7]); g.lineDashOffset = -t * 2; g.beginPath(); g.moveTo(X, Y); g.lineTo(s.tx + Math.cos(s.ca) * 60, s.ty + Math.sin(s.ca) * 60); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(s.tx, s.ty, 11, 0, TAU); g.stroke(); return true; } const c = Math.cos(s.ca), n = Math.sin(s.ca), G = g.createLinearGradient(X, Y, X - c * 54, Y - n * 54); G.addColorStop(0, 'rgba(255,200,90,.95)'); G.addColorStop(1, 'rgba(255,110,70,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(X - n * 8, Y + c * 8); g.lineTo(X - c * 56, Y - n * 56); g.lineTo(X + n * 8, Y - c * 8); g.fill(); g.fillStyle = '#ffe58a'; g.strokeStyle = OL; g.lineWidth = 1.7; g.lineJoin = 'round'; star5Path(g, X, Y, 10, t * .2); g.fill(); g.stroke(); return true; }
  return false;
}

/* ---------- 구역 ---------- */
const { flat, hill, vault, towers, attic, battle, box, secret, star, end } = S, cry = (id, x, y) => ({ t: 'crystal', id, x, y });
const LT = { g: .55 }, HV = { g: 1.6 };
/** 별 바다: Q = [x, 줄, 반지름, {g·sp·orb}, 달팽이 수] */
export const space = (w, Q, o = {}) => ({ w: w + 8, open: true, p: [['rect', 4, 14, 4 + w, 17, '.']], e: [{ t: 'space', x: 4, x1: 4 + w }, ...(o.s ? [{ t: 'sign', x: -2, y: 8.6, s: o.s }] : []), ...Q.map(([x, y, r, m]) => ({ t: 'planet', x: 4 + x, y, r, ...m })), ...Q.flatMap(([x, y, r, m, n]) => [...Array(n || 0)].map((_, i) => ({ t: 'enemy', k: 'ringSnail', x: 4 + x + (i % 2 ? -r : r) * .9, y: y - 1 }))), ...(o.en || []).map(([k, x, y]) => ({ t: 'enemy', k, x: 4 + x, y })), ...(o.ex || []).map(q => ({ ...q, x: q.x + 4 }))], way: [[2, 13], ...Q.filter(q => !q[5]).map(([x, y]) => [4 + x, y, 'star']), [w + 6, 13]] });
export const STAGE45 = {
  '4-5': { id: '4-5', name: '별들의 무덤', crystals: 5, areas: {
    main: area3('starfield', 'star45', '별들의 무덤', [
      flat(12, ['starSnail']), space(17, [[8, 10, 3]], { s: '작은 별 둘레를 걸어요!' }), battle(['starSnail', 'dimStar'], ['tombBat', 'dimStar', 'tombBat'], ['dimStar', 'starSnail', 'dimStar']), space(36, [[7, 10, 2.8, , 1], [17, 8, 3, , 1], [28, 9, 3, { sp: [80] }]], { s: '다른 별 쪽으로 뛰면 옮겨 가요', ex: [cry(0, 17, 13.2)] }), hill([10, 6, 10], ['starSnail', 'dimStar'], 1), vault(['dimStar', 'starSnail', 'dimStar'], 'spike'),
      space(40, [[7, 9, 2.8, LT], [19, 8, 2.8, LT, 1], [31, 9, 3, LT]], { s: '하늘빛 별: 몸이 가벼워요', en: [['tombBat', 13, 5]] }), battle(['tombBat', 'dimStar', 'tombBat'], ['*dimStar', 'starSnail']), end('a2', ['beam', 'stone', 'ninja'], '능력을 골라 다음 구역으로!')
    ], { night: true }),
    a2: area3('starfield', 'star45', '무거운 별 가벼운 별', [
      flat(12, ['dimStar']), space(32, [[7, 10, 3, HV], [16, 9, 2.8, HV, 1], [26, 10, 3.2, HV]], { s: '보라 별: 몸이 무거워요. 두 번 뛰어요' }), battle(['dimStar', 'starSnail'], ['tombBat', 'dimStar', 'tombBat'], ['starSnail', 'dimStar', 'starSnail']), secret(1), towers(['dimStar', 'starSnail', 'dimStar'], { spike: true }), space(48, [[7, 9, 2.8, { orb: 1 }], [17, 8, 2.8, , 1], [27, 10, 2.8, { orb: 1, od: -1 }], [39, 8, 3, { g: .55, sp: [90, 270] }], [27, 3.6, 1.6, { g: .55 }, 0, 1]], { s: '도는 돌은 뛰어넘어요', ex: [cry(2, 27, .9)] }), attic(['dimStar', 'starSnail', 'dimStar'], 'spike'),
      space(36, [[7, 9, 2.6, LT, 1], [17, 10, 2.8, { g: 1.6, sp: [60] }], [28, 9, 2.8, , 2]], { en: [['tombBat', 12, 4], ['tombBat', 23, 4]] }), battle(['starSnail', 'dimStar', 'starSnail'], ['*tombBat', 'dimStar']), S.door('a3')
    ], { night: true }),
    a3: area3('starfield', 'star45', '왕의 별자리', [
      space(55, [[7, 9, 2.8, { sp: [0] }, 0], [17, 10, 2.8, { orb: 1 }], [28, 7, 3, LT, 1], [39, 10, 2.8, HV], [48, 8, 2.8, , 1]], { en: [['tombBat', 22, 4]] }), battle(['tombBat', 'dimStar', 'tombBat'], ['dimStar', 'starSnail', 'dimStar']), star(3, ['dimStar', 'starSnail']), box('I', 'dimStar', 3, '얼음 상자: 불로 녹여요'), space(53, [[7, 9, 2.6, { orb: 1 }, 0], [17, 8, 2.6, LT, 1], [28, 10, 3, { sp: [45, 315] }], [38, 8, 2.6, { orb: 1, od: -1 }], [48, 9, 2.8, HV]], { ex: [cry(4, 28, 14.2)] }), vault(['starSnail', 'dimStar', 'tombBat'], 'spike'),
      hill([11, 7, 4, 7, 11], ['dimStar', 'starSnail', 'dimStar'], 2), battle(['*starSnail', '*dimStar']), end('boss', ['beam', 'stone', 'ninja', 'hammer', 'cutter'], '별이 빛을 막아 줘요')
    ], { night: true }),
    boss: { w: 28, h: 17, theme: 'starfield', bgm: 'boss', spawn: [5, 5], arena: true, night: true, midY: 146, paint: [], ents: [{ t: 'space', x: -4, x1: 32 }, { t: 'boss', k: 'starking', x: 13, y: 5 }, { t: 'planet', x: 5.6, y: 8.6, r: 2.5 }, { t: 'planet', x: 21.4, y: 8.6, r: 2.5 }, { t: 'planet', x: 13.5, y: 12, r: 2 }, { t: 'food', x: 13.5, y: 15 }] }
  } }
};
