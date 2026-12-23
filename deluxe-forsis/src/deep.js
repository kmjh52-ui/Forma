// 빛 없는 심해(2-5): 어둠과 빛 · 앞장서는 등불 물고기 · 톡 치면 켜지는 빛산호 · 보스 초롱 아귀, 그리고 구역
import { body, bulb } from './bossart.js';
import { composeSea, Q, arena, en, food, cr, MORE_ENEMY } from './sea.js';
const TAU = Math.PI * 2, GLOW = 520;

export function deepProps(C) {
  const { W, T, cx, cy, sfx, FX, clamp, overlap } = C, P = () => C.P(); let cv = null;
  const on = q => q.lit > 0, inLight = (x, y, pad = 0) => W.guides.some(q => q.awake && Math.hypot(x - q.x, y - q.y) < 84 + pad) || W.glows.some(q => on(q) && Math.hypot(x - q.x, y - q.y + 14) < 80 + pad);
  /** 길 위에서 주인공과 가장 가까운 곳까지의 길이 */
  const along = (q, x, y) => { let best = [1e9, 0]; for (let i = 1; i < q.pts.length; i++) { const [a, b] = q.pts[i - 1], [c, d] = q.pts[i], L = q.len[i] - q.len[i - 1], u = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / (L * L || 1), 0, 1), D = Math.hypot(x - a - (c - a) * u, y - b - (d - b) * u); if (D < best[0] - .5) best = [D, q.len[i - 1] + u * L]; } return best; };
  const at = (q, s) => { let i = 1; while (i < q.len.length - 1 && s > q.len[i]) i++; const u = clamp((s - q.len[i - 1]) / (q.len[i] - q.len[i - 1] || 1), 0, 1), [a, b] = q.pts[i - 1], [c, d] = q.pts[i]; return [a + (c - a) * u, b + (d - b) * u]; };
  return {
    reset() { W.guides = []; W.glows = []; W.inLight = inLight; },
    add(e, x, y) {
      if (e.t === 'guide') { const pts = [[0, 0], ...e.pts].map(([a, b]) => [x + a * T, y + b * T]), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); W.guides.push({ x, y, s: 0, pts, len, f: 1, awake: false }); }
      else if (e.t === 'glow') W.glows.push({ x, y, lit: 0, always: !!e.always });
      else return false; return true;
    },
    skip() {}, land() {},
    update() {
      const p = P();
      for (const q of W.guides) {   // 늘 주인공보다 조금 앞에서 헤엄친다
        if (!q.awake) { if (Math.hypot(cx(p) - q.x, cy(p) - q.y) < 90) { q.awake = true; sfx.capture(); FX.stars(q.x, q.y, 8, '#ffe98a'); if (!W.gdTold) { W.gdTold = true; C.toast('등불 물고기를 따라가요!', 1800); } } continue; }
        const [D, s0] = along(q, cx(p), cy(p)), end = q.len[q.len.length - 1], goal = D < 150 ? Math.min(end, s0 + 62) : q.s; q.s += clamp(goal - q.s, -2.2, 2.9); const [nx, ny] = at(q, q.s), wob = Math.sin(p.t * .07) * 4; if (Math.abs(nx - q.x) > .3) q.f = Math.sign(nx - q.x); q.x += (nx - q.x) * .3; q.y += (ny + wob - q.y) * .3;
      }
      for (const q of W.glows) {
        if (q.always) { q.lit = 200; continue; } if (q.lit > 0) q.lit--; const box = { x: q.x - 11, y: q.y - 26, w: 22, h: 26 };
        if (overlap(p, box) || W.shots.some(s => s.dmg > 0 && s.life > 0 && overlap(s, box))) { if (q.lit < GLOW - 60) { if (q.lit <= 0) { sfx.capture(); FX.stars(q.x, q.y - 18, 7, '#9affe0'); if (!W.glTold) { W.glTold = true; C.toast('빛산호가 켜졌어요! 잠깐 동안 환해요', 1600); } } q.lit = GLOW; } }
      }
    },
    drawBack(g, x, y, w, h, t) { for (const q of W.glows) if (q.x > x - 40 && q.x < x + w + 40) coral(g, q, t); },
    draw(g, x, w, t) { for (const q of W.guides) if (q.x > x - 40 && q.x < x + w + 40) guide(g, q, t); },
    /** 어둠: 작은 캔버스에 빛구멍을 뚫어 덮는다 */
    drawDark(g, x, y, w, h, t) {
      const d = W.area && W.area.dark; if (!d) return; const p = P(), b = W.boss, w1 = Math.ceil(w) + 4, h1 = Math.ceil(h) + 4; if (!cv) cv = document.createElement('canvas'); if (cv.width < w1 || cv.height < h1) { cv.width = w1 + 40; cv.height = h1 + 40; }
      const c = cv.getContext('2d'), X = Math.floor(x) - 2, Y = Math.floor(y) - 2; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = `rgba(3,5,24,${b && !b.out && !b.dead ? d - .14 : b && b.dead ? .3 : d})`; c.fillRect(0, 0, w1 + 2, h1 + 2); c.globalCompositeOperation = 'destination-out';
      const hole = (a, e, r, k = 1) => { if (a < X - r || a > X + w1 + r || e < Y - r || e > Y + h1 + r) return; const G = c.createRadialGradient(a - X, e - Y, r * .25, a - X, e - Y, r); G.addColorStop(0, `rgba(0,0,0,${k})`); G.addColorStop(.6, `rgba(0,0,0,${k * .7})`); G.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = G; c.fillRect(a - X - r, e - Y - r, r * 2, r * 2); };
      hole(cx(p), cy(p), 58, .95); for (const q of W.guides) hole(q.x, q.y, q.awake ? 104 + Math.sin(t * .08) * 4 : 40); for (const q of W.glows) hole(q.x, q.y - 14, on(q) ? 100 * Math.min(1, q.lit / 50) + 16 : 20 + Math.sin(t * .06 + q.x) * 3, on(q) ? 1 : .7);
      for (const q of W.lights || []) hole(q.x, q.y, q.r, q.k || 1); for (const e of W.enemies) if (e.k === 'glowJelly') hole(cx(e), cy(e), 50 + Math.sin(t * .07 + e.x) * 5, .9); for (const s of W.shots) hole(cx(s), cy(s), 26 + s.w, .8); for (const s of W.eshots) hole(cx(s), cy(s), s.k === 'orbl' ? 40 : 22, .8);
      for (const it of W.items) hole(cx(it), cy(it), 28, .7); for (const k of W.chests || []) if (!k.open) hole(cx(k), cy(k), 26, .6); for (const k of W.doors) hole(k.x + 9, k.y + 14, 66); for (const k of W.signs) hole(k.x + 8, k.y, 60, .8);
      if (b && !b.dead) { if (b.lampX !== undefined) hole(b.lampX, b.lampY, b.out ? 0 : 96); if (b.lureT > 0) hole(b.lx, b.ly, 44); if (b.dizzy > 0 || b.flash > 0) hole(cx(b), cy(b), 90); if (b.warn > 0) hole(cx(b), b.y - 10, 26); }
      g.drawImage(cv, 0, 0, w1, h1, X, Y, w1, h1);
      for (const e of W.enemies) if (e.k === 'gulper' && !(e.trap > 0)) eyes(g, cx(e) + e.face * 4, e.y + 5, 3, e.aim > 0 || e.dash > 0 ? '#ff4a4a' : '#ffe14a', t + e.x); if (b && b.out && !b.dead) { eyes(g, cx(b) + b.face * 10, b.y + 14, 7, b.warn > 0 ? '#ff3a4a' : '#ffd23a', t); if (b.warn > 0) { g.fillStyle = `rgba(255,70,80,${.2 + .14 * Math.sin(t * .6)})`; const y0 = b.y + 8; g.fillRect(b.face > 0 ? cx(b) : T, y0, b.face > 0 ? W.map.pw - T - cx(b) : cx(b) - T, b.h - 16); } }
    }
  };
}
function eyes(g, x, y, r, c, t) { if (t % 170 < 6) return; g.save(); g.shadowColor = c; g.shadowBlur = 8; g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 1.25, y, r * .75, r, s * .25, 0, TAU); g.fill(); } g.shadowBlur = 0; g.fillStyle = '#1a0810'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 1.25, y, r * .2, r * .7, 0, 0, TAU); g.fill(); } g.restore(); }
function guide(g, q, t) {
  const f = q.f, wg = Math.sin(t * .22) * 2.4; g.save(); g.translate(q.x, q.y); g.scale(f, 1); const G = g.createRadialGradient(12, -7, 1, 12, -7, 30); G.addColorStop(0, 'rgba(255,244,170,.9)'); G.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = G; g.fillRect(-18, -37, 60, 60);
  g.strokeStyle = '#6a3a08'; g.lineWidth = 1; g.lineJoin = 'round'; g.fillStyle = '#ffa040'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-14, -6 + wg); g.lineTo(-12, 0); g.lineTo(-14, 6 + wg); g.closePath(); g.fill(); g.stroke(); const b = g.createLinearGradient(0, -7, 0, 7); b.addColorStop(0, '#fff0a0'); b.addColorStop(1, '#ffb84a'); g.fillStyle = b; g.beginPath(); g.ellipse(0, 0, 9, 6.6, 0, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(3, -6); g.quadraticCurveTo(6, -13, 12, -10); g.stroke(); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(12, -7, 3.6, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffa040'; g.beginPath(); g.ellipse(-1, 2, 3.4, 1.8, .4 + wg * .1, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(4.4, -1.4, 2.3, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1a26'; g.beginPath(); g.arc(5.1, -1.2, 1.2, 0, TAU); g.fill(); g.beginPath(); g.arc(6.8, 2, 1.4, .3, 2.4); g.stroke(); if (!q.awake) { g.scale(f, 1); g.fillStyle = '#fff'; g.font = '7px Jua, sans-serif'; g.fillText('z', 9 * f + Math.sin(t * .05) * 2, -14); } g.restore();
}
function coral(g, q, t) {
  const L = q.lit > 0, c = L ? '#7affe0' : '#3a7a8a', c2 = L ? '#e8fff6' : '#5a9aa8'; g.save(); g.translate(q.x, q.y); if (L) { const G = g.createRadialGradient(0, -14, 2, 0, -14, 40); G.addColorStop(0, 'rgba(140,255,225,.6)'); G.addColorStop(1, 'rgba(140,255,225,0)'); g.fillStyle = G; g.fillRect(-40, -54, 80, 80); }
  g.lineCap = 'round'; for (const [a, h, k] of [[-7, 15, -3], [0, 23, 0], [7, 17, 3], [-3, 12, -6], [4, 11, 6]]) { const sw = Math.sin(t * .03 + a) * 1.4; for (const [col, w] of [['#0a2a3a', 5.4], [c, 3.8]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a * .4, 0); g.quadraticCurveTo(a, -h * .5, a + k + sw, -h); g.stroke(); } g.fillStyle = c2; g.strokeStyle = '#0a2a3a'; g.lineWidth = .9; g.beginPath(); g.arc(a + k + sw, -h, 3.2, 0, TAU); g.fill(); g.stroke(); } g.restore();
}
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'gulper') { const o = e.aim > 0 ? 5 : e.dash > 0 ? 6 : 2; g.fillStyle = '#3a3a6a'; g.strokeStyle = '#10102a'; g.lineWidth = 1.1; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, -7); g.quadraticCurveTo(-14, -9 + Math.sin(t * .2) * 3, -21, -5 + Math.sin(t * .2 + 1) * 4); g.quadraticCurveTo(-13, -4, -6, -2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-8, -6); g.quadraticCurveTo(-4, -15, 7, -12); g.lineTo(11, -8 - o * .3); g.lineTo(0, -5); g.lineTo(10, -3 + o); g.quadraticCurveTo(-2, 4 + o * .4, -8, -6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(3 + i * 2.6, -6 - i * .6); g.lineTo(4.2 + i * 2.6, -3); g.lineTo(5.4 + i * 2.6, -6.6 - i * .6); g.fill(); } g.fillStyle = '#ffe14a'; g.beginPath(); g.arc(3, -9.6, 2.2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#10102a'; g.beginPath(); g.arc(3.8, -9.4, 1, 0, TAU); g.fill(); return true; }
  if (e.k === 'glowJelly') { const p = Math.sin(t * .09); const G = g.createRadialGradient(0, -9, 1, 0, -9, 22); G.addColorStop(0, 'rgba(150,255,235,.7)'); G.addColorStop(1, 'rgba(150,255,235,0)'); g.fillStyle = G; g.fillRect(-22, -31, 44, 44); g.lineCap = 'round'; g.strokeStyle = '#a8ffe8'; g.lineWidth = 1.4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 2.6, -7); g.quadraticCurveTo(i * 3 + Math.sin(t * .1 + i) * 3, -2, i * 2.6 - Math.sin(t * .1 + i) * 2, 3); g.stroke(); } g.fillStyle = '#4ad8c8'; g.strokeStyle = '#0a4a4a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8 - p, -6); g.quadraticCurveTo(-8, -17 + p, 0, -17 + p); g.quadraticCurveTo(8, -17 + p, 8 + p, -6); g.quadraticCurveTo(4, -4, 0, -6); g.quadraticCurveTo(-4, -4, -8 - p, -6); g.fill(); g.stroke(); g.fillStyle = '#0a3a3a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 2.8 + 1, -9.4, 1, 1.7, 0, 0, TAU); g.fill(); } return true; }
  return false;
});

