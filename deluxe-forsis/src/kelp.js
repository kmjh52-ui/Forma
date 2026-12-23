// 해초 숲(2-3): 숨는 해초 덤불 · 순찰하는 큰 곰치 · 휘감는 덩굴 · 보스 해초 거인, 그리고 구역
import { body } from './bossart.js';
import { composeSea, Q, arena, en, food, cr } from './sea.js';
import { chest } from './wreck.js';
const TAU = Math.PI * 2;

export function kelpProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, clamp, overlap, item, hurtPlayer, bitCount, Input } = C, P = () => C.P();
  const tip = v => [v.x + v.tx, v.y + v.ty];
  return {
    reset() { W.kelps = []; W.eels = []; W.vines = []; W.kT = 0; if (P()) { P().hidden = false; P().snare = null; } },
    add(e, x, y) {
      if (e.t === 'kelp') W.kelps.push({ x, x1: e.x1 * T, y, y1: e.y1 * T });
      else if (e.t === 'eel') W.eels.push({ x, y, x0: x, x1: e.x1 * T, y0: y, dir: 1, st: 'go', t: 0, w: 66, h: 22 });
      else if (e.t === 'vine') W.vines.push({ x: x + T / 2, y: e.d < 0 ? y + T : y, d: e.d || 1, tx: 0, ty: (e.d || 1) * 20, st: 'wait', t: 0 });   // d 1 = 천장에서, -1 = 바닥에서
      else return false; return true;
    },
    skip() {}, land() {},
    update() {
      const p = P(); W.kT++; if (!W.kelps.length && !W.eels.length && !W.vines.length) { p.hidden = false; return; }
      const was = p.hidden; p.hidden = W.kelps.some(k => cx(p) > k.x + 3 && cx(p) < k.x1 - 3 && cy(p) > k.y + 4 && cy(p) < k.y1 + 4) && (p.state === 'normal' || p.state === 'guard'); if (p.hidden && !was && !(p.hideT > W.kT)) { p.hideT = W.kT + 90; FX.text(cx(p), p.y - 6, '쏙!', '#b8ffc0'); sfx.flap(); }
      for (const q of W.eels) {
        q.t++; const dx = cx(p) - (q.x + q.w / 2), dy = cy(p) - (q.y + q.h / 2); if (q.rest > 0) q.rest--;
        if (q.st === 'go') { q.x += q.dir * 1.15; q.y += clamp(q.y0 - q.y, -.8, .8) + Math.sin(q.t * .04) * .3; if (q.x < q.x0) q.dir = 1; if (q.x + q.w > q.x1) q.dir = -1; if (!p.hidden && !(q.rest > 0) && Math.sign(dx) === q.dir && Math.abs(dx) < 150 && Math.abs(dy) < 20 + Math.abs(dx) * .3) { q.st = 'see'; q.t = 0; sfx.guard(); } }
        else if (q.st === 'see') { if (p.hidden && q.t < 22) { q.st = 'go'; q.rest = 40; } else if (q.t > 28) { q.st = 'dash'; q.t = 0; sfx.dash(); } }
        else if (q.st === 'dash') { q.x = clamp(q.x + q.dir * 4, q.x0, q.x1 - q.w); if (!p.hidden) q.y += clamp(dy * .05, -1.6, 1.6); if (q.t > 46) { q.st = 'go'; q.rest = 100; } }
        else if (q.st === 'daze' && q.t > 100) { q.st = 'go'; q.rest = 60; }
        if (q.st !== 'daze' && !p.hidden && overlap(p, { x: q.x + 5, y: q.y + 3, w: q.w - 10, h: q.h - 6 })) hurtPlayer(12, q.x + q.w / 2);
        if (q.st !== 'daze') for (const s of W.shots) if (s.dmg > 0 && s.life > 0 && overlap(s, q)) { q.st = 'daze'; q.t = 0; sfx.hit(); FX.stars(q.x + q.w / 2, q.y, 6, '#ffe066'); if (!s.pierce) s.life = 0; break; }
      }
      for (const v of W.vines) {
        v.t++; const dx = cx(p) - v.x, dy = cy(p) - v.y, rest = [Math.sin(W.kT * .04 + v.x) * 5, v.d * 22]; let goal = rest, k = .08;
        if (v.st === 'wait') { if (!p.hidden && !p.snare && Math.hypot(dx, dy) < 66 && v.t > 70 && !(p.inv > 0)) { v.st = 'aim'; v.t = 0; } }
        else if (v.st === 'aim') { goal = [rest[0] - Math.sign(dx) * 10, v.d * 16]; if (v.t > 26) { v.st = 'grab'; v.t = 0; v.g = [clamp(dx, -74, 74), clamp(dy, -74, 74)]; sfx.slide(); } }
        else if (v.st === 'grab') { goal = v.g; k = .3; const [a, b] = tip(v); if (Math.hypot(a - cx(p), b - cy(p)) < 13 && !p.snare && p.state !== 'guard' && !p.god) { v.st = 'hold'; v.t = 0; p.snare = v; v.n = 5; v.g = [dx, dy]; sfx.capture(); if (!W.snTold) { W.snTold = true; C.toast('휘감겼어요! 버튼을 마구 눌러요!', 1600); } } else if (v.t > 26) { v.st = 'wait'; v.t = 0; } }
        else if (v.st === 'hold') {
          goal = v.g; k = 1; p.x = v.x + v.g[0] - p.w / 2 + Math.sin(W.kT) * (v.n < 5 ? 1 : 0); p.y = v.y + v.g[1] - p.h / 2; p.vx = p.vy = 0;
          if (['a', 'b', 'left', 'right', 'up', 'down'].some(b => Input.pressed(b))) { v.n--; sfx.flap(); FX.burst(cx(p), cy(p), '#7ee07a', 4, 1.6); }
          if (v.t % 50 === 49) { p.hp = Math.max(1, p.hp - 3); FX.text(cx(p), p.y, '-3', '#ff9a9a'); } if (v.n <= 0 || v.t > 170 || p.state === 'hurt') { v.st = 'wait'; v.t = -60; p.snare = null; p.inv = Math.max(p.inv, 30); sfx.break(); }
        }
        v.tx += (goal[0] - v.tx) * k; v.ty += (goal[1] - v.ty) * k;
        const [a, b] = tip(v); for (const s of W.shots) if (s.dmg > 0 && s.life > 0 && [[.25, .25], [.6, .6], [1, 1]].some(([i]) => overlap(s, { x: v.x + v.tx * i - 7, y: v.y + v.ty * i - 7, w: 14, h: 14 }))) { v.cut = true; if (p.snare === v) p.snare = null; FX.burst(a, b, '#5ad070', 14, 2.2); sfx.break(); if (bitCount() < 6) W.items.push(item('bit', a - 5, b - 5, { vy: -2 })); break; }
      }
      W.vines = W.vines.filter(v => !v.cut); if (p.snare && !W.vines.includes(p.snare)) p.snare = null;
    },
    drawBack(g, x, y, w, h, t) { for (const k of W.kelps) if (k.x1 > x - 20 && k.x < x + w + 20) blades(g, k, t, 0, 1); },
    draw(g, x, w, t) { for (const q of W.eels) if (q.x > x - 230 && q.x < x + w + 160) eel(g, q, t, W.sea); for (const v of W.vines) if (v.x > x - 90 && v.x < x + w + 90) vine(g, v, t); },
    drawFront(g, x, w, t) { const p = P(); for (const k of W.kelps) if (k.x1 > x - 20 && k.x < x + w + 20) blades(g, k, t, 1, p.hidden && cx(p) > k.x && cx(p) < k.x1 ? .62 : .95); }
  };
}
function blades(g, k, t, front, a) {
  g.save(); g.globalAlpha *= a; g.lineCap = 'round'; const n = Math.floor((k.x1 - k.x) / (front ? 11 : 7)), H = k.y1 - k.y;
  for (let i = 0; i <= n; i++) { const X = k.x + 3 + i * (front ? 11 : 7) + (front ? 4 : 0), L = H * (.82 + .2 * Math.abs(Math.sin(i * 2.3 + k.x))), s1 = Math.sin(t * .025 + i * .8) * 6, s2 = Math.sin(t * .025 + i * .8 + 1.4) * 9, B = k.y1 + 2, c = front ? (i % 2 ? '#3fae5c' : '#5cc86a') : (i % 2 ? '#1f7a52' : '#2a8a58');
    for (const [col, lw] of [['rgba(8,50,40,.75)', 6.4], [c, 4.6], [front ? '#a4ec8c' : '#4aa86c', 1.1]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(X, B); g.bezierCurveTo(X + s1, B - L * .35, X - s1, B - L * .65, X + s2, B - L); g.stroke(); }
    if (front) { g.fillStyle = '#ffe07a'; g.beginPath(); g.arc(X + s2 * .8, B - L * .86, 1.9, 0, TAU); g.fill(); } }
  g.restore();
}
function eel(g, q, t) {
  const f = q.dir, X = q.x + q.w / 2, Y = q.y + q.h / 2, hd = X + f * 22, bad = q.st === 'see' || q.st === 'dash';
  if (q.st !== 'daze') { const L = bad ? 168 : 150, G = g.createLinearGradient(hd, 0, hd + f * L, 0); G.addColorStop(0, bad ? 'rgba(255,80,80,.5)' : 'rgba(255,240,140,.42)'); G.addColorStop(1, 'rgba(255,240,140,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(hd, Y - 5); g.lineTo(hd + f * L, Y - 52); g.lineTo(hd + f * L, Y + 52); g.lineTo(hd, Y + 5); g.fill(); }
  const pt = i => [X + f * (26 - i * 5.4), Y + Math.sin(t * .14 - i * .55) * Math.min(7, i * .8)]; for (const pass of [0, 1, 2]) for (let i = 15; i >= 1; i--) { const [a, b] = pt(i), r = 9.5 * (1 - i / 19); if (pass === 2) { if (i % 3) continue; g.fillStyle = 'rgba(255,226,120,.85)'; g.beginPath(); g.arc(a, b - r * .2, r * .36, 0, TAU); g.fill(); continue; } g.fillStyle = pass ? '#7a8a3a' : '#26300e'; g.beginPath(); g.arc(a, b, r + (pass ? 0 : 1.3), 0, TAU); g.fill(); }
  g.save(); g.translate(hd, Y); g.scale(f, 1); g.fillStyle = '#8a9a44'; g.strokeStyle = '#26300e'; g.lineWidth = 1.5; const o = bad ? 5 : 1.6; g.beginPath(); g.moveTo(-9, -9); g.quadraticCurveTo(8, -14, 19, -4 - o * .4); g.lineTo(5, 1); g.lineTo(17, 4 + o); g.quadraticCurveTo(4, 13, -9, 9); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8a2030'; g.beginPath(); g.moveTo(5, 1); g.lineTo(17, -3); g.lineTo(15, 4 + o * .7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(9 + i * 3, -1.4 - i * .6); g.lineTo(10.4 + i * 3, 2.4); g.lineTo(11.6 + i * 3, -2 - i * .6); g.fill(); }
  g.fillStyle = '#fff6b0'; g.beginPath(); g.arc(3, -6, 4, 0, TAU); g.fill(); g.stroke(); if (q.st === 'daze') { g.beginPath(); g.moveTo(1, -8); g.lineTo(5, -4); g.moveTo(5, -8); g.lineTo(1, -4); g.stroke(); } else { g.fillStyle = bad ? '#d01020' : '#1a1a10'; g.beginPath(); g.ellipse(4, -6, 1.3, 3, 0, 0, TAU); g.fill(); } g.restore();
  if (q.st === 'see') { g.fillStyle = '#ff3a4a'; g.beginPath(); g.arc(hd, Y - 25, 7, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(hd - 1, Y - 30, 2, 6); g.fillRect(hd - 1, Y - 22.6, 2, 2); }
}
function vine(g, v, t) {
  const hot = v.st === 'aim', sh = hot ? Math.sin(t * 2) * 1.6 : 0, a = v.x + v.tx + sh, b = v.y + v.ty, m = [v.x + v.tx * .3 + Math.sin(t * .06) * 7, v.y + v.ty * .6]; g.lineCap = 'round';
  for (const [c, w] of [['#12401e', 7.4], [hot ? '#d85a4a' : '#3f9a44', 5.2], ['#9ae07a', 1.3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(v.x, v.y); g.quadraticCurveTo(m[0], m[1], a, b); g.stroke(); }
  g.fillStyle = '#2a6a34'; g.strokeStyle = '#12401e'; g.lineWidth = 1; g.beginPath(); g.ellipse(v.x, v.y, 10, 5, 0, 0, TAU); g.fill(); g.stroke();
  g.save(); g.translate(a, b); g.rotate(Math.atan2(v.ty, v.tx)); g.fillStyle = hot || v.st === 'grab' ? '#ff6a5a' : '#ff8ab0'; for (const s of [-1, 1]) { g.save(); g.rotate(s * (v.st === 'hold' ? .1 : .55)); g.beginPath(); g.ellipse(7, 0, 8, 4, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } g.restore();
  if (v.st === 'hold') { g.strokeStyle = '#3f9a44'; g.lineWidth = 3; for (const d of [-4, 1, 6]) { g.beginPath(); g.ellipse(a, b + d, 10, 3, .2, 0, Math.PI); g.stroke(); } }
}

/* ---------- 보스: 해초 거인. 땅에 박힌 뿌리를 모두 끊으면 쿵 넘어진다 ---------- */
export function kelpBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, overlap, bossBrain, bossTouch, dropBits, toast, hurtPlayer } = C, { floor, bubbles, tent } = H, P = () => C.P(), BW = 46, BH = 82;
  const grow = b => { b.w = BW; b.h = BH; b.y = floor() - BH; b.roots = (b.phase === 1 ? [-44, 36, 58] : [-56, -34, 34, 56]).map(dx => ({ dx, hp: 24, max: 24, hit: 0 })); };
  const ACTS = [
    { id: 'whip', w: 2.4, run(b, t) {   // 팔 덩굴 휘두르기: 줄이 그어진 높이로 뻗는다
      if (t === 1) { b.tele = 30; b.warn = 26; } const go = () => { const d = Math.sign(cx(P()) - cx(b)) || 1, L = d > 0 ? W.map.pw - T - cx(b) : cx(b) - T; W.eshots.push({ k: 'tent', green: true, side: d, stay: true, x: d > 0 ? cx(b) : T, y: clamp(cy(P()), 30, floor() - 12) - 7, w: L, h: 14, vx: 0, vy: 0, wait: 40, life: 40, life0: 40, dmg: 13, onFire: () => { sfx.slide(); Cam.shake(1.5, 6); } }); };
      if (t === 14 || t === 58 || t === 100 && b.phase === 2) go(); return t > (b.phase === 1 ? 128 : 160); } },
    { id: 'thorn', w: 2.2, run(b, t) { if (t === 1) { b.tele = 24; b.warn = 24; } const n = b.phase === 1 ? 3 : 5; if (t >= 16 && t < 16 + n * 17 && (t - 16) % 17 === 0) tent(clamp(cx(P()) + P().vx * 14, T * 2, W.map.pw - T * 2), 36, { green: true }); return t > (b.phase === 1 ? 120 : 146); } },
    { id: 'seeds', w: 2.2, run(b, t) {   // 씨앗: 두둥실 떠다니다 네 갈래로 터진다
      if (t === 1) b.tele = 22; if (t === 24 || t === 40 || t === 56 && b.phase === 2) { const a = Math.atan2(cy(P()) - (b.y + 20), cx(P()) - cx(b)) + rnd(-.3, .3); W.eshots.push({ k: 'seed', x: cx(b) - 7, y: b.y + 12, w: 14, h: 14, vx: Math.cos(a) * 1.7, vy: Math.sin(a) * 1.7, life: 92, dmg: 9 }); sfx.puff(); } return t > 104; } },
    { id: 'pull', w: 1.8, run(b, t) {   // 숨 들이쉬기: 물이 끌려간다 → 팔로 꽝
      if (t === 1) { b.tele = 40; b.warn = 40; toast('빨려 들어가요! 멀리 헤엄쳐요!', 1200); } if (t > 26 && t < 116) { const p = P(), d = Math.sign(cx(b) - cx(p)); if (p.state !== 'guard') p.vx = clamp(p.vx + d * .15, -3, 3); b.mouthO = true; if (t % 4 === 0) FX.add({ x: cx(b) - d * rnd(90, 190), y: b.y + rnd(0, 70), vx: d * 3.4, vy: 0, life: 40, max: 40, k: 'line', c: 'rgba(220,255,230,.8)' }); }
      if (t === 118) { b.mouthO = false; b.sx = 1.2; b.sy = .86; sfx.boom(); Cam.shake(4, 12); for (const d of [-1, 1]) W.eshots.push({ k: 'surf', dir: d, x: cx(b) + d * 20 - 8, y: floor() - 24, w: 16, h: 24, vx: d * 2.7, vy: 0, life: 120, dmg: 11 }); if (Math.hypot(cx(P()) - cx(b), cy(P()) - cy(b)) < 66) hurtPlayer(14, cx(b)); } if (t === 130) b.sx = b.sy = 1; return t > 150; } },
    { id: 'gaze', w: 2, must: b => (b.count || 0) >= 2 && !b.gazed, run(b, t) {   // 큰 눈으로 찾기: 해초 속에 숨으면 못 본다
      if (t === 1) { b.tele = 60; b.warn = 60; b.gazed = true; sfx.void(); toast('거인이 노려봐요! 해초 속에 숨어요!', 1500); } b.gaze = t < 150 ? Math.min(1, t / 40) : 0; if (t > 66 && t < 150 && (t - 66) % 28 === 0) { if (P().hidden) { FX.text(cx(P()), P().y - 8, '못 찾겠다…', '#b8ffc0'); b.miss = (b.miss || 0) + 1; } else { const a = Math.atan2(cy(P()) - (b.y + 24), cx(P()) - cx(b)); for (const o of [-.16, 0, .16]) W.eshots.push({ k: 'leaf', x: cx(b) - 5, y: b.y + 20, w: 10, h: 10, vx: Math.cos(a + o) * 3, vy: Math.sin(a + o) * 3, life: 100, dmg: 9 }); sfx.cutter(); } } return t > 164; } },
    { id: 'rain', w: 2.4, p2: true, run(b, t) { if (t === 1) { b.tele = 26; b.warn = 26; b.safe = clamp(cx(P()) + (rnd(0, 1) < .5 ? -80 : 80), 60, W.map.pw - 60); } if (t > 24 && t < 130 && t % 9 === 0) { const x = 24 + (t * 53 % (W.map.pw - 48)); if (Math.abs(x - b.safe) > 32) W.eshots.push({ k: 'leaf', x, y: 6, w: 10, h: 10, vx: Math.sin(t) * .3, vy: 1.6, life: 130, dmg: 8 }); } return t > 160; } }   // 칼날 잎이 비처럼. 한 곳은 비어 있다
  ];
  return b => {
    if (!b.roots) grow(b); if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('해초 거인의 잎이 붉게 물들어요!'); sfx.boom(); }
    if (b.dizzy > 0) { b.dizzy--; b.lockFace = true; if (b.dizzy === 0) { const x = cx(b); b.lockFace = false; grow(b); b.x = clamp(W.map.pw - x, 90, W.map.pw - 90) - BW / 2; bubbles(x, floor() - 10, 10); bubbles(cx(b), floor() - 40, 14); sfx.puff(); b.gazed = Math.random() < .5; b.idle = 40; } return bossTouch(b, 5); }
    for (const r of b.roots) { if (r.hit > 0) r.hit--; if (r.hp <= 0) continue; const box = { x: cx(b) + r.dx - 11, y: floor() - 22, w: 22, h: 22 };
      for (const s of W.shots) if (s.dmg > 0 && s.life > 0 && !s.hits.has(r) && overlap(s, box)) { s.hits.add(r); r.hp -= s.dmg; r.hit = 8; sfx.hit(); FX.burst(box.x + 11, box.y + 10, '#8ae07a', 7, 1.8); if (!s.pierce) s.life = 0; if (r.hp <= 0) { sfx.break(); Cam.shake(2, 8); FX.text(box.x + 11, box.y - 6, '뚝!', '#ffe066'); dropBits(box.x + 11, box.y, 1); } } }
    if (b.roots.every(r => r.hp <= 0)) { const x = cx(b), d = b.face; b.act = null; b.dizzy = 270; b.w = 88; b.h = 34; b.x = clamp(x + d * 26 - 44, T + 2, W.map.pw - T - 90); b.y = floor() - 34; b.sx = b.sy = 1; b.gaze = 0; b.mouthO = false; b.fall = 0; W.eshots = W.eshots.filter(s => !s.green); sfx.boom(); Cam.shake(6, 18); FX.burst(x, floor() - 20, '#8ae07a', 24, 3); toast('쿵! 넘어졌어요! 지금이에요!', 1500); return; }
    bossBrain(b, ACTS, [50, 30]); if (!b.act) b.gaze = 0; bossTouch(b, 11);
  };
}
export function drawKelp(g, b, t, calmFace) {
  const X = b.x + b.w / 2, B = b.y + b.h, red = b.phase === 2 && !b.calm, down = b.dizzy > 0, c = red ? '#a84a3a' : '#3a9a50', c2 = red ? '#d8784a' : '#62c468', lit = red ? '#ffc07a' : '#b4f08c', ol = red ? '#3e1410' : '#0e3a22', f = b.face || -1;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (b.gaze > 0) { const p = [X, b.y + 24]; g.save(); g.translate(...p); const G = g.createRadialGradient(0, 0, 10, 0, 0, 230); G.addColorStop(0, `rgba(255,220,90,${.45 * b.gaze})`); G.addColorStop(1, 'rgba(255,220,90,0)'); g.fillStyle = G; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 230, s > 0 ? -.5 : Math.PI - .5, s > 0 ? .5 : Math.PI + .5); g.fill(); } g.restore(); }
  if (b.roots && !down) for (const r of b.roots) { const x = X + r.dx, y = B; if (r.hp <= 0) { g.fillStyle = '#6a4a2a'; g.beginPath(); g.ellipse(x, y - 2, 8, 4, 0, 0, TAU); g.fill(); continue; } const sh = r.hit ? Math.sin(t * 3) * 2 : 0; for (const [col, w] of [[ol, 13], [r.hit ? '#ffffff' : '#a8743c', 10], ['#e0b070', 2.4]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(X + r.dx * .3, y - 26); g.quadraticCurveTo(x + sh, y - 24, x + sh, y - 3); g.stroke(); } if (t % 60 < 40) { g.fillStyle = '#ffe066'; g.strokeStyle = '#7a4a08'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 5, y - 38); g.lineTo(x + 5, y - 38); g.lineTo(x, y - 31); g.closePath(); g.fill(); g.stroke(); } }
  if (!b.calm && body(g, 'kelp', b, t)) return g.restore(); g.translate(X, B); if (b.calm) g.scale(.66, .66); if (down) { g.translate(-f * 30, -22); g.rotate(f * 1.35); g.scale(.92, .92); }
  const sw = Math.sin(t * .05) * 3;
  for (const s of [-1, 1]) { const up = b.tele > 0 ? -34 : 0; for (const [col, w] of [[ol, 13], [c, 10], [lit, 2]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(s * 16, -48); g.quadraticCurveTo(s * 38, -50 + up * .5, s * (36 + sw), -22 + up); g.stroke(); } g.fillStyle = c2; g.strokeStyle = ol; g.lineWidth = 1.4; for (let i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(s * (36 + sw) + i * 5, -18 + up, 3.6, 8, i * .4, 0, TAU); g.fill(); g.stroke(); } }
  for (let r = 0; r < 4; r++) for (let i = -3; i <= 3; i++) { const y = -8 - r * 17, x = i * (8.6 - r * .7); g.fillStyle = (i + r) % 2 ? c : c2; g.strokeStyle = ol; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 7, y - 16); g.quadraticCurveTo(x - 8, y + 2, x + sw * .5, y + 9); g.quadraticCurveTo(x + 8, y + 2, x + 7, y - 16); g.closePath(); g.fill(); g.stroke(); }
  const q = g.createRadialGradient(-6, -66, 4, 0, -58, 30); q.addColorStop(0, lit); q.addColorStop(.6, c2); q.addColorStop(1, c); g.fillStyle = q; g.strokeStyle = ol; g.lineWidth = 1.8; g.beginPath(); g.ellipse(0, -58, 25, 21, 0, 0, TAU); g.fill(); g.stroke();
  for (let i = -3; i <= 3; i++) { const s2 = Math.sin(t * .05 + i) * 4; for (const [col, w] of [[ol, 7], [i % 2 ? c2 : lit, 4.6]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(i * 5.4, -75 + Math.abs(i) * 1.6); g.quadraticCurveTo(i * 7, -86, i * 8 + s2, -96 + Math.abs(i) * 3); g.stroke(); } }
  if (b.calm) { calmFace(g, 0, -60, 9, 6, t, 15); g.fillStyle = '#ff8ab0'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.beginPath(); g.arc(17 + Math.cos(a) * 4, -76 + Math.sin(a) * 4, 3.2, 0, TAU); g.fill(); } g.fillStyle = '#ffe066'; g.beginPath(); g.arc(17, -76, 2.6, 0, TAU); g.fill(); return g.restore(); }
  const big = 1 + (b.gaze || 0) * .35; for (const s of [-1, 1]) { const x = s * 9.5; g.fillStyle = '#fffbe0'; g.strokeStyle = ol; g.lineWidth = 1.3; g.beginPath(); g.ellipse(x, -60, 6.4 * big, 7 * big, 0, 0, TAU); g.fill(); g.stroke(); if (down) { g.beginPath(); for (let a = 0; a < 11; a++) g.lineTo(x + Math.cos(a + t * .2) * a * .45, -60 + Math.sin(a + t * .2) * a * .45); g.stroke(); } else { g.fillStyle = b.gaze ? '#d01020' : '#2a1a10'; g.beginPath(); g.arc(x + f * 2, -59, 3 * big, 0, TAU); g.fill(); g.strokeStyle = ol; g.lineWidth = 3; g.beginPath(); g.moveTo(x - s * 7, -66); g.lineTo(x + s * 7, -70); g.stroke(); } }
  g.fillStyle = '#3a1410'; g.strokeStyle = ol; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, -46, b.mouthO ? 9 : 8, b.mouthO ? 9 : down ? 4 : 2.6, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
}
export function drawKelpShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'seed') { const hot = s.life < 26 && s.life % 6 < 3; g.save(); g.translate(X, Y); g.rotate(t * .06); g.fillStyle = hot ? '#ff8a6a' : '#c8a04a'; g.strokeStyle = '#4a2a10'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, 0, 7.4, 6.2, 0, 0, TAU); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = '#7ad05a'; g.beginPath(); g.moveTo(-2.4, -6); g.lineTo(0, -11); g.lineTo(2.4, -6); g.fill(); g.stroke(); } g.restore(); return true; }
  if (s.k === 'leaf') { g.save(); g.translate(X, Y); g.rotate(Math.atan2(s.vy, s.vx) + Math.sin(t * .2) * .2); g.fillStyle = '#9ae05a'; g.strokeStyle = '#1e5a2a'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(0, -7, 10, 0); g.quadraticCurveTo(0, 7, -10, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-8, 0); g.lineTo(7, 0); g.stroke(); g.restore(); return true; }
  return false;
}

