// 바다(2세계): 물속 풍경 · 산호와 해초 · 바다 적 그림 · 바다 구역을 이어 붙이는 조각들
import { drawSeaScene, seaDecor } from './scene.js';
import { ell, eye } from './hd.js';
const TAU = Math.PI * 2, H = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

/* ---------- 테마: 땅·하늘 색(HD_THEME 모양) + 물빛(sea) ---------- */
const SKY = { sky: ['#2f8ee0', '#7cc8f4', '#e4f8ff'], sun: { x: .7, y: .16, r: .05, c: '#fffbe0', glow: '#fff2b0' }, far: '#7fb8dc', farLit: '#a8d8f0', farSnow: null, mid: '#5cb0d8', midLit: '#8cd4ee', near: '#3a94cc', nearLit: '#6cc0e4', cloud: '#ffffff', cloudShade: '#d6e6f6', kind: 'none', tint: null, sand: true };
export const SEA_THEME = {
  reef: { ...SKY, dirt: '#e2b878', dirtDk: '#7a4e34', pebble: '#c89058', pebbleLit: '#ffe4b0', grass: '#ffe2a4', grassLit: '#fff6d4', grassDk: '#d8a45c', flowers: null,
    sea: { c: ['#5fdcf2', '#2f9fe0', '#1c5fb4'], hill: ['rgba(40,130,205,.55)', 'rgba(24,96,176,.7)'], tint: '70,170,240', decor: ['branch', 'tube', 'fan', 'weed', 'branch', 'star'], ray: .16 } }
};
const WOOD = { ...SEA_THEME.reef, dirt: '#a8683a', dirtDk: '#3e2010', pebble: '#8a5430', pebbleLit: '#d49a62', grass: '#d8a068', grassLit: '#f6d09a', grassDk: '#7a4a26', plank: true };
SEA_THEME.wreck = { ...WOOD, sea: { c: ['#5accd8', '#2a88b0', '#16507c'], hill: ['rgba(20,96,136,.5)', 'rgba(14,66,106,.66)'], tint: '50,150,190', decor: ['weed', 'tube', 'star', 'branch'], ray: .13 } };
SEA_THEME.kelp = { ...SEA_THEME.reef, dirt: '#7a8a5a', dirtDk: '#2a3a2a', pebble: '#5e7048', pebbleLit: '#b4c88a', grass: '#6cc46a', grassLit: '#c4f09a', grassDk: '#2f7a4a', sea: { c: ['#8ae8c0', '#2fa890', '#11605e'], hill: ['rgba(18,110,90,.5)', 'rgba(10,78,70,.66)'], tint: '60,190,150', decor: ['weed', 'weed', 'fan', 'weed', 'star', 'weed'], ray: .2 } };
SEA_THEME.pearl = { ...SEA_THEME.reef, dirt: '#e8b0c8', dirtDk: '#7a4a74', pebble: '#d090b4', pebbleLit: '#fff0f8', grass: '#fff2dc', grassLit: '#ffffff', grassDk: '#e8b8c8', sea: { c: ['#a4e4ff', '#7ea8f0', '#6a68c8'], hill: ['rgba(120,130,215,.5)', 'rgba(96,96,190,.62)'], tint: '130,160,250', decor: ['branch', 'star', 'fan', 'tube', 'star', 'branch'], ray: .2 } };
SEA_THEME.deep = { ...SEA_THEME.reef, dirt: '#4a5a92', dirtDk: '#151a3a', pebble: '#364478', pebbleLit: '#8aa0dc', grass: '#6a86c8', grassLit: '#b8d0ff', grassDk: '#34488a', sea: { c: ['#3a62a8', '#1e3678', '#101c48'], hill: ['rgba(14,24,70,.6)', 'rgba(8,14,48,.75)'], tint: '40,70,150', decor: ['tube', 'weed', 'star', 'branch'], ray: 0 } };
SEA_THEME.ice = { ...SEA_THEME.reef, sky: ['#4a7cc0', '#8fbce6', '#e8f4fd'], far: '#8ea4c4', farLit: '#c4d4e8', farSnow: '#ffffff', mid: '#c8d8ea', midLit: '#eaf2fa', dirt: '#94c4ea', dirtDk: '#2e5a8c', pebble: '#7ab0dc', pebbleLit: '#e8f8ff', grass: '#f4fbff', grassLit: '#ffffff', grassDk: '#b8dcf4', sea: { c: ['#9ae4f4', '#4aa4d8', '#2a62a8'], hill: ['rgba(120,180,220,.5)', 'rgba(70,130,190,.6)'], tint: '110,190,240', decor: ['star', 'weed', 'tube', 'star'], ray: .2 } };
SEA_THEME.city = { ...SEA_THEME.reef, sky: ['#5a6ab0', '#a894c8', '#ffd8b8'], sun: { x: .7, y: .2, r: .05, c: '#fff2c8', glow: '#ffd890' }, far: '#8a84b4', farLit: '#b8a8cc', mid: '#7a86b0', midLit: '#a0a8cc', dirt: '#8c9ab4', dirtDk: '#2e3850', pebble: '#6e7c98', pebbleLit: '#c8d4e4', grass: '#9ac8a4', grassLit: '#d4f0cc', grassDk: '#5a8a74', sea: { c: ['#6ad0d8', '#3a8ab0', '#1e4c80'], hill: ['rgba(40,90,130,.28)', 'rgba(24,60,104,.34)'], tint: '70,160,200', decor: ['weed', 'tube', 'star', 'weed'], ray: .16 } };
SEA_THEME.palace = { ...SEA_THEME.reef, sky: ['#3a7ac8', '#8ad0e8', '#fff0c8'], sun: { x: .74, y: .2, r: .05, c: '#fff8d8', glow: '#ffe6a0' }, far: '#8ab8d0', farLit: '#c0dce4', mid: '#7ab4b0', midLit: '#b0dcc8', dirt: '#e0c8a0', dirtDk: '#6a4a30', pebble: '#c8a878', pebbleLit: '#fff0d0', grass: '#3ab8a0', grassLit: '#a0f0d8', grassDk: '#1e7a70', sea: { c: ['#7ae4e0', '#38a4c8', '#1e5a9a'], hill: ['rgba(60,130,150,.35)', 'rgba(34,90,130,.42)'], tint: '80,190,220', decor: ['tube', 'star', 'weed', 'tube'], ray: .2 } };
SEA_THEME.storm = { ...SEA_THEME.reef, sky: ['#2c3060', '#4a5488', '#8a8cb0'], sun: { x: .62, y: .13, r: .001, c: '#fff2c8', glow: '#ffe0a0' }, far: '#3e4674', farLit: '#5a6494', mid: '#38406a', midLit: '#4c5686', cloud: '#8088b0', dirt: '#5a5e7e', dirtDk: '#20223c', pebble: '#484c6a', pebbleLit: '#9096b8', grass: '#5a9a8c', grassLit: '#a4dcc4', grassDk: '#2e5e60', sea: { c: ['#4a86b8', '#2c5490', '#182c5e'], hill: ['rgba(30,50,100,.45)', 'rgba(18,30,72,.55)'], tint: '50,90,160', decor: ['weed', 'tube', 'weed', 'star'], ray: .07 } };
/** 도트 모드에서는 가까운 색의 옛 테마를 빌려 쓴다 */
export const SEA_ALIAS = { reef: 'desert', wreck: 'desert', kelp: 'meadow', pearl: 'dusk', deep: 'cave', ice: 'snow', city: 'castle', palace: 'castle', storm: 'haunt' };

