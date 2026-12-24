import { drawMob, mobTop } from './mobs.js';
// HD 그래픽 — Canvas2D로 1080p 기준 해상도에서 직접 그린다
//   · 배경: 하늘 그라데이션 + 주기적으로 이어지는 산·언덕 레이어(패럴랙스)를 화면 해상도로 한 번 구워 둔다
//   · 지형: 타일 종류·이웃 모양마다 한 번 그린 조각을 캐시해 찍는다
//   · 적·아이템·팻말·문: 벡터로 그린다 (게임 좌표 단위로 그리고, 화면 배율은 ctx 변환이 맡는다)

const TAU = Math.PI * 2;
const hashI = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };

import { drawSeaEnemy } from './sea.js';
import { bakeRetro, drawRetro, groundDots, toDots } from './retro.js';
import { has, prop } from './paint.js';
import { groundPic, groundCell, CELL, blockPic } from './ground.js';
import { scene, drawScene, sceneOK, groundTex, shadeDot, art, itemArt, abArt, blockArt, plankArt } from './scene.js';
/** 레트로(점) 그림이 기본. 주소에 look=smooth 를 붙이면 예전의 매끈한 그림 */
export const RETRO = !(typeof location !== 'undefined' && /[?&](look=smooth|gfx=pixel)\b/.test(location.search));
export const HD_THEME = {
  meadow: {
    sky: ['#2f86d8', '#6db8ee', '#c9ecff'], sun: { x: .74, y: .2, r: .055, c: '#fff8d8', glow: '#fff2b0' },
    far: '#7fa6d4', farLit: '#b2cdea', farSnow: '#f4f9ff', mid: '#6fbf74', midLit: '#93d89a', tree: '#3c9652', treeLit: '#67bd6f', trunk: '#7a5232',
    near: '#4faa58', nearLit: '#78c878', cloud: '#ffffff', cloudShade: '#d6e6f6',
    dirt: '#a8743f', dirtDk: '#5e3a20', pebble: '#8a5a30', pebbleLit: '#c99a62', grass: '#5bc45e', grassLit: '#a6e895', grassDk: '#2f8a44',
    flowers: ['#ffffff', '#ffd84a', '#ff8ab0'], tint: null, kind: 'tree'
  },
  dusk: {
    sky: ['#1b1440', '#6a4488', '#f2986a'], sun: { x: .3, y: .62, r: .09, c: '#ffd49a', glow: '#ff9a6a' }, stars: true,
    far: '#3e3060', farLit: '#6a5490', farSnow: null, mid: '#4a3462', midLit: '#6a4c84', tree: '#2a1e3e', treeLit: '#3e2e58', trunk: '#2a1a26',
    near: '#33264a', nearLit: '#4a3866', cloud: '#e8a8a0', cloudShade: '#9a6a8a',
    dirt: '#6e4c4c', dirtDk: '#2e1e26', pebble: '#563a3c', pebbleLit: '#94706a', grass: '#8a78b8', grassLit: '#cbbcf2', grassDk: '#54468a',
    flowers: ['#ffd49a'], tint: 'rgba(255,140,90,.08)', kind: 'tree'
  },
  snow: {
    sky: ['#4a7cc0', '#8fbce6', '#e8f4fd'], sun: { x: .7, y: .18, r: .045, c: '#ffffff', glow: '#e0f0ff' },
    far: '#8ea4c4', farLit: '#c4d4e8', farSnow: '#ffffff', mid: '#c8d8ea', midLit: '#eaf2fa', tree: '#2a5e5a', treeLit: '#3f7f76', trunk: '#4a3a30',
    near: '#dce8f4', nearLit: '#ffffff', cloud: '#ffffff', cloudShade: '#d0dcec',
    dirt: '#7584a2', dirtDk: '#343c58', pebble: '#5c6a8a', pebbleLit: '#a6b4cc', grass: '#eef6ff', grassLit: '#ffffff', grassDk: '#b4c8e2',
    flowers: null, tint: 'rgba(180,210,255,.06)', kind: 'pine', icicles: true
  },
  desert: {
    sky: ['#2f7ccc', '#7cbbe6', '#f6e2b4'], sun: { x: .78, y: .16, r: .06, c: '#fffbe8', glow: '#ffe9a8' },
    far: '#c07a4e', farLit: '#e8a46c', farSnow: null, mesa: true, mid: '#e0b070', midLit: '#f4d098', tree: '#3e9a4a', treeLit: '#7ac46a', trunk: '#2e7a3c',
    near: '#e8bc78', nearLit: '#f8dca0', cloud: '#fffaf0', cloudShade: '#ecd8c0',
    dirt: '#c98a52', dirtDk: '#7a4426', pebble: '#a86a3e', pebbleLit: '#ecb47c', grass: '#f2cf84', grassLit: '#fff0c0', grassDk: '#c89a56',
    flowers: null, tint: 'rgba(255,190,110,.05)', kind: 'cactus', sand: true
  },
  volcano: {
    sky: ['#1a0812', '#4e1622', '#c8502c'], sun: { x: .7, y: .3, r: .045, c: '#ffc080', glow: '#ff5a2a' }, stars: true,
    far: '#33191f', farLit: '#55272a', farSnow: null, volcano: true, mid: '#3e2428', midLit: '#5a3232', tree: '#1e1416', treeLit: '#3a2a2a', trunk: '#1e1416',
    near: '#33232a', nearLit: '#4a3034', cloud: '#5a2e36', cloudShade: '#341a22',
    dirt: '#4a3c40', dirtDk: '#1e1619', pebble: '#352b2e', pebbleLit: '#7a6a6a', grass: '#5a4c50', grassLit: '#8a7a78', grassDk: '#2e2427',
    flowers: null, tint: 'rgba(255,80,30,.06)', kind: 'dead', embers: true
  },
  forest: {
    sky: ['#1e5a66', '#4ea494', '#d4f0c8'], sun: { x: .76, y: .2, r: .05, c: '#fff8d8', glow: '#f0ffb0' },
    far: '#3a7a74', farLit: '#5e9e8a', farSnow: null, mid: '#3e8a5a', midLit: '#62ac72', tree: '#c8508e', treeLit: '#ff86b8', trunk: '#f0e2c8',
    near: '#3a9a52', nearLit: '#66c070', cloud: '#f4fff0', cloudShade: '#c8e6d0',
    dirt: '#6e4c32', dirtDk: '#382414', pebble: '#57391f', pebbleLit: '#a8825a', grass: '#4ab45a', grassLit: '#94e48a', grassDk: '#25803a',
    flowers: ['#ff8ab0', '#ffe066', '#c8a8ff'], tint: 'rgba(120,255,180,.04)', kind: 'shroom'
  },
  sky: {
    sky: ['#2e82dc', '#7cc0f4', '#eef8ff'], sun: { x: .78, y: .16, r: .05, c: '#ffffff', glow: '#fff6c8' },
    far: '#a8c8ec', farLit: '#d8e8fa', farSnow: null, mid: '#cfe0f4', midLit: '#f4f9ff', tree: '#ffffff', treeLit: '#ffffff', trunk: '#ffffff',
    near: '#e6f0fb', nearLit: '#ffffff', cloud: '#ffffff', cloudShade: '#d0e2f6',
    dirt: '#d8e6f8', dirtDk: '#8aa4cc', pebble: '#c0d4ee', pebbleLit: '#ffffff', grass: '#ffffff', grassLit: '#ffffff', grassDk: '#c8daf2',
    flowers: ['#ffe066'], tint: null, kind: 'none', puffy: true
  },
  haunt: {
    sky: ['#0a0820', '#281a48', '#58386c'], sun: { x: .72, y: .22, r: .07, c: '#f4f0ff', glow: '#b8a8ff' }, stars: true,
    far: '#241a3a', farLit: '#3a2c56', farSnow: null, spires: true, mid: '#2c2044', midLit: '#3e2e5c', tree: '#160f22', treeLit: '#2a1e3e', trunk: '#160f22',
    near: '#261c3a', nearLit: '#34264e', cloud: '#4a3a6a', cloudShade: '#2a1e44',
    dirt: '#3e3450', dirtDk: '#17121f', pebble: '#2e2640', pebbleLit: '#6a5e86', grass: '#5a4a7a', grassLit: '#8a7ab0', grassDk: '#2e2450',
    flowers: ['#8affd8'], tint: 'rgba(120,80,255,.07)', kind: 'dead'
  },
  castle: {
    sky: ['#12123a', '#3a2a6a', '#d0707a'], sun: { x: .25, y: .25, r: .04, c: '#fff0c0', glow: '#ffb0a0' }, stars: true,
    far: '#2a2a4c', farLit: '#3e3e6a', farSnow: null, towers: true, mid: '#2e2e52', midLit: '#42426c', tree: '#1a1a30', treeLit: '#2a2a46', trunk: '#1a1a30',
    near: '#262644', nearLit: '#36365a', cloud: '#e8a0b0', cloudShade: '#8a5a80',
    dirt: '#5a5a72', dirtDk: '#24243a', pebble: '#4a4a62', pebbleLit: '#9a9ab8', grass: '#8a8aa8', grassLit: '#c8c8e0', grassDk: '#4e4e70',
    flowers: ['#ffe066'], tint: 'rgba(255,170,150,.04)', kind: 'none'
  },
  // 수정 동굴: 해 대신 천장의 종유석, 먼 곳엔 빛나는 수정 기둥, 가까이엔 수정 덤불
  cave: {
    sky: ['#070a18', '#121a34', '#24345a'], sun: { x: .5, y: -2, r: .01, c: '#000000', glow: '#000000' }, noSun: true, cave: true,
    far: '#1a2244', farLit: '#2e3e70', farSnow: null, mid: '#1c2442', midLit: '#2c3a64', tree: '#2a6a9a', treeLit: '#6ab8e0', trunk: '#5a3a9a',
    near: '#181e36', nearLit: '#26304e', cloud: '#2a3354', cloudShade: '#121830',
    dirt: '#45456a', dirtDk: '#191a2c', pebble: '#30324a', pebbleLit: '#7a80a8', grass: '#5a6890', grassLit: '#a4b8e0', grassDk: '#333e62',
    flowers: ['#8af4ff', '#d0a8ff'], tint: 'rgba(70,110,255,.07)', kind: 'crystal'
  }
};

