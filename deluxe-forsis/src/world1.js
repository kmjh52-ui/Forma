// 1세계 마무리 이야기: 갑옷을 완성한 뒤 나오는 네 장면 (Canvas2D)
import { view } from './scene.js';
import { finish, glow, sky, stars, space, moon, rnd, clamp } from './story.js';
import { drawFriend } from './armor.js';
const TAU = Math.PI * 2, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const WORLD1 = [
  { bgm: 'title', lines: ['누리온에 빛이 돌아왔어요.', '친구들도 모두 제 모습을 찾았어요!'] },
  { bgm: 'haunt', lines: ['그런데 수정에 비친 그림자가 조금 이상했어요.', '저건… 뿔인가?'] },
  { bgm: 'title', lines: ['수호기사: "방패는 바다의 위성 마레온에 있다."', '"이번에는, 나도 함께 가겠다."'] },
  { bgm: 'stage', lines: ['금 간 갑옷을 입고, 바다로 출발!', '1세계 누리온 이야기 끝'] }
];
function hills(g, w, h, y0, amp, c, sd, f = .014) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y0 + Math.sin(x * f + sd) * amp); g.lineTo(w, h); g.fill(); }
function shard(g, x, y, W, H, a, c0, c1) { g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(-W, -H, W, 0); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.strokeStyle = '#14305e'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-W, 0); g.lineTo(-W, -H * .8); g.lineTo(-W * .15, -H); g.lineTo(W, -H * .74); g.lineTo(W, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }
/** hero(이름, x, 발 y, 키, 뒤집기, 입은 조각) */
export function drawWorld1(g, i, t, w, h, hero, ok) {
  const H = h * .76, X = w / 2, A = 511; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  if (i === 0) {
    view(g, 'meadow', w, h * .95, 120, t / 60) || sky(g, w, h, '#58b4f4', '#bfe9ff', '#fff4c8'); glow(g, X, H * .2, 170, '255,240,170', .9); g.save(); g.translate(X, H * .1); for (let k = 0; k < 14; k++) { g.rotate(TAU / 14 + t * .00002); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-22, w); g.lineTo(22, w); g.fill(); } g.restore();
    hills(g, w, h, H * .56, 10, '#a4dcb0', 1); hills(g, w, h, H * .68, 6, '#7ccb84', 3); hills(g, w, h, H * .9, 3, '#58b85c', 2);
    const R = Math.min(w * .45, 220), up = (k, d) => Math.abs(Math.sin(t * .07 + k * 1.3)) * d;
    [5, 6, 3, 8].forEach((k, j) => drawFriend(g, k, X + (j - 1.5) * R * .56, H * .7 - up(k, 5), .62, t + k * 23)); [0, 1, 2, 4, 7].forEach((k, j) => { const q = [-1, -.62, -.31, .34, .72][j]; drawFriend(g, k, X + q * R * 1.02, H * .93 - up(k, 6), .74, t + k * 31); });
    hero(t % 120 < 70 ? 'win' : 'taunt', X, H * .97 - up(0, 7), 72, false, A);
    for (let j = 0; j < 34; j++) { const u = (t * .006 + rnd(j)) % 1; g.fillStyle = ['#ff7a9a', '#ffd84a', '#7ad8ff', '#a0f08a'][j % 4]; g.save(); g.translate(rnd(j + 60) * w + Math.sin(u * 9 + j) * 8, u * H); g.rotate(t * .06 + j); g.fillRect(-2, -1.2, 4, 2.4); g.restore(); }
  } else if (i === 1) {
    view(g, 'cave', w, h * .92, 150, t / 60) || sky(g, w, h, '#0c1440', '#1e3a74', '#3a78a4'); const gy = H * .9, D = Math.min(w * .22, 104), mx = X + D * .7, z = ease((t - 60) / 80);
    for (let j = 0; j < 9; j++) shard(g, rnd(j + 3) * w, gy + 6, 8 + rnd(j) * 9, 34 + rnd(j + 7) * 60, (rnd(j + 20) - .5) * .5, '#4a90d0', '#1e3f80');
    g.fillStyle = '#1c2c5c'; g.fillRect(0, gy, w, h); g.fillStyle = '#4c74b4'; g.fillRect(0, gy, w, 4); glow(g, mx, gy - 70, 130, '130,220,255', .5); shard(g, mx, gy + 3, 58, 158, .03, '#c4f2ff', '#4a9cd8');
    g.save(); g.beginPath(); g.rect(mx - 54, gy - 124, 108, 124); g.clip(); g.globalAlpha = .55; hero('idle', mx, gy - 6, 84, true, A); g.globalAlpha = 1; g.restore();
    if (z > 0) { g.globalAlpha = z * .82; g.save(); g.translate(mx + (t % 90 < 4 ? 1.5 : 0), gy - 6); g.fillStyle = '#1a1038'; for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.beginPath(); g.moveTo(10, -72); g.bezierCurveTo(32, -76, 35, -100, 18, -110); g.bezierCurveTo(24, -94, 15, -84, 3, -82); g.closePath(); g.fill(); g.restore(); } g.beginPath(); g.ellipse(0, -44, 30, 34, 0, 0, TAU); g.fill(); g.fillStyle = '#ff5a94'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 10, -52, 5, 2.4, d * -.3, 0, TAU); g.fill(); } g.restore(); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(mx - 44, gy - 8); g.lineTo(mx - 44, gy - 118); g.lineTo(mx - 34, gy - 124); g.lineTo(mx - 34, gy - 8); g.fill();
    hero('idle', X - D, gy + 3, 78, false, A); if (t > 130 && t % 90 < 62) { g.font = '20px Jua, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe066'; g.fillText('?', X - D + 6, gy - 88 + Math.sin(t * .1) * 2); }
  } else if (i === 2) {
    const seen = view(g, 'castle', w, h * .95, 200, t / 60); if (!seen) { sky(g, w, h, '#1c1c50', '#6a4c9c', '#ffaa86'); stars(g, w, H * .6, t, 50, .8); } moon(g, X + Math.min(w * .27, 130), H * .27, 25, 1, t); if (!seen) hills(g, w, h, H * .74, 9, '#4a3c78', 1); hills(g, w, h, H * .9, 3, '#5a9a68', 2);
    const D = Math.min(w * .15, 70); glow(g, X, H * .6, 110, '255,220,160', .35); drawFriend(g, 7, X + D, H * .95, 1.12, t); hero(t > 120 ? 'taunt' : 'idle', X - D, H * .96, 78, false, A);
  } else {
    space(g, w, h, t); const mx = X + Math.min(w * .3, 145), r = 34 + t * .02; moon(g, mx, H * .36, Math.min(r, 44), 1, t); moon(g, X - Math.min(w * .4, 190), H * .9, 26, 0, t);
    const u = ease(t / 160), bx = X - w * .22 + u * w * .16, by = H * .66 - u * 16 + Math.sin(t * .06) * 4;
    for (let j = 0; j < 26; j++) { const v = (t * .018 + rnd(j)) % 1; g.globalAlpha = (1 - v) * .9; g.fillStyle = j % 2 ? '#ffe066' : '#ffffff'; g.beginPath(); g.arc(bx - 52 - v * 130, by + 14 + (rnd(j + 9) - .5) * 22 * (1 + v) + v * 18, 2.6 * (1 - v) + .5, 0, TAU); g.fill(); } g.globalAlpha = 1;
    drawFriend(g, 7, bx - 24, by + 8, .78, t); hero('taunt', bx + 22, by + 9, 62, false, A);
    g.save(); g.translate(bx, by); g.rotate(-.07); g.lineJoin = 'round'; g.strokeStyle = '#6a3a14'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-60, 2); g.lineTo(66, -4); g.quadraticCurveTo(52, 32, 0, 32); g.quadraticCurveTo(-48, 32, -60, 2); g.closePath(); const q = g.createLinearGradient(0, 0, 0, 32); q.addColorStop(0, '#ffe27a'); q.addColorStop(1, '#f0962e'); g.fillStyle = q; g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 10; k++) { const v = k % 2 ? 4 : 9, a = k * TAU / 10 - Math.PI / 2; g.lineTo(2 + Math.cos(a) * v, 15 + Math.sin(a) * v); } g.closePath(); g.fill(); g.restore();   // 별 배
  }
  finish(g, WORLD1, i, t, w, h, ok); g.restore();
}
