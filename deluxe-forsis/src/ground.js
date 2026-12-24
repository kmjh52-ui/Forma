// 새로 그린 땅: 테마마다 가로 여덟 칸짜리 그림 한 장(hd/gr). 줄 0 = 땅 위로 솟은 풀끝, 줄 1 = 윗면, 줄 2·3 = 속(위아래로 이어진다)
import { GR } from './hd/gr/index.js';
import { has, prop } from './paint.js';
const Q = 72, IM = new Map(), TC = new Map(), PADT = 24, B = 5;   // Q = 한 칸의 화소, PADT = 풀끝이 솟는 만큼, B = 옆 여백
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function groundPic(theme) {
  const u = GR[theme]; if (!u) return null; let r = IM.get(theme); if (!r) { r = { im: new Image(), ok: false }; r.im.onload = () => { r.ok = true; }; r.im.src = u; IM.set(theme, r); if (IM.size > 5) IM.delete(IM.keys().next().value); } return r.ok ? r.im : null;
}
const LINE = '#1a1226';
/** m = { u, d, l, r } 이웃이 땅인가 */
export function groundCell(theme, im, m, tx, ty) {
  const X = ((tx % 8) + 8) % 8, V = ((ty % 2) + 2) % 2, id = `${theme}${X}${V}${m.u | 0}${m.d | 0}${m.l | 0}${m.r | 0}`; let c = TC.get(id); if (c) return c; if (TC.size > 420) TC.clear();
  c = cvs(Q + B * 2, Q + PADT + B); const g = c.getContext('2d'), o = B, y0 = PADT, src = (row, dy, h, y, off = 0) => { for (const k of [-1, 0, 1]) { const x = ((X + k) % 8 + 8) % 8; g.drawImage(im, x * Q, row * Q + dy, Q, h, o + k * Q + off, y, Q, h); } };
  const R = 15, lft = !m.l, rgt = !m.r, x0 = o, x1 = o + Q, y1 = PADT + Q;
  g.save(); g.beginPath(); { const a = !m.u && lft ? R : 0, b = !m.u && rgt ? R : 0, e = !m.d && rgt ? 9 : 0, f = !m.d && lft ? 9 : 0; g.roundRect(lft ? x0 : x0 - B, y0, Q + (lft ? 0 : B) + (rgt ? 0 : B), Q + (m.d ? B : 0), [a, b, e, f]); } g.clip(); src(2 + V, 0, Q, y0); if (m.d) src(3 - V, 0, B, y0 + Q);
  if (!m.u) { const t = cvs(Q + B * 2, Q), q = t.getContext('2d'); for (const k of [-1, 0, 1]) q.drawImage(im, ((X + k) % 8 + 8) % 8 * Q, Q, Q, Q, o + k * Q, 0, Q, Q); q.globalCompositeOperation = 'destination-in'; const G = q.createLinearGradient(0, 0, 0, Q); G.addColorStop(0, '#000'); G.addColorStop(.62, '#000'); G.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = G; q.fillRect(0, 0, t.width, Q); g.drawImage(t, 0, y0); }
  const edge = (a, b, w) => { const G = g.createLinearGradient(a, 0, b, 0); G.addColorStop(0, 'rgba(20,10,40,.42)'); G.addColorStop(1, 'rgba(20,10,40,0)'); g.fillStyle = G; g.fillRect(Math.min(a, b), y0, w, Q); };
  if (lft) edge(x0, x0 + 20, 20); if (rgt) edge(x1, x1 - 24, 24); if (!m.d) { const G = g.createLinearGradient(0, y1, 0, y1 - 26); G.addColorStop(0, 'rgba(20,10,40,.5)'); G.addColorStop(1, 'rgba(20,10,40,0)'); g.fillStyle = G; g.fillRect(x0, y1 - 26, Q, 26); }
  g.restore();
  if (!m.u) { g.save(); g.beginPath(); g.rect(lft ? x0 + 5 : x0 - B, 0, Q + (lft ? -5 : B) + (rgt ? -5 : B), PADT + 1); g.clip(); src(0, Q - PADT, PADT + 1, 0); g.restore(); }
  g.strokeStyle = LINE; g.lineWidth = 4.6; g.lineCap = 'butt'; g.beginPath();   // 바깥으로 드러난 곳만 굵은 선
  if (lft) { g.moveTo(x0, m.d ? y1 : y1 - 9); g.lineTo(x0, m.u ? y0 : y0 + R); if (!m.u) g.quadraticCurveTo(x0, y0 + 1, x0 + R, y0 + 1); } if (rgt) { g.moveTo(x1, m.d ? y1 : y1 - 9); g.lineTo(x1, m.u ? y0 : y0 + R); if (!m.u) g.quadraticCurveTo(x1, y0 + 1, x1 - R, y0 + 1); }
  if (!m.d) { g.moveTo(lft ? x0 + 9 : x0, y1); g.lineTo(rgt ? x1 - 9 : x1, y1); if (lft) { g.moveTo(x0, y1 - 9); g.quadraticCurveTo(x0, y1, x0 + 9, y1); } if (rgt) { g.moveTo(x1, y1 - 9); g.quadraticCurveTo(x1, y1, x1 - 9, y1); } } g.stroke();
  TC.set(id, c); return c;
}
export const CELL = { Q, PADT, B };
/** 블록들: 번호 → [그림, 왼쪽, 위, 너비, 높이(게임 단위)] */
const BLK = { 2: ['cloudstep', -1.2, -.4, 18.4, 12], 3: ['spike', 0, .6, 16, 15.6], 4: ['starblock', 0, 0, 16, 16], 5: ['iceblock', 0, 0, 16, 16], 6: ['rockblock', -.3, -.3, 16.6, 16.6], 7: ['crate', 0, 0, 16, 16], 8: ['elecblock', 0, 0, 16, 16], 10: ['ironblock', 0, 0, 16, 16] };
export function blockPic(v, th) {
  let b = BLK[v]; if (v === 2 && th && th.plank) b = ['plankstep', -.4, 0, 16.8, 7]; else if (v === 2 && th && th.panel) b = ['panelstep', -.4, 0, 16.8, 7]; if (!b || !has('p_' + b[0])) return null;
  return [prop(b[0], b[3], b[4], true, 5), b[1], b[2], b[3], b[4]];
}
