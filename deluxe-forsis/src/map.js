// 행성 지도: 위에서 내려다본 땅의 길을 따라 걸어서 스테이지를 고르고, 로켓을 타고 다른 행성으로 간다
import { Dots, H2, col, M, mod, noise, dith, RPX } from './retro.js';
import { backdrop } from './backdrop.js';
import { fine, spr, artFrames, groundTex, sceneOK } from './scene.js';
import { WORLDS } from './menu.js';
import { LAND, SOIL, MAPS, big, small } from './land.js';
const TAU = Math.PI * 2, N = 11, STEP = TAU / N, R = 236, PAD = 6, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LOOK = { 1: { sky: ['#0c1a44', '#1c4a8c'], air: [120, 200, 255], bgm: 'stage' }, 2: { sky: ['#06183a', '#0c3a6c'], air: [70, 170, 240], bgm: 'sea' }, 3: { sky: ['#140c2c', '#3a2450'], air: [220, 140, 150], bgm: 'moon' }, 4: { sky: ['#05030c', '#1c0c30'], air: [170, 70, 220], bgm: 'nox1' } };
const MW = 760, MH = 510; for (const k in MAPS) for (const q of MAPS[k].at) q[1] += 26;
export function makeMap(C) {
  const { Input: I, sfx, view, txt, box } = C, S = { w: 1, k: 1, seg: null, route: [], x: 0, y: 0, cx: 0, cy: 0, mode: 'walk', t: 0, near: null, open: null, sel: 1, rx: 0, ry: 0, hot: null, parts: [] };
  const p = { x: 0, y: 0, w: 12, h: 14, face: 1, sqx: 1, sqy: 1, anim: 0, on: true, vx: 0, vy: 0, state: 'normal', ability: null, mouth: [] }; let hop = 0;
  const slotOf = id => +id[2], idAt = k => k >= 1 && k <= 9 ? `${S.w}-${k}` : k === 10 ? 'duel' : 'rocket';
  const isOpen = id => id === 'rocket' || (id === 'duel' ? C.beaten() : C.stage(id).open), lastOpen = w => { let k = 0; while (k < 9 && C.stage(`${w}-${k + 1}`).open) k++; return k; };
  const kinds = k => { const id = idAt(k); return id === 'rocket' ? LAND[`${S.w}-1`] : id === 'duel' ? LAND[`${S.w}-9`] : LAND[id]; };

  /* ---------- 땅 굽기: 자리마다 제 색을 띤 둥근 땅 ---------- */
  const BAKE = new Map();
  function planet(w) {
    let c = BAKE.get(w); if (c) return c; const Q = Math.round((R + PAD) / RPX), D = new Dots(Q * 2, Q * 2), rr = R / RPX, hole = w === 4;
    const TH = [...Array(N)].map((_, k) => { const id = `${w}-${clamp(k || 1, 1, 9)}`, n = C.theme(id), q = SOIL[id] || C.themes[n], th = { ...q, pebbleKey: 'map' + id, pebbleLit: q.stone || '#' + [1, 3, 5].map(i => Math.min(255, parseInt(q.dirt.slice(i, i + 2), 16) + 38).toString(16).padStart(2, '0')).join('') }, t = groundTex(n, th); return { t, g: [M(th.grassHi, '#ffffff', .1), col(th.grassHi), col(th.grass), col(th.grassDk)], d: [col(th.dirt), M(th.dirt, th.dirtDk, .5), col(th.dirtDk), M(th.dirtDk, '#0a0820', .45), M(th.dirtDk, '#0a0820', .7)] }; });
    const HOT = ['#fff0b0', '#ffb050', '#e8508a', '#8a34b8', '#3a1670', '#12062a', '#020006'].map(col), mix = (a, k) => (255 << 24 | Math.round((a >> 16 & 255) * k) << 16 | Math.round((a >> 8 & 255) * k) << 8 | Math.round((a & 255) * k)) >>> 0;
    for (let y = 0; y < Q * 2; y++) for (let x = 0; x < Q * 2; x++) {
      const X = x - Q + .5, Y = y - Q + .5, q = Math.hypot(X, Y); if (q > rr + 8) continue; const a = mod(Math.atan2(X, -Y), TAU), arc = a * rr, n = noise(arc, q, 26, w * 7), n2 = noise(arc, q, 7, w * 7 + 3), d = rr - q + (n2 - .5) * 3; if (d < 0) continue;
      if (hole) { const edge = 74 + n * 34 + n2 * 12; if (d > edge) { const e = (d - edge * .2 - 70) / 190 + (dith(x, y) - .5) * .08 + (n - .5) * .16; D.set(x, y, HOT[clamp(Math.floor(e * 7), 0, 6)]); continue; } if (d > edge - 4) { D.set(x, y, 0xff2a1030); continue; } }
      const f = a / STEP + (n - .5) * .22 + (dith(x, y) - .5) * .05, k = mod(Math.round(f), N), T = TH[k], gh = 11 + n2 * 9;
      if (d < 2) D.set(x, y, T.g[0]); else if (d < 5 + n2 * 3) D.set(x, y, T.g[1]); else if (d < gh) D.set(x, y, T.g[2]); else if (d < gh + 4) D.set(x, y, T.g[3]);
      else if (d < gh + 8) D.set(x, y, T.d[2]); else { const dk = clamp(1.02 - (d - 20) / 460 + (dith(x, y) - .5) * .07, .34, 1); if (T.t) D.set(x, y, mix(T.t.d[mod(Math.round(d), T.t.h) * T.t.w + mod(Math.round(arc), T.t.w)], Math.round(dk * 9) / 9)); else D.set(x, y, T.d[clamp(Math.floor((d - 20) / 90 + n * 1.6), 0, 4)]); }
    }
    c = D.done(); BAKE.set(w, c); return c;
  }

  /** 우주에서 본 둥근 행성: 아홉 땅이 섞인 얼룩 */
  const GB = new Map(), GR = 76;
  function globe(w) {
    let c = GB.get(w); if (c) return c; const D = new Dots(GR * 2, GR * 2), pts = [...Array(9)].map((_, i) => { const a = i * 2.4 + w, q = Math.sqrt((i + .5) / 9) * GR * .95, o = SOIL[`${w}-${i + 1}`] || C.themes[C.theme(`${w}-${i + 1}`)]; return [Math.cos(a) * q, Math.sin(a) * q, [o.grassHi, o.grass, o.grassDk, o.dirtDk]]; });
    for (let y = 0; y < GR * 2; y++) for (let x = 0; x < GR * 2; x++) { const X = x - GR + .5, Y = y - GR + .5, q = Math.hypot(X, Y); if (q > GR) continue; const nx = (noise(x, y, 16, w) - .5) * 26, ny = (noise(x, y, 16, w + 40) - .5) * 26; let b = null, bd = 1e9; for (const t of pts) { const d = Math.hypot(X + nx - t[0], Y + ny - t[1]); if (d < bd) { bd = d; b = t; } }
      const sh = (X * .55 + Y * .75) / GR + (q / GR) ** 4 * .5 + (dith(x, y) - .5) * .22 + (noise(x, y, 7, w + 9) - .5) * .5, k = sh < -.42 ? 0 : sh < .3 ? 1 : sh < .82 ? 2 : 3; D.set(x, y, k === 0 ? M(b[2][1], b[2][0], .6) : k === 3 ? M(b[2][2], b[2][3], .7) : col(b[2][k])); }
    c = D.done(); GB.set(w, c); return c;
  }

  /* ---------- 그리기 ---------- */
  const put = (g, n, x, y, o = {}) => { const F = artFrames(n), im = spr(n, 1, o.hz || null, F > 1 ? Math.floor(S.t / 9) % F : 0); if (!im) return; const w = (im.lw || im.width) * RPX * (o.z || 1), h = (im.lh || im.height) * RPX * (o.z || 1); if (im.lw) { g.save(); g.translate(x, o.flip ? y : y - h); if (o.flip) g.scale(1, -1); fine(g, im, -w / 2, 0, w, h); g.restore(); return; } if (o.flip) { g.save(); g.translate(x, y - h / 2); g.scale(1, -1); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); } else g.drawImage(im, x - w / 2, y - h, w, h); };
  const DIM = ['#1a2348', .74];
  function sky(g, vw, vh, w, cy) {
    const L = LOOK[w], G = g.createLinearGradient(0, 0, 0, vh); G.addColorStop(0, L.sky[0]); G.addColorStop(1, L.sky[1]); g.fillStyle = G; g.fillRect(0, 0, vw, vh);
    for (let i = 0; i < 90; i++) { const x = mod(H2(i, 5) * 720 - S.s * 14, 720) - 60, y = H2(i, 6) * vh * .8, b = H2(i, 7); if (x > vw) continue; g.globalAlpha = .35 + .6 * Math.abs(Math.sin(S.t * .02 + i)) * b; g.fillStyle = b > .8 ? '#ffe9a8' : '#ffffff'; const z = b > .9 ? 1.5 : 1; g.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, z, z); } g.globalAlpha = 1;
    if (cy) for (const [r, a] of [[120, .1], [92, .13], [64, .16], [36, .2]]) { g.fillStyle = `rgba(${L.air},${a})`; g.beginPath(); g.arc(vw / 2, cy, R + r, 0, TAU); g.fill(); }
  }
  /** 땅 위 물건들: rot 만큼 돌린 행성. full 이면 한 바퀴 다 그린다 */
  function things(g, w, rot, full) {
    const keep = S.w; S.w = w; const lim = full ? 9 : 1.15, near = a => { const d = mod(a - rot + Math.PI, TAU) - Math.PI; return Math.abs(d) < lim; }, on = (a, f) => { g.save(); g.rotate(a - rot); g.translate(0, -R); f(); g.restore(); };
    for (let k = 0; k < N; k++) { const id = idAt(k), L = kinds(k), ok = isOpen(id) && !(S.open && w === keep && k > S.open.from && S.open.t < 64), hz = ok ? null : DIM;
      if (L) L[1].split(' ').forEach((n, i) => { const a = (k + [-.42, -.3, .31, .43][i]) * STEP; if ((id === 'rocket' && i === 1) || !near(a)) return; on(a, () => put(g, n, 0, 3, { hz })); });
      const a = k * STEP; if (!near(a)) continue;
      on(a, () => { if (id === 'rocket') { put(g, 'spaceport_base', -46, 4); if (S.mode !== 'fly') put(g, 'rocket.i96', 0, 3); } else if (id === 'duel') put(g, 'colosseum_arena', 0, 8, { hz }); else { const o = L[2] || {}; put(g, L[0], 0, 4 - (o.up || 0) + (o.up > 0 ? Math.sin(S.t * .04 + k) * 2 : 0), { hz, flip: o.flip }); } });
      if (id[1] === '-' && ok && C.friend(id) >= 0 && near(a + .2 * STEP)) on(a + .3 * STEP, () => { const d = Math.abs(mod(S.s - k - .3 + N / 2, N) - N / 2); C.drawFriend(g, C.friend(id), 0, 1 - (d < .3 && !full ? Math.abs(Math.sin(S.t * .16)) * 7 : 0), .62, S.t); }); }
    S.w = keep;
  }
  function planetAt(g, w, x, y, rot, z, full) { g.save(); g.translate(x, y); g.scale(z, z); g.imageSmoothingEnabled = z < .9; things(g, w, rot, full); if (full && w !== 4) { g.drawImage(globe(w), -R - 1, -R - 1, R * 2 + 2, R * 2 + 2); } else { g.save(); g.rotate(-rot); const c = planet(w); g.drawImage(c, -c.width / 2 * RPX, -c.height / 2 * RPX, c.width * RPX, c.height * RPX); g.restore(); }
    if (w === 2) { g.fillStyle = 'rgba(60,150,235,.2)'; g.strokeStyle = 'rgba(200,240,255,.75)'; g.lineWidth = full ? 6 : 1.5; g.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 180 * TAU, r = R + 88 + Math.sin(a * 36 + S.t * .05) * 1.6; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); g.stroke(); }
    g.imageSmoothingEnabled = true; g.restore(); }
  /* ---------- 내려다본 지도 ---------- */
  const next = k => (k + 1) % N, WAY = new Map();
  /** 길 하나를 잘게 나눈 점들 (살짝 굽는다) */
  function way(w, e) { const id = w * 20 + e; let L = WAY.get(id); if (L) return L; const A = MAPS[w].at, [ax, ay] = A[e], [bx, by] = A[next(e)], D = Math.hypot(bx - ax, by - ay), b = ((e % 2 ? 1 : -1) * ((MAPS[w].flip || []).includes(e) ? -1 : 1)) * D * .085, nx = -(by - ay) / D * b, ny = (bx - ax) / D * b, P = []; let len = 0; for (let i = 0; i <= 40; i++) { const t = i / 40, q = Math.sin(t * Math.PI * 2) * .75, x = ax + (bx - ax) * t + nx * q, y = ay + (by - ay) * t + ny * q; if (i) len += Math.hypot(x - P[i - 1][0], y - P[i - 1][1]); P.push([x, y, len]); } P.len = len; WAY.set(id, P); return P; }
  const along = (w, e, u) => { const L = way(w, e); let i = 1; while (i < L.length - 1 && L[i][2] < u) i++; const a = L[i - 1], b = L[i], f = clamp((u - a[2]) / (b[2] - a[2]), 0, 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  /** e 번째 길이 열렸나: 다음 스테이지가 열려야, 아홉째를 깨야 로켓까지 돌아가는 길이 열린다 */
  const roadOpen = e => { if (S.open && S.open.es.includes(e)) return false; return e < 9 ? C.stage(`${S.w}-${e + 1}`).open : C.stage(`${S.w}-9`).clear; };
  const shown = k => isOpen(idAt(k)) && !(S.open && S.open.t < 64 && S.open.es.some(e => next(e) === k && k));
  const TERR = new Map();
  /** 땅과 바다를 점으로 굽는다: 길 둘레로 섬이 생기고, 가까운 스테이지의 색을 띤다 */
  function terrain(w) {
    let T = TERR.get(w); if (T) return T; if (TERR.size > 1) TERR.delete(TERR.keys().next().value); const m = MAPS[w], W = MW / RPX, H = MH / RPX, D = new Dots(W, H), G = 5, gw = Math.ceil(W / G) + 2, gh = Math.ceil(H / G) + 2, F = new Float32Array(gw * gh), RD = new Float32Array(gw * gh), pts = [], rd = [];
    for (let e = 0; e < N; e++) way(w, e).forEach((q, i) => { rd.push(q); if (!m.bridge.includes(e) || i < 11 || i > 29) pts.push([q[0], q[1], 0]); }); for (const [x, y] of m.at) pts.push([x, y - 10, 22]);
    for (let i = 0; i < 26; i++) { const x = 20 + H2(i, w * 9 + 1) * (MW - 40), y = 20 + H2(i, w * 9 + 2) * (MH - 40); if (!rd.some(q => Math.hypot(q[0] - x, q[1] - y) < 74)) pts.push([x, y, -m.grow + 13 + H2(i, w * 9 + 3) * 14]); }
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const x = i * G * RPX, y = j * G * RPX; let b = 1e9; for (const q of pts) { const d = Math.hypot(q[0] - x, (q[1] - y) * 1.12) - q[2]; if (d < b) b = d; } F[j * gw + i] = b; b = 1e9; for (const q of rd) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < b) b = d; } RD[j * gw + i] = Math.sqrt(b); }
    const at = (A, x, y) => { const X = x / G, Y = y / G, i = X | 0, j = Y | 0, f = X - i, h = Y - j, o = j * gw + i; return (A[o] * (1 - f) + A[o + 1] * f) * (1 - h) + (A[o + gw] * (1 - f) + A[o + gw + 1] * f) * h; };
    const P = [...Array(N)].map((_, k) => { const id = `${w}-${clamp(k || 1, 1, 9)}`, q = SOIL[id] || C.themes[C.theme(id)]; return { x: m.at[k][0], y: m.at[k][1] - 12, g: [M(q.grassHi, '#ffffff', .25), M(q.grassHi, q.grass, .5), col(q.grass), M(q.grass, q.grassDk, .45), M(q.grass, q.grassDk, .8)], c: [col(q.grassDk), M(q.dirt, '#ffffff', .12), col(q.dirt), M(q.dirt, q.dirtDk, .5), col(q.dirtDk), M(q.dirtDk, '#0a0820', .5)] }; });
    const sea = m.sea.map(col), SH = [M(m.sea[1], m.sea[2], .5), M(m.sea[0], '#000010', .45)], cl = w === 4 ? 26 : 15, last = new Int16Array(W).fill(-999), who = new Uint8Array(W), mask = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = noise(x, y, 34, w * 5), n2 = noise(x, y, 9, w * 5 + 2), v = at(F, x, y) - m.grow - (n - .5) * 34 - (n2 - .5) * 7, dt = dith(x, y);
      if (v < 0) {
        let k = 0, b = 1e9; const X = x * RPX + (n - .5) * 46 + (n2 - .5) * 12, Y = y * RPX + (n2 - .5) * 22; for (let i = 0; i < N; i++) { const d = (P[i].x - X) ** 2 + (P[i].y - Y) ** 2; if (d < b) { b = d; k = i; } }
        const n3 = noise(x, y, 5, w * 5 + 4), t = n * .75 + n3 * .32 + (dt - .5) * .16; mask[y * W + x] = k + 1; const edge = y - last[x] > 1; D.set(x, y, edge || v > -1.2 ? P[k].g[0] : v > -3 ? P[k].g[1] : t < .36 ? P[k].g[3] : t < .68 ? P[k].g[2] : P[k].g[n3 > .72 ? 1 : 2]); if (n3 > .86 && dt > .8) D.set(x, y, P[k].g[4]); last[x] = y; who[x] = k; continue; }
      const c = y - last[x], ch = cl * (.75 + n2 * .5); if (c <= ch) { const q = P[who[x]].c, e = c / ch + (n2 - .5) * .35; D.set(x, y, c < 2 ? q[0] : q[clamp(1 + Math.floor(e * 4.6 + (dt - .5) * .5), 1, 5)]); continue; }
      const f = v - Math.max(0, 7 - (c - ch) * .5); if (w === 4) { D.set(x, y, c < ch + 10 ? SH[1] : n > .66 + (dt - .5) * .1 ? sea[2] : n > .45 + (dt - .5) * .1 ? sea[1] : sea[0]); if (H2(x, y + 7) > .9988) D.set(x, y, 0xffffffff); continue; }
      const cr = Math.abs(noise(x, y * 1.7, 19, w * 5 + 6) - .5); D.set(x, y, c < ch + 3 || v < 1.6 ? sea[3] : v < 9 + n2 * 5 ? sea[2] : v < 24 + n * 14 + (dt - .5) * 5 ? SH[0] : w !== 3 && cr < .012 ? sea[2] : n > .52 + (dt - .5) * .12 ? sea[1] : sea[0]);
    }
    const land = (x, y) => mask[(y / RPX | 0) * W + (x / RPX | 0)] || 0, things = [];
    for (let j = 0; j < 28; j++) for (let i = 0; i < 40; i++) { const x = (i + .5 + (H2(i, j + w * 50) - .5) * .8) * 19, y = (j + .5 + (H2(i, j + w * 50 + 9) - .5) * .8) * 18.5; if (H2(i, j + w * 50 + 20) > .66 || x > MW - 8 || y > MH - 8 || y < 14) continue; const k = land(x, y); if (!k || land(x - 7, y) !== k || land(x + 7, y) !== k || !land(x, y + 4) || at(RD, x / RPX, y / RPX) < 15 || at(RD, x / RPX, (y - 12) / RPX) < 12) continue; if (m.at.some(([a, b]) => Math.abs(a - x) < 44 && y > b - 58 && y < b + 26 || Math.abs(a - x) < 32 && y >= b && y < b + 58)) continue; const L = LAND[`${w}-${clamp(k - 1 || 1, 1, 9)}`][1].split(' '); things.push({ x, y, k: k - 1, n: small(L[Math.floor(H2(i, j + w * 50 + 30) * L.length)]) }); }
    // 길: 땅 위는 흙길, 물 위는 나무다리
    const roads = [...Array(N)].map((_, e) => { const L = way(w, e), x0 = Math.floor(Math.min(...L.map(q => q[0])) - 12), y0 = Math.floor(Math.min(...L.map(q => q[1])) - 12), rw = Math.ceil(Math.max(...L.map(q => q[0])) + 12 - x0) / RPX, rh = Math.ceil(Math.max(...L.map(q => q[1])) + 14 - y0) / RPX, Q = new Dots(rw, rh), th = SOIL[`${w}-${clamp(e || 1, 1, 9)}`] || C.themes[C.theme(`${w}-${clamp(e || 1, 1, 9)}`)], c = [col('#fff2c4'), col('#f2dc9a'), M(th.dirtDk, '#1a1020', .35)], wd = ['#d8a060', '#b87c40', '#7a4a24', '#3a2014'].map(col);
      for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) { const X = x0 + x * RPX, Y = y0 + y * RPX; let b = 1e9, bi = 0; for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], [bx, by] = L[i], q = (bx - ax) ** 2 + (by - ay) ** 2, t = clamp(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / q, 0, 1), d = (X - ax - (bx - ax) * t) ** 2 + (Y - ay - (by - ay) * t) ** 2; if (d < b) { b = d; bi = L[i - 1][2] + t * Math.sqrt(q); } } const d = Math.sqrt(b), dry = land(X, Y) && land(X, Y - 3) && land(X, Y + 3); if (dry) { const n = noise(X * 2, Y * 2, 6, 5) * 1.6; if (d < 4.6 + n * .6) Q.set(x, y, noise(X * 2, Y * 2, 4, 8) > .62 ? c[1] : c[0]); else if (d < 6 + n * .6) Q.set(x, y, c[2]); } else if (d < 8) Q.set(x, y, d > 7 ? wd[3] : d > 5.8 ? wd[2] : mod(bi, 5) < 1 ? wd[2] : mod(Math.floor(bi / 5), 2) ? wd[0] : wd[1]); }
      return { c: Q.done(), x: x0, y: y0 }; });
    T = { c: D.done(), things, roads }; TERR.set(w, T); return T;
  }
  /** 매끈한 길: 굵은 선 위에 밝은 길, 다리는 널빤지 */
  function road(g, L, br) {
    const line = (c, z, a = 0, b = L.length - 1, dy = 0) => { g.strokeStyle = c; g.lineWidth = z; g.beginPath(); for (let i = a; i <= b; i++) g.lineTo(L[i][0], L[i][1] + dy); g.stroke(); }; g.lineCap = g.lineJoin = 'round';
    line('rgba(20,12,40,.28)', 15, 0, L.length - 1, 2.5); line('#3a2430', 13.5); line('#e2bd7c', 11); line('#f7e3ae', 8.6, 0, L.length - 1, -.7);
    for (let i = 2; i < L.length - 2; i += 3) { g.fillStyle = 'rgba(190,140,80,.5)'; g.beginPath(); g.ellipse(L[i][0] + (i % 2 ? 2 : -2), L[i][1] + (i % 4 - 1.5) * .9, 1.3, .8, 0, 0, TAU); g.fill(); }
    if (br) { const n = L.length - 1, a = Math.round(n * .33), b = Math.round(n * .67); let d = 9; g.lineCap = 'butt'; line('#3a2010', 16, a, b); line('#6a3c1c', 13.6, a, b); for (let i = a; i < b; i++) { const [x0, y0] = L[i], [x1, y1] = L[i + 1], s = Math.hypot(x1 - x0, y1 - y0), r = Math.atan2(y1 - y0, x1 - x0); for (let u = 0; u < s; u += .5) if ((d += .5) >= 5) { d = 0; g.save(); g.translate(x0 + (x1 - x0) * u / s, y0 + (y1 - y0) * u / s); g.rotate(r); g.fillStyle = '#3a2010'; g.fillRect(-2.4, -8, 4.8, 16); g.fillStyle = '#c98a4a'; g.fillRect(-1.8, -7.2, 3.6, 14.4); g.fillStyle = '#eab878'; g.fillRect(-1.8, -7.2, 1.2, 14.4); g.restore(); } } }
  }
  function walkView(g, vw, vh) {
    const w = S.w, T = terrain(w), m = MAPS[w], X0 = Math.round(S.cx * 2) / 2, Y0 = Math.round(S.cy * 2) / 2; g.fillStyle = m.sea[0]; g.fillRect(0, 0, vw, vh); g.save(); g.translate(-X0, -Y0); const PM = backdrop('map' + w); g.imageSmoothingEnabled = !!PM; g.imageSmoothingQuality = 'high'; g.drawImage(PM || T.c, 0, 0, MW, MH);
    const vis = (x, y, r = 50) => x > X0 - r && x < X0 + vw + r && y > Y0 - 12 && y < Y0 + vh + r * 1.4;
    if (w === 4) { const [x, y] = m.at[9]; for (let i = 0; i < 40; i++) { const a = i * 2.4 + S.t * .012, r = 52 + mod(i * 17 - S.t * .16, 90); g.globalAlpha = clamp((r - 50) / 20, 0, 1) * .7; g.fillStyle = i % 3 ? '#b45ae0' : '#ffb070'; g.fillRect(x + Math.cos(a) * r, y - 20 + Math.sin(a) * r * .55, 2, 1.5); } g.globalAlpha = 1; }
    else for (let i = 0; i < 46; i++) { const x = H2(i, 71) * MW, y = H2(i, 72) * MH, f = Math.sin(S.t * .03 + i * 2.1); if (f < .3 || !vis(x, y)) continue; const p1 = T.sea || (T.sea = {}), k = i; if (p1[k] === undefined) p1[k] = !T.things.some(q => Math.hypot(q.x - x, q.y - y) < 26) && !m.at.some(([a, b]) => Math.hypot(a - x, b - y) < 80); if (!p1[k]) continue; g.globalAlpha = (f - .3) * .8; g.fillStyle = m.sea[3]; g.fillRect(x, y, 7, 1); g.fillRect(x + 2, y + 2, 4, .5); } g.globalAlpha = 1;
    for (let e = 0; e < N; e++) { const q = T.roads[e], op = S.open && S.open.es.includes(e), full = roadOpen(e); if (full || op) { g.save(); if (op) { const [ax, ay] = m.at[e], r = clamp((S.open.t - 8) / 50, 0, 1) * (way(w, e).len + 12); g.beginPath(); g.arc(ax, ay, Math.max(.1, r), 0, TAU); g.clip(); } if (PM) road(g, way(w, e), (m.bridge || []).includes(e)); else g.drawImage(q.c, q.x, q.y, q.c.width * RPX, q.c.height * RPX); g.restore(); }
      if (!full) { const L = way(w, e); g.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 3; i < 38; i += 3) g.fillRect(L[i][0] - 1, L[i][1] - .5, 2.5, 1.5); } }
    const Z = []; for (const q of T.things) if (vis(q.x, q.y)) Z.push([q.y, () => put(g, q.n, q.x, q.y + 2, { hz: shown(q.k) ? null : DIM })]);
    m.at.forEach(([x, y], k) => { if (!vis(x, y, 70)) return; const id = idAt(k), st = id[1] === '-', ok = shown(k), hz = ok ? null : DIM, q = st ? C.stage(id) : null, here = S.near === id, c = !ok ? '#59627e' : !st ? '#7ad0ff' : q.run ? '#8ff0ff' : q.clear ? '#ffcc33' : '#ff6a5a';
      Z.push([y - 9, () => { g.fillStyle = 'rgba(10,10,30,.25)'; g.beginPath(); g.ellipse(x, y - 9, 26, 6, 0, 0, TAU); g.fill(); if (id === 'rocket') { put(g, 'spaceport_base.i80', x - 10, y - 8); if (S.mode !== 'fly') put(g, 'rocket.i44', x + 13, y - 9, { z: 1.4 }); } else if (id === 'duel') put(g, 'colosseum_arena.i80', x, y - 7, { hz }); else { const L = LAND[id], o = L[2] || {}; put(g, big(L[0]), x, y - 8 - (o.up > 0 ? 6 + Math.sin(S.t * .04 + k) * 2 : 0), { hz, flip: o.flip }); } }]);
      if (st && ok && C.friend(id) >= 0) Z.push([y - 4, () => C.drawFriend(g, C.friend(id), x + 33, y - 3 - (here ? Math.abs(Math.sin(S.t * .16)) * 6 : 0), .4, S.t)]);
      const b = here ? 1.1 + .05 * Math.sin(S.t * .15) : 1; g.save(); g.translate(x, y); g.scale(b, b); g.fillStyle = '#1a1430'; g.beginPath(); g.ellipse(0, 2, 13, 8.4, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, 12.4, 7.6, 0, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 9.8, 5.7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-3, -2, 4, 1.4, 0, 0, TAU); g.fill(); g.restore();
      Z.push([900, () => { box(x - 17, y + 10, 34, 13, 5, ok ? 'rgba(18,22,48,.88)' : 'rgba(18,22,48,.6)', c); txt(st ? id : id === 'rocket' ? '로켓' : '결투장', x, y + 17, st ? 9.5 : 8.5, ok ? '#ffffff' : '#a0a8c0'); if (ok && st && q.clear) txt(q.stars, x, y + 29, 8, '#ffd23a'); if (!ok) put(g, 'padlock.i26', x, y + 3); else if (st && !q.clear && !here && S.arrow !== id) txt('!', x, y - 62 - Math.abs(Math.sin(S.t * .08)) * 6, 20, '#ff6a5a'); }]); });
    if (S.mode !== 'fly') { const k = S.mode === 'enter' ? clamp(1 - (S.et - 10) / 14, 0, 1) : 1; Z.push([S.y + 2, () => { if (k <= 0) return; g.fillStyle = 'rgba(10,8,30,.35)'; g.beginPath(); g.ellipse(S.x, S.y + 1, 8 * k, 3 * k, 0, 0, TAU); g.fill(); p.x = S.x - 6; p.y = S.y + 1 - 14 - hop; C.drawHero(p, 1.15 * k); }]); }
    else { const u = S.et, y = m.at[0][1] - 9 - (u < 24 ? Math.random() * 1.6 : ((u - 24) ** 2) * .16), x = m.at[0][0] + 13; Z.push([999, () => { for (let i = 0; i < 5; i++) { g.fillStyle = ['#fff2b0', '#ffb040', '#ff6a3a'][i % 3]; const z = 7 - i * 1.1; g.fillRect(x - z / 2 + Math.sin(u + i) * 1.5, y + i * 5 - 3, z, 6); } put(g, 'rocket.i44', x, y, { z: 1.4 }); }]); }
    Z.sort((a, b) => a[0] - b[0]); for (const q of Z) q[1]();
    for (const q of S.parts) { g.globalAlpha = Math.min(1, q.l / 14); g.fillStyle = q.c; g.fillRect(q.x - q.z / 2, q.y - q.z / 2, q.z, q.z); } g.globalAlpha = 1;
    if (w === 2) for (let i = 0; i < 26; i++) { const x = H2(i, 31) * MW, y = mod(H2(i, 33) * MH - S.t * (.2 + H2(i, 32) * .3), MH); g.strokeStyle = 'rgba(220,245,255,.6)'; g.lineWidth = .8; g.beginPath(); g.arc(x + Math.sin(S.t * .04 + i) * 3, y, 1.2 + H2(i, 34) * 2, 0, TAU); g.stroke(); }
    else if (w === 1) for (let i = 0; i < 4; i++) { const x = mod(H2(i, 41) * 900 + S.t * (.12 + i * .03), MW + 120) - 60, y = 60 + i * 105; g.globalAlpha = .2; g.fillStyle = '#0a2040'; g.beginPath(); g.ellipse(x + 8, y + 46, 30, 7, 0, 0, TAU); g.fill(); g.globalAlpha = .82; put(g, 'cloud.i40', x, y, { z: 1.7 }); g.globalAlpha = 1; }
    g.restore(); g.imageSmoothingEnabled = true;
    // 알림판
    const key = I.device === 'keyboard' ? 'Space' : 'A', W1 = WORLDS[w - 1]; S.card = null; box(8, 8, 104, 34, 9, 'rgba(12,18,40,.78)', 'rgba(255,255,255,.55)'); txt(`${W1[0]} ${W1[1]}`, 16, 18.5, w === 4 ? 9.5 : 11.5, '#ffffff', 'left'); txt(`깬 곳 ${C.cleared(w)} / 9`, 16, 32.5, 9, '#ffd23a', 'left');
    const cw = 212, X = vw / 2 - cw / 2, Y = vh - 58;
    if (S.near && S.mode === 'walk' && !S.open && !S.hint) { const id = S.near, st = id[1] === '-', q = st ? C.stage(id) : null, ok = isOpen(id), a = st ? `${id}  ${q.name}` : id === 'rocket' ? '로켓' : '결투장', b = !ok ? '마왕을 물리치면 열려요' : st ? q.run ? `하던 곳: ${q.run}` : q.clear ? q.stars + (q.best ? `   최고 ${q.best}` : '') : '새 스테이지!' : id === 'rocket' ? '다른 행성으로 날아가요' : '이 행성의 보스 아홉과 이어서 싸워요';
      box(X, Y, cw, 50, 10, 'rgba(12,18,40,.88)', '#ffffff'); txt(a, vw / 2, Y + 13, 13, '#ffffff'); txt(b, vw / 2, Y + 27.5, 9.5, ok ? '#ffe27a' : '#a8b4cc'); if (ok) txt(`${key}: ${st ? '들어가기' : id === 'rocket' ? '타기' : '도전하기'}`, vw / 2, Y + 41, 10, S.t % 50 < 34 ? '#8ff0ff' : '#4ab0d0'); S.card = [X, Y, cw, 50]; }
    else if (S.hint && !S.open) { box(X - 14, Y + 14, cw + 28, 28, 10, 'rgba(12,18,40,.88)', '#ffe27a'); txt(S.hint, vw / 2, Y + 28, 10.5, '#ffe27a'); }
    if (S.arrow && !S.open) { const [tx, ty] = m.at[S.arrow === 'rocket' ? 0 : S.arrow === 'duel' ? 10 : +S.arrow[2]], y = ty - 58 - Math.abs(Math.sin(S.t * .1)) * 8; const sx = clamp(tx - X0, 26, vw - 26), sy = clamp(y - Y0, 62, vh - 74); txt('▼', sx, sy, 20, '#ffe27a'); }
  }
  /* ---------- 우주: 로켓으로 행성 고르기 ---------- */
  const spot = (k, vw, vh) => { const u = Math.min(130, vw * .235); return [vw / 2 + (k - 2.5) * u, vh * (k % 2 ? .45 : .58)]; };
  function spaceView(g, vw, vh) {
    sky(g, vw, vh, 4, 0); for (const [x, y, r, c] of [[.2, .25, 120, '90,60,190'], [.75, .75, 150, '30,90,190'], [.55, .3, 90, '190,60,140']]) { const G = g.createRadialGradient(vw * x, vh * y, 0, vw * x, vh * y, r); G.addColorStop(0, `rgba(${c},.28)`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.fillRect(0, 0, vw, vh); }
    g.setLineDash([2, 6]); g.strokeStyle = 'rgba(255,240,180,.55)'; g.lineWidth = 1.6; g.beginPath(); for (let k = 1; k <= 4; k++) g.lineTo(...spot(k, vw, vh)); g.stroke(); g.setLineDash([]);
    for (let k = 1; k <= 4; k++) { const [x, y] = spot(k, vw, vh), ok = C.stage(`${k}-1`).open, on = S.sel === k, z = (vw < 430 ? .11 : .155) * (on ? 1.12 : 1); g.save(); if (!ok) g.globalAlpha = .3; g.fillStyle = `rgba(${LOOK[k].air},.22)`; g.beginPath(); g.arc(x, y, (R + 60) * z, 0, TAU); g.fill(); planetAt(g, k, x, y, S.t * .003 * (k % 2 ? 1 : -1), z, true); g.restore();
      const Y = y + (R + 96) * z + 4; txt(`${k}세계 ${WORLDS[k - 1][1]}`, x, Y, on ? 12 : 10, ok ? '#ffffff' : '#8a94b0'); txt(ok ? `${C.cleared(k)} / 9` : '잠김', x, Y + 13, 9, ok ? '#ffd23a' : '#8a94b0'); }
    const y = S.ry + Math.sin(S.t * .06) * 2; g.save(); g.translate(S.rx, y); g.rotate(clamp(S.rv * .06, -.9, .9)); for (let i = 0; i < 3; i++) { g.fillStyle = ['#fff2b0', '#ffb040', '#ff6a3a'][i]; const z = 5 - i * 1.4; g.fillRect(-z / 2, 1 + i * 3 + (S.t >> 2) % 2, z, 4); } put(g, 'rocket.i44', 0, 2); g.restore();
    const key = I.device === 'keyboard' ? 'Space' : 'A'; txt('어느 행성으로 갈까요?', vw / 2, 24, 17, '#ffcc33'); txt(I.device === 'touch' ? '행성을 누르면 날아가요. 한 번 더 누르면 내려요' : `◀ ▶ 날아가기 · ${key} 내리기`, vw / 2, vh - 14, 9.5, '#e8fbff');
  }

  /* ---------- 움직임 ---------- */
  const spark = (x, y, n, cs, v = 2.4) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, k = v * (.4 + Math.random()); S.parts.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - 1, l: 24 + Math.random() * 20, z: 2 + Math.random() * 2.5, c: cs[i % cs.length] }); } };
  const seen = () => C.data.mapSeen || (C.data.mapSeen = {});
  const kOf = at => at === 'duel' ? 10 : at === 'rocket' ? 0 : slotOf(at), stand = () => { const [x, y] = MAPS[S.w].at[S.k]; S.x = x; S.y = y; S.near = idAt(S.k); };
  function camera(vw, vh, k = .12) { let x = S.x, y = S.y - 12; if (S.open) { const [a, b] = MAPS[S.w].at[next(S.open.es[0])]; x = (x + a) / 2; y = (y + b) / 2 - 12; } const fit = (v, size, max) => size >= max ? (max - size) / 2 : clamp(v - size / 2, 0, max - size); S.cx += (fit(x, vw, MW) - S.cx) * k; S.cy += (fit(y + 10, vh, MH) - S.cy) * k; }
  /** 지도로: at = 스테이지 이름 · 'duel' · 'rocket'. from: 방금 깬 스테이지 */
  function go(at, w, from) {
    S.w = w || +at[0]; Object.assign(S, { k: kOf(at), seg: null, route: [], mode: 'walk', near: null, open: null, parts: [], hint: '', arrow: '', et: 0, wait: 0 }); hop = 0; p.vx = p.vy = 0; p.on = true; p.state = 'normal'; p.face = 1; stand(); C.play(LOOK[S.w].bgm);
    const D = seen(), nx = from && from[2] !== '9' ? `${from[0]}-${+from[2] + 1}` : '';
    if (nx && C.stage(nx).open && !D[nx]) S.open = { es: [slotOf(from)], t: 0 }; else if (from && from[2] === '9' && !D[from + 'end']) { S.open = { es: [9, 10], t: 0 }; D[from + 'end'] = 1; if (S.w < 4) { S.hint = `로켓을 타고 ${S.w + 1}세계 ${WORLDS[S.w][1]}에 갈 수 있어요!`; S.arrow = 'rocket'; } else { S.hint = '결투장이 열렸어요!'; S.arrow = 'duel'; } }
    for (let j = 1; j <= 9; j++) if (C.stage(`${S.w}-${j}`).open) D[`${S.w}-${j}`] = 1; C.save(); S.fresh = true;
  }
  function enter() {
    const id = S.near; if (!id || S.mode !== 'walk') return; S.route = []; if (!isOpen(id)) { sfx.no(); return; } if (id === 'rocket') { S.mode = 'fly'; S.et = 0; S.hint = S.arrow = ''; sfx.launch(); return; }
    if (id !== 'duel' && C.stage(id).run) return C.ask(id); dive(id === 'duel' ? () => C.startRush(S.w) : () => C.start(id));
  }
  function dive(f) { S.mode = 'enter'; S.et = 0; S.go = f; sfx.enter(); }
  function toSpace() { S.mode = 'space'; S.sel = S.w; const [x, y] = spot(S.w, view.vw, view.vh); S.rx = x; S.ry = y - 54; S.rv = 0; C.play('title'); }
  function land(k) { if (!C.stage(`${k}-1`).open) { sfx.no(); C.toast(`${k - 1}세계를 먼저 깨야 갈 수 있어요`); return; } sfx.enter(); C.fade(() => { const first = !seen()[`${k}-1`]; go('rocket', k); if (first || !C.cleared(k)) { S.hint = `${WORLDS[k - 1][1]}에 도착했어요!`; S.arrow = `${k}-1`; } }); }
  function update(tap) {
    S.t++; for (const q of S.parts) { q.x += q.vx; q.y += q.vy; q.vy += .1; q.l--; } S.parts = S.parts.filter(q => q.l > 0); const vw = S.vw || view.vw, vh = S.vh || view.vh;
    if (S.mode === 'space') {
      const [tx, ty] = spot(S.sel, vw, vh), ox = S.rx; S.rx += (tx - S.rx) * .1; S.ry += (ty - 54 * (vw < 430 ? .85 : 1) - S.ry) * .1; S.rv = S.rx - ox; if (C.busy()) return;
      for (const [k, d] of [['left', -1], ['right', 1]]) if (I.pressed(k)) { const n = S.sel + d; if (n < 1 || n > 4) continue; if (!C.stage(`${n}-1`).open) { sfx.no(); C.toast(`${n - 1}세계를 먼저 깨야 갈 수 있어요`); } else { S.sel = n; sfx.fly(); } }
      if (tap) for (let k = 1; k <= 4; k++) { const [x, y] = spot(k, vw, vh); if (Math.hypot(tap.ux - x, tap.uy - y) < 52) { if (k !== S.sel) { if (C.stage(`${k}-1`).open) { S.sel = k; sfx.fly(); } else { sfx.no(); C.toast(`${k - 1}세계를 먼저 깨야 갈 수 있어요`); } } else land(k); break; } }
      if (I.pressed('a')) land(S.sel); else if (I.pressed('b')) land(S.w); return;
    }
    if (S.mode === 'fly') { if (S.et++ === 24) spark(MAPS[S.w].at[0][0] + 13, MAPS[S.w].at[0][1] - 8, 26, ['#fff2b0', '#ffb040', '#e8e8f0']); if (S.et === 58) C.fade(toSpace); return; }
    if (S.mode === 'enter') { S.et++; hop = Math.sin(clamp(S.et / 24, 0, 1) * Math.PI) * 26; p.on = false; p.vy = S.et < 12 ? -3 : 3; if (S.et === 20) C.fade(S.go); return; }
    camera(vw, vh); p.sqx += (1 - p.sqx) * .2; p.sqy += (1 - p.sqy) * .2;
    if (S.open) { const o = S.open; o.t++; if (o.t > 10 && o.t < 60 && o.t % 6 === 0) sfx.pick(); if (o.t === 64) { sfx.open(); for (const e of o.es) { const [x, y] = MAPS[S.w].at[next(e)]; spark(x, y - 22, 30, ['#ffe27a', '#ffffff', '#ff9ad0', '#8ff0ff']); } } if (o.t > 100) S.open = null; return; }
    if (C.busy()) return; const A = MAPS[S.w].at;
    // 누르기: 자리를 누르면 길을 따라 걸어가고, 서 있는 자리를 누르면 들어간다
    if (tap) { const K = S.card; if (K && tap.ux > K[0] && tap.ux < K[0] + K[2] && tap.uy > K[1] && tap.uy < K[1] + K[3]) return enter(); const X = tap.ux + S.cx, Y = tap.uy + S.cy; let b = 46, k = -1; A.forEach(([x, y], i) => { const d = Math.min(Math.hypot(x - X, y - Y), Math.hypot(x - X, y - 28 - Y)); if (d < b) { b = d; k = i; } });
      if (k >= 0) { if (!S.seg && k === S.k) return enter(); const from = S.k, R1 = [], R2 = []; let a = from, ok1 = true, ok2 = true; while (a !== k) { ok1 = ok1 && roadOpen(a); a = next(a); R1.push(a); } a = from; while (a !== k) { a = mod(a - 1, N); ok2 = ok2 && roadOpen(a); R2.push(a); } const go1 = ok1 && (!ok2 || R1.length <= R2.length) ? R1 : ok2 ? R2 : null; if (!go1) { sfx.no(); C.toast('아직 길이 열리지 않았어요'); } else { S.route = go1; if (S.seg && S.seg.to !== go1[0]) turn(); if (k === from && S.seg) S.route = [k]; } } }
    const H = I.held, dx = (H.right ? 1 : 0) - (H.left ? 1 : 0), dy = (H.down ? 1 : 0) - (H.up ? 1 : 0); if (dx || dy) S.route = [];
    if (S.seg) {
      const q = S.seg, L = way(S.w, q.e); if (dx || dy) { const [ax, ay] = along(S.w, q.e, q.u), [bx, by] = along(S.w, q.e, clamp(q.u + q.d * 6, 0, L.len)); if ((bx - ax) * dx + (by - ay) * dy < -2.5) turn(); }
      const v = S.route.length ? 3.1 : I.run ? 3.4 : 2.3, [ox, oy] = [S.x, S.y]; S.seg.u += S.seg.d * v; [S.x, S.y] = along(S.w, S.seg.e, clamp(S.seg.u, 0, L.len)); const mx = S.x - ox; if (Math.abs(mx) > .25) p.face = Math.sign(mx); p.vx = p.face * v; p.anim += v * .16; if (S.t % 9 === 0) S.parts.push({ x: S.x - p.face * 5, y: S.y + 1, vx: -p.face * .4, vy: -.4, l: 12, z: 2.4, c: '#fff6da' });
      if (S.seg.u <= 0 || S.seg.u >= L.len) { S.k = S.seg.to; S.seg = null; S.wait = 5; stand(); sfx.pick(); p.sqx = 1.12; p.sqy = .88; if (S.route[0] === S.k) S.route.shift(); if (S.near === S.arrow || S.near === 'rocket' && !S.arrow) S.hint = S.arrow = ''; else if (S.near !== 'rocket' && S.arrow !== 'rocket' && S.arrow !== 'duel') S.hint = S.arrow = ''; else S.hint = ''; if (!S.route.length && !dx && !dy) p.vx = 0; } return;
    }
    if (S.wait > 0) S.wait--; if (I.pressed('a')) return enter(); let to = -1, e = -1;
    if (S.route.length) { const k = S.route[0]; if (k === next(S.k)) { to = k; e = S.k; } else { to = k; e = k; } }
    else if ((dx || dy) && !S.wait) { let b = .3; const D = Math.hypot(dx, dy); for (const [q, t, u, d] of [[S.k, next(S.k), 0, 1], [mod(S.k - 1, N), mod(S.k - 1, N), way(S.w, mod(S.k - 1, N)).len, -1]]) { const [x, y] = along(S.w, q, u + d * 26), l = Math.hypot(x - S.x, y - S.y), f = ((x - S.x) * dx + (y - S.y) * dy) / l / D; if (f > b) { b = f; to = t; e = q; } } }
    if (e >= 0 && roadOpen(e)) { const f = e === S.k; S.seg = { e, to, d: f ? 1 : -1, u: f ? .01 : way(S.w, e).len - .01 }; S.near = null; S.wall = 0; } else { p.vx = 0; S.route = []; if (e >= 0) { if (!S.wall) { S.wall = 1; sfx.no(); C.toast(`${S.w}-${clamp(e, 1, 9)} 스테이지를 깨면 길이 열려요`); } } else if (!dx && !dy) S.wall = 0; }
  }
  const turn = () => { const q = S.seg; q.d *= -1; q.to = q.to === next(q.e) ? q.e : next(q.e); };
  return { S, p, MAPS, way, along, themes: C.themes, go, update, dive, enter, toSpace, ready: sceneOK, draw(g) { S.vw = view.vw; S.vh = view.vh; if (S.mode === 'space') spaceView(g, view.vw, view.vh); else { if (S.fresh) { S.fresh = false; camera(view.vw, view.vh, 1); } walkView(g, view.vw, view.vh); } }, leaveSpace() { if (S.mode === 'space') { land(S.w); return true; } return false; } };
}
