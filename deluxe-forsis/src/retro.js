// 레트로 그림 — 점 하나가 게임 반 칸(0.5)인 도트 배경과 땅을 직접 찍는다
//   색은 정해 둔 것만 쓰고, 번짐 대신 점을 섞어(디더) 명암을 낸다. 가로로 이어지게(주기) 그려 끝없이 흘러간다
const H2 = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const col = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const dith = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
const mod = (a, n) => ((a % n) + n) % n;
export const RPX = .5;   // 점 하나의 크기(게임 단위)

class Dots {
  constructor(w, h) { this.w = w; this.h = h; this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d'); this.im = this.g.createImageData(w, h); this.d = new Uint32Array(this.im.data.buffer); }
  set(x, y, c) { if (y >= 0 && y < this.h) this.d[y * this.w + mod(x, this.w)] = c; }
  get(x, y) { return y >= 0 && y < this.h ? this.d[y * this.w + mod(x, this.w)] : 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  disc(cx, cy, r, c) { const R = Math.ceil(r); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r) this.set(Math.round(cx) + i, Math.round(cy) + j, c); }
  art(x, y, rows, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) this.set(x + i, y + j, pal[r[i]]); }); }
  done() { this.g.putImageData(this.im, 0, 0); return this.c; }
}
/** 가로로 이어지는 부드러운 굴곡 -1..1 */
const wave = (x, W, seed, parts) => parts.reduce((s, [n, a], i) => s + a * Math.sin(x / W * Math.PI * 2 * n + H2(i, seed) * 6.28), 0);
/** 점 단위 잡음(격자 n칸) 0..1 */
function noise(x, y, n, seed, W) { const p = W ? Math.round(W / n) : 0, gx = x / n, gy = y / n, x0 = Math.floor(gx), y0 = Math.floor(gy), f = gx - x0, h = gy - y0, s = f * f * (3 - 2 * f), t = h * h * (3 - 2 * h), v = (a, b) => H2((p ? mod(a, p) : a) + seed * 31, b + seed * 17); return (v(x0, y0) * (1 - s) + v(x0 + 1, y0) * s) * (1 - t) + (v(x0, y0 + 1) * (1 - s) + v(x0 + 1, y0 + 1) * s) * t; }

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
function cloudDots(D, x, y, s, seed) {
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
function house(D, x, gy, s, flip) {
  const w = 9 * s, h = 6 * s, W = C.wall, R = C.roof;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D.set(x + i, gy - h + j, i > w * .7 ? W[1] : j === h - 1 ? W[2] : W[0]);
  for (let j = 0; j < 5 * s; j++) { const a = -2 + Math.floor(j * .0) + Math.round((5 * s - j) * .5), b = w + 2 - Math.round((5 * s - j) * .5); for (let i = a; i < b; i++) D.set(x + i, gy - h - 5 * s + j + 1, j === 5 * s - 1 ? R[2] : (j % 3 === 2 || i > w * .72) ? R[1] : R[0]); }
  D.rect(x + 2 * s, gy - 4 * s, 2 * s, 4 * s, C.wood[1]); D.rect(x + 5 * s, gy - 4 * s, 2 * s, 2 * s, C.sky[1]); D.rect(x + (flip ? 1 : 6) * s, gy - h - 6 * s, s + 1, 3 * s, W[2]);
}
function mill(D, x, gy, s) {
  const h = Math.round(24 * s); for (let j = 0; j < h; j++) { const w = Math.round((4 + j / h * 3.4) * s); for (let i = -w; i <= w; i++) D.set(x + i, gy - h + j, i < -w * .25 ? C.wall[0] : i < w * .5 ? C.wall[1] : C.wall[2]); }
  for (let j = 0; j < 7 * s; j++) { const w = Math.round(j * .85 + 1); for (let i = -w; i <= w; i++) D.set(x + i, gy - h - Math.round(6 * s) + j, i < -w * .2 ? C.roof[0] : i < w * .5 ? C.roof[1] : C.roof[2]); }
  D.rect(x - Math.round(1.5 * s), gy - Math.round(6 * s), Math.round(3 * s), Math.round(6 * s), C.wood[1]); D.rect(x - Math.round(s), gy - Math.round(14 * s), Math.round(2 * s), Math.round(2.5 * s), C.sky[0]);
  return { x, y: gy - h - Math.round(s) };
}
const FLOWER = { r: ['.a.', 'aba', '.a.'], t: ['a.a', 'aaa', '.a.'] };

export function bakeRetro(H, S) {
  const k = S * RPX, h = Math.ceil(H / k), W = Math.max(960, Math.round(h * 2.9 / 32) * 32), U = Math.min(h, 400), LH = Math.round(h * 1.2), L = { W, h, k, LH };
  {   // 하늘: 여섯 색 띠 + 가로로 길게 흐르는 얇은 줄 (화면에 붙어 있음)
    const D = new Dots(W, h); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const n = (noise(x, y * 7, 46, 3, W) - .5) * .9 + (noise(x, y * 4, 16, 9, W) - .5) * .28, v = y / (h * .74) * 5 + n, b = Math.max(0, Math.min(5, Math.floor(v + .5))); D.set(x, y, C.sky[b]); }
    L.sky = D.done();
  }
  {   // 해: 또렷한 원 + 세 겹 빛무리
    const r = Math.round(U * .062), R = r * 3, D = new Dots(R * 2 + 1, R * 2 + 1); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const e = Math.hypot(i, j); let c = 0; if (e <= r) c = i + j < -r * .1 ? C.sun[0] : C.sun[1]; else if (e <= r * 1.45) c = 0x66ccf6ff; else if (e <= r * 2.1) c = 0x38ccf6ff; else if (e <= r * 2.9) c = 0x1accf6ff; if (c) D.d[(j + R) * D.w + i + R] = c; } L.sun = D.done(); L.sunR = R;
  }
  {   // 구름
    const D = new Dots(W, h), n = 6; for (let i = 0; i < n; i++) cloudDots(D, (i + H2(i, 7) * .6) * W / n, U * (.13 + H2(i, 8) * .3), U * (.045 + H2(i, 9) * .045), i + 11); for (let i = 0; i < 5; i++) cloudDots(D, (i + H2(i, 17)) * W / 5, U * (.42 + H2(i, 18) * .08), U * .022, i + 41); L.cloud = D.done();
  }
  {   // 먼 산: 햇빛 면 · 그늘 면 · 눈 · 산자락 숲
    const D = new Dots(W, LH), base = LH - Math.round(h * .28), pk = []; for (let i = 0; i < 8; i++) pk.push({ x: (i + .15 + H2(i, 4) * .7) * W / 8, h: U * (.17 + H2(i, 3) * .2) }); pk.sort((a, b) => b.h - a.h);
    pk.forEach((p, q) => { let rx = 0, jl = 0, jr = 0; for (let j = 0; j < p.h + 2; j++) { const y = Math.round(base - p.h + j); if (j % 3 === 0) { jl = Math.round((H2(j, q) - .5) * 4); jr = Math.round((H2(j, q + 9) - .5) * 4); } rx += (H2(j >> 2, q + 20) - .42) * .9; const a = Math.round(p.x - j * 1.05 + jl), b = Math.round(p.x + j * 1.15 + jr), m = p.x + rx, sn = p.h * .3; for (let x = a; x <= b; x++) { const lit = x < m, z = noise(x + j * .7, j, 9, q + 30), snow = p.h > U * .24 && j < sn + (z - .5) * U * .1 + (lit ? U * .02 : 0); D.set(x, y, snow ? C.snow[lit ? 0 : 1] : lit ? C.mtn[z > .62 ? 1 : 0] : C.mtn[z > .6 ? 3 : 2]); } } });
    for (let x = 0; x < W; x++) { const t = Math.round(base - U * .045 - wave(x, W, 5, [[4, .5], [9, .3], [17, .2]]) * U * .03 - (H2(x >> 1, 6) * 3) - Math.abs(Math.sin(x * .29)) * 3); for (let y = t; y < LH; y++) D.set(x, y, C.far[y - t < 3 ? 0 : y - t < 9 + dith(x, y) * 7 ? 1 : 2]); }
    L.far = D.done();
  }
  const hill = (D, top, P, bands, sd) => { for (let x = 0; x < W; x++) { const t = Math.round(top(x)); for (let y = t; y < LH; y++) { const e = y - t, n = (noise(x, y * 2, 22, sd, W) - .5) * 1.1 + (dith(x, y) - .5) * .3; let b = 0; while (b < bands.length && e > bands[b] * (1 + n * .55)) b++; D.set(x, y, P[Math.min(b, P.length - 1)]); } } };
  const tufts = (D, top, n, c, sd, lo, hi) => { for (let i = 0; i < n; i++) { const x = Math.floor(H2(i, sd) * W), y = Math.round(top(x) + lo + H2(i, sd + 1) * (hi - lo)); D.set(x, y, c); D.set(x + 1, y + 1, c); D.set(x + 2, y, c); if (H2(i, sd + 2) < .5) D.set(x + 4, y + 1, c); } };
  {   // 가운데 언덕: 풍차 · 마을 · 과일나무 · 오솔길
    const D = new Dots(W, LH), base = LH - Math.round(h * .25), top = x => base - U * (.085 + .075 * wave(x, W, 7, [[3, .55], [5, .3], [11, .15]])), P = C.mid; L.mills = [];
    for (let i = 0; i < W / 15; i++) if (H2(i, 51) < .55) { const x = Math.round(i * 15 + H2(i, 52) * 9); tree(D, x, Math.round(top(x)) + 3, Math.round(U * (.02 + H2(i, 53) * .016)), i + 60, C.leafFar, [C.wood[0], C.wood[1], C.wood[1]], true); }
    hill(D, top, P, [2, U * .035, U * .09], 21); tufts(D, top, 130, P[0], 24, 10, U * .11); tufts(D, top, 90, P[3], 27, 8, U * .1);
    for (let i = 0; i < 3; i++) { let bx = 0, by = 1e9; for (let q = 0; q < W / 3; q += 4) { const x = i * W / 3 + q; if (top(x) < by) { by = top(x); bx = Math.round(x); } } L.mills.push(mill(D, bx, Math.round(by) + 3, U / 300)); for (let q = 0; q < 3; q++) { const hx = bx + Math.round(U * (.09 + q * .06)), s = q === 1 ? 2 : 1; house(D, hx, Math.round(Math.max(top(hx), top(hx + 9 * s))) + 3 + q % 2 * 5, s, q % 2); } }
    L.mid = D.done();
  }
  {   // 가까운 언덕: 큰 나무 · 덤불 · 울타리 · 꽃
    const D = new Dots(W, LH), base = LH - Math.round(h * .16), top = x => base - U * (.045 + .05 * wave(x, W, 13, [[4, .55], [9, .3], [15, .15]])), P = C.near; let x = 20, i = 0;
    while (x < W - 30) { const r = Math.round(U * (.052 + H2(i, 71) * .036)); if (H2(i, 72) < .62) tree(D, Math.round(x), Math.round(top(x)) + 4, r, i + 80, C.leaf, C.wood); else if (H2(i, 73) < .7) for (let q = 0; q < 3; q++) { const br = Math.round(U * (.022 + H2(i, q + 74) * .014)); tree(D, Math.round(x + (q - 1) * br * 1.3), Math.round(top(x)) + Math.round(br * 1.7), br, i * 5 + q, C.leaf, C.wood, true); } x += r * (2 + H2(i, 75) * 2.6); i++; }
    hill(D, top, P, [2, U * .022, U * .07, U * .14], 31); tufts(D, top, 170, P[0], 34, 8, U * .07); tufts(D, top, 150, P[3], 37, 6, U * .09);
    for (let q = 0; q < 4; q++) { const fx = Math.round((q + H2(q, 91) * .5) * W / 4); for (let e = 0; e < 46; e++) { const y = Math.round(top(fx + e)); D.set(fx + e, y - 5, C.wall[1]); D.set(fx + e, y - 4, C.wall[2]); D.set(fx + e, y - 1, C.wall[2]); if (e % 9 < 2) for (let j = -8; j < 2; j++) D.set(fx + e, y + j, e % 9 ? C.wall[2] : C.wall[0]); } }
    const fc = [['#ffffff', '#ffd84a'], ['#ffe066', '#ff9a4a'], ['#ff9ac0', '#fff0c0']].map(a => a.map(col)); for (let q = 0; q < 70; q++) { const fx = Math.floor((H2(q >> 2, 95) + (q & 3) * .012) * W), fy = Math.round(top(fx) + 6 + H2(q, 96) * U * .06), c = fc[(q >> 2) % 3]; D.art(fx, fy, FLOWER.r, { a: c[0], b: c[1] }); }
    L.near = D.done(); L.bottom = '#2f7547';
  }
  {   // 풍차 날개 여섯 모습
    const R = Math.round(U / 300 * 17); L.sailR = R; L.sails = []; for (let f = 0; f < 8; f++) { const D = new Dots(R * 2 + 1, R * 2 + 1); for (let a = 0; a < 4; a++) { const t = (a + f / 8) * Math.PI / 2, dx = Math.cos(t), dy = Math.sin(t); for (let q = 0; q < R; q += .4) for (let w = 0; w <= (q > R * .25 ? R * .26 : 0); w += .4) { const X = Math.round(R + dx * q - dy * w), Y = Math.round(R + dy * q + dx * w); if (X >= 0 && X <= R * 2 && Y >= 0 && Y <= R * 2) D.d[Y * D.w + X] = w < .5 ? C.sail[2] : Math.floor(q / 3) % 2 ? C.sail[0] : C.sail[1]; } } for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) D.d[(R + j) * D.w + R + i] = C.wood[2]; L.sails.push(D.done()); }
  }
  return L;
}
export function drawRetro(g, L, camX, camY, maxCamY, t) {
  const W = g.canvas.width, H = g.canvas.height, k = L.k, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  const lay = (img, f, fy, lh, drift = 0) => { const T = L.W * k, ox = -mod(Math.round((camX / RPX) * f + drift), L.W) * k, oy = Math.round(H - lh * k + (maxCamY - camY) / RPX * k * fy); for (let x = ox; x < W; x += T) g.drawImage(img, Math.round(x), oy, Math.ceil(T), Math.ceil(lh * k)); return [ox, oy]; };
  g.drawImage(L.sky, 0, 0, L.W * k, H); g.drawImage(L.sun, Math.round(W * .74 - L.sunR * k), Math.round(H * .22 - L.sunR * k), (L.sunR * 2 + 1) * k, (L.sunR * 2 + 1) * k);
  lay(L.cloud, .05, .05, L.h, t * 2.2); lay(L.far, .12, .12, L.LH);
  const [ox, oy] = lay(L.mid, .25, .22, L.LH), s = L.sails[Math.floor(t * 7) % 8], D = (L.sailR * 2 + 1) * k;
  for (let x = ox; x < W; x += L.W * k) for (const m of L.mills) { const X = x + (m.x - L.sailR) * k; if (X < W && X + D > 0) g.drawImage(s, Math.round(X), Math.round(oy + (m.y - L.sailR) * k), D, D); }
  const [, ny] = lay(L.near, .45, .35, L.LH), b = ny + L.LH * k; if (b < H) { g.fillStyle = L.bottom; g.fillRect(0, b - 1, W, H - b + 1); } g.imageSmoothingEnabled = sm;
}

