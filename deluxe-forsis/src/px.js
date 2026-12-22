// 그래픽 계층 — pixelcore(MIT) 엔진으로 장면을 '굽고' 매 프레임 빛을 계산해 그린다.
//   · 배경과 지형: 표면마다 모양 × 형태(법선) × 재질로 구운 레이어 → 해·등불·그림자·안개·블룸은 엔진이 계산
//   · 캐릭터·적·아이템: 도트 그림을 매 프레임 G-버퍼에 찍어 같은 빛을 받게 한다
//   · 이펙트: 빛을 내는 fx + 실제 점광원
import {
  createRenderer, bakeScene, layerStack, parseGrid, Z, setFrame,
  rampFrom, buildPalette, registerPalette, hexToLinear, mergeEnv, keyLight,
  shapeRect, shapePoly, shapeEllipse, shapeFn, shapeMask, shapeOp,
  formFlat, formPlane, formRound, formBevel, formRelief, formFacet,
  patternOf, patternSum, paintSurface, bakeOcclusion, valueNoise, hash1, makeStyle, materialId,
} from '../vendor/pixelcore/engine/pixelcore.js';

export { Z, makeStyle, hexToLinear, materialId };

// ---------------------------------------------------------------- 팔레트(어두움 → 밝음 램프)
const R = {
  grass: rampFrom([0x0e2a1a, 0x1f6a34, 0x4fb850, 0x9be07e, 0xe2ffc0], 12),
  dirt: rampFrom([0x1e100a, 0x5a3620, 0x9a6a3e, 0xcf9c66, 0xf2dcb4], 12),
  rock: rampFrom([0x161c2a, 0x46526c, 0x8794ac, 0xc6d2e2, 0xf6fbff], 12),
  leaf: rampFrom([0x0c2418, 0x1e5c38, 0x3c9652, 0x7cc878, 0xd0f0b0], 10),
  cloud: rampFrom([0x5a6c94, 0x9ab0d4, 0xd4e2f4, 0xffffff], 8),
  gold: rampFrom([0x4a2c04, 0xa86c10, 0xf0b828, 0xffe46a, 0xfffbd8], 10),
  ice: rampFrom([0x1c4c74, 0x4a9cd0, 0x9adcf8, 0xdcf6ff, 0xffffff], 9),
  wood: rampFrom([0x2a1608, 0x6a3e1c, 0xa87242, 0xdcaa74, 0xf6deb4], 9),
  volt: rampFrom([0x20104c, 0x5a38b0, 0xa07cf8, 0xd8c4ff, 0xffffff], 9),
  iron: rampFrom([0x12161e, 0x3c4654, 0x6e7a8a, 0xa8b4c2, 0xe8eef4], 9),
  mint: rampFrom([0x0c2e2a, 0x2a7e6a, 0x6fd8b8, 0xc4f7e6, 0xffffff], 9),
  hot: rampFrom([0x4a0c08, 0xb42a18, 0xff6a3a, 0xffb84a, 0xfff2a8], 9),
  pink: rampFrom([0x4a1030, 0xb03a78, 0xff7ab0, 0xffc4dc, 0xffffff], 7),
  skyDay: rampFrom([0x2f86d8, 0x58aee8, 0x8fd3f7, 0xc4e8fb, 0xeef9ff], 12),
  skyDusk: rampFrom([0x17123c, 0x3a2a66, 0x74488a, 0xc06c84, 0xf39a6c, 0xffd49a], 12),
  duskRock: rampFrom([0x120c1e, 0x3a2c52, 0x6a5488, 0xa890c0, 0xe8d8f8], 10),
  duskGrass: rampFrom([0x140e2a, 0x3c3070, 0x7a68b0, 0xb8a4e4, 0xf0e4ff], 10),
  duskDirt: rampFrom([0x140c12, 0x3c2630, 0x6a4a50, 0xa07a78, 0xe0c0b0], 10),
  snow: rampFrom([0x2a3e66, 0x7a9cc8, 0xc8dcf2, 0xeef6ff, 0xffffff], 10),
  frost: rampFrom([0x161a2e, 0x3a4262, 0x6a7896, 0xa6b6cc, 0xe0eaf4], 10),
  pine: rampFrom([0x0a1e22, 0x1a4a4a, 0x2e7a6a, 0x7ab8a8, 0xe4f6f2], 9),
  skyWinter: rampFrom([0x4a78b8, 0x7aa6d8, 0xaed0ee, 0xdcecfa, 0xf6fbff], 10),
  sand: rampFrom([0x5a3414, 0xb07434, 0xe8b45e, 0xf8d890, 0xfff4d0], 7),
  sandstone: rampFrom([0x2e1610, 0x7a3e24, 0xb86a3e, 0xe0a070, 0xf8dcb8], 7),
  cactus: rampFrom([0x0c2414, 0x1e5a30, 0x3e9a4a, 0x8ad07a, 0xe0f8c8], 6),
  basalt: rampFrom([0x120c0e, 0x2e2226, 0x4a3c40, 0x7a6a6a, 0xb8a8a4], 5),
  skyAsh: rampFrom([0x1a0812, 0x3a1020, 0x6a1e24, 0xb03a28, 0xe8682e], 5),
  skyDesert: rampFrom([0x2a7ac8, 0x5aa8e0, 0x9ad0ee, 0xf0dcb0, 0xffe8c0], 7),
};
registerPalette('sgm', buildPalette({ ramps: Object.values(R), colors: [0x000000, 0x0a0c11, 0x173a35, 0xffcc33, 0xff4a2a, 0x3d8a78, 0x2a1408] }));

