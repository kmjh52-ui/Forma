// 레트로 그림 — 점 하나가 게임 반 칸(0.5)인 도트 배경과 땅을 직접 찍는다
//   색은 정해 둔 것만 쓰고, 번짐 대신 점을 섞어(디더) 명암을 낸다. 가로로 이어지게(주기) 그려 끝없이 흘러간다
export const H2 = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const col = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
export const dith = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
export const mod = (a, n) => ((a % n) + n) % n;
export const RPX = .5;   // 점 하나의 크기(게임 단위)

export class Dots {
  constructor(w, h) { this.w = w; this.h = h; this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d'); this.im = this.g.createImageData(w, h); this.d = new Uint32Array(this.im.data.buffer); }
  set(x, y, c) { if (y >= 0 && y < this.h) this.d[y * this.w + mod(x, this.w)] = c; }
  get(x, y) { return y >= 0 && y < this.h ? this.d[y * this.w + mod(x, this.w)] : 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  disc(cx, cy, r, c) { const R = Math.ceil(r); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r) this.set(Math.round(cx) + i, Math.round(cy) + j, c); }
  art(x, y, rows, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) this.set(x + i, y + j, pal[r[i]]); }); }
  done() { this.g.putImageData(this.im, 0, 0); return this.c; }
}
/** 가로로 이어지는 부드러운 굴곡 -1..1 */
export const wave = (x, W, seed, parts) => parts.reduce((s, [n, a], i) => s + a * Math.sin(x / W * Math.PI * 2 * n + H2(i, seed) * 6.28), 0);
/** 점 단위 잡음(격자 n칸) 0..1 */
export function noise(x, y, n, seed, W) { const p = W ? Math.round(W / n) : 0, gx = x / n, gy = y / n, x0 = Math.floor(gx), y0 = Math.floor(gy), f = gx - x0, h = gy - y0, s = f * f * (3 - 2 * f), t = h * h * (3 - 2 * h), v = (a, b) => H2((p ? mod(a, p) : a) + seed * 31, b + seed * 17); return (v(x0, y0) * (1 - s) + v(x0 + 1, y0) * s) * (1 - t) + (v(x0, y0 + 1) * (1 - s) + v(x0 + 1, y0 + 1) * s) * t; }

