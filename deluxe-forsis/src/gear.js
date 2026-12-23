// 톱니 공장(3-3): 도는 톱니 바퀴 발판 · 쿵쿵 누르는 기계 · 오가는 톱날 · 보스 공장장 로봇(누르는 기계로 유인하기), 그리고 구역
import { newBG } from './scene.js';
import { body as bossBody } from './bossart.js';
import { MORE_ENEMY, SEA_ENEMY } from './sea.js';
import { S, area3, arena3, theme3, plus, floats, HS } from './world3.js';
import { junk } from './scrap.js';
import { ell, eye } from './hd.js';
const TAU = Math.PI * 2, OL = '#1e1c30';
floats('wrenchDrone');
theme3('factory', 'castle', { panel: true, sky: ['#1c2038', '#3a3a5c', '#8a5a50'], stars: false, noSun: true, far: '#2c3050', farLit: '#3c4264', mid: '#262a46', midLit: '#363c5c', near: '#20243c', nearLit: '#30365a', cloud: 'rgba(0,0,0,0)', cloudShade: 'rgba(0,0,0,0)', dirt: '#5a6484', dirtDk: '#1e2238', pebble: '#465070', pebbleLit: '#94a2c4', grass: '#e0a83a', grassLit: '#ffe07a', grassDk: '#7a5420' });

