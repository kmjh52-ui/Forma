// 부서진 공장(4-4): 모든 기계가 함께 움직였다 멈춘다(움직일 때는 위험, 멈춘 순간 지나가기) · 불기둥·쾅 망치·건너가는 발판·바퀴 · 보스 옛 공장 거인(멈춘 순간 몸을 타고 오르기), 그리고 구역
import { newBG } from './scene.js';
import { giantArt, fist as ironFist } from './bossart.js';
import { MORE_ENEMY, SEA_ENEMY } from './sea.js';
import { S, area3, arena3, theme3, plus, flies, HS } from './world3.js';
import { cog } from './gear.js';
import { noxSky } from './sky.js';
import { ell, eye } from './hd.js';
const TAU = Math.PI * 2, OL = '#141226', GO = 160, STOP = 130, ALL = GO + STOP;
flies('eyeBolt');
theme3('ruinfac', 'castle', { panel: true, sky: ['#0c0c20', '#24244c', '#6a4a5a'], stars: true, noSun: true, far: '#1a1c3a', farLit: '#2a2c54', mid: '#181a36', midLit: '#26284c', near: '#14162e', nearLit: '#22244a', cloud: 'rgba(0,0,0,0)', cloudShade: 'rgba(0,0,0,0)', dirt: '#4a4a72', dirtDk: '#16162c', pebble: '#363660', pebbleLit: '#8486b8', grass: '#d8963a', grassLit: '#ffd88a', grassDk: '#6a4222' });
export function ruinProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, overlap } = C, P = () => C.P(), here = () => W.area && W.area.theme === 'ruinfac';
  const lampC = t => W.mstop ? '#6ac8ff' : W.mwarn ? (t % 10 < 5 ? '#ffe066' : '#8a6a2a') : '#ff5a4a';
  const lamp = (g, x, y, t, r = 4.6) => { const c = lampC(t); g.fillStyle = c; g.globalAlpha = .28; g.beginPath(); g.arc(x, y, r * 2.4, 0, TAU); g.fill(); g.globalAlpha = 1; g.strokeStyle = OL; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .28, 0, TAU); g.fill(); };
  return {
    reset() { W.mc = 0; W.mT = 0; W.mstop = false; W.mwarn = false; W.jets = []; W.smsh = []; W.mpl = []; W.mlamps = []; },
    add(e, x, y) {
      if (e.t === 'jet') W.jets.push({ x, y, w: (e.w || 1) * T, h: (e.h || 5) * T });
      else if (e.t === 'smsh') W.smsh.push({ x, top: y, y, w: (e.w || 3) * T, ph: e.ph || 0, gy: 0, v: 0 });
      else if (e.t === 'mlamp') W.mlamps.push({ x: x + 8, y });
      else if (e.t === 'mplat') { const X = x + 8, L = (e.w || 3) * T / 2, ax = (e.ax || 0) * T, ay = (e.ay || 0) * T, q = { crane: true, mp: true, x: X, y, x0: X, y0: y, ax, ay, L, dip: 0, px: X, path: () => { const c = Math.cos(W.mc * Math.PI / GO + (e.ph || 0) * Math.PI); return [X - c * ax, y + c * ay]; } }; [q.x, q.y] = q.path(); W.asts.push(q); W.mpl.push(q); }
      else return false; return true;
    },
    update() {
      if (!here() && !W.area.all) return; const p = P(), b = W.boss, was = W.mstop;
      if (b) { W.mstop = b.dizzy > 0; W.mwarn = false; if (!W.mstop) W.mc++; }
      else { const u = W.mT++ % ALL; W.mstop = u >= GO; W.mwarn = u >= GO - 34 && u < GO || u >= ALL - 30; if (!W.mstop) W.mc++; const near = [...W.jets, ...W.smsh, ...W.mpl].some(q => Math.abs(q.x - p.x) < 220); if (near) { if (W.mstop && !was) { sfx.stone(); if (!W.mTold) { W.mTold = true; C.toast('멈췄어요! 지금 지나가요', 1500); } } if (!W.mstop && was) sfx.capture(); } }
      const run = !W.mstop;
      for (const e of W.enemies) if (e.k === 'windDoll') { if (!run && e.vx) { e.keep = e.vx; e.vx = 0; } else if (run && !e.vx && e.keep) { e.vx = e.keep; e.keep = 0; } }
      for (const q of W.jets) { const on = q.on; q.on = run; q.k = Math.max(0, Math.min(1, (q.k || 0) + (run ? .14 : -.14))); if (run && !on && Math.abs(q.x - p.x) < 200) sfx.fire(); if (q.k > .7 && overlap(p, { x: q.x + 3, y: q.y - q.h, w: q.w - 6, h: q.h })) C.hurtPlayer(10, q.x + q.w / 2); }
      for (const q of W.smsh) {
        if (!q.gy) { let y = Math.floor(q.top / T) + 1; while (y < W.map.h && ![1, 4, 5, 6, 7, 8].includes(W.map.get(Math.floor((q.x + q.w / 2) / T), y))) y++; q.gy = y * T; }
        const u = (W.mc + q.ph) % 80, y0 = q.y; q.y = u < 46 ? q.top : u < 52 ? q.top + (q.gy - q.top) * ((u - 45) / 6) ** 2 : u < 62 ? q.gy : q.gy - (q.gy - q.top) * (u - 62) / 18; q.shk = u > 28 && u < 46; const down = q.y > y0 + 1;
        if (run) { if (u === 52 && Math.abs(q.x - p.x) < 230) { sfx.boom(); Cam.shake(2, 6); FX.dust(q.x, q.gy, 3, -1); FX.dust(q.x + q.w, q.gy, 3, 1); } if (u >= 46 && u < 60 && overlap(p, { x: q.x + 3, y: q.y - 26, w: q.w - 6, h: 27 })) C.hurtPlayer(13, q.x + q.w / 2); if (down) for (const e of W.enemies) if (!e.dead && u > 50 && Math.abs(cx(e) - q.x - q.w / 2) < q.w / 2 && Math.abs(e.y + e.h - q.gy) < 20) C.damageEnemy(e, 40, 1); }
      }
    },
    drawBack(g, x, y, w, h, t) {
      if (!here() || newBG()) return; noxSky(g, x, y, w, h, t, 0, { a: '#06060f', b: '#1a1c44', c: '#5a3c50' }); const m = W.mc || 0;
      const lay = (par, st, fn) => { const o = x * par; for (let i = Math.floor((x - o) / st) - 1; i < (x - o + w) / st + 1; i++) fn(i * st + o, i); };
      lay(.8, 210, (X, i) => { const Y = 160 + HS(i, 2) * 40; g.fillStyle = '#1a1c3c'; g.beginPath(); g.moveTo(X, y + h + 4); g.lineTo(X, Y); g.lineTo(X + 30, Y - 22); g.lineTo(X + 34, Y + 6); g.lineTo(X + 62, Y - 18); g.lineTo(X + 70, Y - 60); g.lineTo(X + 84, Y - 54); g.lineTo(X + 86, Y + 10); g.lineTo(X + 130, Y + 24); g.lineTo(X + 134, y + h + 4); g.fill(); g.fillStyle = 'rgba(255,190,110,.35)'; for (let k = 0; k < 3; k++) if (HS(i, k + 9) > .4) g.fillRect(X + 12 + k * 38, Y + 22, 10, 14); });
      lay(.62, 260, (X, i) => { const r = 40 + HS(i, 2) * 26, Y = 120 + HS(i, 3) * 60, d = i % 2 ? 1 : -1; g.save(); g.beginPath(); g.rect(X - r - 10, Y - r - 10, r * 2 + 20, r * 1.5 + 10); g.clip(); cog(g, X, Y, r, 13, m * .006 * d, '#262a56', null); g.restore(); cog(g, X + r * 1.35, Y + r * .5, r * .5, 9, -m * .012 * d, '#30345f', null); for (let k = 0; k < 4; k++) { g.save(); g.translate(X - 20 + k * 22, Y + r * .8 + Math.sin(t * .02 + k + i) * 5); g.rotate(t * .006 + k); g.fillStyle = '#30345f'; g.fillRect(-4, -3, 9 - k, 6); g.restore(); } });
      lay(.4, 230, (X, i) => { g.strokeStyle = '#12132a'; g.lineWidth = 4; g.beginPath(); g.moveTo(X, y - 4); g.bezierCurveTo(X + 40, 60 + HS(i, 5) * 40, X + 120, 70, X + 190, y - 4); g.stroke(); g.fillStyle = '#12132a'; g.fillRect(X + 200, y - 2, 13, h * (.3 + HS(i, 6) * .3)); });
    },
    draw(g, x, w, t) {
      const see = (X, W1 = 0) => X + W1 > x - 40 && X < x + w + 40;
      for (const q of W.mpl) { if (!see(q.x0 - q.ax - 60, q.ax * 2 + 120)) continue; g.strokeStyle = 'rgba(16,14,34,.9)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x0 - q.ax, q.y0 + q.ay + 5); g.lineTo(q.x0 + q.ax + .1, q.y0 - q.ay + 5); g.stroke(); g.strokeStyle = '#8486b8'; g.lineWidth = 1.8; g.setLineDash([3, 5]); g.stroke(); g.setLineDash([]); for (const s of [-1, 1]) { g.fillStyle = '#8486b8'; g.strokeStyle = OL; g.lineWidth = 1.5; g.beginPath(); g.arc(q.x0 + s * q.ax, q.y0 - s * q.ay + 5, 4, 0, TAU); g.fill(); g.stroke(); }
        const G = g.createLinearGradient(0, q.y, 0, q.y + 11); G.addColorStop(0, W.mstop ? '#c8ecff' : '#ffe6a8'); G.addColorStop(.4, W.mstop ? '#6a9ac8' : '#d8963a'); G.addColorStop(1, '#4a3040'); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.roundRect(q.x - q.L - 2, q.y - 1, q.L * 2 + 4, 12, 3); g.fill(); g.stroke(); cog(g, q.x - q.L + 7, q.y + 12, 6, 8, W.mc * .1, '#8486b8', OL, 1.3); cog(g, q.x + q.L - 7, q.y + 12, 6, 8, -W.mc * .1, '#8486b8', OL, 1.3); lamp(g, q.x, q.y + 6, t, 3.2); }
      for (const q of W.jets) { if (!see(q.x, q.w)) continue; g.strokeStyle = OL; g.lineWidth = 1.6; g.fillStyle = '#30304e'; g.beginPath(); g.roundRect(q.x + 1, q.y - 5, q.w - 2, 7, 2); g.fill(); g.stroke(); g.fillStyle = lampC(t); for (let X = q.x + 6; X < q.x + q.w - 3; X += 8) g.fillRect(X - 1.4, q.y - 3.4, 3, 3);
        if (q.k > 0) for (let X = q.x + 8; X < q.x + q.w; X += 16) { const H = q.h * q.k * (.9 + .1 * Math.sin(t * .6 + X)), G = g.createLinearGradient(0, q.y - H, 0, q.y); G.addColorStop(0, 'rgba(255,90,60,0)'); G.addColorStop(.4, 'rgba(255,120,50,.75)'); G.addColorStop(1, '#ffe89a'); g.fillStyle = G; const s = Math.sin(t * .5 + X) * 2.5; g.beginPath(); g.moveTo(X - 6.5, q.y - 4); g.quadraticCurveTo(X - 9, q.y - H * .5, X + s, q.y - H); g.quadraticCurveTo(X + 9, q.y - H * .5, X + 6.5, q.y - 4); g.fill(); g.fillStyle = 'rgba(255,255,230,.85)'; g.beginPath(); g.moveTo(X - 3, q.y - 4); g.quadraticCurveTo(X - 2, q.y - H * .4, X + s * .4, q.y - H * .55); g.quadraticCurveTo(X + 3, q.y - H * .3, X + 3, q.y - 4); g.fill(); }
        else if (W.mwarn && t % 10 < 5) { g.fillStyle = 'rgba(255,120,60,.35)'; g.fillRect(q.x + 2, q.y - 12, q.w - 4, 8); } }
      for (const q of W.smsh) { if (!see(q.x, q.w) || !q.gy) continue; const c = W.mstop ? 'rgba(106,200,255,.7)' : 'rgba(255,90,74,.8)'; g.fillStyle = c; for (let X = q.x; X < q.x + q.w - 3; X += 8) { g.beginPath(); g.moveTo(X, q.gy + 4); g.lineTo(X + 4, q.gy); g.lineTo(X + 8, q.gy); g.lineTo(X + 4, q.gy + 4); g.fill(); } }
      for (const q of W.mlamps) if (see(q.x)) { const B = q.y; g.strokeStyle = OL; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x, B); g.lineTo(q.x, B - 40); g.stroke(); g.strokeStyle = '#6a6c98'; g.lineWidth = 2.2; g.stroke(); g.fillStyle = '#24264a'; g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.roundRect(q.x - 13, B - 66, 26, 26, 7); g.fill(); g.stroke(); const u = W.mT % ALL, k = u < GO ? 1 - u / GO : 1 - (u - GO) / STOP; g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; g.beginPath(); g.arc(q.x, B - 53, 9, 0, TAU); g.stroke(); g.strokeStyle = lampC(t); g.beginPath(); g.arc(q.x, B - 53, 9, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); g.fillStyle = lampC(t); if (W.mstop) { g.fillRect(q.x - 4, B - 57, 3, 8); g.fillRect(q.x + 1, B - 57, 3, 8); } else { g.beginPath(); g.moveTo(q.x - 3, B - 58); g.lineTo(q.x + 5, B - 53); g.lineTo(q.x - 3, B - 48); g.fill(); } }
    },
    drawFront(g, x, w, t) {
      if (!here() && !W.area.all) return;
      for (const q of W.smsh) { if (q.x + q.w < x - 30 || q.x > x + w + 30) continue; const X = q.x + q.w / 2 + (q.shk && !W.mstop ? Math.sin(t * 2.4) * 1.3 : 0), y = q.y, L = q.w; g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.9; const R = g.createLinearGradient(X - 7, 0, X + 7, 0); R.addColorStop(0, '#5a5c88'); R.addColorStop(.35, '#d0d4f4'); R.addColorStop(1, '#3a3c62'); g.fillStyle = R; g.fillRect(X - 6, q.top - 190, 12, y - q.top + 168); g.strokeRect(X - 6, q.top - 190, 12, y - q.top + 168); const G = g.createLinearGradient(X - L / 2, 0, X + L / 2, 0); G.addColorStop(0, W.mstop ? '#7ab0d8' : '#c08a5a'); G.addColorStop(.4, W.mstop ? '#c8ecff' : '#ffd8a0'); G.addColorStop(1, W.mstop ? '#40688a' : '#6a4232'); g.fillStyle = G; g.beginPath(); g.moveTo(X - L / 2 + 5, y - 30); g.lineTo(X + L / 2 - 5, y - 30); g.lineTo(X + L / 2 - 1, y - 20); g.lineTo(X + L / 2 - 1, y); for (let i = 5; i >= 0; i--) g.lineTo(X - L / 2 + 1 + (L - 2) * i / 6, y - (i % 2 ? 0 : 4)); g.lineTo(X - L / 2 + 1, y - 20); g.closePath(); g.fill(); g.stroke(); lamp(g, X, y - 18, t); }
      if (W.mstop) { g.fillStyle = 'rgba(90,170,255,.09)'; g.fillRect(x - 4, -200, w + 8, 700); }
    }
  };
}

