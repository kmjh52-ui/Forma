// 얼음 바다(2-6): 떠 있는 빙산 · 밟으면 깨지는 살얼음 · 미끄러운 바닥 · 보스 북극 고래(배 속 싸움), 그리고 구역
import { body } from './bossart.js';
import { composeSea, Q, arena, en, food, cr, MORE_ENEMY } from './sea.js';
const TAU = Math.PI * 2;

export function iceProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, clamp, overlap, moveX } = C, P = () => C.P(), topOf = q => q.y - q.h + q.dip, solid = q => q.roll <= 0;
  return {
    reset() { W.bergs = []; W.thin = []; if (P()) { P().berg = null; P().slick = false; } },
    add(e, x, y) {
      if (e.t === 'berg') W.bergs.push({ x, x0: x, y, L: (e.w || 4) * T / 2, h: e.h || 13, v: 0, dip: 0, flip: !!e.flip, t: 0, roll: 0, ph: x });
      else if (e.t === 'thin') { for (let tx = e.x; tx < e.x1; tx++) for (let ty = e.y; ty < (e.y1 || e.y + 1); ty++) { W.map.set(tx, ty, 5); W.thin.push({ tx, ty, c: 0, off: 0, wall: !!e.y1 }); } }
      else return false; return true;
    },
    skip() {},
    land(o, pb, drop) {
      const was = o.berg; o.berg = null; if (o.on || o.vy < 0 || drop) return;
      for (const q of W.bergs) if (solid(q) && Math.abs(cx(o) - q.x) < q.L && pb <= topOf(q) + (was === q ? 7 : 4) && o.y + o.h >= topOf(q) - (was === q ? 6 : 0)) { o.y = topOf(q) - o.h; o.vy = 0; o.on = true; o.ground = 2; o.berg = q; return; }
    },
    update() {
      const p = P(); p.slick = !!W.area.slick && p.on && !p.swim && p.state === 'normal';
      for (const q of W.bergs) {   // 물에 떠서 흔들리고, 타면 조금 잠기며 걷는 반대쪽으로 밀린다
        q.t++; const on = p.berg === q && p.on; q.dip += ((on ? 5 : 0) + Math.sin(q.t * .03 + q.ph) * 2 - q.dip) * .12; if (on) q.v -= p.vx * .006; q.v = (q.v + (q.x0 - q.x) * .0006) * .985; const ox = q.x; q.x = clamp(q.x + q.v, q.x0 - T * 1.6, q.x0 + T * 1.6);
        if (on) { const v = p.vx; p.vx = q.x - ox; moveX(W.map, p); p.vx = v; }
        if (q.flip) { if (on && !(q.roll > 0)) { q.wt = (q.wt || 0) + 1; if (q.wt === 40) sfx.stone(); if (q.wt > 84) { q.roll = 110; q.wt = 0; p.on = false; p.berg = null; sfx.slide(); FX.text(q.x, topOf(q) - 14, '뒤집힌다!', '#d8f4ff'); for (let i = 0; i < 10; i++) FX.add({ x: q.x + (i - 5) * 5, y: q.y, vx: (i - 5) * .2, vy: -1.6, g: .1, life: 30, max: 30, r: 2, k: 'puff', c: 'rgba(230,250,255,.9)' }); } } else if (!on) q.wt = Math.max(0, (q.wt || 0) - 2); if (q.roll > 0) q.roll--; }
      }
      for (const c of W.thin) {
        const X = c.tx * T, Y = c.ty * T, box = { x: X, y: Y, w: T, h: T };
        if (c.off > 0) { if (c.wall) continue; if (--c.off === 0) { if (overlap(p, { x: X - 6, y: Y - 14, w: T + 12, h: T + 20 })) c.off = 30; else { W.map.set(c.tx, c.ty, 5); c.c = 0; } } continue; }
        const near = p.on && Math.abs(p.y + p.h - Y) < 2 && p.x + p.w > X + 1 && p.x < X + T - 1; if (near) { if (c.c === 0) sfx.freeze(); c.c++; } else if (c.c > 0 && c.c < 12) c.c = 0; else if (c.c > 0) c.c++;
        const hit = W.shots.some(s => s.dmg > 0 && s.life > 0 && overlap(s, { x: X - 1, y: Y - 1, w: T + 2, h: T + 2 }));
        if (c.c > 36 || hit) { c.off = 260; c.c = 0; W.map.set(c.tx, c.ty, 0); C.repaint(c.tx, c.ty); sfx.break(); FX.burst(X + 8, Y + 8, '#d8f4ff', 9, 1.8); if (hit) for (const o of W.thin) if (!o.off && Math.abs(o.tx - c.tx) + Math.abs(o.ty - c.ty) === 1) o.c = Math.max(o.c, 26); }
      }
      const b = W.boss; W.belly = b && b.in > 0 ? Math.min(1, (W.belly || 0) + .1) : Math.max(0, (W.belly || 0) - .1);
    },
    drawBack(g, x, y, w, h, t) { if (W.belly > 0) belly(g, x, y, w, h, t, W.belly, W.map, T); },
    draw(g, x, w, t) {
      for (const q of W.bergs) if (q.x > x - 90 && q.x < x + w + 90) berg(g, q, t, topOf(q));
      for (const c of W.thin) if (!c.off && c.tx * T > x - 20 && c.tx * T < x + w + 20) { const X = c.tx * T, Y = c.ty * T; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1; if (c.c > 0) { g.strokeStyle = '#1a5a8a'; const k = Math.min(1, c.c / 30); g.beginPath(); g.moveTo(X + 8, Y); g.lineTo(X + 5, Y + 6 * k); g.lineTo(X + 10, Y + 11 * k); g.lineTo(X + 7, Y + 16 * k); if (k > .5) { g.moveTo(X + 5, Y + 6); g.lineTo(X, Y + 9); g.moveTo(X + 10, Y + 10); g.lineTo(X + 16, Y + 7); } g.stroke(); } else { g.beginPath(); g.moveTo(X + 3, Y + 5); g.lineTo(X + 7, Y + 2); g.stroke(); } }
      if (W.belly > 0) { const f = W.map.ph - 3 * T; g.save(); g.globalAlpha *= W.belly; const G = g.createLinearGradient(0, f - 6, 0, W.map.ph); G.addColorStop(0, '#ff9ab0'); G.addColorStop(1, '#8a2a4a'); g.fillStyle = G; g.strokeStyle = '#5a1430'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-10, W.map.ph + 4); g.lineTo(-10, f); for (let X = 0; X <= W.map.pw; X += 32) g.quadraticCurveTo(X + 8, f - 9 - Math.sin(t * .05 + X) * 2, X + 24, f + 1); g.lineTo(W.map.pw + 10, W.map.ph + 4); g.closePath(); g.fill(); g.stroke(); for (const d of [0, 1]) { g.beginPath(); const e = d ? W.map.pw : 0, s = d ? -1 : 1; g.moveTo(e, -10); for (let Y = 0; Y <= f + 10; Y += 30) g.quadraticCurveTo(e + s * (22 + Math.sin(t * .05 + Y) * 2), Y + 8, e + s * 15, Y + 24); g.lineTo(e, f + 20); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
    }
  };
}
function belly(g, x, y, w, h, t, a, map, T) {
  g.save(); g.globalAlpha *= a; const G = g.createLinearGradient(0, 0, 0, map.ph); G.addColorStop(0, '#7a1e44'); G.addColorStop(.6, '#c84a6e'); G.addColorStop(1, '#e87a90'); g.fillStyle = G; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const X = 30 + i * (map.pw - 60) / 6, br = Math.sin(t * .04 + i * .4) * 5; g.strokeStyle = 'rgba(255,210,214,.42)'; g.lineWidth = 11; g.beginPath(); g.moveTo(X, -10); g.quadraticCurveTo(X + (i - 3) * 9 + br, map.ph * .45, X - (i - 3) * 4, map.ph - 3 * T); g.stroke(); g.strokeStyle = 'rgba(255,240,240,.35)'; g.lineWidth = 3; g.stroke(); }
  g.fillStyle = 'rgba(255,170,180,.35)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(40 + i * 37 % (map.pw - 60), 40 + (i * 53) % 110, 10 + i % 4 * 3, 6, i, 0, TAU); g.fill(); } g.restore();
}
function berg(g, q, t, top) {
  const L = q.L, a = q.roll > 0 ? (1 - q.roll / 110) * TAU : (q.flip && q.wt > 40 ? Math.sin(t * .9) * .06 : Math.sin(t * .03 + q.ph) * .025); g.save(); g.translate(q.x, top + q.h); g.rotate(a); g.translate(0, -q.h); g.lineJoin = 'round';
  const D = q.h + 18 + L * .45, G = g.createLinearGradient(0, 0, 0, D); G.addColorStop(0, '#ffffff'); G.addColorStop(.3, '#c4ecff'); G.addColorStop(1, '#4a9ad0'); g.fillStyle = G; g.strokeStyle = '#1e5688'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.lineTo(L + 3, q.h * .7); g.lineTo(L * .62, D * .72); g.lineTo(L * .1, D); g.lineTo(-L * .5, D * .8); g.lineTo(-L - 3, q.h * .6); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-L * .5, 5); g.lineTo(-L * .2, D * .6); g.moveTo(L * .45, 5); g.lineTo(L * .3, D * .5); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-L - 1, 0); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-L + (i + .5) * L / 3, 7 + (i % 2) * 3, -L + (i + 1) * L / 3, 3); g.lineTo(L + 1, -2); g.lineTo(-L - 1, -2); g.closePath(); g.fill(); g.stroke(); if (q.flip) { g.fillStyle = '#ff9a5a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * (L - 5), -2.5); g.lineTo(s * (L - 11), -5.5); g.lineTo(s * (L - 11), .5); g.fill(); } } g.restore();
}
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'slidePen') { const sl = e.roll > 0, tk = e.tuck > 0, wd = Math.sin(t * .3) * 2; g.strokeStyle = '#14203a'; g.lineWidth = 1.1; g.lineJoin = 'round'; if (sl || tk) { g.save(); g.translate(tk ? Math.sin(t * 2) : 0, -6); g.fillStyle = '#ff9a3a'; g.beginPath(); g.ellipse(-10, 3, 3.4, 1.8, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#2a3a6a'; g.beginPath(); g.ellipse(0, 0, 11, 6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(1, 3, 9, 3, 0, 0, TAU); g.fill(); g.fillStyle = '#ff9a3a'; g.beginPath(); g.moveTo(10, -2); g.lineTo(15, 0); g.lineTo(10, 1.6); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(6.4, -2, 1.9, 0, TAU); g.fill(); g.fillStyle = '#14203a'; g.beginPath(); g.arc(7, -2, 1, 0, TAU); g.fill(); g.restore(); return true; }
    g.fillStyle = '#ff9a3a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 3.4 + 1, -.8 - Math.max(0, s * wd * .6), 3, 1.5, 0, 0, TAU); g.fill(); g.stroke(); } g.save(); g.rotate(wd * .03); g.fillStyle = '#2a3a6a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 7.6, -8, 2, 5, s * -.35 + wd * .08, 0, TAU); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(0, -9.5, 7.6, 9.5, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(1.4, -7, 5.2, 6.4, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 2.6 + 1.6, -14, 2, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#14203a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 2.6 + 2.2, -13.8, 1, 0, TAU); g.fill(); } g.fillStyle = '#ff9a3a'; g.beginPath(); g.moveTo(0, -11.8); g.lineTo(8, -10.6); g.lineTo(0, -9.4); g.fill(); g.stroke(); g.restore(); return true; }
  if (e.k === 'hornFish') { const wg = Math.sin(t * .2) * 2; g.save(); g.translate(e.aim > 0 ? Math.sin(t * 2) : 0, -6); g.strokeStyle = '#1e4a6a'; g.lineWidth = 1.1; g.lineJoin = 'round'; g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(8, -4); g.lineTo(23, -7); g.lineTo(9, -.6); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(12, -5); g.lineTo(13, -1.8); g.moveTo(16, -5.8); g.lineTo(16.8, -3.4); g.stroke(); g.fillStyle = '#8ac8e8'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-16, -5 + wg); g.lineTo(-13, 0); g.lineTo(-16, 5 + wg); g.closePath(); g.fill(); g.stroke(); const G = g.createLinearGradient(0, -7, 0, 7); G.addColorStop(0, '#a8dcf4'); G.addColorStop(1, '#ffffff'); g.fillStyle = G; g.beginPath(); g.ellipse(0, 0, 11, 6.6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#8ac8e8'; g.beginPath(); g.ellipse(-1, 4.6, 3.6, 1.8, .5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a2a3a'; g.beginPath(); g.arc(5, -1.4, 1.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(5.5, -1.9, .5, 0, TAU); g.fill(); g.lineWidth = 1.2; g.beginPath(); g.moveTo(2.4, -5); g.lineTo(6.6, -3.6); g.stroke(); g.restore(); return true; }
  return false;
});

/* ---------- 보스: 북극 고래. 꿀꺽 삼켜지면 배 속에서 목젖을 간지럽힌다 ---------- */
const BW = 104, BH = 58;
export function whaleBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, Loop, rnd, clamp, bossBrain, bossTouch, dropBits, toast, item } = C, { floor, bubbles, tent } = H, P = () => C.P(), mid = () => W.map.pw / 2;
  const ACTS = [
    { id: 'swallow', w: 1.6, must: b => (b.count || 0) - (b.sw || 0) >= 2, run(b, t) {   // 크게 들이마시기
      if (t === 1) { b.sw = b.count || 0; b.warn = 40; b.sd = cx(P()) < mid() ? 1 : -1; sfx.void(); if (!b.sTold) { b.sTold = true; toast('고래가 입을 벌려요! 빨려 들어가면 배 속을 간지럽혀요!', 2200); } } b.lockFace = true; b.face = -b.sd; const gx = b.sd > 0 ? W.map.pw - T - BW - 4 : T + 4; b.x += (gx - b.x) * .07; b.y += (floor() - BH - 34 - b.y) * .06; b.suck = clamp((t - 24) / 24, 0, 1); if (t < 48) return;
      const p = P(), mx = cx(b) + b.face * (BW / 2 - 8), my = cy(b) + 6, dx = mx - cx(p), dy = my - cy(p), D = Math.hypot(dx, dy), k = p.state === 'guard' ? .4 : 1; if (p.state !== 'hurt') { p.vx = clamp(p.vx + dx / D * .21 * k, -3.2, 3.2); p.vy = clamp(p.vy + dy / D * .13 * k, -2.4, 2.4); if (p.on) p.y -= 1; } if (t % 3 === 0) FX.add({ x: mx + b.face * rnd(80, 220), y: my + rnd(-50, 50), vx: -b.face * 4.4, vy: 0, life: 40, max: 40, k: 'line', c: 'rgba(230,250,255,.85)' }); if (t % 14 === 0) sfx.inhale();
      if (D < 32) { b.suck = 0; b.in = 1; b.it = 0; b.h0 = b.hp; b.w = 30; b.h = 60; b.lockFace = false; W.eshots = []; W.shots = []; Loop.flash = .8; sfx.gulp(); Object.assign(p, { x: mid() - 90, y: floor() - 40, vx: 0, vy: 0, state: 'normal', inv: 50 }); toast('꿀꺽! 배 속이에요! 목젖을 간지럽혀요!', 1900); return true; }
      if (t > 230) { b.suck = 0; b.dizzy = 80; FX.text(cx(b), b.y - 6, '캑캑!', '#d8f4ff'); return true; } } },
    { id: 'charge', w: 2.4, run(b, t) {   // 화면을 가로지르는 헤엄: 띠가 그어진 높이로
      if (t === 1) { b.n = 0; b.ct = 0; b.cd = cx(P()) < mid() ? -1 : 1; } const N = b.phase === 1 ? 2 : 3, u = ++b.ct; b.lockFace = true; b.free = true;
      if (u < 46) { b.face = b.cd; const gx = b.cd > 0 ? -BW - 10 : W.map.pw + 10; if (b.n === 0 && u < 24) b.x += (gx - b.x) * .12; else { b.x = gx; b.lane = b.lane || clamp(cy(P()), 44, floor() - 32); b.y = b.lane - BH / 2; } if (u === 24) sfx.guard(); return; }
      b.fast = true; b.x += b.cd * (b.phase === 1 ? 5 : 6); if (u === 46) sfx.dash(); if (u % 3 === 0) bubbles(cx(b) - b.cd * 40, cy(b), 3); if (b.cd > 0 ? b.x > W.map.pw + 10 : b.x < -BW - 10) { b.n++; b.ct = 10; b.lane = 0; b.fast = false; b.cd *= -1; if (b.n >= N) { b.lane = 0; b.back = 50; return true; } } } },
    { id: 'spout', w: 2.2, run(b, t) {   // 물기둥
      if (t === 1) { b.tele = 26; b.warn = 26; } const n = b.phase === 1 ? 4 : 6; if (t >= 20 && t < 20 + n * 20 && (t - 20) % 20 === 0) tent(clamp(cx(P()) + P().vx * 14, T * 2, W.map.pw - T * 2), 36, { jet: true, x: clamp(cx(P()) + P().vx * 14, T * 2, W.map.pw - T * 2) - 12, w: 24, h: floor() - 16, y: 16, life: 40, life0: 40, dmg: 11, onFire: () => sfx.splash ? sfx.splash() : sfx.puff() }); return t > (b.phase === 1 ? 130 : 170); } },
    { id: 'slap', w: 2.2, run(b, t) {   // 꼬리로 얼음 천장 치기 → 고드름
      if (t === 1) { b.tele = 30; b.warn = 28; } if (t === 32) { sfx.boom(); Cam.shake(4, 14); const n = b.phase === 1 ? 6 : 9, gap = Math.floor(rnd(1, n - 1)); for (let i = 0; i < n; i++) if (i !== gap) { const x = 30 + (i + .5) * (W.map.pw - 60) / n + rnd(-6, 6); W.eshots.push({ k: 'icicle', x: x - 4, y: Math.max(0, Cam.y) - 12, w: 8, h: 16, vx: 0, vy: 0, g: .08, life: 240, dmg: 11, wait: 16 + (i * 7 % n) * 8 }); } } return t > 130; } },
    { id: 'sonic', w: 2.2, run(b, t) {   // 우웅~ 소리 물결: 빈 높이로 피한다
      if (t === 1) { b.tele = 30; b.warn = 28; } const n = b.phase === 1 ? 2 : 3; for (let i = 0; i < n; i++) if (t === 30 + i * 46) { const rows = 5, hh = (floor() - 24) / rows, gap = Math.floor(rnd(0, rows)); for (let r = 0; r < rows; r++) if (r !== gap && r !== gap + (gap ? -1 : 1)) W.eshots.push({ k: 'sonic', d: b.face, x: cx(b) + b.face * 40 - 6, y: 24 + r * hh, w: 12, h: hh - 2, vx: b.face * 2.6, vy: 0, life: 170, dmg: 9 }); sfx.beam(); b.sx = 1.05; } return t > 60 + n * 46; } },
    { id: 'chunks', w: 2.4, p2: true, run(b, t) {   // 큰 얼음덩이: 바닥에 닿으면 산산조각
      if (t === 1) { b.tele = 28; b.warn = 28; } if (t === 30 || t === 62 || t === 94) W.eshots.push({ k: 'chunk', x: clamp(cx(P()) + rnd(-30, 30), 40, W.map.pw - 40) - 12, y: 2, w: 24, h: 24, vx: 0, vy: .4, g: .03, life: 300, dmg: 13 }); return t > 170; } }
  ];
  const out = b => {   // 에취! 밖으로
    b.in = 0; const s = b.sd || 1; b.w = BW; b.h = BH; b.x = s > 0 ? W.map.pw - T - BW - 4 : T + 4; b.y = floor() - BH - 34; b.face = -s; b.dizzy = b.hp <= 1 ? 9999 : 150; b.lockFace = true; b.vx = b.vy = 0; W.eshots = []; Loop.flash = .8; Cam.shake(5, 16); sfx.boom(); Object.assign(P(), { x: cx(b) - s * (BW / 2 + 16), y: cy(b), vx: -s * 3.4, vy: -1, state: 'normal', inv: 60, snare: null }); FX.text(cx(b) - s * 40, b.y, '에취!', '#ffffff'); dropBits(cx(P()), cy(P()), 2); toast(b.hp <= 1 ? '고래가 기진맥진! 마지막 한 방!' : '에취! 고래가 어질어질해요!', 1500); b.idle = 30;
  };
  return b => {
    b.cap = b.in ? 20 : 7; if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('고래의 눈이 번쩍! 바다가 얼어붙어요!'); }
    for (const s of W.eshots) if (s.k === 'chunk' && s.life > 0 && s.y + s.h > floor()) { s.life = 0; sfx.break(); Cam.shake(3, 8); FX.burst(cx(s), cy(s), '#d8f4ff', 16, 2.6); for (let i = 0; i < 6; i++) { const a = Math.PI + (i + .5) * Math.PI / 6; W.eshots.push({ k: 'needle', x: cx(s) - 3, y: s.y + 6, w: 6, h: 6, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, ang: a, life: 70, dmg: 8 }); } dropBits(cx(s), s.y, 1); }
    if (b.in) {
      const t = ++b.it, every = b.phase === 1 ? 96 : 72; b.x = mid() + Math.sin(t * .022) * 78 - 15; b.y = 40 + Math.sin(t * .05) * 5; b.warn = 0; b.tele = 0;
      if (t > 60 && t % every === 0) { const x = clamp(cx(P()), T * 2, W.map.pw - T * 2); tent(x, 40, { acid: true, x: x - 13, w: 26, h: 96, y: floor() - 96, life: 38, life0: 38, dmg: 9, onFire: () => sfx.puff() }); }
      if (t > 60 && t % 70 === 35) W.eshots.push({ k: 'icicle', bone: true, x: rnd(40, W.map.pw - 50), y: 4, w: 10, h: 10, vx: 0, vy: 0, g: .05, life: 260, dmg: 7, wait: 14 }); if (t === 240) W.items.push(item('food', rnd(80, W.map.pw - 90), 20, { phys: true }));
      if (t > 720 || b.h0 - b.hp > 105 || b.hp <= 1) out(b); return;
    }
    if (b.dizzy > 0) { b.dizzy--; b.suck = 0; b.free = false; b.fast = false; b.y += (floor() - BH - 6 + Math.sin(b.t * .05) * 4 - b.y) * .04; if (b.dizzy === 0) b.lockFace = false; return bossTouch(b, 5); }
    bossBrain(b, ACTS, [46, 26]); if (b.in) return; if (!b.act) { b.free = b.fast = false; b.suck = 0; }
    if (!b.act || !['charge', 'swallow'].includes(b.act.id)) { const s = cx(P()) < mid() ? 1 : -1; b.hs = b.hs || s; if (b.t % 240 === 0) b.hs = s; const gx = b.hs > 0 ? W.map.pw - T - BW - 6 : T + 6, gy = 70 + Math.sin(b.t * .02) * 26; b.x += clamp((gx - b.x) * .04, -3.4, 3.4); b.y += (gy - b.y) * .05; }
    if (!b.free) b.x = clamp(b.x, b.back > 0 ? -BW : T, W.map.pw - T - BW + (b.back > 0 ? BW + T : 0)); if (b.back > 0) b.back--; if (!(b.suck > 0)) bossTouch(b, b.fast ? 15 : 9);
  };
}
export function drawWhale(g, b, t, calmFace) {
  const ol = '#142c4c'; if (b.in > 0) {   // 목젖: 때리면 간지러워한다
    const X = b.x + b.w / 2, Y = b.y + b.h, w = b.flash > 0 ? Math.sin(t * 2) * 4 : 0; g.save(); g.lineCap = 'round'; for (const [c, lw] of [['#5a1430', 22], ['#ff7a94', 18], ['#ffc0cc', 4]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo((X + 220) / 2, -14); g.quadraticCurveTo(X, 10, X + w, Y - 26); g.stroke(); } g.fillStyle = b.flash > 0 ? '#ffffff' : '#ff8aa4'; g.strokeStyle = '#5a1430'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(X + w, Y - 16, 19, 19, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(X + w - 6, Y - 23, 5, 3.4, -.6, 0, TAU); g.fill();
    g.fillStyle = '#5a1430'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X + w + s * 6, Y - 17, 1.8, b.flash > 0 ? .7 : 2.8, 0, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(X + w, Y - 9, 3, b.flash > 0 ? 3.4 : 1.4, 0, 0, TAU); g.fill(); if (b.it % 60 < 40) { g.fillStyle = '#ffe066'; g.strokeStyle = '#7a4a08'; g.lineWidth = 1; g.beginPath(); g.moveTo(X - 6, Y + 14); g.lineTo(X + 6, Y + 14); g.lineTo(X, Y + 6); g.closePath(); g.fill(); g.stroke(); } g.restore(); return; }
  const f = b.face || -1, X = b.x + b.w / 2, Y = b.y + b.h / 2, mad = b.phase === 2 && !b.calm, down = b.dizzy > 0, c = mad ? '#3a5a9a' : '#5a8ac0', lit = mad ? '#7aa0e0' : '#a4d0f0', o = b.suck || 0, wg = Math.sin(t * (b.fast ? .4 : .08)) * 7, up = b.act && b.act.id === 'slap' && b.tele > 0 ? -22 : 0;
  if (b.free && b.act && b.ct < 46 && b.lane) { g.fillStyle = `rgba(255,80,90,${.26 + .12 * Math.sin(t * .5)})`; g.fillRect(16, b.lane - 26, 416, 52); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 5; i++) { const u = ((t * .02 + i / 5) % 1), x = b.cd > 0 ? 20 + u * 408 : 428 - u * 408; g.beginPath(); g.moveTo(x - b.cd * 7, b.lane - 7); g.lineTo(x + b.cd * 5, b.lane); g.lineTo(x - b.cd * 7, b.lane + 7); g.closePath(); g.fill(); } }
  if (!b.calm && body(g, 'whale', b, t)) return; g.save(); g.translate(X, Y); if (b.calm) g.scale(.62, .62); g.scale(f, 1); g.lineJoin = 'round'; g.lineCap = 'round'; if (down) g.rotate(.08 + Math.sin(t * .08) * .04);
  g.fillStyle = c; g.strokeStyle = ol; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, -8); g.quadraticCurveTo(-54, -4, -62, -18 + wg + up); g.quadraticCurveTo(-78, -34 + wg + up, -84, -26 + wg + up); g.quadraticCurveTo(-80, -14 + wg + up, -68, -8 + wg + up); g.quadraticCurveTo(-84, -4 + wg + up, -84, 6 + wg + up); g.quadraticCurveTo(-72, 10 + wg + up, -60, 0 + wg + up); g.quadraticCurveTo(-50, 14, -30, 16); g.closePath(); g.fill(); g.stroke();
  const q = g.createLinearGradient(0, -32, 0, 30); q.addColorStop(0, lit); q.addColorStop(.6, c); g.fillStyle = q; g.beginPath(); g.moveTo(52, -4 - o * 14); g.quadraticCurveTo(44, -32 - o * 6, 4, -32); g.quadraticCurveTo(-44, -30, -46, 0); g.quadraticCurveTo(-44, 28, 4, 30 + o * 4); g.quadraticCurveTo(44, 32 + o * 12, 50, 12 + o * 20); g.lineTo(o ? 18 : 20, 9); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f4fbff'; g.beginPath(); g.moveTo(o ? 18 : 20, 10); g.lineTo(50, 12 + o * 20); g.quadraticCurveTo(42, 31 + o * 12, 4, 29 + o * 4); g.quadraticCurveTo(-26, 27, -38, 14); g.quadraticCurveTo(-10, 20, o ? 18 : 20, 10); g.fill(); g.stroke(); g.strokeStyle = 'rgba(80,120,160,.7)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(34 - i * 4, 15 + i * 4 + o * 14); g.quadraticCurveTo(4, 20 + i * 3 + o * 3, -20 + i * 5, 19 + i * 2.4); g.stroke(); }
  if (o > .05) { g.fillStyle = '#7a1e44'; g.strokeStyle = ol; g.lineWidth = 2; g.beginPath(); g.moveTo(52, -4 - o * 14); g.quadraticCurveTo(26, -2 - o * 6, 18, 9); g.quadraticCurveTo(28, 14 + o * 12, 50, 12 + o * 20); g.quadraticCurveTo(60, 6, 52, -4 - o * 14); g.fill(); g.stroke(); g.fillStyle = '#ff8aa4'; g.beginPath(); g.ellipse(36, 13 + o * 10, 11, 5, .3, 0, TAU); g.fill(); }
  g.fillStyle = c; g.strokeStyle = ol; g.lineWidth = 1.6; g.beginPath(); g.ellipse(-4, 20, 17, 7, .5 + wg * .03, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; for (const [a, d, r] of [[0, -30, 7], [-14, -28, 5], [12, -29, 4]]) { g.beginPath(); g.ellipse(a, d, r * 1.6, r * .55, 0, 0, TAU); g.fill(); }
  if (b.calm) { calmFace(g, 25, -8, 8, 4.6, t, 9); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 9); g.quadraticCurveTo(14, 14, 8, 10); g.moveTo(28, 9); g.quadraticCurveTo(38, 14, 44, 10); g.stroke(); }
  else if (down) { g.fillStyle = '#fff'; g.strokeStyle = ol; g.lineWidth = 1.4; g.beginPath(); g.arc(26, -10, 7, 0, TAU); g.fill(); g.stroke(); g.beginPath(); for (let a = 0; a < 12; a++) g.lineTo(26 + Math.cos(a + t * .2) * a * .5, -10 + Math.sin(a + t * .2) * a * .5); g.stroke(); }
  else { g.fillStyle = '#fff'; g.strokeStyle = ol; g.lineWidth = 1.5; g.beginPath(); g.ellipse(26, -10, 6, 7, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = mad ? '#d02030' : '#14203a'; g.beginPath(); g.arc(28.4, -9.4, 3.2, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(29.4, -10.6, 1, 0, TAU); g.fill(); g.lineWidth = 3.4; g.beginPath(); g.moveTo(17, -20); g.lineTo(34, -15); g.stroke(); }
  g.restore();
}
export function drawIceShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'tent' && (s.jet || s.acid)) { const col = s.acid ? ['190,230,70', '#5a7a10', '#f0ffa0'] : ['190,240,255', '#2a6aa0', '#ffffff']; if (s.wait > 0) { g.fillStyle = `rgba(255,80,90,${.14 + .1 * Math.sin(t * .5)})`; g.fillRect(s.x, s.y, s.w, s.h); g.fillStyle = `rgba(${col[0]},.95)`; for (let i = 0; i < 6; i++) { const u = (t * .04 + i / 6) % 1; g.beginPath(); g.arc(X + Math.sin(i * 9) * 8, s.base - u * 26, 2.4, 0, TAU); g.fill(); } return true; }
    const u = Math.min(1, (s.life0 - s.life) / 6, s.life / 8), L = s.h * u, G = g.createLinearGradient(s.x, 0, s.x + s.w, 0); G.addColorStop(0, `rgba(${col[0]},.75)`); G.addColorStop(.5, col[2]); G.addColorStop(1, `rgba(${col[0]},.75)`); g.fillStyle = G; g.strokeStyle = col[1]; g.lineWidth = 1.3; g.beginPath(); g.moveTo(s.x, s.base); for (let i = 1; i <= 6; i++) g.lineTo(s.x + Math.sin(t * .6 + i * 2) * 2.4, s.base - L * i / 6); g.quadraticCurveTo(X, s.base - L - 14, s.x + s.w, s.base - L); for (let i = 5; i >= 0; i--) g.lineTo(s.x + s.w + Math.sin(t * .6 + i * 2 + 1) * 2.4, s.base - L * i / 6); g.closePath(); g.fill(); g.stroke(); return true; }
  if (s.k === 'sonic') { g.lineCap = 'round'; for (const [c, w] of [['rgba(20,60,120,.6)', 6], ['#e8fbff', 3.4]]) { g.strokeStyle = c; g.lineWidth = w; for (const o of [0, 7]) { g.beginPath(); g.moveTo(X - s.d * (4 + o), s.y + 2); g.quadraticCurveTo(X + s.d * (7 - o) + Math.sin(t * .4) * 1.5, Y, X - s.d * (4 + o), s.y + s.h - 2); g.stroke(); } } return true; }
  if (s.k === 'chunk') { g.save(); g.translate(X, Y); g.rotate(Math.sin(t * .05) * .3); const G = g.createLinearGradient(-12, -12, 12, 12); G.addColorStop(0, '#ffffff'); G.addColorStop(1, '#5ab0e0'); g.fillStyle = G; g.strokeStyle = '#1e5688'; g.lineWidth = 1.6; g.beginPath(); for (const [a, d] of [[-12, -5], [-5, -13], [7, -12], [13, -2], [9, 11], [-4, 13], [-13, 6]]) g.lineTo(a, d); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(-5, -13); g.lineTo(0, 0); g.lineTo(13, -2); g.moveTo(0, 0); g.lineTo(-4, 13); g.stroke(); g.restore(); return true; }
  if (s.k === 'icicle' && s.bone && !(s.wait > 0)) { g.save(); g.translate(X, Y); g.rotate(t * .06); g.strokeStyle = '#5a5a6a'; g.lineWidth = 4; g.lineCap = 'round'; for (const [c, w] of [['#5a5a6a', 4.4], ['#fffdf0', 2.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); for (const a of [-4, 0, 4]) { g.moveTo(a, -5); g.lineTo(a, 5); } g.stroke(); } g.fillStyle = '#fffdf0'; g.beginPath(); g.arc(9, 0, 4, 0, TAU); g.fill(); g.restore(); return true; }
  return false;
}

