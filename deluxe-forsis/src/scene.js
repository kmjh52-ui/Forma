// 배경 그리기: scenes.js 의 짜임대로 자유 그림 모음(hd/scenery.webp, CC0-1.0)을 점 크기에 맞춰 겹겹이 놓는다
import { Dots, H2, col, M, mod, wave, noise, dith, RPX } from './retro.js';
import { SCN, GTEX, DECOR, SEADECOR, ITEM, AB_ART } from './scenes.js';
import SHEET from './hd/scenery.json';
import { has, prop } from './paint.js';
import { backdrop, drawBackdrop } from './backdrop.js';
import URL_ from './hd/scenery.webp';
const IMG = new Image(); let ok = false; IMG.onload = () => { ok = true; }; IMG.src = URL_;
export const sceneOK = () => ok, sceneReady = new Promise(r => IMG.addEventListener('load', r));
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, TAU = Math.PI * 2;

/* ---------- 그림 한 장 꺼내기: u 배로 키우고 hz 색으로 물들인다 ---------- */
const CACHE = new Map();
export function spr(n, u = 1, hz = null, i = 0) {
  const id = `${n}|${u}|${hz}|${i}`; let c = CACHE.get(id); if (c) return c; const S = SHEET[n]; if (!S) return null; if (CACHE.size > 500) CACHE.clear(); const [X, Y, w, h] = S;
  { const b = n.split('.')[0], F = S[4] || 1, m = b === 'treasurechest' && i >= F - 1 && has('p_chestopen') ? 'chestopen' : b; if (has('p_' + m)) { const p = prop(m, w * u, h * u), g = (c = cvs(p.width, p.height)).getContext('2d'); let sx = 1, sy = 1, a = 1;   // 새 그림: 움직임은 늘였다 줄였다
      if (b === 'coin') sx = Math.max(.16, Math.abs(Math.cos(i * Math.PI / F))); else if (b === 'flame') { sy = [1, .93, .97, .9, 1, .95][i % 6]; sx = [1, 1.04, .94, 1, .95, 1.03][i % 6]; } else if (/^(explosion|impact|smokepuff|splash)$/.test(b)) { sx = sy = [.55, .86, 1, 1][i % 4]; a = [1, 1, .9, .55][i % 4]; }
      g.globalAlpha = a; g.translate(c.width / 2, b === 'coin' || a < 1 || sx < 1 && b !== 'flame' ? c.height / 2 : c.height); g.scale(sx, sy); g.drawImage(p, -p.width / 2, b === 'coin' || a < 1 || sx < 1 && b !== 'flame' ? -p.height / 2 : -p.height); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
      if (hz && hz[1] > 0) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = hz[1]; g.fillStyle = hz[0]; g.fillRect(0, 0, c.width, c.height); } c.lw = w * u; c.lh = h * u; CACHE.set(id, c); return c; } } c = cvs(w * u, h * u); const g = c.getContext('2d', { willReadFrequently: u === 2 }); g.imageSmoothingEnabled = false;
  if (u === 2) {   // 두 배: 모서리를 따라 곱게
    const t = cvs(w, h), q = t.getContext('2d'); q.drawImage(IMG, X + i * w, Y, w, h, 0, 0, w, h); const s = new Uint32Array(q.getImageData(0, 0, w, h).data.buffer), o = new ImageData(w * 2, h * 2), d = new Uint32Array(o.data.buffer), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : s[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const P = at(x, y), T = at(x, y - 1), R = at(x + 1, y), B = at(x, y + 1), L = at(x - 1, y), k = y * 4 * w + x * 2; d[k] = L === T && L !== B && T !== R ? T : P; d[k + 1] = T === R && T !== L && R !== B ? R : P; d[k + w * 2] = L === B && L !== T && B !== R ? L : P; d[k + w * 2 + 1] = B === R && L !== B && T !== R ? R : P; } g.putImageData(o, 0, 0);
  } else g.drawImage(IMG, X + i * w, Y, w, h, 0, 0, w * u, h * u);
  if (hz && hz[1] > 0) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = hz[1]; g.fillStyle = hz[0]; g.fillRect(0, 0, c.width, c.height); }
  CACHE.set(id, c); return c;
}
const frames = n => (SHEET[n] && SHEET[n][4]) || 1;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/* ---------- 이어지는 무늬 ---------- */
const TXD = new Map();
/** 무늬의 밝기 0..1 과 본디 색 */
function texData(n) { let t = TXD.get(n); if (t) return t; const [x, y, w, h] = SHEET['#' + n], c = cvs(w, h), g = c.getContext('2d'); g.drawImage(IMG, x, y, w, h, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h); let a = 1, b = 0; const s = []; for (let i = 0; i < w * h; i++) { L[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; s.push(L[i]); } s.sort((p, q) => p - q); a = s[s.length * .03 | 0]; b = s[s.length * .97 | 0]; for (let i = 0; i < w * h; i++) L[i] = Math.max(0, Math.min(1, (L[i] - a) / (b - a || 1))); TXD.set(n, t = { w, h, d, L }); return t; }
/** 벽: 무늬를 두 색 사이로 물들여 이어 붙인다 */
function wallDots(D, W, h, o, hole) { const t = texData(o.tex), P = [0, 1, 2, 3, 4, 5, 6, 7].map(i => M(o.a, o.b, i / 7 * (1 - (o.hz || 0) * .5))); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) if (!hole || !hole(x, y)) D.set(x, y, P[Math.round(t.L[(y % t.h) * t.w + x % t.w] * 7)]); }