const C = {
  sky: ['#3f9be6', '#55aeee', '#70c1f4', '#8fd4f8', '#b2e6fa', '#d6f5f8'].map(col),
  cloud: ['#ffffff', '#e6f6ff', '#bfe3f7', '#98cdf0'].map(col),
  mtn: ['#c4e2f2', '#9cc8e6', '#7fb0d8', '#6a9bca'].map(col), snow: ['#ffffff', '#dcf0fa'].map(col),
  far: ['#a9dcc4', '#8fcdb4', '#79bea6'].map(col),
  mid: ['#c2ea94', '#9fd980', '#83c873', '#6cb56a'].map(col),
  near: ['#a6e06a', '#79c656', '#58ab50', '#40904c', '#2f7547'].map(col),
  leaf: ['#b4e468', '#7ccb52', '#4caa4c', '#38904e', '#2a7347'].map(col),
  leafFar: ['#b0e08c', '#8ccf7c', '#6fba70', '#58a468'].map(col),
  wood: ['#b9854e', '#8a5a36', '#5e3b28'].map(col),
  wall: ['#fff3d6', '#ecd6ac', '#c9aa80'].map(col), roof: ['#ff9a78', '#e46a55', '#b84a48'].map(col),
  sail: ['#ffffff', '#dfe9ee', '#a9805a'].map(col), sun: ['#fffdf0', '#fff3b8', '#ffe88c'].map(col)
};

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixH = (a, b, k) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export const M = (a, b, k) => col(mixH(a, b, k)); const lite = (a, k) => M(a, '#ffffff', k), dark = (a, k) => M(a, '#0a0820', k);
const C0 = C;
/** 테마(HD_THEME 모양) → 레트로 색 묶음. 초원은 손으로 고른 색을 그대로 쓴다 */
function palette(th, name) {
  if (name === 'meadow') return C0;
  const sky = [0, 1, 2, 3, 4, 5].map(i => { const t = i / 5 * (th.sky.length - 1), j = Math.min(th.sky.length - 2, Math.floor(t)); return M(th.sky[j], th.sky[j + 1], t - j); }), cl = th.cloud[0] === '#';
  return { sky, cloud: cl ? [col(th.cloud), M(th.cloud, th.cloudShade, .4), M(th.cloud, th.cloudShade, .8), M(th.cloudShade, th.sky[1], .3)] : null,
    mtn: [col(th.farLit), M(th.farLit, th.far, .5), col(th.far), dark(th.far, .16)], snow: th.farSnow ? [col(th.farSnow), M(th.farSnow, th.far, .3)] : null,
    far: [M(th.farLit, th.midLit, .5), M(th.far, th.mid, .4), M(th.far, th.mid, .65)],
    mid: [lite(th.midLit, .22), col(th.midLit), M(th.midLit, th.mid, .6), dark(th.mid, .06)], near: [lite(th.nearLit, .2), col(th.nearLit), M(th.nearLit, th.near, .6), col(th.near), dark(th.near, .2)],
    leaf: th.tree ? [lite(th.treeLit, .25), col(th.treeLit), M(th.treeLit, th.tree, .55), col(th.tree), dark(th.tree, .3)] : C0.leaf, leafFar: th.tree ? [M(th.treeLit, th.midLit, .35), M(th.treeLit, th.mid, .5), M(th.tree, th.mid, .45), M(th.tree, th.mid, .3)] : C0.leafFar,
    wood: th.trunk ? [lite(th.trunk, .2), col(th.trunk), dark(th.trunk, .35)] : C0.wood, wall: C0.wall, roof: C0.roof, sail: C0.sail, sun: [col(th.sun ? th.sun.c : '#ffffff'), M(th.sun ? th.sun.c : '#ffffff', th.sun ? th.sun.glow : '#ffffff', .5), 0], glow: th.sun ? th.sun.glow : '#ffffff' };
}
/** 다각형을 점으로 채운다. f(x, y) 가 색을 돌려준다 */
function poly(D, pts, f) { let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.floor(y0); y <= y1; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y + .5) !== (b[1] <= y + .5)) xs.push(a[0] + (y + .5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) { const c = typeof f === 'function' ? f(x, y) : f; if (c) D.set(x, y, c); } } }
const line = (D, x0, y0, x1, y1, w, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (w < 2) D.set(Math.round(x), Math.round(y), c); else D.disc(x, y, w / 2, c); } };
/* 테마마다 다른 나무 (x, 땅 높이, 크기, 씨앗) */
const PLANT = {
  pine(D, x, gy, r, sd, P, W) {
    D.rect(x - Math.max(1, r * .12 | 0), gy - Math.round(r * .4), Math.max(2, r * .26 | 0), Math.round(r * .5), W[1]); const h = Math.round(r * 2.5), n = 4;
    for (let k = 0; k < n; k++) { const b = gy - Math.round(r * .3) - Math.round(k * h * .19), t = b - Math.round(h * .36), w = r * (1 - k * .2); for (let y = t; y <= b; y++) { const q = (y - t) / (b - t), hw = Math.round(q * w + (y % 3 === 0 ? 1 : 0)); for (let i = -hw; i <= hw; i++) { const u = i / (hw + 1), low = y > b - 2 && ((i + sd) & 3) < 2; if (low) continue; D.set(x + i, y, q < .3 + (H2(i, y + sd) - .5) * .3 ? 0xffffffff : u < -.35 && q < .72 ? 0xfffff4e4 : u < .1 ? P[1] : u < .55 ? P[3] : P[4]); } } }
  },
  cactus(D, x, gy, r, sd, P, W) {
    if (H2(sd, 5) < .35) { for (let j = 0; j < r * .5; j++) { const w = Math.round(Math.sqrt(1 - (j / (r * .5)) ** 2) * r * .6); for (let i = -w; i <= w; i++) D.set(x + i, gy - j, (i + j * 2 + sd) % 5 === 0 ? P[0] : i < 0 ? P[2] : P[3]); } return; }
    const w = Math.max(2, Math.round(r * .2)), h = Math.round(r * 2.1), col1 = (cx, y0, y1) => { for (let y = y0; y <= y1; y++) for (let i = -w; i <= w; i++) { if (y === y0 && Math.abs(i) > w - 2) continue; D.set(cx + i, y, i === -w || i === w ? P[4] : (i + w) % 3 === 0 ? P[3] : i < 0 ? P[1] : P[2]); } for (let y = y0 + 3; y < y1; y += 5) D.set(cx - 1, y, 0xffd8f8ff); };
    col1(x, gy - h, gy); for (const [s, a, u] of [[-1, .4, .4], [1, .58, .34]]) { const ay = gy - Math.round(h * a), ax = x + s * Math.round(r * .75); D.rect(Math.min(x, ax), ay - w, Math.abs(ax - x) + 1, w * 2, P[2]); D.rect(Math.min(x, ax), ay + w - 1, Math.abs(ax - x) + 1, 1, P[4]); col1(ax, ay - Math.round(h * u), ay + w - 1); }
    if (H2(sd, 8) < .5) { D.rect(x - 1, gy - h - 2, 3, 2, col('#ff7aa8')); }
  },
  crystal(D, x, gy, r, sd, P, W, far) {
    const n = 3 + (H2(sd, 3) * 2 | 0), vio = H2(sd, 8) < .4, Q = far ? P : vio ? [col('#f0d8ff'), col('#c09af0'), col('#8a60d0'), col('#5a3a9a')] : [col('#e0fbff'), P[1], P[2], P[3]];
    for (const k of [0, n - 1, 1, 2, 3].slice(0, n)) { const a = (k - (n - 1) / 2) * .36, h = r * (1.2 + H2(sd, k + 9)) * (k === 1 ? 1.35 : 1), w = r * .24, bx = x + (k - (n - 1) / 2) * r * .4, R = (px, py) => [bx + px * Math.cos(a) - py * Math.sin(a), gy + px * Math.sin(a) + py * Math.cos(a)]; const tip = R(0, -h), l = R(-w, -h * .74), e = R(w, -h * .74), b0 = R(-w, 2), b1 = R(w, 2), m = R(-w * .1, -h * .7), mb = R(-w * .1, 2); poly(D, [tip, e, b1, mb, m], Q[2]); poly(D, [tip, l, b0, mb, m], Q[1]); line(D, ...tip, ...m, 1, Q[0]); line(D, ...m, ...mb, 1, Q[0]); line(D, ...e, ...b1, 1, Q[3]); }
  },
  shroom(D, x, gy, r, sd, P, W) {
    const h = Math.round(r * (1.3 + H2(sd, 3) * .8)), cw = Math.round(r * (.9 + H2(sd, 4) * .4)), ch = Math.round(cw * .8), sw = Math.max(2, r * .17 | 0), pur = H2(sd, 6) < .42, Q = pur ? ['#d8b8ff', '#a87ae0', '#7a50bc', '#553690'].map(col) : [P[0], P[1], P[3], P[4]];
    for (let j = 0; j < h; j++) { const w = sw + (j > h - 4 ? 1 : 0); for (let i = -w; i <= w; i++) D.set(x + i, gy - h + j, i < 0 ? W[0] : i < w * .6 ? W[1] : W[2]); }
    for (let j = 0; j <= ch; j++) { const w = Math.round(cw * Math.sqrt(1 - ((ch - j) / ch) ** 2 * .98)); for (let i = -w; i <= w; i++) D.set(x + i, gy - h - ch + j + 2, j > ch - 2 ? Q[3] : i + j * .9 < -cw * .12 && j < ch * .55 && Math.abs(i) < w - 1 ? Q[0] : i < cw * .35 ? Q[1] : Q[2]); }
    for (let k = 0; k < 4; k++) { const a = -.8 + k * .52, q = .45 + H2(sd, k + 7) * .3; D.disc(x + Math.sin(a) * cw * .78, gy - h - ch * q + 2, Math.max(1, r * .1), 0xffe8fbff); }
    for (let i = -cw + 2; i < cw - 1; i += 3) D.set(x + i, gy - h + 3, W[2]);
  },
  dead(D, x, gy, r, sd, P, W) {
    const br = (x0, y0, a, L, w) => { const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; line(D, x0, y0, x1, y1, w, P[4]); line(D, x0 - w * .3, y0, x1 - w * .3, y1, Math.max(1, w * .4), P[1]); if (L > r * .3) for (const s of [-1, 1]) br(x1, y1, a + s * (.35 + H2(sd + L * 9 | 0, s + 5) * .5), L * (.55 + H2(sd, L * 7 | 0) * .18), w * .6); };
    br(x, gy + 1, -1.57 + (H2(sd, 2) - .5) * .3, r * .85, Math.max(2, r * .22)); for (const s of [-1, 1]) line(D, x, gy - 1, x + s * r * .3, gy + 2, 2, P[4]);
  }
};
/** 잎 뭉치를 아래 어두운 것부터 겹쳐 찍은 나무 */
function tree(D, x, gy, r, seed, P, W, plain) {
  const th = Math.max(2, Math.round(r * .16)), cy = gy - Math.round(r * 1.5);
  for (let j = 0; j < r * 1.2; j++) { const w = th + (j < 2 ? 0 : 0) + (j > r * 1.02 ? 1 : 0); for (let i = -w; i <= w; i++) D.set(x + i, gy - Math.round(r * 1.2) + j + 2, i < -w * .3 ? W[0] : i > w * .4 ? W[2] : W[1]); }
  if (!plain) for (const s of [-1, 1]) for (let k = 0; k < r * .4; k++) { D.set(x + s * (th + k), gy - Math.round(r * .75) - k, W[2]); D.set(x + s * (th + k), gy - Math.round(r * .75) - k - 1, W[1]); }
  const blobs = [[0, -.15, .82], [-.62, .18, .62], [.62, .2, .62], [-.3, -.55, .6], [.34, -.5, .58], [0, .3, .6]], N = P.length - 1;
  const inside = (px, py, g = 0) => blobs.some(([a, b, q]) => (px - a * r) ** 2 + ((py - b * r) * 1.08) ** 2 <= (q * r + g) ** 2);
  const R = Math.ceil(r * 1.4);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (inside(i, j, H2(i >> 1, (j >> 1) + seed) < .4 ? 1 : 0)) D.set(x + i, cy + j, P[N]);
  const cr = Math.max(2, r * .17), list = []; for (let k = 0; k < r * 5; k++) { const a = H2(k, seed) * 6.28, q = Math.sqrt(H2(k, seed + 5)) * 1.15, px = Math.cos(a) * q * r, py = Math.sin(a) * q * r; if (inside(px, py, -cr * .7)) list.push([px, py]); }
  list.sort((a, b) => (b[1] - a[1]) + (b[0] - a[0]) * .35);
  for (const [px, py] of list) {
    const l = .5 - (px * .35 + py * .75) / r * .62 + (H2(Math.round(px), Math.round(py) + seed) - .5) * .3, t = Math.max(0, Math.min(N - 1, Math.floor((1 - l) * N))), q = cr * (.8 + H2(Math.round(px * 3), seed) * .5), Q = Math.ceil(q);
    for (let j = -Q; j <= Q; j++) for (let i = -Q; i <= Q; i++) { const e = i * i + j * j; if (e > q * q) continue; D.set(x + Math.round(px) + i, cy + Math.round(py) + j, j > q * .45 && e > q * q * .45 ? P[Math.min(N, t + 1)] : i + j < -q * .7 && t > 0 && e < q * q * .8 ? P[t - 1] : P[t]); }
  }
}
function cloudDots(D, x, y, s, seed, C) {
  const n = 4 + Math.floor(H2(seed, 1) * 3), bl = []; let bx = 0;
  for (let k = 0; k < n; k++) { const m = 1 - Math.abs(k - (n - 1) / 2) / (n * .62), r = s * (.45 + m * .75) * (.85 + H2(seed, k + 3) * .3); bl.push([bx, -r * .55, r]); bx += r * .95; }
  const x0 = -s * 1.4, x1 = bx + s, top = -s * 2.4;
  for (let j = Math.floor(top); j <= s * .3; j++) for (let i = Math.floor(x0); i < x1; i++) {
    let b = null, best = 9; for (const q of bl) { const e = Math.hypot(i - q[0], (j - q[1])) / q[2]; if (e < best) { best = e; b = q; } }
    if (best > 1 || j > s * .18 + Math.sin(i * .16 + seed) * 1.2) continue;
    const l = ((i - b[0]) * .35 + (j - b[1]) * .8) / b[2] + (j / s + .5) * .45 + (dith(i, j) - .5) * .22;
    D.set(Math.round(x + i), Math.round(y + j), C.cloud[l < .28 ? 0 : l < .62 ? 1 : l < .98 ? 2 : 3]);
  }
  for (let k = 0; k < 3; k++) { const w = s * (.8 + H2(seed, k + 20)), ox = H2(seed, k + 30) * bx - s * .5; for (let i = 0; i < w; i++) D.set(Math.round(x + ox + i), Math.round(y + s * .4 + k * 2), C.cloud[2]); }
}
function house(D, x, gy, s, flip, C) {
  const w = 9 * s, h = 6 * s, W = C.wall, R = C.roof;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D.set(x + i, gy - h + j, i > w * .7 ? W[1] : j === h - 1 ? W[2] : W[0]);
  for (let j = 0; j < 5 * s; j++) { const a = -2 + Math.floor(j * .0) + Math.round((5 * s - j) * .5), b = w + 2 - Math.round((5 * s - j) * .5); for (let i = a; i < b; i++) D.set(x + i, gy - h - 5 * s + j + 1, j === 5 * s - 1 ? R[2] : (j % 3 === 2 || i > w * .72) ? R[1] : R[0]); }
  D.rect(x + 2 * s, gy - 4 * s, 2 * s, 4 * s, C.wood[1]); D.rect(x + 5 * s, gy - 4 * s, 2 * s, 2 * s, C.sky[1]); D.rect(x + (flip ? 1 : 6) * s, gy - h - 6 * s, s + 1, 3 * s, W[2]);
}
function mill(D, x, gy, s, C) {
  const h = Math.round(24 * s); for (let j = 0; j < h; j++) { const w = Math.round((4 + j / h * 3.4) * s); for (let i = -w; i <= w; i++) D.set(x + i, gy - h + j, i < -w * .25 ? C.wall[0] : i < w * .5 ? C.wall[1] : C.wall[2]); }
  for (let j = 0; j < 7 * s; j++) { const w = Math.round(j * .85 + 1); for (let i = -w; i <= w; i++) D.set(x + i, gy - h - Math.round(6 * s) + j, i < -w * .2 ? C.roof[0] : i < w * .5 ? C.roof[1] : C.roof[2]); }
  D.rect(x - Math.round(1.5 * s), gy - Math.round(6 * s), Math.round(3 * s), Math.round(6 * s), C.wood[1]); D.rect(x - Math.round(s), gy - Math.round(14 * s), Math.round(2 * s), Math.round(2.5 * s), C.sky[0]);
  return { x, y: gy - h - Math.round(s) };
}
const FLOWER = { r: ['.a.', 'aba', '.a.'], t: ['a.a', 'aaa', '.a.'] };

