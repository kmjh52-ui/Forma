// 배경 짜기: 세상마다 어떤 그림을 어디에 겹칠까 (그림은 goemon-labs/pixel-grove, CC0-1.0)
//   이름 = 큰 그림(점 160) · 이름.s = 중간(점 72) · 이름.t = 작은 그림(점 20)
//   L: 먼 켜부터. f 움직이는 빠르기 · b 땅 높이(화면 아래에서) · hz [물들일 색, 세기] · h 언덕 색 다섯(밝은 것부터) · a 굴곡 · p [그림들, 간격, 놓을 확률, 더]
//   더: u 크기 배수 · up 띄우는 높이 · sink 땅에 묻는 깊이 · back 언덕 뒤 · hz 따로 물들이기
import { MAP_ART, MAP_ANIM } from './land.js';
const T = (s, x, y, w, h, W, H, m) => ({ s, r: [x, y, w, h], W, H, m });
/** 이어 붙이는 무늬: m = 'x' 'y' 'xy' 면 거울처럼 뒤집어 잇는다 */
export const TEX = {   // [x, y, w, h] = 그림이 시작되는 모서리에서 잰 자리
  brick: T('stonewall', 1, 1, 130, 101, 128, 96), dirt: T('grassblock', 14, 84, 112, 27, 128, 32, 'y'), sand: T('sand_ripple_tile', 14, 24, 110, 70, 128, 64, 'xy'),
  slate: T('mossy_brick_wall', 3, 46, 126, 62, 128, 64), crack: T('crumbling_floor', 14, 8, 104, 70, 128, 64, 'xy'), ice: T('ice_floor', 42, 14, 74, 40, 96, 64, 'xy'),
  checker: T('checker_tile_floor', 26, 30, 62, 41, 64, 64), plank: T('signpost', 14, 12, 106, 48, 96, 32, 'x'),
  // 한 칸짜리 블록 (곱게 줄인다)
  bCrate: T('crate', 1, 16, 95, 95, 32, 32), bGold: T('questionblock', 0, 0, 101, 96, 32, 32), bIce: T('ice_floor', 44, 14, 50, 44, 32, 32), bIron: T('crumbling_floor', 10, 4, 112, 80, 32, 32), hex: T('hexmesh', 0, 0, 110, 110, 128, 128, 'xy')
};
const SKYB = ['#2f86e0', '#4aa0ec', '#6cbcf6', '#92d4fb', '#bfeafd', '#e4f8ff'], NIGHT = ['#080a24', '#0e1238', '#181c50', '#262a68', '#3a3a80', '#544c92'], VOID = ['#04040e', '#090b22', '#101436', '#1c1f50', '#2e2a68', '#443a7e'];
const GRN = ['#c4ec7c', '#93d45c', '#66b950', '#479f4c', '#2f8048'], GRF = ['#c8ecb4', '#aedfa2', '#96d196', '#80c18c', '#6fb283'];
const flowers = ['daisy.t', 'poppy.t', 'tulip.t', 'dandelionflower.t', 'grass.t', 'bush.t', 'grass.t'];
const wall = (tex, a, b, o = {}) => ({ tex, a, b, ...o });