// ---------------------------------------------------------------- 테마: 재질 램프 + 빛
const THEME = {
  meadow: {
    sky: R.skyDay, grass: R.grass, dirt: R.dirt, far: R.rock, hill: R.leaf, tree: R.leaf, cloud: R.cloud, snow: true,
    haze: { preset: 'day', color: 0xbfe2f8 },
    key: { azimuth: 55, elevation: 52 },
    env: {
      sky: { top: [0.03, 0.24, 0.68], bottom: [0.75, 0.9, 1.0] },
      ambient: { near: [0.26, 0.31, 0.42], far: [0.42, 0.5, 0.62] },
      sun: { color: [1.0, 0.95, 0.82], intensity: 1.35 },
      gi: { sky: [0.16, 0.2, 0.28], skyBelow: 0.2, emissiveGain: 2.2 },
      rim: { plane: true, width: 1, color: [1.0, 0.96, 0.8], gain: 0.9 },
      bloom: { threshold: 0.95, intensity: 1.1, radius: 5, halo: 0, quant: 0.05 },
      litClamp: 1.05, toe: [0.02, 0.03, 0.05, 5], actorLight: [0.2, 0.22, 0.26], emissiveGain: 0.6,
    },
  },
  dusk: {
    sky: R.skyDusk, grass: R.duskGrass, dirt: R.duskDirt, far: R.duskRock, hill: R.duskRock, tree: R.duskRock, cloud: R.skyDusk, snow: false,
    haze: { color: 0xb46a78, to: 0.6 },
    key: { azimuth: 150, elevation: 24, behind: true },
    env: {
      sky: { top: [0.012, 0.008, 0.05], bottom: [0.9, 0.34, 0.16] },
      ambient: { near: [0.11, 0.09, 0.19], far: [0.3, 0.2, 0.32] },
      sun: { color: [1.0, 0.56, 0.3], intensity: 1.2 },
      gi: { sky: [0.1, 0.06, 0.14], skyBelow: 0.15, emissiveGain: 2.6 },
      rim: { plane: true, width: 1, color: [1.0, 0.6, 0.34], gain: 1.2 },
      bloom: { threshold: 0.9, intensity: 1.4, radius: 6, halo: 0, quant: 0.05 },
      litClamp: 0.8, toe: [0.02, 0.016, 0.04, 5], actorLight: [0.16, 0.13, 0.2], emissiveGain: 0.6,
    },
  },
};
THEME.snow = {
  sky: R.skyWinter, grass: R.snow, dirt: R.frost, far: R.rock, hill: R.pine, tree: R.pine, cloud: R.cloud, snow: true,
  haze: { preset: 'day', color: 0xd8e8f8 },
  key: { azimuth: 40, elevation: 40 },
  env: {
    sky: { top: [0.1, 0.26, 0.6], bottom: [0.86, 0.93, 1.0] },
    ambient: { near: [0.3, 0.35, 0.48], far: [0.5, 0.56, 0.7] },
    sun: { color: [0.95, 0.96, 1.0], intensity: 1.2 },
    gi: { sky: [0.2, 0.24, 0.34], skyBelow: 0.3, emissiveGain: 2.2 },
    rim: { plane: true, width: 1, color: [0.9, 0.96, 1.0], gain: 0.8 },
    bloom: { threshold: 0.95, intensity: 1.0, radius: 5, halo: 0, quant: 0.05 },
    litClamp: 1.0, toe: [0.03, 0.04, 0.07, 5], actorLight: [0.22, 0.24, 0.3], emissiveGain: 0.6,
  },
};
THEME.desert = {
  sky: R.skyDesert, grass: R.sand, dirt: R.sandstone, far: R.sandstone, hill: R.sand, tree: R.cactus, cloud: R.cloud, snow: false,
  haze: { preset: 'day', color: 0xf4d8a8 },
  key: { azimuth: 60, elevation: 58 },
  env: {
    sky: { top: [0.06, 0.3, 0.7], bottom: [0.96, 0.86, 0.66] },
    ambient: { near: [0.32, 0.28, 0.24], far: [0.55, 0.48, 0.4] },
    sun: { color: [1.0, 0.92, 0.76], intensity: 1.4 },
    gi: { sky: [0.2, 0.18, 0.14], skyBelow: 0.25, emissiveGain: 2.2 },
    rim: { plane: true, width: 1, color: [1.0, 0.9, 0.7], gain: 0.9 },
    bloom: { threshold: 0.95, intensity: 1.1, radius: 5, halo: 0, quant: 0.05 },
    litClamp: 1.05, toe: [0.03, 0.025, 0.02, 5], actorLight: [0.24, 0.22, 0.2], emissiveGain: 0.6,
  },
};
THEME.volcano = {
  sky: R.skyAsh, grass: R.basalt, dirt: R.duskDirt, far: R.basalt, hill: R.duskDirt, tree: R.basalt, cloud: R.skyAsh, snow: false,
  haze: { color: 0x8a3a30, to: 0.55 },
  key: { azimuth: 140, elevation: 30, behind: true },
  env: {
    sky: { top: [0.03, 0.01, 0.03], bottom: [0.8, 0.3, 0.14] },
    ambient: { near: [0.16, 0.1, 0.1], far: [0.36, 0.2, 0.18] },
    sun: { color: [1.0, 0.6, 0.34], intensity: 1.15 },
    gi: { sky: [0.12, 0.06, 0.06], skyBelow: 0.15, emissiveGain: 2.6 },
    rim: { plane: true, width: 1, color: [1.0, 0.55, 0.3], gain: 1.1 },
    bloom: { threshold: 0.9, intensity: 1.3, radius: 6, halo: 0, quant: 0.05 },
    litClamp: 0.9, toe: [0.02, 0.015, 0.02, 5], actorLight: [0.2, 0.15, 0.15], emissiveGain: 0.7,
  },
};
THEME.forest = {
  sky: R.skyDay, grass: R.grass, dirt: R.dirt, far: R.pine, hill: R.leaf, tree: R.pink, cloud: R.cloud, snow: false,
  haze: { preset: 'day', color: 0xbfe8d0 },
  key: { azimuth: 55, elevation: 50 },
  env: {
    sky: { top: [0.1, 0.36, 0.4], bottom: [0.84, 0.94, 0.8] },
    ambient: { near: [0.24, 0.32, 0.3], far: [0.4, 0.52, 0.48] },
    sun: { color: [1.0, 0.96, 0.84], intensity: 1.3 },
    gi: { sky: [0.16, 0.18, 0.24], skyBelow: 0.2, emissiveGain: 2.4 },
    rim: { plane: true, width: 1, color: [0.9, 1.0, 0.8], gain: 1.0 },
    bloom: { threshold: 0.92, intensity: 1.2, radius: 5, halo: 0, quant: 0.05 },
    litClamp: 1.0, toe: [0.02, 0.025, 0.04, 5], actorLight: [0.2, 0.2, 0.24], emissiveGain: 0.6,
  },
};
THEME.sky = {
  sky: R.skyDay, grass: R.cloud, dirt: R.cloud, far: R.cloud, hill: R.cloud, tree: R.cloud, cloud: R.cloud, snow: true,
  haze: { preset: 'day', color: 0xe0f0ff },
  key: { azimuth: 50, elevation: 55 },
  env: {
    sky: { top: [0.06, 0.3, 0.8], bottom: [0.92, 0.97, 1.0] },
    ambient: { near: [0.34, 0.38, 0.48], far: [0.55, 0.6, 0.72] },
    sun: { color: [1.0, 0.98, 0.92], intensity: 1.3 },
    gi: { sky: [0.16, 0.18, 0.24], skyBelow: 0.2, emissiveGain: 2.4 },
    rim: { plane: true, width: 1, color: [1.0, 1.0, 0.95], gain: 1.0 },
    bloom: { threshold: 0.92, intensity: 1.2, radius: 5, halo: 0, quant: 0.05 },
    litClamp: 1.0, toe: [0.02, 0.025, 0.04, 5], actorLight: [0.2, 0.2, 0.24], emissiveGain: 0.6,
  },
};
THEME.haunt = {
  sky: R.skyDusk, grass: R.duskGrass, dirt: R.duskDirt, far: R.duskRock, hill: R.duskRock, tree: R.duskRock, cloud: R.skyDusk, snow: false,
  haze: { color: 0x5a3a7a, to: 0.6 },
  key: { azimuth: 150, elevation: 30, behind: true },
  env: {
    sky: { top: [0.01, 0.01, 0.05], bottom: [0.3, 0.2, 0.42] },
    ambient: { near: [0.1, 0.08, 0.18], far: [0.22, 0.18, 0.34] },
    sun: { color: [0.75, 0.72, 1.0], intensity: 0.9 },
    gi: { sky: [0.16, 0.18, 0.24], skyBelow: 0.2, emissiveGain: 2.4 },
    rim: { plane: true, width: 1, color: [0.7, 0.6, 1.0], gain: 1.0 },
    bloom: { threshold: 0.92, intensity: 1.2, radius: 5, halo: 0, quant: 0.05 },
    litClamp: 1.0, toe: [0.02, 0.025, 0.04, 5], actorLight: [0.2, 0.2, 0.24], emissiveGain: 0.6,
  },
};
THEME.castle = {
  sky: R.skyDusk, grass: R.frost, dirt: R.iron, far: R.duskRock, hill: R.duskRock, tree: R.duskRock, cloud: R.skyDusk, snow: false,
  haze: { color: 0x9a6a8a, to: 0.6 },
  key: { azimuth: 140, elevation: 28, behind: true },
  env: {
    sky: { top: [0.02, 0.02, 0.08], bottom: [0.85, 0.42, 0.46] },
    ambient: { near: [0.14, 0.12, 0.2], far: [0.3, 0.24, 0.36] },
    sun: { color: [1.0, 0.8, 0.7], intensity: 1.1 },
    gi: { sky: [0.16, 0.18, 0.24], skyBelow: 0.2, emissiveGain: 2.4 },
    rim: { plane: true, width: 1, color: [1.0, 0.75, 0.6], gain: 1.0 },
    bloom: { threshold: 0.92, intensity: 1.2, radius: 5, halo: 0, quant: 0.05 },
    litClamp: 1.0, toe: [0.02, 0.025, 0.04, 5], actorLight: [0.2, 0.2, 0.24], emissiveGain: 0.6,
  },
};
THEME.cave = {
  sky: R.frost, grass: R.frost, dirt: R.iron, far: R.volt, hill: R.frost, tree: R.ice, cloud: R.frost, snow: false, cave: true,
  haze: { color: 0x2a3a6a, to: 0.6 },
  key: { azimuth: 150, elevation: 34, behind: true },
  env: {
    sky: { top: [0.005, 0.008, 0.03], bottom: [0.08, 0.14, 0.3] },
    ambient: { near: [0.1, 0.12, 0.2], far: [0.18, 0.22, 0.36] },
    sun: { color: [0.6, 0.85, 1.0], intensity: 0.8 },
    gi: { sky: [0.1, 0.14, 0.24], skyBelow: 0.2, emissiveGain: 2.8 },
    rim: { plane: true, width: 1, color: [0.6, 0.9, 1.0], gain: 1.1 },
    bloom: { threshold: 0.88, intensity: 1.4, radius: 6, halo: 0, quant: 0.05 },
    litClamp: 0.95, toe: [0.02, 0.025, 0.05, 5], actorLight: [0.2, 0.22, 0.3], emissiveGain: 0.7,
  },
};
const PLANES = [{ name: 'near', z: 0.68 }, { name: 'mid', z: 0.8 }, { name: 'far', z: 0.92 }];
const STACKS = {};
function stackOf(name) {
  return STACKS[name] || (STACKS[name] = layerStack({ planes: PLANES, near: 0, sky: true, haze: THEME[name].haze, quiet: true }));
}
function envOf(name) {
  const th = THEME[name], st = stackOf(name);
  const env = st.apply(mergeEnv({ palette: 'sgm', areas: [], lights: { wobble: 0.15, dither: 0.02 }, grade: { dither: 0.03, ditherFar: 0 }, ...th.env }, keyLight(th.key)));
  return env;
}