/** 톱니바퀴: 이 n개. hole: 가운데 구멍 크기 */
export function cog(g, x, y, r, n, a, fill, ol, lw = 1.6, hole = .3) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < n; i++) { const q = i * TAU / n, s = TAU / n; for (const [u, R] of [[-.3, .84], [-.2, 1], [.2, 1], [.3, .84]]) g.lineTo(Math.cos(q + u * s) * r * R, Math.sin(q + u * s) * r * R); } g.closePath(); if (hole) { g.moveTo(r * hole, 0); g.arc(0, 0, r * hole, 0, TAU, true); } g.fillStyle = fill; g.fill(); if (ol) { g.strokeStyle = ol; g.lineWidth = lw; g.stroke(); } g.restore();
}
export function gearProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, rnd, clamp, overlap } = C, P = () => C.P(), solid = v => v === 1 || (v >= 4 && v <= 8) || v === 10 || v === 12;
  const floorAt = (q) => { let m = W.map.h; for (let x = Math.floor(q.x0 / T); x <= Math.floor((q.x1 - 1) / T); x++) { let y = Math.floor(q.top / T); while (y < W.map.h && !solid(W.map.get(x, y))) y++; m = Math.min(m, y); } return m * T; };
  return {
    reset() { W.wheels = []; W.presses = []; W.saws = []; W.pressHit = null; W.conv = 0; },
    add(e, x, y) {
      if (e.t === 'wheel') { const R = (e.R || 4) * T, n = e.n || 4, d = e.dir || 1, per = e.per || 440, q = { x, y, R, n, d, per, mt: e.mt }; W.wheels.push(q); for (let i = 0; i < n; i++) W.asts.push({ crane: true, wheel: q, x, y, x0: x, y0: y - R, L: 1.25 * T, dip: 0, px: x, path: f => { const a = i * TAU / n + d * (e.mt ? W.mc : f) * TAU / per; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; } }); }
      else if (e.t === 'press') { const w = (e.w || 3) * T; W.presses.push({ x0: x, x1: x + w, top: y, y, st: 0, t: -(e.ph || 0), per: e.per || 170, lure: !!e.lure, gy: 0, cool: 0 }); }
      else if (e.t === 'saw') W.saws.push({ xa: x, ya: y, xb: (e.x1 === undefined ? e.x : e.x1) * T, yb: (e.y1 === undefined ? e.y : e.y1) * T, per: e.per || 200, ph: e.ph || 0, x, y, r: e.r || 12 });
      else return false; return true;
    },
    update() {
      const p = P(), f = C.frame();
      for (const q of W.presses) {
        const mid = (q.x0 + q.x1) / 2, near = Math.abs(cx(p) - mid) < 300; if (q.cool > 0) q.cool--;
        if (q.st === 0) {
          if (q.lure) { const b = W.boss; if (q.go) { q.go = 0; q.st = 1; q.t = 0; q.gy = floorAt(q); } else if (q.arm > 0) { q.arm--; if (b && !b.dead && Math.abs(cx(b) - mid) < 22 && !(b.under > 0)) { q.st = 1; q.t = 22; q.arm = 0; q.gy = floorAt(q); sfx.guard(); } } else if (!q.cool && p.on && Math.abs(cx(p) - mid) < 18) { q.arm = 260; sfx.capture(); } }
          else if (near && ++q.t >= q.per - 74) { q.st = 1; q.t = 0; q.gy = floorAt(q); if (near) sfx.capture(); } }
        else if (q.st === 1) { if (++q.t > 34) { q.st = 2; q.v = 2; } }
        else if (q.st === 2) {
          q.v = Math.min(16, q.v * 1.5); q.y = Math.min(q.gy, q.y + q.v); const box = { x: q.x0 + 2, y: q.y - 20, w: q.x1 - q.x0 - 4, h: 22 };
          if (overlap(p, box)) C.hurtPlayer(14, mid);
          if (q.y >= q.gy) { q.st = 3; q.t = 0; if (near) { sfx.boom(); Cam.shake(3, 9); } FX.dust(q.x0, q.gy, 4, -1); FX.dust(q.x1, q.gy, 4, 1); for (const e of W.enemies) if (!e.dead && cx(e) > q.x0 - 2 && cx(e) < q.x1 + 2 && Math.abs(e.y + e.h - q.gy) < 30) C.damageEnemy(e, 60, Math.sign(cx(e) - mid) || 1);
            let br = 0; for (let x = Math.floor(q.x0 / T); x < q.x1 / T; x++) for (let k = 0; k < 2; k++) { const ty = Math.floor(q.gy / T) + k; if ([4, 6, 7, 10].includes(W.map.get(x, ty))) { C.breakTile(x, ty); br = 1; } } if (br) q.t = 22; const b = W.boss; if (b && Math.abs(cx(b) - mid) < 36) W.pressHit = q; q.cool = 200; }
        } else if (q.st === 3) { if (++q.t > 26) q.st = 4; } else { q.y -= 2; if (q.y <= q.top) { q.y = q.top; q.st = 0; q.t = 0; } }
        if (q.st > 2 && overlap(p, { x: q.x0, y: q.top, w: q.x1 - q.x0, h: q.y - q.top })) { const v = p.vx; p.vx = cx(p) < mid ? -4 : 4; C.moveX(W.map, p); p.vx = v; }
      }
      for (const q of W.saws) { const u = .5 - .5 * Math.cos((f + q.ph) * TAU / q.per); q.x = q.xa + (q.xb - q.xa) * u; q.y = q.ya + (q.yb - q.ya) * u; if (Math.hypot(clamp(q.x, p.x, p.x + p.w) - q.x, clamp(q.y, p.y, p.y + p.h) - q.y) < q.r - 1) C.hurtPlayer(10, q.x); }
      if (W.conv && p.on) { const v = p.vx; p.vx = W.conv; C.moveX(W.map, p); p.vx = v; }
    },
    drawBack(g, x, y, w, h, t) {
      if (!W.area || W.area.theme !== 'factory' || newBG()) return; const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, '#23284a'); G.addColorStop(.7, '#454468'); G.addColorStop(1, '#6e5260'); g.fillStyle = G; g.fillRect(x - 2, y - 2, w + 4, h + 4);
      const lay = (par, st, fn) => { const o = x * par; for (let i = Math.floor((x - o) / st) - 1; i < (x - o + w) / st + 1; i++) fn(i * st + o, i); };
      lay(.75, 150, (X, i) => { g.fillStyle = '#ffb86a'; g.globalAlpha = .5 + .1 * Math.sin(t * .03 + i); g.beginPath(); g.roundRect(X + 20, 92, 56, 62, [28, 28, 0, 0]); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#2e3154'; g.lineWidth = 4; g.beginPath(); g.moveTo(X + 48, 90); g.lineTo(X + 48, 156); g.moveTo(X + 18, 124); g.lineTo(X + 78, 124); g.stroke(); });
      lay(.6, 230, (X, i) => { const r = 46 + HS(i, 2) * 22, d = i % 2 ? 1 : -1; cog(g, X + 60, 150 - HS(i, 3) * 40, r, 14, t * .004 * d, '#343a60', null); cog(g, X + 60 + r * 1.28, 176, r * .55, 9, -t * .008 * d, '#3e446c', null); });
      lay(.4, 190, (X, i) => { g.fillStyle = '#2a2f50'; g.fillRect(X, y - 2, 14, h + 4); g.fillStyle = '#3a4068'; g.fillRect(X + 2, y - 2, 3, h + 4); g.fillStyle = '#2a2f50'; g.fillRect(X - 4, 118, 22, 7); g.fillRect(X, 190 - HS(i, 6) * 30, 190, 9); g.fillStyle = '#4a527e'; g.fillRect(X, 191 - HS(i, 6) * 30, 190, 2); if (HS(i, 7) < .5) { const u = (t * .01 + i * .3) % 1; g.fillStyle = `rgba(230,230,250,${.35 * (1 - u)})`; g.beginPath(); g.arc(X + 60 + u * 16, 184 - HS(i, 6) * 30 - u * 46, 5 + u * 12, 0, TAU); g.fill(); } });
    },
    draw(g, x, w, t) {
      const see = X => X > x - 120 && X < x + w + 120; for (const q of W.wheels) if (see(q.x)) wheel(g, q, W, q.mt ? W.mc : t);
      for (const q of W.saws) if (see(q.x)) { g.strokeStyle = '#12121f'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.xa, q.ya); g.lineTo(q.xb + .1, q.yb); g.stroke(); g.strokeStyle = '#6a749a'; g.lineWidth = 2; g.stroke(); cog(g, q.x, q.y, q.r + 1.5, 12, t * .3, '#e4ecfa', OL, 1.5, .28); g.fillStyle = '#ff5a4a'; g.beginPath(); g.arc(q.x, q.y, 3.4, 0, TAU); g.fill(); g.stroke(); }
      for (const q of W.presses) if (see(q.x0)) { const c = q.arm > 0 ? '#ffd23a' : q.st === 1 || q.st === 2 ? '#ff5a4a' : '#8a7a4a', gy = q.gy || (q.gy = floorAt(q)); if (q.lure) { const d = q.arm > 0 || q.st ? 2 : 6; g.strokeStyle = OL; g.lineWidth = 1.6; g.fillStyle = c === '#8a7a4a' ? '#ffd23a' : c; g.beginPath(); g.roundRect(q.x0 + 4, gy - d, q.x1 - q.x0 - 8, d + 1, [3, 3, 0, 0]); g.fill(); g.stroke(); if (!q.arm && !q.st && !q.cool) { const Y = gy - 20 + Math.sin(t * .1) * 3, X = (q.x0 + q.x1) / 2; g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(X - 6, Y - 6); g.lineTo(X + 6, Y - 6); g.lineTo(X, Y + 3); g.closePath(); g.fill(); g.stroke(); } } g.fillStyle = c; g.globalAlpha = q.arm > 0 || q.st === 1 ? .6 + .4 * Math.sin(t * .5) : .55; for (let X = q.x0; X < q.x1 - 2; X += 8) { g.beginPath(); g.moveTo(X, gy + 4); g.lineTo(X + 4, gy); g.lineTo(X + 8, gy); g.lineTo(X + 4, gy + 4); g.fill(); } g.globalAlpha = 1; }
    },
    drawFront(g, x, w, t) { for (const q of W.presses) if (q.x1 > x - 40 && q.x0 < x + w + 40) press(g, q, t); if (W.conv) { const d = Math.sign(W.conv); g.fillStyle = 'rgba(255,224,102,.8)'; for (let X = Math.floor(x / 30) * 30; X < x + w; X += 30) { const u = X + (t * d % 30); g.beginPath(); g.moveTo(u - d * 5, 227); g.lineTo(u + d * 5, 231); g.lineTo(u - d * 5, 235); g.closePath(); g.fill(); } } }
  };
}
function press(g, q, t) {
  const X = (q.x0 + q.x1) / 2, w = q.x1 - q.x0, sh = q.st === 1 ? Math.sin(t * 2.4) * 1.4 : 0, H = 30, y = q.y - H; g.save(); g.translate(sh, 0); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.8;
  const R = g.createLinearGradient(X - 7, 0, X + 7, 0); R.addColorStop(0, '#8a96b4'); R.addColorStop(.35, '#f0f6ff'); R.addColorStop(1, '#5a6484'); g.fillStyle = R; g.fillRect(X - 6, q.top - 190, 12, y - q.top + 194); g.strokeRect(X - 6, q.top - 190, 12, y - q.top + 194);
  const G = g.createLinearGradient(q.x0, 0, q.x1, 0); G.addColorStop(0, '#9aa6c6'); G.addColorStop(.4, '#dce4f6'); G.addColorStop(1, '#5e688a'); g.fillStyle = G; g.beginPath(); g.moveTo(q.x0 + 6, y); g.lineTo(q.x1 - 6, y); g.lineTo(q.x1 - 1, y + 9); g.lineTo(q.x1 - 1, y + H); g.lineTo(q.x0 + 1, y + H); g.lineTo(q.x0 + 1, y + 9); g.closePath(); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.rect(q.x0 + 2, y + H - 9, w - 4, 8); g.clip(); g.fillStyle = '#ffcc33'; g.fillRect(q.x0, y + H - 9, w, 9); g.fillStyle = '#2a2438'; for (let i = -1; i < w / 10 + 1; i++) { g.beginPath(); g.moveTo(q.x0 + i * 10, y + H); g.lineTo(q.x0 + i * 10 + 8, y + H - 9); g.lineTo(q.x0 + i * 10 + 13, y + H - 9); g.lineTo(q.x0 + i * 10 + 5, y + H); g.fill(); } g.restore();
  const hot = q.st === 1 || q.st === 2, on = q.arm > 0; g.fillStyle = hot ? (t % 8 < 4 ? '#ff4a3a' : '#ffb0a0') : on ? (t % 20 < 12 ? '#ffe04a' : '#a8842a') : q.st ? '#6a6a80' : '#7ae08a'; g.beginPath(); g.arc(X, y + 11, 5.4, 0, TAU); g.fill(); g.stroke(); if (hot || on) { g.fillStyle = hot ? 'rgba(255,90,70,.25)' : 'rgba(255,224,90,.25)'; g.beginPath(); g.arc(X, y + 11, 13, 0, TAU); g.fill(); } g.restore();
}
function wheel(g, q, W, t) {
  const a = q.d * t * TAU / q.per; g.strokeStyle = OL; g.lineWidth = 7; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x, q.y + 200); g.stroke(); g.strokeStyle = '#4a5478'; g.lineWidth = 4; g.stroke(); cog(g, q.x, q.y, q.R + 5, 20, a, '#6e7aa2', OL, 2, .74); g.save(); g.translate(q.x, q.y); g.rotate(a); g.strokeStyle = OL; g.lineWidth = 9; for (let i = 0; i < q.n; i++) { g.rotate(TAU / q.n); g.beginPath(); g.moveTo(6, 0); g.lineTo(q.R * .8, 0); g.stroke(); } g.strokeStyle = '#8a96be'; g.lineWidth = 5.6; for (let i = 0; i < q.n; i++) { g.rotate(TAU / q.n); g.beginPath(); g.moveTo(6, 0); g.lineTo(q.R * .8, 0); g.stroke(); } g.restore(); cog(g, q.x, q.y, 15, 10, -a * 2, '#ffcc33', OL, 1.8, .34);
  for (const s of W.asts) if (s.wheel === q) { g.fillStyle = '#ffe07a'; g.strokeStyle = OL; g.lineWidth = 1.7; const G = g.createLinearGradient(0, s.y - 1, 0, s.y + 9); G.addColorStop(0, '#ffe07a'); G.addColorStop(.35, '#e0a83a'); G.addColorStop(1, '#7a5420'); g.fillStyle = G; g.beginPath(); g.roundRect(s.x - s.L - 2, s.y - 1, s.L * 2 + 4, 9, 3); g.fill(); g.stroke(); g.fillStyle = '#e8eefc'; g.beginPath(); g.arc(s.x, s.y + 4, 3, 0, TAU); g.fill(); g.stroke(); }
}

