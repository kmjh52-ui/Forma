// 조개 마을(2-4): 여닫는 조개 발판 · 조개 문 · 조개집과 주민 · 진주 · 보스 진주 조개 여왕, 그리고 구역
import { body } from './bossart.js';
import { composeSea, Q, arena, en, food, cr, MORE_ENEMY } from './sea.js';
const TAU = Math.PI * 2, clampN = (v, a, b) => v < a ? a : v > b ? b : v;
const OPEN = 130, WARN = 34, SHUT = 76, CYC = OPEN + WARN + SHUT, TOPH = 16;

/** 부채꼴 조개껍데기: (0,0)이 아래 가운데, 너비 R*2, 높이 H */
function fan(g, R, H, c1, c2, ol, rib = 7) {
  const q = g.createLinearGradient(0, -H, 0, 0); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; g.strokeStyle = ol; g.lineWidth = 1.4; g.lineJoin = 'round';
  const pt = i => { const a = Math.PI + (i / rib) * Math.PI; return [Math.cos(a) * R, Math.sin(a) * H * .9 - H * .1]; };
  g.beginPath(); g.moveTo(-R * .34, 0); g.lineTo(...pt(0)); for (let i = 0; i < rib; i++) { const [a, b] = pt(i + .5), [c, d] = pt(i + 1); g.quadraticCurveTo(a * 1.12, (b + H * .1) * 1.12 - H * .1, c, d); } g.lineTo(R * .34, 0); g.closePath(); g.fill(); g.stroke();
  g.lineWidth = .9; g.globalAlpha *= .55; g.beginPath(); for (let i = 1; i < rib; i++) { const [a, b] = pt(i); g.moveTo(a * .16, -1); g.lineTo(a * .95, b * .95); } g.stroke(); g.globalAlpha /= .55;
}
export function pearlBall(g, x, y, r, t = 0) {
  const q = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.55, '#ffe6f4'); q.addColorStop(1, '#c79ce0'); g.fillStyle = q; g.strokeStyle = '#6a4a8a'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = `rgba(150,240,255,${.35 + .2 * Math.sin(t * .12)})`; g.beginPath(); g.arc(x + r * .3, y + r * .35, r * .32, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .35, y - r * .4, r * .24, 0, TAU); g.fill();
}
/** 앞에서 본 조개. o = 벌어진 정도 0~1, c = 속에 든 것 */
function shell(g, x, y, R, o, t, c, shake = 0) {
  g.save(); g.translate(x + (shake ? Math.sin(t * 1.9) * 1.4 : 0), y);
  if (o > .12) { g.save(); g.translate(0, -5); fan(g, R, 10 + R * 1.25 * o, '#ffc4dc', '#ff8fb8', '#7a2f5a'); g.restore(); if (c) { g.fillStyle = 'rgba(255,250,210,.4)'; g.beginPath(); g.arc(0, -12, 12 + Math.sin(t * .1) * 1.5, 0, TAU); g.fill(); if (c === 'key') { g.fillStyle = '#ffd040'; g.fillRect(-1.5, -17, 3, 10); g.beginPath(); g.arc(0, -18, 4, 0, TAU); g.fill(); } else if (c === 'food') { g.fillStyle = '#ff5a5a'; g.beginPath(); g.arc(0, -12, 5, 0, TAU); g.fill(); g.fillStyle = '#5ac84a'; g.fillRect(-.6, -20, 1.6, 4); } else pearlBall(g, 0, -12, c === 'crystal' ? 6.5 : 5, t); } }
  else fan(g, R, TOPH, '#fff0f8', '#d88cc4', '#6a3a6a');
  const q = g.createLinearGradient(0, -8, 0, 2); q.addColorStop(0, '#ffeaf6'); q.addColorStop(1, '#c878b4'); g.fillStyle = q; g.strokeStyle = '#6a3a6a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-R, -6); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-R + (i + .5) * R / 3, -9.6 + (i % 2) * 5, -R + (i + 1) * R / 3, -6); g.quadraticCurveTo(R * .8, 3, 0, 3); g.quadraticCurveTo(-R * .8, 3, -R, -6); g.closePath(); g.fill(); g.stroke();
  g.restore();
}