// ------------------------------------------------------------ 주기 잡음 (가로로 끝없이 이어지는 레이어용)
function periodic(seed, W, terms) {
  const ph = terms.map((_, i) => hashI(seed, i) * TAU);
  return x => terms.reduce((s, [k, a], i) => s + a * Math.sin(TAU * k * x / W + ph[i]), 0);
}
function layerCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/** 배경 레이어를 화면 높이 H 기준으로 굽는다 */
function bakeBackground(th, H, seed) {
  const W = Math.round(H * 3.2), L = {};
  // 구름 (하늘 위쪽)
  {
    const c = layerCanvas(W, H), g = c.getContext('2d');
    const n = th.cave ? 0 : 7;
    if (th.cave) {   // 천장: 들쭉날쭉 늘어진 종유석 + 군데군데 수정 반짝임
      g.fillStyle = th.cloudShade; g.fillRect(0, 0, W, H * .05);
      let x = 0, i = 0;
      while (x < W) {
        const w = H * (.02 + hashI(i, seed + 31) * .035), len = H * (.04 + hashI(i, seed + 32) * .16), lit = hashI(i, seed + 33) < .5;
        for (const off of [0, W]) {
          const X = x - off; g.fillStyle = th.cloudShade; g.beginPath(); g.moveTo(X - w, H * .04); g.lineTo(X + w, H * .04); g.lineTo(X + w * .15, H * .04 + len); g.closePath(); g.fill();
          g.fillStyle = th.cloud; g.beginPath(); g.moveTo(X - w, H * .04); g.lineTo(X - w * .2, H * .04); g.lineTo(X + w * .1, H * .04 + len * .92); g.closePath(); g.fill();
          if (lit) { const gy = H * .04 + len * .8, gl = g.createRadialGradient(X, gy, 0, X, gy, w * 2.2); gl.addColorStop(0, 'rgba(140,240,255,.55)'); gl.addColorStop(1, 'rgba(140,240,255,0)'); g.fillStyle = gl; g.fillRect(X - w * 2.2, gy - w * 2.2, w * 4.4, w * 4.4); g.fillStyle = '#c8f8ff'; g.beginPath(); g.arc(X + w * .1, gy, Math.max(1, w * .18), 0, TAU); g.fill(); }
        }
        x += w * (1.6 + hashI(i, seed + 34) * 2.4); i++;
      }
    }
    for (let i = 0; i < n; i++) {
      const x = (i + hashI(i, seed)) * W / n, y = H * (th.sun.y > .5 ? .25 + hashI(i, seed + 1) * .25 : .08 + hashI(i, seed + 1) * .3), s = H * (.035 + hashI(i, seed + 2) * .03);
      for (const dx of [0, W]) cloud(g, x - dx, y, s, th);
    }
    L.cloud = c;
  }
  // 먼 산: 삼각 봉우리를 겹쳐 놓고, 햇빛 쪽 면은 밝게 · 반대쪽은 어둡게 · 꼭대기엔 눈
  {
    const LH = Math.round(H * 1.2), c = layerCanvas(W, LH), g = c.getContext('2d');
    const base = LH - H * .3, n = 9, peaks = [];
    for (let i = 0; i < n; i++) { const h = H * (.14 + .2 * hashI(i, seed + 3)); peaks.push({ x: (i + .2 + hashI(i, seed + 4) * .6) * W / n, h, w: h * (1.15 + hashI(i, seed + 5) * .6) }); }
    peaks.sort((a, b) => b.h - a.h);
    for (const pk of peaks) for (const off of [-W, 0, W]) {
      const x = pk.x + off, top = base - pk.h, L = x - pk.w, R = x + pk.w, mx = x + pk.w * .12;
      if (R < 0 || L > W) continue;
      if (th.puffy) { const r = pk.h * .32; for (let k = 0; k < 5; k++) { const bx = x + (k - 2) * r * .9, by = base - r * (.5 + (2 - Math.abs(k - 2)) * .45); g.fillStyle = th.far; g.beginPath(); g.arc(bx, by + r * .1, r, 0, TAU); g.fill(); g.fillStyle = th.farLit; g.beginPath(); g.arc(bx - r * .2, by - r * .1, r * .75, 0, TAU); g.fill(); } continue; }
      if (th.cave) {   // 빛나는 수정 기둥 (육각 기둥 + 뾰족한 끝)
        const tw = pk.w * .16, tip = pk.h * .3;
        const gl = g.createRadialGradient(x, top + tip, 0, x, top + tip, pk.h * .7); gl.addColorStop(0, 'rgba(110,200,255,.28)'); gl.addColorStop(1, 'rgba(110,200,255,0)'); g.fillStyle = gl; g.fillRect(x - pk.h * .7, top - pk.h * .4, pk.h * 1.4, pk.h * 1.4);
        g.fillStyle = th.far; g.beginPath(); g.moveTo(x - tw, base); g.lineTo(x - tw, top + tip); g.lineTo(x, top); g.lineTo(x + tw, top + tip); g.lineTo(x + tw, base); g.fill();
        g.fillStyle = th.farLit; g.beginPath(); g.moveTo(x - tw, base); g.lineTo(x - tw, top + tip); g.lineTo(x, top); g.lineTo(x - tw * .1, base); g.fill();
        g.strokeStyle = 'rgba(150,230,255,.45)'; g.lineWidth = Math.max(1, H * .003); g.beginPath(); g.moveTo(x - tw * .55, base); g.lineTo(x - tw * .55, top + tip * 1.1); g.lineTo(x - tw * .1, top + tip * .3); g.stroke();
        continue;
      }
      if (th.towers || th.spires) {
        const tw = pk.w * (th.towers ? .3 : .2), roof = pk.h * (th.towers ? .28 : .45);
        g.fillStyle = th.far; g.fillRect(x - tw, top + roof, tw * 2, base - top - roof + 2);
        g.fillStyle = th.farLit; g.fillRect(x - tw, top + roof, tw * .7, base - top - roof + 2);
        g.fillStyle = th.far; g.beginPath(); g.moveTo(x - tw * 1.25, top + roof); g.lineTo(x, top); g.lineTo(x + tw * 1.25, top + roof); g.fill();
        if (th.towers) { g.fillStyle = '#c83a4a'; g.fillRect(x - .5, top - pk.h * .12, Math.max(1, H * .003), pk.h * .12); g.beginPath(); g.moveTo(x, top - pk.h * .12); g.lineTo(x + pk.h * .08, top - pk.h * .09); g.lineTo(x, top - pk.h * .06); g.fill(); }
        g.fillStyle = th.towers ? 'rgba(255,214,120,.85)' : 'rgba(140,255,214,.6)';
        for (let k = 0; k < 3; k++) { const wy = top + roof + (base - top - roof) * (.18 + k * .22), ww = tw * .32; if (hashI(k, Math.round(pk.x)) < .7) g.fillRect(x - ww / 2, wy, ww, ww * 1.5); }
        continue;
      }
      if (th.mesa) {
        const tw = pk.w * .45, sl = pk.w * .2;
        g.fillStyle = th.far; g.beginPath(); g.moveTo(L + sl, base); g.lineTo(x - tw, top); g.lineTo(x + tw, top); g.lineTo(R - sl, base); g.fill();
        g.fillStyle = th.farLit; g.beginPath(); g.moveTo(L + sl, base); g.lineTo(x - tw, top); g.lineTo(x - tw * .55, top); g.lineTo(x - tw * .2, base); g.fill();
        g.fillStyle = rgba(th.farLit, .55); g.fillRect(x - tw, top, tw * 2, pk.h * .05);
        g.fillStyle = rgba('#7a3e24', .22); for (let k = 1; k < 4; k++) { const yy = top + pk.h * k * .22, ex = sl * (yy - top) / pk.h; g.fillRect(x - tw - ex, yy, (tw + ex) * 2, pk.h * .035); }
        continue;
      }
      g.fillStyle = th.farLit; g.beginPath(); g.moveTo(L, base); g.lineTo(x, top); g.lineTo(mx, base); g.fill();
      g.fillStyle = th.far; g.beginPath(); g.moveTo(x, top); g.lineTo(R, base); g.lineTo(mx, base); g.fill();
      if (th.volcano && (pk === peaks[0] || pk === peaks[2])) {
        const cw = pk.w * .12, cy = top + pk.h * .1, gl = g.createRadialGradient(x, top, 0, x, top, pk.w * .5);
        gl.addColorStop(0, 'rgba(255,120,50,.55)'); gl.addColorStop(1, 'rgba(255,90,40,0)'); g.fillStyle = gl; g.fillRect(x - pk.w * .5, top - pk.w * .5, pk.w, pk.w);
        g.fillStyle = th.sky[0]; g.beginPath(); g.moveTo(x - cw, cy); g.lineTo(x - cw * .5, top - 1); g.lineTo(x + cw * .5, top - 1); g.lineTo(x + cw, cy); g.fill();
        g.fillStyle = '#ff8a3a'; g.beginPath(); g.ellipse(x, cy, cw, cw * .25, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,120,50,.85)'; g.lineWidth = Math.max(1, H * .004); g.lineCap = 'round';
        for (let k = 0; k < 3; k++) { const sx = x + (k - 1) * cw * .6, len = pk.h * (.3 + hashI(k, seed + 21) * .3); g.beginPath(); g.moveTo(sx, cy); g.quadraticCurveTo(sx + (k - 1) * pk.w * .1, cy + len * .5, sx + (k - 1) * pk.w * .22, cy + len); g.stroke(); }
        for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(70,46,50,${.38 - k * .07})`; g.beginPath(); g.arc(x + k * pk.w * .06 + Math.sin(k) * cw * .5, top - cw - k * pk.h * .1, cw * (.7 + k * .3), 0, TAU); g.fill(); }
      }
      if (th.farSnow && pk.h > H * .2) {
        const k = .3, ly = top + pk.h * k, lx = x - pk.w * k, rx = x + pk.w * k, jag = pk.h * .06;
        g.fillStyle = th.farSnow; g.beginPath(); g.moveTo(x, top); g.lineTo(rx, ly);
        for (let j = 1; j < 6; j++) { const t = j / 6, xx = rx + (lx - rx) * t; g.lineTo(xx, ly + (j % 2 ? jag : -jag * .3)); }
        g.lineTo(lx, ly); g.closePath(); g.fill();
        g.fillStyle = rgba(th.far, .25); g.beginPath(); g.moveTo(x, top); g.lineTo(rx, ly); g.lineTo(x + pk.w * .04, ly); g.fill();
      }
    }
    g.fillStyle = th.far; g.fillRect(0, base - 1, W, LH - base + 1);
    const fog = g.createLinearGradient(0, base - H * .22, 0, LH); fog.addColorStop(0, rgba(th.sky[2], 0)); fog.addColorStop(1, rgba(th.sky[2], .6));
    g.fillStyle = fog; g.fillRect(0, 0, W, LH);
    L.far = c; L.farH = LH;
  }
  // 중간 언덕 + 나무
  {
    const LH = Math.round(H * 1.2), c = layerCanvas(W, LH), g = c.getContext('2d');
    const f = periodic(seed + 7, W, [[3, .5], [7, .3], [13, .2]]);
    const base = LH - H * .26, top = x => base - H * (.08 + .07 * f(x));
    trees(g, W, top, H * .055, th, seed + 9, .8);
    g.fillStyle = th.mid; g.beginPath(); g.moveTo(0, LH); for (let x = 0; x <= W; x += 6) g.lineTo(x, top(x)); g.lineTo(W, LH); g.fill();
    if (th.puffy) { const r = H * .035; for (let x = 0; x <= W + r; x += r * 1.3) { g.fillStyle = th.mid; g.beginPath(); g.arc(x, top(x) + r * .3, r, 0, TAU); g.fill(); g.fillStyle = th.midLit; g.beginPath(); g.arc(x - r * .2, top(x), r * .6, 0, TAU); g.fill(); } }
    const hl = g.createLinearGradient(0, base - H * .16, 0, base); hl.addColorStop(0, rgba(th.midLit, .7)); hl.addColorStop(1, rgba(th.midLit, 0));
    g.fillStyle = hl; g.beginPath(); g.moveTo(0, LH); for (let x = 0; x <= W; x += 6) g.lineTo(x, top(x)); g.lineTo(W, LH); g.fill();
    const fog = g.createLinearGradient(0, base - H * .1, 0, LH); fog.addColorStop(0, rgba(th.sky[2], 0)); fog.addColorStop(1, rgba(th.sky[2], .35));
    g.fillStyle = fog; g.fillRect(0, 0, W, LH);
    L.mid = c; L.midH = LH;
  }
  // 가까운 언덕
  {
    const LH = Math.round(H * 1.2), c = layerCanvas(W, LH), g = c.getContext('2d');
    const f = periodic(seed + 13, W, [[4, .55], [9, .3], [19, .15]]);
    const base = LH - H * .16, top = x => base - H * (.05 + .05 * f(x));
    trees(g, W, top, H * .07, th, seed + 15, .45);
    const gr = g.createLinearGradient(0, base - H * .12, 0, LH); gr.addColorStop(0, th.nearLit); gr.addColorStop(.35, th.near); gr.addColorStop(1, mix(th.near, th.dirtDk, .35));
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, LH); for (let x = 0; x <= W; x += 6) g.lineTo(x, top(x)); g.lineTo(W, LH); g.fill();
    if (th.puffy) { const r = H * .045; for (let x = 0; x <= W + r; x += r * 1.25) { g.fillStyle = th.near; g.beginPath(); g.arc(x, top(x) + r * .35, r, 0, TAU); g.fill(); g.fillStyle = th.nearLit; g.beginPath(); g.arc(x - r * .25, top(x), r * .55, 0, TAU); g.fill(); } }
    L.near = c; L.nearH = LH; L.nearBottom = mix(th.near, th.dirtDk, .35);
  }
  // 하늘 (세로 그라데이션 + 별)
  {
    const c = layerCanvas(4, H), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, H);
    th.sky.forEach((col, i) => gr.addColorStop(i / (th.sky.length - 1), col)); g.fillStyle = gr; g.fillRect(0, 0, 4, H);
    L.sky = c;
  }
  L.W = W; L.H = H;
  return L;
}
function cloud(g, x, y, s, th) {
  const blobs = [[0, 0, 1], [1.1, -.45, 1.25], [2.3, -.1, 1.05], [3.2, .2, .8], [-.9, .25, .75]];
  g.fillStyle = th.cloudShade; for (const [dx, dy, r] of blobs) { g.beginPath(); g.arc(x + dx * s, y + dy * s + s * .28, r * s, 0, TAU); g.fill(); }
  g.fillStyle = th.cloud; for (const [dx, dy, r] of blobs) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); g.fill(); }
  g.fillRect(x - .9 * s, y, 4.1 * s, s * .9);
}
function trees(g, W, top, R, th, seed, density) {
  let x = 10, i = 0;
  while (x < W) {
    const r = R * (.7 + hashI(i, seed) * .6);
    if (hashI(i, seed + 1) < density) for (const off of [0, W]) tree(g, x - off, top(x) + r * .4, r, th, seed + i);
    x += r * (1.6 + hashI(i, seed + 2) * 2.2); i++;
  }
}
function tree(g, x, gy, r, th, sd) {
  if (th.kind === 'cactus') {
    if (hashI(sd, 5) < .35) { g.fillStyle = th.trunk; g.beginPath(); g.ellipse(x, gy - r * .2, r * .55, r * .35, 0, Math.PI, TAU); g.fill(); return; }   // 덤불
    const w = r * .34, h = r * 2.1, arm = (s, ay, ah) => {
      g.beginPath(); g.moveTo(x + s * w * .4, gy - ay); g.lineTo(x + s * r * .8, gy - ay); g.lineTo(x + s * r * .8, gy - ay - ah); g.lineWidth = w * .9; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    g.strokeStyle = th.trunk; arm(-1, h * .45, h * .3); arm(1, h * .62, h * .24);
    g.fillStyle = th.trunk; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, gy - h, w, h, w / 2) : g.rect(x - w / 2, gy - h, w, h); g.fill();
    g.fillStyle = th.treeLit; g.fillRect(x - w * .3, gy - h + w * .4, w * .2, h - w * .6);
    return;
  }
  if (th.kind === 'none') return;
  if (th.kind === 'crystal') {   // 수정 덤불: 크기 다른 수정 서너 개 + 은은한 빛
    const gl = g.createRadialGradient(x, gy - r * .6, 0, x, gy - r * .6, r * 1.8); gl.addColorStop(0, 'rgba(120,230,255,.18)'); gl.addColorStop(1, 'rgba(120,230,255,0)'); g.fillStyle = gl; g.fillRect(x - r * 1.8, gy - r * 2.4, r * 3.6, r * 3.6);
    const n = 3 + (hashI(sd, 3) < .5), purple = hashI(sd, 8) < .35;
    for (let k = 0; k < n; k++) {
      const a = (k - (n - 1) / 2) * .38 + (hashI(sd, k + 4) - .5) * .2, h = r * (1.1 + hashI(sd, k + 9) * .9) * (k === 1 ? 1.3 : 1), w = r * .22;
      g.save(); g.translate(x + (k - (n - 1) / 2) * r * .3, gy); g.rotate(a);
      g.fillStyle = purple ? th.trunk : th.tree; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .75); g.lineTo(0, -h); g.lineTo(w, -h * .75); g.lineTo(w, 0); g.fill();
      g.fillStyle = purple ? '#9a7ad0' : th.treeLit; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .75); g.lineTo(0, -h); g.lineTo(-w * .15, 0); g.fill();
      g.restore();
    }
    return;
  }
  if (th.kind === 'shroom') {
    const h = r * (1.3 + hashI(sd, 3) * .8), cw = r * (.8 + hashI(sd, 4) * .4);
    g.fillStyle = th.trunk; g.beginPath(); g.roundRect ? g.roundRect(x - r * .14, gy - h, r * .28, h, r * .1) : g.rect(x - r * .14, gy - h, r * .28, h); g.fill();
    const col = hashI(sd, 6) < .5 ? th.tree : '#8a5ac8', lit = col === th.tree ? th.treeLit : '#b48ae8';
    g.fillStyle = col; g.beginPath(); g.ellipse(x, gy - h, cw, cw * .62, 0, Math.PI, TAU); g.fill();
    g.fillStyle = lit; g.beginPath(); g.ellipse(x - cw * .25, gy - h - cw * .22, cw * .45, cw * .26, -.3, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,240,.85)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + (k - 1) * cw * .5, gy - h - cw * (.2 + hashI(sd, k + 7) * .25), cw * .1, 0, TAU); g.fill(); }
    return;
  }
  if (th.kind === 'dead') {
    g.strokeStyle = th.trunk; g.lineCap = 'round'; g.lineWidth = r * .16;
    const h = r * 1.7, br = (y0, s, len, up) => { g.beginPath(); g.moveTo(x, gy - y0); g.lineTo(x + s * len, gy - y0 - up); g.stroke(); };
    g.beginPath(); g.moveTo(x, gy); g.lineTo(x + r * .05, gy - h); g.stroke();
    g.lineWidth = r * .09; br(h * .55, -1, r * .6, r * .5); br(h * .72, 1, r * .55, r * .45); br(h * .88, -1, r * .3, r * .3);
    if (hashI(sd, 9) < .4) { g.fillStyle = 'rgba(255,120,50,.7)'; g.beginPath(); g.arc(x, gy - h * .3, r * .06, 0, TAU); g.fill(); }
    return;
  }
  if (th.kind === 'pine') {
    g.fillStyle = th.trunk; g.fillRect(x - r * .1, gy - r * .5, r * .2, r * .6);
    for (let k = 0; k < 3; k++) {
      const w = r * (1 - k * .25), y0 = gy - r * .35 - k * r * .55, h = r * .9;
      g.fillStyle = th.tree; g.beginPath(); g.moveTo(x, y0 - h); g.lineTo(x + w, y0); g.lineTo(x - w, y0); g.fill();
      g.fillStyle = th.treeLit; g.beginPath(); g.moveTo(x, y0 - h); g.lineTo(x - w, y0); g.lineTo(x - w * .2, y0); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y0 - h); g.lineTo(x + w * .35, y0 - h * .62); g.lineTo(x, y0 - h * .7); g.lineTo(x - w * .35, y0 - h * .62); g.fill();
    }
    return;
  }
  g.fillStyle = th.trunk; g.fillRect(x - r * .12, gy - r * 1.1, r * .24, r * 1.2);
  const lobes = [[-.5, -1.2, .7], [.45, -1.3, .72], [0, -1.75, .8]];
  for (const [dx, dy, s] of lobes) { g.fillStyle = th.tree; g.beginPath(); g.arc(x + dx * r, gy + dy * r, s * r, 0, TAU); g.fill(); }
  for (const [dx, dy, s] of lobes) { g.fillStyle = th.treeLit; g.beginPath(); g.arc(x + dx * r - s * r * .25, gy + dy * r - s * r * .25, s * r * .55, 0, TAU); g.fill(); }
}

// ------------------------------------------------------------ 타일 조각
const PAD = 5;   // 조각 둘레 여백(게임 단위): 풀잎·고드름·이웃과 겹치는 부분
/** 배 판자: 가로 널빤지 · 못 · 드러난 면엔 테두리 나무 */
function plankTile(g, th, m, tx, ty) {
  const x0 = m.l ? -.6 : 0, x1 = m.r ? 16.6 : 16, y0 = m.u ? -.6 : 0, y1 = m.d ? 16.6 : 16;
  g.fillStyle = th.dirt; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < 2; i++) { const y = i * 8; g.fillStyle = hashI(tx + i * 3, ty) < .5 ? rgba(th.pebbleLit, .16) : rgba(th.dirtDk, .14); g.fillRect(x0, y, x1 - x0, 8); g.fillStyle = rgba(th.pebbleLit, .3); g.fillRect(x0, y + .9, x1 - x0, .7); g.fillStyle = rgba(th.dirtDk, .75); g.fillRect(x0, y, x1 - x0, .8); const j = hashI(tx * 5 + i, ty + 3) * 13 + 1.5; if (hashI(tx + i, ty * 7) < .5) { g.fillRect(j, y, .8, 8); g.beginPath(); g.arc(j - 1.6, y + 4, .6, 0, TAU); g.arc(j + 2.4, y + 4, .6, 0, TAU); g.fill(); } }
  g.fillStyle = rgba(th.dirtDk, .8); if (!m.l) g.fillRect(0, y0, 1, y1 - y0); if (!m.r) g.fillRect(15, y0, 1, y1 - y0);
  if (!m.d) { g.fillStyle = th.grassDk; g.fillRect(x0, 12.6, x1 - x0, 3.4); g.fillStyle = rgba(th.dirtDk, .85); g.fillRect(x0, 15.2, x1 - x0, .8); }
  if (!m.u) { g.fillStyle = th.grass; g.fillRect(x0 - (m.l ? 0 : 1.2), -.8, x1 - x0 + (m.l ? 0 : 1.2) + (m.r ? 0 : 1.2), 5); g.fillStyle = th.grassLit; g.fillRect(x0 - (m.l ? 0 : 1.2), -.8, x1 - x0 + (m.l ? 0 : 1.2) + (m.r ? 0 : 1.2), 1.5); g.fillStyle = rgba(th.dirtDk, .8); g.fillRect(x0 - (m.l ? 0 : 1.2), 4, x1 - x0 + (m.l ? 0 : 1.2) + (m.r ? 0 : 1.2), .9); g.fillStyle = rgba(th.dirtDk, .5); g.fillRect(8, .6, .8, 3.4); }
}
/** 철판: 두 칸짜리 판을 엇갈려 붙이고 못을 박는다. 윗면은 색 띠 */
function panelTile(g, th, m, tx, ty) {
  const x0 = m.l ? -.6 : 0, x1 = m.r ? 16.6 : 16, y0 = m.u ? -.6 : 0, y1 = m.d ? 16.6 : 16, odd = ((tx + (ty >> 1)) % 2 + 2) % 2, G = g.createLinearGradient(0, 0, 0, 16); G.addColorStop(0, th.dirt); G.addColorStop(1, th.pebble); g.fillStyle = G; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = rgba(th.dirtDk, .5); if (ty % 2 || !m.d) g.fillRect(x0, 15.2, x1 - x0, .9); if (odd || !m.r) g.fillRect(15.2, y0, .9, y1 - y0); g.fillStyle = rgba(th.pebbleLit, .35); if (!(ty % 2)) g.fillRect(x0, .2, x1 - x0, .7); if (!odd) g.fillRect(.2, y0, .7, y1 - y0);
  g.fillStyle = rgba(th.pebbleLit, .8); g.beginPath(); g.arc(odd ? 12.6 : 3.4, ty % 2 ? 12.6 : 3.4 + (m.u ? 0 : 5), 1, 0, TAU); g.fill(); g.fillStyle = rgba(th.dirtDk, .55); if (!m.l) g.fillRect(0, y0, 1.1, y1 - y0); if (!m.r) g.fillRect(14.9, y0, 1.1, y1 - y0); if (!m.d) g.fillRect(x0, 14.4, x1 - x0, 1.6);
  if (th.under && !m.d) { g.fillStyle = rgba(th.dirtDk, .8); g.fillRect(x0, 11.6, x1 - x0, 5); g.fillStyle = th.under; g.fillRect(x0, 12.6, x1 - x0, 4); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x0, 15.6, x1 - x0, 1); }
  if (!m.u) { const a = x0 - (m.l ? 0 : .8), w = x1 - x0 + (m.l ? 0 : .8) + (m.r ? 0 : .8); g.fillStyle = th.grassDk; g.fillRect(a, -.6, w, 5.4); g.fillStyle = th.grass; g.fillRect(a, -.6, w, 4); g.fillStyle = th.grassLit; g.fillRect(a, -.6, w, 1.2); }
}
function groundTile(g, th, m, depth, v, tx, ty) {
  if (th.panel) return panelTile(g, th, m, tx, ty);
  if (th.plank) return plankTile(g, th, m, tx, ty);
  const k = 0;
  const OV = .6, x0 = m.l ? -OV : 0, x1 = m.r ? 16 + OV : 16, y0 = m.u ? -OV : 0, y1 = m.d ? 16 + OV : 16;
  const rTL = !m.u && !m.l ? 4 : 0, rTR = !m.u && !m.r ? 4 : 0, rBL = !m.d && !m.l ? 3 : 0, rBR = !m.d && !m.r ? 3 : 0;
  const shape = () => { g.beginPath(); g.moveTo(x0 + rTL, y0); g.lineTo(x1 - rTR, y0); g.quadraticCurveTo(x1, y0, x1, y0 + rTR); g.lineTo(x1, y1 - rBR); g.quadraticCurveTo(x1, y1, x1 - rBR, y1); g.lineTo(x0 + rBL, y1); g.quadraticCurveTo(x0, y1, x0, y1 - rBL); g.lineTo(x0, y0 + rTL); g.quadraticCurveTo(x0, y0, x0 + rTL, y0); g.closePath(); };
  // 흙 몸통
  g.fillStyle = th.dirt; shape(); g.fill(); void k;
  // 지층 조약돌
  g.save(); shape(); g.clip();
  for (let i = 0; i < 3; i++) {
    const rx = 1.4 + hashI(tx + i, ty + 9) * 1.6, ry = rx * .65, px = rx + 1 + hashI(tx * 7 + i, ty * 3 + v) * (14 - rx * 2), py = ry + 1.5 + hashI(tx + i * 5, ty * 11 + v) * (13 - ry * 2);
    if (!m.u && py < 7) continue;
    g.fillStyle = rgba(th.pebble, .85); g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, TAU); g.fill();
    g.fillStyle = rgba(th.pebbleLit, .55); g.beginPath(); g.ellipse(px - rx * .2, py - ry * .35, rx * .6, ry * .4, 0, 0, TAU); g.fill();
  }
  // 풀 덮개 아래 그늘
  if (!m.u) { const s = g.createLinearGradient(0, 4, 0, 10); s.addColorStop(0, rgba(th.dirtDk, .45)); s.addColorStop(1, rgba(th.dirtDk, 0)); g.fillStyle = s; g.fillRect(-PAD, 4, 16 + PAD * 2, 6); }
  // 드러난 옆면은 어둡게
  if (!m.l) { const s = g.createLinearGradient(0, 0, 3, 0); s.addColorStop(0, rgba(th.dirtDk, .55)); s.addColorStop(1, rgba(th.dirtDk, 0)); g.fillStyle = s; g.fillRect(0, -PAD, 3, 16 + PAD * 2); }
  if (!m.r) { const s = g.createLinearGradient(16, 0, 13, 0); s.addColorStop(0, rgba(th.dirtDk, .55)); s.addColorStop(1, rgba(th.dirtDk, 0)); g.fillStyle = s; g.fillRect(13, -PAD, 3, 16 + PAD * 2); }
  if (!m.d) { const s = g.createLinearGradient(0, 16, 0, 12); s.addColorStop(0, rgba(th.dirtDk, .6)); s.addColorStop(1, rgba(th.dirtDk, 0)); g.fillStyle = s; g.fillRect(-PAD, 12, 16 + PAD * 2, 4); }
  g.restore();
  // 윤곽
  g.strokeStyle = rgba(th.dirtDk, .9); g.lineWidth = .7;
  g.beginPath();
  if (!m.l) { g.moveTo(0, y0 + rTL); g.lineTo(0, y1 - rBL); }
  if (!m.r) { g.moveTo(16, y0 + rTR); g.lineTo(16, y1 - rBR); }
  if (!m.d) { g.moveTo(x0 + rBL, 16); g.lineTo(x1 - rBR, 16); }
  g.stroke();
  // 고드름 (눈 테마, 아래가 비었을 때)
  if (th.icicles && !m.d) {
    for (let i = 0; i < 3; i++) { if (hashI(tx * 3 + i, ty) < .45) continue; const ix = 2.5 + i * 5 + hashI(tx, i) * 2, L = 2 + hashI(tx + i, ty + 1) * 3.5;
      g.fillStyle = '#d8f0ff'; g.beginPath(); g.moveTo(ix - 1.1, 16); g.lineTo(ix + 1.1, 16); g.lineTo(ix, 16 + L); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(ix - .7, 16, .5, L * .5); }
  }
  // 풀(눈) 덮개
  if (!m.u) {
    const capH = th.icicles ? 6 : 5, xa = m.l ? -1 : 0, xb = m.r ? 17 : 16;
    g.fillStyle = th.grassDk; g.beginPath(); g.moveTo(xa, -.4);
    for (let x = xa; x <= xb; x += .5) g.lineTo(x, capH + .9 + Math.sin(x * TAU / 8) * .9 + (x < .8 && !m.l ? -2 : 0) + (x > 15.2 && !m.r ? -2 : 0));
    g.lineTo(xb, -.4); g.fill();
    g.fillStyle = th.grass; g.beginPath(); g.moveTo(xa, -.4);
    for (let x = xa; x <= xb; x += .5) g.lineTo(x, capH + Math.sin(x * TAU / 8) * .9 + (x < .8 && !m.l ? -2 : 0) + (x > 15.2 && !m.r ? -2 : 0));
    g.lineTo(xb, -.4); g.fill();
    if (!m.l) { g.fillStyle = th.grass; g.beginPath(); g.arc(.6, 2.2, 2.6, 0, TAU); g.fill(); }
    if (!m.r) { g.fillStyle = th.grass; g.beginPath(); g.arc(15.4, 2.2, 2.6, 0, TAU); g.fill(); }
    g.fillStyle = th.grassLit; g.fillRect(xa + (m.l ? 0 : 1), -.4, xb - xa - (m.l ? 0 : 1) - (m.r ? 0 : 1), 1.3);
    // 풀잎 / 눈 덩이
    for (let i = 0; i < 6; i++) {
      const bx = 1 + i * 2.6 + hashI(tx * 9 + i, ty) * 1.4, bh = 1.2 + hashI(tx + i * 3, ty + 4) * 2.4;
      if (th.icicles || th.sand) { if (hashI(tx + i, ty + 7) < .5) { g.fillStyle = th.grassLit; g.beginPath(); g.ellipse(bx, -.3, 1.6, 1, 0, Math.PI, TAU); g.fill(); } continue; }
      g.fillStyle = i % 2 ? th.grass : th.grassLit; g.beginPath(); g.moveTo(bx - .7, .4); g.quadraticCurveTo(bx + .2, -bh * .5, bx + .6 * (hashI(i, tx) - .5) * 2, -bh); g.lineTo(bx + .7, .4); g.fill();
    }
    if (th.flowers && hashI(tx, ty * 5 + 1) < .22) {
      const fx = 3 + hashI(tx, 3) * 10, c = th.flowers[Math.floor(hashI(tx, 4) * th.flowers.length)];
      g.strokeStyle = th.grassDk; g.lineWidth = .4; g.beginPath(); g.moveTo(fx, .5); g.lineTo(fx, -2); g.stroke();
      g.fillStyle = c; for (let a = 0; a < 5; a++) { g.beginPath(); g.arc(fx + Math.cos(a * 1.26) * .8, -2.6 + Math.sin(a * 1.26) * .8, .6, 0, TAU); g.fill(); }
      g.fillStyle = '#ffcc33'; g.beginPath(); g.arc(fx, -2.6, .45, 0, TAU); g.fill();
    }
  }
}
function block(g, base, lit, dark, r = 2.2) {
  const gr = g.createLinearGradient(0, 0, 16, 16); gr.addColorStop(0, lit); gr.addColorStop(.5, base); gr.addColorStop(1, dark);
  g.fillStyle = gr; g.beginPath(); g.roundRect ? g.roundRect(.3, .3, 15.4, 15.4, r) : g.rect(.3, .3, 15.4, 15.4); g.fill();
  g.strokeStyle = dark; g.lineWidth = .7; g.stroke();
  g.strokeStyle = rgba('#ffffff', .45); g.lineWidth = .6; g.beginPath(); g.moveTo(1.6, 13.5); g.lineTo(1.6, 1.6); g.lineTo(13.5, 1.6); g.stroke();
}
function star5Path(g, x, y, r, rot = 0) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
function specialTile(g, v, tx, ty, th) {
  const rim = c => { g.strokeStyle = c; g.lineWidth = 1; g.strokeRect(.5, .5, 15, 15); };
  if (RETRO && v === 4 && blockArt(g, 'bGold')) { rim('#6a3208'); art(g, 'star.i20', 8, 8); return; }
  if (RETRO && v === 7 && blockArt(g, 'bCrate')) { rim('#3e2010'); return; }
  if (RETRO && v === 5 && blockArt(g, 'bIce')) { rim('#2f7ab8'); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(1, 1, 14, 1); g.fillRect(1, 1, 1, 14); return; }
  if (RETRO && v === 10 && blockArt(g, 'bIron')) { rim('#20242c'); g.fillStyle = '#ffcc33'; for (const [x, y] of [[2, 2], [12.5, 2], [2, 12.5], [12.5, 12.5]]) g.fillRect(x, y, 1.5, 1.5); return; }
  if (v === 2 && th && th.plank) { g.fillStyle = '#3e2010'; g.fillRect(-.3, .2, 16.6, 6.4); g.fillStyle = '#b87a42'; g.fillRect(-.3, 1, 16.6, 4.8); g.fillStyle = '#eebf84'; g.fillRect(-.3, 1, 16.6, 1.4); g.fillStyle = '#ffcc33'; g.fillRect(6.6, .2, 2.8, 6.4); return; }
  if (v === 2 && th && th.panel) { g.fillStyle = th.dirtDk; g.fillRect(-.3, .2, 16.6, 6.6); g.fillStyle = th.grass; g.fillRect(-.3, .8, 16.6, 5); g.fillStyle = th.grassLit; g.fillRect(-.3, .8, 16.6, 1.3); g.fillStyle = th.dirtDk; for (let i = 0; i < 4; i++) g.fillRect(1.4 + i * 4, 3, 1.8, 2); }
  else if (v === 2) {   // 구름 발판
    if (RETRO) { g.fillStyle = '#3f6aa0'; for (const [x, y, r] of [[3.5, 6.5, 4.5], [8.5, 5.6, 5.3], [13, 6.8, 4.3]]) for (const d of [.1, 1.4]) { g.beginPath(); g.arc(x, y + d, r, 0, TAU); g.fill(); } }
    g.fillStyle = '#c8d8ec'; for (const [x, y, r] of [[3.5, 6.5, 3.6], [8.5, 5.6, 4.4], [13, 6.8, 3.4]]) { g.beginPath(); g.arc(x, y + 1.2, r, 0, TAU); g.fill(); }
    g.fillStyle = '#ffffff'; for (const [x, y, r] of [[3.5, 6.5, 3.6], [8.5, 5.6, 4.4], [13, 6.8, 3.4]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.fillStyle = '#eef6ff'; g.fillRect(1, 6.5, 14, 2.8);
  } else if (v === 3) {   // 가시
    for (let i = 0; i < 3; i++) {
      const c = 2.7 + i * 5.3;
      g.fillStyle = '#c8d2de'; g.beginPath(); g.moveTo(c, 1.5); g.lineTo(c - 2.6, 13.5); g.lineTo(c, 13.5); g.fill();
      g.fillStyle = '#6a7486'; g.beginPath(); g.moveTo(c, 1.5); g.lineTo(c, 13.5); g.lineTo(c + 2.6, 13.5); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(c, 2.3, .5, 0, TAU); g.fill();
    }
    const gr = g.createLinearGradient(0, 13, 0, 16); gr.addColorStop(0, '#9aa4b4'); gr.addColorStop(1, '#4a5262'); g.fillStyle = gr; g.fillRect(0, 13, 16, 3);
  } else if (v === 4) {   // 별 블록
    block(g, '#f0b828', '#ffe680', '#a86c10');
    g.fillStyle = '#fff6c0'; star5Path(g, 8, 8.5, 5); g.fill(); g.strokeStyle = '#c88a14'; g.lineWidth = .6; g.stroke();
  } else if (v === 5) {   // 얼음
    block(g, 'rgba(120,200,245,.92)', 'rgba(220,246,255,.96)', '#3a86c0', 1.6);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .9; g.beginPath(); g.moveTo(3.5, 10); g.lineTo(7.5, 4); g.moveTo(6, 12.5); g.lineTo(11.5, 5); g.stroke();
  } else if (v === 6) {   // 바위
    const gr = g.createRadialGradient(5, 4, 1, 8, 8, 12); gr.addColorStop(0, '#c6ccd6'); gr.addColorStop(1, '#5a6070');
    g.fillStyle = gr; g.beginPath(); g.moveTo(2, 4); g.lineTo(7, .6); g.lineTo(13.5, 1.6); g.lineTo(15.6, 8); g.lineTo(13.5, 15.4); g.lineTo(3, 15.6); g.lineTo(.4, 9); g.closePath(); g.fill();
    g.strokeStyle = '#3a3e4a'; g.lineWidth = .7; g.stroke();
    g.beginPath(); g.moveTo(7, .6); g.lineTo(8, 7); g.lineTo(15.6, 8); g.moveTo(8, 7); g.lineTo(5, 15.6); g.moveTo(8, 7); g.lineTo(.4, 9); g.strokeStyle = 'rgba(40,44,56,.5)'; g.stroke();
  } else if (v === 7) {   // 나무 판자
    block(g, '#b07a44', '#dcaa74', '#6a3e1c', 1.2);
    g.strokeStyle = '#6a3e1c'; g.lineWidth = .5; for (const y of [5.3, 10.6]) { g.beginPath(); g.moveTo(.8, y); g.lineTo(15.2, y); g.stroke(); }
    g.fillStyle = '#5a5a66'; for (const [x, y] of [[3, 2.8], [13, 2.8], [3, 13.2], [13, 13.2]]) { g.beginPath(); g.arc(x, y, .7, 0, TAU); g.fill(); }
  } else if (v === 8) {   // 전기 블록
    block(g, '#6a48c0', '#b49cff', '#2a1868');
    if (RETRO && art(g, 'lightning.i22', 8, 8)) return;
    g.fillStyle = '#ffe14d'; g.beginPath(); g.moveTo(9.5, 2.5); g.lineTo(4.5, 9); g.lineTo(7.8, 9); g.lineTo(6, 14); g.lineTo(11.8, 7); g.lineTo(8.5, 7); g.closePath(); g.fill();
    g.strokeStyle = '#fffbd0'; g.lineWidth = .4; g.stroke();
  } else if (v === 10) {   // 균열 철벽
    block(g, '#7a8492', '#c4ccd8', '#3a404c', 1.4);
    g.fillStyle = '#3a404c'; for (const [x, y] of [[3, 3], [13, 3], [3, 13], [13, 13]]) { g.beginPath(); g.arc(x, y, .8, 0, TAU); g.fill(); }
    g.strokeStyle = '#20242c'; g.lineWidth = .7; g.beginPath(); g.moveTo(5.5, 4); g.lineTo(8.5, 8); g.lineTo(6.5, 12.5); g.moveTo(8.5, 8); g.lineTo(11.5, 9.5); g.stroke();
  }
}

// ------------------------------------------------------------ 렌더러
export function createHD() {
  let S = 1, H = 0, theme = null, BG = null, map = null, BGS = new Map(), tileCache = new Map(), ground = null;
  const isG = v => v === 1 || v === 9;
  function tileImg(key, draw) {
    let c = tileCache.get(key);
    if (!c) {
      const px = Math.ceil((16 + PAD * 2) * S);
      c = layerCanvas(px, px); const g = c.getContext('2d');
      g.setTransform(S, 0, 0, S, PAD * S, PAD * S); draw(g); tileCache.set(key, c);
    }
    return c;
  }
  const hd = {
    get S() { return S; },
    resize(scale, screenH) { if (scale === S && screenH === H) return; S = scale; H = screenH; tileCache.clear(); BG = null; },
    setArea(A) { map = A.map; theme = A.theme; tileCache.clear(); BG = null;
      // 각 칸의 '땅 깊이' (위에서부터 몇 칸째 흙인가)
      ground = new Uint8Array(map.w * map.h);
      for (let x = 0; x < map.w; x++) { let d = 0; for (let y = 0; y < map.h; y++) { d = isG(map.get(x, y)) ? d + 1 : 0; ground[y * map.w + x] = Math.min(255, d); } }
    },
    clearTile() { },
    /** 배경: 화면 좌표로 그린다 */
    drawBackground(g, camX, camY, maxCamY, t) {
      const th = HD_THEME[theme] || HD_THEME.meadow;
      const SC = RETRO && scene(theme === 'gate' && map && map.scn || theme || 'meadow', H, S); if (SC) { if (theme === 'flipmead') { g.save(); g.translate(0, H); g.scale(1, -1); drawScene(g, SC, camX, maxCamY - camY, maxCamY, t); g.restore(); g.fillStyle = 'rgba(150,200,240,.16)'; g.fillRect(0, 0, g.canvas.width, H); } else drawScene(g, SC, camX, camY, maxCamY, t); return; }
      if (RETRO) { const flip = theme === 'flipmead', nm = !flip && HD_THEME[theme] ? theme : 'meadow', th = HD_THEME[nm]; if (!BG) { BG = BGS.get(nm + H + ':' + S); if (!BG) { if (BGS.size > 2) BGS.clear(); BGS.set(nm + H + ':' + S, BG = bakeRetro(th, nm, H, S)); } } if (flip) { g.save(); g.translate(0, H); g.scale(1, -1); drawRetro(g, BG, th, camX, maxCamY - camY, maxCamY, t); g.restore(); g.fillStyle = 'rgba(150,200,240,.2)'; g.fillRect(0, 0, g.canvas.width, H); } else drawRetro(g, BG, th, camX, camY, maxCamY, t); return; }
      if (!BG) BG = bakeBackground(th, H, 7);
      const W = g.canvas.width, Hs = g.canvas.height;
      g.drawImage(BG.sky, 0, 0, W, Hs);
      if (th.stars) { g.fillStyle = 'rgba(255,246,220,.8)'; for (let i = 0; i < 60; i++) { const x = hashI(i, 1) * W, y = hashI(i, 2) * Hs * .45, tw = .5 + .5 * Math.sin(t * 2 + i); g.globalAlpha = .4 + tw * .6; g.fillRect(x, y, Hs * .003, Hs * .003); } g.globalAlpha = 1; }
      const sun = th.sun, sx = sun.x * W, sy = sun.y * Hs, sr = sun.r * Hs;
      if (!th.noSun) {
        const gl = g.createRadialGradient(sx, sy, sr * .5, sx, sy, sr * 4); gl.addColorStop(0, rgba(sun.glow, .55)); gl.addColorStop(1, rgba(sun.glow, 0));
        g.fillStyle = gl; g.fillRect(sx - sr * 4, sy - sr * 4, sr * 8, sr * 8);
        g.fillStyle = sun.c; g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
      }
      const lay = (img, f, fy, LH) => {
        const ox = -(((camX * S * f) % BG.W) + BG.W) % BG.W, oy = Hs - LH + (maxCamY - camY) * S * fy;
        for (let x = ox; x < W; x += BG.W) g.drawImage(img, Math.floor(x), Math.round(oy));
        return oy + LH;
      };
      lay(BG.cloud, .04, .05, BG.H);
      lay(BG.far, .12, .12, BG.farH);
      lay(BG.mid, .25, .22, BG.midH);
      const bottom = lay(BG.near, .45, .35, BG.nearH);
      if (bottom < Hs) { g.fillStyle = BG.nearBottom; g.fillRect(0, bottom - 1, W, Hs - bottom + 1); }
    },
    /** 새로 그린 땅이 준비됐나 */
    painted() { return RETRO && !!groundPic(theme === 'flipmead' ? 'meadow' : HD_THEME[theme] ? theme : 'meadow'); },
    /** 새로 그린 땅: 큰 화면에 바로. 칸의 모서리를 화소에 맞춰 틈이 없다 */
    drawPainted(g, camX, camY, vw, vh, S) {
      const nm = theme === 'flipmead' ? 'meadow' : HD_THEME[theme] ? theme : 'meadow', th = HD_THEME[nm], P1 = groundPic(nm), P2 = th.plank && map.floor ? groundPic('reef') || P1 : P1, X = tx => Math.round((tx * 16 - camX) * S), Y = ty => Math.round((ty * 16 - camY) * S), { Q, PADT, B } = CELL;
      const x0 = Math.max(0, Math.floor(camX / 16) - 1), x1 = Math.min(map.w - 1, Math.ceil((camX + vw) / 16) + 1), y0 = Math.max(0, Math.floor(camY / 16) - 1), y1 = Math.min(map.h - 1, Math.ceil((camY + vh) / 16) + 1);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true;
      for (let ty = y1; ty >= y0; ty--) for (let tx = x0; tx <= x1; tx++) {
        const v = map.get(tx, ty); if (!isG(v) || !v) continue; const m = { u: isG(map.get(tx, ty - 1)) || ty === 0, d: isG(map.get(tx, ty + 1)) || ty === map.h - 1, l: isG(map.get(tx - 1, ty)) || tx === 0, r: isG(map.get(tx + 1, ty)) || tx === map.w - 1 };
        const low = P2 !== P1 && ty >= map.floor, c = groundCell(low ? 'reef' : nm, low ? P2 : P1, m, tx, ty), a = X(tx), b = Y(ty), w = X(tx + 1) - a, h = Y(ty + 1) - b, k = w / Q, L = m.l ? 1 : B, R = m.r ? 1 : B, T = m.u ? 0 : PADT, D = m.d ? 1 : B;
        g.drawImage(c, B - L, PADT - T, Q + L + R, Q + T + D, a - L * k, b - T * k, w + (L + R) * k, h + (T + D) * k);
      }
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0, e; tx <= x1; tx = e) { e = tx + 1; const v = map.get(tx, ty), dp = v && isG(v) ? ground[ty * map.w + tx] - 1 : 0; if (dp <= 0) continue; const same = x => { const q = map.get(x, ty); return q && isG(q) && ground[ty * map.w + x] - 1 === dp; }; while (e <= x1 && same(e)) e++; g.fillStyle = `rgba(14,8,34,${Math.min(.36, dp * .075)})`; g.fillRect(X(tx), Y(ty), X(e) - X(tx), Y(ty + 1) - Y(ty)); }   // 깊을수록 어둡게
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { const v = map.get(tx, ty); if (!v || v === 11 || v === 12 || isG(v)) continue; const q = blockPic(v, th); if (q) g.drawImage(q[0], X(tx) + q[1] * S, Y(ty) + q[2] * S, q[3] * S, q[4] * S); else { g.save(); g.setTransform(S, 0, 0, S, X(tx), Y(ty)); specialTile(g, v, tx, ty, th); g.restore(); } }
      g.restore();
    },
    /** 지형: 게임 좌표 변환이 걸린 상태에서 그린다 */
    drawTiles(g, camX, camY, vw, vh) {
      const th = HD_THEME[theme] || HD_THEME.meadow;
      const x0 = Math.max(0, Math.floor(camX / 16) - 1), x1 = Math.min(map.w - 1, Math.ceil((camX + vw) / 16) + 1);
      const y0 = Math.max(0, Math.floor(camY / 16) - 1), y1 = Math.min(map.h - 1, Math.ceil((camY + vh) / 16) + 1);
      const D = 16 + PAD * 2, RT = RETRO, nm = HD_THEME[theme] ? theme : 'meadow', sm = g.imageSmoothingEnabled; if (RT) g.imageSmoothingEnabled = false;
      const dots = (key, make) => { let c = tileCache.get(key); if (!c) { c = make(); tileCache.set(key, c); } return c; };
      // 1) 땅 2) 특수 타일 (특수 타일이 땅 위에 겹쳐 보이도록)
      for (let pass = 0; pass < 2; pass++)
        for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
          const v = map.get(tx, ty); if (!v || v === 11 || v === 12) continue;
          if (pass === 0 && isG(v)) {
            const m = { u: isG(map.get(tx, ty - 1)) || ty === 0, d: isG(map.get(tx, ty + 1)) || ty === map.h - 1, l: isG(map.get(tx - 1, ty)), r: isG(map.get(tx + 1, ty)) };
            const depth = ground[ty * map.w + tx] - 1, vv = (tx * 7 + ty * 3) % 3;
            const TH2 = th.plank && map.floor && ty >= map.floor ? HD_THEME.reef : th, n2 = TH2 === th ? nm : 'reef';
            if (RT && !(TH2.panel || TH2.plank)) { const gt = groundTex(n2, TH2), nx = gt ? Math.max(8, gt.w / 32) : 8, ny = gt ? gt.h / 32 % 1 ? gt.h / 8 : gt.h / 32 : 4; if (gt) gt.dk = shadeDot; g.drawImage(dots(`r${gt ? 'x' : ''}${n2}${m.u | 0}${m.d | 0}${m.l | 0}${m.r | 0}:${tx % nx}:${ty % ny}`, () => groundDots(m, tx % nx, ty % ny, TH2, n2, gt)), tx * 16 - PAD, ty * 16 - PAD, D, D); continue; }
            const TH = th.plank && map.floor && ty >= map.floor ? HD_THEME.reef : th, key = `${TH === th ? 'g' : 'b'}${m.u | 0}${m.d | 0}${m.l | 0}${m.r | 0}:${vv}:${m.u ? 0 : tx % 4}`;
            const hx = m.u ? vv : tx % 4; g.drawImage(RT ? dots('p' + key, () => toDots(c => groundTile(c, TH, m, depth, vv, hx, vv))) : tileImg(key, c => groundTile(c, TH, m, depth, vv, hx, vv)), tx * 16 - PAD, ty * 16 - PAD, D, D);
          } else if (pass === 1 && !isG(v)) g.drawImage(RT ? dots('q' + v, () => toDots(c => specialTile(c, v, tx, ty, th))) : tileImg('s' + v, c => specialTile(c, v, tx, ty, th)), tx * 16 - PAD, ty * 16 - PAD, D, D);
        }
      g.imageSmoothingEnabled = sm;
    },
    drawTint(g) { const th = HD_THEME[theme]; if (th && th.tint) { g.fillStyle = th.tint; g.fillRect(0, 0, g.canvas.width, g.canvas.height); } }
  };
  return hd;
}

// ------------------------------------------------------------ 팻말 · 문
export function drawSignHD(g, sg, w, foot = sg.y + 37) {
  const x = Math.round(sg.x), y = Math.round(sg.y - 7);
  if (RETRO && has('p_signboard')) {   // 새 그림: 양끝은 그대로, 가운데만 늘인다
    const H = foot - y - 14; g.fillStyle = '#1a1226'; g.fillRect(x + 3.2, y + 14, 6, H); g.fillStyle = '#9a6236'; g.fillRect(x + 4.2, y + 14, 4, H); g.fillStyle = '#c48a52'; g.fillRect(x + 4.2, y + 14, 1.3, H);
    const p = prop('signboard', 60, 18, true, 6), e = p.height * .7, a = 18 * .7, X = x - 4, W = w + 8, Y = y - 2, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true;
    g.drawImage(p, e, 0, p.width - 2 * e, p.height, X + a - .2, Y, W - 2 * a + .4, 18); g.drawImage(p, 0, 0, e, p.height, X, Y, a, 18); g.drawImage(p, p.width - e, 0, e, p.height, X + W - a, Y, a, 18); g.imageSmoothingEnabled = sm; return;
  }
  g.fillStyle = '#6a4424'; g.fillRect(x + 5, y + 13, 3, 31); g.fillStyle = '#8a5a30'; g.fillRect(x + 5, y + 13, 1, 31);
  const gr = g.createLinearGradient(0, y - 1, 0, y + 15); gr.addColorStop(0, '#e0b07a'); gr.addColorStop(1, '#b07a44');
  g.fillStyle = gr; g.beginPath(); g.roundRect ? g.roundRect(x - 1, y - 1, w + 2, 16, 2.5) : g.rect(x - 1, y - 1, w + 2, 16); g.fill();
  g.strokeStyle = '#5a3a1e'; g.lineWidth = .8; g.stroke();
  if (RETRO && plankArt(g, x, y, w, 14)) { g.fillStyle = 'rgba(255,226,170,.42)'; g.fillRect(x, y, w, 14); g.strokeStyle = '#3e2010'; g.lineWidth = 1; g.strokeRect(x - .5, y - .5, w + 1, 15); g.fillStyle = '#8a92a4'; for (const nx of [x + 1, x + w - 2.5]) g.fillRect(nx, y + 6, 1.5, 1.5); return; }
  g.strokeStyle = 'rgba(90,58,30,.35)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x, y + 7); g.lineTo(x + w, y + 7); g.stroke();
  g.fillStyle = '#5a3a1e'; for (const nx of [x + 1.5, x + w - 1.5]) { g.beginPath(); g.arc(nx, y + 1.5, .6, 0, TAU); g.fill(); }
}
export function drawDoorHD(g, d, t) {
  const x = d.x, y = d.y, cxd = x + 9;
  if (RETRO && sceneOK()) {
    const by = y + d.h, k = .85 + Math.sin(t * .08) * .15, gl = g.createRadialGradient(cxd, by - 16, 3, cxd, by - 16, 32); gl.addColorStop(0, `rgba(255,230,130,${.6 * k})`); gl.addColorStop(1, 'rgba(255,230,130,0)'); g.fillStyle = gl; g.fillRect(cxd - 32, by - 48, 64, 48);
    art(g, 'mysterydoor.s', cxd, by, { foot: true }); for (let i = 0; i < 6; i++) { const u = (t * .012 + i / 6) % 1, a = i * 2.4 + t * .02; g.fillStyle = `rgba(255,244,180,${1 - u})`; g.fillRect(cxd + Math.sin(a) * 7, by - 5 - u * 24, 1, 1); }
    art(g, 'star.i32', cxd, by - 37 + Math.sin(t * .06) * 1.5); return;
  }
  g.fillStyle = '#5a6072'; g.beginPath(); g.ellipse(cxd, y + 12, 13, 14, 0, Math.PI, TAU); g.rect(x - 4, y + 12, 26, d.h - 12); g.fill();
  const gr = g.createLinearGradient(x - 4, 0, x + 22, 0); gr.addColorStop(0, '#c6ccd8'); gr.addColorStop(1, '#7a8294');
  g.fillStyle = gr; g.beginPath(); g.ellipse(cxd, y + 12, 12, 13, 0, Math.PI, TAU); g.rect(x - 3, y + 12, 24, d.h - 12); g.fill();
  g.strokeStyle = 'rgba(60,64,80,.6)'; g.lineWidth = .5;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - 3, y + 14 + i * 5); g.lineTo(x, y + 14 + i * 5); g.moveTo(x + 18, y + 14 + i * 5); g.lineTo(x + 21, y + 14 + i * 5); g.stroke(); }
  const hole = g.createLinearGradient(0, y + 3, 0, y + d.h); hole.addColorStop(0, '#2a1a5a'); hole.addColorStop(1, '#6a4ac8');
  g.fillStyle = hole; g.beginPath(); g.ellipse(cxd, y + 13, 9, 10, 0, Math.PI, TAU); g.rect(x, y + 13, 18, d.h - 13); g.fill();
  for (let i = 0; i < 5; i++) { const a = t * .05 + i * 1.26; g.fillStyle = 'rgba(255,240,180,.85)'; g.beginPath(); g.arc(cxd + Math.cos(a) * 5, y + 18 + Math.sin(a) * 6, .7, 0, TAU); g.fill(); }
  const k = .85 + Math.sin(t * .08) * .15;
  const gl = g.createRadialGradient(cxd, y + 1, 1, cxd, y + 1, 12); gl.addColorStop(0, `rgba(255,230,110,${.6 * k})`); gl.addColorStop(1, 'rgba(255,230,110,0)');
  g.fillStyle = gl; g.fillRect(cxd - 12, y - 11, 24, 24);
  g.fillStyle = '#ffe066'; star5Path(g, cxd, y + 1, 5); g.fill(); g.strokeStyle = '#c88a14'; g.lineWidth = .6; g.stroke();
}

// ------------------------------------------------------------ 적 (게임 좌표: 발밑 가운데 기준)
export function ell(g, x, y, rx, ry, c, lit, ol = '#1a1a26', lw = .8) {
  const gr = g.createRadialGradient(x - rx * .35, y - ry * .45, Math.max(.5, rx * .1), x, y, Math.max(rx, ry) * 1.1);
  gr.addColorStop(0, lit); gr.addColorStop(1, c);
  g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
  if (ol) { g.strokeStyle = ol; g.lineWidth = lw; g.stroke(); }
}
export function eye(g, x, y, r, look = 1, mood = 0) {
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, r * .8, r, 0, 0, TAU); g.fill(); g.strokeStyle = '#1a1a26'; g.lineWidth = .5; g.stroke();
  g.fillStyle = '#1a1a26'; g.beginPath(); g.ellipse(x + look * r * .25, y + r * .1, r * .45, r * .6, 0, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + look * r * .1, y - r * .3, r * .22, 0, TAU); g.fill();
  if (mood) { g.strokeStyle = '#1a1a26'; g.lineWidth = .7; g.beginPath(); g.moveTo(x - r, y - r * 1.25 - mood * .4); g.lineTo(x + r, y - r * 1.25 + mood * .4); g.stroke(); }
}
function feet(g, x, y, sp, c, step) {
  for (const s of [-1, 1]) { const o = s * Math.sin(step) * 1.2; ell(g, x + s * sp + o, y - 1.2, 2.6, 1.6, c, mix(c, '#ffffff', .35), '#1a1a26', .6); }
}
export function drawEnemyHD(g, e, t, ab) {
  const k = e.k, x = e.x + e.w / 2, by = e.y + e.h, f = e.face || 1, step = t * .25;
  g.save(); g.translate(x, by); g.scale(f, 1);
  const bob = e.d && e.d.ai === 'walk' ? Math.abs(Math.sin(step)) * -.8 : 0;
  if (!drawMob(g, e, t)) { if (e.d && e.d.sea) { drawSeaEnemy(g, e, t); g.restore(); return; }
  switch (k) {
    case 'walker':
      feet(g, 0, 0, 3.4, '#c0603a', step);
      ell(g, 0, -6.5 + bob, 7.4, 6.2, '#ec8f4c', '#ffcf8a');
      g.fillStyle = '#ec8f4c'; g.beginPath(); g.arc(-1, -13 + bob, 1.6, 0, TAU); g.arc(1.2, -13.8 + bob, 1.3, 0, TAU); g.fill();
      eye(g, 1.6, -8 + bob, 1.8, 1); eye(g, 5, -8 + bob, 1.6, 1);
      g.fillStyle = 'rgba(255,110,110,.5)'; g.beginPath(); g.ellipse(4, -5 + bob, 1.4, .8, 0, 0, TAU); g.fill(); break;
    case 'fireBug': {
      feet(g, 0, 0, 3.6, '#5a1a10', step);
      ell(g, -1, -5.5 + bob, 7, 5, '#d8402a', '#ff9a6a');
      g.strokeStyle = '#6a1a10'; g.lineWidth = .6; g.beginPath(); g.moveTo(-1, -10.4 + bob); g.lineTo(-1, -1 + bob); g.stroke();
      ell(g, 5, -6 + bob, 3.6, 3.4, '#3a1a1a', '#7a4a3a');
      eye(g, 6, -7 + bob, 1.4, 1);
      const fl = Math.sin(t * .5) * .8;
      g.fillStyle = '#ff6a2a'; g.beginPath(); g.moveTo(-6, -9 + bob); g.quadraticCurveTo(-3, -17 - fl + bob, -1, -10 + bob); g.quadraticCurveTo(-3.5, -13 + bob, -6, -9 + bob); g.fill();
      g.fillStyle = '#ffd04a'; g.beginPath(); g.moveTo(-4.8, -9.5 + bob); g.quadraticCurveTo(-3.2, -14 - fl + bob, -2, -10 + bob); g.fill(); break; }
    case 'cutterLeaf': {
      ell(g, 0, -5.5, 5.6, 5.6, '#3fa84c', '#8ae07a');
      g.fillStyle = '#e8fff0'; g.beginPath(); g.moveTo(-1, -10); g.quadraticCurveTo(6, -20, 9, -15); g.quadraticCurveTo(4, -13.5, -1, -10); g.fill();
      g.fillStyle = '#4fc05c'; g.beginPath(); g.moveTo(-1, -10); g.quadraticCurveTo(5, -18, 8, -15); g.quadraticCurveTo(3.5, -14, -1, -10); g.fill();
      g.strokeStyle = '#1a5a2a'; g.lineWidth = .5; g.stroke();
      eye(g, 1.5, -6.5, 1.5, 1, 1); eye(g, 4.3, -6.5, 1.3, 1, 1);
      feet(g, 0, 0, 2.6, '#2a7a3a', step); break; }
    case 'stoneTurtle': {
      for (const s of [-1, 1]) ell(g, s * 5, -1.5, 2.2, 1.6, '#c8a878', '#ecd8b0', '#1a1a26', .5);
      ell(g, 7.2, -4.5 + bob, 3, 2.8, '#c8a878', '#ecd8b0'); eye(g, 8, -5.4 + bob, 1.1, 1);
      g.fillStyle = '#7a7268'; g.beginPath(); g.ellipse(0, -4, 8, 6.8, 0, Math.PI, TAU); g.fill();
      const gr = g.createRadialGradient(-2, -8, 1, 0, -4, 8); gr.addColorStop(0, '#c4bcb0'); gr.addColorStop(1, '#6a6258');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, -4, 7.6, 6.4, 0, Math.PI, TAU); g.fill(); g.strokeStyle = '#2a2622'; g.lineWidth = .7; g.stroke();
      g.strokeStyle = 'rgba(40,36,32,.55)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-3, -4); g.lineTo(-2, -9); g.lineTo(2, -9); g.lineTo(3, -4); g.moveTo(-2, -9); g.lineTo(-5, -7.5); g.moveTo(2, -9); g.lineTo(5, -7.5); g.stroke();
      g.fillStyle = '#4a443e'; g.fillRect(-8, -4.6, 16, 1.2); break; }
    case 'sparkBall': {
      const gl = g.createRadialGradient(0, -6, 1, 0, -6, 12); gl.addColorStop(0, 'rgba(255,240,120,.6)'); gl.addColorStop(1, 'rgba(255,240,120,0)'); g.fillStyle = gl; g.fillRect(-12, -18, 24, 24);
      g.strokeStyle = '#fff6a0'; g.lineWidth = .8; for (let i = 0; i < 6; i++) { const a = t * .08 + i * 1.047, r0 = 6.5, r1 = 9 + Math.sin(t * .5 + i) * 1.2; g.beginPath(); g.moveTo(Math.cos(a) * r0, -6 + Math.sin(a) * r0); g.lineTo(Math.cos(a + .2) * (r0 + r1) / 2, -6 + Math.sin(a + .2) * (r0 + r1) / 2); g.lineTo(Math.cos(a) * r1, -6 + Math.sin(a) * r1); g.stroke(); }
      ell(g, 0, -6, 6, 6, '#f0c020', '#fff6a0', '#8a6a10'); eye(g, 1.2, -7, 1.4, 1); eye(g, 3.8, -7, 1.2, 1); break; }
    case 'moth': {
      const w = .55 + Math.abs(Math.sin(t * .35)) * .6;
      for (const s of [-1, 1]) { g.save(); g.scale(1, s < 0 ? 1 : 1); ell(g, -2 + s * 0, -8 - 2, 6 * w, 4.5, '#b07ae8', '#e8d0ff', '#3a1a5a', .6); g.restore(); }
      g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-3, -10, 1.2 * w, 0, TAU); g.fill();
      ell(g, 1, -6.5, 3.4, 3, '#7a4aa8', '#b48ae0'); eye(g, 2.2, -7, 1.2, 1);
      g.strokeStyle = '#3a1a5a'; g.lineWidth = .5; g.beginPath(); g.moveTo(2, -9.2); g.quadraticCurveTo(3, -12, 5, -12); g.stroke(); break; }
    case 'beamEye': {
      g.strokeStyle = '#6a4a20'; g.lineWidth = .7; g.beginPath(); g.moveTo(0, -11); g.lineTo(0, -15); g.stroke();
      g.fillStyle = '#ffe066'; star5Path(g, 0, -16, 2.4, t * .05); g.fill();
      ell(g, 0, -6, 6, 6, '#9a6ae0', '#e0ccff', '#2a1a4a');
      eye(g, 1.2, -6.2, 3.2, 1); break; }
    case 'swordCrab': {
      feet(g, 0, 0, 4.4, '#a83a2a', step);
      ell(g, 0, -5 + bob, 8, 4.8, '#e0604a', '#ffb09a');
      g.strokeStyle = '#d8dce8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(8, -6 + bob); g.lineTo(13.5, -12 + bob); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = .5; g.beginPath(); g.moveTo(8.3, -6.5 + bob); g.lineTo(13.2, -12 + bob); g.stroke();
      g.fillStyle = '#ffcc33'; g.fillRect(7, -6.5 + bob, 2.6, 1.4);
      ell(g, 7.5, -5 + bob, 2.4, 2, '#e0604a', '#ffb09a'); ell(g, -8.2, -5 + bob, 2.4, 2, '#e0604a', '#ffb09a');
      for (const s of [-1, 1]) { g.strokeStyle = '#a83a2a'; g.lineWidth = .6; g.beginPath(); g.moveTo(s * 2.5 + 1, -9 + bob); g.lineTo(s * 2.5 + 1, -11 + bob); g.stroke(); eye(g, s * 2.5 + 1, -11.5 + bob, 1.3, 1); } break; }
    case 'iceSprite': {
      const gl = g.createRadialGradient(0, -6, 1, 0, -6, 10); gl.addColorStop(0, 'rgba(200,240,255,.5)'); gl.addColorStop(1, 'rgba(200,240,255,0)'); g.fillStyle = gl; g.fillRect(-10, -16, 20, 20);
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * .02; g.beginPath(); g.moveTo(0, -6); g.lineTo(Math.cos(a) * 8.5, -6 + Math.sin(a) * 8.5); g.stroke(); }
      ell(g, 0, -6, 5, 5, '#8fd4f4', '#f4ffff', '#2a6a96'); eye(g, 1, -6.8, 1.3, 1); eye(g, 3.4, -6.8, 1.1, 1); break; }
    case 'bombBug': {
      feet(g, 0, 0, 3.4, '#22222a', step);
      ell(g, 0, -6 + bob, 6.5, 6, '#2e2e38', '#7a7a8a', '#0a0a10');
      g.strokeStyle = '#c9a26a'; g.lineWidth = .8; g.beginPath(); g.moveTo(-2, -11.5 + bob); g.quadraticCurveTo(-3, -15 + bob, -1, -16 + bob); g.stroke();
      if (t % 8 < 5) { g.fillStyle = '#ffcc33'; star5Path(g, -1, -16.5 + bob, 1.8, t * .3); g.fill(); g.fillStyle = '#ff5a3c'; g.beginPath(); g.arc(-1, -16.5 + bob, .7, 0, TAU); g.fill(); }
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(2, -6.5 + bob, 1.5, 2, 0, 0, TAU); g.ellipse(4.8, -6.5 + bob, 1.3, 1.8, 0, 0, TAU); g.fill();
      g.fillStyle = '#0a0a10'; g.beginPath(); g.arc(2.4, -6.2 + bob, .7, 0, TAU); g.arc(5.1, -6.2 + bob, .6, 0, TAU); g.fill(); break; }
    case 'wingBird': {
      const w = Math.sin(t * .4);
      ell(g, -3, -8 - w * 3, 4.5, 2.2 + Math.abs(w), '#ffffff', '#ffffff', '#8a94a8', .5);
      ell(g, 0, -6, 6, 5, '#fff0c8', '#fffcf0', '#6a5a3a');
      g.fillStyle = '#ffa030'; g.beginPath(); g.moveTo(5.5, -7); g.lineTo(9, -6); g.lineTo(5.5, -5); g.fill();
      eye(g, 3, -7.5, 1.3, 1);
      g.fillStyle = '#ffcc33'; g.beginPath(); g.moveTo(-1, -11); g.lineTo(0, -13.5); g.lineTo(1, -11); g.fill(); break; }
    case 'hammerMole': {
      feet(g, 0, 0, 3.2, '#5a3a1e', step);
      ell(g, 0, -6.5 + bob, 6.6, 6.2, '#8a5a32', '#c8946a');
      ell(g, 3.5, -5 + bob, 3, 2.4, '#e8c8a8', '#fff0e0', null);
      g.fillStyle = '#ff7a9a'; g.beginPath(); g.arc(6.4, -6 + bob, 1.2, 0, TAU); g.fill();
      g.fillStyle = '#1a1a26'; g.beginPath(); g.arc(1.8, -9 + bob, .8, 0, TAU); g.arc(4.6, -9 + bob, .8, 0, TAU); g.fill();
      const sw = Math.sin(t * .12) * .4;
      g.save(); g.translate(-5, -7 + bob); g.rotate(-.5 + sw);
      g.fillStyle = '#e8c890'; g.fillRect(-.6, -9, 1.2, 9);
      ell(g, 0, -10, 3.4, 2.4, '#b07a44', '#e0b07a', '#4a2a10', .5); g.restore(); break; }
    case 'fistFrog': {
      ell(g, 0, -5, 7, 5, '#4ab04a', '#9ae08a', '#1a4a1a');
      for (const s of [-1, 1]) { ell(g, s * 3 + 1, -10, 2.4, 2.4, '#4ab04a', '#9ae08a', '#1a4a1a', .6); eye(g, s * 3 + 1.3, -10.2, 1.5, 1); }
      g.fillStyle = '#e84040'; g.fillRect(-6, -8.4, 12, 1.4); g.beginPath(); g.moveTo(-6, -8); g.lineTo(-9, -6 + Math.sin(t * .2)); g.lineTo(-8.5, -8.5); g.fill();
      g.strokeStyle = '#1a4a1a'; g.lineWidth = .6; g.beginPath(); g.arc(3, -4.5, 3, .2, 1.4); g.stroke();
      feet(g, 0, 0, 4.2, '#3a903a', step); break; }
    case 'whirlTop': {
      const sp = t * .3;
      g.fillStyle = 'rgba(220,240,250,.35)'; g.beginPath(); g.ellipse(0, -1, 7, 1.6, 0, 0, TAU); g.fill();
      const gr = g.createLinearGradient(-7, 0, 7, 0); gr.addColorStop(0, '#8ab8c8'); gr.addColorStop(.5, '#f4fbfd'); gr.addColorStop(1, '#6a98a8');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, -.5); g.lineTo(-7, -7); g.quadraticCurveTo(0, -14, 7, -7); g.closePath(); g.fill(); g.strokeStyle = '#2a4a5a'; g.lineWidth = .7; g.stroke();
      g.strokeStyle = '#4a8aa0'; g.lineWidth = .8; for (let i = 0; i < 3; i++) { const o = ((sp + i * 2.1) % 6.3) / 6.3 * 12 - 6; g.beginPath(); g.moveTo(o, -11 + Math.abs(o) * .4); g.lineTo(o * .2, -1.5); g.stroke(); }
      eye(g, -1.6, -8, 1.2, 1); eye(g, 1.6, -8, 1.2, 1); break; }
    case 'shadowNinja': {
      feet(g, 0, 0, 3, '#1a1a2a', step * 1.6);
      ell(g, 0, -6.5 + bob, 6, 6, '#2e2e48', '#5a5a80', '#0a0a14');
      g.fillStyle = '#e8ecff'; g.beginPath(); g.roundRect ? g.roundRect(-1, -9.5 + bob, 7.4, 3.2, 1.4) : g.rect(-1, -9.5 + bob, 7.4, 3.2); g.fill();
      g.fillStyle = '#1a1a2a'; g.fillRect(1.2, -8.8 + bob, 1.4, 1.8); g.fillRect(4, -8.8 + bob, 1.4, 1.8);
      g.fillStyle = '#c83a4a'; g.beginPath(); g.moveTo(-5, -9 + bob); g.lineTo(-10, -10 + Math.sin(t * .3) * 1.5 + bob); g.lineTo(-9.5, -8 + bob); g.lineTo(-5, -7.6 + bob); g.fill(); break; }
    case 'parasolShroom': {   // 우산버섯: 줄무늬 우산 갓 + 손잡이, 통통 튀는 몸
      feet(g, 0, 0, 2.8, '#c8a070', step);
      ell(g, 0, -4.8, 5.2, 4.6, '#f4e2c0', '#fffaf0');
      eye(g, 1.4, -5.4, 1.3, 1); eye(g, 4, -5.4, 1.2, 1);
      g.strokeStyle = '#7a4a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -9); g.lineTo(0, -15); g.stroke();
      const sw = Math.sin(t * .15) * .15;
      g.save(); g.translate(0, -15); g.rotate(sw);
      for (let i = 0; i < 6; i++) { const a0 = Math.PI + i * Math.PI / 6, a1 = a0 + Math.PI / 6; g.fillStyle = i % 2 ? '#ffffff' : '#e83a3a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 2, 9, a0, a1); g.closePath(); g.fill(); }
      g.strokeStyle = '#1a1a26'; g.lineWidth = .7; g.beginPath(); g.arc(0, 2, 9, Math.PI, TAU); g.closePath(); g.stroke();
      g.fillStyle = '#7a4a2a'; g.beginPath(); g.arc(0, -7.2, 1, 0, TAU); g.fill(); g.restore(); break; }
    case 'panChef': {   // 프라이팬요리사: 요리사 모자 + 프라이팬
      feet(g, 0, 0, 3.2, '#3a3a44', step);
      ell(g, 0, -6.5 + bob, 6.6, 6.2, '#ffd8a8', '#fff0dc');
      eye(g, 2, -7.4 + bob, 1.5, 1); eye(g, 5, -7.4 + bob, 1.4, 1);
      g.fillStyle = '#c84a3a'; g.beginPath(); g.ellipse(3.6, -4 + bob, 1.6, .9, 0, 0, Math.PI); g.fill();
      g.fillStyle = '#ffffff'; g.strokeStyle = '#8a8a9a'; g.lineWidth = .6;
      g.beginPath(); g.rect(-4, -14.5 + bob, 8, 3); g.fill(); g.stroke();
      for (const [dx, r] of [[-3, 2.8], [0, 3.4], [3, 2.8]]) { g.beginPath(); g.arc(dx, -16.5 + bob, r, 0, TAU); g.fill(); g.stroke(); }
      g.fillStyle = '#ffffff'; g.fillRect(-3.7, -15 + bob, 7.4, 1.4);
      const sw = Math.sin(t * .2) * .3;
      g.save(); g.translate(7, -6 + bob); g.rotate(-.3 + sw);
      g.fillStyle = '#5a3a24'; g.fillRect(0, -.6, 4, 1.2);
      g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(7, 0, 3.6, 1.6, 0, 0, TAU); g.fill();
      if (Math.floor(t / 8) % 2) { g.fillStyle = '#ff9a3a'; g.beginPath(); g.ellipse(7, -1.8, 1.6, 1.4, 0, 0, TAU); g.fill(); }
      g.restore(); break; }
    default: ell(g, 0, -6, 6, 6, '#c0c0c0', '#ffffff');
  } }
  g.restore();
  if (ab && RETRO && sceneOK()) {   // 능력 표시: 무슨 능력을 얻는지 그림으로
    const X = e.x + e.w + 4, Y = Math.min(e.y - 3, e.y + e.h - mobTop(e) + 1) - 3 + Math.sin(t * .08); g.fillStyle = 'rgba(255,250,234,.92)'; g.beginPath(); g.arc(X, Y, 6, 0, TAU); g.fill(); g.strokeStyle = ab; g.lineWidth = 1; g.stroke(); abArt(g, e.d.ab, X, Y, true);
  } else if (ab) { // 능력 표시: 작은 별 배지
    const mx = e.x + e.w + 1, my = Math.min(e.y - 3, e.y + e.h - mobTop(e) + 1);
    g.fillStyle = '#ffffff'; star5Path(g, mx, my, 3.2, 0); g.fill(); g.fillStyle = ab; star5Path(g, mx, my, 2.2, 0); g.fill();
  }
}

// ------------------------------------------------------------ 아이템 (왼쪽 위 기준 12×12)
export function drawItemHD(g, kind, x, y, t, abCol, ab) {
  const X = x + 6, Y = y + 6;
  if (RETRO && sceneOK()) {   // 새 그림: 빛무리 + 점 그림
    const G = { key: '255,224,102', crystal: '140,240,255', bit: '255,230,110', star: '255,230,110', candy: '255,170,210' }[kind]; if (G) { const gl = g.createRadialGradient(X, Y, 1, X, Y, 12); gl.addColorStop(0, `rgba(${G},.55)`); gl.addColorStop(1, `rgba(${G},0)`); g.fillStyle = gl; g.fillRect(X - 12, Y - 12, 24, 24); }
    if (itemArt(g, kind, X, Y, kind === 'bit' ? { sx: Math.cos(t * .08) < 0 ? -1 : 1 } : {})) { if (G && t % 40 < 8) { g.fillStyle = '#ffffff'; sparkle(g, X - 3, Y - 5, 2.5); } return; }
    if (kind === 'abStar' && ab) { const gl = g.createRadialGradient(X, Y, 2, X, Y, 14); gl.addColorStop(0, abCol + 'cc'); gl.addColorStop(1, abCol + '00'); g.fillStyle = gl; g.fillRect(X - 14, Y - 14, 28, 28); art(g, 'star.i32', X, Y - .5, { hz: ['#fff6d0', .35] }); abArt(g, ab, X, Y, true); if (t % 30 < 6) { g.fillStyle = '#ffffff'; sparkle(g, X - 6, Y - 6, 2.4); } return; }
    if (kind === 'block') { g.save(); g.translate(x - 2, y - 2); blockArt(g, 'bGold'); g.strokeStyle = '#6a3208'; g.lineWidth = 1; g.strokeRect(.5, .5, 15, 15); art(g, 'star.i20', 8, 8, { free: true }); g.restore(); return; }
  }
  if (kind === 'food') {
    ell(g, X, Y + 1, 5, 4.6, '#e03a3a', '#ff9a8a', '#6a1010', .6);
    g.strokeStyle = '#6a3a1a'; g.lineWidth = .7; g.beginPath(); g.moveTo(X, Y - 3); g.lineTo(X + .6, Y - 5.5); g.stroke();
    g.fillStyle = '#4ab04a'; g.beginPath(); g.ellipse(X + 2.2, Y - 4.8, 2, 1, -.4, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(X - 2, Y - 1, 1.1, .7, -.6, 0, TAU); g.fill();
  } else if (kind === 'tomato') {
    ell(g, X, Y + 1, 6.4, 5.6, '#e8402a', '#ffb0a0', '#6a1008', .7);
    g.fillStyle = '#3a9a3a'; star5Path(g, X, Y - 4, 3, 0); g.fill();
    g.fillStyle = '#ffffff'; g.font = 'bold 6px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('+', X + .2, Y + 1.6);
  } else if (kind === 'crystal') {
    const gl = g.createRadialGradient(X, Y, 1, X, Y, 10); gl.addColorStop(0, 'rgba(140,240,255,.55)'); gl.addColorStop(1, 'rgba(140,240,255,0)'); g.fillStyle = gl; g.fillRect(X - 10, Y - 10, 20, 20);
    g.fillStyle = '#5ad8f0'; g.beginPath(); g.moveTo(X, Y - 6); g.lineTo(X + 4.6, Y - 1.5); g.lineTo(X, Y + 6); g.lineTo(X - 4.6, Y - 1.5); g.closePath(); g.fill();
    g.fillStyle = '#c8f8ff'; g.beginPath(); g.moveTo(X, Y - 6); g.lineTo(X - 4.6, Y - 1.5); g.lineTo(X, Y - .5); g.fill();
    g.fillStyle = '#2a9ab8'; g.beginPath(); g.moveTo(X + 4.6, Y - 1.5); g.lineTo(X, Y + 6); g.lineTo(X, Y - .5); g.fill();
    g.strokeStyle = '#1a6a88'; g.lineWidth = .5; g.beginPath(); g.moveTo(X, Y - 6); g.lineTo(X + 4.6, Y - 1.5); g.lineTo(X, Y + 6); g.lineTo(X - 4.6, Y - 1.5); g.closePath(); g.stroke();
    if (t % 40 < 8) { g.fillStyle = '#ffffff'; sparkle(g, X - 2.5, Y - 4, 2.5); }
  } else if (kind === 'key') {
    const gl = g.createRadialGradient(X, Y, 1, X, Y, 11); gl.addColorStop(0, 'rgba(255,224,102,.6)'); gl.addColorStop(1, 'rgba(255,224,102,0)'); g.fillStyle = gl; g.fillRect(X - 11, Y - 11, 22, 22);
    for (const [c, w] of [['#7a4a08', 3.4], ['#ffcc33', 2]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(X, Y - 3.4, 3, 0, TAU); g.moveTo(X, Y - .4); g.lineTo(X, Y + 6); g.moveTo(X, Y + 6); g.lineTo(X + 2.8, Y + 6); g.moveTo(X, Y + 3.4); g.lineTo(X + 2.2, Y + 3.4); g.stroke(); }
    if (t % 40 < 8) { g.fillStyle = '#ffffff'; sparkle(g, X - 2.5, Y - 5.5, 2.5); }
  } else if (kind === 'candy') {
    g.fillStyle = '#e8e0d0'; g.fillRect(X - .5, Y + 2, 1, 5);
    const cs = ['#ff5a8a', '#ffe066', '#5ad8a0', '#5aa8ff'];
    for (let i = 0; i < 4; i++) { g.fillStyle = cs[(i + (t >> 3)) % 4]; g.beginPath(); g.arc(X, Y - 1, 4.6 - i * 1.1, 0, TAU); g.fill(); }
    g.strokeStyle = '#6a2a4a'; g.lineWidth = .5; g.beginPath(); g.arc(X, Y - 1, 4.6, 0, TAU); g.stroke();
  } else if (kind === 'bit' || kind === 'star') {
    const gl = g.createRadialGradient(X, Y, 1, X, Y, 9); gl.addColorStop(0, 'rgba(255,230,110,.55)'); gl.addColorStop(1, 'rgba(255,230,110,0)'); g.fillStyle = gl; g.fillRect(X - 9, Y - 9, 18, 18);
    g.fillStyle = '#ffd23a'; star5Path(g, X, Y, 5, Math.sin(t * .1) * .2); g.fill(); g.strokeStyle = '#a8700a'; g.lineWidth = .6; g.stroke();
    g.fillStyle = '#fff6c0'; star5Path(g, X - .6, Y - .8, 2.2, Math.sin(t * .1) * .2); g.fill();
  } else if (kind === 'abStar') {
    const gl = g.createRadialGradient(X, Y, 1, X, Y, 11); gl.addColorStop(0, abCol + 'aa'); gl.addColorStop(1, abCol + '00'); g.fillStyle = gl; g.fillRect(X - 11, Y - 11, 22, 22);
    g.fillStyle = '#ffffff'; star5Path(g, X, Y, 6.2, t * .03); g.fill(); g.strokeStyle = '#4a4a6a'; g.lineWidth = .6; g.stroke();
    g.fillStyle = abCol; star5Path(g, X, Y, 4, t * .03); g.fill();
    if (t % 30 < 6) { g.fillStyle = '#ffffff'; sparkle(g, X - 5, Y - 5, 2.2); sparkle(g, X + 5, Y + 3, 2.2); }
  } else if (kind === 'block') {
    g.save(); g.translate(x - 2, y - 2); block(g, '#f0b828', '#ffe680', '#a86c10'); g.fillStyle = '#fff6c0'; star5Path(g, 8, 8.5, 5); g.fill(); g.restore();
  }
}
export function drawPedestalHD(g, x, y) {
  const gr = g.createLinearGradient(0, y, 0, y + 4); gr.addColorStop(0, '#a89ad8'); gr.addColorStop(1, '#3a2a5a');
  g.fillStyle = gr; g.beginPath(); g.roundRect ? g.roundRect(x - 2, y, 16, 3.4, 1) : g.rect(x - 2, y, 16, 3.4); g.fill(); g.strokeStyle = '#241838'; g.lineWidth = .5; g.stroke();
}
export function sparkle(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
export { star5Path };