/* ---------- 보스: 초롱 아귀. 불빛이 꺼지면 돌진을 피하기 ---------- */
export function anglerBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer } = C, { floor, glide, move, bubbles } = H, P = () => C.P();
  const mouth = b => [cx(b) + b.face * 24, cy(b) + 6];
  const ACTS = [
    { id: 'dark', w: 2, must: b => (b.count || 0) - (b.dk || 0) >= 3, run(b, t) {   // 불을 끄고 돌진, 마지막엔 벽에 쿵
      if (t === 1) { b.out = true; b.dk = b.count || 0; b.n = 0; b.rt = 0; sfx.void(); if (!b.dTold) { b.dTold = true; toast('불이 꺼졌어요! 빛나는 눈을 보고 피해요!', 1800); } } const N = b.phase === 1 ? 2 : 3, r = ++b.rt; b.fast = false;
      if (r === 1) { b.side = b.n % 2 ? 1 : -1; if (b.n === 0) b.side = cx(P()) < W.map.pw / 2 ? 1 : -1; } if (r < 50) { const tx = b.side > 0 ? W.map.pw - 60 : 60; b.x += (tx - cx(b)) * .09; b.y += (clamp(cy(P()), 40, floor() - 26) - cy(b)) * .1; b.vx = b.vy = 0; b.lockFace = true; b.face = -b.side; return; }
      if (r === 50) { b.warn = 34; sfx.guard(); } if (r < 84) { b.vx = b.vy = 0; b.shk = 1; return; } b.shk = 0; if (r === 84) { b.vx = b.face * (b.phase === 1 ? 5.6 : 6.6); sfx.dash(); } b.fast = true; b.vx = b.face * Math.max(4, Math.abs(b.vx)); if (r % 3 === 0) bubbles(cx(b), cy(b), 2);
      if (b.hitWall && r > 88) { b.n++; b.rt = 0; b.vx = 0; b.fast = false; sfx.boom(); Cam.shake(3, 10); if (b.n >= N) { b.out = false; b.dizzy = 170; dropBits(cx(b), cy(b), 2); toast('벽에 쿵! 지금이에요!', 1300); return true; } } } },
    { id: 'orbs', w: 2.6, run(b, t) {   // 빛 방울: 천천히 따라온다
      if (t === 1) b.tele = 26; const n = b.phase === 1 ? 2 : 3; if (t >= 26 && t < 26 + n * 26 && (t - 26) % 26 === 0) { const a = Math.atan2(cy(P()) - b.lampY, cx(P()) - b.lampX); W.eshots.push({ k: 'orbl', home: .035, sp: 1.55, x: b.lampX - 7, y: b.lampY - 7, w: 14, h: 14, vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.5, life: 230, dmg: 9 }); sfx.beam(); } return t > (b.phase === 1 ? 110 : 140); } },
    { id: 'lure', w: 2.2, run(b, t) {   // 가짜 과일 미끼: 다가가면 덥석, 참으면 힘이 빠진다
      if (t === 1) { b.lx = b.lampX; b.ly = b.lampY; b.lureT = 1; b.bait = 0; } const d = Math.sign(W.map.pw / 2 - cx(b)) || 1, gx = cx(b) + d * 74, gy = clamp(cy(b) + 16, 60, floor() - 14); if (!b.bait) { b.lureT = 1; b.lockFace = true; b.face = d; b.lx += (gx - b.lx) * .07; b.ly += (gy - b.ly) * .07; b.vx *= .85; b.vy *= .85;
        if (t > 40 && Math.hypot(cx(P()) - b.lx, cy(P()) - b.ly) < 30) { b.bait = t; b.warn = 16; sfx.guard(); } if (t > 170) { b.lureT = 0; b.dizzy = 90; FX.text(cx(b), b.y - 10, '…안 속네', '#c8d8ff'); return true; } return; }
      const u = t - b.bait; if (u === 16) { b.vx = b.face * 6; b.vy = (b.ly - cy(b)) * .08; b.fast = true; b.lureT = 0; sfx.dash(); } if (u === 34) { b.fast = false; b.vx *= .2; sfx.stone(); } return u > 60; } },
    { id: 'teeth', w: 2.4, run(b, t) {   // 가시 이빨 부채꼴
      if (t === 1) { b.tele = 28; b.warn = 26; } for (const [k, o] of b.phase === 1 ? [[28, 0]] : [[28, 0], [56, .16]]) if (t === k) { const [mx, my] = mouth(b), A = Math.atan2(cy(P()) - my, cx(P()) - mx) + o; for (let i = -2; i <= 2; i++) { const a = A + i * .32; W.eshots.push({ k: 'needle', x: mx - 3, y: my - 3, w: 6, h: 6, vx: Math.cos(a) * 2.5, vy: Math.sin(a) * 2.5, ang: a, life: 150, dmg: 9 }); } sfx.cutter(); b.vx -= b.face * 1.2; } return t > (b.phase === 1 ? 84 : 110); } },
    { id: 'rocks', w: 2.2, run(b, t) {   // 천장을 들이받아 돌을 떨어뜨린다
      if (t === 1) { b.tele = 30; b.warn = 30; b.goal = [cx(P()), 40]; } if (t < 40) return; if (t === 40) { sfx.boom(); Cam.shake(4, 14); b.sy = .84; const n = b.phase === 1 ? 4 : 6; for (let i = 0; i < n; i++) { const x = clamp(cx(P()) + (i - (n - 1) / 2) * 46 + rnd(-10, 10), T * 1.6, W.map.pw - T * 1.6); W.eshots.push({ k: 'icicle', rock: true, x: x - 5, y: Math.max(0, Cam.y) - 6, w: 10, h: 10, vx: 0, vy: 0, g: .07, life: 240, dmg: 11, wait: 14 + i * 11 }); } } if (t === 52) { b.sy = 1; b.goal = null; } return t > 130; } },
    { id: 'school', w: 2.4, p2: true, run(b, t) {   // 작은 아귀 떼: 빈 줄 하나를 찾아 피한다
      if (t === 1) { b.tele = 30; b.warn = 30; sfx.void(); } for (const [k, d] of [[30, 1], [100, -1]]) if (t === k) { const rows = 6, gap = Math.floor(rnd(0, rows - 1)), y0 = 22, dy = (floor() - 30) / rows; for (let i = 0; i < rows; i++) if (i !== gap && i !== gap + 1) W.eshots.push({ k: 'mini', d, x: d > 0 ? T : W.map.pw - T - 14, y: y0 + i * dy, w: 14, h: 12, vx: d * 2.7, vy: 0, life: 170, dmg: 10, wait: 30 }); sfx.slide(); } return t > 210; } }
  ];
  return b => {
    b.cap = 13; if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('초롱 아귀의 불빛이 새빨개졌어요!'); sfx.boom(); }
    const lit = W.eshots; for (const s of lit) if (s.home && s.life > 60) { const a = Math.atan2(cy(P()) - cy(s), cx(P()) - cx(s)); s.vx += clamp(Math.cos(a) * s.sp - s.vx, -s.home, s.home); s.vy += clamp(Math.sin(a) * s.sp - s.vy, -s.home, s.home); }
    for (const s of lit) if (s.k === 'orbl' && W.shots.some(u => u.dmg > 0 && u.life > 0 && C.overlap(u, s))) { s.life = 0; FX.stars(cx(s), cy(s), 6, '#ffe98a'); sfx.break(); dropBits(cx(s), cy(s), 1); }
    if (b.dizzy > 0) { b.dizzy--; b.lockFace = true; b.out = false; b.fast = false; b.lureT = 0; if (b.dizzy === 0) b.lockFace = false; b.vx *= .92; b.vy = b.vy * .92 + .02; }
    else bossBrain(b, ACTS, [48, 28]); if (!b.act) { b.lureT = 0; b.out = false; b.fast = false; }
    if (!(b.dizzy > 0) && !b.fast && !b.out && !(b.act && b.act.id === 'lure')) { const s = Math.sin(b.t * .01); glide(b, b.goal ? b.goal[0] : W.map.pw / 2 + s * W.map.pw * .3, b.goal ? b.goal[1] : 100 + Math.sin(b.t * .021) * 26, .06, b.goal ? 3 : 1.8); }
    b.hitWall = move(b); const la = b.y - 20 + Math.sin(b.t * .05) * 3; b.lampX = b.lureT > 0 ? b.lx : cx(b) + b.face * 34; b.lampY = b.lureT > 0 ? b.ly : la; if (!(b.dizzy > 0)) bossTouch(b, b.fast ? 17 : 10);
  };
}
export function drawAngler(g, b, t, calmFace) {
  const X = b.x + b.w / 2, Y = b.y + b.h / 2, f = b.face || -1, red = b.phase === 2 && !b.calm, down = b.dizzy > 0, ol = '#0a0a22', c = red ? '#6a2a58' : '#34407a', lit = red ? '#b85a80' : '#6a80c8', o = b.calm ? 3 : b.tele > 0 || b.fast ? 13 : down ? 8 : 5, wg = Math.sin(t * (b.fast ? .5 : .12)) * 5;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const LX = b.calm ? X + f * 32 : b.lampX === undefined ? X + f * 34 : b.lampX, LY = b.calm ? b.y - 14 : b.lampY === undefined ? b.y - 20 : b.lampY; for (const [col, w] of [[ol, 4.4], [lit, 2.4]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(X + f * 6, b.y + 4); g.quadraticCurveTo(X + f * 10, Math.min(LY, b.y) - 22, LX, LY - 3); g.stroke(); }
  if (b.calm || !body(g, 'angler', b, t)) { g.save(); g.translate(X, Y); g.scale(f, 1); if (down) g.rotate(.2 + Math.sin(t * .1) * .05);
  g.fillStyle = c; g.strokeStyle = ol; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-24, -4); g.lineTo(-42, -17 + wg); g.quadraticCurveTo(-35, 0, -42, 15 + wg); g.lineTo(-24, 7); g.closePath(); g.fill(); g.stroke(); for (const [a, d] of [[-14, -20], [-4, -23]]) { g.beginPath(); g.moveTo(a - 6, d + 4); g.lineTo(a - 5, d - 9); g.lineTo(a + 6, d + 1); g.closePath(); g.fill(); g.stroke(); }
  const q = g.createRadialGradient(-6, -12, 4, 0, 0, 36); q.addColorStop(0, lit); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.moveTo(26, -8 - o * .3); g.quadraticCurveTo(18, -25, -4, -24); g.quadraticCurveTo(-30, -20, -28, 2); g.quadraticCurveTo(-24, 23, 4, 24 + o * .3); g.quadraticCurveTo(24, 24 + o * .5, 33, 8 + o); g.lineTo(6, 6); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#5a1430'; g.beginPath(); g.moveTo(26, -8 - o * .3); g.lineTo(5, 1); g.lineTo(33, 8 + o); g.quadraticCurveTo(24, 2, 26, -8 - o * .3); g.fill(); g.stroke(); if (!b.calm) { g.fillStyle = '#fffbe8'; g.lineWidth = .8; for (let i = 0; i < 5; i++) { const u = i / 5, a = 8 + u * 18, y0 = 0 - u * (8 + o * .3), y1 = 2 + u * (6 + o); g.beginPath(); g.moveTo(a - 2, y0 + .6); g.lineTo(a + .8, y0 + 6 + u * 2); g.lineTo(a + 3, y0 - .8); g.fill(); g.stroke(); g.beginPath(); g.moveTo(a, y1 - .4); g.lineTo(a + 2.6, y1 - 6 - u * 2); g.lineTo(a + 4.6, y1 + 1); g.fill(); g.stroke(); } }
  g.fillStyle = c; g.strokeStyle = ol; g.lineWidth = 1.4; g.beginPath(); g.ellipse(-9, 9, 8, 4.6, .5 + wg * .05, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(160,220,255,.7)'; for (const [a, d] of [[-20, -4], [-15, 3], [-21, 6], [-10, -16]]) { g.beginPath(); g.arc(a, d, 1.6, 0, TAU); g.fill(); }
  if (b.calm) calmFace(g, 8, -11, 6.4, 4.4, t, 9);
  else if (down) { g.strokeStyle = ol; g.lineWidth = 1.5; g.fillStyle = '#fff'; g.beginPath(); g.arc(9, -13, 6.4, 0, TAU); g.fill(); g.stroke(); g.beginPath(); for (let a = 0; a < 12; a++) g.lineTo(9 + Math.cos(a + t * .2) * a * .45, -13 + Math.sin(a + t * .2) * a * .45); g.stroke(); }
  else { g.fillStyle = '#ffe14a'; g.lineWidth = 1.5; g.beginPath(); g.arc(9, -13, 6.4, 0, TAU); g.fill(); g.stroke(); g.fillStyle = red ? '#c01020' : '#14142a'; g.beginPath(); g.ellipse(11.4, -12.6, 1.8, 4, 0, 0, TAU); g.fill(); g.lineWidth = 3; g.beginPath(); g.moveTo(1, -21); g.lineTo(17, -16); g.stroke(); }
  g.restore();
  }
  if (b.lureT > 0) { const G = g.createRadialGradient(LX, LY, 2, LX, LY, 26); G.addColorStop(0, 'rgba(255,240,150,.7)'); G.addColorStop(1, 'rgba(255,240,150,0)'); g.fillStyle = G; g.fillRect(LX - 26, LY - 26, 52, 52); g.fillStyle = '#ff5a5a'; g.strokeStyle = '#6a1018'; g.lineWidth = 1.2; g.beginPath(); g.arc(LX, LY, 6.4, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#5ac84a'; g.beginPath(); g.ellipse(LX + 3, LY - 8, 3.6, 1.8, -.5, 0, TAU); g.fill(); g.stroke(); }
  else { const off = b.out || down, col = red ? '255,110,110' : '255,236,140'; if (!off) { const G = g.createRadialGradient(LX, LY, 2, LX, LY, 34); G.addColorStop(0, `rgba(${col},.85)`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.fillRect(LX - 34, LY - 34, 68, 68); } g.fillStyle = off ? '#5a6080' : red ? '#ff9a8a' : '#fffbd0'; g.strokeStyle = ol; g.lineWidth = 1.4; g.beginPath(); g.arc(LX, LY, 7, 0, TAU); g.fill(); g.stroke(); bulb(g, LX, LY, off ? 0 : red ? 2 : 1); }
  g.restore();
}
export function drawDeepShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'orbl') { const G = g.createRadialGradient(X, Y, 1, X, Y, 16); G.addColorStop(0, '#fffbe0'); G.addColorStop(.4, 'rgba(255,226,110,.8)'); G.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = G; g.fillRect(X - 16, Y - 16, 32, 32); g.strokeStyle = '#a8700a'; g.lineWidth = 1; g.beginPath(); g.arc(X, Y, 6 + Math.sin(t * .3) * .6, 0, TAU); g.stroke(); return true; }
  if (s.k === 'mini') { g.save(); g.translate(X, Y); g.scale(s.d, 1); if (s.wait > 0) { g.globalAlpha *= .5 + .4 * Math.sin(t * .6); g.fillStyle = '#ff5a5a'; g.beginPath(); g.moveTo(4, -6); g.lineTo(14, 0); g.lineTo(4, 6); g.closePath(); g.fill(); } else { g.fillStyle = '#4a5aa0'; g.strokeStyle = '#0a0a22'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-12, -5 + Math.sin(t * .5) * 2); g.lineTo(-12, 5 + Math.sin(t * .5) * 2); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, 0, 8, 6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffe14a'; g.beginPath(); g.arc(3, -2, 2.2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(3, 2); g.lineTo(5, 5); g.lineTo(7, 1.4); g.fill(); g.fillStyle = '#ffee9a'; g.beginPath(); g.arc(8, -8, 2, 0, TAU); g.fill(); } g.restore(); return true; }
  return false;
}

/* ---------- 구역 ---------- */
const FL = 21, glow = (x, y, always) => ({ t: 'glow', x, y, always }), guideF = (x, y, ...pts) => ({ t: 'guide', x, y, pts: pts.map(([a, b]) => [a - x, b - y]) }), box = (x, y, c, id) => ({ t: 'chest', x, y, c, ...(id !== undefined ? { id } : {}) });
/** 갈림길 굴 ①: 위로 돌아 아래로. 막다른 곳에는 상자 */
const maze1 = (c1, c2, ens = []) => ({ w: 46, p: [['rect', 2, 0, 44, FL, '#'], ['rect', 2, 14, 18, 19, '.'], ['rect', 8, 5, 12, 19, '.'], ['rect', 8, 5, 35, 9, '.'], ['rect', 20, 5, 24, 19, '.'], ['rect', 20, 15, 44, 19, '.']], e: [guideF(3, 16.5, [10, 16.5], [10, 7], [22, 7], [22, 17], [43, 17]), box(16, 18, ...[].concat(c1)), box(33, 8, ...[].concat(c2)), glow(27, 9), ...ens.map(q => en(...q))] });
/** 갈림길 굴 ②: 아래로 돌아 위로 */
const maze2 = (c1, c2, ens = []) => ({ w: 46, p: [['rect', 2, 0, 44, FL, '#'], ['rect', 2, 9, 14, 13, '.'], ['rect', 10, 3, 14, 19, '.'], ['rect', 10, 3, 22, 7, '.'], ['rect', 10, 15, 40, 19, '.'], ['rect', 27, 4, 31, 19, '.'], ['rect', 27, 4, 44, 8, '.']], e: [guideF(3, 11, [12, 11], [12, 17], [29, 17], [29, 6], [43, 6]), box(20, 6, ...[].concat(c1)), box(38, 18, ...[].concat(c2)), glow(34, 19), ...ens.map(q => en(...q))] });
/** 성게밭: 등불을 따라 사이로 */
const mines = (w, ens = [], ex = []) => { const e = [], n = Math.floor((w - 8) / 7), pts = []; for (let i = 0; i < n; i++) { const g0 = [8, 14, 10, 17][i % 4], x = 6 + i * 7; pts.push([x, g0 + .5]); for (let y = 5.5; y < 20; y += 2.6) if (Math.abs(y - g0) > 2.7) e.push(en('urchin', x, y)); } return { w, p: [], e: [guideF(1, 11, ...pts, [w - 1, 12]), ...e, ...ens.map(q => en(...q)), ...ex] }; };
const field = (w, gs, ens = [], ex = [], rocks = []) => ({ w, p: rocks.map(r => ['rect', ...r, '#']), e: [...gs.map(x => glow(x, FL)), ...ens.map(q => en(...q)), ...ex] });
const litVault = ens => { const v = Q.vault(ens); return { ...v, e: [...v.e, glow(9, 20), glow(22, 7), glow(33, 20), glow(37, 14)] }; };
const litBattle = (...w) => { const b = Q.battle(...w); return { ...b, e: [...b.e, glow(5, FL), glow(21, FL)] }; };
const { slalom, plug, secret, flow, end } = Q;
export const STAGE25 = {
  '2-5': { id: '2-5', name: '빛 없는 심해', crystals: 5, areas: {
    main: composeSea('deep', 'cave', '깜깜한 내리막', [
      field(20, [15], [], [{ t: 'sign', x: 3, y: 9, s: '반짝이는 물고기가 길을 알아요', free: true }]), maze1('food', 'bits', [['glowJelly', 22, 12]]), field(26, [6, 14, 22], [['gulper', 11, 12], ['gulper', 19, 15]]), mines(36, [], [cr(0, 20, 19.3)]), litBattle(['glowJelly', 'gulper'], ['gulper', 'blubFish', 'gulper'], ['glowJelly', 'gulper', 'glowJelly']),
      slalom([12, 5, 13], [['glowJelly', 10, 11], ['glowJelly', 19, 11]]), maze2(['crystal', 1], 'food', [['gulper', 20, 17]]), plug(9, [['glowJelly', 11, 13]]), field(18, [5, 13], [['gulper', 9, 10]]), end('a2', ['beam', 'fire', 'bubble'])
    ], { start: [3, 13], dark: .85 }),
    a2: composeSea('deep', 'cave', '숨죽인 골짜기', [
      field(18, [6, 14], [['gulper', 11, 13]]), litVault(['gulper', 'glowJelly', 'gulper', 'urchin']), mines(43, [['glowJelly', 20, 11]]), litBattle(['gulper', 'gulper'], ['glowJelly', 'sawFish', 'glowJelly'], ['*gulper']), maze2('bits', ['crystal', 2], [['glowJelly', 29, 11], ['gulper', 22, 17]]),
      flow(30, 1, 9, [['glowJelly', 12, 12], ['glowJelly', 22, 11]]), secret(3), maze1('food', 'bits', [['gulper', 16, 7], ['glowJelly', 34, 17]]), end('a3', [])
    ], { start: [3, 13], dark: .87 }),
    a3: composeSea('deep', 'cave', '가장 깊은 곳', [
      field(18, [8], [['gulper', 12, 10]]), maze2('food', 'bits', [['gulper', 12, 16], ['glowJelly', 29, 12]]), litBattle(['glowJelly', 'gulper', 'glowJelly'], ['sawFish', 'gulper', 'sawFish'], ['*gulper', 'glowJelly']), mines(50, [['gulper', 24, 12]]), litVault(['gulper', 'gulper', 'glowJelly', 'urchin', 'glowJelly']),
      slalom([5, 13, 6, 13], [['glowJelly', 10, 11], ['glowJelly', 28, 11]], 4), maze1(['crystal', 4], 'food', [['gulper', 28, 7], ['gulper', 36, 17]]), field(20, [6, 15], [['glowJelly', 10, 10], ['gulper', 14, 14]]), litBattle(['gulper', 'glowJelly', 'gulper'], ['*glowJelly'], ['gulper', 'sawFish', 'gulper']), end('boss', ['beam', 'spark', 'sword', 'fire', 'bubble'], '저 불빛은… 진짜일까요?')
    ], { start: [3, 13], dark: .89 }),
    boss: { ...arena('deep', 'angler', 18, 5, { rows: 12, e: [glow(6, 12), glow(22, 12)] }), dark: .91 }
  } }
};
