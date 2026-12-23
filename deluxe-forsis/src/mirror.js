// 거울 미로(3-6): 같은 색 거울로 순간이동 · 혼자 움직이는 거울 속 나 · 새 능력 거울(되비추기) · 보스 거울 마녀(그림자가 있는 진짜 찾기), 그리고 구역
import { newBG } from './scene.js';
import { witchArt } from './bossart.js';
import { MORE_ENEMY, SEA_ENEMY } from './sea.js';
import { S, area3, arena3, theme3, plus, HS } from './world3.js';
import { ell, eye, star5Path } from './hd.js';
const TAU = Math.PI * 2, OL = '#1e1a40';
const WC = { r: ['#ff5a7a', '#ffd0da'], b: ['#35a8ff', '#c8ecff'], g: ['#4ad07a', '#d0ffdc'], y: ['#ffc02a', '#fff0b0'], p: ['#a86aff', '#e8d4ff'] };
theme3('mirror', 'haunt', { sky: ['#1c1a4a', '#4a4a9a', '#b8c0f0'], noSun: true, far: '#3a3a80', farLit: '#5a5ab0', mid: '#32327a', midLit: '#4a4a9a', near: '#28286a', nearLit: '#3c3c8a', cloud: 'rgba(0,0,0,0)', cloudShade: 'rgba(0,0,0,0)', panel: true, dirt: '#7a80cc', dirtDk: '#24245a', pebble: '#5a5cae', pebbleLit: '#c8d0ff', grass: '#f0f4ff', grassLit: '#ffffff', grassDk: '#a8b0e8' });
let CT = null;
const shard = (g, x, y, r, a, c = '#c8ecff') => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -r); g.lineTo(r * .55, -r * .1); g.lineTo(r * .1, r); g.lineTo(-r * .6, r * .15); g.closePath(); const G = g.createLinearGradient(-r, -r, r, r); G.addColorStop(0, '#ffffff'); G.addColorStop(.5, c); G.addColorStop(1, '#6a8ae0'); g.fillStyle = G; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke(); g.restore(); };
/** 손거울 */
export function handMirror(g, x, y, r, a, t = 0, hot = false) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = r * .18; g.fillStyle = '#ffcc4a'; g.beginPath(); g.roundRect(-r * .16, r * .8, r * .32, r * 1.05, r * .14); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); const G = g.createLinearGradient(-r, -r, r, r); G.addColorStop(0, '#ffffff'); G.addColorStop(.45, hot ? '#fff0a0' : '#a8dcff'); G.addColorStop(1, '#5a78e0'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r * .74, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = r * .16; const u = (t * .03 % 1) * 1.2 - .6; g.beginPath(); g.moveTo(r * (u - .2), r * .4); g.lineTo(r * (u + .2), -r * .4); g.stroke(); g.restore();
}
export function mirrorProps(C) {
  CT = C; const { W, T, cx, cy, sfx, FX, Cam, overlap } = C, P = () => C.P();
  return {
    reset() { W.warps = []; W.glass = []; W.wn = 0; W.wlock = null; const p = P(); if (p) p.mir = 0; },
    add(e, x, y) {
      if (e.t === 'warp') { const a = { x: x + 8, y, c: e.c }, b = { x: e.x1 * T + 8, y: (e.y1 === undefined ? e.y : e.y1) * T, c: e.c }; a.to = b; b.to = a; if (!e.one) a.back = true; W.warps.push(a, b); }
      else if (e.t === 'glass') W.glass.push({ x, y, w: (e.w || 4) * T, h: (e.h || 5) * T, solo: !!e.solo, t: 0 });
      else return false; return true;
    },
    update() {
      const p = P(); if (p.mir > 0) p.mir--; if (p.mirT > 0) p.mirT--; const hit = W.warps.find(q => Math.abs(cx(p) - q.x) < 9 && p.y + p.h > q.y - 34 && p.y + p.h < q.y + 4);
      if (W.wlock && (Math.abs(cx(p) - W.wlock.x) > 24 || Math.abs(p.y + p.h - W.wlock.y) > 40)) W.wlock = null; if (!hit) void 0; else if (W.wlock !== hit && p.state !== 'stone') { const q = hit.to; for (const m of [hit, q]) { FX.add({ x: m.x, y: m.y - 18, life: 16, max: 16, k: 'ring', r: 26, c: WC[m.c][1] }); FX.stars(m.x, m.y - 18, 6, WC[m.c][0]); } p.x = q.x - p.w / 2; p.y = q.y - p.h - .01; p.vx = 0; p.vy = 0; p.topY = p.y; W.wlock = q; W.wn++; p.inv = Math.max(p.inv, 14); sfx.void(); Cam.snap(p, W.map); }
      for (const q of W.glass) if (Math.abs(cx(p) - q.x - q.w / 2) < q.w * 1.5) q.t++;
    },
    drawBack(g, x, y, w, h, t) {
      if (!W.area || W.area.theme !== 'mirror' || newBG()) return; const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, '#2a2a6a'); G.addColorStop(1, '#8a92dc'); g.fillStyle = G; g.fillRect(x - 2, y - 2, w + 4, h + 4);
      const lay = (par, st, fn) => { const o = x * par; for (let i = Math.floor((x - o) / st) - 1; i < (x - o + w) / st + 1; i++) fn(i * st + o, i); };
      lay(.7, 120, (X, i) => { g.fillStyle = 'rgba(200,210,255,.16)'; g.beginPath(); g.roundRect(X + 20, 60 + HS(i, 2) * 24, 64, 180, [32, 32, 0, 0]); g.fill(); g.strokeStyle = 'rgba(230,236,255,.35)'; g.lineWidth = 3; g.stroke(); const u = ((t * .4 + i * 50) % 260) - 60; g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 12; g.beginPath(); g.moveTo(X + u, 240); g.lineTo(X + u + 70, 60); g.stroke(); g.restore(); });
      lay(.45, 170, (X, i) => { g.fillStyle = '#4a4a9e'; g.fillRect(X, y - 2, 18, h + 4); g.fillStyle = '#6a6cc4'; g.fillRect(X + 3, y - 2, 4, h + 4); g.fillStyle = '#ffd87a'; g.fillRect(X - 3, 92, 24, 5); g.fillRect(X - 3, 204, 24, 5); for (let k = 0; k < 3; k++) shard(g, X + 70 + HS(i, k) * 70, 74 + k * 34 + Math.sin(t * .02 + i + k) * 7, 6 + HS(k, i) * 5, t * .008 + k, '#a8b8ff'); });
    },
    draw(g, x, w, t) {
      for (const q of W.glass) if (q.x + q.w > x - 20 && q.x < x + w + 20) glassDraw(g, q, W, C, t);
      for (const q of W.warps) if (Math.abs(q.x - x - w / 2) < w * .7) { const c = WC[q.c], Y = q.y - 18, on = W.wlock === q; g.lineJoin = 'round'; g.fillStyle = c[0]; g.globalAlpha = .22 + .08 * Math.sin(t * .1); g.beginPath(); g.ellipse(q.x, Y, 21, 26, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.strokeStyle = OL; g.lineWidth = 2; g.fillStyle = c[0]; g.beginPath(); g.roundRect(q.x - 12, q.y - 5, 24, 5, 2); g.fill(); g.stroke(); g.beginPath(); g.ellipse(q.x, Y, 14.5, 18.5, 0, 0, TAU); g.fill(); g.stroke(); const G = g.createLinearGradient(q.x - 10, Y - 14, q.x + 10, Y + 14); G.addColorStop(0, '#ffffff'); G.addColorStop(.5, c[1]); G.addColorStop(1, c[0]); g.fillStyle = G; g.beginPath(); g.ellipse(q.x, Y, 10.5, 14.5, 0, 0, TAU); g.fill(); g.lineWidth = 1.4; g.stroke(); g.save(); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const r = ((t * .25 + i * 6) % 18); g.strokeStyle = on ? 'rgba(255,255,255,.9)' : c[0]; g.globalAlpha = r / 18; g.lineWidth = 1.7; g.beginPath(); g.ellipse(q.x, Y, r * .72, r, 0, 0, TAU); g.stroke(); } g.restore(); g.globalAlpha = 1; g.fillStyle = '#fff6d0'; g.strokeStyle = OL; g.lineWidth = 1.5; star5Path(g, q.x, Y - 19, 5.4, 0); g.fill(); g.stroke(); }
    },
    drawFront(g, x, w, t) { const p = P(); if (p && p.mir > 0) { const hot = p.mirT > 0, X = cx(p) + p.face * 15; if (hot) { g.fillStyle = 'rgba(255,240,150,.4)'; g.beginPath(); g.arc(X, cy(p) - 1, 20, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(200,236,255,.55)'; g.lineWidth = 2.4; g.beginPath(); g.arc(cx(p), cy(p), 25, p.face > 0 ? -.8 : Math.PI - .8, p.face > 0 ? .8 : Math.PI + .8); g.stroke(); handMirror(g, X, cy(p) - 2, 9.5, p.face * .12, t, hot); } }
  };
}
/** 큰 거울: 주인공이 비친다. solo 거울의 나는 가끔 혼자 움직인다 */
function glassDraw(g, q, W, C, t) {
  const { cx } = C, p = C.P(), X = q.x + q.w / 2; g.lineJoin = 'round'; g.fillStyle = '#ffcc5a'; g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.roundRect(q.x - 5, q.y - 5, q.w + 10, q.h + 5, [18, 18, 0, 0]); g.fill(); g.stroke(); g.save(); g.beginPath(); g.roundRect(q.x, q.y, q.w, q.h, [14, 14, 0, 0]); const G = g.createLinearGradient(q.x, q.y, q.x + q.w, q.y + q.h); G.addColorStop(0, '#cfe4ff'); G.addColorStop(.5, '#7a90dc'); G.addColorStop(1, '#4a55b0'); g.fillStyle = G; g.fill(); g.clip();
  if (p && C.drawHero && Math.abs(cx(p) - X) < q.w * 2) {
    const odd = q.solo && q.t > 50, k = odd ? (q.t - 50) % 420 : 0, still = { ...p, vx: 0, vy: 0, on: true, state: 'normal', crouch: false, sqx: 1, sqy: 1, h: 14, abT: 0, y: q.y + q.h - 24 };
    let o; if (!odd) o = { ...p, face: -p.face, y: p.y - 21, x: X - p.w / 2 + (cx(p) - X) * .72 }; else { const wx = X - p.w / 2 + Math.sin(k * .015) * q.w * .24, go = k < 210; o = { ...still, x: wx, vx: go ? Math.cos(k * .015) * 1.6 : 0, face: go ? Math.sign(Math.cos(k * .015)) || 1 : Math.sign(cx(p) - X) || 1, y: still.y - (k > 260 && k < 300 ? Math.sin((k - 260) / 40 * Math.PI) * 14 : 0), anim: t * .3 }; }
    C.drawHero(o); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = odd ? 'rgba(50,30,110,.52)' : 'rgba(150,180,255,.32)'; g.fillRect(q.x, q.y, q.w, q.h); if (odd && k > 210 && k < 330) { g.fillStyle = '#ffffff'; g.font = '700 9px sans-serif'; const ex = cx(o); g.fillStyle = 'rgba(255,255,255,.95)'; star5Path(g, ex + 9, o.y - 9, 3.6 + Math.sin(t * .3), t * .05); g.fill(); }
  }
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 7; g.beginPath(); g.moveTo(q.x + 4, q.y + q.h * .55); g.lineTo(q.x + q.w * .5, q.y - 4); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.moveTo(q.x + 12, q.y + q.h * .62); g.lineTo(q.x + q.w * .62, q.y - 2); g.stroke(); g.restore();
}

/* ---------- 능력: 거울. 톡 = 빛 조각, 꾹 = 거울을 들고 날아오는 공격을 되비춘다 ---------- */
export const glint = () => { const p = CT.P(); p.state = 'ability'; p.abT = 0; CT.shot({ k: 'glint', x: CT.cx(p) + p.face * 12 - 6, y: CT.cy(p) - 7, w: 13, h: 12, vx: p.face * 5, vy: 0, life: 26, dmg: 14, breaks: [4, 8] }); CT.sfx.ice ? CT.sfx.ice() : CT.sfx.capture(); };
export function mirHold() { const p = CT.P(); if (CT.Input.held.b) { if (p.abT > 7) { p.mir = 3; if (p.abT === 8) CT.sfx.guard(); } if (p.on) p.vx *= .84; return !p.on; } if (p.abT > 9) p.state = 'normal'; return true; }
/** 날아온 것이 거울에 닿았으면 되비춘다 */
export function mirCatch(s) {
  const { W, P: PP, cx, cy, sfx, FX, Cam, overlap, shot } = CT, p = PP(); if (!(p.mir > 0) || s.stay || s.vx === undefined || !(s.dmg > 0) || !overlap(s, { x: p.face > 0 ? p.x + 4 : p.x - 20, y: p.y - 12, w: p.w + 16, h: 36 })) return false;
  s.life = 0; p.mirT = 14; sfx.guard(); Cam.shake(1.5, 6); FX.stars(cx(s), cy(s), 7, '#fff0a0'); FX.text(cx(p), p.y - 10, '되비추기!', '#fff0a0'); const X = cx(p) + p.face * 16, Y = cy(p) - 2, L = [...W.enemies.filter(e => !e.dead), ...(W.boss && !W.boss.dead && !(W.boss.under > 0) ? [W.boss] : [])].map(e => [Math.hypot(cx(e) - X, cy(e) - Y), e]).filter(q => q[0] < 330).sort((a, b) => a[0] - b[0])[0]; let vx = p.face * 6, vy = 0; if (L) { vx = (cx(L[1]) - X) / L[0] * 6; vy = (cy(L[1]) - Y) / L[0] * 6; }
  shot({ k: 'glint', big: 1, x: X - 9, y: Y - 9, w: 18, h: 18, vx, vy, life: 70, dmg: 30, breaks: [4, 8] }); return true;
}
export const drawGlint = (g, s, X, Y, t) => { const a = Math.atan2(s.vy, s.vx), r = s.big ? 11 : 7; g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = s.big ? 'rgba(255,240,150,.4)' : 'rgba(180,230,255,.4)'; g.beginPath(); g.moveTo(r, 0); g.lineTo(-r * 3.4, -r * .7); g.lineTo(-r * 3.4, r * .7); g.fill(); g.restore(); shard(g, X, Y, r, a + Math.PI / 2 + Math.sin(t * .4) * .2, s.big ? '#fff0a0' : '#c8ecff'); };

/* ---------- 적 ---------- */
Object.assign(SEA_ENEMY, {
  mirKnight: { name: '유령 거울', hp: 16, ab: 'mirror', w: 14, h: 18, ai: 'walk', sp: .45, col: '#a8dcff' },
  glassBud: { name: '수정 민달팽이', hp: 18, ab: 'mirror', w: 14, h: 19, ai: 'spit', shot: 'gshard', col: '#c8b0ff' },
  cardHop: { name: '저주받은 검', hp: 14, ab: 'cutter', w: 14, h: 18, ai: 'hop', col: '#ff6a8a' }
});
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'mirKnight') { const s = Math.sin(t * .24) * 2.2; g.save(); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.3; for (const d of [-1, 1]) ell(g, d * 3 + s * d, -1.6, 2.8, 1.9, '#5a4ab0', '#8a7ae0', OL); g.fillStyle = '#b8a0ff'; g.beginPath(); g.moveTo(-3.4, -11); g.lineTo(3.4, -11); g.lineTo(6.4, -2.6); g.lineTo(-6.4, -2.6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(-5.6, -5, 11.2, 1.6); ell(g, 0, -14, 5.4, 5, '#fff0e4', '#ffffff', OL); g.fillStyle = '#6a5ad0'; g.beginPath(); g.arc(0, -15.4, 5.6, Math.PI, 0); g.quadraticCurveTo(2, -16, -5.6, -15.4); g.fill(); g.stroke(); eye(g, 1.4, -13.4, 1.5, 1, .5); eye(g, 4, -13.4, 1.4, 1, .5); handMirror(g, 8, -9 + s * .3, 4.6, .2, t); g.restore(); return true; }
  if (e.k === 'glassBud') { const wind = e.t % 170 > 138, s = wind ? Math.sin(t * 1.8) : Math.sin(t * .08); g.save(); g.translate(wind ? s : 0, 0); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = OL; g.lineWidth = 4.4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-3, -5, 0, -9); g.stroke(); g.strokeStyle = '#7ad0c0'; g.lineWidth = 2.2; g.stroke(); for (const d of [-1, 1]) shard(g, d * 5, -2.4, 4.6, d * 1.1, '#a8f0d8'); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + s * .06; shard(g, Math.cos(a) * 5.6, -13 + Math.sin(a) * 5.6, wind ? 6 : 5, a + Math.PI / 2, i % 2 ? '#e0c8ff' : '#c8d8ff'); } ell(g, 0, -13, 4.4, 4.2, '#fff0b0', '#ffffff', OL); eye(g, .4, -13.4, 1.4, 1, wind ? 1 : .6); eye(g, 2.8, -13.4, 1.3, 1, wind ? 1 : .6); g.restore(); return true; }
  if (e.k === 'cardHop') { const up = !e.on; g.save(); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.3; for (const d of [-1, 1]) ell(g, d * 3.4, up ? 0 : -1.4, 2.6, 1.8, '#3a3470', '#6a60b0', OL); g.translate(0, -2); g.rotate(up ? .12 : Math.sin(t * .1) * .04); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-6.6, -17, 13.2, 17, 2.4); g.fill(); g.stroke(); g.strokeStyle = '#ff6a8a'; g.lineWidth = 1; g.strokeRect(-4.8, -15.2, 9.6, 13.4); g.fillStyle = '#ff4a6a'; star5Path(g, 0, -5, 3.4, 0); g.fill(); g.strokeStyle = OL; eye(g, -.6, -11, 1.5, 1, .9); eye(g, 2.8, -11, 1.4, 1, .9); g.restore(); return true; }
  return false;
});

