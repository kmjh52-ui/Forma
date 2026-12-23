// 시작 이야기: 장면 여섯 개. 그림은 모두 Canvas2D로 그린다 (좌표: 가로 vw, 세로 vh ≈ 262)
import { view, art } from './scene.js';
import { eclipseArt } from './bossart.js';
const TAU = Math.PI * 2;
export const INTRO = [
  { bgm: 'title', lines: ['우주 한가운데에 빛의 별 솔라가 있었어요.', '세 위성은 그 빛을 받으며 평화롭게 살았어요.'] },
  { bgm: 'title', lines: ['솔라를 지키는 보물은 빛의 무구.', '갑옷과 방패, 그리고 검이에요.'] },
  { bgm: 'haunt', lines: ['어느 날, 그늘 마왕 이클립이 나타났어요.', '이클립은 솔라의 빛을 삼키기 시작했어요.'] },
  { bgm: 'haunt', lines: ['빛의 무구는 조각나 위성마다 흩어졌어요.', '빛의 핵은 블랙홀 녹스에 갇히고 말았어요.'] },
  { bgm: 'title', lines: ['그때, 마지막 빛 한 줄기가 누리온에 떨어졌어요.', '그 자리에서 한 용사가 눈을 떴어요.'] },
  { bgm: 'stage', lines: ['갑옷 조각을 모아 빛을 되찾아요!', '가자, 썬글라스맨!'] }
];
export const rnd = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export function glow(g, x, y, r, c, a = 1) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.4, `rgba(${c},${a * .35})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
export function sky(g, w, h, a, b, c) { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(.6, b); q.addColorStop(1, c); g.fillStyle = q; g.fillRect(0, 0, w, h); }
export function stars(g, w, h, t, n = 90, a = 1) { for (let i = 0; i < n; i++) { const r = .4 + rnd(i) * .9; g.globalAlpha = a * (.35 + .55 * Math.abs(Math.sin(t * .02 + i * 1.7))); g.fillStyle = i % 7 ? '#ffffff' : '#ffe9a0'; g.beginPath(); g.arc(rnd(i + 200) * w, rnd(i + 400) * h, r, 0, TAU); g.fill(); } g.globalAlpha = 1; }
export function space(g, w, h, t, dark = 0) { sky(g, w, h, dark ? '#07060f' : '#0d1238', dark ? '#120c26' : '#231f5c', dark ? '#1c1030' : '#4a3178'); glow(g, w * .2, h * .3, h * .6, dark ? '60,30,90' : '90,90,220', .28); glow(g, w * .85, h * .55, h * .55, dark ? '70,20,80' : '200,90,190', .2); stars(g, w, h, t);  if (!dark) art(g, 'glowing_nebula', w * .07, h * .14, { hz: ['#1c1a50', .6] }); art(g, 'spiralgalaxy.s', w * .9, h * .16, { hz: ['#1c1a50', dark ? .6 : .25] }); }
// 별 솔라 (k: 밝기)
export function sola(g, x, y, r, t, k = 1) {
  glow(g, x, y, r * 4.2, '255,214,110', .75 * k);
  g.save(); g.translate(x, y); g.fillStyle = `rgba(255,226,130,${.5 * k})`;
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12 + t * .003); const L = r * (1.55 + .16 * Math.sin(t * .05 + i * 2)); g.beginPath(); g.moveTo(-r * .16, -r * .95); g.lineTo(0, -L); g.lineTo(r * .16, -r * .95); g.fill(); g.restore(); }
  g.restore();
  const q = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); q.addColorStop(0, k > .5 ? '#fffbe0' : '#c9b9a0'); q.addColorStop(.6, k > .5 ? '#ffd95a' : '#8a7068'); q.addColorStop(1, k > .5 ? '#ffae34' : '#4a3a4a');
  g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
// 세 위성
const MOON = [['#8fe07a', '#3f9a4e', '#24603c', '누리온'], ['#7fd6ff', '#2f7fd0', '#1c4488', '마레온'], ['#d0b8e8', '#7a68a8', '#43386a', '베리온']];
export function moon(g, x, y, r, k, t, dim = 0) {
  const [a, b, c] = MOON[k]; glow(g, x, y, r * 2, k === 0 ? '150,240,140' : k === 1 ? '120,200,255' : '200,170,255', .35 * (1 - dim));
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
  const q = g.createLinearGradient(x - r, y - r, x + r, y + r); q.addColorStop(0, a); q.addColorStop(.55, b); q.addColorStop(1, c); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  if (k === 0) { g.fillStyle = '#d8b070'; for (const [dx, dy, s] of [[-.4, .1, .32], [.35, -.35, .26], [.25, .55, .3]]) { g.beginPath(); g.ellipse(x + dx * r, y + dy * r, s * r, s * r * .6, .4, 0, TAU); g.fill(); } }
  if (k === 1) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = r * .09; for (let i = -1; i <= 1; i++) { g.beginPath(); for (let u = -1; u <= 1.01; u += .1) g.lineTo(x + u * r, y + i * r * .45 + Math.sin(u * 7 + t * .04 + i) * r * .08); g.stroke(); } }
  if (k === 2) { g.fillStyle = 'rgba(40,30,70,.55)'; for (const [dx, dy, s] of [[-.35, -.2, .24], [.3, .3, .3], [.35, -.45, .15], [-.2, .55, .16]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, s * r, 0, TAU); g.fill(); } g.strokeStyle = '#ffd070'; g.lineWidth = r * .05; g.beginPath(); g.moveTo(x - r, y + r * .1); g.lineTo(x - r * .1, y + r * .1); g.lineTo(x + r * .1, y - r * .1); g.lineTo(x + r, y - r * .1); g.stroke(); }
  g.fillStyle = `rgba(10,6,24,${.62 * dim})`; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
const OL = '#4a2a10';
export function gold(g, y0, y1) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#fff6c8'); q.addColorStop(.5, '#ffd04a'); q.addColorStop(1, '#d88a1c'); return q; }
export function silver(g, y0, y1) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#cfe2f6'); q.addColorStop(1, '#8aa6cc'); return q; }
// 빛의 무구: 0 갑옷 1 방패 2 검 (높이 약 50)
export function relic(g, k, x, y, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = 1.8;
  const fs = c => { g.fillStyle = c; g.fill(); g.stroke(); };
  if (k === 0) {
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 18, -14, 9, 7.5, d * .35, 0, TAU); fs(gold(g, -22, -6)); }
    g.beginPath(); g.moveTo(-14, -20); g.quadraticCurveTo(0, -11, 14, -20); g.quadraticCurveTo(18, 0, 12, 20); g.quadraticCurveTo(0, 26, -12, 20); g.quadraticCurveTo(-18, 0, -14, -20); g.closePath(); fs(silver(g, -20, 24));
    g.beginPath(); g.moveTo(-13, 9); g.quadraticCurveTo(0, 15, 13, 9); g.lineTo(12, 15); g.quadraticCurveTo(0, 21, -12, 15); g.closePath(); fs(gold(g, 9, 20));
    g.beginPath(); g.moveTo(0, 5); g.bezierCurveTo(-11, -3, -6, -11, 0, -6); g.bezierCurveTo(6, -11, 11, -3, 0, 5); fs('#ff6a7a');
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-2.6, -4.4, 1.5, 1, -.5, 0, TAU); g.fill();
  } else if (k === 1) {
    g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(12, -20, 21, -20); g.quadraticCurveTo(22, 12, 0, 27); g.quadraticCurveTo(-22, 12, -21, -20); g.quadraticCurveTo(-12, -20, 0, -26); g.closePath(); fs(gold(g, -26, 26));
    g.beginPath(); g.moveTo(0, -19); g.quadraticCurveTo(9, -15, 15.5, -14.5); g.quadraticCurveTo(16, 9, 0, 20); g.quadraticCurveTo(-16, 9, -15.5, -14.5); g.quadraticCurveTo(-9, -15, 0, -19); g.closePath(); const q = g.createLinearGradient(0, -19, 0, 20); q.addColorStop(0, '#8fe4ff'); q.addColorStop(1, '#2f78d8'); fs(q);
    g.fillStyle = '#fff2b0'; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 5.4 : 10; g.lineTo(Math.sin(i * TAU / 16) * r, -1 - Math.cos(i * TAU / 16) * r); } g.closePath(); g.fill(); g.fillStyle = '#ffc23a'; g.beginPath(); g.arc(0, -1, 4, 0, TAU); g.fill();
  } else {
    g.beginPath(); g.moveTo(0, -34); g.lineTo(5.4, -25); g.lineTo(4.6, 9); g.lineTo(-4.6, 9); g.lineTo(-5.4, -25); g.closePath(); fs(silver(g, -34, 9));
    g.strokeStyle = 'rgba(110,140,190,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -28); g.lineTo(0, 7); g.stroke(); g.strokeStyle = OL; g.lineWidth = 1.8;
    g.beginPath(); g.roundRect(-3, 12, 6, 12, 2); fs('#7a4ac0'); g.beginPath(); g.arc(0, 26, 4, 0, TAU); fs(gold(g, 22, 30));
    g.beginPath(); g.moveTo(-15, 5); g.quadraticCurveTo(0, 12, 15, 5); g.lineTo(13, 13); g.quadraticCurveTo(0, 17, -13, 13); g.closePath(); fs(gold(g, 5, 16));
    g.beginPath(); g.arc(0, 11, 2.8, 0, TAU); fs('#7fe8ff');
  }
  g.restore();
}
// 빛의 핵
function core(g, x, y, r, t) { glow(g, x, y, r * 4, '255,236,150', .9); g.save(); g.translate(x, y); g.rotate(t * .01); g.fillStyle = '#fffbe6'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .5 : r * 1.25; g.lineTo(Math.sin(i * TAU / 8) * q, -Math.cos(i * TAU / 8) * q); } g.closePath(); g.fill(); g.restore(); }
function hole(g, x, y, r, t) {
  glow(g, x, y, r * 2.6, '150,80,230', .6); g.save(); g.translate(x, y); g.scale(1, .62);
  for (let i = 0; i < 5; i++) { g.strokeStyle = ['#ffb070', '#ff7ab0', '#b070ff', '#7a5cff', '#4a3aa8'][i]; g.globalAlpha = .85 - i * .12; g.lineWidth = r * .13; g.beginPath(); for (let a = 0; a < 4.6; a += .15) { const q = r * (1.02 + i * .16) + a * r * .05; g.lineTo(Math.cos(a - t * .03 + i * 1.3) * q, Math.sin(a - t * .03 + i * 1.3) * q); } g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = '#05030c'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore();
}
// 그늘 마왕 이클립: 초승달 뿔, 누더기 그림자 망토, 가슴에 소용돌이치는 배고픈 구멍
export function eclip(g, x, y, s, t) {
  if (eclipseArt(g, x, y + Math.sin(t * .04) * 3, s, t, {})) return;
  g.save(); g.translate(x, y + Math.sin(t * .04) * 3); g.scale(s, s); glow(g, 0, 4, 82, '120,50,190', .6);
  g.lineJoin = 'round'; g.strokeStyle = '#8a5ce0'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(-20, -24); g.bezierCurveTo(-46, -8, -48, 24, -44 + Math.sin(t * .06) * 3, 48);
  for (let i = 0; i <= 8; i++) { const u = -44 + i * 11; g.lineTo(u + Math.sin(t * .06 + i) * 2, i % 2 ? 36 : 50 + Math.sin(t * .08 + i * 2) * 3); }
  g.bezierCurveTo(48, 24, 46, -8, 20, -24); g.closePath(); const q = g.createLinearGradient(0, -30, 0, 50); q.addColorStop(0, '#3a2468'); q.addColorStop(.6, '#1c1238'); q.addColorStop(1, '#0c0818'); g.fillStyle = q; g.fill(); g.stroke();
  for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.beginPath(); g.moveTo(13, -40); g.bezierCurveTo(36, -44, 38, -66, 22, -74); g.bezierCurveTo(28, -60, 18, -52, 6, -51); g.closePath(); g.fillStyle = '#ffd98a'; g.fill(); g.strokeStyle = '#6a3a1c'; g.stroke(); g.restore(); }
  g.beginPath(); g.ellipse(0, -32, 24, 21, 0, 0, TAU); g.fillStyle = '#17102c'; g.fill(); g.strokeStyle = '#8a5ce0'; g.stroke();
  for (let i = 0; i < 13; i++) { g.globalAlpha = .35 + .5 * Math.abs(Math.sin(t * .03 + i * 2)); g.fillStyle = i % 3 ? '#cfa8ff' : '#ffe28a'; g.beginPath(); g.arc((rnd(i + 5) - .5) * 66, -6 + rnd(i + 25) * 42, .7 + rnd(i) * .7, 0, TAU); g.fill(); } g.globalAlpha = 1;   // 삼킨 별빛
  for (const d of [-1, 1]) { const hx = d * (50 + Math.sin(t * .05 + d) * 3), hy = 4 + Math.cos(t * .05 + d) * 4; g.fillStyle = '#241848'; g.beginPath(); for (let i = 0; i < 4; i++) { const a = (d < 0 ? Math.PI : 0) + (i - 1.5) * .5 - d * .5; g.moveTo(hx + Math.cos(a - .5) * 6, hy + Math.sin(a - .5) * 6); g.lineTo(hx + Math.cos(a) * 15, hy + Math.sin(a) * 15); g.lineTo(hx + Math.cos(a + .5) * 6, hy + Math.sin(a + .5) * 6); } g.fill(); g.stroke(); g.beginPath(); g.arc(hx, hy, 7.5, 0, TAU); g.fill(); g.stroke(); }   // 떠다니는 그림자 손
  const bl = t % 170 < 7 ? .12 : 1;
  for (const d of [-1, 1]) { glow(g, d * 9, -33, 13, '255,90,150', .7); g.fillStyle = '#ffdfe9'; g.beginPath(); g.moveTo(d * 3, -31); g.quadraticCurveTo(d * 10, -34 - 8 * bl, d * 17, -40 * bl - 33 * (1 - bl)); g.quadraticCurveTo(d * 16, -27, d * 3, -31); g.fill(); g.fillStyle = '#ff3a7a'; g.beginPath(); g.arc(d * 10, -33, 2.8 * bl, 0, TAU); g.fill(); }
  hole(g, 0, 11, 13, t * 2.2); g.restore();
}
function caption(g, w, h, lines, n, done, t, ok) {
  const top = h * .76; g.fillStyle = 'rgba(6,8,22,.9)'; g.fillRect(0, top, w, h - top); g.fillStyle = '#ffcc33'; g.fillRect(0, top, w, 1.2);
  const size = Math.min(14, w / 27); g.font = `${size}px Jua, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'left';
  let left = n; lines.forEach((s, i) => { const x = w / 2 - g.measureText(s).width / 2; g.fillStyle = i ? '#ffe9a8' : '#ffffff'; g.fillText(s.slice(0, Math.max(0, left)), x, top + h * .058 + i * size * 1.42); left -= s.length; });
  if (done && t % 50 < 34) { g.textAlign = 'center'; g.font = `${size * .68}px Jua, sans-serif`; g.fillStyle = '#9fd8ff'; g.fillText(ok, w / 2, h - 9); }
}
/** 이야기 한 장면을 그린다. hero(이름, x, 발 y, 키, 뒤집기) */
export function drawStory(g, i, t, w, h, hero, ok) {
  const H = h * .76, X = w / 2, Y = H * .5; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  if (i === 0) {
    space(g, w, h, t); const sx = X, sy = Y - 2; g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; const R = Math.min(w * .36, 190);
    g.beginPath(); g.ellipse(sx, sy, R, 52, 0, 0, TAU); g.stroke();
    const ms = [0, 1, 2].map(k => { const a = t * .006 + k * TAU / 3 + 2.6; return { k, a, x: sx + Math.cos(a) * R, y: sy + Math.sin(a) * 52, z: Math.sin(a) }; }), put = m => { const r = 17 + m.z * 4; moon(g, m.x, m.y, r, m.k, t); g.font = '9px Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(MOON[m.k][3], m.x, m.y + r + 9); };
    ms.filter(m => m.z < 0).forEach(put); sola(g, sx, sy, 35, t); ms.filter(m => m.z >= 0).forEach(put);
  } else if (i === 1) {
    space(g, w, h, t); g.save(); g.translate(X, Y); for (let k = 0; k < 14; k++) { g.rotate(TAU / 14); g.fillStyle = `rgba(255,226,140,${.07 + .04 * Math.sin(t * .04 + k)})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-24, -w); g.lineTo(24, -w); g.fill(); } g.restore();
    const D = Math.min(w * .27, 118); core(g, X, Y - 56, 6, t);
    [[0, '갑옷'], [1, '방패'], [2, '검']].forEach(([k, s], j) => { const a = ease((t - j * 26) / 30), x = X + (j - 1) * D, y = Y + 14 + (1 - a) * 40 + Math.sin(t * .045 + j * 1.4) * 4; g.globalAlpha = a; glow(g, x, y, 58, '255,240,180', .6); relic(g, k, x, y, 1.15); g.font = '11px Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(s, x, Y + 64); g.globalAlpha = 1; });
  } else if (i === 2) {
    space(g, w, h, t, 1); const k = 1 - ease((t - 30) / 200) * .78, sx = X - Math.min(w * .27, 130), ex = X + Math.min(w * .2, 95) + (1 - ease(t / 50)) * 90; sola(g, sx, Y, 32, t, k);
    for (let j = 0; j < 46; j++) { const u = (t * .009 + rnd(j)) % 1, a0 = rnd(j + 50) * TAU, x0 = sx + Math.cos(a0) * 30, y0 = Y + Math.sin(a0) * 30, e2 = u * u, x = x0 + (ex - x0) * e2, y = y0 + (Y + 17 - y0) * e2 + Math.sin(u * Math.PI) * (rnd(j + 90) - .5) * 60; g.globalAlpha = Math.min(1, t / 60) * (1 - u * .5); g.fillStyle = j % 3 ? '#ffe28a' : '#ffffff'; g.beginPath(); g.arc(x, y, 2.6 * (1 - u * .6), 0, TAU); g.fill(); } g.globalAlpha = 1;
    eclip(g, ex, Y + 8, 1.12, t);
  } else if (i === 3) {
    space(g, w, h, t, 1); const D = Math.min(w * .34, 170), mv = [[-D, 26], [-D * .28, 50], [D * .34, 46]]; hole(g, X + D * .86, Y - 34, 21, t);
    mv.forEach(([dx, dy], k) => moon(g, X + dx, Y + dy, 23, k, t, .45));
    const b = ease((t - 24) / 90), ox = X - 12, oy = Y - 42; if (t < 34) { [0, 1, 2].forEach(k => relic(g, k, ox + (k - 1) * 38 + (t > 16 ? (rnd(t + k) - .5) * 4 : 0), oy, .72)); }
    if (t >= 24 && t < 54) glow(g, ox, oy, 40 + (t - 24) * 5, '255,250,220', 1 - (t - 24) / 30);
    if (t >= 28) for (let j = 0; j < 27; j++) { const k = j % 3, u = clamp((t - 28 - rnd(j) * 26) / 80), [dx, dy] = mv[k], x1 = X + dx + (rnd(j + 9) - .5) * 28, y1 = Y + dy + (rnd(j + 19) - .5) * 28, x = ox + (k - 1) * 38 + (x1 - ox - (k - 1) * 38) * ease(u), y = oy + (y1 - oy) * ease(u) - Math.sin(u * Math.PI) * 34;
      const z = 5 - u * 2; g.save(); g.translate(x, y); g.rotate(j + t * .09 * (1 - u)); g.fillStyle = k === 0 ? '#eef6ff' : k === 1 ? '#7fd8ff' : '#ffd86a'; g.beginPath(); g.moveTo(0, -z); g.lineTo(z * .8, z * .6); g.lineTo(-z * .7, z * .4); g.closePath(); g.fill(); g.restore(); if (u >= 1 && (t + j * 9) % 60 < 14) glow(g, x, y, 9, '255,255,210', .9); }
    if (t >= 28) { const u = ease((t - 40) / 100); if (u < 1) { core(g, ox + (X + D * .86 - ox) * u, oy + (Y - 34 - oy) * u, 5 * (1 - u * .6), t); } }
  } else if (i === 4) {
    const seen = view(g, 'dusk', w, h * .95, 60, t / 60); if (!seen) { sky(g, w, h, '#0c1030', '#26306a', '#4a4a80'); stars(g, w, H * .7, t, 60, .8); }
    const gy = H * .8, land = (y0, amp, c, sd) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y0 + Math.sin(x * .012 + sd) * amp + Math.sin(x * .03 + sd * 2) * amp * .3); g.lineTo(w, h); g.fill(); };
    if (!seen) { land(gy - 34, 16, '#1f3a5a', 1); land(gy - 14, 10, '#1f5258', 3); } const k = ease((t - 20) / 34), y1 = gy;
    if (k > 0) { const q = g.createLinearGradient(X - 34, 0, X + 34, 0); q.addColorStop(0, 'rgba(255,236,160,0)'); q.addColorStop(.5, `rgba(255,246,206,${.75 * (1 - ease((t - 110) / 90) * .55)})`); q.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = q; g.fillRect(X - 34, 0, 68, y1 * k); }
    g.fillStyle = '#2f7a4e'; g.fillRect(0, gy, w, h); g.fillStyle = '#58b466'; g.fillRect(0, gy, w, 4);
    if (t > 54) { glow(g, X, gy - 24, 100 + Math.sin(t * .06) * 6, '255,232,150', .6); const a = ease((t - 60) / 40); g.globalAlpha = a; hero(t > 150 ? 'taunt' : 'idle', X, gy + 2, 68, false); g.globalAlpha = 1; if (t < 96) { g.globalAlpha = 1 - ease((t - 60) / 36); glow(g, X, gy - 32, 60, '255,255,240', 1); g.globalAlpha = 1; } }
    if (t > 60) for (let j = 0; j < 16; j++) { const u = (t * .006 + rnd(j)) % 1; g.globalAlpha = (1 - u) * .9; g.fillStyle = '#fff0b0'; g.beginPath(); g.arc(X + (rnd(j + 30) - .5) * 120, gy - u * 96, 1.3, 0, TAU); g.fill(); } g.globalAlpha = 1;
  } else {
    const seen = view(g, 'meadow', w, h * .96, t * 3.2, t / 60); if (!seen) { sky(g, w, h, '#4aa8f0', '#a8dcff', '#fff0c0'); sola(g, w * .8, H * .3, 17, t, .72); } const gy = H * .86, hill = (y0, amp, c, sp, f) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y0 + Math.sin((x + t * sp) * f) * amp); g.lineTo(w, h); g.fill(); };
    g.fillStyle = 'rgba(255,255,255,.9)'; if (!seen) for (let j = 0; j < 5; j++) { const x = ((rnd(j) * (w + 160) - t * (.25 + rnd(j + 5) * .2)) % (w + 160) + w + 160) % (w + 160) - 80, y = 22 + rnd(j + 11) * H * .32; for (const [dx, r] of [[-16, 8], [-4, 12], [9, 10], [20, 6]]) { g.beginPath(); g.arc(x + dx, y, r, 0, TAU); g.fill(); } g.fillRect(x - 18, y, 40, 7); }
    if (!seen) { hill(gy - 44, 16, '#8ac8b0', .4, .012); hill(gy - 20, 11, '#5cb47a', 1, .018); } g.fillStyle = '#9a6236'; g.fillRect(0, gy, w, h); g.fillStyle = '#5ac45c'; g.fillRect(0, gy, w, 7);
    g.fillStyle = '#3a9a48'; for (let x = -(t * 3.2 % 22); x < w; x += 22) { g.beginPath(); g.moveTo(x, gy + 7); g.lineTo(x + 5, gy + 11); g.lineTo(x + 10, gy + 7); g.fill(); }
    const hx = X - 26 + Math.sin(t * .02) * 8; hero('run' + Math.floor(t / 5) % 4, hx, gy + 2 - Math.abs(Math.sin(t * .314)) * 2, 70, false);
    for (let j = 0; j < 5; j++) { const u = (t * .03 + j / 5) % 1; g.globalAlpha = (1 - u) * .6; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(hx - 28 - u * 40, gy - 2 - u * 6, 3 + u * 5, 0, TAU); g.fill(); } g.globalAlpha = 1;
    relic(g, 0, X + Math.min(w * .27, 120), Y - 4 + Math.sin(t * .05) * 5, .95); g.save(); g.globalCompositeOperation = 'source-over'; glow(g, X + Math.min(w * .27, 120), Y - 4, 50, '255,250,200', .45); g.restore();
  }
  finish(g, INTRO, i, t, w, h, ok); g.restore();
}
/** 장면 위에 어두워짐·글·장면 점을 그린다 */
export function finish(g, S, i, t, w, h, ok) {
  const H = h * .76;
  const f = 1 - clamp(t / 22); if (f > 0) { g.fillStyle = `rgba(0,0,0,${f})`; g.fillRect(0, 0, w, H); }
  const L = S[i].lines, n = Math.floor((t - 14) / 2.2), tot = L[0].length + L[1].length; caption(g, w, h, L, n, n >= tot, t, ok);
  // 몇 번째 장면인지 점으로 보여 준다
  S.forEach((_, j) => { g.fillStyle = j === i ? '#ffcc33' : 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(14 + j * 9, h * .76 - 9, j === i ? 3 : 2, 0, TAU); g.fill(); });
}
export const storyLen = (S, i) => 14 + Math.ceil((S[i].lines[0].length + S[i].lines[1].length) * 2.2) + 1;
