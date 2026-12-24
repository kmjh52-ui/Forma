// 새로 그린 배경: 스테이지마다 옆으로 끝없이 이어지는 그림 한 장 (hd/bg). 쓰는 것만 그때그때 푼다
import { BG } from './hd/bg/index.js';
const SAME = { flipmead: 'meadow', deep: 'reef', kelp: 'reef', wreck: 'reef', heart: 'nox', gate0: 'gate', gate1: 'gate', gate2: 'gate', gate3: 'gate' };   // 같은 그림을 나눠 쓰는 곳
const IM = new Map(), mod = (a, n) => ((a % n) + n) % n;
/** 준비된 그림 (아직이면 null, 아예 없으면 undefined) */
export function backdrop(name) {
  if (!BG[name] && SAME[name]) name = SAME[name]; const u = BG[name]; if (!u) return undefined; let r = IM.get(name);
  if (!r) { r = { im: new Image(), ok: false }; r.im.onload = () => { r.ok = true; }; r.im.src = u; IM.set(name, r); if (IM.size > 4) IM.delete(IM.keys().next().value); }
  return r.ok ? r.im : null;
}
/** 화면 가득: camX·down(바닥에서 얼마나 올라왔나)에 맞춰 천천히 흐른다. px = 게임 한 칸의 화소 */
export function drawBackdrop(g, im, camX, down, px, W, H, o = {}) {
  const h = Math.ceil(H * (o.z || 1.1)), w = Math.round(h * im.width / im.height), y = Math.min(0, H - h + down * px * (o.fy || .16)), ox = -mod(Math.round(camX * px * (o.f || .16)), w), sm = g.imageSmoothingEnabled, q = g.imageSmoothingQuality;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; for (let x = ox; x < W; x += w) g.drawImage(im, x, y, w + 1, h); g.imageSmoothingEnabled = sm; g.imageSmoothingQuality = q;
}
