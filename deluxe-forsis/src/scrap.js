// 고철 사막(3-2): 자석 기중기 발판 · 단추로 들어 올리는 철문 · 떨어지는 고철 뭉치 · 철벽 · 새 능력 자석 · 보스 고철 전갈, 그리고 구역
import { newBG } from './scene.js';
import { body } from './bossart.js';
import { MORE_ENEMY, SEA_ENEMY } from './sea.js';
import { S, area3, arena3, theme3, plus, flies, HS, nightSky } from './world3.js';
import { ell, eye } from './hd.js';
const TAU = Math.PI * 2, OL = '#2a1c2c';
flies('scrapBuzz');
theme3('scrap', 'desert', { sky: ['#2a1c50', '#8a4a78', '#f4a878'], sun: { x: .26, y: .3, r: .06, c: '#fff0c8', glow: '#ff9a60' }, far: '#7a4a74', farLit: '#a86a84', mid: '#5e3a62', midLit: '#80506e', near: '#4a2e50', nearLit: '#6a4460', cloud: '#a86080', cloudShade: '#8a4a74', dirt: '#b07c58', dirtDk: '#4a2c38', pebble: '#8a5c48', pebbleLit: '#e0b088', grass: '#eac08c', grassLit: '#fff0c8', grassDk: '#c08a60', sand: true });
let CT = null;

/* ---------- 고철 조각 그림: 톱니 · 나사 · 깡통 · 용수철 ---------- */
export function junk(g, v, x, y, r, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(r / 6, r / 6); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.2; v = (v % 4 + 4) % 4;
  if (v === 0) { g.fillStyle = '#c8b090'; g.beginPath(); for (let i = 0; i < 16; i++) { const R = i % 4 < 2 ? 6.4 : 4.6, q = i * TAU / 16; g.lineTo(Math.cos(q) * R, Math.sin(q) * R); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5a4450'; g.beginPath(); g.arc(0, 0, 2, 0, TAU); g.fill(); g.stroke(); }
  else if (v === 1) { g.fillStyle = '#aab4c8'; g.beginPath(); g.rect(-1.8, -2, 3.6, 8); g.fill(); g.stroke(); g.fillStyle = '#dce4f0'; g.beginPath(); g.moveTo(-5, -4); g.lineTo(-2.6, -6.4); g.lineTo(2.6, -6.4); g.lineTo(5, -4); g.lineTo(2.6, -1.6); g.lineTo(-2.6, -1.6); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-1.8, 1.4); g.lineTo(1.8, .4); g.moveTo(-1.8, 4); g.lineTo(1.8, 3); g.stroke(); }
  else if (v === 2) { g.fillStyle = '#d8705a'; g.beginPath(); g.roundRect(-4, -6, 8, 12, 1.6); g.fill(); g.stroke(); g.fillStyle = '#f4e0c8'; g.fillRect(-3.4, -2.4, 6.8, 3.6); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-2.6, -5, 1.4, 10); }
  else { g.strokeStyle = OL; g.lineWidth = 3.4; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(i % 2 ? 4 : -4, -6 + i * 2); g.stroke(); g.strokeStyle = '#ffd070'; g.lineWidth = 1.7; g.stroke(); }
  g.restore();
}
/** 말굽자석. 끝이 +y 쪽 */
export function horseshoe(g, x, y, r, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'butt'; const W = r * .62, arm = () => { g.beginPath(); g.moveTo(-r * .72, r * .72); g.lineTo(-r * .72, 0); g.arc(0, 0, r * .72, Math.PI, 0); g.lineTo(r * .72, r * .72); };
  g.strokeStyle = OL; g.lineWidth = W + Math.max(1.6, r * .2); arm(); g.stroke(); g.fillStyle = OL; for (const d of [-1, 1]) g.fillRect(d * r * .72 - W / 2 - r * .1, r * .6, W + r * .2, r * .34); g.strokeStyle = '#ff4a5a'; g.lineWidth = W; arm(); g.stroke(); g.fillStyle = '#f2f6ff'; for (const d of [-1, 1]) g.fillRect(d * r * .72 - W / 2, r * .4, W, r * .42);
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = W * .22; g.beginPath(); g.arc(0, 0, r * .84, Math.PI * 1.1, Math.PI * 1.6); g.stroke(); g.restore();
}
export function clump(g, x, y, r, a, seed = 0) { for (let i = 0; i < 9; i++) { const q = i * 2.4 + a, d = i ? r * (.3 + .36 * HS(i, seed)) : 0; junk(g, i + seed, x + Math.cos(q) * d, y + Math.sin(q) * d, r * .52, q); } }
const pull = (g, x, y, w, h, t, c = '255,220,120') => { g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const u = ((t * .02 + i / 3) % 1); g.strokeStyle = `rgba(${c},${.75 * Math.sin(u * Math.PI)})`; g.beginPath(); const Y = y + h * (1 - u); g.moveTo(x - w, Y + 4); g.quadraticCurveTo(x, Y - 3, x + w, Y + 4); g.stroke(); } };

