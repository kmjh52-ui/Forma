// 3세계 베리온(그림자와 기계의 위성): 땅 스테이지가 함께 쓰는 것 — 빛깔, 적의 두뇌, 보스 방, 구역 조각
import { SEA_THEME, SEA_ALIAS } from './sea.js';
import { S, compose, FLY, FLOAT } from './zones.js';
export { S, compose };
const TAU = Math.PI * 2;
export const HS = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const NIGHT = { sky: ['#120c30', '#3a2a6a', '#8a6ab0'], sun: { x: .2, y: .2, r: .035, c: '#fff0c0', glow: '#ffb070' }, stars: true, far: '#4a3c78', farLit: '#6c5aa0', farSnow: null, mid: '#40346c', midLit: '#5a4a90', tree: '#2a2250', treeLit: '#3c3268', trunk: '#1e183c', near: '#332a5a', nearLit: '#4c4080',
  cloud: '#4c3c86', cloudShade: '#3a2d6c', flowers: null, tint: null, kind: 'none' };
/** 테마 더하기: alias = 도트 모드에서 빌려 쓸 옛 테마 */
export const theme3 = (name, alias, o) => { SEA_THEME[name] = { ...NIGHT, ...o }; SEA_ALIAS[name] = alias; };
theme3('moon', 'haunt', { dirt: '#7a7090', dirtDk: '#2a2440', pebble: '#5c5474', pebbleLit: '#b0a8c8', grass: '#c8c0dc', grassLit: '#f6f2ff', grassDk: '#8a82a8' });

/* ---------- 적의 두뇌 (이름 → 움직임). C = { W, P, cx, cy, T, sfx, FX, hurtPlayer } ---------- */
export const MORE_AI = {
  // 꼬마 접시: 떠다니다 바로 밑에 오면 멈춰 깜빡 → 빛 기둥
  ufo(e, d, C, dx, dy) {
    const { W, T, sfx, hurtPlayer } = C, p = C.P(); e.y += (e.y0 + Math.sin(e.t * .06) * 5 - e.y) * .1; e.face = Math.sign(dx) || -1;
    if (e.ray > 0) { e.ray--; if (Math.abs(dx) < 13 && p.y > e.y && p.y < e.gy) hurtPlayer(10, e.x + e.w / 2 - dx); return; }
    if (e.aim > 0) { if (--e.aim === 0) { e.ray = 26; e.rest = 100; sfx.beam(); } return; }
    if (e.rest > 0) e.rest--; else if (Math.abs(dx) < 14 && dy > 10) { e.aim = 30; let y = Math.floor((e.y + e.h) / T); const x = Math.floor((e.x + e.w / 2) / T); while (y < W.map.h && !(W.map.get(x, y) === 1 || W.map.get(x, y) >= 4)) y++; e.gy = y * T; sfx.guard(); return; }
    e.x += (e.x0 + Math.sin(e.t * .022) * 44 - e.x) * .06;
  }
};
export const floats = (...ks) => ks.forEach(k => FLOAT.add(k));
export const flies = (...ks) => ks.forEach(k => FLY.add(k));

/* ---------- 구역 ---------- */
/** 여러 조각에 놓을 것을 더 얹는다 */
export const plus = (s, ...ex) => ({ ...s, e: [...s.e, ...ex] });
export const area3 = (theme, bgm, name, segs, o = {}) => Object.assign(compose(theme, bgm, name, segs), o);
/** 보스 방: 폭 28칸, 바닥 14줄 */
export const arena3 = (theme, k, x, o = {}) => ({ w: 28, h: 17, theme, bgm: 'boss', spawn: [4, 11], arena: true, paint: [['rect', 0, 14, 28, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 27, 0, 28, 14, '#'], ...(o.p || [])], ents: [{ t: 'boss', k, x, y: 14 }, { t: 'food', x: 2, y: 13 }, ...(o.e || [])], ...(o.o || {}) });

/* ---------- 밤하늘: 멀리 보이는 두 위성과 별똥별 ---------- */
export function nightSky(g, x, y, w, h, t) {
  const px = x + w * .72 - x * .02 % 40, py = y + h * .24, r = Math.min(w, h) * .13;
  g.save(); const G = g.createRadialGradient(px - r * .4, py - r * .4, r * .1, px, py, r); G.addColorStop(0, '#a8ecff'); G.addColorStop(.6, '#3a8ad0'); G.addColorStop(1, '#1c3a80'); g.fillStyle = G; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); g.clip(); g.strokeStyle = 'rgba(230,250,255,.5)'; g.lineWidth = r * .1;
  for (const k of [-.4, .1, .55]) { g.beginPath(); for (let i = -10; i <= 10; i++) g.lineTo(px + i * r / 9, py + k * r + Math.sin(i * .9 + k * 9 + t * .004) * r * .07); g.stroke(); } g.restore();
  g.fillStyle = '#6fbf74'; g.beginPath(); g.arc(px - r * 2.3, py + r * .55, r * .34, 0, TAU); g.fill(); g.fillStyle = 'rgba(20,14,50,.35)'; g.beginPath(); g.arc(px - r * 2.24, py + r * .62, r * .3, 0, TAU); g.fill();
  g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = (t * .006 + i * .37) % 1.6; if (u > .3) continue; const k = Math.floor(t * .006 + i * .37), X = x + HS(k, i) * w + u * 160, Y = y + HS(i, k) * h * .3 + u * 90; g.strokeStyle = `rgba(255,246,214,${.8 - u * 2.6})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 20, Y - 11); g.stroke(); }
}
