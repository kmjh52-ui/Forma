// 폭풍의 눈(2-9): 솟았다 내려가는 바다 · 번개와 피뢰침 · 소용돌이 · 보스 폭풍 바다뱀(몸을 밟고 올라가 머리 때리기), 그리고 구역
import { newBG } from './scene.js';
import { snakeHead } from './bossart.js';
import { composeSea, Q, arena, en, food, cr, MORE_ENEMY } from './sea.js';
const TAU = Math.PI * 2, HS = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const BW = 44, TIDE = 640;   // 번개 예고 44프레임 · 바다가 한 번 오르내리는 시간

export function stormProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, clamp, overlap, hurtPlayer, moveX, moveY } = C, P = () => C.P();
  const ground = x => { let y = 0; const tx = Math.floor(x / T); while (y < W.map.h && ![1, 4, 5, 6, 7, 8, 12].includes(W.map.get(tx, y))) y++; return y * T; };
  const strike = (x, o = {}) => { const rod = W.rods.filter(r => Math.abs(r.x - x) < 86).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (rod) x = rod.x; W.bolts.push({ x, rod, y1: rod ? rod.y - 46 : Math.min(ground(x), W.sea + 22), t: 0, wait: o.wait || BW, seed: Math.floor(x + C.frame()) }); };
  return {
    reset() { W.rods = []; W.bolts = []; W.coils = []; W.whirls = []; W.stormT = 0; W.tideT = 0; W.zapFlash = 0; W.strike = strike; const p = P(); if (p) p.coil = null; },
    add(e, x, y) {
      if (e.t === 'rod') W.rods.push({ x: x + T / 2, y, hot: 0 });
      else if (e.t === 'whirl') W.whirls.push({ x: x + T / 2, y: y + T / 2, r: (e.r || 5) * T, n: 0 });
      else return false; return true;
    },
    skip() {},
    land(o, pb, drop) {
      const was = o.coil; o.coil = null; if (o !== P() || o.on || o.vy < 0 || drop) return;
      for (const q of W.coils) if (!(q.sink > .5) && Math.abs(cx(o) - q.x) < q.L && pb <= q.y + (was === q ? 9 : 5) && o.y + o.h >= q.y - (was === q ? 7 : 0)) { o.y = q.y - o.h; o.vy = 0; o.on = true; o.ground = 2; o.coil = q; return; }
    },
    update() {
      const p = P(), A = W.area; if (W.zapFlash > 0) W.zapFlash--;
      if (A.tide) {   // 솟는 바다
        const u = (++W.tideT % TIDE) / TIDE, k = (1 - Math.cos(u * TAU)) / 2, s = k * k * (3 - 2 * k), y = (A.tide[0] + (A.tide[1] - A.tide[0]) * s) * T; W.rise = y < W.sea ? 1 : -1; W.sea = y;
        if (!W.tdTold && W.tideT > 60) { W.tdTold = true; C.toast('바다가 솟았다 내려가요!', 1600); }
        for (const e of W.enemies) if (e.d && e.d.sea && !['tuck', 'spit', 'hop'].includes(e.d.ai) && e.y < W.sea + 10) { const ty = Math.floor((e.y + e.h + 3) / T); if (![1, 4, 12].includes(W.map.get(Math.floor(cx(e) / T), ty))) e.y += Math.min(2.4, W.sea + 10 - e.y); }
      }
      if (A.storm && !W.boss && ++W.stormT % 170 === 120 && p.y < W.sea + 34 && ground(cx(p)) > p.y) { strike(cx(p) + p.vx * 16); if (!W.blTold) { W.blTold = true; C.toast('번개 조심! 물속 깊이 들어가면 안전해요!', 1900); } }
      for (const q of W.bolts) {
        q.t++; if (q.t === q.wait) { sfx.boom(); sfx.spark(); Cam.shake(3, 8); W.zapFlash = 5; if (q.rod) { q.rod.hot = 34; FX.stars(q.rod.x, q.rod.y - 46, 9, '#ffe066'); } else FX.burst(q.x, q.y1, '#fff4a0', 12, 2.4); }
        if (q.t >= q.wait && q.t < q.wait + 12) { const box = { x: q.x - 11, y: -40, w: 22, h: q.y1 + 44 }; if (overlap(p, box)) hurtPlayer(12, q.x); }
      }
      W.bolts = W.bolts.filter(q => q.t < q.wait + 16); for (const r of W.rods) if (r.hot > 0) { r.hot--; if (r.hot > 18 && Math.hypot(cx(p) - r.x, cy(p) - r.y + 24) < 26) hurtPlayer(8, r.x); }
      for (const q of W.whirls) {   // 소용돌이: 가까우면 빨려 들고, 가운데서 빙글 돌다 튕겨 나온다
        if (q.cool > 0) { q.cool--; continue; } const dx = q.x - cx(p), dy = q.y - cy(p), D = Math.hypot(dx, dy) || 1; if (D > q.r || !p.swim || p.state === 'hurt') continue; const k = (1 - D / q.r) * .26 + .04; p.vx += dx / D * k - dy / D * k * .7; p.vy += dy / D * k + dx / D * k * .7; if (D < 13) { q.cool = 120; hurtPlayer(8, q.x); p.vx = p.face * 3.6; p.vy = -2.4; sfx.puff(); }
      }
    },
    drawBack(g, x, y, w, h, t) {
      if (!W.area || !W.area.gale) return; const sea = Math.min(W.sea, y + h + 4), X = x + w * .62;
      g.save(); g.beginPath(); g.rect(x - 2, y - 2, w + 4, Math.max(0, sea - y + 2)); g.clip();   // 하늘에 도는 구름과 가운데 뚫린 눈
      const K = g.createLinearGradient(0, y, 0, y + 190); K.addColorStop(0, '#2e335f'); K.addColorStop(.6, 'rgba(46,51,95,.92)'); K.addColorStop(1, 'rgba(46,51,95,0)'); if (!newBG()) { g.fillStyle = K; g.fillRect(x - 2, y - 2, w + 4, 194); }
      const G = g.createRadialGradient(X, y + 34, 4, X, y + 34, 120); G.addColorStop(0, 'rgba(255,238,180,.95)'); G.addColorStop(.35, 'rgba(255,214,150,.5)'); G.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = G; g.fillRect(x, y - 2, w + 2, 180); g.lineCap = 'round';
      g.save(); g.translate(X, y + 34); g.scale(1, .36); for (let r = 6; r > 0; r--) for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + r * .5 - t * .004 * (1 + 3 / r), R = 26 + r * 34; g.strokeStyle = ['#6a74a8', '#5a6298', '#4c5488', '#40477a', '#363c6c', '#2e335f'][r - 1]; g.lineWidth = 26 + r * 5; g.beginPath(); g.arc(0, 0, R, a, a + .52); g.stroke(); } g.restore();
      if (W.zapFlash > 0) { g.fillStyle = `rgba(240,244,255,${W.zapFlash * .11})`; g.fillRect(x - 2, y - 2, w + 4, h + 4); } g.restore();
    },
    draw(g, x, w, t) {
      for (const r of W.rods) if (r.x > x - 40 && r.x < x + w + 40) { g.strokeStyle = '#1e2030'; g.lineWidth = 1.4; g.fillStyle = '#7a86a0'; g.fillRect(r.x - 2.5, r.y - 40, 5, 40); g.strokeRect(r.x - 2.5, r.y - 40, 5, 40); g.fillStyle = '#c87a3a'; g.fillRect(r.x - 8, r.y - 5, 16, 5); g.strokeRect(r.x - 8, r.y - 5, 16, 5); for (const k of [18, 27]) { g.beginPath(); g.ellipse(r.x, r.y - k, 7, 2.4, 0, 0, TAU); g.fill(); g.stroke(); } const on = r.hot > 0; if (on) { g.fillStyle = `rgba(255,244,140,${r.hot / 60})`; g.beginPath(); g.arc(r.x, r.y - 44, 26, 0, TAU); g.fill(); } g.fillStyle = on ? '#fffbd0' : '#ffd040'; g.beginPath(); g.arc(r.x, r.y - 45, 6, 0, TAU); g.fill(); g.stroke(); }
      for (const q of W.whirls) if (q.x > x - 120 && q.x < x + w + 120) { g.save(); g.translate(q.x, q.y); g.globalAlpha = q.cool > 0 ? .35 : 1; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(225,245,255,.6)'; g.lineWidth = 2.6; g.beginPath(); for (let a = 0; a < 24; a++) { const r = 7 + a * q.r / 26, A = a * .32 + k * TAU / 3 - t * .11; g.lineTo(Math.cos(A) * r, Math.sin(A) * r); } g.stroke(); } g.fillStyle = 'rgba(16,24,70,.85)'; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.restore(); }
    },
    drawFront(g, x, w, t) {
      if (!W.area || !W.area.gale) return; const y = Cam.y;
      g.strokeStyle = 'rgba(200,220,255,.42)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 60; i++) { const X = x + ((HS(i, 1) * (w + 80) - t * 3 - x * .2) % (w + 80) + w + 80) % (w + 80) - 40, Y = y + (HS(i, 2) * 300 + t * (8 + HS(i, 3) * 3)) % 300; if (Y > W.sea - 8) continue; g.moveTo(X, Y); g.lineTo(X - 4, Y + 11); } g.stroke();
      for (const q of W.bolts) if (q.t < q.wait) { const k = q.t / q.wait; g.fillStyle = `rgba(255,236,90,${.14 + .16 * k + .08 * Math.sin(t * .8)})`; g.fillRect(q.x - 11, y - 4, 22, q.y1 - y + 4); g.strokeStyle = '#ffe066'; g.lineWidth = 2; g.beginPath(); g.ellipse(q.x, q.y1, 15 - k * 6, 4.6 - k * 1.6, 0, 0, TAU); g.stroke(); } else { for (const [c, L] of [['rgba(255,240,120,.5)', 15], ['#ffe066', 7], ['#ffffff', 3]]) { g.strokeStyle = c; g.lineWidth = L; g.lineJoin = 'round'; g.beginPath(); g.moveTo(q.x + 6, y - 6); const n = 7; for (let i = 1; i < n; i++) g.lineTo(q.x + (HS(q.seed + i, q.t >> 2) - .5) * 24, y + (q.y1 - y) * i / n); g.lineTo(q.x, q.y1); g.stroke(); } }
    }
  };
}
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'boltRay') { const fl = Math.sin(t * (e.dash > 0 ? .6 : .16)) * 5, hot = e.aim > 0 || e.dash > 0; g.save(); g.translate(0, -6); if (e.dash > 0) g.rotate(Math.abs(Math.cos(e.da)) > .1 ? Math.atan(Math.tan(e.da)) * (Math.cos(e.da) < 0 ? -1 : 1) * .7 : 0); g.lineJoin = 'round'; g.strokeStyle = '#1a1a3a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(-16, 2 + fl * .5, -23, -2 + fl * .6); g.stroke(); g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(-21, -6 + fl * .6); g.lineTo(-27, -1 + fl * .6); g.lineTo(-23, -1 + fl * .6); g.lineTo(-27, 5 + fl * .6); g.lineTo(-19, -1 + fl * .6); g.closePath(); g.fill(); g.stroke(); const G = g.createLinearGradient(0, -8, 0, 8); G.addColorStop(0, hot ? '#fff0a0' : '#7a7ae0'); G.addColorStop(1, hot ? '#ffb040' : '#3e3a90'); g.fillStyle = G; g.beginPath(); g.moveTo(12, 0); g.quadraticCurveTo(6, -6, -2, -9 - fl); g.quadraticCurveTo(-5, -3, -9, 0); g.quadraticCurveTo(-5, 3, -2, 9 + fl * .4); g.quadraticCurveTo(6, 6, 12, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#ffe066'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-1, -5); g.lineTo(-4, 0); g.lineTo(0, 0); g.lineTo(-3, 5); g.stroke(); g.strokeStyle = '#1a1a3a'; g.lineWidth = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(6, -2.4, 2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1a3a'; g.beginPath(); g.arc(6.6, -2.2, 1, 0, TAU); g.fill(); g.restore(); return true; }
  if (e.k === 'zapCrab') { const hot = e.tuck > 0 || e.roll > 0, wd = Math.sin(t * .35), s = e.tuck > 0 ? Math.sin(t * 2) : 0; g.save(); g.translate(s, 0); g.strokeStyle = '#2a1a3a'; g.lineWidth = 2; for (const d of [-1, 1]) for (const i of [0, 1]) { g.beginPath(); g.moveTo(d * 5, -4); g.lineTo(d * (10 + i * 3), -6 + i); g.lineTo(d * (11 + i * 3), -Math.max(0, (i ? wd : -wd) * 2)); g.stroke(); } g.lineWidth = 1.2; for (const d of [-1, 1]) { g.fillStyle = '#ffb03a'; g.beginPath(); g.moveTo(d * 9, -8); g.quadraticCurveTo(d * 17, -10, d * 14, -17); g.lineTo(d * 11, -13); g.lineTo(d * 9, -16); g.quadraticCurveTo(d * 6, -11, d * 9, -8); g.fill(); g.stroke(); } g.fillStyle = hot ? '#fff0a0' : '#8a6ae0'; g.beginPath(); g.ellipse(0, -7, 9.5, 6.6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(1, -13); g.lineTo(-4, -7); g.lineTo(-.5, -7); g.lineTo(-2, -2); g.lineTo(4, -8.6); g.lineTo(.6, -8.6); g.closePath(); g.fill(); g.stroke(); for (const d of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * 4 + 1, -14, 2.2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1a26'; g.beginPath(); g.arc(d * 4 + 1.6, -14, 1, 0, TAU); g.fill(); } if (hot) { g.strokeStyle = '#ffe066'; g.lineWidth = 1.3; for (let i = 0; i < 4; i++) { const a = i * 1.7 + t * .4; g.beginPath(); g.moveTo(Math.cos(a) * 11, -8 + Math.sin(a) * 8); g.lineTo(Math.cos(a + .2) * 15, -8 + Math.sin(a + .2) * 12); g.lineTo(Math.cos(a) * 18, -8 + Math.sin(a) * 14); g.stroke(); } } g.restore(); return true; }
  return false;
});

/* ---------- 보스: 폭풍 바다뱀. 물 위로 나온 몸을 밟고 올라간다 ---------- */
export function serpentBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer } = C, { floor, bubbles, tent } = H, P = () => C.P();
  const home = b => (b.sd > 0 ? W.map.pw - 72 : 72), splash = (x, n = 10) => { for (let i = 0; i < n; i++) FX.add({ x: x + rnd(-20, 20), y: W.sea, vx: rnd(-1.4, 1.4), vy: -rnd(1.4, 3.6), g: .12, life: 40, max: 40, r: rnd(1.6, 3), k: 'puff', c: 'rgba(225,245,255,.9)' }); sfx.splash ? sfx.splash() : sfx.puff(); };
  const ACTS = [
    { id: 'dive', w: 1.2, must: b => (b.count || 0) - (b.dv || 0) >= 4, run(b, t) {   // 물속으로 들어가 반대쪽에서 솟는다
      if (t === 1) { b.dv = b.count || 0; b.warn = 24; b.goSink = 1; sfx.slide(); } b.ty = 190; if (t === 46) { b.under = 1; splash(cx(b)); } if (t === 80) { b.sd *= -1; b.x = home(b) - b.w / 2; W.coils.forEach((q, i) => { q.x = home(b) - b.sd * [60, 122, 184][i]; }); } if (t > 80 && t < 116 && t % 5 === 0) bubbles(home(b), W.sea + 10, 4); if (t === 116) { b.goSink = 0; b.ty = 0; b.under = 0; splash(home(b), 16); Cam.shake(3, 12); sfx.boom(); } if (t > 116) b.ty = 0; return t > 160; } },
    { id: 'bite', w: 2.6, run(b, t) {   // 고개를 젖혔다가 덥석
      const N = b.phase === 1 ? 1 : 2, u = (t - 1) % 138; if (t > N * 138) { b.tx = b.ty = 0; return true; } if (u === 0) b.warn = 34; if (u < 34) { b.tx = home(b) + b.sd * 14; b.ty = 34; b.aim = [clamp(cx(P()), 40, W.map.pw - 40), clamp(cy(P()), 40, W.sea + 34)]; return; } if (u === 34) sfx.dash(); b.fast = u < 50; b.sp = u < 50 ? .3 : .08; if (u < 104) { [b.tx, b.ty] = b.aim; if (u === 50) { sfx.break(); Cam.shake(3, 8); if (b.aim[1] > W.sea - 14) splash(b.aim[0]); } } else { b.tx = b.ty = 0; } } },
    { id: 'bolts', w: 2.4, run(b, t) {   // 울부짖기: 번개가 줄줄이
      if (t === 1) { b.tele = 30; b.warn = 30; sfx.void(); } const n = b.phase === 1 ? 4 : 6; if (t >= 30 && t < 30 + n * 24 && (t - 30) % 24 === 0) { W.strike(clamp(cx(P()) + P().vx * 14, 24, W.map.pw - 24)); if (b.phase === 2) W.strike(rnd(40, W.map.pw - 40)); } return t > 60 + n * 24; } },
    { id: 'spit', w: 2.4, run(b, t) {   // 물 폭탄 세 방
      if (t === 1) { b.tele = 24; b.warn = 24; } const n = b.phase === 1 ? 3 : 5; if (t >= 26 && t < 26 + n * 20 && (t - 26) % 20 === 0) { const x = cx(b) - b.sd * 22, dx = cx(P()) + rnd(-26, 26) - x; W.eshots.push({ k: 'wball', x: x - 8, y: cy(b) - 4, w: 16, h: 16, vx: clamp(dx / 62, -4.4, 4.4), vy: -2.6, g: .1, life: 200, dmg: 10 }); sfx.spit(); } return t > 50 + n * 20; } },
    { id: 'zap', w: 2.2, run(b, t) {   // 몸에 전기: 등에서 내려가야 한다
      if (t === 1) { b.warn = 40; sfx.spark(); if (!b.zTold) { b.zTold = true; toast('몸이 번쩍! 등에서 뛰어내려요!', 1500); } } b.hot = t < 50 ? 1 : t < 100 ? 2 : 0; if (b.hot === 2) { if (t % 12 === 2) sfx.spark(); const p = P(); if (p.coil || W.coils.some(q => q.sink < .5 && Math.abs(cx(p) - q.x) < q.L + 6 && p.y + p.h > q.y - 3 && p.y < W.sea)) hurtPlayer(11, cx(b)); } return t > 124; } },
    { id: 'tail', w: 2.4, run(b, t) {   // 꼬리 치솟기
      const n = b.phase === 1 ? 2 : 4; if (t === 1) b.tele = 16; if (t < 10 + n * 34 && t % 34 === 10) { const x = clamp(cx(P()) + P().vx * 10, 34, W.map.pw - 34), h = floor() - W.sea + 46; tent(x, 34, { tail: true, x: x - 11, w: 22, h, y: floor() - h, life: 34, life0: 34, dmg: 12, onFire: () => { sfx.slide(); splash(x, 6); } }); } return t > 70 + n * 34; } },
    { id: 'surge', w: 2.4, p2: true, run(b, t) {   // 큰 파도: 물속으로 쏙
      if (t === 1) { b.tele = 44; b.warn = 44; toast('큰 파도! 깊이 잠수해요!', 1200); } if (t === 46 || t === 130) { W.eshots.push({ k: 'surge', x: b.sd > 0 ? -30 : W.map.pw - 14, y: W.sea - 46, w: 40, h: 64, vx: b.sd * 2.9, vy: 0, life: 190, dmg: 13 }); sfx.boom(); } return t > 230; } }
  ];
  return b => {
    b.cap = 15; if (b.sd === undefined) { b.sd = 1; b.h0 = b.hp; b.goSink = 0; W.coils = [0, 1, 2].map(i => ({ x: home(b) - [60, 122, 184][i], y: 200, L: 24, sink: 1, i })); } if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('폭풍이 거세져요! 바다뱀이 화났어요!'); sfx.void(); }
    if (b.t === 90) toast('물 위로 나온 몸을 밟고 올라가요! 머리가 약점!', 2400); b.lockFace = true; b.face = -b.sd;
    for (const q of W.coils) { q.sink += ((b.goSink ? 1 : 0) - q.sink) * .08; const goal = [72, 90, 104][q.i] + Math.sin(b.t * .045 + q.i * 1.2) * 3 + q.sink * 110, y0 = q.y; q.y = goal; const p = P(); if (p.coil === q && p.on) p.y += q.y - y0; q.hot = b.hot; } b.cs = W.coils[0].sink;
    for (const s of W.eshots) { if (s.k === 'wball' && s.vy > 0 && (s.y > W.sea + 6 || s.y + s.h > floor())) { s.life = 0; for (const d of [-1, 0, 1]) W.eshots.push({ k: 'needle', x: cx(s) - 3, y: W.sea - 8, w: 6, h: 6, vx: d * 1.4, vy: -2.4 + Math.abs(d) * .5, ang: -Math.PI / 2 + d * .5, g: .06, life: 46, dmg: 7 }); sfx.puff(); } }
    if (b.dizzy > 0) { b.dizzy--; b.hot = 0; b.goSink = 0; b.fast = false; b.under = 0; b.x += (home(b) - b.sd * 26 - b.w / 2 - b.x) * .1; b.y += (W.sea - b.h - 14 - b.y) * .1; return bossTouch(b, 5); }
    if (b.h0 - b.hp > 78) { b.h0 = b.hp; b.act = null; b.tx = b.ty = 0; b.dizzy = 120; b.idle = 40; toast('어질어질! 머리가 내려왔어요!', 1300); dropBits(cx(b), b.y, 2); return; }
    b.sp = .08; b.fast = false; bossBrain(b, ACTS, [46, 26]); b.lockFace = true; if (!b.act) { b.tx = b.ty = 0; b.hot = 0; b.under = 0; b.goSink = 0; }
    const gx = b.tx || home(b) + Math.sin(b.t * .03) * 8, gy = b.ty || 56 + Math.sin(b.t * .05) * 6; b.x += (gx - b.w / 2 - b.x) * b.sp; b.y += (gy - b.h / 2 - b.y) * b.sp; if (!b.under) if (b.fast || b.act && b.act.id !== 'bite') bossTouch(b, b.fast ? 14 : 6);
  };
}
function tube(g, pts, w, c, fin, t, hot) {   // 굵은 뱀 몸: 테두리 → 몸 → 배 → 비늘
  const path = () => { g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); }; g.lineCap = 'round'; g.lineJoin = 'round';
  const at = u => { const v = 1 - u, X = v * v * v * pts[0] + 3 * v * v * u * pts[2] + 3 * v * u * u * pts[4] + u * u * u * pts[6], Y = v * v * v * pts[1] + 3 * v * v * u * pts[3] + 3 * v * u * u * pts[5] + u * u * u * pts[7]; return [X, Y]; };
  if (fin) { g.fillStyle = fin; g.strokeStyle = '#141a3a'; g.lineWidth = 1.4; for (let i = 1; i < 8; i++) { const u = i / 8, [x, y] = at(u), [x1, y1] = at(u + .02), a = Math.atan2(y1 - y, x1 - x); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-6, -w * .45); g.lineTo(-3, -w * .5 - 9 - Math.sin(t * .1 + i) * 1.5); g.lineTo(6, -w * .45); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  g.strokeStyle = '#141a3a'; g.lineWidth = w + 3.4; path(); g.stroke(); g.strokeStyle = hot ? '#ffe98a' : c[0]; g.lineWidth = w; path(); g.stroke(); g.strokeStyle = hot ? '#fffbd8' : c[1]; g.lineWidth = w * .34; g.save(); g.translate(0, w * .24); path(); g.stroke(); g.restore(); g.fillStyle = hot ? '#ffb020' : c[2]; for (let i = 0; i < 12; i++) { const [x, y] = at((i + .5) / 12); g.beginPath(); g.arc(x, y - w * .14, 2.2, 0, TAU); g.fill(); }
}
export function drawSerpent(g, b, t, calmFace) {
  const mad = b.phase === 2 && !b.calm, c = mad ? ['#6a3a9a', '#e0b0e0', '#4a2272'] : ['#2e6ab0', '#bfe8ea', '#1c4680'], fin = mad ? '#ff6a8a' : '#ffc83a', ol = '#141a3a', f = b.face || -1; g.lineJoin = 'round'; g.lineCap = 'round';
  if (b.calm) { const X = b.x + b.w / 2, Y = b.y + b.h; g.save(); g.translate(X, Y); g.scale(.62, .62); g.scale(f, 1); for (const [y, w] of [[-9, 46], [-24, 36]]) { g.strokeStyle = ol; g.lineWidth = 2; g.fillStyle = c[0]; g.beginPath(); g.ellipse(-6, y, w, 11, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = c[1]; g.beginPath(); g.ellipse(-6, y + 4, w * .8, 4, 0, 0, TAU); g.fill(); } tube(g, [-10, -30, -30, -50, 14, -56, 6, -80], 20, c, fin, t, false); g.translate(14, -88); head(g, b, t, c, fin, 0, calmFace); g.restore(); return; }
  const sea = 112, X = b.x + b.w / 2, Y = b.y + b.h / 2, sd = -f, shut = b.under > 0, cs = b.cs === undefined ? 1 : b.cs;
  const hx = sd > 0 ? 448 - 72 : 72;
  for (let i = 2; i >= 0; i--) { const x = hx - sd * [60, 122, 184][i], y = [72, 90, 104][i] + Math.sin(b.t * .045 + i * 1.2) * 3 + cs * 110 + 12, blink = b.hot === 1 ? t % 10 < 5 : b.hot === 2; tube(g, [x - 32, sea + 74 + cs * 60, x - 30, y - 8 - (sea - y) * .18, x + 30, y - 8 - (sea - y) * .18, x + 32, sea + 74 + cs * 60], 23, c, fin, t, blink); if (b.hot === 2) for (let j = 0; j < 3; j++) { const a = HS(i * 9 + j, t >> 2) * 50 - 25; g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + a, y - 14); g.lineTo(x + a + 5, y - 22); g.lineTo(x + a - 2, y - 24); g.lineTo(x + a + 4, y - 34); g.stroke(); } if (!(cs > .3) && !b.hot && b.t % 60 < 40 && i === 2 && b.t < 700) { g.fillStyle = '#ffe066'; g.strokeStyle = '#6a4408'; g.lineWidth = 1.2; g.beginPath(); const yy = y - 34 + Math.sin(t * .15) * 2; g.moveTo(x - 6, yy); g.lineTo(x + 6, yy); g.lineTo(x, yy + 8); g.closePath(); g.fill(); g.stroke(); } }
  if (shut) return; const nx = hx + sd * 26; tube(g, [nx, 190, nx + sd * 12, sea - 10, X + sd * 44, Y + 34, X + sd * 10, Y + 4], 25, c, fin, t, b.hot === 2 || b.hot === 1 && t % 10 < 5);
  if (snakeHead(g, b, t, X, Y)) return; g.save(); g.translate(X, Y); g.scale(f, 1); const p = b.act && b.act.id === 'bite' && b.fast ? 1 : b.tele > 0 || b.warn > 0 ? .8 : b.dizzy > 0 ? .5 : .15; if (b.dizzy > 0) g.rotate(.2 + Math.sin(t * .1) * .05); head(g, b, t, c, fin, p, calmFace); g.restore();
}
function head(g, b, t, c, fin, o, calmFace) {
  const ol = '#141a3a'; g.strokeStyle = ol; g.lineWidth = 1.8; g.fillStyle = fin; for (const [a, L] of [[-2.7, 26], [-2.3, 28], [-1.9, 22]]) { const s = Math.sin(t * .1 + a) * .08; g.beginPath(); g.moveTo(-8, -6); g.lineTo(-8 + Math.cos(a + s) * L, -4 + Math.sin(a + s) * L); g.lineTo(-2, -12); g.closePath(); g.fill(); g.stroke(); } g.fillStyle = '#fff0c8'; for (const d of [0, 1]) { g.beginPath(); g.moveTo(-6 + d * 8, -13); g.quadraticCurveTo(-14 + d * 8, -24, -24 + d * 8, -26); g.quadraticCurveTo(-14 + d * 8, -28, 0 + d * 7, -15); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#8a1a3a'; if (o > .1) { g.beginPath(); g.moveTo(0, 4); g.lineTo(28, 2); g.lineTo(22, 6 + o * 17); g.lineTo(0, 10 + o * 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff8aa4'; g.beginPath(); g.ellipse(12, 7 + o * 9, 8, 3, .4 * o, 0, TAU); g.fill(); }
  g.fillStyle = c[1]; g.beginPath(); g.moveTo(-14, 6); g.quadraticCurveTo(-8, 18 + o * 9, 8, 15 + o * 13); g.lineTo(24, 9 + o * 15); g.quadraticCurveTo(12, 8 + o * 11, -2, 6); g.closePath(); g.fill(); g.stroke();
  const G = g.createLinearGradient(0, -16, 0, 10); G.addColorStop(0, c[0]); G.addColorStop(1, c[2]); g.fillStyle = c[0]; g.beginPath(); g.moveTo(-17, 6); g.quadraticCurveTo(-20, -14, 0, -16); g.quadraticCurveTo(12, -16, 18, -8); g.quadraticCurveTo(32, -8, 32, 0); g.quadraticCurveTo(30, 7, 18, 6); g.lineTo(-4, 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = ol; g.beginPath(); g.ellipse(27, -3.4, 1.6, 1, .3, 0, TAU); g.fill();
  if (!b.calm) { g.fillStyle = '#ffffff'; g.lineWidth = 1; for (const x of [10, 16, 22, 27]) { g.beginPath(); g.moveTo(x, 5.6); g.lineTo(x + 2, 11); g.lineTo(x + 4, 5); g.closePath(); g.fill(); g.stroke(); } } g.strokeStyle = fin; g.lineWidth = 2; for (const d of [0, 1]) { g.beginPath(); g.moveTo(26, 3); g.quadraticCurveTo(34 + d * 4, 10 + Math.sin(t * .1 + d) * 4, 28 + d * 9, 20 + d * 2 + Math.sin(t * .08 + d) * 5); g.stroke(); }
  g.strokeStyle = ol; g.lineWidth = 1.5; if (b.calm) calmFace(g, 6, -5, 6, 4.2, t, 7); else if (b.dizzy > 0) { g.fillStyle = '#fff'; g.beginPath(); g.arc(6, -6, 5.6, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1.2; g.beginPath(); for (let a = 0; a < 11; a++) g.lineTo(6 + Math.cos(a + t * .2) * a * .42, -6 + Math.sin(a + t * .2) * a * .42); g.stroke(); } else { g.fillStyle = b.phase === 2 ? '#ff5a4a' : '#ffe066'; g.beginPath(); g.ellipse(6, -6, 5.4, 5, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = ol; g.beginPath(); g.ellipse(7.6, -5.8, 1.5, 3.6, 0, 0, TAU); g.fill(); g.lineWidth = 2.8; g.beginPath(); g.moveTo(-1, -14); g.lineTo(13, -9.6); g.stroke(); }
}
export function drawStormShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'tent' && s.tail) { if (s.wait > 0) { g.fillStyle = `rgba(255,80,90,${.16 + .12 * Math.sin(t * .5)})`; g.fillRect(s.x, s.y, s.w, s.h); return true; } const u = Math.min(1, (s.life0 - s.life + 1) / 6, s.life / 8), L = s.h * u, sw = Math.sin(t * .3) * 5; g.fillStyle = '#2e6ab0'; g.strokeStyle = '#141a3a'; g.lineWidth = 1.8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X - 11, s.base); g.quadraticCurveTo(X - 10 + sw, s.base - L * .5, X - 3 - sw, s.base - L + 16); g.lineTo(X + 3 - sw, s.base - L + 16); g.quadraticCurveTo(X + 10 + sw, s.base - L * .5, X + 11, s.base); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffc83a'; g.beginPath(); g.moveTo(X - sw, s.base - L + 18); g.quadraticCurveTo(X - 20 - sw, s.base - L + 8, X - 15 - sw, s.base - L - 6); g.lineTo(X - sw, s.base - L + 6); g.lineTo(X + 15 - sw, s.base - L - 6); g.quadraticCurveTo(X + 20 - sw, s.base - L + 8, X - sw, s.base - L + 18); g.closePath(); g.fill(); g.stroke(); return true; }
  if (s.k === 'wball') { const G = g.createRadialGradient(X - 3, Y - 4, 1, X, Y, 9); G.addColorStop(0, '#ffffff'); G.addColorStop(.5, '#8ae0ff'); G.addColorStop(1, '#2a7ac8'); g.fillStyle = G; g.strokeStyle = '#14406a'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i * TAU / 14, r = 8.6 + Math.sin(a * 3 + t * .4) * 1; g.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); return true; }
  if (s.k === 'surge') { const d = Math.sign(s.vx), B = s.y + s.h; g.save(); g.translate(X, B); g.scale(d, 1); const G = g.createLinearGradient(0, -74, 0, 0); G.addColorStop(0, '#ffffff'); G.addColorStop(.3, '#8ad4f4'); G.addColorStop(1, 'rgba(40,100,180,0)'); g.fillStyle = G; g.strokeStyle = '#1a4a80'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-62, -14); g.quadraticCurveTo(-18, -20, -8, -58); g.quadraticCurveTo(8, -82, 30, -62); g.quadraticCurveTo(36, -52, 28, -46); g.quadraticCurveTo(22, -56, 12, -48); g.quadraticCurveTo(6, -24, 28, -12); g.stroke(); g.lineTo(40, 0); g.lineTo(-74, 0); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-4 + i * 6, -64 + Math.abs(i - 2) * 3 + Math.sin(t * .4 + i) * 2, 5, 0, TAU); g.fill(); } g.restore(); return true; }
  return false;
}

