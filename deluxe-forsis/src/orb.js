// 하늘에 뜬 바다(4-3): 떠 있는 커다란 물방울(안에서는 헤엄, 밖으로 튀어 오르기) · 움직이는/터지는/번개 치는 물방울 · 보스 별빛 해파리(번개가 흐르지 않는 틈 찾기), 그리고 구역
import { newBG } from './scene.js';
import { body } from './bossart.js';
import { MORE_ENEMY, SEA_ENEMY } from './sea.js';
import { S, area3, theme3, flies, HS } from './world3.js';
import { ell, eye, star5Path } from './hd.js';
const TAU = Math.PI * 2, OL = '#10204a';
flies('skyFish', 'voltJelly');
theme3('skysea', 'haunt', { sky: ['#0a1240', '#1c4a94', '#5ac0d8'], noSun: true, far: '#1a2a6a', farLit: '#2a4a90', mid: '#16245c', midLit: '#24407c', near: '#101c4c', nearLit: '#1c3468', cloud: 'rgba(0,0,0,0)', cloudShade: 'rgba(0,0,0,0)', dirt: '#4a62a8', dirtDk: '#162250', pebble: '#36488a', pebbleLit: '#8aa8e0', grass: '#58d8d8', grassLit: '#d8ffff', grassDk: '#1c6a94', flowers: ['#ff9ac0', '#ffe08a', '#ffffff'] });
const bolt = (g, x0, y0, x1, y1, t, w = 3, seed = 0) => { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14)), L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L; g.lineJoin = g.lineCap = 'round'; for (const [c, k] of [['rgba(255,224,90,.35)', 3.4], ['#ffd34a', 1.5], ['#ffffff', .6]]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? (HS(i + seed, t >> 1) - .5) * 13 : 0; g.lineTo(x0 + (x1 - x0) * u + nx * j, y0 + (y1 - y0) * u + ny * j); } g.stroke(); } };
export function orbProps(C) {
  const { W, T, cx, cy, sfx, FX } = C, P = () => C.P();
  return {
    reset() { W.orbs = []; },
    add(e, x, y) { if (e.t !== 'orb') return false; const r = (e.r || 3) * T; W.orbs.push({ x: x + 8, y: y + 8, x0: x + 8, y0: y + 8, r, R: r, ax: (e.ax || 0) * T, ay: (e.ay || 0) * T, per: e.per || 240, ph: e.ph || 0, pop: !!e.pop, z: e.z || 0, zp: e.zp || 0, dx: 0, dy: 0, t: 0, hot: 0 }); return true; },
    update() {
      const p = P(), f = C.frame();
      for (const q of W.orbs) {
        const a = f * TAU / q.per + q.ph, x = q.x0 + Math.sin(a) * q.ax, y = q.y0 + Math.sin(a) * q.ay; q.dx = x - q.x; q.dy = y - q.y; q.x = x; q.y = y; const on = p.orb === q; if (on && q.r > 10) { p.x += q.dx; p.y += q.dy; }
        if (q.pop) { if (on || q.t > 0) q.t++; const u = q.t; if (u < 110) q.r = q.R * (1 - u / 110 * .55); else if (u < 230) { if (u === 110) { sfx.puff(); FX.burst(q.x, q.y, '#c8f4ff', 14, 2.4); } q.r = 0; } else { q.r = q.R * Math.min(1, (u - 230) / 26); if (u > 256) q.t = 0; } }
        if (q.z) { const u = (f + q.zp) % q.z; q.warn = u > q.z - 84 && u <= q.z - 34; q.hot = u > q.z - 34; if (q.hot && u === q.z - 33 && Math.abs(q.x - p.x) < 240) sfx.spark(); if (q.hot && on) C.hurtPlayer(9, q.x); }
        if (q.boss) { if (q.boss > 1) { q.boss--; q.warn = q.boss > 36; q.hot = q.boss <= 36 && q.boss > 4; if (q.boss === 36) sfx.spark(); if (q.hot && on) C.hurtPlayer(9, q.x); } else q.warn = q.hot = false; }
      }
    },
    drawBack(g, x, y, w, h, t) {
      if (!W.area || W.area.theme !== 'skysea' || newBG()) return; const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, '#0a1038'); G.addColorStop(.5, '#1a4088'); G.addColorStop(1, '#4aa8cc'); g.fillStyle = G; g.fillRect(x - 2, y - 2, w + 4, h + 4);
      for (let i = 0; i < 40; i++) { g.globalAlpha = .3 + .5 * Math.abs(Math.sin(t * .02 + i * 1.7)); g.fillStyle = i % 5 ? '#ffffff' : '#ffe08a'; g.fillRect(x + ((HS(i, 1) * w - x * .04) % w + w) % w, y + HS(i, 2) * h * .8, 1.3, 1.3); } g.globalAlpha = 1;
      const lay = (par, st, fn) => { const o = x * par; for (let i = Math.floor((x - o) / st) - 1; i < (x - o + w) / st + 1; i++) fn(i * st + o, i); };
      // 하늘을 가로지르는 바다 띠와 고래
      for (const [par, Y, H, c] of [[.9, .16, 34, 'rgba(90,200,240,.16)'], [.8, .5, 26, 'rgba(120,230,240,.14)']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 24; i++) { const X = x + w * i / 24; g.lineTo(X, y + h * Y + Math.sin((X - x * par) * .012 + t * .008) * 14); } for (let i = 24; i >= 0; i--) { const X = x + w * i / 24; g.lineTo(X, y + h * Y + H + Math.sin((X - x * par) * .014 + t * .008 + 1) * 12); } g.fill(); g.strokeStyle = 'rgba(220,250,255,.35)'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i <= 24; i++) { const X = x + w * i / 24; g.lineTo(X, y + h * Y + Math.sin((X - x * par) * .012 + t * .008) * 14); } g.stroke(); }
      lay(.85, 560, (a, i) => { const X = a + 200 + Math.sin(t * .004 + i) * 30, Y = y + h * .3 + Math.sin(t * .012 + i) * 8; g.save(); g.translate(X, Y); g.fillStyle = 'rgba(20,34,100,.75)'; g.beginPath(); g.moveTo(-70, 0); g.quadraticCurveTo(-50, -30, 10, -26); g.quadraticCurveTo(50, -20, 66, -2); g.lineTo(92, -18 + Math.sin(t * .04) * 5); g.quadraticCurveTo(88, 0, 92, 12 + Math.sin(t * .04) * 5); g.lineTo(64, 6); g.quadraticCurveTo(20, 26, -40, 20); g.quadraticCurveTo(-66, 14, -70, 0); g.fill(); g.fillStyle = 'rgba(160,230,255,.35)'; g.beginPath(); g.moveTo(-68, 4); g.quadraticCurveTo(-30, 14, 20, 12); g.quadraticCurveTo(-10, 24, -42, 19); g.fill(); g.fillStyle = 'rgba(255,240,180,.9)'; g.beginPath(); g.arc(-50, -3, 2.2, 0, TAU); g.fill(); g.restore(); });
      lay(.6, 130, (a, i) => { const r = 6 + HS(i, 3) * 12, Y = y + h * (.35 + HS(i, 4) * .5) + Math.sin(t * .02 + i) * 6; g.strokeStyle = 'rgba(200,245,255,.35)'; g.fillStyle = 'rgba(140,220,250,.12)'; g.lineWidth = 1.2; g.beginPath(); g.arc(a + 60, Y, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(a + 60 - r * .4, Y - r * .4, r * .18, 0, TAU); g.fill(); });
    },
    draw(g, x, w, t) {
      for (const q of W.orbs) { if (q.r < 4 || q.x + q.r < x - 20 || q.x - q.r > x + w + 20) continue; const r = q.r; shape(g, q, r, t); const G = g.createRadialGradient(q.x - r * .3, q.y - r * .35, r * .1, q.x, q.y, r); G.addColorStop(0, 'rgba(170,240,255,.5)'); G.addColorStop(.7, 'rgba(60,160,230,.5)'); G.addColorStop(1, q.pop ? 'rgba(255,170,210,.75)' : 'rgba(110,220,255,.8)'); g.fillStyle = G; g.fill(); if (q.warn && t % 8 < 4 || q.hot) { g.fillStyle = q.hot ? 'rgba(255,230,90,.55)' : 'rgba(255,220,90,.3)'; g.fill(); } }
    },
    drawFront(g, x, w, t) {
      for (const q of W.orbs) { if (q.r < 4 || q.x + q.r < x - 20 || q.x - q.r > x + w + 20) continue; const r = q.r; shape(g, q, r, t); g.fillStyle = 'rgba(90,190,250,.16)'; g.fill(); g.strokeStyle = q.hot || q.warn && t % 8 < 4 ? '#ffe066' : q.pop ? '#ffc0dc' : '#dffaff'; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(q.x, q.y, r * .82, Math.PI * 1.1, Math.PI * 1.42); g.stroke(); g.beginPath(); g.arc(q.x, q.y, r * .82, Math.PI * 1.5, Math.PI * 1.54); g.stroke();
        for (let i = 0; i < 4; i++) { const u = (t * .006 + HS(i, q.x0 | 0)) % 1; g.fillStyle = `rgba(255,255,255,${.5 * Math.sin(u * Math.PI)})`; g.beginPath(); g.arc(q.x + (HS(i, 7) - .5) * r * 1.2 + Math.sin(t * .05 + i) * 3, q.y + r * .6 - u * r * 1.2, 1.4 + i * .4, 0, TAU); g.fill(); }
        if (q.z) { g.fillStyle = q.warn || q.hot ? '#ffe066' : 'rgba(255,224,102,.6)'; g.strokeStyle = OL; g.lineWidth = 1.4; g.lineJoin = 'round'; const X = q.x + r * .62, Y = q.y - r * .74; g.beginPath(); g.moveTo(X + 2, Y - 8); g.lineTo(X - 5, Y + 1.5); g.lineTo(X - .5, Y + 1.5); g.lineTo(X - 2, Y + 8); g.lineTo(X + 5, Y - 1.6); g.lineTo(X + .6, Y - 1.6); g.closePath(); g.fill(); g.stroke(); }
        if (q.hot) for (let i = 0; i < 3; i++) { const a = t * .3 + i * 2.1; bolt(g, q.x + Math.cos(a) * r * .9, q.y + Math.sin(a) * r * .9, q.x + Math.cos(a + 2.4) * r * .9, q.y + Math.sin(a + 2.4) * r * .9, t, 1.6, i * 9); } }
    }
  };
}
function shape(g, q, r, t) { g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i * TAU / 28, k = r + Math.sin(a * 3 + t * .06 + q.x0) * 1.6 + Math.sin(a * 2 - t * .04) * 1.4; g.lineTo(q.x + Math.cos(a) * k, q.y + Math.sin(a) * k); } g.closePath(); }