for (const k in SEA_THEME) if (SEA_THEME[k].sea) SEA_THEME[k].sea.k = k;
/* ---------- 물속 배경 ---------- */
export function drawSeaBack(g, S, x, y, w, h, top, ph, t) {   // S = 테마.sea, (x,y,w,h) = 보이는 곳, top = 물 높이
  const y0 = Math.max(y, top); if (y0 >= y + h) return;
  g.save(); g.beginPath(); g.rect(x - 1, y0, w + 2, y + h - y0 + 1); g.clip();
  const q = g.createLinearGradient(0, Math.max(0, top), 0, ph); S.c.forEach((c, i) => q.addColorStop(i / (S.c.length - 1), c)); g.fillStyle = q; g.fillRect(x - 1, y0, w + 2, y + h - y0 + 1);
  const base = y + h;
  if (!drawSeaScene(g, S.k, x, y, w, h, ph)) for (let L = 0; L < 2; L++) {   // 먼 바위 언덕과 산호 그림자 두 겹
    const f = L ? .45 : .22, ox = x * (1 - f), hh = (px) => (L ? 26 : 54) + Math.sin(px * .013 + L * 2) * 16 + Math.sin(px * .031 + L) * 8 + (ph - y - h) * (L ? -.3 : -.14);
    g.fillStyle = S.hill[L]; g.beginPath(); g.moveTo(x - 4, base + 2); for (let i = -4; i <= w + 8; i += 7) g.lineTo(x + i, base - hh(x + i - ox)); g.lineTo(x + w + 8, base + 2); g.fill();
    const n0 = Math.floor((x - ox) / 38) - 1; g.lineCap = 'round'; g.strokeStyle = S.hill[L];
    for (let i = n0; i < n0 + w / 38 + 3; i++) { const wx = i * 38 + H(i, L + 5) * 24, X = wx + ox, Y = base - hh(wx), k = 10 + H(i, L) * 16; if (H(i, L + 9) < .3) continue;
      if (H(i, L + 2) < .55) for (let j = -2; j <= 2; j++) { g.lineWidth = 3 + L; g.beginPath(); g.moveTo(X, Y + 3); g.quadraticCurveTo(X + j * 3, Y - k * .5, X + j * 5, Y - k * (1 - Math.abs(j) * .15)); g.stroke(); }
      else { g.lineWidth = 3.4; for (let j = 0; j < 3; j++) { const sw = Math.sin(t * .02 + i + j) * 4; g.beginPath(); g.moveTo(X + j * 6, Y + 3); g.quadraticCurveTo(X + j * 6 - sw, Y - k, X + j * 6 + sw, Y - k * 1.7); g.stroke(); } } }
  }
  if (S.ray) for (let i = 0; i < 7; i++) {   // 물 위에서 비치는 빛줄기
    const span = w + 200, X = x + ((i * 97 + Math.sin(t * .004 + i) * 20 - x * .3) % span + span) % span - 100, W = 14 + H(i, 3) * 26, y1 = Math.max(top, y - 30), L = 190 + H(i, 4) * 90, a = S.ray * (.5 + .5 * Math.sin(t * .013 + i * 1.9)) * clamp(1.25 - (y - top) / 260);
    if (a <= 0) continue; const r = g.createLinearGradient(0, y1, 0, y1 + L); r.addColorStop(0, `rgba(230,255,255,${a})`); r.addColorStop(1, 'rgba(230,255,255,0)'); g.fillStyle = r; g.beginPath(); g.moveTo(X, y1); g.lineTo(X + W, y1); g.lineTo(X + W * 1.8 - 50, y1 + L); g.lineTo(X - 60, y1 + L); g.fill();
  }
  for (let s = 0; s < 3; s++) {   // 멀리 지나가는 물고기 떼
    const span = w + 260, d = s % 2 ? 1 : -1, X = x + (((t * .22 * d + s * 210 - x * .5) % span) + span) % span - 130, Y = y + h * (.25 + s * .17) + Math.sin(t * .01 + s) * 8; g.fillStyle = S.hill[0];
    for (let i = 0; i < 6; i++) { const fx = X + (H(i, s) - .5) * 60, fy = Y + (H(i, s + 7) - .5) * 26; g.beginPath(); g.ellipse(fx, fy, 4.5, 2, 0, 0, TAU); g.moveTo(fx - d * 4, fy); g.lineTo(fx - d * 7.5, fy - 2.4); g.lineTo(fx - d * 7.5, fy + 2.4); g.fill(); }
  }
  g.restore();
}
/* ---------- 물 앞쪽: 옅은 물빛 · 물결 · 올라가는 방울 ---------- */
export function drawSeaFront(g, S, x, y, w, h, top, t) {
  const y0 = Math.max(y, top); if (y0 >= y + h) return;
  g.fillStyle = `rgba(${S.tint},.13)`; g.fillRect(x - 1, y0, w + 2, y + h - y0 + 1);
  for (let i = 0; i < 16; i++) { const span = w + 40, r = 1 + H(i, 2) * 1.7, Y = y + h - ((t * (.35 + H(i, 1) * .4) + H(i, 6) * 400) % (h + 30)), X = x + (((i * 61 + Math.sin(t * .03 + i) * 5 - x * .8) % span) + span) % span - 20; if (Y < top + 3) continue; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .5; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(X - r * .5, Y - r * .5, .7, .7); }
  if (top > y - 6) {   // 물결
    const wy = i => top + Math.sin(i * .09 + t * .05) * 1.3 + Math.sin(i * .043 - t * .03) * 1.2, x0 = Math.floor(x / 4) * 4;
    g.beginPath(); g.moveTo(x0, top + 7); for (let i = x0; i <= x + w + 4; i += 4) g.lineTo(i, wy(i)); g.lineTo(x + w + 4, top + 7); for (let i = x + w + 4; i >= x0; i -= 6) g.lineTo(i, wy(i) + 4 + Math.sin(i * .2 + t * .04) * 1.2); g.fillStyle = 'rgba(210,250,255,.42)'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.2; g.beginPath(); for (let i = x0; i <= x + w + 4; i += 4) g.lineTo(i, wy(i)); g.stroke();
  }
}
/* ---------- 바닥의 산호·해초 (물속 땅 꼭대기마다) ---------- */
const CC = { branch: [['#ff6f91', '#ffb0c4'], ['#ff8a5c', '#ffc09c'], ['#d86ae8', '#f0b4ff']], tube: [['#a06af0', '#d8baff'], ['#ffb03a', '#ffe08a']], fan: [['#ff9a3c', '#ffd08a'], ['#f0508a', '#ffa0c4']], weed: [['#2fae72', '#7ee0a0'], ['#3a9a4e', '#9ae07a']], star: [['#ffcc33', '#fff0a0']] };
export function drawDecor(g, S, map, x, w, y, h, top, t) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let tx = Math.max(0, Math.floor(x / 16) - 1); tx <= Math.min(map.w - 1, Math.ceil((x + w) / 16) + 1); tx++) for (let ty = Math.max(1, Math.floor(y / 16)); ty <= Math.min(map.h - 1, Math.ceil((y + h) / 16)); ty++) {
    if (map.get(tx, ty) !== 1 || map.get(tx, ty - 1) !== 0 || ty * 16 < top + 20 || H(tx, ty * 7) > .42) continue;
    const k = S.decor[Math.floor(H(tx, ty * 3 + 1) * S.decor.length)], C = CC[k], [c, c2] = C[Math.floor(H(tx, ty + 4) * C.length)], X = tx * 16 + 3 + H(tx, 8) * 10, Y = ty * 16 + 1.5, s = .75 + H(tx, 9) * .55; if (seaDecor(g, k, X, Y, tx)) continue;
    g.save(); g.translate(X, Y); g.scale(s, s); const sw = Math.sin(t * .03 + tx);
    if (k === 'branch') for (const [col, lw] of [['rgba(60,20,50,.75)', 4], [c, 2.7], [c2, .8]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -8); g.lineTo(-1, -15); g.moveTo(0, -5); g.quadraticCurveTo(-6, -6, -7, -12); g.moveTo(0, -7); g.quadraticCurveTo(6, -8, 6.5, -14); g.moveTo(-5.4, -7.6); g.lineTo(-9, -9); g.moveTo(5.6, -10); g.lineTo(9, -11); g.stroke(); }
    else if (k === 'tube') for (const [dx, hh] of [[-5, 9], [4.6, 11], [0, 15]]) { g.fillStyle = c; g.strokeStyle = 'rgba(50,20,70,.8)'; g.lineWidth = .8; g.beginPath(); g.moveTo(dx - 2.2, 0); g.lineTo(dx - 2.8, -hh); g.lineTo(dx + 2.8, -hh); g.lineTo(dx + 2.2, 0); g.fill(); g.stroke(); g.fillStyle = c2; g.beginPath(); g.ellipse(dx, -hh, 2.8, 1.2, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(50,20,70,.7)'; g.beginPath(); g.ellipse(dx, -hh, 1.5, .6, 0, 0, TAU); g.fill(); }
    else if (k === 'fan') { g.rotate(sw * .04); g.fillStyle = c; g.strokeStyle = 'rgba(90,30,30,.8)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-12, -5, -9, -13); g.quadraticCurveTo(0, -20, 9, -13); g.quadraticCurveTo(12, -5, 0, 0); g.fill(); g.stroke(); g.strokeStyle = c2; g.lineWidth = .7; g.beginPath(); for (const a of [-7, -3.5, 0, 3.5, 7]) { g.moveTo(0, -1); g.quadraticCurveTo(a * .5, -8, a, -14); } g.stroke(); }
    else if (k === 'weed') for (let j = -1; j <= 1; j++) for (const [col, lw] of [['rgba(10,60,50,.7)', 3.2], [j ? c : c2, 2]]) { const L = 20 + H(tx, j + 3) * 14; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(j * 3.4, 0); g.bezierCurveTo(j * 3.4 + sw * 3, -L * .35, j * 3.4 - sw * 4, -L * .7, j * 3.4 + Math.sin(t * .03 + tx + j) * 5, -L); g.stroke(); }
    else { g.translate(0, -3); g.fillStyle = c; g.strokeStyle = '#a06a10'; g.lineWidth = .7; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - 1.57 + .2, r = i % 2 ? 2 : 4.6; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = c2; g.beginPath(); g.arc(0, 0, 1.2, 0, TAU); g.fill(); }
    g.restore();
  }
}

/* ---------- 바다 적 ---------- */
export const SEA_ENEMY = {
  blubFish: { name: '이빨 피라냐', hp: 10, ab: null, w: 15, h: 11, ai: 'swim', sp: .7, col: '#ff9a3c' },
  jelly: { name: '해파리 마법사', hp: 12, ab: 'spark', w: 14, h: 15, ai: 'jelly', col: '#c8a0ff' },
  puffer: { name: '가시복', hp: 16, ab: 'bomb', w: 14, h: 13, ai: 'puff', col: '#ffd84a' },
  sawFish: { name: '칼코 물고기', hp: 16, ab: 'sword', w: 20, h: 10, ai: 'saw', sp: .5, col: '#8ab4e0' },
  leafFish: { name: '잎새 해룡', hp: 14, ab: 'ninja', w: 16, h: 12, ai: 'saw', sp: 0, lurk: true, col: '#7ad05a' },
  seaHorse: { name: '새침 해마', hp: 14, ab: 'beam', w: 12, h: 18, ai: 'jelly', shy: true, col: '#ffb84a' },
  spitClam: { name: '퉤퉤 굴', hp: 16, ab: null, w: 18, h: 14, ai: 'spit', col: '#ff9ac8' },
  spinStar: { name: '빙글 불가사리', hp: 14, ab: 'tornado', w: 15, h: 15, ai: 'swim', sp: .85, col: '#ff9a5a' },
  gulper: { name: '초롱 이빨고기', hp: 14, ab: 'ninja', w: 18, h: 12, ai: 'saw', sp: .5, fear: true, col: '#6a80c8' },
  glowJelly: { name: '등불 해파리', hp: 12, ab: 'beam', w: 14, h: 15, ai: 'jelly', shy: true, col: '#7affe0' },
  slidePen: { name: '얼음 등껍질 거북', hp: 14, ab: 'ice', w: 14, h: 17, ai: 'tuck', sp: .5, col: '#4a6ab0' },
  hornFish: { name: '뿔고래', hp: 16, ab: 'ice', w: 20, h: 12, ai: 'saw', sp: .5, col: '#a8dcf4' },
  windFish: { name: '유리머리 물고기', hp: 14, ab: 'spark', w: 17, h: 12, ai: 'saw', sp: .7, col: '#b8c8dc' },
  gearCrab: { name: '태엽 게', hp: 18, ab: 'hammer', w: 16, h: 14, ai: 'tuck', sp: .55, col: '#c87a3a' },
  spearFish: { name: '바위 상어', hp: 16, ab: 'sword', w: 18, h: 13, ai: 'saw', sp: .6, col: '#ff8a4a' },
  drumSnail: { name: '소라 기사', hp: 18, ab: 'hammer', w: 18, h: 18, ai: 'spit', col: '#d84a4a' },
  boltRay: { name: '번개 가오리', hp: 16, ab: 'spark', w: 20, h: 12, ai: 'saw', sp: .7, col: '#7a7ae0' },
  zapCrab: { name: '번쩍 갯가재', hp: 18, ab: 'spark', w: 16, h: 14, ai: 'tuck', sp: .55, col: '#8a6ae0' },
  boneFish: { name: '뼈다귀 물고기', hp: 12, ab: 'cutter', w: 18, h: 10, ai: 'swim', sp: 1.15, col: '#e8f0f4' },
  bubbleShrimp: { name: '방울새우', hp: 12, ab: 'bubble', w: 14, h: 12, ai: 'swim', sp: .45, bub: true, col: '#ff9ab0' },
  barrelCrab: { name: '잠수모 집게', hp: 18, ab: 'hammer', w: 16, h: 14, ai: 'tuck', sp: .5, col: '#c08a4c' },
  mimic: { name: '덥석 상자', hp: 22, ab: 'stone', w: 18, h: 15, ai: 'hop', col: '#c08a4c' },
  urchin: { name: '밤송이 성게', hp: 14, ab: null, w: 14, h: 12, ai: 'still', col: '#5a3a8a' }
};
/** 다른 파일에서 그림을 보태는 적들 */
export const MORE_ENEMY = [];
export function drawSeaEnemy(g, e, t) {
  for (const f of MORE_ENEMY) if (f(g, e, t)) return;
  switch (e.k) {
    case 'blubFish': { const wg = Math.sin(t * .3) * 2.4;
      g.fillStyle = '#ff7a2a'; g.strokeStyle = '#5a2208'; g.lineWidth = .8; g.beginPath(); g.moveTo(-5, -5.5); g.quadraticCurveTo(-9, -9, -12, -11 + wg * .4); g.quadraticCurveTo(-9.5, -5.5, -12, 0 + wg * .4); g.quadraticCurveTo(-9, -2, -5, -5.5); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-3, -10); g.quadraticCurveTo(0, -15.5, 4, -10); g.fill(); g.stroke(); ell(g, 0, -5.6, 7.8, 5.6, '#ff8a30', '#ffd08a', '#5a2208');
      g.save(); g.beginPath(); g.ellipse(0, -5.6, 7.4, 5.2, 0, 0, TAU); g.clip(); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(-3.4, -12, 2.4, 14); g.fillRect(-7.6, -12, 1.8, 14); g.restore();
      eye(g, 4, -6.8, 1.9, 1); g.fillStyle = '#7a2a14'; g.beginPath(); g.ellipse(7.2, -4.2, 1, 1 + Math.sin(t * .12) * .5, 0, 0, TAU); g.fill(); g.fillStyle = '#ffb060'; g.beginPath(); g.moveTo(-1, -4.5); g.lineTo(-4, -2.4 + wg * .4); g.lineTo(0, -2.4); g.fill(); break; }
    case 'jelly': { const p = Math.sin(t * .09), rx = 7.4 + p * .9, ry = 7.2 - p * .8, gl = g.createRadialGradient(0, -8, 1, 0, -8, 15); gl.addColorStop(0, 'rgba(230,190,255,.55)'); gl.addColorStop(1, 'rgba(230,190,255,0)'); g.fillStyle = gl; g.fillRect(-15, -23, 30, 30);
      g.lineCap = 'round'; for (let i = -2; i <= 2; i++) { g.strokeStyle = i % 2 ? '#fff6a0' : '#d8a8ff'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(i * 2.6, -7); g.quadraticCurveTo(i * 2.6 + Math.sin(t * .1 + i) * 2.5, -3, i * 2.6 - Math.sin(t * .1 + i) * 2, 1.5); g.stroke(); }
      const q = g.createLinearGradient(0, -16, 0, -6); q.addColorStop(0, '#f4e0ff'); q.addColorStop(1, '#b07af0'); g.fillStyle = q; g.strokeStyle = '#4a2a80'; g.lineWidth = .8; g.beginPath(); g.ellipse(0, -7.5, rx, ry + 1, 0, Math.PI, TAU); for (let i = 0; i < 4; i++) g.quadraticCurveTo(rx - (i + .5) * rx / 2, -5, rx - (i + 1) * rx / 2, -7.5); g.fill(); g.stroke(); eye(g, 1, -10, 1.4, 1); eye(g, 4, -10, 1.3, 1);
      if (e.zap > 0) { g.strokeStyle = '#fff6a0'; g.lineWidth = 1.1; for (let i = 0; i < 6; i++) { const a = i * 1.047 + t; g.beginPath(); g.moveTo(Math.cos(a) * 9, -8 + Math.sin(a) * 9); g.lineTo(Math.cos(a + .25) * 12, -8 + Math.sin(a + .25) * 12); g.lineTo(Math.cos(a) * 16, -8 + Math.sin(a) * 16); g.stroke(); } } break; }
    case 'puffer': { const k = e.puff || 0, r = 5.6 + k * 5; g.fillStyle = '#e8a020'; g.strokeStyle = '#5a3a08'; g.lineWidth = .7; for (let i = 0; i < 14; i++) { const a = i * TAU / 14, L = r + 1.4 + k * 3.6; g.beginPath(); g.moveTo(Math.cos(a - .16) * r, -6 + Math.sin(a - .16) * r); g.lineTo(Math.cos(a) * L, -6 + Math.sin(a) * L); g.lineTo(Math.cos(a + .16) * r, -6 + Math.sin(a + .16) * r); g.fill(); g.stroke(); }
      g.beginPath(); g.moveTo(-r + 1, -6); g.lineTo(-r - 4, -9.5 + Math.sin(t * .3)); g.lineTo(-r - 4, -2.5 + Math.sin(t * .3)); g.closePath(); g.fill(); g.stroke(); ell(g, 0, -6, r, r, '#f0b428', '#fff0a0', '#5a3a08'); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(r * .1, -6 + r * .55, r * .7, r * .36, 0, 0, TAU); g.fill(); eye(g, r * .42, -7.4, 1.7 + k * .5, 1, k ? 1 : 0); eye(g, r * .82, -7.4, 1.4 + k * .4, 1, k ? 1 : 0); g.fillStyle = '#c0504a'; g.beginPath(); g.arc(r * .72, -4, 1, 0, TAU); g.fill(); break; }
    case 'sawFish': { const wg = Math.sin(t * .3) * 2, shake = e.aim > 0 ? Math.sin(t * 2) * .7 : 0; g.translate(shake, 0); g.fillStyle = '#5a88c0'; g.strokeStyle = '#1a2c4a'; g.lineWidth = .8; g.beginPath(); g.moveTo(-8, -5); g.lineTo(-14, -11 + wg); g.lineTo(-12, -5); g.lineTo(-14, 0 + wg); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-3, -9); g.lineTo(0, -14); g.lineTo(3.5, -9); g.fill(); g.stroke(); ell(g, 0, -5, 9.4, 4.6, '#6a9cd4', '#d0e8ff', '#1a2c4a');
      g.fillStyle = e.aim > 0 ? '#ffd0c0' : '#e8f0fa'; g.beginPath(); g.moveTo(8, -6.5); g.lineTo(19, -5); g.lineTo(8, -3.4); g.closePath(); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(10 + i * 2, -6.2); g.lineTo(11 + i * 2, -8); g.lineTo(12 + i * 2, -6); g.moveTo(10 + i * 2, -3.8); g.lineTo(11 + i * 2, -2); g.lineTo(12 + i * 2, -4); g.fill(); g.stroke(); } eye(g, 5, -6.4, 1.6, 1, 1.2); break; }
    case 'urchin': g.strokeStyle = '#22123e'; g.lineWidth = 1.7; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + .1, L = 9 + Math.sin(t * .06 + i * 2); g.beginPath(); g.moveTo(Math.cos(a) * 4, -6 + Math.sin(a) * 4); g.lineTo(Math.cos(a) * L, -6 + Math.sin(a) * L); g.stroke(); } g.strokeStyle = '#8a64c8'; g.lineWidth = .7; for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + .1; g.beginPath(); g.moveTo(Math.cos(a) * 4, -6 + Math.sin(a) * 4); g.lineTo(Math.cos(a) * 8.2, -6 + Math.sin(a) * 8.2); g.stroke(); } ell(g, 0, -6, 5.4, 5.2, '#4a2a7a', '#9a74d8', '#22123e'); eye(g, .8, -6.6, 1.5, 1, .8); eye(g, 3.8, -6.6, 1.3, 1, .8); break;
    case 'leafFish': { const hid = !(e.aim > 0 || e.dash > 0 || e.rest > 0), wg = Math.sin(t * .1) * 2; g.strokeStyle = '#1e5a2a'; g.lineWidth = .9;
      if (hid) { g.lineCap = 'round'; for (const i of [-1, 0, 1]) for (const [c, w] of [['#1e5a2a', 5], [i ? '#4ab05a' : '#7ad05a', 3.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(i * 5, 1); g.quadraticCurveTo(i * 5 + wg, -9, i * 6 - wg, -17 + Math.abs(i) * 4); g.stroke(); } if (e.t % 190 < 40) { eye(g, -1, -7, 1.3, 1); eye(g, 3, -7, 1.3, 1); } break; }
      g.translate(e.aim > 0 ? Math.sin(t * 2) : 0, 0); g.fillStyle = '#4ab05a'; g.beginPath(); g.moveTo(-6, -6); g.lineTo(-14, -12 + wg); g.lineTo(-11, -6); g.lineTo(-14, 0 + wg); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-5, -10); g.quadraticCurveTo(0, -19, 5, -11); g.fill(); g.stroke(); ell(g, 0, -6, 9, 5.6, '#6ac85a', '#d8f8a0', '#1e5a2a'); g.beginPath(); g.moveTo(-7, -6); g.lineTo(2, -6); g.moveTo(-3, -6); g.lineTo(-5.5, -9); g.moveTo(-3, -6); g.lineTo(-5.5, -3); g.stroke(); eye(g, 5, -7, 1.9, 1, 1.2); break; }
    case 'seaHorse': { const wg = Math.sin(t * .25) * 1.4; g.lineCap = 'round'; for (const [c, w] of [['#7a3a08', 7.4], ['#ffb84a', 5.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(1, -15); g.quadraticCurveTo(-5, -10, 0, -6); g.stroke(); g.lineWidth = w * .62; g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(3, -1, -2, 0); g.quadraticCurveTo(-5, -1, -3, -3); g.stroke(); } g.fillStyle = '#ff7a5a'; g.strokeStyle = '#7a3a08'; g.lineWidth = .8; g.beginPath(); g.moveTo(-4, -12); g.lineTo(-10, -13 + wg); g.lineTo(-9, -7 + wg); g.closePath(); g.fill(); g.stroke(); ell(g, 2, -16, 4.8, 4.2, '#ffb84a', '#fff0b0', '#7a3a08'); g.fillStyle = '#ffb84a'; g.beginPath(); g.roundRect(5, -16.6, 6, 3, 1.2); g.fill(); g.stroke(); g.fillStyle = '#ff7a5a'; g.beginPath(); for (const a of [-1, 1.5, 4]) { g.moveTo(a, -19); g.lineTo(a + .6, -23.5); g.lineTo(a + 2.4, -19); } g.fill(); g.stroke(); eye(g, 3, -16.8, 1.6, 1); if (e.zap > 0) { g.fillStyle = 'rgba(201,160,255,.8)'; g.beginPath(); g.arc(12.5, -15, 2 + Math.sin(t) * .8, 0, TAU); g.fill(); } break; }
    case 'boneFish': { const wg = Math.sin(t * .4) * 2.4; g.strokeStyle = '#2a3a4a'; g.lineCap = 'round'; const P = (lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(3, -5); g.lineTo(-9, -5 + wg * .4); for (let i = 0; i < 4; i++) { const x = 1 - i * 2.8, L = 4.4 - i * .7; g.moveTo(x, -5 - L); g.lineTo(x - 1, -5 + L); } g.moveTo(-9, -5 + wg * .4); g.lineTo(-13, -10 + wg); g.moveTo(-9, -5 + wg * .4); g.lineTo(-13, 0 + wg); g.stroke(); }; P(3.2, '#2a3a4a'); P(1.7, '#f4f8fa'); ell(g, 6, -5.4, 5.6, 5, '#d8e4ea', '#ffffff', '#2a3a4a'); g.fillStyle = '#16202a'; g.beginPath(); g.arc(7, -6.6, 1.8, 0, TAU); g.fill(); g.fillStyle = '#7affe0'; g.beginPath(); g.arc(7.3, -6.6, .8, 0, TAU); g.fill(); g.strokeStyle = '#2a3a4a'; g.lineWidth = .8; g.beginPath(); g.moveTo(11, -3.6); g.lineTo(7, -3); g.moveTo(9.6, -4.2); g.lineTo(9.6, -2.4); g.moveTo(8.2, -4); g.lineTo(8.2, -2.2); g.stroke(); break; }
    case 'bubbleShrimp': { const wg = Math.sin(t * .25); g.strokeStyle = '#7a1a34'; g.lineCap = 'round'; g.lineWidth = .8; g.beginPath(); g.moveTo(5, -9); g.quadraticCurveTo(10, -16, 15, -13 + wg); g.moveTo(5, -8); g.quadraticCurveTo(12, -13, 16, -9 + wg); for (let i = 0; i < 4; i++) { g.moveTo(2 - i * 2.4, -3); g.lineTo(1 - i * 2.4 + wg, 0); } g.stroke(); g.fillStyle = '#ff7a98'; g.beginPath(); g.moveTo(-7, -3); g.lineTo(-13, -6 + wg); g.lineTo(-12, 0 + wg); g.closePath(); g.fill(); g.stroke(); for (let i = 3; i >= 0; i--) ell(g, 3 - i * 3, -6.4 + i * .9, 5.2 - i * .6, 4.6 - i * .5, i % 2 ? '#ff8aa4' : '#ff9ab0', '#ffe0e8', '#7a1a34'); eye(g, 5.4, -8, 1.8, 1); g.fillStyle = '#c0304a'; g.beginPath(); g.arc(8, -5, 1 + (t % 150 < 24 ? 1 : 0), 0, TAU); g.fill(); break; }
    case 'barrelCrab': { const tk = e.tuck > 0 || e.roll > 0; if (e.roll > 0) { g.translate(0, -7.4); g.rotate(t * .3 * (e.face || 1) * (e.face || 1)); g.fillStyle = '#b8743c'; g.strokeStyle = '#3e2010'; g.lineWidth = 1.1; g.beginPath(); g.arc(0, 0, 7.6, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#c8ccd8'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 5.6, 0, TAU); g.stroke(); g.fillStyle = '#ff7a5a'; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill(); break; }
      if (e.tuck > 0) g.translate(Math.sin(t * 2) * .9, 0); const st = Math.sin(t * .3) * 1.4; if (!tk) { g.strokeStyle = '#a02a1a'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); for (const s of [-1, 1]) for (const i of [0, 1]) { g.moveTo(s * 4, -3); g.lineTo(s * (8 + i * 2) + st * (i ? 1 : -1), 0); } g.stroke(); }
      g.fillStyle = '#c08a4c'; g.strokeStyle = '#3e2010'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -15); g.quadraticCurveTo(-9.4, -8, -6, -2); g.lineTo(6, -2); g.quadraticCurveTo(9.4, -8, 6, -15); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#c8ccd8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-7.4, -12); g.lineTo(7.4, -12); g.moveTo(-7.2, -4.6); g.lineTo(7.2, -4.6); g.stroke(); g.fillStyle = '#3a1a10'; g.beginPath(); g.ellipse(1.6, -8.2, 5, 2.9, 0, 0, TAU); g.fill(); eye(g, .4, -8.3, 1.5, 1, .8); eye(g, 4, -8.3, 1.5, 1, .8); if (!tk) for (const s of [-1, 1]) ell(g, s * 9.6, -5 + st * .4 * s, 2.8, 2.4, '#ff7a5a', '#ffc0a8', '#7a1a10'); break; }
    case 'mimic': { const o = e.on ? .4 + .3 * Math.sin(t * .3) : 1; g.strokeStyle = '#3e2010'; g.lineWidth = 1.1; g.fillStyle = '#4a1040'; g.fillRect(-8.4, -12 - o * 5, 16.8, 7 + o * 5); g.fillStyle = '#ff6a8a'; g.beginPath(); g.moveTo(-2, -8); g.quadraticCurveTo(6, -12 - o * 2, 12, -6 + Math.sin(t * .3)); g.quadraticCurveTo(7, -5, 2, -7); g.fill(); g.fillStyle = '#b8743c'; g.beginPath(); g.roundRect(-9, -8.6, 18, 8.6, 1.6); g.fill(); g.stroke(); g.fillStyle = '#ffcc33'; g.fillRect(-7.6, -8.6, 2.8, 8.6); g.fillRect(4.8, -8.6, 2.8, 8.6); g.fillStyle = '#ffffff'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 2.5 - 1.1, -8.6); g.lineTo(i * 2.5, -11.6); g.lineTo(i * 2.5 + 1.1, -8.6); g.fill(); }
      g.save(); g.translate(0, -9.6 - o * 5); g.fillStyle = '#ffffff'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 2.5 - 1.1, 0); g.lineTo(i * 2.5, 2.8); g.lineTo(i * 2.5 + 1.1, 0); g.fill(); } g.fillStyle = '#d08a4a'; g.beginPath(); g.moveTo(-9, .4); g.quadraticCurveTo(-9, -7, 0, -7); g.quadraticCurveTo(9, -7, 9, .4); g.closePath(); g.fill(); g.stroke(); eye(g, 0, -3.4, 2.2, 1, 1); eye(g, 5, -3.4, 2, 1, 1); g.restore(); break; }
    default: return false;
  }
  return true;
}