export const SCN = {
  meadow: { sky: SKYB, orb: ['sun', .76, .2, 1, '#fff2b0'], cl: [['cloud', 'cloud.s'], 9, .05, .42], L: [
    { f: .1, fy: .1, b: .44, a: .03, hz: ['#a8dcf8', .5], h: ['#cdeef0', '#b8e2dc', '#a6d6cc', '#98ccc0', '#8cc2b6'], p: [[['mountain', 'pinepeaks', 'mountain'], 120, .95, { back: 1, sink: 16 }], [['mountain.s', 'pinepeaks.s'], 90, .6, { back: 1, sink: 10 }]] },
    { f: .24, fy: .2, b: .39, a: .055, hz: ['#a8dcf8', .22], h: GRF, p: [[['windmill', 'house.s', 'church.s', 'house.s', 'barn.s', 'windmill.s', 'half_timber_house.s'], 138, .8], [['broadleaf.s', 'broadleaf.s', 'bush.s', 'cherrytree.s'], 58, .7]] },
    { f: .45, fy: .34, b: .335, a: .04, hz: ['#8fd0a0', .27], h: GRN, p: [[['broadleaf', 'cherrytree', 'bush.s', 'broadleaf', 'bush.s'], 170, .8], [['bush.s', 'fence.s', 'bush.s', 'sunflower.s', 'haybale.s'], 96, .6, { down: 6 }], [flowers, 26, .6, { down: 14 }]] }] },
  dusk: { sky: ['#1f1650', '#43286c', '#7a3f80', '#b85a80', '#ee8a70', '#ffc078'], st: 1, orb: ['sun', .3, .5, 1, '#ffb070'], cl: [['cloud', 'cloud.s'], 7, .06, .4, ['#d87a90', .55]], L: [
    { f: .1, fy: .1, b: .44, a: .03, hz: ['#a05a88', .62], h: ['#c8788c', '#b06a8c', '#985c86', '#84507e', '#724676'], p: [[['mountain', 'pinepeaks', 'mountain'], 120, .95, { back: 1, sink: 16 }]] },
    { f: .24, fy: .2, b: .39, a: .055, hz: ['#6a3a78', .5], h: ['#a8648c', '#8c5284', '#74447a', '#60386e', '#4e2e60'], p: [[['windmill', 'barn.s', 'house.s', 'watertower.s'], 138, .8], [['broadleaf.s', 'bush.s', 'pinetree.s'], 58, .7]] },
    { f: .45, fy: .34, b: .335, a: .04, hz: ['#3a2258', .54], h: ['#7c4a80', '#5e3a70', '#4a2e60', '#3a2450', '#2a1a40'], p: [[['broadleaf', 'deadtree', 'haybale', 'bush.s'], 180, .8], [['fence.s', 'bush.s', 'haybale.s'], 90, .7, { down: 6 }]] }] },
  snow: { sky: ['#4a80cc', '#6a9cdc', '#8cb8ea', '#b0d2f4', '#d2e8fa', '#eef8ff'], orb: ['sun', .7, .17, 1, '#ffffff', ['#ffffff', .4]], cl: [['cloud', 'cloud.s'], 9, .05, .4], L: [
    { f: .1, fy: .1, b: .44, a: .04, hz: ['#c0daf2', .42], h: ['#f4faff', '#e2eefa', '#d0e2f4', '#c0d6ee', '#b2cbe8'], p: [[['mountain', 'alpine_scree_ridge', 'mountain', 'glacier_ice_arch'], 118, .95, { back: 1, sink: 16 }]] },
    { f: .24, fy: .2, b: .39, a: .055, hz: ['#c8def4', .2], h: ['#ffffff', '#eef6ff', '#dbe9f8', '#c8dbf0', '#b6cde8'], p: [[['lodge.s', 'igloo.s', 'alpine_chalet.s', 'lodge.s'], 150, .85], [['firtree.s'], 46, .8]] },
    { f: .45, fy: .34, b: .335, a: .04, hz: ['#d8ecff', .27], h: ['#ffffff', '#f6fbff', '#e4effb', '#cfe0f4', '#b8cfea'], p: [[['firtree', 'firtree', 'snowbridge', 'iceberg', 'firtree'], 150, .85], [['firtree.s', 'icefloe.s', 'rock.s'], 90, .6, { down: 6 }]] }] },
  desert: { sky: ['#2f80d4', '#52a0e2', '#84c0ea', '#b8d8e4', '#e8e4c8', '#fbecc0'], orb: ['sun', .78, .17, 1, '#ffe9a8'], cl: [['cloud', 'cloud.s'], 5, .05, .32], L: [
    { f: .1, fy: .1, b: .44, a: .02, hz: ['#f0d0a0', .4], h: ['#f8dcae', '#f0cc98', '#e8be88', '#dfb07a', '#d6a46e'], p: [[['red_mesa_butte', 'desert_rock_arch', 'red_mesa_butte', 'pyramid'], 126, .95, { back: 1, sink: 8 }]] },
    { f: .24, fy: .2, b: .39, a: .05, hz: ['#f4d49c', .2], h: ['#fbe2aa', '#f2cf8c', '#e6bb74', '#d8a862', '#ca9654'], p: [[['pyramid', 'desert_caravanserai.s', 'desert_oasis_house.s', 'pyramid.s', 'moroccan_riad_gate.s', 'nomad_yurt.s'], 140, .85], [['coconuttree.s', 'cactus_plain.s', 'dune.s'], 60, .6]] },
    { f: .45, fy: .34, b: .335, a: .04, hz: ['#f8d890', .27], h: ['#ffe8a8', '#f6cf80', '#e8b766', '#d49e50', '#ba843e'], p: [[['cactus_plain', 'coconuttree', 'dune', 'cactus_plain.s'], 170, .8], [['agave_plant.s', 'rock.s', 'cactus_plain.s', 'tumbleweed.s', 'aloe.s'], 88, .65, { down: 6 }]] }] },
  volcano: { sky: ['#160610', '#2c0c18', '#4e1620', '#7e2422', '#b84024', '#ea7030'], st: 1, cl: [['cloud', 'cloud.s'], 8, .03, .34, ['#3a1420', .8]], L: [
    { f: .1, fy: .1, b: .44, a: .03, hz: ['#7a2420', .42], h: ['#8a3428', '#702a26', '#5c2224', '#4c1c20', '#3e161c'], p: [[['volcano', 'mountain', 'volcano', 'basalt_columns'], 130, .95, { back: 1, sink: 12 }]] },
    { f: .24, fy: .2, b: .39, a: .055, hz: ['#4c1820', .36], h: ['#7a3a30', '#5e2c2a', '#4a2226', '#3a1a20', '#2c141a'], p: [[['volcanic_crater', 'basalt_columns', 'mud_geyser_mound', 'smelter.s', 'volcano.s'], 150, .85], [['lavarock.s', 'deadtree.s', 'basalt_columns.s'], 64, .6]] },
    { f: .45, fy: .34, b: .335, a: .04, hz: ['#28101a', .47], h: ['#6a3c38', '#4a2a2c', '#382024', '#28161c', '#1c0f16'], p: [[['deadtree', 'lavarock', 'basalt_columns', 'deadtree'], 170, .8], [['lavarock.s', 'coal.s', 'lavapool.s', 'rock.s'], 90, .7, { down: 6 }]] }] },
  forest: { sky: ['#1f6a74', '#358a88', '#56aa98', '#84c8a8', '#b6e2bc', '#e2f6d0'], orb: ['sun', .76, .19, 1, '#f0ffb0', ['#fff8d0', .3]], cl: [['cloud', 'cloud.s'], 6, .04, .32, ['#d8f4dc', .35]], L: [
    { f: .1, fy: .1, b: .45, a: .04, hz: ['#7ab8a4', .5], h: ['#98d0b0', '#84c2a4', '#72b499', '#64a88e', '#589c84'], p: [[['pinepeaks', 'baobab_tree', 'mushroom', 'pachira_tree'], 104, .95, { back: 1, sink: 12 }]] },
    { f: .24, fy: .2, b: .39, a: .055, hz: ['#5aa884', .28], h: ['#8cd49c', '#6cbf88', '#52a878', '#40926a', '#32805e'], p: [[['mushroom', 'witch_cottage', 'mushroom', 'treehouse', 'glowing_mushroom'], 130, .9], [['mushroom.s', 'mushroom_plain.s', 'blue_entoloma.s', 'fern.s'], 58, .7]] },
    { f: .45, fy: .34, b: .335, a: .04, hz: ['#2c7a58', .27], h: ['#8ce07c', '#5cc068', '#3fa45a', '#2e8650', '#206a46'], p: [[['mushroom', 'mushroom_plain', 'blue_entoloma', 'mushroom', 'willow'], 150, .85], [['mushroom.s', 'fern.s', 'glowing_mushroom.s', 'stump.s', 'moss.s'], 82, .7, { down: 6 }], [['mushroom.t', 'fern.t', 'grass.t', 'glowing_mushroom.t'], 28, .6, { down: 14 }]] }] },
  sky: { sky: ['#2f86e0', '#54a6ee', '#80c4f6', '#aadcfb', '#d2f0fe', '#f2fbff'], orb: ['sun', .78, .17, 1, '#fff6c8'], cl: [['cloud', 'cloud.s'], 10, .04, .5], L: [
    { f: .1, fy: .1, b: .36, a: .02, hz: ['#c4e6fb', .4], puff: 26, h: ['#f4fbff', '#e4f3fe', '#d4eafb', '#c8e2f8', '#bcdaf4'], p: [[['rainbow', 'sky_waterfall_isle', 'floating_island', 'sky_waterfall_isle'], 190, .9, { up: 44 }]] },
    { f: .24, fy: .2, b: .33, a: .03, hz: ['#d4eefc', .18], puff: 34, h: ['#ffffff', '#f2f9ff', '#e0f0fd', '#d0e6fa', '#c2dcf6'], p: [[['floating_island', 'sky_waterfall_isle.s', 'castle', 'floating_island.s', 'lighthouse_outpost'], 170, .9, { up: 34 }]] },
    { f: .45, fy: .34, b: .27, a: .03, puff: 46, h: ['#ffffff', '#fbfdff', '#ecf6ff', '#d8eafc', '#c2dbf6'], p: [[['floating_island.s', 'cloud', 'dovecote.s'], 240, .7, { up: 30 }]] }] },
  haunt: { sky: ['#0a0822', '#171038', '#281a50', '#3c2866', '#563a7a', '#74508a'], st: 1, orb: ['fullmoon', .72, .24, 1, '#c8b8ff', ['#f0ecff', .45]], cl: [['cloud', 'cloud.s'], 7, .05, .4, ['#3a2a60', .78]], L: [
    { f: .1, fy: .1, b: .44, a: .04, hz: ['#4a3470', .66], h: ['#5c4484', '#4c3874', '#402e66', '#36265a', '#2e204e'], p: [[['cathedral_spire', 'mountain', 'fortress_citadel', 'mountain'], 126, .95, { back: 1, sink: 12 }]] },
    { f: .24, fy: .2, b: .39, a: .055, hz: ['#30204e', .45], h: ['#584080', '#44306a', '#36265a', '#2a1d4a', '#20163a'], p: [[['witch_cottage', 'stone_crypt', 'church', 'iron_arch_gate', 'witch_cottage'], 158, .88], [['deadtree.s', 'gravestone.s', 'gravestone.s'], 54, .75]] },
    { f: .45, fy: .34, b: .335, a: .04, hz: ['#1c1234', .51], h: ['#5a4680', '#3e2e60', '#2e2150', '#22183e', '#170f2c'], p: [[['deadtree', 'iron_arch_gate', 'deadtree', 'stone_crypt'], 168, .8], [['gravestone.s', 'gas_lamp.s', 'gravestone.s', 'stonelantern.s'], 78, .75, { down: 6 }]] }] },
  castle: { sky: ['#141440', '#2c2260', '#52367c', '#8a4e88', '#c46c84', '#f29a86'], st: 1, orb: ['fullmoon.s', .25, .22, 1, '#ffd0a0', ['#fff0d0', .4]], cl: [['cloud', 'cloud.s'], 8, .05, .4, ['#c87898', .55]], L: [
    { f: .1, fy: .1, b: .45, a: .03, hz: ['#7a4c84', .6], h: ['#9a648e', '#825684', '#6e4a7a', '#5e4070', '#503866'], p: [[['castle', 'fortress_citadel', 'cathedral_spire', 'royal_palace'], 120, .95, { back: 1, sink: 6 }]] },
    { f: .24, fy: .2, b: .39, a: .04, hz: ['#443264', .4], h: ['#7a5a88', '#604876', '#4e3a68', '#3f2f5a', '#32264c'], p: [[['bell_tower', 'fortress_citadel', 'wizard_tower', 'castle', 'watchtower'], 132, .92], [['pinetree.s', 'bush.s'], 60, .5]] },
    { f: .45, fy: .34, b: .37, a: 0, hz: ['#2a2048', .41], wl: ['brick', '#8a80a8', '#2a2444', 12], h: ['#8a80a8'], p: [[['championship_flag.s', 'gas_lamp.s', 'iron_arch_gate', 'bell_tower.s'], 160, .9]] }] },
  cave: { sky: ['#070a1a', '#0c1228', '#131c38', '#1b294a', '#25385e', '#2f4872'], wall: wall('crack', '#0c1228', '#2a4068', { hz: .55 }), top: ['stalactite', 'stalactite.s', 'icicle.s'], topHz: ['#141c36', .62], veil: .44, L: [
    { f: .12, fy: .12, b: .42, a: .05, hz: ['#1c2c54', .55], h: ['#3a5684', '#2e4670', '#253a60', '#1e3052', '#182844'], p: [[['crystal_cliff_ridge', 'crystal_cave', 'crystal_cliff_ridge', 'cave'], 130, .95, { back: 1, sink: 10 }]] },
    { f: .26, fy: .2, b: .38, a: .06, hz: ['#18264a', .3], h: ['#4a6a9c', '#35507e', '#283f68', '#1e3154', '#162442'], p: [[['crystal', 'cave', 'quartz.s', 'crystal_cliff_ridge'], 140, .85], [['crystal.s', 'rock.s', 'ironore.s'], 60, .65]] },
    { f: .45, fy: .34, b: .325, a: .04, hz: ['#0e1630', .33], h: ['#5a78ac', '#3a5282', '#2a3c66', '#1c2a4c', '#121c36'], p: [[['crystal_cliff_ridge', 'crystal', 'ethercrystal.s', 'glowing_mushroom'], 170, .8], [['crystal.s', 'glowing_mushroom.s', 'rock.s', 'amethyst.s'], 84, .7, { down: 6 }]] }] },

  // ---------------------------------------------------------------- 바다 위
  reef: { sky: SKYB, orb: ['sun', .76, .18, 1, '#fff2b0'], cl: [['cloud', 'cloud.s'], 9, .04, .42], L: [
    { f: .1, fy: .1, b: .4, a: .02, hz: ['#a8dcf8', .4], h: ['#d8f4e8', '#bfe8dc', '#a8dcd2', '#98d2ca', '#8ac8c2'], p: [[['mediterranean', 'mountain', 'lighthouse', 'stone_abbey_island'].slice(1), 150, .8, { back: 1, sink: 10 }]] },
    { f: .26, fy: .2, b: .34, a: .04, hz: ['#b8e8f0', .16], h: ['#fff0c0', '#f6dc9c', '#ecc884', '#dcb470', '#cca262'], p: [[['coconuttree', 'stilt_house', 'coconuttree', 'tropical_water_villa', 'fishinghut'], 140, .85], [['coconuttree.s', 'rock.s'], 70, .6]] }] },
  pearl: { sky: ['#5a9aec', '#80b4f4', '#a6cef8', '#cce2fa', '#ececfa', '#ffeef4'], orb: ['sun', .74, .19, 1, '#ffe8f0', ['#fff4f0', .3]], cl: [['cloud', 'cloud.s'], 9, .04, .42, ['#ffe4f0', .3]], L: [
    { f: .1, fy: .1, b: .42, a: .02, hz: ['#d8dcf8', .42], h: ['#fbe4f0', '#f0d4e8', '#e4c6e0', '#d8bada', '#ccb0d4'], p: [[['blue_dome_mosque', 'aegean_white_chapel', 'royal_palace', 'mountain'], 134, .9, { back: 1, sink: 6 }]] },
    { f: .26, fy: .2, b: .36, a: .04, hz: ['#e8dcf4', .16], h: ['#fff4fa', '#fbdcec', '#f0c4dc', '#e0aecb', '#d09cbc'], p: [[['aegean_white_chapel', 'seashell', 'colorful_hillside_casa', 'coconuttree'], 144, .85], [['conch.s', 'coconuttree.s', 'seashell.s'], 72, .6]] }] },
  ice: { sky: ['#4a80cc', '#6e9fde', '#94bcec', '#b8d6f6', '#d8ecfc', '#f0faff'], cl: [['cloud', 'cloud.s'], 8, .04, .4], orb: ['sun', .7, .17, 1, '#ffffff', ['#ffffff', .4]], L: [
    { f: .1, fy: .1, b: .4, a: .02, hz: ['#c4def6', .4], h: ['#f4faff', '#e4f0fb', '#d4e6f7', '#c6dcf2', '#bad2ec'], p: [[['iceberg', 'mountain', 'glacier_ice_arch', 'iceberg'], 126, .92, { back: 1, sink: 10 }]] },
    { f: .26, fy: .2, b: .34, a: .04, hz: ['#d4eafc', .14], h: ['#ffffff', '#f0f8ff', '#dcecfb', '#c6dcf4', '#b0cbec'], p: [[['iceberg', 'igloo', 'ice_crystal_hotel', 'iceberg.s'], 150, .85], [['icefloe.s', 'iceberg.s'], 80, .5]] }] },
  city: { sky: ['#4e5cac', '#7a78bc', '#a894c8', '#d4b0c8', '#f4ccbc', '#ffe4b8'], orb: ['sun', .7, .22, 1, '#ffd890'], cl: [['cloud', 'cloud.s'], 7, .04, .36, ['#f0c0c8', .45]], L: [
    { f: .1, fy: .1, b: .42, a: 0, hz: ['#a890c0', .58], h: ['#a890c0'], p: [[['officetower', 'radiotower', 'cyber_skyscraper', 'apartment'], 84, .95, { sink: 20 }]] },
    { f: .26, fy: .2, b: .36, a: 0, hz: ['#7a74ac', .34], h: ['#7a74ac'], p: [[['apartment', 'officetower', 'hotel', 'officetower', 'radiotower'], 112, .92, { sink: 16 }]] }] },
  palace: { sky: ['#3a80cc', '#5ea4da', '#8cc8e4', '#b8e0e0', '#e4f0d0', '#fff4c8'], orb: ['sun', .74, .19, 1, '#ffe6a0'], cl: [['cloud', 'cloud.s'], 8, .04, .4], L: [
    { f: .1, fy: .1, b: .42, a: .03, hz: ['#b4dce0', .48], h: ['#d4ecd8', '#bfe0cc', '#acd4c0', '#9cc8b6', '#8ebcae'], p: [[['five_story_pagoda', 'mountain', 'pagoda', 'keep'], 128, .92, { back: 1, sink: 8 }]] },
    { f: .26, fy: .2, b: .37, a: .03, hz: ['#a8d8d4', .18], h: ['#b8ecc0', '#8cd4a4', '#6cbc92', '#54a482', '#428c72'], p: [[['pagoda', 'torii', 'water_shrine', 'cherrytree', 'shrine'], 142, .9], [['stonelantern.s', 'cherrytree.s', 'pinetree.s'], 66, .7]] }] },
  storm: { sky: ['#1c2048', '#2c3264', '#3e467e', '#565e96', '#747aa8', '#9698ba'], cl: [['cloud', 'cloud.s'], 12, .02, .42, ['#454c80', .72]], L: [
    { f: .1, fy: .1, b: .42, a: .04, hz: ['#4c5488', .6], h: ['#6a72a0', '#5a6292', '#4c5486', '#424a7a', '#38406e'], p: [[['mountain', 'lighthouse', 'basalt_columns', 'mountain'], 136, .92, { back: 1, sink: 10 }]] },
    { f: .26, fy: .2, b: .36, a: .05, hz: ['#343c6c', .4], h: ['#5c6696', '#485284', '#3a4474', '#2e3864', '#242c54'], p: [[['basalt_columns', 'deadtree', 'stone_abbey_island', 'lighthouse'], 156, .85]] }] },

  // ---------------------------------------------------------------- 베리온
  moon: { sky: ['#0a0a26', '#171442', '#2a2062', '#44307e', '#644696', '#8a62aa'], st: 1, more: [['ice_exoplanet', .62, .24, 1, ['#6ab8ff', .12]], ['fullmoon.s', .43, .3, 1, ['#46b86a', .62]], ['sun.s', .2, .17, 1, null]], L: [
    { f: .1, fy: .1, b: .43, a: .03, hz: ['#5c4488', .52], h: ['#8a72b0', '#765f9e', '#64508e', '#56447e', '#4a3a70'], p: [[['mountain', 'meteor_impact_basin', 'mountain'], 128, .92, { back: 1, sink: 12 }]] },
    { f: .24, fy: .2, b: .385, a: .045, hz: ['#54407c', .3], h: ['#a08cc0', '#8672ac', '#705e98', '#5e4e84', '#4e4072'], p: [[['lunar_habitat_dome', 'spaceport_base', 'meteor_impact_basin', 'observatory'], 170, .85], [['rock.s', 'mithrilore.s', 'rock.s'], 66, .6]] },
    { f: .45, fy: .34, b: .33, a: .035, hz: ['#3e2e60', .37], h: ['#b8a8d0', '#9080b0', '#76669a', '#5e5084', '#483c6c'], p: [[['meteor_impact_basin', 'rock', 'asteroid_mining_rig', 'rock'], 190, .8], [['rock.s', 'ironore.s', 'lunar_ore_sample.s'].slice(0, 2), 90, .6, { down: 6 }]] }] },
  scrap: { sky: ['#1e1440', '#3e2458', '#6c386a', '#a05070', '#d47668', '#f6a868'], st: 1, orb: ['sun', .24, .3, 1, '#ffb070'], more: [['ice_exoplanet.s', .7, .2, 1, ['#6a80c8', .3]]], cl: [['cloud.s', 'cloud'], 6, .05, .34, ['#b05c74', .62]], L: [
    { f: .1, fy: .1, b: .43, a: .03, hz: ['#8c4a68', .55], h: ['#b06c74', '#9a5c70', '#864e6a', '#744462', '#643a58'], p: [[['power_plant', 'towercrane', 'factory', 'towercrane'], 128, .95, { back: 1, sink: 10 }]] },
    { f: .24, fy: .2, b: .385, a: .05, hz: ['#643a58', .36], h: ['#a8685c', '#8a5456', '#724650', '#5e3a48', '#4c2f40'], p: [[['towercrane', 'watertower', 'shippingcontainer', 'silo', 'warehouse.s'], 146, .88], [['steeldrum.s', 'tire.s', 'shippingcontainer.s'], 60, .7]] },
    { f: .45, fy: .34, b: .33, a: .04, hz: ['#3a2236', .47], h: ['#9a645c', '#6e464a', '#573842', '#432b38', '#301e2c'], p: [[['shippingcontainer', 'steeldrum', 'wagonwheel', 'tire'], 176, .85], [['steeldrum.s', 'tire.s', 'screwnut.s', 'bolt.s', 'ancientgear.s'], 82, .75, { down: 6 }]] }] },
  factory: { sky: ['#1c2040', '#262a50', '#33345e', '#443f68', '#584a6e', '#6e5670'], wall: wall('brick', '#1e2244', '#4c4a74', { hz: .3, win: [260, 92, 120, .3, '#ffb060', '#2a2c50'] }), L: [
    { f: .14, fy: .12, b: .4, a: 0, hz: ['#33345e', .5], h: ['#33345e'], p: [[['ancientgear', 'smelter', 'ancientgear', 'gasometer'], 176, .95, { up: 20, u: 2 }], [['ancientgear', 'ancientgear.s'], 150, .8, { up: 150 }]] },
    { f: .28, fy: .2, b: .36, a: 0, hz: ['#282a50', .36], h: ['#282a50'], p: [[['smelter', 'power_plant', 'gasometer', 'piston', 'warehouse'], 150, .92, { sink: 4 }]] },
    { f: .45, fy: .34, b: .335, a: 0, hz: ['#1a1c3a', .47], h: ['#3a3c66', '#24264a', '#1e2042', '#181a38', '#12142e'], p: [[['elbowpipe', 'steeldrum', 'piston', 'gasometer.s', 'ancientgear'], 170, .85], [['bolt.s', 'screwnut.s', 'steeldrum.s', 'coilspring.s'], 84, .7]] }] },
  neon: { sky: ['#0c0a2c', '#1c1048', '#341a68', '#5c2684', '#9a3a94', '#e05a9a'], st: 1, orb: ['fullmoon', .76, .22, 1, '#ffb0e0', ['#ffc4ec', .55]], L: [
    { f: .12, fy: .1, b: .42, a: 0, hz: ['#4a2078', .6], h: ['#4a2078'], p: [[['cyber_skyscraper', 'cyber_capsule_tower', 'neon_arcade_tower', 'cyber_data_fortress', 'officetower'], 92, .97, { sink: 14 }]] },
    { f: .26, fy: .2, b: .385, a: 0, hz: ['#281458', .3], h: ['#281458'], p: [[['neon_arcade_tower', 'cyber_skyscraper', 'cyber_capsule_tower', 'cyber_data_fortress', 'neon_arcade_tower'], 118, .95, { sink: 8 }]] },
    { f: .46, fy: .34, b: .33, a: 0, hz: ['#180c3c', .29], h: ['#4a2c88', '#24124e', '#1c0e42', '#160a36', '#10072a'], p: [[['neon_cyber_diner', 'holo_billboard_pole', 'cyber_vend_kiosk', 'neon_signboard', 'neon_cyber_kiosk'], 176, .9], [['cyber_neon_lamp', 'holo_wayfinder_pillar.s'], 132, .6]] }] },
  station: { sky: VOID, st: 1, more: [['ice_exoplanet', .22, .4, 1, null], ['planet', .7, .36, 1, null], ['spiralgalaxy', .46, .22, 1, null], ['volcanic_exoplanet.s', .92, .5, 1, null]], L: [
    { f: .4, fy: .3, b: .335, a: 0, wall: wall('hex', '#2a3468', '#6a7ab8', { hz: .55, win: [330, 236, 150, .28, null, '#8c9ad0'] }), h: ['#5a68a4', '#39437c', '#303a70', '#283262', '#202a54'], hz: ['#2c356a', .33], p: [[['cyber_data_booth', 'airlock_blast_door', 'pneumatic_tube_post', 'bio_dome.s', 'fusion_reactor'], 330, 1, { dx: 270 }]] }] },
  mirror: { sky: ['#2a2a70', '#3c3e8a', '#5256a4', '#6c72bc', '#8a92d2', '#acb4e6'], wall: wall('checker', '#34357c', '#7078c4', { hz: .5 }), L: [
    { f: .16, fy: .12, b: .42, a: 0, hz: ['#6a70bc', .5], h: ['#7a82cc', '#5e66b4'], p: [[['stonearch', 'crystal_cliff_ridge', 'stonearch', 'cathedral_spire'], 150, .95, { sink: 4 }]] },
    { f: .3, fy: .2, b: .37, a: 0, hz: ['#4c50a0', .3], h: ['#8a92dc', '#4c50a0', '#444896', '#3c408a', '#34387e'], p: [[['stonecolumn', 'crystal', 'stonecolumn', 'quartz'], 128, .92], [['stonecolumn.s'], 90, .5]] },
    { f: .46, fy: .34, b: .33, a: 0, hz: ['#34388a', .31], h: ['#a8b0f0', '#5a60b8', '#4a4fa6', '#3c4094', '#303480'], p: [[['stonearch', 'crystal_alien_flora', 'quartz', 'stonecolumn'], 190, .85], [['quartz.s', 'crystal.s', 'fluorite_octahedron.s'], 88, .6]] }] },
  shade: { sky: ['#0a1030', '#12203e', '#1c344e', '#2a4e60', '#3e6c74', '#588c88'], st: 1, orb: ['moon', .72, .18, 1, '#a0f0e0', ['#d8fff0', .4]], L: [
    { f: .12, fy: .1, b: .46, a: .05, hz: ['#33606c', .72], h: ['#447880', '#3a6a74', '#325e6a', '#2b5260', '#254856'], p: [[['pinetree', 'willow', 'baobab_tree', 'pinetree'], 74, .97, { back: 1, sink: 8 }]] },
    { f: .26, fy: .2, b: .4, a: .06, hz: ['#1e3e4e', .62], h: ['#356470', '#2a5260', '#224452', '#1b3846', '#152e3c'], p: [[['willow', 'deadtree', 'pinetree', 'willow', 'treehouse'], 104, .95], [['glowing_mushroom.s', 'fern.s'], 64, .6, { hz: ['#3ab0a0', .25] }]] },
    { f: .46, fy: .34, b: .335, a: .045, hz: ['#0c1c2c', .54], h: ['#3a7472', '#1f4450', '#183844', '#122c38', '#0c202c'], p: [[['deadtree', 'pinetree', 'deadtree', 'willow'], 156, .85], [['glowing_mushroom.s', 'fern.s', 'stump.s', 'blue_entoloma.s'], 78, .75, { down: 6, hz: ['#1a5a5a', .25] }]] }] },
  keep: { sky: ['#160c30', '#22123e', '#321a4c', '#442458', '#583060', '#6e3e66'], wall: wall('slate', '#1c1038', '#4c2e62', { hz: .3 }), L: [
    { f: .16, fy: .12, b: .4, a: 0, hz: ['#3a1e50', .5], h: ['#4a2a5e', '#34204e'], p: [[['iron_arch_gate', 'eclipse', 'portcullis', 'dungeon_gate'], 170, .95, { sink: 2 }], [['eclipse.s'], 340, 1, { up: 170, hz: ['#7a2050', .3] }]] },
    { f: .3, fy: .2, b: .37, a: 0, hz: ['#281440', .34], h: ['#5c3670', '#30184a', '#2a1542', '#24123a', '#1e0f32'], p: [[['stonecolumn', 'championship_flag', 'stonecolumn', 'gas_lamp'], 120, .95]] },
    { f: .46, fy: .34, b: .33, a: 0, hz: ['#180a2a', .37], h: ['#7a4678', '#3a1e4c', '#2e173f', '#241232', '#1a0c26'], p: [[['gas_lamp', 'komainu_statue', 'portcullis', 'dungeon_gate', 'gas_lamp'], 180, .88]] }] },
  throne: { sky: ['#0c0e2c', '#151a42', '#20275a', '#2e3772', '#434e8e', '#5e6aaa'], wall: wall('brick', '#12163c', '#3c4684', { hz: .4 }), L: [
    { f: .16, fy: .12, b: .4, a: 0, hz: ['#2c3570', .5], h: ['#3c4684', '#28306a'], p: [[['cathedral_spire', 'stonearch', 'cathedral_spire', 'stonearch'], 160, .95, { sink: 2 }], [['moon.s'], 420, 1, { up: 170, hz: ['#c8d4ff', .4] }]] },
    { f: .3, fy: .2, b: .37, a: 0, hz: ['#1c2352', .32], h: ['#4e5a9c', '#232b60', '#1e2656', '#19204c', '#141a42'], p: [[['stonecolumn', 'bronze_statue', 'stonecolumn', 'stonearch'], 126, .95]] },
    { f: .46, fy: .34, b: .33, a: 0, hz: ['#0e1236', .37], h: ['#6a78bc', '#2c3670', '#222a5c', '#1a204a', '#121738'], p: [[['stonecolumn', 'gas_lamp', 'komainu_statue', 'bronze_statue'], 180, .88]] }] },

  // ---------------------------------------------------------------- 녹스
  nox: { sky: VOID, st: 1, more: [['blackhole', .7, .27, 2, null], ['spiralgalaxy.s', .2, .2, 1, ['#141a44', .3]]], cl: [['asteroid_cluster', 'asteroid_cluster.s'], 7, .1, .7, ['#1c1f50', .4]], L: [
    { f: .24, fy: .2, b: .16, a: .03, hz: ['#1c1f50', .55], none: 1, p: [[['floating_island', 'sky_waterfall_isle', 'floating_island.s'], 190, .9, { up: 100, wob: 60 }]] },
    { f: .45, fy: .34, b: .1, a: .03, hz: ['#0c0e2a', .49], none: 1, p: [[['floating_island', 'crystal_alien_flora.s', 'asteroid_cluster', 'floating_island.s'], 210, .85, { up: 90, wob: 70 }]] }] },
  skysea: { sky: ['#0a1240', '#12265e', '#1c4486', '#2a6cae', '#46a0cc', '#7cd4e0'], st: 1, orb: ['moon', .8, .16, 1, '#a0e8ff', ['#e0fbff', .4]], cl: [['cloud', 'cloud.s'], 8, .08, .5, ['#3a7cc0', .6]], L: [
    { f: .12, fy: .1, b: .4, a: .05, hz: ['#2c70b0', .5], puff: 24, h: ['#6ac0e0', '#4aa0cc', '#3a88bc', '#3076ac', '#28669c'], p: [[['sky_waterfall_isle', 'tsunamisurge', 'floating_island', 'whirlpoolwave'], 170, .9, { up: 40, wob: 40 }]] },
    { f: .28, fy: .2, b: .36, a: .05, hz: ['#245a9a', .3], puff: 32, h: ['#7ad4ec', '#4aa8d4', '#358cc0', '#2a74aa', '#205e94'], p: [[['wave', 'sky_waterfall_isle', 'coral.s', 'wave.s'], 160, .9, { up: 6 }]] },
    { f: .46, fy: .34, b: .3, a: .04, hz: ['#16407c', .31], puff: 40, h: ['#a0ecf8', '#58bce0', '#3a98c8', '#2a78ac', '#1c5a90'], p: [[['wave', 'seashell.s', 'wave.s', 'coral.s'], 180, .8]] }] },
  ruinfac: { sky: ['#06060f', '#0e1026', '#1a1c42', '#2e2852', '#4a3452', '#6e4450'], st: 1, more: [['blackhole', .74, .24, 1, null]], L: [
    { f: .14, fy: .12, b: .42, a: .03, hz: ['#28264c', .6], h: ['#3c3862', '#322e56', '#2a284c', '#242244', '#1e1c3a'], p: [[['factory', 'ancientgear', 'power_plant', 'ancientgear'], 130, .95, { back: 1, sink: 14 }]] },
    { f: .28, fy: .2, b: .385, a: .04, hz: ['#1e1c3c', .45], h: ['#4a4470', '#36325a', '#2a284c', '#201f40', '#181732'], p: [[['smelter', 'ancientgear', 'watertower', 'chimney', 'towercrane'], 146, .9], [['ancientgear.s', 'piston.s'], 70, .6]] },
    { f: .46, fy: .34, b: .33, a: .03, hz: ['#12112a', .51], h: ['#5a5278', '#2e2b50', '#232144', '#1a1936', '#121128'], p: [[['ancientgear', 'elbowpipe', 'steeldrum', 'factory.s'], 176, .85], [['bolt.s', 'screwnut.s', 'tire.s', 'coilspring.s'], 84, .7, { down: 6 }]] }] },
  starfield: { sky: ['#070518', '#120c30', '#22164a', '#382262', '#563470', '#7c4a78'], st: 1, more: [['glowing_nebula', .22, .26, 2, ['#22164a', .35]], ['blackhole', .62, .22, 1, null], ['binary_star_pair.s', .88, .4, 1, null], ['supernova_shell.s', .42, .16, 1, ['#22164a', .2]]], cl: [['starfragment.s', 'asteroid_cluster.s', 'starfragment.s'], 8, .15, .7, ['#4a3478', .5]], L: [
    { f: .2, fy: .16, b: .36, a: .05, hz: ['#38266a', .52], h: ['#5a4488', '#48367a', '#3a2c68', '#302458', '#281e4a'], p: [[['starfragment', 'meteor_impact_basin', 'starfragment', 'volcanic_exoplanet'], 156, .92, { back: 1, sink: 34 }]] },
    { f: .45, fy: .34, b: .3, a: .045, hz: ['#1c1240', .53], h: ['#6e569c', '#46347a', '#34265f', '#271c4c', '#1b1338'], p: [[['starfragment', 'crystal_alien_flora', 'meteor_impact_basin', 'rock'], 180, .88, { sink: 12 }], [['starfragment.s', 'rock.s', 'ironore.s'], 86, .7]] }] },
  jail: { sky: ['#080a1c', '#101630', '#1a2448', '#28365e', '#3c4c74', '#56688a'], st: 1, more: [['blackhole', .74, .22, 1, null]], L: [
    { f: .14, fy: .12, b: .42, a: 0, hz: ['#28365e', .55], h: ['#28365e'], p: [[['clocktower', 'park_clock', 'clocktower', 'cathedral_spire'], 126, .95, { u: 1, sink: 6 }], [['ancientgear'], 260, 1, { up: 120, hz: ['#1c2850', .7] }]] },
    { f: .28, fy: .2, b: .37, a: 0, hz: ['#1a2448', .36], h: ['#40527c', '#1f2a52', '#1b254a', '#172042', '#131b3a'], p: [[['clocktower', 'hourglass', 'portcullis', 'park_clock', 'ancientgear'], 140, .92]] },
    { f: .46, fy: .34, b: .33, a: 0, hz: ['#0e1430', .45], h: ['#566a96', '#25305a', '#1c264a', '#151d3c', '#0e142e'], p: [[['portcullis', 'hourglass', 'gas_lamp', 'ancientgear'], 180, .88]] }] },
  gloom: { sky: ['#03040c', '#080a1e', '#0f1232', '#1a1a48', '#28245a', '#38306a'], st: 1, more: [['blackhole', .72, .24, 1, ['#080a1e', .3]]], L: [
    { f: .12, fy: .1, b: .44, a: .04, hz: ['#1c1c48', .74], h: ['#2c2a5a', '#25244e', '#1f1f44', '#1a1a3a', '#161632'], p: [[['ancient_shrine_ruin', 'lighthouse', 'mountain', 'cathedral_spire'], 134, .93, { back: 1, sink: 10 }]] },
    { f: .27, fy: .2, b: .39, a: .055, hz: ['#121232', .62], h: ['#302e62', '#23224c', '#1b1b3e', '#141432', '#0f0f28'], p: [[['deadtree', 'ancient_shrine_ruin', 'deadtree', 'streetlight'], 136, .92]] },
    { f: .46, fy: .34, b: .33, a: .04, hz: ['#080918', .62], h: ['#383670', '#1c1c42', '#151534', '#0f0f28', '#0a0a1c'], p: [[['deadtree', 'stonecolumn', 'deadtree', 'gravestone.s'], 160, .85]] }] },
  gate: { sky: ['#0a0a20', '#15143a', '#242052', '#382e66', '#4e3e72', '#68527e'], st: 1, more: [['blackhole', .72, .22, 1, null]], L: [
    { f: .16, fy: .12, b: .42, a: 0, hz: ['#382e66', .52], h: ['#443a74', '#322a5c'], p: [[['space_warp_gate', 'stonearch', 'cathedral_spire', 'stonearch'], 160, .95, { sink: 6 }]] },
    { f: .3, fy: .2, b: .38, a: 0, hz: ['#221c48', .36], h: ['#5a4e8a', '#2a2354', '#251f4c', '#201b44', '#1b173a'], p: [[['stonecolumn', 'space_warp_gate', 'stonecolumn', 'championship_flag'], 136, .94]] },
    { f: .46, fy: .34, b: .33, a: 0, hz: ['#120e2c', .41], h: ['#7868a8', '#352c62', '#2a234f', '#201a3e', '#16122e'], p: [[['stonecolumn', 'komainu_statue', 'stonearch', 'gas_lamp'], 184, .88]] }] },

  // ---------------------------------------------------------------- 물속 (뒤가 비치는 켜만. 물빛은 바다가 칠한다)
  $reef: { L: [
    { f: .2, b: .34, a: .05, hz: ['#2f9fe0', .55], h: ['#4ab0e4', '#3c9ed8', '#328eca', '#2a80be', '#2474b2'], p: [[['coral', 'branchcoral', 'tide_pool_rocks', 'anemone', 'seaweed'], 116, .92, { sink: 8 }]] },
    { f: .45, b: .2, a: .05, hz: ['#2580c4', .43], h: ['#7cccf0', '#4aa4da', '#358cc6', '#2876b2', '#1c629e'], p: [[['branchcoral', 'seashell', 'coral', 'seaweed', 'coral_fungus'], 140, .9, { sink: 6 }], [['coral.s', 'seaweed.s', 'anemone.s'], 60, .7]] }] },
  $wreck: { L: [
    { f: .2, b: .36, a: .05, hz: ['#2a88b0', .58], h: ['#3c9cbc', '#328cae', '#2a7ea0', '#247294', '#1e6686'], p: [[['sunken_wreck_seabed', 'mooringpost', 'sunken_wreck_seabed', 'tide_pool_rocks'].filter(k => k !== 'mooringpost'), 140, .92, { sink: 8 }]] },
    { f: .45, b: .2, a: .05, hz: ['#1c6a94', .47], h: ['#68b8cc', '#3c90ae', '#2c7898', '#206484', '#165270'], p: [[['sunken_wreck_seabed', 'seaweed', 'steeldrum.s', 'branchcoral'].filter(k => k !== 'steeldrum.s'), 150, .9, { sink: 6 }], [['seaweed.s', 'conch.s'], 64, .6]] }] },
  $kelp: { L: [
    { f: .2, b: .4, a: .06, hz: ['#2fa890', .56], h: ['#4cbca0', '#3cac92', '#329c84', '#2a8e78', '#22806c'], p: [[['seaweed', 'mangrove_tidal_flat', 'seaweed', 'seaweed'], 88, .96, { sink: 10 }]] },
    { f: .45, b: .22, a: .05, hz: ['#1a7a6c', .47], h: ['#7cdcae', '#48b08e', '#33947a', '#247c68', '#186656'], p: [[['seaweed', 'vine_terrace_ruin', 'seaweed', 'fern'], 118, .92, { sink: 6 }], [['seaweed.s', 'coral.s'], 52, .75]] }] },
  $pearl: { L: [
    { f: .2, b: .36, a: .05, hz: ['#8aa8f0', .5], h: ['#b4c4fa', '#a0b2f2', '#8fa2ea', '#8094e0', '#7288d6'], p: [[['seashell', 'coral_atoll_ring', 'aegean_white_chapel', 'branchcoral', 'stonecolumn'].filter(k => k !== 'coral_atoll_ring'), 120, .92, { sink: 8 }]] },
    { f: .45, b: .2, a: .05, hz: ['#7880d8', .41], h: ['#e4d8fc', '#b8b4f0', '#9c9ce2', '#8488d4', '#6e74c4'], p: [[['seashell', 'anemone', 'stonecolumn', 'coral', 'pearl.s'], 142, .9, { sink: 6 }], [['conch.s', 'coral.s', 'pearl.s'], 66, .65]] }] },
  $deep: { L: [
    { f: .2, b: .36, a: .06, hz: ['#1e3678', .68], h: ['#2c4a90', '#243f80', '#1e3672', '#182e64', '#142858'], p: [[['hydrothermal_vent', 'basalt_columns', 'sunken_wreck_seabed', 'hydrothermal_vent'], 140, .9, { sink: 8 }]] },
    { f: .45, b: .2, a: .05, hz: ['#122250', .50], h: ['#3e60ac', '#26437e', '#1c3468', '#142754', '#0e1c42'], p: [[['hydrothermal_vent', 'coral_fungus', 'tide_pool_rocks', 'glowing_mushroom'], 150, .88, { sink: 6 }]] }] },
  $ice: { L: [
    { f: .2, b: .36, a: .05, hz: ['#6ab8e4', .5], h: ['#a4daf4', '#8ccaec', '#7abce2', '#6aaed8', '#5ca0ce'], p: [[['iceberg', 'glacier_ice_arch', 'crystal_cliff_ridge', 'iceberg'], 128, .92, { sink: 10 }]] },
    { f: .45, b: .2, a: .05, hz: ['#4a98d0', .41], h: ['#daf4ff', '#a0d4f2', '#7cbce6', '#5ea4d8', '#468cc6'], p: [[['iceberg', 'quartz', 'crystal_cliff_ridge', 'seaweed'], 150, .88, { sink: 6 }], [['icefloe.s', 'quartz.s', 'coral.s'], 70, .6]] }] },
  $city: { L: [
    { f: .2, b: .44, a: 0, hz: ['#3a8ab0', .62], h: ['#3a86aa', '#327a9e', '#2c7094', '#26668a', '#205c80'], p: [[['officetower', 'apartment', 'radiotower', 'cyber_skyscraper', 'hotel'], 96, .96, { sink: 6 }]] },
    { f: .45, b: .26, a: .02, hz: ['#28689a', .53], h: ['#5aa4bc', '#3a7ea0', '#2c6a8e', '#205a7e', '#164a6c'], p: [[['apartment', 'streetlight', 'hotel', 'trafficlight.s', 'bank'], 140, .92, { sink: 4 }], [['seaweed.s', 'hydrant.s', 'trafficcone.s', 'streetlight.s'], 66, .65]] }] },
  $palace: { L: [
    { f: .2, b: .42, a: .03, hz: ['#48a8c4', .54], h: ['#6cc4cc', '#58b4c0', '#48a4b4', '#3c96a8', '#32889c'], p: [[['five_story_pagoda', 'pagoda', 'torii', 'keep', 'templehall'], 116, .95, { sink: 6 }]] },
    { f: .45, b: .25, a: .03, hz: ['#2c84a8', .45], h: ['#9ce4d4', '#5cbcb8', '#44a0a8', '#308698', '#206e86'], p: [[['torii', 'stonelantern', 'pagoda', 'komainu_statue', 'shrine'], 142, .93, { sink: 4 }], [['stonelantern.s', 'seaweed.s', 'coral.s'], 64, .7]] }] },
  $storm: { L: [
    { f: .2, b: .38, a: .06, hz: ['#2c5490', .62], h: ['#4270a8', '#366298', '#2d568a', '#264c7e', '#204272'], p: [[['sunken_wreck_seabed', 'basalt_columns', 'stonearch', 'ancient_shrine_ruin'], 136, .92, { sink: 10 }]] },
    { f: .45, b: .22, a: .05, hz: ['#1e3e78', .44], h: ['#5a88b8', '#386494', '#2a5284', '#1e4272', '#143260'], p: [[['basalt_columns', 'seaweed', 'stonecolumn', 'sunken_wreck_seabed'], 150, .9, { sink: 6 }], [['seaweed.s', 'rock.s'], 64, .65]] }] }
};
SCN.wreck = SCN.kelp = SCN.deep = SCN.reef; SCN.flipmead = SCN.meadow;
for (const [i, m] of [['0', '#2c5a48'], ['1', '#245a86'], ['2', '#5a3a86'], ['3', '#3a2a5a']]) SCN['gate' + i] = { ...SCN.gate, sky: SCN.gate.sky.map((c, j) => j === 3 ? m : c) };

