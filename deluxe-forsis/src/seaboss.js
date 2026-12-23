// 2세계 보스들의 기술(두뇌)과 그림. C = 게임 쪽 도구 묶음
import { body } from './bossart.js';
import { wardenBoss, drawWarden, drawJailShot } from './jail.js';
import { twinsBoss, drawTwins, drawDuskShot } from './dusk.js';
import { gatekeeperBoss, drawGatekeeper, drawGateShot } from './gate.js';
import { eclipseBoss, drawEclipseBoss, drawHeartShot } from './heart.js';
import { starkingBoss, drawStarking, drawStarShot } from './star.js';
import { giantBoss, drawGiant, drawRuinShot } from './ruin.js';
import { jellyqBoss, drawJellyq, drawOrbShot } from './orb.js';
import { crookBoss, drawCrook, drawFlipShot } from './flip.js';
import { wormBoss, drawWorm, drawSkyShot } from './sky.js';
import { shadeBoss, drawShade, drawThroneShot } from './throne.js';
import { guard38Boss, drawGuard38, drawKeepShot } from './keep.js';
import { wolfBoss, drawWolf, drawForestShot } from './forest.js';
import { witchBoss, drawWitch, drawMirrorShot } from './mirror.js';
import { coreBoss, drawCore, drawStationShot } from './station.js';
import { racerBoss, drawRacer, drawNeonShot } from './neon.js';
import { foremanBoss, drawForeman, drawGearShot } from './gear.js';
import { scorpBoss, drawScorp, drawScrapShot } from './scrap.js';
import { moleBoss, drawMole, drawMoonShot } from './moon.js';
import { serpentBoss, drawSerpent, drawStormShot } from './storm.js';
import { guardBoss, drawGuard, drawPalaceShot } from './palace.js';
import { sharkBoss, drawShark, drawCityShot } from './city.js';
import { whaleBoss, drawWhale, drawIceShot } from './ice.js';
import { anglerBoss, drawAngler, drawDeepShot } from './deep.js';
import { pearlBoss, drawQueen, drawPearlShot } from './pearl.js';
import { kelpBoss, drawKelp, drawKelpShot } from './kelp.js';
import { crabBoss, drawCrab, drawCrabShot } from './crab.js';
const TAU = Math.PI * 2;
export function seaBosses(C) {
  const { W, cx, cy, T, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast } = C, P = () => C.P();
  const floor = () => W.map.ph - 3 * T;
  /** 물속 보스는 떠다닌다: 가고 싶은 자리로 부드럽게 */
  const glide = (b, tx, ty, sp = .05, max = 2) => { b.vx += clamp((tx - cx(b)) * .01, -sp, sp); b.vy += clamp((ty - cy(b)) * .012, -sp, sp); b.vx = clamp(b.vx * .97, -max, max); b.vy = clamp(b.vy * .96, -max, max); };
  const move = b => { b.x += b.vx; b.y += b.vy; const x0 = T + 2, x1 = W.map.pw - T - 2 - b.w, y1 = floor() - b.h; let hit = 0; if (b.x < x0) { b.x = x0; b.vx = Math.max(0, b.vx); hit = -1; } if (b.x > x1) { b.x = x1; b.vx = Math.min(0, b.vx); hit = 1; } const y0 = Math.max(14, W.map.ph - C.vh() + 26); if (b.y < y0) { b.y = y0; b.vy = Math.max(0, b.vy); } if (b.y > y1) { b.y = y1; b.vy = Math.min(0, b.vy); } b.on = false; return hit; };
  const bubbles = (x, y, n = 6) => { for (let i = 0; i < n; i++) FX.add({ x: x + rnd(-8, 8), y: y + rnd(-6, 6), vx: rnd(-.6, .6), vy: -rnd(.4, 1.3), life: 34, max: 34, r: rnd(1.4, 3), k: 'puff', c: 'rgba(220,250,255,.75)' }); };
  const ink = (x, y, vx, vy, o = {}) => W.eshots.push(Object.assign({ k: 'inkball', x: x - 6, y: y - 6, w: 12, h: 12, vx, vy, life: 170, dmg: 10 }, o));
  const tent = (x, wait, o = {}) => W.eshots.push(Object.assign({ k: 'tent', stay: true, x: x - 7, y: floor() - 88, w: 14, h: 88, vx: 0, vy: 0, wait, life: 46, life0: 46, dmg: 14, base: floor(), onFire: () => { sfx.slide(); bubbles(x, floor() - 10, 5); } }, o));

  const OCTO = [
    { id: 'legs', w: 3, run(b, t) {   // 발밑에서 다리가 차례로 솟는다
      if (t === 1) { b.tele = 30; b.warn = 26; }
      if (t === 20) { const n = b.phase === 1 ? 4 : 6, d = Math.sign(cx(P()) - cx(b)) || 1; for (let i = 0; i < n; i++) { const x = cx(P()) + (i - 1) * 42 * d; if (x > T * 1.6 && x < W.map.pw - T * 1.6) tent(x, 34 + i * 13); } }
      return t > (b.phase === 1 ? 130 : 156); } },
    { id: 'side', w: 2, run(b, t) {   // 옆 벽에서 긴 다리가 뻗는다
      if (t === 1) { b.tele = 26; b.warn = 26; }
      const go = (d, y) => { const L = W.map.pw * .62; W.eshots.push({ k: 'tent', side: d, stay: true, x: d > 0 ? T : W.map.pw - T - L, y: clamp(y, 24, floor() - 12) - 7, w: L, h: 14, vx: 0, vy: 0, wait: 40, life: 46, life0: 46, dmg: 14, onFire: () => { sfx.slide(); Cam.shake(1.5, 6); } }); };
      if (t === 14) go(cx(P()) < W.map.pw / 2 ? 1 : -1, cy(P())); if (t === 52 && b.phase === 2) go(cx(P()) < W.map.pw / 2 ? -1 : 1, cy(P()));
      return t > (b.phase === 1 ? 104 : 140); } },
    { id: 'shots', w: 2.4, run(b, t) {   // 먹물 대포: 천천히 따라오는 먹물 방울. 사라지면 별 조각이 남는다
      if (t === 1) b.tele = 22;
      if (t >= 22 && (t - 22) % 16 === 0 && t < 22 + 16 * (b.phase === 1 ? 3 : 4)) { const a = Math.atan2(cy(P()) - cy(b), cx(P()) - cx(b)); ink(cx(b) + b.face * 16, cy(b) + 6, Math.cos(a) * 1.7, Math.sin(a) * 1.7, { bit: true }); sfx.cannon(); b.vx -= b.face * .8; bubbles(cx(b) + b.face * 18, cy(b) + 4, 4); }
      return t > 100; } },
    { id: 'rush', w: 2, run(b, t) {   // 몸통 돌진 → 벽에 쿵 → 어질어질
      if (t === 1) { b.tele = 34; b.warn = 34; }
      if (t < 34) { b.vx *= .85; b.vy *= .85; b.shk = 1; b.lockFace = t > 24; b.sx = .9; b.sy = 1.1; b.a = Math.atan2(cy(P()) - cy(b), cx(P()) - cx(b)); return; }
      b.shk = 0; b.sx = 1.16; b.sy = .88; b.lockFace = true; if (t === 34) { b.vx = Math.cos(b.a) * 5; b.vy = Math.sin(b.a) * 4; sfx.dash(); } b.fast = true; if (t % 3 === 0) bubbles(cx(b), cy(b), 2);
      if (b.hitWall || t > 84) { if (b.hitWall) { b.dizzy = 90; Cam.shake(4, 12); sfx.boom(); dropBits(cx(b), cy(b), 2); } b.fast = false; b.vx *= -.3; b.vy = 0; return true; } } },
    { id: 'ink', w: 2, must: b => b.phase === 2 && !b.inked, run(b, t) {   // 먹물 → 어둠 속으로 숨었다가 → 걷히면 머리가 훤히
      if (t === 1) { b.tele = 24; b.warn = 24; b.inked = true; }
      if (t === 24) { W.ink = { t: 0, dur: 190 }; sfx.void(); for (let i = 0; i < 26; i++) FX.add({ x: cx(b) + rnd(-20, 20), y: cy(b) + rnd(-14, 14), vx: rnd(-2.4, 2.4), vy: rnd(-1.6, 1.6), life: 50, max: 50, r: rnd(5, 12), k: 'puff', c: 'rgba(24,14,50,.8)' }); b.goal = [cx(P()) < W.map.pw / 2 ? W.map.pw - 90 : 90, 70]; }
      if (t > 24 && t < 214) b.under = 2;
      if (t === 92 || t === 142) tent(cx(P()), 34);
      if (t >= 214) { if (t === 214) { b.dizzy = 110; b.goal = null; toast('먹물이 걷혔어요! 지금 머리를!', 1500); } b.vx *= .9; b.vy *= .9; return t > 320; } } },
    { id: 'burst', w: 2.2, p2: true, run(b, t) {   // 여덟 방향 먹물
      if (t === 1) { b.tele = 30; b.warn = 30; }
      b.vx *= .92; b.vy *= .92; b.spinA = t > 30 && t < 74 ? (t - 30) * .14 : 0;
      if (t === 30 || t === 52 || t === 74) { const o = t === 52 ? .39 : 0; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + o; ink(cx(b), cy(b), Math.cos(a) * 1.9, Math.sin(a) * 1.9, { bit: i % 4 === 0 }); } sfx.cannon(); Cam.shake(1.5, 6); }
      return t > 104; } }
  ];
  const H = { floor, glide, move, bubbles, ink, tent };
  return {
    crab: crabBoss(C, H), kelp: kelpBoss(C, H), pearl: pearlBoss(C, H), angler: anglerBoss(C, H), whale: whaleBoss(C, H), shark: sharkBoss(C, H), guard: guardBoss(C, H), serpent: serpentBoss(C, H), mole: moleBoss(C, H), scorp: scorpBoss(C, H), foreman: foremanBoss(C, H), racer: racerBoss(C, H), core: coreBoss(C, H), witch: witchBoss(C, H), wolf: wolfBoss(C, H), guard38: guard38Boss(C, H), shade: shadeBoss(C, H), worm: wormBoss(C, H), crook: crookBoss(C, H), jellyq: jellyqBoss(C, H), giant: giantBoss(C, H), starking: starkingBoss(C, H), warden: wardenBoss(C, H), twins: twinsBoss(C, H), gatekeeper: gatekeeperBoss(C, H), eclipse: eclipseBoss(C, H),
    octo(b) {
      if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('문어 선장이 새빨개졌어요!'); sfx.boom(); }
      if (b.dizzy > 0) { b.dizzy--; b.lockFace = true; if (b.dizzy === 0) b.lockFace = false; }
      if (!(b.dizzy > 0) || b.act) bossBrain(b, OCTO, [46, 26]);
      if (!b.fast && !(b.dizzy > 0)) { const s = Math.sin(b.t * .009); glide(b, b.goal ? b.goal[0] : W.map.pw / 2 + s * W.map.pw * .28, b.goal ? b.goal[1] : 92 + Math.sin(b.t * .023) * 34); }
      else if (b.dizzy > 0) { b.vx *= .94; b.vy = b.vy * .94 + .02; }
      b.hitWall = move(b); if (!(b.dizzy > 0) && !(b.under > 0)) bossTouch(b, b.fast ? 18 : 12);
      if (b.under > 0) b.under--;
    }
  };
}