export function bakeRetro(th, name, H, S) {
  const C = palette(th, name), MD = name === 'meadow', plant = th.kind === 'tree' ? tree : PLANT[th.kind];
  const k = S * RPX, h = Math.ceil(H / k), W = Math.max(960, Math.round(h * 2.9 / 32) * 32), U = Math.min(h, 400), LH = Math.round(h * 1.2), L = { W, h, k, LH };
  {   // 하늘: 여섯 색 띠 + 가로로 길게 흐르는 얇은 줄 (화면에 붙어 있음)
    const D = new Dots(W, h); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const n = (noise(x, y * 7, 46, 3, W) - .5) * .9 + (noise(x, y * 4, 16, 9, W) - .5) * .28, v = y / (h * .74) * 5 + n, b = Math.max(0, Math.min(5, Math.floor(v + .5))); D.set(x, y, C.sky[b]); }
    if (th.stars || th.cave) for (let i = 0; i < W / 9; i++) { const x = H2(i, 61) * W | 0, y = H2(i, 62) * h * .6 | 0, c = H2(i, 63) < .3 ? C.sky[Math.min(5, 4 + (i & 1))] : 0xffdcf6ff; if (th.cave) continue; D.set(x, y, c); if (H2(i, 64) < .16) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) D.set(x + a, y + b, C.sky[4]); }
    L.sky = D.done();
  }
  if (th.sun && !th.noSun && th.sun.r > .01) {   // 해: 또렷한 원 + 세 겹 빛무리
    const gw = (rgb(MD ? '#fff6cc' : C.glow)).reduce((a, v, i) => a | v << i * 8, 0), al = a => (a << 24 | gw) >>> 0, r = Math.round(U * th.sun.r * 1.12), R = r * 3, D = new Dots(R * 2 + 1, R * 2 + 1); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const e = Math.hypot(i, j); let c = 0; if (e <= r) c = i + j < -r * .1 ? C.sun[0] : C.sun[1]; else if (e <= r * 1.45) c = al(0x66); else if (e <= r * 2.1) c = al(0x38); else if (e <= r * 2.9) c = al(0x1a); if (c) D.d[(j + R) * D.w + i + R] = c; } L.sun = D.done(); L.sunR = R;
  }
  if (th.cave) {   // 천장에 늘어진 종유석과 수정
    const D = new Dots(W, h), c0 = col(th.cloudShade), c1 = col(th.cloud), c2 = lite(th.cloud, .18); for (let x = 0; x < W; x++) { const e = Math.round(h * .05 + wave(x, W, 3, [[7, .5], [17, .3]]) * h * .02); for (let y = 0; y < e; y++) D.set(x, y, y > e - 2 ? c1 : c0); }
    let x = 0, i = 0; while (x < W) { const w = U * (.018 + H2(i, 31) * .035), len = U * (.05 + H2(i, 32) * .18), y0 = h * .035; for (let j = 0; j < len; j++) { const hw = w * (1 - j / len) ** .8; for (let q = -Math.round(hw); q <= Math.round(hw); q++) D.set(Math.round(x) + q, Math.round(y0 + j), q < -hw * .35 ? c2 : q < hw * .4 ? c1 : c0); } if (H2(i, 33) < .4) { const cy = Math.round(y0 + len * .9); for (const [a, b, c] of [[0, -4, 1], [-1, -3, 1], [0, -3, 0], [1, -3, 2], [-1, -2, 1], [0, -2, 0], [1, -2, 2], [-1, -1, 1], [0, -1, 1], [1, -1, 2], [0, 0, 2]]) D.set(Math.round(x) + a, cy + b + 3, [col('#f0fdff'), C.leaf[1], C.leaf[2]][c]); } x += w * (1.7 + H2(i, 34) * 2.4); i++; }
    L.cloud = D.done(); L.still = true;
  } else if (C.cloud) {   // 구름
    const D = new Dots(W, h), n = 6; for (let i = 0; i < n; i++) cloudDots(D, (i + H2(i, 7) * .6) * W / n, U * (.13 + H2(i, 8) * .3), U * (.045 + H2(i, 9) * .045), i + 11, C); for (let i = 0; i < 5; i++) cloudDots(D, (i + H2(i, 17)) * W / 5, U * (.42 + H2(i, 18) * .08), U * .022, i + 41, C); L.cloud = D.done();
  }
  {   // 먼 산: 햇빛 면 · 그늘 면 · 눈 · 산자락 숲
    const D = new Dots(W, LH), base = LH - Math.round(h * .28), pk = []; for (let i = 0; i < 8; i++) pk.push({ x: (i + .15 + H2(i, 4) * .7) * W / 8, h: U * (.17 + H2(i, 3) * .2) }); pk.sort((a, b) => b.h - a.h);
    if (th.mesa) pk.forEach((p, q) => { const top = base - p.h, tw = p.h * (.4 + H2(q, 12) * .5); for (let j = 0; j < p.h; j++) { const st = j % 11, sl = Math.round(j * j / p.h * .22 + (st > 7 ? 2 : 0) + H2(j >> 1, q) * 2), a = Math.round(p.x - tw - sl), b = Math.round(p.x + tw + sl), m = p.x + tw * .15 + (H2(j >> 2, q + 5) - .5) * 8; for (let x = a; x <= b; x++) { const cr = noise(x * 2.2, j * .5, 9, q + 60) > .7; D.set(x, Math.round(top + j), j < 2 ? C.mtn[0] : x < m ? C.mtn[st > 7 || cr ? 1 : 0] : C.mtn[st > 7 || cr ? 3 : 2]); } } });
    else if (th.towers || th.spires) pk.forEach((p, q) => { const w = Math.round(p.h * (th.towers ? .17 : .1)), top = Math.round(base - p.h * .72), rf = Math.round(p.h * (th.towers ? .3 : .42)), tw = (cx, w, top, rf) => { for (let y = top; y < base + 9; y++) for (let i = -w; i <= w; i++) D.set(cx + i, y, (y - top) % 6 === 0 && y > top ? C.mtn[i < 0 ? 1 : 3] : i < -w * .2 ? C.mtn[0] : C.mtn[2]); for (let j = 0; j < rf; j++) { const hw = Math.round((j / rf) ** .85 * (w + 3)); for (let i = -hw; i <= hw; i++) D.set(cx + i, top - rf + j, th.towers ? col(i < 0 ? '#a04868' : '#74305a') : C.mtn[i < 0 ? 1 : 3]); } if (th.towers) { D.rect(cx, top - rf - 7, 1, 7, C.mtn[0]); D.art(cx + 1, top - rf - 7, ['aaa.', 'aaaa', 'aa..'], { a: col('#e04a5c') }); } const wc = col(th.towers ? '#ffd678' : '#8affd8'); for (let k = 0; k < 4; k++) if (H2(q * 7 + k, cx) < .62) D.rect(cx - 2 + (k & 1) * 3 - 1, top + 6 + k * 9, 2, 4, wc); }; tw(Math.round(p.x - w * 2.2), Math.round(w * .7), top + Math.round(p.h * .24), Math.round(rf * .7)); tw(Math.round(p.x + w * 2.3), Math.round(w * .7), top + Math.round(p.h * .3), Math.round(rf * .7)); for (let x = Math.round(p.x - w * 2.6); x < p.x + w * 2.6; x++) for (let y = Math.round(top + p.h * .45) - ((x >> 2) & 1) * 3; y < base + 9; y++) D.set(x, y, C.mtn[2]); tw(Math.round(p.x), w, top, rf); });
    else if (th.cave) pk.forEach((p, q) => { for (let k = -1; k < 2; k++) PLANT.crystal(D, Math.round(p.x + k * p.h * .5), base + 8, Math.round(p.h * (k ? .3 : .5)), q * 3 + k + 5, C.mtn, C.wood, true); });
    else if (th.puffy) for (let i = 0; i < 9; i++) cloudDots(D, i * W / 9, base + U * .03, U * (.09 + H2(i, 5) * .05), i + 70, { cloud: [C.mtn[0], C.mtn[0], C.mtn[1], C.mtn[2]] });
    else pk.forEach((p, q) => { let rx = 0, jl = 0, jr = 0; for (let j = 0; j < p.h + 2; j++) { const y = Math.round(base - p.h + j); if (j % 3 === 0) { jl = Math.round((H2(j, q) - .5) * 4); jr = Math.round((H2(j, q + 9) - .5) * 4); } rx += (H2(j >> 2, q + 20) - .42) * .9; const a = Math.round(p.x - j * 1.05 + jl), b = Math.round(p.x + j * 1.15 + jr), m = p.x + rx, sn = p.h * .3; for (let x = a; x <= b; x++) { const lit = x < m, z = noise(x + j * .7, j, 9, q + 30), snow = C.snow && p.h > U * .24 && j < sn + (z - .5) * U * .1 + (lit ? U * .02 : 0); D.set(x, y, snow ? C.snow[lit ? 0 : 1] : lit ? C.mtn[z > .62 ? 1 : 0] : C.mtn[z > .6 ? 3 : 2]); } } });
    if (th.volcano) for (const p of [pk[0], pk[2]]) { const cw = Math.round(p.h * .16), y0 = Math.round(base - p.h + cw), LV = ['#fff0a0', '#ffb03c', '#ff6a2a', '#c8301e'].map(col); for (let j = -cw - 2; j < 0; j++) for (let i = -cw * 2; i <= cw * 2; i++) D.set(Math.round(p.x) + i, y0 + j, 0); for (let i = -cw; i <= cw; i++) { D.set(Math.round(p.x) + i, y0, LV[1]); D.set(Math.round(p.x) + i, y0 + 1, LV[2]); } for (let k = 0; k < 4; k++) { let x = p.x + (k - 1.5) * cw * .55; for (let j = 0; j < p.h * (.35 + H2(k, 3) * .45); j++) { x += (H2(j >> 1, k + 9) - .5) * 1.6 + (k - 1.5) * .32; const w = 1 + (j < 14 ? 1 : 0); for (let i = -w; i <= w; i++) D.set(Math.round(x) + i, y0 + j, Math.abs(i) === w ? LV[3] : i ? LV[2] : LV[1]); } } }
    if (!th.puffy) for (let x = 0; x < W; x++) { const t = Math.round(base - U * .045 - wave(x, W, 5, [[4, .5], [9, .3], [17, .2]]) * U * .03 - (H2(x >> 1, 6) * 3) - Math.abs(Math.sin(x * .29)) * 3); for (let y = t; y < LH; y++) D.set(x, y, C.far[y - t < 3 ? 0 : y - t < 9 + dith(x, y) * 7 ? 1 : 2]); }
    L.far = D.done();
  }
  const hill = (D, top, P, bands, sd) => { for (let x = 0; x < W; x++) { const t = Math.round(top(x)); for (let y = t; y < LH; y++) { const e = y - t, n = (noise(x, y * 2, 22, sd, W) - .5) * 1.1 + (dith(x, y) - .5) * .3; let b = 0; while (b < bands.length && e > bands[b] * (1 + n * .55)) b++; D.set(x, y, P[Math.min(b, P.length - 1)]); } } };
  const tufts = (D, top, n, c, sd, lo, hi) => { for (let i = 0; i < n; i++) { const x = Math.floor(H2(i, sd) * W), y = Math.round(top(x) + lo + H2(i, sd + 1) * (hi - lo)); D.set(x, y, c); D.set(x + 1, y + 1, c); D.set(x + 2, y, c); if (H2(i, sd + 2) < .5) D.set(x + 4, y + 1, c); } };
  {   // 가운데 언덕: 풍차 · 마을 · 과일나무 · 오솔길
    const D = new Dots(W, LH), base = LH - Math.round(h * .25), top = x => base - U * (.085 + .075 * wave(x, W, 7, [[3, .55], [5, .3], [11, .15]])), P = C.mid; L.mills = [];
    for (let i = 0; i < W / 15; i++) if (plant && !th.cave && H2(i, 51) < .55) { const x = Math.round(i * 15 + H2(i, 52) * 9); plant(D, x, Math.round(top(x)) + 3, Math.round(U * (.02 + H2(i, 53) * .016)), i + 60, [...C.leafFar, C.leafFar[3]], [C.wood[0], C.wood[1], C.wood[1]], true); }
    if (th.puffy) for (let i = 0; i < W / 26; i++) cloudDots(D, i * 26, top(i * 26) + U * .035, U * .032 * (1 + H2(i, 3) * .5), i + 90, { cloud: [C.mid[0], C.mid[1], C.mid[2], C.mid[3]] });
    hill(D, top, P, [2, U * .035, U * .09], 21); if (th.kind !== 'none') { tufts(D, top, 130, P[0], 24, 10, U * .11); tufts(D, top, 90, P[3], 27, 8, U * .1); }
    if (name === 'snow') for (let i = 0; i < 5; i++) { const x = Math.round((i + H2(i, 2) * .6) * W / 5); house(D, x, Math.round(top(x + 9)) + 5, 2, i & 1, { ...C, roof: ['#ffffff', '#dcecf8', '#9ab8d4'].map(col), wall: ['#d8a878', '#b8845a', '#8a5a40'].map(col), sky: [0, col('#ffe08a')] }); }
    if (name === 'haunt') for (let i = 0; i < W / 40; i++) { const x = Math.round((i + H2(i, 2)) * 40), y = Math.round(top(x)) + 6; if (H2(i, 4) < .6) D.art(x, y - 8, ['.aab.', 'aaabb', 'acccb', 'aaabb', 'acacb', 'aaabb', 'aaabb', 'aaabb'], { a: col('#6a5a8a'), b: col('#4a3c68'), c: col('#34284e') }); else { line(D, x + 2, y, x + 2, y - 9, 1, col('#6a5a8a')); line(D, x, y - 6, x + 5, y - 6, 1, col('#6a5a8a')); } }
    if (name === 'desert') for (let i = 0; i < 4; i++) { const x = Math.round((i + H2(i, 2) * .6) * W / 4), y = Math.round(top(x)) + 9, q = Math.round(U * (.05 + H2(i, 3) * .05)); poly(D, [[x, y - q], [x + q * 1.15, y], [x - q * 1.15, y]], (a, b) => (b - y + q) % 6 === 5 ? (a < x + (b - y + q) * .2 ? P[1] : P[3]) : a < x + (b - y + q) * .2 ? P[0] : dark(th.mid, .14)); }
    if (name === 'volcano') for (let i = 0; i < 9; i++) { let x = (i + H2(i, 2)) * W / 9; for (let j = 0; j < U * .13; j++) { x += (H2(j >> 1, i + 6) - .5) * 2.4; D.set(Math.round(x), Math.round(top(x)) + 3 + j, col(H2(j >> 2, i) < .5 ? '#ff8a3a' : '#d8401e')); D.set(Math.round(x) + 1, Math.round(top(x)) + 3 + j, col('#8a2418')); } }
    if (MD) for (let i = 0; i < 3; i++) { let bx = 0, by = 1e9; for (let q = 0; q < W / 3; q += 4) { const x = i * W / 3 + q; if (top(x) < by) { by = top(x); bx = Math.round(x); } } L.mills.push(mill(D, bx, Math.round(by) + 3, U / 300, C)); for (let q = 0; q < 3; q++) { const hx = bx + Math.round(U * (.09 + q * .06)), s = q === 1 ? 2 : 1; house(D, hx, Math.round(Math.max(top(hx), top(hx + 9 * s))) + 3 + q % 2 * 5, s, q % 2, C); } }
    L.mid = D.done();
  }
  {   // 가까운 언덕: 큰 나무 · 덤불 · 울타리 · 꽃
    const D = new Dots(W, LH), base = LH - Math.round(h * .16), top = x => base - U * (.045 + .05 * wave(x, W, 13, [[4, .55], [9, .3], [15, .15]])), P = C.near, FW = MD ? C.wall : [P[0], P[1], P[3]]; let x = 20, i = 0;
    if (th.puffy) for (let i = 0; i < W / 34; i++) cloudDots(D, i * 34, top(i * 34) + U * .04, U * .045 * (1 + H2(i, 3) * .5), i + 120, { cloud: [C.near[0], C.near[1], C.near[2], C.near[3]] });
    if (plant) while (x < W - 30) { const r = Math.round(U * (.052 + H2(i, 71) * .036)); if (H2(i, 72) < (MD ? .62 : .72)) plant(D, Math.round(x), Math.round(top(x)) + 4, r, i + 80, C.leaf, C.wood); else if (th.kind === 'tree' && H2(i, 73) < .7) for (let q = 0; q < 3; q++) { const br = Math.round(U * (.022 + H2(i, q + 74) * .014)); tree(D, Math.round(x + (q - 1) * br * 1.3), Math.round(top(x)) + Math.round(br * 1.7), br, i * 5 + q, C.leaf, C.wood, true); } x += r * (2 + H2(i, 75) * 2.6); i++; }
    hill(D, top, P, [2, U * .022, U * .07, U * .14], 31); if (th.kind !== 'none') { tufts(D, top, 170, P[0], 34, 8, U * .07); tufts(D, top, 150, P[3], 37, 6, U * .09); }
    if (name === 'castle') for (let x = 0; x < W; x++) { const y0 = Math.round(base - U * .1) - ((x >> 3) & 1) * 6; for (let y = y0; y < LH; y++) { const r = Math.floor((y - y0) / 7), bx = (x + (r & 1) * 7) % 14; D.set(x, y, y < y0 + 2 ? P[0] : bx === 0 || (y - y0) % 7 === 6 ? P[4] : H2(Math.floor((x + (r & 1) * 7) / 14), r) < .25 ? P[1] : P[2]); } }
    if (MD || name === 'dusk' || name === 'haunt') for (let q = 0; q < 4; q++) { const fx = Math.round((q + H2(q, 91) * .5) * W / 4); for (let e = 0; e < 46; e++) { const y = Math.round(top(fx + e)); D.set(fx + e, y - 5, FW[1]); D.set(fx + e, y - 4, FW[2]); D.set(fx + e, y - 1, FW[2]); if (e % 9 < 2) for (let j = -8; j < 2; j++) D.set(fx + e, y + j, e % 9 ? FW[2] : FW[0]); } }
    if (th.flowers) { const fc = (MD ? [['#ffffff', '#ffd84a'], ['#ffe066', '#ff9a4a'], ['#ff9ac0', '#fff0c0']] : [0, 1, 2].map(i => [mixH(th.flowers[i % th.flowers.length], th.near, .2), '#fff0c0'])).map(a => a.map(col)); for (let q = 0; q < 70; q++) { const fx = Math.floor((H2(q >> 2, 95) + (q & 3) * .012) * W), fy = Math.round(top(fx) + 6 + H2(q, 96) * U * .06), c = fc[(q >> 2) % 3]; D.art(fx, fy, FLOWER.r, { a: c[0], b: c[1] }); } }
    L.near = D.done(); L.bottom = MD ? '#2f7547' : name === 'castle' ? mixH(th.nearLit, th.near, .6) : mixH(th.near, '#0a0820', .2);
  }
  if (MD) {   // 풍차 날개 여섯 모습
    const R = Math.round(U / 300 * 17); L.sailR = R; L.sails = []; for (let f = 0; f < 8; f++) { const D = new Dots(R * 2 + 1, R * 2 + 1); for (let a = 0; a < 4; a++) { const t = (a + f / 8) * Math.PI / 2, dx = Math.cos(t), dy = Math.sin(t); for (let q = 0; q < R; q += .4) for (let w = 0; w <= (q > R * .25 ? R * .26 : 0); w += .4) { const X = Math.round(R + dx * q - dy * w), Y = Math.round(R + dy * q + dx * w); if (X >= 0 && X <= R * 2 && Y >= 0 && Y <= R * 2) D.d[Y * D.w + X] = w < .5 ? C.sail[2] : Math.floor(q / 3) % 2 ? C.sail[0] : C.sail[1]; } } for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) D.d[(R + j) * D.w + R + i] = C.wood[2]; L.sails.push(D.done()); }
  }
  return L;
}
export function drawRetro(g, L, th, camX, camY, maxCamY, t) {
  const W = g.canvas.width, H = g.canvas.height, k = L.k, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  const lay = (img, f, fy, lh, drift = 0) => { const T = L.W * k, ox = -mod(Math.round((camX / RPX) * f + drift), L.W) * k, oy = Math.round(H - lh * k + (maxCamY - camY) / RPX * k * fy); for (let x = ox; x < W; x += T) g.drawImage(img, Math.round(x), oy, Math.ceil(T), Math.ceil(lh * k)); return [ox, oy]; };
  g.drawImage(L.sky, 0, 0, L.W * k, H); if (L.sun) g.drawImage(L.sun, Math.round(W * th.sun.x - L.sunR * k), Math.round(H * (th.sun.y + .02) - L.sunR * k), (L.sunR * 2 + 1) * k, (L.sunR * 2 + 1) * k);
  if (th.stars) for (let i = 0; i < 22; i++) { const a = Math.sin(t * 2 + i * 1.7); if (a < .2) continue; const x = Math.round(H2(i, 1) * W / k) * k, y = Math.round(H2(i, 2) * H * .45 / k) * k; g.fillStyle = 'rgba(255,248,224,.95)'; g.fillRect(x, y, k, k); if (a > .8) { g.fillStyle = 'rgba(255,248,224,.45)'; g.fillRect(x - k, y, k * 3, k); g.fillRect(x, y - k, k, k * 3); } }
  if (L.cloud) lay(L.cloud, .05, .05, L.h, L.still ? 0 : t * 2.2); lay(L.far, .12, .12, L.LH);
  const [ox, oy] = lay(L.mid, .25, .22, L.LH), s = L.sails && L.sails[Math.floor(t * 7) % 8], D = (L.sailR * 2 + 1) * k;
  if (s) for (let x = ox; x < W; x += L.W * k) for (const m of L.mills) { const X = x + (m.x - L.sailR) * k; if (X < W && X + D > 0) g.drawImage(s, Math.round(X), Math.round(oy + (m.y - L.sailR) * k), D, D); }
  const [, ny] = lay(L.near, .45, .35, L.LH), b = ny + L.LH * k; if (b < H) { g.fillStyle = L.bottom; g.fillRect(0, b - 1, W, H - b + 1); } g.imageSmoothingEnabled = sm;
}