/* ---------- 굽기: 켜마다 가로로 이어지는 긴 그림 ---------- */
/** 언덕 하나 + 심은 그림들. 빈 곳은 비친다 */
function bakeLayer(l, li, W, h, U, LH, seed) {
  const c = cvs(W, LH), g = c.getContext('2d'), base = LH - Math.round(h * l.b), top = x => l.a ? base - U * l.a * (1 + wave(x, W, seed + li * 7, [[3, .55], [5, .3], [11, .15]])) : base, anim = []; g.imageSmoothingEnabled = false;
  const plant = back => l.p.forEach(([names, step, prob, o = {}], pi) => {
    if (!!o.back !== back) return; const n = Math.max(1, Math.round(W / step)), st = W / n, sd = seed + li * 31 + pi * 101;
    for (let i = 0; i < n; i++) {
      if (H2(i, sd) > prob) continue; const k = names[(i + (H2(i, sd + 1) < .3 ? 1 : 0)) % names.length], u = o.u || 1, S = SHEET[k]; if (!S) continue; const w = S[2] * u, hh = S[3] * u, x = Math.round((i + .5 + (H2(i, sd + 2) - .5) * .45) * st + (o.dx || 0)), hz = o.hz || l.hz, im = spr(k, u, hz);
      const gy = o.up ? base - Math.round(o.up * U / 300 + H2(i, sd + 3) * (o.wob || 14)) : Math.round(Math.max(top(x - w * .3), top(x + w * .3), top(x)) + (o.back ? (o.sink || 6) + U * .02 : 3 + (o.sink || 0) + H2(i, sd + 4) * (o.down || 4))), X = mod(Math.round(x - w / 2), W), Y = gy - hh;
      if (frames(k) > 1 && !back) anim.push([k, u, hz, X, Y]); else for (const q of [X, X - W]) if (q < W && q + w > 0) g.drawImage(im, q, Y);
    }
  });
  if (l.wall) { const D = new Dots(W, LH), [st, ww, wh, y0, glow, frame] = l.wall.win || [], n = st ? Math.round(W / st) : 0, s2 = n ? W / n : 0, wy = Math.round(LH - h * (1 - y0)), R = 26, inn = (x, y, e) => { if (!n) return false; const X = Math.abs(mod(x, s2) - s2 / 2) - ww / 2 + R + e, Y = Math.abs(y - wy - wh / 2) - wh / 2 + R + e; return X <= 0 && Y <= R || Y <= 0 && X <= R || Math.hypot(X, Y) <= R; };
    wallDots(D, W, base + 2, l.wall, (x, y) => inn(x, y, 0)); if (n) { const F = [M(frame, '#ffffff', .35), col(frame), M(frame, '#0a0a20', .35)]; for (let y = wy - 8; y < wy + wh + 8; y++) for (let x = 0; x < W; x++) if (!inn(x, y, 0) && inn(x, y, -7)) D.set(x, y, F[inn(x, y, -1) || !inn(x, y, -6) ? 2 : inn(x, y, -3) ? 1 : 0]); } g.drawImage(D.done(), 0, 0); }
  plant(true);
  if (!l.none) { const D = new Dots(W, LH), P = l.h.map(col), N = P.length - 1, bands = [2, U * .03, U * .08, U * .16].slice(0, N);
    if (l.puff) for (let i = 0; i < Math.round(W / l.puff); i++) { const st = W / Math.round(W / l.puff), r = l.puff * (.75 + H2(i, seed + 5) * .5), cx = i * st, cy = top(cx) + r * .7; for (let j = -Math.ceil(r); j <= 0; j++) for (let q = -Math.ceil(r); q <= r; q++) { const e = q * q + j * j; if (e < r * r) D.set(Math.round(cx) + q, Math.round(cy) + j, P[Math.min(N, e > (r - 2) * (r - 2) ? (j < -r * .3 ? 0 : 1) : (q * .3 + j) / r > -.25 + (dith(q & 3, j & 3) - .5) * .3 ? 1 : 0)]); } }
    for (let x = 0; x < W; x++) { const t = Math.round(top(x)) + (l.puff ? Math.round(l.puff * .45) : 0); for (let y = t; y < LH; y++) { const e = y - t, n = (noise(x, y * 2, 22, seed + li, W) - .5) * 1.1 + (dith(x, y) - .5) * .3; let b = 0; while (b < bands.length && e > bands[b] * (1 + n * .55)) b++; D.set(x, y, P[Math.min(b, N)]); } }
    if (l.wl) { const t = texData(l.wl[0]), Q = [0, 1, 2, 3, 4, 5].map(i => M(l.wl[2], l.wl[1], i / 5)); for (let x = 0; x < W; x++) { const y0 = base - (mod(x, 44) < 26 ? l.wl[3] * 1.6 : 0); for (let y = Math.round(y0); y < LH; y++) D.set(x, y, y < y0 + 3 ? Q[5] : Q[Math.round(t.L[mod(y - base, t.h) * t.w + x % t.w] * 4.4 * Math.max(.45, 1 - (y - base) / (h * .5)))]); } }
    g.drawImage(D.done(), 0, 0); }
  plant(false);
  return { c, f: l.f, fy: l.fy || 0, anim, LH };
}
const SEEDS = {}; let sn = 3; for (const k in SCN) SEEDS[k] = sn += 13;
const BK = new Map();
export function scene(name, H, S) {
  if (!ok || !SCN[name]) return null; const id = `${name}:${H}:${S}`; let L = BK.get(id); if (L) return L; if (BK.size > 2) BK.delete(BK.keys().next().value);
  const s = SCN[name], sd = SEEDS[name], k = S * RPX, h = Math.ceil(H / k), W = Math.max(960, Math.round(h * 2.9 / 32) * 32), U = Math.min(h, 400), LH = Math.round(h * 1.2); L = { name, W, h, k, LH, s, U, dark: hex(s.sky[2]).reduce((p, q) => p + q, 0) < 330 };
  if (backdrop(name) !== undefined) { L.bottom = s.L[s.L.length - 1].none ? s.sky[5] : s.L[s.L.length - 1].h.at(-1); BK.set(id, L); return L; }   // 새 그림이 있으면 옛 켜는 굽지 않는다
  { const D = new Dots(W, h), C = s.sky.map(col); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const n = (noise(x, y * 7, 46, 3, W) - .5) * .9 + (noise(x, y * 4, 16, 9, W) - .5) * .28 + (dith(x, y) - .5) * .5, v = y / (h * .76) * 5 + n; D.set(x, y, C[Math.max(0, Math.min(5, Math.floor(v + .5)))]); }
    if (s.st) for (let i = 0; i < W / 7; i++) { const x = H2(i, 61) * W | 0, y = H2(i, 62) ** 1.3 * h * .72 | 0, b = H2(i, 63); D.set(x, y, b < .5 ? C[5] : 0xfffff4dc); if (b > .9) for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) D.set(x + a, y + e, C[4]); }
    if (s.wall) wallDots(D, W, h, s.wall, s.wall.win ? ((q, n) => { const st = W / n, wy = q[3] * h | 0; return (x, y) => { const X = Math.abs(mod(x, st) - st / 2), Y = y - wy; return X < q[1] / 2 && Y < q[2] && (Y > q[1] / 2 || Math.hypot(X, Y - q[1] / 2) < q[1] / 2) && X > 2 && Math.abs(X - q[1] / 4) > 1 && Math.abs(Y - q[2] * .45) > 2 && (D.set(x, y, M(q[4], '#ffe8a0', Math.max(0, Math.min(1, Math.round((1 - Y / q[2]) * 5) / 5)))), true); }; })(s.wall.win, Math.round(W / s.wall.win[0])) : null);
    L.sky = D.done(); }
  if (s.cl && s.cl[1]) { const c = cvs(W, h), g = c.getContext('2d'), [n, m, a, b, hz] = s.cl; for (let i = 0; i < m; i++) { const q = spr(n[i % n.length], 1, hz || null), x = Math.round((i + H2(i, sd) * .6) * W / m), y = Math.round(h * (a + H2(i, sd + 1) * (b - a))); for (const X of [x, x - W]) g.drawImage(q, X, y); } L.cloud = c; }
  if (s.top) { const c = cvs(W, h), g = c.getContext('2d'); let x = 0, i = 0; while (x < W) { const q = spr(s.top[Math.floor(H2(i, sd) * s.top.length)], 1, s.topHz); for (const X of [x, x - W]) g.drawImage(q, X, -Math.round(H2(i, sd + 1) * q.height * .45)); x += Math.round(q.width * (.7 + H2(i, sd + 2) * .7)); i++; } L.top = c; }
  L.L = s.L.map((l, i) => bakeLayer(l, i, W, h, U, LH, sd)); L.bottom = s.L[s.L.length - 1].none ? s.sky[5] : s.L[s.L.length - 1].h.at(-1); BK.set(id, L); return L;
}
let LIVE = false; export const newBG = () => LIVE;   // 새 배경이 깔렸으면 스테이지가 따로 칠하던 옛 배경은 쉰다
let SHIFT = 0; export const sceneShift = v => { SHIFT = v; };   // 달리는 싸움터에서 더 흘러간 거리
export function drawScene(g, L, camX, camY, maxCamY, t, W = g.canvas.width, H = g.canvas.height) {
  const k = L.k, s = L.s, sm = g.imageSmoothingEnabled, cx = camX + SHIFT; SHIFT = 0; LIVE = true; g.imageSmoothingEnabled = false; const T = L.W * k;
  { const im = backdrop(L.name); if (im !== undefined) { if (im) drawBackdrop(g, im, cx, maxCamY - camY, k / RPX, W, H); else { const G = g.createLinearGradient(0, 0, 0, H); s.sky.forEach((c, i) => G.addColorStop(i / 7, c)); G.addColorStop(1, L.bottom); g.fillStyle = G; g.fillRect(0, 0, W, H); }
    g.globalAlpha = L.dark ? .16 : .12; g.fillStyle = s.sky[L.dark ? 1 : 4]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.imageSmoothingEnabled = sm; return; } }
  const row = (img, off, y, hh) => { let ox = -mod(Math.round(off), L.W) * k; for (let x = ox; x < W; x += T) g.drawImage(img, Math.round(x), Math.round(y), Math.ceil(T), Math.ceil(hh * k)); return ox; };
  g.drawImage(L.sky, 0, 0, T, H); const put = (n, x, y, u, hz, a = 1) => { const q = spr(n, u, hz, frames(n) > 1 ? Math.floor(t * 5) % frames(n) : 0); if (!q) return; g.globalAlpha = a; g.drawImage(q, Math.round((x * W - q.width * k / 2) / k) * k, Math.round((y * H - q.height * k / 2) / k) * k, q.width * k, q.height * k); g.globalAlpha = 1; };
  if (s.st) for (let i = 0; i < 26; i++) { const a = Math.sin(t * 2 + i * 1.7); if (a < .2) continue; const x = Math.round(H2(i, 1) * W / k) * k, y = Math.round(H2(i, 2) * H * .5 / k) * k; g.fillStyle = 'rgba(255,248,224,.95)'; g.fillRect(x, y, k, k); if (a > .8) { g.fillStyle = 'rgba(255,248,224,.45)'; g.fillRect(x - k, y, k * 3, k); g.fillRect(x, y - k, k, k * 3); } }
  if (!s.wall) { if (s.orb) { const [n, x, y, u, gl, hz] = s.orb, [r, G, b] = hex(gl), R = SHEET[n][2] * u * k; for (const [q, a] of [[1.15, .1], [.86, .16], [.66, .2]]) { g.fillStyle = `rgba(${r},${G},${b},${a})`; g.beginPath(); g.arc(x * W, y * H, R * q, 0, TAU); g.fill(); } put(n, x, y, u, hz); } for (const [n, x, y, u, hz] of s.more || []) put(n, x - (cx * .004 % .06), y, u, hz); }
  if (L.cloud) row(L.cloud, cx / RPX * .05 + t * 2.4, (maxCamY - camY) * .05 / RPX * k, L.h); if (L.top) row(L.top, cx / RPX * .2, -camY * .1 / RPX * k, L.h);
  let b = 0; for (const l of L.L) { const y = H - l.LH * k + (maxCamY - camY) / RPX * k * l.fy, ox = row(l.c, cx / RPX * l.f, y, l.LH); b = y + l.LH * k;
    for (const [n, u, hz, X, Y] of l.anim) for (let x = ox; x < W; x += T) for (const q of [x + X * k, x + (X - L.W) * k]) { const w = SHEET[n][2] * u * k; if (q < W && q + w > 0) g.drawImage(spr(n, u, hz, Math.floor(t * 6 + X) % frames(n)), Math.round(q), Math.round(y + Y * k), w, SHEET[n][3] * u * k); } }
  if (b < H) { g.fillStyle = L.bottom; g.fillRect(0, b - 1, W, H - b + 1); }
  g.globalAlpha = s.veil || (L.dark ? .3 : .2); g.fillStyle = s.sky[L.dark ? 1 : 4]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;   // 옅은 안개 한 겹: 주인공과 적이 또렷하게
}
/* ---------- 물속 뒤쪽 켜: 작은 종이 위(좌표 = 게임 단위)에 그린다 ---------- */
export function drawSeaScene(g, name, x, y, w, h, ph) {
  const im = backdrop('sea_' + name); if (im !== undefined) { if (im) { const m = g.getTransform(), W = g.canvas.width, H = g.canvas.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); drawBackdrop(g, im, x, Math.max(0, ph - y - h), m.a, W, H, { f: .2, fy: .14, z: 1.16 }); g.restore(); g.globalAlpha = .1; g.fillStyle = SCN['$' + name] ? SCN['$' + name].L[1].hz[0] : '#2060a0'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.globalAlpha = 1; } return true; }
  const s = SCN['$' + name]; if (!ok || !s) return false; const id = '$' + name; let L = BK.get(id); if (!L) { if (BK.size > 2) BK.delete(BK.keys().next().value); BK.set(id, L = { L: s.L.map((l, i) => bakeLayer(l, i, 1120, 400, 400, 420, SEEDS[id])) }); }
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; L.L.forEach((l, i) => { const W = 560, ox = x - mod(Math.round(x * l.f * 2) / 2, W), Y = Math.round((y + h - l.LH * RPX + (ph - y - h) * (i ? .3 : .14)) * 2) / 2, X0 = Math.floor(ox * 2) / 2; for (let X = X0; X < x + w + 1; X += W) g.drawImage(l.c, X, Y, W, l.LH * RPX); for (const [n, u, hz, X1, Y1] of l.anim) for (let X = X0 - W; X < x + w + 1; X += W) { const q = spr(n, u, hz, Math.floor(performance.now() / 170) % frames(n)); if (X + X1 * RPX < x + w && X + X1 * RPX + q.width * RPX > x) g.drawImage(q, X + X1 * RPX, Y + Y1 * RPX, q.width * RPX, q.height * RPX); }
    const by = Y + l.LH * RPX; if (by < y + h + 1) { g.fillStyle = s.L[i].h.at(-1); g.fillRect(x - 1, by - .5, w + 2, y + h - by + 2); } }); g.globalAlpha = .24; g.fillStyle = s.L[1].hz[0]; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.globalAlpha = 1; g.imageSmoothingEnabled = sm; return true;
}
/** 고운 그림: 작은 종이 위라면 나중에 큰 화면에 바로 */
export const fine = (g, q, x, y, w, h) => { if (g.crispImage) g.crispImage(q, 0, 0, q.width, q.height, x, y, w, h); else { const m = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(q, x, y, w, h); g.imageSmoothingEnabled = m; } };
/* ---------- 땅 위의 작은 장식 ---------- */
const small = (g, n, x, y, f) => { const q = spr(n); if (!q) return; const w = (q.lw || q.width) * RPX, h = (q.lh || q.height) * RPX, sm = g.imageSmoothingEnabled; if (q.lw) { g.save(); g.translate(x, y - h); if (f) g.scale(-1, 1); fine(g, q, -w / 2, 0, w, h); g.restore(); return; } g.imageSmoothingEnabled = false; if (f) { g.save(); g.translate(Math.round(x * 2) / 2, 0); g.scale(-1, 1); g.drawImage(q, -w / 2, Math.round((y - h) * 2) / 2, w, h); g.restore(); } else g.drawImage(q, Math.round((x - w / 2) * 2) / 2, Math.round((y - h) * 2) / 2, w, h); g.imageSmoothingEnabled = sm; };
export function drawLand(g, theme, map, x, y, w, h) {
  const D = DECOR[theme]; if (!ok || !D) return; const [K, pr] = D;
  for (let tx = Math.max(1, Math.floor(x / 16) - 1); tx <= Math.min(map.w - 2, Math.ceil((x + w) / 16) + 1); tx++) for (let ty = Math.max(1, Math.floor(y / 16)); ty <= Math.min(map.h - 1, Math.ceil((y + h) / 16) + 1); ty++) {
    if (map.get(tx, ty) !== 1 || map.get(tx, ty - 1) !== 0 || H2(tx, ty * 7 + 3) > pr) continue; small(g, K[Math.floor(H2(tx, ty + 11) * K.length)], tx * 16 + 5 + H2(tx, 8) * 6, ty * 16 + 1, H2(tx, 9) < .5); }
}
export function seaDecor(g, k, X, Y, tx, a = 0) { if (!ok) return false; const K = SEADECOR[k]; small(g, K[Math.floor(H2(tx, 21) * K.length)], X, Y, H2(tx, 9) < .5); return true; }