/* ---------- 구역 조각 (칸 단위). 물 위 0~3줄, 물 4~20줄, 바닥 21줄부터 ---------- */
const TOP = 4, FL = 21, HT = 24, UP = 3;
export const en = (k, x, y) => ({ t: 'enemy', k, x, y });
export const Q = {
  shore: (s) => ({ w: 20, p: [['rect', 0, 4, 9, FL, '#'], ['rect', 9, 7, 11, FL, '#'], ['rect', 11, 11, 13, FL, '#'], ['rect', 13, 16, 15, FL, '#']], e: s ? [{ t: 'sign', x: 1, y: -1.2, s, free: true }] : [] }),
  open: (w, ens = [], rocks = [], ex = []) => ({ w, p: rocks.map(([a, b, c, d, ch]) => ['rect', a, b, c, d, ch || '#']), e: [...ens.map(q => en(...q)), ...ex] }),
  // 산호 기둥 사이 틈으로 요리조리. gaps = 틈이 시작하는 줄 (틈은 5칸)
  slalom: (gaps, ens = [], gap = 5, step = 9) => ({ w: gaps.length * step + 3, p: gaps.flatMap((y, i) => [['rect', 4 + i * step, 0, 7 + i * step, y, '#'], ['rect', 4 + i * step, y + gap, 7 + i * step, FL, '#']]), e: ens.map(q => en(...q)) }),
  // 바위 속 굴: 칸을 파낸다. path = [x0,y0,x1,y1]…
  cave: (w, path, ens = [], ex = []) => ({ w, p: [['rect', 2, 0, w - 2, FL, '#'], ...path.map(r => ['rect', r[0], r[1], r[2], r[3], r[4] || '.'])], e: [...ens.map(q => en(...q)), ...ex] }),
  // 열쇠 동굴: 방 셋에서 열쇠를 모으면 문이 열린다
  vault: (ens = [], hz = []) => ({ w: 46, p: [['rect', 3, 0, 43, FL, '#'], ['rect', 3, 10, 43, 14, '.'],
      ['rect', 7, 14, 11, 17, '.'], ['rect', 6, 15, 18, 20, '.'], ['rect', 19, 6, 23, 10, '.'], ['rect', 12, 3, 24, 7, '.'], ['rect', 30, 14, 34, 17, '.'], ['rect', 24, 15, 35, 20, '.'], ...hz],
    e: [{ t: 'lock', x: 39 }, { t: 'key', x: 16, y: 17 }, { t: 'key', x: 13, y: 4.5 }, { t: 'key', x: 25, y: 17 }, ...ens.map((k, i) => en(k, ...[[10, 18], [17, 5], [29, 18], [27, 12], [14, 12]][i]))] }),
  battle: (...waves) => ({ w: 27, p: [], e: [{ t: 'battle', x: 1, x1: 25, waves }] }),
  // 별 블록으로 막힌 틈: 주먹으로 부순다
  plug: (y, ens = []) => ({ w: 14, p: [['rect', 4, 0, 9, y, '#'], ['rect', 4, y + 4, 9, FL, '#'], ['rect', 5, y, 8, y + 4, 'C']], e: ens.map(q => en(...q)) }),
  // 가짜 벽 속 크리스탈 방
  secret: (id) => ({ w: 20, p: [['rect', 4, 11, 16, FL, '#'], ['rect', 4, 14, 13, 19, 'H'], ['rect', 7, 14, 12, 19, '.'], ['rect', 4, 14, 7, 19, 'H']], e: [{ t: 'crystal', id, x: 10, y: 16 }, { t: 'food', x: 8, y: 17 }] }),
  // 물살: 미는 쪽 화살 방울이 흐른다
  flow: (w, dir, y, ens = [], ex = []) => ({ w, p: [['rect', 1, 0, w - 1, y, '#'], ['rect', 1, y + 6, w - 1, FL, '#'], ...(dir < 0 ? [...Array(Math.floor((w - 6) / 7))].map((_, i) => ['rect', 5 + i * 7, i % 2 ? y : y + 4, 7 + i * 7, i % 2 ? y + 2 : y + 6, '#']) : [])], e: [{ t: 'flow', x: 1, x1: w - 1, y, y1: y + 6, dx: dir }, ...ens.map(q => en(...q)), ...ex] }),
  end: (to, abs, s) => ({ w: 28, p: [['rect', 1, 19, 14, FL, '#']], e: [...(s ? [{ t: 'sign', x: 0, y: 12.5, s, free: true }] : []), ...abs.map((ab, i) => ({ t: 'abStar', ab, x: 3 + i * 2.4, y: 17 })), { t: 'food', x: 18, y: 18 }, { t: 'door', x: 23, y: 19, to, label: to === 'boss' ? '보스' : '다음 구역' }] })
};
export function composeSea(theme, bgm, name, segs, o = {}) {
  const paint = [], ents = []; let x = 0;
  for (const s of segs) { for (const [op, a, y0, x1, y1, c] of s.p) paint.push([op, a + x, y0, x1 + x, y1, c]); for (const e of s.e) ents.push({ ...e, x: e.x + x, ...(e.x1 !== undefined ? { x1: e.x1 + x } : {}) }); x += s.w; }
  // 물 위로 뛰어올라도 화면에 남게 하늘을 UP줄 더 얹는다
  for (const o of paint) { if (o[2]) o[2] += UP; else if (o[4] === 0) continue; o[4] += UP; } for (const e of ents) { if (e.y !== undefined) e.y += UP; if (e.y1 !== undefined) e.y1 += UP; }
  const st = o.start ? [o.start[0], o.start[1] + UP] : segs[0].start || (segs[0].p.length && segs[0].p[0][2] === 4 ? [3, 2 + UP] : [3, 12 + UP]);
  paint.unshift(['rect', 0, FL + UP, x, HT + UP, '#']); return { w: x, h: HT + UP, floor: FL + UP, sea: (o.sea === undefined ? TOP : o.sea) + UP, theme, bgm, name, spawn: st, paint, ents, way: true, rock: !!o.rock, ...(o.dark ? { dark: o.dark } : {}), ...(o.slick ? { slick: true } : {}), ...(o.levels ? { levels: o.levels.map(v => v + UP) } : {}), ...(o.city ? { city: true } : {}) };
}