/* ---------- 적 ---------- */
Object.assign(SEA_ENEMY, {
  windDoll: { name: '태엽 로봇', hp: 18, ab: 'spark', w: 14, h: 17, ai: 'walk', sp: .8, col: '#ffcc66' },
  canRat: { name: '로켓 너구리', hp: 14, ab: 'bomb', w: 16, h: 12, ai: 'hop', col: '#c8d2e6' },
  eyeBolt: { name: '도깨비 가면', hp: 14, ab: 'hammer', w: 15, h: 14, ai: 'fly', air: true, col: '#ff9a6a' }
});
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'windDoll') { const z = !!e.keep, s = z ? 0 : Math.sin(t * .3) * 2.6; g.save(); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.4; g.save(); g.translate(-7, -9); if (!z) g.scale(1, Math.cos(t * .2)); g.fillStyle = '#ffe066'; g.beginPath(); g.ellipse(-3.4, -3, 2.6, 3, 0, 0, TAU); g.ellipse(-3.4, 3, 2.6, 3, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); for (const d of [-1, 1]) { g.fillStyle = '#3a3c62'; g.beginPath(); g.ellipse(d * 3.4 + s * d, -1.6, 3, 2, 0, 0, TAU); g.fill(); g.stroke(); } const G = g.createLinearGradient(-7, 0, 7, 0); G.addColorStop(0, z ? '#a8d8f8' : '#ffd88a'); G.addColorStop(1, z ? '#5a8ab8' : '#c86a3a'); g.fillStyle = G; g.beginPath(); g.roundRect(-6.4, -17, 13, 14.6, 5); g.fill(); g.stroke(); g.fillStyle = '#ff5a6a'; g.beginPath(); g.arc(.4, -18, 2, 0, TAU); g.fill(); g.stroke(); if (z) { g.lineWidth = 1.5; for (const x of [-.6, 4]) { g.beginPath(); g.moveTo(x - 1.6, -10.6); g.lineTo(x + 1.6, -10.6); g.stroke(); } } else { eye(g, -.4, -10.6, 1.7, 1, 0); eye(g, 4, -10.6, 1.6, 1, 0); } g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -5.6); g.lineTo(5.4, -5.6); g.stroke(); g.restore(); return true; }
  if (e.k === 'canRat') { const u = e.on ? 0 : 1.6; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.moveTo(-7, -4); g.quadraticCurveTo(-14, -4 + Math.sin(t * .2) * 2, -13, -11); g.stroke(); g.strokeStyle = '#ff9ab0'; g.lineWidth = 1.4; g.stroke(); g.strokeStyle = OL; g.lineWidth = 1.4; const G = g.createLinearGradient(0, -13, 0, 0); G.addColorStop(0, '#eef2ff'); G.addColorStop(1, '#6a74a0'); g.fillStyle = G; g.beginPath(); g.roundRect(-8, -11 - u, 12, 10, 3); g.fill(); g.stroke(); g.fillStyle = '#ff7a5a'; g.fillRect(-6, -8.6 - u, 5, 5); g.fillStyle = '#c8cfe8'; g.beginPath(); g.moveTo(3, -11 - u); g.quadraticCurveTo(10, -9 - u, 11, -4 - u); g.quadraticCurveTo(7, -1 - u, 3, -1.4 - u); g.closePath(); g.fill(); g.stroke(); ell(g, 2.4, -11.6 - u, 3, 3, '#ff9ab0', '#ffd0dc', OL); eye(g, 6, -6.6 - u, 1.5, 1, 0); g.fillStyle = '#ff7a9a'; g.beginPath(); g.arc(11, -4.4 - u, 1.4, 0, TAU); g.fill(); g.restore(); return true; }
  if (e.k === 'eyeBolt') { g.save(); g.translate(0, -7); g.save(); g.rotate(t * .1); cog(g, 0, 0, 9, 6, 0, '#8486b8', OL, 1.4, 0); g.restore(); ell(g, 0, 0, 5.6, 5.6, '#ffffff', '#ffffff', OL); g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(1.8, 0, 3, 0, TAU); g.fill(); g.fillStyle = OL; g.beginPath(); g.arc(2.4, 0, 1.6, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(1.2, -1.4, .9, 0, TAU); g.fill(); g.restore(); return true; }
  return false;
});