/* ---------- 구역 ---------- */
const FL = 21, brg = (x, y, w, h, flip) => ({ t: 'berg', x, y, w, h, flip }), thin = (x, x1, y, y1) => ({ t: 'thin', x, x1, y, ...(y1 ? { y1 } : {}) }), box = (x, y, c, id) => ({ t: 'chest', x, y, c, ...(id !== undefined ? { id } : {}) }), stal = (x, y) => ({ t: 'stal', x, y });
const coast = (w, ens = [], ex = [], p = []) => ({ w, p: [['rect', 0, 11, w, FL, '#'], ...p], e: [...ens.map(q => en(...q)), ...ex] });
/** 떠 있는 빙산 길. flips = 뒤집히는 것의 번호 */
const bergs = (n, flips = [], ens = [], ex = []) => ({ w: n * 6 + 2, p: [], e: [...Array.from({ length: n }, (_, i) => brg(i * 6 + 4, 12, 3.6, 13, flips.includes(i))), ...ens.map(q => en(...q)), ...ex] });
/** 살얼음 호수: 밑에는 보물 */
const lake = (w, ens = [], ex = []) => ({ w, p: [['rect', 0, 11, 2, FL, '#'], ['rect', w - 2, 11, w, FL, '#']], e: [thin(2, w - 2, 11), ...ens.map(q => en(...q)), ...ex] });
/** 큰 빙산 오르기 (2단 점프로 네 칸씩) */
const peak = (ex = []) => ({ w: 34, p: [['rect', 0, 11, 4, FL, '#'], ['rect', 4, 8, 10, FL, '#'], ['rect', 10, 4, 22, FL, '#'], ['rect', 14, 1, 18, 4, '#'], ['rect', 22, 8, 28, FL, '#'], ['rect', 28, 11, 34, FL, '#'], ['rect', 11, 13, 21, 18, '.'], ['rect', 21, 14, 34, 17, '.']], e: ex });
/** 얼음벽으로 막힌 굴 */
const icy = (w, xs, ens = [], ex = []) => ({ w, p: [['rect', 1, 0, w - 1, 9, '#'], ['rect', 1, 15, w - 1, FL, '#']], e: [...xs.map(x => thin(x, x + 2, 9, 15)), ...ens.map(q => en(...q)), ...ex] });
const { slalom, vault, battle, cave, secret, flow, end, open } = Q, W1 = (x, x1, dir) => ({ t: 'wind', x, x1, dir });
export const STAGE26 = {
  '2-6': { id: '2-6', name: '얼음 바다', crystals: 5, areas: {
    main: composeSea('ice', 'snow', '둥둥 빙산 길', [
      coast(18, [['slidePen', 13, 10]], [{ t: 'sign', x: 3, y: 5.5, s: '바닥이 미끌미끌해요', free: true }]), bergs(4, [2], [['hornFish', 14, 16]]), coast(14, [['slidePen', 6, 10], ['slidePen', 11, 10]]), lake(24, [['hornFish', 12, 16]], [box(11, 20, 'bits'), cr(0, 18, 18)]), peak([en('slidePen', 7, 7), en('slidePen', 19, 3), box(15.5, 0, 'food'), box(12, 17, 'crystal', 1), en('hornFish', 26, 15)]),
      battle(['hornFish', 'hornFish'], ['jelly', 'hornFish', 'jelly'], ['hornFish', 'puffer', 'hornFish']), coast(12, [['slidePen', 7, 10]]), bergs(5, [1, 3], [['jelly', 16, 17]], [W1(6, 28, -1)]), coast(16, [['slidePen', 6, 10], ['slidePen', 12, 10]]), lake(30, [['slidePen', 14, 10], ['hornFish', 20, 17]], [box(15, 20, 'food')]), coast(10), end('a2', ['ice', 'fire', 'bubble'])
    ], { sea: 12, start: [3, 9], slick: true }),
    a2: composeSea('ice', 'sea', '얼음 밑 세상', [
      open(18, [['hornFish', 12, 12]]), icy(34, [8, 17, 26], [['hornFish', 13, 12], ['jelly', 22, 12]], [stal(11, 9), stal(15, 9), stal(21, 9), stal(24, 9), box(30, 14, 'bits')]), battle(['hornFish', 'jelly'], ['sawFish', 'hornFish', 'sawFish'], ['*hornFish']), slalom([12, 5, 13], [['hornFish', 10, 11], ['jelly', 19, 11]]), vault(['hornFish', 'jelly', 'urchin', 'hornFish']),
      cave(38, [[2, 14, 12, 19], [8, 5, 12, 19], [8, 5, 26, 9], [22, 5, 26, 19], [22, 14, 36, 19], [14, 11, 20, 14], [16, 9, 18, 11, '.']], [['jelly', 17, 7], ['hornFish', 31, 16]], [thin(16, 18, 9, 11), thin(14, 16, 5, 9), thin(28, 30, 14, 19), box(18, 13, 'crystal', 2), stal(20, 5), stal(33, 14)]), flow(28, 1, 9, [['hornFish', 17, 12]]), secret(3), end('a3', [])
    ]),
    a3: composeSea('ice', 'snow', '고래가 잠든 바다', [
      coast(16, [['slidePen', 10, 10]]), bergs(6, [1, 2, 4], [['hornFish', 12, 16], ['hornFish', 28, 16]], [W1(8, 34, 1)]), coast(12, [['slidePen', 6, 10]]), peak([en('slidePen', 6, 7), en('slidePen', 13, 3), box(15.5, 0, 'bits'), box(13, 17, 'food'), stal(17, 13), en('jelly', 27, 15)]), battle(['hornFish', 'sawFish', 'hornFish'], ['*jelly'], ['puffer', 'hornFish', 'puffer']),
      coast(10, [['slidePen', 5, 10]]), lake(36, [['slidePen', 12, 10], ['slidePen', 26, 10], ['hornFish', 18, 17]], [box(8, 20, 'bits'), box(28, 20, 'crystal', 4)]), coast(14, [['slidePen', 8, 10]]), bergs(5, [0, 2, 3], [['jelly', 14, 17]], [W1(4, 28, -1)]), coast(8), battle(['hornFish', 'hornFish', 'jelly'], ['*hornFish'], ['sawFish', 'hornFish', 'sawFish']), end('boss', ['ice', 'sword', 'fire', 'bubble', 'cutter'], '커다란 그림자가 지나갔어요')
    ], { sea: 12, start: [3, 9], slick: true }),
    boss: arena('ice', 'whale', 18, 4, { rows: 12 })
  } }
};