// ------------------------------------------------------------ 땅 조각 (한 칸 = 점 32개, 둘레 여백 10개)
const G0 = { grass: ['#d8f58a', '#93dc55', '#57b848', '#318c44', '#1c5a3a'].map(col), dirt: ['#d2955a', '#bd7f49', '#a86f41', '#8f5a3b', '#532f28'].map(col), stone: ['#f0d6a4', '#c9a67a', '#94705a'].map(col) }, GP = new Map();
const gpal = (th, name) => { if (name === 'meadow') return G0; let p = GP.get(name); if (!p) GP.set(name, p = { grass: [lite(th.grassLit, .3), M(th.grassLit, th.grass, .35), col(th.grass), col(th.grassDk), M(th.grassDk, th.dirtDk, .6)], dirt: [M(th.dirt, th.pebbleLit, .5), col(th.dirt), M(th.dirt, th.pebble, .6), M(th.pebble, th.dirtDk, .4), col(th.dirtDk)], stone: [lite(th.pebbleLit, .25), M(th.pebbleLit, th.dirt, .3), M(th.pebble, th.dirtDk, .2)] }); return p; };
/** 땅 무늬: 벽돌(성·도시) · 모래 켜(사막·바다) · 뭉게(구름) · 돌(나머지) */
const FACE = { castle: 'brick', city: 'brick', palace: 'brick', haunt: 'brick', dusk: 'cob', desert: 'sand', reef: 'sand', pearl: 'sand', scrap: 'sand', sky: 'puff', snow: 'ice', ice: 'ice' };
const CAP = { castle: 'slab', city: 'slab', palace: 'slab', cave: 'smooth', desert: 'smooth', reef: 'smooth', pearl: 'smooth', scrap: 'smooth', volcano: 'smooth', moon: 'smooth', deep: 'smooth', sky: 'puff', snow: 'snow', ice: 'snow', starfield: 'smooth', nox: 'smooth', heart: 'smooth' };
const face = { brick(X, Y) { const r = Math.floor(Y / 10), x = mod(X + (r & 1) * 10, 20), y = mod(Y, 10), id = H2(mod(Math.floor((X + (r & 1) * 10) / 20), 64), mod(r, 64)); return y === 9 || x === 19 ? 3 : y === 0 || x === 0 ? 0 : y === 8 || x === 18 ? 2 : id < .16 ? 2 : id > .93 && y > 2 && y < 7 && x > 4 && x < 14 && H2(X >> 1, Y >> 1) < .4 ? 3 : 1; },
  sand(X, Y) { const w = Math.sin(X * .0491) * 3 + Math.sin(X * .1473 + 1) * 1.6, y = mod(Math.round(Y + w), 16), l = Math.floor((Y + w) / 16), n = H2(mod(X, 256) >> 1, mod(Y, 128)); return y === 0 ? 0 : y === 15 ? 3 : y === 14 ? 2 : y > 10 && n < .25 ? 2 : n > .975 ? 5 : n < .02 ? 3 : (l & 1) && y < 6 && n > .8 ? 0 : 1; },
  ice(X, Y) { const a = mod(X + Y * 2, 64), b = mod(X * 2 - Y + 40, 128), n = H2(mod(X, 256) >> 2, mod(Y, 128) >> 2); return a === 0 ? 0 : a === 1 ? 5 : b === 0 && a > 20 ? 2 : a < 14 ? 1 : n < .1 ? 0 : a > 44 ? 2 : 1; },
  puff(X, Y) { let best = 9, l = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const gx = Math.floor(X / 16) + i, gy = Math.floor(Y / 16) + j, cx = gx * 16 + 8 + (gy & 1) * 8, cy = gy * 16 + 8, e = Math.hypot(X - cx, Y - cy) / 12; if (e < best) { best = e; l = (X - cx) * .4 + (Y - cy); } } return l < -4 ? 0 : l < 4 ? 1 : l < 8 ? 2 : 2; } };
