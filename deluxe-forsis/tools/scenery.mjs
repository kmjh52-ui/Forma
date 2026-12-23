// 배경 그림 모음 만들기: goemon-labs/pixel-grove (CC0-1.0) 의 자연·건물·소품 그림을 한 장으로 모은다
//   node tools/scenery.mjs <pixel-grove 폴더(llms.txt, collection/)> <나올 png> <나올 json>
// 받은 코드는 인터넷이 끊긴 빈 창 안에서만 실행한다
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [src, png, json] = process.argv.slice(2); const { used, TEX, ANIM } = await import('../src/scenes.js');
const idx = Object.fromEntries(fs.readFileSync(src + '/llms.txt', 'utf8').split('\n').filter(l => /^\d+ \|/.test(l)).map(l => l.split(' | ')).map(r => [r[1], { id: +r[0], b: +r[4].slice(6) }]));
const ST = { s: '16bit', t: '8bit' }, bad = [], A = used().map(n => { const [k, z] = n.split('.'); if (!idx[k]) { bad.push(k); return null; } return { n, sz: z && z[0] === 'i' ? +z.slice(1) : 0, st: ST[z] || 'hi', ...idx[k], an: ANIM.includes(n) }; }).filter(Boolean); if (bad.length) throw Error('없는 그림 ' + bad);
const TX = Object.entries(TEX).map(([n, t]) => { if (!idx[t.s]) throw Error('없는 무늬 ' + t.s); return { n, ...t, ...idx[t.s] }; });
const b = await chromium.launch(), c = await b.newContext({ offline: true }), p = await c.newPage(); await p.route('**', r => r.abort());
await p.evaluate(() => { window.PG = {}; window.pixelBatch = (k, f) => { PG[k] = f; }; });
for (const f of new Set([...A.map(a => `${a.b}-${a.st}`), ...TX.map(t => `${t.b}-hi`)])) await p.evaluate(s => { (0, eval)(s); }, fs.readFileSync(`${src}/collection/${f}.js`, 'utf8'));
const r = await p.evaluate(({ A, TX }) => {
  const N = 6, W = 2048, out = document.createElement('canvas'); out.width = W; out.height = 8192; const q = out.getContext('2d'), J = {}, B = [];
  const grab = (m, i) => { const cv = PG[m.b + '-' + (m.st || 'hi')][m.id - m.b]()(i), c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d', { willReadFrequently: true }).drawImage(cv, 0, 0); return c; };
  for (const m of A) {
    const F = (m.an ? [0, 1, 2, 3, 4, 5].map(i => Math.round(i * 24 / N)) : [5]).map(i => grab(m, i)); let x0 = 999, y0 = 999, x1 = 0, y1 = 0;
    for (const c of F) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let j = 3; j < d.length; j += 4) if (d[j] > 60) { const z = (j - 3) / 4, x = z % c.width, y = z / c.width | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    const w = x1 - x0 + 1, h = y1 - y0 + 1; if (!m.sz) { B.push({ n: m.n, F, x: x0, y: y0, w, h }); continue; }
    const H = m.sz - 2, V = Math.round(w * H / h), S = F.map(c => { const o = document.createElement('canvas'); o.width = V + 2; o.height = H + 2; const g = o.getContext('2d'), s = document.createElement('canvas'); s.width = V; s.height = H; const z = s.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(c, x0, y0, w, h, 0, 0, V, H); const i = z.getImageData(0, 0, V, H), d = i.data; for (let j = 3; j < d.length; j += 4) d[j] = d[j] > 110 ? 255 : 0; z.putImageData(i, 0, 0);
      const k = document.createElement('canvas'); k.width = V; k.height = H; const q = k.getContext('2d'); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#181030'; q.fillRect(0, 0, V, H); for (const [a, e] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(k, a, e); g.drawImage(s, 1, 1); return o; }); B.push({ n: m.n, F: S, x: 0, y: 0, w: V + 2, h: H + 2 });
  }
  for (const t of TX) {   // 이어 붙이는 무늬
    const c0 = grab(t, 1), d0 = c0.getContext('2d').getImageData(0, 0, c0.width, c0.height).data; let bx = 999, by = 999; for (let j = 3; j < d0.length; j += 4) if (d0[j] > 200) { bx = Math.min(bx, (j - 3) / 4 % c0.width); by = Math.min(by, (j - 3) / 4 / c0.width | 0); } const c = c0, mx = /x/.test(t.m || ''), my = /y/.test(t.m || ''), o = document.createElement('canvas'); o.width = t.W * (mx ? 2 : 1); o.height = t.H * (my ? 2 : 1); const g = o.getContext('2d'); g.imageSmoothingEnabled = /^b[A-Z]/.test(t.n); g.imageSmoothingQuality = 'high';
    for (let a = 0; a < (mx ? 2 : 1); a++) for (let e = 0; e < (my ? 2 : 1); e++) { g.save(); g.translate(a ? t.W * 2 : 0, e ? t.H * 2 : 0); g.scale(a ? -1 : 1, e ? -1 : 1); g.drawImage(c, bx + t.r[0], by + t.r[1], t.r[2], t.r[3], 0, 0, t.W, t.H); g.restore(); } B.push({ n: '#' + t.n, F: [o], x: 0, y: 0, w: o.width, h: o.height });
  }
  B.sort((a, b) => b.h - a.h); let X = 0, Y = 0, row = 0;
  for (const m of B) { const w = m.w * m.F.length; if (X + w > W) { X = 0; Y += row; row = 0; } m.F.forEach((c, i) => q.drawImage(c, m.x, m.y, m.w, m.h, X + i * m.w, Y, m.w, m.h)); J[m.n] = m.F.length > 1 ? [X, Y, m.w, m.h, m.F.length] : [X, Y, m.w, m.h]; X += w; row = Math.max(row, m.h); }
  const H = Y + row, t = document.createElement('canvas'); t.width = W; t.height = H; const z = t.getContext('2d'); z.drawImage(out, 0, 0); const im = z.getImageData(0, 0, W, H), d = im.data; for (let j = 0; j < d.length; j += 4) { d[j + 3] = d[j + 3] > 90 ? 255 : 0; if (!d[j + 3]) d[j] = d[j + 1] = d[j + 2] = 0; else for (let k = 0; k < 3; k++) d[j + k] = Math.min(255, Math.round(d[j + k] / 8) * 8); } z.putImageData(im, 0, 0);
  return { J, H, n: B.length, u: t.toDataURL('image/png') };
}, { A, TX });
fs.writeFileSync(png, Buffer.from(r.u.split(',')[1], 'base64')); fs.writeFileSync(json, JSON.stringify(r.J)); console.log(r.n + '장', '높이 ' + r.H); await b.close();
