// 빨려드는 하늘(4-1): 달리는 뒤로 하늘로 빨려 가는 땅 조각 · 밟으면 솟는 땅 · 보스 별 먹는 벌레(쫓기며 별을 받아쳐 먹이기), 그리고 구역
import { newBG, sceneShift } from './scene.js';
import { body } from './bossart.js';
import { MORE_ENEMY, SEA_ENEMY } from './sea.js';
import { S, area3, arena3, theme3, flies, HS } from './world3.js';
import { ell, eye, star5Path } from './hd.js';
const TAU = Math.PI * 2, OL = '#0e0c22';
flies('driftEye');
theme3('nox', 'haunt', { sky: ['#04040e', '#0c1230', '#2a2456'], noSun: true, far: '#12122c', farLit: '#1c1c40', mid: '#0e0e24', midLit: '#181836', near: '#0a0a1c', nearLit: '#14142c', cloud: 'rgba(0,0,0,0)', cloudShade: 'rgba(0,0,0,0)', dirt: '#3c3a66', dirtDk: '#100e24', pebble: '#2a2850', pebbleLit: '#6a68a8', grass: '#e0a83a', grassLit: '#fff0a0', grassDk: '#6a4a1a' });
/** 녹스의 하늘: 큰 블랙홀과 빨려 올라가는 부스러기. sx = 더 움직인 거리(달리는 싸움터) */
export function noxSky(g, x, y, w, h, t, sx = 0, o = {}) {
  const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, o.a || '#05050f'); G.addColorStop(.6, o.b || '#141a44'); G.addColorStop(1, o.c || '#3c3470'); g.fillStyle = G; g.fillRect(x - 2, y - 2, w + 4, h + 4);
  for (let i = 0; i < 46; i++) { g.globalAlpha = .3 + .5 * Math.abs(Math.sin(t * .02 + i * 1.7)); g.fillStyle = i % 5 ? '#ffffff' : '#ffe08a'; g.fillRect(x + ((HS(i, 1) * w - (x + sx) * .04) % w + w) % w, y + HS(i, 2) * h * .85, 1.3, 1.3); } g.globalAlpha = 1;
  const X = x + w * .7, Y = y + h * .27, R = Math.min(w, h) * .13; g.save(); g.translate(X, Y); g.rotate(-.32); g.scale(1, .42); for (let i = 0; i < 6; i++) { g.strokeStyle = ['#fff0c0', '#ffc88a', '#ff9ac0', '#b880ff', '#7a60e0', '#4a44a8'][i]; g.globalAlpha = .75 - i * .1; g.lineWidth = R * .22; g.beginPath(); for (let a = 0; a < 5.2; a += .26) { const r = R * (1.32 + i * .3) + a * 2; g.lineTo(Math.cos(a - t * .025 + i * .8) * r, Math.sin(a - t * .025 + i * .8) * r); } g.stroke(); } g.restore(); g.globalAlpha = 1; g.fillStyle = '#020108'; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fill(); g.strokeStyle = '#ffe8b0'; g.lineWidth = 1.8; g.stroke();
  for (let i = 0; i < 10; i++) { const u = (t * .0016 * (1 + HS(i, 3)) + HS(i, 4)) % 1, bx = x + ((HS(i, 5) * w * 1.2 - (x + sx) * .25) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * .1, X1 = bx + (X - bx) * u * u, Y1 = y + h * 1.05 + (Y - y - h * 1.05) * u, s = (1 - u) * (5 + HS(i, 6) * 7); g.save(); g.translate(X1, Y1); g.rotate(t * .01 + i); g.fillStyle = i % 3 ? '#2c2a58' : '#4a4684'; g.beginPath(); g.moveTo(-s, -s * .4); g.lineTo(s * .3, -s * .8); g.lineTo(s, s * .2); g.lineTo(-s * .2, s * .7); g.closePath(); g.fill(); g.restore(); }
}
/** 떠 있는 땅 조각 하나 (금빛 풀) */
export function turf(g, x, y, w, t, d = 24, seed = 0) {
  g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.8; g.fillStyle = '#3c3a66'; g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x + w, y + 3); g.lineTo(x + w - 2, y + d * .6); for (let i = 3; i >= 0; i--) g.lineTo(x + w * (i + .5) / 4, y + d * (.62 + HS(seed, i) * .5)); g.lineTo(x + 2, y + d * .55); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#6a68a8'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x + w * (.2 + .3 * i), y + 9 + HS(i, seed) * 5, 2.4, 1.6, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#e0a83a'; g.beginPath(); g.roundRect(x - 1, y - .5, w + 2, 6, 2.4); g.fill(); g.stroke(); g.fillStyle = '#fff0a0'; g.fillRect(x + 1, y + .6, w - 2, 1.8);
}
export function skyProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam } = C, P = () => C.P();
  return {
    reset() { W.sucks = []; W.chunks = []; W.lifts = []; W.tread = 0; },
    add(e, x, y) {
      if (e.t === 'suck') W.sucks.push({ x, x1: e.x1 * T, v: e.v || 2, F: 0, run: false });
      else if (e.t === 'chunk') { const L = (e.w || 3) * T / 2, q = { crane: true, x: x + L, y, x0: x + L, y0: y, px: x + L, L: L + 1, dip: 0, st: 0, z: null, id: W.chunks.length }; q.path = () => [q.x0, q.y0]; W.asts.push(q); W.chunks.push(q); }
      else if (e.t === 'lift') { const L = (e.w || 3) * T / 2, q = { crane: true, x: x + L, y, x0: x + L, y0: y, px: x + L, L, dip: 0, up: (e.up || 8) * T, k: 0, st: 0, ly: y, id: x }; q.path = () => [q.x0, q.ly]; W.asts.push(q); W.lifts.push(q); }
      else return false; return true;
    },
    update() {
      const p = P(), X = cx(p);
      for (const z of W.sucks) { const inz = X > z.x && X < z.x1; if (X <= z.x) { if (z.run) { z.run = false; for (const q of W.chunks) if (q.x0 > z.x && q.x0 < z.x1) { q.st = 0; q.off = false; } } continue; } if (!z.run) { if (!inz) continue; z.run = true; z.F = z.x - 46; sfx.void(); Cam.shake(3, 16); } if (z.F < z.x1 + 20) { z.F += z.v * (X - z.F < 70 ? .6 : 1); if (X - z.F > 190) z.F = X - 190; if (C.frame() % 24 === 0 && inz) Cam.shake(1, 6); }
        if (inz) { p.safe = { x: z.x - 40, y: 206, flip: false }; p.safeT = 0; }   // 떨어지면 길 앞으로 돌아가 처음부터
        for (const q of W.chunks) if (q.x0 > z.x && q.x0 < z.x1) { if (!q.st && q.x0 < z.F) q.st = 1; } }
      for (const q of W.chunks) if (q.st > 0) { q.st++; if (q.st === 22) { q.off = true; sfx.puff(); FX.dust(q.x0, q.y0 + 10, 4); } }
      for (const q of W.lifts) { const on = p.ast === q && p.on; if (q.st === 0) { if (on) { q.st = 1; sfx.slide(); } } else if (q.st === 1) { q.k = Math.min(1, q.k + 1.3 / q.up * (q.k > .94 ? .5 : 1)); if (q.k >= 1) { q.st = 2; q.w8 = 0; } } else if (q.st === 2) { if (++q.w8 > 80 && !on) { q.st = 3; } } else { q.k = Math.max(0, q.k - 3 / q.up); if (q.k <= 0) q.st = 0; } q.ly = q.y0 - q.up * q.k; }
    },
    drawBack(g, x, y, w, h, t) { if (W.area && W.area.theme === 'nox') { if (newBG()) sceneShift(W.tread || 0); else noxSky(g, x, y, w, h, t, W.tread || 0); } },
    draw(g, x, w, t) {
      for (const q of W.chunks) { const k = q.st > 22 ? (q.st - 22) / 60 : 0; if (k >= 1 || q.x0 < x - 80 || q.x0 > x + w + 80) continue; const s = q.st > 0 && q.st <= 22 ? Math.sin(q.st * 2) * 1.6 : 0; g.save(); if (k) { g.globalAlpha = 1 - k; g.translate(q.x0 + k * 40, q.y0 - k * k * 190); g.rotate((q.id % 2 ? 1 : -1) * k * 1.6); g.scale(1 - k * .5, 1 - k * .5); turf(g, -q.L, 0, q.L * 2, t, 40, q.id); } else turf(g, q.x0 - q.L + s, q.y0, q.L * 2, t, 40, q.id); g.restore(); }
      for (const q of W.lifts) if (q.x > x - 60 && q.x < x + w + 60) { g.strokeStyle = 'rgba(255,224,138,.35)'; g.lineWidth = 2; g.setLineDash([3, 6]); g.beginPath(); g.moveTo(q.x, q.y0 - q.up); g.lineTo(q.x, q.y0); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(255,224,138,.22)'; g.beginPath(); g.ellipse(q.x, q.y + 20, q.L * .9, 9 + Math.sin(t * .1) * 2, 0, 0, TAU); g.fill(); turf(g, q.x - q.L, q.y, q.L * 2, t, 22, q.id); g.fillStyle = '#fff0a0'; const u = q.st === 1 ? (t * .08) % 1 * 4 : Math.sin(t * .08) * 1.4; for (const d of [0, 6]) { g.beginPath(); g.moveTo(q.x - 6, q.y + 18 - d - u); g.lineTo(q.x, q.y + 12 - d - u); g.lineTo(q.x + 6, q.y + 18 - d - u); g.lineTo(q.x, q.y + 15 - d - u); g.closePath(); g.fill(); } }
    },
    drawFront(g, x, w, t) { treadFloor(g, W, t); for (const z of W.sucks) if (z.run && z.F < z.x1 + 18) { const X = z.F - 20; if (X < x - 90) { const G = g.createLinearGradient(x, 0, x + 46, 0); G.addColorStop(0, 'rgba(150,90,240,.4)'); G.addColorStop(1, 'rgba(150,90,240,0)'); g.fillStyle = G; g.fillRect(x, -60, 46, 400); continue; } const G = g.createLinearGradient(X - 80, 0, X + 26, 0); G.addColorStop(0, 'rgba(60,20,130,.55)'); G.addColorStop(1, 'rgba(150,90,240,0)'); g.fillStyle = G; g.fillRect(X - 200, -60, 226, 400); g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = (t * .03 + i / 9) % 1; g.strokeStyle = `rgba(200,170,255,${.6 * (1 - u)})`; g.lineWidth = 2; const a = X - 50 + HS(i, 2) * 60, Y = 250 - u * 260; g.beginPath(); g.moveTo(a, Y); g.lineTo(a + 8, Y - 24); g.stroke(); } } }
  };
}