/* ---------- 적 ---------- */
Object.assign(SEA_ENEMY, {
  dropKid: { name: '웅덩이 유령', hp: 16, ab: 'bubble', w: 14, h: 13, ai: 'hop', col: '#8ae8ff' },
  skyFish: { name: '하늘 날치', hp: 14, ab: 'cutter', w: 17, h: 12, ai: 'fly', air: true, col: '#ff9ac0' },
  voltJelly: { name: '번개 해파리', hp: 16, ab: 'spark', w: 15, h: 16, ai: 'fly', air: true, col: '#ffe066' }
});
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'dropKid') { const u = e.on ? Math.sin(e.t * .2) * .8 : 2; g.save(); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.4; const G = g.createLinearGradient(0, -14, 0, 0); G.addColorStop(0, '#e8ffff'); G.addColorStop(1, '#3aa8e8'); g.fillStyle = G; g.beginPath(); g.moveTo(0, -15 - u); g.quadraticCurveTo(7.6, -7, 7, -3.4); g.quadraticCurveTo(5, .4, 0, 0); g.quadraticCurveTo(-5, .4, -7, -3.4); g.quadraticCurveTo(-7.6, -7, 0, -15 - u); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-3, -7, 1.2, 2.4, .4, 0, TAU); g.fill(); eye(g, .4, -5, 1.5, 1, 0); eye(g, 4, -5, 1.4, 1, 0); g.restore(); return true; }
  if (e.k === 'skyFish') { const u = Math.sin(t * .25) * 3; g.save(); g.translate(0, -7); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.4; g.fillStyle = '#ffd0e0'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-14, -5 + u); g.lineTo(-12, 0); g.lineTo(-14, 5 + u); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-1, -4); g.quadraticCurveTo(-6, -13 - u * .6, -9, -11); g.lineTo(-4, -3); g.closePath(); g.fill(); g.stroke(); ell(g, 0, 0, 9, 6, '#ff6aa0', '#ffc0d8', OL); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.arc(-3, 0, 3.4, -1, 1); g.stroke(); eye(g, 4.4, -1.4, 1.9, 1, 0); g.restore(); return true; }
  if (e.k === 'voltJelly') { const u = Math.sin(t * .14); g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#ffb02a'; g.lineWidth = 1.8; for (const x of [-4.4, 0, 4.4]) { g.beginPath(); g.moveTo(x, -6); g.lineTo(x + 2 * u, -3); g.lineTo(x - 1.6, -1); g.lineTo(x + 1.6 * u, 2.4); g.stroke(); } g.strokeStyle = OL; g.lineWidth = 1.4; const G = g.createLinearGradient(0, -17, 0, -5); G.addColorStop(0, '#fffbd0'); G.addColorStop(1, '#ffc02a'); g.fillStyle = G; g.beginPath(); g.moveTo(-8, -6); g.quadraticCurveTo(-9, -17 - u, 0, -17 - u); g.quadraticCurveTo(9, -17 - u, 8, -6); g.quadraticCurveTo(4, -8, 0, -6); g.quadraticCurveTo(-4, -8, -8, -6); g.closePath(); g.fill(); g.stroke(); eye(g, 0, -10, 1.6, 1, 0); eye(g, 4, -10, 1.5, 1, 0); g.restore(); return true; }
  return false;
});