/* ---------- 보스: 옛 공장 거인. 힘이 다해 멈추면 주먹→팔꿈치→어깨를 밟고 올라가 머리를 친다 ---------- */
const FYG = 224, STEPS = [[78, 188], [62, 150], [33, 112]];   // 멈춘 자세의 발판: 주먹·팔꿈치·어깨 (가운데에서 떨어진 거리, 높이)
export function giantBoss(C, H) {
  const { W, cx, cy, sfx, FX, Cam, rnd, clamp, bossBrain, dropBits, toast, hurtPlayer, overlap } = C, P = () => C.P(), FY = FYG;
  const wave = X => { for (const d of [-1, 1]) W.eshots.push({ k: 'wave', x: X - 6 + d * 10, y: FY - 10, w: 12, h: 10, vx: d * 2.2, vy: 0, life: 34, dmg: 8 }); };
  const fistHit = (h, dmg) => { if (overlap(P(), { x: h.x - 17, y: h.y - 15, w: 34, h: 32 })) hurtPlayer(dmg, h.x); };
  const ACTS = [
    { id: 'slam', w: 1, must: b => (b.since || 0) >= 2, run(b, t) {   // 주먹 내려치기. 마지막엔 힘이 다해 멈춘다
      const n = b.phase === 1 ? 2 : 3, L = b.phase === 1 ? 70 : 58, i = Math.floor((t - 1) / L), u = (t - 1) % L; if (i >= n) { b.since = 0; b.mk = 0; b.dizzy = b.full = b.phase === 1 ? 270 : 230; b.jam = true; sfx.freeze(); sfx.stone(); Cam.shake(4, 14); FX.text(b.gx, 60, '끼이익… 멈췄다!', '#8ae0ff'); if (!b.told2) { b.told2 = true; toast('주먹부터 밟고 머리까지 올라가요!', 2600); } return true; }
      const h = b.h2[i % 2]; if (u < 34) { b.mk = clamp(cx(P()), 36, 412); h.x += (b.mk - h.x) * .16; h.y += (62 - h.y) * .16; } if (u === 34) { sfx.guard(); b.warn = 8; } if (u >= 42 && u < 48) { h.x = b.mk; h.y = 62 + (FY - 15 - 62) * ((u - 41) / 6) ** 1.6; b.fast = true; fistHit(h, 13); } if (u === 48) { h.y = FY - 15; b.mk = 0; b.fast = false; sfx.boom(); Cam.shake(5, 12); FX.dust(h.x, FY, 8); wave(h.x); } } },
    { id: 'sweep', w: 2.6, run(b, t) {   // 팔로 바닥 쓸기: 뛰어넘기
      const n = b.phase, L = 150; const i = Math.floor((t - 1) / L), u = (t - 1) % L; if (i >= n) { b.swp = 0; return true; } if (u === 0) { b.sd = i ? -b.sd : cx(P()) > 224 ? -1 : 1; b.swp = b.sd; b.warn = 34; sfx.slide(); } const h = b.h2[b.sd > 0 ? 0 : 1], X0 = b.sd > 0 ? 28 : 420; if (u < 44) { h.x += (X0 - h.x) * .2; h.y += (FY - 15 - h.y) * .2; return; } if (u === 44) sfx.dash(); if (u < 140) { h.x += b.sd * (b.phase === 1 ? 4 : 4.6); h.y = FY - 13; if (h.x > 20 && h.x < 428) { if (u % 3 === 0) FX.dust(h.x - b.sd * 12, FY, 1, -b.sd); if (overlap(P(), { x: h.x - 14, y: FY - 25, w: 28, h: 25 })) hurtPlayer(11, h.x); } h.x = clamp(h.x, 20, 428); if ((h.x === 20 || h.x === 428) && u > 60) b.swp = 0; } } },
    { id: 'bolts', w: 2.4, run(b, t) {   // 가슴에서 나사 비
      const n = b.phase === 1 ? 5 : 8; if (t === 1) { b.tele = 30; b.open = true; sfx.capture(); } if (t >= 34 && (t - 34) % 13 === 0 && (t - 34) / 13 < n) { const i = (t - 34) / 13, X = clamp(cx(P()) + [0, -50, 46, 0, -90, 80, 24, -24][i], 26, 422), T1 = 74; W.eshots.push({ k: 'gbolt', x: b.gx - 7, y: 116, w: 14, h: 14, vx: (X - b.gx) / T1, vy: (FY - 130 - .5 * .12 * T1 * T1) / T1, g: .12, mk: X, life: 120, dmg: 9 }); sfx.spit(); } if (t > 44 + n * 13) b.open = false; return t > 90 + n * 13; } },
    { id: 'vent', w: 2.4, run(b, t) {   // 바닥 증기: 번갈아 뿜는다
      if (t === 1) { b.tele = 40; b.vt = { a: 0, k: 0 }; } const n = b.phase === 1 ? 2 : 4, L = b.phase === 1 ? 86 : 68, i = Math.floor((t - 1) / L), u = (t - 1) % L; if (i >= n) { b.vt = null; return true; } b.vt.a = i % 2; b.vt.k = u < L - 34 ? 0 : u < L - 6 ? 1 : 0; if (u === L - 34) { sfx.fire(); Cam.shake(2, 8); } if (b.vt.k) for (let q = b.vt.a; q < 6; q += 2) if (overlap(P(), { x: 16 + q * 69.4 + 9, y: FY - 92, w: 51, h: 92 })) hurtPlayer(10, 16 + q * 69.4 + 35); } },
    { id: 'gaze', w: 2.6, p2: true, must: b => !b.zSeen, run(b, t) {   // 눈빛이 바닥을 훑는다: 불길 뛰어넘기
      if (t === 1) { b.zSeen = true; b.tele = 46; b.zd = cx(P()) > b.gx ? 1 : -1; b.zx = b.zd > 0 ? 24 : 424; sfx.void(); toast('눈빛을 뛰어넘어요!', 1300); } if (t < 48) return; b.zx += b.zd * 3.5; b.zon = b.zx > 18 && b.zx < 430; if (b.zon && t % 7 === 0) { W.eshots.push({ k: 'gfire', x: b.zx - 8, y: FY - 24, w: 16, h: 24, vx: 0, vy: 0, life: 20, dmg: 9 }); sfx.fire(); } return t > 180; } }
  ];
  return b => {
    if (!b.h2) { b.gx = 224; b.cap = 16; b.steel = true; b.steelMsg = '너무 단단해요! 멈췄을 때 올라가서 때려요'; b.idle = 50; b.since = 0; b.h2 = [{ x: 146, y: 150 }, { x: 302, y: 150 }]; b.st = [0, 1, 2, 3, 4, 5].map(i => { const q = { crane: true, off: true, gst: true, L: i % 3 === 2 ? 17 : 16, dip: 0, x: 0, y: 400, px: 0, x0: -999, y0: 0, path: () => [q.tx || 0, q.ty || 400] }; W.asts.push(q); return q; }); }
    b.vy = 0; const id = b.act && b.act.id; if (id !== 'slam') { b.mk = 0; b.fast = false; } if (id !== 'vent') b.vt = null; if (id !== 'gaze') b.zon = false; if (id !== 'sweep') b.swp = 0; if (id !== 'bolts') b.open = false;
    b.x = b.gx - b.w / 2; b.y = 72; if (b.t === 16) toast('주먹을 피하면서 멈출 때를 기다려요!', 2600);
    if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('거인의 눈이 빛나요!'); sfx.boom(); Cam.shake(5, 14); }
    for (const s of W.eshots) if (s.k === 'gbolt') { s.rot = (s.rot || 0) + .2; if (s.y > FY - 14) { s.life = 0; sfx.land(); FX.burst(s.mk, FY - 4, '#ffcc66', 7, 1.8); } }
    if (b.dizzy > 0) { b.dizzy--; const up = b.dizzy > 14;
      for (const [i, d] of [[0, -1], [1, 1]]) { const h = b.h2[i]; h.x += (b.gx + d * STEPS[0][0] - h.x) * .22; h.y += (STEPS[0][1] + 16 - h.y) * .22; }
      b.st.forEach((q, i) => { const d = i < 3 ? -1 : 1, s = STEPS[i % 3]; q.tx = b.gx + d * s[0]; q.ty = s[1]; q.off = !(up && b.dizzy < b.full - 22); });
      if (b.dizzy < 50 && b.dizzy > 14) { b.shk = 1; if (b.dizzy === 48) { sfx.guard(); FX.text(b.gx, 60, '덜컹!', '#ffe066'); } } if (b.dizzy === 14) { const p = P(); b.shk = 0; sfx.boom(); Cam.shake(4, 10); if (p.ast && p.ast.gst) { p.ast = null; p.on = false; p.vx = (cx(p) < b.gx ? -1 : 1) * 3; p.vy = -3; } dropBits(b.gx, 120, 1); } if (!b.dizzy) { b.jam = false; b.act = null; b.idle = 40; } return; }
    b.st.forEach(q => { q.off = true; });
    if (!b.act) { b.gx = clamp(b.gx + clamp((cx(P()) - b.gx) * .01, -.5, .5), 150, 298); b.h2.forEach((h, i) => { const d = i ? 1 : -1; h.x += (b.gx + d * 76 - h.x) * .1; h.y += (148 + Math.sin(b.t * .05 + i * 2) * 6 - h.y) * .1; }); }
    else b.h2.forEach((h, i) => { const d = i ? 1 : -1; if (id === 'bolts' || id === 'vent' || id === 'gaze') { h.x += (b.gx + d * 84 - h.x) * .1; h.y += ((id === 'vent' ? 96 : 140) - h.y) * .1; } });
    const a0 = b.act; bossBrain(b, ACTS, [46, 28]); if (a0 && !b.act && a0.id !== 'slam') b.since++;
  };
}
function fist(g, x, y, r, c) { const G = g.createLinearGradient(x, y - r, x, y + r); G.addColorStop(0, c[0]); G.addColorStop(1, c[1]); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 2.2; g.beginPath(); g.roundRect(x - r * 1.05, y - r * .94, r * 2.1, r * 1.9, r * .4); g.fill(); g.stroke(); g.lineWidth = 1.6; for (const u of [-.5, 0, .5]) { g.beginPath(); g.moveTo(x + u * r, y + r * .1); g.lineTo(x + u * r, y + r * .9); g.stroke(); } g.beginPath(); g.moveTo(x - r, y + r * .06); g.lineTo(x + r, y + r * .06); g.stroke(); }
export function drawGiant(g, b, t, calmFace) {
  const calm = b.calm, X = calm ? b.x + b.w / 2 : b.gx || b.x + b.w / 2, jam = b.jam, mad = b.phase === 2 && !calm, met = calm ? ['#ffe8b8', '#c89a6a', '#7a5a5a'] : jam ? ['#bfe4ff', '#6a94c0', '#34507a'] : mad ? ['#ffb898', '#b05a4a', '#4a2438'] : ['#d0c0b8', '#8a7488', '#3c3456']; g.lineJoin = g.lineCap = 'round';
  if (calm) { g.save(); g.translate(X, b.y + b.h - 2); g.scale(.44, .44); }
  else {
    if (b.mk) { g.fillStyle = 'rgba(255,70,60,.28)'; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 2; g.beginPath(); g.ellipse(b.mk, 223, 24, 5, 0, 0, TAU); g.fill(); g.stroke(); }
    if (b.swp) { g.fillStyle = t % 12 < 7 ? 'rgba(255,90,70,.8)' : 'rgba(255,208,160,.8)'; g.strokeStyle = OL; g.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const x = 60 + i * 66 + (t * 1.4 % 20) * b.swp, d = b.swp; g.beginPath(); g.moveTo(x - d * 6, 204); g.lineTo(x + d * 5, 212); g.lineTo(x - d * 6, 220); g.closePath(); g.fill(); g.stroke(); } }
    if (b.vt) for (let q = 0; q < 6; q++) { const x = 16 + q * 69.4, on = q % 2 === b.vt.a; g.fillStyle = '#30304e'; g.strokeStyle = OL; g.lineWidth = 1.6; g.beginPath(); g.roundRect(x + 9, 219, 51, 6, 2); g.fill(); g.stroke(); if (!on) continue; if (b.vt.k) { const G = g.createLinearGradient(0, 128, 0, 224); G.addColorStop(0, 'rgba(255,220,190,0)'); G.addColorStop(1, 'rgba(255,170,110,.95)'); g.fillStyle = G; g.beginPath(); g.moveTo(x + 11, 222); for (let i = 0; i <= 6; i++) g.lineTo(x + 6 + i * 9.6, 134 + Math.sin(t * .5 + i * 1.7 + q) * 7); g.lineTo(x + 58, 222); g.fill(); } else { g.fillStyle = `rgba(255,110,70,${.2 + .14 * Math.sin(t * .4)})`; g.fillRect(x + 9, 140, 51, 84); for (let i = 0; i < 3; i++) { const u = (t * .03 + i / 3) % 1; g.fillStyle = `rgba(255,230,210,${.7 * (1 - u)})`; g.beginPath(); g.arc(x + 20 + i * 14, 218 - u * 26, 3 + u * 4, 0, TAU); g.fill(); } } }
    g.save(); g.translate(X + (b.shk ? Math.sin(t * 2) * 1.6 : 0), 224);
  }
  g.strokeStyle = OL; g.lineWidth = 2.6; const M = (y0, y1) => { const G = g.createLinearGradient(-40, y0, 40, y1); G.addColorStop(0, met[0]); G.addColorStop(.5, met[1]); G.addColorStop(1, met[2]); return G; }, bob = jam || calm ? 0 : Math.sin(t * .06) * 1.4;
  const art = !calm && giantArt(g, t, b); if (!art) {
  // 등 뒤 굴뚝과 다리
  for (const d of [-1, 1]) { g.fillStyle = met[2]; g.beginPath(); g.roundRect(d * 24 - 6, -140 + bob, 12, 34, 3); g.fill(); g.stroke(); if (!jam && !calm) for (let i = 0; i < 2; i++) { const u = (t * .014 + i * .5 + d * .2) % 1; g.fillStyle = `rgba(200,190,220,${.4 * (1 - u)})`; g.beginPath(); g.arc(d * 24 + u * 10 * d, -142 - u * 30, 5 + u * 9, 0, TAU); g.fill(); } g.fillStyle = M(-50, 0); g.beginPath(); g.roundRect(d * 21 - 11, -46, 22, 36, 6); g.fill(); g.stroke(); g.fillStyle = met[1]; g.beginPath(); g.moveTo(d * 21 - 17, 0); g.lineTo(d * 21 - 13, -14); g.lineTo(d * 21 + 13, -14); g.lineTo(d * 21 + 17, 0); g.closePath(); g.fill(); g.stroke(); }
  // 몸통
  g.fillStyle = M(-114, -40); g.beginPath(); g.moveTo(-40, -106 + bob); g.lineTo(40, -106 + bob); g.lineTo(34, -52); g.quadraticCurveTo(0, -38, -34, -52); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(20,18,38,.35)'; for (const [x, y] of [[-33, -99], [33, -99], [-28, -57], [28, -57]]) { g.beginPath(); g.arc(x, y + bob, 2.2, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(20,18,38,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(22, -92); g.lineTo(28, -82); g.lineTo(23, -76); g.lineTo(29, -68); g.stroke(); g.strokeStyle = OL; g.lineWidth = 2.4;
  g.fillStyle = '#1c1a34'; g.beginPath(); g.arc(0, -78 + bob, 17, 0, TAU); g.fill(); g.stroke(); const hot = b.open || b.tele > 0; g.fillStyle = calm ? '#ffe89a' : jam ? '#4a6a9a' : hot ? '#ffd86a' : '#ff8a4a'; g.globalAlpha = .55 + .3 * Math.sin(t * (hot ? .4 : .1)); g.beginPath(); g.arc(0, -78 + bob, 13, 0, TAU); g.fill(); g.globalAlpha = 1; cog(g, 0, -78 + bob, 11, 8, jam ? .3 : t * (calm ? .01 : .06), met[0], OL, 1.8);
  }
  g.restore();
  // 팔: 어깨 → 팔꿈치 → 주먹
  const B = calm ? { k: .44, x: X, y: b.y + b.h - 2 } : { k: 1, x: X, y: 224 }, at = (x, y) => [B.x + x * B.k, B.y + y * B.k], hs = calm ? [at(-62, -40), at(62, calm ? -120 : -40)] : (b.h2 || []).map(h => [h.x, h.y]);
  hs.forEach(([hx, hy], i) => { const d = i ? 1 : -1, [sx, sy] = at(d * 40, -100); let ex, ey; if (jam) { ex = X + d * STEPS[1][0]; ey = STEPS[1][1] + 8; } else { ex = (sx + hx) / 2 + d * 14 * B.k; ey = (sy + hy) / 2 - 12 * B.k; } for (const [c, w] of [[OL, 17], [met[1], 12.4], ['rgba(255,255,255,.22)', 3]]) { g.strokeStyle = c; g.lineWidth = w * B.k; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke(); } g.strokeStyle = OL; g.lineWidth = 2.2 * B.k; for (const [x, y, r] of [[ex, ey, 11], [sx, sy, 14]]) { const G = g.createRadialGradient(x - 3 * B.k, y - 4 * B.k, 1, x, y, r * B.k * 1.2); G.addColorStop(0, met[0]); G.addColorStop(1, met[2]); g.fillStyle = G; g.beginPath(); g.arc(x, y, r * B.k, 0, TAU); g.fill(); g.stroke(); } art ? ironFist(g, hx, hy, 1, jam ? 0 : mad ? 1 : 2) : fist(g, hx, hy, 17 * B.k, met); });
  if (!art) {
  // 머리
  g.save(); if (calm) { g.translate(X, b.y + b.h - 2); g.scale(.44, .44); g.translate(0, -132); } else g.translate(X + (b.shk ? Math.sin(t * 2) * 1.6 : 0), 92 + (jam ? 3 : bob)); if (jam) g.rotate(Math.sin(t * .05) * .03 + .06);
  g.strokeStyle = OL; g.lineWidth = 2.4; g.fillStyle = met[2]; g.fillRect(-8, 14, 16, 10); g.strokeRect(-8, 14, 16, 10); g.fillStyle = M(-22, 20); g.beginPath(); g.moveTo(-21, 17); g.lineTo(-23, -8); g.quadraticCurveTo(-20, -22, 0, -22); g.quadraticCurveTo(20, -22, 23, -8); g.lineTo(21, 17); g.quadraticCurveTo(0, 23, -21, 17); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffcc66'; g.beginPath(); g.roundRect(-4, -33, 8, 12, 3); g.fill(); g.stroke(); g.fillStyle = jam ? '#ff5a6a' : calm ? '#8aff9a' : '#ffe066'; g.beginPath(); g.arc(0, -35, 5 + (jam ? Math.sin(t * .3) : 0), 0, TAU); g.fill(); g.stroke();   // 머리 꼭대기 단추
  g.fillStyle = '#1c1a34'; g.beginPath(); g.roundRect(-18, -11, 36, 17, 7); g.fill(); g.stroke();
  if (calm) { g.fillStyle = '#fff4d8'; g.beginPath(); g.roundRect(-17, -10, 34, 24, 8); g.fill(); calmFace(g, 0, 0, 8.4, 4.4, t, 14); } else if (jam) { g.strokeStyle = '#8ae0ff'; g.lineWidth = 2.4; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 9 - 4, -5); g.lineTo(d * 9 + 4, 1); g.moveTo(d * 9 + 4, -5); g.lineTo(d * 9 - 4, 1); g.stroke(); } } else for (const d of [-1, 1]) { const c = b.zon || b.tele > 0 ? '#ffffff' : mad ? '#ff5a3a' : '#ffb84a'; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 8; g.beginPath(); g.ellipse(d * 9, -2.6, 5, 4, 0, 0, TAU); g.fill(); g.shadowBlur = 0; g.fillStyle = '#1c1a34'; g.beginPath(); g.moveTo(d * 16, -11); g.lineTo(d * 2, -6); g.lineTo(d * 2, -11); g.fill(); }
  if (!calm) { g.strokeStyle = OL; g.lineWidth = 2; g.fillStyle = met[2]; g.beginPath(); g.roundRect(-13, 9, 26, 7, 2); g.fill(); g.stroke(); g.lineWidth = 1.4; for (const x of [-7, 0, 7]) { g.beginPath(); g.moveTo(x, 9); g.lineTo(x, 16); g.stroke(); } } g.restore(); }
  if (calm) return;
  if (b.zon || b.act && b.act.id === 'gaze' && b.actT < 48) { const zx = b.zx; g.strokeStyle = b.zon ? 'rgba(255,120,70,.55)' : 'rgba(255,120,70,.3)'; g.lineWidth = b.zon ? 7 : 2; if (!b.zon) g.setLineDash([5, 6]); for (const d of [-9, 9]) { g.beginPath(); g.moveTo(X + d, 90); g.lineTo(zx, 222); g.stroke(); } g.setLineDash([]); if (b.zon) { g.strokeStyle = '#fff4c8'; g.lineWidth = 2; for (const d of [-9, 9]) { g.beginPath(); g.moveTo(X + d, 90); g.lineTo(zx, 222); g.stroke(); } } }
  if (jam && b.dizzy > 14) { const k = Math.min(1, (b.full - b.dizzy) / 30); for (const d of [-1, 1]) STEPS.forEach(([sx, sy], i) => { const x = X + d * sx, a = t * .12 - i * .9; g.globalAlpha = k; g.fillStyle = b.dizzy < 60 && t % 8 < 4 ? '#ff8a6a' : '#ffe066'; g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); g.roundRect(x - 16, sy - 1.6, 32, 5, 2.4); g.fill(); g.stroke(); const Y = sy - 12 - Math.max(0, Math.sin(a)) * 5; g.beginPath(); g.moveTo(x - 6, Y); g.lineTo(x, Y - 7); g.lineTo(x + 6, Y); g.closePath(); g.fill(); g.stroke(); }); g.globalAlpha = 1; }
}
export function drawRuinShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'gbolt') { g.fillStyle = 'rgba(255,70,60,.25)'; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(s.mk, 223.4, 12, 3.2, 0, 0, TAU); g.fill(); g.stroke(); g.save(); g.translate(X, Y); g.rotate(s.rot || 0); g.fillStyle = '#c8cfe8'; g.strokeStyle = OL; g.lineWidth = 1.6; g.fillRect(-2.6, -2, 5.2, 11); g.strokeRect(-2.6, -2, 5.2, 11); g.fillStyle = '#ff9a5a'; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * TAU / 6) * 7.4, -4 + Math.sin(i * TAU / 6) * 5); g.closePath(); g.fill(); g.stroke(); g.restore(); return true; }
  if (s.k === 'gfire') { const k = Math.min(1, s.life / 10), H = 26 * k; for (const [c, r] of [['rgba(255,90,50,.9)', 1], ['#ffd86a', .55]]) { g.fillStyle = c; g.beginPath(); g.moveTo(X - 9 * r, 223); g.quadraticCurveTo(X - 8 * r, 223 - H * .6 * r, X + Math.sin(t * .6 + X) * 3, 223 - H * r); g.quadraticCurveTo(X + 8 * r, 223 - H * .6 * r, X + 9 * r, 223); g.fill(); } return true; }
  return false;
}