export function pearlProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, clamp, overlap, item, hurtPlayer, bitCount } = C, P = () => C.P(), top = q => q.y - TOPH;
  const phase = q => (W.cT + q.ph) % CYC, isShut = q => phase(q) >= OPEN + WARN;
  return {
    reset() { W.clams = []; W.jaws = []; W.homes = []; W.folk = []; W.cT = 0; if (P()) P().clam = null; },
    add(e, x, y) {
      if (e.t === 'clam') W.clams.push({ x, y, R: (e.r || 1.4) * T, ph: e.ph || 0, c: e.c, id: e.id, o: 1 });
      else if (e.t === 'jaw') W.jaws.push({ x, y, y1: e.y1 * T, ph: e.ph || 0, o: 1 });
      else if (e.t === 'house') W.homes.push({ x, y, k: e.k || 0 });
      else if (e.t === 'folk') W.folk.push({ x, y, s: e.s, t: x % 97, hop: 0, near: 0 });
      else return false; return true;
    },
    skip() {},
    /** 닫힌 조개 위에 내려앉기 */
    land(o, pb, drop) {
      const was = o.clam; o.clam = null; if (o.on || o.vy < 0 || drop) return;
      for (const q of W.clams) if (isShut(q) && Math.abs(cx(o) - q.x) < q.R && pb <= top(q) + (was === q ? 4 : 3) && o.y + o.h >= top(q)) { o.y = top(q) - o.h; o.vy = 0; o.on = true; o.ground = 2; o.clam = q; return; }
    },
    update() {
      const p = P(); W.cT++;
      for (const s of W.eshots) if (s.k === 'pearl') {   // 진주: 벽에 튕기고, 쳐서 되돌릴 수 있다
        s.life0 = s.life0 || s.life; const x0 = T, x1 = W.map.pw - T; if (W.boss) { if (s.x < x0) { s.x = x0; s.vx = Math.abs(s.vx); } if (s.x + s.w > x1) { s.x = x1 - s.w; s.vx = -Math.abs(s.vx); } const f = W.map.ph - 3 * T; if (s.y + s.h > f && s.vy > 0) { s.y = f - s.h; s.vy = s.g ? -3.1 : -s.vy; } if (s.y < 8) { s.y = 8; s.vy = Math.abs(s.vy); } }
        const u = W.shots.find(u => u.dmg > 0 && u.life > 0 && u.k !== 'pearl' && u.k !== 'star' && overlap(u, s)); if (!u) continue;
        s.life = 0; const b = W.boss, a = b && !b.dead ? Math.atan2(cy(b) - cy(s), cx(b) - cx(s)) : cx(s) > cx(p) ? 0 : Math.PI; sfx.guard(); FX.stars(cx(s), cy(s), 5, '#ffd0f0'); FX.text(cx(s), s.y - 6, '되돌리기!', '#ffd0f0'); C.shot({ k: 'pearl', x: s.x, y: s.y, w: s.w, h: s.h, vx: Math.cos(a) * 4.2, vy: Math.sin(a) * 4.2, life: 110, dmg: 16 + (s.big ? 10 : 0), pow: s.big ? 2 : 1, wallStop: !b });
      }
      for (const q of W.clams) {
        const f = phase(q), goal = f < OPEN + WARN ? 1 : 0, near = Math.abs(cx(p) - q.x) < 190; q.o += (goal - q.o) * (goal ? .3 : .6); q.warn = f >= OPEN && f < OPEN + WARN;
        if (f === OPEN + WARN) { if (near) sfx.stone(); if (Math.abs(cx(p) - q.x) < q.R - 4 && p.y + p.h > top(q) + 2 && p.y < q.y) { hurtPlayer(10, q.x); p.y = top(q) - p.h; p.vy = -4; p.springT = 20; } }
        if (f === CYC - 20 && p.clam === q && !W.clTold) { W.clTold = true; C.toast('곧 열려요! 위로 튕겨 올라가요!', 1300); }
        if (f === 0 && p.clam === q) { p.clam = null; p.on = false; p.vy = p.swim ? -5 : -8.6; p.leap = 34; p.springT = 34; p.airJ = 1; if (p.state !== 'normal') p.state = 'normal'; p.sqx = .75; p.sqy = 1.3; sfx.jump(); sfx.puff(); FX.text(q.x, top(q) - 18, '퐁!', '#ffd0f0'); FX.stars(q.x, top(q), 7, '#ffd0f0'); }
        if (q.c && !isShut(q) && q.o > .6 && Math.abs(cx(p) - q.x) < q.R - 4 && p.y + p.h > q.y - 22 && p.y < q.y) {
          let k = q.c; q.c = null; sfx.fanfare(); FX.stars(q.x, q.y - 14, 8, '#ffe0f4'); if (k === 'crystal' && (W.crystals.has(q.id) || C.gotCrystal(q.id))) k = 'food';
          if (k === 'bits') for (let i = 0; i < 3; i++) W.items.push(item('bit', q.x - 5, q.y - 20, { vx: (i - 1) * 1.2, vy: -3 })); else W.items.push(item(k, q.x - 6, q.y - 22, { phys: true, vy: -2.6, id: q.id }));
        }
      }
      for (const q of W.jaws) {
        const f = phase(q), goal = f < OPEN + WARN ? 1 : 0; q.o += (goal - q.o) * (goal ? .2 : .6); q.warn = f >= OPEN && f < OPEN + WARN; const dx = cx(p) - q.x, d = Math.sign(dx) || -p.face, inY = p.y + p.h > q.y && p.y < q.y1;
        if (f === OPEN + WARN && Math.abs(dx) < 210) { sfx.stone(); if (Math.abs(dx) < 15 && inY) hurtPlayer(12, q.x - d); }
        if (isShut(q) && Math.abs(dx) < 21 && inY) { p.x = q.x + d * 21 - p.w / 2; if (p.vx * d < 0) p.vx = 0; }
      }
      for (const q of W.folk) { q.t++; const d = Math.hypot(cx(p) - q.x, p.y + p.h - q.y), n = d < 60; q.near = clamp(q.near + (n ? .08 : -.08), 0, 1); if (n && q.hop <= 0 && q.t % 50 === 0) q.hop = 1; if (q.hop > 0) q.hop -= .05; }
    },
    drawBack(g, x, y, w, h, t) { for (const q of W.homes) if (q.x > x - 60 && q.x < x + w + 60) house(g, q, t); },
    draw(g, x, w, t) {
      for (const q of W.folk) if (q.x > x - 90 && q.x < x + w + 90) folk(g, q, t);
      for (const q of W.clams) if (q.x > x - 60 && q.x < x + w + 60) shell(g, q.x, q.y, q.R, q.o, t, q.c, q.warn || isShut(q) && phase(q) > CYC - 24);
      for (const q of W.jaws) if (q.x > x - 60 && q.x < x + w + 60) { const m = (q.y + q.y1) / 2, L = m - q.y, c = L * (1 - q.o * .72), sh = q.warn ? Math.sin(t * 1.9) * 1.6 : 0; for (const s of [-1, 1]) { g.save(); g.translate(q.x + sh, s < 0 ? q.y : q.y1); g.scale(1, s); fan(g, 20, c, q.warn ? '#ffd0a0' : '#ffe6f4', q.warn ? '#ff8a6a' : '#b88ad8', '#5a3a7a', 6); g.fillStyle = '#fff'; g.strokeStyle = '#5a3a7a'; g.lineWidth = 1; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 10 - 3.4, -c * .9); g.lineTo(i * 10, -c * .9 - 5); g.lineTo(i * 10 + 3.4, -c * .9); g.fill(); g.stroke(); } g.restore(); } }
    }
  };
}
function house(g, q, t) {
  g.save(); g.translate(q.x, q.y); g.lineJoin = 'round'; const P3 = [['#ffe2ee', '#f0a0c4', '#7a3a62'], ['#e2ecff', '#98aef0', '#3a4a8a'], ['#fff2cc', '#f0c070', '#8a5a2a']][q.k % 3];
  if (q.k % 3 === 0) fan(g, 34, 52, P3[0], P3[1], P3[2], 9);
  else { const n = q.k % 3 === 1 ? 4 : 3; for (let i = 0; i < n; i++) { const w = 30 - i * (24 / n), y = -i * 17; const G = g.createLinearGradient(-w, 0, w, 0); G.addColorStop(0, P3[0]); G.addColorStop(1, P3[1]); g.fillStyle = G; g.strokeStyle = P3[2]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(-w - 3, y - 15, -w + 6, y - 19); g.lineTo(w - 6, y - 19); g.quadraticCurveTo(w + 3, y - 15, w, y); g.closePath(); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(-6, -n * 17 - 1); g.lineTo(3, -n * 17 - 15); g.lineTo(6, -n * 17 - 1); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#5a3a5a'; g.strokeStyle = P3[2]; g.lineWidth = 1.6; g.beginPath(); g.roundRect(-8, -21, 16, 21, [8, 8, 0, 0]); g.fill(); g.stroke(); g.fillStyle = '#ffd040'; g.beginPath(); g.arc(4.5, -9, 1.2, 0, TAU); g.fill(); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(0, -36, 5, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(-5, -36); g.lineTo(5, -36); g.moveTo(0, -41); g.lineTo(0, -31); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-30, -26); g.quadraticCurveTo(0, -18 + Math.sin(t * .03) * 1.5, 30, -26); g.stroke(); for (let i = 0; i < 7; i++) { const u = i / 6; g.fillStyle = i % 2 ? '#ffd0f0' : '#fff'; g.beginPath(); g.arc(-30 + u * 60, -26 + 16 * u * (1 - u), 1.9, 0, TAU); g.fill(); } g.restore();
}
function folk(g, q, t) {
  const h = Math.sin(Math.max(0, q.hop) * Math.PI) * 7, b = Math.sin(t * .08 + q.x) * .8, Y = q.y - h; g.save(); g.translate(q.x, Y); g.strokeStyle = '#6a3a5a'; g.lineWidth = 1.1; g.lineCap = 'round';
  g.fillStyle = '#ffb870'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 4, -1.4, 3, 1.8, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(s * 9, -8); g.lineTo(s * 13, -8 - q.near * 7 + Math.sin(t * .35) * 2 * q.near); g.stroke(); }
  g.save(); g.translate(0, -9 + b * .3); fan(g, 10, 11, '#fff4d8', '#f4b860', '#6a3a5a', 5); g.restore(); g.fillStyle = '#ffe0c0'; g.beginPath(); g.ellipse(0, -8, 8.4, 5.4, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#2a1a2a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 3, -8.6, 1, t % 130 < 5 ? .2 : 1.6, 0, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,110,130,.6)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 5.4, -6.4, 1.2, 0, TAU); g.fill(); } g.beginPath(); g.arc(0, -6.8, 1.5, .1, Math.PI - .1); g.stroke(); g.restore();
  if (q.near > .05 && q.s) { g.save(); g.globalAlpha *= q.near; g.font = '7px Jua, sans-serif'; const w = g.measureText(q.s).width + 12, y = q.y - 40; g.fillStyle = '#fff'; g.strokeStyle = '#6a3a5a'; g.lineWidth = 1; g.beginPath(); g.roundRect(q.x - w / 2, y, w, 14, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(q.x - 3, y + 13.6); g.lineTo(q.x, y + 18); g.lineTo(q.x + 3, y + 13.6); g.fill(); g.fillStyle = '#4a2a4a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.s, q.x, y + 7.4); g.restore(); }
}

/* ---------- 적 ---------- */
export function drawPearlEnemy(g, e, t) {
  if (e.k === 'spitClam') { const f = e.t % 170, o = f > 118 ? Math.min(1, (f - 118) / 20) : f < 14 ? 1 - f / 14 : 0; shell(g, 0, 0, 10, o, t, null, f > 140); if (o > .3) pearlBall(g, 3, -10, 4 * o, t); else { g.fillStyle = '#2a1a2a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 3.4 + 1, -10, 1.3, 1.9, 0, 0, TAU); g.fill(); } g.strokeStyle = '#2a1a2a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6, -14); g.lineTo(-1, -12.4); g.moveTo(8, -14); g.lineTo(3, -12.4); g.stroke(); } return true; }
  if (e.k === 'spinStar') { g.save(); g.translate(0, -7); g.rotate(t * .13); g.fillStyle = '#ff9a5a'; g.strokeStyle = '#8a3a1a'; g.lineWidth = 1.1; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 4.6 : 10; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe0a0'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; g.beginPath(); g.arc(Math.cos(a) * 6, Math.sin(a) * 6, 1.1, 0, TAU); g.fill(); } g.restore(); g.fillStyle = '#fff'; g.strokeStyle = '#8a3a1a'; g.lineWidth = .7; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 2.2 + 1, -8, 1.9, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#1a1a1a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 2.2 + 1.6, -8, .9, 0, TAU); g.fill(); } return true; }
  return false;
}

MORE_ENEMY.push(drawPearlEnemy);

/* ---------- 보스: 진주 조개 여왕. 쏜 진주를 삼켜 되돌려 주면 진주 막이 깨진다 ---------- */
export function pearlBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, overlap, bossBrain, bossTouch, dropBits, toast } = C, { floor, bubbles, tent } = H, P = () => C.P();
  const throwP = (b, a, sp, o = {}) => { const r = o.big ? 11 : 7; W.eshots.push(Object.assign({ k: 'pearl', inh: true, x: cx(b) - r, y: b.y + 14 - r, w: r * 2, h: r * 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 210, dmg: o.big ? 13 : 9 }, o)); };
  const ACTS = [
    { id: 'pearls', w: 3, must: b => (b.dry || 0) >= 2, run(b, t) {   // 진주 던지기
      if (t === 1) { b.tele = 24; b.dry = 0; if (!b.tip) { b.tip = true; toast('진주를 빨아들여서 여왕에게 되돌려 줘요!', 2000); } } const n = b.phase === 1 ? 3 : 5; if (t >= 24 && t < 24 + n * 20 && (t - 24) % 20 === 0) { throwP(b, Math.atan2(cy(P()) - b.y - 14, cx(P()) - cx(b)) + rnd(-.12, .12), b.phase === 1 ? 2 : 2.4); sfx.spit(); b.sy = 1.08; } else b.sy += (1 - b.sy) * .2; return t > (b.phase === 1 ? 150 : 180); } },
    { id: 'big', w: 2.2, run(b, t) {   // 통통 튀는 왕진주
      if (t === 1) { b.tele = 30; b.warn = 28; b.dry = 0; } if (t === 30 || t === 74 && b.phase === 2) { const d = Math.sign(cx(P()) - cx(b)) || 1; throwP(b, -Math.PI / 2 + d * .7, 3.2, { big: true, g: .075, life: 330 }); sfx.cannon(); Cam.shake(1.5, 6); } return t > (b.phase === 1 ? 110 : 150); } },
    { id: 'hop', w: 2.2, run(b, t) {   // 껍데기를 닫고 쿵쿵 뛰어온다
      if (t === 1) { b.tele = 26; b.warn = 26; b.shut = true; b.hops = 0; b.dry = (b.dry || 0) + 1; sfx.stone(); } if (t < 26) { b.sx = 1.1; b.sy = .88; return; } if (b.on && !b.air) { if (b.hops >= (b.phase === 1 ? 2 : 3)) { b.shut = false; b.sx = b.sy = 1; return true; } if (t % 12) return; b.air = true; b.on = false; b.hops++; b.vy = -5; b.vx = clamp((cx(P()) - cx(b)) / 44, -3.2, 3.2); b.sx = .92; b.sy = 1.1; sfx.jump(); }
      else if (b.on) { b.air = false; b.vx = 0; b.sx = 1.16; b.sy = .84; sfx.stone(); Cam.shake(3, 10); for (const d of [-1, 1]) W.eshots.push({ k: 'surf', dir: d, x: cx(b) + d * 22 - 8, y: floor() - 24, w: 16, h: 24, vx: d * 2.4, vy: 0, life: 70, dmg: 10 }); } } },
    { id: 'spin', w: 2, run(b, t) {   // 닫힌 채 팽이처럼 미끄러진다
      if (t === 1) { b.tele = 34; b.warn = 34; b.shut = true; b.turns = 0; b.dry = (b.dry || 0) + 1; } if (t < 34) { b.shk = 1; return; } b.shk = 0; if (t === 34) { b.vx = (Math.sign(cx(P()) - cx(b)) || 1) * (b.phase === 1 ? 3.6 : 4.4); b.keepVx = true; b.fast = true; sfx.dash(); } b.sx = .82 + Math.abs(Math.sin(t * .4)) * .3; if (t % 4 === 0) bubbles(cx(b), floor() - 6, 2);
      if (b.hitWall) { b.vx = -b.hitWall * Math.abs(b.v0 || 3.6); b.turns++; sfx.stone(); Cam.shake(2, 6); } if (Math.abs(b.vx) > 1) b.v0 = b.vx; if (b.turns >= 2 && Math.abs(cx(b) - W.map.pw / 2) < 30 || t > 300) { b.fast = false; b.shut = false; b.vx = 0; b.sx = 1; return true; } } },
    { id: 'traps', w: 2.2, run(b, t) {   // 발밑에서 조개가 덥석
      if (t === 1) { b.tele = 24; b.warn = 24; b.dry = (b.dry || 0) + 1; } const n = b.phase === 1 ? 3 : 5; if (t >= 18 && t < 18 + n * 24 && (t - 18) % 24 === 0) { const x = clamp(cx(P()) + P().vx * 12, T * 2, W.map.pw - T * 2); tent(x, 38, { bite: true, x: x - 18, w: 36, h: 54, y: floor() - 54, life: 34, life0: 34, dmg: 12, onFire: () => sfx.stone() }); } return t > (b.phase === 1 ? 130 : 170); } },
    { id: 'ring', w: 2.6, p2: true, run(b, t) {   // 진주 목걸이가 터지듯 퍼진다: 한꺼번에 많이 삼킬 기회
      if (t === 1) { b.tele = 34; b.warn = 34; b.dry = 0; sfx.void(); } if (t === 36 || t === 84) { const o = t === 84 ? .3 : 0; for (let i = 0; i < 10; i++) throwP(b, i * TAU / 10 + o, 1.5, { life: 130 }); sfx.fanfare(); Cam.shake(2, 8); } return t > 160; } }
  ];
  const crack = (b, n, dmg) => { b.veil = Math.max(0, b.veil - n); b.hp = Math.max(1, b.hp - dmg); b.flash = 8; sfx.break(); Cam.shake(2.5, 8); FX.stars(cx(b), cy(b), 10, '#ffd0f0'); FX.text(cx(b), b.y - 12, b.veil ? '쨍!' : '와장창!', '#ffe066'); };
  return b => {
    if (b.veil === undefined) b.veil = b.veil0 = 3; if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('여왕의 진주가 보랏빛으로 빛나요!'); sfx.void(); }
    b.vy = Math.min(6, b.vy + .2); b.x += b.vx; b.y += b.vy; b.hitWall = 0; const x1 = W.map.pw - T - 2 - b.w; if (b.x < T + 2) { b.x = T + 2; b.hitWall = -1; } if (b.x > x1) { b.x = x1; b.hitWall = 1; } if (b.y < 20) { b.y = 20; b.vy = 0; } b.on = false; if (b.y + b.h >= floor()) { b.y = floor() - b.h; b.vy = 0; b.on = true; }
    if (b.dizzy > 0) { b.dizzy--; b.lockFace = true; b.vx *= .8; if (b.dizzy === 0) { b.lockFace = false; b.veil = b.veil0 = b.phase === 1 ? 3 : 4; b.wear = 0; b.idle = 30; sfx.guard(); FX.stars(cx(b), cy(b), 10, '#ffd0f0'); } return bossTouch(b, 5); }
    for (const s of W.shots) if (s.life > 0 && (s.k === 'pearl' || s.k === 'star')) {
      if (s.k === 'pearl') { const a = Math.atan2(cy(b) - cy(s), cx(b) - cx(s)); s.vx += (Math.cos(a) * 4.4 - s.vx) * .2; s.vy += (Math.sin(a) * 4.4 - s.vy) * .2; } if (!overlap(s, b)) continue; s.life = 0;
      crack(b, s.k === 'star' ? 1 + (s.lv || 1) : s.pow || 1, s.k === 'star' ? 10 + 6 * (s.lv || 1) : 8);
    }
    if (b.wear > 50) { b.wear = 0; crack(b, 1, 0); }   // 힘으로 두드려도 조금씩 금이 간다
    if (b.veil <= 0) { b.act = null; b.shut = b.fast = b.keepVx = b.air = false; b.sx = b.sy = 1; b.shk = 0; b.vx = 0; b.dizzy = 280; W.eshots = W.eshots.filter(s => s.k !== 'pearl'); sfx.boom(); Cam.shake(5, 16); FX.burst(cx(b), cy(b), '#ffd0f0', 26, 3.2); dropBits(cx(b), b.y, 2); toast('진주 막이 깨졌어요! 지금이에요!', 1500); return; }
    bossBrain(b, ACTS, [50, 28]); if (!b.act) { b.shut = false; b.fast = false; b.air = false; b.vx *= .8; } bossTouch(b, b.fast ? 15 : b.shut ? 12 : 9);
  };
}
export function drawQueen(g, b, t, calmFace) {
  const X = b.x + b.w / 2, B = b.y + b.h, p2 = b.phase === 2 && !b.calm, down = b.dizzy > 0, ol = '#5a2a5a', f = b.face || -1, sway = Math.sin(t * .05) * 2, up = b.tele > 0 || b.act && b.act.id === 'ring' ? 12 : 0;
  const art = !b.calm && body(g, 'queen', b, t); g.save(); g.translate(X, B); if (b.calm) g.scale(.8, .8); g.lineCap = 'round'; g.lineJoin = 'round';
  if (art) {} else if (b.shut) { fan(g, 34, 42, p2 ? '#d8b0ff' : '#ffe6f4', p2 ? '#8a5ad8' : '#e07ab8', ol, 9); g.fillStyle = '#2a1030'; g.beginPath(); g.ellipse(0, -12, 26, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#ffe066'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 9 + f * 3, -12, 4, 2.6, 0, 0, TAU); g.fill(); } }
  else {
    g.save(); g.translate(0, -8); g.rotate(down ? Math.sin(t * .1) * .05 : 0); fan(g, 40, 62, p2 ? '#e8d0ff' : '#fff0f8', p2 ? '#a070e8' : '#ff9ac8', ol, 9); g.restore();
    g.save(); g.translate(sway * .5, down ? 5 : 0); if (down) g.rotate(.16);
    g.strokeStyle = ol; g.lineWidth = 1.5; g.fillStyle = p2 ? '#7a4ad0' : '#e0609c'; g.beginPath(); g.moveTo(-9, -30); g.quadraticCurveTo(-15, -14, -19, -4); g.lineTo(19, -4); g.quadraticCurveTo(15, -14, 9, -30); g.closePath(); g.fill(); g.stroke();
    for (const s of [-1, 1]) for (const [c, w] of [[ol, 6.4], ['#fff0f6', 4.2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(s * 9, -26); if (down) g.quadraticCurveTo(s * 18, -20, s * 20, -9); else g.quadraticCurveTo(s * 19, -22 - up * .4, s * (20 + sway * .4), -28 - up); g.stroke(); }
    g.fillStyle = p2 ? '#5a3ab0' : '#c04a98'; g.strokeStyle = ol; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-14, -44); g.quadraticCurveTo(-24, -26 + sway, -17, -17); g.quadraticCurveTo(0, -30, 17, -17); g.quadraticCurveTo(24, -26 - sway, 14, -44); g.closePath(); g.fill(); g.stroke();
    const q = g.createRadialGradient(-5, -48, 2, 0, -42, 16); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#ffd8ea'); g.fillStyle = q; g.beginPath(); g.arc(0, -42, 13.5, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = p2 ? '#5a3ab0' : '#c04a98'; g.beginPath(); g.moveTo(-14, -42); g.quadraticCurveTo(-13, -58, 0, -57); g.quadraticCurveTo(13, -58, 14, -42); g.quadraticCurveTo(8, -50, 0, -51); g.quadraticCurveTo(-8, -50, -14, -42); g.fill(); g.stroke();
    g.fillStyle = '#ffd040'; g.strokeStyle = '#8a5a08'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10, -55); g.lineTo(-12, -67); g.lineTo(-5, -60); g.lineTo(0, -70); g.lineTo(5, -60); g.lineTo(12, -67); g.lineTo(10, -55); g.closePath(); g.fill(); g.stroke(); pearlBall(g, 0, -70, 3, t); pearlBall(g, -12, -67, 2, t); pearlBall(g, 12, -67, 2, t);
    if (b.calm) calmFace(g, 0, -42, 5.4, 3.6, t, 8);
    else { g.strokeStyle = ol; for (const s of [-1, 1]) { const x = s * 5.4 + f; if (down) { g.lineWidth = 1.2; g.beginPath(); for (let a = 0; a < 9; a++) g.lineTo(x + Math.cos(a + t * .2) * a * .4, -42 + Math.sin(a + t * .2) * a * .4); g.stroke(); } else { g.fillStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, -42, 3.4, 4, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = p2 ? '#c01060' : '#4a1a5a'; g.beginPath(); g.arc(x + f * 1.1, -41.4, 1.9, 0, TAU); g.fill(); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - s * 4, -45); g.lineTo(x + s * 4, -48); g.stroke(); } } g.fillStyle = '#c02a5a'; g.beginPath(); g.ellipse(f, -34.6, down ? 2.4 : 3.2, down ? 3 : 1.6, 0, 0, TAU); g.fill(); }
    for (let i = -2; i <= 2; i++) pearlBall(g, i * 4.4, -27 + (4 - i * i) * .9, 2.2, t); g.restore();
  }
  if (!art) { const G = g.createLinearGradient(0, -14, 0, 2); G.addColorStop(0, '#fff0f8'); G.addColorStop(1, p2 ? '#8a5ad8' : '#d870b0'); g.fillStyle = G; g.strokeStyle = ol; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-37, -10); for (let i = 0; i < 8; i++) g.quadraticCurveTo(-37 + (i + .5) * 9.25, -15 + (i % 2) * 7, -37 + (i + 1) * 9.25, -10); g.quadraticCurveTo(30, 1, 0, 1); g.quadraticCurveTo(-30, 1, -37, -10); g.closePath(); g.fill(); g.stroke(); }
  if (!b.calm && b.veil > 0 && !b.shut) { const a = b.veil / (b.veil0 || 4); g.fillStyle = `rgba(255,200,240,${.1 + .1 * a})`; g.strokeStyle = `rgba(255,255,255,${.35 + .4 * a})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -40, 52, 52, 0, 0, TAU); g.fill(); g.stroke(); if (a < 1) { g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < (b.veil0 - b.veil) * 2; i++) { const A = i * 2.1 + .4, x = Math.cos(A) * 42, y = -34 + Math.sin(A) * 44; g.moveTo(x, y); g.lineTo(x * .8 + 4, -34 + (y + 34) * .8); g.lineTo(x * .7 - 3, -34 + (y + 34) * .62); } g.stroke(); } }
  if (!b.calm && b.veil > 0) for (let i = 0; i < b.veil; i++) { const a = t * .03 + i * TAU / b.veil; pearlBall(g, Math.cos(a) * 53, -38 + Math.sin(a) * 50, 4, t); }
  g.restore();
}
export function drawPearlShot(g, s, t) {
  if (s.k === 'pearl') { const X = s.x + s.w / 2, Y = s.y + s.h / 2; if (s.inh) { g.strokeStyle = `rgba(255,255,255,${.35 + .3 * Math.sin(t * .2)})`; g.lineWidth = 1.2; g.beginPath(); g.arc(X, Y, s.w / 2 + 3, 0, TAU); g.stroke(); } pearlBall(g, X, Y, s.w / 2, t); return true; }
  if (s.k === 'tent' && s.bite) { const X = s.x + s.w / 2; if (s.wait > 0) { g.fillStyle = `rgba(255,80,90,${.16 + .12 * Math.sin(t * .5)})`; g.fillRect(s.x, s.y, s.w, s.h); shell(g, X, s.base, 18, Math.max(.2, 1 - s.wait / 38), t, null, true); } else { const u = s.life0 - s.life, up = Math.min(1, u / 5) * Math.min(1, s.life / 8); shell(g, X, s.base - 26 * up, 20, u < 6 ? 1 : 0, t, null); } return true; }
  return false;
}

/* ---------- 구역 ---------- */
const FL = 21, clam = (x, y, c, ph = 0, id) => ({ t: 'clam', x, y, ph, ...(c ? { c } : {}), ...(id !== undefined ? { id } : {}) }), jaw = (x, y, y1, ph = 0) => ({ t: 'jaw', x, y, y1, ph }), home = (x, y, k = 0) => ({ t: 'house', x, y, k }), who = (x, y, s) => ({ t: 'folk', x, y, s });
/** 조개 문이 여닫히는 골목 */
const alley = (w, xs, ens = [], ex = []) => ({ w, p: [['rect', 1, 0, w - 1, 9, '#'], ['rect', 1, 15, w - 1, FL, '#']], e: [...xs.map((x, i) => jaw(x, 9, 15, i * 70)), ...ens.map(q => en(...q)), ...ex] });
/** 물 밖 부두(윗면 11줄) */
const quay = (w, ex = [], p = []) => ({ w, p: [['rect', 0, 11, w, FL, '#'], ...p], e: ex });
/** 물 위에 줄지은 조개 징검다리 */
const steps = (n, ens = [], c = []) => ({ w: n * 5 + 1, p: Array.from({ length: n }, (_, i) => ['rect', i * 5 + 2, 12, i * 5 + 4, FL, '#']), e: [...Array.from({ length: n }, (_, i) => clam(i * 5 + 3, 12, c[i], i * 60)), ...ens.map(q => en(...q))] });
/** 조개에 튕겨야 오를 수 있는 높은 언덕 */
const cliff = (ex = []) => ({ w: 26, p: [['rect', 3, 12, 6, FL, '#'], ['rect', 7, 4, 17, FL, '#'], ['rect', 17, 8, 22, FL, '#'], ['rect', 22, 11, 26, FL, '#']], e: [clam(4.5, 12), ...ex] });
const { shore, open, slalom, cave, vault, battle, plug, secret, flow, end } = Q;
export const STAGE24 = {
  '2-4': { id: '2-4', name: '조개 마을', crystals: 5, areas: {
    main: composeSea('pearl', 'sea', '진주 골목', [
      shore(), open(30, [['blubFish', 12, 8], ['spinStar', 24, 11]], [], [home(5, FL, 0), who(9, FL, '어서 와! 조개 마을이야'), home(14, FL, 1), clam(19, FL, 'bits'), home(25, FL, 2)]), alley(26, [7, 15, 22], [['blubFish', 11, 12]]), open(18, [['spitClam', 11, 20]], [], [who(5, FL, '진주는 빨아들일 수 있어'), cr(0, 15, 8)]),
      battle(['spinStar', 'spitClam'], ['blubFish', 'spinStar', 'blubFish'], ['spitClam', 'spinStar', 'spitClam']), slalom([12, 5, 13], [['spinStar', 10, 11], ['jelly', 19, 11]]), alley(36, [6, 13, 20, 30], [['spinStar', 25, 12]], [clam(25, 15, 'crystal', 120, 1)]),
      open(26, [['spitClam', 16, 20], ['bubbleShrimp', 20, 9]], [], [home(5, FL, 2), who(10, FL, '여왕님이 갑자기 화를 내셔'), home(22, FL, 0)]), plug(9, [['spinStar', 11, 13]]), vault(['spinStar', 'blubFish', 'spitClam', 'jelly']), end('a2', ['tornado', 'bubble', 'spark'])
    ]),
    a2: composeSea('pearl', 'sea', '물 위의 조개 시장', [
      quay(20, [home(7, 11, 1), who(11, 11, '닫힌 조개 위에 서 있어 봐!'), home(16, 11, 0)]), steps(5, [['blubFish', 10, 16], ['spinStar', 20, 16]], [null, 'bits']), quay(16, [home(8, 11, 2), en('barrelCrab', 11, 10)], [['rect', 3, 8, 13, 9, '=']]), cliff([food(12, 3), en('spitClam', 14, 3)]),
      open(28, [['spinStar', 9, 16], ['spitClam', 17, 20], ['puffer', 22, 15]], [], [clam(12, FL, 'crystal', 0, 2)]), quay(12, [who(6, 11, '시장은 저 위에도 있단다')]), cliff([home(12, 4, 0), en('barrelCrab', 15, 3)]), steps(6, [['jelly', 15, 16], ['spinStar', 25, 16]], [null, null, 'food']), quay(14, [home(7, 11, 1), en('spitClam', 11, 10)]),
      battle(['spinStar', 'spinStar'], ['puffer', 'spitClam', 'puffer'], ['*spinStar']), quay(10), cliff([cr(3, 12, 0), who(14, 4, '높은 데서 보니 멋지지?')]), end('a3', [])
    ], { sea: 12, start: [3, 9] }),
    a3: composeSea('pearl', 'sea', '여왕님의 진주 길', [
      open(18, [['spitClam', 12, 20]], [], [home(6, FL, 1), who(15, FL, '여왕님을 도와줘!')]), alley(44, [6, 12, 18, 28, 34, 40], [['spinStar', 23, 12], ['blubFish', 31, 12]], [clam(23, 15, 'food', 60)]), battle(['spitClam', 'spinStar', 'spitClam'], ['sawFish', 'spinStar', 'sawFish'], ['*spitClam', 'jelly']),
      cave(38, [[2, 14, 12, 19], [8, 5, 12, 19], [8, 5, 26, 9], [22, 5, 26, 19], [22, 14, 36, 19], [14, 11, 20, 14], [16, 8, 18, 12, 'C']], [['spinStar', 17, 7], ['spitClam', 31, 18]], [jaw(14.5, 5, 9), jaw(30, 14, 19, 90), { t: 'chest', x: 16, y: 13, c: 'bits' }]), vault(['spitClam', 'spinStar', 'spitClam', 'blubFish', 'puffer']),
      open(26, [['spinStar', 8, 9], ['spitClam', 14, 20], ['sawFish', 19, 12]], [], [home(6, FL, 0), home(20, FL, 2), clam(12, FL, 'bits', 80)]), secret(4), flow(30, 1, 9, [['spinStar', 14, 12], ['jelly', 22, 11]], [jaw(18, 9, 15, 40)]), slalom([5, 13, 6], [['spitClam', 9, 20], ['spinStar', 19, 11]]),
      battle(['spinStar', 'blubFish', 'spinStar'], ['*spitClam'], ['sawFish', 'spitClam', 'spinStar']), end('boss', ['tornado', 'sword', 'hammer', 'bubble', 'spark'], '여왕님이 화가 잔뜩 나셨어요')
    ]),
    boss: arena('pearl', 'pearl', 19, 10, { rows: 11 })
  } }
};