/* ---------- 땅 무늬: 그림 모음의 돌·벽돌·모래에 세상 색을 입힌다 ---------- */
const GC = new Map();
export function groundTex(name, th) {
  if (!ok || !GTEX[name]) return null; let c = GC.get(th.pebbleKey || name); if (c) return c; const [tn, k, ct = .8] = GTEX[name], t = texData(tn), R = [M(th.dirtDk, th.dirt, .25), M(th.dirtDk, th.dirt, .7), col(th.dirt), M(th.dirt, th.pebbleLit, .45), col(th.pebbleLit)].map(v => [v & 255, v >> 8 & 255, v >> 16 & 255]), o = new Uint32Array(t.w * t.h);
  for (let i = 0; i < o.length; i++) { const l = (.5 + (t.L[i] - .5) * ct) * 4, a = Math.min(3, l | 0), f = l - a; let v = 0; for (let q = 0; q < 3; q++) { const r = R[a][q] + (R[a + 1][q] - R[a][q]) * f, e = 128 + (t.d[i * 4 + q] - 128) * (.4 + ct * .6); v |= Math.min(255, Math.round((e + (r - e) * k) / 6) * 6) << q * 8; } o[i] = (255 << 24 | v) >>> 0; }
  GC.set(th.pebbleKey || name, c = { w: t.w, h: t.h, d: o }); return c;
}
/** 색을 어둡게 */
export const shadeDot = (c, k) => (255 << 24 | Math.round((c >> 16 & 255) * k) << 16 | Math.round((c >> 8 & 255) * k) << 8 | Math.round((c & 255) * k)) >>> 0;