// ---------------------------------------------------------------- 굽기
const TILE = 16;
const hashI = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function bakeArea(A, view) {
  const { map, theme, signs, doors, seed } = A, th = THEME[theme], st = stackOf(theme);
  const ground = (x, y) => { const v = map.get(x, y); return v === 1 || v === 9; };
  const rows = [];
  for (let y = 0; y < map.h * 2; y++) { let s = ''; for (let x = 0; x < map.w * 2; x++) s += ground(x >> 1, y >> 1) ? '#' : '.'; rows.push(s); }
  const grid = parseGrid(rows);
  const baked = bakeScene({
    seed, view, grid, layers: st.layers,
    stages: [
      { name: 'sky', paint(ctx) { paintSky(ctx.layers.sky, th, seed); } },
      { name: 'far', paint(ctx) { paintFar(ctx.layers.far, th, st.planes[2], seed); } },
      { name: 'mid', paint(ctx) { paintHills(ctx.layers.mid, th, st.planes[1], seed + 11, 0.3, 0.1, true); } },
      { name: 'near', paint(ctx) { paintHills(ctx.layers.near, th, st.planes[0], seed + 23, 0.17, 0.06, false); } },
      {
        name: 'surface', paint(ctx) {
          const P = ctx.layers.surface, s = ctx.surface;
          // 땅: 흙 단면(지층) 위에 위쪽을 보는 풀 면
          const body = shapeMask(s.solid, s.w, s.h);
          paintSurface(P, body, formRelief({ surface: s, round: 5, bumps: [[0.05, 4], [0.14, 1.4]], seed }),
            { ramp: th.dirt, body: 5, pattern: patternSum(patternOf('courses', { cell: [26, 7], seed: seed + 1 }), patternOf('clumps', { cell: [9, 6], gap: 0.06, seed: seed + 2 })), wear: 0.3, occ: 255, seed: seed + 1 }, { z: Z.SURFACE });
          const deep = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] > 30 ? 1 : 0));
          paintSurface(P, deep, formRelief({ surface: s, round: 5, bumps: [[0.05, 4], [0.14, 1.4]], seed }),
            { ramp: th.dirt, body: 3, pattern: patternOf('courses', { cell: [34, 9], seed: seed + 3 }), wear: 0.2, occ: 255, seed: seed + 3 }, { z: Z.SURFACE, ztest: false });
          const turf = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 4 + ((hashI(x >> 1, 7) * 3) | 0) ? 1 : 0));
          paintSurface(P, turf, formPlane({ pitch: 62 }), { ramp: th.grass, body: 5, pattern: patternOf('marks', { amount: 0.5, seed: seed + 4 }), occ: 255, seed: seed + 4 }, { z: Z.SURFACE, ztest: false });
          const lip = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 1 ? 1 : 0));
          paintSurface(P, lip, formPlane({ pitch: 75 }), { ramp: th.grass, body: 7, occ: 255 }, { z: Z.SURFACE, ztest: false });
          // 풀잎: 땅 윗면에서 솟은 2~4px 포기 (충돌 없음)
          P.brush({ z: Z.SURFACE, occ: 0, ny: -0.8, nx: 0 });
          for (let x = 0; x < s.w; x++) for (let y = 1; y < s.h; y++) {
            if (!(s.solid[y * s.w + x] && s.up[y * s.w + x] === 1)) continue;
            if (map.get((x / TILE) | 0, ((y - 1) / TILE) | 0)) continue;
            const hgt = (hashI(x, y * 3) * 3.4) | 0;
            for (let k = 1; k <= hgt; k++) P.put(x, y - k, th.grass[k === hgt ? 8 : 6]);
          }
          paintTiles(P, map, th, seed);
          paintProps(P, th, signs, doors, seed);
          bakeOcclusion(P);
        },
      },
    ],
  });
  return baked;
}