export function scrapProps(C) {
  CT = C; const { W, T, cx, cy, sfx, FX, Cam, rnd, clamp, item, overlap } = C, P = () => C.P();
  const solid = v => v === 1 || (v >= 4 && v <= 8) || v === 12, scrap = (x, y, o = {}) => { if (W.scraps.length < 40) W.scraps.push({ x, y, vx: 0, vy: 0, v: Math.floor(rnd(0, 4)), a: rnd(0, 6), ...o }); };
  const groundY = (x, y0) => { const tx = Math.floor(x / T); let y = Math.max(0, Math.floor(y0 / T)); while (y < W.map.h && !solid(W.map.get(tx, y))) y++; return y * T; };
  return {
    reset() { W.scraps = []; W.gates = []; W.hang = []; W.irons = []; W.addScrap = scrap; const p = P(); if (p) p.mag = 0; },
    add(e, x, y) {
      if (e.t === 'crane') W.asts.push({ crane: true, x, y0: y, y, L: (e.w || 3) * T / 2, dip: 0, ph: e.ph || 0, ax: (e.ax || 0) * T, x0: x, px: x, per: e.per || 260 });
      else if (e.t === 'mgate') W.gates.push({ x: Math.floor(e.x1) * T, tx: Math.floor(e.x1), bx: Math.floor(e.x) * T + T / 2, by: y, open: 0 });
      else if (e.t === 'hang') W.hang.push({ x: x + T / 2, y, by: y + 20, st: 0, t: 0, a: 0 });
      else if (e.t === 'iron') W.irons.push({ x, y, w: e.w * T, h: e.h * T });
      else if (e.t === 'scrap') scrap(x + 8, y);
      else return false; return true;
    },
    update() {
      const p = P(), f = C.frame();
      for (const q of W.gates) {   // 빨간 단추: 밟거나 때리면 자석이 철문을 끌어 올린다
        const b = { x: q.bx - 9, y: q.by - 9, w: 18, h: 10 };
        if (!q.open && (overlap(p, b) && p.on || W.shots.some(s => s.dmg > 0 && s.k !== 'gust' && overlap(s, { x: b.x, y: b.y - 6, w: 18, h: 16 })))) { q.open = 1; sfx.guard(); Cam.shake(2, 8); FX.stars(q.bx, q.by - 8, 8, '#ffe066'); if (!W.gTold) { W.gTold = true; C.toast('자석이 철문을 끌어 올려요!', 1700); } }
        if (q.open && q.open < 100) { q.open++; const n = 13 - Math.floor((q.open - 14) / 7); if (q.open >= 14 && (q.open - 14) % 7 === 0 && n >= 8) { W.map.set(q.tx, n, 0); C.repaint(q.tx, n); sfx.stone(); } }
      }
      for (const q of W.hang) {   // 자석에 매달린 고철 뭉치: 밑을 지나면 덜덜 떨다 쿵
        if (q.st === 0) { if (Math.abs(cx(p) - q.x) < 46 && p.y > q.y) { q.st = 1; q.t = 0; q.gy = groundY(q.x, q.by); sfx.guard(); } }
        else if (q.st === 1) { if (++q.t > 34) { q.st = 2; q.vy = 0; sfx.slide(); } }
        else if (q.st === 2) { q.vy += .34; q.by += q.vy; q.a += .05; if (q.by >= q.gy - 10) { q.by = q.gy; q.st = 3; q.t = 0; sfx.boom(); Cam.shake(3, 10); FX.dust(q.x, q.gy, 7); FX.burst(q.x, q.gy - 8, '#e0b088', 14, 2.6); FX.add({ x: q.x, y: q.gy - 6, life: 12, max: 12, k: 'ring', r: 24, c: '#ffe0a0' }); if (Math.abs(cx(p) - q.x) < 24 && Math.abs(cy(p) - q.gy + 10) < 24) C.hurtPlayer(12, q.x); for (const e of W.enemies) if (!e.dead && Math.abs(cx(e) - q.x) < 26 && Math.abs(cy(e) - q.gy + 8) < 26) C.damageEnemy(e, 30, Math.sign(cx(e) - q.x) || 1); for (const d of [-1, 0, 1]) scrap(q.x + d * 8, q.gy - 16, { vx: d * 1.2, vy: -2.6 }); } }
        else if (++q.t > 190) { q.st = 0; q.by = q.y + 20; FX.burst(q.x, q.by, '#ffe0a0', 8, 1.6); }
      }
      for (const s of W.scraps) {   // 바닥의 고철: 때리면 날아가고, 빨아들일 수도 있다
        s.vy = Math.min(5, s.vy + .26); const o = { x: s.x - 5, y: s.y - 5, w: 10, h: 10, vx: s.vx, vy: s.vy }; C.moveX(W.map, o); if (o.wall) o.vx *= -.5; C.moveY(W.map, o); if (o.on) { o.vx *= .82; if (Math.abs(s.vy) > 1.6) { o.vy = -s.vy * .3; } } s.x = o.x + 5; s.y = o.y + 5; s.vx = o.vx; s.vy = o.vy; s.a += s.vx * .14; if (s.old !== undefined && --s.old < 0 || s.y > W.map.ph + 20) s.gone = true;
        const u = W.shots.find(u => u.dmg > 0 && u.k !== 'scrap' && overlap(u, o)); if (u) { s.gone = true; const d = Math.sign(u.vx || (s.x - cx(p))) || p.face; C.shot({ k: 'scrap', v: s.v, x: s.x - 5, y: s.y - 9, w: 10, h: 10, vx: d * 5, vy: -.8, g: .04, life: 50, dmg: 14, breaks: [4, 6] }); sfx.guard(); FX.stars(s.x, s.y, 3); continue; }
        if (p.state === 'inhale') { const dx = cx(p) + p.face * 8 - s.x, dy = cy(p) - s.y, d = Math.hypot(dx, dy) || 1; if (-Math.sign(dx) === p.face && Math.abs(dx) < 80 && Math.abs(dy) < 26) { s.x += dx / d * 2.4; s.y += dy / d * 2.4; s.vx = s.vy = 0; if (d < 12) { s.gone = true; C.capture(null); } } }
      }
      W.scraps = W.scraps.filter(s => !s.gone);
      for (const s of W.shots) if (s.k === 'scrap') s.a = (s.a || 0) + .3;
    },
    drawBack(g, x, y, w, h, t) {
      if (!W.area || W.area.theme !== 'scrap' || newBG()) return; g.globalAlpha = .55; nightSky(g, x, y, w, h, t); g.globalAlpha = 1;
      for (const [k, par, c, hh] of [[1, .7, '#6a4068', 70], [2, .45, '#55324f', 48]]) { g.fillStyle = c; const Y = 226, st = 210; for (let i = Math.floor((x * (1 - par)) / st) - 1; i < (x * (1 - par) + w) / st + 1; i++) { const X = i * st + x * par + HS(i, k) * 60, r = 60 + HS(i, k + 5) * 40, H = hh * (.7 + HS(i, k + 9) * .6); g.beginPath(); g.moveTo(X - r, Y); for (let j = 0; j <= 9; j++) { const u = j / 9; g.lineTo(X - r + u * r * 2, Y - Math.sin(u * Math.PI) * H - HS(i * 9 + j, k) * 12); } g.lineTo(X + r, Y); g.fill(); const R = 14 + HS(i, k + 2) * 10, gy = Y - H * .8; g.beginPath(); for (let j = 0; j < 24; j++) { const a = j * TAU / 24 + i, q = j % 4 < 2 ? R : R * .78; g.lineTo(X + 20 + Math.cos(a) * q, gy + Math.sin(a) * q); } g.closePath(); g.arc(X + 20, gy, R * .4, 0, TAU, true); g.fill();
        if (k === 1 && HS(i, 12) < .6) { const cxx = X - r * 1.1, top = Y - 128; g.fillRect(cxx - 3, top, 6, 130); g.fillRect(cxx - 20, top + 6, 78, 5); g.fillRect(cxx + 48, top + 8, 1.6, 26); g.beginPath(); g.arc(cxx + 49, top + 38, 7, Math.PI, 0); g.fill(); } } }
    },
    draw(g, x, w, t) {
      for (const q of W.irons) if (q.x < x + w + 20 && q.x + q.w > x - 20) iron(g, q, t);
      for (const q of W.gates) if (q.x > x - 420 && q.x < x + w + 60) gate(g, q, t);
      for (const q of W.asts) if (q.crane && !q.path && q.x > x - 120 && q.x < x + w + 120) crane(g, q, t);
      for (const s of W.scraps) if (s.x > x - 20 && s.x < x + w + 20 && !(s.old < 60 && t % 6 < 3)) junk(g, s.v, s.x, s.y, 6, s.a);
    },
    drawFront(g, x, w, t) {
      for (const q of W.hang) if (q.x > x - 60 && q.x < x + w + 60) {
        const sh = q.st === 1 ? Math.sin(t * 2) * 1.8 : 0, on = q.st < 2; g.strokeStyle = '#3a2a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x, q.y - 150); g.lineTo(q.x, q.y - 14); g.stroke(); if (q.st === 1) { g.fillStyle = 'rgba(255,70,60,.25)'; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(q.x, q.gy - 1, 22, 5, 0, 0, TAU); g.fill(); g.stroke(); }
        if (on) pull(g, q.x, q.y + 2, 9, 14, t); if (q.st < 3) clump(g, q.x + sh, q.by, 16, q.a, Math.floor(q.x) % 7); horseshoe(g, q.x + sh * .4, q.y - 4, 12); g.fillStyle = on ? '#ff5a4a' : '#6a6a7a'; g.beginPath(); g.arc(q.x, q.y - 15, 2.6, 0, TAU); g.fill();
      }
      const p = P(); if (p && p.ability === 'magnet' && p.state === 'ability') { const X = cx(p), Y = cy(p), hx = X + p.face * 13; horseshoe(g, hx + p.face * 3, Y - 1, 7.5, -p.face * Math.PI / 2); g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const u = 1 - (t * .03 + i / 3) % 1; g.strokeStyle = `rgba(255,150,160,${.7 * (1 - u)})`; g.beginPath(); g.arc(hx + p.face * 4, Y, 10 + u * 34, p.face > 0 ? -.75 : Math.PI - .75, p.face > 0 ? .75 : Math.PI + .75); g.stroke(); } for (let i = 0; i < p.mag; i++) { const a = t * .12 + i * TAU / Math.max(1, p.mag); junk(g, i, hx + p.face * 14 + Math.cos(a) * 9, Y + Math.sin(a) * 9, 5.4, a); } }
      if (p && p.cling > 0) { g.fillStyle = '#ffe066'; for (const d of [-4, 4]) { g.beginPath(); g.arc(p.face > 0 ? p.x + p.w + 1 : p.x - 1, cy(p) + d + Math.sin(t) * 2, 1.4, 0, TAU); g.fill(); } }
    }
  };
}
function iron(g, q, t) {
  g.save(); g.beginPath(); g.rect(q.x, q.y, q.w, q.h); g.clip(); const G = g.createLinearGradient(q.x, 0, q.x + q.w, 0); G.addColorStop(0, '#8a96b0'); G.addColorStop(.3, '#c8d2e6'); G.addColorStop(1, '#5c6684'); g.fillStyle = G; g.fillRect(q.x, q.y, q.w, q.h); g.strokeStyle = 'rgba(40,40,70,.55)'; g.lineWidth = 1.2;
  for (let y = q.y; y < q.y + q.h; y += 32) { g.strokeRect(q.x + 2, y + 2, q.w - 4, 28); g.fillStyle = '#4a5270'; for (const a of [5, q.w - 5]) for (const b of [6, 26]) { g.beginPath(); g.arc(q.x + a, y + b, 1.7, 0, TAU); g.fill(); } horseshoe(g, q.x + q.w / 2, y + 15, 5); } g.restore(); g.strokeStyle = OL; g.lineWidth = 1.8; g.strokeRect(q.x, q.y, q.w, q.h);
}
function gate(g, q, t) {
  const T = 16, up = q.open ? Math.min(1, Math.max(0, (q.open - 14) / 42)) : 0, X = q.x + 8, top = 8 * T, H = 6 * T, y = top - up * (H - 14); g.save(); g.beginPath(); g.rect(q.x - 6, 0, 28, 14 * T); g.clip();
  const G = g.createLinearGradient(q.x, 0, q.x + T, 0); G.addColorStop(0, '#9aa4bc'); G.addColorStop(.4, '#dfe6f4'); G.addColorStop(1, '#5e6884'); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 1.8; g.fillRect(q.x, y, T, H); g.strokeRect(q.x, y, T, H); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffcc33' : '#3a3040'; g.beginPath(); g.moveTo(q.x + 1, y + i * 16 + 13); g.lineTo(q.x + 15, y + i * 16 + 3); g.lineTo(q.x + 15, y + i * 16 + 9); g.lineTo(q.x + 1, y + i * 16 + 19); g.fill(); } g.restore();
  g.fillStyle = '#5a4458'; g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.roundRect(q.x - 11, top - 30, 38, 16, 4); g.fill(); g.stroke(); horseshoe(g, X, top - 10, 13); if (q.open && q.open < 100) pull(g, X, top, 11, 60, t * 2);
  const b = q.open ? 3 : 8; g.fillStyle = '#4a4460'; g.beginPath(); g.roundRect(q.bx - 12, q.by - 5, 24, 6, 2); g.fill(); g.stroke(); g.fillStyle = q.open ? '#7ae08a' : '#ff4a4a'; g.beginPath(); g.roundRect(q.bx - 8, q.by - 4 - b, 16, b, [5, 5, 0, 0]); g.fill(); g.stroke();
  if (!q.open) { const Y = q.by - 26 + Math.sin(t * .1) * 3; g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(q.bx - 6, Y - 6); g.lineTo(q.bx + 6, Y - 6); g.lineTo(q.bx, Y + 3); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,224,102,.6)'; g.lineWidth = 1.4; }
}
function crane(g, q, t) {
  const R = q.y0 - 78, m = q.y - 52; g.strokeStyle = OL; g.lineWidth = 1.6; const a = q.x0 - q.ax - q.L, b = q.x0 + q.ax + q.L; g.fillStyle = '#6a5068'; g.fillRect(a, R, b - a, 6); g.strokeRect(a, R, b - a, 6); g.fillStyle = '#ffcc33'; g.beginPath(); g.roundRect(q.x - 10, R - 4, 20, 12, 3); g.fill(); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.moveTo(q.x, R + 8); g.lineTo(q.x, m - 10); g.stroke(); pull(g, q.x, m + 12, q.L * .6, 36, t); horseshoe(g, q.x, m, 12);
  const G = g.createLinearGradient(0, q.y, 0, q.y + 12); G.addColorStop(0, '#e2c8a8'); G.addColorStop(.4, '#a88a80'); G.addColorStop(1, '#5e4654'); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); g.roundRect(q.x - q.L - 2, q.y - 1, q.L * 2 + 4, 11, 3); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) junk(g, i + Math.floor(q.x0), q.x - q.L + 6 + i * (q.L * 2 - 12) / 3, q.y + 11, 4.6, i);
}