/* ---------- 그림 ---------- */
function leg(g, pts, w0, w1, c, ol) { const N = Math.max(14, Math.ceil(Math.hypot(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1]) / 3));   // 굵기가 줄어드는 다리: 동그라미를 이어 그린다
  for (const pass of [0, 1]) { g.fillStyle = pass ? c : ol; for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u, x = v * v * pts[0][0] + 2 * v * u * pts[1][0] + u * u * pts[2][0], y = v * v * pts[0][1] + 2 * v * u * pts[1][1] + u * u * pts[2][1], r = w0 + (w1 - w0) * u; g.beginPath(); g.arc(x, y, r + (pass ? 0 : .9), 0, TAU); g.fill(); } }
}
/** 제 모습을 찾은 얼굴: 맑은 눈과 웃는 입 */
function calmFace(g, x, y, d, r, t, mouth = 9) {
  const shut = t % 150 > 100; g.strokeStyle = '#2a1420'; for (const s of [-1, 1]) { if (shut) { g.lineWidth = 1.5; g.beginPath(); g.arc(x + s * d, y + 1, r * .7, Math.PI, TAU); g.stroke(); continue; } g.lineWidth = .9; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + s * d, y, r * .85, r, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#2a1420'; g.beginPath(); g.ellipse(x + s * d - .6, y + .6, r * .5, r * .66, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * d - 1.4, y - 1.2, r * .24, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(255,110,140,.55)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * (d + r * .9), y + r * 1.15, r * .55, r * .34, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#a02a44'; g.lineWidth = 1; g.beginPath(); g.arc(x, y + mouth - 1.5, r * .6, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
}
export const SEA_DRAW = {
  eclipse(g, b, t, W) { drawEclipseBoss(g, b, t, calmFace, W); },
  gatekeeper(g, b, t, W) { drawGatekeeper(g, b, t, calmFace, W); },
  twins(g, b, t, W) { drawTwins(g, b, t, calmFace, W); },
  warden(g, b, t, W) { drawWarden(g, b, t, calmFace, W); },
  starking(g, b, t, W) { drawStarking(g, b, t, calmFace, W); },
  giant(g, b, t) { drawGiant(g, b, t, calmFace); },
  jellyq(g, b, t) { drawJellyq(g, b, t, calmFace); },
  crook(g, b, t) { drawCrook(g, b, t, calmFace); },
  worm(g, b, t, W) { drawWorm(g, b, t, calmFace, W); },
  shade(g, b, t) { drawShade(g, b, t); },
  guard38(g, b, t) { drawGuard38(g, b, t, calmFace); },
  wolf(g, b, t) { drawWolf(g, b, t, calmFace); },
  witch(g, b, t) { drawWitch(g, b, t, calmFace); },
  core(g, b, t, W) { drawCore(g, b, t, calmFace, W); },
  racer(g, b, t) { drawRacer(g, b, t, calmFace); },
  foreman(g, b, t) { drawForeman(g, b, t, calmFace); },
  scorp(g, b, t) { drawScorp(g, b, t, calmFace); },
  mole(g, b, t) { drawMole(g, b, t, calmFace); },
  serpent(g, b, t) { drawSerpent(g, b, t, calmFace); },
  guard(g, b, t) { drawGuard(g, b, t, calmFace); },
  shark(g, b, t) { drawShark(g, b, t, calmFace); },
  whale(g, b, t) { drawWhale(g, b, t, calmFace); },
  angler(g, b, t) { drawAngler(g, b, t, calmFace); },
  pearl(g, b, t) { drawQueen(g, b, t, calmFace); },
  kelp(g, b, t) { drawKelp(g, b, t, calmFace); },
  crab(g, b, t) { drawCrab(g, b, t, calmFace); },
  octo(g, b, t) {
    const X = b.x + b.w / 2, Y = b.y + b.h / 2, f = b.face, mad = b.phase === 2, c = mad ? '#e8384a' : '#e0607a', lit = mad ? '#ff9a8a' : '#ffb0c0', ol = '#4a1024', tl = b.tele > 0;
    if (body(g, 'octo', b, t)) return; g.save(); g.translate(X, Y); if (b.dead) g.translate(Math.random() * 3 - 1.5, 0); if (b.under > 0) g.globalAlpha *= .12;
    for (let i = 0; i < 8; i++) { if (i === 3 || i === 4) continue; const s = i < 4 ? -1 : 1, k = i < 4 ? 3 - i : i - 4, w = Math.sin(t * .08 + i * 1.3), up = tl ? -16 : 0; leg(g, [[s * (5 + k * 4), 9], [s * (14 + k * 9), 20 + w * 4 + up * .4], [s * (12 + k * 11 + w * 4), 28 - k * 7 + w * 5 + up]], 4.6, 1.8, i % 2 ? c : lit, ol); }
    for (const s of [-1, 1]) leg(g, [[s * 4, 11], [s * 6, 22], [s * (8 + Math.sin(t * .08 + s) * 5), 29]], 4.6, 1.8, c, ol);
    const q = g.createRadialGradient(-7, -13, 3, 0, -5, 27); q.addColorStop(0, lit); q.addColorStop(1, c); g.fillStyle = q; g.strokeStyle = ol; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-17, 8); g.bezierCurveTo(-27, -8, -20, -26, 0, -26); g.bezierCurveTo(20, -26, 27, -8, 17, 8); g.quadraticCurveTo(0, 17, -17, 8); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-10, -13, 4, 6, .5, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,20,50,.35)'; for (const [a, d, r] of [[14, -14, 2.4], [17, -8, 1.6], [-17, -3, 1.8]]) { g.beginPath(); g.arc(a, d, r, 0, TAU); g.fill(); }
    // 선장 모자
    g.save(); g.translate(0, -20); g.rotate(-f * .06); g.fillStyle = '#1c2440'; g.strokeStyle = '#0a0e1e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-21, 3); g.quadraticCurveTo(-17, -5, -10, -7); g.quadraticCurveTo(0, -20, 10, -7); g.quadraticCurveTo(17, -5, 21, 3); g.quadraticCurveTo(0, -5, -21, 3); g.fill(); g.stroke(); g.strokeStyle = '#ffcc33'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-20, 2); g.quadraticCurveTo(0, -6, 20, 2); g.stroke();
    g.fillStyle = '#ffe066'; g.strokeStyle = '#a87410'; g.lineWidth = .7; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 1.9 : 4.2; g.lineTo(Math.cos(a) * r, -9 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.restore();
    // 눈 (한쪽은 안대) · 입 나팔
    const ex = f * 4; if (b.calm) { calmFace(g, ex, -4, 7.5, 4.6, t); return g.restore(); }
    if (b.dizzy > 0) { g.strokeStyle = '#2a0a18'; g.lineWidth = 1.4; for (const s of [-1, 1]) { g.beginPath(); for (let a = 0; a < 11; a++) g.lineTo(ex + s * 7.5 + Math.cos(a + t * .2) * a * .4, -4 + Math.sin(a + t * .2) * a * .4); g.stroke(); } }
    else { g.fillStyle = '#ffffff'; g.strokeStyle = '#2a0a18'; g.lineWidth = 1; g.beginPath(); g.ellipse(ex + f * 7.5, -4, 4.6, 5.6, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = mad ? '#c01020' : '#1a1a26'; g.beginPath(); g.ellipse(ex + f * 9, -3.4, 2.1, 3, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + f * 8.2, -5.2, 1, 0, TAU); g.fill();
      g.strokeStyle = '#14141e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-22, -9); g.quadraticCurveTo(0, -13, 22, -6); g.stroke(); g.fillStyle = '#14141e'; g.beginPath(); g.ellipse(ex - f * 7.5, -4, 5, 5.6, 0, 0, TAU); g.fill(); g.strokeStyle = '#2a0a18'; g.lineWidth = 2; g.beginPath(); g.moveTo(ex + f * 3, -12.5 + (mad ? 2 : 0)); g.lineTo(ex + f * 13, -10); g.stroke(); }
    const mo = tl ? 4.6 : 3; g.fillStyle = lit; g.strokeStyle = ol; g.lineWidth = 1; g.beginPath(); g.ellipse(ex + f * 3, 6, mo + 1.6, mo + .8, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#2a0a18'; g.beginPath(); g.ellipse(ex + f * 3.6, 6, mo - .8, mo - 1.4, 0, 0, TAU); g.fill(); g.restore();
    if (b.under > 0 && t % 50 > 6) { g.save(); g.fillStyle = '#ff5a6a'; g.beginPath(); g.ellipse(X + f * 11, Y - 4, 3, 3.6, 0, 0, TAU); g.fill(); g.restore(); }
  }
};
/** 무지갯빛 물방울 */
export function bubbleBall(g, x, y, r, t) { const q = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.7, 'rgba(120,220,255,.22)'); q.addColorStop(1, 'rgba(90,190,255,.62)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r * (1 + Math.sin(t * .2) * .05), r * (1 - Math.sin(t * .2) * .05), 0, 0, TAU); g.fill(); g.strokeStyle = '#eafcff'; g.lineWidth = 1.1; g.stroke(); g.strokeStyle = 'rgba(255,150,220,.8)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r * .74, .3, 1.5); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - r * .4, y - r * .45, r * .22, r * .14, -.7, 0, TAU); g.fill(); }
/** 보스가 쏘는 것들. 그렸으면 true */
export function drawSeaShot(g, s, t) {
  if (drawCrabShot(g, s, t) || drawKelpShot(g, s, t) || drawPearlShot(g, s, t) || drawDeepShot(g, s, t) || drawIceShot(g, s, t) || drawCityShot(g, s, t) || drawPalaceShot(g, s, t) || drawStormShot(g, s, t) || drawMoonShot(g, s, t) || drawScrapShot(g, s, t) || drawGearShot(g, s, t) || drawNeonShot(g, s, t) || drawStationShot(g, s, t) || drawMirrorShot(g, s, t) || drawForestShot(g, s, t) || drawKeepShot(g, s, t) || drawThroneShot(g, s, t) || drawSkyShot(g, s, t) || drawFlipShot(g, s, t) || drawOrbShot(g, s, t) || drawRuinShot(g, s, t) || drawStarShot(g, s, t) || drawGateShot(g, s, t) || drawHeartShot(g, s, t) || drawDuskShot(g, s, t) || drawJailShot(g, s, t)) return true;
  if (s.k === 'ebub') { bubbleBall(g, s.x + s.w / 2, s.y + s.h / 2, 6, t); return true; }
  if (s.k === 'inkball') { g.fillStyle = 'rgba(60,30,110,.35)'; g.beginPath(); g.arc(s.x + 6, s.y + 6, 9 + Math.sin(t * .3), 0, TAU); g.fill(); const q = g.createRadialGradient(s.x + 3, s.y + 3, 1, s.x + 6, s.y + 6, 7); q.addColorStop(0, '#a88ae8'); q.addColorStop(1, '#241048'); g.fillStyle = q; g.beginPath(); g.arc(s.x + 6, s.y + 6, 6.4, 0, TAU); g.fill(); g.strokeStyle = '#e8d8ff'; g.lineWidth = .8; g.stroke(); return true; }
  if (s.k === 'tent') {
    const c = s.green ? '#4aa84e' : '#e0607a', lit = s.green ? '#c8f08a' : '#ffb0c0', ol = s.green ? '#0e3a22' : '#4a1024', out = s.wait > 0 ? 0 : Math.min(1, (s.life0 - s.life) / 7, s.life / 10);
    if (s.wait > 0) {   // 나올 자리 예고
      g.fillStyle = `rgba(255,80,90,${.16 + .12 * Math.sin(t * .5)})`; g.fillRect(s.x, s.y, s.w, s.h); g.fillStyle = 'rgba(255,255,255,.8)';
      for (let i = 0; i < 5; i++) { const u = ((t * .03 + i / 5) % 1); g.beginPath(); if (s.side) g.arc(s.side > 0 ? s.x + u * 70 : s.x + s.w - u * 70, s.y + 7 + Math.sin(i * 9) * 4, 1.6, 0, TAU); else g.arc(s.x + 7 + Math.sin(i * 9) * 5, s.base - u * 40, 1.6, 0, TAU); g.fill(); } return true; }
    g.save(); if (!s.side) { g.beginPath(); g.rect(s.x - 30, s.base - 200, 74, 200); g.clip(); } if (s.side) { g.translate(s.side > 0 ? s.x : s.x + s.w, s.y + 7); g.rotate(s.side * Math.PI / 2); } else g.translate(s.x + 7, s.base);
    const L = (s.side ? s.w : s.h) * out, w = Math.sin(t * .25) * 5; leg(g, [[0, 6], [w, -L * .5], [-w * .6, -L + 5]], 8, 4, c, ol); g.fillStyle = lit; for (let i = 1; i < L / 11; i++) { const u = i * 11 / L; g.beginPath(); g.arc(2 * u * (1 - u) * w - u * u * w * .6 - 3, -u * L, 2.2 - u, 0, TAU); g.fill(); } g.restore(); return true;
  }
  return false;
}