/** 땅: tx 무늬 · k 세상 색을 얼마나 입힐까(0~1) · 뚜렷함(0~1). 덮개(풀·눈·모래)는 retro.js 가 그린다 */
export const GTEX = {
  meadow: ['dirt', .35], dusk: ['dirt', .66], flipmead: ['dirt', .4], snow: ['ice', .6, .6], desert: ['sand', .3], volcano: ['crack', .8, .6], forest: ['dirt', .55], haunt: ['slate', .8, .7], castle: ['brick', .5, .7], cave: ['crack', .75, .6],
  reef: ['sand', .4], kelp: ['dirt', .8], pearl: ['sand', .85], deep: ['crack', .85, .6], ice: ['ice', .5, .7], city: ['slate', .7, .65], palace: ['brick', .72, .7], storm: ['crack', .7, .6], moon: ['crack', .72, .6], scrap: ['sand', .8], shade: ['dirt', .85],
  nox: ['crack', .8, .6], skysea: ['dirt', .85], starfield: ['crack', .8, .6], gloom: ['crack', .85, .6], heart: ['crack', .8, .6]
};
/** 땅 위 작은 장식 [그림들, 놓을 확률] */
export const DECOR = {
  meadow: [flowers, .5], flipmead: [flowers, .5], dusk: [['grass.t', 'bush.t', 'stump.t', 'haybale.t'], .3], snow: [['rock.t', 'icicle.t', 'snowdrop.t', 'pinecone.t'].filter(k => k !== 'icicle.t'), .22], desert: [['cactus_plain.t', 'agave_plant.t', 'rock.t', 'bone.t', 'tumbleweed.t'], .28],
  volcano: [['coal.t', 'lavarock.t', 'deadtree.t', 'bone.t'], .26], forest: [['mushroom.t', 'fern.t', 'glowing_mushroom.t', 'moss.t', 'grass.t', 'blue_entoloma.t'], .5], haunt: [['gravestone.t', 'deadtree.t', 'bone.t', 'nightbloom.t'], .3],
  castle: [['bush.t', 'stonelantern.t', 'rose.t'], .16], cave: [['crystal.t', 'glowing_mushroom.t', 'rock.t', 'ironore.t'], .36], moon: [['rock.t', 'mithrilore.t', 'ironore.t'], .26], scrap: [['tire.t', 'trafficcone.t', 'tire.t', 'rock.t'], .24],
  factory: [['bolt.t', 'screwnut.t', 'steeldrum.t', 'coilspring.t'], .16], neon: [['trafficcone.t', 'hydrant.t', 'vendingmachine.t'], .12], shade: [['glowing_mushroom.t', 'fern.t', 'blue_entoloma.t', 'grass.t'], .4], mirror: [['quartz.t', 'crystal.t'], .14],
  nox: [['crystal.t', 'grass.t', 'rock.t'], .24], skysea: [['coral.t', 'conch.t', 'seaweed.t', 'seashell.t'], .34], ruinfac: [['bolt.t', 'screwnut.t', 'ancientgear.t', 'tire.t'], .2], starfield: [['rock.t', 'moss.t', 'ironore.t'], .26], gloom: [['deadtree.t', 'rock.t'], .16], heart: [['amethyst.t', 'rock.t'], .16]
};
/** 물속 바닥 장식 */
export const SEADECOR = { branch: ['branchcoral.t', 'coral.t'], tube: ['anemone.t', 'moss.t'], fan: ['seashell.t', 'coral.t'], weed: ['seaweed.t'], star: ['conch.t', 'seashell.t', 'rock.t'] };
export const ANIM = ['windmill', 'windmill.s', 'volcano', 'volcano.s', 'sky_waterfall_isle', 'smelter', 'hydrothermal_vent', 'gas_lamp', 'neon_signboard', 'holo_billboard_pole', 'space_warp_gate', 'blackhole', 'lighthouse', 'wave', 'hourglass'];
/** 능력마다 그림 하나 */
export const AB_ART = { fire: 'flame', cutter: 'boomerang', stone: 'rock', spark: 'lightning', beam: 'magicwand', sword: 'ironsword', ice: 'snowflake', bomb: 'explosive', wing: 'feather', hammer: 'hammer', fighter: 'boxingglove', tornado: 'tornado', ninja: 'shuriken', gravity: 'blackhole', parasol: 'umbrella', bubble: 'raindrop', mirror: 'mirror', magnet: 'magnet', cook: 'fryingpan' };
/** 물건: 이름.i높이 = 큰 그림을 곱게 줄이고 어두운 테두리를 두른 것 */
export const ITEM = { food: 'apple.i24', tomato: 'tomato.i28', candy: 'lollipop.i32', key: 'key.i28', crystal: 'diamond.i22', bit: 'star.i20', star: 'star.i20' };
export const THINGS = [...MAP_ART, ...new Set(Object.values(ITEM)), 'star.i32', 'coin.i20', 'diamond.i14', 'treasurechest.i30', 'mimicbox.i34', 'mysterydoor.s', 'explosion', 'explosion.s', 'impact.s', 'smokepuff.s', 'splash.s', 'raindrop.i16', 'snowflake.i18', 'tumbleweed.i36', 'icicle.i32', 'lavarock.i26', 'flame.i26', 'star.i26', ...Object.values(AB_ART).flatMap(n => [n + '.i22', n + '.i16'])];
ANIM.push(...MAP_ANIM, 'explosion', 'explosion.s', 'impact.s', 'smokepuff.s', 'splash.s', 'treasurechest.i30', 'mimicbox.i34', 'flame.i26', 'coin.i20');
/** 쓰는 그림 이름 모두 (모음 만들 때) */
export const used = () => { const S = new Set(THINGS); for (const k in SCN) { const c = SCN[k]; if (c.orb) S.add(c.orb[0]); for (const m of c.more || []) S.add(m[0]); for (const m of c.cl ? c.cl[0] : []) S.add(m); for (const m of c.top || []) S.add(m); for (const l of c.L) for (const p of l.p) for (const n of p[0]) S.add(n); } for (const k in DECOR) for (const n of DECOR[k][0]) S.add(n); for (const k in SEADECOR) for (const n of SEADECOR[k]) S.add(n); return [...S]; };
