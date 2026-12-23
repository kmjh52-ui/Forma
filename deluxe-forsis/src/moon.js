// 운석 들판(3-1): 낮은 중력 · 예고 뒤 떨어지는 운석(바위도 깬다) · 밟으면 가라앉는 떠돌이 바위 · 보스 운석 두더지, 그리고 구역
import { newBG } from './scene.js';
import { body } from './bossart.js';
import { MORE_ENEMY, SEA_ENEMY } from './sea.js';
import { S, area3, arena3, plus, flies, HS, nightSky } from './world3.js';
import { ell, eye } from './hd.js';
const TAU = Math.PI * 2, OL = '#241a3c', MW = 56;   // MW: 운석 예고 시간
flies('saucer');

export function moonProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, rnd, clamp, item } = C, P = () => C.P();
  const solid = v => v === 1 || (v >= 4 && v <= 8), ground = x => { const tx = Math.floor(x / T); let y = 0; while (y < W.map.h && !solid(W.map.get(tx, y))) y++; return y * T; };
  const meteor = (x, o = {}) => { const y1 = ground(x); if (y1 >= W.map.ph) return; W.mets.push({ x, y1, t: 0, wait: o.wait || MW, r: o.r || 1, d: o.d || (HS(Math.floor(x), W.mets.length) < .5 ? -1 : 1), bit: o.bit !== false }); };
  return {
    reset() { W.holes = null; W.mets = []; W.mzone = []; W.asts = []; W.scars = []; W.meteor = meteor; W.gk = W.area && W.area.gk || 1; const p = P(); if (p) p.ast = null; },
    add(e, x, y) {
      if (e.t === 'mzone') W.mzone.push({ x0: x, x1: e.x1 * T, every: e.every || 110, t: 40 });
      else if (e.t === 'mfix') W.mzone.push({ fix: x + T / 2, tx: Math.floor(e.x), every: 170, t: 90 });
      else if (e.t === 'aster') W.asts.push({ x, y0: y, y, L: (e.w || 2) * T / 2, dip: 0, ph: x * .013, ax: (e.ax || 0) * T, x0: x, px: x });
      else return false; return true;
    },
    land(o, pb, drop) {
      const was = o.ast; o.ast = null; if (o !== P() || o.on || o.vy < 0 || drop) return;
      for (const q of W.asts) if (!q.off && Math.abs(cx(o) - q.x) < q.L + 4 && pb <= q.y + (was === q ? 6 : 3) && o.y + o.h >= q.y - (was === q ? 5 : 0)) { o.y = q.y - o.h; o.vy = 0; o.on = true; o.ground = 2; o.ast = q; return; }
    },
    update() {
      const p = P(), f = C.frame();
      if (W.gk < 1 && !W.gkTold) { W.gkTold = true; C.toast('몸이 가벼워요! 높이, 멀리 뛰어 봐요', 2000); }
      for (const q of W.asts) {   // 떠돌이 바위: 밟으면 천천히 가라앉고, 내려오면 다시 떠오른다
        const on = p.ast === q && p.on; if (q.path) { const y0 = q.y; q.px = q.x; [q.x, q.y] = q.path(f); if (Math.abs(q.x - q.px) > 40) { if (on) { p.ast = null; p.on = false; } continue; } if (on) { p.y += q.y - y0; const v = p.vx; p.vx = q.x - q.px; C.moveX(W.map, p); p.vx = v; } continue; } if (q.crane) { q.px = q.x; q.x = q.x0 + Math.sin(f * TAU / q.per + q.ph) * q.ax; if (on) { const v = p.vx; p.vx = q.x - q.px; C.moveX(W.map, p); p.vx = v; } continue; } if (on && q.dip === 0) sfx.land(); q.dip = clamp(q.dip + (on ? .5 : -.7), 0, 52); q.px = q.x; const y = q.y0 + q.dip + Math.sin(f * .03 + q.ph) * 2; q.x = q.x0 + Math.sin(f * .012 + q.ph) * q.ax;
        if (on) { p.y += y - q.y; const v = p.vx; p.vx = q.x - q.px; C.moveX(W.map, p); p.vx = v; if (f % 9 === 0) FX.add({ x: q.x + rnd(-q.L, q.L), y: y + 12, vx: 0, vy: .5, life: 26, max: 26, r: rnd(1, 2), c: '#8a80a8' }); } q.y = y;
      }
      for (const z of W.mzone) {
        if (z.fix !== undefined) { const ty = Math.floor(ground(z.fix) / T); if (Math.abs(cx(p) - z.fix) < 190 && W.map.get(z.tx, ty) === 6 && ++z.t % z.every === 0) meteor(z.fix, { bit: false }); continue; }
        if (cx(p) < z.x0 || cx(p) > z.x1) continue; if (++z.t % z.every === 0) { const lead = Math.floor(z.t / z.every) % 2 ? 26 : 8; meteor(clamp(cx(p) + p.vx * lead + rnd(-14, 14), z.x0 + 8, z.x1 - 8)); if (!W.mtTold) { W.mtTold = true; C.toast('운석이 떨어져요! 붉은 동그라미를 피해요', 1900); } }
      }
      for (const q of W.mets) {
        q.t++; if (q.t === 18) sfx.slide(); if (q.t !== q.wait) continue;
        const R = 22 * q.r, near = Math.abs(cx(p) - q.x) < 260; if (near) { sfx.boom(); Cam.shake(2.6, 9); } FX.burst(q.x, q.y1 - 4, '#ffb04a', 16, 2.8); FX.dust(q.x, q.y1, 5); FX.add({ x: q.x, y: q.y1 - 6, life: 12, max: 12, k: 'ring', r: R, c: '#ffe0a0' }); W.scars.push({ x: q.x, y: q.y1, t: 0 });
        if (Math.hypot(cx(p) - q.x, (cy(p) - q.y1 + 8) * .8) < R + 4) C.hurtPlayer(12, q.x);
        for (const e of W.enemies) if (!e.dead && Math.hypot(cx(e) - q.x, cy(e) - q.y1 + 6) < R + 8) C.damageEnemy(e, 30, Math.sign(cx(e) - q.x) || 1);
        for (let a = -1; a <= 1; a++) for (let b = 0; b <= 1; b++) { const tx = Math.floor(q.x / T) + a, ty = Math.floor(q.y1 / T) + b, v = W.map.get(tx, ty); if (v === 4 || v === 6) C.breakTile(tx, ty); }
        if (q.bit && C.bitCount() < 5) W.items.push(item('bit', q.x - 5, q.y1 - 14, { vx: rnd(-1, 1), vy: -3 }));
      }
      W.mets = W.mets.filter(q => q.t < q.wait); for (const s of W.scars) s.t++; W.scars = W.scars.filter(s => s.t < 200);
    },
    drawBack(g, x, y, w, h, t) { if (W.area && W.area.night && !newBG()) nightSky(g, x, y, w, h, t); },
    draw(g, x, w, t) {
      if (W.area && W.area.gk) for (let i = Math.floor(x / 150); i < (x + w) / 150 + 1; i++) { const X = i * 150 + HS(i, 3) * 90, y = ground(X), r = 9 + HS(i, 4) * 9; if (y >= W.map.ph || ground(X - r) !== y || ground(X + r) !== y) continue; g.fillStyle = '#8a82a8'; g.beginPath(); g.ellipse(X, y + 2.4, r, 2.6, 0, 0, TAU); g.fill(); g.fillStyle = '#5c5474'; g.beginPath(); g.ellipse(X, y + 3, r * .78, 1.8, 0, 0, TAU); g.fill(); }
      for (const s of W.scars) { g.globalAlpha = Math.min(1, (200 - s.t) / 80); g.fillStyle = '#2a1a2a'; g.beginPath(); g.ellipse(s.x, s.y + 1.4, 17, 3, 0, 0, TAU); g.fill(); g.fillStyle = `rgba(255,140,60,${Math.max(0, .9 - s.t / 90)})`; g.beginPath(); g.ellipse(s.x, s.y + 1.4, 10, 1.8, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
      for (const q of W.asts) if (!q.crane && q.x > x - 60 && q.x < x + w + 60) rock(g, q);
    },
    drawFront(g, x, w, t) {
      for (const q of W.mets) {
        const k = q.t / q.wait, R = 20 * q.r; g.fillStyle = `rgba(255,70,60,${.16 + .2 * k})`; g.strokeStyle = t % 8 < 4 ? '#ff5a4a' : '#ffd0a0'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(q.x, q.y1 - 1, R, 5, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(q.x, q.y1 - 1, R * (1 - k) + 1, 5 * (1 - k) + .4, 0, 0, TAU); g.stroke();
        const u = (q.wait - q.t) / 30; if (u < 1) fireball(g, q.x + q.d * u * 120, q.y1 - 8 - u * 210, 10 * q.r, Math.atan2(-210, q.d * 120), t);
      }
    }
  };
}
function rock(g, q) {   // 떠돌이 바위: 위는 평평하고 아래는 울퉁불퉁
  const L = q.L + 5, n = 7; g.save(); g.translate(q.x, q.y); g.lineJoin = 'round'; g.beginPath(); g.moveTo(-L, 1); g.quadraticCurveTo(-L, -1.5, -L + 4, -1.5); g.lineTo(L - 4, -1.5); g.quadraticCurveTo(L, -1.5, L, 1); for (let i = 1; i < n; i++) { const a = i / n * Math.PI, r = .82 + HS(i, Math.floor(q.x0)) * .3; g.lineTo(Math.cos(a) * L * r, 3 + Math.sin(a) * L * .72 * r); } g.closePath();
  const G = g.createLinearGradient(0, -2, 0, L * .8); G.addColorStop(0, '#b4a8cc'); G.addColorStop(.35, '#7a6e98'); G.addColorStop(1, '#3e3460'); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 1.6; g.fill(); g.stroke(); g.fillStyle = '#e8e2f8'; g.beginPath(); g.roundRect(-L + 2, -1.6, L * 2 - 4, 3, 1.5); g.fill();
  g.fillStyle = 'rgba(40,30,70,.4)'; for (const [a, b, r] of [[-.45, .22, .13], [.3, .34, .17], [-.05, .5, .1]]) { g.beginPath(); g.ellipse(a * L, b * L + 3, r * L, r * L * .75, 0, 0, TAU); g.fill(); } g.restore();
}
function fireball(g, x, y, r, a, t) {
  g.save(); g.translate(x, y); g.save(); g.rotate(a); const G = g.createLinearGradient(0, 0, r * 6, 0); G.addColorStop(0, 'rgba(255,220,120,.95)'); G.addColorStop(.4, 'rgba(255,120,50,.6)'); G.addColorStop(1, 'rgba(255,80,40,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * 3, -r * .7 + Math.sin(t) * 2, r * 6, 0); g.quadraticCurveTo(r * 3, r * .7 + Math.cos(t) * 2, 0, r); g.fill(); g.restore();
  boulder(g, 0, 0, r, t * .2, true); g.restore();
}
/** 둥근 바위. hot이면 금이 불처럼 빛난다 */
function boulder(g, x, y, r, a, hot) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 10; i++) { const q = i * TAU / 10, R = r * (.88 + HS(i, 7) * .2); g.lineTo(Math.cos(q) * R, Math.sin(q) * R); } g.closePath(); const G = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.05); G.addColorStop(0, hot ? '#c89a8a' : '#c4bad8'); G.addColorStop(.6, hot ? '#7a4a50' : '#7e7298'); G.addColorStop(1, hot ? '#4a2434' : '#40365e'); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = Math.max(1.2, r * .12); g.fill(); g.stroke();
  g.fillStyle = 'rgba(30,20,50,.4)'; for (const [p, q, s] of [[-.35, .2, .2], [.35, -.25, .24], [.2, .45, .15]]) { g.beginPath(); g.arc(p * r, q * r, s * r, 0, TAU); g.fill(); } if (hot) { g.strokeStyle = '#ffb04a'; g.lineWidth = r * .11; g.beginPath(); g.moveTo(-r * .6, -r * .3); g.lineTo(-r * .1, -r * .05); g.lineTo(-r * .2, r * .5); g.moveTo(-r * .1, -r * .05); g.lineTo(r * .6, r * .15); g.stroke(); } g.restore();
}