function paintSky(S, th, seed) {
  // 계단식 색 띠의 하늘 + 해 + 구름 (하늘은 빛을 받지 않는 면: 그린 색이 그대로 나온다)
  const n = th.sky.length, top = th === THEME.dusk;
  S.brush({ z: 1 });
  for (let y = 0; y < S.h; y++) {
    const k = y / (S.h - 1), i = Math.min(n - 1, Math.floor(Math.pow(k, top ? 0.9 : 1.15) * n));
    S.rect(0, y, S.w, 1, th.sky[i]);
  }
  if (th === THEME.dusk) {
    for (let i = 0; i < 70; i++) { const x = (hashI(i, 1) * S.w) | 0, y = (hashI(i, 2) * S.h * 0.5) | 0; S.put(x, y, i % 3 ? 0xfff6dc : 0xc8d8ff); }
  }
  if (th.cave) {   // 동굴: 해·구름 대신 천장에서 늘어진 종유석과 반짝이는 수정 점
    const dk = th.sky[0], c1 = th.cloud[2], c2 = th.cloud[Math.min(th.cloud.length - 1, 5)], gl = th.tree[th.tree.length - 1];
    S.rect(0, 0, S.w, 6, dk);
    for (let x = 0, i = 0; x < S.w; i++) {
      const w = 3 + ((hashI(i, seed + 31) * 6) | 0), len = 10 + ((hashI(i, seed + 32) * 46) | 0);
      for (let y = 0; y < len; y++) { const hw = Math.max(0, Math.round(w * (1 - y / len))); S.rect(x - hw, 5 + y, hw * 2 + 1, 1, dk); if (hw > 0) S.rect(x - hw, 5 + y, Math.max(1, hw >> 1), 1, c1); }
      if (hashI(i, seed + 33) < 0.45) { S.brush({ z: 1, emis: 160 }); S.put(x, 5 + len - 2, gl); S.brush({ z: 1, emis: 0 }); }
      x += w * 2 + 3 + ((hashI(i, seed + 34) * 14) | 0);
    }
    S.brush({ z: 1, emis: 120 });
    for (let i = 0; i < 40; i++) S.put((hashI(i, seed + 40) * S.w) | 0, (8 + hashI(i, seed + 41) * S.h * 0.6) | 0, i % 3 ? c2 : gl);
    S.brush({ z: 1, emis: 0 });
    return;
  }
  // 해
  const sx = Math.round(S.w * (th === THEME.dusk ? 0.3 : 0.72)), sy = Math.round(S.h * (th === THEME.dusk ? 0.6 : 0.22));
  S.brush({ z: 1, emis: 140 });
  S.disc(sx, sy, th === THEME.dusk ? 13 : 9, th === THEME.dusk ? 0xffd49a : 0xfff4c8);
  S.brush({ z: 1, emis: 0 });
  // 구름: 둥근 덩어리 몇 개를 겹친 판 (밑면은 한 단계 어둡게)
  const cl = th.cloud, hi = cl[cl.length - 1], lo = cl[cl.length - 3], band = th === THEME.dusk ? [0.3, 0.62] : [0.08, 0.42];
  for (let i = 0; i < 7; i++) {
    const x = Math.round((i + 0.2 + hashI(i, seed) * 0.6) * S.w / 7), y = Math.round(S.h * (band[0] + hashI(i, seed + 5) * (band[1] - band[0])));
    const k = 0.7 + hashI(i, seed + 9) * 0.7;
    for (const [dx, dy, r] of [[0, 2, 7], [11, -1, 9], [23, 2, 7], [34, 3, 5]]) S.disc(x + dx * k, y + dy * k + 2, r * k, lo);
    for (const [dx, dy, r] of [[0, 0, 7], [11, -4, 9], [23, 0, 7], [34, 2, 5]]) S.disc(x + dx * k, y + dy * k, r * k, hi);
    S.rect(Math.round(x), Math.round(y), Math.round(34 * k), Math.round(6 * k), hi);
    S.rect(Math.round(x - 2 * k), Math.round(y + 7 * k), Math.round(38 * k), Math.max(1, Math.round(2 * k)), lo);
  }
}