// ------------------------------------------------------------ 땅 조각 (한 칸 = 점 32개, 둘레 여백 10개)
const G = {
  grass: ['#d8f58a', '#93dc55', '#57b848', '#318c44', '#1c5a3a'].map(col), dirt: ['#d2955a', '#bd7f49', '#a86f41', '#8f5a3b', '#532f28'].map(col), stone: ['#f0d6a4', '#c9a67a', '#94705a'].map(col)
};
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
export function groundDots(m, tx, ty) {
  const N = 32, B = 10, D = new Dots(N + B * 2, N + B * 2), T = dirtSheet(), P = [...G.dirt, ...G.stone], put = (x, y, c) => { if (x >= -B && x < N + B && y >= -B && y < N + B) D.d[(y + B) * D.w + x + B] = c; };
  const cut = (x, y) => { const R = 7; for (const [a, b, cx, cy] of [[!m.u && !m.l, x < R && y < R, R, R], [!m.u && !m.r, x >= N - R && y < R, N - R - 1, R], [!m.d && !m.l, x < R && y >= N - R, R, N - R - 1], [!m.d && !m.r, x >= N - R && y >= N - R, N - R - 1, N - R - 1]]) if (a && b && (x - cx) ** 2 + (y - cy) ** 2 > (R + .4) ** 2) return true; return false; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (cut(x, y)) continue; const X = tx * N + x, Y = ty * N + y; let c = T.d[mod(Y, T.h) * T.w + mod(X, T.w)];
    const ex = Math.min(m.l ? 99 : x, m.r ? 99 : N - 1 - x), ey = m.d ? 99 : N - 1 - y; if (ex < 1 || ey < 1 || cut(x - 1, y) || cut(x + 1, y) || cut(x, y + 1)) c = 4; else if ((ex < 3 || ey < 3) && c < 3) c = Math.min(3, c + 1); if (!m.u && y > 9 && y < 17 + dith(X, Y) * 3 && c < 4) c = Math.min(3, c + 1);
    put(x, y, P[c]);
  }
  if (!m.u) {   // 풀: 밝은 윗줄 · 잎사귀처럼 늘어진 밑단 · 짙은 밑선
    const a = m.l ? 0 : -3, b = m.r ? N : N + 3; for (let x = a; x < b; x++) {
      const X = tx * N + x, u = mod(X, 256), e = Math.min(m.l ? 99 : x - a, m.r ? 99 : b - 1 - x), leaf = Math.abs(((u + (H2(u >> 4, 5) * 5 | 0)) % 9) - 4), low = Math.round(9 + H2((u / 9) | 0, 7) * 5 - leaf * 1.2) + (e < 3 ? 1 : 0), top = e === 0 ? 3 : e === 1 ? 1 : 0;
      for (let y = top; y <= low + 1; y++) put(x, y - 1, G.grass[y > low ? 4 : e === 0 ? 4 : y >= low - 1 ? 3 : y < top + 2 ? 0 : y < 5 + (H2(u >> 1, y) * 2 | 0) ? 1 : 2]);
    }
    for (let i = 0; i < 9; i++) { const u = mod(tx, 8) * 9 + i, x = Math.floor(H2(u, 61) * N), hh = 2 + Math.floor(H2(u, 62) * 4), s = H2(u, 63) < .5 ? -1 : 1; for (let j = 0; j < hh; j++) put(x + (j > hh * .55 ? s : 0), -2 - j, G.grass[j === hh - 1 ? 0 : 1]); put(x + 1, -2, G.grass[2]); }
    const f = H2(mod(tx, 8), 71); if (f < .42) { const x = 5 + Math.floor(H2(tx & 7, 72) * 20), c = [['#ffffff', '#ffc83a'], ['#ff7fae', '#fff0a8'], ['#ffd84a', '#ff8a3a']][Math.floor(f * 7.1)].map(col); for (let j = 0; j < 4; j++) put(x, -2 - j, G.grass[3]); put(x - 1, -3, G.grass[2]); for (const [i, j] of [[-2, -7], [-1, -8], [0, -8], [1, -8], [2, -7], [-2, -6], [2, -6], [-1, -5], [0, -5], [1, -5], [-1, -7], [1, -7], [-1, -6], [1, -6]]) put(x + i, j, c[0]); put(x, -7, c[1]); put(x, -6, c[1]); }
  }
  return D.done();
}
/** 매끈한 조각을 점 그림으로: 작게 그린 뒤 색 단계를 줄이고 가장자리를 또렷하게 */
export function toDots(draw) {
  const n = 52, c = document.createElement('canvas'); c.width = c.height = n * 2; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(4, 0, 0, 4, 20, 20); draw(g);
  const s = document.createElement('canvas'); s.width = s.height = n; const q = s.getContext('2d', { willReadFrequently: true }); q.drawImage(c, 0, 0, n, n); const im = q.getImageData(0, 0, n, n), d = im.data;
  for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i + 3] > 110 ? 255 : 0; for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, Math.round(d[i + k] / 23) * 23); } q.putImageData(im, 0, 0); return s;
}