/* ---------- 적 ---------- */
Object.assign(SEA_ENEMY, {
  tinHop: { name: '깡통 로봇', hp: 16, ab: 'hammer', w: 14, h: 15, ai: 'hop', col: '#d8e0ec' },
  rockImp: { name: '수정 거인', hp: 18, ab: 'stone', w: 15, h: 14, ai: 'tuck', sp: .5, col: '#a08ab8' },
  saucer: { name: '꼬마 접시', hp: 12, ab: 'beam', w: 20, h: 12, ai: 'ufo', air: true, col: '#7ae0c8' }
});
MORE_ENEMY.push((g, e, t) => {
  if (e.k === 'tinHop') {   // 귀가 안테나인 깡통 토끼
    const up = !e.on, sq = up ? 0 : Math.max(0, Math.sin(e.t % 90 / 90 * Math.PI * 2 - 4.6)) * 2; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#2a3048'; g.lineWidth = 1.1;
    for (const d of [-1, 1]) { g.fillStyle = '#8a94ac'; g.beginPath(); g.ellipse(d * 4 + (up ? -3 : 0), up ? 0 : -1.6, up ? 3 : 4, up ? 3.6 : 2, 0, 0, TAU); g.fill(); g.stroke(); const s = Math.sin(t * .12 + d) * 1.2 + (up ? -3 : 0); g.fillStyle = '#d8e0ec'; g.beginPath(); g.moveTo(d * 2, -14 + sq); g.quadraticCurveTo(d * 2 - 3 + s, -22, d * 5 + s, -25 + sq); g.quadraticCurveTo(d * 8 + s * .4, -20, d * 5.6, -13 + sq); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff8ab0'; g.beginPath(); g.ellipse(d * 4.4 + s * .6, -19 + sq, 1, 3, d * .2, 0, TAU); g.fill(); }
    const G = g.createLinearGradient(-8, 0, 8, 0); G.addColorStop(0, '#f8fbff'); G.addColorStop(.6, '#c0cad8'); G.addColorStop(1, '#8a94ac'); g.fillStyle = G; g.beginPath(); g.roundRect(-7.4, -14 + sq, 14.8, 12.6 - sq, 5); g.fill(); g.stroke(); g.fillStyle = '#1e2a48'; g.beginPath(); g.roundRect(-3.6, -11.6 + sq, 10, 5, 2.4); g.fill(); g.fillStyle = '#ff6a8a'; for (const x of [-.6, 3.8]) { g.beginPath(); g.arc(x, -9.1 + sq, 1.3, 0, TAU); g.fill(); } g.fillStyle = '#ffcc33'; g.beginPath(); g.arc(0, -3.8, 1.5, 0, TAU); g.fill(); g.stroke(); g.restore(); return true; }
  if (e.k === 'rockImp') { const s = e.tuck > 0 ? Math.sin(t * 2) : 0; g.save(); g.translate(s, 0);
    if (e.tuck > 0 || e.roll > 0) { boulder(g, 0, -7.4, 7.8, e.roll > 0 ? t * .3 : 0, true); g.restore(); return true; }
    const wd = Math.sin(t * .3) * 1.6; for (const d of [-1, 1]) ell(g, d * 3.6 + wd * d * .5, -1.4, 3, 1.9, '#6a5a8a', '#9a8ab8', OL); boulder(g, 0, -7.6, 7.8, 0, false); g.fillStyle = '#ffb04a'; g.strokeStyle = '#7a2a10'; g.lineWidth = .8; g.beginPath(); g.moveTo(-3, -14); g.quadraticCurveTo(-3, -20 + wd * .5, 0, -19 - wd * .5); g.quadraticCurveTo(3.4, -17, 2.4, -14); g.closePath(); g.fill(); g.stroke(); eye(g, 1.4, -8.4, 1.9, 1, .9); eye(g, 5.4, -8.4, 1.7, 1, .9); g.strokeStyle = OL; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-.6, -11.6); g.lineTo(2.6, -10.8); g.moveTo(7.4, -11.4); g.lineTo(4.6, -10.8); g.stroke(); g.restore(); return true; }
  if (e.k === 'saucer') { const hot = e.aim > 0; if (e.ray > 0) { const L = e.gy - e.y - e.h / 2, k = Math.min(1, e.ray / 6, (27 - e.ray) / 4), G = g.createLinearGradient(-12, 0, 12, 0); G.addColorStop(0, 'rgba(255,240,140,.1)'); G.addColorStop(.5, 'rgba(255,255,220,.95)'); G.addColorStop(1, 'rgba(255,240,140,.1)'); g.fillStyle = G; g.fillRect(-11 * k, -5, 22 * k, L); } else if (hot) { g.fillStyle = `rgba(255,120,90,${.14 + .1 * Math.sin(t * .8)})`; g.fillRect(-10, -5, 20, e.gy - e.y - e.h / 2); }
    g.save(); g.translate(hot ? Math.sin(t * 2) * .7 : 0, 0); g.rotate(Math.sin(t * .05) * .08); g.lineJoin = 'round'; g.strokeStyle = '#1a3a4a'; g.lineWidth = 1.1; g.fillStyle = 'rgba(190,250,255,.85)'; g.beginPath(); g.arc(0, -8, 6.4, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); ell(g, 0, -9.6, 3.6, 3.2, '#7ae08a', '#c8ffc0', '#1a4a2a'); eye(g, 0, -10, 1.8, 1, hot ? 1 : 0);
    const G = g.createLinearGradient(0, -8, 0, 0); G.addColorStop(0, '#b8fff0'); G.addColorStop(.5, '#4ac0b0'); G.addColorStop(1, '#1e6a7a'); g.fillStyle = G; g.beginPath(); g.ellipse(0, -5, 12, 4.4, 0, 0, TAU); g.fill(); g.stroke(); for (let i = -2; i <= 2; i++) { g.fillStyle = (Math.floor(t / 6) + i + 9) % 3 ? '#ffffff' : hot ? '#ff5a4a' : '#ffe066'; g.beginPath(); g.arc(i * 4.4, -4.2 + Math.abs(i) * -.3, 1.2, 0, TAU); g.fill(); } g.restore(); return true; }
  return false;
});