/* ---------- 구역 ---------- */
const FL = 21, kelp = (x, x1, y = 13, y1 = FL) => ({ t: 'kelp', x, x1, y, y1 }), vn = (x, y, d) => ({ t: 'vine', x, y, d }), box = (x, y, c, id) => ({ t: 'chest', x, y, c, ...(id !== undefined ? { id } : {}) });
/** 곰치가 오가는 긴 굴: 덤불에서 덤불로 */
const patrol = (w, ks, ens = [], ex = [], n = 1) => ({ w, p: [['rect', 1, 0, w - 1, 8, '#'], ['rect', 1, 18, w - 1, FL, '#']], e: [...ks.map(([a, b]) => kelp(a, b, 10, 18)), ...Array.from({ length: n }, (_, i) => ({ t: 'eel', x: 3 + i * (w / n), x1: 3 + (i + 1) * (w / n) - 5, y: 12.4 })), ...ens.map(q => en(...q)), ...ex] });
/** 덩굴 굴: 천장과 바닥에서 번갈아 */
const vines = (w, xs, ens = [], ex = []) => ({ w, p: [['rect', 1, 0, w - 1, 6, '#'], ['rect', 1, 18, w - 1, FL, '#']], e: [...xs.map((x, i) => i % 2 ? vn(x, 17, -1) : vn(x, 6, 1)), ...ens.map(q => en(...q)), ...ex] });
const { shore, open, slalom, cave, vault, battle, plug, secret, flow, end } = Q;
export const STAGE23 = {
  '2-3': { id: '2-3', name: '해초 숲', crystals: 5, areas: {
    main: composeSea('kelp', 'sea', '살랑살랑 숲길', [
      shore(), open(24, [['blubFish', 9, 9], ['leafFish', 15, 20]], [], [kelp(4, 9, 14), kelp(14, 18, 12), food(11, 19)]), patrol(46, [[8, 13], [22, 27], [36, 41]], [], [cr(0, 24, 16)]), open(16, [['seaHorse', 9, 10]], [[5, 16, 9, 21]]),
      vines(30, [5, 11, 17, 23], [['blubFish', 14, 12]], [food(27, 16)]), battle(['leafFish', 'leafFish'], ['seaHorse', 'blubFish', 'seaHorse'], ['puffer', 'leafFish', 'puffer']), slalom([12, 5, 13], [['seaHorse', 10, 11], ['jelly', 19, 11]]),
      patrol(56, [[10, 14], [26, 30], [42, 47]], [['urchin', 20, 17], ['urchin', 36, 17]], [box(28, 17, 'crystal', 1)], 2), plug(9, [['leafFish', 11, 20]]), end('a2', ['ninja', 'beam', 'bubble'])
    ]),
    a2: composeSea('kelp', 'sea', '얽히고설킨 덩굴', [
      open(18, [['seaHorse', 12, 12]], [], [kelp(4, 9, 13)]), vines(36, [5, 9, 14, 19, 24, 29], [['leafFish', 17, 17], ['urchin', 26, 17]], [box(33, 17, 'food')]), vault(['leafFish', 'seaHorse', 'urchin', 'blubFish']),
      battle(['blubFish', 'leafFish'], ['seaHorse', 'seaHorse', 'jelly'], ['*leafFish']), patrol(44, [[7, 11], [21, 25], [34, 38]], [['jelly', 16, 12]], [vn(16, 8, 1), vn(30, 8, 1)]),
      cave(38, [[2, 14, 12, 19], [8, 5, 12, 19], [8, 5, 26, 9], [22, 5, 26, 19], [22, 14, 36, 19], [14, 11, 20, 14], [16, 8, 18, 12, 'C']], [['leafFish', 17, 8], ['seaHorse', 31, 16]], [vn(10, 5, 1), vn(24, 18, -1), box(18, 13, 'crystal', 2), box(14, 13, 'bits')]), flow(28, 1, 9, [['leafFish', 18, 14]]), secret(3), end('a3', [])
    ]),
    a3: composeSea('kelp', 'sea', '거인의 뜰', [
      open(16, [['leafFish', 11, 20]], [], [kelp(3, 8, 12)]), patrol(60, [[8, 11], [22, 25], [36, 39], [50, 54]], [['seaHorse', 30, 11]], [vn(16, 17, -1), vn(44, 17, -1)], 2), battle(['leafFish', 'seaHorse', 'leafFish'], ['sawFish', 'puffer', 'sawFish'], ['*seaHorse', 'blubFish']),
      vault(['seaHorse', 'jelly', 'urchin', 'leafFish', 'puffer']), vines(40, [5, 9, 13, 18, 23, 27, 32], [['sawFish', 20, 12], ['jelly', 29, 11]], [box(36, 17, 'crystal', 4)]), slalom([5, 13, 6, 13], [['leafFish', 10, 20], ['urchin', 18, 20], ['seaHorse', 28, 11]], 4),
      flow(33, -1, 8, [['blubFish', 13, 11], ['leafFish', 24, 14]]), battle(['jelly', 'seaHorse', 'jelly'], ['*puffer'], ['leafFish', 'sawFish', 'leafFish']), end('boss', ['ninja', 'fire', 'cutter', 'bubble', 'sword'], '숲의 거인이 깨어났어요')
    ]),
    boss: arena('kelp', 'kelp', 17, 11, { rows: 11, e: [kelp(2, 6, 4, 11), kelp(22, 26, 4, 11)] })
  } }
};