/* ---------- 적 ---------- */
Object.assign(SEA_ENEMY, {
  boltGuard: { name: '대포 병정', hp: 18, ab: 'hammer', w: 14, h: 17, ai: 'walk', sp: .5, col: '#c8d2e6' },
  wrenchDrone: { name: '외눈 드론', hp: 12, ab: 'spark', w: 18, h: 12, ai: 'float', air: true, col: '#ffcc33' },
  windBomb: { name: '데굴 폭탄', hp: 16, ab: 'bomb', w: 15, h: 15, ai: 'tuck', sp: .45, col: '#6a6a90' }
});
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'boltGuard') { const s = Math.sin(t * .26) * 2.4; g.save(); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.2; for (const d of [-1, 1]) { g.fillStyle = '#4a5478'; g.beginPath(); g.ellipse(d * 3.4 + s * d, -1.6, 3.2, 2, 0, 0, TAU); g.fill(); g.stroke(); } const G = g.createLinearGradient(-6, 0, 6, 0); G.addColorStop(0, '#f4f8ff'); G.addColorStop(.55, '#b4c0d8'); G.addColorStop(1, '#7682a4'); g.fillStyle = G; g.beginPath(); g.roundRect(-5, -13, 10, 10.6, 2); g.fill(); g.stroke(); g.strokeStyle = 'rgba(30,28,48,.5)'; for (const y of [-6.6, -4.4]) { g.beginPath(); g.moveTo(-5, y + 1); g.lineTo(5, y - .6); g.stroke(); }
    g.strokeStyle = OL; g.fillStyle = '#ffcc33'; g.beginPath(); g.moveTo(-8, -14); g.lineTo(-5, -19.6); g.lineTo(5, -19.6); g.lineTo(8, -14); g.lineTo(6, -12); g.lineTo(-6, -12); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#7a5420'; g.fillRect(-3.4, -17.4, 6.8, 1.8); eye(g, 1, -10, 1.8, 1, .8); eye(g, 4.4, -10, 1.6, 1, .8); g.fillStyle = '#e4ecfa'; g.save(); g.translate(8, -6); g.rotate(-.5 + s * .06); g.fillRect(-1, -7, 2, 10); g.strokeRect(-1, -7, 2, 10); g.fillStyle = '#8a96b4'; g.fillRect(-3.6, -10, 7.2, 4); g.strokeRect(-3.6, -10, 7.2, 4); g.restore(); g.restore(); return true; }
  if (e.k === 'wrenchDrone') { g.save(); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.2; const u = Math.cos(t * .9); for (const d of [-1, 1]) { g.fillStyle = 'rgba(230,240,255,.8)'; g.beginPath(); g.ellipse(d * 8, -13, Math.abs(u) * 6 + 1, 1.3, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(d * 8, -12.6); g.lineTo(d * 6, -8); g.stroke(); } const G = g.createLinearGradient(0, -11, 0, 0); G.addColorStop(0, '#ffe89a'); G.addColorStop(1, '#d08a1a'); g.fillStyle = G; g.beginPath(); g.roundRect(-8, -10, 16, 8.6, 4); g.fill(); g.stroke(); g.fillStyle = '#20243c'; g.beginPath(); g.arc(3, -5.8, 3.4, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#7af0ff'; g.beginPath(); g.arc(3.6, -5.8, 1.6, 0, TAU); g.fill(); g.strokeStyle = OL; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-3, -1.6); g.lineTo(-3, 3); g.stroke(); g.strokeStyle = '#c8d2e6'; g.lineWidth = 1.8; g.stroke(); junk(g, 0, -3, 4.6, 3.4, t * .1); g.restore(); return true; }
  if (e.k === 'windBomb') { const r = e.roll > 0, s = e.tuck > 0 ? Math.sin(t * 2) : 0; g.save(); g.translate(s, -7.6); if (r) g.rotate(t * .3); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.2; if (!r) { const w = Math.sin(t * .3) * 1.6; for (const d of [-1, 1]) { g.fillStyle = '#ffcc33'; g.beginPath(); g.ellipse(d * 3.4 + w * d, 6.4, 3, 1.8, 0, 0, TAU); g.fill(); g.stroke(); } } g.save(); g.translate(-7, 0); g.scale(1, Math.cos(t * .12)); g.fillStyle = '#ffcc33'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(-3.4, d * 2.6, 2.6, 2.3, 0, 0, TAU); g.fill(); g.stroke(); } g.restore(); const G = g.createRadialGradient(-2, -3, 1, 0, 0, 8); G.addColorStop(0, e.tuck > 0 ? '#ff9a8a' : '#a8a8d0'); G.addColorStop(1, e.tuck > 0 ? '#9a2a3a' : '#3a3a5e'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 7.4, 0, TAU); g.fill(); g.stroke(); eye(g, 1.4, -.8, 2, 1, 1); eye(g, 5, -.8, 1.7, 1, 1); g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -7.4); g.quadraticCurveTo(1, -11, 4, -11.4); g.stroke(); g.fillStyle = t % 8 < 4 ? '#ffe066' : '#ff7a3a'; g.beginPath(); g.arc(4.6, -11.6, e.tuck > 0 ? 2.8 : 1.7, 0, TAU); g.fill(); g.restore(); return true; }
  return false;
});

