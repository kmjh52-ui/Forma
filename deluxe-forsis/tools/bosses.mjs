// 보스 그림 모음 만들기: goemon-labs/pixel-grove (CC0-1.0) 의 큰(hi) 그림을 여덟 장씩 찍어 한 장으로 모은다
//   node tools/bosses.mjs <pixel-grove 폴더(llms.txt, collection/)> <나올 png> <나올 json>
// 받은 코드는 인터넷이 끊긴 빈 창 안에서만 실행한다
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [src, png, json] = process.argv.slice(2);
const { ART } = await import('../src/bossmap.js'); const A = Object.entries(ART).map(([k, m]) => ({ k, ...m })), K = [...new Set(A.map(m => m.s))];
const idx = Object.fromEntries(fs.readFileSync(src + '/llms.txt', 'utf8').split('\n').filter(l => /^\d+ \|/.test(l)).map(l => l.split(' | ')).map(r => [r[1], { id: +r[0], b: +r[4].slice(6) }]));
const b = await chromium.launch(), c = await b.newContext({ offline: true }), p = await c.newPage(); await p.route('**', r => r.abort());
await p.evaluate(() => { window.PG = {}; window.pixelBatch = (k, f) => { PG[k] = f; }; });
for (const x of new Set(K.map(k => { if (!idx[k]) throw Error('없는 그림 ' + k); return idx[k].b; }))) await p.evaluate(s => { (0, eval)(s); }, fs.readFileSync(`${src}/collection/${x}-hi.js`, 'utf8'));
const r = await p.evaluate(({ A, idx }) => {
  const N = 8, W = 2048, out = document.createElement('canvas'); out.width = W; out.height = 8192; const q = out.getContext('2d'), J = {}; let X = 0, Y = 0, row = 0;
  const grow = (a, x2) => {   // 두 배로 곱게 키우기 (모서리를 따라 채운다)
    const w = a.width, h = a.height, o = new ImageData(w * 2, h * 2), s = new Uint32Array(a.data.buffer), d = new Uint32Array(o.data.buffer), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : s[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const P = at(x, y), T = at(x, y - 1), R = at(x + 1, y), B = at(x, y + 1), L = at(x - 1, y), i = y * 2 * w * 2 + x * 2; d[i] = L === T && L !== B && T !== R ? T : P; d[i + 1] = T === R && T !== L && R !== B ? R : P; d[i + w * 2] = B === L && B !== R && L !== T ? L : P; d[i + w * 2 + 1] = R === B && R !== T && B !== L ? R : P; } return o; };
  // m: [색상 시작, 끝, 돌릴 각도, 진하기, 밝기] 에 드는 색만 바꾸기 · gray: 무채색에 [색상, 진하기] 물들이기 · lum: 전체 밝기
  const recolor = (d, M) => { for (let j = 0; j < d.length; j += 4) { if (!d[j + 3]) continue; const r = d[j] / 255, g = d[j + 1] / 255, b = d[j + 2] / 255, x = Math.max(r, g, b), n = Math.min(r, g, b), C = x - n; let l = (x + n) / 2, S = C ? C / (1 - Math.abs(2 * l - 1) + 1e-6) : 0, h = C ? (x === r ? ((g - b) / C + 6) % 6 : x === g ? (b - r) / C + 2 : (r - g) / C + 4) * 60 : 0;
    const G = M.gray && S < (M.gray[2] || .22); if (G) { h = M.gray[0]; S = M.gray[1]; } for (const [a, z, dh, ks = 1, kl = 1] of G ? [] : M.m || []) if (a <= z ? h >= a && h <= z : h >= a || h <= z) { h = (h + dh + 360) % 360; S = Math.min(1, S * ks); l *= kl; break; } l = Math.min(1, l * (G && M.gray[3] || M.lum || 1));
    const c = (1 - Math.abs(2 * l - 1)) * S, X2 = c * (1 - Math.abs(h / 60 % 2 - 1)), m = l - c / 2, [R, Q, B] = h < 60 ? [c, X2, 0] : h < 120 ? [X2, c, 0] : h < 180 ? [0, c, X2] : h < 240 ? [0, X2, c] : h < 300 ? [X2, 0, c] : [c, 0, X2]; d[j] = (R + m) * 255; d[j + 1] = (Q + m) * 255; d[j + 2] = (B + m) * 255; } };
  for (const M of A) {
    const k = M.k, f = PG[idx[M.s].b + '-hi'][idx[M.s].id - idx[M.s].b](), F = []; let x0 = 9999, y0 = 9999, x1 = 0, y1 = 0;
    for (let i = 0; i <= 60; i++) { const cv = f(i), c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const z = c.getContext('2d', { willReadFrequently: true }); if (M.f) z.filter = M.f; z.drawImage(cv, 0, 0); z.filter = 'none'; for (const [a, b, w, h] of M.cut || []) z.clearRect(a, b, w, h); const d = z.getImageData(0, 0, c.width, c.height); if (M.m || M.gray || M.lum) recolor(d.data, M); for (let j = 3; j < d.data.length; j += 4) d.data[j] = d.data[j] > 90 ? 255 : 0; F.push(d); }
    const df = (a, b) => { let n = 0; for (let j = 0; j < a.data.length; j += 4) if (a.data[j + 3] !== b.data[j + 3] || a.data[j] !== b.data[j] || a.data[j + 1] !== b.data[j + 1]) n++; return n; };
    let best = 24, bd = 1e9; for (let n = 16; n <= 60; n++) { const d = df(F[0], F[n]) + n * .4; if (d < bd) { bd = d; best = n; } }
    const pick = [], seen = []; for (let i = 0; i < N; i++) pick.push(M.still ? 0 : Math.round(i * best / N));
    for (const i of new Set(pick)) { let a = F[i]; if (M.x2) a = grow(a); if (M.rim) { const e = M.x2 ? 2 : 1, W2 = a.width, o = new ImageData(new Uint8ClampedArray(a.data), W2), on = (x, y) => x >= 0 && y >= 0 && x < W2 && y < a.height && a.data[(y * W2 + x) * 4 + 3] > 0; for (let y = 0; y < a.height; y++) for (let x = 0; x < W2; x++) if (!on(x, y) && (on(x - e, y) || on(x + e, y) || on(x, y - e) || on(x, y + e))) o.data.set([168, 156, 226, 255], (y * W2 + x) * 4); a = o; } F[i] = a; }
    for (const i of pick) { const a = F[i]; for (let j = 3; j < a.data.length; j += 4) if (a.data[j]) { const z = (j - 3) / 4, x = z % a.width, y = z / a.width | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, at = [];
    for (const i of pick) { const s = seen.find(v => v[0] === i || df(F[v[0]], F[i]) === 0); if (s) { at.push(s[1], s[2]); continue; }
      if (X + w + 1 > W) { X = 0; Y += row + 1; row = 0; } const t = document.createElement('canvas'); t.width = F[i].width; t.height = F[i].height; t.getContext('2d').putImageData(F[i], 0, 0); q.drawImage(t, x0, y0, w, h, X, Y, w, h); at.push(X, Y); seen.push([i, X, Y]); X += w + 1; row = Math.max(row, h); }
    const mid = i => { const a = F[i]; for (let y = y0; y <= y1; y++) for (let x = x0 + w * .35 | 0; x < x0 + w * .65; x++) if (a.data[(y * a.width + x) * 4 + 3]) return y; return y0; }, ty = pick.map(i => (mid(i) - mid(pick[0])) / (M.x2 ? 2 : 1)); J[k] = { w, h, n: best, at }; if (ty.some(v => v)) J[k].ty = ty; if (M.x2) J[k].d = 2;
  }
  const H = Y + row, t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(out, 0, 0); return { J, H, u: t.toDataURL('image/png') };
}, { A, idx });
fs.writeFileSync(png, Buffer.from(r.u.split(',')[1], 'base64')); fs.writeFileSync(json, JSON.stringify(r.J)); console.log(A.length + '종', '높이 ' + r.H); await b.close();