/** 먼 산: 깎인 면이 있는 바위 덩어리, 봉우리엔 눈 */
function paintFar(F, th, plane, seed) {
  const top = new Int16Array(F.w), base = F.h - 46;
  for (let x = 0; x < F.w; x++) {
    const h = 0.5 * valueNoise(x * 0.012, 0, seed) + 0.35 * Math.abs(valueNoise(x * 0.035, 3, seed) - 0.5) * 2 + 0.12 * valueNoise(x * 0.11, 5, seed);
    top[x] = Math.round(base - 14 - h * 52);
  }
  const ridge = shapeFn(0, 0, F.w, F.h, (x, y) => (y >= top[x] ? 1 : 0));
  paintSurface(F, ridge, formFacet(formRelief({ shape: ridge, round: 18, bumps: [[0.03, 9], [0.09, 3]], seed }), { cell: 14, seed }),
    { ramp: th.far, body: 5, pattern: patternOf('grain', { cell: [40, 6], small: 0, seed: seed + 5 }), detail: plane.detail, seed });
  if (th.snow) {
    const snow = shapeFn(0, 0, F.w, F.h, (x, y) => (y >= top[x] && y < top[x] + Math.max(0, (base - 36 - top[x]) * 0.45) + (hashI(x >> 1, 3) * 2 | 0) ? 1 : 0));
    paintSurface(F, snow, formRelief({ shape: ridge, round: 18, bumps: [[0.03, 9], [0.09, 3]], seed }), { ramp: th.far, body: 9, detail: plane.detail, seed }, { ztest: false });
  }
}