/* ---------- 보스: 별빛 해파리. 번개 기둥·번개 고리마다 빈틈이 하나 있다 ---------- */
export function jellyqBoss(C, H) {
  const { W, cx, cy, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer, overlap } = C, P = () => C.P(), FY = 224, N = 6, X0 = 16, LW = 416 / N, go = (b, x, y, k = .05) => { b.x += (x - b.w / 2 - b.x) * k; b.y += (y - b.h / 2 - b.y) * k; };
  const lane = () => clamp(Math.floor((cx(P()) - X0) / LW), 0, N - 1);
  const ACTS = [
    { id: 'grid', w: 3, must: b => !b.gSeen, run(b, t) {   // 번개 기둥: 빛나는 빈칸으로
      b.gSeen = true; go(b, 224, 92); const n = b.phase === 1 ? 2 : 3, L = b.phase === 1 ? 104 : 88, i = Math.floor((t - 1) / L), u = (t - 1) % L; if (i >= n) { b.cols = null; b.dizzy = 150; b.tired = true; sfx.freeze(); FX.text(cx(b), b.y - 8, '헉헉…', '#c8f4ff'); return true; }
      if (u === 0) { const l = lane(), s = [l - 2, l - 1, l + 1, l + 2].filter(q => q >= 0 && q < N); b.cols = { gap: s[Math.floor(Math.random() * s.length)], g2: b.phase === 1 ? l < 3 ? 5 : 0 : -1, t: 0, on: false }; b.tele = L - 34; sfx.guard(); } b.cols.t = u; b.cols.on = u > L - 34 && u < L - 8; if (u === L - 33) { sfx.spark(); Cam.shake(4, 12); } if (b.cols.on) { const l = lane(), c = b.cols; if (l !== c.gap && l !== c.g2) hurtPlayer(9, cx(P()) - P().face); } } },
    { id: 'ring', w: 3, run(b, t) {   // 퍼지는 번개 고리: 끊어진 틈으로 지나간다
      go(b, 224 + Math.sin(b.t * .01) * 60, 132); const n = b.phase === 1 ? 2 : 4, G = b.phase === 1 ? 70 : 56; if (t === 1) b.tele = 40; if (t >= 40 && (t - 40) % G === 0 && (t - 40) / G < n) { const a = Math.atan2(cy(P()) - cy(b), cx(P()) - cx(b)); W.eshots.push({ k: 'vring', x: cx(b), y: cy(b), w: 0, h: 0, vx: 0, vy: 0, a: a + rnd(-.35, .35), r: 20, life: 190, dmg: 0 }); sfx.spark(); } return t > 40 + n * G + 60; } },
    { id: 'stars', w: 2.4, run(b, t) {   // 별빛 비
      go(b, clamp(cx(P()), 90, 358), 80, .03); const n = b.phase === 1 ? 5 : 8; if (t === 1) b.tele = 24; if (t >= 24 && (t - 24) % 16 === 0 && (t - 24) / 16 < n) { const X = clamp(cx(P()) + [0, -44, 40, -80, 76, 0, -40, 44][(t - 24) / 16], 24, 424); W.eshots.push({ k: 'vstar', x: X - 7, y: -20, w: 14, h: 14, vx: 0, vy: 3.1, mk: X, life: 160, dmg: 9 }); sfx.feather(); } return t > 24 + n * 16 + 50; } },
    { id: 'stab', w: 2.6, run(b, t) {   // 머리 위로 와서 촉수 내리꽂기
      const n = b.phase === 1 ? 2 : 3, L = 84, i = Math.floor((t - 1) / L), u = (t - 1) % L; if (i >= n) { b.mk = 0; b.st = 0; return true; } if (u < 40) { b.mk = clamp(cx(P()), 44, 404); go(b, b.mk, 84, .11); b.st = 0; } if (u === 40) { b.warn = 16; sfx.guard(); } if (u >= 56 && u < 74) { b.st = Math.min(1, (u - 55) / 5); if (u === 57) { sfx.stone(); Cam.shake(3, 8); FX.dust(b.mk, FY, 8); } if (overlap(P(), { x: b.mk - 17, y: b.y + 30, w: 34, h: FY })) hurtPlayer(9, b.mk); } else if (u >= 74) b.st = Math.max(0, b.st - .15); } },
    { id: 'orbz', w: 2.2, p2: true, must: b => !b.oSeen, run(b, t) {   // 물방울에 번개를 흘린다
      go(b, 224, 100); if (t === 1) { b.oSeen = true; b.tele = 60; toast('물방울에서 나와요!', 1300); W.orbs.forEach(q => q.boss = 100); sfx.guard(); } if (t === 96) for (const d of [-1, 1]) W.eshots.push({ k: 'vball', x: cx(b) - 7, y: cy(b) - 7, w: 14, h: 14, vx: d * 1.7, vy: -2, g: .1, life: 150, dmg: 9, bn: 3 }); return t > 170; } }
  ];
  return b => {
    if (b.cap === undefined || !b.init) { b.init = true; b.cap = 16; b.y = 90; b.idle = 60; b.st = 0; } b.vy = 0; const id = b.act && b.act.id; if (id !== 'grid') b.cols = null; if (id !== 'stab') { b.mk = 0; b.st = 0; }
    if (b.t === 16) toast('번개가 없는 틈으로 피해요!', 2600);
    if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('해파리가 더 세게 번쩍여요!'); sfx.boom(); Cam.shake(5, 14); }
    for (const s of W.eshots) {
      if (s.k === 'vring') { s.r += 1.75; if (s.r > 330) s.life = 0; const p = P(), dx = cx(p) - s.x, dy = cy(p) - s.y, d = Math.hypot(dx, dy); if (Math.abs(d - s.r) < 9) { let a = Math.atan2(dy, dx) - s.a; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > .5 - Math.min(.2, s.r / 1200)) hurtPlayer(9, s.x); } }
      if (s.k === 'vstar' && s.y > FY - 14) { s.life = 0; sfx.puff(); FX.burst(s.mk, FY - 4, '#ffe066', 9, 1.8); }
      if (s.k === 'vball' && s.vy > 0 && s.y > FY - 15 && s.bn-- > 0) { s.y = FY - 15; s.vy = -3.6; sfx.land(); }
    }
    if (b.dizzy > 0) { b.dizzy--; go(b, cx(b), 199, .08); if (!b.dizzy) { b.act = null; b.tired = false; } return; }
    if (!b.act) go(b, 224 + Math.sin(b.t * .018) * 110, 136 + Math.sin(b.t * .04) * 14, .04); bossBrain(b, ACTS, [54, 34]); if (id === 'stab' && b.st > .5 && overlap(P(), b)) bossTouch(b, 9);
  };
}
export function drawJellyq(g, b, t, calmFace) {
  const X = b.x + b.w / 2, Y = b.y + b.h / 2 - (b.calm ? 21 : 0), mad = b.phase === 2 && !b.calm, diz = b.dizzy > 0;
  if (b.cols) { const L = 416 / 6; for (let i = 0; i < 6; i++) { const x = 16 + i * L, safe = i === b.cols.gap || i === b.cols.g2; if (safe) { const G = g.createLinearGradient(0, 40, 0, 224); G.addColorStop(0, 'rgba(120,255,220,0)'); G.addColorStop(1, 'rgba(120,255,220,.42)'); g.fillStyle = G; g.fillRect(x, 0, L, 224); g.fillStyle = '#c8fff0'; g.strokeStyle = OL; g.lineWidth = 1.6; g.lineJoin = 'round'; const y = 196 + Math.sin(t * .2) * 3, m = x + L / 2; g.beginPath(); g.moveTo(m - 8, y); g.lineTo(m, y + 9); g.lineTo(m + 8, y); g.lineTo(m + 8, y - 6); g.lineTo(m, y + 3); g.lineTo(m - 8, y - 6); g.closePath(); g.fill(); g.stroke(); } else if (b.cols.on) { g.fillStyle = 'rgba(255,226,90,.3)'; g.fillRect(x + 2, 0, L - 4, 224); bolt(g, x + L * .3, -4, x + L * .35, 224, t, 2.6, i * 7); bolt(g, x + L * .7, -4, x + L * .66, 224, t, 2.6, i * 7 + 3); } else { g.fillStyle = `rgba(255,120,70,${.1 + .1 * Math.sin(t * .3)})`; g.fillRect(x + 2, 0, L - 4, 224); g.strokeStyle = 'rgba(255,214,90,.6)'; g.lineWidth = 1.4; g.setLineDash([4, 7]); g.lineDashOffset = -t; g.beginPath(); g.moveTo(x + L / 2, 0); g.lineTo(x + L / 2, 224); g.stroke(); g.setLineDash([]); } } }
  if (b.mk) { g.fillStyle = 'rgba(255,70,60,.28)'; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 2; g.beginPath(); g.ellipse(b.mk, 223, 20, 4.4, 0, 0, TAU); g.fill(); g.stroke(); }
  if (!b.calm) {   // 길게 늘인 촉수와 번개는 그림 뒤에
    const L0 = Math.max(0, 224 - Y - 30) * (b.st || 0); if (b.st > 0) { g.lineCap = 'round'; for (let i = -3; i <= 3; i++) for (const [c, w] of [[OL, 5.4], [i % 2 ? '#a06af0' : '#c89aff', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X + i * 7, Y + 20); for (let k = 1; k < 7; k++) g.lineTo(X + i * 7 + (b.st > .5 ? 0 : Math.sin(t * .1 + k + i) * 2), Y + 20 + L0 * k / 6); g.stroke(); } }
    if (b.st > .5) for (const d of [-9, 9]) bolt(g, X + d, Y + 14, X + d * .7, 224, t, 1.6, d + 20); if (b.tele > 0) for (let i = 0; i < 3; i++) bolt(g, X, Y - 34, X + Math.cos(t * .5 + i * 2.1) * 40, Y - 40 + Math.sin(t * .5 + i * 2.1) * 24, t, 1.4, i * 5);
    if (body(g, 'jellyq', b, t)) return;
  }
  g.save(); g.translate(X, Y); if (diz) g.rotate(Math.sin(t * .08) * .08); g.lineJoin = g.lineCap = 'round'; const u = Math.sin(t * .09), sq = 1 + u * .045;
  const L = g.createRadialGradient(0, -4, 6, 0, -4, 62); L.addColorStop(0, `rgba(${b.calm ? '160,240,255' : mad ? '255,120,220' : '255,230,130'},.5)`); L.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = L; g.beginPath(); g.arc(0, -4, 62, 0, TAU); g.fill();
  const dn = b.dizzy > 0 ? Math.max(.3, Math.min(1, (216 - Y) / 43)) : 1, ln = b.st > 0 ? Math.max(0, 224 - Y - 41) * b.st : 0; for (let i = -3; i <= 3; i++) { const x = i * 7, D = (i % 2 ? 27 : 35) * dn + ln * (i % 2 ? .92 : 1); g.strokeStyle = OL; g.lineWidth = 6; const pth = () => { g.beginPath(); g.moveTo(x, 8); for (let k = 1; k <= 6; k++) g.lineTo(x * (1 - b.st * .35) + (b.st > .5 ? 0 : Math.sin(t * .1 + k * .9 + i) * (1.6 + k * .6)), 8 + D * k / 6); g.stroke(); }; pth(); g.strokeStyle = b.calm ? '#c8f4ff' : i % 2 ? '#ff9ad8' : '#ffe08a'; g.lineWidth = 3.2; pth(); }
  if (b.st > .5) for (const d of [-9, 9]) bolt(g, d, 14, d * .7, 224 - Y, t, 1.6, d + 20);
  g.save(); g.scale(sq, 2 - sq); g.strokeStyle = OL; g.lineWidth = 2.2; const G = g.createLinearGradient(0, -32, 0, 14); G.addColorStop(0, b.calm ? '#f0ffff' : mad ? '#ffd0f0' : '#f8f0ff'); G.addColorStop(.6, b.calm ? '#8ae0ff' : mad ? '#e070d8' : '#a08aff'); G.addColorStop(1, b.calm ? '#4aa8e8' : mad ? '#8a2a9a' : '#5a48c8'); g.fillStyle = G; g.beginPath(); g.moveTo(-32, 8); g.bezierCurveTo(-36, -22, -18, -34, 0, -34); g.bezierCurveTo(18, -34, 36, -22, 32, 8); for (let i = 4; i > 0; i--) { const x1 = -32 + (i - 1) * 16; g.quadraticCurveTo(x1 + 8, 17 + (i % 2) * 2, x1, 8); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-15, -20, 8, 4.4, -.6, 0, TAU); g.fill(); g.fillStyle = b.calm ? '#ffffff' : '#fff2a0'; for (const [x, y, s] of [[14, -20, 4], [23, -7, 3], [-24, -4, 3], [3, -27, 2.6]]) { star5Path(g, x, y, s + Math.sin(t * .1 + x) * .5, .2); g.fill(); } g.restore();
  if (b.calm) calmFace(g, 0, -6, 9, 4.6, t, 11); else if (diz) { g.strokeStyle = OL; g.lineWidth = 2.2; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 10 - 5, -9); g.lineTo(d * 10, -5); g.lineTo(d * 10 + 5, -9); g.stroke(); } g.fillStyle = '#3a1a5a'; g.beginPath(); g.ellipse(0, 4, 4, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#a0e8ff'; g.beginPath(); g.ellipse(22, -16, 3, 4.6, .3, 0, TAU); g.fill(); g.stroke(); } else { for (const d of [-1, 1]) { ell(g, d * 10, -7, 6, 6.6, '#ffffff', '#ffffff', OL); g.fillStyle = b.tele > 0 || b.warn > 0 ? '#ff5a3a' : '#2a1a6a'; g.beginPath(); g.arc(d * 10 + (b.face || 1) * 1.6, -6, 3.4, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(d * 10 + (b.face || 1) * 1.6 - 1, -7.4, 1.2, 0, TAU); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.4; g.beginPath(); g.moveTo(d * 17, -16); g.lineTo(d * 5, -12.4); g.stroke(); } g.lineWidth = 2; g.beginPath(); g.arc(0, 6, 4, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  // 별 왕관
  g.fillStyle = '#ffd34a'; g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-13, -31); g.lineTo(-15, -44); g.lineTo(-7, -37); g.lineTo(0, -48); g.lineTo(7, -37); g.lineTo(15, -44); g.lineTo(13, -31); g.quadraticCurveTo(0, -36, -13, -31); g.closePath(); g.fill(); g.stroke(); if (b.tele > 0) { const a = t * .5; for (let i = 0; i < 3; i++) bolt(g, 0, -44, Math.cos(a + i * 2.1) * 34, -44 + Math.sin(a + i * 2.1) * 20, t, 1.2, i * 5); }
  g.restore();
}
export function drawOrbShot(g, s, t) {
  if (s.k === 'vring') { const G = .5 - Math.min(.2, s.r / 1200), n = 22; g.save(); g.beginPath(); g.rect(16, -40, 416, 264); g.clip(); for (const [c, w] of [['rgba(255,224,90,.35)', 11], ['#ffd34a', 4.6], ['#ffffff', 1.8]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= n; i++) { const a = s.a + G + (TAU - G * 2) * i / n, r = s.r + (i && i < n ? (HS(i, t >> 1) - .5) * 9 : 0); g.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r); } g.stroke(); } g.fillStyle = 'rgba(140,255,225,.9)'; for (const d of [-1, 1]) { g.beginPath(); g.arc(s.x + Math.cos(s.a + d * G) * s.r, s.y + Math.sin(s.a + d * G) * s.r, 4, 0, TAU); g.fill(); } g.restore(); return true; }
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'vstar' || s.k === 'vball') { if (s.mk) { g.fillStyle = 'rgba(255,70,60,.25)'; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(s.mk, 223.4, 13, 3.4, 0, 0, TAU); g.fill(); g.stroke(); const G = g.createLinearGradient(0, Y - 44, 0, Y); G.addColorStop(0, 'rgba(255,230,120,0)'); G.addColorStop(1, 'rgba(255,230,120,.7)'); g.fillStyle = G; g.beginPath(); g.moveTo(X, Y - 44); g.lineTo(X + 6, Y); g.lineTo(X - 6, Y); g.fill(); } g.fillStyle = 'rgba(255,224,110,.4)'; g.beginPath(); g.arc(X, Y, 14, 0, TAU); g.fill(); g.fillStyle = '#ffe066'; g.strokeStyle = '#8a5a1a'; g.lineWidth = 1.6; g.lineJoin = 'round'; star5Path(g, X, Y, 9, t * .15); g.fill(); g.stroke(); return true; }
  return false;
}