/* ---------- 구역 (바다 높이: 낮을 때 15줄 · 높을 때 9줄) ---------- */
const FL = 21, rod = (x, y) => ({ t: 'rod', x, y }), whirl = (x, y, r) => ({ t: 'whirl', x, y, r }), box = (x, y, c, id) => ({ t: 'chest', x, y, c, ...(id !== undefined ? { id } : {}) });
const isle = (w, ens = [], ex = [], p = []) => ({ w, p: [['rect', 2, 13, w - 2, FL, '#'], ...p], e: [...ens.map(q => en(...q)), ...ex] });
/** 바다가 솟을 때 넘는 절벽 */
const cliff = (c, ens = [], ex = []) => ({ w: 28, p: [['rect', 11, 6, 20, FL, '#'], ['rect', 4, 12, 7, 13, '=']], e: [box(...[15, 5].concat(c)), rod(18, 6), ...ens.map(q => en(...q)), ...ex] });
/** 섬 사이 바다: 피뢰침이 번개를 끌어간다 */
const reefs = (ens = [], ex = []) => ({ w: 34, p: [['rect', 5, 12, 10, FL, '#'], ['rect', 16, 10, 20, FL, '#'], ['rect', 26, 12, 31, FL, '#']], e: [rod(9, 12), rod(30, 12), food(17.5, 9), ...ens.map(q => en(...q)), ...ex] });
/** 바닥 굴: 절벽 아래 작은 길에 보물 */
const under = (c, ens = []) => ({ w: 32, p: [['rect', 6, 7, 26, FL, '#'], ['rect', 6, 16, 26, 20, '.'], ['rect', 14, 13, 19, 16, '.']], e: [box(...[16, 19].concat(c)), whirl(16, 14.5, 4), ...ens.map(q => en(...q))] });
/** 소용돌이 바다 */
const vortex = (n, ens = [], ex = []) => ({ w: n * 14 + 6, p: Array.from({ length: n }, (_, i) => i % 2 ? ['rect', i * 14 + 8, 0, i * 14 + 11, 7, '#'] : ['rect', i * 14 + 8, 17, i * 14 + 11, FL, '#']), e: [...Array.from({ length: n }, (_, i) => whirl(i * 14 + 9, i % 2 ? 15 : 9, 5.5)), ...ens.map(q => en(...q)), ...ex] });
const { battle, vault, slalom, secret, flow, open, cave } = Q, O = { sea: 12, tide: [18, 12], storm: true, gale: true, start: [4, 10] };
export const STAGE29 = {
  '2-9': { id: '2-9', name: '폭풍의 눈', crystals: 5, areas: {
    main: composeSea('storm', 'volcano', '번개 치는 바다', [
      isle(22, [['zapCrab', 14, 12]], [rod(19, 13)]), reefs([['boltRay', 13, 18], ['zapCrab', 28, 11]]), cliff(['bits'], [['boltRay', 25, 18]]), battle(['boltRay', 'boltRay'], ['jelly', 'boltRay', 'jelly']), under(['crystal', 0], [['boltRay', 9, 18]]), isle(18, [['zapCrab', 7, 12], ['zapCrab', 13, 12]], [rod(9, 13)]),
      cliff(['food'], [['boltRay', 25, 19]]), battle(['zapCrab', 'boltRay', 'zapCrab'], ['*boltRay'], ['puffer', 'boltRay', 'puffer']), reefs([['boltRay', 13, 18], ['boltRay', 23, 18]], [cr(1, 18, 19.6 - 11)]), cliff(['bits'], [['zapCrab', 24, 20]]), Q.end('a2', ['spark', 'cutter', 'bubble'])
    ], O),
    a2: composeSea('storm', 'cave', '소용돌이 골짜기', [
      open(18, [['boltRay', 12, 12]]), vortex(2, [['boltRay', 17, 17]]), battle(['boltRay', 'jelly', 'boltRay'], ['*boltRay', 'puffer']), vault(['boltRay', 'jelly', 'zapCrab', 'boltRay']), flow(28, 1, 9, [['boltRay', 17, 12]]), vortex(3, [['jelly', 17, 17], ['boltRay', 31, 12]], [box(23.5, 20, 'crystal', 2)]),
      slalom([12, 5, 13], [['boltRay', 10, 11], ['jelly', 19, 11]]), battle(['zapCrab', 'boltRay', 'zapCrab'], ['*zapCrab']), secret(3), Q.end('a3', [])
    ]),
    a3: composeSea('storm', 'volcano', '폭풍의 눈 앞', [
      isle(20, [['zapCrab', 13, 12]], [rod(16, 13)]), cliff(['bits'], [['boltRay', 25, 18]]), reefs([['boltRay', 13, 18], ['zapCrab', 28, 11]]), battle(['boltRay', 'boltRay', 'zapCrab'], ['*boltRay', 'jelly']), under(['food'], [['boltRay', 9, 18], ['boltRay', 23, 18]]), cliff(['crystal', 4], [['boltRay', 25, 19]]),
      battle(['zapCrab', 'zapCrab'], ['boltRay', '*zapCrab', 'boltRay']), isle(18, [['zapCrab', 7, 12], ['zapCrab', 13, 12]], [rod(9, 13)]), cliff(['food'], [['boltRay', 25, 18]]), battle(['puffer', 'boltRay', 'puffer'], ['boltRay', 'jelly', 'boltRay'], ['*boltRay', 'zapCrab']), Q.end('boss', ['spark', 'sword', 'cutter', 'bubble', 'wing'], '하늘 한가운데가 뻥 뚫렸어요')
    ], O),
    boss: { ...arena('storm', 'serpent', 21, 3, { rows: 12, sea: 7 }), gale: true }
  } }
};
for (const k of ['main', 'a3']) Object.assign(STAGE29['2-9'].areas[k], { tide: O.tide, storm: true, gale: true });
