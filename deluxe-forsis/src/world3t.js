// 3세계 마무리 이야기: 검을 완성한 뒤, 주인공의 비밀이 밝혀지는 여섯 장면 (Canvas2D)
import { view } from './scene.js';
import { finish, glow, sky, stars, space, moon, sola, rnd, clamp, relic, eclip } from './story.js';
import { drawFriend } from './armor.js';
import { SHADE } from './throne.js';
const TAU = Math.PI * 2, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, A = 511;
export const WORLD3T = [
  { bgm: 'title', lines: ['마지막 조각, 달빛 보석이 끼워졌어요.', '빛의 검이 완성됐어요!'] },
  { bgm: 'haunt', lines: ['그림자: "나는 네가 잃어버린 그림자야."', '"너는 별에서 온 빛이거든."'] },
  { bgm: 'haunt', lines: ['먼 옛날, 외로웠던 문지기 이클립은', '마지막 남은 빛을 스스로 버렸어요.'] },
  { bgm: 'title', lines: ['버려진 빛은 별을 떠돌다가…', '썬글라스맨이 되었어요!'] },
  { bgm: 'title', lines: ['"그럼 이클립은, 빛이 그리웠던 거구나."', '그림자: "이제 같이 가자."'] },
  { bgm: 'stage', lines: ['갑옷, 방패, 검! 이제 블랙홀 녹스로!', '3세계 베리온 이야기 끝'] }
];
const floor = (g, w, h, y, a, b) => { g.fillStyle = a; g.fillRect(0, y, w, h); g.fillStyle = b; g.fillRect(0, y, w, 2.4); };
function hall(g, w, h, H, t) { sky(g, w, h, '#0a0c26', '#252c66', '#5a62ac'); for (let i = -3; i < 4; i++) { const x = w / 2 + i * 120; g.fillStyle = 'rgba(12,16,56,.9)'; g.beginPath(); g.roundRect(x - 34, H * .1, 68, H * .8, [34, 34, 0, 0]); g.fill(); for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(255,255,255,${.4 + .3 * Math.sin(t * .04 + k + i)})`; g.beginPath(); g.arc(x - 24 + rnd(i * 9 + k + 40) * 48, H * .2 + rnd(k * 7 + i + 90) * H * .5, 1, 0, TAU); g.fill(); } } floor(g, w, h, H * .9, '#333a70', '#c8d2ff'); }
/** 블랙홀 녹스 */
export function hole(g, x, y, s, t) { glow(g, x, y, 130 * s, '150,90,240', .6); g.save(); g.translate(x, y); g.rotate(-.35); g.scale(s, s * .42); for (let i = 0; i < 7; i++) { g.strokeStyle = ['#fff0c0', '#ffc88a', '#ff9ac0', '#c880ff', '#8a60f0', '#5a44c0', '#332a80'][i]; g.globalAlpha = .95 - i * .11; g.lineWidth = 7; g.beginPath(); for (let a = 0; a < 5.4; a += .2) { const r = 40 + i * 9 + a * 3; g.lineTo(Math.cos(a - t * .035 + i * .8) * r, Math.sin(a - t * .035 + i * .8) * r); } g.stroke(); } g.restore(); g.fillStyle = '#04020a'; g.beginPath(); g.arc(x, y, 30 * s, 0, TAU); g.fill(); g.strokeStyle = '#ffe8b0'; g.lineWidth = 2.4 * s; g.beginPath(); g.arc(x, y, 31 * s, 0, TAU); g.stroke(); }
/** 빛 방울: 주인공이 되기 전의 빛 */
function spark(g, x, y, r, t) { glow(g, x, y, r * 7, '255,240,160', .85); g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 16; i++) { const q = i % 2 ? r : r * (1.7 + .25 * Math.sin(t * .12 + i)), a = i * TAU / 16 + t * .01; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.fillStyle = '#8af0d0'; g.beginPath(); g.arc(x, y, r * .62, 0, TAU); g.fill(); }
/** hero(이름, x, 발 y, 키, 뒤집기, 입은 조각) */
export function drawWorld3(g, i, t, w, h, hero, ok) {
  const H = h * .76, X = w / 2, F = H * .97, still = { state: 'normal', on: true }; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  if (i === 0) {
    sky(g, w, h, '#241a5c', '#6a4ab0', '#ffc8a8'); glow(g, X, H * .3, 190, '255,240,190', .9); g.save(); g.translate(X, H * .3); for (let k = 0; k < 14; k++) { g.rotate(TAU / 14 + t * .00003); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-22, w); g.lineTo(22, w); g.fill(); } g.restore(); floor(g, w, h, H * .88, '#5a4a8a', '#d8c8ff');
    const R = Math.min(w * .45, 226), up = (k, d) => Math.abs(Math.sin(t * .07 + k * 1.3)) * d; [21, 24, 23].forEach((k, j) => drawFriend(g, k, X + [-.8, .82, .4][j] * R, H * [.66, .64, .7][j], .58, t + k * 9)); [18, 19, 20, 22, 25].forEach((k, j) => { const q = [-1, -.66, -.35, .36, .72][j]; drawFriend(g, k, X + q * R, F - up(k, 5), .62, t + k * 31); });
    hero(t % 120 < 70 ? 'win' : 'taunt', X, F - up(0, 7), 70, false, A); const z = ease(t / 70); relic(g, 2, X, H * .33 + Math.sin(t * .05) * 4, 1.05); if (z < 1) { spark(g, X + (1 - z) * 120, H * .33 - (1 - z) * 60, 5, t); } else if (t < 110) { g.globalAlpha = 1 - (t - 70) / 40; glow(g, X, H * .3, 220, '255,255,255', 1); g.globalAlpha = 1; }
  } else if (i === 1) {
    hall(g, w, h, H, t); const D = Math.min(w * .2, 92), z = ease(t / 60); hero('idle', X - D, F, 78, false, A); if (z > 0) { g.fillStyle = 'rgba(20,10,60,.6)'; g.beginPath(); g.ellipse(X + D, F, 34 * z, 6, 0, 0, TAU); g.fill(); SHADE.draw(g, { ...still, face: -1 }, X + D, F, 3.5 * (.3 + .7 * z), t > 150 ? 'calm' : 'dark', z); }
    if (t > 110) { g.font = '20px Jua, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe066'; g.fillText('…!', X - D, F - 90); }
  } else if (i === 2) {
    space(g, w, h, t); sola(g, X + Math.min(w * .32, 150), H * .26, 26, t, .8); const ex = X - Math.min(w * .16, 80), k = ease((t - 60) / 130); eclip(g, ex, H * .5, 1.1, t); const sx = ex + 34 + k * Math.min(w * .42, 210), sy = H * .5 - 6 - Math.sin(k * Math.PI * .8) * H * .3 + k * H * .24; for (let j = 1; j < 9; j++) { const v = clamp(k - j * .03), qx = ex + 34 + v * Math.min(w * .42, 210), qy = H * .5 - 6 - Math.sin(v * Math.PI * .8) * H * .3 + v * H * .24; g.globalAlpha = .5 - j * .05; g.fillStyle = '#ffe89a'; g.beginPath(); g.arc(qx, qy, 5 - j * .5, 0, TAU); g.fill(); } g.globalAlpha = 1; spark(g, sx, sy, 7, t);
  } else if (i === 3) {
    if (!view(g, 'dusk', w, h * .96, 200, t / 60)) { sky(g, w, h, '#1c2a6a', '#5a7ad0', '#ffe0b0'); stars(g, w, H * .5, t, 40, .8); } floor(g, w, h, H * .86, '#5ab86a', '#a8f08a'); const z = clamp((t - 90) / 50), y = Math.min(F - 30, H * .1 + ease(t / 80) * (F - 30 - H * .1)); if (z < 1) spark(g, X, y, 9 + z * 16, t); if (z > 0) { g.globalAlpha = z; hero(t > 160 ? 'win' : 'idle', X, F, 92, false, 0); g.globalAlpha = 1; } if (z > 0 && z < 1) { g.globalAlpha = Math.sin(z * Math.PI); glow(g, X, F - 40, 170, '255,255,255', 1); g.globalAlpha = 1; } if (t > 140) for (let j = 0; j < 10; j++) { const u = (t * .012 + j / 10) % 1, a = j * TAU / 10; g.globalAlpha = 1 - u; g.fillStyle = '#ffe89a'; g.beginPath(); g.arc(X + Math.cos(a) * (40 + u * 70), F - 44 + Math.sin(a) * (30 + u * 50), 3 * (1 - u) + .6, 0, TAU); g.fill(); } g.globalAlpha = 1;
  } else if (i === 4) {
    hall(g, w, h, H, t); const D = Math.min(w * .2, 92), k = ease((t - 110) / 90); glow(g, X - D * .3, F - 40, 130 * k + 1, '255,240,180', .5 * k); if (k < 1) SHADE.draw(g, { ...still, face: -1, vx: k > 0 ? 2 : 0, anim: t * .3 }, X + D - k * D * 1.6, F, 3.5 * (1 - k * .4), 'calm', 1 - k * .8); if (k > 0) { g.save(); g.globalAlpha = .55 * k; g.fillStyle = '#2a1c66'; g.beginPath(); g.ellipse(X - D * .6 + 16, F, 46 * k, 6, 0, 0, TAU); g.fill(); g.restore(); } hero(k > .95 ? 'taunt' : 'idle', X - D * .6, F, 82, false, A);
  } else {
    space(g, w, h, t, 1); const nx = X + Math.min(w * .28, 140), ny = H * .34; hole(g, nx, ny, 1, t); moon(g, X - Math.min(w * .4, 190), H * .95, 26, 2, t); for (let j = 0; j < 26; j++) { const u = (t * .01 + rnd(j)) % 1, a = rnd(j + 40) * TAU + u * 3, r = (1 - u) * 150 + 20; g.globalAlpha = u; g.fillStyle = j % 3 ? '#b490ff' : '#ffe28a'; g.beginPath(); g.arc(nx + Math.cos(a) * r, ny + Math.sin(a) * r * .5, 2 * (1 - u) + .5, 0, TAU); g.fill(); } g.globalAlpha = 1;
    const u = ease(t / 160), bx = X - w * .2 + u * w * .13, by = H * .72 - u * 14 + Math.sin(t * .06) * 4; for (let j = 0; j < 24; j++) { const v = (t * .018 + rnd(j)) % 1; g.globalAlpha = (1 - v) * .9; g.fillStyle = j % 2 ? '#ffe28a' : '#ffffff'; g.beginPath(); g.arc(bx - 30 - v * 130, by + 6 + (rnd(j + 9) - .5) * 20 * (1 + v), 2.6 * (1 - v) + .5, 0, TAU); g.fill(); } g.globalAlpha = 1; glow(g, bx, by - 26, 80, '255,240,180', .5); SHADE.draw(g, { ...still, face: 1 }, bx - 22, by + 12, 2.6, 'calm', .6); hero('taunt', bx, by + 10, 70, false, A); [0, 1, 2].forEach(k => { const a = t * .03 + k * TAU / 3; relic(g, k, bx + Math.cos(a) * 62, by - 28 + Math.sin(a) * 22, .52); });
  }
  finish(g, WORLD3T, i, t, w, h, ok); g.restore();
}