/* ---------- 능력: 자석 ---------- */
export function magHold() {
  const C = CT, { W, cx, cy, sfx, FX, Cam, rnd } = C, p = C.P(), n0 = p.mag || 0;
  if (C.Input.held.b && p.abT < 600) {
    p.mt = (p.mt || 0) + 1; if (p.on) p.vx *= .85; const hx = cx(p) + p.face * 18, hy = cy(p), take = (x, y) => { p.mag++; sfx.capture(); FX.stars(x, y, 3, '#ffe066'); };
    for (const s of W.scraps) { const dx = hx - s.x, dy = hy - s.y, d = Math.hypot(dx, dy) || 1; if (d > 130 || p.mag >= 5) continue; s.vx = dx / d * 4; s.vy = dy / d * 4 - .26; s.x += dx / d * 1.6; s.y += dy / d * 1.6; if (d < 14) { s.gone = true; take(s.x, s.y); } }
    for (const s of W.eshots) if (s.iron && s.life > 0 && p.mag < 5) { const dx = hx - cx(s), dy = hy - cy(s), d = Math.hypot(dx, dy) || 1; if (d < 70) { s.x += dx / d * 5; s.y += dy / d * 5; if (d < 18) { s.life = 0; take(hx, hy); } } }
    if (p.mag < 3 && p.mt % 24 === 0) { take(hx, hy); for (let i = 0; i < 4; i++) FX.add({ x: hx + rnd(-10, 10), y: p.y + p.h, vx: 0, vy: -rnd(1, 2), life: 14, max: 14, r: 1.6, c: '#c8b090' }); } if (p.mag === 3 && n0 === 2) sfx.heal(); return !p.on;
  }
  const n = Math.max(1, p.mag), up = C.Input.held.up ? -2.4 : 0; if (n > 2) C.shot({ k: 'scrap', big: n, x: cx(p) + p.face * 20 - 11, y: cy(p) - 16, w: 22, h: 20, vx: p.face * 5.4, vy: up, g: up ? .05 : 0, life: 70, dmg: 13 * n, breaks: [4, 6] }); else for (let i = 0; i < n; i++) C.shot({ k: 'scrap', v: i, x: cx(p) + p.face * (12 + (i % 2) * 6) - 5, y: cy(p) - 7, w: 11, h: 11, vx: p.face * (5 + i * .3), vy: -i * .5 + up, g: .03, life: 60, dmg: 13, breaks: [4, 6] });
  p.mag = p.mt = 0; p.state = 'normal'; p.vx = -p.face * (n > 2 ? 1.4 : .5); sfx.bombThrow(); Cam.shake(1 + n * .4, 6); return true;
}
/** 철벽에 붙어 오른다: 자석 능력으로 벽 쪽을 밀고 있으면 */
export function magCling(p, dir) {
  const { W, sfx, FX } = CT; if (p.cling > 0) p.cling--; if (p.ability !== 'magnet' || p.swim || p.on && p.vy > 0 || !dir) return; const X = dir > 0 ? p.x + p.w + 2 : p.x - 2, q = W.irons.find(q => X > q.x && X < q.x + q.w && p.y + p.h > q.y + 1 && p.y < q.y + q.h); if (!q || !['normal', 'ability'].includes(p.state)) return;
  if (!(p.cling > 0)) sfx.guard(); p.cling = 4; p.face = dir; p.vy = -2; p.airJ = 1; p.topY = p.y; p.springT = 2; if (p.t % 6 === 0) FX.stars(X, p.y + 8, 1, '#ffe066');
}

