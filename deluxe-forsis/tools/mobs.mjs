// 적 그림 모음 만들기: goemon-labs/pixel-grove (CC0-1.0) 의 16bit 그림을 여덟 장씩 찍어 한 장으로 모은다
//   node tools/mobs.mjs <pixel-grove 폴더(llms.txt, collection/)> <나올 png> <나올 json>
// 받은 코드는 인터넷이 끊긴 빈 창 안에서만 실행한다
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [src, png, json] = process.argv.slice(2);
const { MOB } = await import('../src/mobmap.js');
const RIM = Object.fromEntries(Object.values(MOB).filter(m => m.rim).map(m => [m.s, 1])); const K = [...new Set(Object.values(MOB).map(m => m.s))].sort();
const idx = Object.fromEntries(fs.readFileSync(src + '/llms.txt', 'utf8').split('\n').filter(l => /^\d+ \|/.test(l)).map(l => l.split(' | ')).map(r => [r[1], { id: +r[0], b: +r[4].slice(6) }]));
const b = await chromium.launch(), c = await b.newContext({ offline: true }), p = await c.newPage(); await p.route('**', r => r.abort());
await p.evaluate(() => { window.PG = {}; window.pixelBatch = (k, f) => { PG[k] = f; }; });
for (const x of new Set(K.map(k => { if (!idx[k]) throw Error('없는 그림 ' + k); return idx[k].b; }))) await p.evaluate(s => { (0, eval)(s); }, fs.readFileSync(`${src}/collection/${x}-16bit.js`, 'utf8'));
const r = await p.evaluate(({ K, idx, RIM }) => {
  const N = 8, W = 2048, out = document.createElement('canvas'); out.width = W; out.height = 4096; const q = out.getContext('2d'), J = {}; let X = 0, Y = 0, row = 0;
  for (const k of K) {
    const f = PG[idx[k].b + '-16bit'][idx[k].id - idx[k].b](), F = []; let x0 = 999, y0 = 999, x1 = 0, y1 = 0;
    for (let i = 0; i <= 60; i++) { const cv = f(i); F.push(cv.getContext('2d').getImageData(0, 0, cv.width, cv.height)); }
    if (RIM[k]) for (let n = 0; n < F.length; n++) { const a = F[n], W2 = a.width + 2, H2 = a.height + 2, o = new ImageData(W2, H2), on = (x, y) => x >= 0 && y >= 0 && x < a.width && y < a.height && a.data[(y * a.width + x) * 4 + 3] > 40; for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const d = (y * W2 + x) * 4; if (on(x - 1, y - 1)) { const s = ((y - 1) * a.width + x - 1) * 4; for (let c = 0; c < 4; c++) o.data[d + c] = a.data[s + c]; } else if (on(x - 2, y - 1) || on(x, y - 1) || on(x - 1, y - 2) || on(x - 1, y)) o.data.set([176, 164, 226, 255], d); } F[n] = o; }
    const df = (a, b) => { let n = 0; for (let j = 0; j < a.data.length; j += 4) if (a.data[j + 3] !== b.data[j + 3] || a.data[j] !== b.data[j] || a.data[j + 1] !== b.data[j + 1]) n++; return n; };
    let best = 24, bd = 1e9; for (let n = 16; n <= 60; n++) { const d = df(F[0], F[n]) + n * .4; if (d < bd) { bd = d; best = n; } }
    const pick = [], seen = []; for (let i = 0; i < N; i++) pick.push(Math.round(i * best / N));
    for (const i of pick) { const a = F[i]; for (let j = 3; j < a.data.length; j += 4) if (a.data[j] > 40) { const z = (j - 3) / 4, x = z % a.width, y = z / a.width | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, at = [];
    for (const i of pick) { const s = seen.find(v => df(F[v[0]], F[i]) === 0); if (s) { at.push(s[1], s[2]); continue; }
      if (X + w + 1 > W) { X = 0; Y += row + 1; row = 0; } const t = document.createElement('canvas'); t.width = F[i].width; t.height = F[i].height; t.getContext('2d').putImageData(F[i], 0, 0); q.drawImage(t, x0, y0, w, h, X, Y, w, h); at.push(X, Y); seen.push([i, X, Y]); X += w + 1; row = Math.max(row, h); }
    J[k] = { w, h, n: best, at };
  }
  const H = Y + row, t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(out, 0, 0); return { J, H, u: t.toDataURL('image/png') };
}, { K, idx, RIM });
fs.writeFileSync(png, Buffer.from(r.u.split(',')[1], 'base64')); fs.writeFileSync(json, JSON.stringify(r.J)); console.log(K.length + '종', '높이 ' + r.H); await b.close();
