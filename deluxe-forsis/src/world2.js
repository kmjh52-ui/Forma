// 2세계 마무리 이야기: 방패를 완성한 뒤 나오는 다섯 장면 (Canvas2D)
import { finish, glow, sky, stars, space, moon, rnd, clamp, relic, eclip } from './story.js';
import { drawFriend } from './armor.js';
const TAU = Math.PI * 2, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, A = 511;
export const WORLD2T = [
  { bgm: 'sea', lines: ['마레온에 빛이 돌아왔어요.', '바다 친구들도 모두 활짝 웃어요!'] },
  { bgm: 'haunt', lines: ['그때, 하늘이 찢어지고 이클립이 나타났어요.', '이클립: "너는… 내가 버린…"'] },
  { bgm: 'haunt', lines: ['수호기사: "내 뒤로 물러서라!"', '수호기사가 그림자 속으로 끌려갔어요.'] },
  { bgm: 'title', lines: ['파란 망토 한 조각만 남았어요.', '"기다려. 꼭 구하러 갈게!"'] },
  { bgm: 'stage', lines: ['금 간 방패를 들고, 그림자 위성 베리온으로!', '2세계 마레온 이야기 끝'] }
];
function water(g, w, h, y0, t, c0, c1) { const q = g.createLinearGradient(0, y0, 0, h); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y0 + Math.sin(x * .04 + t * .05) * 2.4); g.lineTo(w, h); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; g.beginPath(); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y0 + Math.sin(x * .04 + t * .05) * 2.4); g.stroke(); }
function rays(g, w, h, X, t, c) { g.save(); g.translate(X, h * .06); for (let k = 0; k < 14; k++) { g.rotate(TAU / 14 + t * .00002); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(-22, w); g.lineTo(22, w); g.fill(); } g.restore(); }
function sand(g, w, h, y, c = '#f0d898', d = '#c8a860') { g.fillStyle = c; g.fillRect(0, y, w, h); g.fillStyle = d; g.fillRect(0, y, w, 2.4); }
/** 하늘에 난 검은 틈 */
function rift(g, x, y, s, t) { glow(g, x, y, 150 * s, '140,70,220', .6); g.save(); g.translate(x, y); g.scale(s, s * .5); for (let i = 0; i < 6; i++) { g.strokeStyle = ['#ffb0e0', '#d080ff', '#9a60f0', '#6a48c8', '#443090', '#2a1c60'][i]; g.globalAlpha = .9 - i * .12; g.lineWidth = 9; g.beginPath(); for (let a = 0; a < 5; a += .2) { const r = 58 + i * 11 + a * 4; g.lineTo(Math.cos(a - t * .03 + i) * r, Math.sin(a - t * .03 + i) * r); } g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#05030c'; g.beginPath(); g.arc(0, 0, 56, 0, TAU); g.fill(); g.restore(); }
function cape(g, x, y, t, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#4a7ae8'; g.strokeStyle = '#142a5e'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-9, -8); g.quadraticCurveTo(0, -11, 9, -7); g.quadraticCurveTo(12 + Math.sin(t * .1) * 2, 2, 8, 11); g.lineTo(4, 7); g.lineTo(1, 13); g.lineTo(-3, 7); g.lineTo(-8, 11); g.quadraticCurveTo(-11, 1, -9, -8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
/** hero(이름, x, 발 y, 키, 뒤집기, 입은 조각) */
export function drawWorld2(g, i, t, w, h, hero, ok) {
  const H = h * .76, X = w / 2; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  if (i === 0) {
    sky(g, w, h, '#4ab4f0', '#b0ecff', '#fff2c8'); glow(g, X, H * .2, 170, '255,240,170', .9); rays(g, w, h, X, t, 'rgba(255,255,255,.15)'); water(g, w, h, H * .46, t, '#5ad0e8', '#2a7ac0'); sand(g, w, h, H * .86);
    const R = Math.min(w * .45, 226), up = (k, d) => Math.abs(Math.sin(t * .07 + k * 1.3)) * d, sw = k => Math.sin(t * .04 + k) * 5;
    [14, 17, 12].forEach((k, j) => drawFriend(g, k, X + [-.86, .42, .92][j] * R, H * [.6, .66, .58][j] + sw(k), .62, t + k * 9)); [10, 13, 15, 9, 11, 16].forEach((k, j) => { const q = [-1.02, -.68, -.36, .36, .68, 1.02][j]; drawFriend(g, k, X + q * R, H * .97 - up(k, 5), .66, t + k * 31); });
    hero(t % 120 < 70 ? 'win' : 'taunt', X, H * .97 - up(0, 7), 70, false, A); relic(g, 1, X, H * .3 + Math.sin(t * .05) * 4, 1);
    for (let j = 0; j < 26; j++) { const u = (t * .007 + rnd(j)) % 1; g.globalAlpha = 1 - u; g.strokeStyle = '#ffffff'; g.fillStyle = 'rgba(220,250,255,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(rnd(j + 60) * w + Math.sin(u * 9 + j) * 8, H - u * H * .9, 2 + rnd(j + 9) * 3, 0, TAU); g.fill(); g.stroke(); } g.globalAlpha = 1;
  } else if (i === 1) {
    sky(g, w, h, '#120a2c', '#38205c', '#8a4a78'); const z = ease(t / 60), D = Math.min(w * .24, 116), ex = X + D * .7; rift(g, ex, H * .36, z * 1.05, t); if (t > 40) { g.globalAlpha = ease((t - 40) / 40); eclip(g, ex, H * .42 + (1 - ease((t - 40) / 60)) * -20, 1.06, t); g.globalAlpha = 1; } water(g, w, h, H * .76, t, '#3a4a8a', '#1a2458'); sand(g, w, h, H * .9, '#8a7a90', '#5a4a68');
    for (let j = 0; j < 22; j++) { const u = (t * .012 + rnd(j)) % 1, x0 = rnd(j + 40) * w; g.globalAlpha = u; g.fillStyle = j % 3 ? '#c8a0ff' : '#ffe28a'; g.beginPath(); g.arc(x0 + (ex - x0) * u * u, H * .95 + (H * .4 - H * .95) * u * u, 2 * (1 - u) + .6, 0, TAU); g.fill(); } g.globalAlpha = 1; drawFriend(g, 7, X - D * 1.35, H * .95, .86, t); hero('idle', X - D * .62, H * .95, 72, false, A);
    if (t > 150) { g.font = '20px Jua, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe066'; g.fillText('…?', X - D * .62, H * .95 - 84); }
  } else if (i === 2) {
    sky(g, w, h, '#0c0620', '#2a1450', '#6a2c6a'); const D = Math.min(w * .24, 116), ex = X + D, k = ease((t - 70) / 110); rift(g, ex, H * .34, 1.1 - k * .25, t); water(g, w, h, H * .78, t, '#2c3676', '#141a48'); sand(g, w, h, H * .9, '#6a5a78', '#463a56');
    g.lineCap = 'round'; const kx = X + 8 + (ex - X - 8) * k, ky = H * .95 + (H * .42 - H * .95) * k; if (t > 30 && k < .99) for (let j = 0; j < 5; j++) { const u = ease((t - 30 - j * 5) / 34), a = j * 1.26 + t * .02, tx = ex + (kx + Math.cos(a) * 16 * (1 - k) - ex) * u, ty = H * .34 + (ky - 34 + Math.sin(a) * 14 * (1 - k) - H * .34) * u; for (const [c, L] of [['#0c0620', 10], ['#5a2ca0', 6]]) { g.strokeStyle = c; g.lineWidth = L; g.beginPath(); g.moveTo(ex + (j - 2) * 9, H * .34); g.quadraticCurveTo((ex + tx) / 2 + Math.sin(t * .08 + j) * 20, Math.min(ty, H * .34) - 14 + j * 8, tx, ty); g.stroke(); } }
    if (k < .99) { g.save(); g.translate(kx, ky); g.rotate(k * .7); drawFriend(g, 7, 0, 0, 1 - k * .72, t); g.restore(); } hero(t > 80 ? 'hurt' : 'idle', X - D * .85, H * .95, 72, false, A); if (k > .2) { const u = clamp((t - 100) / 120); cape(g, ex - D * .5 - u * D * .8, H * .5 + u * H * .36 + Math.sin(t * .08) * 6, t); }
  } else if (i === 3) {
    sky(g, w, h, '#16204e', '#4a4a88', '#d08a80'); stars(g, w, H * .55, t, 40, .7); water(g, w, h, H * .6, t, '#4a6aa8', '#24407a'); sand(g, w, h, H * .86, '#d8b888', '#a88858'); glow(g, X, H * .62, 120, '255,210,150', .35); hero(t > 120 ? 'taunt' : 'idle', X, H * .97, 88, false, A); cape(g, X + 32, H * .7 + Math.sin(t * .06) * 2, t, 1.3);
    const D = Math.min(w * .34, 160); [15, 13].forEach((k, j) => drawFriend(g, k, X + (j ? 1 : -1) * D, H * .98, .74, t + k * 20));
  } else {
    space(g, w, h, t); const mx = X + Math.min(w * .3, 145); moon(g, mx, H * .34, Math.min(32 + t * .02, 42), 2, t); moon(g, X - Math.min(w * .4, 190), H * .92, 26, 1, t); const u = ease(t / 160), bx = X - w * .22 + u * w * .16, by = H * .66 - u * 16 + Math.sin(t * .06) * 4;
    for (let j = 0; j < 26; j++) { const v = (t * .018 + rnd(j)) % 1; g.globalAlpha = (1 - v) * .9; g.fillStyle = j % 2 ? '#7ae0ff' : '#ffffff'; g.beginPath(); g.arc(bx - 52 - v * 130, by + 14 + (rnd(j + 9) - .5) * 22 * (1 + v) + v * 18, 2.6 * (1 - v) + .5, 0, TAU); g.fill(); } g.globalAlpha = 1;
    hero('taunt', bx + 6, by + 9, 64, false, A); relic(g, 1, bx + 42, by - 16 + Math.sin(t * .06) * 2, .66); cape(g, bx - 42, by - 14, t, 1.1); g.strokeStyle = '#6a3a14'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(bx - 50, by + 4); g.lineTo(bx - 50, by - 28); g.stroke();
    g.save(); g.translate(bx, by); g.rotate(-.07); g.lineJoin = 'round'; g.strokeStyle = '#6a3a14'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-60, 2); g.lineTo(66, -4); g.quadraticCurveTo(52, 32, 0, 32); g.quadraticCurveTo(-48, 32, -60, 2); g.closePath(); const q = g.createLinearGradient(0, 0, 0, 32); q.addColorStop(0, '#ffe27a'); q.addColorStop(1, '#f0962e'); g.fillStyle = q; g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 10; k++) { const v = k % 2 ? 4 : 9, a = k * TAU / 10 - Math.PI / 2; g.lineTo(2 + Math.cos(a) * v, 15 + Math.sin(a) * v); } g.closePath(); g.fill(); g.restore();
  }
  finish(g, WORLD2T, i, t, w, h, ok); g.restore();
}