/* ---------- 보스: 공장장 로봇. 노란 판을 밟아 기계를 켜고 그 밑으로 불러들인다 ---------- */
export function foremanBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer, overlap } = C, P = () => C.P(), FY = 224, L = 20, R = 428, side = b => Math.sign(cx(P()) - cx(b)) || 1;
  const ACTS = [
    { id: 'charge', w: 3.4, must: b => (b.count || 0) === 0 || W.presses.some(q => q.arm > 40) && b.last !== 'charge', run(b, t) {   // 돌격: 준비된 기계 밑을 지나면 쿵
      if (t === 1) { b.face = side(b); b.lockFace = true; b.warn = 34; sfx.guard(); } if (t < 36) { b.shk = 1; return; } b.shk = 0; b.fast = true; b.wk += .5; b.x += b.face * (b.phase === 1 ? 2.8 : 3.5); if (t % 5 === 0) FX.dust(cx(b) - b.face * 18, FY, 1); if (t % 14 === 0) sfx.stone(); const past = (cx(b) - cx(P())) * b.face; if (b.x < L || b.x > R - b.w) { b.x = clamp(b.x, L, R - b.w); Cam.shake(3, 9); sfx.boom(); b.fast = false; return true; } if (past > 96 || t > 190) { b.fast = false; return true; } } },
    { id: 'fist', w: 2.6, run(b, t) {   // 로켓 주먹: 갔다가 돌아온다
      if (t === 1) { b.face = side(b); b.lockFace = true; b.tele = 30; b.warn = 26; sfx.slide(); } const n = b.phase === 1 ? 1 : 2; for (let i = 0; i < n; i++) if (t === 32 + i * 34) { b.fists = (b.fists || 0) + 1; W.eshots.push({ k: 'rfist', x: cx(b) + b.face * 22 - 11, y: FY - (i ? 46 : 23), w: 22, h: 18, vx: b.face * 3.4, vy: 0, d: b.face, life: 400, dmg: 12 }); sfx.bombThrow(); } if (t > 40 + n * 34 && !W.eshots.some(s => s.k === 'rfist') || t > 330) { b.fists = 0; return true; } } },
    { id: 'cogs', w: 2.4, run(b, t) {   // 통통 튀는 톱니
      if (t === 1) { b.face = side(b); b.tele = 26; sfx.capture(); } const n = b.phase === 1 ? 3 : 5; if (t >= 28 && (t - 28) % 22 === 0 && (t - 28) / 22 < n) { W.eshots.push({ k: 'bcog', x: cx(b) + b.face * 14 - 8, y: b.y - 4, w: 16, h: 16, vx: b.face * (1.5 + (t - 28) / 22 % 3 * .5), vy: -2.6, g: .15, life: 260, dmg: 9 }); sfx.spit(); b.tele = 8; } return t > 60 + n * 22; } },
    { id: 'stomp', w: 2.4, run(b, t) {   // 뛰어올라 쿵
      if (t === 1) { b.face = side(b); b.warn = 26; sfx.guard(); } if (t < 28) { b.sq = 1; return; } b.sq = 0; if (t === 28) { b.air = true; b.vy2 = -6.4; b.vx2 = clamp((cx(P()) - cx(b)) / 58, -3, 3); sfx.jump(); b.goal = clamp(cx(P()), 44, 404); } if (b.air) { b.vy2 += .22; b.y += b.vy2; b.x = clamp(b.x + b.vx2, L, R - b.w); if (b.vy2 > 0 && b.y + b.h >= FY) { b.air = false; b.y = FY - b.h; Cam.shake(5, 13); sfx.boom(); FX.dust(cx(b), FY, 10); for (const d of [-1, 1]) W.eshots.push({ k: 'wave', x: cx(b) - 6, y: FY - 10, w: 12, h: 10, vx: d * 2.3, vy: 0, life: 70, dmg: 9 }); b.hold = t; bossTouch(b, 14); } return; } return t > b.hold + 30; } },
    { id: 'line', w: 3, p2: true, must: b => !b.lSeen, run(b, t) {   // 공장 전체 가동: 바닥 띠 + 기계가 차례로 쿵
      if (t === 1) { b.lSeen = true; b.face = cx(b) < 224 ? 1 : -1; b.lockFace = true; b.warn = 40; b.tele = 40; sfx.void(); toast('기계가 차례로 내려와요! 불이 꺼진 곳으로 피해요', 2000); } b.x = clamp(b.x - b.face * 1.6, L, R - b.w); W.conv = t > 40 && t < 260 ? (Math.floor(t / 110) % 2 ? -1 : 1) * .9 : 0; const o = b.face > 0 ? [2, 1, 0] : [0, 1, 2]; for (let i = 0; i < 6; i++) if (t === 44 + i * 40) { const q = W.presses[o[i % 3]]; if (q && q.st === 0) { q.arm = 0; q.go = 1; } } return t > 320; } }
  ];
  return b => {
    if (b.wk === undefined) { b.wk = 0; b.cap = 16; b.steel = true; b.y = FY - b.h; b.x = 320; b.idle = 50; } b.vy = 0; b.fast = false; if (!b.air) b.y = FY - b.h;
    if (b.t === 20) toast('노란 줄무늬를 밟아 기계를 켜고, 보스를 밑으로 불러요!', 2800);
    if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('공장장 로봇이 화났어요!'); sfx.boom(); }
    for (const s of W.eshots) {
      if (s.k === 'rfist') { if (!s.back && (s.x < 16 || s.x + s.w > 432)) { s.back = true; Cam.shake(2, 7); sfx.stone(); } if (s.back) { const d = cx(b) - cx(s); s.vx = clamp(s.vx + Math.sign(d) * .16, -3.6, 3.6); s.y += (b.y + 22 - s.y) * .02; if (Math.abs(d) < 26) { s.life = 0; sfx.guard(); } } }
      if (s.k === 'bcog') { s.rot = (s.rot || 0) + s.vx * .12; if (s.y + s.h >= FY && s.vy > 0) { s.y = FY - s.h; s.vy = -3.5; sfx.capture(); } if (s.x < 14 || s.x + s.w > 434) { s.life = 0; FX.burst(cx(s), cy(s), '#ffcc33', 8, 2); dropBits(cx(s), s.y, 1); } }
    }
    if (W.pressHit) { const q = W.pressHit; W.pressHit = null; if (!(b.air && b.y + b.h < q.gy - 30)) { b.air = false; b.y = FY - b.h; b.hp = Math.max(1, b.hp - 34); b.flash = 10; b.act = null; b.dizzy = 170; b.idle = 30; W.conv = 0; b.fists = 0; b.shk = 0; sfx.boom(); Cam.shake(6, 16); FX.burst(cx(b), b.y + 10, '#ffcc33', 26, 3.2); FX.text(cx(b), b.y - 14, '쿵!!', '#ffe066'); dropBits(cx(b), b.y, 3); } }
    if (b.dizzy > 0) { b.dizzy--; b.lockFace = true; b.flat = Math.min(1, (b.flat || 0) + .3); if (b.dizzy < 16) b.flat = b.dizzy / 16; if (b.dizzy === 0) { b.lockFace = false; b.flat = 0; b.act = null; } return; }
    if (!b.act) { W.conv = 0; b.face = side(b); const d = cx(P()) - cx(b); if (Math.abs(d) > 70) { b.x = clamp(b.x + Math.sign(d) * .7, L, R - b.w); b.wk += .16; } }
    bossBrain(b, ACTS, [48, 28]); if (b.fast) bossTouch(b, 13);
  };
}
export function drawForeman(g, b, t, calmFace) {
  const f = b.face || -1, X = b.x + b.w / 2, B = b.y + b.h, mad = b.phase === 2 && !b.calm, diz = b.dizzy > 0, k = b.flat || 0, body = mad ? ['#ffb0a0', '#d85a5a', '#7a2a44'] : ['#c8d4ee', '#8290b8', '#454e78']; if (!b.calm && bossBody(g, 'foreman', b, t)) return; g.save(); g.translate(X, B); g.scale(f * (1 + k * .28), 1 - k * .36 - (b.sq ? .14 : 0)); if (b.shk) g.translate(Math.sin(t * 2) * 1.2, 0); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = OL; g.lineWidth = 2;
  const wk = Math.sin(b.wk || 0) * 4 * (b.calm ? 0 : 1); for (const d of [-1, 1]) { g.fillStyle = '#3a4064'; g.beginPath(); g.rect(d * 9 - 4 + wk * d * .5, -12, 8, 8); g.fill(); g.stroke(); g.fillStyle = '#ffcc33'; g.beginPath(); g.roundRect(d * 10 - 8 + wk * d, -6 - Math.max(0, wk * d), 17, 7, 3); g.fill(); g.stroke(); }
  const arm = (d, back) => { const out = b.fists > (back ? 1 : 0), up = b.tele > 0 || b.calm && d > 0 ? -.9 : 0, x = d * 20, y = -32, hx = x + d * 8 + 2, hy = diz ? -10 : up ? -46 : -16 + Math.sin(t * .1 + d) * 1.5; g.lineWidth = 9; g.strokeStyle = OL; g.beginPath(); g.moveTo(x, y); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = '#5a648e'; g.lineWidth = 5.4; g.stroke(); g.strokeStyle = OL; g.lineWidth = 2; if (!out) glove(g, hx, hy, 9, d > 0 ? 1 : -1, body); else { g.fillStyle = '#3a4064'; g.beginPath(); g.arc(hx, hy, 4.4, 0, TAU); g.fill(); g.stroke(); } };
  arm(-1, true); const G = g.createLinearGradient(-22, 0, 22, 0); G.addColorStop(0, body[0]); G.addColorStop(.5, body[1]); G.addColorStop(1, body[2]); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, -11); g.lineTo(-22, -34); g.quadraticCurveTo(-22, -42, -14, -42); g.lineTo(14, -42); g.quadraticCurveTo(22, -42, 22, -34); g.lineTo(18, -11); g.quadraticCurveTo(0, -7, -18, -11); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(30,28,48,.4)'; for (const [x, y] of [[-17, -37], [17, -37], [-14, -14], [14, -14]]) { g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); } g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(-8, -19, 6, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#ff4a4a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-8, -19); const na = mad ? -.2 + Math.sin(t * .8) * .2 : -2.2 + Math.sin(t * .06) * .4; g.lineTo(-8 + Math.cos(na) * 4.4, -19 + Math.sin(na) * 4.4); g.stroke(); cog(g, 10, -18, 6, 8, t * (b.calm ? .01 : .05), '#ffcc33', OL, 1.4, .3);
  g.strokeStyle = OL; g.lineWidth = 2; g.fillStyle = '#20243c'; g.beginPath(); g.roundRect(-14, -40, 32, 14, 6); g.fill(); g.stroke();
  if (b.calm) { g.fillStyle = '#e8f4ff'; g.beginPath(); g.roundRect(-13, -39, 30, 14, 6); g.fill(); calmFace(g, 3, -33, 6, 3.4, t, 12); } else for (const x of [-3, 10]) { if (diz) { g.strokeStyle = '#ffe066'; g.lineWidth = 1.6; g.beginPath(); for (let a = 0; a < 10; a++) g.lineTo(x + Math.cos(a + t * .2) * a * .42, -33 + Math.sin(a + t * .2) * a * .42); g.stroke(); continue; } g.fillStyle = mad ? '#ff5a4a' : '#ffd23a'; g.beginPath(); g.ellipse(x, -33, 4, 3.8, 0, 0, TAU); g.fill(); g.fillStyle = '#20243c'; g.beginPath(); g.moveTo(x - 5, -38); g.lineTo(x + 5, -38 + (x > 3 ? 0 : 3)); g.lineTo(x + 5, -36 + (x > 3 ? -1 : 2)); g.lineTo(x - 5, -36 + (x > 3 ? 2 : -1)); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 1, -34, 1.1, 0, TAU); g.fill(); }
  g.fillStyle = '#6a4028'; g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); g.moveTo(3, -27); g.quadraticCurveTo(10, -30, 18, -25); g.quadraticCurveTo(21, -23, 23, -26); g.quadraticCurveTo(21, -18, 13, -20.5); g.quadraticCurveTo(7, -21, 3, -23.4); g.quadraticCurveTo(-1, -21, -7, -20.5); g.quadraticCurveTo(-15, -18, -17, -26); g.quadraticCurveTo(-15, -23, -12, -25); g.quadraticCurveTo(-4, -30, 3, -27); g.closePath(); g.fill(); g.stroke();   // 콧수염
  g.fillStyle = '#ffcc33'; g.lineWidth = 2; g.beginPath(); g.moveTo(-17, -41); g.quadraticCurveTo(-16, -56, 1, -57); g.quadraticCurveTo(18, -56, 19, -41); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe89a'; g.beginPath(); g.ellipse(-6, -50, 3, 4.4, .4, 0, TAU); g.fill(); g.fillStyle = '#e0a020'; g.beginPath(); g.roundRect(-21, -43, 46, 5, 2.5); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-2, -53, 8, 7, 2); g.fill(); g.stroke(); if (mad || b.fast) { const u = (t * .06) % 1; g.fillStyle = `rgba(240,240,255,${.7 * (1 - u)})`; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * (22 + u * 14), -46 - u * 12, 3 + u * 6, 0, TAU); g.fill(); } } arm(1, false); g.restore();
}
function glove(g, x, y, r, d, c) { g.save(); g.translate(x, y); g.scale(d, 1); const G = g.createRadialGradient(-2, -3, 1, 0, 0, r * 1.2); G.addColorStop(0, '#ffe89a'); G.addColorStop(1, '#d08a1a'); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.roundRect(-r, -r * .86, r * 2.1, r * 1.72, r * .55); g.fill(); g.stroke(); g.lineWidth = 1.2; for (const u of [-.36, .1]) { g.beginPath(); g.moveTo(r * .35, u * r); g.lineTo(r * 1.06, u * r); g.stroke(); } g.restore(); }
export function drawGearShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'rfist') { const d = Math.sign(s.vx) || 1; g.fillStyle = t % 4 < 2 ? '#ffb04a' : '#ffe066'; g.beginPath(); g.moveTo(X - d * 9, Y - 5); g.lineTo(X - d * (20 + Math.sin(t) * 5), Y); g.lineTo(X - d * 9, Y + 5); g.fill(); glove(g, X, Y, 10.5, s.d); return true; }
  if (s.k === 'bcog') { cog(g, X, Y, 9.6, 8, s.rot || 0, '#ffcc33', OL, 1.7, .34); return true; }
  return false;
}