/* ---------- 보스: 운석 두더지. 흙이 들썩이는 구멍에서 나온다 ---------- */
const HOLES = [58, 141, 224, 307, 390];
export function moleBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer, overlap } = C, P = () => C.P(), FY = 224;
  const at = (b, i) => { b.hole = i; b.x = HOLES[i] - b.w / 2; }, near = x => HOLES.reduce((m, h, i) => Math.abs(h - x) < Math.abs(HOLES[m] - x) ? i : m, 0), far = () => cx(P()) < 224 ? 4 : 0;
  const rum = (i, n, eye) => { W.holes[i].rum = n; W.holes[i].eye = eye; }, out = b => { b.goal = 1; sfx.stone(); FX.burst(cx(b), FY, '#8a7aa8', 14, 2.6); FX.dust(cx(b), FY, 5); Cam.shake(2, 7); b.bite = 10; };
  const lob = (b, dx, o = {}) => W.eshots.push(Object.assign({ k: 'mrock', x: cx(b) - 6, y: b.y - 4, w: 12, h: 12, vx: clamp(dx / 66, -3, 3), vy: -4, g: .12, life: 240, dmg: 10 }, o));
  const ACTS = [
    { id: 'pop', w: 3, run(b, t) {   // 들썩이는 구멍에서 불쑥 → 돌 던지기
      const N = b.phase === 1 ? 1 : 2, u = (t - 1) % 146, i = Math.floor((t - 1) / 146); if (i >= N) return true;
      if (u === 0) { let h = near(cx(P()) + P().vx * 12); if (h === b.hole && Math.random() < .5) h = clamp(h + (Math.random() < .5 ? 1 : -1), 0, 4); at(b, h); rum(h, 44, true); sfx.slide(); }
      if (u === 44) out(b); if (u === 66) b.tele = 18; if (u === 84) { const n = b.phase === 1 ? 2 : 3; for (let j = 0; j < n; j++) lob(b, cx(P()) - cx(b) + (j - (n - 1) / 2) * 44); sfx.bombThrow(); } if (u === 126) b.goal = 0; } },
    { id: 'feint', w: 2.4, p2: true, run(b, t) {   // 구멍 셋이 들썩인다. 눈이 반짝이는 곳이 진짜
      if (t === 1) { const L = [0, 1, 2, 3, 4].sort(() => Math.random() - .5).slice(0, 3); at(b, L[0]); L.forEach((h, j) => rum(h, 64, j === 0)); sfx.void(); if (!b.fTold) { b.fTold = true; toast('눈이 반짝이는 구멍이 진짜예요!', 1700); } }
      if (t === 64) out(b); if (t === 150) b.goal = 0; return t > 164; } },
    { id: 'chase', w: 2.4, run(b, t) {   // 땅속으로 쫓아와 튀어 오른다 → 배로 철푸덕
      if (t === 1) { b.mx = HOLES[b.hole]; b.mound = true; b.warn = 0; sfx.slide(); } if (b.mound) { b.mx += clamp(cx(P()) - b.mx, -2.1, 2.1); b.mx = clamp(b.mx, 36, 412); if (t % 4 === 0) FX.dust(b.mx, FY, 1); if (t % 20 === 0) sfx.slide(); if (t === 84) b.stop = b.mx; if (t > 84) b.mx = b.stop + Math.sin(t * 2) * 1.6; if (t === 104) { b.mound = false; b.leap = true; b.x = b.mx - b.w / 2; b.y = FY - 8; b.vy = -5.6; b.vx = clamp((cx(P()) - b.mx) / 70, -1.6, 1.6); b.rise = b.goal = 1; out(b); } return; }
      if (b.leap) { b.vy += .15; b.x = clamp(b.x + b.vx, 20, 428 - b.w); b.y += b.vy; b.spinA = b.vy * .06 * (b.vx < 0 ? -1 : 1); if (b.vy > 0 && b.y + b.h >= FY) { b.y = FY - b.h; b.leap = false; b.flat = true; b.spinA = 0; b.dizzy = 80; Cam.shake(4, 12); sfx.boom(); FX.dust(cx(b), FY, 9); for (const d of [-1, 1]) W.eshots.push({ k: 'wave', x: cx(b) - 6, y: FY - 10, w: 12, h: 10, vx: d * 2.3, vy: 0, life: 60, dmg: 9 }); dropBits(cx(b), b.y, 2); return true; } } } },
    { id: 'meteor', w: 2.4, run(b, t) {   // 두 팔 벌려 운석 부르기
      if (t === 1) { const h = b.phase === 1 ? far() : clamp(near(cx(P())) + 2 * (cx(P()) < 224 ? 1 : -1), 0, 4); at(b, h); rum(h, 36, true); } if (t === 36) out(b); if (t === 48) { b.warn = 34; b.tele = 30; sfx.void(); } const n = b.phase === 1 ? 5 : 8, s = b.phase === 1 ? 20 : 15;
      if (t >= 60 && t < 60 + n * s && (t - 60) % s === 0) { const j = (t - 60) / s; W.meteor(clamp(j % 2 ? rnd(40, 408) : cx(P()) + P().vx * 16, 28, 420), { wait: 52 }); } if (t === 100 + n * s) b.goal = 0; return t > 116 + n * s; } },
    { id: 'boulder', w: 2.2, run(b, t) {   // 끝 구멍에서 바위 굴리기
      if (t === 1) { const h = far(); at(b, h); rum(h, 36, true); } if (t === 36) out(b); const n = b.phase === 1 ? 2 : 3, s = b.phase === 1 ? 46 : 38; if (t > 50 && t < 50 + n * s && (t - 50) % s === 14) { const d = b.hole ? -1 : 1; W.eshots.push({ k: 'mrock', roll: true, x: cx(b) + d * 24 - 10, y: FY - 21, w: 20, h: 21, vx: d * (b.phase === 1 ? 2.3 : 2.8), vy: 0, life: 260, dmg: 12 }); sfx.stone(); b.tele = 10; } if (t === 74 + n * s) b.goal = 0; return t > 90 + n * s; } },
    { id: 'big', w: 2.4, must: b => !b.bigSeen && (b.count || 0) >= 2, run(b, t) {   // 큰 운석: 쳐서 되돌릴 수 있다
      if (t === 1) { b.bigSeen = true; const h = far(); at(b, h); rum(h, 36, true); } if (t === 36) out(b); if (t === 52) { b.lift = 1; b.warn = 40; sfx.guard(); if (!b.bTold) { b.bTold = true; toast('큰 운석을 때려서 되돌려 줘요!', 2000); } }
      if (t === 98) { b.lift = 0; const dx = cx(P()) - cx(b); W.eshots.push({ k: 'bigrock', x: cx(b) - 15, y: b.y - 34, w: 30, h: 30, vx: clamp(dx / 118, -2.4, 2.4), vy: -1.3, g: .035, life: 400, dmg: 15 }); sfx.bombThrow(); } if (t === 240) b.goal = 0; return t > 254; } }
  ];
  return b => {
    if (b.rise === undefined) { b.rise = 0; b.goal = 0; b.fy = FY; b.cap = 20; W.holes = HOLES.map(x => ({ x, rum: 0 })); at(b, 3); b.idle = 50; } if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('운석 두더지가 화났어요! 진짜 구멍을 찾아요'); sfx.boom(); }
    if (b.t === 20) toast('땅이 들썩이는 구멍을 잘 봐요!', 2200);
    for (const q of W.holes) if (q.rum > 0) { q.rum--; if (q.rum % 5 === 0) FX.add({ x: q.x + rnd(-14, 14), y: FY - 2, vx: rnd(-.6, .6), vy: -rnd(.8, 2), g: .1, life: 24, max: 24, r: rnd(1, 2.4), c: '#8a7aa8' }); }
    for (const s of W.eshots) {
      if (s.k === 'mrock') { s.rot = (s.rot || 0) + s.vx * .1; if (!s.roll && s.vy > 0 && s.y + s.h >= FY || s.x < 14 || s.x + s.w > 434) { s.life = 0; FX.burst(cx(s), cy(s), '#a89ac0', 10, 2); sfx.stone(); if (s.roll) dropBits(cx(s), s.y, 1); } }
      if (s.k !== 'bigrock') continue; s.rot = (s.rot || 0) + .03;
      if (!s.back) { const u = W.shots.find(u => u.dmg > 0 && u.life > 0 && overlap(u, s)); if (u) { s.back = true; s.g = 0; s.dmg = 0; s.life = 200; sfx.guard(); Cam.shake(3, 8); FX.stars(cx(s), cy(s), 9, '#ffe066'); FX.text(cx(s), s.y - 8, '되돌리기!', '#ffe066'); } else if (s.y + s.h >= FY) { s.life = 0; sfx.boom(); Cam.shake(4, 12); FX.burst(cx(s), FY, '#ffb04a', 20, 3); for (const d of [-1, 1]) W.eshots.push({ k: 'wave', x: cx(s) - 6, y: FY - 10, w: 12, h: 10, vx: d * 2.4, vy: 0, life: 70, dmg: 10 }); dropBits(cx(s), FY - 14, 2); } }
      else { const a = Math.atan2(b.y + 8 - cy(s), cx(b) - cx(s)); s.vx = Math.cos(a) * 5; s.vy = Math.sin(a) * 5; if (Math.hypot(cx(s) - cx(b), cy(s) - b.y - 8) < 26) { s.life = 0; b.hp = Math.max(1, b.hp - 26); b.flash = 10; b.act = null; b.lift = 0; b.dizzy = 130; b.goal = b.rise = 1; b.idle = 30; sfx.boom(); Cam.shake(5, 14); FX.burst(cx(b), b.y, '#ffb04a', 24, 3); FX.text(cx(b), b.y - 14, '쾅!', '#ffe066'); dropBits(cx(b), b.y - 6, 2); } }
    }
    if (b.dizzy > 0) { b.dizzy--; b.lockFace = true; b.under = 0; if (!b.flat) b.y = FY - b.h * b.rise; if (b.dizzy === 0) { b.flat = false; b.goal = 0; b.lockFace = false; b.act = null; b.hole = near(cx(b)); } return; }
    bossBrain(b, ACTS, [38, 20]); if (!b.act) { b.goal = 0; b.lift = 0; b.mound = false; } if (b.leap) { b.under = 0; return bossTouch(b, 13); } if (b.dizzy > 0) return;
    b.rise += (b.goal - b.rise) * .3; if (b.rise < .02) b.rise = 0; b.y = FY - Math.max(1, b.h * b.rise); b.under = b.rise < .45 ? 1 : 0; if (b.bite > 0) { b.bite--; if (!b.under) bossTouch(b, 13); } else if (b.rise > .8) bossTouch(b, 6);
  };
}
function claw(g, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, 1); g.strokeStyle = OL; g.lineWidth = 1.5; g.fillStyle = '#ff9ab0'; g.beginPath(); g.ellipse(0, 0, 9, 7.4, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff4d8'; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(3, k * 4.4 - 2.4); g.quadraticCurveTo(12, k * 5.4 - 2, 15 - Math.abs(k) * 2, k * 6.4 + 2); g.quadraticCurveTo(8, k * 5 + 3, 3, k * 4.4 + 2.4); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
export function drawMole(g, b, t, calmFace) {
  const f = b.face || -1, X = b.x + b.w / 2, FY = b.fy || 0, mad = b.phase === 2 && !b.calm; g.lineJoin = g.lineCap = 'round';
  if (b.mound) { const x = b.mx; g.fillStyle = '#7a7090'; g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x - 25, FY + 1); g.quadraticCurveTo(x - 12, FY - 20 + Math.sin(t * .8) * 2, x, FY - 18); g.quadraticCurveTo(x + 13, FY - 20 - Math.sin(t * .8) * 2, x + 25, FY + 1); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#ffb04a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - 10, FY - 8); g.lineTo(x - 2, FY - 12); g.lineTo(x + 3, FY - 5); g.lineTo(x + 11, FY - 9); g.stroke(); return; }
  if (!b.calm && b.rise < .03) return;
  if (!b.calm && body(g, 'mole', b, t)) { if (!b.leap && !b.flat) rim(g, X, FY, 1); return; }
  const top = b.calm ? b.y - 2 : FY - b.h * b.rise, inHole = !b.calm && !b.leap && !b.flat, y0 = b.leap || b.flat || b.calm ? b.y : top; g.save(); if (inHole) { g.beginPath(); g.rect(X - 60, FY - 160, 120, 161); g.clip(); }
  g.translate(X, y0); g.scale(f, 1); if (b.flat) { g.translate(0, 8); g.scale(1.22, .8); } if (b.leap) { g.translate(0, 20); g.rotate(Math.min(1.1, Math.max(-.9, b.vy * .16))); g.translate(0, -20); }
  const up = b.act && b.act.id === 'meteor' && b.rise > .5 || b.lift, w = Math.sin(t * .12) * 2; if (b.calm) for (const d of [-1, 1]) { g.fillStyle = '#ff9ab0'; g.strokeStyle = OL; g.lineWidth = 1.5; g.beginPath(); g.ellipse(d * 11, 43, 9, 5, 0, 0, TAU); g.fill(); g.stroke(); }
  const G = g.createRadialGradient(-6, 12, 3, 0, 24, 32); G.addColorStop(0, mad ? '#b0587a' : '#8a6ab0'); G.addColorStop(1, mad ? '#5a2444' : '#46305e'); g.fillStyle = G; g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, 48); g.bezierCurveTo(-27, 20, -20, -2, 0, -2); g.bezierCurveTo(20, -2, 27, 20, 20, 48); g.closePath(); g.fill(); g.stroke(); g.fillStyle = mad ? '#e8a0b0' : '#c8b0dc'; g.beginPath(); g.ellipse(3, 36, 12, 13, 0, 0, TAU); g.fill();
  g.save(); g.translate(0, 3); g.beginPath(); g.moveTo(-21, 7); g.quadraticCurveTo(-22, -14, -6, -16); g.lineTo(2, -20); g.quadraticCurveTo(20, -15, 21, 7); g.quadraticCurveTo(0, 0, -21, 7); g.closePath(); const Q = g.createLinearGradient(0, -20, 0, 7); Q.addColorStop(0, '#a08ea0'); Q.addColorStop(1, '#4e3a50'); g.fillStyle = Q; g.fill(); g.stroke(); g.strokeStyle = b.calm ? '#ffe09a' : mad ? '#ff5a3a' : '#ffb04a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, -4); g.lineTo(-7, -9); g.lineTo(-3, -2); g.moveTo(-7, -9); g.lineTo(-4, -14); g.moveTo(8, -13); g.lineTo(12, -6); g.lineTo(8, 0); g.stroke(); g.restore();   // 운석 투구
  if (b.calm) calmFace(g, 5, 15, 7, 4.2, t, 14); else { g.strokeStyle = OL; g.lineWidth = 1.4; for (const x of [-3, 12]) { if (b.dizzy > 0) { g.beginPath(); for (let a = 0; a < 11; a++) g.lineTo(x + Math.cos(a + t * .2) * a * .42, 15 + Math.sin(a + t * .2) * a * .42); g.stroke(); continue; } g.fillStyle = mad ? '#ffe066' : '#ffffff'; g.beginPath(); g.ellipse(x, 15, 4.6, 4.4, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1a1026'; g.beginPath(); g.arc(x + 1.4, 15.4, 2, 0, TAU); g.fill(); } if (!(b.dizzy > 0)) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(-8, 8); g.lineTo(1, 12); g.moveTo(18, 8); g.lineTo(9, 12); g.stroke(); }
    g.lineWidth = 1.3; g.fillStyle = '#6a1a34'; g.beginPath(); g.ellipse(6, 28, 6.6, b.tele > 0 || up || b.dizzy > 0 ? 5 : 2.6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.rect(2.4, 24.6, 3.4, 4.6); g.rect(6.2, 24.6, 3.4, 4.6); g.fill(); g.stroke(); }
  g.fillStyle = '#ff7a9a'; g.strokeStyle = OL; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 3.4 : 6.2, a = i * TAU / 16 + t * .02; g.lineTo(7 + Math.cos(a) * r, 21 + Math.sin(a) * r * .8); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe0e8'; g.beginPath(); g.arc(5.6, 19.6, 1.4, 0, TAU); g.fill();   // 별 코
  if (up) { claw(g, -19, -4 + w, 1, -1.9); claw(g, 20, -6 - w, 1, -1.2); } else if (b.leap) { claw(g, 18, 6, 1, -.7); claw(g, -10, 0, 1, -.9); } else { claw(g, -20, 34 + w, -1, -.5); claw(g, 21, 33 - w, 1, b.tele > 0 ? -1.5 : .5); } if (b.lift) boulder(g, 0, -36 + w * .5, 16, t * .02, true); g.restore();
  if (inHole) rim(g, X, FY, 1);
}
function rim(g, x, y, front) { g.fillStyle = '#8a809e'; g.strokeStyle = OL; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 31, y + 3); for (let i = 0; i <= 8; i++) { const u = i / 8; g.lineTo(x - 28 + u * 56, y - 2 - HS(i, 5) * 5 - Math.abs(u - .5) * 4); } g.lineTo(x + 31, y + 3); g.closePath(); g.fill(); g.stroke(); }
/** 보스 방의 구멍들 */
export function drawHoles(g, W, t) {
  if (!W.holes || !W.boss) return; const FY = 224; for (const q of W.holes) { const r = q.rum > 0, s = r ? Math.sin(t * 1.7) * 1.5 : 0; g.fillStyle = '#c8c0dc'; g.strokeStyle = OL; g.lineWidth = 1.4; g.beginPath(); g.ellipse(q.x, FY + 1, 28, 6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#150c26'; g.beginPath(); g.ellipse(q.x, FY + 1.6, 23, 4.2, 0, 0, TAU); g.fill(); if (!r) continue;
    g.fillStyle = '#7a7090'; g.beginPath(); g.moveTo(q.x - 24 + s, FY + 2); g.quadraticCurveTo(q.x - 14 + s, FY - 15, q.x + s, FY - 13); g.quadraticCurveTo(q.x + 14 + s, FY - 15, q.x + 24 + s, FY + 2); g.closePath(); g.fill(); g.stroke(); if (q.eye && t % 12 < 9) { g.fillStyle = '#ffe066'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(q.x + d * 6 + s, FY - 6, 2.8, 3.2, 0, 0, TAU); g.fill(); } } }
}
export function drawMoonShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'mrock') { boulder(g, X, Y, s.w / 2 + 1.4, s.rot || 0, !s.roll); return true; }
  if (s.k === 'bigrock') { const G = g.createRadialGradient(X, Y, 6, X, Y, 28); G.addColorStop(0, s.back ? 'rgba(255,240,140,.7)' : 'rgba(255,140,60,.6)'); G.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = G; g.fillRect(X - 28, Y - 28, 56, 56); boulder(g, X, Y, 16, s.rot || 0, true); if (!s.back) { g.strokeStyle = `rgba(255,255,255,${.4 + .35 * Math.sin(t * .25)})`; g.lineWidth = 1.6; g.setLineDash([5, 4]); g.beginPath(); g.arc(X, Y, 21, 0, TAU); g.stroke(); g.setLineDash([]); } return true; }
  return false;
}