/** 언덕: 부드러운 덩어리 + 둥근 나무(인스턴스마다 크기·모양이 다르다) */
function paintHills(M, th, plane, seed, amp, base, trees) {
  const top = new Int16Array(M.w), b0 = M.h - 40 - base * M.h;
  for (let x = 0; x < M.w; x++) top[x] = Math.round(b0 - amp * 60 * (0.6 * valueNoise(x * 0.01, 1, seed) + 0.4 * valueNoise(x * 0.027, 4, seed)));
  const hill = shapeFn(0, 0, M.w, M.h, (x, y) => (y >= top[x] ? 1 : 0));
  paintSurface(M, hill, formRelief({ shape: hill, round: 14, bumps: [[0.04, 5], [0.11, 1.8]], seed }),
    { ramp: th.hill, body: trees ? 4 : 5, pattern: patternOf('clumps', { cell: [14, 8], gap: 0.05, seed }), detail: plane.detail, seed });
  let x = 8 + ((hashI(seed, 1) * 20) | 0);
  for (let i = 0; x < M.w - 8; i++) {
    const r = Math.round((trees ? 7 : 5) + hashI(i, seed + 2) * (trees ? 7 : 4)), gy = top[Math.min(M.w - 1, x)] + 2;
    if (hashI(i, seed + 3) < (trees ? 0.75 : 0.5)) {
      if (th.cave) {   // 수정 덤불: 뾰족한 수정 두세 개
        const n = 2 + ((hashI(i, seed + 4) * 2) | 0);
        for (let k = 0; k < n; k++) {
          const cx = x + Math.round((k - (n - 1) / 2) * r * 0.55), h = Math.round(r * (1.2 + hashI(i * 5 + k, seed + 5) * 1.1)), w = Math.max(2, Math.round(r * 0.28)), lean = Math.round((k - (n - 1) / 2) * r * 0.3);
          paintSurface(M, shapePoly([cx - w, gy, cx + w, gy, cx + w + lean, gy - h + w, cx + lean, gy - h, cx - w + lean, gy - h + w]), formPlane({ pitch: -20 }),
            { ramp: th.tree, body: 5 + (k & 1), detail: plane.detail, seed: seed + i }, { ztest: false });
          paintSurface(M, shapePoly([cx - w, gy, cx, gy, cx + lean, gy - h, cx - w + lean, gy - h + w]), formPlane({ pitch: -20 }),
            { ramp: th.tree, body: 8, detail: plane.detail, seed: seed + i }, { ztest: false });
        }
      } else if (trees) {
        const tw = Math.max(2, r >> 2), th2 = r + 2;
        paintSurface(M, shapeRect(x - (tw >> 1), gy - th2, tw, th2), formRound({ of: 'cylinder', box: [x - (tw >> 1), gy - th2, tw, th2] }), { ramp: th.dirt, body: 3, detail: plane.detail });
        const lobes = 2 + ((hashI(i, seed + 4) * 3) | 0);
        for (let k = 0; k < lobes; k++) {
          const lx = x + Math.round((k - (lobes - 1) / 2) * r * 0.7), ly = gy - th2 - Math.round(r * (0.5 + 0.5 * hashI(i * 7 + k, seed + 5))), lr = Math.round(r * (0.75 + 0.35 * hashI(i * 3 + k, seed + 6)));
          paintSurface(M, shapeEllipse(lx, ly, lr, Math.round(lr * 0.9)), formRound({ of: 'sphere', box: [lx - lr, ly - lr, lr * 2, lr * 2], tilt: [0.7, -0.35] }),
            { ramp: th.tree, body: 4 + (k & 1), pattern: patternOf('clumps', { cell: [5, 4], gap: 0.1, seed: seed + i }), detail: plane.detail, seed: seed + i }, { ztest: false });
        }
      } else {
        const w = r * 2 + 2;
        paintSurface(M, shapeEllipse(x, gy - 1, w, r), formRound({ of: 'dome', box: [x - w, gy - 1 - r, w * 2, r * 2], tilt: [0.7, -0.35] }),
          { ramp: th.tree, body: 5, pattern: patternOf('clumps', { cell: [6, 4], gap: 0.1, seed: seed + i }), detail: plane.detail, seed: seed + i }, { ztest: false });
      }
    }
    x += r * 2 + 6 + ((hashI(i, seed + 8) * 26) | 0);
  }
}