/* ---------- 적 ---------- */
Object.assign(SEA_ENEMY, {
  magWorm: { name: '자석 벌레', hp: 16, ab: 'magnet', w: 18, h: 12, ai: 'walk', sp: .4, col: '#ff6a7a' },
  boltCact: { name: '독침 전갈', hp: 18, ab: 'cutter', w: 14, h: 20, ai: 'spit', shot: 'sbolt', col: '#7ac0a0' },
  scrapBuzz: { name: '고철 비룡', hp: 12, ab: 'bomb', w: 18, h: 12, ai: 'fly', air: true, col: '#c89a78' }
});
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'magWorm') { g.save(); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.1; for (let i = 3; i >= 1; i--) { const u = Math.sin(t * .22 - i * 1.1) * 1.5, x = 3 - i * 5, G = g.createRadialGradient(x - 1, -8 - u, 1, x, -5, 6); G.addColorStop(0, '#ffb0a8'); G.addColorStop(1, '#c83a52'); g.fillStyle = G; g.beginPath(); g.ellipse(x, -4.6 - Math.max(0, u), 4.4, 4.8, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#5a2a3a'; g.beginPath(); g.ellipse(x, -.6, 1.8, 1, 0, 0, TAU); g.fill(); }
    ell(g, 5.4, -6.4, 6, 6, '#e84a60', '#ffc0b8', OL); horseshoe(g, 5, -14.6, 4.2, Math.PI); eye(g, 4.6, -7, 1.8, 1, .4); eye(g, 8.6, -7, 1.6, 1, .4); g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.arc(7, -4, 1.6, .2, 2.8); g.stroke(); g.restore(); return true; }
  if (e.k === 'boltCact') { const wind = e.t % 170 > 140, s = wind ? Math.sin(t * 1.8) : 0; g.save(); g.translate(s, 0); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.2; const col = (x, y, w, h, r) => { const G = g.createLinearGradient(x, 0, x + w, 0); G.addColorStop(0, '#b8ecc8'); G.addColorStop(.5, '#6ab89a'); G.addColorStop(1, '#357a70'); g.fillStyle = G; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
    col(-10.4, -14, 4.4, 8, 2.2); col(-8, -9, 5, 4, 2); col(6, -17, 4.4, 9, 2.2); col(3, -11, 5, 4, 2); col(-5.4, -21, 10.8, 21, 5); g.strokeStyle = 'rgba(30,70,70,.5)'; g.lineWidth = .9; for (const x of [-2, 2]) { g.beginPath(); g.moveTo(x, -8); g.lineTo(x, -1); g.stroke(); } junk(g, 1, 0, -23, 4.4, 0); junk(g, 0, -8, -16, 2.8, t * .03); eye(g, 0, -14.6, 1.9, 1, wind ? 1 : .4); eye(g, 3.8, -14.6, 1.7, 1, wind ? 1 : .4); g.fillStyle = '#3a1a2a'; g.beginPath(); g.ellipse(2.4, -10.4, wind ? 1.9 : 1.4, wind ? 2.2 : .8, 0, 0, TAU); g.fill(); g.restore(); return true; }
  if (e.k === 'scrapBuzz') { const f = Math.sin(t * .28) * 6; g.save(); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.1; for (const d of [-1, 1]) { g.fillStyle = d < 0 ? '#8a6a5e' : '#d8b090'; g.beginPath(); g.moveTo(-1, -7); g.lineTo(-5, -13 - f * .8); g.lineTo(-13, -16 - f); g.lineTo(-10.5, -12 - f * .8); g.lineTo(-14, -10 - f * .6); g.lineTo(-9.6, -8 - f * .3); g.lineTo(-10, -5); g.lineTo(-2, -4); g.closePath(); if (d > 0) g.translate(3, 1); g.fill(); g.stroke(); } g.translate(-3, -1); ell(g, 0, -5, 7, 4.6, '#a87a64', '#f0d0a8', OL); junk(g, 0, -2, -4, 3, t * .05); ell(g, 8, -8.6, 4, 3.8, '#d8705a', '#ffc0a0', OL); g.fillStyle = '#ffd070'; g.beginPath(); g.moveTo(10.6, -10); g.quadraticCurveTo(16, -9.4, 14, -4.8); g.quadraticCurveTo(12.6, -6.8, 10.4, -6.8); g.closePath(); g.fill(); g.stroke(); eye(g, 8.6, -9.4, 1.6, 1, .8); g.restore(); return true; }
  return false;
});

/* ---------- 보스: 고철 전갈. 땅에 박힌 꼬리의 고철을 때려 되돌려 준다 ---------- */
export function scorpBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer, overlap } = C, P = () => C.P(), FY = 224, L = 22, R = 426;
  const side = b => Math.sign(cx(P()) - cx(b)) || 1, tip = (b, x, y, k = .14) => { b.tx += (x - b.tx) * k; b.ty += (y - b.ty) * k; }, home = (b, k) => tip(b, cx(b) - b.face * 4, b.y - 48 + Math.sin(b.t * .07) * 4, k);
  const junkRoll = d => W.eshots.push({ k: 'junk', iron: true, x: d > 0 ? L - 6 : R - 8, y: FY - 16, w: 14, h: 15, vx: d * 2.1, vy: 0, d, life: 260, dmg: 9, v: Math.floor(rnd(0, 4)) });
  const ACTS = [
    { id: 'stab', w: 3.4, ok: b => b.tail, must: b => b.tail && !b.stSeen, run(b, t) {   // 꼬리 찌르기 → 땅에 박힌다
      const N = b.phase === 1 ? 1 : 2; if (t === 1) { b.sn = 0; b.st0 = 0; b.stSeen = true; b.lockFace = true; } const u = t - b.st0; if (u === 1) { b.face = side(b); b.th = 0; b.warn = 34; sfx.guard(); }
      const reach = x => clamp(clamp(x, cx(b) - 150, cx(b) + 150), L + 12, R - 12); if (u < 36) { b.gx = reach(cx(P()) + P().vx * 6); tip(b, b.gx, FY - 104, .2); b.mark = b.gx; return; } if (u < 50) { tip(b, b.gx, FY - 112 + Math.sin(t * 2) * 2, .3); return; }
      if (u < 58) { b.ty += (FY - 10 - b.ty) * .5; b.tx += (b.gx - b.tx) * .5; if (u === 55) { b.mark = 0; sfx.boom(); Cam.shake(4, 11); FX.dust(b.gx, FY, 8); FX.burst(b.gx, FY - 6, '#eac08c', 14, 2.6); if (Math.abs(cx(P()) - b.gx) < 20 && P().y > FY - 46) hurtPlayer(14, b.gx); } return; }
      const hold = b.phase === 1 ? 104 : 76; b.tx = b.gx; b.ty = FY - 10; b.stuck = 1; if (u === 60 && !b.tTold) { b.tTold = true; toast('꼬리가 박혔어요! 때려서 고철을 떼어 내요', 2200); }
      const hit = W.shots.find(s => s.dmg > 0 && s.life > 0 && !(b.hs = b.hs || new WeakSet()).has(s) && overlap(s, { x: b.tx - 15, y: b.ty - 24, w: 30, h: 32 }));
      if (hit) { b.hs.add(hit); b.th++; sfx.guard(); Cam.shake(2, 6); FX.stars(b.tx, b.ty - 8, 7, '#ffe066'); if (b.th >= 3) { b.stuck = 0; b.tail = false; W.eshots.push({ k: 'tailball', back: true, x: b.tx - 13, y: b.ty - 24, w: 26, h: 26, vx: 0, vy: -5, t: 0, life: 200, dmg: 0 }); FX.text(b.tx, b.ty - 34, '떨어졌다!', '#ffe066'); sfx.bombThrow(); b.lockFace = false; return true; } FX.text(b.tx, b.ty - 34, '덜컹!', '#ffffff'); }
      if (u > 58 + hold) { b.stuck = 0; FX.dust(b.tx, FY, 4); sfx.stone(); if (++b.sn < N) { b.st0 = t; return; } b.lockFace = false; return true; } } },
    { id: 'rush', w: 2.2, run(b, t) {   // 집게 돌진: 뛰어넘는다
      home(b, .2); if (t === 1) { b.face = side(b); b.lockFace = true; b.warn = 32; sfx.guard(); } if (t < 34) { b.x = clamp(b.x - b.face * .5, L, R - b.w); return; } b.fast = true; const v = b.phase === 1 ? 3.5 : 4.3; b.x += b.face * v; if (t % 4 === 0) FX.dust(cx(b) - b.face * 24, FY, 1); bossTouch(b, 13); if (b.x < L || b.x > R - b.w) { b.x = clamp(b.x, L, R - b.w); b.fast = false; Cam.shake(4, 12); sfx.boom(); b.dizzy = 70; dropBits(cx(b), b.y, 1); W.addScrap(cx(b), b.y, { vx: -b.face * 1.6, vy: -3, old: 600 }); b.lockFace = false; return true; } } },
    { id: 'bolts', w: 2.2, run(b, t) {   // 나사 비: 떨어진 나사는 고철이 된다
      home(b, .1); if (t === 1) { b.tele = 26; sfx.slide(); } const n = b.phase === 1 ? 5 : 7; if (t >= 28 && t < 28 + n * 9 && (t - 28) % 9 === 0) { const j = (t - 28) / 9, x = clamp(cx(P()) + (j - (n - 1) / 2) * 46 + rnd(-8, 8), 34, 414); W.eshots.push({ k: 'sbolt', iron: true, mark: x, x: b.tx - 5, y: b.ty - 6, w: 10, h: 10, vx: (x - b.tx) / 74, vy: -4.6, g: .125, life: 200, dmg: 9, v: j }); sfx.spit(); } return t > 120 + n * 9; } },
    { id: 'pull', w: 2.4, run(b, t) {   // 자석 켜기: 양쪽에서 고철이 굴러온다
      b.x += clamp(224 - cx(b), -1.4, 1.4); tip(b, cx(b), b.y - 60, .16); if (t === 1) { b.warn = 34; sfx.void(); } b.mag = t > 24 && t < 210; const n = b.phase === 1 ? 5 : 7, s = b.phase === 1 ? 34 : 26; if (t >= 44 && t < 44 + n * s && (t - 44) % s === 0) { const j = (t - 44) / s; junkRoll(b.phase === 1 ? (cx(P()) < cx(b) ? 1 : -1) : j % 2 ? 1 : -1); sfx.stone(); } if (t > 104 + n * s) { b.mag = false; return true; } } },
    { id: 'sweep', w: 2.6, p2: true, ok: b => b.tail, run(b, t) {   // 꼬리 휩쓸기: 땅을 훑고 돌아온다
      if (t === 1) { b.face = side(b); b.lockFace = true; b.warn = 36; sfx.guard(); } if (t < 40) return tip(b, cx(b) + b.face * 34, FY - 14, .16) , undefined; const u = (t - 40) / 76, k = Math.sin(Math.min(1, u) * Math.PI); b.tx = cx(b) + b.face * (34 + k * 170); b.ty = FY - 13; if (t === 41) sfx.dash(); if (t % 3 === 0) FX.dust(b.tx, FY, 1); if (overlap(P(), { x: b.tx - 12, y: FY - 24, w: 24, h: 22 })) hurtPlayer(12, cx(b)); if (u >= 1) { b.lockFace = false; return true; } } },
    { id: 'gather', w: 1, ok: b => !b.tail, must: b => !b.tail && (b.count || 0) > (b.lost || 0), run(b, t) {   // 고철을 다시 모은다
      home(b, .1); b.mag = true; if (t === 1) { b.tele = 80; sfx.void(); } if (t % 8 === 0 && t < 80) { const a = rnd(0, TAU); FX.add({ x: b.tx + Math.cos(a) * 50, y: b.ty + Math.sin(a) * 50, vx: -Math.cos(a) * 2.6, vy: -Math.sin(a) * 2.6, life: 18, max: 18, r: 2.6, c: '#c8b090' }); } if (t > 90) { b.tail = true; b.mag = false; sfx.guard(); FX.stars(b.tx, b.ty, 8); return true; } } }
  ];
  return b => {
    if (b.tx === undefined) { b.tail = true; b.th = 0; b.cap = 15; b.y = FY - b.h; b.x = 290; b.tx = cx(b); b.ty = b.y - 48; b.idle = 50; } b.y = FY - b.h; b.vy = 0; b.fast = false;
    if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('고철 전갈이 화났어요! 꼬리 휩쓸기를 뛰어넘어요'); sfx.boom(); }
    for (const s of W.eshots) {
      if (s.k === 'junk') { s.a = (s.a || 0) + s.vx * .12; if (Math.abs(cx(s) - cx(b)) < 22) { s.life = 0; FX.stars(cx(s), cy(s), 3); } }
      if (s.k === 'sbolt') { s.a = (s.a || 0) + .2; if (s.y + s.h >= FY - 1 && s.vy > 0) { s.life = 0; FX.dust(cx(s), FY, 2); W.addScrap(cx(s), FY - 8, { v: s.v, old: 420 }); } }
      if (s.k === 'tailball') { s.t++; s.a = (s.a || 0) + .2; if (s.t < 16) { s.vy += .22; continue; } const a = Math.atan2(cy(b) - 6 - cy(s), cx(b) - cx(s)); s.vx = Math.cos(a) * 5.4; s.vy = Math.sin(a) * 5.4; if (Math.hypot(cx(s) - cx(b), cy(s) - cy(b)) < 26) { s.life = 0; b.hp = Math.max(1, b.hp - 28); b.flash = 10; b.act = null; b.mag = false; b.lost = b.count || 0; b.dizzy = 120; b.idle = 26; sfx.boom(); Cam.shake(5, 14); FX.burst(cx(b), b.y, '#ffb04a', 24, 3); FX.text(cx(b), b.y - 14, '쾅!', '#ffe066'); dropBits(cx(b), b.y - 6, 2); for (const d of [-1, 1]) W.addScrap(cx(b) + d * 20, b.y, { vx: d * 1.6, vy: -3, old: 500 }); } }
    }
    if (b.dizzy > 0) { b.dizzy--; b.lockFace = true; b.stuck = 0; b.mark = 0; tip(b, cx(b) + b.face * 46, FY - 30 + Math.sin(b.t * .2) * 3, .1); if (b.dizzy === 0) { b.lockFace = false; b.act = null; } return; }
    if (!b.act) { b.face = side(b); b.stuck = 0; b.mark = 0; b.mag = false; home(b, .1); const d = cx(P()) - cx(b); if (Math.abs(d) > 84) b.x = clamp(b.x + Math.sign(d) * .8, L, R - b.w); else if (Math.abs(d) < 56) b.x = clamp(b.x - Math.sign(d) * .7, L, R - b.w); b.walk = (b.walk || 0) + .2; }
    bossBrain(b, ACTS, [46, 26]);
  };
}
function pincer(g, x, y, s, open, c) { g.save(); g.translate(x, y); g.scale(s, 1); g.strokeStyle = OL; g.lineWidth = 1.7; g.lineJoin = 'round'; for (const d of [1, -1]) { g.save(); g.rotate(d * open); g.fillStyle = c[d > 0 ? 1 : 0]; g.beginPath(); g.moveTo(-3, d * -1); g.quadraticCurveTo(2, d * 11, 15, d * 9); g.quadraticCurveTo(20, d * 7, 21, d * 1); g.quadraticCurveTo(14, d * 5, 9, d * 2); g.quadraticCurveTo(4, 0, -3, d * -1); g.fill(); g.stroke(); g.restore(); } g.fillStyle = '#e0d0b8'; g.beginPath(); g.arc(-1, 0, 4, 0, TAU); g.fill(); g.stroke(); g.restore(); }
export function drawScorp(g, b, t, calmFace) {
  const f = b.face || -1, w = b.calm ? 62 : b.w, h = b.calm ? 34 : b.h, X = b.x + b.w / 2, B = b.y + b.h, mad = b.phase === 2 && !b.calm, c = mad ? ['#ff9a70', '#b8384a'] : ['#e8b088', '#9a5a58'], diz = b.dizzy > 0; g.save(); g.lineJoin = g.lineCap = 'round';
  if (b.mark) { g.fillStyle = 'rgba(255,70,60,.25)'; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(b.mark, B - 1, 20, 5, 0, 0, TAU); g.fill(); g.stroke(); }
  const tx = b.calm ? X - f * 4 + Math.sin(t * .06) * 3 : b.tx || X, ty = b.calm ? B - 78 : b.ty || B - 80, x0 = X - f * 26, y0 = B - 20, mx = b.calm ? X - f * 44 : (x0 + tx) / 2 - f * 26 * Math.min(1, Math.max(.2, (B - ty) / 80)), my = Math.min(y0 - 30, ty - 34), N = 8; let P = [x0, y0];
  for (let i = 1; i <= N; i++) { const u = i / N, v = 1 - u, x = v * v * x0 + 2 * v * u * mx + u * u * tx, y = v * v * y0 + 2 * v * u * my + u * u * ty, r = 8.6 - u * 3.4; g.strokeStyle = OL; g.lineWidth = r + 2; g.beginPath(); g.moveTo(...P); g.lineTo(x, y); g.stroke(); g.strokeStyle = '#6a4a58'; g.lineWidth = r - 1; g.stroke(); const G = g.createRadialGradient(x - 2, y - 2, 1, x, y, r); G.addColorStop(0, c[0]); G.addColorStop(1, c[1]); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); P = [x, y]; }
  if (b.mag) { g.lineWidth = 2; for (let i = 0; i < 3; i++) { const u = 1 - (t * .03 + i / 3) % 1; g.strokeStyle = `rgba(255,150,160,${.8 * (1 - u)})`; g.beginPath(); g.arc(tx, ty, 12 + u * 44, 0, TAU); g.stroke(); } } if (b.tail !== false && !b.mag) { const s = b.stuck ? Math.sin(t * 1.4) * 1.5 : 0; clump(g, tx + s, ty - 2, 15, 0, 3); g.fillStyle = '#fff0d0'; g.strokeStyle = OL; g.lineWidth = 1.5; const d = b.stuck || b.mark ? Math.PI / 2 : f > 0 ? .9 : Math.PI - .9; g.save(); g.translate(tx + s, ty); g.rotate(d); g.beginPath(); g.moveTo(11, -5); g.lineTo(23, 0); g.lineTo(11, 5); g.closePath(); g.fill(); g.stroke(); g.restore(); if (b.stuck && t % 16 < 11) { g.fillStyle = '#ffe066'; const Y = ty - 32 + Math.sin(t * .2) * 3; g.beginPath(); g.moveTo(tx - 7, Y - 7); g.lineTo(tx + 7, Y - 7); g.lineTo(tx, Y + 3); g.closePath(); g.fill(); g.stroke(); } } else horseshoe(g, tx, ty, 11, b.stuck ? 0 : f * -.7);
  if (!b.calm && body(g, 'scorp', b, t)) return g.restore(); g.translate(X, B); g.scale(f, 1); if (diz) g.translate(0, Math.sin(t * .3)); const wk = b.fast ? t * .9 : b.walk || 0; g.strokeStyle = OL; for (let i = 0; i < 4; i++) { const x = -20 + i * 12, s = Math.sin(wk + i * 1.7) * 4; g.lineWidth = 6; g.beginPath(); g.moveTo(x, -12); g.lineTo(x - 4 + s, -5); g.lineTo(x - 2 + s, 0); g.stroke(); g.strokeStyle = c[1]; g.lineWidth = 3; g.stroke(); g.strokeStyle = OL; }
  const op = diz ? .1 : b.tele > 0 || b.warn > 0 ? .35 + Math.sin(t * .5) * .2 : .22 + Math.sin(t * .08) * .06; g.lineWidth = 6; g.beginPath(); g.moveTo(20, -14); g.lineTo(34, -8); g.stroke(); pincer(g, 35, -10, 1, op, c); const G = g.createLinearGradient(0, -36, 0, 0); G.addColorStop(0, c[0]); G.addColorStop(1, c[1]); g.fillStyle = G; g.lineWidth = 2; g.beginPath(); g.moveTo(-32, -10); g.quadraticCurveTo(-34, -30, -10, -34); g.quadraticCurveTo(22, -38, 30, -20); g.quadraticCurveTo(33, -6, 18, -5); g.lineTo(-22, -5); g.quadraticCurveTo(-31, -4, -32, -10); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(42,28,44,.6)'; g.lineWidth = 1.5; for (const x of [-22, -12, -2]) { g.beginPath(); g.moveTo(x, -6); g.quadraticCurveTo(x - 5, -20, x + 2, -33); g.stroke(); } g.fillStyle = '#fff0d0'; for (const [x, y] of [[-26, -14], [-16, -28], [-7, -14]]) { g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); } junk(g, 0, -12, -20, 6, b.calm ? 0 : t * .02);
  if (b.calm) calmFace(g, 14, -22, 7, 4.2, t, 14); else { g.strokeStyle = OL; g.lineWidth = 1.4; for (const x of [8, 21]) { if (diz) { g.beginPath(); for (let a = 0; a < 11; a++) g.lineTo(x + Math.cos(a + t * .2) * a * .42, -22 + Math.sin(a + t * .2) * a * .42); g.stroke(); continue; } g.fillStyle = mad ? '#ffe066' : '#ffffff'; g.beginPath(); g.ellipse(x, -22, 5, 4.8, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1026'; g.beginPath(); g.arc(x + 1.6, -21.6, 2.1, 0, TAU); g.fill(); } if (!diz) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(2, -30); g.lineTo(12, -26); g.moveTo(27, -29); g.lineTo(18, -26); g.stroke(); } g.lineWidth = 1.4; g.fillStyle = '#5a1a34'; g.beginPath(); g.moveTo(8, -13); g.quadraticCurveTo(16, diz ? -5 : -10, 25, -13); g.quadraticCurveTo(17, diz ? -14 : -16, 8, -13); g.fill(); g.stroke(); }
  g.lineWidth = 6; g.strokeStyle = OL; g.beginPath(); g.moveTo(10, -9); g.lineTo(26, -2); g.stroke(); pincer(g, 28, -5, 1.1, op, c); g.restore();
}
export function drawScrapShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'sbolt') { if (s.mark && s.vy < 6) { g.fillStyle = 'rgba(255,70,60,.3)'; g.beginPath(); g.ellipse(s.mark, 223, 9, 3, 0, 0, TAU); g.fill(); } junk(g, 1, X, Y, 6.4, (s.a || t * .2)); return true; }
  if (s.k === 'junk') { junk(g, s.v, X, Y, 9, s.a || 0); return true; }
  if (s.k === 'tailball') { g.fillStyle = 'rgba(255,240,140,.45)'; g.beginPath(); g.arc(X, Y, 22, 0, TAU); g.fill(); clump(g, X, Y, 15, s.a || 0, 3); return true; }
  return false;
}