/* ---------- 적 ---------- */
Object.assign(SEA_ENEMY, {
  starMite: { name: '별 거미', hp: 16, ab: 'spark', w: 14, h: 13, ai: 'hop', col: '#ffd34a' },
  driftEye: { name: '가시 눈알', hp: 14, ab: 'beam', w: 15, h: 14, ai: 'fly', air: true, col: '#a88cff' },
  clodRoll: { name: '데굴 천산갑', hp: 18, ab: 'stone', w: 16, h: 14, ai: 'tuck', sp: .5, col: '#6a68a8' }
});
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'starMite') { const u = e.on ? Math.sin(e.t * .2) : 1.4; g.save(); g.lineJoin = 'round'; const L = g.createRadialGradient(0, -7, 2, 0, -7, 15); L.addColorStop(0, 'rgba(255,224,120,.55)'); L.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = L; g.beginPath(); g.arc(0, -7, 15, 0, TAU); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.3; for (const d of [-1, 1]) ell(g, d * 3, -.8, 2.4, 1.6, '#8a5a1a', '#c08a3a', OL); g.save(); g.translate(0, -7.4 - u * .4); g.rotate(Math.sin(e.t * .1) * .12); star5Path(g, 0, 0, 9.4, 0); const G = g.createLinearGradient(0, -9, 0, 7); G.addColorStop(0, '#fff6c0'); G.addColorStop(1, '#ffb02a'); g.fillStyle = G; g.fill(); g.stroke(); g.restore(); eye(g, -1, -7.6, 1.6, 1, .3); eye(g, 3.4, -7.6, 1.6, 1, .3); g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.moveTo(-.4, -4.2); g.lineTo(1, -3.6); g.lineTo(2.4, -4.2); g.stroke(); g.restore(); return true; }
  if (e.k === 'driftEye') { const u = Math.sin(t * .2); g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#6a50c0'; g.lineWidth = 2; for (const x of [-4, 0, 4]) { g.beginPath(); g.moveTo(x, -3); g.quadraticCurveTo(x + u * 3, 1, x - u * 2, 5); g.stroke(); } ell(g, 0, -7.4, 8, 7.6, '#8a6ae0', '#d8c8ff', OL); ell(g, 1.6, -7.6, 5, 5, '#ffffff', '#ffffff', OL); ell(g, 3, -7.4, 2.8, 3, '#ffb02a', '#fff0a0', OL); g.fillStyle = OL; g.beginPath(); g.ellipse(3.4, -7.4, 1.1, 2, 0, 0, TAU); g.fill(); g.fillStyle = '#8a6ae0'; g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-4, -11); g.quadraticCurveTo(2, -14, 7.4, -9.6); g.quadraticCurveTo(2, -10.6, -4, -11); g.fill(); g.stroke(); g.restore(); return true; }
  if (e.k === 'clodRoll') { const r = e.roll > 0, s = e.tuck > 0 ? Math.sin(t * 2) : 0; g.save(); g.translate(s, -7.4); g.lineJoin = 'round'; if (r) g.rotate(t * .3); else for (const d of [-1, 1]) ell(g, d * 4, 6, 3, 1.8, '#2a2850', '#4a4884', OL); g.strokeStyle = OL; g.lineWidth = 1.4; g.fillStyle = '#4c4a80'; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i * TAU / 9, R = 7 + HS(i, 4) * 2; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e0a83a'; g.beginPath(); g.arc(0, -1, 7.8, Math.PI * 1.12, Math.PI * 1.9); g.quadraticCurveTo(2, -4, -7, -3.6); g.closePath(); g.fill(); g.stroke(); if (!r) { eye(g, 1, 0, 1.7, 1, 0); eye(g, 5, 0, 1.6, 1, 0); } g.restore(); return true; }
  return false;
});

