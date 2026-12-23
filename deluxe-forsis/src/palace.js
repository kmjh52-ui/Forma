// 용궁(2-8): 물살 문(타면 쏘아진다) · 솟는 물기둥(위에 올라선다) · 물 장막 · 보스 용궁 수문장, 그리고 구역
import { newBG } from './scene.js';
import { body } from './bossart.js';
import { composeSea, Q, arena, en, food, cr, MORE_ENEMY } from './sea.js';
const TAU = Math.PI * 2, HS = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const CY = 210, SHUT = 96, WARN = 26;   // 물 장막: 쏟아짐 96 · 멈춤 (끝 26은 예고)

export function palaceProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, clamp, overlap, moveX, moveY } = C, P = () => C.P(), topOf = q => q.top + Math.sin(C.frame() * .12 + q.x) * 1.4;
  const falls = q => (W.pT + q.ph) % CY < SHUT;
  return {
    reset() { W.pils = []; W.rings = []; W.curts = []; W.pavs = []; W.pT = 0; const p = P(); if (p) { p.pil = null; p.ride = 0; } },
    add(e, x, y) {
      if (e.t === 'pil') W.pils.push({ x: x + T / 2, y, top: y, base: (W.map.floor || W.fl) * T, L: (e.w || 2.4) * T / 2, alt: e.alt || 0, ph: e.ph || 0 });
      else if (e.t === 'ring') W.rings.push({ x: x + T / 2, y: y + T / 2, dx: e.dx || 0, dy: e.dy || 0, n: e.n || 34, cool: 0, hot: 0 });
      else if (e.t === 'curt') W.curts.push({ x: x + T / 2, y, y1: e.y1 * T, ph: e.ph || 0, o: 0 });
      else if (e.t === 'pav') W.pavs.push({ x, y, w: e.w * T, h: e.h * T });
      else return false; return true;
    },
    skip() {},
    land(o, pb, drop) {
      const was = o.pil; o.pil = null; if (o !== P() || o.on || o.vy < 0 || drop) return;
      for (const q of W.pils) { const t = topOf(q); if (Math.abs(cx(o) - q.x) < q.L + 2 && pb <= t + (was === q ? 9 : 6) && o.y + o.h >= t - (was === q ? 7 : 0)) { o.y = t - o.h; o.vy = 0; o.on = true; o.ground = 2; o.pil = q; return; } }
    },
    update() {
      const p = P(); W.pT++;
      for (const q of W.pils) {   // 물기둥: 닿으면 위로 밀어 올린다
        if (q.alt) { const lo = (W.pT + q.ph) % 260 > 160; q.top += ((lo ? q.y + q.alt * T : q.y) - q.top) * .06; } const near = Math.abs(cx(p) - q.x) < q.L, t = topOf(q);
        if (near && p.pil !== q && p.y + p.h > t + 4 && p.y < q.base && !(p.ride > 0) && p.state !== 'hurt') { if (!(q.in > 0) && p.vy > -2) sfx.puff(); q.in = 12; p.vy = Math.max(-4.8, Math.min(p.vy, -1) - .9); p.leap = 10; p.springT = 8; p.airJ = 1; if (C.frame() % 4 === 0) FX.add({ x: cx(p) + (HS(C.frame()) - .5) * 20, y: p.y + p.h, vx: 0, vy: 1.4, life: 20, max: 20, r: 2.2, k: 'puff', c: 'rgba(230,250,255,.85)' }); } else if (q.in > 0) q.in--;
      }
      for (const q of W.rings) {   // 물살 문: 화살 쪽으로 휙!
        if (q.cool > 0) q.cool--; if (q.hot > 0) q.hot--; if (q.cool > 0 || p.state === 'hurt' || Math.hypot(cx(p) - q.x, cy(p) - q.y) > 21) continue; q.cool = 60; q.hot = 24; p.ride = q.n; p.rd = q; p.state = 'normal'; p.vx = p.vy = 0; p.on = false; p.pil = null; if (q.dx) p.x = clamp(p.x, q.x - 12, q.x + 4); sfx.dash(); sfx.splash ? sfx.splash() : sfx.puff(); FX.stars(q.x, q.y, 9, '#ffe066'); if (!W.rTold) { W.rTold = true; C.toast('물살 문! 타면 휙 날아가요!', 1500); }
      }
      if (p.ride > 0) {
        const q = p.rd; p.ride--; p.inv = Math.max(p.inv || 0, 3); if (q.dx) p.face = q.dx; const a = 6.4 * Math.min(1, p.ride / 10 + .25), sx = p.vx, sy = p.vy;
        for (let i = 0; i < 2; i++) for (const [ox, oy] of [[0, 2], [p.w, 2], [0, p.h - 2], [p.w, p.h - 2]]) { const tx = Math.floor((p.x + ox + q.dx * 9) / T), ty = Math.floor((p.y + oy + q.dy * 9) / T); if (W.map.get(tx, ty) === 4) { W.map.set(tx, ty, 0); C.repaint(tx, ty); FX.stars(tx * T + 8, ty * T + 8, 4, '#ffe066'); sfx.break(); Cam.shake(2, 6); } }
        p.vx = q.dx * a; p.vy = q.dy * a; if (q.dx) { p.y += clamp(q.y - cy(p), -2.4, 2.4); moveX(W.map, p); } else { p.x += clamp(q.x - cx(p), -2.4, 2.4); moveY(W.map, p); } if (q.dx ? p.wall : (p.on && q.dy > 0)) p.ride = 0; p.vx = q.dx ? q.dx * 1.6 : sx * .3; p.vy = q.dy ? q.dy * 2 : 0; p.on = false;
        for (const e of W.enemies) if (!e.dead && overlap(p, e)) C.damageEnemy(e, 24, q.dx || Math.sign(cx(e) - cx(p)) || 1); if (C.frame() % 2 === 0) FX.add({ x: cx(p) - q.dx * 10, y: cy(p) - q.dy * 10, vx: -q.dx * 1.5, vy: -q.dy * 1.5, life: 24, max: 24, k: 'line', c: 'rgba(240,255,255,.9)' });
      }
      for (const q of W.curts) { const on = falls(q), f = (W.pT + q.ph) % CY; q.o += ((on ? 1 : 0) - q.o) * .22; q.warn = f > CY - WARN; const d = Math.sign(cx(p) - q.x) || -p.face; if (on && Math.abs(cx(p) - q.x) < 20 && p.y + p.h > q.y && p.y < q.y1) { if (Math.abs(p.vx) > .5 && C.frame() % 10 === 0) sfx.puff(); p.x = q.x + d * 20 - p.w / 2; p.vx = d * 2.2; p.ride = 0; } }
    },
    drawBack(g, x, y, w, h, t) {
      if (!W.area || !W.area.palace) return; const f = (W.map.floor || 12) * T;
      if (!newBG()) for (const wet of [0, 1]) { const y0 = wet ? Math.max(y, W.sea) : y - 2, y1 = wet ? y + h + 2 : Math.min(y + h + 2, W.sea); if (y1 <= y0) continue; g.save(); g.beginPath(); g.rect(x - 2, y0, w + 4, y1 - y0); g.clip();
        for (let L = 0; L < 2; L++) { const k = L ? .42 : .22, ox = x * (1 - k), st = L ? 150 : 110, n0 = Math.floor((x - ox) / st) - 1; for (let i = n0; i < n0 + w / st + 3; i++) farPav(g, i * st + ox + HS(i, L) * 40, f, (L ? 84 : 60) + HS(i, L + 3) * 26, L ? 2 + HS(i, 9 + L) * 2 | 0 : 3, wet ? L ? ['rgba(150,60,80,.5)', 'rgba(24,96,110,.6)', 'rgba(240,200,110,.5)'] : ['rgba(90,70,120,.35)', 'rgba(30,86,120,.42)', 'rgba(220,200,140,.25)'] : L ? ['#c06a6a', '#3a8a92', '#f0cc78'] : ['#b48aa8', '#7ab0bc', '#e8d4a8']); } g.restore(); }
      for (const q of W.pavs) if (q.x < x + w + 40 && q.x + q.w > x - 40) pavilion(g, q, t);
    },
    draw(g, x, w, t) {
      for (const q of W.rings) if (q.x > x - 40 && q.x < x + w + 40) ring(g, q, t, 0);
      for (const q of W.curts) if (q.x > x - 40 && q.x < x + w + 40) { g.fillStyle = '#e8b83a'; g.strokeStyle = '#5a3408'; g.lineWidth = 1.3; g.beginPath(); g.roundRect(q.x - 15, q.y - 3, 30, 8, 3); g.fill(); g.stroke(); const L = (q.y1 - q.y) * Math.min(1, q.o * 1.2); if (q.o > .05) { const G = g.createLinearGradient(q.x - 12, 0, q.x + 12, 0); G.addColorStop(0, 'rgba(120,220,255,.8)'); G.addColorStop(.5, '#ffffff'); G.addColorStop(1, 'rgba(120,220,255,.8)'); g.globalAlpha = Math.min(1, q.o * 1.3); g.fillStyle = G; g.fillRect(q.x - 11, q.y + 5, 22, L - 5); g.strokeStyle = 'rgba(40,130,190,.75)'; for (let i = 0; i < 4; i++) { const u = (t * 5 + i * 41) % Math.max(20, L); g.beginPath(); g.moveTo(q.x - 7 + i * 5, q.y + u); g.lineTo(q.x - 7 + i * 5, q.y + Math.min(L, u + 20)); g.stroke(); } for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(q.x - 12 + i * 8, q.y + L - 2 + Math.sin(t * .5 + i) * 2, 5, 0, TAU); g.fill(); } g.globalAlpha = 1; } else if (q.warn) { g.fillStyle = 'rgba(160,235,255,.95)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(q.x - 8 + i * 3.4, q.y + 8 + (t * 3 + i * 17) % 40, 1.8, 0, TAU); g.fill(); } } }
    },
    drawFront(g, x, w, t) {
      for (const q of W.pils) if (q.x > x - 60 && q.x < x + w + 60) column(g, q, topOf(q), t);
      for (const q of W.rings) if (q.x > x - 40 && q.x < x + w + 40) ring(g, q, t, 1);
    }
  };
}
function column(g, q, top, t) {
  const L = q.L, H = q.base - top; g.save(); const G = g.createLinearGradient(q.x - L, 0, q.x + L, 0); G.addColorStop(0, 'rgba(90,200,250,.75)'); G.addColorStop(.35, 'rgba(225,250,255,.7)'); G.addColorStop(.7, 'rgba(120,215,250,.55)'); G.addColorStop(1, 'rgba(60,160,230,.78)'); g.fillStyle = G; g.strokeStyle = 'rgba(24,96,160,.9)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(q.x - L - 4, q.base); for (let i = 1; i <= 8; i++) g.lineTo(q.x - L + 3 + Math.sin(t * .3 + i * 1.7) * 1.6, q.base - H * i / 8); g.lineTo(q.x + L - 3, top); for (let i = 7; i >= 0; i--) g.lineTo(q.x + L - 3 + Math.sin(t * .3 + i * 1.7 + 2) * 1.6 + (i ? 0 : 7), q.base - H * i / 8); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const u = (t * 4.4 + i * 57) % (H + 20), X = q.x + (HS(i, 3) - .5) * L * 1.3; if (u > H - 8) continue; g.beginPath(); g.moveTo(X, q.base - u); g.lineTo(X, Math.max(top + 6, q.base - u - 16)); g.stroke(); } g.fillStyle = '#ffffff'; g.strokeStyle = 'rgba(24,96,160,.8)'; g.lineWidth = 1.2; g.beginPath(); for (let i = -3; i <= 3; i++) { const X = q.x + i * L / 2.8, r = 6 + Math.sin(t * .25 + i * 2) * 1.2; g.moveTo(X + r, top + 5); g.arc(X, top + 5, r, 0, TAU); } g.stroke(); g.fill(); g.restore();
}
/** 금빛 물살 문. half 0 = 뒤쪽 고리, 1 = 앞쪽 고리 */
function ring(g, q, t, half) {
  const a = Math.atan2(q.dy, q.dx), k = 1 + (q.hot > 0 ? .2 * Math.sin(q.hot * .5) : 0); g.save(); g.translate(q.x, q.y); g.rotate(a); g.scale(k, k); if (!half) { g.fillStyle = 'rgba(150,235,255,.5)'; g.beginPath(); g.ellipse(0, 0, 8, 20, 0, 0, TAU); g.fill(); for (let i = 0; i < 3; i++) { const u = ((t * .03 + i / 3) % 1), X = -14 + u * 52; g.globalAlpha = Math.sin(u * Math.PI); g.fillStyle = '#ffe066'; g.strokeStyle = '#7a4a08'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, -7); g.lineTo(X + 8, 0); g.lineTo(X, 7); g.lineTo(X + 3, 0); g.closePath(); g.fill(); g.stroke(); } g.globalAlpha = 1; }
  const [s, e] = half ? [-Math.PI / 2, Math.PI / 2] : [Math.PI / 2, Math.PI * 1.5]; for (const [c, w] of [['#5a3408', 7], ['#ffc83a', 4.4], ['#fff4b0', 1.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, 10, 23, 0, s, e); g.stroke(); } if (half) for (const y of [-23, 23]) { g.fillStyle = '#ff5a6a'; g.strokeStyle = '#5a3408'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, y, 4, 0, TAU); g.fill(); g.stroke(); } g.restore();
}
function roof(g, x, y, w, h) { g.beginPath(); g.moveTo(x - w * .5 - 12, y - 5); g.quadraticCurveTo(x - w * .3, y - 2, x - w * .2, y - h); g.lineTo(x + w * .2, y - h); g.quadraticCurveTo(x + w * .3, y - 2, x + w * .5 + 12, y - 5); g.quadraticCurveTo(x + w * .4, y + 4, x, y + 4); g.quadraticCurveTo(x - w * .4, y + 4, x - w * .5 - 12, y - 5); g.closePath(); }
function farPav(g, x, f, w, n, c) { let y = f; for (let i = 0; i < n; i++) { const W2 = w * (1 - i * .2), h = 40 - i * 4; g.fillStyle = c[0]; for (let a = 0; a < 4; a++) g.fillRect(x - W2 * .4 + a * W2 * .8 / 3 - 2.5, y - h, 5, h); g.fillStyle = c[2]; g.fillRect(x - W2 * .42, y - h, W2 * .84, 4); g.fillStyle = c[1]; roof(g, x, y - h, W2, 17); g.fill(); y -= h + 12; } g.fillStyle = c[2]; g.beginPath(); g.arc(x, y - 6, 4, 0, TAU); g.fill(); }
function pavilion(g, q, t) {
  const X = q.x + q.w / 2, y = q.y, h = q.h; g.save(); g.lineWidth = 1.5; g.lineJoin = 'round'; g.strokeStyle = '#2a1420'; g.fillStyle = '#d8d0c0'; g.fillRect(q.x - 4, y - 7, q.w + 8, 7); g.strokeRect(q.x - 4, y - 7, q.w + 8, 7); g.fillStyle = 'rgba(70,30,50,.5)'; g.fillRect(q.x + 4, y - h, q.w - 8, h - 7);
  const n = Math.max(2, Math.round(q.w / 34)); for (let i = 0; i <= n; i++) { const x = q.x + 5 + i * (q.w - 10) / n; g.fillStyle = '#d84a4a'; g.fillRect(x - 4, y - h, 8, h - 7); g.strokeRect(x - 4, y - h, 8, h - 7); g.fillStyle = '#ffd04a'; g.fillRect(x - 5, y - h + 6, 10, 4); g.strokeRect(x - 5, y - h + 6, 10, 4); }
  g.fillStyle = '#2a9a8a'; roof(g, X, y - h, q.w, 26); g.fill(); g.stroke(); g.strokeStyle = 'rgba(190,255,230,.5)'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(X + i * q.w * .055, y - h - 24); g.quadraticCurveTo(X + i * q.w * .08, y - h - 8, X + i * q.w * .14, y - h + 2); g.stroke(); } g.strokeStyle = '#2a1420'; g.fillStyle = '#ffd04a'; g.fillRect(X - q.w * .22, y - h - 29, q.w * .44, 5); g.strokeRect(X - q.w * .22, y - h - 29, q.w * .44, 5); g.beginPath(); g.arc(X, y - h - 33, 5, 0, TAU); g.fill(); g.stroke();
  for (let i = 0; i < n; i++) { const x = q.x + 5 + (i + .5) * (q.w - 10) / n, sw = Math.sin(t * .04 + i) * 2; g.beginPath(); g.moveTo(x, y - h + 4); g.lineTo(x + sw, y - h + 13); g.stroke(); g.fillStyle = 'rgba(255,220,120,.25)'; g.beginPath(); g.arc(x + sw, y - h + 20, 15, 0, TAU); g.fill(); g.fillStyle = '#ffb03a'; g.beginPath(); g.ellipse(x + sw, y - h + 20, 7, 8, 0, 0, TAU); g.fill(); g.stroke(); } g.restore();
}
function trident(g, len, c = '#ffd04a') { g.lineCap = 'round'; for (const [k, w] of [['#3a2408', 5], ['#b8743a', 2.8]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(-len * .5, 0); g.lineTo(len * .5 - 8, 0); g.stroke(); } g.fillStyle = c; g.strokeStyle = '#3a2408'; g.lineWidth = 1.2; const X = len * .5; g.beginPath(); g.moveTo(X - 10, -7); g.lineTo(X + 2, -8); g.lineTo(X - 5, -4); g.lineTo(X - 5, -2); g.lineTo(X + 7, 0); g.lineTo(X - 5, 2); g.lineTo(X - 5, 4); g.lineTo(X + 2, 8); g.lineTo(X - 10, 7); g.closePath(); g.fill(); g.stroke(); }
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'spearFish') { const wg = Math.sin(t * .24) * 3, th = e.dash > 0 ? 7 : e.aim > 0 ? -4 + Math.sin(t * 2) : 0; g.save(); g.translate(0, -6); g.strokeStyle = '#5a1a10'; g.lineWidth = 1.2; g.lineJoin = 'round'; g.fillStyle = '#ffc09a'; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-13, -10 + wg, -18, -7 + wg); g.quadraticCurveTo(-14, 0, -18, 8 + wg); g.quadraticCurveTo(-12, 9 + wg, -6, 2); g.fill(); g.stroke(); const G = g.createLinearGradient(0, -8, 0, 8); G.addColorStop(0, '#ff7a3a'); G.addColorStop(1, '#ffe0a0'); g.fillStyle = G; g.beginPath(); g.ellipse(0, 0, 9.5, 8, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#3a6ab0'; g.beginPath(); g.moveTo(-7, -5); g.quadraticCurveTo(0, -15, 8, -5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd04a'; g.beginPath(); g.arc(0, -11, 2.2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(4.6, -1.4, 2.6, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1a26'; g.beginPath(); g.arc(5.3, -1.4, 1.2, 0, TAU); g.fill(); g.translate(6 + th, 5); trident(g, 28); g.restore(); return true; }
  if (e.k === 'drumSnail') { const bt = e.t % 170 > 140 ? Math.abs(Math.sin(t * .5)) * 4 : 0; g.strokeStyle = '#3a1a2a'; g.lineWidth = 1.2; g.lineJoin = 'round'; g.fillStyle = '#ffd8b8'; g.beginPath(); g.ellipse(1, -3, 11, 3.6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#d84a4a'; g.beginPath(); g.roundRect(-9, -17, 14, 14, 3); g.fill(); g.stroke(); g.fillStyle = '#fff4d8'; g.beginPath(); g.ellipse(-2, -17, 7.6, 2.8, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffd04a'; for (const x of [-7, -2, 3]) { g.beginPath(); g.arc(x, -12, 1.2, 0, TAU); g.fill(); } g.fillStyle = '#ffd8b8'; g.beginPath(); g.ellipse(9, -9, 4.6, 6, 0, 0, TAU); g.fill(); g.stroke(); for (const s of [0, 4]) { g.beginPath(); g.moveTo(8 + s, -14); g.lineTo(8 + s, -19); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(8 + s, -20, 2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1a26'; g.beginPath(); g.arc(8.7 + s, -20, .9, 0, TAU); g.fill(); } g.strokeStyle = '#7a4a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(7, -10); g.lineTo(0, -23 + bt); g.stroke(); g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(0, -23 + bt, 2.2, 0, TAU); g.fill(); return true; }
  return false;
});

/* ---------- 보스: 용궁 수문장. 앞은 방패, 약점은 등 ---------- */
export function guardBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast } = C, { floor, bubbles, tent } = H, P = () => C.P(), side = b => Math.sign(cx(P()) - cx(b)) || 1;
  const wave = (b, d, sp) => W.eshots.push({ k: 'wavel', x: cx(b) + d * 24 - 9, y: floor() - 26, w: 18, h: 26, vx: d * sp, vy: 0, life: 200, dmg: 11 });
  const ACTS = [
    { id: 'thrust', w: 2.6, run(b, t) {   // 창 찌르기: 그어진 줄로 쭉
      const N = b.phase === 1 ? 2 : 3, u = (t - 1) % 46; if (t > N * 46) return true; if (u === 0) { if (t === 1 || b.phase === 2) b.face = side(b); b.warn = 26; const x = cx(b), y = clamp(cy(P()), b.y - 24, floor() - 10), d = b.face, L = 190, x0 = clamp(d > 0 ? x + 14 : x - 14 - L, T, W.map.pw - T); W.eshots.push({ k: 'tent', spear: true, side: d, stay: true, x: x0, y: y - 7, w: Math.min(L, d > 0 ? W.map.pw - T - x0 : x - 14 - x0), h: 14, vx: 0, vy: 0, wait: 28, life: 16, life0: 16, dmg: 12, onFire: () => { sfx.slide(); b.poke = 14; } }); } } },
    { id: 'charge', w: 2.2, run(b, t) {   // 방패 돌진: 벽에 쿵 → 어질어질
      if (t === 1) { b.face = side(b); b.warn = 36; sfx.guard(); } if (t < 38) { b.x -= b.face * .3; return; } b.fast = true; b.x += b.face * (b.phase === 1 ? 4.4 : 5.4); if (t % 3 === 0) bubbles(cx(b) - b.face * 26, floor() - 8, 2); if (b.x <= T + 2 || b.x + b.w >= W.map.pw - T - 2) { b.fast = false; Cam.shake(4, 14); sfx.boom(); b.dizzy = 74; b.face *= -1; dropBits(cx(b), b.y, 2); return true; } } },
    { id: 'jets', w: 2.2, run(b, t) {   // 창으로 땅 치기: 물기둥이 줄지어 다가온다
      if (t === 1) { b.tele = 26; b.warn = 26; b.jd = side(b); b.face = b.jd; } const n = b.phase === 1 ? 6 : 8; if (t >= 26 && t < 26 + n * 11 && (t - 26) % 11 === 0) { const i = (t - 26) / 11; for (const d of b.phase === 2 ? [-1, 1] : [b.jd]) { const x = cx(b) + d * (46 + i * 42); if (x > T + 8 && x < W.map.pw - T - 8) tent(x, 28, { jet: true, x: x - 11, w: 22, h: 118, y: floor() - 118, life: 32, life0: 32, dmg: 11, onFire: () => sfx.puff() }); } } return t > 40 + n * 11; } },
    { id: 'disc', w: 2.2, run(b, t) {   // 방패 던지기: 돌아올 때까지 앞이 비어 있다
      if (t === 1) { b.face = side(b); b.tele = 28; b.warn = 26; } if (t === 28) { b.noShd = true; const a = Math.atan2(cy(P()) - cy(b), cx(P()) - cx(b)); b.sh = { k: 'shd', x: cx(b) - 15, y: cy(b) - 15, w: 30, h: 30, vx: Math.cos(a) * 4.6, vy: Math.sin(a) * 4.6, life: 400, dmg: 12, a: 0 }; W.eshots.push(b.sh); sfx.cutter(); if (!b.dTold) { b.dTold = true; toast('방패를 던졌어요! 지금은 앞도 비었어요!', 1700); } } if (t <= 28) return; const s = b.sh; s.a++; const back = s.a > 54, D = Math.atan2(cy(b) - cy(s), cx(b) - cx(s)); if (back) { s.vx += (Math.cos(D) * 4.2 - s.vx) * .06; s.vy += (Math.sin(D) * 4.2 - s.vy) * .06; } if (s.y < 10 || s.y + 30 > floor()) { s.vy *= -1; s.y = clamp(s.y, 10, floor() - 30); } if (s.x < T || s.x + 30 > W.map.pw - T) { s.vx *= -1; s.x = clamp(s.x, T, W.map.pw - T - 30); } s.life = 100; if ((back && Math.hypot(cx(b) - cx(s), cy(b) - cy(s)) < 24) || t > 260) { s.life = 0; b.noShd = false; sfx.guard(); FX.stars(cx(b) + b.face * 20, cy(b), 5, '#ffe066'); return true; } } },
    { id: 'stomp', w: 2.2, run(b, t) {   // 뛰어올라 쿵: 양쪽으로 물결
      if (t === 1) { b.tele = 22; b.warn = 22; b.hops = b.phase === 1 ? 1 : 2; b.vy = 0; b.air = false; } if (t < 24) return; if (!b.air) { if (b.hops-- <= 0) { return true; } b.air = true; b.vy = -5.6; b.gx = clamp(cx(P()), T + 40, W.map.pw - T - 40); b.face = side(b); sfx.jump(); } b.vy += .17; b.y += b.vy; b.x += clamp((b.gx - cx(b)) * .05, -3, 3); if (b.y + b.h >= floor()) { b.y = floor() - b.h; b.air = false; Cam.shake(5, 14); sfx.boom(); bubbles(cx(b), floor() - 4, 10); for (const d of [-1, 1]) wave(b, d, b.phase === 1 ? 2.6 : 3.2); b.sy = .8; } } },
    { id: 'rain', w: 2.4, p2: true, run(b, t) {   // 창비: 그림자 자리에 창이 떨어진다
      if (t === 1) { b.tele = 30; b.warn = 30; } if (t >= 30 && t < 150 && t % 15 === 0) { const x = t % 45 === 0 ? cx(P()) : rnd(30, W.map.pw - 40); W.eshots.push({ k: 'icicle', tri: true, x: clamp(x, 24, W.map.pw - 34) - 5, y: 0, w: 10, h: 30, vx: 0, vy: 0, g: .12, life: 220, dmg: 11, wait: 26 }); } return t > 190; } }
  ];
  return b => {
    b.cap = 13; b.guardF = !b.noShd; b.lockFace = true; if (b.h0 === undefined) { b.h0 = b.hp; b.fl = { x0: T, x1: W.map.pw - T, y0: 14, y1: 78, dx: 0, dy: 0 }; W.flows.push(b.fl); } if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('수문장이 자세를 고쳐 잡았어요!'); }
    if (b.t === 100) toast('위쪽 물살을 타고 등 뒤로 돌아가요!', 2200); if (b.poke > 0) b.poke--; const p = P(), inF = cy(p) < b.fl.y1; if (!inF || !b.fl.dx) b.fl.dx = cx(p) < cx(b) ? 1.3 : -1.3;
    for (const s of W.eshots) if (s.k === 'wavel' && (s.x < T - 4 || s.x + s.w > W.map.pw - T + 4)) s.life = 0;
    if (b.dizzy > 0) { b.dizzy--; b.fast = false; b.noShd = false; b.y += Math.min(4, floor() - b.h - b.y); return bossTouch(b, 5); }
    if (b.h0 - b.hp > 84) { b.h0 = b.hp; b.act = null; b.fast = false; b.noShd = false; if (b.sh) b.sh.life = 0; b.dizzy = 110; b.air = false; b.idle = 40; toast('털썩! 방패를 놓쳤어요!', 1200); sfx.stone(); return; }
    bossBrain(b, ACTS, [54, 34]); b.lockFace = true; if (!b.act) { b.fast = false; b.y += Math.min(4, floor() - b.h - b.y); const s = side(b); if (s !== b.face) { b.turnT = (b.turnT || 0) + 1; if (b.turnT > (b.phase === 1 ? 76 : 52)) { b.face = s; b.turnT = 0; sfx.puff(); } } else { b.turnT = 0; if (Math.abs(cx(p) - cx(b)) > 70) b.x += b.face * .7; } }
    b.x = clamp(b.x, T + 2, W.map.pw - T - 2 - b.w); bossTouch(b, b.fast ? 15 : 9);
  };
}
export function drawGuard(g, b, t, calmFace) {
  const X = b.x + b.w / 2, Y = b.y + b.h, f = b.face || -1, mad = b.phase === 2 && !b.calm, down = b.dizzy > 0, ol = '#1a2a20', br = Math.sin(t * .07) * 1.2, wk = b.calm ? 0 : Math.sin(t * .16) * (b.fast ? 5 : 2), skin = '#8ad08a', dk = '#3a7a5a';
  if (b.fl && b.fl.dx) { const d = Math.sign(b.fl.dx), w = b.fl.x1 - b.fl.x0; g.fillStyle = 'rgba(235,252,255,.12)'; g.fillRect(b.fl.x0, b.fl.y0, w, b.fl.y1 - b.fl.y0); for (let i = 0; i < 7; i++) { const u = (t * .006 + i / 7) % 1, x = d > 0 ? b.fl.x0 + u * w : b.fl.x1 - u * w; g.globalAlpha = Math.sin(u * Math.PI) * .8; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - d * 8, 37); g.lineTo(x + d * 5, 46); g.lineTo(x - d * 8, 55); g.lineTo(x - d * 3, 46); g.closePath(); g.fill(); } g.globalAlpha = 1; }
  if (!b.calm && body(g, 'guard', b, t)) { if (!b.calm && !down && b.turnT > 0 && b.face) { g.strokeStyle = '#ffe066'; g.lineWidth = 2.2; g.beginPath(); g.arc(X, b.y - 12, 6, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, b.turnT / (b.phase === 1 ? 76 : 52))); g.stroke(); } return; }
  g.save(); g.translate(X, Y); if (b.calm) g.scale(.86, .86); g.scale(f, 1); g.lineJoin = 'round'; g.lineCap = 'round'; if (down) { g.translate(0, 3); g.rotate(-.12 + Math.sin(t * .1) * .04); } g.strokeStyle = ol; g.lineWidth = 1.8;
  for (const s of [-1, 1]) { g.fillStyle = skin; g.beginPath(); g.ellipse(s * 11 + s * wk * .4, -5 - Math.max(0, s * wk * .5), 9, 6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffd04a'; g.beginPath(); g.ellipse(s * 11 + s * wk * .4, -9 - Math.max(0, s * wk * .5), 8, 3, 0, 0, TAU); g.fill(); g.stroke(); }
  g.save(); g.translate(-8, -30 + br); const S = g.createRadialGradient(-6, -8, 4, 0, 0, 30); S.addColorStop(0, mad ? '#c86a8a' : '#4ab08a'); S.addColorStop(1, mad ? '#6a2a4a' : '#1e5a4a'); g.fillStyle = S; g.beginPath(); g.ellipse(0, 0, 21, 25, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = 'rgba(10,40,30,.55)'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5; g.moveTo(Math.cos(a) * 9 - 3, Math.sin(a) * 11); g.lineTo(Math.cos(a) * 20, Math.sin(a) * 24); g.moveTo(Math.cos(a) * 9 - 3, Math.sin(a) * 11); g.lineTo(Math.cos(a + TAU / 6) * 9 - 3, Math.sin(a + TAU / 6) * 11); } g.stroke(); g.strokeStyle = ol; g.lineWidth = 1.6;
  if (!b.calm) { const gl = .35 + .25 * Math.sin(t * .15); g.fillStyle = `rgba(255,120,120,${gl})`; g.beginPath(); g.arc(-13, 0, 13, 0, TAU); g.fill(); } g.fillStyle = b.calm ? '#5ad0ff' : '#ff5a6a'; g.beginPath(); g.moveTo(-13, -8); g.lineTo(-6, 0); g.lineTo(-13, 8); g.lineTo(-20, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(-13, -5); g.lineTo(-10, -1); g.lineTo(-15, 0); g.fill(); g.restore();
  g.fillStyle = '#f0dca0'; g.beginPath(); g.ellipse(5, -26 + br, 14, 18, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = 'rgba(120,90,40,.6)'; for (const y of [-34, -26, -18]) { g.beginPath(); g.moveTo(-6, y + br); g.lineTo(17, y + br); g.stroke(); } g.strokeStyle = ol; g.fillStyle = '#d84a4a'; g.fillRect(-8, -17 + br, 26, 6); g.strokeRect(-8, -17 + br, 26, 6); g.fillStyle = '#ffd04a'; g.beginPath(); g.arc(6, -14 + br, 5, 0, TAU); g.fill(); g.stroke();
  const up = b.act && ['jets', 'rain'].includes(b.act.id) && b.tele > 0 ? -16 : 0; g.save(); g.translate(14 + (b.poke > 0 ? 18 : b.warn > 0 && b.act && b.act.id === 'thrust' ? -10 : 0), -26 + br + up); if (up || b.calm) g.rotate(-Math.PI / 2); else g.rotate(-.12); trident(g, 76); g.restore(); g.fillStyle = skin; g.beginPath(); g.arc(12 + (b.poke > 0 ? 12 : 0), -26 + br + up, 5.6, 0, TAU); g.fill(); g.stroke();
  g.save(); g.translate(8, -54 + br); g.fillStyle = skin; g.beginPath(); g.ellipse(2, 2, 13, 11.5, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = dk; g.beginPath(); g.moveTo(14, 1); g.quadraticCurveTo(19, 4, 14, 8); g.quadraticCurveTo(9, 8, 8, 5); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(10, 8); g.quadraticCurveTo(16, 12, 14, 21 + Math.sin(t * .1) * 1.5); g.quadraticCurveTo(7, 19, 2, 11); g.closePath(); g.fill(); g.stroke();
  if (b.calm) calmFace(g, 5, 1, 5, 3.4, t, 6); else if (down) { g.fillStyle = '#fff'; g.beginPath(); g.arc(7, 0, 5, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1.2; g.beginPath(); for (let a = 0; a < 10; a++) g.lineTo(7 + Math.cos(a + t * .2) * a * .42, Math.sin(a + t * .2) * a * .42); g.stroke(); } else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(7, 0, 4, 4.6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = mad ? '#e02030' : '#1a1a26'; g.beginPath(); g.arc(8.6, .4, 2, 0, TAU); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(1, -6); g.lineTo(12, -3); g.stroke(); }
  g.strokeStyle = ol; g.lineWidth = 1.6; g.fillStyle = '#ffd04a'; g.beginPath(); g.moveTo(-12, -2); g.quadraticCurveTo(-12, -14, 2, -15); g.quadraticCurveTo(14, -14, 15, -5); g.lineTo(6, -6); g.lineTo(-4, -4); g.lineTo(-7, 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff5a6a'; g.beginPath(); g.moveTo(1, -15); g.quadraticCurveTo(-4, -27, -17, -24 + Math.sin(t * .1) * 2); g.quadraticCurveTo(-10, -18, -5, -13); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5ad0ff'; g.beginPath(); g.arc(6, -10, 2.6, 0, TAU); g.fill(); g.stroke(); g.restore();
  if (!b.noShd) { const sx = b.calm ? 22 : down ? 24 : 24 + (b.fast ? 4 : 0), sy = b.calm ? -13 : down ? -10 : -27 + br; g.save(); g.translate(sx, sy); if (down) g.rotate(.9); g.scale(b.calm ? .6 : .52, b.calm ? .6 : 1); shield(g, 22, t); g.restore(); } g.restore();
  if (!b.calm && !down && b.turnT > 0 && b.face) { g.strokeStyle = '#ffe066'; g.lineWidth = 2.2; g.beginPath(); g.arc(X, b.y - 12, 6, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, b.turnT / (b.phase === 1 ? 76 : 52))); g.stroke(); }
}
function shield(g, r, t) { g.strokeStyle = '#1a2a20'; g.lineWidth = 2; for (const [k, c] of [[1, '#ffc83a'], [.8, '#2a8ab0'], [.42, '#ffc83a']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * k, 0, TAU); g.fill(); g.stroke(); } g.strokeStyle = '#c8f4ff'; g.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.beginPath(); g.arc(Math.cos(a) * r * .6, Math.sin(a) * r * .6, 3, a, a + 3.6); g.stroke(); } g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-r * .12, -r * .12, r * .13, 0, TAU); g.fill(); }
export function drawPalaceShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'tent' && s.spear) { if (s.wait > 0) { g.fillStyle = `rgba(255,80,90,${.2 + .14 * Math.sin(t * .6)})`; g.fillRect(s.x, s.y, s.w, s.h); return true; } const u = Math.min(1, (s.life0 - s.life + 1) / 4, s.life / 5), L = s.w * u; g.save(); g.translate(s.side > 0 ? s.x : s.x + s.w, Y); g.scale(s.side, 1); g.fillStyle = 'rgba(200,245,255,.55)'; g.beginPath(); g.moveTo(0, -7); g.lineTo(L, 0); g.lineTo(0, 7); g.closePath(); g.fill(); g.translate(L / 2, 0); trident(g, Math.max(24, L), '#fff0a0'); g.restore(); return true; }
  if (s.k === 'shd') { g.save(); g.translate(X, Y); g.rotate(t * .4); shield(g, 16, t); g.restore(); return true; }
  if (s.k === 'wavel') { const d = Math.sign(s.vx); g.save(); g.translate(X, s.y + s.h); g.scale(d, 1); const G = g.createLinearGradient(0, -28, 0, 0); G.addColorStop(0, '#ffffff'); G.addColorStop(1, '#3aa0dc'); g.fillStyle = G; g.strokeStyle = '#1a5a8a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(-6, -8, -2, -24); g.quadraticCurveTo(10, -32, 13, -18); g.quadraticCurveTo(5, -20, 6, -11); g.quadraticCurveTo(7, -3, 13, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); return true; }
  if (s.k === 'icicle' && s.tri) { if (s.wait > 0) { g.fillStyle = `rgba(255,80,90,${.25 + .15 * Math.sin(t * .6)})`; g.beginPath(); g.ellipse(X, 188, 12, 4, 0, 0, TAU); g.fill(); g.fillRect(X - 1, 8, 2, 176); return true; } g.save(); g.translate(X, Y); g.rotate(Math.PI / 2); trident(g, 38); g.restore(); return true; }
  return false;
}

/* ---------- 구역 ---------- */
const FL = 21, pil = (x, y, alt, ph) => ({ t: 'pil', x, y, alt, ph }), ringE = (x, y, dx, dy, n) => ({ t: 'ring', x, y, dx, dy, n }), curt = (x, y, y1, ph) => ({ t: 'curt', x, y, y1, ph }), pav = (x, w, h, y = FL) => ({ t: 'pav', x, y, w, h }), box = (x, y, c, id) => ({ t: 'chest', x, y, c, ...(id !== undefined ? { id } : {}) });
const yard = (w, ps, ens = [], ex = [], p = []) => ({ w, p, e: [...ps, ...ens.map(q => en(...q)), ...ex] });
/** 높은 성벽: 물기둥을 타고 올라 넘는다 (물 높이 12) */
const tower = (c, ens = [], alt = 0) => ({ w: 32, p: [['rect', 13, 3, 22, FL, '#']], e: [pav(1, 6, 5), pil(9, 2, alt), box(...[17, 2].concat(c)), pav(24, 6, 6), ...ens.map(q => en(...q))] });
/** 두 번 갈아타는 물기둥 */
const steps = (c, ens = []) => ({ w: 40, p: [['rect', 10, 7, 14, FL, '#'], ['rect', 25, 1, 31, FL, '#']], e: [pil(6, 6), pil(20, 0, 5), box(...[27.5, 0].concat(c)), food(11.5, 6), pav(32, 7, 7), ...ens.map(q => en(...q))] });
/** 물살 문으로 별 블록 벽을 뚫는 복도 */
const run = (ens = [], ex = []) => ({ w: 46, p: [['rect', 1, 0, 45, 7, '#'], ['rect', 1, 15, 45, FL, '#'], ['rect', 13, 7, 16, 15, 'C'], ['rect', 30, 7, 33, 15, 'C']], e: [ringE(4, 10.5, 1, 0, 40), ringE(20, 10.5, 1, 0, 44), ...ens.map(q => en(...q)), ...ex] });
/** 위아래로 쏘아지는 굴 */
const shaft = (c, ens = []) => ({ w: 40, p: [['rect', 2, 0, 38, FL, '#'], ['rect', 2, 14, 13, 19, '.'], ['rect', 8, 3, 13, 19, '.'], ['rect', 8, 3, 32, 8, '.'], ['rect', 27, 3, 32, 19, '.'], ['rect', 27, 14, 38, 19, '.'], ['rect', 17, 8, 23, 12, '.'], ['rect', 17, 8, 23, 9, 'C']], e: [ringE(10, 16, 0, -1, 34), ringE(29, 6, 0, 1, 34), box(...[19.5, 11].concat(c)), ...ens.map(q => en(...q))] });
const curtains = (n, ens = [], ex = [], y = 8) => ({ w: n * 9 + 6, p: [['rect', 1, 0, n * 9 + 5, y, '#'], ['rect', 1, y + 7, n * 9 + 5, FL, '#']], e: [...Array.from({ length: n }, (_, i) => curt(7 + i * 9, y, y + 7, i * 70)), ...ens.map(q => en(...q)), ...ex] });
const { battle, vault, slalom, secret, flow, open } = Q, low = s => ({ ...s, e: [...s.e, pav(15, 7, 5)] });
export const STAGE28 = {
  '2-8': { id: '2-8', name: '용궁', crystals: 5, areas: {
    main: composeSea('palace', 'castle', '용궁 가는 길', [
      yard(26, [pav(4, 7, 5), pav(14, 9, 6)], [['spearFish', 18, 16]]), tower(['bits'], [['drumSnail', 27, 20]]), battle(['spearFish', 'spearFish'], ['drumSnail', 'spearFish', 'drumSnail']), steps(['crystal', 0], [['spearFish', 21, 16]]), yard(18, [pav(5, 8, 6)], [['drumSnail', 12, 20], ['jelly', 8, 16]]), tower(['food'], [['spearFish', 26, 16]], 5),
      battle(['jelly', 'spearFish', 'jelly'], ['drumSnail', '*spearFish'], ['puffer', 'spearFish', 'puffer']), steps(['bits'], [['jelly', 17, 16], ['spearFish', 34, 17]]), yard(16, [pav(4, 8, 5)], [['spearFish', 10, 17]], [cr(1, 8, 17)]), low(Q.end('a2', ['sword', 'spark', 'hammer']))
    ], { sea: 12, start: [3, 18] }),
    a2: composeSea('palace', 'castle', '물살 문 복도', [
      yard(18, [pav(5, 9, 8)], [['spearFish', 13, 12]]), run([['spearFish', 10, 11], ['spearFish', 26, 11], ['drumSnail', 38, 14]]), curtains(3, [['jelly', 11, 11]], [box(20.5, 14, 'food')]), shaft(['crystal', 2], [['jelly', 20, 5], ['spearFish', 33, 16]]), battle(['spearFish', 'drumSnail', 'spearFish'], ['*spearFish', 'jelly']), vault(['spearFish', 'jelly', 'drumSnail', 'puffer']),
      flow(28, 1, 9, [['spearFish', 17, 12]]), run([['spearFish', 10, 11], ['jelly', 26, 11], ['drumSnail', 40, 14]], [box(36, 14, 'bits')]), secret(3), low(Q.end('a3', []))
    ]),
    a3: composeSea('palace', 'castle', '수문장의 앞마당', [
      yard(18, [pav(5, 9, 7)], [['spearFish', 13, 17]]), steps(['bits'], [['spearFish', 21, 16]]), battle(['spearFish', 'drumSnail', 'spearFish'], ['puffer', 'jelly', 'puffer'], ['*spearFish']), tower(['food'], [['jelly', 27, 17]], 5), curtains(3, [['jelly', 11, 17]], [], 13), battle(['drumSnail', 'drumSnail', 'spearFish'], ['*drumSnail', 'spearFish']), yard(16, [pav(4, 8, 6)], [['spearFish', 9, 17]]), steps(['crystal', 4], [['jelly', 17, 16]]),
      tower(['bits'], [['spearFish', 27, 17]]), battle(['spearFish', 'spearFish', 'jelly'], ['drumSnail', '*jelly'], ['spearFish', 'drumSnail', 'spearFish']), low(Q.end('boss', ['sword', 'spark', 'hammer', 'bubble', 'tornado'], '금빛 문 앞에 누가 서 있어요'))
    ], { sea: 12, start: [3, 18] }),
    boss: { ...arena('palace', 'guard', 19, 7, { rows: 12, e: [{ t: 'pav', x: 9, y: 12, w: 10, h: 6 }] }), palace: true }
  } }
};
for (const k of ['main', 'a2', 'a3']) STAGE28['2-8'].areas[k].palace = true;