/* ---------- 구역 ---------- */
const { flat, hill, pit, spike, vault, towers, ride, battle, box, secret, star, end } = S, sign = (x, s) => ({ t: 'sign', x, y: 8.6, s }), sc = (...xs) => xs.map(x => ({ t: 'scrap', x, y: 12.5 }));
/** 자석 기중기 건너기: A = [x, 줄, 너비, 좌우 폭] */
const cranes = (w, A, ens = [], ex = []) => { const s = pit(w, [], { en: ens, ex, way: A.map(a => [3 + a[0] - .5, a[1] - 1]) }); return { ...s, open: true, e: [...s.e, ...A.map(([x, y, n, ax], i) => ({ t: 'crane', x: 3 + x, y, w: n || 3, ax: ax || 0, ph: i * 1.7 }))] }; };
/** 철문: 단추를 눌러야 열린다. row: 단추가 놓인 줄(발판 위면 높다) */
const mgate = (ks = [], row = 14, bx = 8) => ({ w: 24, open: true, p: [['rect', 18, 0, 19, 14, '#'], ...(row < 14 ? [['line', bx - 1, row, 3, '=']] : []), ...(row < 10 ? [['line', bx - 5, 11, 3, '=']] : [])], e: [sign(1, '빨간 단추를 때리면 자석이 켜져요'), { t: 'mgate', x: bx, x1: 18, y: row }, ...ks.map((k, i) => ({ t: 'enemy', k, x: 12 + i * 3, y: k === 'scrapBuzz' ? 8 : 13 }))], way: [...(row < 10 ? [[bx - 4, 10]] : []), [bx, row - 1], [15, 13], [22, 13]] });
/** 매달린 고철 뭉치 밑으로 지나가기 */
const hangs = (w, xs, ks = [], ex = []) => { const f = flat(w, ks, ex); return { ...f, open: true, e: [...f.e, ...xs.map(x => ({ t: 'hang', x, y: 5 }))] }; };
/** 철벽 탑: 자석 능력으로 붙어 올라가면 크리스탈 */
const ironT = (id) => ({ w: 24, open: true, p: [['rect', 12, 3, 15, 11, '#']], e: [sign(1, '자석 능력이면 철벽에 붙어 올라가요!'), { t: 'enemy', k: 'magWorm', x: 6, y: 13 }, { t: 'iron', x: 12, y: 3, w: 3, h: 8 }, { t: 'crystal', id, x: 13, y: 1.4 }, ...sc(9)], way: [[10, 13], [22, 13]] });
const O = {};
export const STAGE32 = {
  '3-2': { id: '3-2', name: '고철 사막', crystals: 5, areas: {
    main: area3('scrap', 'desert', '고철 사막', [
      flat(14, ['magWorm'], sc(5, 10)), cranes(20, [[4, 11, 3], [11, 10, 3, 2], [17, 11, 3]], [['scrapBuzz', 10, 6]]), hangs(26, [8, 15, 21], ['boltCact', 'magWorm']), mgate(['magWorm']), hill([10, 6, 10], ['boltCact', 'magWorm'], 1), battle(['magWorm', 'boltCact'], ['scrapBuzz', 'magWorm', 'scrapBuzz'], ['boltCact', 'magWorm', 'boltCact']), ironT(0),
      cranes(30, [[4, 11, 3], [11, 9, 3, 2], [19, 10, 3, 2], [26, 11, 3]], [['scrapBuzz', 15, 5]]), vault(['magWorm', 'boltCact', 'magWorm'], 'spike'), mgate(['boltCact'], 10), hangs(24, [7, 13, 19], ['magWorm', 'magWorm']), box('R', 'magWorm', 1, '고철을 던지면 바위도 부서져요'), battle(['boltCact', 'scrapBuzz', 'boltCact'], ['*magWorm']), end('a2', ['magnet', 'cutter', 'bomb'], '새 능력 자석! 고철을 모아 던져요')
    ], O),
    a2: area3('scrap', 'desert', '기중기 언덕', [
      flat(12, ['boltCact'], sc(4, 6, 8)), cranes(40, [[4, 11, 3], [11, 9, 3, 2], [18, 7, 3], [25, 9, 3, 2], [32, 8, 3], [37, 11, 2.6]], [['scrapBuzz', 14, 5], ['scrapBuzz', 28, 5]]), hill([10, 6, 3, 6, 10], ['magWorm', 'boltCact', 'magWorm'], 2), mgate(['magWorm'], 7), battle(['scrapBuzz', 'boltCact'], ['magWorm', 'magWorm', 'boltCact'], ['scrapBuzz', 'boltCact', 'scrapBuzz']), ironT(2), hangs(28, [6, 11, 17, 23], ['boltCact', 'magWorm']),
      ride(42, [[12, 10], [24, 6], [34, 11]], [['scrapBuzz', 18, 4], ['scrapBuzz', 30, 6]], [{ t: 'food', x: 24, y: 2 }]), towers(['magWorm', 'boltCact', 'magWorm']), spike(16, [[2, 10, 2], [8, 8, 2], [13, 10, 2]], ['scrapBuzz']), battle(['boltCact', 'magWorm', 'boltCact'], ['*boltCact', 'scrapBuzz']), S.door('a3')
    ], O),
    a3: area3('scrap', 'desert', '전갈 둥지', [
      hangs(22, [7, 12, 17], ['magWorm']), mgate(['boltCact', 'scrapBuzz'], 7), cranes(34, [[4, 11, 2.6], [11, 8, 2.6, 2.4], [19, 10, 2.6, 2.4], [26, 7, 2.6], [31, 10, 2.6]], [['scrapBuzz', 15, 4], ['scrapBuzz', 24, 4]]), battle(['magWorm', 'boltCact', 'magWorm'], ['scrapBuzz', 'scrapBuzz'], ['boltCact', 'magWorm', 'boltCact']), vault(['boltCact', 'magWorm', 'scrapBuzz'], 'star'), secret(3),
      hangs(32, [6, 10, 16, 20, 27], ['boltCact', 'magWorm', 'boltCact']), cranes(22, [[4, 10, 2.6, 1.5], [11, 8, 2.6, 1.5], [18, 10, 2.6, 1.5]], [['scrapBuzz', 12, 4]]), ironT(4), star(3, ['magWorm', 'boltCact']), mgate(['magWorm', 'boltCact'], 10), battle(['boltCact', 'scrapBuzz', 'boltCact'], ['*magWorm', 'scrapBuzz']), end('boss', ['magnet', 'sword', 'cutter', 'bomb', 'hammer'], '꼬리가 땅에 박힐 때를 노려요')
    ], O),
    boss: arena3('scrap', 'scorp', 18, { e: [{ t: 'scrap', x: 7, y: 13 }, { t: 'scrap', x: 21, y: 13 }] })
  } }
};