const STAR5 = (cx, cy, r) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr)); } return shapePoly(p); };

/** 타일 한 칸을 그린다 (블록 종류마다 형태와 재질이 다르다) */
function paintTile(P, v, x, y, tx, ty, th, seed) {
  const sd = seed + tx * 31 + ty * 17, box = shapeRect(x, y, TILE, TILE), o = { z: Z.SURFACE, origin: [x, y] };
  if (v === 2) { // 구름 발판: 둥근 덩어리 셋
    const m = { ramp: R.cloud, body: 4, occ: 0, light: { transl: 0.3 } };
    for (const [cx, cy, rx, ry] of [[4, 6, 4, 4], [9, 5, 5, 5], [13, 7, 3, 3]])
      paintSurface(P, shapeEllipse(x + cx, y + cy, rx, ry), formRound({ of: 'sphere', box: [x + cx - rx, y + cy - ry, rx * 2, ry * 2], tilt: [0.6, -0.25] }), m, { z: Z.SURFACE });
    paintSurface(P, shapeRect(x + 2, y + 6, 12, 4), formPlane({ pitch: -40 }), { ramp: R.cloud, body: 3, occ: 0 }, { z: Z.SURFACE + 0.004 });
    return;
  }
  if (v === 3) { // 가시: 두 면이 서로 다른 빛을 받는 쇠 송곳
    const m = { ramp: R.iron, occ: 0, light: { gloss: 0.6 } };
    for (let i = 0; i < 3; i++) {
      const c = x + 2.5 + 5.5 * i, b = y + 13;
      paintSurface(P, shapePoly([c, y + 2, c - 3, b, c, b]), formPlane({ yaw: 50 }), { ...m, body: 6 }, { z: Z.SURFACE });
      paintSurface(P, shapePoly([c, y + 2, c, b, c + 3, b]), formPlane({ yaw: -50 }), { ...m, body: 3 }, { z: Z.SURFACE });
    }
    paintSurface(P, shapeRect(x, y + 13, TILE, 3), formBevel(shapeRect(x, y + 13, TILE, 3), { width: 1 }), { ramp: R.iron, body: 3, occ: 255 }, { z: Z.SURFACE });
    return;
  }
  const bevel = (w, p) => formBevel(box, { width: w, profile: p || 'bevel' });
  if (v === 4) { // 별 블록
    paintSurface(P, box, bevel(2, 'round'), { ramp: R.gold, body: 4, occ: 255, light: { gloss: 0.5 } }, o);
    paintSurface(P, STAR5(x + 8, y + 8.5, 5.5), formFlat(), { ramp: R.gold, body: 7, occ: 255, emis: 26 }, { z: Z.SURFACE - 0.008 });
  } else if (v === 5) { // 얼음
    paintSurface(P, box, bevel(2), { ramp: R.ice, body: 4, pattern: patternOf('streaks', { cell: [9, 2], amount: 0.5, seed: sd }), occ: 255, light: { gloss: 0.8, transl: 0.5, receive: 0.8 } }, o);
  } else if (v === 6) { // 바위
    paintSurface(P, box, formFacet(bevel(3, 'round'), { cell: 6, seed: sd }), { ramp: R.rock, body: 4, pattern: patternOf('cells', { cell: [7, 9], cracks: 0.6, seed: sd }), wear: 0.4, occ: 255, seed: sd }, o);
  } else if (v === 7) { // 나무 문
    paintSurface(P, box, bevel(1), { ramp: R.wood, body: 4, pattern: patternOf('boards', { cell: [16, 5], seed: sd }), wear: 0.3, occ: 255, seed: sd }, o);
    P.brush({ z: Z.SURFACE - 0.008, occ: 255 }); P.rect(x + 3, y + 3, 1, 1, R.iron[7]); P.rect(x + 12, y + 12, 1, 1, R.iron[7]);
  } else if (v === 8) { // 전기 블록: 번개 무늬가 스스로 빛난다
    paintSurface(P, box, bevel(2), { ramp: R.volt, body: 3, pattern: patternOf('panels', { cell: [8, 8], seed: sd }), occ: 255, light: { gloss: 0.4 } }, o);
    paintSurface(P, shapePoly([x + 9, y + 3, x + 5, y + 9, x + 8, y + 9, x + 6, y + 13, x + 11, y + 7, x + 8, y + 7]), formFlat(), { ramp: R.gold, body: 8, occ: 255, emis: 120 }, { z: Z.SURFACE - 0.008 });
  } else if (v === 10) { // 균열 철벽
    paintSurface(P, box, bevel(2), { ramp: R.iron, body: 3, pattern: patternOf('panels', { cell: [8, 8], seed: sd }), wear: 0.5, occ: 255, seed: sd, light: { gloss: 0.5 } }, o);
    P.brush({ z: Z.SURFACE - 0.004, occ: 255 });
    for (const [a, b] of [[3, 3], [12, 3], [3, 12], [12, 12]]) P.rect(x + a, y + b, 1, 1, R.iron[7]);
    P.line(x + 5, y + 4, x + 8, y + 8, R.iron[0]); P.line(x + 8, y + 8, x + 6, y + 12, R.iron[0]); P.line(x + 8, y + 8, x + 11, y + 9, R.iron[0]);
  }
}
function paintTiles(P, map, th, seed) {
  for (let ty = 0; ty < map.h; ty++) for (let tx = 0; tx < map.w; tx++) {
    const v = map.get(tx, ty);
    if (v >= 2 && v !== 9) paintTile(P, v, tx * TILE, ty * TILE, tx, ty, th, seed);
  }
  P.brush({ z: Z.SURFACE, occ: 255, emis: 0 });
}