let DIRT = null;
/** 흙 무늬: 가로 8칸·세로 4칸짜리 이어지는 큰 그림. 둥근 돌을 켜켜이 쌓은 모양 */
function dirtSheet() {
  if (DIRT) return DIRT; const w = 256, h = 128, d = new Uint8Array(w * h), pts = [];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) pts.push([(i + (j % 2) * .5 + (H2(i, j + 3) - .5) * .55) * w / 12, (j + .5 + (H2(i + 7, j) - .5) * .5) * h / 8, H2(i, j + 40)]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 1e9, b = 1e9, P = null; for (const p of pts) { let dx = Math.abs(x - p[0]); dx = Math.min(dx, w - dx); let dy = Math.abs(y - p[1]); dy = Math.min(dy, h - dy); const e = Math.hypot(dx, dy * 1.35); if (e < a) { b = a; a = e; P = p; } else if (e < b) b = e; }
    let dx = x - P[0], dy = y - P[1]; if (dx > w / 2) dx -= w; if (dx < -w / 2) dx += w; if (dy > h / 2) dy -= h; if (dy < -h / 2) dy += h;
    const edge = b - a; d[y * w + x] = edge < 1.7 ? 3 : P[2] < .14 && edge > 3 ? (dy + dx * .4 < -2 ? 5 : dy > 3 ? 7 : 6) : edge < 4.4 && dy + dx * .4 < -2.5 ? 0 : edge < 4.6 && dy > 2 ? 2 : 1; }
  return DIRT = { w, h, d };
}
export function groundDots(m, tx, ty, th, name, X_) {
  const G = gpal(th, name), fc = face[FACE[name]], cap = CAP[name] || 'grass';
  const N = 32, B = 10, D = new Dots(N + B * 2, N + B * 2), T = dirtSheet(), P = [...G.dirt, ...G.stone], put = (x, y, c) => { if (x >= -B && x < N + B && y >= -B && y < N + B) D.d[(y + B) * D.w + x + B] = c; };
  const cut = (x, y) => { const R = 7; for (const [a, b, cx, cy] of [[!m.u && !m.l, x < R && y < R, R, R], [!m.u && !m.r, x >= N - R && y < R, N - R - 1, R], [!m.d && !m.l, x < R && y >= N - R, R, N - R - 1], [!m.d && !m.r, x >= N - R && y >= N - R, N - R - 1, N - R - 1]]) if (a && b && (x - cx) ** 2 + (y - cy) ** 2 > (R + .4) ** 2) return true; return false; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (cut(x, y)) continue; const X = tx * N + x, Y = ty * N + y; if (X_) { let v = X_.d[mod(Y, X_.h) * X_.w + mod(X, X_.w)]; const ex = Math.min(m.l ? 99 : x, m.r ? 99 : N - 1 - x), ey = m.d ? 99 : N - 1 - y; if (ex < 1 || ey < 1 || cut(x - 1, y) || cut(x + 1, y) || cut(x, y + 1)) v = P[4]; else { if (ex < 3 || ey < 3) v = X_.dk(v, .72); if (!m.u && y > 9 && y < 17 + dith(X, Y) * 3) v = X_.dk(v, .68); } put(x, y, v); continue; } let c = fc ? fc(X, Y) : T.d[mod(Y, T.h) * T.w + mod(X, T.w)];
    const ex = Math.min(m.l ? 99 : x, m.r ? 99 : N - 1 - x), ey = m.d ? 99 : N - 1 - y; if (ex < 1 || ey < 1 || cut(x - 1, y) || cut(x + 1, y) || cut(x, y + 1)) c = 4; else if ((ex < 3 || ey < 3) && c < 3) c = Math.min(3, c + 1); if (!m.u && y > 9 && y < 17 + dith(X, Y) * 3 && c < 4) c = Math.min(3, c + 1);
    put(x, y, P[c]);
  }
  if (!m.u && cap !== 'grass') {   // 풀 말고 다른 덮개: 돌판 · 매끈한 흙이나 모래 · 눈 · 구름
    const o = cap === 'slab' ? 2 : 3, a = m.l ? 0 : -o, b = m.r ? N : N + o, hi = cap === 'snow' ? 13 : cap === 'slab' ? 9 : cap === 'puff' ? 8 : 8;
    for (let x = a; x < b; x++) { const X = mod(tx * N + x, 256), e = Math.min(m.l ? 99 : x - a, m.r ? 99 : b - 1 - x), low = cap === 'slab' ? hi : cap === 'puff' ? hi + Math.round(Math.sin(X * Math.PI / 16) * 2.4) : hi + Math.round(Math.sin(X * Math.PI / 32) * 1.6 + Math.sin(X * Math.PI / 12.8 + 1) * 1.8 + (cap === 'snow' && H2(X >> 2, 3) < .3 ? 2 : 0)), top = e === 0 ? (cap === 'slab' ? 1 : 3) : e === 1 && cap !== 'slab' ? 1 : 0, up = cap === 'snow' || cap === 'puff' ? Math.round(Math.sin(X * Math.PI / 16 + 2) * 1.1 + 1) : 0;
      for (let y = top - up; y <= low + 1; y++) { let c = y > low ? 4 : e === 0 ? 3 : y >= low - 1 ? 3 : y < top + 2 - up ? 0 : y < 5 ? 1 : 2; if (cap === 'slab' && (X % 32 === 31 || X % 32 === 0) && y <= low) c = X % 32 ? 3 : 0; if (cap === 'smooth' && c === 2 && H2(X >> 1, y) < .1) c = 1; put(x, y - 1, G.grass[c]); } }
    if (cap === 'smooth' && !['cave', 'volcano', 'nox', 'heart'].includes(name) && H2(mod(tx, 8), 71) < .3) { const x = 6 + Math.floor(H2(tx & 7, 72) * 18); put(x, -2, P[5]); put(x + 1, -2, P[6]); put(x + 2, -2, P[7]); put(x, -3, P[5]); put(x + 1, -3, P[6]); }
  }
  if (cap === 'snow' && !m.d) for (let i = 0; i < 4; i++) { const u = mod(tx, 8) * 4 + i, x = 3 + i * 8 + (H2(u, 4) * 4 | 0), L = 3 + (H2(u, 6) * 7 | 0); if (H2(u, 5) < .4) continue; for (let j = 0; j < L; j++) { const w = j < L * .4 ? 1 : 0; for (let q = -w; q <= w; q++) put(x + q, N + j, q < 0 || (!q && j < 2) ? 0xffffffff : q ? 0xffe8c890 : 0xfffff0d8); } }
  if (!m.u && cap === 'grass') {   // 풀: 밝은 윗줄 · 잎사귀처럼 늘어진 밑단 · 짙은 밑선
    const a = m.l ? 0 : -3, b = m.r ? N : N + 3; for (let x = a; x < b; x++) {
      const X = tx * N + x, u = mod(X, 256), e = Math.min(m.l ? 99 : x - a, m.r ? 99 : b - 1 - x), leaf = Math.abs(((u + (H2(u >> 4, 5) * 5 | 0)) % 9) - 4), low = Math.round(9 + H2((u / 9) | 0, 7) * 5 - leaf * 1.2) + (e < 3 ? 1 : 0), top = e === 0 ? 3 : e === 1 ? 1 : 0;
      for (let y = top; y <= low + 1; y++) put(x, y - 1, G.grass[y > low ? 4 : e === 0 ? 4 : y >= low - 1 ? 3 : y < top + 2 ? 0 : y < 5 + (H2(u >> 1, y) * 2 | 0) ? 1 : 2]);
    }
    for (let i = 0; i < 9; i++) { const u = mod(tx, 8) * 9 + i, x = Math.floor(H2(u, 61) * N), hh = 2 + Math.floor(H2(u, 62) * 4), s = H2(u, 63) < .5 ? -1 : 1; for (let j = 0; j < hh; j++) put(x + (j > hh * .55 ? s : 0), -2 - j, G.grass[j === hh - 1 ? 0 : 1]); put(x + 1, -2, G.grass[2]); }
    const f = H2(mod(tx, 8), 71); if (f < .42 && (th.flowers || name === 'meadow')) { const x = 5 + Math.floor(H2(tx & 7, 72) * 20), c = [['#ffffff', '#ffc83a'], ['#ff7fae', '#fff0a8'], ['#ffd84a', '#ff8a3a']][Math.floor(f * 7.1)].map(col); if (name !== 'meadow') c[0] = col(th.flowers[Math.floor(f * 7.1) % th.flowers.length]); for (let j = 0; j < 4; j++) put(x, -2 - j, G.grass[3]); put(x - 1, -3, G.grass[2]); for (const [i, j] of [[-2, -7], [-1, -8], [0, -8], [1, -8], [2, -7], [-2, -6], [2, -6], [-1, -5], [0, -5], [1, -5], [-1, -7], [1, -7], [-1, -6], [1, -6]]) put(x + i, j, c[0]); put(x, -7, c[1]); put(x, -6, c[1]); }
  }
  return D.done();
}
/** 매끈한 조각을 점 그림으로: 작게 그린 뒤 색 단계를 줄이고 가장자리를 또렷하게 */
export function toDots(draw) {
  const n = 52, c = document.createElement('canvas'); c.width = c.height = n * 2; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(4, 0, 0, 4, 20, 20); draw(g);
  const s = document.createElement('canvas'); s.width = s.height = n; const q = s.getContext('2d', { willReadFrequently: true }); q.drawImage(c, 0, 0, n, n); const im = q.getImageData(0, 0, n, n), d = im.data;
  for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i + 3] > 110 ? 255 : 0; const m = Math.max(d[i], d[i + 1], d[i + 2]) || 1, f = Math.min(255, Math.round(m / 20) * 20) / m; for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, d[i + k] * f); } q.putImageData(im, 0, 0); return s;
}

/** 작은 종이의 그림을 점 그림답게: 가장자리의 흐린 점을 없애고(가까운 쪽으로 붙임) 색을 32단계로, 옅은 빛은 8단계로 */
export function crisp(q, w, h) {
  const im = q.getImageData(0, 0, w, h), d = new Uint32Array(im.data.buffer);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const v = d[i], a = v >>> 24; if (a === 0) continue; let A = a;
    if (a < 250) {
      const l = x ? d[i - 1] >>> 24 : a, r = x < w - 1 ? d[i + 1] >>> 24 : a, u = y ? d[i - w] >>> 24 : a, b = y < h - 1 ? d[i + w] >>> 24 : a, hi = Math.max(l, r, u, b), lo = Math.min(l, r, u, b);
      if (hi - lo > 120 && hi > a) A = a - lo > hi - a ? hi : lo; if (A < 250) A = A < 12 ? 0 : A >= 240 ? 255 : (A + 16) & 0xe0; if (A === 0) { d[i] = 0; continue; }
    } else A = 255;
    const c = v & 0xf8f8f8; d[i] = (Math.min(255, A) << 24 | c | (c >>> 5 & 0x070707)) >>> 0;
  }
  q.putImageData(im, 0, 0);
}