/* ---------- 물건 · 능력 아이콘 · 블록 · 문 · 폭발 ---------- */
/** 그림을 (X, Y) 가운데에. px = 점 하나의 크기 */
export function art(g, n, X, Y, o = {}) {
  if (!ok || !SHEET[n]) return false; const q = spr(n, 1, o.hz || null, o.i || 0), z = (o.px || RPX) * (o.z || 1), w = (q.lw || q.width) * z, h = (q.lh || q.height) * z, sm = g.imageSmoothingEnabled, r = v => o.free ? v : Math.round(v / RPX) * RPX;
  if (q.lw) { g.save(); g.translate(X, o.foot ? Y - h : Y - h / 2); g.scale((o.f || 1) * (o.sx === undefined ? 1 : o.sx), 1); fine(g, q, -w / 2, 0, w, h); g.restore(); return true; }
  g.imageSmoothingEnabled = !!o.soft; if (o.sx !== undefined || o.f < 0) { g.save(); g.translate(r(X), 0); g.scale((o.f || 1) * (o.sx === undefined ? 1 : o.sx), 1); g.drawImage(q, -w / 2, r(o.foot ? Y - h : Y - h / 2), w, h); g.restore(); } else g.drawImage(q, r(X - w / 2), r(o.foot ? Y - h : Y - h / 2), w, h); g.imageSmoothingEnabled = sm; return true;
}
export const artFrames = frames;
export const itemArt = (g, kind, X, Y, o) => ITEM[kind] ? art(g, ITEM[kind], X, Y, o) : false;
export const abArt = (g, ab, X, Y, small, o) => AB_ART[ab] ? art(g, `${AB_ART[ab]}.i${small ? 16 : 22}`, X, Y, o) : false;
/** 블록 바탕 (16×16 칸) */
export function blockArt(g, n) { if (!ok) return false; const S = SHEET['#' + n], sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(IMG, S[0], S[1], S[2], S[3], 0, 0, 16, 16); g.imageSmoothingEnabled = sm; return true; }
export function plankArt(g, x, y, w, h) { if (!ok) return false; const S = SHEET['#plank'], sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; for (let X = 0; X < w; X += S[2] / 2) { const q = Math.min(S[2] / 2, w - X); g.drawImage(IMG, S[0], S[1], q * 2, S[3], x + X, y, q, h); } g.imageSmoothingEnabled = sm; return true; }

/** 이야기·구출 장면 뒤에 스테이지 풍경을 깐다 (좌표 = 게임 단위, 그리는 곳은 작은 점 종이) */
export function view(g, name, w, h, cam, t) { const L = scene(name, Math.round(h / RPX), 1 / RPX); if (!L) return false; const f = SHIFT; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.scale(RPX, RPX); SHIFT = 0; drawScene(g, L, cam, 0, 0, t, Math.ceil(w / RPX), Math.round(h / RPX)); SHIFT = f; g.restore(); return true; }
/** 구출 장면 차례대로의 풍경 */
export const PLACE = 'meadow snow desert volcano forest sky haunt castle cave reef reef kelp pearl deep ice city palace storm moon scrap factory neon station mirror shade keep throne nox meadow skysea ruinfac starfield jail gloom gate starfield'.split(' ');