/** 팻말과 문: 뒤쪽 벽 깊이(빛을 가리지 않는다) */
function paintProps(P, th, signs, doors, seed) {
  for (const sg of signs) {
    const x = Math.round(sg.x), y = Math.round(sg.y - 7), w = sg.w;
    const post = [x + 5, y + 13, 3, 31];
    paintSurface(P, shapeRect(...post), formRound({ of: 'cylinder', box: post }), { ramp: R.wood, body: 3, occ: 0 }, { z: Z.WALL });
    const b = shapeRect(x - 1, y - 1, w + 2, 16);
    paintSurface(P, b, formBevel(b, { width: 1 }), { ramp: R.wood, body: 6, pattern: patternOf('boards', { cell: [40, 5], seed: seed + x }), occ: 0, seed: seed + x }, { z: Z.WALL - 0.01, origin: [x, y] });
  }
  for (const d of doors) {
    const x = d.x, y = d.y, cx = x + 9;
    const arch = shapeOp(shapeEllipse(cx, y + 12, 13, 14), shapeRect(x - 4, y + 12, 26, d.h - 12), 'or');
    const hole = shapeOp(shapeEllipse(cx, y + 13, 9, 10), shapeRect(x, y + 13, 18, d.h - 13), 'or');
    paintSurface(P, shapeOp(arch, hole, 'sub'), formFacet(formBevel(arch, { width: 3, profile: 'round' }), { cell: 6, seed }), { ramp: R.rock, body: 5, pattern: patternOf('courses', { cell: [8, 5], seed }), occ: 0, seed }, { z: Z.WALL });
    paintSurface(P, hole, formFlat(), { ramp: R.volt, body: 1, occ: 0, emis: 40 }, { z: Z.WALL + 0.02 });
    paintSurface(P, STAR5(cx, y + 1, 5), formFlat(), { ramp: R.gold, body: 8, occ: 0, emis: 130 }, { z: Z.WALL - 0.02 });
  }
  P.brush({ z: Z.SURFACE, occ: 255, emis: 0 });
}

// ---------------------------------------------------------------- 렌더러
export function createGfx(holder) {
  let canvas = null, r = null, W = 0, H = 0, area = null, baked = null, env = null, pend = null;
  const gfx = {
    get r() { return r; }, get W() { return W; }, get H() { return H; }, R, view: (/[?&]view=(\w+)/.exec(location.search) || [0, 'final'])[1],
    get layout() { return r ? r.layout : null; },
    /** 내부 해상도(도트 화면 크기)와 화면 버퍼 크기 */
    resize(w, h, bufW, bufH) {
      if (r && w === W && h === H && canvas.width === bufW && canvas.height === bufH) return;
      if (r && w === W && h === H) { canvas.width = bufW; canvas.height = bufH; return; }
      if (r) { try { r.dispose(); } catch (e) { } canvas.remove(); }
      W = w; H = h; setFrame(W, H);
      canvas = document.createElement('canvas'); canvas.width = bufW; canvas.height = bufH; holder.appendChild(canvas);
      r = createRenderer(canvas, { width: W, height: H, depth: stackOf('meadow').depth, autoResize: false, letterbox: [0.05, 0.086, 0.125] });
      const q = /[?&]q=(low|med|high)/.exec(location.search);
      if (q) r.setQuality(q[1]); else r.setAutoQuality(true);   // 느린 기기에서는 빛 품질을 스스로 낮춘다
      if (area) gfx.setArea(area);
    },
    /** 구역을 굽는다. A = { map, theme, signs:[{x,y,w}], doors:[{x,y,h}], seed } */
    setArea(A) {
      area = A; if (!r) return;
      baked = bakeScene === null ? null : bakeArea(A, [W, H]);
      env = envOf(A.theme);
      r.setEnvironment(env); r.preloadPalette('sgm'); r.setLayers(baked.layers);
    },
    /** 타일이 부서졌거나 빨려 들어갔다: 그 칸을 레이어에서 지운다 */
    clearTile(tx, ty) {
      if (!baked) return; const P = baked.buffers.surface, x0 = tx * TILE, y0 = ty * TILE;
      for (let y = y0; y < y0 + TILE; y++) for (let x = x0; x < x0 + TILE; x++) P.erase(x, y);
      r.updateLayerRect('surface', x0, y0, TILE, TILE);
    },
    begin(cx, cy, t) { r.debugView = gfx.view; r.begin({ x: cx, y: cy }, t); return r; },
    end() { r.end(); },
  };
  return gfx;
}