/* ---------- 구역 ---------- */
const { flat, hill, vault, towers, attic, battle, box, secret, star, end } = S, cry = (id, x, y) => ({ t: 'crystal', id, x, y });
const LAMP = x => ({ t: 'mlamp', x, y: 14 }), say = (x, s) => ({ t: 'sign', x, y: 8.6, s });
/** 불기둥 줄: L = [x, 폭]. 멈췄을 때 달려 지나간다 */
export const jets = (w, L, ks = [], s) => plus(flat(w, ks), LAMP(2), ...L.map(([x, n]) => ({ t: 'jet', x, y: 14, w: n })), ...(s ? [say(-6, s)] : []));
/** 쾅 망치 줄 */
export const smash = (w, L, ks = [], s) => { const f = flat(w, ks); return { ...f, open: true, e: [...f.e, LAMP(1), ...L.map(([x, ph = 0]) => ({ t: 'smsh', x, y: 7, w: 3, ph })), ...(s ? [say(-6, s)] : [])] }; };
/** 움직였다 멈추는 발판: L = [x, 줄, ax, ay, 폭] */
export const mover = (w, L, o = {}) => ({ w: w + 8, open: true, p: [['rect', 4, 14, 4 + w, 17, '.']], e: [LAMP(1), ...(o.s ? [say(-6, o.s)] : []), ...L.map(([x, y, ax, ay, n, ph]) => ({ t: 'mplat', x: 4 + x, y: y + 1, ax, ay, w: n || 3, ph })), ...(o.en || []).map(([k, x, y]) => ({ t: 'enemy', k, x: 4 + x, y })), ...(o.ex || []).map(q => ({ ...q, x: q.x + 4 }))], way: [[2, 13], ...L.map(([x, y]) => [4 + x, y]), [w + 6, 13]] });
const wheels = (n, ens = [], per = 330) => { const w = n * 11 + 1; return { w: w + 6, open: true, p: [['rect', 3, 14, 3 + w, 17, '.']], e: [LAMP(1), ...ens.map(([k, x, y]) => ({ t: 'enemy', k, x: 3 + x, y })), ...[...Array(n)].map((_, i) => ({ t: 'wheel', x: 9 + i * 11, y: 11, R: 4, per, mt: 1 }))], way: [...[...Array(n)].map((_, i) => [9 + i * 11, 10, 'wheel', 13.5 + i * 11]), [w + 5, 13]] }; };
export const STAGE44 = {
  '4-4': { id: '4-4', name: '부서진 공장', crystals: 5, areas: {
    main: area3('ruinfac', 'ruin44', '부서진 공장', [
      flat(12, ['windDoll']), jets(20, [[7, 5]], [], '파란 불이면 멈춰요. 그때 지나가요!'), battle(['windDoll', 'windDoll'], ['canRat', 'windDoll', 'canRat'], ['eyeBolt', 'windDoll', 'eyeBolt']), mover(17, [[8, 11, 5, 0, 4]], { s: '발판도 함께 멈춰요' }), hill([10, 6, 10], ['canRat', 'windDoll'], 1), smash(26, [[7], [12], [17, 40]], ['windDoll'], '망치가 멈추면 지나가요'), mover(30, [[7, 10, 3.6, 0, 3], [17, 9, 0, 2, 3], [25, 10, 2.2, 0, 3]], { en: [['eyeBolt', 12, 5]], ex: [cry(0, 17, 3)] }),
      vault(['windDoll', 'canRat', 'windDoll'], 'spike'), jets(32, [[6, 6], [17, 7]], ['canRat']), battle(['canRat', 'windDoll', 'canRat'], ['*windDoll', 'eyeBolt']), end('a2', ['hammer', 'spark', 'bomb'], '능력을 골라 다음 구역으로!')
    ], { night: true }),
    a2: area3('ruinfac', 'ruin44', '멈춘 톱니 탑', [
      flat(12, ['canRat']), wheels(2, [['eyeBolt', 12, 4]]), smash(30, [[6], [10, 40], [16], [20, 40]], ['windDoll', 'canRat']), battle(['windDoll', 'canRat'], ['eyeBolt', 'windDoll', 'eyeBolt'], ['canRat', 'windDoll', 'canRat']), secret(1), mover(40, [[7, 10, 0, 1.6, 3], [16, 9, 0, 1.6, 3, 1], [25, 9, 2.6, 0, 3], [34, 10, 0, 1.6, 3]], { en: [['eyeBolt', 20, 5]], ex: [{ t: 'food', x: 16, y: 3 }] }), towers(['windDoll', 'canRat', 'windDoll'], { spike: true }),
      jets(36, [[6, 5], [14, 5], [22, 8]], ['canRat', 'windDoll']), box('R', 'windDoll', 2, '바위 상자: 해머로 쾅'), attic(['canRat', 'windDoll', 'canRat'], 'belt'), battle(['windDoll', 'windDoll', 'canRat'], ['*canRat', 'eyeBolt']), S.door('a3')
    ], { night: true }),
    a3: area3('ruinfac', 'ruin44', '거인의 문 앞', [
      plus(smash(30, [[6], [12], [18, 40], [23, 40]], ['canRat']), { t: 'jet', x: 9, y: 14, w: 3 }, { t: 'jet', x: 21, y: 14, w: 2 }), wheels(3, [['eyeBolt', 12, 5], ['eyeBolt', 23, 5]], 300), battle(['eyeBolt', 'windDoll', 'eyeBolt'], ['canRat', 'canRat', 'windDoll']), star(3, ['windDoll', 'canRat']), secret(3), mover(50, [[7, 10, 2.4, 0, 4], [16, 9, 0, 2, 4], [25, 10, 2.4, 0, 4], [34, 9, 0, 2, 4, 1], [43, 10, 2.4, 0, 4]], { en: [['eyeBolt', 21, 5], ['eyeBolt', 41, 5]], ex: [cry(4, 34, 3)] }), vault(['windDoll', 'canRat', 'eyeBolt'], 'belt'),
      jets(40, [[6, 8], [18, 4], [25, 9]], ['windDoll', 'canRat']), hill([11, 7, 4, 7, 11], ['windDoll', 'canRat', 'windDoll'], 2), battle(['*windDoll', '*canRat']), end('boss', ['hammer', 'sword', 'spark', 'bomb', 'wing'], '멈추면 몸을 밟고 올라가요')
    ], { night: true }),
    boss: arena3('ruinfac', 'giant', 13, { o: { night: true } })
  } }
};