/* ---------- 보스: 거울 마녀. 여러 모습 가운데 발밑에 그림자가 있는 것이 진짜 ---------- */
export function witchBoss(C, H) {
  const { W, cx, cy, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer, overlap } = C, P = () => C.P(), FY = 224, MX = [56, 152, 296, 392], HOV = 190, to = (b, x, y, k = .06) => { b.x += (x - b.w / 2 - b.x) * k; b.y += (y - b.h / 2 - b.y) * k; };
  const bolt = (x, y, v, d = 0) => { const a = Math.atan2(cy(P()) - y, cx(P()) - x) + d; W.eshots.push({ k: 'mstar', x: x - 7, y: y - 7, w: 14, h: 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 190, dmg: 9 }); };
  const segD = (px, py, [a, b], [c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2, u = clamp(((px - a) * (c - a) + (py - b) * (d - b)) / l, 0, 1); return Math.hypot(px - a - u * (c - a), py - b - u * (d - b)); };
  const ACTS = [
    { id: 'hide', w: 3.4, must: b => !b.count || b.last3 >= 3, run(b, t) {   // 거울 속에 숨어 여러 모습으로 나온다
      if (t === 1) { b.last3 = 0; b.tele = 30; sfx.void(); } if (t < 30) return to(b, cx(b), 150), undefined; if (t === 30) { FX.stars(cx(b), cy(b), 14, '#e8d4ff'); b.under = 24; } if (t < 54) { b.under = 2; return; }
      if (t === 54) { const n = b.phase === 1 ? 3 : 4, px = cx(P()), sl = [...MX].sort(() => rnd(-1, 1)).slice(0, n), far = sl.filter(x => Math.abs(x - px) > 50), real = far[Math.floor(rnd(0, far.length - .01))] || sl[0]; b.cps = sl.map(x => ({ x, y: HOV, real: x === real, br: 0 })); b.x = real - b.w / 2; b.y = HOV - b.h / 2; b.under = 0; b.hp0 = b.hp; sfx.heal(); for (const x of sl) FX.stars(x, HOV, 8, '#c8ecff'); if (!b.told2) { b.told2 = true; toast('진짜만 발밑에 그림자가 있어요!', 2600); } return; }
      const Y = HOV + Math.sin(t * .06) * 4; b.y = Y - b.h / 2; for (const q of b.cps) { q.y = Y; if (q.br > 0) q.br++; else if (!q.real) { const u = W.shots.find(s => s.dmg > 0 && s.life > 0 && overlap(s, { x: q.x - 15, y: q.y - 20, w: 30, h: 42 })); if (u) { q.br = 1; sfx.ice ? sfx.ice() : sfx.guard(); FX.burst(q.x, q.y, '#c8ecff', 14, 2.6); FX.text(q.x, q.y - 26, '가짜!', '#c8ecff'); for (const d of [-.4, 0, .4]) bolt(q.x, q.y, 1.9, d); } } } b.cps = b.cps.filter(q => q.br < 3);
      if (b.hp < b.hp0) { b.cps = null; b.dizzy = 140; b.act = null; Cam.shake(5, 13); sfx.boom(); FX.text(cx(b), b.y - 12, '찾았다!', '#ffe066'); FX.burst(cx(b), cy(b), '#e8d4ff', 22, 3); dropBits(cx(b), b.y, 2); return; }
      const s = (t - 54) % 120; if (s === 84) { b.tele = 26; sfx.capture(); } if (s === 112) { for (const q of b.cps) bolt(q.x, q.y - 6, 2.1); sfx.spit(); } if (t > 54 + (b.phase === 1 ? 360 : 300)) { b.cps = null; return true; } } },
    { id: 'bolts', w: 2.6, run(b, t) {   // 별 쏘기 (거울로 되비출 수 있다)
      if (t === 1) b.tx = clamp(cx(P()) + (cx(P()) < 224 ? 150 : -150), 60, 388); to(b, b.tx, 160 + Math.sin(t * .05) * 10); const n = b.phase === 1 ? 3 : 4; for (let i = 0; i < n; i++) { if (t === 16 + i * 38) b.tele = 18; if (t === 34 + i * 38) { for (const d of b.phase === 1 ? [0] : [-.2, .2]) bolt(cx(b), cy(b) - 6, 2.7, d); sfx.spit(); } } return t > 50 + n * 38; } },
    { id: 'dive', w: 2.8, run(b, t) {   // 거울에서 거울로 휙
      const L = 78, n = b.phase === 1 ? 2 : 3, i = Math.floor((t - 1) / L), u = (t - 1) % L; if (i >= n) { b.lockFace = false; b.under = 0; b.gate = null; return true; } if (u === 0) { b.under = 3; FX.stars(cx(b), cy(b), 10, '#e8d4ff'); sfx.void(); b.dir = cx(P()) < 224 ? -1 : 1; if (i % 2) b.dir *= -1; b.gy = i % 3 === 1 ? 170 : 200; b.gate = { x: b.dir > 0 ? 26 : 422, y: b.gy }; b.x = b.gate.x - b.w / 2; b.y = b.gy - b.h / 2; } b.lockFace = true; b.face = b.dir; if (u < 36) { b.under = 3; if (u === 12) sfx.guard(); return; } b.under = 0; if (u === 36) sfx.dash(); b.fast = true; b.x += b.dir * 10.2; b.y = b.gy - b.h / 2; if (u % 2 === 0) FX.add({ x: cx(b) - b.dir * 18, y: cy(b) + rnd(-12, 12), vx: 0, life: 20, max: 20, r: 2, c: '#e8d4ff', k: 'star' }); if (b.x < 14 || b.x > 434 - b.w) { b.x = clamp(b.x, 14, 434 - b.w); b.fast = false; } } },
    { id: 'rain', w: 2.2, run(b, t) {   // 유리 조각 비
      to(b, 224 + Math.sin(t * .02) * 90, 128); if (t === 1) { b.tele = 40; sfx.guard(); } const s = b.phase === 1 ? 18 : 12, n = b.phase === 1 ? 7 : 11; if (t >= 30 && (t - 30) % s === 0 && (t - 30) / s < n) { const i = (t - 30) / s, X = i % 2 ? rnd(30, 418) : clamp(cx(P()) + rnd(-14, 14), 28, 420); W.eshots.push({ k: 'gfall', x: X - 6, y: 60, w: 12, h: 18, vx: 0, vy: 0, mk: X, hold: 30, life: 200, dmg: 9 }); } return t > 90 + n * s; } },
    { id: 'ray', w: 2.8, p2: true, must: b => !b.rSeen, run(b, t) {   // 거울 사이로 꺾이는 빛줄기
      to(b, 224, 122, .08); if (t === 1) { b.rSeen = true; b.tele = 40; sfx.guard(); } const k = Math.floor((t - 20) / 100), u = (t - 20) % 100; if (t < 20) return; if (k > 1) { b.ray = null; return true; } if (u === 0) { const px = clamp(cx(P()), 60, 388); b.ray = { on: false, p: [[cx(b), cy(b)], [k ? 420 : 28, 150], [px, 222], [k ? 28 : 420, 120], [k ? 150 : 298, 222]] }; sfx.guard(); } if (u === 52) { b.ray.on = true; sfx.beam(); Cam.shake(2, 16); } if (b.ray && b.ray.on) for (let i = 0; i < 4; i++) if (segD(cx(P()), cy(P()), b.ray.p[i], b.ray.p[i + 1]) < 11) { hurtPlayer(12, cx(P()) - P().face); break; } if (u === 84) b.ray = null; } }
  ];
  return b => {
    if (b.cps === undefined) { b.cps = null; b.cap = 18; b.last3 = 0; b.x = 300; b.y = 150; b.idle = 50; } b.vy = 0; b.fast = false; const id = b.act && b.act.id; if (id !== 'hide') b.cps = null; if (id !== 'ray') b.ray = null; if (id !== 'dive') b.gate = null; if (id !== 'dive' && id !== 'hide') b.under = 0;
    for (const s of W.eshots) { if (s.k === 'gfall') { if (s.hold > 0) s.hold--; else s.vy += .22; if (s.y + s.h > FY) { s.life = 0; FX.burst(cx(s), FY - 4, '#c8ecff', 8, 2); sfx.capture(); if (rnd(0, 1) < .3) dropBits(cx(s), FY - 12, 1); } } if (s.k === 'mstar') { s.rot = (s.rot || 0) + .14; if (s.y > FY) s.life = 0; } }
    if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('거울이 더 많아졌어요!'); sfx.boom(); }
    if (b.dizzy > 0) { b.dizzy--; b.lockFace = true; b.under = 0; b.y += (FY - b.h - b.y) * .16; if (b.dizzy === 0) { b.lockFace = false; b.act = null; b.idle = 36; } return; }
    if (!b.act) { if (!b.was) b.was = 0; to(b, clamp(cx(P()) + (cx(P()) < 224 ? 110 : -110), 50, 398), 176 + Math.sin(b.t * .06) * 7, .035); if (b.wasAct) { b.last3++; b.wasAct = false; } } else b.wasAct = true; bossBrain(b, ACTS, [54, 32]); if (b.fast) bossTouch(b, 13);
  };
}
function witch(g, X, Y, f, t, o) {
  const { mad, diz, calm, tele, calmFace, a = 1 } = o; if (!calm && witchArt(g, X, Y, f, t, o)) return; g.save(); g.globalAlpha = a; g.translate(X, Y); if (diz) g.rotate(.1 + Math.sin(t * .12) * .05); g.scale(f, 1); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = OL; g.lineWidth = 2; const s = Math.sin(t * .09) * 2, dress = mad ? ['#ff9ac0', '#a02a6a'] : ['#b8a0ff', '#4a3aa8'];
  g.fillStyle = mad ? '#ffd0dc' : '#dcd8ff'; g.beginPath(); g.moveTo(-8, -12); g.quadraticCurveTo(-20, -4, -17 + s, 13); g.quadraticCurveTo(-10, 8, -5, 6); g.lineTo(4, -8); g.closePath(); g.fill(); g.stroke();
  const G = g.createLinearGradient(0, -4, 0, 24); G.addColorStop(0, dress[0]); G.addColorStop(1, dress[1]); g.fillStyle = G; g.beginPath(); g.moveTo(-5, -4); g.lineTo(6, -4); g.quadraticCurveTo(12, 10, 16 + s * .5, 20); for (let i = 0; i < 4; i++) g.lineTo(11 - i * 8 + s * .5, i % 2 ? 20 : 25); g.lineTo(-15 + s * .5, 19); g.quadraticCurveTo(-10, 8, -5, -4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; star5Path(g, 1, 8, 4, t * .02); g.fill();
  const up = tele || calm; g.lineWidth = 6; g.beginPath(); g.moveTo(5, 1); g.lineTo(16, up ? -9 : 4 + s * .4); g.stroke(); g.strokeStyle = dress[0]; g.lineWidth = 3; g.stroke(); handMirror(g, 20, (up ? -17 : -3) + s * .4, 7.5, .25, t, up); g.strokeStyle = OL; g.lineWidth = 2;
  g.fillStyle = '#ffeadc'; g.beginPath(); g.arc(1, -13, 10.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = mad ? '#ffd0dc' : '#dcd8ff'; g.beginPath(); g.moveTo(-9.6, -11); g.quadraticCurveTo(-10, -22, 1, -23); g.quadraticCurveTo(11, -22, 11, -14); g.quadraticCurveTo(5, -19, -2, -17); g.quadraticCurveTo(-6, -15, -9.6, -11); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = mad ? '#7a1a4a' : '#352a80'; g.beginPath(); g.moveTo(-17, -20); g.quadraticCurveTo(0, -28, 18, -19); g.quadraticCurveTo(9, -22, 7, -23); g.quadraticCurveTo(4, -36, -9 - s, -43); g.quadraticCurveTo(-8, -32, -8, -23); g.quadraticCurveTo(-12, -21, -17, -20); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#ffcc4a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-7, -25); g.quadraticCurveTo(0, -27.6, 6.6, -25); g.stroke(); shard(g, -1, -27, 5, 0, '#a8dcff');
  if (calm) calmFace(g, 3, -13, 4.4, 2.9, t, 8); else if (diz) { g.strokeStyle = OL; g.lineWidth = 1.4; for (const x of [-1, 7]) { g.beginPath(); for (let i = 0; i < 10; i++) g.lineTo(x + Math.cos(i + t * .2) * i * .32, -12 + Math.sin(i + t * .2) * i * .32); g.stroke(); } } else { for (const x of [-1, 7]) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, -12, 2.7, 3.1, 0, 0, TAU); g.fill(); g.fillStyle = mad ? '#e02a5a' : '#6a3ad0'; g.beginPath(); g.arc(x + .7, -11.6, 1.8, 0, TAU); g.fill(); } g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-4, -16.4); g.lineTo(1, -14.8); g.moveTo(10, -16.4); g.lineTo(5, -14.8); g.moveTo(1, -6); g.quadraticCurveTo(4, -4.4, 7, -7); g.stroke(); }
  g.restore();
}
export function drawWitch(g, b, t, calmFace) {
  const X = b.x + b.w / 2, Y = b.y + b.h / 2, mad = b.phase === 2 && !b.calm, diz = b.dizzy > 0, o = { mad, diz, calm: b.calm, tele: b.tele > 0, calmFace }, sh = x => { g.fillStyle = 'rgba(20,14,60,.62)'; g.beginPath(); g.ellipse(x, 224.5, 20 + Math.sin(t * .1), 4.6, 0, 0, TAU); g.fill(); };
  if (b.gate) { const d = b.dir, q = b.gate; g.fillStyle = 'rgba(255,90,140,.16)'; g.fillRect(16, q.y - 20, 416, 40); g.fillStyle = '#b8a0ff'; g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.ellipse(q.x, q.y, 13, 27, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#f0e8ff'; g.beginPath(); g.ellipse(q.x, q.y, 8, 21, 0, 0, TAU); g.fill(); if (b.under) for (let i = 0; i < 3; i++) { g.fillStyle = t % 10 < 6 ? '#ff4a7a' : '#ffe0a0'; const x = q.x + d * (24 + i * 13); g.beginPath(); g.moveTo(x - d * 5, q.y - 9); g.lineTo(x + d * 6, q.y); g.lineTo(x - d * 5, q.y + 9); g.closePath(); g.fill(); g.stroke(); } }
  if (b.ray) { g.lineCap = g.lineJoin = 'round'; const L = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); b.ray.p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }; if (b.ray.on) { L(18, 'rgba(255,120,200,.35)'); L(9, '#ff8ad0'); L(4, '#ffffff'); } else { g.setLineDash([7, 6]); L(2, t % 8 < 4 ? '#ff5a8a' : '#ffc0d0'); g.setLineDash([]); } for (const [x, y] of b.ray.p.slice(1, 4)) { g.fillStyle = '#ffcc4a'; g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#d8ecff'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); } }
  if (b.cps) { for (const q of b.cps) { if (q.br) continue; if (q.real) sh(q.x); const f = Math.sign((b.face || 1) * (q.x - X) || 1); witch(g, q.x, q.y, q.real ? b.face || 1 : (q.x > 224 ? -1 : 1), t, { ...o, a: b.flash % 2 && q.real ? .5 : 1 }); void f; } return; }
  if (b.under) return; if (!b.calm) sh(X); witch(g, X, Y, b.face || -1, t, o);
}
export function drawMirrorShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'gshard') { shard(g, X, Y, 7.4, t * .2, '#e0c8ff'); return true; }
  if (s.k === 'gfall') { if (s.hold > 0) { g.strokeStyle = 'rgba(255,90,140,.5)'; g.lineWidth = 1.4; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(s.mk, 78); g.lineTo(s.mk, 222); g.stroke(); g.setLineDash([]); } g.fillStyle = 'rgba(255,70,110,.3)'; g.beginPath(); g.ellipse(s.mk, 223, 13, 3, 0, 0, TAU); g.fill(); shard(g, X + (s.hold > 0 ? Math.sin(t * 1.5) : 0), Y, 11, Math.PI, '#c8ecff'); return true; }
  if (s.k === 'mstar') { g.fillStyle = 'rgba(255,120,190,.3)'; g.beginPath(); g.arc(X, Y, 12, 0, TAU); g.fill(); g.fillStyle = '#ff9ad0'; g.strokeStyle = OL; g.lineWidth = 1.7; star5Path(g, X, Y, 9.6, s.rot || 0); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; star5Path(g, X, Y, 4.4, s.rot || 0); g.fill(); return true; }
  return false;
}

