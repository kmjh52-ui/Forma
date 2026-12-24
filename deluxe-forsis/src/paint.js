// 새로 그린 그림: 한 장(hd/paint.webp)을 '어디가 얼마나 움직이나' 표(hd/flow.webp)대로 휘어 여덟 장면을 만든다.
// 표의 빨강·초록 = 옆·위아래 움직임(1/8 점, 128 = 그대로). 좌표는 모두 옛 그림의 점 단위라서 게임 쪽 자리는 그대로다
import J from './hd/paint.json';
import P_ from './hd/paint.webp';
import F_ from './hd/flow.webp';
import K from './hd/prop.json';
import C_ from './hd/prop.webp';
let left = 3; const load = u => { const i = new Image(); i.onload = () => { left--; }; i.src = u; return i; }, A = load(P_), B = load(F_), C = load(C_), BAKED = new Map();
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const px = (im, x, y, w, h) => { const q = cvs(w, h).getContext('2d', { willReadFrequently: true }); q.drawImage(im, x, y, w, h, 0, 0, w, h); return q.getImageData(0, 0, w, h).data; };
/** 새 그림이 있나 */
export const has = k => !left && !!(J[k] || K[k]);
const PC = new Map();
/** 물건 그림 n 을 w×h 점 상자의 바닥 가운데에 맞춰 (점 하나 = 3화소). fill = 상자를 꽉 채운다 */
export function prop(n, w, h, fill = false, D = 3) {
  const id = `${n}|${w}|${h}|${fill}|${D}`; let c = PC.get(id); if (c) return c; const S = K['p_' + n]; c = cvs(Math.round(w * D), Math.round(h * D)); const g = c.getContext('2d'), z = Math.min(c.width / S.w, c.height / S.h), W = fill ? c.width : S.w * z, H = fill ? c.height : S.h * z; g.imageSmoothingQuality = 'high';
  let im = C, sx = S.ax, sy = S.ay, sw = S.w, sh = S.h; while (sw > W * 2) { const t = cvs(Math.ceil(sw / 2), Math.ceil(sh / 2)); t.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, t.width, t.height); im = t; sx = sy = 0; sw = t.width; sh = t.height; }   // 반씩 줄여야 곱다
  g.drawImage(im, sx, sy, sw, sh, (c.width - W) / 2, c.height - H, W, H); PC.set(id, c); if (PC.size > 400) PC.delete(PC.keys().next().value); return c;
}
/** 그림 k 의 i 번째 장면: { c 종이, x·y 옛 그림 왼쪽 위에서 잰 자리, w·h 크기(점), d 점 하나의 화소 수 } */
export function cel(k, i) {
  const S = J[k]; i = S.same ? S.same[i] : i; const id = k + i; let r = BAKED.get(id); if (r) { return r; }
  const { d, G, gw, gh } = S, W = S.w, H = S.h, c = cvs(W, H), q = c.getContext('2d'); r = { c, x: S.x, y: S.y, w: W / d, h: H / d, d };
  if (!i) q.drawImage(A, S.ax, S.ay, W, H, 0, 0, W, H);
  else {
    const s = S.px || (S.px = px(A, S.ax, S.ay, W, H)), f = px(B, S.fx + (i - 1) * gw, S.fy, gw, gh), o = q.createImageData(W, H), D = o.data, g = G * d, k8 = d / 8;
    for (let y = 0; y < H; y++) {
      const v = y / g, y0 = Math.min(gh - 2, v | 0), b = v - y0;
      for (let x = 0; x < W; x++) {
        const u = x / g, x0 = Math.min(gw - 2, u | 0), a = u - x0, n = (y0 * gw + x0) * 4, m = n + gw * 4, w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b;
        const X = x + (f[n] * w0 + f[n + 4] * w1 + f[m] * w2 + f[m + 4] * w3 - 128) * k8, Y = y + (f[n + 1] * w0 + f[n + 5] * w1 + f[m + 1] * w2 + f[m + 5] * w3 - 128) * k8, X0 = Math.floor(X), Y0 = Math.floor(Y);
        if (X0 < 0 || Y0 < 0 || X0 >= W - 1 || Y0 >= H - 1) continue;
        const e = X - X0, h = Y - Y0, t = (Y0 * W + X0) * 4, l = t + W * 4, p0 = s[t + 3] * (1 - e) * (1 - h), p1 = s[t + 7] * e * (1 - h), p2 = s[l + 3] * (1 - e) * h, p3 = s[l + 7] * e * h, al = p0 + p1 + p2 + p3; if (al < 1) continue;
        const z = (y * W + x) * 4; for (let j = 0; j < 3; j++) D[z + j] = (s[t + j] * p0 + s[t + 4 + j] * p1 + s[l + j] * p2 + s[l + 4 + j] * p3) / al; D[z + 3] = al;
      }
    }
    q.putImageData(o, 0, 0);
  }
  BAKED.set(id, r); if (BAKED.size > 260) BAKED.delete(BAKED.keys().next().value); return r;
}