/* ---------- 2세계 스테이지 ---------- */
const { shore, open, slalom, cave, vault, battle, plug, secret, flow, end } = Q;
export const food = (x, y) => ({ t: 'food', x, y }), cr = (id, x, y) => ({ t: 'crystal', id, x, y }), arena = (theme, k, x, y, o = {}) => { const R = o.rows || 14; return { w: 28, h: R + 3, sea: o.sea === undefined ? -3 : o.sea, theme, bgm: 'boss', spawn: [4, R - 3], arena: true, paint: [['rect', 0, R, 28, R + 3, '#'], ['rect', 0, 0, 1, R, '#'], ['rect', 27, 0, 28, R, '#'], ...(o.p || [])], ents: [{ t: 'boss', k, x, y }, food(3, R - 1), ...(o.e || [])] }; };
export const WORLD2 = {
  '2-1': { id: '2-1', name: '산호 바다', crystals: 5, areas: {
    main: composeSea('reef', 'sea', '산호 바다', [
      shore(), open(22, [['blubFish', 8, 9], ['blubFish', 14, 14], ['swordCrab', 17, 20]], [[9, 18, 13, 21], [18, 16, 21, 21]], [food(11, 17)]),
      slalom([12, 6, 13], [['blubFish', 10, 11], ['jelly', 19, 11]]), open(20, [['jelly', 6, 12], ['jelly', 13, 9], ['urchin', 9, 20], ['urchin', 14, 20]], [[3, 17, 7, 21]], [cr(0, 5, 7)]),
      cave(34, [[2, 6, 10, 11], [7, 6, 11, 19], [7, 15, 22, 19], [18, 5, 22, 19], [18, 5, 32, 9]], [['urchin', 14, 18], ['blubFish', 20, 11], ['puffer', 26, 7]], [food(20, 17)]),
      battle(['blubFish', 'blubFish'], ['jelly', 'blubFish', 'jelly'], ['puffer', 'sawFish']), plug(9, [['sawFish', 11, 14]]),
      flow(30, 1, 9, [['blubFish', 15, 12]], [cr(1, 27, 11)]), open(16, [['puffer', 8, 11], ['swordCrab', 11, 20]], [[5, 15, 9, 21]]), slalom([5, 14, 8], [['sawFish', 10, 12], ['jelly', 19, 13]]), secret(2), end('a2', ['sword', 'spark', 'cutter'])
    ]),
    a2: composeSea('reef', 'sea', '물살 골짜기', [
      open(16, [['blubFish', 11, 10], ['swordCrab', 12, 20]]), vault(['jelly', 'blubFish', 'urchin', 'puffer']), flow(28, 1, 6, [['jelly', 20, 9]]), open(18, [['sawFish', 9, 13], ['urchin', 6, 20], ['urchin', 12, 20]], [[7, 9, 11, 12]], [food(9, 8)]),
      battle(['jelly', 'jelly'], ['sawFish', 'blubFish', 'sawFish'], ['puffer', 'jelly', 'puffer']), flow(33, -1, 11, [['blubFish', 17, 14]]),
      cave(38, [[2, 14, 12, 19], [8, 5, 12, 19], [8, 5, 26, 9], [22, 5, 26, 19], [22, 14, 36, 19], [14, 11, 20, 14], [16, 8, 18, 12, 'C']], [['urchin', 10, 10], ['jelly', 17, 7], ['urchin', 25, 13], ['blubFish', 31, 16]], [cr(3, 16, 12), food(18, 12)]), slalom([7, 13, 5, 12], [['puffer', 10, 11], ['sawFish', 19, 10], ['jelly', 28, 9]]), end('a3', [])
    ]),
    a3: composeSea('reef', 'sea', '문어 선장의 정원', [
      open(18, [['sawFish', 11, 9], ['blubFish', 13, 15]], [[6, 16, 10, 21]]), slalom([13, 5, 13, 5], [['urchin', 9, 20], ['jelly', 18, 11], ['jelly', 27, 12]], 4), plug(12), battle(['sawFish', 'sawFish'], ['puffer', 'jelly', 'puffer'], ['*blubFish', 'blubFish']),
      cave(34, [[2, 5, 9, 9], [5, 5, 9, 19], [5, 15, 16, 19], [12, 9, 16, 19], [12, 9, 24, 13], [20, 9, 24, 19], [20, 15, 32, 19], [26, 6, 31, 12], [28, 12, 30, 15, 'H']], [['urchin', 11, 18], ['puffer', 18, 11], ['sawFish', 26, 17]], [cr(4, 28, 8), food(22, 17)]),
      flow(33, -1, 8, [['jelly', 13, 11], ['blubFish', 24, 11]]), vault(['puffer', 'jelly', 'sawFish', 'blubFish', 'jelly'], [['rect', 14, 17, 15, 20, 'C'], ['rect', 21, 10, 22, 11, '#']]), battle(['jelly', 'blubFish', 'jelly'], ['sawFish', 'puffer', 'sawFish'], ['*puffer']), end('boss', ['sword', 'spark', 'bomb', 'ice', 'cutter'], '문어 선장이 기다려요')
    ]),
    boss: arena('reef', 'octo', 19, 8, { rows: 12 })
  } }
};
