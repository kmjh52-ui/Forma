// 2-2 보스 해적 유령 게: 단단한 보물상자 껍데기를 쓰고 있다. 껍데기가 벗겨지면 허둥지둥 달아난다 (그때가 기회)
import { body } from './bossart.js';
const TAU = Math.PI * 2;
export function crabBoss(C, H) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer } = C, { floor, bubbles } = H, P = () => C.P(), SH = 48;
  const stand = (b, g = .24) => { b.vy = Math.min(7, b.vy + g); b.x += b.vx; b.y += b.vy; b.hitWall = 0; const x0 = T + 2, x1 = W.map.pw - T - 2 - b.w; if (b.x < x0) { b.x = x0; b.hitWall = -1; } if (b.x > x1) { b.x = x1; b.hitWall = 1; } if (b.y < 20) { b.y = 20; b.vy = Math.max(0, b.vy); } const was = b.on; b.on = false; if (b.y + b.h >= floor()) { b.y = floor() - b.h; b.land = !was && b.vy > 1; b.vy = 0; b.on = true; } };
  const pop = (b, d) => { b.shell = 0; b.naked = 300; b.dizzy = 0; b.fast = false; b.lockFace = false; b.keepVx = false; b.ball = false; b.claw = null; b.sx = b.sy = 1; b.spinA = 0; b.shk = 0; b.sh = { x: cx(b), y: cy(b) - 8, vx: d * 2.6, vy: -4.6, r: 0 }; b.vx = -d * 2; b.vy = -2; sfx.break(); sfx.boom(); Cam.shake(3, 10); FX.burst(cx(b), cy(b), '#ffe066', 18, 3); dropBits(cx(b), b.y, 2); toast('껍데기가 벗겨졌어요! 지금이에요!', 1500); };
  const aim = b => Math.atan2(cy(P()) - (cy(b) - 4), cx(P()) - cx(b));
  const ACTS = [
    { id: 'coins', w: 2.4, run(b, t) {   // 금화 뿌리기: 포물선
      if (t === 1) b.tele = 24; const n = b.phase === 1 ? 3 : 5;
      if (t >= 24 && t < 24 + n * 9 && (t - 24) % 9 === 0) { const i = (t - 24) / 9, dx = cx(P()) - cx(b), up = 3.6 + Math.max(0, cy(b) - cy(P())) * .012; W.eshots.push({ k: 'coin', x: cx(b) - 5, y: b.y - 4, w: 10, h: 10, vx: clamp(dx / 88, -3, 3) + (i - (n - 1) / 2) * .5, vy: -up, g: .075, life: 150, dmg: 9, bit: i % 3 === 0 }); sfx.cutter(); b.sy = .9; }
      return t > 84; } },
    { id: 'claw', w: 2.4, run(b, t) {   // 집게 쭉: 겨눈 쪽으로 길게 뻗는다
      if (t === 1) { b.tele = 30; b.warn = 30; b.lockFace = true; } if (t <= 26) { b.face = Math.sign(cx(P()) - cx(b)) || 1; b.claw = { a: aim(b), L: 12, aim: true }; return; }
      const k = b.claw, M = 200; if (!k) return t > (b.phase === 1 ? 96 : 84); if (t === 33) { k.aim = false; sfx.dash(); } if (t < 33) return; k.L = t < 45 ? 12 + (M - 12) * (t - 33) / 12 : t < 54 ? M : M - (M - 12) * (t - 54) / 20;
      const px = cx(P()) - cx(b), py = cy(P()) - cy(b) + 4, u = clamp(px * Math.cos(k.a) + py * Math.sin(k.a), 0, k.L), d = Math.hypot(px - Math.cos(k.a) * u, py - Math.sin(k.a) * u); if (t < 62 && d < (u > k.L - 14 ? 17 : 9)) hurtPlayer(14, cx(b));
      if (t > 74) b.claw = null; } },
    { id: 'rush', w: 2.2, run(b, t) {   // 옆걸음 돌진 → 벽에 쿵 → 껍데기가 벗겨진다
      if (t === 1) { b.tele = 34; b.warn = 34; } if (t < 34) { b.lockFace = t > 22; b.shk = 1; b.sx = 1.08; b.sy = .92; return; }
      if (t === 34) { sfx.dash(); b.fast = true; } b.vx = b.face * (b.phase === 1 ? 3.7 : 4.5); if (t % 4 === 0) bubbles(cx(b) - b.face * 18, floor() - 6, 2);
      if (b.hitWall) { pop(b, -b.hitWall); return true; } } },
    { id: 'slam', w: 2.2, run(b, t) {   // 높이 뛰어 내리찍기 → 바닥 물결
      if (t === 1) { b.tele = 24; b.warn = 24; } if (t < 24) { b.sx = 1.14; b.sy = .84; return; }
      if (t === 24) { b.sx = .9; b.sy = 1.12; b.vy = -6.4; b.on = false; b.vx = clamp((cx(P()) - cx(b)) / 50, -4, 4); sfx.jump(); }
      if (t > 26 && b.on && !b.lt) { b.lt = t; b.vx = 0; b.sx = 1.2; b.sy = .8; sfx.stone(); Cam.shake(4, 12); for (const d of [-1, 1]) W.eshots.push({ k: 'surf', dir: d, x: cx(b) + d * 14 - 8, y: floor() - 24, w: 16, h: 24, vx: d * 2.5, vy: 0, life: 130, dmg: 12 }); if (b.phase === 2 && !b.twice) { b.twice = true; b.lt = 0; b.actT = 6; return; } }
      if (b.lt && t > b.lt + 34) { b.lt = 0; b.twice = false; return true; } } },
    { id: 'ball', w: 2, must: b => !b.balled && (b.count || 0) >= 3, run(b, t) {   // 껍데기 속에 숨어 통통 튀기 → 어지러워 벗겨진다
      if (t === 1) { b.tele = 32; b.warn = 32; b.balled = true; } if (t < 32) { b.sy = .86; b.shk = 1; b.ball = t > 14; return; }
      if (t === 32) { b.ball = true; b.fast = true; b.bn = 0; b.vx = b.face * 3.6; b.vy = -5; sfx.dash(); } b.sx = b.sy = 1; b.shk = 0; b.lockFace = true; b.spinA = (b.spinA || 0) + b.vx * .07;
      if (b.hitWall) { b.vx = -b.hitWall * 3.6; b.bn++; sfx.stone(); Cam.shake(1.5, 5); } else if (!b.vx) b.vx = 3.6 * b.face; if (b.on) { b.vy = -5.4 - (b.bn % 2) * 1.4; b.on = false; b.bn += .5; sfx.stone(); }
      if (b.bn >= (b.phase === 1 ? 4 : 6)) { pop(b, Math.sign(b.vx) || 1); return true; } } },
    { id: 'fleet', w: 2.4, p2: true, must: b => b.phase === 2 && !b.fleeted, run(b, t) {   // 유령선 대포: 줄이 그어진 높이로 포탄이 지나간다
      if (t === 1) { b.tele = 30; b.warn = 30; b.fleeted = true; sfx.void(); }
      if (t >= 20 && t < 160 && (t - 20) % 28 === 0) { const d = (t - 20) / 28 % 2 ? 1 : -1, y = clamp(cy(P()), 30, floor() - 14); W.eshots.push({ k: 'gball', dir: d, x: d > 0 ? T : W.map.pw - T - 16, y: y - 8, w: 16, h: 16, vx: d * 5.4, vy: 0, wait: 46, life: 90, dmg: 12, onFire: () => sfx.cannon() }); }
      return t > 210; } }
  ];
  return b => {
    if (b.shell === undefined) { b.shell = SH; b.naked = 0; }
    if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('유령 게가 파랗게 타올라요!'); sfx.void(); FX.burst(cx(b), cy(b), '#7affe0', 24, 3); }
    if (b.sh) { const s = b.sh; s.vy += .2; s.x += s.vx; s.y += s.vy; s.r += s.vx * .06; if (s.x < 40 || s.x > W.map.pw - 40) { s.vx *= -.7; s.x = clamp(s.x, 40, W.map.pw - 40); } if (s.y > floor() - 13) { s.y = floor() - 13; s.vy *= -.4; s.vx *= .8; s.r *= .8; } }
    if (b.naked > 0) {   // 맨몸: 처음엔 도망, 나중엔 껍데기로 달려간다
      b.naked--; const back = b.naked < 70, tx = back ? b.sh.x : cx(b) + Math.sign(cx(b) - cx(P()) || 1) * 60; b.lockFace = false; const want = clamp((tx - cx(b)) * .06, -1, 1) * (back ? 2.7 : 1.5); b.vx += (want - b.vx) * .12; if (b.hitWall && !back && b.on) { b.vx = -b.hitWall * 2.6; b.vy = -5; } if (b.on && b.t % 46 === 0 && !back) b.vy = -3.4;
      if (back && Math.abs(b.sh.x - cx(b)) < 12 || b.naked === 0) { b.naked = 0; b.sh = null; b.shell = SH + (b.phase === 2 ? 14 : 0); b.vx = 0; b.idle = 30; sfx.guard(); FX.stars(cx(b), cy(b), 8, '#ffe066'); if (b.balled && Math.random() < .6) b.balled = false; if (Math.random() < .4) b.fleeted = false; }
    } else {
      if (b.shell <= 0) { b.act = null; pop(b, Math.sign(cx(b) - cx(P())) || 1); } else { bossBrain(b, ACTS, [56, 34]); if (!b.act) { b.ball = false; b.fast = false; b.claw = null; const d = cx(P()) - cx(b); b.vx += ((Math.abs(d) > 90 ? Math.sign(d) : Math.sin(b.t * .03)) * .9 - b.vx) * .08; } else if (!b.fast && b.on) b.vx *= .8; }
    }
    stand(b); bossTouch(b, b.naked > 0 ? 6 : b.fast ? 18 : 12);
  };
}
/** 상자 껍데기 (가운데 기준) */
function shellBox(g, ghost, crack) {
  g.strokeStyle = '#2e160a'; g.lineWidth = 1.5; const q = g.createLinearGradient(0, -20, 0, 14); q.addColorStop(0, ghost ? '#8ad0c0' : '#d08a4a'); q.addColorStop(1, ghost ? '#3a7a8a' : '#8a4c24'); g.fillStyle = q;
  g.beginPath(); g.moveTo(-22, 13); g.lineTo(-23, -6); g.quadraticCurveTo(-22, -23, 0, -23); g.quadraticCurveTo(22, -23, 23, -6); g.lineTo(22, 13); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(46,22,10,.6)'; g.lineWidth = 1; g.beginPath(); for (const y of [-14, 3]) { g.moveTo(-22, y); g.lineTo(22, y); } g.stroke();
  g.fillStyle = '#ffcc33'; g.strokeStyle = '#7a4a08'; g.lineWidth = 1; g.beginPath(); g.rect(-23.4, -7, 46.8, 4.4); g.fill(); g.stroke(); for (const x of [-16, 11]) { g.beginPath(); g.rect(x, -21.5, 5, 34.5); g.fill(); g.stroke(); } g.fillStyle = '#fff2b0'; for (const x of [-13.5, 13.5]) for (const y of [-16, 0, 9]) { g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); }
  g.fillStyle = '#ffe066'; g.beginPath(); g.roundRect(-5, -9, 10, 10, 2); g.fill(); g.stroke(); g.fillStyle = '#3a1e08'; g.beginPath(); g.arc(0, -5, 1.8, 0, TAU); g.fill(); g.fillRect(-.8, -5, 1.6, 4);
  if (crack) { g.strokeStyle = '#1e0c04'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-9, -22); g.lineTo(-5, -15); g.lineTo(-10, -9); g.moveTo(8, 12); g.lineTo(4, 5); g.lineTo(9, 1); g.stroke(); }
}
function pincer(g, x, y, s, a, open, c, ol) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = c; g.strokeStyle = ol; g.lineWidth = 1.4 / s; for (const d of [-1, 1]) { g.save(); g.rotate(d * open); g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-3, d * 11, 9, d * 9); g.quadraticCurveTo(15, d * 6, 17, d * .8); g.quadraticCurveTo(9, d * 4, 5, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.restore(); }
export function drawCrab(g, b, t, calmFace) {
  const X = b.x + b.w / 2, Y = b.y + b.h / 2, f = b.face || -1, gh = b.phase === 2 && !b.calm, c = b.calm ? '#ff8a5a' : gh ? '#4ae0d0' : '#ff7a5a', lit = b.calm ? '#ffc8a0' : gh ? '#c8fff4' : '#ffbca0', ol = gh ? '#0e4a58' : '#5a1a14', on = !(b.naked > 0), run = b.calm ? 0 : t * (b.fast ? .9 : .3);
  if (b.claw && b.claw.aim) { g.save(); g.translate(X, Y - 4); g.rotate(b.claw.a); g.fillStyle = `rgba(255,70,80,${.2 + .14 * Math.sin(t * .6)})`; g.fillRect(0, -8, 206, 16); g.restore(); }
  if (b.sh) { g.save(); g.translate(b.sh.x, b.sh.y); g.rotate(b.sh.r); shellBox(g, gh, true); g.restore(); }
  if (!b.calm && body(g, 'crab', b, t)) return; g.save(); g.translate(X, Y);
  if (gh) { const G = g.createRadialGradient(0, 0, 8, 0, 0, 46); G.addColorStop(0, 'rgba(90,255,225,.38)'); G.addColorStop(1, 'rgba(90,255,225,0)'); g.fillStyle = G; g.fillRect(-46, -46, 92, 92); }
  if (b.ball) { shellBox(g, gh, false); return g.restore(); }
  g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = Math.sin(run + i * 2 + s) * 3, x0 = s * (9 + i * 2), x1 = s * (18 + i * 5) + w; for (const [col, lw] of [[ol, 5.4], [c, 3.4]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, 9); g.lineTo(x1, 6 - i); g.lineTo(x1 + s * 2, 17); g.stroke(); } }
  if (on) { g.save(); g.translate(-f * 3, -10); shellBox(g, gh, !b.calm && b.shell < 34); g.restore(); } else { g.fillStyle = lit; g.strokeStyle = ol; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8, 6); g.quadraticCurveTo(-f * 22, -6, -f * 15, -15); g.quadraticCurveTo(-f * 6, -14, 8, 4); g.fill(); g.stroke(); }
  const q = g.createLinearGradient(0, -2, 0, 16); q.addColorStop(0, lit); q.addColorStop(.6, c); g.fillStyle = q; g.strokeStyle = ol; g.lineWidth = 1.5; g.beginPath(); g.ellipse(f * 3, 8, 16, 9, 0, 0, TAU); g.fill(); g.stroke();
  // 눈자루 · 두건
  const ex = f * 4; for (const s of [-1, 1]) { for (const [col, lw] of [[ol, 5], [c, 3]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(ex + s * 6, 3); g.lineTo(ex + s * 7.5, -5); g.stroke(); } }
  if (b.calm) { calmFace(g, ex, -6, 7.5, 5, t, 14); }
  else for (const s of [-1, 1]) { const x = ex + s * 7.5, y = -7; g.fillStyle = '#fff'; g.strokeStyle = ol; g.lineWidth = 1.1; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.stroke(); if (!on) { g.strokeStyle = '#2a0a18'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - 2.4, y - 2.4); g.lineTo(x + 2, y); g.lineTo(x - 2.4, y + 2.4); g.stroke(); } else { g.fillStyle = gh ? '#008a9a' : '#1a1a26'; g.beginPath(); g.arc(x + f * 1.6, y + .8, 2.5, 0, TAU); g.fill(); g.strokeStyle = ol; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4.6, y - 4.6 + (s * f > 0 ? 0 : 1.6)); g.lineTo(x + 4.6, y - 4.6 + (s * f > 0 ? 1.6 : 0)); g.stroke(); } }
  if (!b.calm) { g.fillStyle = '#5a1420'; g.beginPath(); g.ellipse(ex, 10, on ? 5 : 3.4, on ? 2 : 3.4, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; for (const d of [-2.6, 1]) if (on) g.fillRect(ex + d, 8.4, 1.7, 1.7); }
  g.fillStyle = '#e8303e'; g.strokeStyle = '#5a0a14'; g.lineWidth = 1; g.beginPath(); g.moveTo(ex - 13, on ? -10.5 : -11); g.quadraticCurveTo(ex, -19, ex + 13, -10.5); g.quadraticCurveTo(ex, -14, ex - 13, -10.5); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (const d of [-6, 0, 6]) { g.beginPath(); g.arc(ex + d, -14 + Math.abs(d) * .16, 1, 0, TAU); g.fill(); }
  // 집게
  const up = b.tele > 0 ? -.9 : 0, sw = Math.sin(t * .09) * .16, k = b.claw && !b.claw.aim ? b.claw : null;
  if (k) { const ax = Math.cos(k.a), ay = Math.sin(k.a); for (const [col, lw] of [[ol, 8], [c, 5.6]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(f * 8, 0); g.lineTo(ax * (k.L - 10), ay * (k.L - 10) - 4); g.stroke(); } for (let i = 16; i < k.L - 14; i += 13) { g.fillStyle = lit; g.beginPath(); g.arc(ax * i, ay * i - 4 * i / k.L, 2, 0, TAU); g.fill(); } pincer(g, ax * (k.L - 8), ay * (k.L - 8) - 4, 1.25, k.a, .34, c, ol); }
  else pincer(g, f * 21, 2 + up * 9, 1.15, (f > 0 ? 0 : Math.PI) + f * (up - .2 + sw), .22 + (b.tele > 0 ? .3 : 0), c, ol);
  pincer(g, -f * 18, 5 + up * 6, .8, (f > 0 ? Math.PI : 0) - f * (up - .2 - sw), .2, c, ol); g.restore();
}
export function drawCrabShot(g, s, t) {
  const X = s.x + s.w / 2, Y = s.y + s.h / 2;
  if (s.k === 'coin') { const w = Math.abs(Math.cos(t * .2 + s.x * .02)) * 5 + 1.2; g.fillStyle = '#ffcc33'; g.strokeStyle = '#8a5208'; g.lineWidth = 1.1; g.beginPath(); g.ellipse(X, Y, w, 6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff2b0'; g.beginPath(); g.ellipse(X - w * .2, Y - 1, w * .45, 3.2, 0, 0, TAU); g.fill(); return true; }
  if (s.k === 'surf') { const d = s.dir, B = s.y + s.h; g.fillStyle = 'rgba(230,252,255,.85)'; g.strokeStyle = '#3a9ad0'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(X - d * 13, B); g.quadraticCurveTo(X - d * 2, B - 8, X, B - 24); g.quadraticCurveTo(X + d * 12, B - 25, X + d * 8, B - 15); g.quadraticCurveTo(X + d * 3, B - 13, X + d * 10, B); g.closePath(); g.fill(); g.stroke(); return true; }
  if (s.k === 'gball') { if (s.wait > 0) { g.fillStyle = `rgba(255,70,80,${.16 + .12 * Math.sin(t * .5)})`; g.fillRect(16, s.y, 416, s.h); g.fillStyle = '#ffffff'; const u = (t % 20) / 20; for (let i = 0; i < 3; i++) { const x = X + s.dir * (8 + (i + u) * 22); g.beginPath(); g.moveTo(x + s.dir * 6, Y); g.lineTo(x, Y - 4); g.lineTo(x, Y + 4); g.fill(); } return true; }
    g.fillStyle = 'rgba(90,255,225,.35)'; g.beginPath(); g.ellipse(X - s.dir * 11, Y, 18, 8, 0, 0, TAU); g.fill(); const q = g.createRadialGradient(X - 3, Y - 3, 1, X, Y, 9); q.addColorStop(0, '#e8fffa'); q.addColorStop(1, '#1a9a98'); g.fillStyle = q; g.strokeStyle = '#0e4a58'; g.lineWidth = 1.2; g.beginPath(); g.arc(X, Y, 8, 0, TAU); g.fill(); g.stroke(); return true; }
  return false;
}