/* ---------- 구역 ---------- */
const { flat, hill, pit, spike, vault, towers, attic, ride, battle, box, star, end } = S, W1 = (x, y, x1, y1, c) => ({ t: 'warp', x, y, x1, y1, c }), sgn = s => ({ t: 'sign', x: 0, y: 8.6, s }), foe = (k, x, y = 13) => ({ t: 'enemy', k, x, y }), glass = (x, solo, w = 4, h = 5) => ({ t: 'glass', x, y: 14 - h, w, h, solo });
/** 벽 하나를 거울로 지나기 */
const gap = (ks, c = 'r', s = '거울에 들어가면 같은 색 거울로 나와요!') => ({ w: 26, p: [['rect', 12, 0, 15, 14, '#']], e: [sgn(s), W1(9, 14, 15, 14, c), ...ks.map((k, i) => foe(k, 20 + i * 3))], way: [[9, 13, 'warp'], [24, 13]] });
/** 3층 거울 집: 빨강 → 꼭대기 → 파랑 → 가운데 → 초록 → 아래 → 노랑. id 가 있으면 보라 거울 뒤에 크리스탈 */
const house = (ks, id) => ({ w: 40, p: [['rect', 8, 0, 9, 14, '#'], ['rect', 26, 0, 27, 14, '#'], ['rect', 9, 10, 26, 11, '#'], ['rect', 9, 6, 26, 7, '#'], ...(id === undefined ? [] : [['rect', 29, 7, 37, 8, '#'], ['rect', 29, 3, 30, 7, '#'], ['rect', 36, 3, 37, 7, '#'], ['rect', 29, 3, 37, 4, '#']])], e: [W1(5, 14, 9, 6, 'r'), W1(25, 6, 25, 10, 'b'), W1(9, 10, 9, 14, 'g'), W1(25, 14, 27, 14, 'y'), ...(id === undefined ? [] : [W1(16, 10, 30, 7, 'p'), { t: 'crystal', id, x: 34, y: 5.8 }]), foe(ks[0], 17, 5), foe(ks[1], 19, 9), foe(ks[2], 18, 13)], way: [[5, 13, 'warp'], [25, 5, 'warp'], ...(id === undefined ? [] : [[16, 9, 'warp'], [34, 6], [30, 6, 'warp']]), [9, 9, 'warp'], [25, 13, 'warp'], [38, 13]] });
/** 세 방의 열쇠: 색마다 다른 방으로. 같은 거울로 돌아온다 */
const rooms = ks => ({ w: 48, p: [0, 1, 2].flatMap(i => { const x = 4 + i * 13; return [['rect', x, 9, x + 11, 10, '#'], ['rect', x, 4, x + 11, 5, '#'], ['rect', x, 5, x + 1, 9, '#'], ['rect', x + 10, 5, x + 11, 9, '#']]; }), e: [sgn('거울 방마다 열쇠가 하나씩!'), { t: 'lock', x: 45 }, ...[0, 1, 2].flatMap(i => { const x = 4 + i * 13; return [W1(x + 5, 14, x + 1, 9, 'rgb'[i]), { t: 'key', x: x + 8, y: 7.8 }, foe(ks[i], x + 6, 8)]; }), foe(ks[3] || ks[0], 15)], way: [...[0, 1, 2].flatMap(i => { const x = 4 + i * 13; return [[x + 5, 13, 'warp'], [x + 8, 8], [x + 1, 8, 'warp']]; }), [46.5, 13]] });
/** 넓은 구덩이: 가운데 섬까지 거울, 섬에서 다시 거울 */
const isle = (ens = [], ex = []) => ({ w: 48, p: [['rect', 10, 14, 40, 17, '.'], ['rect', 19, 10, 31, 12, '#']], e: [W1(7, 14, 21, 10, 'b'), W1(29, 10, 43, 14, 'p'), ...ens.map(([k, x, y]) => foe(k, x, y)), ...ex], way: [[7, 13, 'warp'], [29, 9, 'warp'], [46, 13]] });
const hall = (ks, solo) => ({ w: 30, p: [], e: [glass(6, false), glass(13, solo, 5, 6), glass(21, false), ...ks.map((k, i) => foe(k, 12 + i * 7))], way: [[29, 13]] });
export const STAGE36 = {
  '3-6': { id: '3-6', name: '거울 미로', crystals: 5, areas: {
    main: area3('mirror', 'mirror', '거울 미로', [
      flat(12, ['mirKnight']), gap(['mirKnight', 'cardHop']), hall(['glassBud'], false), house(['mirKnight', 'cardHop', 'glassBud']), battle(['mirKnight', 'cardHop'], ['glassBud', 'mirKnight', 'glassBud'], ['cardHop', 'mirKnight', 'cardHop']), isle([['mirKnight', 25, 9]]), box('Z', 'mirKnight', 0, '번개 상자: 거울 빛으로 톡'), rooms(['cardHop', 'mirKnight', 'glassBud']), battle(['glassBud', 'cardHop', 'glassBud'], ['*mirKnight']), end('a2', ['mirror', 'cutter'], '거울 능력: B를 꾹 누르면 되비춰요')
    ]),
    a2: area3('mirror', 'mirror', '거꾸로 비친 방', [
      flat(12, ['cardHop']), house(['cardHop', 'glassBud', 'mirKnight'], 1), spike(16, [[2, 10, 2], [8, 8, 2], [13, 10, 2]], []), hall(['mirKnight', 'cardHop'], true), battle(['cardHop', 'cardHop'], ['mirKnight', 'glassBud', 'mirKnight'], ['glassBud', 'cardHop', 'glassBud']), isle([['cardHop', 24, 9], ['mirKnight', 27, 9]], [{ t: 'crystal', id: 2, x: 24.6, y: 5.6 }]), towers(['mirKnight', 'cardHop', 'glassBud'], { spike: true }), gap(['glassBud', 'mirKnight'], 'g', '초록은 초록끼리!'), rooms(['glassBud', 'cardHop', 'mirKnight', 'cardHop']), battle(['mirKnight', 'cardHop', 'mirKnight'], ['*cardHop', 'glassBud']), S.door('a3')
    ]),
    a3: area3('mirror', 'mirror', '마녀의 거울 복도', [
      rooms(['mirKnight', 'glassBud', 'cardHop', 'mirKnight']), isle([['glassBud', 25, 9], ['mirKnight', 27, 9]]), battle(['glassBud', 'mirKnight'], ['cardHop', 'cardHop', 'glassBud'], ['mirKnight', 'cardHop', 'mirKnight']), house(['glassBud', 'cardHop', 'mirKnight'], 3), S.secret(4), hill([10, 6, 10], ['cardHop', 'glassBud'], 1), vault(['mirKnight', 'cardHop', 'glassBud'], 'spike'), hall(['cardHop', 'glassBud'], true), battle(['cardHop', 'glassBud', 'cardHop'], ['*glassBud', 'mirKnight']), end('boss', ['mirror', 'cutter', 'sword', 'beam', 'ninja'], '진짜에게만 그림자가 있어요')
    ]),
    boss: arena3('mirror', 'witch', 20, { e: [{ t: 'warp', x: 1.6, y: 14, x1: 25.4, y1: 14, c: 'y' }, ...[3, 9, 18, 24].map(x => ({ t: 'glass', x: x - 1, y: 9, w: 3, h: 5 }))] })
  } }
};