/* ---------- 구역 ---------- */
const { flat, hill, pit, spike, vault, towers, ride, battle, box, secret, star, end } = S;
const mz = (x, x1, every) => ({ t: 'mzone', x, x1, every }), sign = (x, s) => ({ t: 'sign', x, y: 8.6, s });
/** 운석 비가 내리는 길: roofs = 숨을 수 있는 바위 지붕 자리 */
const shower = (w, ks = [], roofs = [], every = 96, ex = []) => { const f = flat(w, ks, ex); return { ...f, p: roofs.map(x => ['rect', x, 9, x + 4, 10, '#']), e: [...f.e, mz(2, w - 1, every)] }; };
/** 떠돌이 바위 징검다리: A = [x, 줄, 너비, 좌우로 움직이는 폭] */
export const drift = (w, A, ens = [], ex = []) => { const s = pit(w, [], { en: ens, ex, way: A.map(a => [3 + a[0] - .5, a[1] - 1]) }); return { ...s, e: [...s.e, ...A.map(([x, y, n, ax]) => ({ t: 'aster', x: 3 + x, y, w: n || 2, ax: ax || 0 }))] }; };
/** 떠돌이 바위를 타고 높이 올라가 얻는 보물 */
const climb = (id, ks = []) => ({ w: 24, p: [['rect', 11, 5, 14, 14, '#']], e: [{ t: 'aster', x: 6, y: 11, w: 2.4 }, { t: 'aster', x: 9, y: 8, w: 2 }, { t: 'crystal', id, x: 12, y: 1.6 }, ...ks.map((k, i) => ({ t: 'enemy', k, x: 17 + i * 3, y: k === 'saucer' ? 7 : 13 }))], way: [[4, 13], [5.5, 10], [8.5, 7], [12, 4], [18, 13], [23, 13]] });
/** 바위 상자: 운석이 와서 깨 준다 */
const rockBox = (id) => { const s = box('R', 'rockImp', id, '운석이 바위를 깨 줘요!'); return plus(s, { t: 'mfix', x: 11 }); };
const O = { gk: .62, night: true };
export const STAGE31 = {
  '3-1': { id: '3-1', name: '운석 들판', crystals: 5, areas: {
    main: area3('moon', 'moon', '운석 들판', [
      flat(14, ['tinHop']), shower(30, ['rockImp', 'tinHop'], [16]), drift(20, [[3, 11, 2.4], [9, 9, 2.4], [15, 11, 2.4]], [['saucer', 9, 5]]), hill([10, 6, 10], ['tinHop', 'rockImp'], 1), rockBox(0), plus(battle(['tinHop', 'rockImp'], ['saucer', 'rockImp', 'saucer'], ['tinHop', 'tinHop', 'saucer']), mz(3, 21, 150)),
      drift(30, [[3, 12, 2], [9, 9, 2, 1.5], [15, 11, 2], [21, 8, 2, 1.5], [27, 11, 2]], [['saucer', 12, 5]]), vault(['rockImp', 'tinHop', 'rockImp'], 'star'), shower(34, ['tinHop', 'rockImp', 'tinHop'], [10, 22], 70), climb(1, ['saucer', 'rockImp']), battle(['rockImp', 'saucer', 'rockImp'], ['*tinHop']), end('a2', ['hammer', 'stone', 'beam'], '능력을 골라 다음 구역으로!')
    ], O),
    a2: area3('moon', 'moon', '떠돌이 바위 골짜기', [
      flat(12, ['rockImp']), drift(42, [[3, 11, 2], [9, 8, 2, 2], [16, 10, 2], [22, 7, 2], [28, 10, 2, 2], [34, 8, 2], [39, 11, 2]], [['saucer', 13, 4], ['saucer', 31, 5]]), towers(['tinHop', 'rockImp', 'saucer']), shower(28, ['rockImp', 'rockImp'], [12], 64), battle(['saucer', 'tinHop'], ['rockImp', 'rockImp', 'rockImp'], ['saucer', 'tinHop', 'saucer']),
      ride(44, [[12, 10], [24, 6], [34, 11]], [['saucer', 18, 4], ['wingBird', 30, 6]], [{ t: 'food', x: 24, y: 2 }, mz(2, 46, 130)]), climb(2, ['tinHop']), spike(16, [[2, 10, 2], [8, 8, 2], [13, 10, 2]], ['saucer']), vault(['saucer', 'tinHop', 'rockImp'], 'spike'), battle(['tinHop', 'rockImp', 'tinHop'], ['*rockImp', 'saucer']), S.door('a3')
    ], O),
    a3: area3('moon', 'moon', '두더지 굴 앞', [
      shower(26, ['tinHop', 'tinHop'], [11], 60), hill([10, 6, 3, 6, 10], ['rockImp', 'tinHop', 'rockImp'], 2), drift(36, [[3, 11, 1.8], [10, 9, 1.8, 2], [17, 7, 1.8], [24, 9, 1.8, 2], [31, 11, 1.8]], [['saucer', 14, 4], ['saucer', 27, 5]]), plus(battle(['rockImp', 'rockImp'], ['tinHop', 'saucer', 'tinHop'], ['saucer', 'rockImp', 'saucer']), mz(3, 21, 110)), rockBox(3), towers(['saucer', 'rockImp', 'tinHop'], { spike: true }),
      secret(4), shower(36, ['rockImp', 'tinHop', 'rockImp'], [9, 21], 52), drift(22, [[3, 10, 2], [10, 7, 2, 2], [17, 10, 2]], [['saucer', 10, 3]]), star(3, ['rockImp', 'tinHop']), battle(['tinHop', 'saucer', 'rockImp'], ['saucer', 'saucer'], ['*rockImp', 'tinHop']), end('boss', ['hammer', 'beam', 'sword', 'cutter', 'bomb'], '들썩이는 구멍을 조심해요')
    ], O),
    boss: arena3('moon', 'mole', 19, { o: O })
  } }
};
