// 물에 잠긴 도시(2-7): 물 높이를 바꾸는 손잡이 · 물이 차면 닫히는 문 · 잠긴 건물들 · 보스 태엽 상어, 그리고 구역
import { newBG } from './scene.js';
import { body } from './bossart.js';
import { composeSea, Q, arena, en, food, cr, MORE_ENEMY } from './sea.js';
const TAU = Math.PI * 2, HS = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function cityProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, clamp, overlap } = C, P = () => C.P();
  const setGate = (q, on) => { for (let y = q.y; y < q.y1; y++) W.map.set(q.tx, y, on ? 12 : 0); q.shut = on; };
  const turn = v => {   // 손잡이를 돌리면 물이 차거나 빠진다
    if (v.cool > 0) { if (v.cool % 30 < 2) sfx.guard(); return; } W.lv = W.lv ? 0 : 1; W.seaTo = W.levels[W.lv] * T; for (const o of W.valves) o.cool = o.boss ? 0 : 50; if (v.boss) for (const o of W.valves) o.cool = 760; v.spin = 50; sfx.slide(); sfx.void(); Cam.shake(1.5, 20); FX.stars(v.x, v.y - 16, 8, '#ffe066'); C.toast(W.lv ? '물이 빠져요!' : '물이 차올라요!', 1200);
  };
  return {
    reset() { W.valves = []; W.gates = []; W.blds = []; W.lv = 0; W.levels = W.area && W.area.levels || null; W.seaTo = null; },
    add(e, x, y) {
      if (e.t === 'valve') W.valves.push({ x: x + T / 2, y, need: e.need, until: x + (e.span || 0) * T, cool: 0, spin: 0, boss: !!e.boss });
      else if (e.t === 'gate') { const q = { tx: e.x, x, y: e.y, y1: e.y1, open: e.open || 'lo', o: 0 }; W.gates.push(q); setGate(q, q.open === 'lo'); }
      else if (e.t === 'bld') W.blds.push({ x, y, w: e.w * T, h: e.h * T, k: e.k || 0 });
      else return false; return true;
    },
    skip() {}, land() {},
    update() {
      if (!W.levels) return; const p = P();
      if (W.seaTo !== null) { const d = W.seaTo - W.sea; if (Math.abs(d) > 2) { W.sea += Math.sign(d) * 2.2; if (W.boss === null && C.frame() % 8 === 0) FX.add({ x: cx(p) + (HS(C.frame()) - .5) * 200, y: W.sea, vx: 0, vy: -1, life: 24, max: 24, r: 2.4, k: 'puff', c: 'rgba(230,250,255,.8)' }); } else { W.sea = W.seaTo; W.seaTo = null; } }
      const mid = (W.levels[0] + W.levels[1]) / 2 * T, low = W.sea > mid;
      for (const q of W.gates) { const open = (q.open === 'lo') === low; if (open === q.shut) { const box = { x: q.x - 2, y: q.y * T, w: T + 4, h: (q.y1 - q.y) * T }; if (!open && overlap(p, box)) p.x = cx(p) < q.x + 8 ? q.x - p.w - 2 : q.x + T + 2; setGate(q, !open); if (Math.abs(q.x - p.x) < 260) sfx.stone(); } q.o += ((open ? 1 : 0) - q.o) * .12; }
      for (const v of W.valves) { if (v.cool > 0) v.cool--; if (v.spin > 0) v.spin--; const box = { x: v.x - 12, y: v.y - 32, w: 24, h: 32 }; if (!W.vTold && Math.abs(cx(p) - v.x) < 50 && !v.boss) { W.vTold = true; C.toast('손잡이를 주먹으로 돌려 봐요!', 1800); } const s = W.shots.find(s => s.dmg > 0 && s.life > 0 && !s.hits.has(v) && overlap(s, box)); if (s) { s.hits.add(v); turn(v); } }
      for (const e of W.enemies) { const d = e.d; if (!d || !d.sea || ['tuck', 'spit', 'hop', 'still'].includes(d.ai)) continue; if (e.y + e.h * .5 < W.sea + 6) { e.dry = (e.dry || 0) + 1; e.vy = Math.min(5, (e.vy || 0) + .3); C.moveY(W.map, e); if (e.on && e.dry % 34 === 0) e.vy = -2.2; e.aim = e.dash = e.zap = 0; e.rest = 40; } else e.dry = 0; }
    },
    drawBack(g, x, y, w, h, t) {
      if (!W.area || !W.area.city) return; const f = (W.map.floor || 12) * T;
      if (!newBG()) for (const wet of [0, 1]) { const y0 = wet ? Math.max(y, W.sea) : y - 2, y1 = wet ? y + h + 2 : Math.min(y + h + 2, W.sea); if (y1 <= y0) continue; g.save(); g.beginPath(); g.rect(x - 2, y0, w + 4, y1 - y0); g.clip();
      for (let L = 0; L < 2; L++) { const k = L ? .4 : .2, ox = x * (1 - k), n0 = Math.floor((x - ox) / 52) - 1; g.fillStyle = wet ? L ? 'rgba(40,66,104,.55)' : 'rgba(60,92,134,.36)' : L ? '#5c6290' : '#8a84b2'; for (let i = n0; i < n0 + w / 52 + 3; i++) { const X = i * 52 + ox + HS(i, L) * 14, H = 60 + HS(i, L + 4) * (L ? 90 : 140), W2 = 28 + HS(i, L + 8) * 18; g.fillRect(X, f - H, W2, H + 4); if (HS(i, L + 2) > .6) { g.beginPath(); g.moveTo(X, f - H); g.lineTo(X + W2 / 2, f - H - 20); g.lineTo(X + W2, f - H); g.fill(); } const c = g.fillStyle; g.fillStyle = L ? 'rgba(255,226,140,.34)' : 'rgba(255,226,140,.18)'; for (let a = 0; a < 3; a++) for (let b = 0; b < H / 18 - 1; b++) if (HS(i * 7 + a, b + L * 9) > .55) g.fillRect(X + 5 + a * W2 / 3.4, f - H + 8 + b * 18, 5, 7); g.fillStyle = c; } } g.restore(); }
      for (const q of W.blds) if (q.x < x + w + 20 && q.x + q.w > x - 20) building(g, q, t);
    },
    draw(g, x, w, t) {
      for (const q of W.gates) if (q.x > x - 40 && q.x < x + w + 40) { const y = q.y * T, H = (q.y1 - q.y) * T, L = H * (1 - q.o * .86); g.fillStyle = '#5a6478'; g.strokeStyle = '#1e2638'; g.lineWidth = 1.4; g.fillRect(q.x + 1, y, 14, L); g.strokeRect(q.x + 1, y, 14, L); g.fillStyle = '#c87a3a'; for (let i = 0; i < L / 18; i++) g.fillRect(q.x + 1, y + 6 + i * 18, 14, 4); g.fillStyle = '#ffd040'; g.beginPath(); g.arc(q.x + 8, y + L - 9, 4, 0, TAU); g.fill(); g.stroke(); for (const s of [-1, 1]) { g.fillStyle = '#c87a3a'; g.beginPath(); g.arc(q.x + 8 + s * 10, y + 3, 5, 0, TAU); g.fill(); g.stroke(); } }
      for (const v of W.valves) if (v.x > x - 40 && v.x < x + w + 40) valve(g, v, t, W.lv);
    }
  };
}
function valve(g, v, t, lv) {
  g.save(); g.translate(v.x, v.y); g.lineJoin = 'round'; g.strokeStyle = '#1e2638'; g.lineWidth = 1.5; g.fillStyle = '#8a98b0'; g.beginPath(); g.roundRect(-5, -18, 10, 18, 2); g.fill(); g.stroke(); g.fillStyle = '#c87a3a'; g.beginPath(); g.roundRect(-9, -4, 18, 4, 1.5); g.fill(); g.stroke();
  g.save(); g.translate(0, -20); g.rotate(v.spin > 0 ? v.spin * .22 : 0); g.strokeStyle = '#1e2638'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 9.5, 0, TAU); g.stroke(); g.strokeStyle = v.cool > 0 ? '#8a8a98' : '#ff5a4a'; g.lineWidth = 3.6; g.beginPath(); g.arc(0, 0, 9.5, 0, TAU); g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(0, -9); g.lineTo(0, 9); g.stroke(); g.fillStyle = '#ffd040'; g.strokeStyle = '#1e2638'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill(); g.stroke(); g.restore();
  if (v.cool > 60) { g.fillStyle = 'rgba(10,20,40,.6)'; g.fillRect(-12, -40, 24, 4); g.fillStyle = '#7ae0ff'; g.fillRect(-11.4, -39.4, 22.8 * (1 - v.cool / 760), 2.8); } else { const u = lv ? -1 : 1, b = Math.sin(t * .1) * 2; g.fillStyle = '#5ad0ff'; g.strokeStyle = '#0e3a5a'; g.lineWidth = 1.2; g.save(); g.translate(0, -44 + b * u); g.scale(1, u); g.beginPath(); g.moveTo(-7, -1); g.lineTo(-3, -1); g.lineTo(-3, -8); g.lineTo(3, -8); g.lineTo(3, -1); g.lineTo(7, -1); g.lineTo(0, 7); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.restore();
}
function building(g, q, t) {
  const P3 = [['#8a6a7a', '#6a4a62', '#c8a0a8'], ['#5a7a8a', '#3e5a70', '#a0c4cc'], ['#8a805a', '#6a5e40', '#d0c490']][q.k % 3], X = q.x, Y = q.y - q.h; g.save(); g.lineWidth = 1.5; g.strokeStyle = '#1e2638'; g.fillStyle = P3[0]; g.fillRect(X, Y, q.w, q.h); g.strokeRect(X, Y, q.w, q.h); g.fillStyle = P3[1]; g.fillRect(X, Y, 7, q.h); g.fillStyle = P3[2]; g.fillRect(X - 3, Y - 4, q.w + 6, 6); g.strokeRect(X - 3, Y - 4, q.w + 6, 6);
  const nx = Math.floor((q.w - 10) / 22), ny = Math.floor((q.h - 30) / 26); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = X + 14 + i * 22, b = Y + 12 + j * 26, on = HS(i + X, j) > .6; g.fillStyle = on ? '#ffe69a' : '#2a3e58'; g.beginPath(); g.roundRect(a, b, 11, 15, [5, 5, 0, 0]); g.fill(); g.stroke(); g.beginPath(); g.moveTo(a + 5.5, b); g.lineTo(a + 5.5, b + 15); g.stroke(); }
  g.fillStyle = '#4a2e2a'; g.beginPath(); g.roundRect(X + q.w / 2 - 8, q.y - 22, 16, 22, [7, 7, 0, 0]); g.fill(); g.stroke(); g.fillStyle = 'rgba(90,170,110,.55)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(X + 10 + i * q.w / 4, q.y - 2, 9, 5 + HS(i, X) * 6, 0, Math.PI, TAU); g.fill(); }
  if (q.k === 2) { const G = X + q.w / 2, H = Y + 20; g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(G, H, 13, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1.8; g.beginPath(); g.moveTo(G, H); g.lineTo(G + Math.sin(t * .02) * 9, H - Math.cos(t * .02) * 9); g.moveTo(G, H); g.lineTo(G + Math.sin(t * .0017) * 6, H - Math.cos(t * .0017) * 6); g.stroke(); } g.restore();
}
/** 등의 태엽 열쇠 */
function key(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(Math.cos(t * .12), 1); g.fillStyle = '#ffd040'; g.strokeStyle = '#6a4408'; g.lineWidth = 1.2 / s; g.scale(s, s); for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 4.4, -8, 4.4, 3.4, 0, 0, TAU); g.fill(); g.stroke(); } g.restore(); g.fillStyle = '#c87a3a'; g.strokeStyle = '#4a2408'; g.fillRect(x - 1.3 * s, y - 6 * s, 2.6 * s, 7 * s); g.strokeRect(x - 1.3 * s, y - 6 * s, 2.6 * s, 7 * s); }
function cog(g, x, y, r, a, c = '#c87a3a', ol = '#4a2408') { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.strokeStyle = ol; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 8; i++) { const b = i * TAU / 8; for (const [d, k] of [[-.26, .78], [-.17, 1.08], [.17, 1.08], [.26, .78]]) g.lineTo(Math.cos(b + d) * r * k, Math.sin(b + d) * r * k); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(0, 0, r * .32, 0, TAU); g.fill(); g.stroke(); g.restore(); }
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'windFish') { const wg = Math.sin(t * .4) * 3; g.save(); g.translate(e.aim > 0 ? Math.sin(t * 2) : 0, -6); if (e.dry) g.rotate(Math.sin(t * .3) * .3); g.strokeStyle = '#2a2a3a'; g.lineWidth = 1.1; g.lineJoin = 'round'; key(g, -2, -5, .8, t); g.fillStyle = '#c87a3a'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-15, -6 + wg); g.lineTo(-15, 6 + wg); g.closePath(); g.fill(); g.stroke(); const G = g.createLinearGradient(0, -7, 0, 7); G.addColorStop(0, '#e8f0f8'); G.addColorStop(1, '#7a8ca8'); g.fillStyle = G; g.beginPath(); g.ellipse(0, 0, 10, 7, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-3, -6.4); g.lineTo(-3, 6.4); g.stroke(); g.fillStyle = '#5a6478'; for (const y of [-3, 0, 3]) { g.beginPath(); g.arc(-5.4, y, .8, 0, TAU); g.fill(); } g.fillStyle = e.aim > 0 ? '#ff5a4a' : '#7affe0'; g.beginPath(); g.arc(4.4, -1.4, 2.7, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1a26'; g.beginPath(); g.arc(5, -1.4, 1, 0, TAU); g.fill(); g.restore(); return true; }
  if (e.k === 'gearCrab') { if (e.roll > 0) { cog(g, 0, -8, 9, t * .4); g.fillStyle = '#ff5a4a'; g.beginPath(); g.arc(0, -8, 2, 0, TAU); g.fill(); return true; } const s = e.tuck > 0 ? Math.sin(t * 2) : 0, wd = Math.sin(t * .3); g.strokeStyle = '#2a2a3a'; g.lineWidth = 2; for (const d of [-1, 1]) for (const i of [0, 1]) { g.beginPath(); g.moveTo(d * 5, -4); g.lineTo(d * (9 + i * 3), -5 + i); g.lineTo(d * (10 + i * 3), 0 - Math.max(0, (i ? wd : -wd) * 2)); g.stroke(); } cog(g, s, -8, 8, 0); g.fillStyle = '#e8f0f8'; g.lineWidth = 1.1; g.beginPath(); g.ellipse(s, -6.5, 8, 5, 0, 0, TAU); g.fill(); g.stroke(); for (const d of [-1, 1]) { g.fillStyle = '#7affe0'; g.beginPath(); g.arc(s + d * 3 + 1, -8, 2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1a26'; g.beginPath(); g.arc(s + d * 3 + 1.6, -8, .8, 0, TAU); g.fill(); } return true; }
  return false;
});

/* ---------- 보스: 태엽 상어. 손잡이로 물을 빼서 땅에 올려놓는다 ---------- */
export function sharkBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, overlap, bossBrain, bossTouch, dropBits, toast, hurtPlayer } = C, { floor, glide, move, bubbles } = H, P = () => C.P();
  const nose = b => [cx(b) + b.face * 34, cy(b)];
  const ACTS = [
    { id: 'rush', w: 2.6, run(b, t) {   // 톱니 돌진: 벽에 부딪혀 되돌아온다
      if (t === 1) { b.n = 0; b.rt = 0; } const u = ++b.rt; b.lockFace = true; if (u === 1) { b.warn = 34; b.face = Math.sign(cx(P()) - cx(b)) || 1; b.lane = clamp(cy(P()), 34, floor() - 24); sfx.guard(); } if (u < 36) { b.y += (b.lane - b.h / 2 - b.y) * .14; b.vx = -b.face * .5; b.vy = 0; b.shk = u > 14; return; } b.shk = 0; if (u === 36) { b.vx = b.face * (b.phase === 1 ? 5 : 6); sfx.dash(); } b.vy = 0; b.fast = true; b.vx = b.face * Math.max(4, Math.abs(b.vx)); if (u % 3 === 0) bubbles(cx(b), cy(b), 2);
      if (b.hitWall && u > 40) { Cam.shake(3, 8); sfx.stone(); b.fast = false; b.vx = 0; b.rt = 0; if (++b.n >= (b.phase === 1 ? 2 : 3)) return true; } } },
    { id: 'torps', w: 2.6, run(b, t) {   // 태엽 물고기 쏘기: 따라오지만 한 대면 부서진다
      if (t === 1) b.tele = 26; const n = b.phase === 1 ? 2 : 3; if (t >= 26 && t < 26 + n * 24 && (t - 26) % 24 === 0) { const [a, c] = nose(b); W.eshots.push({ k: 'torp', x: a - 7, y: c - 5, w: 14, h: 10, vx: b.face * 1.4, vy: (rnd(0, 1) - .5) * 1.6, life: 230, dmg: 10 }); sfx.cannon(); } return t > (b.phase === 1 ? 100 : 130); } },
    { id: 'cogs', w: 2.4, run(b, t) {   // 톱니바퀴 굴리기: 바닥을 타고 온다
      if (t === 1) { b.tele = 28; b.warn = 26; } const n = b.phase === 1 ? 2 : 3; if (t >= 28 && t < 28 + n * 32 && (t - 28) % 32 === 0) { const d = Math.sign(cx(P()) - cx(b)) || 1; W.eshots.push({ k: 'cogr', x: cx(b) - 10, y: cy(b), w: 20, h: 20, vx: d * 2.3, vy: 0, g: .16, life: 300, dmg: 11, hop: (t - 28) / 32 % 2 }); sfx.cutter(); } return t > (b.phase === 1 ? 110 : 150); } },
    { id: 'drill', w: 2.2, run(b, t) {   // 빙글빙글 찌르기: 겨눈 곳으로 세 번
      const N = b.phase === 1 ? 2 : 3, u = (t - 1) % 62; if (t > N * 62) { b.fast = false; b.spinA = 0; b.vx *= .2; b.vy *= .2; return true; } b.lockFace = true; if (u === 0) { b.warn = 26; b.fast = false; } if (u < 28) { b.a = Math.atan2(cy(P()) - cy(b), cx(P()) - cx(b)); b.face = Math.cos(b.a) < 0 ? -1 : 1; b.vx *= .8; b.vy *= .8; b.spinA = 0; return; } if (u === 28) { b.vx = Math.cos(b.a) * 4.6; b.vy = Math.sin(b.a) * 4.6; sfx.dash(); } b.fast = true; if (u > 48) { b.vx *= .88; b.vy *= .88; } } },
    { id: 'whirl', w: 2, run(b, t) {   // 소용돌이: 가운데로 끌려간다
      const x = W.map.pw / 2, y = floor() - 66; if (t === 1) { b.tele = 40; b.warn = 40; toast('소용돌이! 바깥쪽으로 헤엄쳐요!', 1200); } b.whirl = t < 200 ? Math.min(1, t / 40) : 0; if (t > 34 && t < 196) { const p = P(), dx = x - cx(p), dy = y - cy(p), D = Math.hypot(dx, dy) || 1; if (p.state !== 'guard') { p.vx = clamp(p.vx + dx / D * .1 - dy / D * .05, -3, 3); p.vy = clamp(p.vy + dy / D * .09 + dx / D * .03, -2.6, 2.6); } if (D < 20) hurtPlayer(11, x); b.goal = [x + Math.cos(t * .045) * 150, y + Math.sin(t * .045) * 50]; } if (t === 200) b.goal = null; return t > 214; } },
    { id: 'bombs', w: 2.4, p2: true, run(b, t) {   // 째깍 폭탄: 셋을 떨구면 잠시 뒤 펑
      if (t === 1) { b.tele = 28; b.warn = 28; b.goal = [cx(b) < W.map.pw / 2 ? W.map.pw - 60 : 60, 50]; } if (t >= 40 && t < 120 && t % 24 === 16) { W.eshots.push({ k: 'tick', x: cx(b) - 9, y: b.y + b.h, w: 18, h: 18, vx: 0, vy: .9, life: 100, dmg: 12 }); sfx.puff(); } if (t === 126) b.goal = null; return t > 170; } }
  ];
  return b => {
    b.cap = b.beach > 0 ? 24 : 3; if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('태엽이 윙윙! 상어가 빨라졌어요!'); sfx.spark(); }
    if (!b.tip && b.t > 100) { b.tip = true; toast('단단한 쇠 상어예요! 손잡이로 물을 빼요!', 2200); }
    for (const s of W.eshots) { if (s.life <= 0) continue;
      if (s.k === 'torp') { const a = Math.atan2(cy(P()) - cy(s), cx(P()) - cx(s)); if (s.life > 40) { s.vx += clamp(Math.cos(a) * 2 - s.vx, -.05, .05); s.vy += clamp(Math.sin(a) * 2 - s.vy, -.05, .05); } if (cy(s) < W.sea) s.vy += .16; if (W.shots.some(u => u.dmg > 0 && u.life > 0 && overlap(u, s)) || s.life < 2 || s.y + s.h > floor()) { s.life = 0; FX.burst(cx(s), cy(s), '#ffcc66', 9, 2); sfx.break(); dropBits(cx(s), cy(s), 1); } }
      else if (s.k === 'cogr') { if (s.y + s.h > floor() && s.vy > 0) { s.y = floor() - s.h; s.vy = s.hop ? -4 : 0; } if (s.x < T || s.x + s.w > W.map.pw - T) { if (s.back) { s.life = 0; FX.burst(cx(s), cy(s), '#c87a3a', 8, 2); } s.back = 1; s.vx *= -1; s.x = clamp(s.x, T, W.map.pw - T - s.w); sfx.stone(); } }
      else if (s.k === 'tick') { if (s.y + s.h > floor()) { s.y = floor() - s.h; s.vy = 0; } if (s.life < 3) { s.life = 0; sfx.boom(); Cam.shake(2.5, 8); FX.burst(cx(s), cy(s), '#ffb347', 14, 2.6); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; W.eshots.push({ k: 'needle', x: cx(s) - 3, y: cy(s) - 6, w: 6, h: 6, vx: Math.cos(a) * 2.1, vy: Math.sin(a) * 2.1, ang: a, life: 60, dmg: 8 }); } } }
    }
    const dry = W.sea > b.y + b.h * .6;
    if (dry && !(b.beach > 0)) { b.beach = 1; b.act = null; b.fast = false; b.goal = null; b.whirl = 0; b.spinA = 0; b.shk = 0; b.vx = 0; b.dizzy = 260; b.lockFace = true; W.eshots = []; toast('상어가 땅에 올라왔어요! 지금이에요!', 1500); }
    if (b.beach > 0) {   // 땅 위: 퍼덕퍼덕
      b.vy = Math.min(6, (b.vy || 0) + .3); b.y += b.vy; if (b.y + b.h > floor()) { b.y = floor() - b.h; if (b.vy > 3) { sfx.boom(); Cam.shake(3, 10); } b.vy = b.beach % 44 === 0 ? -2.6 : 0; b.on = true; } b.beach++; b.x += Math.sin(b.beach * .14) * .5; b.x = clamp(b.x, T + 2, W.map.pw - T - 2 - b.w); b.dizzy = Math.max(1, 260 - b.beach); if (b.beach >= 260) { W.lv = 0; W.seaTo = W.levels[0] * T; toast('물이 다시 차올라요!', 1200); sfx.void(); b.dizzy = 0; b.beach = 0; b.wet = 100; b.lockFace = false; b.idle = 60; } return bossTouch(b, 4); }
    if (b.wet > 0) { b.wet--; b.vy = Math.min(2, (b.vy || 0) + .1); b.y = Math.min(floor() - b.h, b.y + b.vy); if (W.sea < b.y) b.wet = 0; return; }
    bossBrain(b, ACTS, [48, 28]); if (!b.act) { b.fast = false; b.goal = null; b.whirl = 0; }
    if (!b.fast && !(b.act && ['rush', 'drill'].includes(b.act.id))) { const s = Math.sin(b.t * .012); glide(b, b.goal ? b.goal[0] : W.map.pw / 2 + s * W.map.pw * .32, b.goal ? b.goal[1] : 92 + Math.sin(b.t * .025) * 30, .08, b.goal ? 3.6 : 2.1); if (!b.act) b.face = Math.abs(b.vx) > .4 ? Math.sign(b.vx) : b.face; }
    b.hitWall = move(b); bossTouch(b, b.fast ? 16 : 10);
  };
}
export function drawShark(g, b, t, calmFace) {
  const X = b.x + b.w / 2, Y = b.y + b.h / 2, f = b.face || -1, mad = b.phase === 2 && !b.calm, down = b.dizzy > 0, ol = '#1e2638', wg = Math.sin(t * (b.fast ? .5 : .14)) * 6, o = b.calm ? 2 : b.tele > 0 || b.fast ? 9 : down ? 7 + Math.sin(t * .3) * 3 : 3;
  if (b.whirl > 0) { const x = 14 * 16, y = 192 - 66; g.save(); g.translate(x, y); g.scale(1, .62); g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(230,250,255,${.55 * b.whirl})`; g.lineWidth = 3; g.beginPath(); for (let a = 0; a < 26; a++) { const r = 8 + a * 5.4, A = a * .32 + k * TAU / 3 - t * .12; g.lineTo(Math.cos(A) * r, Math.sin(A) * r); } g.stroke(); } g.fillStyle = `rgba(20,50,110,${.6 * b.whirl})`; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill(); g.restore(); }
  if (b.act && b.act.id === 'rush' && b.rt > 0 && b.rt < 36) { g.fillStyle = `rgba(255,80,90,${.2 + .12 * Math.sin(t * .5)})`; g.fillRect(16, b.lane - 17, 416, 34); }
  if (!b.calm && body(g, 'shark', b, t)) return; g.save(); g.translate(X, Y); if (b.calm) g.scale(.8, .8); g.scale(f, 1); g.lineJoin = 'round'; g.lineCap = 'round'; if (down) g.rotate(Math.sin(t * .16) * .12); if (b.act && b.act.id === 'drill' && b.a !== undefined) g.rotate(f > 0 ? b.a : Math.PI - b.a);
  g.strokeStyle = ol; g.lineWidth = 1.8; key(g, -8, -20, 1.5, t * (b.fast ? 3 : 1));
  g.fillStyle = '#7a8aa4'; g.beginPath(); g.moveTo(-26, -2); g.lineTo(-46, -20 + wg); g.quadraticCurveTo(-38, -2 + wg * .5, -44, 14 + wg); g.lineTo(-26, 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#7a8aa4'; g.beginPath(); g.moveTo(2, -16); g.quadraticCurveTo(4, -32, -4, -35); g.lineTo(18, -16); g.closePath(); g.fill(); g.stroke();
  const q = g.createLinearGradient(0, -20, 0, 20); q.addColorStop(0, mad ? '#c8a0b0' : '#c8d6ea'); q.addColorStop(.55, mad ? '#8a5a78' : '#7e90b0'); q.addColorStop(1, '#eef4fa'); g.fillStyle = q; g.beginPath(); g.moveTo(42, -5); g.quadraticCurveTo(26, -19, 0, -19); g.quadraticCurveTo(-22, -17, -30, 0); g.quadraticCurveTo(-20, 17, 4, 18 + o * .3); g.quadraticCurveTo(22, 18 + o * .6, 31, 7 + o); g.lineTo(18, 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#7a1a2a'; g.beginPath(); g.moveTo(18, 3); g.lineTo(39, -2); g.lineTo(31, 7 + o); g.closePath(); g.fill(); g.stroke(); if (!b.calm) { g.fillStyle = '#ffffff'; g.lineWidth = .9; for (let i = 0; i < 4; i++) { const a = 21 + i * 4.6, y = 2.4 - i * 1.1; g.beginPath(); g.moveTo(a, y); g.lineTo(a + 2.2, y + 4.4 + o * .2); g.lineTo(a + 4.4, y - 1); g.closePath(); g.fill(); g.stroke(); } }
  g.strokeStyle = 'rgba(30,38,56,.6)'; g.lineWidth = 1.1; for (const a of [-14, 2]) { g.beginPath(); g.moveTo(a, -17); g.quadraticCurveTo(a - 4, 0, a, 16); g.stroke(); } g.fillStyle = '#c87a3a'; for (const [a, d] of [[-18, -8], [-18, 8], [-10, -13], [-10, 13], [6, -15]]) { g.beginPath(); g.arc(a, d, 1.5, 0, TAU); g.fill(); } cog(g, -5, 1, 8, t * (b.fast ? .3 : .05)); g.strokeStyle = ol; g.lineWidth = 1.6;
  g.fillStyle = '#7a8aa4'; g.beginPath(); g.moveTo(4, 9); g.lineTo(-10, 25 + wg * .3); g.lineTo(14, 13); g.closePath(); g.fill(); g.stroke();
  if (b.calm) calmFace(g, 20, -7, 6, 3.8, t, 8);
  else if (down) { g.fillStyle = '#fff'; g.lineWidth = 1.3; g.beginPath(); g.arc(20, -7, 5.6, 0, TAU); g.fill(); g.stroke(); g.beginPath(); for (let a = 0; a < 11; a++) g.lineTo(20 + Math.cos(a + t * .2) * a * .42, -7 + Math.sin(a + t * .2) * a * .42); g.stroke(); }
  else { g.fillStyle = mad ? '#ff5a4a' : '#ffd040'; g.beginPath(); g.arc(20, -7, 5.4, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1a26'; g.beginPath(); g.ellipse(21.6, -6.8, 1.7, 3.4, 0, 0, TAU); g.fill(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(13, -15); g.lineTo(27, -11); g.stroke(); }
  g.restore();
}
export function drawCityShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'torp') { g.save(); g.translate(X, Y); const f = s.vx < 0 ? -1 : 1; g.scale(f, 1); g.rotate(Math.atan2(s.vy, Math.abs(s.vx)) * .8); key(g, -1, -4, .7, t * 2); g.fillStyle = '#e8584a'; g.strokeStyle = '#3a1210'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-13, -5 + Math.sin(t) * 2); g.lineTo(-13, 5 + Math.sin(t) * 2); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, 0, 9, 5.6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(4, -1, 2.2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1a26'; g.beginPath(); g.arc(4.6, -1, 1, 0, TAU); g.fill(); g.restore(); return true; }
  if (s.k === 'cogr') { cog(g, X, Y, 10, t * .16 * Math.sign(s.vx)); return true; }
  if (s.k === 'tick') { const hot = s.life < 34 && s.life % 6 < 3; g.fillStyle = hot ? '#ff6a4a' : '#3a4458'; g.strokeStyle = '#10141e'; g.lineWidth = 1.4; g.beginPath(); g.arc(X, Y, 9, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(X, Y, 5.6, 0, TAU); g.fill(); g.stroke(); const a = s.life * .12; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.sin(a) * 4.4, Y - Math.cos(a) * 4.4); g.stroke(); g.fillStyle = '#ffd040'; for (const d of [-1, 1]) { g.beginPath(); g.arc(X + d * 5, Y - 9, 3, 0, TAU); g.fill(); g.stroke(); } return true; }
  return false;
}

/* ---------- 구역 (물 높이: 가득 6줄 · 빠지면 17줄) ---------- */
const FL = 21, HI = 6, LO = 17, vlv = (x, y, need, until) => ({ t: 'valve', x, y, need, span: until - x }), gate = (x, y, y1, open) => ({ t: 'gate', x, y, y1, open }), bld = (x, w, h, k, y = FL) => ({ t: 'bld', x, y, w, h, k }), box = (x, y, c, id) => ({ t: 'chest', x, y, c, ...(id !== undefined ? { id } : {}) });
const street = (w, bs, ens = [], ex = [], p = []) => ({ w, p, e: [...bs, ...ens.map(q => en(...q)), ...ex] });
/** 높은 담: 물을 채워 헤엄쳐 넘는다 */
const wall = (ens = [], ex = []) => ({ w: 28, p: [['rect', 14, 8, 20, FL, '#']], e: [bld(1, 4, 7, 1), vlv(8, FL, 'hi', 21), bld(22, 5, 9, 0), ...ens.map(q => en(...q)), ...ex] });
/** 지하 통로: 물을 빼야 문이 열린다 */
const under = (ens = [], ex = [], ph = 0) => ({ w: 36, p: [['rect', 12, 0, 32, 16, '#'], ['rect', 16, 11, 30, 14, '.'], ['rect', 25, 14, 28, 16, '.']], e: [bld(1, 5, 8, 2), vlv(8, FL, 'lo', 34), vlv(19, FL), gate(14, 16, FL, 'lo'), gate(23, 16, FL, 'lo'), box(17 + ph, 13, ex[0] || 'bits', ex[1]), ...ens.map(q => en(...q))] });
/** 옥상: 물이 가득할 때만 닿는 높은 상자 */
const roofs = (c, ens = []) => ({ w: 34, p: [['rect', 6, 12, 13, FL, '#'], ['rect', 18, 3, 26, 4, '='], ['rect', 21, 8, 24, FL, '#']], e: [vlv(3, FL, 'hi', 25), bld(27, 6, 11, 0), box(21, 2, ...[].concat(c)), food(9, 10), ...ens.map(q => en(...q))] });
const pump = ens => { const v = Q.vault(ens); return { ...v, w: 52, p: v.p.map(([o, a, b, c, d, k]) => [o, a + 6, b, c + 6, d, k]), e: [vlv(2, FL, 'hi', 46), ...v.e.map(e => ({ ...e, x: e.x + 6 }))] }; };
const { slalom, battle, secret, plug } = Q, end = (...a) => { const s = Q.end(...a); return { ...s, e: [...s.e, bld(15, 6, 9, 2)] }; };
const opt = { sea: HI, levels: [HI, LO], city: true, start: [3, 18] };
export const STAGE27 = {
  '2-7': { id: '2-7', name: '물에 잠긴 도시', crystals: 5, areas: {
    main: composeSea('city', 'castle', '가라앉은 큰길', [
      street(26, [bld(5, 6, 9, 0), bld(13, 5, 12, 2), bld(20, 5, 7, 1)], [['windFish', 16, 12]]), under([['gearCrab', 19, 20]], ['bits']), street(18, [bld(3, 5, 8, 1), bld(11, 6, 10, 0)], [['gearCrab', 9, 20]]), wall([['windFish', 24, 13]], [cr(0, 17, 7)]), battle(['windFish', 'windFish'], ['jelly', 'windFish', 'jelly'], ['gearCrab', 'windFish', 'gearCrab']),
      roofs(['crystal', 1], [['windFish', 15, 14]]), under([['gearCrab', 20, 20], ['gearCrab', 28, 20]], ['food'], 5), battle(['gearCrab', 'gearCrab'], ['spitClam', 'gearCrab', 'spitClam']), wall([['windFish', 5, 13]]), street(16, [bld(4, 5, 11, 2), bld(10, 5, 7, 0)], [['windFish', 8, 11]]), end('a2', ['hammer', 'spark', 'bubble'])
    ], opt),
    a2: composeSea('city', 'castle', '펌프 공장', [
      street(18, [bld(5, 5, 8, 1), bld(12, 5, 11, 0)], [['windFish', 12, 12]]), pump(['windFish', 'jelly', 'gearCrab', 'windFish']), under([['gearCrab', 19, 20]], ['crystal', 2], 3), battle(['gearCrab', 'spitClam', 'gearCrab'], ['*gearCrab']), roofs('bits', [['windFish', 15, 14], ['puffer', 29, 12]]), slalom([12, 7, 13], [['windFish', 10, 11], ['jelly', 19, 11]]),
      secret(3), under([['gearCrab', 21, 20]], ['bits']), wall([['windFish', 24, 13]]), end('a3', [])
    ], opt),
    a3: composeSea('city', 'castle', '시계탑 광장', [
      street(18, [bld(6, 7, 13, 2)], [['windFish', 12, 11]]), wall([['windFish', 5, 12], ['sawFish', 24, 12]]), battle(['windFish', 'sawFish', 'windFish'], ['*windFish', 'jelly']), under([['gearCrab', 18, 20], ['gearCrab', 27, 20]], ['food'], 4), battle(['gearCrab', 'gearCrab', 'spitClam'], ['spitClam', '*gearCrab']), roofs(['crystal', 4], [['windFish', 14, 13], ['windFish', 29, 12]]),
      pump(['windFish', 'windFish', 'gearCrab', 'jelly', 'puffer']), under([['gearCrab', 20, 20]], ['bits']), wall([['sawFish', 24, 13]]), battle(['windFish', 'puffer', 'windFish'], ['*sawFish'], ['jelly', 'windFish', 'jelly']), end('boss', ['hammer', 'spark', 'sword', 'bubble', 'fighter'], '째깍째깍… 태엽 소리가 들려요')
    ], opt),
    boss: { ...arena('city', 'shark', 18, 5, { rows: 12, e: [{ t: 'valve', x: 2.5, y: 12, boss: true }, { t: 'valve', x: 24.5, y: 12, boss: true }] }), city: true, levels: [-3, 11.2] }
  } }
};