/* ---------- 구역 ---------- */
const { flat, hill, pit, spike, vault, towers, ride, battle, box, secret, star, end } = S, sign = (x, s) => ({ t: 'sign', x, y: 8.6, s });
/** 톱니 바퀴 건너기: n개. 발판이 왼쪽에서 올라와 오른쪽으로 내려간다 */
const wheels = (n, ens = [], per = 440) => { const w = n * 11 + 1, s = pit(w, [], { en: ens, way: [...Array(n)].map((_, i) => [3 + 6 + i * 11, 10, 'wheel', 3 + 10.5 + i * 11]) }); return { ...s, open: true, e: [...s.e, ...[...Array(n)].map((_, i) => ({ t: 'wheel', x: 3 + 6 + i * 11, y: 11, R: 4, per }))] }; };
/** 누르는 기계 길: xs = 기계 왼쪽 칸 */
export const presses = (w, xs, ks = [], ex = [], per = 170) => { const s = flat(w, ks, ex); return { ...s, open: true, e: [...s.e, ...xs.map((x, i) => ({ t: 'press', x, y: 8, w: 3, ph: i * 55 % per, per }))] }; };
const belted = (s, a, b, dir) => plus(s, { t: 'belt', x: a, x1: b, y: 14, dir });
/** 톱날 길: L = [x, y, x1, y1, 주기, 시작] */
export const saws = (w, L, ks = [], cl = []) => { const s = flat(w, ks); return { ...s, open: true, p: cl.map(([x, y, n]) => ['line', x, y, n, '=']), e: [...s.e, ...L.map(([x, y, x1, y1, per, ph]) => ({ t: 'saw', x, y, x1, y1, per, ph }))], way: [...cl.map(([x, y, n]) => [x + (n - 1) / 2, y - 1]), [w - 1, 13]] }; };
/** 기계가 바위를 깨 주는 상자 */
const crush = (id) => plus({ ...box('R', 'boltGuard', id, '누르는 기계가 바위를 깨 줘요'), open: true, way: [[7, 13], [9, 9], [13, 9], [16, 13]] }, { t: 'press', x: 10, y: 6, w: 3, per: 210 });
export const STAGE33 = {
  '3-3': { id: '3-3', name: '톱니 공장', crystals: 5, areas: {
    main: area3('factory', 'gear', '톱니 공장', [
      flat(12, ['boltGuard']), presses(26, [8, 15, 21], ['windBomb', 'boltGuard']), wheels(1, [['wrenchDrone', 6, 6]]), hill([10, 6, 10], ['boltGuard', 'windBomb'], 1), crush(0), battle(['boltGuard', 'windBomb'], ['wrenchDrone', 'boltGuard', 'wrenchDrone'], ['windBomb', 'boltGuard', 'windBomb']), saws(26, [[6, 13.4, 12, 13.4, 170, 0], [16, 13.4, 22, 13.4, 170, 85]], ['wrenchDrone'], [[7, 11, 3], [17, 11, 3]]),
      wheels(2, [['wrenchDrone', 12, 5]]), vault(['boltGuard', 'windBomb', 'boltGuard'], 'belt'), belted(presses(30, [7, 14, 21], ['windBomb']), 4, 27, 1), S.attic(['boltGuard', 'windBomb', 'boltGuard'], 'belt'), battle(['windBomb', 'wrenchDrone', 'windBomb'], ['*boltGuard']), end('a2', ['hammer', 'spark', 'magnet'], '능력을 골라 다음 구역으로!')
    ]),
    a2: area3('factory', 'gear', '바퀴 굴뚝', [
      flat(12, ['windBomb']), wheels(3, [['wrenchDrone', 12, 5], ['wrenchDrone', 23, 5]]), hill([10, 6, 3, 6, 10], ['boltGuard', 'windBomb', 'boltGuard'], 2), belted(presses(32, [6, 12, 18, 24], ['boltGuard', 'boltGuard'], [], 150), 3, 29, -1), battle(['boltGuard', 'wrenchDrone'], ['windBomb', 'windBomb', 'boltGuard'], ['wrenchDrone', 'boltGuard', 'wrenchDrone']), crush(1), towers(['boltGuard', 'windBomb', 'boltGuard'], { spike: true }),
      ride(42, [[12, 10], [24, 6], [34, 11]], [['wrenchDrone', 18, 4], ['wrenchDrone', 30, 6]], [{ t: 'food', x: 24, y: 2 }]), saws(30, [[5, 13.4, 13, 13.4, 160, 0], [13, 8, 13, 13.4, 150, 40], [16, 13.4, 25, 13.4, 170, 80]], ['wrenchDrone'], [[6, 11, 2], [10, 9, 2], [16, 10, 2], [21, 10, 2]]), box('X', 'windBomb', 2, '금 간 철 상자: 폭탄으로 쾅!'), battle(['windBomb', 'boltGuard', 'windBomb'], ['*windBomb', 'wrenchDrone']), S.door('a3')
    ]),
    a3: area3('factory', 'gear', '공장장의 방 앞', [
      belted(presses(28, [6, 13, 20], ['boltGuard'], [], 140), 3, 25, 1), wheels(2, [['wrenchDrone', 6, 5], ['wrenchDrone', 17, 5]], 380), secret(3), vault(['windBomb', 'boltGuard', 'wrenchDrone'], 'belt'), battle(['boltGuard', 'boltGuard'], ['wrenchDrone', 'windBomb', 'wrenchDrone'], ['windBomb', 'boltGuard', 'windBomb']), saws(28, [[5, 13.4, 11, 13.4, 140, 0], [12, 13.4, 18, 13.4, 140, 70], [19, 13.4, 25, 13.4, 140, 0]], ['wrenchDrone', 'wrenchDrone'], [[7, 11, 2], [14, 11, 2], [21, 11, 2]]),
      wheels(3, [['wrenchDrone', 12, 5], ['wrenchDrone', 23, 5]], 400), crush(4), spike(16, [[2, 10, 2], [8, 8, 2], [13, 10, 2]], ['wrenchDrone']), presses(30, [5, 9, 16, 20, 25], ['windBomb', 'boltGuard'], [], 150), battle(['windBomb', 'boltGuard', 'windBomb'], ['*boltGuard', 'windBomb']), end('boss', ['hammer', 'sword', 'spark', 'bomb', 'magnet'], '노란 줄무늬를 밟으면 기계가 켜져요')
    ]),
    boss: arena3('factory', 'foreman', 20, { e: [5, 12.5, 20].map(x => ({ t: 'press', x, y: 8, w: 3, lure: true })) })
  } }
};