/* ---------- 보스: 별 먹는 벌레. 땅이 뒤로 흐르고, 굴러오는 별을 때리면 벌레 입으로 날아가 목에 걸린다 ---------- */
export function wormBoss(C, H) {
  const { W, cx, cy, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer, overlap, moveX } = C, P = () => C.P(), FY = 224, HX = 26;
  const pull = v => { const p = P(), o = p.vx; if (p.state === 'stone') return; p.vx = -v; moveX(W.map, p); p.vx = o; };
  const ACTS = [
    { id: 'bite', w: 3, run(b, t) {   // 덥석: 몸을 움츠렸다가 앞으로 쭉
      const R = b.phase === 1 ? 150 : 200; if (t === 1) { b.warn = 40; b.reach = R; sfx.guard(); } if (t < 40) { b.tx = HX - 10; b.op = .35 + .1 * Math.sin(t); return; } if (t === 40) sfx.dash(); if (t < 62) { b.tx = HX + R; b.op = 1; b.fast = true; b.x += (b.tx - b.x) * .22; return; } if (t === 62) { b.op = 0; b.fast = false; sfx.stone(); Cam.shake(4, 8); b.reach = 0; } if (t < 96) return; b.tx = HX; return Math.abs(b.x - HX) < 6; } },
    { id: 'suck', w: 2.4, run(b, t) {   // 힘껏 빨아들이기: 앞으로 달려서 버티기
      if (t === 1) { b.warn = 30; b.tx = HX; } if (t < 30) return; b.op = 1; b.suck = true; pull(b.phase === 1 ? .9 : 1.25); if (t % 12 === 0) sfx.flap(); if (t > (b.phase === 1 ? 150 : 180)) { b.suck = false; b.op = 0; return true; } } },
    { id: 'spit', w: 2.4, run(b, t) {   // 별똥 뱉기: 위로 뿌린 별이 앞에 떨어진다
      const n = b.phase === 1 ? 4 : 6, u = t - 34; if (t === 1) b.warn = 28; if (u < 0) { b.op = .4; return; } if (u % 20 === 0 && u / 20 < n) { const X = clamp(cx(P()) + (u / 20 % 2 ? 40 : -10) + rnd(-20, 20), 120, 420); b.op = 1; sfx.beam(); W.eshots.push({ k: 'wstar', x: cx(b) + 24, y: b.y + 16, w: 12, h: 12, vx: (X - cx(b) - 24) / 62, vy: -5.4, g: .175, mk: X, life: 120, dmg: 10 }); } else if (u % 20 === 10) b.op = .3; return u > n * 20 + 30; } },
    { id: 'dig', w: 2.4, must: b => b.phase === 2 && !b.dSeen, run(b, t) {   // 땅속으로 → 발밑에서 솟기
      if (t === 1) { b.dSeen = true; b.tele = 24; sfx.slide(); } const n = b.phase === 1 ? 1 : 2, u = (t - 34) % 92, i = Math.floor((t - 34) / 92); if (t < 34) { b.dy = t / 34 * 90; return; } if (i >= n) { b.under = false; b.mk = 0; b.x = HX; b.dy = Math.max(0, 90 - (t - 34 - n * 92) * 4); return b.dy <= 0; } if (u === 0) { b.dy = 90; b.under = true; } if (u < 34) { b.mk = clamp(cx(P()), 70, 400); b.x = b.mk - b.w / 2; } if (u === 34) sfx.guard(); if (u === 50) { b.under = false; sfx.boom(); Cam.shake(4, 10); FX.dust(b.mk, FY, 10); } if (u >= 50) { b.op = 1; b.dy = u < 58 ? 90 - (u - 50) * 10 : u < 74 ? 12 : Math.min(90, 12 + (u - 74) * 5); if (u < 70) bossTouch(b, 12); } } }
  ];
  return b => {
    if (b.tx === undefined) { b.tx = HX; b.x = -40; b.cap = 14; b.op = 0; b.dy = 0; b.idle = 70; b.rk = 60; } b.vy = 0; b.face = 1; b.lockFace = true; const id = b.act && b.act.id, p = P(); if (id !== 'bite') { b.fast = false; b.reach = 0; b.x += (HX - b.x) * (id === 'dig' ? 0 : .08); } else if (b.act && b.tx !== HX + b.reach) b.x += (b.tx - b.x) * .1; if (id !== 'suck') b.suck = false; if (id !== 'dig') { b.dy = Math.max(0, b.dy - 4); b.under = false; b.mk = 0; } b.y = FY - b.h + b.dy;
    if (b.t === 16) toast('별을 때려서 벌레 입에 넣어 줘요!', 2800);
    if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('벌레가 더 배고파졌어요!'); sfx.boom(); Cam.shake(5, 14); }
    const v = b.dizzy > 0 ? 0 : b.phase === 1 ? .75 : 1; W.tread += v * 2.2; if (v) pull(v);
    if (!(b.dizzy > 0) && --b.rk <= 0) { b.rk = b.phase === 1 ? 118 : 92; const hi = Math.random() < .3; W.eshots.push({ k: 'srock', x: 446, y: hi ? FY - 52 : FY - 17, w: 16, h: 16, vx: -2.1 - v * .5, vy: 0, life: 400, dmg: 8 }); }
    for (const s of W.eshots) if (s.k === 'srock') { if (!s.back) { const h = W.shots.find(o => o.dmg > 0 && o.life > 0 && overlap(o, { x: s.x - 4, y: s.y - 4, w: 24, h: 24 })); if (h) { s.back = 1; s.dmg = 0; s.t0 = 0; s.sx = s.x; s.sy = s.y; s.vx = 0; sfx.hit(); FX.stars(s.x + 8, s.y + 8, 7, '#ffe066'); FX.text(s.x + 8, s.y - 8, '슝!', '#ffe066'); } else if (s.x < b.x + b.w - 14 && !b.under && id !== 'dig') { s.life = 0; sfx.puff(); b.chew = 16; } } else { s.t0++; const k = Math.min(1, s.t0 / 30), ex = cx(b) + 8, ey = b.y + 24; s.x = s.sx + (ex - s.sx) * k - 8; s.y = s.sy + (ey - s.sy) * k - Math.sin(k * Math.PI) * 60 - 8; if (k >= 1) { s.life = 0; if (!b.under && b.dy < 40) { b.act = null; b.dizzy = 130; b.dy = 0; b.fast = b.suck = false; b.reach = 0; b.hp = Math.max(1, b.hp - 26); b.flash = 10; b.op = 0; b.idle = 30; sfx.boom(); Cam.shake(5, 12); FX.burst(ex, ey, '#ffe066', 22, 3); FX.text(cx(b), b.y - 12, '캑캑!', '#ffe9a0'); dropBits(cx(b) + 30, b.y, 2); } } } }
    if (b.chew > 0) b.chew--; if (b.dizzy > 0) { b.dizzy--; b.x += (HX + 14 - b.x) * .1; if (!b.dizzy) b.act = null; return; }
    if (b.dy < 20 && p.x + p.w / 2 < b.x + b.w - 16 && p.y + p.h > b.y) { bossTouch(b, 9); p.vx = 5.4; p.vy = -3.4; if (p.state !== 'stone') moveX(W.map, p); }   // 벌레 뒤로 끌려가면 앞으로 튕겨 낸다
    if (!b.act) b.op += (0 - b.op) * .2; bossBrain(b, ACTS, [56, 34]); if (b.fast || overlap(p, { x: b.x, y: b.y + 8, w: b.w - 10, h: b.h })) bossTouch(b, 11);
  };
}
export function drawWorm(g, b, t, calmFace, W) {
  const X = b.x + b.w / 2, B = b.y + b.h, c = b.calm ? ['#ffe89a', '#f0a83a', '#8a5a1a'] : b.phase === 2 ? ['#c86ad0', '#4a1a6a', OL] : ['#8a7ae0', '#2c2468', OL], diz = b.dizzy > 0; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = c[2] === OL ? OL : c[2]; g.lineWidth = 2;
  if (b.mk && b.under) { g.fillStyle = 'rgba(255,70,60,.28)'; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.beginPath(); g.ellipse(b.mk, 223, 32, 5, 0, 0, TAU); g.fill(); g.stroke(); return; }
  if (!b.calm && body(g, 'worm', b, t)) return; g.save(); if (!b.calm) { g.beginPath(); g.rect(-200, -200, 900, 424); g.clip(); } g.strokeStyle = c[2]; const seg = (x, y, r, i) => { const G = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); G.addColorStop(0, c[0]); G.addColorStop(1, c[1]); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,236,150,.85)'; star5Path(g, x - 2, y - r * .45, r * .2, i); g.fill(); };
  if (b.calm) { for (let i = 3; i > 0; i--) seg(X + i * 13 - 8, B - 10 + Math.sin(t * .12 + i) * 1.5, 11 - i, i); seg(X - 6, B - 18, 17, 0); calmFace(g, X - 9, B - 18, 6, 3.4, t, 8); g.strokeStyle = c[2]; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(X - 6 + d * 6, B - 33); g.quadraticCurveTo(X - 6 + d * 9, B - 42, X - 6 + d * 13, B - 42 + Math.sin(t * .1 + d)); g.stroke(); g.fillStyle = '#fff6c0'; star5Path(g, X - 6 + d * 13, B - 43, 4, t * .03); g.fill(); } g.restore(); return; }
  const up = b.dy > 0 && b.act && b.act.id === 'dig' && b.mk; if (up) for (let i = 3; i > 0; i--) seg(X + Math.sin(t * .2 + i) * 3, b.y + 26 + i * 22, 24 - i, i); else for (let i = 5; i > 0; i--) seg(X - i * 21, B - 25 + Math.sin(t * .15 - i * .9) * 6 - (i === 1 ? 6 : 0), 25 - i * 1.6, i);
  const hy = b.y + 28 + (up ? 0 : Math.sin(t * .15) * 2.4) + (diz ? 5 : 0), hx = X + 2, r = 31; for (const d of [-1, 1]) { g.lineWidth = 3; g.strokeStyle = c[1]; g.beginPath(); g.moveTo(hx - 4 + d * 8, hy - 26); g.quadraticCurveTo(hx - 8 + d * 14, hy - 42, hx + d * 18, hy - 42 + Math.sin(t * .13 + d) * 3); g.stroke(); g.fillStyle = '#ffe066'; g.strokeStyle = OL; g.lineWidth = 1.2; star5Path(g, hx + d * 18, hy - 43 + Math.sin(t * .13 + d) * 3, 5.6, t * .02); g.fill(); g.stroke(); } g.lineWidth = 2; g.strokeStyle = OL; seg(hx, hy, r, 0);
  const o = b.chew > 0 ? .3 + .3 * Math.sin(b.chew) : diz ? .25 : b.op || 0, mx = hx + 9, my = hy + 9, mr = 8 + o * 17; g.fillStyle = '#1c0a2c'; g.beginPath(); g.ellipse(mx, my, mr * .92, 4 + o * 19, 0, 0, TAU); g.fill(); g.stroke(); if (o > .15) { g.fillStyle = '#ffffff'; g.lineWidth = 1; for (let i = 0; i < 10; i++) { const a = i * TAU / 10, x = mx + Math.cos(a) * mr * .9, y = my + Math.sin(a) * (3.6 + o * 18.4); g.beginPath(); g.moveTo(x + Math.sin(a) * 3.4, y - Math.cos(a) * 3.4); g.lineTo(mx + Math.cos(a) * mr * .55, my + Math.sin(a) * (2 + o * 11)); g.lineTo(x - Math.sin(a) * 3.4, y + Math.cos(a) * 3.4); g.closePath(); g.fill(); g.stroke(); } g.lineWidth = 2; }
  if (diz) { g.lineWidth = 1.6; for (const d of [-9, 10]) { g.beginPath(); for (let i = 0; i < 12; i++) g.lineTo(hx + d + Math.cos(i + t * .2) * i * .42, hy - 13 + Math.sin(i + t * .2) * i * .42); g.stroke(); } } else for (const d of [-9, 10]) { ell(g, hx + d, hy - 13, 7, 7.6, '#ffffff', '#ffffff', OL); g.fillStyle = b.warn > 0 || b.phase === 2 ? '#ff3a5a' : '#2a1a5a'; g.beginPath(); g.arc(hx + d + 2.4, hy - 12, 3.4, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(hx + d + 1.4, hy - 13.6, 1.2, 0, TAU); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.moveTo(hx + d - 8, hy - 20); g.lineTo(hx + d + 8, hy - (d < 0 ? 14 : 22)); g.lineTo(hx + d + 8, hy - 24); g.lineTo(hx + d - 8, hy - 24); g.closePath(); g.fill(); }
  if (b.suck) for (let i = 0; i < 9; i++) { const u = 1 - (t * .03 + i / 9) % 1; g.strokeStyle = `rgba(200,170,255,${.6 * (1 - u)})`; g.lineWidth = 2.2; g.beginPath(); g.arc(mx + u * 260, my, 10 + u * 40, -.6, .6); g.stroke(); }
  g.restore();
}
/** 뒤로 흐르는 땅: 싸움터 바닥 위에 덧그린다 */
export function treadFloor(g, W, t) { if (!W.boss || W.boss.k !== 'worm') return; const o = (W.tread || 0) % 48; g.save(); g.beginPath(); g.rect(16, 218, 416, 60); g.clip(); for (let i = 0; i < 11; i++) turf(g, 16 + i * 48 - o, 224, 47, t, 46, (i + Math.floor((W.tread || 0) / 48)) % 97); g.restore(); }
export function drawSkyShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'srock' || s.k === 'wstar') { const bk = s.back; if (s.mk) { g.fillStyle = 'rgba(255,70,60,.25)'; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(s.mk, 223.4, 13, 3.4, 0, 0, TAU); g.fill(); g.stroke(); } const r = s.k === 'srock' ? 11 : 8; if (bk || s.k === 'srock') { const G = g.createRadialGradient(X, Y, 2, X, Y, r * 2); G.addColorStop(0, bk ? 'rgba(255,255,220,.9)' : 'rgba(255,220,110,.55)'); G.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = G; g.beginPath(); g.arc(X, Y, r * 2, 0, TAU); g.fill(); } g.lineJoin = 'round'; g.strokeStyle = s.k === 'wstar' ? '#6a1a3a' : '#7a4a10'; g.lineWidth = 1.8; g.fillStyle = s.k === 'wstar' ? '#ff7a6a' : bk ? '#ffffff' : '#ffd34a'; star5Path(g, X, Y, r, bk ? t * .5 : -t * .12); g.fill(); g.stroke(); if (s.k === 'srock' && !bk) { g.fillStyle = OL; for (const d of [-2.6, 2.6]) { g.beginPath(); g.ellipse(X + d, Y - .6, 1.1, 1.8, 0, 0, TAU); g.fill(); } } return true; }
  return false;
}

