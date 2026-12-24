// 적 그림: 깃허브의 자유 그림 모음(goemon-labs/pixel-grove, CC0-1.0)을 한 장으로 모은 것(hd/mobs.webp)을 우리 적의 움직임에 맞춰 그린다
import { MOB } from './mobmap.js';
import SHEET from './hd/mobs.json';
import URL_ from './hd/mobs.webp';
import { has, cel } from './paint.js';
const TAU = Math.PI * 2, PX = .35;  // 그림의 점 하나 = 게임 0.35칸
const IMG = new Image(); let ok = false; IMG.onload = () => { ok = true; }; IMG.src = URL_;
const TINT = new Map();
/** 색을 입힌 한 칸 (공격 신호용). 처음 쓸 때 한 번만 만든다 */
function tint(s, i, c) {
  const k = s + i + c; let t = TINT.get(k); if (t) return t; const S = SHEET[s]; const N = has('m_' + s) && cel('m_' + s, i); t = document.createElement('canvas'); t.width = N ? N.c.width : S.w; t.height = N ? N.c.height : S.h; const q = t.getContext('2d');
  if (N) q.drawImage(N.c, 0, 0); else q.drawImage(IMG, S.at[i * 2], S.at[i * 2 + 1], S.w, S.h, 0, 0, S.w, S.h); q.globalCompositeOperation = 'source-atop'; q.fillStyle = c; q.fillRect(0, 0, t.width, t.height); TINT.set(k, t); if (TINT.size > 240) TINT.delete(TINT.keys().next().value); return t;
}
/** 선명하게 그린다: 작은 종이 위라면 나중에 큰 화면에 바로 찍도록 줄을 세운다 */
function put(g, im, sx, sy, sw, sh, dx, dy, dw, dh) { if (g.crispImage) g.crispImage(im, sx, sy, sw, sh, dx, dy, dw, dh); else { const m = g.imageSmoothingEnabled, T = g.getTransform(); g.imageSmoothingEnabled = Math.hypot(T.a, T.b) * dw / sw < 1.4; g.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh); g.imageSmoothingEnabled = m; } }
export const mobTop = e => { const M = MOB[e.k]; return M && ok ? (AIR.test(e.d.ai) ? e.h / 2 : 0) + SHEET[M.s].h * PX * (M.z || 1) * (AIR.test(e.d.ai) ? .5 : 1) : 0; };
const AIR = /^(float|fly|swim|jelly|puff|saw|ufo|orbit)$/;
const BEAM = { saucer: ['255,240,140', '255,120,90'], camDrone: ['255,74,200', '255,74,200'], orbEye: ['255,74,120', '255,74,120'] };
/** (0,0) = 발밑 가운데, 오른쪽 보기 기준으로 g 가 이미 옮겨져 있다. 그렸으면 true */
export function drawMob(g, e, t) {
  const M = MOB[e.k]; if (!M || !ok) return false;
  if (e.k === 'leafFish' && !(e.aim > 0 || e.dash > 0 || e.rest > 0)) return false;   // 풀숲에 숨어 있을 때는 풀 그림 그대로
  const S = SHEET[M.s], d = e.d || {}, u = PX * (M.z || 1), w = S.w * u, h = S.h * u, H = e.h || 12, air = AIR.test(d.ai) || d.sea && d.ai === 'still', T = e.t;
  const aim = e.aim > 0 || e.tuck > 0, spit = d.ai === 'spit' && T % 170 > 134, go = e.dash > 0, roll = e.roll > 0, hot = aim || spit, stop = e.k === 'windDoll' && !e.vx && e.keep;
  let x = 0, y = air ? -H / 2 : -h / 2, sx = 1, sy = 1, r = 0;
  const B = BEAM[e.k]; if (B && (e.ray > 0 || aim)) { const L = (e.gy || e.y + 90) - e.y - H / 2; if (e.ray > 0) { const k = Math.min(1, e.ray / 6, (27 - e.ray) / 4); g.fillStyle = `rgba(${B[0]},.4)`; g.fillRect(-11 * k, -4, 22 * k, L); g.fillStyle = '#fffdf0'; g.fillRect(-5 * k, -4, 10 * k, L); } else { g.fillStyle = `rgba(${B[1]},${.16 + .1 * Math.sin(t * .8)})`; g.fillRect(-10, -4, 20, L); } }
  if (M.gl) { const R = 17 + Math.sin(t * .09) * 1.5; g.fillStyle = `rgba(${M.gl},.16)`; g.beginPath(); g.arc(0, y, R, 0, TAU); g.fill(); g.beginPath(); g.arc(0, y, R * .7, 0, TAU); g.fill(); }
  if (e.zap > 0) { g.strokeStyle = '#fff6a0'; g.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const a = i * 1.047 + t; g.beginPath(); g.moveTo(Math.cos(a) * 9, y + Math.sin(a) * 9); g.lineTo(Math.cos(a + .25) * 13, y + Math.sin(a + .25) * 13); g.lineTo(Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke(); } }
  if (d.ai === 'walk' && !stop && !(e.kbT > 0)) { const s = Math.sin(t * .25); y -= Math.abs(s) * 1.1; r = s * .07; }   // 뒤뚱뒤뚱
  else if (d.ai === 'hop') { if (e.on) { const k = T % 90 > 72 ? (T % 90 - 72) / 18 : 0; sy = 1 - k * .24 + Math.sin(t * .1) * .02; sx = 1 + k * .18; y = -h * sy / 2; } else { const k = Math.max(-1, Math.min(1, (e.vy || 0) / 5)); sy = 1.06 + Math.abs(k) * .1; sx = 2 - sy; r = -k * .12 * -1; } }
  else if (d.ai === 'swim' || d.ai === 'saw' || d.ai === 'fly') r = Math.sin(t * .12) * .07;
  else if (d.ai === 'tuck' && !roll && !aim) { y -= Math.abs(Math.sin(t * .2)) * .8; r = Math.sin(t * .2) * .05; }
  if (e.puff > 0) { sx *= 1 + e.puff * .55; sy *= 1 + e.puff * .55; }
  if (hot) { x += Math.sin(t * 2) * .9; if (spit) { sx *= .93; sy *= 1.08; r -= .1; } }
  if (go) { sx *= 1.14; sy *= .9; r = 0; }
  if (roll) { r = T * .34; y = -Math.min(w, h) / 2; }
  const i = stop ? 0 : Math.floor(T * (go ? 2 : 1) * 8 / Math.max(24, S.n * 1.6)) % 8, c = hot && T % 8 < 4 ? 'rgba(255,60,50,.5)' : go ? 'rgba(255,250,210,.22)' : e.zap > 0 && T % 6 < 3 ? 'rgba(255,250,150,.5)' : null;
  g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy);
  if (has('m_' + M.s)) { const N = cel('m_' + M.s, i); put(g, c ? tint(M.s, i, c) : N.c, 0, 0, N.c.width, N.c.height, -w / 2 + N.x * u, -h / 2 + N.y * u, N.w * u, N.h * u); }
  else if (c) put(g, tint(M.s, i, c), 0, 0, S.w, S.h, -w / 2, -h / 2, w, h); else put(g, IMG, S.at[i * 2], S.at[i * 2 + 1], S.w, S.h, -w / 2, -h / 2, w, h);
  g.restore(); return true;
}