/* ---------- 구역 ---------- */
const { flat, hill, vault, towers, attic, battle, box, secret, star, end } = S, foe = (k, x, y = 13) => ({ t: 'enemy', k, x, y });
/** 물방울 길: Q = 물방울 [x, 줄, 반지름, {pop·ax·ay·z…}]. 아래는 낭떠러지 */
export const orbs = (w, Q, o = {}) => ({ w: w + 9, open: true, p: [['rect', 5, 14, 5 + w, 17, '.'], ...(o.p || [])], e: [...(o.s ? [{ t: 'sign', x: 0, y: 8.6, s: o.s }] : []), ...Q.map(([x, y, r, m]) => ({ t: 'orb', x: 5 + x, y, r, ...m })), ...(o.en || []).map(([k, x, y]) => foe(k, 5 + x, y)), ...(o.ex || []).map(q => ({ ...q, x: q.x + 5 }))], way: [[3, 13], ...Q.filter(q => !q[4]).map(([x, y]) => [5 + x, y, 'orb']), [w + 7, 13]] });
const P1 = { pop: 1 }, cry = (id, x, y) => ({ t: 'crystal', id, x, y });
export const STAGE43 = {
  '4-3': { id: '4-3', name: '하늘에 뜬 바다', crystals: 5, areas: {
    main: area3('skysea', 'orb43', '하늘에 뜬 바다', [
      flat(12, ['dropKid']), orbs(17, [[8, 10, 4]], { s: '물방울 속에서는 헤엄칠 수 있어요!' }), battle(['dropKid', 'dropKid'], ['skyFish', 'dropKid', 'skyFish'], ['dropKid', 'voltJelly', 'dropKid']), orbs(40, [[6, 10, 3.4], [16, 8, 3.4], [26, 10, 3], [35, 9, 3], [21, 3, 2.4, {}, 1]], { en: [['skyFish', 21, 11]], ex: [cry(0, 21, 2.6)] }), hill([10, 6, 10], ['dropKid', 'dropKid'], 1), vault(['dropKid', 'skyFish', 'dropKid'], 'blink'), orbs(38, [[6, 9, 3], [15, 9, 3, P1], [24, 9, 3, P1], [33, 9, 3]], { s: '분홍 물방울은 곧 터져요' }),
      battle(['dropKid', 'skyFish', 'dropKid'], ['*dropKid', 'voltJelly']), end('a2', ['spark', 'bubble', 'cutter'], '능력을 골라 다음 구역으로!')
    ], { night: true }),
    a2: area3('skysea', 'orb43', '번개 구름 바다', [
      flat(12, ['dropKid']), orbs(36, [[7, 9, 3.4, { z: 210 }], [18, 8, 3.4, { z: 210, zp: 105 }], [29, 9, 3.4, { z: 210 }]], { s: '번쩍이면 물방울에서 나와요!' }), battle(['voltJelly', 'dropKid'], ['dropKid', 'skyFish', 'dropKid'], ['skyFish', 'voltJelly', 'skyFish']), towers(['dropKid', 'dropKid', 'dropKid'], { spike: true }), orbs(52, [[6, 9, 3], [16, 8, 3, { ay: 3, per: 220 }], [26, 9, 3, { ax: 2, per: 260 }], [37, 8, 3, { ay: 3, per: 220, ph: 2 }], [47, 9, 3], [31, 2.6, 2.2, {}, 1]], { en: [['voltJelly', 21, 6], ['skyFish', 42, 12]], ex: [cry(1, 31, 2.2)] }), secret(2), attic(['dropKid', 'dropKid', 'dropKid'], 'spike'), orbs(48, [[6, 9, 3, P1], [15, 8, 3, P1], [24, 9, 3, { z: 200 }], [33, 8, 3, P1], [42, 9, 3, P1]], { ex: [{ t: 'food', x: 24, y: 9 }] }),
      battle(['dropKid', 'voltJelly', 'dropKid'], ['*skyFish', 'dropKid']), S.door('a3')
    ], { night: true }),
    a3: area3('skysea', 'orb43', '별빛 물길', [
      orbs(58, [[6, 10, 3], [15, 7, 3], [24, 10, 3, P1], [33, 7, 3, { z: 200 }], [43, 10, 3, P1], [52, 8, 3]], { en: [['skyFish', 20, 11], ['voltJelly', 38, 12]] }), battle(['skyFish', 'dropKid', 'skyFish'], ['voltJelly', 'dropKid', 'voltJelly']), star(2, ['dropKid', 'dropKid']), box('Z', 'voltJelly', 3, '번개 상자: 전기로 톡'), orbs(60, [[7, 8, 3, { ay: 4, per: 240 }], [18, 8, 3, { ay: 4, per: 240, ph: 3.1 }], [29, 9, 3, { ax: 3, per: 280 }], [41, 8, 3, { z: 200 }], [52, 9, 3, { ay: 3, per: 200 }], [35, 2.6, 2.2, {}, 1]], { ex: [cry(4, 35, 2.2)] }), vault(['dropKid', 'voltJelly', 'dropKid'], 'spike'),
      battle(['dropKid', 'dropKid', 'skyFish'], ['*voltJelly', 'dropKid']), orbs(44, [[6, 9, 2.8, P1], [15, 7, 2.8, P1], [24, 9, 2.8, P1], [32, 7, 2.8, P1], [39, 10, 2.8]], {}), battle(['*dropKid', '*skyFish']), end('boss', ['spark', 'bubble', 'cutter', 'sword', 'wing'], '빛나는 틈으로 피해요')
    ], { night: true }),
    boss: { w: 28, h: 17, theme: 'skysea', bgm: 'boss', spawn: [4, 11], arena: true, night: true, paint: [['rect', 0, 14, 28, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 27, 0, 28, 14, '#']], ents: [{ t: 'boss', k: 'jellyq', x: 13, y: 8 }, { t: 'food', x: 2, y: 13 }, { t: 'orb', x: 5, y: 7, r: 2.6 }, { t: 'orb', x: 22, y: 7, r: 2.6 }] }
  } }
};