/* ---------- 구역 ---------- */
const { flat, hill, pit, vault, towers, attic, battle, box, secret, star, end } = S, foe = (k, x, y = 13) => ({ t: 'enemy', k, x, y }), sgn = s => ({ t: 'sign', x: 0, y: 8.6, s });
/** 빨려 가는 길: Q = 땅 조각 [x, 줄, 폭]. 뒤에서부터 하늘로 올라간다 */
export const suck = (w, Q, o = {}) => ({ w: w + 9, open: true, p: [['rect', 5, 14, 5 + w, 17, '.']], e: [...(o.s ? [sgn(o.s)] : []), { t: 'suck', x: 5, x1: 5 + w, v: o.v || 2 }, ...Q.map(([x, y, n]) => ({ t: 'chunk', x: 5 + x, y, w: n })), ...(o.en || []).map(([k, x, y]) => foe(k, 5 + x, y)), ...(o.ex || []).map(q => ({ ...q, x: q.x + 5 }))], way: [[3, 13], ...Q.map(([x, y, n]) => [5 + x + n / 2 - .5, y - 1]), [w + 7, 13]] });
/** 평평한 길 도우미: 폭 3짜리 조각을 이어 붙인다 */
const row = (x, y, n) => [...Array(n)].map((_, i) => [x + i * 3, y, 3]);
/** 솟는 땅: 높은 벽을 태워 올려 준다 */
export const lifts = (ks = [], ex = [], s) => ({ w: 26, open: true, p: [['rect', 11, 3, 16, 14, '#']], e: [...(s ? [sgn(s)] : []), { t: 'lift', x: 7, y: 13, w: 3, up: 9 }, ...ks.map((k, i) => foe(k, 20 + i * 3)), ...ex], way: [[4, 13], [8, 12, 'lift', 4.4], [13, 2], [24, 13]] });
export const STAGE41 = {
  '4-1': { id: '4-1', name: '빨려드는 하늘', crystals: 5, areas: {
    main: area3('nox', 'nox1', '빨려드는 하늘', [
      flat(12, ['starMite']), suck(33, [...row(0, 14, 5), [17, 13, 3], [20, 12, 3], [23, 13, 3], ...row(27, 14, 2)], { s: '땅이 빨려 올라가요! 달려요!', v: 1.35 }), battle(['starMite', 'clodRoll'], ['driftEye', 'starMite', 'driftEye'], ['clodRoll', 'starMite', 'clodRoll']), lifts(['starMite'], [{ t: 'crystal', id: 0, x: 13, y: .6 }], '솟는 땅을 타고 올라가요'), hill([10, 6, 10], ['clodRoll', 'starMite'], 1), suck(42, [...row(0, 14, 3), [11, 12, 3], [15, 10, 3], [19, 8, 3], [23, 10, 3], [27, 12, 3], ...row(31, 14, 3)], { v: 1.5, en: [['driftEye', 25, 6]] }), vault(['starMite', 'clodRoll', 'starMite'], 'spike'),
      battle(['clodRoll', 'driftEye'], ['*starMite', 'driftEye']), end('a2', ['spark', 'stone', 'beam'], '능력을 골라 다음 구역으로!')
    ], { night: true }),
    a2: area3('nox', 'nox1', '떠오르는 마을', [
      flat(12, ['clodRoll']), suck(48, [...row(0, 14, 2), [8, 12, 3], [13, 10, 3], ...row(17, 9, 3), [28, 11, 3], [33, 9, 3], [37, 11, 3], ...row(41, 13, 2)], { v: 1.55, en: [['driftEye', 15, 6], ['driftEye', 34, 5]], ex: [{ t: 'food', x: 34, y: 7 }] }), battle(['starMite', 'starMite'], ['clodRoll', 'driftEye', 'clodRoll'], ['driftEye', 'starMite', 'driftEye']), attic(['clodRoll', 'starMite', 'clodRoll'], 'spike'), lifts(['clodRoll', 'starMite']), secret(1), suck(45, [[0, 13, 3], [4, 11, 3], [8, 9, 3], [12, 7, 3], ...row(16, 6, 3), [27, 8, 3], [31, 10, 3], [35, 8, 3], [39, 10, 3], [42, 12, 3]], { v: 1.45, ex: [{ t: 'crystal', id: 2, x: 21, y: 3 }] }), towers(['starMite', 'clodRoll', 'starMite']),
      battle(['clodRoll', 'clodRoll'], ['*driftEye', 'starMite'], ['starMite', 'clodRoll', 'driftEye']), S.door('a3')
    ], { night: true }),
    a3: area3('nox', 'nox1', '별 먹는 구멍', [
      suck(54, [...row(0, 14, 2), [8, 12, 3], [12, 10, 3], [17, 12, 3], [21, 10, 3], [25, 8, 3], ...row(30, 11, 2), [38, 9, 3], [42, 7, 3], [46, 10, 3], [50, 12, 4]], { v: 1.6, en: [['driftEye', 23, 5], ['driftEye', 40, 4]] }), battle(['driftEye', 'starMite', 'driftEye'], ['clodRoll', 'starMite', 'clodRoll']), lifts(['starMite', 'starMite'], [{ t: 'crystal', id: 3, x: 13, y: .6 }]), towers(['clodRoll', 'starMite', 'clodRoll'], { spike: true }), suck(51, [[0, 13, 2.4], [4, 11, 2.4], [8, 13, 2.4], [12, 11, 2.4], [16, 9, 2.4], [20, 7, 2.4], [24, 9, 2.4], ...row(28, 11, 2), [36, 9, 2.4], [40, 11, 2.4], [44, 9, 2.4], [48, 12, 3]], { v: 1.6, en: [['driftEye', 30, 7]] }), battle(['starMite', 'clodRoll'], ['*clodRoll', 'driftEye'], ['starMite', 'driftEye', 'starMite']), vault(['clodRoll', 'starMite', 'driftEye'], 'star'), box('R', 'clodRoll', 4, '바위 상자: 바위 능력으로 부숴요'),
      battle(['*starMite', '*driftEye']), end('boss', ['spark', 'stone', 'beam', 'sword', 'hammer'], '굴러오는 별을 벌레 입에!')
    ], { night: true }),
    boss: arena3('nox', 'worm', 3, { o: { night: true } })
  } }
};
