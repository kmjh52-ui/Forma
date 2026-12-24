import { has, prop } from './paint.js';
import { world1 } from './bossart.js';
import { extendStages } from './zones.js';
import { WORLD2, SEA_THEME, SEA_ALIAS, SEA_ENEMY, drawSeaBack, drawSeaFront, drawDecor } from './sea.js';
import { seaBosses, SEA_DRAW, drawSeaShot, bubbleBall } from './seaboss.js';
import { seaProps, STAGE22 } from './wreck.js';
import { kelpProps, STAGE23 } from './kelp.js';
import { pearlProps, STAGE24 } from './pearl.js';
import { deepProps, STAGE25 } from './deep.js';
import { iceProps, STAGE26 } from './ice.js';
import { cityProps, STAGE27 } from './city.js';
import { palaceProps, STAGE28 } from './palace.js';
import { stormProps, STAGE29 } from './storm.js';
import { moonProps, drawHoles, STAGE31 } from './moon.js';
import { MORE_AI } from './world3.js';
import { jailProps, STAGE46 } from './jail.js';
import { duskProps, STAGE47 } from './dusk.js';
import { gateProps, STAGE48 } from './gate.js';
import { heartProps, STAGE49 } from './heart.js';
import { GLASS, WEAR, PER, drawGlasses, drawGlassAlbum } from './glasses.js';
import { GOAL } from './extra.js';
import { FIGHT2, FIGHT3, WORLD4, drawFight2, drawFight3, drawWorld4 } from './world4.js';
import { starProps, STAGE45 } from './star.js';
import { ruinProps, STAGE44 } from './ruin.js';
import { orbProps, STAGE43 } from './orb.js';
import { flipProps, STAGE42 } from './flip.js';
import { skyProps, STAGE41 } from './sky.js';
import { throneProps, SHADE, STAGE39 } from './throne.js';
import { keepProps, STAGE38 } from './keep.js';
import { forestProps, STAGE37 } from './forest.js';
import { mirrorProps, glint, mirHold, mirCatch, drawGlint, handMirror, STAGE36 } from './mirror.js';
import { stationProps, STAGE35 } from './station.js';
import { neonProps, STAGE34 } from './neon.js';
import { gearProps, STAGE33 } from './gear.js';
import { scrapProps, magHold, magCling, junk, clump, horseshoe, STAGE32 } from './scrap.js';
import { WORLD2T, drawWorld2 } from './world2.js';
import { WORLD3T, drawWorld3 } from './world3t.js';
import { INTRO, drawStory, storyLen } from './story.js';
import { WORLD1, drawWorld1 } from './world1.js';
import { drawFriend, PARTS, KITS, drawSuit, drawRescue, rescueLen, drawAlbum, albumCells, albumTabs, paintArmor, popcount } from './armor.js';
import { createGfx, Z, makeStyle, hexToLinear, materialId } from './px.js';
import { RETRO, HD_THEME, createHD, drawSignHD, drawDoorHD, drawEnemyHD, drawItemHD, drawPedestalHD, star5Path, sparkle } from './hd.js';
import { crisp, RPX } from './retro.js';
import HERO_HD from './hd/hero.json';
import heroURL from './hd/hero.webp';
import { drawLand, art, abArt, newBG } from './scene.js';
import { SCN } from './scenes.js';
import { makeFun, starText } from './fun.js';
import { ULT } from './thrill.js';
import { makeMenu } from './menu.js';
import { makeMap } from './map.js';
// 그래픽 모드: 기본은 HD(1080p 기준 벡터·고해상도 그림), 주소에 ?gfx=pixel 을 붙이면 예전 도트 그래픽
const HDMODE = !/[?&]gfx=pixel\b/.test(location.search);
const HDR = createHD();
/* =========================================================
   0. 공통 설정 & 유틸
   ========================================================= */
const T = 16, VH = 168;   // 논리 화면 높이(작을수록 캐릭터가 크게 보임)
const cv = document.getElementById('c'); let G0 = cv.getContext('2d');   // 글자·HUD용 겹침 캔버스
const GFX = HDMODE ? { resize() { }, setArea(A) { HDR.setArea(A); }, clearTile() { }, begin() { }, end() { } }
  : createGfx(document.getElementById('gl'));               // 게임 화면: pixelcore 렌더러
const LR = document.createElement('canvas'), GL = LR.getContext('2d');   // 저해상도 게임 화면 버퍼
let g = GL;
const view = { scale: 1, vw: 480, vh: VH, ox: 0, oy: 0 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const cx = o => o.x + o.w / 2, cy = o => o.y + o.h / 2;
// HD: 화면에 최소 이만큼(게임 좌표)의 폭은 보이게 한다. 보스방은 방 전체가 보이게.
let viewNeedW = 256;
function resize() {
  let d = Math.min(devicePixelRatio || 1, 3);
  const w = cv.clientWidth, h = cv.clientHeight;
  if (HDMODE) {
    // HD: 화면 높이를 최대 1080px(FHD)로 그리고, 게임 좌표 1단위 = 화면 높이 / VH
    if (h * d > 1080) d = 1080 / h;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    if (cv.width < 8 || cv.height < 8) return;
    const S = Math.min(cv.height / VH, cv.width / viewNeedW); view.scale = S; view.vw = cv.width / S; view.vh = cv.height / S; view.ox = view.oy = 0;
    HDR.resize(S, cv.height); return;
  }
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  // 픽셀이 고르게 보이도록 정수 배율로 키운다
  const ps = Math.max(1, Math.round(cv.height / VH));
  if (cv.width < 8 || cv.height < 8) return;
  view.scale = ps; LR.width = Math.max(64, Math.floor(cv.width / ps)); LR.height = Math.max(64, Math.floor(cv.height / ps));
  view.vw = LR.width; view.vh = LR.height; GL.imageSmoothingEnabled = false;
  view.ox = Math.floor((cv.width - LR.width * ps) / 2); view.oy = Math.floor((cv.height - LR.height * ps) / 2);
  GFX.resize(view.vw, view.vh, cv.width, cv.height);
}
addEventListener('resize', () => requestAnimationFrame(resize));
const toastEl = document.getElementById('toast'); let toastT = 0;
function toast(s, ms = 2400) { toastEl.textContent = s; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), ms); }

/* =========================================================
   1. 사운드 엔진 (Web Audio 합성 효과음 + BGM 시퀀서)
   ========================================================= */
const Sound = (() => {
  let ac = null, master, sfxBus, bgmBus, muted = false, song = null, step = 0, nextT = 0, timer = null, pending = null;
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination);
        sfxBus = ac.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
        bgmBus = ac.createGain(); bgmBus.gain.value = 0.38; bgmBus.connect(master);
        if (pending) { play(pending); pending = null; }
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { }
  }
  function tone(f1, f2, dur, type = 'square', vol = .08, delay = 0, bus) {
    if (!ac) return;
    try {
      const t = ac.currentTime + delay, o = ac.createOscillator(), gn = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
      gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(gn).connect(bus || sfxBus); o.start(t); o.stop(t + dur + .03);
    } catch (e) { }
  }
  function noise(dur, vol = .2, freq = 800, delay = 0) {
    if (!ac) return;
    try {
      const t = ac.currentTime + delay, len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
      s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; gn.gain.value = vol;
      s.connect(f).connect(gn).connect(sfxBus); s.start(t);
    } catch (e) { }
  }
  const sfx = {
    jump: () => tone(330, 700, .12, 'square', .06),
    flap: () => tone(520, 780, .08, 'triangle', .07),
    puff: () => { tone(900, 260, .14, 'sawtooth', .05); noise(.12, .08, 2500); },
    inhale: () => { noise(.16, .05, 1200); tone(200, 420, .16, 'triangle', .03); },
    gulp: () => tone(500, 160, .14, 'square', .07),
    capture: () => tone(260, 520, .1, 'square', .07),
    spit: () => { tone(1200, 300, .2, 'square', .07); tone(600, 1200, .12, 'triangle', .05, .04); },
    transform: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.01, .12, 'square', .06, i * .05)),
    drop: () => tone(800, 300, .25, 'triangle', .07),
    dash: () => { tone(200, 900, .1, 'sawtooth', .05); },
    slide: () => noise(.18, .1, 900),
    land: () => tone(140, 60, .1, 'triangle', .09),
    hit: () => { tone(700, 120, .1, 'square', .08); noise(.06, .12, 3000); },
    kill: () => { tone(900, 200, .2, 'square', .07); noise(.15, .12, 2000); },
    hurt: () => tone(400, 90, .3, 'sawtooth', .1),
    guard: () => tone(1400, 900, .08, 'square', .06),
    break: () => noise(.2, .18, 1500),
    coin: (n = 0) => { const f = 988 * Math.pow(2, Math.min(14, n) / 24); tone(f, f, .05, 'square', .035); tone(f * 1.335, f * 1.335, .12, 'square', .035, .045); },
    combo: n => { const f = 392 * Math.pow(2, Math.min(16, n) / 12); [1, 1.26, 1.5].forEach((k, i) => tone(f * k, f * k, .08, 'square', .055, i * .04)); },
    dodge: () => { tone(1600, 500, .22, 'sine', .07); tone(2100, 900, .2, 'triangle', .04, .03); },
    charge: () => { tone(180, 1300, .55, 'sawtooth', .05); [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, f, .1, 'square', .05, .3 + i * .06)); },
    beamBig: () => { tone(1500, 240, .8, 'sawtooth', .08); tone(320, 90, .85, 'square', .08); noise(.8, .22, 1800); },
    item: () => [784, 1046].forEach((f, i) => tone(f, f, .08, 'square', .06, i * .06)),
    heal: () => [523, 784, 1046].forEach((f, i) => tone(f, f, .1, 'triangle', .07, i * .07)),
    fire: () => noise(.08, .06, 700),
    spark: () => tone(1800, 600, .06, 'sawtooth', .03),
    cutter: () => tone(1500, 900, .1, 'sawtooth', .04),
    stone: () => { tone(120, 40, .25, 'square', .12); noise(.25, .2, 400); },
    cannon: () => { tone(160, 40, .35, 'square', .14); noise(.35, .28, 600); },
    boom: () => { noise(.5, .35, 500); tone(90, 30, .5, 'sawtooth', .1); },
    splash: () => { noise(.16, .07, 1700); tone(520, 190, .13, 'sine', .05); },
    door: () => [392, 523, 659].forEach((f, i) => tone(f, f, .09, 'triangle', .06, i * .05)),
    beam: () => { tone(600, 1600, .14, 'square', .05); tone(1600, 900, .1, 'triangle', .04, .06); },
    slash: () => { noise(.08, .1, 4000); tone(1200, 500, .08, 'sawtooth', .04); },
    freeze: () => { tone(2000, 1400, .1, 'sine', .05); noise(.08, .05, 6000); },
    bombThrow: () => tone(400, 700, .1, 'triangle', .06),
    feather: () => { tone(1400, 2000, .06, 'triangle', .05); tone(1600, 2200, .06, 'triangle', .04, .04); },
    void: () => { tone(300, 60, .4, 'sine', .1); tone(150, 40, .4, 'sawtooth', .04); },
    punch: (n = 1) => { noise(.06, .14, 2200 + n * 500); tone(220 + n * 60, 90, .08, 'square', .07); },
    cannonShot: () => { tone(300, 1400, .18, 'sawtooth', .06); tone(1400, 600, .2, 'square', .05, .08); noise(.18, .12, 3000); },
    fanfare: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, f, i === 6 ? .5 : .14, 'square', .07, i * .12))
  };
  // 8분음표 단위 루프. 0 = 쉼표
  const SONGS = {
    stage: { bpm: 140,
      mel: [72,0,76,79,81,79,76,0, 74,0,77,81,79,77,74,0, 72,0,76,79,84,83,81,79, 77,76,74,76,72,0,0,0],
      bass: [48,0,55,0,48,0,55,0, 50,0,57,0,50,0,57,0, 53,0,60,0,53,0,60,0, 55,0,59,0,48,0,55,0] },
    boss: { bpm: 168,
      mel: [69,0,72,69,76,0,75,74, 72,0,69,0,67,69,0,0, 69,0,72,69,77,0,76,74, 76,74,72,71,69,0,0,0],
      bass: [45,45,0,45,45,0,45,0, 43,43,0,43,43,0,43,0, 41,41,0,41,41,0,41,0, 40,40,0,40,44,0,44,0] },
    snow: { bpm: 128,
      mel: [77,0,81,84,81,0,79,77, 76,0,79,0,74,0,72,0, 74,0,77,81,79,0,77,76, 74,72,74,76,77,0,0,0],
      bass: [53,0,60,0,57,0,60,0, 48,0,55,0,52,0,55,0, 50,0,57,0,53,0,57,0, 48,0,55,0,53,0,0,0] },
    desert: { bpm: 132,
      mel: [74,0,75,78,79,0,78,75, 74,0,72,0,74,0,0,0, 74,0,75,78,81,0,79,78, 79,78,75,74,75,0,0,0],
      bass: [50,0,57,0,50,0,57,0, 48,0,55,0,50,0,57,0, 50,0,57,0,53,0,57,0, 51,0,55,0,50,0,57,0] },
    volcano: { bpm: 150,
      mel: [76,0,77,76,74,0,72,74, 76,0,71,0,72,0,0,0, 76,0,77,79,81,0,79,77, 76,74,72,71,72,0,0,0],
      bass: [40,0,40,52,40,0,40,52, 41,0,41,53,41,0,41,53, 43,0,43,55,43,0,43,55, 40,0,47,0,40,0,47,0] },
    forest: { bpm: 120,
      mel: [67,0,71,74,72,0,71,69, 67,0,64,0,66,0,67,0, 69,0,72,76,74,0,72,71, 69,67,66,64,67,0,0,0],
      bass: [43,0,50,0,43,0,50,0, 40,0,47,0,38,0,45,0, 45,0,52,0,43,0,50,0, 38,0,45,0,43,0,0,0] },
    sky: { bpm: 136,
      mel: [77,0,81,0,84,0,81,79, 77,0,76,77,79,0,0,0, 74,0,77,0,81,0,79,77, 76,74,72,74,77,0,0,0],
      bass: [41,0,48,0,53,0,48,0, 46,0,53,0,48,0,55,0, 38,0,45,0,50,0,45,0, 43,0,48,0,41,0,48,0] },
    haunt: { bpm: 112,
      mel: [74,0,73,74,77,0,76,74, 73,0,70,0,69,0,0,0, 74,0,73,74,79,0,77,76, 74,73,70,69,74,0,0,0],
      bass: [38,0,45,0,38,0,45,0, 34,0,41,0,33,0,40,0, 38,0,45,0,36,0,43,0, 34,0,41,0,38,0,0,0] },
    castle: { bpm: 156,
      mel: [72,0,75,79,84,0,82,79, 80,0,79,77,75,0,0,0, 72,0,75,79,82,0,84,86, 87,86,84,82,84,0,0,0],
      bass: [36,0,43,0,36,0,43,0, 44,0,51,0,43,0,50,0, 36,0,43,0,46,0,53,0, 44,0,43,0,36,0,43,0] },
    cave: { bpm: 124,
      mel: [81,0,0,84,0,0,88,0, 86,0,84,0,81,0,0,0, 79,0,0,83,0,0,86,0, 84,0,83,0,79,0,0,0],
      bass: [45,0,52,0,45,0,52,0, 41,0,48,0,41,0,48,0, 43,0,50,0,43,0,50,0, 40,0,47,0,44,0,47,0] },
    sea: { bpm: 126,
      mel: [79,0,83,86,0,83,79,0, 81,0,84,88,0,84,81,0, 83,0,86,91,0,88,86,83, 81,83,81,78,79,0,0,0],
      bass: [43,0,50,0,55,0,50,0, 45,0,52,0,57,0,52,0, 40,0,47,0,52,0,47,0, 38,0,45,0,43,0,50,0] },
    gear: { bpm: 138,
      mel: [64,0,64,71,0,71,69,67, 64,0,64,67,69,0,67,0, 62,0,62,69,0,69,67,66, 71,69,67,66,64,0,64,0],
      bass: [40,40,52,40,40,40,52,40, 43,43,55,43,45,45,57,45, 38,38,50,38,38,38,50,38, 47,47,59,47,40,40,52,52] },
    neon: { bpm: 144,
      mel: [69,0,76,0,74,76,0,72, 69,0,76,0,79,76,74,72, 65,0,72,0,71,72,0,69, 67,69,71,74,72,71,69,0],
      bass: [45,45,57,45,45,57,45,57, 41,41,53,41,43,43,55,43, 41,41,53,41,41,53,41,53, 40,40,52,40,45,45,57,45] },
    station: { bpm: 112,
      mel: [76,0,71,0,74,0,69,0, 72,0,71,69,67,0,0,0, 76,0,79,0,78,0,74,0, 71,74,72,71,69,0,0,0],
      bass: [40,0,52,0,47,0,52,0, 36,0,48,0,43,0,48,0, 38,0,50,0,45,0,50,0, 45,0,57,0,47,0,59,0] },
    mirror: { bpm: 126,
      mel: [72,76,79,0,83,0,79,0, 71,74,79,0,81,79,78,0, 69,72,76,0,81,0,76,0, 77,76,74,72,71,0,67,0],
      bass: [48,0,55,48,0,55,48,0, 43,0,50,43,0,50,43,0, 45,0,52,45,0,52,45,0, 41,0,48,41,43,0,50,43] },
    jail46: { bpm: 120,
      mel: [69,0,0,76,75,0,76,0, 72,0,0,69,0,0,68,0, 69,0,0,77,76,0,74,0, 71,0,68,0,64,0,0,0],
      bass: [45,57,45,57,45,57,45,57, 41,53,41,53,41,53,41,53, 38,50,38,50,38,50,38,50, 40,52,40,52,40,52,40,52] },
    dusk47: { bpm: 96,
      mel: [64,0,0,0,71,0,0,0, 69,0,67,0,66,0,0,0, 64,0,0,0,67,0,0,0, 66,0,0,0,59,0,0,0],
      bass: [40,0,47,0,40,0,47,0, 36,0,43,0,36,0,43,0, 33,0,40,0,33,0,40,0, 35,0,42,0,35,0,42,0] },
    gate48: { bpm: 126,
      mel: [62,0,62,65,69,0,65,0, 70,0,69,0,65,0,62,0, 60,0,60,64,67,0,64,0, 69,0,67,65,64,0,61,0],
      bass: [38,50,38,50,38,50,38,50, 34,46,34,46,34,46,34,46, 36,48,36,48,36,48,36,48, 33,45,33,45,33,45,33,45] },
    heart49: { bpm: 112,
      mel: [67,0,0,72,0,71,68,0, 67,0,0,63,0,0,0,0, 65,0,0,68,0,67,65,0, 63,0,62,0,60,0,0,0],
      bass: [36,0,43,0,48,0,43,0, 32,0,39,0,44,0,39,0, 29,0,36,0,41,0,36,0, 31,0,38,0,43,0,47,0] },
    ecl1: { bpm: 138,
      mel: [67,0,72,0,71,68,67,0, 63,0,67,0,65,63,62,0, 60,62,63,67,68,67,63,62, 60,0,0,59,60,0,0,0],
      bass: [36,48,36,48,36,48,36,48, 32,44,32,44,31,43,31,43, 29,41,29,41,32,44,32,44, 31,43,31,43,36,48,36,48] },
    ecl3: { bpm: 164,
      mel: [79,0,84,0,83,81,79,0, 76,0,79,0,77,76,74,0, 72,74,76,79,81,79,76,79, 84,0,83,84,86,0,84,0],
      bass: [48,60,48,60,48,60,48,60, 45,57,45,57,43,55,43,55, 41,53,41,53,45,57,45,57, 43,55,43,55,48,60,48,60] },
    star45: { bpm: 104,
      mel: [76,0,0,72,0,0,79,0, 77,0,0,74,0,0,71,0, 72,0,0,69,0,0,76,0, 74,0,71,0,67,0,0,0],
      bass: [48,0,55,0,52,0,55,0, 50,0,57,0,53,0,57,0, 45,0,52,0,48,0,52,0, 43,0,50,0,47,0,50,0] },
    ruin44: { bpm: 132,
      mel: [64,0,64,67,0,64,71,0, 69,0,69,72,0,71,67,0, 62,0,62,65,0,62,69,0, 71,0,68,0,64,0,0,0],
      bass: [40,40,0,40,43,0,40,0, 45,45,0,45,48,0,45,0, 38,38,0,38,41,0,38,0, 40,0,44,0,47,0,40,0] },
    orb43: { bpm: 108,
      mel: [69,0,76,0,81,0,79,76, 74,0,76,0,72,0,69,0, 65,0,72,0,77,0,76,72, 71,0,74,0,76,0,0,0],
      bass: [45,0,52,57,45,0,52,57, 41,0,48,53,41,0,48,53, 38,0,45,50,38,0,45,50, 40,0,47,52,40,0,47,52] },
    flip42: { bpm: 126,
      mel: [76,0,72,0,69,0,72,74, 76,0,79,0,74,0,0,0, 72,0,69,0,65,0,69,71, 72,0,67,0,64,0,67,0],
      bass: [45,52,57,52,45,52,57,52, 43,50,55,50,43,50,55,50, 41,48,53,48,41,48,53,48, 40,47,52,47,40,47,52,47] },
    nox1: { bpm: 138,
      mel: [57,0,64,0,69,0,72,71, 69,0,64,0,65,0,64,0, 62,0,69,0,74,0,77,76, 74,0,71,0,68,0,64,0],
      bass: [33,45,33,45,33,45,40,45, 29,41,29,41,29,41,36,41, 38,50,38,50,38,50,45,50, 28,40,28,40,28,40,32,40] },
    throne39: { bpm: 112,
      mel: [64,0,67,71,0,76,74,0, 72,0,71,67,0,64,0,0, 64,0,67,72,0,79,78,0, 76,74,72,71,67,0,63,0],
      bass: [40,52,47,52,40,52,47,52, 36,48,43,48,36,48,43,48, 33,45,40,45,33,45,40,45, 35,47,42,47,35,47,39,47] },
    keep38: { bpm: 126,
      mel: [62,0,62,65,69,0,68,0, 65,0,62,0,61,0,57,0, 62,0,62,65,70,0,69,0, 74,73,70,69,65,0,61,0],
      bass: [38,38,50,38,38,50,38,50, 34,34,46,34,33,45,33,45, 38,38,50,38,43,55,43,55, 33,45,33,45,33,45,37,49] },
    forest3: { bpm: 100,
      mel: [69,0,0,72,71,0,64,0, 65,0,0,69,67,0,64,0, 69,0,0,76,74,0,72,0, 71,72,71,69,64,0,0,0],
      bass: [45,0,52,0,57,0,52,0, 41,0,48,0,53,0,48,0, 38,0,45,0,50,0,45,0, 40,0,47,0,52,0,47,0] },
    moon: { bpm: 116,
      mel: [76,0,83,0,81,0,78,0, 76,0,74,76,71,0,0,0, 74,0,81,0,80,0,76,0, 78,76,74,71,76,0,0,0],
      bass: [40,0,47,0,52,0,47,0, 45,0,52,0,43,0,50,0, 38,0,45,0,50,0,45,0, 43,0,47,0,40,0,47,0] },
    title: { bpm: 110,
      mel: [79,0,84,0,83,81,79,0, 76,0,79,0,77,76,74,0, 72,74,76,79,81,79,76,74, 72,0,0,0,0,0,0,0],
      bass: [48,0,0,0,55,0,0,0, 53,0,0,0,50,0,0,0, 48,0,0,0,57,0,0,0, 55,0,0,0,48,0,0,0] }
  };
  let rate = 1;
  function sched() {
    if (!ac || !song) return;
    const dur = 60 / song.bpm / 2 / rate;
    while (nextT < ac.currentTime + .12) {
      const m = song.mel[step % song.mel.length], b = song.bass[step % song.bass.length];
      if (m) tone(mf(m), mf(m), dur * .85, 'square', .045, nextT - ac.currentTime, bgmBus);
      if (b) tone(mf(b), mf(b), dur * .9, 'triangle', .09, nextT - ac.currentTime, bgmBus);
      step++; nextT += dur;
    }
  }
  function play(name) {
    if (!ac) { pending = name; return; }
    if (song === SONGS[name]) return;
    song = SONGS[name] || null; step = 0; nextT = ac.currentTime + .06;
    if (!timer) timer = setInterval(sched, 25);
  }
  function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 1; }
  return { init, sfx, play, setMuted, rate: v => { rate = v; }, get muted() { return muted; } };
})();
const sfx = Sound.sfx;

/* =========================================================
   2. 입력 매니저 (터치 멀티포인터 + 키보드 + 게임패드)
   ========================================================= */
const Input = (() => {
  const BTN = ['left', 'right', 'up', 'down', 'a', 'b', 'g', 'x', 'start', 'select'];
  // 키보드 배치 두 가지를 동시에 지원
  //  ① 방향키 + Z 점프 · X 흡입/공격 · C 가드 · V 능력 해제   (휴대용 게임기식, 왼손 방향 · 오른손 버튼)
  //  ② WASD + J 점프 · K 흡입/공격 · L 가드 · I 능력 해제       (PC 액션 게임식)
  //  공통: Space 점프 · Shift 달리기 · Enter/Esc 일시정지 · Tab 테스트 패널 · M 소리 · F 전체화면
  const KM = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down',
    KeyZ: 'a', KeyX: 'b', KeyC: 'g', KeyV: 'x',
    KeyJ: 'a', KeyK: 'b', KeyL: 'g', KeyI: 'x',
    Space: 'a', Enter: 'start', Escape: 'start', Tab: 'select', Backquote: 'select',
    ShiftLeft: 'run', ShiftRight: 'run' };
  const keys = new Set(), stick = new Set(), touch = new Set(), tapped = new Set(), held = {}, prev = {};  // tapped: 한 프레임보다 짧은 입력도 놓치지 않게
  const tap = { left: -99, right: -99 };
  const I = { held, hist: [], run: false, device: 'touch', padName: '', frame: 0, onDevice: null,
    pressed: b => !!held[b] && !prev[b], released: b => !held[b] && !!prev[b], poll };
  const setDev = d => { if (I.device !== d) { I.device = d; I.onDevice && I.onDevice(d); } };
  addEventListener('keydown', e => { const b = KM[e.code]; if (b) { keys.add(b); tapped.add(b); e.preventDefault(); } if (e.code === 'KeyM') toggleMute(); if (e.code === 'KeyF' && !e.repeat) toggleFs(); setDev('keyboard'); });
  addEventListener('keyup', e => { const b = KM[e.code]; if (b) keys.delete(b); });
  addEventListener('blur', () => { keys.clear(); touch.clear(); stick.clear(); I.stickRun = false; });
  function poll() {
    I.frame++;
    for (const b of BTN) prev[b] = held[b];
    const cur = new Set([...keys, ...touch, ...stick, ...tapped]); tapped.clear();
    let padRun = false;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      const p = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      // 표준 매핑: A(0) 점프, X(2)·Y(3)? → 아래 표 참고
      const m = { left: ax < -.4 || p(14), right: ax > .4 || p(15), up: ay < -.55 || p(12), down: ay > .55 || p(13),
        a: p(0), b: p(2), g: p(1) || p(4) || p(5), x: p(3), start: p(9), select: p(8) };
      let any = false;
      for (const k in m) if (m[k]) { cur.add(k); any = true; }
      if (p(6) || p(7) || Math.abs(ax) > .92) padRun = true;
      if (any) { I.padName = gp.id; setDev('pad'); }
    }
    for (const b of BTN) held[b] = cur.has(b);
    // 커맨드 기술용 방향 기록 (절대 방향, 최근 30프레임)
    I.hist.push({ x: (held.right ? 1 : 0) - (held.left ? 1 : 0), y: held.down ? 1 : held.up ? -1 : 0 }); if (I.hist.length > 30) I.hist.shift();
    for (const d of ['left', 'right']) if (held[d] && !prev[d]) { if (I.frame - tap[d] < 15) I.run = true; tap[d] = I.frame; }
    if (!held.left && !held.right) I.run = false;
    if (keys.has('run') || padRun || I.stickRun) I.run = true;
  }
  // 터치: 영역마다 포인터 캡처, pointerId별로 버튼을 따로 추적 → 이동하면서 점프·흡입해도 꼬이지 않는다
  function bindZone(zone) {
    const ptr = new Map();
    const at = (x, y) => { const el = document.elementFromPoint(x, y); const k = el && el.closest('[data-b]'); return k && zone.contains(k) ? k.dataset.b : null; };
    const sync = () => {
      for (const el of zone.querySelectorAll('[data-b]')) {
        const on = [...ptr.values()].includes(el.dataset.b);
        if (on && !touch.has(el.dataset.b)) tapped.add(el.dataset.b);
        on ? touch.add(el.dataset.b) : touch.delete(el.dataset.b); el.classList.toggle('on', on);
      }
    };
    zone.addEventListener('pointerdown', e => { e.preventDefault(); Sound.init(); try { zone.setPointerCapture(e.pointerId); } catch (_) { } const b = at(e.clientX, e.clientY); if (b) ptr.set(e.pointerId, b); setDev('touch'); sync(); });
    zone.addEventListener('pointermove', e => { if (!ptr.has(e.pointerId)) return; const b = at(e.clientX, e.clientY); if (b) ptr.set(e.pointerId, b); sync(); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, e => { ptr.delete(e.pointerId); sync(); });
  }
  // 아날로그 스틱: 손가락을 대고 돌리는 대로 8방향. 끝까지 밀면 달리기
  function bindStick(zone) {
    const base = zone.querySelector('#stB'), knob = zone.querySelector('#stK');
    let id = null, cx = 0, cy = 0;
    const R = 50;
    const set = (dx, dy) => {
      const d = Math.hypot(dx, dy), k = d > R ? R / d : 1; dx *= k; dy *= k;
      knob.style.transform = `translate(${dx}px,${dy}px)`;
      const nx = dx / R, ny = dy / R, m = Math.min(1, d / R), old = new Set(stick);
      stick.clear();
      if (m > .28) {
        const a = Math.atan2(ny, nx) * 180 / Math.PI;   // 0=오른쪽, 90=아래
        if (a > -67.5 && a < 67.5) stick.add('right');
        if (a > 112.5 || a < -112.5) stick.add('left');
        if (a > 22.5 && a < 157.5) stick.add('down');
        if (a < -22.5 && a > -157.5) stick.add('up');
      }
      for (const b of stick) if (!old.has(b)) tapped.add(b);
      I.stickRun = m > .92 && (stick.has('left') || stick.has('right'));
      zone.classList.toggle('on', stick.size > 0); zone.classList.toggle('run', I.stickRun);
    };
    const center = () => { const r = base.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; };
    zone.addEventListener('pointerdown', e => { e.preventDefault(); Sound.init(); if (id !== null) return; id = e.pointerId; try { zone.setPointerCapture(id); } catch (_) { } center(); setDev('touch'); set(e.clientX - cx, e.clientY - cy); });
    zone.addEventListener('pointermove', e => { if (e.pointerId === id) { center(); set(e.clientX - cx, e.clientY - cy); } });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, e => { if (e.pointerId !== id) return; id = null; set(0, 0); });
  }
  I.bindStick = bindStick;
  I.bindZone = bindZone;
  return I;
})();

/* =========================================================
   3. 세이브 (localStorage, 버전 관리)
   ========================================================= */
const Save = {
  key: 'karbai-dx-save', data: null,
  fresh() { return { version: 1, settings: { mute: false }, unlocked: ['1-1'], stages: {}, hiddenBosses: {}, abilitiesSeen: [] }; },
  load() { try { this.data = JSON.parse(localStorage.getItem(this.key)); } catch (e) { this.data = null; } if (!this.data || this.data.version !== 1) this.data = this.fresh(); },
  write() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { } },
  stage(id) { return this.data.stages[id] || (this.data.stages[id] = { clear: false, best: 0, crystals: [] }); }
};
Save.load();
// 갑옷 조각: 1세계 스테이지를 깬 만큼 가진다 (조각 k = 1-(k+1)). 세 개마다 최대 체력 +10
const kitMask = w => PARTS.slice(w * 9, w * 9 + 9).reduce((m, q, k) => m | ((Save.data.stages[q.id] || {}).clear ? 1 << k : 0), 0);
const armorOf = () => PARTS.slice(0, 9).reduce((m, q, k) => m | ((Save.data.stages[q.id] || {}).clear ? 1 << k : 0), 0);
/** 진짜 빛의 무구: 마지막 싸움에서 깨어나고, 게임을 깬 뒤에는 모든 스테이지에서 쓸 수 있다 */
/** 시간 도전: 게임을 깨면 스테이지마다 목표 시간이 보이고, 그 안에 깨면 시간의 별을 받는다 */
const goalMet = id => { const s = Save.data.stages[id]; return !!(s && s.clear && s.best && s.best <= GOAL[id] * 60); };
const beaten = () => !!(Save.data.stages['4-9'] || {}).clear, trueOn = () => beaten() && Save.data.settings.light !== false, lit = () => W.lit || W.tru;
const kitNow = w => lit() ? 511 : w > 0 && (W.brk || 0) >= (w === 2 ? 1 : 2) ? 0 : kitMask(w);   // 마지막 싸움에서는 검, 방패, 갑옷이 차례로 깨진다
const hpOf = mask => 100 + 10 * Math.floor(popcount(mask) / 3), hpNow = () => hpOf(armorMask) + 5 * Math.floor(popcount(kitMask(3) & 255) / 2);   // 4세계: 빛 조각 두 개마다 +5
let armorMask = armorOf();

/* =========================================================
   4. 타일맵 & 충돌
   ========================================================= */
// 타일 코드: 0 빈칸 1 땅 2 구름(아래 통과) 3 가시 4 별블록(아무 공격/흡입) 5 얼음(불) 6 바위(스톤/대형별) 7 나무(커터/대형별) 8 전기(스파크) 9 가짜벽(통과)
// 10 균열 철블록(밤 폭발로만) 11 얼어 굳은 용암(아이스로 만든 임시 발판, 따로 그린다) 12 깜빡 블록(유령 저택, 따로 그린다)
const CH = { '#': 1, '=': 2, '^': 3, 'C': 4, 'I': 5, 'R': 6, 'W': 7, 'Z': 8, 'H': 9, 'X': 10 };
const TILE_COL = { 4: '#ffd84a', 5: '#a8e6ff', 6: '#8d8a86', 7: '#b07a44', 8: '#a77bff', 10: '#6a707a' };
const solidT = v => v === 1 || (v >= 4 && v <= 8) || v === 10 || v === 11 || v === 12;
function buildMap(def) {
  const w = def.w, h = def.h, grid = [...Array(h)].map(() => Array(w).fill('.'));
  const put = (x, y, c) => { if (x >= 0 && x < w && y >= 0 && y < h) grid[y][x] = c; };
  for (const [op, ...a] of def.paint) {
    if (op === 'rect') { const [x0, y0, x1, y1, c] = a; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) put(x, y, c); }
    else if (op === 'line') { const [x, y, len, c] = a; for (let i = 0; i < len; i++) put(x + i, y, c); }
    else if (op === 'row') { const [x, y, str] = a; [...str].forEach((c, i) => put(x + i, y, c)); }
  }
  const t = new Uint8Array(w * h);
  grid.forEach((r, y) => r.forEach((c, x) => { t[y * w + x] = CH[c] || 0; }));
  return { w, h, pw: w * T, ph: h * T, t, floor: def.floor,
    get(x, y) { if (x < 0 || x >= w) return 1; if (y < 0) return def.sea !== undefined && (t[x] === 1 || def.sea < 0) ? 1 : 0; if (y >= h) return 0; return t[y * w + x]; },
    set(x, y, v) { if (x >= 0 && x < w && y >= 0 && y < h) t[y * w + x] = v; } };
}
function moveX(map, o) {
  o.x += o.vx; o.wall = 0;
  const t0 = Math.floor(o.y / T), t1 = Math.floor((o.y + o.h - .01) / T);
  if (o.vx > 0) { const tx = Math.floor((o.x + o.w) / T); for (let ty = t0; ty <= t1; ty++) if (solidT(map.get(tx, ty))) { o.x = tx * T - o.w; o.vx = 0; o.wall = 1; break; } }
  else if (o.vx < 0) { const tx = Math.floor(o.x / T); for (let ty = t0; ty <= t1; ty++) if (solidT(map.get(tx, ty))) { o.x = (tx + 1) * T; o.vx = 0; o.wall = -1; break; } }
}
/** 중력이 뒤집힌 몸: vy > 0 이면 위로 떨어진다 */
function moveYUp(map, o) {
  o.y -= o.vy; o.on = false; o.bonk = false; const l = Math.floor(o.x / T), r = Math.floor((o.x + o.w - .01) / T);
  if (o.vy > 0) { const ty = Math.floor((o.y - .01) / T); for (let tx = l; tx <= r; tx++) { const v = map.get(tx, ty); if (solidT(v)) { o.y = (ty + 1) * T; o.vy = 0; o.on = true; o.ground = v; break; } } }
  else if (o.vy < 0) { const ty = Math.floor((o.y + o.h) / T); for (let tx = l; tx <= r; tx++) if (solidT(map.get(tx, ty))) { o.y = ty * T - o.h; o.vy = 0; o.bonk = true; break; } }
  if (o === P) o.plat = null;
}
function moveY(map, o, drop = false) {
  if (o.flip) return moveYUp(map, o);
  const pb = o.y + o.h; o.y += o.vy; o.on = false; o.bonk = false;
  const l = Math.floor(o.x / T), r = Math.floor((o.x + o.w - .01) / T);
  if (o.vy > 0) { const ty = Math.floor((o.y + o.h) / T); for (let tx = l; tx <= r; tx++) { const v = map.get(tx, ty); if (solidT(v) || (v === 2 && !drop && pb <= ty * T + .01)) { o.y = ty * T - o.h; o.vy = 0; o.on = true; o.ground = v; break; } } }
  else if (o.vy < 0) { const ty = Math.floor(o.y / T); for (let tx = l; tx <= r; tx++) if (solidT(map.get(tx, ty))) { o.y = (ty + 1) * T; o.vy = 0; o.bonk = true; break; } }
  if (o === P && W.decks && (W.decks.length || W.clams.length || W.bergs.length || W.pils.length || W.coils.length || W.asts.length)) PROP.land(o, pb, drop);
  if (o === P) { o.plat = null; if (!o.on && o.vy >= 0 && W.plats && W.plats.length) for (const q of W.plats) {
    if (o.x + o.w > q.x + 1 && o.x < q.x + q.w - 1 && pb <= q.y + 1 + Math.max(0, q.dy) && o.y + o.h >= q.y) { o.y = q.y - o.h; o.vy = 0; o.on = true; o.ground = 2; o.plat = q; break; }
  } }
}
function tilesIn(box, fn) {
  const l = Math.floor(box.x / T), r = Math.floor((box.x + box.w - .01) / T), t = Math.floor(box.y / T), b = Math.floor((box.y + box.h - .01) / T);
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) fn(x, y);
}

/* =========================================================
   5. 이펙트 & 카메라 & 루프
   ========================================================= */
const FX = { list: [],
  add(o) { this.list.push(Object.assign({ vx: 0, vy: 0, g: 0, life: 20, max: 20, r: 2, c: '#fff', k: 'dot' }, o)); },
  dust(x, y, n = 4, dir = 0) { for (let i = 0; i < n; i++) this.add({ x, y, vx: rnd(-.8, .8) + dir, vy: -rnd(0, .9), life: 18, max: 18, r: rnd(2.5, 4.5), c: 'rgba(255,255,255,.85)', k: 'puff' }); },
  burst(x, y, c, n = 10, sp = 2.4) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), s = rnd(.6, sp); this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .08, life: 26, max: 26, r: rnd(1.5, 3), c }); } },
  stars(x, y, n = 6, c = '#ffe066') { for (let i = 0; i < n; i++) { const a = 6.28 * i / n; this.add({ x, y, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, life: 24, max: 24, r: 2.5, c, k: 'star' }); } },
  wind(x, y, dir) { this.add({ x: x + dir * rnd(40, 70), y: y + rnd(-16, 16), vx: -dir * 4.5, vy: 0, life: 12, max: 12, k: 'line', c: 'rgba(230,250,255,.85)' }); },
  text(x, y, s, c = '#fff') { this.add({ x, y, vy: -.6, life: 50, max: 50, k: 'text', s, c }); },
  update() { for (const q of this.list) { q.x += q.vx; q.y += q.vy; q.vy += q.g; if (q.k !== 'line') q.vx *= .95; q.life--; } this.list = this.list.filter(q => q.life > 0); }
};
const Cam = { x: 0, y: 0, sx: 0, sy: 0, t: 0, d: 1, a: 0,
  snap(p, map) { this.x = cx(p) - view.vw * .45; this.y = cy(p) - view.vh * .55; this.clamp(map); },
  follow(p, map) {
    this.x += (cx(p) - view.vw * .45 + (p.pl ? 0 : p.face) * 26 - this.x) * .1;
    this.y += (cy(p) - view.vh * .55 - this.y) * .08; this.clamp(map);
    if (this.t > 0) { this.t--; const k = this.a * this.t / this.d; this.sx = rnd(-k, k); this.sy = rnd(-k, k); } else this.sx = this.sy = 0;
  },
  clamp(map) { // 맵이 화면보다 작으면: 가로는 가운데, 세로는 바닥에 맞춘다
    this.x = map.pw > view.vw ? clamp(this.x, 0, map.pw - view.vw) : (map.pw - view.vw) / 2;
    if (W.area && W.area.midY) this.y = W.area.midY - view.vh / 2;
    this.y = map.ph > view.vh ? clamp(this.y, 0, map.ph - view.vh) : map.ph - view.vh; },
  shake(a, f) { if (a >= this.a * this.t / this.d) { this.a = a; this.t = this.d = f; } }
};
const Loop = { hitstop: 0, timeScale: 1, slowT: 0, fps: 60, frame: 0, flash: 0, speed: .8 };   // speed: 전체 게임 속도(설정에 저장)

/* =========================================================
   6. 데이터: 카피 능력 / 적 / 스테이지
   ========================================================= */
// 능력: 모자 색과 장식, B 버튼 동작(press/hold/release). 퍼즐 상호작용은 breaks(부술 수 있는 타일 코드)로 표현
const ABILITY = {
  fire: { name: '파이어', cap: '#ff5a3c', trim: '#ffd04a', deco: 'flame', breaks: [4, 5] },
  cutter: { name: '커터', cap: '#3fbf6a', trim: '#e8fff0', deco: 'blade', breaks: [4, 7] },
  stone: { name: '스톤', cap: '#8d8a86', trim: '#c9c4bd', deco: 'pebble', breaks: [4, 6] },
  spark: { name: '스파크', cap: '#4a7dff', trim: '#ffe14d', deco: 'orb', breaks: [4, 8] },
  beam: { name: '빔', cap: '#9b5cff', trim: '#ffe066', deco: 'wand', breaks: [4, 8] },
  sword: { name: '스워드', cap: '#2d4a9a', trim: '#e8eefc', deco: 'plume', breaks: [4, 7] },
  ice: { name: '아이스', cap: '#8fdcff', trim: '#ffffff', deco: 'flake', breaks: [4] },
  bomb: { name: '밤', cap: '#2b2b33', trim: '#ff5a3c', deco: 'fuse', breaks: [4, 6, 7, 10] },
  wing: { name: '윙', cap: '#ffffff', trim: '#ffcc33', deco: 'wings', breaks: [4] },
  hammer: { name: '해머', cap: '#9a6a3a', trim: '#ffd27a', deco: 'mallet', breaks: [4, 6, 7] },
  fighter: { name: '파이터', cap: '#e84040', trim: '#ffffff', deco: 'band', breaks: [4] },
  tornado: { name: '토네이도', cap: '#bfe4ee', trim: '#ffffff', deco: 'swirl', breaks: [4] },
  ninja: { name: '닌자', cap: '#2e2e44', trim: '#c9d0ff', deco: 'mask', breaks: [4, 7] },
  gravity: { name: '그래비티', cap: '#3a2066', trim: '#c9a0ff', deco: 'ring', breaks: [4, 6], hidden: true },
  parasol: { name: '파라솔', cap: '#ff9a3a', trim: '#ffffff', deco: 'cap', breaks: [4] },
  bubble: { name: '물방울', cap: '#4ac0f4', trim: '#ffffff', deco: 'orb', breaks: [4] },
  mirror: { name: '거울', cap: '#8ab8ff', trim: '#ffffff', deco: 'orb', breaks: [4, 8] },
  magnet: { name: '자석', cap: '#ff4a5a', trim: '#f2f6ff', deco: 'orb', breaks: [4, 6] },
  cook: { name: '쿡', cap: '#ffffff', trim: '#e0e0e0', deco: 'chef', breaks: [4, 5] }
};
const ENEMY = {
  walker: { name: '심술 고블린', hp: 12, ab: null, w: 14, h: 12, ai: 'walk', sp: .45, col: '#f0a35e' },
  fireBug: { name: '불꼬리 사냥개', hp: 14, ab: 'fire', w: 14, h: 12, ai: 'walk', sp: .55, col: '#ff6a3d', shoot: true },
  cutterLeaf: { name: '칼날 사마귀', hp: 14, ab: 'cutter', w: 14, h: 14, ai: 'hop', col: '#4fc05c' },
  stoneTurtle: { name: '이끼 바위 거인', hp: 20, ab: 'stone', w: 16, h: 12, ai: 'walk', sp: .28, col: '#9a8f80' },
  sparkBall: { name: '번개 구름 괴물', hp: 12, ab: 'spark', w: 12, h: 12, ai: 'float', col: '#ffe14d' },
  moth: { name: '밤송이 박쥐', hp: 8, ab: null, w: 12, h: 10, ai: 'fly', col: '#c58cff' },
  beamEye: { name: '뿔눈 감시자', hp: 12, ab: 'beam', w: 12, h: 12, ai: 'float', col: '#b98cff' },
  swordCrab: { name: '해골 기사', hp: 18, ab: 'sword', w: 16, h: 12, ai: 'walk', sp: .5, col: '#e8735a' },
  iceSprite: { name: '꼬마 설인', hp: 12, ab: 'ice', w: 12, h: 12, ai: 'hop', col: '#bfeeff' },
  bombBug: { name: '대포 개구리', hp: 14, ab: 'bomb', w: 14, h: 12, ai: 'walk', sp: .4, col: '#3a3a44' },
  wingBird: { name: '사나운 새', hp: 10, ab: 'wing', w: 14, h: 10, ai: 'fly', col: '#fff4d6' },
  hammerMole: { name: '도끼 오크', hp: 22, ab: 'hammer', w: 14, h: 12, ai: 'walk', sp: .35, col: '#9a6a3a' },
  fistFrog: { name: '주먹 도깨비', hp: 16, ab: 'fighter', w: 14, h: 12, ai: 'hop', col: '#5ac05a' },
  whirlTop: { name: '화난 회오리', hp: 12, ab: 'tornado', w: 12, h: 12, ai: 'float', col: '#bfe4ee' },
  shadowNinja: { name: '그림자 추적자', hp: 14, ab: 'ninja', w: 12, h: 12, ai: 'walk', sp: .8, col: '#2e2e44' },
  parasolShroom: { name: '덥석 버섯', hp: 12, ab: 'parasol', w: 14, h: 14, ai: 'hop', col: '#ff8a5a' },
  panChef: { name: '냄비 모자 양파', hp: 16, ab: 'cook', w: 14, h: 14, ai: 'walk', sp: .4, col: '#f4f4f4' }
};
for (const k in SEA_THEME) HD_THEME[k] = SEA_THEME[k];
for (const k in SEA_ENEMY) ENEMY[k] = { ...SEA_ENEMY[k], sea: true };
// 스테이지 스키마: { id, name, areas: { 이름: { w, h, theme, bgm, spawn:[x,y], paint:[[op,...]], ents:[{t, ...}] } } }
// paint op: ['rect',x0,y0,x1,y1,문자] / ['line',x,y,길이,문자] / ['row',x,y,'문자열']   좌표 단위 = 타일
const STAGES = {
  '1-1': { id: '1-1', name: '산들바람 초원', crystals: 3, areas: {
    main: { w: 224, h: 17, theme: 'meadow', bgm: 'stage', spawn: [8, 12],
      paint: [
        ['rect', 0, 14, 224, 17, '#'],
        ['rect', 30, 14, 34, 17, '.'],
        ['rect', 20, 12, 22, 14, 'C'], ['line', 12, 11, 4, '='],
        ['line', 37, 13, 3, '^'],
        ['rect', 56, 8, 66, 9, '#'], ['rect', 65, 9, 66, 14, '#'], ['rect', 56, 9, 58, 14, 'I'], ['line', 50, 10, 3, '='],
        ['line', 72, 8, 4, '='], ['line', 76, 4, 4, '='], ['line', 68, 11, 3, '='],
        ['rect', 88, 11, 94, 12, 'R'], ['rect', 88, 12, 89, 14, '#'], ['rect', 93, 12, 94, 14, '#'],
        ['rect', 100, 10, 104, 11, 'C'], ['line', 106, 9, 4, '='],
        ['rect', 116, 6, 121, 14, '#'], ['rect', 116, 11, 121, 14, 'H'], ['line', 110, 10, 4, '='],
        ['rect', 134, 9, 146, 10, '#'], ['rect', 145, 10, 146, 14, '#'], ['rect', 134, 10, 136, 14, 'W'],
        ['rect', 150, 11, 152, 14, 'Z'], ['line', 156, 10, 4, 'C'],
        ['rect', 168, 14, 173, 17, '.'], ['line', 164, 9, 4, '='], ['line', 178, 11, 3, '='], ['rect', 182, 12, 184, 14, 'X'],
        ['rect', 196, 8, 209, 9, '#'], ['rect', 208, 9, 209, 14, '#'], ['rect', 196, 9, 198, 14, 'X'], ['line', 190, 11, 3, '=']
      ],
      ents: [
        { t: 'enemy', k: 'walker', x: 16, y: 13 }, { t: 'enemy', k: 'walker', x: 26, y: 13 },
        { t: 'food', x: 13, y: 10 }, { t: 'enemy', k: 'moth', x: 32, y: 9 },
        { t: 'enemy', k: 'fireBug', x: 46, y: 13 }, { t: 'enemy', k: 'walker', x: 52, y: 13 },
        { t: 'crystal', id: 0, x: 61, y: 12 }, { t: 'food', x: 63, y: 12 },
        { t: 'crystal', id: 1, x: 77, y: 3 },
        { t: 'enemy', k: 'stoneTurtle', x: 82, y: 13 }, { t: 'tomato', x: 91, y: 13 },
        { t: 'enemy', k: 'sparkBall', x: 98, y: 8 }, { t: 'enemy', k: 'moth', x: 108, y: 6 },
        { t: 'crystal', id: 2, x: 119, y: 12 },
        { t: 'enemy', k: 'cutterLeaf', x: 128, y: 13 }, { t: 'enemy', k: 'walker', x: 124, y: 13 },
        { t: 'candy', x: 140, y: 13 }, { t: 'food', x: 143, y: 13 },
        { t: 'enemy', k: 'sparkBall', x: 154, y: 8 }, { t: 'enemy', k: 'walker', x: 160, y: 13 },
        { t: 'enemy', k: 'beamEye', x: 162, y: 8 }, { t: 'enemy', k: 'swordCrab', x: 175, y: 13 },
        { t: 'enemy', k: 'iceSprite', x: 179, y: 13 }, { t: 'enemy', k: 'bombBug', x: 188, y: 13 },
        { t: 'enemy', k: 'wingBird', x: 170, y: 6 }, { t: 'enemy', k: 'walker', x: 192, y: 13 }, { t: 'food', x: 185, y: 13 },
        { t: 'abStar', ab: 'fire', x: 198.5, y: 12 }, { t: 'abStar', ab: 'cutter', x: 199.5, y: 10.6 }, { t: 'abStar', ab: 'stone', x: 200.5, y: 12 },
        { t: 'abStar', ab: 'spark', x: 201.5, y: 10.6 }, { t: 'abStar', ab: 'beam', x: 202.5, y: 12 }, { t: 'abStar', ab: 'sword', x: 203.5, y: 10.6 },
        { t: 'abStar', ab: 'ice', x: 204.5, y: 12 }, { t: 'abStar', ab: 'bomb', x: 205.5, y: 10.6 }, { t: 'abStar', ab: 'wing', x: 206.5, y: 12 },
        { t: 'abStar', ab: 'hammer', x: 207.5, y: 10.6 }, { t: 'abStar', ab: 'fighter', x: 208.5, y: 12 }, { t: 'abStar', ab: 'tornado', x: 209.5, y: 10.6 }, { t: 'abStar', ab: 'ninja', x: 210.5, y: 12 },
        { t: 'enemy', k: 'hammerMole', x: 72, y: 13 }, { t: 'enemy', k: 'fistFrog', x: 114, y: 13 }, { t: 'enemy', k: 'whirlTop', x: 146, y: 8 }, { t: 'enemy', k: 'shadowNinja', x: 184, y: 13 },
        { t: 'door', x: 218, y: 12, to: 'boss', label: '보스' },
        { t: 'sign', x: 160, y: 5.6, s: '새 친구들: 빔·스워드·아이스·밤·윙' },
        { t: 'sign', x: 178, y: 9.6, s: '얼린 적은 걸어가서 밀어 차기' },
        { t: 'sign', x: 191, y: 6.6, s: '균열 철벽: 밤으로 폭파 → 보너스 능력 방' },
        { t: 'sign', x: 3, y: 8.6, s: 'B: 펀치!  B를 꾹 누르면 적을 빨아들여요' },
        { t: 'sign', x: 23, y: 8.6, s: '입에 넣은 뒤 ▼: 삼켜서 능력 변신  ·  B: 뱉기' },
        { t: 'sign', x: 42, y: 9.6, s: '불씨벌레를 삼키면 불주먹!' },
        { t: 'sign', x: 52, y: 6.4, s: '얼음벽은 불로 녹여요' },
        { t: 'sign', x: 82, y: 9, s: '바위 지붕: 스톤으로 위에서 쿵' },
        { t: 'sign', x: 112, y: 4.4, s: '이 벽… 뭔가 수상해요' },
        { t: 'sign', x: 128, y: 7.6, s: '나무 문: 커터로 베기' },
        { t: 'sign', x: 148, y: 8.6, s: '전기 블록: 스파크로 부수기' }
      ] },
    boss: { w: 24, h: 17, theme: 'dusk', bgm: 'boss', spawn: [3, 12], arena: true,
      paint: [['rect', 0, 14, 24, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 23, 0, 24, 14, '#'], ['line', 4, 10, 3, '='], ['line', 16, 10, 3, '=']],
      ents: [{ t: 'boss', k: 'dummy', x: 17, y: 14 }, { t: 'food', x: 2, y: 13 }] }
  } },
  '1-2': { id: '1-2', name: '눈꽃 산길', crystals: 3, areas: {
    main: { w: 232, h: 17, theme: 'snow', bgm: 'snow', spawn: [6, 12],
      paint: [
        ['rect', 0, 14, 232, 17, '#'],
        // 출발: 작은 구름 발판
        ['line', 10, 10, 3, '='],
        // 첫 구덩이 (가운데 구름)
        ['rect', 24, 14, 30, 17, '.'], ['line', 26, 11, 2, '='],
        // 계단 언덕 + 꼭대기 얼음 상자(크리스탈)
        ['rect', 42, 12, 62, 14, '#'], ['rect', 46, 10, 62, 12, '#'], ['rect', 50, 8, 58, 10, '#'],
        ['rect', 52, 4, 57, 5, '#'], ['rect', 52, 5, 53, 8, 'I'], ['rect', 56, 5, 57, 8, 'I'],
        // 가시 골짜기
        ['line', 68, 13, 3, '^'], ['line', 68, 10, 3, '='],
        ['rect', 76, 14, 82, 17, '.'], ['line', 78, 11, 2, '='],
        // 눈 동굴: 낮은 천장 속 숨은 공간
        ['rect', 94, 0, 112, 7, '#'], ['rect', 104, 4, 108, 7, 'H'], ['line', 103, 10, 3, '='],
        // 기둥 오르기 + 나무 벽 뒤 크리스탈
        ['line', 113, 11, 3, '='], ['line', 115, 8, 2, '='], ['rect', 118, 6, 121, 14, '#'],
        ['line', 123, 5, 8, '='], ['rect', 127, 2, 128, 5, 'W'],
        // 구덩이 사다리
        ['rect', 142, 14, 147, 17, '.'], ['line', 143, 11, 3, '='],
        ['rect', 151, 14, 156, 17, '.'], ['line', 152, 10, 3, '='],
        ['line', 158, 13, 4, '^'], ['line', 158, 10, 4, '='],
        ['rect', 164, 14, 169, 17, '.'], ['line', 165, 11, 3, '='],
        // 바위 지붕 속 토마토
        ['rect', 178, 11, 184, 12, 'R'], ['rect', 178, 12, 179, 14, '#'], ['rect', 183, 12, 184, 14, '#']
      ],
      ents: [
        { t: 'sign', x: 2, y: 8.6, s: '눈꽃 산길 — 눈송이요정을 삼키면 아이스!' },
        { t: 'enemy', k: 'iceSprite', x: 14, y: 13 }, { t: 'food', x: 11, y: 8.6 }, { t: 'enemy', k: 'walker', x: 19, y: 13 },
        { t: 'enemy', k: 'moth', x: 27, y: 8 }, { t: 'enemy', k: 'walker', x: 34, y: 13 }, { t: 'enemy', k: 'walker', x: 37, y: 13 },
        { t: 'sign', x: 43, y: 6.6, s: '얼음 상자는 불로 녹여요' }, { t: 'enemy', k: 'fireBug', x: 45, y: 11 },
        { t: 'crystal', id: 0, x: 54, y: 6 }, { t: 'enemy', k: 'stoneTurtle', x: 60, y: 9 },
        { t: 'sign', x: 64, y: 8.6, s: '가시 조심! 공중에서 A를 한 번 더: 2단 점프' },
        { t: 'enemy', k: 'sparkBall', x: 79, y: 7 }, { t: 'enemy', k: 'wingBird', x: 86, y: 6 }, { t: 'enemy', k: 'walker', x: 88, y: 13 },
        { t: 'sign', x: 97, y: 8.6, s: '동굴 천장… 어딘가 얇아 보여요' },
        { t: 'enemy', k: 'swordCrab', x: 98, y: 13 }, { t: 'enemy', k: 'walker', x: 101, y: 13 }, { t: 'enemy', k: 'bombBug', x: 109, y: 13 },
        { t: 'crystal', id: 1, x: 105, y: 4 },
        { t: 'enemy', k: 'cutterLeaf', x: 112, y: 13 }, { t: 'sign', x: 122, y: 8.6, s: '나무 벽은 커터로 베어요' },
        { t: 'crystal', id: 2, x: 129, y: 3.4 },
        { t: 'enemy', k: 'fistFrog', x: 131, y: 13 }, { t: 'enemy', k: 'walker', x: 136, y: 13 },
        { t: 'enemy', k: 'whirlTop', x: 149, y: 8 }, { t: 'enemy', k: 'beamEye', x: 155, y: 6 }, { t: 'enemy', k: 'moth', x: 160, y: 7 },
        { t: 'enemy', k: 'iceSprite', x: 172, y: 13 }, { t: 'enemy', k: 'stoneTurtle', x: 175, y: 13 }, { t: 'tomato', x: 181, y: 13 },
        { t: 'enemy', k: 'shadowNinja', x: 188, y: 13 }, { t: 'enemy', k: 'hammerMole', x: 194, y: 13 },
        { t: 'sign', x: 202, y: 8.6, s: '보스 전에 능력을 골라요' },
        { t: 'abStar', ab: 'fire', x: 208, y: 12 }, { t: 'abStar', ab: 'hammer', x: 210, y: 10.6 }, { t: 'abStar', ab: 'ice', x: 212, y: 12 },
        { t: 'food', x: 217, y: 13 },
        { t: 'door', x: 226, y: 12, to: 'boss', label: '보스' }
      ] },
    boss: { w: 26, h: 17, theme: 'snow', bgm: 'boss', spawn: [3, 12], arena: true,
      paint: [['rect', 0, 14, 26, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 25, 0, 26, 14, '#'], ['line', 4, 10, 3, '='], ['line', 19, 10, 3, '=']],
      ents: [{ t: 'boss', k: 'snow', x: 19, y: 14 }, { t: 'food', x: 2, y: 13 }] }
  } },
  '1-3': { id: '1-3', name: '모래바람 사막', crystals: 3, areas: {
    main: { w: 240, h: 17, theme: 'desert', bgm: 'desert', spawn: [6, 12],
      paint: [
        ['rect', 0, 14, 240, 17, '#'],
        // 모래 언덕
        ['rect', 22, 12, 34, 14, '#'], ['rect', 25, 10, 31, 12, '#'],
        ['rect', 36, 14, 42, 17, '.'], ['line', 38, 11, 2, '='],
        // 금 간 철 우리 속 크리스탈 (폭탄으로)
        ['rect', 48, 10, 53, 11, 'X'], ['rect', 48, 11, 49, 14, 'X'], ['rect', 52, 11, 53, 14, 'X'],
        // 맞바람 구덩이
        ['rect', 62, 14, 77, 17, '.'], ['line', 64, 11, 2, '='], ['line', 68, 10, 2, '='], ['line', 72, 11, 2, '='],
        // 유적: 전기 블록 상자 속 크리스탈
        ['rect', 84, 9, 86, 14, '#'], ['line', 87, 10, 3, '='],
        ['rect', 91, 7, 96, 8, '#'], ['rect', 91, 4, 96, 5, 'Z'], ['rect', 91, 5, 92, 7, 'Z'], ['rect', 95, 5, 96, 7, 'Z'],
        ['line', 110, 13, 3, '^'], ['line', 110, 10, 3, '='],
        // 뒷바람 큰 구덩이 + 높은 구름 위 크리스탈
        ['rect', 118, 14, 138, 17, '.'], ['line', 122, 11, 2, '='], ['line', 127, 10, 2, '='], ['line', 132, 11, 2, '='], ['line', 130, 6, 3, '='],
        // 바위산(메사) 계단
        ['rect', 144, 11, 150, 14, '#'], ['rect', 150, 8, 156, 14, '#'], ['rect', 156, 11, 160, 14, '#'],
        // 맞바람 평지 + 바위 지붕 속 토마토
        ['rect', 180, 11, 186, 12, 'R'], ['rect', 180, 12, 181, 14, '#'], ['rect', 185, 12, 186, 14, '#'],
        ['line', 192, 10, 3, '=']
      ],
      ents: [
        { t: 'sign', x: 2, y: 8.6, s: '모래바람 사막 — 바람이 불면 G(가드)로 버텨요' },
        { t: 'enemy', k: 'walker', x: 14, y: 13 }, { t: 'enemy', k: 'cutterLeaf', x: 18, y: 13 },
        { t: 'enemy', k: 'bombBug', x: 28, y: 9 }, { t: 'food', x: 26, y: 9 },
        { t: 'enemy', k: 'moth', x: 39, y: 8 },
        { t: 'sign', x: 42, y: 8.6, s: '금 간 철은 폭탄으로' }, { t: 'crystal', id: 0, x: 50, y: 12 },
        { t: 'enemy', k: 'stoneTurtle', x: 56, y: 13 },
        { t: 'sign', x: 56, y: 6.6, s: '맞바람! 바람이 멎을 때 건너요' },
        { t: 'wind', x: 59, x1: 80, dir: -1 },
        { t: 'enemy', k: 'moth', x: 70, y: 7 }, { t: 'enemy', k: 'walker', x: 79, y: 13 },
        { t: 'sign', x: 80, y: 8.6, s: '전기 블록: 스파크나 빔으로' },
        { t: 'enemy', k: 'sparkBall', x: 89, y: 6 }, { t: 'crystal', id: 1, x: 93, y: 5.3 }, { t: 'enemy', k: 'beamEye', x: 99, y: 8 },
        { t: 'enemy', k: 'swordCrab', x: 103, y: 13 }, { t: 'enemy', k: 'walker', x: 107, y: 13 },
        { t: 'sign', x: 113, y: 8.6, s: '뒷바람! 바람을 타고 멀리 날아요' },
        { t: 'wind', x: 115, x1: 140, dir: 1, always: true },
        { t: 'enemy', k: 'wingBird', x: 124, y: 6 }, { t: 'crystal', id: 2, x: 131, y: 4.6 }, { t: 'enemy', k: 'parasolShroom', x: 112, y: 13 },
        { t: 'enemy', k: 'hammerMole', x: 147, y: 10 }, { t: 'enemy', k: 'fireBug', x: 153, y: 7 }, { t: 'food', x: 157, y: 10 },
        { t: 'enemy', k: 'shadowNinja', x: 164, y: 13 }, { t: 'enemy', k: 'panChef', x: 169, y: 13 },
        { t: 'sign', x: 172, y: 8.6, s: '바위 지붕: 스톤·해머로 깨요' },
        { t: 'wind', x: 174, x1: 192, dir: -1, ph: 120 },
        { t: 'tomato', x: 182, y: 13 }, { t: 'enemy', k: 'whirlTop', x: 189, y: 9 }, { t: 'enemy', k: 'walker', x: 191, y: 13 },
        { t: 'sign', x: 198, y: 8.6, s: '보스 전에 능력을 골라요' },
        { t: 'abStar', ab: 'fire', x: 204, y: 12 }, { t: 'abStar', ab: 'sword', x: 206, y: 10.6 }, { t: 'abStar', ab: 'bomb', x: 208, y: 12 },
        { t: 'food', x: 214, y: 13 },
        { t: 'door', x: 232, y: 12, to: 'boss', label: '보스' }
      ] },
    boss: { w: 26, h: 17, theme: 'desert', bgm: 'boss', spawn: [3, 12], arena: true,
      paint: [['rect', 0, 14, 26, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 25, 0, 26, 14, '#'], ['line', 4, 10, 3, '='], ['line', 19, 10, 3, '=']],
      ents: [{ t: 'boss', k: 'cactus', x: 19, y: 14 }, { t: 'food', x: 2, y: 13 }] }
  } },
  '1-4': { id: '1-4', name: '불꽃 화산', crystals: 3, areas: {
    main: { w: 236, h: 17, theme: 'volcano', bgm: 'volcano', spawn: [5, 12],
      paint: [
        ['rect', 0, 14, 236, 17, '#'],
        // 첫 용암 웅덩이 (가운데 구름)
        ['rect', 22, 14, 28, 17, '.'], ['line', 24, 11, 2, '='],
        // 바위 계단 + 불기둥
        ['rect', 34, 12, 37, 14, '#'], ['rect', 46, 11, 58, 14, '#'], ['rect', 49, 9, 55, 11, '#'],
        // 큰 용암 호수: 구름 징검다리 + 불기둥 둘
        ['rect', 62, 14, 84, 17, '.'], ['line', 64, 11, 2, '='], ['line', 69, 10, 2, '='], ['line', 74, 11, 2, '='], ['line', 79, 10, 2, '='],
        // 수상한 절벽 (아래쪽이 가짜 벽)
        ['line', 98, 11, 3, '='], ['line', 100, 8, 3, '='],
        ['rect', 104, 6, 114, 14, '#'], ['rect', 104, 10, 110, 14, 'H'],
        // 불기둥 길
        ['line', 120, 10, 3, '='],
        // 두 번째 용암 호수 + 바위 기둥 + 높은 바위 상자(크리스탈)
        ['rect', 134, 14, 152, 17, '.'], ['rect', 141, 11, 144, 17, '#'], ['line', 136, 11, 2, '='], ['line', 148, 11, 2, '='],
        ['line', 138, 7, 2, '='],
        ['rect', 143, 6, 148, 7, '#'], ['rect', 143, 3, 148, 4, 'R'], ['rect', 143, 4, 144, 6, 'R'], ['rect', 147, 4, 148, 6, 'R'],
        // 바위 지붕 속 토마토
        ['rect', 164, 11, 170, 12, 'R'], ['rect', 164, 12, 165, 14, '#'], ['rect', 169, 12, 170, 14, '#'],
        // 마지막 불기둥 세 개
        ['line', 182, 10, 3, '='], ['line', 192, 10, 3, '=']
      ],
      ents: [
        { t: 'sign', x: 1, y: 8.6, s: '불꽃 화산 — 용암에 닿으면 뜨거워 튀어 올라요' },
        { t: 'enemy', k: 'walker', x: 13, y: 13 }, { t: 'enemy', k: 'fireBug', x: 18, y: 13 },
        { t: 'lava', x: 22, x1: 28, y: 15 }, { t: 'enemy', k: 'moth', x: 25, y: 8 },
        { t: 'enemy', k: 'walker', x: 31, y: 13 },
        { t: 'sign', x: 30, y: 8.6, s: '불기둥: 땅이 끓으면 비켜요' },
        { t: 'geyser', x: 41, y: 14, ph: 0 }, { t: 'food', x: 44, y: 13 },
        { t: 'enemy', k: 'stoneTurtle', x: 48, y: 10 }, { t: 'enemy', k: 'fireBug', x: 52, y: 8 },
        { t: 'enemy', k: 'iceSprite', x: 57, y: 10 },
        { t: 'sign', x: 55, y: 5.6, s: '아이스로 용암을 얼리면 발판!' },
        { t: 'lava', x: 62, x1: 84, y: 15 },
        { t: 'geyser', x: 67, y: 15, ph: 60 }, { t: 'geyser', x: 77, y: 15, ph: 150 },
        { t: 'crystal', id: 0, x: 72, y: 13.2 }, { t: 'enemy', k: 'wingBird', x: 73, y: 6 },
        { t: 'enemy', k: 'sparkBall', x: 89, y: 8 }, { t: 'enemy', k: 'walker', x: 92, y: 13 }, { t: 'enemy', k: 'swordCrab', x: 96, y: 13 },
        { t: 'sign', x: 92, y: 5.6, s: '이 절벽… 아래쪽이 수상해요' },
        { t: 'crystal', id: 1, x: 107, y: 12 }, { t: 'food', x: 105, y: 13 },
        { t: 'enemy', k: 'bombBug', x: 112, y: 5 },
        { t: 'geyser', x: 118, y: 14, ph: 0 }, { t: 'geyser', x: 126, y: 14, ph: 100 },
        { t: 'enemy', k: 'beamEye', x: 122, y: 6 }, { t: 'enemy', k: 'fireBug', x: 130, y: 13 },
        { t: 'lava', x: 134, x1: 152, y: 15 },
        { t: 'enemy', k: 'parasolShroom', x: 132, y: 13 },
        { t: 'geyser', x: 139, y: 15, ph: 40 }, { t: 'geyser', x: 146, y: 15, ph: 140 },
        { t: 'enemy', k: 'hammerMole', x: 142, y: 10 },
        { t: 'sign', x: 132, y: 4.6, s: '바위 상자: 스톤·해머로 깨요' },
        { t: 'crystal', id: 2, x: 145, y: 4.6 },
        { t: 'enemy', k: 'cutterLeaf', x: 156, y: 13 }, { t: 'enemy', k: 'shadowNinja', x: 160, y: 13 }, { t: 'tomato', x: 166.5, y: 13 },
        { t: 'enemy', k: 'panChef', x: 174, y: 13 }, { t: 'enemy', k: 'whirlTop', x: 178, y: 8 },
        { t: 'geyser', x: 181, y: 14, ph: 0 }, { t: 'geyser', x: 188, y: 14, ph: 50 }, { t: 'geyser', x: 195, y: 14, ph: 100 },
        { t: 'enemy', k: 'moth', x: 190, y: 6 },
        { t: 'sign', x: 200, y: 8.6, s: '보스 전에 능력을 골라요' },
        { t: 'abStar', ab: 'ice', x: 206, y: 12 }, { t: 'abStar', ab: 'hammer', x: 208, y: 10.6 }, { t: 'abStar', ab: 'sword', x: 210, y: 12 },
        { t: 'food', x: 216, y: 13 },
        { t: 'door', x: 228, y: 12, to: 'boss', label: '보스' }
      ] },
    boss: { w: 26, h: 17, theme: 'volcano', bgm: 'boss', spawn: [3, 12], arena: true,
      paint: [['rect', 0, 14, 26, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 25, 0, 26, 14, '#'], ['line', 4, 10, 3, '='], ['line', 19, 10, 3, '=']],
      ents: [{ t: 'boss', k: 'magma', x: 19, y: 14 }, { t: 'food', x: 2, y: 13 }] }
  } },
  '1-5': { id: '1-5', name: '버섯 숲', crystals: 3, areas: {
    main: { w: 230, h: 17, theme: 'forest', bgm: 'forest', spawn: [5, 12],
      paint: [
        ['rect', 0, 14, 230, 17, '#'],
        // 높은 벽: 버섯 트램펄린으로 넘기
        ['rect', 40, 6, 44, 14, '#'],
        // 높은 섬 위 크리스탈
        ['rect', 49, 5, 56, 6, '#'],
        ['rect', 60, 14, 66, 17, '.'], ['line', 62, 11, 2, '='],
        // 별 블록 벽 (아무 공격으로나 부서진다)
        ['rect', 72, 10, 74, 14, 'C'],
        // 트램펄린 징검다리
        ['rect', 84, 14, 101, 17, '.'], ['rect', 88, 12, 90, 17, '#'], ['rect', 94, 12, 96, 17, '#'],
        // 나무 문 방
        ['rect', 111, 9, 119, 10, '#'], ['rect', 118, 10, 119, 14, '#'], ['rect', 111, 10, 112, 14, 'W'],
        // 하늘 섬 + 전기 상자
        ['rect', 128, 5, 136, 6, '#'], ['rect', 130, 2, 134, 3, 'Z'], ['rect', 130, 3, 131, 5, 'Z'], ['rect', 133, 3, 134, 5, 'Z'],
        // 바위 지붕 속 토마토
        ['rect', 154, 11, 160, 12, 'R'], ['rect', 154, 12, 155, 14, '#'], ['rect', 159, 12, 160, 14, '#'],
        ['rect', 166, 14, 172, 17, '.'], ['line', 168, 11, 2, '='],
        ['rect', 178, 14, 197, 17, '.'], ['line', 181, 11, 2, '='], ['line', 187, 10, 2, '='], ['line', 193, 11, 2, '=']
      ],
      ents: [
        { t: 'sign', x: 1, y: 8.6, s: '버섯 숲 — 큰 버섯을 밟으면 높이 뛰어요' },
        { t: 'enemy', k: 'walker', x: 12, y: 13 }, { t: 'enemy', k: 'parasolShroom', x: 18, y: 13 },
        { t: 'spring', x: 36, y: 14 }, { t: 'enemy', k: 'moth', x: 30, y: 8 },
        { t: 'food', x: 42, y: 5 }, { t: 'enemy', k: 'walker', x: 47, y: 13 },
        { t: 'spring', x: 46, y: 14 }, { t: 'crystal', id: 0, x: 52, y: 3.6 },
        { t: 'enemy', k: 'cutterLeaf', x: 57, y: 13 }, { t: 'enemy', k: 'fistFrog', x: 69, y: 13 },
        { t: 'sign', x: 76, y: 8.6, s: '별 블록은 무엇으로든 부서져요' },
        { t: 'spring', x: 82, y: 14 }, { t: 'spring', x: 88.5, y: 12 }, { t: 'spring', x: 94.5, y: 12 }, { t: 'enemy', k: 'wingBird', x: 92, y: 5 },
        { t: 'enemy', k: 'walker', x: 103, y: 13 }, { t: 'enemy', k: 'cutterLeaf', x: 106, y: 13 },
        { t: 'sign', x: 100, y: 5.6, s: '나무 문: 커터로 베기' }, { t: 'crystal', id: 1, x: 115, y: 12 },
        { t: 'enemy', k: 'sparkBall', x: 124, y: 9 }, { t: 'spring', x: 125, y: 14 }, { t: 'crystal', id: 2, x: 131.5, y: 3.4 },
        { t: 'enemy', k: 'swordCrab', x: 140, y: 13 }, { t: 'enemy', k: 'hammerMole', x: 148, y: 13 }, { t: 'tomato', x: 156.5, y: 13 },
        { t: 'enemy', k: 'panChef', x: 163, y: 13 }, { t: 'enemy', k: 'moth', x: 169, y: 8 }, { t: 'enemy', k: 'bombBug', x: 175, y: 13 },
        { t: 'spring', x: 176, y: 14 }, { t: 'enemy', k: 'whirlTop', x: 190, y: 7 }, { t: 'enemy', k: 'shadowNinja', x: 200, y: 13 },
        { t: 'sign', x: 202, y: 8.6, s: '보스 전에 능력을 골라요' },
        { t: 'abStar', ab: 'fire', x: 207, y: 12 }, { t: 'abStar', ab: 'cutter', x: 209, y: 10.6 }, { t: 'abStar', ab: 'spark', x: 211, y: 12 },
        { t: 'food', x: 217, y: 13 },
        { t: 'door', x: 224, y: 12, to: 'boss', label: '보스' }
      ] },
    boss: { w: 26, h: 17, theme: 'forest', bgm: 'boss', spawn: [3, 12], arena: true,
      paint: [['rect', 0, 14, 26, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 25, 0, 26, 14, '#'], ['line', 4, 10, 3, '='], ['line', 19, 10, 3, '=']],
      ents: [{ t: 'boss', k: 'shroom', x: 19, y: 14 }, { t: 'food', x: 2, y: 13 }, { t: 'spring', x: 8, y: 14 }, { t: 'spring', x: 16, y: 14 }] }
  } },
  '1-6': { id: '1-6', name: '구름 하늘길', crystals: 3, areas: {
    main: { w: 236, h: 17, theme: 'sky', bgm: 'sky', spawn: [5, 12],
      paint: [
        ['rect', 0, 14, 20, 17, '#'],
        ['rect', 34, 13, 50, 17, '#'],
        ['rect', 70, 14, 84, 17, '#'],
        ['rect', 76, 10, 81, 11, 'X'], ['rect', 76, 11, 77, 14, 'X'], ['rect', 80, 11, 81, 14, 'X'],
        ['rect', 104, 14, 128, 17, '#'], ['line', 112, 10, 3, '='], ['line', 120, 9, 3, '='],
        ['line', 131, 12, 2, '='], ['line', 136, 11, 2, '='], ['line', 141, 12, 2, '='],
        ['rect', 146, 14, 170, 17, '#'], ['rect', 152, 12, 156, 14, '#'],
        ['rect', 190, 14, 236, 17, '#']
      ],
      ents: [
        { t: 'sign', x: 1, y: 8.6, s: '구름 하늘길 — 움직이는 발판에 올라타요' },
        { t: 'enemy', k: 'walker', x: 12, y: 13 }, { t: 'enemy', k: 'wingBird', x: 16, y: 7 },
        { t: 'plat', x: 27, y: 12, w: 3, ax: 4, per: 300 },
        { t: 'enemy', k: 'cutterLeaf', x: 38, y: 12 }, { t: 'enemy', k: 'walker', x: 44, y: 12 },
        { t: 'plat', x: 46, y: 8, w: 2, ay: 3, per: 260 }, { t: 'crystal', id: 0, x: 46, y: 1.5 },
        { t: 'plat', x: 56, y: 12, w: 2, ax: 3, per: 220 }, { t: 'plat', x: 64, y: 11, w: 2, ay: 2.5, per: 200 }, { t: 'enemy', k: 'moth', x: 60, y: 7 },
        { t: 'enemy', k: 'bombBug', x: 73, y: 13 }, { t: 'sign', x: 70, y: 8.6, s: '금 간 철: 폭탄으로' }, { t: 'crystal', id: 1, x: 78, y: 12 },
        { t: 'plat', x: 90, y: 12, w: 3, ax: 5, per: 320 }, { t: 'plat', x: 99, y: 10, w: 2, ay: 3, per: 240 }, { t: 'enemy', k: 'sparkBall', x: 94, y: 7 },
        { t: 'sign', x: 104, y: 8.6, s: '맞바람! G로 버텨요' }, { t: 'wind', x: 108, x1: 128, dir: -1 },
        { t: 'enemy', k: 'walker', x: 116, y: 13 }, { t: 'enemy', k: 'beamEye', x: 118, y: 6 }, { t: 'food', x: 121, y: 8 },
        { t: 'enemy', k: 'moth', x: 138, y: 8 },
        { t: 'enemy', k: 'stoneTurtle', x: 150, y: 13 }, { t: 'enemy', k: 'swordCrab', x: 162, y: 13 },
        { t: 'plat', x: 160, y: 9, w: 2, ay: 4, per: 260 }, { t: 'crystal', id: 2, x: 160, y: 2.6 }, { t: 'enemy', k: 'wingBird', x: 164, y: 4 },
        { t: 'plat', x: 175, y: 12, w: 2, ax: 3, per: 180 }, { t: 'plat', x: 184, y: 11, w: 2, ax: 3, per: 180, ph: 3.14 },
        { t: 'enemy', k: 'whirlTop', x: 196, y: 8 }, { t: 'enemy', k: 'parasolShroom', x: 200, y: 13 },
        { t: 'sign', x: 202, y: 8.6, s: '보스 전에 능력을 골라요' },
        { t: 'abStar', ab: 'wing', x: 208, y: 12 }, { t: 'abStar', ab: 'beam', x: 210, y: 10.6 }, { t: 'abStar', ab: 'cutter', x: 212, y: 12 },
        { t: 'food', x: 218, y: 13 },
        { t: 'door', x: 228, y: 12, to: 'boss', label: '보스' }
      ] },
    boss: { w: 26, h: 17, theme: 'sky', bgm: 'boss', spawn: [3, 12], arena: true,
      paint: [['rect', 0, 14, 26, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 25, 0, 26, 14, '#'], ['line', 4, 10, 3, '='], ['line', 19, 10, 3, '=']],
      ents: [{ t: 'boss', k: 'thunder', x: 19, y: 14 }, { t: 'food', x: 2, y: 13 }] }
  } },
  '1-7': { id: '1-7', name: '유령 저택', crystals: 3, areas: {
    main: { w: 232, h: 17, theme: 'haunt', bgm: 'haunt', spawn: [5, 12],
      paint: [
        ['rect', 0, 14, 232, 17, '#'],
        ['rect', 26, 14, 40, 17, '.'],
        ['rect', 50, 3, 52, 10, '#'],
        ['rect', 60, 8, 69, 9, '#'], ['rect', 67, 9, 69, 14, '#'], ['line', 55, 10, 3, '='],
        ['rect', 76, 12, 80, 14, '#'], ['rect', 80, 10, 84, 14, '#'], ['rect', 84, 8, 90, 14, '#'],
        ['line', 94, 13, 19, '^'], ['line', 112, 11, 3, '='],
        ['rect', 133, 3, 138, 4, '#'],
        ['rect', 146, 11, 152, 12, 'R'], ['rect', 146, 12, 147, 14, '#'], ['rect', 151, 12, 152, 14, '#'],
        ['rect', 177, 14, 196, 17, '.'],
        ['rect', 198, 9, 207, 10, '#'], ['rect', 202, 5, 207, 6, '#'], ['rect', 202, 6, 203, 9, 'W'], ['rect', 206, 6, 207, 9, '#']
      ],
      ents: [
        { t: 'sign', x: 1, y: 8.6, s: '유령 저택 — 유령 블록은 깜빡이다 사라져요' },
        { t: 'enemy', k: 'walker', x: 12, y: 13 }, { t: 'enemy', k: 'moth', x: 20, y: 8 },
        { t: 'blink', x: 27, y: 14, w: 5, ph: 0 }, { t: 'blink', x: 33, y: 14, w: 6, ph: 120 },
        { t: 'enemy', k: 'beamEye', x: 34, y: 7 }, { t: 'enemy', k: 'walker', x: 44, y: 13 },
        { t: 'blink', x: 50, y: 10, w: 2, h: 4, ph: 60 },
        { t: 'blink', x: 60, y: 9, w: 1, h: 5, ph: 0 }, { t: 'crystal', id: 0, x: 64, y: 12 }, { t: 'enemy', k: 'shadowNinja', x: 72, y: 13 },
        { t: 'enemy', k: 'stoneTurtle', x: 82, y: 9 }, { t: 'enemy', k: 'fireBug', x: 87, y: 7 },
        { t: 'sign', x: 90, y: 4.6, s: '가시 위: 유령 블록이 보일 때 건너요' },
        { t: 'blink', x: 94, y: 10, w: 4, ph: 0 }, { t: 'blink', x: 100, y: 10, w: 4, ph: 80 }, { t: 'blink', x: 106, y: 10, w: 4, ph: 160 },
        { t: 'enemy', k: 'moth', x: 103, y: 6 }, { t: 'food', x: 113, y: 10 },
        { t: 'enemy', k: 'walker', x: 118, y: 13 }, { t: 'enemy', k: 'sparkBall', x: 121, y: 8 },
        { t: 'blink', x: 124, y: 11, w: 3, ph: 0 }, { t: 'blink', x: 128, y: 8, w: 3, ph: 60 }, { t: 'blink', x: 132, y: 5, w: 1, ph: 120 }, { t: 'crystal', id: 1, x: 135, y: 2 },
        { t: 'enemy', k: 'hammerMole', x: 142, y: 13 }, { t: 'tomato', x: 148.5, y: 13 },
        { t: 'enemy', k: 'swordCrab', x: 158, y: 13 }, { t: 'enemy', k: 'iceSprite', x: 164, y: 13 }, { t: 'enemy', k: 'beamEye', x: 170, y: 7 },
        { t: 'blink', x: 178, y: 14, w: 5, ph: 0 }, { t: 'blink', x: 184, y: 14, w: 5, ph: 80 }, { t: 'blink', x: 190, y: 14, w: 6, ph: 160 },
        { t: 'enemy', k: 'cutterLeaf', x: 199, y: 8 }, { t: 'crystal', id: 2, x: 204, y: 7 },
        { t: 'sign', x: 208, y: 8.6, s: '보스 전에 능력을 골라요' },
        { t: 'abStar', ab: 'sword', x: 213, y: 12 }, { t: 'abStar', ab: 'fire', x: 215, y: 10.6 }, { t: 'abStar', ab: 'beam', x: 217, y: 12 },
        { t: 'food', x: 221, y: 13 },
        { t: 'door', x: 226, y: 12, to: 'boss', label: '보스' }
      ] },
    boss: { w: 26, h: 17, theme: 'haunt', bgm: 'boss', spawn: [3, 12], arena: true,
      paint: [['rect', 0, 14, 26, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 25, 0, 26, 14, '#'], ['line', 4, 10, 3, '='], ['line', 19, 10, 3, '=']],
      ents: [{ t: 'boss', k: 'ghost', x: 19, y: 14 }, { t: 'food', x: 2, y: 13 }] }
  } },
  '1-8': { id: '1-8', name: '별빛 성', crystals: 3, areas: {
    main: { w: 240, h: 17, theme: 'castle', bgm: 'castle', spawn: [5, 12],
      paint: [
        ['rect', 0, 14, 240, 17, '#'],
        ['rect', 46, 14, 56, 17, '.'],
        ['rect', 84, 3, 86, 10, '#'],
        ['rect', 94, 10, 99, 11, 'X'], ['rect', 94, 11, 95, 14, 'X'], ['rect', 98, 11, 99, 14, 'X'],
        ['line', 108, 13, 13, '^'], ['line', 113, 9, 3, '='],
        ['rect', 128, 14, 145, 17, '.'], ['line', 131, 10, 2, '='], ['line', 136, 11, 2, '='], ['line', 141, 11, 2, '='],
        ['rect', 134, 3, 139, 4, 'I'], ['rect', 134, 4, 135, 6, 'I'], ['rect', 138, 4, 139, 6, 'I'], ['rect', 134, 6, 139, 7, '#'],
        ['line', 161, 13, 4, '^'],
        ['rect', 174, 14, 193, 17, '.'],
        ['rect', 196, 9, 205, 14, '#'], ['rect', 196, 10, 202, 14, 'H']
      ],
      ents: [
        { t: 'sign', x: 1, y: 8.6, s: '별빛 성 — 지금까지 나온 장치가 다 나와요' },
        { t: 'enemy', k: 'walker', x: 14, y: 13 },
        { t: 'sign', x: 18, y: 8.6, s: '컨베이어 벨트: 반대로 밀려요' },
        { t: 'belt', x: 22, x1: 44, y: 14, dir: -1 }, { t: 'enemy', k: 'swordCrab', x: 30, y: 13 }, { t: 'enemy', k: 'moth', x: 36, y: 8 },
        { t: 'lava', x: 46, x1: 56, y: 15 }, { t: 'plat', x: 51, y: 12, w: 2, ax: 3, per: 220 },
        { t: 'belt', x: 58, x1: 76, y: 14, dir: 1 }, { t: 'geyser', x: 68, y: 14, ph: 0 }, { t: 'enemy', k: 'fireBug', x: 74, y: 13 },
        { t: 'blink', x: 84, y: 10, w: 2, h: 4, ph: 0 }, { t: 'enemy', k: 'shadowNinja', x: 80, y: 13 },
        { t: 'enemy', k: 'bombBug', x: 90, y: 13 }, { t: 'crystal', id: 0, x: 96, y: 12 },
        { t: 'spring', x: 105, y: 14 }, { t: 'enemy', k: 'wingBird', x: 114, y: 5 }, { t: 'spring', x: 121, y: 14 },
        { t: 'sign', x: 122, y: 8.6, s: '뒷바람을 타고 건너요' }, { t: 'wind', x: 124, x1: 146, dir: 1, always: true },
        { t: 'enemy', k: 'fireBug', x: 131, y: 9 }, { t: 'crystal', id: 1, x: 136, y: 4.6 },
        { t: 'enemy', k: 'hammerMole', x: 149, y: 13 },
        { t: 'belt', x: 150, x1: 161, y: 14, dir: 1 }, { t: 'sign', x: 150, y: 8.6, s: '벨트 끝 가시 조심!' },
        { t: 'enemy', k: 'stoneTurtle', x: 168, y: 13 },
        { t: 'lava', x: 174, x1: 193, y: 15 }, { t: 'geyser', x: 181, y: 15, ph: 60 }, { t: 'geyser', x: 188, y: 15, ph: 160 },
        { t: 'plat', x: 178, y: 12, w: 2, ay: 2, per: 200 }, { t: 'plat', x: 186, y: 11, w: 2, ax: 3, per: 220 },
        { t: 'sign', x: 190, y: 5.6, s: '이 벽… 어딘가 이상해요' }, { t: 'crystal', id: 2, x: 198, y: 12 },
        { t: 'enemy', k: 'beamEye', x: 207, y: 7 }, { t: 'enemy', k: 'iceSprite', x: 209, y: 13 },
        { t: 'sign', x: 212, y: 8.6, s: '어둠 기사! 능력을 골라요' },
        { t: 'abStar', ab: 'sword', x: 216, y: 12 }, { t: 'abStar', ab: 'hammer', x: 218, y: 10.6 }, { t: 'abStar', ab: 'fire', x: 220, y: 12 },
        { t: 'abStar', ab: 'ice', x: 222, y: 10.6 }, { t: 'abStar', ab: 'beam', x: 224, y: 12 },
        { t: 'food', x: 227, y: 13 },
        { t: 'door', x: 232, y: 12, to: 'boss', label: '보스' }
      ] },
    boss: { w: 26, h: 17, theme: 'castle', bgm: 'boss', spawn: [3, 12], arena: true,
      paint: [['rect', 0, 14, 26, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 25, 0, 26, 14, '#'], ['line', 4, 10, 3, '='], ['line', 19, 10, 3, '=']],
      ents: [{ t: 'boss', k: 'knight', x: 19, y: 14 }, { t: 'food', x: 2, y: 13 }] }
  } },
  // 1-9 수정 동굴: 천장에 매달린 종유석이 주인공이 다가오면 흔들리다 떨어진다. 광산 벨트, 낮은 굴, 숨은 벽
  '1-9': { id: '1-9', name: '수정 동굴', crystals: 3, areas: {
    main: { w: 236, h: 17, theme: 'cave', bgm: 'cave', spawn: [5, 12],
      paint: [
        ['rect', 0, 14, 236, 17, '#'], ['rect', 0, 0, 236, 6, '#'],
        ['rect', 12, 6, 16, 7, '#'], ['rect', 38, 6, 41, 8, '#'], ['rect', 99, 6, 102, 7, '#'], ['rect', 150, 6, 153, 8, '#'], ['rect', 196, 6, 199, 7, '#'],
        ['line', 26, 10, 4, '='],
        ['rect', 44, 14, 52, 17, '.'],
        ['rect', 58, 6, 82, 9, '#'], ['rect', 69, 4, 74, 9, '.'], ['line', 69, 9, 5, '='], ['rect', 78, 10, 79, 14, 'C'],
        ['rect', 88, 10, 92, 14, '#'], ['rect', 94, 9, 98, 10, '#'], ['rect', 106, 9, 110, 14, '#'],
        ['rect', 114, 14, 116, 17, '.'],
        ['line', 136, 13, 10, '^'], ['line', 135, 9, 3, '='], ['line', 143, 9, 3, '='],
        ['rect', 160, 11, 164, 14, 'R'],
        ['rect', 172, 9, 182, 14, '#'], ['rect', 172, 10, 179, 14, 'H'],
        ['rect', 190, 14, 204, 17, '.']
      ],
      ents: [
        { t: 'sign', x: 1, y: 8.6, s: '수정 동굴 — 흔들리는 종유석 밑에 서 있지 마요!' },
        { t: 'enemy', k: 'walker', x: 16, y: 13 },
        { t: 'stal', x: 22, y: 6 }, { t: 'stal', x: 33, y: 6 }, { t: 'enemy', k: 'sparkBall', x: 28, y: 8 },
        { t: 'food', x: 27, y: 9 },
        { t: 'plat', x: 48, y: 12, w: 2, ax: 2.5, per: 200 }, { t: 'enemy', k: 'iceSprite', x: 55, y: 13 },
        { t: 'sign', x: 56, y: 8.6, s: '낮은 굴: 위를 잘 봐요' },
        { t: 'stal', x: 62, y: 9 }, { t: 'stal', x: 66, y: 9 }, { t: 'enemy', k: 'stoneTurtle', x: 68, y: 13 },
        { t: 'crystal', id: 0, x: 71, y: 5 }, { t: 'stal', x: 76, y: 9 }, { t: 'enemy', k: 'bombBug', x: 84, y: 13 },
        { t: 'enemy', k: 'beamEye', x: 96, y: 7 }, { t: 'stal', x: 104, y: 6 }, { t: 'enemy', k: 'wingBird', x: 112, y: 9 },
        { t: 'plat', x: 115, y: 12, w: 2, ay: 1.5, per: 180 },
        { t: 'sign', x: 118, y: 8.6, s: '광산 벨트! 종유석과 함께 조심' },
        { t: 'belt', x: 119, x1: 134, y: 14, dir: 1 }, { t: 'stal', x: 124, y: 6 }, { t: 'stal', x: 129, y: 6 }, { t: 'enemy', k: 'swordCrab', x: 131, y: 13 },
        { t: 'enemy', k: 'moth', x: 140, y: 8 }, { t: 'plat', x: 140, y: 11, w: 2, ax: 2, per: 160 },
        { t: 'stal', x: 147, y: 6 }, { t: 'enemy', k: 'hammerMole', x: 155, y: 13 },
        { t: 'sign', x: 157, y: 8.6, s: '바위는 망치나 돌로 부숴요' }, { t: 'crystal', id: 1, x: 166, y: 12 },
        { t: 'enemy', k: 'fistFrog', x: 168, y: 13 }, { t: 'sign', x: 170, y: 5.6, s: '이 벽… 반짝이는 소리가 나요' }, { t: 'crystal', id: 2, x: 176, y: 12 },
        { t: 'stal', x: 186, y: 6 },
        { t: 'plat', x: 194, y: 12, w: 2, ax: 2, per: 190 }, { t: 'plat', x: 200, y: 11, w: 2, ay: 1.5, per: 170, ph: 1.6 }, { t: 'stal', x: 197, y: 7 },
        { t: 'enemy', k: 'sparkBall', x: 207, y: 9 },
        { t: 'sign', x: 209, y: 8.6, s: '수정 골렘! 능력을 골라요' },
        { t: 'abStar', ab: 'hammer', x: 213, y: 12 }, { t: 'abStar', ab: 'fire', x: 215, y: 10.6 }, { t: 'abStar', ab: 'sword', x: 217, y: 12 },
        { t: 'abStar', ab: 'beam', x: 219, y: 10.6 }, { t: 'abStar', ab: 'stone', x: 221, y: 12 },
        { t: 'food', x: 225, y: 13 },
        { t: 'door', x: 230, y: 12, to: 'boss', label: '보스' }
      ] },
    boss: { w: 26, h: 17, theme: 'cave', bgm: 'boss', spawn: [3, 12], arena: true,
      paint: [['rect', 0, 14, 26, 17, '#'], ['rect', 0, 0, 1, 14, '#'], ['rect', 25, 0, 26, 14, '#'], ['line', 4, 10, 3, '='], ['line', 19, 10, 3, '=']],
      ents: [{ t: 'boss', k: 'crystal', x: 19, y: 14 }, { t: 'food', x: 2, y: 13 }] }
  } }
};
extendStages(STAGES);
Object.assign(STAGES, WORLD2, STAGE22, STAGE23, STAGE24, STAGE25, STAGE26, STAGE27, STAGE28, STAGE29, STAGE31, STAGE32, STAGE33, STAGE34, STAGE35, STAGE36, STAGE37, STAGE38, STAGE39, STAGE41, STAGE42, STAGE43, STAGE44, STAGE45, STAGE46, STAGE47, STAGE48, STAGE49);
const STAGE_ORDER = Object.keys(STAGES);
for (const id of STAGE_ORDER) STAGES[id].crystals = 5;   // 모두 180개
const nextStage = id => STAGE_ORDER[STAGE_ORDER.indexOf(id) + 1] || null;

/* =========================================================
   7. 월드 상태
   ========================================================= */
const W = { stage: null, areaName: '', area: null, map: null, enemies: [], shots: [], eshots: [], items: [], doors: [], signs: [], boss: null,
  time: 0, crystals: new Set(), cleared: 0, showHit: false };
let P = null;            // 플레이어
let scene = 'title';     // title | map | story | rescue | album | play | pause | clear
const isMenu = () => scene === 'title' || scene === 'story' || scene === 'rescue' || scene === 'album';
let fade = 0, fadeTo = null;

function openLock(l) { for (let ty = 0; ty < W.fl; ty++) if (W.map.get(l.tx, ty) === 12) W.map.set(l.tx, ty, 0); }
function loadArea(stageId, areaName, keepPlayer, cp = 0) {   // cp: 중간 저장 자리(칸)
  const st = STAGES[stageId], a = st.areas[areaName];
  W.stage = st; W.areaName = areaName; W.area = a; W.map = buildMap(a); W.lit = W.bare = false; W.brk = 0; W.tru = trueOn() && stageId !== '4-9'; armorMask = armorOf();
  W.enemies = []; W.shots = []; W.eshots = []; W.items = []; W.doors = []; W.signs = []; W.boss = null; W.winds = []; W.windT = 0; W.lavas = []; W.geysers = []; W.crust = []; W.hzT = 0; W.kos = []; W.plats = []; W.blinks = []; W.belts = []; W.springs = []; W.battles = []; W.locks = []; W.keys = 0; W.fight = null; W.stals = []; W.flows = []; W.ink = null; W.fl = a.floor || 14; W.sea = a.sea === undefined ? Infinity : a.sea * T;
  PROP.reset();
  const saved = Save.stage(stageId);
  for (const e of a.ents) {
    const x = e.x * T, y = e.y * T;
    if (PROP.add(e, x, y)) continue;
    if (e.t === 'enemy') { spawnEnemy(e.k, x, y + T); if (e.c) { const q = W.enemies[W.enemies.length - 1]; q.flip = true; q.y = q.y0 = y; } }
    else if (e.t === 'door') W.doors.push({ x: x, y: y - 8, w: 18, h: 24 + 8, to: e.to, label: e.label });
    else if (e.t === 'flow') W.flows.push({ x0: x, x1: e.x1 * T, y0: y, y1: e.y1 * T, dx: e.dx || 0, dy: e.dy || 0 });
    else if (e.t === 'sign') W.signs.push(e.free ? { x, y: y + 2.2 * T, s: e.s } : { x, y: Math.min(y + 2.2 * T, 12.2 * T), s: e.s });
    else if (e.t === 'abStar') W.items.push(item('abStar', x, y, { content: e.ab, life: -1, phys: false, bounce: false, pedestal: true }));
    else if (e.t === 'boss') W.boss = makeBoss(e.k, x, y);
    else if (e.t === 'lava') W.lavas.push({ x0: x, x1: e.x1 * T, y });
    else if (e.t === 'plat') { const q = { bx: e.x * T, by: e.y * T, w: (e.w || 2) * T, h: 6, ax: (e.ax || 0) * T, ay: (e.ay || 0) * T, per: e.per || 240, ph: e.ph || 0, dx: 0, dy: 0 }; q.x = q.bx - q.w / 2 + Math.sin(q.ph) * q.ax; q.y = q.by + Math.sin(q.ph) * q.ay; W.plats.push(q); }
    else if (e.t === 'blink') W.blinks.push({ tx: Math.floor(e.x), ty: e.y, w: e.w || 1, h: e.h || 1, ph: e.ph || 0, on: null });
    else if (e.t === 'battle') W.battles.push({ x0: x, x1: e.x1 * T, waves: e.waves, st: 'idle', wave: 0, t: 0, foes: [] });
    else if (e.t === 'lock') { W.locks.push({ x, tx: e.x, open: 0 }); for (let ty = 0; ty < W.fl; ty++) if (!W.map.get(e.x, ty)) W.map.set(e.x, ty, 12); }
    else if (e.t === 'key') W.items.push(item('key', x + 2, y + 2));
    else if (e.t === 'ride') {   // 탈것: 올라타면 길(pts)을 따라 움직이고, 비워 두면 제자리로 돌아온다
      const pts = [[e.x, e.y], ...e.pts].map(([a, b]) => [a * T, b * T]), len = [0];
      for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      W.plats.push({ x, y, w: e.w * T, h: 6, dx: 0, dy: 0, pts, len, s: 0, idle: 0 });
    }
    else if (e.t === 'belt') W.belts.push({ x0: x, x1: e.x1 * T, y, dir: e.dir });
    else if (e.t === 'stal') W.stals.push({ x: x + T / 2, y0: y, y, vy: 0, st: 'hang', t: 0 });
    else if (e.t === 'spring') W.springs.push({ x: x, y: y - 8, w: T, h: 8, t: 0 });
    else if (e.t === 'geyser') W.geysers.push({ x: x + T / 2, y, ph: e.ph || 0, H: (e.h || 5.5) * T });
    else if (e.t === 'wind') W.winds.push({ x0: x, x1: e.x1 * T, dir: e.dir, always: !!e.always, ph: e.ph || 0 });
    else if (e.t === 'crystal') { if (!W.crystals.has(e.id) && !saved.crystals.includes(e.id)) W.items.push(item('crystal', x + 2, y + 2, { id: e.id })); }
    else W.items.push(item(e.t, x + 2, y + 4));
  }
  FUN.load(stageId, areaName, cp); W.cp = cp;
  if (cp) {   // 이미 지난 싸움터와 문은 열린 채로
    for (const b of W.battles) if (b.x0 < cp * T) b.st = 'done';
    for (const l of W.locks) if (l.x < cp * T) { l.open = 99; openLock(l); }
    W.items = W.items.filter(i => i.kind !== 'key' || i.x > cp * T); PROP.skip(cp * T);
    W.enemies = W.enemies.filter(e => Math.abs(e.x - cp * T) > 5 * T);
  }
  if (HDMODE) { const nw = a.arena ? W.map.pw + 8 : 256; if (nw !== viewNeedW) { viewNeedW = nw; resize(); } }
  let cy0 = W.fl - 2; if (cp && a.floor) for (const y of [cy0, 15, 14, 16, 13, 17, 12, 18, 11, 19, 10, 20]) if (!W.map.get(cp, y) && !W.map.get(cp, y + 1)) { cy0 = y; break; }   // 바다 구역은 굴이 있어서 빈 자리를 찾는다
  const [sx, sy] = cp ? [cp, cy0] : a.spawn;
  if (!keepPlayer || !P) P = makePlayer(sx * T + 2, sy * T + 2, P);
  else { Object.assign(P, { x: sx * T + 2, y: sy * T + 2, vx: 0, vy: 0, state: 'normal' }); P.spawn = { x: P.x, y: P.y }; P.safe = { ...P.spawn }; }
  if (FALL.n >= 3 && FALL.at === `${stageId}:${areaName}:${cp}`) { W.items.push(item('food', P.x + 22, P.y - 6, { phys: true })); toast('힘내요! 과일을 하나 더 두었어요', 2200); }
  Cam.snap(P, W.map);
  W.map.scn = a.theme === 'gate' ? 'gate' + (a.gt === undefined ? 3 : a.gt) : null; GFX.setArea({ map: W.map, theme: HDMODE ? a.theme : SEA_ALIAS[a.theme] || a.theme, signs: W.signs.map(sg => ({ x: sg.x, y: sg.y, w: signW(sg.s) })), doors: W.doors, seed: 7 });
  Sound.play(a.bgm);
  saveRun(); if (W.rush) { rushStars(); toast(`${W.rush.i + 1}번째 보스 · ${W.boss.name}`, 2000); }
  if (a.way && !cp) toast(`${{ main: 1, a2: 2 }[areaName] || 3}구역 · ${a.name}`, 2200);
}
// ── 이어서 하기: 스테이지마다 마지막 구역과 중간 저장 자리를 기억한다 (깨거나 처음부터 하면 지운다) ──
const runOf = id => { const q = (Save.data.runs || {})[id], a = q && STAGES[id] && STAGES[id].areas[q.area]; return a ? q : null; };
function saveRun() {
  if (W.rush) return;
  const R = Save.data.runs || (Save.data.runs = {}), id = W.stage.id;
  if (W.areaName !== 'main' || W.cp || W.crystals.size) R[id] = { area: W.areaName, cp: W.cp || 0, time: W.time, crystals: [...W.crystals], ability: P ? P.ability : null, fun: FUN.pack() }; else delete R[id];
  Save.data.last = id; Save.write();
}
function saveRunTime() { if (W.rush || scene !== 'play' && scene !== 'pause') return; const q = runOf(W.stage.id); if (q) { q.time = W.time; q.fun = FUN.pack(); Save.write(); } }
const areaLabel = q => ({ main: '1구역', a2: '2구역', a3: '3구역', boss: '보스' })[q.area] + (q.cp ? ' 중간' : '');
/** 저장된 곳이 있으면 거기서, 없으면 처음부터 */
function playStage(id) {
  W.rush = null;
  const q = runOf(id); if (!q) return startStage(id);
  const { time, ability, crystals } = q, cp = q.cp < STAGES[id].areas[q.area].w - 2 ? q.cp : 0;
  document.querySelector('#kA small').textContent = '점프'; document.body.classList.remove('title', 'story', 'map'); W.time = time || 0; W.crystals = new Set(crystals || []); FUN.reset(q.fun); W.cleared = 0; P = null;
  loadArea(id, q.area, false, cp); P.ability = ability && ABILITY[ability] ? ability : null; saveRun(); scene = 'play'; toast(`이어서 시작해요 · ${areaLabel(q)}`);
}
/** 보스 이어하기: 한 세계의 보스 아홉과 쉬지 않고 싸운다. 쓰러지면 그 보스부터 다시 */
function startRush(w) { document.querySelector('#kA small').textContent = '점프'; document.body.classList.remove('title', 'story', 'map'); W.time = 0; W.crystals = new Set(); FUN.reset(); W.cleared = 0; P = null; W.rush = { w, i: 0 }; loadArea(`${w}-1`, 'boss'); scene = 'play'; }
function rushNext() {
  const r = W.rush; r.i++; if (r.i < 9) { fade = 1; fadeTo = () => { P.hp = Math.min(P.maxHp, P.hp + 50); loadArea(`${r.w}-${r.i + 1}`, 'boss', true); sfx.door(); }; return; }
  const R = Save.data.rush || (Save.data.rush = {}); r.first = !R[r.w]; r.rec = !R[r.w] || W.time < R[r.w]; if (r.rec) R[r.w] = W.time; Save.write(); showClear();
}
/** 보스 앞에 능력 별 세 개: 그 보스 앞 구역에서 고르던 것과 같다 */
function rushStars() {
  const st = W.stage, L = Object.entries(st.areas).filter(([k]) => k !== 'boss').flatMap(([, a]) => a.ents.filter(e => e.t === 'abStar').map(e => e.ab)), set = [...new Set(L.reverse())].slice(0, 3);
  set.forEach((ab, i) => W.items.push(item('abStar', P.x + 26 + i * 24, P.y - 2, { content: ab, life: -1, phys: true, bounce: false })));
}
function startStage(id) { W.rush = null; document.querySelector('#kA small').textContent = '점프'; document.body.classList.remove('title', 'story', 'map'); W.time = 0; W.crystals = new Set(); FUN.reset(); W.cleared = 0; P = null; loadArea(id, 'main'); scene = 'play'; }
function goDoor(to) { fade = 1; fadeTo = () => { loadArea(W.stage.id, to, true); sfx.door(); }; }

/* =========================================================
   8. 아이템 / 능력 별 / 별 파편
   ========================================================= */
function item(kind, x, y, extra = {}) {
  const base = { kind, x, y, w: 12, h: 12, vx: 0, vy: 0, t: 0, phys: false, inh: false, content: null, life: -1 };
  if (kind === 'abStar') Object.assign(base, { phys: true, inh: true, life: 540, bounce: true });
  if (kind === 'bit') Object.assign(base, { phys: true, inh: true, life: 420, w: 10, h: 10 });
  if (kind === 'block') Object.assign(base, { inh: true, life: 60 });
  return Object.assign(base, extra);
}
function updateItems() {
  for (const it of W.items) {
    it.t++;
    if (it.life > 0 && --it.life === 0) { it.dead = true; FX.stars(cx(it), cy(it), 4, '#fff'); continue; }
    if (it.sucked > 0) { it.sucked--; continue; }
    if (it.phys) {
      it.vy = it.y > W.sea ? Math.min(1.1, it.vy * .97 + .06) : Math.min(5, it.vy + .25); const vy0 = it.vy;
      moveX(W.map, it); if (it.wall) it.vx = -it.wall * Math.abs(it.vx || 1);
      moveY(W.map, it);
      if (it.on) { if (it.bounce && vy0 > 1.2) it.vy = -vy0 * .75; else it.vx *= .9; }
      if (it.y > W.map.ph + 30) it.dead = true;
    }
    if (!it.inh && overlap(P, it)) collect(it);
  }
  W.items = W.items.filter(i => !i.dead);
}
function collect(it) {
  it.dead = true;
  if (it.kind === 'food') { heal(25); FX.text(cx(it), it.y, '+25', '#9effa6'); }
  if (it.kind === 'tomato') { heal(999); FX.text(cx(it), it.y, '체력 가득!', '#ff8a8a'); }
  if (it.kind === 'candy') { P.candy = 600; sfx.transform(); toast('무적 캔디! 부딪히기만 해도 적을 물리쳐요'); }
  if (it.kind === 'key') {
    W.keys++; sfx.heal(); FX.stars(cx(it), cy(it), 10, '#ffe066'); FX.text(cx(it), it.y - 4, `열쇠 ${W.keys}/3`, '#ffe066');
    if (W.keys >= 3) { const g = W.locks.find(g => !g.open); W.keys = 0; if (g) { g.open = 1; openLock(g); W.cp = g.tx + 2; saveRun(); sfx.fanfare(); toast('문이 열렸어요! · 중간 저장'); } }
  }
  if (it.kind === 'crystal') { W.crystals.add(it.id); saveRun(); sfx.fanfare(); FX.stars(cx(it), cy(it), 10, '#8ff0ff'); toast(`스타 크리스탈 ${W.crystals.size + Save.stage(W.stage.id).crystals.filter(c => !W.crystals.has(c)).length} / ${W.stage.crystals}`); }
}
function heal(n) { P.hp = Math.min(P.maxHp, P.hp + n); sfx.heal(); FX.stars(cx(P), cy(P), 6, '#9effa6'); }

/* =========================================================
   9. 적
   ========================================================= */
function spawnEnemy(k, x, yBottom) {
  const d = ENEMY[k];
  W.enemies.push({ k, d, x, y: yBottom - d.h, w: d.w, h: d.h, vx: -(d.sp || 0), vy: 0, hp: d.hp, t: Math.floor(rnd(0, 120)), x0: x, y0: yBottom - d.h, face: -1, flash: 0, sucked: 0, on: false });
}
// 바다 적의 움직임: 헤엄치는 물고기 · 오르내리는 해파리 · 부푸는 복어 · 칼치기 · 성게
const AI_C = { W, P: () => P, T, cx: o => cx(o), cy: o => cy(o), sfx, FX, hurtPlayer: (...a) => hurtPlayer(...a), solidT: v => solidT(v), moveX: (...a) => moveX(...a), moveY: (...a) => moveY(...a) };
const FUN = makeFun({ W, T, FX, sfx, cx, cy, solidT, buildMap, STAGES, ENEMY, Sound, Loop, Cam, P: () => P, toast: (...a) => toast(...a), spawnEnemy, damageEnemy, view, Input, hitBoss: (...a) => hitBoss(...a), test: () => window.__near, face: (...a) => ultFace(...a) });
function seaEnemyAI(e, d) {
  const dx = P.hidden ? 9999 : cx(P) - cx(e), dy = cy(P) - cy(e), free = (x, y) => !solidT(W.map.get(Math.floor(x / T), Math.floor(y / T))) && y > W.sea + 8;
  const go = (vx, vy) => { const nx = e.x + vx, ny = e.y + vy; if (free(nx + (vx > 0 ? e.w : 0), e.y + 2) && free(nx + (vx > 0 ? e.w : 0), e.y + e.h - 2)) e.x = nx; else return false; if (free(e.x + 2, ny + (vy > 0 ? e.h : 0)) && free(e.x + e.w - 2, ny + (vy > 0 ? e.h : 0))) e.y = ny; return true; };
  if (MORE_AI[d.ai]) return MORE_AI[d.ai](e, d, AI_C, dx, dy);
  if (d.fear && W.inLight(cx(e), cy(e), 10)) { e.aim = e.dash = 0; e.rest = 40; e.face = -Math.sign(dx) || 1; go(e.face * 1.5, -Math.sign(dy) * .4); return; }   // 빛이 무서워 달아난다
  if (d.bub && e.t % 150 === 0 && Math.hypot(dx, dy) < 150) { const a = Math.atan2(dy, dx); W.eshots.push({ k: 'ebub', x: cx(e) - 5, y: cy(e) - 5, w: 10, h: 10, vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 1.2, life: 120, dmg: 6 }); sfx.puff(); }
  if (d.ai === 'tuck') {   // 통게: 걷다가 같은 높이면 통에 숨어 떨고 → 데굴데굴
    e.vy = Math.min(5, e.vy + .28); if (e.roll > 0) { e.roll--; e.vx = e.face * 2.5; } else if (e.tuck > 0) { e.vx = 0; if (--e.tuck === 0) { e.roll = 56; e.rest = 120; sfx.slide(); } } else { if (e.rest > 0) e.rest--; else if (e.on && Math.abs(dy) < 26 && Math.abs(dx) < 110) { e.tuck = 30; e.face = Math.sign(dx) || 1; } if (!(e.kbT > 0)) e.vx = e.face * d.sp; }
    const v = e.vx; moveX(W.map, e); if (e.wall) { e.face = -e.wall; e.vx = -v; e.roll = 0; } moveY(W.map, e); if (e.on && !(e.roll > 0)) { const fx = e.face > 0 ? e.x + e.w + 1 : e.x - 1; if (!solidT(W.map.get(Math.floor(fx / T), Math.floor((e.y + e.h + 2) / T)))) e.face *= -1; }
  }
  else if (d.ai === 'spit') { e.face = Math.sign(dx) || -1; e.vy = Math.min(5, (e.vy || 0) + .28); moveY(W.map, e); if (e.t % 170 === 0) { if (Math.hypot(dx, dy) < 190) { const a = Math.atan2(dy + 6, dx); W.eshots.push({ k: d.shot || 'pearl', iron: d.shot === 'sbolt', inh: true, x: cx(e) - 5, y: e.y - 2, w: 10, h: 10, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8, life: 130, dmg: 8 }); sfx.spit(); } else e.t -= 40; } }
  else if (d.ai === 'swim') { if (!go(e.face * d.sp, Math.sin(e.t * .06) * .45) || Math.abs(e.x - e.x0) > 58 && Math.sign(e.x - e.x0) === e.face) e.face *= -1; }
  else if (d.ai === 'jelly') { go(Math.sin(e.t * .02) * .25, Math.sin(e.t * .045) * .85); e.face = Math.sign(dx) || -1; if (e.zap > 0) { e.zap--; if (d.shy) { if (e.zap === 1) { const a = Math.atan2(dy, dx); W.eshots.push({ k: 'leaf', x: cx(e) - 5, y: e.y, w: 10, h: 10, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, life: 90, dmg: 8 }); sfx.cutter(); } } else if (Math.hypot(dx, dy) < 24) hurtPlayer(10, cx(e)); } else if (e.t % 200 === 0 && Math.hypot(dx, dy) < 120) { e.zap = 40; sfx.spark(); } }
  else if (d.ai === 'puff') {   // 가까이 가면 부풀었다가 가시를 쏘고 쪼그라든다
    e.face = Math.sign(dx) || -1; if (e.rest > 0) e.rest--; const near = Math.hypot(dx, dy) < 74 && !(e.rest > 0); e.puff = clamp((e.puff || 0) + (near ? .022 : -.05), 0, 1); go(0, Math.sin(e.t * .05) * .3);
    if (e.puff >= 1) { e.puff = .6; e.rest = 150; sfx.puff(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3; W.eshots.push({ k: 'needle', x: cx(e) - 3, y: cy(e) - 3, w: 6, h: 6, vx: Math.cos(a) * 1.9, vy: Math.sin(a) * 1.9, ang: a, life: 46, dmg: 8 }); } }
  } else if (d.ai === 'saw') {   // 같은 높이에 오면 떨다가 똑바로 돌진
    if (e.dash > 0) { e.dash--; if (!(d.lurk ? go(Math.cos(e.da) * 3, Math.sin(e.da) * 3) : go(e.face * 3.1, 0))) { e.dash = 0; e.rest = 60; } if (e.t % 4 === 0) FX.add({ x: cx(e) - e.face * 10, y: cy(e), life: 20, max: 20, r: 2, k: 'puff', c: 'rgba(230,250,255,.7)' }); }
    else if (e.aim > 0) { if (--e.aim === 0) { e.dash = 34; e.rest = 110; sfx.dash(); } }
    else { if (e.rest > 0) e.rest--; else if (d.lurk ? Math.hypot(dx, dy) < 88 : Math.abs(dy) < 16 && Math.abs(dx) < 130) { e.da = Math.atan2(dy, dx); e.aim = 26; e.face = Math.sign(dx) || 1; } if (!(e.aim > 0) && d.lurk) go(0, .5); else if (!(e.aim > 0) && (!go(e.face * d.sp, Math.sin(e.t * .05) * .3) || Math.abs(e.x - e.x0) > 46 && Math.sign(e.x - e.x0) === e.face)) e.face *= -1; }
  } else { e.face = Math.sign(dx) || -1; if (e.kbT > 0) go(e.vx || 0, 0); }
}
function updateEnemies() {
  for (const e of W.enemies) {
    if (Math.abs(e.x - P.x) > view.vw + 80) continue;
    e.t++; if (e.flash > 0) e.flash--;
    if (e.sucked > 0) { e.sucked--; continue; }
    if (e.trap > 0) { e.trap--; if (e.trap > 130 && !solidT(W.map.get(Math.floor(cx(e) / T), Math.floor((e.y - 5) / T)))) e.y -= .3; e.vy = 0; if (overlap(P, e)) popTrap(e); continue; }
    if (W.tz > 0) continue;   // 시간이 멈췄다
    const d = e.d;
    if (e.burn > 0) {   // 불이 붙었다: 불꽃이 피어오르고 조금씩 다친다
      e.burn--; if (e.burn % 3 === 0) FX.add({ x: e.x + rnd(0, e.w), y: e.y + rnd(2, e.h), vx: rnd(-.3, .3), vy: -rnd(.6, 1.4), g: -.02, life: 16, max: 16, r: rnd(1.2, 2.2), c: e.burn % 6 ? '#ff8a3a' : '#ffd04a' });
      if (e.burn % 8 === 0) FX.add({ x: cx(e), y: e.y, vx: rnd(-.2, .2), vy: -.6, life: 26, max: 26, r: 3, c: 'rgba(80,70,70,.45)', k: 'puff' });
      if (e.burn % 25 === 0) { damageEnemy(e, 2, 0, true); if (e.dead) continue; }
    }
    if (e.kbT > 0 && --e.kbT === 0 && d.ai === 'walk') e.vx = (Math.sign(cx(P) - cx(e)) || 1) * (d.sp || .5);
    if (d.ai === 'walk') {
      e.vy = Math.min(6, e.vy + .3); const vx = e.vx; moveX(W.map, e); if (e.wall) e.vx = -vx; moveY(W.map, e);
      if (e.on) { const fx = e.vx > 0 ? e.x + e.w + 1 : e.x - 1, v = W.map.get(Math.floor(fx / T), Math.floor((e.flip ? e.y - 2 : e.y + e.h + 2) / T)); if (!solidT(v) && v !== 2) e.vx = -e.vx; }
      e.face = Math.sign(e.vx) || e.face;
      if (d.shoot && e.t % 170 === 0 && Math.abs(cx(e) - cx(P)) < 130) { e.face = Math.sign(cx(P) - cx(e)) || 1; W.eshots.push({ k: 'flame', x: cx(e) + e.face * 8, y: e.y + 3, w: 8, h: 8, vx: e.face * 2.2, vy: 0, life: 50, dmg: 10 }); sfx.fire(); }
    } else if (d.ai === 'hop') {
      e.vy = Math.min(6, e.vy + .3 * (W.gk || 1)); moveX(W.map, e); moveY(W.map, e);
      if (e.on) { e.vx *= .8; if (e.t % 90 === 0) { e.face = Math.sign(cx(P) - cx(e)) || -1; e.vy = -4.5; e.vx = e.face * 1.2; } }
    } else if (d.ai === 'float') { e.y = e.y0 + Math.sin(e.t * .05) * 10; e.face = Math.sign(cx(P) - cx(e)) || -1; }
    else if (d.sea) seaEnemyAI(e, d);
    else if (d.ai === 'fly') { e.x = e.x0 + Math.sin(e.t * .02) * 40; e.y = e.y0 + Math.sin(e.t * .07) * 12; e.face = Math.cos(e.t * .02) > 0 ? 1 : -1; }
    if (e.y > W.map.ph + 30 || e.flip && e.y < -40) e.dead = true;
    if (!e.dead && overlap(P, e)) {
      if (P.candy > 0 || ['stone', 'burn', 'spin', 'plunge', 'dive'].includes(P.state)) damageEnemy(e, 99, Math.sign(cx(e) - cx(P)));
      else hurtPlayer(12, cx(e));
    }
  }
  W.enemies = W.enemies.filter(e => !e.dead);
  updateKOs();
}
// 세게 칠수록 멀리 밀려나고, 쓰러진 적은 맞은 방향으로 빙글빙글 날아가다 펑! 터진다
function damageEnemy(e, dmg, dir, quiet) {
  if (e.dead) return; if (e.trap > 0) return popTrap(e); if (W.tru) dmg = Math.round(dmg * 1.5);
  if (e.big) { if (Loop.frame - (e.hitF ?? -99) < 9) return; e.hitF = Loop.frame; dmg = Math.min(dmg, 32); }
  e.hp -= dmg; e.flash = 8; if (!quiet) { Loop.hitstop = Math.max(Loop.hitstop, 3); sfx.hit(); }
  const kb = Math.min(3.6, 1 + dmg * .08);
  if (dir) {
    if (e.d.ai === 'walk' || e.d.ai === 'hop') { e.vx = dir * kb; e.vy = -(1.6 + dmg * .05); e.on = false; e.kbT = 16; }
    else if (e.d.ai === 'fly') e.x0 += dir * kb * 3;
    else e.x += dir * kb * 2;
  }
  if (e.hp <= 0) {
    e.dead = true; sfx.kill(); Cam.shake(1.5, 6); FX.burst(cx(e), cy(e), e.d.col, 6, 1.6);
    (W.kos || (W.kos = [])).push(Object.assign({}, e, { dead: false, kvx: (dir || (Math.random() < .5 ? -1 : 1)) * (1.6 + kb * .6), kvy: -3.2 - kb * .4, rot: 0, kt: 24, flash: 4 })); FUN.ko(e, W.bowling);
  }
}
// 쓰러진 적의 마지막 비행
function updateKOs() {
  if (!W.kos || !W.kos.length) return;
  for (const k of W.kos) {
    k.x += k.kvx; k.y += k.kvy; k.kvy += .32; k.kvx *= .97; k.rot += (Math.sign(k.kvx) || 1) * .32; k.t++; FUN.bowl(k);
    if (--k.kt <= 0) { FX.burst(cx(k), cy(k), k.d.col, 10, 2.2); FX.stars(cx(k), cy(k), 4); FX.add({ x: cx(k), y: cy(k), life: 10, max: 10, k: 'ring', r: 12, c: '#ffffff' }); sfx.puff(); }
  }
  W.kos = W.kos.filter(k => k.kt > 0);
}
// 맞은 자리에서 튀는 불꽃 — 세게 칠수록 멈칫(히트스톱)·흔들림이 크고, 불꽃은 맞은 방향으로 튄다. 능력마다 튀는 것이 다르다
const IMPACT_COL = { fire: ['#ffd04a', '#ff6a3a'], ice: ['#ffffff', '#9fe0ff'], spark: ['#fff6a0', '#7ab8ff'], beam: ['#ffe066', '#c9a0ff'], stone: ['#c9c4bd', '#8d8a86'], hammer: ['#ffd27a', '#9a6a3a'],
  sword: ['#ffffff', '#c8d8ff'], cutter: ['#e8fff0', '#7ae08a'], ninja: ['#ffffff', '#c9d0ff'], bomb: ['#ffd04a', '#ff5a3c'], cook: ['#ffd27a', '#ff8a3a'], bubble: ['#ffffff', '#8adcff'], magnet: ['#ffe066', '#ff6a7a'], mirror: ['#ffffff', '#a8dcff'] };
function impact(x, y, dir, dmg, el) {
  const pw = clamp(dmg / 20, .25, 1.6), C = IMPACT_COL[el] || ['#ffffff', '#ffe066'];
  if (dmg >= 6) Loop.hitstop = Math.max(Loop.hitstop, Math.round(2 + pw * 4));
  if (dmg >= 14) Cam.shake(1 + pw * 2, 6 + Math.round(pw * 4));
  const n = dmg < 6 ? 2 : 3 + Math.round(pw * 4), d = dir || 1;
  for (let i = 0; i < n; i++) { const a = (d < 0 ? Math.PI : 0) + rnd(-.9, .9), sp = rnd(1.6, 3.6) * (.7 + pw * .4); FX.add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - .5, g: .15, life: 10 + Math.floor(rnd(0, 7)), max: 16, k: 'spark', c: C[i % 2] }); }
  if (dmg >= 6) FX.add({ x, y, life: 8, max: 8, k: 'ring', r: 4 + pw * 7, c: C[0] });
  if (el === 'fire' || el === 'cook') for (let i = 0; i < 3; i++) { FX.add({ x: x + rnd(-4, 4), y, vx: rnd(-.4, .4), vy: -rnd(.6, 1.4), g: -.02, life: 20, max: 20, r: rnd(1, 2), c: '#ff8a3a' }); FX.add({ x: x + rnd(-4, 4), y: y - 2, vx: rnd(-.2, .2), vy: -.5, life: 28, max: 28, r: 3.5, c: 'rgba(80,70,70,.5)', k: 'puff' }); }
  else if (el === 'ice') { for (let i = 0; i < 4; i++) FX.add({ x, y, vx: rnd(-1.6, 1.6), vy: -rnd(1, 2.6), g: .2, life: 22, max: 22, r: rnd(1, 1.8), c: '#e8fbff' }); FX.add({ x, y, vx: 0, vy: -.2, life: 24, max: 24, r: 5, c: 'rgba(220,245,255,.6)', k: 'puff' }); }
  else if (el === 'stone' || el === 'hammer') for (let i = 0; i < 4; i++) FX.add({ x, y, vx: rnd(-1.8, 1.8), vy: -rnd(1.2, 3), g: .25, life: 24, max: 24, r: rnd(1.2, 2.2), c: i % 2 ? '#8d8a86' : '#c9a06a' });
  else if (el === 'sword' || el === 'cutter' || el === 'ninja') { const a = rnd(-.6, .6) + Math.PI / 4 * d; FX.add({ x, y, vx: Math.cos(a) * .01, vy: Math.sin(a) * .01, life: 9, max: 9, k: 'streak', r: 10 + pw * 6, c: '#ffffff' }); }
  else if (el === 'spark') FX.add({ x, y, life: 6, max: 6, k: 'ring', r: 14, c: '#fff6a0' });
}
// 땅을 세게 치면: 양옆으로 흙먼지가 퍼지고 돌 부스러기가 튄다
function groundSlam(x, y, pw = 1) {
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) FX.add({ x: x + d * i * 3, y: y - 2, vx: d * rnd(1, 2.4) * pw, vy: -rnd(.2, .7), life: 22, max: 22, r: rnd(2.5, 4.5), c: 'rgba(235,225,205,.85)', k: 'puff' });
  for (let i = 0; i < 3 + pw * 2; i++) FX.add({ x: x + rnd(-6, 6), y: y - 2, vx: rnd(-1.6, 1.6), vy: -rnd(1.5, 3.2), g: .25, life: 22, max: 22, r: rnd(1, 2), c: i % 2 ? '#8d7a62' : '#b09a78' });
}

/* =========================================================
   10. 보스 (Step 1: 포대 허수아비 — 다다다 포격 패턴의 시험판)
   ========================================================= */
const BOSS_KIND = { dummy: { name: '포대 허수아비', hp: 260 }, snow: { name: '눈덩이 대장', hp: 300 }, cactus: { name: '선인장 장군', hp: 320 }, magma: { name: '마그마 골렘', hp: 340 },
  shroom: { name: '버섯 왕', hp: 340 }, thunder: { name: '천둥 구름', hp: 320, w: 40, h: 26 }, ghost: { name: '유령 마법사', hp: 330, w: 28, h: 38 }, knight: { name: '어둠 기사', hp: 440 },
  crystal: { name: '수정 골렘', hp: 400, w: 36, h: 44 }, octo: { name: '문어 선장', hp: 300, w: 44, h: 42 }, crab: { name: '해적 유령 게', hp: 300, w: 40, h: 34 }, serpent: { name: '폭풍 바다뱀', hp: 310, w: 46, h: 36 }, mole: { name: '운석 두더지', hp: 350, w: 38, h: 42 }, scorp: { name: '고철 전갈', hp: 560, w: 60, h: 34 }, foreman: { name: '공장장 로봇', hp: 340, w: 42, h: 46 }, racer: { name: '네온 폭주족', hp: 420, w: 52, h: 36 }, core: { name: '고장 난 인공지능', hp: 440, w: 46, h: 40 }, witch: { name: '거울 마녀', hp: 440, w: 32, h: 44 }, wolf: { name: '그림자 늑대', hp: 820, w: 54, h: 34 }, guard38: { name: '마왕의 근위대장', hp: 580, w: 34, h: 58 }, shade: { name: '그림자 썬글라스맨', hp: 560, w: 24, h: 30 }, worm: { name: '별 먹는 벌레', hp: 680, w: 58, h: 60 }, crook: { name: '뒤틀린 허수아비', hp: 540, w: 34, h: 52 }, jellyq: { name: '별빛 해파리', hp: 600, w: 56, h: 46 }, giant: { name: '옛 공장 거인', hp: 480, w: 46, h: 42 }, starking: { name: '작은 별의 왕', hp: 620, w: 40, h: 40 }, warden: { name: '시간의 간수', hp: 640, w: 42, h: 62 }, twins: { name: '어둠 쌍둥이', hp: 600, w: 34, h: 34 }, gatekeeper: { name: '문지기 거신', hp: 800, w: 62, h: 104 }, eclipse: { name: '그늘 마왕 이클립', hp: 420, w: 48, h: 64 }, guard: { name: '용궁 수문장', hp: 340, w: 46, h: 62 }, shark: { name: '태엽 상어', hp: 320, w: 62, h: 36 }, whale: { name: '북극 고래', hp: 320, w: 104, h: 58 }, angler: { name: '초롱 아귀', hp: 340, w: 56, h: 44 }, pearl: { name: '진주 조개 여왕', hp: 300, w: 56, h: 56 }, kelp: { name: '해초 거인', hp: 280, w: 46, h: 82 } };
function makeBoss(k, x, yBottom) { const K = BOSS_KIND[k] || BOSS_KIND.dummy, bw = K.w || 34, bh = K.h || 44; return { k, name: K.name, x, y: yBottom - bh, w: bw, h: bh, vx: 0, vy: 0, hp: K.hp, max: K.hp, t: 0, flash: 0, face: -1, phase: 1, tele: 0, roll: 0, on: true, dead: false, deadT: 0, intro: 90 }; }
// ── 보스 두뇌: 기술 고르기 ──
// 보스마다 기술 목록이 있다. 쉬는 틈 → 기술 하나(예고 → 공격 → 빈틈)를 되풀이하고,
// 바로 전에 쓴 기술은 다시 고르지 않아 매번 다른 공격이 나온다. 화나면(2단계) 기술이 늘고 쉬는 틈이 짧아진다.
// 기술 { id, w(뽑힐 무게), p2(화났을 때만), ok(b)(지금 쓸 수 있나), must(b)(꼭 써야 하나), run(b, t) → 끝나면 true }
// 예고 신호: b.warn(머리 위 빨간 느낌표) · b.tele(기술마다 자세) · 끝난 뒤 빈틈: b.dizzy(머리 위 별)
function bossBrain(b, acts, idle = [44, 26]) {
  if (b.act) {
    b.actT++;
    if (b.act.run(b, b.actT) === true) {
      b.last = b.act.id; b.act = null; b.idle = b.idleMax = idle[b.phase - 1]; b.count = (b.count || 0) + 1;
      b.lockFace = false; b.keepVx = false; b.sx = b.sy = 1; b.spinA = 0; b.shk = 0;
    }
    return;
  }
  if (b.idle === undefined) b.idle = b.idleMax = 24;
  if (b.idle > 0) { b.idle--; return; }
  let list = acts.filter(a => (!a.p2 || b.phase === 2) && a.id !== b.last && (!a.ok || a.ok(b)));
  const must = list.filter(a => a.must && a.must(b)); if (must.length) list = must;
  if (!list.length) return;
  let r = Math.random() * list.reduce((n, a) => n + (a.w || 1), 0), pick = list[list.length - 1];
  for (const a of list) if ((r -= a.w || 1) <= 0) { pick = a; break; }
  b.act = pick; b.actT = 0;
}
// 공통 몸: 중력과 착지. 높이 뛰어 내려찍으면(b.slam) 양옆으로 충격파. 착지한 프레임이면 true
function bossBody(b, wave) {
  const vy0 = b.vy;
  b.vy = Math.min(7, b.vy + .35); const wasOn = b.on; moveX(W.map, b); moveY(W.map, b, b.dropT > 0);
  if (b.dropT > 0) b.dropT--;
  if (b.land > 0) b.land--;
  if (b.on && !wasOn) {
    b.land = 12; if (!b.keepVx) b.vx = 0;
    if (b.slam) {
      b.slam = false; Cam.shake(4, 14); sfx.stone(); FX.dust(cx(b), b.y + b.h, 8);
      if (wave) for (const s of [-1, 1]) W.eshots.push(Object.assign({ k: 'wave', x: cx(b) - 6, y: b.y + b.h - 10, w: 12, h: 10, vy: 0, life: 70, dmg: 12 }, wave, { vx: s * (wave.sp || 2.5) }));
    } else if (vy0 > 3) { Cam.shake(1.5, 6); sfx.land(); FX.dust(cx(b), b.y + b.h, 3); }
    return true;
  }
  if (b.on && !b.keepVx) b.vx *= .85;
  return false;
}
const bossLeap = (b, vy, k = 46, max = 2.6) => { b.vy = vy; b.vx = clamp((cx(P) - cx(b)) / k, -max, max); b.on = false; b.slam = true; };
function bossTouch(b, dmg) { if (overlap(P, b)) { if (P.candy > 0) hitBoss(10); else hurtPlayer(dmg, cx(b)); } }
function dropBits(x, y, n = 2) { for (let i = 0; i < n; i++) if (bitCount() < 6) W.items.push(item('bit', x - 5, y, { vx: n > 1 ? (i / (n - 1) - .5) * 2.8 : rnd(-1, 1), vy: -3 })); }
// 돌진: 몸을 떨며 준비(느낌표) → 한쪽으로 내달림 → 벽에 쾅! 부딪히면 어질어질(그때가 기회). 끝나면 true
// o: { warn, sp, max(달리는 시간), spin(회전 속도), dizzy, dust(먼지 색), onWall(b) }
function bossRush(b, t, o) {
  if (t === 1) { b.lockFace = true; b.rushDir = b.face; b.warn = o.warn; sfx.guard(); }
  if (t <= o.warn) { b.shk = 1; if (t % 6 === 0) FX.dust(cx(b) - b.rushDir * 12, b.y + b.h, 1, -b.rushDir * .6); return false; }
  if (b.dizzy > 0) { b.dizzy--; return b.dizzy === 0; }
  if (t === o.warn + 1) { b.shk = 0; b.keepVx = true; sfx.dash(); }
  if (!b.keepVx) return true;
  b.vx = b.rushDir * o.sp; if (o.spin) b.spinA = (b.spinA || 0) + b.rushDir * o.spin;
  if (t % 3 === 0) FX.add({ x: cx(b) - b.rushDir * 14, y: b.y + b.h - rnd(2, 10), vx: -b.rushDir * .8, vy: -rnd(.2, .8), life: 16, max: 16, r: rnd(2, 3.5), c: o.dust || 'rgba(255,255,255,.85)', k: 'puff' });
  if (b.wall || t > o.warn + o.max) {
    b.vx = 0; b.keepVx = false; b.spinA = 0;
    if (b.wall) {
      b.dizzy = o.dizzy || 60; Cam.shake(4, 14); sfx.boom(); FX.burst(cx(b) + b.rushDir * b.w / 2, cy(b), '#ffffff', 12, 2.4);
      dropBits(cx(b) - b.rushDir * 12, b.y + 6, 2); if (o.onWall) o.onWall(b);
      return false;
    }
    return true;
  }
  return false;
}
// 주인공을 보스 반대쪽으로 미는 바람(입김·돌풍). 가드하면 거의 안 밀린다
function bossBlow(b, t, col) {
  const d = Math.sign(cx(P) - cx(b)) || b.face;
  if (P.state !== 'guard') { const v = P.vx; P.vx = d * (P.on ? .75 : 1); moveX(W.map, P); P.vx = v; }
  if (t % 2 === 0) FX.add({ x: clamp(cx(P) + rnd(-view.vw / 2, view.vw / 2), 0, W.map.pw), y: Cam.y + rnd(20, view.vh - 20), vx: d * 5.5, vy: 0, life: 14, max: 14, k: 'line', c: col });
  if (t % 30 === 0) sfx.slide();
  return d;
}

/* ---------- 1-1 포대 허수아비 ----------
   ① 배 대포(포탄 자리에 흡입용 별 파편) ② 짚 팔을 휘두르며 회전 돌진(뛰어넘기, 벽에 부딪히면 어질어질)
   ③ 새 부르기(빨아들여 별로 뱉기) ④ 뛰어 내려찍기(양옆 충격파) ⑤ 화나면 포탄 소나기 */
const DUMMY_ACTS = [
  { id: 'cannon', w: 3, run(b, t) {
    if (t === 1) b.tele = 30;
    if (t === 30) {
      const n = b.phase === 1 ? 1 : 3;
      for (let i = 0; i < n; i++) { const dx = cx(P) - cx(b) + rnd(-20, 20) + (i - (n - 1) / 2) * 40; W.eshots.push({ k: 'ball', x: cx(b) - 6 + b.face * 14, y: b.y + 18, w: 12, h: 12, vx: dx / 50, vy: -5.5 - i * .3, g: .22, life: 200, dmg: 15 }); }
      sfx.cannon(); Cam.shake(2, 8); b.vx = -b.face * 1.2;
    }
    return t >= 56;
  } },
  { id: 'spin', w: 2, ok: b => b.on, run: (b, t) => bossRush(b, t, { warn: 40, sp: 3.2, max: 110, spin: .3, dizzy: 70, dust: 'rgba(240,214,140,.9)' }) },
  { id: 'birds', w: 1.5, ok: () => W.enemies.filter(e => !e.dead).length < 2, run(b, t) {
    if (t === 1) { b.tele = 30; b.warn = 30; sfx.feather(); }
    if (t === 30) {
      const fy = W.map.ph - 3 * T;
      for (const s of [-1, 1]) { const x = clamp(cx(P) + s * 64, T * 3, W.map.pw - T * 3); spawnEnemy('moth', x - 6, fy - 44); FX.burst(x, fy - 50, '#c58cff', 8, 1.6); }
      sfx.flap();
    }
    return t >= 50;
  } },
  { id: 'stomp', w: 2, ok: b => b.on, run(b, t) {
    if (t === 1) b.tele = 14;
    if (t === 14) bossLeap(b, -7.2, 44, 2.4);
    return t > 18 && b.on;
  } },
  { id: 'barrage', w: 2, p2: true, run(b, t) {
    if (t === 1) { b.tele = 34; b.warn = 34; }
    if (t >= 34 && t <= 70 && (t - 34) % 9 === 0) {
      const i = (t - 34) / 9, x = clamp(cx(P) + (i - 2) * 38 + rnd(-6, 6), T * 2, W.map.pw - T * 2);
      W.eshots.push({ k: 'ball', few: true, x: cx(b) - 6, y: b.y + 18, w: 12, h: 12, vx: (x - cx(b)) / 60, vy: -6.6, g: .22, life: 220, dmg: 14 });
      sfx.cannon(); Cam.shake(1.5, 5);
    }
    return t >= 100;
  } }
];
function updateDummyBoss(b) {
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('포대 허수아비가 화났어요! 포탄 소나기 조심'); }
  b.landed = bossBody(b, {});
  bossBrain(b, DUMMY_ACTS, [40, 24]);
  bossTouch(b, b.keepVx ? 18 : 16);
}

/* ---------- 1-2 눈덩이 대장 ----------
   ① 눈덩이 던지기 ② 바닥을 굴러오는 큰 눈덩이(점프로 넘기) ③ 배 깔고 미끄럼 돌진(벽에 쾅 → 고드름이 떨어진다)
   ④ 뛰어 내려찍기 → 고드름 비(그림자가 먼저) ⑤ 화나면 눈보라 입김(밀려나요: 가드로 버티기) */
const SNOW_ACTS = [
  { id: 'throw', w: 3, run(b, t) {
    if (t === 1) b.tele = 30;
    if (t === 30) {
      const n = b.phase === 1 ? 1 : 2;
      for (let i = 0; i < n; i++) { const dx = cx(P) - cx(b) + rnd(-16, 16) + i * 36 * b.face; W.eshots.push({ k: 'ball', snow: true, x: cx(b) - 6 + b.face * 14, y: b.y + 8, w: 12, h: 12, vx: dx / 48, vy: -5.8 - i * .4, g: .22, life: 200, dmg: 14 }); }
      sfx.bombThrow(); b.vx = -b.face * .8;
    }
    return t >= 54;
  } },
  { id: 'roll', w: 2, run(b, t) {
    if (t === 1) b.roll = 26;
    if (b.roll > 0 && --b.roll === 0) {
      W.eshots.push({ k: 'roller', x: cx(b) + b.face * 18 - 8, y: b.y + b.h - 16, w: 16, h: 16, vx: b.face * (b.phase === 1 ? 2 : 2.6), vy: 0, life: 400, dmg: 14, rot: 0 });
      sfx.stone(); Cam.shake(1.5, 6);
    }
    return t >= 50;
  } },
  { id: 'slide', w: 2, ok: b => b.on, run(b, t) {
    const r = bossRush(b, t, { warn: 32, sp: 3.8, max: 100, dizzy: 60, onWall: () => icicles(b.phase === 1 ? 2 : 3) });
    b.sx = b.keepVx ? 1.15 : 1; b.sy = b.keepVx ? .86 : 1;
    if (b.keepVx && t % 2 === 0) FX.add({ x: cx(b) - b.rushDir * 12, y: b.y + b.h - 3, vx: -b.rushDir * rnd(.5, 1.5), vy: -rnd(.5, 1.5), g: .1, life: 20, max: 20, r: rnd(1.2, 2.2), c: '#ffffff' });
    return r;
  } },
  { id: 'stomp', w: 2, ok: b => b.on, run(b, t) {
    if (t === 1) b.tele = 16;
    if (t === 16) bossLeap(b, -7.5, 50, 2);
    if (t > 20 && b.landed) { icicles(b.phase === 1 ? 2 : 3); return true; }
    return t > 120;
  } },
  { id: 'blizzard', w: 2, p2: true, run(b, t) {
    if (t === 1) { b.tele = 30; b.warn = 30; }
    if (t > 30 && t < 140) {
      const d = bossBlow(b, t, 'rgba(240,250,255,.9)');
      if (t % 12 === 0) W.eshots.push({ k: 'drop', flake: true, x: cx(b) + d * 14, y: b.y + rnd(8, 30), w: 6, h: 6, vx: d * 2.6, vy: rnd(-.3, .3), g: .01, life: 120, dmg: 8 });
    }
    return t >= 156;
  } }
];
function updateSnowBoss(b) {
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('눈덩이 대장이 화났어요! 눈보라 입김: 가드로 버텨요'); }
  b.landed = bossBody(b, null);
  bossBrain(b, SNOW_ACTS, [44, 26]);
  bossTouch(b, b.keepVx ? 18 : 16);
}
// 모래바람: 구역 안에 있으면 바람 쪽으로 밀린다. 가드(G)하면 거의 안 밀린다
// 바람 주기(240프레임): 분다(0~140) → 잦아든다(~170) → 멎는다(~215) → 곧 분다(모래 줄기가 조금 보임)
function windK(w) { if (w.always) return [1, 1]; const m = (W.windT + w.ph) % 240; return m < 140 ? [1, 1] : m < 170 ? [.4, .5] : m < 215 ? [0, 0] : [0, .2]; }
function updateWind() {
  if (!W.winds || !W.winds.length) return; W.windT++;
  for (const w of W.winds) {
    const [push, vis] = windK(w);
    if (push > 0 && cx(P) > w.x0 && cx(P) < w.x1) {
      const f = push * (P.state === 'guard' ? .1 : w.always ? (P.on ? .5 : 1.1) : (P.on ? .75 : .95)), v = P.vx;
      P.vx = w.dir * f; moveX(W.map, P); P.vx = v;
    }
    if (vis > 0 && w.x1 > Cam.x && w.x0 < Cam.x + view.vw && W.windT % (vis > .6 ? 2 : 7) === 0) {
      const x = clamp(Cam.x + rnd(0, view.vw), w.x0, w.x1);
      FX.add({ x, y: Cam.y + rnd(12, view.vh - 12), vx: w.dir * 5.5, vy: 0, life: 14, max: 14, k: 'line', c: 'rgba(250,226,170,.85)' });
    }
  }
}
// 선인장 장군: ① 가시 부채(방향을 보고 피하기) ② 모래 속으로 숨어 다가와 솟구치기(발밑 모래 먼지가 신호)
// ③ 땅을 내리쳐 가시 줄(모래가 들썩이는 자리부터 차례로 솟는다) ④ 뛰어 덮치기(모래 물결) ⑤ 화나면 회전초
const CACTUS_FLOOR = b => b.on && b.y + b.h >= W.map.ph - 3 * T - 1;
const CACTUS_ACTS = [
  { id: 'needles', w: 3, run(b, t) {
    if (t === 1) b.tele = 28;
    if (t === 28) {
      const n = b.phase === 1 ? 5 : 7, aim = Math.atan2(cy(P) - (b.y + 12), cx(P) - cx(b)), spread = b.phase === 1 ? .32 : .26;
      for (let i = 0; i < n; i++) { const a = aim + (i - (n - 1) / 2) * spread, sp = 2.6; W.eshots.push({ k: 'needle', x: cx(b) - 3, y: b.y + 12, w: 6, h: 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: .015, life: 160, dmg: 10, ang: a }); }
      if (bitCount() < 4) W.items.push(item('bit', cx(b) - 5 + b.face * 20, b.y + 4, { vx: b.face * 1.4, vy: -3 }));
      sfx.cannon(); b.vx = -b.face * .8;
    }
    return t >= 52;
  } },
  { id: 'burrow', w: 2, ok: CACTUS_FLOOR, run(b, t) {
    if (t === 1) { b.under = 96; b.sink = 0; sfx.slide(); return false; }
    return t > 2 && b.on;
  } },
  { id: 'spikes', w: 2, ok: CACTUS_FLOOR, run(b, t) {
    if (t === 1) { b.tele = 26; b.warn = 26; b.lockFace = true; }
    if (t === 26) {
      const d = b.face, fy = b.y + b.h; sfx.stone(); Cam.shake(2.5, 8); FX.dust(cx(b) + d * 16, fy, 5);
      for (let i = 0; i < 8; i++) {
        const x = cx(b) + d * (28 + i * 22); if (x < T * 1.3 || x > W.map.pw - T * 1.3) break;
        W.eshots.push({ k: 'gspike', stay: true, x: x - 6, y: fy - 26, w: 12, h: 26, vx: 0, vy: 0, life: 26, life0: 26, dmg: 14, wait: 22 + i * 6, base: fy,
          onFire: s => { sfx.cutter(); FX.burst(cx(s), s.base, '#e8c48a', 6, 1.8); } });
      }
      if (bitCount() < 4) W.items.push(item('bit', cx(b) - 5 - d * 16, b.y + 4, { vx: -d * 1.4, vy: -3 }));
    }
    return t >= 26 + 22 + 8 * 6 + 14;
  } },
  { id: 'hop', w: 1.5, ok: b => b.on, run(b, t) {
    if (t === 1) b.tele = 12;
    if (t === 12) bossLeap(b, -7, 46, 2.4);
    return t > 16 && b.on;
  } },
  { id: 'tumble', w: 2, p2: true, run(b, t) {
    if (t === 1) b.tele = 20;
    if (t === 20 || t === 52) { W.eshots.push({ k: 'roller', tumble: true, x: cx(b) + b.face * 18 - 8, y: b.y + b.h - 22, w: 16, h: 16, vx: b.face * 2.2, vy: -2, g: .25, life: 360, dmg: 12, rot: 0 }); sfx.slide(); }
    return t >= 72;
  } }
];
function updateCactusBoss(b) {
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('선인장 장군이 화났어요! 회전초 조심'); }
  if (b.under > 0) {
    b.under--; b.sink = Math.min(1, b.sink + .06);
    if (b.under > 34) { b.vx = clamp((cx(P) - cx(b)) * .05, -1.7, 1.7); moveX(W.map, b); if (b.t % 4 === 0) FX.dust(cx(b), b.y + b.h, 1, -b.vx * .3); }
    else { b.vx = 0; if (b.under % 3 === 0) FX.add({ x: cx(b) + rnd(-14, 14), y: b.y + b.h - 2, vx: rnd(-.6, .6), vy: -rnd(1, 2.6), g: .12, life: 22, max: 22, r: rnd(1.5, 3), c: '#e8c48a' }); if (b.under % 8 === 0) Cam.shake(1, 4); }
    if (b.under === 0) {
      b.vy = -8.2; b.on = false; b.sink = 0; b.erupt = 30; b.slam = true; sfx.boom(); Cam.shake(4, 12);
      FX.burst(cx(b), b.y + b.h, '#e8c48a', 18, 3);
      dropBits(cx(b), b.y + 10, 2);
    }
    return;
  }
  if (b.erupt > 0) b.erupt--;
  b.landed = bossBody(b, { sand: true, sp: 2.4, life: 60 });
  bossBrain(b, CACTUS_ACTS, [44, 26]);
  if (overlap(P, b)) { if (P.candy > 0) hitBoss(10); else hurtPlayer(b.erupt > 0 ? 20 : 16, cx(b)); }
}

// 용암과 불기둥 (1-4 불꽃 화산)
//  · 용암: 닿으면 다치고 위로 튕겨 오른다(구덩이에 빠져 죽지 않는다). 적은 녹아 사라진다
//  · 아이스 냉기가 용암 위를 지나가면 그 칸이 얼어 잠깐 발판이 된다 (깜빡이다 다시 녹는다)
//  · 불기둥: 쉼(0~120) → 땅이 끓는 신호(~160) → 분출(~200). 분출 중 기둥에 닿으면 다친다
const GEY = { cyc: 200, warn: 120, fire: 160 };
const geyPhase = q => (W.hzT + q.ph) % GEY.cyc;
const geyRect = q => { const m = geyPhase(q), k = Math.min(1, (m - GEY.fire) / 6); return { x: q.x - 7, y: q.y - q.H * k, w: 14, h: q.H * k }; };
function updateHazards() {
  if (!W.lavas.length && !W.geysers.length && !W.crust.length && !W.plats.length && !W.blinks.length && !W.belts.length && !W.springs.length) return;
  W.hzT++;
  updateDevices();
  for (const L of W.lavas) {
    if (cx(P) > L.x0 && cx(P) < L.x1 && P.y + P.h > L.y + 3) {
      hurtPlayer(18, cx(P));
      P.y = L.y - P.h; P.vy = -7.4; P.vx *= .5; P.on = false;
      FX.burst(cx(P), L.y, '#ff8a3a', 14, 2.6); FX.burst(cx(P), L.y, '#ffd04a', 8, 1.6); sfx.fire(); Cam.shake(2, 6);
    }
    for (const e of W.enemies) if (!e.dead && cx(e) > L.x0 && cx(e) < L.x1 && e.y + e.h > L.y + 4) { e.dead = true; FX.burst(cx(e), L.y, '#ff8a3a', 10, 2); sfx.fire(); }
    for (const it of W.items) if (!it.dead && it.phys && cx(it) > L.x0 && cx(it) < L.x1 && it.y + it.h > L.y + 2) { it.dead = true; FX.burst(cx(it), L.y, '#ff8a3a', 6, 1.4); }
    // 냉기로 얼리기
    for (const s of W.shots) {
      if (s.k !== 'frost' || s.y + s.h < L.y - 26 || s.y > L.y + 8) continue;
      const tx = Math.floor(cx(s) / T), ty = Math.floor(L.y / T);
      if (tx * T < L.x0 || tx * T >= L.x1 || W.map.get(tx, ty) !== 0) continue;
      W.map.set(tx, ty, 11); W.crust.push({ tx, ty, t: 420 });
      FX.burst(tx * T + 8, L.y, '#bfeeff', 8, 1.8); sfx.freeze();
    }
  }
  for (const c of W.crust) {
    if (--c.t > 0) continue;
    if (W.map.get(c.tx, c.ty) === 11) W.map.set(c.tx, c.ty, 0);
    FX.burst(c.tx * T + 8, c.ty * T + 2, '#ff8a3a', 8, 1.6);
  }
  W.crust = W.crust.filter(c => c.t > 0);
  for (const q of W.geysers) {
    const m = geyPhase(q), near = Math.abs(q.x - cx(P)) < view.vw * .7;
    if (m >= GEY.warn && m < GEY.fire) {
      if (near && m % 4 === 0) FX.add({ x: q.x + rnd(-6, 6), y: q.y - 2, vx: rnd(-.3, .3), vy: -rnd(.6, 1.6), life: 20, max: 20, r: rnd(1.2, 2.4), c: m % 8 ? '#ff8a3a' : '#7a6a6a', k: 'puff' });
      if (near && m === GEY.warn) sfx.slide();
    } else if (m >= GEY.fire) {
      if (near && m === GEY.fire) { sfx.fire(); sfx.boom(); if (Math.abs(q.x - cx(P)) < 120) Cam.shake(1.5, 8); }
      const r = geyRect(q);
      if (overlap(P, r)) hurtPlayer(16, q.x);
      for (const e of W.enemies) if (!e.dead && e.d.ab !== 'fire' && overlap(e, r)) damageEnemy(e, 99, Math.sign(cx(e) - q.x) || 1);
    }
  }
}
// 1-5~1-8 장치
//  · 버섯 트램펄린: 위에서 밟으면 아주 높이 튄다
//  · 움직이는 발판: 위에 서면 같이 움직인다 (moveY 에서 내려앉기)
//  · 유령 블록: 보임(0~120) → 깜빡임(~160) → 사라짐(~240). 사라진 자리엔 점선 윤곽이 남는다
//  · 컨베이어 벨트: 위에 서 있으면 한쪽으로 밀린다
const BLK = { cyc: 240, warn: 120, off: 160 };
const blinkOn = q => (W.hzT + q.ph) % BLK.cyc < BLK.off;
const RIDE_SP = 1.15;
// 싸움터: 들어서면 양쪽이 막히고, 물결마다 나오는 적을 모두 물리치면 열린다. '*'가 붙은 적은 대장
function makeBig(e) {
  const b = e.y + e.h, c = cx(e); e.big = true; e.w = Math.round(e.w * 1.8); e.h = Math.round(e.h * 1.8); e.x = c - e.w / 2; e.y = b - e.h; e.y0 = e.y; e.x0 = e.x; e.hp = e.maxHp = 120; e.safeT = 0; return e;
}
function updateBattles() {
  W.fight = null;
  for (const g of W.locks) {   // 닫힌 문: 위로도 못 넘는다
    if (g.open) continue;
    if (P.x + P.w > g.x && P.x < g.x + T) { P.x = cx(P) < g.x + T / 2 ? g.x - P.w : g.x + T; P.vx = 0; }
  }
  for (const b of W.battles) {
    if (b.st === 'done') continue;
    if (b.st === 'idle') {
      if (cx(P) < b.x0 + T * 3 || cx(P) > b.x1 - T * 2) continue;
      b.st = 'on'; b.wave = 0; b.t = 0; toast('모두 물리치면 길이 열려요!'); sfx.guard(); Cam.shake(2, 10);
    }
    W.fight = b; b.t++;
    if (P.x < b.x0 + 2) { P.x = b.x0 + 2; P.vx = Math.max(0, P.vx); } else if (P.x + P.w > b.x1 - 2) { P.x = b.x1 - 2 - P.w; P.vx = Math.min(0, P.vx); }
    const ks = b.waves[b.wave];
    if (b.t === 1) b.spots = ks.map((k, i) => { let x = b.x0 + (b.x1 - b.x0) * (i + 1) / (ks.length + 1); if (Math.abs(x - cx(P)) < 44) x = cx(P) < (b.x0 + b.x1) / 2 ? Math.min(b.x1 - 30, cx(P) + 70 + i * 12) : Math.max(b.x0 + 30, cx(P) - 70 - i * 12); return x; });
    if (b.t < 60) { if (b.t % 10 === 0) for (const x of b.spots) FX.add({ x, y: W.sea < Infinity ? cy(P) : 13 * T, life: 14, max: 14, k: 'ring', r: 10, c: '#ffcc33' }); }   // 나올 자리 예고
    else if (b.t === 60) {
      b.foes = ks.map((k0, i) => {
        const big = k0[0] === '*', k = big ? k0.slice(1) : k0, ai = ENEMY[k].ai;
        spawnEnemy(k, b.spots[i] - ENEMY[k].w / 2, W.sea < Infinity && ENEMY[k].sea && ai !== 'still' ? clamp(cy(P), 9 * T, (W.fl - 3) * T) + (i % 2 ? -34 : 26) : (ai === 'float' ? W.fl - 1.4 : ai === 'fly' ? W.fl - 1.8 : ENEMY[k].air ? W.fl - 3.2 : W.fl) * T); const e = W.enemies[W.enemies.length - 1]; if (big) makeBig(e);
        FX.burst(cx(e), cy(e), '#ffe066', 12, 2.2); return e;
      });
      sfx.puff();
    } else {
      b.foes = b.foes.filter(e => !e.dead && W.enemies.includes(e));
      for (const e of b.foes) { const lo = b.x0 + 4, hi = b.x1 - 4 - e.w; if (e.x < lo || e.x > hi) { e.x = clamp(e.x, lo, hi); e.x0 = clamp(e.x0, lo + 40, hi - 40); if (e.d.ai === 'walk') e.vx = (e.x <= lo ? 1 : -1) * Math.abs(e.d.sp || .5); } }
      if (!b.foes.length) {
        b.t = 0;
        if (++b.wave >= b.waves.length) { b.st = 'done'; W.fight = null; W.cp = Math.round((b.x0 + b.x1) / 2 / T); saveRun(); sfx.fanfare(); toast('돌파! 길이 열렸어요 · 중간 저장'); FX.stars(cx(P), cy(P), 12); W.items.push(item('food', clamp(cx(P), b.x0 + 30, b.x1 - 30), (W.fl - 3) * T, { phys: true })); }
      }
    }
  }
}
function drawGates() {
  const F = RR.fx, t = Loop.frame;
  for (const b of W.battles || []) if (b.st === 'on') for (const x of [b.x0, b.x1]) {
    F.rect(x - 4, 0, 8, W.fl * T, 0xff8a3a, .22 + .08 * Math.sin(t * .15)); F.rect(x - 1, 0, 2, W.fl * T, 0xffe066, .9);
    for (let y = (t * 1.2) % 16; y < W.fl * T; y += 16) F.rect(x - 3, y, 6, 2, 0xffffff, .7);
  }
  const next = (W.locks || []).find(g => !g.open);
  for (const g of W.locks || []) {
    if (g.open > 40) continue; const up = g.open ? g.open / 40 : 0, H = W.fl * T * (1 - up), a = 1 - up * .5;
    if (has('p_lockpillar')) { for (let y = H; y > -24; y -= 24) devArt('lockpillar', g.x - .5, y - 24, 17, 24.3, { a }); } else {
    F.rect(g.x + 1, 0, 14, H, 0x4a3a2a, a); F.rect(g.x + 3, 0, 4, H, 0xb07a44, a); F.rect(g.x + 9, 0, 4, H, 0xb07a44, a);
    for (let y = H - 10; y > 0; y -= 32) F.rect(g.x, y, 16, 4, 0xffcc33, a); }
    if (!g.open) for (let i = 0; i < 3; i++) { const y = (W.area.floor ? 14 : 11) * T + i * 12 - 10; F.circle(g.x + 8, y, 5, 0x2a1a10, 1); F.circle(g.x + 8, y, 3.4, g === next && i < W.keys ? 0xffe066 : 0x6a5a4a, 1); }
  }
  for (const g of W.locks || []) if (g.open) g.open++;
}
function updatePlats() {
  if (!W.plats || !W.plats.length) return;
  const t = (W.hzT + 1);
  for (const q of W.plats) {
    if (q.pts) {
      const on = P.plat === q && P.on; q.idle = on ? 0 : q.idle + 1;
      if (on && cx(P) > q.x + 8) q.s = Math.min(q.len[q.len.length - 1], q.s + RIDE_SP); else if (q.idle > 90) q.s = Math.max(0, q.s - 5);
      let i = 1; while (i < q.len.length - 1 && q.s > q.len[i]) i++;
      const k = (q.s - q.len[i - 1]) / (q.len[i] - q.len[i - 1]), nx = q.pts[i - 1][0] + (q.pts[i][0] - q.pts[i - 1][0]) * k, ny = q.pts[i - 1][1] + (q.pts[i][1] - q.pts[i - 1][1]) * k;
      q.dx = nx - q.x; q.dy = ny - q.y; q.x = nx; q.y = ny;
      if (on) { const v = P.vx; P.vx = q.dx; moveX(W.map, P); P.vx = v; P.y += q.dy; }
      continue;
    }
    const a = t / q.per * Math.PI * 2 + q.ph, nx = q.bx - q.w / 2 + Math.sin(a) * q.ax, ny = q.by + Math.sin(a) * q.ay;
    q.dx = nx - q.x; q.dy = ny - q.y; q.x = nx; q.y = ny;
    if (P.plat === q && P.on) { const v = P.vx; P.vx = q.dx; moveX(W.map, P); P.vx = v; P.y += q.dy; }
  }
}
function updateDevices() {
  for (const q of W.blinks) {
    const on = blinkOn(q);
    if (on === q.on) continue;
    if (on) {
      const box = { x: q.tx * T, y: q.ty * T, w: q.w * T, h: q.h * T };
      if (overlap(P, box)) continue;   // 몸이 겹쳐 있으면 조금 기다렸다 나타난다
      for (let i = 0; i < q.w; i++) for (let j = 0; j < q.h; j++) if (!W.map.get(q.tx + i, q.ty + j)) W.map.set(q.tx + i, q.ty + j, 12);
    } else {
      for (let i = 0; i < q.w; i++) for (let j = 0; j < q.h; j++) if (W.map.get(q.tx + i, q.ty + j) === 12) W.map.set(q.tx + i, q.ty + j, 0);
      if (Math.abs(q.tx * T - cx(P)) < view.vw) FX.burst(q.tx * T + q.w * 8, q.ty * T + q.h * 8, '#c8a8ff', 6, 1.2);
    }
    q.on = on;
  }
  for (const b of W.belts) {
    if (P.on && Math.abs(P.y + P.h - b.y) < 1 && cx(P) > b.x0 && cx(P) < b.x1 && P.state !== 'guard') { const v = P.vx; P.vx = b.dir * 1.1; moveX(W.map, P); P.vx = v; }
    for (const e of W.enemies) if (e.on && Math.abs(e.y + e.h - b.y) < 1 && cx(e) > b.x0 && cx(e) < b.x1) { const v = e.vx; e.vx = b.dir * 1.1; moveX(W.map, e); e.vx = v; }
  }
  const pb = P.pb === undefined ? P.y + P.h : P.pb;
  for (const q of W.springs) {
    if (q.t > 0) q.t--;
    if (P.x + P.w > q.x + 2 && P.x < q.x + q.w - 2 && pb <= q.y + 3 && P.y + P.h >= q.y && P.vy >= 0) {
      P.y = q.y - P.h; P.vy = -10; P.on = false; q.t = 14; P.springT = 40;
      if (['hover', 'plunge', 'dive', 'stone', 'hurt'].includes(P.state)) P.state = 'normal';
      P.sqx = .7; P.sqy = 1.35; sfx.feather(); tone2();
      FX.burst(q.x + 8, q.y + 2, '#ffd0f0', 8, 1.6);
    }
  }
  P.pb = P.y + P.h;
}
const tone2 = () => sfx.bombThrow();
// 1-9 종유석: 매달림 → 주인공이 가까이 오면(또는 공격에 맞으면) 흔들림(돌가루가 떨어진다) → 떨어짐 → 바닥에 부딪혀 산산조각
// → 한참 뒤(주인공이 떨어져 있을 때) 다시 자란다
const STAL = { w: 12, h: 22, shake: 26 };
const stalRect = q => ({ x: q.x - STAL.w / 2, y: q.y, w: STAL.w, h: STAL.h });
function updateStals() {
  if (!W.stals || !W.stals.length) return;
  for (const q of W.stals) {
    q.t++;
    if (q.st === 'hang') {
      const near = Math.abs(cx(P) - q.x) < 44 && P.y > q.y && P.y - q.y < 13 * T;
      if (near || W.shots.some(u => overlap(u, stalRect(q)))) { q.st = 'shake'; q.t = 0; if (Math.abs(cx(P) - q.x) < view.vw) sfx.slide(); }
    } else if (q.st === 'shake') {
      if (q.t % 5 === 0) FX.add({ x: q.x + rnd(-3, 3), y: q.y + 2, vx: rnd(-.2, .2), vy: rnd(.4, 1), g: .12, life: 26, max: 26, r: rnd(.8, 1.6), c: q.t % 10 ? '#a8b4d8' : '#c8f4ff' });
      if (q.t >= STAL.shake) { q.st = 'fall'; q.vy = 0; q.t = 0; }
    } else if (q.st === 'fall') {
      q.vy = Math.min(7, q.vy + .32); q.y += q.vy;
      const r = stalRect(q);
      if (overlap(P, r)) hurtPlayer(14, q.x);
      for (const e of W.enemies) if (!e.dead && overlap(e, r)) damageEnemy(e, 99, Math.sign(cx(e) - q.x) || 1);
      const v = W.map.get(Math.floor(q.x / T), Math.floor((q.y + STAL.h) / T));
      if (solidT(v) || v === 2 || q.y > W.map.ph) {
        q.st = 'gone'; q.t = 0;
        const by = q.y + STAL.h;
        if (Math.abs(q.x - cx(P)) < view.vw) { FX.burst(q.x, by, '#c8f4ff', 10, 2.2); FX.burst(q.x, by, '#7a88b8', 6, 1.6); sfx.freeze(); Cam.shake(1.5, 5); }
        if (Math.random() < .4 && bitCount() < 4) W.items.push(item('bit', q.x - 5, by - 12, { vx: rnd(-1, 1), vy: -2.5 }));
      }
    } else if (q.st === 'gone') {
      if (q.t > 300 && Math.abs(cx(P) - q.x) > 70) { q.st = 'grow'; q.t = 0; q.y = q.y0; }
    } else if (q.st === 'grow' && q.t >= 40) { q.st = 'hang'; q.t = 0; }
  }
}
// 마그마 골렘: ① 용암 바위 던지기(떨어진 자리에 흡입용 별 파편) ② 높이 뛰어 내려찍기(양옆으로 불 물결)
// ③ 주먹으로 땅 내리치기 → 앞으로 큰 불 물결 + 천장에서 바위가 우수수(그림자가 먼저) ④ 화나면 바닥에서 불기둥 셋
const MAGMA_ACTS = [
  { id: 'rocks', w: 3, run(b, t) {
    if (t === 1) b.tele = 30;
    if (t === 30) {
      const n = b.phase === 1 ? 2 : 3;
      for (let i = 0; i < n; i++) { const dx = cx(P) - cx(b) + rnd(-14, 14) + (i - (n - 1) / 2) * 40; W.eshots.push({ k: 'ball', magma: true, x: cx(b) - 6 + b.face * 14, y: b.y + 6, w: 12, h: 12, vx: dx / 50, vy: -5.6 - i * .3, g: .22, life: 200, dmg: 15 }); }
      sfx.bombThrow(); sfx.fire(); b.vx = -b.face * .8;
    }
    return t >= 56;
  } },
  { id: 'leap', w: 2, ok: b => b.on, run(b, t) {
    if (t === 1) b.tele = 14;
    if (t === 14) bossLeap(b, -6.8, 44, 2.6);
    return t > 18 && b.on;
  } },
  { id: 'punch', w: 2, ok: b => b.on, run(b, t) {
    if (t === 1) { b.tele = 34; b.warn = 34; b.lockFace = true; }
    if (t === 34) {
      const d = b.face, fy = b.y + b.h; Cam.shake(5, 16); sfx.boom(); sfx.stone();
      FX.burst(cx(b) + d * 20, fy - 2, '#ff8a3a', 16, 3); FX.dust(cx(b) + d * 20, fy, 6);
      W.eshots.push({ k: 'wave', magma: true, big: true, x: cx(b) + d * 18 - 8, y: fy - 16, w: 16, h: 16, vx: d * 3.4, vy: 0, life: 90, dmg: 16 });
      const n = b.phase === 1 ? 3 : 5;
      for (let i = 0; i < n; i++) { const x = clamp(cx(P) + (i - (n - 1) / 2) * 42 + rnd(-10, 10), T * 1.5, W.map.pw - T * 1.5); W.eshots.push({ k: 'icicle', rock: true, x: x - 5, y: Math.max(0, Cam.y) - 18, w: 10, h: 10, vx: 0, vy: 0, g: .3, life: 240, dmg: 12, wait: 30 + i * 10 }); }
    }
    return t >= 66;
  } },
  { id: 'pillars', w: 2, p2: true, run(b, t) {
    if (t === 1) { b.tele = 20; b.warn = 20; }
    if (t === 20) {
      const fy = W.map.ph - 3 * T;
      for (let i = 0; i < 3; i++) { const x = clamp(cx(P) + (i - 1) * 46 + rnd(-8, 8), T * 1.6, W.map.pw - T * 1.6); W.eshots.push({ k: 'pillar', stay: true, x: x - 7, y: fy - 88, w: 14, h: 88, vx: 0, vy: 0, life: 36, dmg: 16, wait: 54 + i * 14, base: fy }); }
    }
    return t >= 110;
  } }
];
function updateMagmaBoss(b) {
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('마그마 골렘이 화났어요! 바닥 불기둥 조심'); }
  b.landed = bossBody(b, { magma: true });
  bossBrain(b, MAGMA_ACTS, [44, 26]);
  bossTouch(b, 18);
}
// 버섯 왕: ① 크게 뛰어 덮치기(착지하면 포자 물결, 화나면 두 번) ② 둥실 떠내려오는 포자
// ③ 몸을 말아 통통 굴러오기(뛰어넘기, 벽에 부딪히면 어질어질) ④ 화나면 부하 버섯을 부른다
const SHROOM_ACTS = [
  { id: 'leap', w: 3, ok: b => b.on, run(b, t) {
    if (t === 1) { b.tele = 12; b.hops = b.phase === 1 ? 1 : 2; }
    if (b.on && b.hops > 0 && (t === 12 || (t > 14 && b.landed))) { b.hops--; bossLeap(b, -6.6, 52, 2.3); sfx.feather(); return false; }
    return t > 14 && b.on && b.hops === 0;
  } },
  { id: 'spores', w: 2, run(b, t) {
    if (t === 1) b.tele = 26;
    if (t === 26) {
      const n = b.phase === 1 ? 4 : 6;
      for (let i = 0; i < n; i++) W.eshots.push({ k: 'spore', x: cx(b) - 5, y: b.y - 2, w: 10, h: 10, vx: (i - (n - 1) / 2) * .7 + rnd(-.15, .15), vy: -2.4 - rnd(0, .6), g: 0, life: 260, dmg: 10, sw: rnd(0, 6) });
      if (bitCount() < 4) W.items.push(item('bit', cx(b) - 5 + b.face * 18, b.y + 4, { vx: b.face * 1.3, vy: -3 }));
      sfx.inhale();
    }
    return t >= 50;
  } },
  { id: 'roll', w: 2, ok: b => b.on, run(b, t) {
    const r = bossRush(b, t, { warn: 30, sp: 3, max: 120, spin: .26, dizzy: 56, dust: 'rgba(232,168,255,.8)' });
    if (b.keepVx && b.on) b.vy = -2.4;   // 통통 튀며 굴러온다
    return r;
  } },
  { id: 'summon', w: 1.5, p2: true, ok: () => W.enemies.filter(e => !e.dead).length < 2, run(b, t) {
    if (t === 1) { b.tele = 20; b.warn = 20; }
    if (t === 20) { spawnEnemy('parasolShroom', cx(b) - 7 + b.face * 20, b.y + b.h); FX.burst(cx(b) + b.face * 20, b.y + b.h - 6, '#ff9a3a', 8, 1.6); sfx.puff(); }
    return t >= 40;
  } }
];
function updateShroomBoss(b) {
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('버섯 왕이 화났어요! 연속 점프'); }
  b.landed = bossBody(b, { spore: true, sp: 2.3, life: 60 });
  bossBrain(b, SHROOM_ACTS, [44, 26]);
  bossTouch(b, b.keepVx ? 18 : 16);
}
// 천둥 구름: 하늘에 떠서 ① 번개(떨어질 자리에 표시가 먼저) ② 빗방울 ③ 돌풍(밀려나요: 가드로 버티기)
// ④ 화나면 번개 구슬 고리 ⑤ 기술을 몇 번 쓰면 지쳐서 땅에 내려와 어질어질 — 그때가 기회!
const THUNDER_ACTS = [
  { id: 'bolt', w: 3, run(b, t) {
    if (t === 1) {
      const floor = W.map.ph - 3 * T, xs = b.phase === 1 ? [cx(P)] : [cx(P) - 34, cx(P) + 34];
      for (const x0 of xs) { const x = clamp(x0, T * 1.5, W.map.pw - T * 1.5); W.eshots.push({ k: 'bolt', stay: true, x: x - 6, y: 0, w: 12, h: floor, vx: 0, vy: 0, life: 22, dmg: 16, wait: 44, base: floor, onFire: s => { sfx.spark(); sfx.boom(); Cam.shake(2.5, 8); FX.burst(cx(s), floor, '#fff6a0', 10, 2.4); if (bitCount() < 5) W.items.push(item('bit', cx(s) - 5, floor - 14, { vx: rnd(-1, 1), vy: -3 })); } }); }
      b.tele = 44;
    }
    return t >= 70;
  } },
  { id: 'rain', w: 2, run(b, t) {
    if (t === 1) b.tele = 20;
    if (t === 20) for (let i = 0; i < (b.phase === 1 ? 5 : 8); i++) W.eshots.push({ k: 'drop', x: b.x + 4 + rnd(0, b.w - 8), y: b.y + b.h - 4, w: 5, h: 7, vx: rnd(-.5, .5) + (cx(P) - cx(b)) * .004, vy: rnd(.5, 1.5), g: .16, life: 140, dmg: 8, wait: i * 5 });
    return t >= 64;
  } },
  { id: 'gust', w: 2, run(b, t) {
    if (t === 1) { b.tele = 30; b.warn = 30; }
    if (t > 30 && t < 130) {
      const d = bossBlow(b, t, 'rgba(220,240,255,.85)');
      if (t % 16 === 0) W.eshots.push({ k: 'drop', x: cx(b) + rnd(-12, 12), y: b.y + b.h - 4, w: 5, h: 7, vx: d * 2, vy: .5, g: .1, life: 140, dmg: 8 });
    }
    return t >= 146;
  } },
  { id: 'ring', w: 2, p2: true, run(b, t) {
    if (t === 1) { b.tele = 30; b.warn = 30; }
    if (t === 30) { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + .3; W.eshots.push({ k: 'orb', spark: true, x: cx(b) - 5, y: cy(b) - 5, w: 10, h: 10, vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.5, life: 200, dmg: 10 }); } sfx.spark(); Cam.shake(2, 8); }
    return t >= 64;
  } },
  { id: 'rest', w: 1, must: b => (b.count || 0) - (b.restAt || 0) >= 3, run(b, t) {
    if (t === 1) { b.rest = 80; b.restAt = (b.count || 0) + 1; sfx.stone(); return false; }
    return b.rest <= 0;
  } }
];
function updateThunderBoss(b) {
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('천둥 구름이 화났어요! 번개 구슬 조심'); }
  const floor = W.map.ph - 3 * T, hy = floor - 110;
  if (b.hx === undefined) { b.hx = b.x; b.y = hy; b.on = false; }
  if (b.rest > 0) {
    b.rest--;
    if (b.y + b.h < floor) { b.y = Math.min(floor - b.h, b.y + 3.2); if (b.y + b.h >= floor) { Cam.shake(3, 10); FX.dust(cx(b), floor, 10); dropBits(cx(b), b.y, 2); } }
    if (overlap(P, b) && P.candy > 0) hitBoss(10);
    return;
  }
  b.y += (hy + Math.sin(b.t * .05) * 8 - b.y) * .06;
  const tx = clamp(cx(P) + Math.sin(b.t * .013) * 60, T * 3, W.map.pw - T * 3);
  b.x += clamp((tx - cx(b)) * .02, -1.2, 1.2);
  bossBrain(b, THUNDER_ACTS, [36, 22]);
  bossTouch(b, 14);
}
// 유령 마법사: 사라졌다(맞지 않음) 다른 곳에 나타나 ① 빛 구슬 세 발 ② 휘익 내려와 휩쓸고 지나가기(뛰어넘기 — 이때 맞는다)
// ③ 바닥에서 유령 손이 솟는다(보라 자국이 먼저) ④ 화나면 구슬 고리
function ghostWarp(b) {
  const floor = W.map.ph - 3 * T;
  const spots = [[T * 4, floor - b.h - 8], [W.map.pw - T * 4 - b.w, floor - b.h - 8], [T * 5, 10 * T - b.h - 6], [W.map.pw - T * 5 - b.w, 10 * T - b.h - 6], [W.map.pw / 2 - b.w / 2, floor - b.h - 40]];
  let sp, n = 0; do sp = spots[Math.floor(rnd(0, spots.length))]; while ((Math.abs(sp[0] + b.w / 2 - cx(P)) < 50 || Math.abs(sp[0] - b.x) < 8) && ++n < 30);
  b.x = sp[0]; b.y0 = sp[1]; b.y = sp[1];
  if (bitCount() < 4) W.items.push(item('bit', clamp(cx(P) + rnd(-60, 60), T * 2, W.map.pw - T * 2), floor - 40, { vx: 0, vy: 0 }));
}
const GHOST_ACTS = [
  { id: 'orbs', w: 3, run(b, t) {
    if (t === 1) b.tele = 26;
    if (t === 26) { const a0 = Math.atan2(cy(P) - cy(b), cx(P) - cx(b)); for (const d of [-.28, 0, .28]) W.eshots.push({ k: 'orb', x: cx(b) - 5 + b.face * 10, y: b.y + 12, w: 10, h: 10, vx: Math.cos(a0 + d) * 1.9, vy: Math.sin(a0 + d) * 1.9, life: 200, dmg: 12 }); sfx.void(); }
    return t >= 56;
  } },
  { id: 'swoop', w: 2, run(b, t) {
    const D = 64, floor = W.map.ph - 3 * T;
    if (t === 1) { b.tele = 28; b.warn = 28; b.lockFace = true; }
    if (t === 28) { b.swoop = { x0: b.x, y0: b.y0, x1: clamp(2 * (cx(P) - b.w / 2) - b.x, T * 2, W.map.pw - T * 2 - b.w), yl: floor - b.h - 2 }; sfx.dash(); }
    if (b.swoop) {
      const S = b.swoop, s = Math.min(1, (t - 28) / D);
      b.x = S.x0 + (S.x1 - S.x0) * s; b.y = S.y0 + (S.yl - S.y0) * Math.sin(s * Math.PI);
      if (t % 2 === 0) FX.add({ x: cx(b), y: cy(b), vx: 0, vy: 0, life: 16, max: 16, r: 6, c: 'rgba(200,168,255,.5)', k: 'puff' });
      if (s >= 1) { b.swoop = null; return true; }
    }
    return false;
  } },
  { id: 'hands', w: 2, run(b, t) {
    const floor = W.map.ph - 3 * T, n = b.phase === 1 ? 3 : 4;
    if (t === 1) { b.tele = 24; sfx.void(); }
    if (t === 24) for (let i = 0; i < n; i++) {
      const x = clamp(cx(P) + (i - (n - 1) / 2) * 40 + rnd(-6, 6), T * 1.5, W.map.pw - T * 1.5);
      W.eshots.push({ k: 'hand', stay: true, x: x - 6, y: floor - 30, w: 12, h: 30, vx: 0, vy: 0, life: 30, life0: 30, dmg: 14, wait: 40 + i * 8, base: floor,
        onFire: s => { sfx.void(); FX.burst(cx(s), s.base, '#c8a8ff', 8, 1.8); if (Math.random() < .5 && bitCount() < 5) W.items.push(item('bit', cx(s) - 5, s.base - 20, { vx: rnd(-1, 1), vy: -3 })); } });
    }
    return t >= 24 + 40 + n * 8 + 30;
  } },
  { id: 'ring', w: 2, p2: true, run(b, t) {
    if (t === 1) { b.tele = 24; b.warn = 24; }
    if (t === 24) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; W.eshots.push({ k: 'orb', ring: true, x: cx(b) - 5, y: cy(b) - 5, w: 10, h: 10, vx: Math.cos(a) * 1.3, vy: Math.sin(a) * 1.3, life: 220, dmg: 10 }); } sfx.void(); }
    return t >= 50;
  } }
];
function updateGhostBoss(b) {
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('유령 마법사가 화났어요! 구슬 고리 조심'); }
  const floor = W.map.ph - 3 * T;
  if (b.fade === undefined) { b.fade = 0; b.y0 = floor - b.h - 8; b.y = b.y0; b.on = false; b.idle = b.idleMax = 30; }
  // 기술 사이 쉬는 틈 = 사라졌다 다른 곳에 나타나기 (가운데에서 자리를 옮긴다)
  if (!b.act && b.idle > 0) {
    const h = b.idleMax / 2, k = b.idle;
    b.fade = k > h ? 1 - (k - h) / h : k / h;
    if (k === Math.ceil(h)) ghostWarp(b);
  } else b.fade = 0;
  b.under = b.fade > .45 ? 1 : 0;
  if (!b.swoop) b.y = b.y0 + Math.sin(b.t * .06) * 4;
  bossBrain(b, GHOST_ACTS, [40, 30]);
  if (!b.under) bossTouch(b, b.swoop ? 16 : 14);
}
// 어둠 기사 (마지막 보스): ① 검기 날리기 ② 자세를 낮췄다가 돌진 베기 ③ 다가와 세 번 베기(마지막은 크게)
// ④ 화나면 막기 자세(파란 빛: 때리면 막고 되받아친다 → 빛이 꺼질 때를 노려요) ⑤ 높이 뛰어 내려찍기 ⑥ 별 비
const KNIGHT_ACTS = [
  { id: 'swave', w: 3, run(b, t) {
    if (t === 1) b.tele = 26;
    if (t === 26) {
      W.eshots.push({ k: 'swave', x: cx(b) + b.face * 16 - 6, y: b.y + b.h - 22, w: 12, h: 22, vx: b.face * 3, vy: 0, life: 140, dmg: 14, dir: b.face });
      if (b.phase === 2) W.eshots.push({ k: 'swave', x: cx(b) + b.face * 16 - 6, y: b.y + b.h - 62, w: 12, h: 22, vx: b.face * 2.4, vy: 0, life: 160, dmg: 14, dir: b.face });
      sfx.slash(); sfx.cutter();
    }
    return t >= 50;
  } },
  { id: 'dash', w: 2, ok: b => b.on, run(b, t) {
    if (t === 1) { b.prep = 30; b.lockFace = true; sfx.guard(); }
    if (b.prep > 0) { if (--b.prep === 0) { b.dashT = 34; b.dashDir = b.face; b.keepVx = true; sfx.slash(); } return false; }
    if (b.dashT > 0) {
      b.dashT--; b.vx = b.dashDir * 5;
      if (b.t % 2 === 0) FX.add({ x: cx(b) - b.dashDir * 14, y: b.y + rnd(8, b.h - 6), vx: -b.dashDir, life: 12, max: 12, r: 3, c: '#8a7aff', k: 'puff' });
      if (b.wall || b.dashT === 0) {
        b.dashT = 0; b.vx = 0; b.keepVx = false;
        if (b.wall) { b.dizzy = 50; Cam.shake(3.5, 12); sfx.stone(); dropBits(cx(b) - b.dashDir * 16, b.y + 6, 2); }
      }
      return false;
    }
    if (b.dizzy > 0) { b.dizzy--; return b.dizzy === 0; }
    return true;
  } },
  { id: 'combo', w: 2, ok: b => b.on, run(b, t) {
    if (t === 1) { b.cstep = 0; b.cT = 0; }
    if (b.cstep === 0) {   // 성큼성큼 다가온다
      b.keepVx = true; b.vx = b.face * 1.8;
      if (t % 10 === 0) FX.dust(cx(b), b.y + b.h, 1, -b.face * .5);
      if (Math.abs(cx(P) - cx(b)) < 46 || t > 70 || b.wall) { b.keepVx = false; b.vx = 0; b.cstep = 1; b.cT = 0; }
      return false;
    }
    b.cT++;
    if (b.cT === 1) { b.face = Math.sign(cx(P) - cx(b)) || b.face; b.lockFace = true; b.tele = b.cstep === 3 ? 18 : 12; }
    const hitAt = b.cstep === 3 ? 18 : 12;
    if (b.cT === hitAt) {
      const d = b.face, big = b.cstep === 3, w = big ? 42 : 32;
      W.eshots.push({ k: 'bslash', stay: true, x: cx(b) + d * 16 - w / 2, y: b.y, w, h: 42, vx: 0, vy: 0, life: 8, life0: 8, dmg: big ? 16 : 12, dir: d, big });
      b.vx = d * 2.2; sfx.slash();
      if (big) { sfx.cutter(); Cam.shake(2.5, 8); W.eshots.push({ k: 'swave', x: cx(b) + d * 16 - 6, y: b.y + b.h - 22, w: 12, h: 22, vx: d * 3.2, vy: 0, life: 120, dmg: 14, dir: d }); }
    }
    if (b.cT >= (b.cstep === 3 ? 44 : 22)) { if (b.cstep === 3) return true; b.cstep++; b.cT = 0; }
    return false;
  } },
  { id: 'guard', w: 1.5, p2: true, ok: b => b.on, run(b, t) {
    if (t === 1) { b.guardT = 90; sfx.guard(); if (!W.guardTold) { W.guardTold = true; toast('막기 자세! 파란 빛이 꺼진 뒤에 공격해요'); } }
    if (b.counter > 0) {
      if (--b.counter === 0) {
        const d = b.face = Math.sign(cx(P) - cx(b)) || b.face;
        W.eshots.push({ k: 'bslash', stay: true, x: cx(b) + d * 16 - 22, y: b.y - 4, w: 44, h: 48, vx: 0, vy: 0, life: 9, life0: 9, dmg: 16, dir: d, big: true });
        W.eshots.push({ k: 'swave', x: cx(b) + d * 16 - 6, y: b.y + b.h - 22, w: 12, h: 22, vx: d * 3.4, vy: 0, life: 120, dmg: 14, dir: d });
        b.vx = d * 2.6; sfx.slash(); sfx.cutter(); Cam.shake(3, 10); b.after = 30;
      }
      return false;
    }
    if (b.guardT > 0) { b.guardT--; return false; }
    if (b.after > 0) { b.after--; return false; }
    return true;
  } },
  { id: 'plunge', w: 2, p2: true, ok: b => b.on, run(b, t) {
    if (t === 1) b.tele = 14;
    if (t === 14) bossLeap(b, -7, 46, 2.6);
    return t > 18 && b.on;
  } },
  { id: 'stars', w: 2, p2: true, run(b, t) {
    if (t === 1) { b.tele = 20; b.warn = 20; }
    if (t === 20) for (let i = 0; i < 4; i++) { const x = clamp(cx(P) + (i - 1.5) * 40 + rnd(-8, 8), T * 1.5, W.map.pw - T * 1.5); W.eshots.push({ k: 'icicle', star: true, x: x - 5, y: Math.max(0, Cam.y) - 18, w: 10, h: 12, vx: 0, vy: 0, g: .3, life: 240, dmg: 12, wait: 46 + i * 12 }); }
    return t >= 70;
  } }
];
function updateKnightBoss(b) {
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('어둠 기사가 진심이에요! 막기 자세와 별 비 조심'); }
  b.landed = bossBody(b, {});
  bossBrain(b, KNIGHT_ACTS, [40, 24]);
  bossTouch(b, b.dashT > 0 ? 20 : 16);
}
// 수정 골렘 (1-9): ① 수정 조각 던지기(포물선, 떨어진 자리에 별 파편) ② 땅을 굴러 앞쪽으로 수정 가시가 줄줄이
// ③ 몸을 말아 굴러오기 → 벽에 쾅! 어질어질 + 천장에서 고드름 ④ 뛰어 내려찍기(양옆 수정 물결)
// ⑤ 화나면 양쪽으로 수정 가시 ⑥ 화나면 몸이 빛나며 수정 비(그림자가 먼저)
function crystalSpikes(b, d, from, delay) {
  const fy = b.y + b.h;
  for (let i = 0; i < 8; i++) {
    const x = cx(b) + d * (from + i * 22); if (x < T * 1.3 || x > W.map.pw - T * 1.3) break;
    W.eshots.push({ k: 'gspike', crys: true, stay: true, x: x - 6, y: fy - 28, w: 12, h: 28, vx: 0, vy: 0, life: 26, life0: 26, dmg: 14, wait: delay + i * 6, base: fy,
      onFire: s => { sfx.freeze(); FX.burst(cx(s), s.base, '#a8f0ff', 6, 1.8); } });
  }
}
const CRYSTAL_ACTS = [
  { id: 'shards', w: 3, run(b, t) {
    if (t === 1) b.tele = 26;
    if (t === 26) {
      const n = b.phase === 1 ? 3 : 4;
      for (let i = 0; i < n; i++) { const dx = cx(P) - cx(b) + (i - (n - 1) / 2) * 36 + rnd(-8, 8); W.eshots.push({ k: 'icicle', shard: true, x: cx(b) - 5 + b.face * 12, y: b.y + 4, w: 10, h: 10, vx: dx / 52, vy: -5.4 - i * .25, g: .22, life: 220, dmg: 12 }); }
      sfx.bombThrow(); sfx.freeze(); b.vx = -b.face * .6;
    }
    return t >= 56;
  } },
  { id: 'spikes', w: 2, ok: b => b.on, run(b, t) {
    if (t === 1) { b.tele = 24; b.warn = 24; b.lockFace = true; }
    if (t === 24) { sfx.stone(); Cam.shake(2.5, 8); FX.dust(cx(b) + b.face * 16, b.y + b.h, 5); crystalSpikes(b, b.face, 28, 20); dropBits(cx(b) - b.face * 16, b.y + 4, 1); }
    return t >= 24 + 20 + 8 * 6 + 14;
  } },
  { id: 'roll', w: 2, ok: b => b.on, run(b, t) {
    return bossRush(b, t, { warn: 30, sp: 3.6, max: 130, spin: .32, dizzy: 70, dust: 'rgba(168,240,255,.8)', onWall: () => icicles(b.phase === 1 ? 3 : 4) });
  } },
  { id: 'leap', w: 1.5, ok: b => b.on, run(b, t) {
    if (t === 1) b.tele = 14;
    if (t === 14) bossLeap(b, -7, 46, 2.6);
    return t > 18 && b.on;
  } },
  { id: 'spikes2', w: 2, p2: true, ok: b => b.on, run(b, t) {
    if (t === 1) { b.tele = 30; b.warn = 30; }
    if (t === 30) { sfx.stone(); sfx.boom(); Cam.shake(3.5, 10); FX.dust(cx(b), b.y + b.h, 8); crystalSpikes(b, -1, 26, 16); crystalSpikes(b, 1, 26, 16); }
    return t >= 30 + 16 + 8 * 6 + 14;
  } },
  { id: 'rain', w: 2, p2: true, run(b, t) {
    if (t === 1) { b.tele = 24; b.warn = 24; sfx.freeze(); }
    if (t === 24) { Cam.shake(2.5, 10); sfx.boom(); icicles(5); }
    return t >= 80;
  } }
];
function updateCrystalBoss(b) {
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('수정 골렘이 빛나요! 양쪽 가시와 수정 비 조심'); }
  b.landed = bossBody(b, { crys: true });
  bossBrain(b, CRYSTAL_ACTS, [42, 26]);
  bossTouch(b, b.keepVx ? 18 : 14);
}
const bitCount = () => W.items.reduce((n, i) => n + (i.kind === 'bit'), 0);
function icicles(n) {
  for (let i = 0; i < n; i++) {
    const x = clamp(cx(P) + (i - (n - 1) / 2) * 44 + rnd(-10, 10), T * 1.5, W.map.pw - T * 1.5);
    W.eshots.push({ k: 'icicle', x: x - 4, y: Math.max(0, Cam.y) - 18, w: 8, h: 16, vx: 0, vy: 0, g: .3, life: 240, dmg: 12, wait: 46 + i * 12 });
  }
}
const SEAB = seaBosses({ W, Loop, item: (...a) => item(...a), P: () => P, vh: () => view.vh, cx, cy, T, sfx, FX, Cam, rnd, clamp, bossBrain, bossTouch, dropBits, toast, hurtPlayer, overlap, moveX: (...a) => moveX(...a), ABILITY, setArmor: m => { armorMask = m; }, song: k => Sound.play(k), tale: (set, bgm, cb) => { if (scene !== 'play') return; if (W.rush) { Sound.play(bgm); cb(); return; } startStory(set, () => { scene = 'play'; document.body.classList.remove('story'); bPause.textContent = '일시정지'; Sound.play(bgm); cb(); }); } });
// 구역 장치 묶음: 같은 이름의 일을 차례로 시킨다
const propSet = L => { const all = n => (...a) => { let r = false; for (const q of L) if (q[n]) r = q[n](...a) || r; return r; }; return { reset: all('reset'), skip: all('skip'), land: all('land'), update: all('update'), drawBack: all('drawBack'), draw: all('draw'), drawFront: all('drawFront'), drawDark: all('drawDark'), add: (...a) => L.some(q => q.add(...a)) }; };
const PROP = propSet([seaProps, kelpProps, pearlProps, deepProps, iceProps, cityProps, palaceProps, stormProps, moonProps, scrapProps, gearProps, neonProps, stationProps, mirrorProps, forestProps, keepProps, throneProps, skyProps, flipProps, orbProps, ruinProps, starProps, jailProps, duskProps, gateProps, heartProps, () => ({ add: () => false, draw(g, x, w, t) { drawHoles(g, W, t); } })].map(f => f({ drawHero: o => drawKarbai(o), toast, shot, damageEnemy: (...a) => damageEnemy(...a), moveY: (...a) => moveY(...a), frame: () => Loop.frame, capture: a => capture(a), breakTile: (x, y) => breakTile(x, y), repaint: (x, y) => repaintTiles(x, y), Input, W, P: () => P, T, cx, cy, sfx, FX, Cam, rnd, clamp, overlap, item, hurtPlayer, spawnEnemy, ABILITY, bitCount: () => bitCount(), moveX, gotCrystal: id => Save.stage(W.stage.id).crystals.includes(id) })));
function updateBoss() {
  const b = W.boss; if (!b) return;
  if (b.dead) {
    b.deadT++;
    if (b.deadT % 8 === 0 && b.deadT < 100) { FX.burst(b.x + rnd(0, b.w), b.y + rnd(0, b.h), '#ffb347', 14, 3); sfx.boom(); Cam.shake(3, 10); }
    if (b.deadT === 110) { W.boss = null; stageClear(); }
    return;
  }
  if (b.intro > 0) { b.intro--; return; }
  b.t++; if (b.flash > 0) b.flash--; if (b.tele > 0) b.tele--; if (b.warn > 0) b.warn--;
  if (!b.lockFace) b.face = Math.sign(cx(P) - cx(b)) || -1;
  const U = { snow: updateSnowBoss, cactus: updateCactusBoss, magma: updateMagmaBoss, shroom: updateShroomBoss, thunder: updateThunderBoss, ghost: updateGhostBoss, knight: updateKnightBoss, crystal: updateCrystalBoss, ...SEAB };
  (U[b.k] || updateDummyBoss)(b);
}
/** 총알이 보스(또는 쌍둥이의 다른 쪽)에 닿았나 */
function onBoss(s) { const b = W.boss, w = W.twin; if (!b) return false; if (!b.duo) return overlap(s, b); b.hitO = !(b.down > 0) && overlap(s, b) ? b : w && !(w.down > 0) && overlap(s, w) ? w : null; return !!b.hitO; }
function hitBoss(dmg, big = 1) {
  if (W.boss && W.boss.duo) {   // 쌍둥이: 저마다 체력이 따로다
    const b = W.boss, o = b.hitO; if (!o || b.dead || b.intro > 0) return false; const r = b.duo(dmg, big, o); if (!r) return false; b.hp = r.hp; FUN.boss.hit(r.d); sfx.hit(); Loop.hitstop = Math.max(Loop.hitstop, 4); Cam.shake(2, 6); FX.text(cx(o), o.y - 16, String(r.d), '#ffe066'); if (b.hp <= 0) { b.dead = true; Loop.slowT = 90; sfx.boom(); FUN.boss.die(); W.eshots = []; } return true;
  }
  const b = W.boss; if (!b || b.dead || b.intro > 0 || b.flash > 0 || b.under > 0) return false;
  if (b.guardT > 0) {   // 어둠 기사 막기 자세: 막고 곧 되받아친다
    b.guardT = 0; b.counter = 12; b.flash = 6; sfx.guard(); Loop.hitstop = Math.max(Loop.hitstop, 3);
    FX.stars(cx(b) - b.face * 4, cy(b), 6, '#9fd0ff'); FX.text(cx(b), b.y - 6, '막기!', '#9fd0ff'); return true;
  }
  if (b.shell > 0) {   // 껍데기를 쓰고 있으면 튕겨 낸다. 자꾸 때리면 껍데기가 벗겨진다
    b.shell -= dmg; b.hp = Math.max(1, b.hp - Math.max(1, Math.round(dmg * .15))); b.flash = 8; sfx.guard(); Loop.hitstop = Math.max(Loop.hitstop, 2); FX.stars(cx(b), b.y, 3, '#ffe066'); FX.text(cx(b), b.y - 12, '팅!', '#ffe9a0'); return true;
  }
  if (b.veil > 0) { b.wear = (b.wear || 0) + dmg; b.hp = Math.max(1, b.hp - Math.max(1, Math.round(dmg * .15))); b.flash = 8; sfx.guard(); FX.text(cx(b), b.y - 12, '팅…', '#ffd0f0'); if (!b.told) { b.told = true; toast('진주 막이 지켜 줘요. 진주를 되돌려 깨뜨려요!', 2200); } return true; }
  if (b.onHit && b.onHit(dmg)) return true;   // 문 두드리기처럼 맞을 때 하는 일이 따로 있는 보스
  if (b.steel && !(b.dizzy > 0)) { b.hp = Math.max(1, b.hp - Math.max(1, Math.round(Math.min(dmg, 20) * .2))); b.flash = 8; sfx.guard(); FX.stars(cx(b), cy(b), 3, '#ffe066'); FX.text(cx(b), b.y - 12, '팅!', '#ffe9a0'); if (!b.told) { b.told = true; toast(b.steelMsg || '철갑이 단단해요. 켜진 기계 밑으로 불러들여요!', 2400); } return true; }
  if (b.roots && !(b.dizzy > 0)) { b.hp = Math.max(1, b.hp - Math.max(1, Math.round(dmg * .15))); b.flash = 8; sfx.flap(); FX.text(cx(b), b.y - 4, '사락…', '#c8f0a0'); if (!b.told) { b.told = true; toast('몸은 잎이 두꺼워요. 땅에 박힌 뿌리를 끊어요!', 2200); } return true; }
  if (b.guardF && !(b.dizzy > 0) && Math.sign(cx(P) - cx(b)) === b.face) { b.hp = Math.max(1, b.hp - Math.max(1, Math.round(dmg * .1))); b.flash = 8; sfx.guard(); Loop.hitstop = Math.max(Loop.hitstop, 2); FX.stars(cx(b) + b.face * 24, cy(b), 4, '#ffe066'); FX.text(cx(b), b.y - 12, '팅!', '#ffe9a0'); if (!b.told) { b.told = true; toast(b.guardMsg || '앞은 방패가 막아요. 등의 보석을 노려요!', 2200); } return true; }
  if (W.tru && !W.lit) dmg = Math.round(dmg * 1.3);
  if (b.cap) dmg = Math.min(dmg, (b.dizzy > 0 ? b.cap * 1.5 : b.cap) * big * (W.tru && !W.lit ? 1.2 : 1));   // 살가죽이 두꺼운 보스는 센 기술도 한 번에 크게 다치지 않는다
  if ((b.dizzy > 0 || b.naked > 0) && SEA_DRAW[b.k]) dmg = Math.round(dmg * 1.5);   // 바다 보스는 어질어질할 때 더 아프다
  dmg = FUN.boss.counter(dmg);
  if (b.in) dmg = Math.min(b.hp - 1, dmg);   // 고래 배 속: 마지막 한 방은 밖에서
  b.hp -= dmg; b.flash = 10; sfx.hit(); FUN.boss.hit(dmg);
  if (b.on && !b.keepVx && b.k !== 'thunder' && b.k !== 'ghost' && !SEA_DRAW[b.k] && dmg >= 10) { const v = b.vx; b.vx = (Math.sign(cx(b) - cx(P)) || 1) * Math.min(4, dmg * .15); moveX(W.map, b); b.vx = v; } Loop.hitstop = Math.max(Loop.hitstop, 4); Cam.shake(2, 6); FX.text(cx(b), b.y - 6, String(dmg), '#ffe066');
  if (b.hp <= 0 && b.onZero && b.onZero()) return true;
  if (b.hp <= 0) { b.hp = 0; b.dead = true; Loop.slowT = 90; sfx.boom(); FUN.boss.die(); W.eshots = []; }
  return true;
}
function updateEShots() {
  for (const s of W.eshots) {
    if (W.tz > 0) continue;
    if (s.wait > 0) { s.wait--; if (s.wait === 0 && s.onFire) s.onFire(s); continue; }
    s.life--; s.x += s.vx; s.y += s.vy; if (s.g) s.vy += s.g;
    if (s.k === 'inkball' && (s.life === 1 || solidT(W.map.get(Math.floor(cx(s) / T), Math.floor(cy(s) / T))))) { s.life = 0; FX.burst(cx(s), cy(s), '#a88ae8', 8, 1.6); if (s.bit && bitCount() < 6) W.items.push(item('bit', cx(s) - 5, cy(s) - 5, { vx: 0, vy: -1 })); }
    if (s.k === 'seed' && s.life === 1) { sfx.puff(); FX.burst(cx(s), cy(s), '#c8f08a', 10, 2); const n = W.boss && W.boss.phase === 2 ? 6 : 4; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n + .4; W.eshots.push({ k: 'leaf', x: cx(s) - 5, y: cy(s) - 5, w: 10, h: 10, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, life: 46, dmg: 7 }); } if (bitCount() < 6) W.items.push(item('bit', cx(s) - 5, cy(s) - 5, { vx: 0, vy: -1 })); }
    if (s.k === 'coin' && s.vy > 0 && s.y + s.h > W.map.ph - 3 * T) { s.life = 0; FX.burst(cx(s), cy(s), '#ffe066', 5, 1.4); if (s.bit && bitCount() < 6) W.items.push(item('bit', cx(s) - 5, s.y - 4, { vx: 0, vy: -1.5 })); }
    if (s.k === 'icicle') {
      if (solidT(W.map.get(Math.floor(cx(s) / T), Math.floor((s.y + s.h) / T))) || s.y > W.map.ph) {
        s.life = 0; FX.burst(cx(s), s.y + s.h, s.star ? '#ffe066' : s.rock ? '#8a7470' : '#bfeeff', 10, 2); if (s.rock) { FX.burst(cx(s), s.y + s.h, '#ff8a3a', 5, 1.6); sfx.stone(); } else if (s.star) sfx.spark(); else sfx.freeze(); Cam.shake(1.5, 5);
        if (Math.random() < .5 && bitCount() < 6) W.items.push(item('bit', cx(s) - 5, s.y, { vx: rnd(-1, 1), vy: -2.5 }));
      }
    } else if (s.k === 'spore') {
      s.vy = Math.min(.55, s.vy + .06); s.vx *= .985; s.x += Math.sin(s.life * .07 + s.sw) * .35;
      if (solidT(W.map.get(Math.floor(cx(s) / T), Math.floor((s.y + s.h) / T)))) { s.life = 0; FX.burst(cx(s), s.y + s.h, '#e8a8ff', 6, 1.2); }
    } else if (s.k === 'drop') {
      if (solidT(W.map.get(Math.floor(cx(s) / T), Math.floor((s.y + s.h) / T))) || s.y > W.map.ph) { s.life = 0; FX.burst(cx(s), s.y + s.h, '#9fd8ff', 4, 1); }
    } else if (s.k === 'orb' || s.k === 'swave') {
      if (solidT(W.map.get(Math.floor((s.vx > 0 ? s.x + s.w : s.x) / T), Math.floor(cy(s) / T)))) { s.life = 0; FX.burst(cx(s), cy(s), s.k === 'orb' ? '#c8a8ff' : '#b8b0ff', 8, 1.8); if (s.k === 'swave' && bitCount() < 5) W.items.push(item('bit', cx(s) - 5 - Math.sign(s.vx) * 10, s.y, { vx: -Math.sign(s.vx), vy: -3 })); }
    } else if (s.k === 'roller') {
      s.rot += s.vx * .12;
      if (s.tumble && s.vy > 0 && solidT(W.map.get(Math.floor(cx(s) / T), Math.floor((s.y + s.h) / T)))) { s.y = Math.floor((s.y + s.h) / T) * T - s.h; s.vy = -rnd(2.4, 3.6); }
      if (solidT(W.map.get(Math.floor((s.vx > 0 ? s.x + s.w : s.x) / T), Math.floor(cy(s) / T)))) {
        s.life = 0; FX.burst(cx(s), cy(s), '#ffffff', 16, 2.6); sfx.boom(); Cam.shake(2, 8);
        for (const v of [-1.2, 1.2]) if (bitCount() < 6) W.items.push(item('bit', cx(s) - 5, s.y - 6, { vx: v, vy: -3 }));
      }
    } else if (s.k === 'ball') {
      const tile = W.map.get(Math.floor(cx(s) / T), Math.floor((s.y + s.h) / T));
      if (solidT(tile) || s.y > W.map.ph) {
        s.life = 0; FX.burst(cx(s), s.y + s.h, s.snow ? '#ffffff' : s.magma ? '#ff6a3a' : '#ffb347', 14, 2.6); sfx.boom(); Cam.shake(2.5, 8);
        // 착탄하면 흡입 가능한 별 파편이 튄다 → 빨아들여 유성탄으로 반격
        for (const v of [-1.4, 1.4]) if ((!s.snow && !s.magma && !s.few) || bitCount() < 6) W.items.push(item('bit', cx(s) - 5, s.y - 10, { vx: v, vy: -3 }));
      }
    } else if (s.k === 'needle') { s.ang = Math.atan2(s.vy, s.vx); if (solidT(W.map.get(Math.floor(cx(s) / T), Math.floor(cy(s) / T))) || s.y > W.map.ph) { s.life = 0; FX.burst(cx(s), cy(s), '#cfe8a0', 4, 1.2); } }
    else if (s.k === 'flame' || s.k === 'wave') { if (solidT(W.map.get(Math.floor(cx(s) / T), Math.floor(cy(s) / T)))) s.life = 0; }
    if (s.life > 0 && !s.stay && W.shots.some(u => u.k === 'umbrella' && overlap(u, s))) { s.life = 0; FX.stars(cx(s), cy(s), 4, '#ffd27a'); sfx.guard(); }
    if (s.life > 0 && P.mir > 0 && mirCatch(s)) continue;
    if (s.life > 0 && P.state === 'guard' && !s.stay && s.vx !== undefined && overlap(P, s) && popcount(kitNow(1)) === 9) {   // 완성한 방패: 날아온 것을 되돌려 준다
      s.life = 0; sfx.guard(); FX.stars(cx(s), cy(s), 5, '#9fe8ff'); const v = Math.hypot(s.vx, s.vy) || 2; shot({ k: 'puff', x: cx(s) - 6, y: cy(s) - 5, w: 12, h: 10, vx: -s.vx / v * 4.4 || P.face * 4.4, vy: -s.vy / v * 4.4, life: 60, dmg: 18, breaks: [4] }); continue; }
    if (s.life > 0 && overlap(P, s)) { if (hurtPlayer(s.dmg, cx(s)) && !s.stay) s.life = 0; }
  }
  W.eshots = W.eshots.filter(s => s.life > 0);
}

/* =========================================================
   11. 플레이어 공격(투사체/판정)
   ========================================================= */
// shot: { k, x,y,w,h, vx,vy, g, life, dmg, breaks:[타일코드], pierce, follow:{ox,oy}, wallStop, hits:Set, tick }
function shot(o) { const s = Object.assign({ vx: 0, vy: 0, g: 0, life: 20, dmg: 10, breaks: [4], pierce: false, wallStop: true, tick: 0, hits: new Set(), t: 0 }, o); if (P && P.pl && !s.follow && Math.hypot(cx(s) - cx(P), cy(s) - cy(P)) < 64) { const [X, Y] = W.starTurn(P, cx(s), cy(s)), c = Math.cos(P.pa), n = Math.sin(P.pa), vx = s.vx, vy = s.vy; s.x = X - s.w / 2; s.y = Y - s.h / 2; s.vx = vx * c - vy * n; s.vy = vx * n + vy * c; s.ra = P.pa; } W.shots.push(s); return s; }
function breakTile(x, y) {
  const v = W.map.get(x, y);
  W.map.set(x, y, 0); repaintTiles(x, y); FX.burst(x * T + 8, y * T + 8, TILE_COL[v] || '#fff', 8, 2); sfx.break();
  if (v === 4) FX.stars(x * T + 8, y * T + 8, 3);
}
function updateShots() {
  for (const s of W.shots) {
    s.t++; s.life--;
    // ---- 특수 투사체: 얼음 블록 / 폭탄 / 중력장 ----
    if (s.k === 'icecube') { updateIceCube(s); continue; }
    if (s.k === 'bomb') {
      s.vy = Math.min(6, s.vy + .3); moveX(W.map, s); if (s.wall) s.vx = 0; moveY(W.map, s); if (s.on) s.vx *= .8;
      const hitE = s.thrown && (W.enemies.some(e => !e.dead && overlap(s, e)) || (W.boss && !W.boss.dead && overlap(s, W.boss)));
      if (--s.fuse <= 0 || hitE) explode(s);
      continue;
    }
    if (s.k === 'field') {
      const fx = cx(s), fy = cy(s);
      const pull = o => { const dx = fx - cx(o), dy = fy - cy(o), d = Math.hypot(dx, dy) || 1; if (d < 70) { o.x += dx / d * 1.3; o.y += dy / d * 1.3; } };
      for (const e of W.enemies) if (!e.dead) pull(e);
      for (const it of W.items) if (it.inh) pull(it);
      if (s.t % 3 === 0) FX.add({ x: fx + rnd(-30, 30), y: fy + rnd(-30, 30), vx: 0, vy: 0, life: 14, max: 14, k: 'star', r: 1.4, c: '#c9a0ff' });
    }
    if (s.k === 'star' && (s.lv || 1) >= 2 && s.t % (6 - Math.min(4, s.lv)) === 0) { const L = STAR_LV[s.lv]; FX.add({ x: cx(s) + rnd(-s.w / 3, s.w / 3), y: cy(s) + rnd(-s.h / 3, s.h / 3), vx: -s.vx * .2, vy: rnd(-.6, .6), life: 18, max: 18, k: 'star', r: 1 + s.lv * .4, c: L.col }); }
    if (s.follow) { s.x = P.x + P.w / 2 + s.follow.ox * P.face - s.w / 2; s.y = P.y + s.follow.oy; if (P.pl) { const [X, Y] = W.starTurn(P, cx(s), cy(s)); s.x = X - s.w / 2; s.y = Y - s.h / 2; s.ra = P.pa; } }
    else if (s.k !== 'field') {
      if (s.k === 'boomerang' && s.t > 22) { const dx = cx(P) - cx(s), dy = cy(P) - cy(s), d = Math.hypot(dx, dy) || 1; s.vx += dx / d * .5; s.vy += dy / d * .5; s.vx *= .94; s.vy *= .94; if (d < 12) { s.life = 0; } }
      s.vy += s.g; s.x += s.vx; s.y += s.vy;
    }
    if (s.k === 'bubble') { s.vx *= .972; s.vy = s.vy * .97 - .012; if (s.life === 1) FX.burst(cx(s), cy(s), '#d8f8ff', 6, 1.4); }
    if (s.k === 'flame') {
      s.vy -= .045; s.vx *= .97;
      if (s.t % 3 === 0) FX.add({ x: cx(s) + rnd(-2, 2), y: cy(s), vx: rnd(-.2, .2), vy: -rnd(.3, .9), g: -.01, life: 12, max: 12, r: rnd(.8, 1.5), c: '#ffd04a' });
      if (s.life === 1) FX.add({ x: cx(s), y: cy(s), vx: rnd(-.2, .2), vy: -.6, life: 26, max: 26, r: 3.5, c: 'rgba(90,80,80,.5)', k: 'puff' });
    } else if (s.k === 'frost') {
      s.vx *= .975; s.vy += .012;
      if (s.t % 4 === 0) FX.add({ x: cx(s), y: cy(s), vx: s.vx * .2, vy: rnd(-.2, .1), life: 20, max: 20, r: rnd(2.5, 4), c: 'rgba(220,245,255,.55)', k: 'puff' });
    }
    // 타일 상호작용
    let hitWall = false;
    tilesIn(s, (x, y) => { const v = W.map.get(x, y); if (s.breaks.includes(v)) { breakTile(x, y); if (!s.pierce) hitWall = true; } else if (solidT(v)) hitWall = true; });
    if (hitWall && s.wallStop) { s.life = 0; FX.burst(cx(s), cy(s), '#fff', 5, 1.5); if (s.k === 'boomerang') { s.life = 30; s.t = 99; s.vx *= -1; } }
    if (s.k === 'voidorb' && s.life <= 0) { shot({ k: 'field', x: cx(s) - 35, y: cy(s) - 35, w: 70, h: 70, life: 110, dmg: 4, breaks: [], pierce: true, wallStop: false, tick: 12 }); sfx.void(); }
    // 적
    if (s.tick > 0 && s.t % s.tick === 0) s.hits.clear();
    for (const e of W.enemies) {
      if (e.dead || s.hits.has(e) || !overlap(s, e)) continue;
      s.hits.add(e);
      if (s.k === 'frost') { freezeEnemy(e); continue; }
      if (s.k === 'bubble' && !e.big && !(e.trap > 0)) { trapEnemy(e); if (!s.pierce) { s.life = 0; break; } continue; }
      if (s.fx !== undefined && fistOnHit(s, e)) continue;
      if (s.k === 'punch' || s.k === 'uppercut' || s.k === 'dpspin' || s.k === 'rushfist') { Loop.hitstop = Math.max(Loop.hitstop, s.combo === 3 || s.k !== 'punch' ? 5 : 3); FX.stars(cx(e), cy(e), 3, s.col || '#fff'); }
      const hd = Math.sign(s.vx || P.face) || 1;
      damageEnemy(e, s.dmg, hd);
      impact(clamp(cx(s), e.x, e.x + e.w), clamp(cy(s), e.y, e.y + e.h), hd, s.dmg, s.el || (s.k === 'flame' || s.k === 'burn' ? 'fire' : P.ability));
      if (!e.dead && (s.k === 'flame' || s.k === 'burn' || s.fx === 'burn')) e.burn = 100;
      if (s.follow && s.dmg >= 8 && P.on && P.state !== 'rush' && P.state !== 'burn') P.vx -= hd * .5;   // 때린 반동
      if (s.cook && e.dead && !e.cooked) { e.cooked = true; W.items.push(item('food', cx(e) - 5, e.y - 4, { vx: rnd(-1, 1), vy: -3 })); }
      if (s.k === 'star' && (s.lv || 1) >= 3) { FX.burst(cx(e), cy(e), STAR_LV[s.lv].col, 8 + s.lv * 2, 2.5); Cam.shake(1.5 + s.lv * .4, 6); }
      if (!s.pierce) { s.life = 0; break; }
    }
    // 적 탄환 상쇄 (공기탄·유성탄·냉기·빔)
    if (s.k === 'cannon' && s.el === 'bomb' && s.life <= 0) explode(s);
    if (['puff', 'star', 'frost', 'wavebeam', 'slash', 'cannon', 'bubble'].includes(s.k)) for (const es of W.eshots) if (es.k === 'flame' && overlap(s, es)) { es.life = 0; FX.burst(cx(es), cy(es), s.k === 'frost' ? '#bfeeff' : '#ffb347', 6); }
    if (W.boss && s.dmg > 0 && s.life > 0 && !s.hits.has('boss') && onBoss(s)) { const B = W.boss.hitO || W.boss; if (hitBoss(s.dmg, s.big && s.k === 'scrap' ? 2 : 1)) { s.hits.add('boss'); impact(clamp(cx(s), B.x, B.x + B.w), clamp(cy(s), B.y, B.y + B.h), Math.sign(s.vx || P.face) || 1, s.dmg, s.el || (s.k === 'flame' || s.k === 'burn' ? 'fire' : P.ability)); if (!s.pierce) s.life = 0; } }
    if (s.x < -50 || s.x > W.map.pw + 50) s.life = 0;
  }
  for (const s of W.shots) if (s.k === 'star' && s.life <= 0 && !s.banged) { s.banged = true; FX.add({ k: 'bang', x: cx(s), y: cy(s), r: s.w, life: 22, max: 22 }); if (s.x > -40 && s.x < W.map.pw + 40) sfx.boom(); }
  W.shots = W.shots.filter(s => s.life > 0);
}
// 냉기에 맞은 적 → 얼음 블록. 걸어가서 밀면 미끄러지며 다른 적을 친다
function freezeEnemy(e) {
  e.dead = true; sfx.freeze(); FX.burst(cx(e), cy(e), '#e8fbff', 8, 1.5);
  shot({ k: 'icecube', x: cx(e) - 7, y: e.y + e.h - 14, w: 14, h: 14, vx: 0, vy: 0, idle: true, life: 600, dmg: 0, breaks: [], pierce: true, wallStop: false });
}
function updateIceCube(s) {
  s.vy = Math.min(6, s.vy + .3); moveX(W.map, s);
  if (s.wall && !s.idle) { s.life = 0; FX.burst(cx(s), cy(s), '#bfeeff', 12, 2.2); sfx.break(); return; }
  moveY(W.map, s);
  if (s.y > W.map.ph + 20) { s.life = 0; return; }
  if (s.idle) {
    if (overlap(P, s)) {
      const side = Math.sign(cx(s) - cx(P));
      if (Math.abs(P.vx) > .4 && Math.sign(P.vx) === side) { s.idle = false; s.vx = side * 4.8; s.dmg = 22; sfx.slide(); Cam.shake(1, 4); }
      else if (P.on && Math.abs(cy(P) - cy(s)) < 10) { P.x = side > 0 ? s.x - P.w : s.x + s.w; P.vx = 0; }
    }
    if (s.life < 90 && s.t % 6 < 3) s.blink = true; else s.blink = false;
    return;
  }
  s.life = Math.max(s.life, 60);
  for (const e of W.enemies) if (!e.dead && !s.hits.has(e) && overlap(s, e)) { s.hits.add(e); damageEnemy(e, s.dmg, Math.sign(s.vx)); }
  if (W.boss && !s.hits.has('boss') && onBoss(s)) { if (hitBoss(s.dmg, s.big && s.k === 'scrap' ? 2 : 1)) { s.hits.add('boss'); s.life = 0; FX.burst(cx(s), cy(s), '#bfeeff', 12, 2.2); } }
}

/* =========================================================
   12. 플레이어 — 썬글라스맨
   ========================================================= */
const PH = { grav: .34, maxFall: 5.8, walk: 1.7, run: 3.0, acc: .28, airAcc: .2, fric: .66, airFric: .93,
  jump: -6.3, jump2: -5.9, jumpFull: -5.2, cut: -2.4, coyote: 6, buffer: 7, hGrav: .12, hFall: 1.05, hFlap: -2.7, hRun: 1.25, fullRun: 1.25 };
function makePlayer(x, y, old) {
  return { x, y, w: 12, h: 14, vx: 0, vy: 0, face: 1, on: false, state: 'normal', t: 0,
    hp: old ? old.hp : hpNow(), maxHp: hpNow(), ability: old ? old.ability : null, mouth: [], crouch: false,
    coy: 0, buf: 0, inv: 0, candy: 0, sqx: 1, sqy: 1, anim: 0, topY: y, drop: 0, god: old ? old.god : false,
    inhT: 0, capT: 0, abT: 0, charge: 0, swT: 0, newAb: null, hurtT: 0, rollT: 0, slideT: 0, burnT: 0, stoneT: 0,
    spawn: { x, y }, safe: { x, y }, safeT: 0 };
}
const full = () => P.mouth.length > 0;
function setH(h) { if (P.h !== h) { if (!P.flip) P.y += P.h - h; P.h = h; } }

function splash(x, y, v = 2) { if (y === Infinity) return; sfx.splash(); for (let i = 0; i < 9; i++) FX.add({ x: x + rnd(-8, 8), y: y - 1, vx: rnd(-1.5, 1.5), vy: -rnd(.8, 1.2 + v * .5), g: .14, life: 26, max: 26, r: rnd(1.2, 2.6), k: 'puff', c: 'rgba(225,248,255,.9)' }); }
/** 헤엄: 누르는 쪽으로 어디든 간다. A는 힘차게 위로, 물 위에서는 튀어 오른다 */
function swim(p, inp, dir) {
  const dv = (inp.held.down ? 1 : 0) - (inp.held.up ? 1 : 0), max = full() ? 1.25 : inp.run ? 2.75 : 1.9, k = dir && dv ? .75 : 1;
  p.crouch = false; p.airJ = 1; if (dir) { p.vx += dir * .2 * k; p.face = dir; } else p.vx *= .93; if (dv) p.vy += dv * .2 * k; else p.vy = p.vy * .93 + Math.sin(p.t * .06) * .012;
  const v = Math.hypot(p.vx, p.vy); if (v > max) { const q = Math.max(max, v - .3) / v; p.vx *= q; p.vy *= q; }
  p.stroke = (p.stroke || 0) + .05 + v * .07;
  if (p.t % (v > 1 ? 9 : 40) === 0) FX.add({ x: cx(p) - Math.sign(p.vx || p.face) * 6, y: cy(p) + rnd(-4, 4), vx: rnd(-.2, .2), vy: -rnd(.3, .7), life: 34, max: 34, r: rnd(1, 2), k: 'puff', c: 'rgba(230,250,255,.7)' });
  if (inp.pressed('a')) {
    p.buf = 0; if (p.orb) { const L = Math.hypot(dir, dv) || 1; p.vx = dir / L * 4.2; p.vy = (dir || dv ? dv / L : -1) * 4.4; p.sqx = .84; p.sqy = 1.18; sfx.flap(); FX.burst(cx(p), cy(p), '#e6faff', 6, 1.4); }
    else if (p.y < W.sea + 8) { p.vy = full() ? PH.jumpFull : PH.jump; p.leap = 24; sfx.jump(); splash(cx(p), W.sea, 3); }
    else { p.vy = Math.min(p.vy, full() ? -2.4 : -3.5); p.sqx = .84; p.sqy = 1.18; sfx.flap(); for (let i = 0; i < 4; i++) FX.add({ x: cx(p) + rnd(-6, 6), y: p.y + p.h, vx: rnd(-.5, .5), vy: rnd(.2, .8), life: 24, max: 24, r: rnd(1.4, 2.6), k: 'puff', c: 'rgba(230,250,255,.8)' }); }
  } else if (inp.pressed('b')) { if (full()) spit(); else startAttack(); }
  else if (inp.pressed('x') && p.ability) dropAbility(-p.face * 1.6);
  else if (inp.held.g && !full()) { p.state = 'guard'; sfx.guard(); }
  else if (inp.pressed('up')) { const d = W.doors.find(d => overlap(p, d)); if (d) goDoor(d.to); }
}
function updatePlayer() {
  const p = P, inp = Input, map = W.map, pz = W.starBegin(p), dir0 = (inp.held.right ? 1 : 0) - (inp.held.left ? 1 : 0);
  const dir = pz ? W.starDir(p, dir0) : dir0;
  const wasOn = p.on;
  p.t++;
  if (p.inv > 0) p.inv--;
  if (p.comboT > 0) p.comboT--;
  if (p.candy > 0) { p.candy--; if (p.t % 3 === 0) FX.add({ x: cx(p) + rnd(-6, 6), y: cy(p) + rnd(-6, 6), vy: -.5, life: 16, max: 16, k: 'star', r: 2, c: `hsl(${p.t * 12 % 360},90%,70%)` }); }
  p.buf = inp.pressed('a') ? PH.buffer : Math.max(0, p.buf - 1);
  p.coy = p.on ? PH.coyote : Math.max(0, p.coy - 1);
  if (p.on) p.airJ = p.ability === 'wing' ? 2 : 1;
  if (p.djT > 0) p.djT--;
  if (p.drop > 0) p.drop--;
  let grav = PH.grav, maxFall = PH.maxFall, ctrl = true;

  const jump = (v = PH.jump) => { p.vy = full() ? PH.jumpFull : v; p.buf = 0; p.coy = 0; p.on = false; p.sqx = .72; p.sqy = 1.3; FX.dust(cx(p), p.y + p.h, 3); sfx.jump(); };

  // 물속인가: 머리가 잠기면 헤엄친다
  const top = W.sea, was = p.swim, orb0 = p.orb; p.orb = W.orbs && W.orbs.length ? W.orbs.find(q => q.r > 6 && Math.hypot(cx(p) - q.x, cy(p) - q.y) < q.r) || null : null; p.swim = p.y + 6 > top || !!p.orb;
  if (p.orb && !orb0) { sfx.splash(); FX.burst(cx(p), cy(p), '#c8f4ff', 10, 1.8); p.topY = p.y; } else if (orb0 && !p.orb) {   // 물방울 밖으로 튀어 나간다
    sfx.splash(); FX.burst(cx(p), cy(p), '#c8f4ff', 12, 2.2); p.airJ = Math.max(p.airJ, 1); p.leap = 26; p.vx = clamp(p.vx * 1.4, -3.2, 3.2); if (p.vy < 1) p.vy = p.vy < -1.2 ? -6.1 : -3.6; p.topY = p.y; }
  if (p.swim !== was && was !== undefined) splash(cx(p), top, p.swim ? Math.abs(p.vy) : 2.4); if (p.swim && !was && p.vy > 1.6) p.vy *= .35;
  if (p.leap > 0) p.leap--; if (p.swim) { grav = .03; maxFall = 1.1; } if (p.orb) { grav = 0; if (!dir && !inp.held.up && !inp.held.down) { p.vx += (p.orb.x - cx(p)) * .0016; p.vy += (p.orb.y - cy(p)) * .0016; } if (p.inv === 0) p.safe = { x: p.orb.x0 - 7, y: p.orb.y0 - 7, flip: false }; }
  switch (p.state) {
    case 'hurt': ctrl = false; p.vx *= .95; if (--p.hurtT <= 0) p.state = 'normal'; break;
    case 'swallow':
      ctrl = false; p.vx *= .8; grav = .2;
      if (--p.swT <= 0) { p.ability = p.newAb; p.state = 'normal'; FX.stars(cx(p), cy(p), 10, ABILITY[p.ability].trim); Cam.shake(2, 8);
        if (!Save.data.abilitiesSeen.includes(p.ability)) { Save.data.abilitiesSeen.push(p.ability); Save.write(); }
        toast(`${elem(p.ability).name} 썬글라스맨!  B 펀치 · B 꾹: ${abilityHelp(p.ability)}`, 3600); }
      break;
    case 'slide':
      ctrl = false; p.vx = p.face * Math.max(1, 3.8 * p.slideT / 22); if (p.t % 3 === 0) FX.dust(cx(p) - p.face * 6, p.y + p.h, 1);
      if (--p.slideT <= 0 || p.wall) { p.state = 'normal'; }
      break;
    case 'roll':
      ctrl = false; p.vx = p.face * 3.3; p.inv = Math.max(p.inv, 2);
      if (--p.rollT <= 0) { p.state = 'guard'; p.vx = 0; }
      break;
    case 'guard':
      ctrl = false; p.vx *= .6;
      if (inp.pressed('b') && !full()) { p.state = 'normal'; special('cannon'); break; }
      if (p.swim) p.vy *= .8; if (!inp.held.g || !(p.on || p.swim)) p.state = 'normal';
      else if (inp.pressed('left') || inp.pressed('right')) { p.face = inp.held.left ? -1 : 1; p.state = 'roll'; p.rollT = 18; sfx.dash(); FX.dust(cx(p), p.y + p.h, 4, -p.face); }
      break;
    case 'inhale': ctrl = false; if (p.on) p.vx *= .7; else airDrift(dir); doInhale(); break;
    case 'hover':
      { // 공중 부양 중 좌우 이동 (윙은 빠른 비행)
        const wing = p.ability === 'wing', max = wing ? 2.5 : PH.hRun;
        grav = wing ? .1 : PH.hGrav; maxFall = wing ? .9 : PH.hFall;
        if (dir) { p.vx += dir * (wing ? .26 : .18); p.face = dir; } else p.vx *= .92;
        if (Math.abs(p.vx) > max) p.vx = Math.sign(p.vx) * Math.max(max, Math.abs(p.vx) - .2);
        if (inp.pressed('a')) { p.vy = Math.min(p.vy, wing ? -3.4 : PH.hFlap); p.sqx = 1.2; p.sqy = .88; sfx.flap(); FX.dust(cx(p) - p.face * 6, p.y + p.h, 1); }
      }
      if (inp.pressed('x') && p.ability) dropAbility(-p.face * 1.6);
      if (inp.pressed('b') && p.ability === 'wing') { if (inp.held.down) { p.state = 'dive'; startDive(); } else abilityPress(); }
      else if (inp.pressed('b')) { // 공기탄 발사 + 부양 해제
        p.state = 'normal'; shot({ k: 'puff', x: cx(p) + p.face * 8 - 6, y: p.y + 2, w: 12, h: 10, vx: p.face * 3.8, life: 18, dmg: 10, breaks: [4] }); sfx.puff();
        FX.add({ x: cx(p) + p.face * 10, y: p.y + 6, vx: p.face * 2.5, life: 14, max: 14, k: 'puff', r: 5, c: 'rgba(230,250,255,.9)' });
      }
      break;
    case 'ability': ctrl = abilityHold(); airDrift(dir); if (p.float && p.state === 'ability') { grav = .06; maxFall = .9; } break;
    case 'punch': {
      ctrl = false; p.abT++; if (p.on) p.vx *= .7; else { airDrift(dir); grav = .22; }
      if (inp.pressed('b')) p.pBuf = 8; else if (p.pBuf > 0) p.pBuf--;
      if (!inp.held.b) p.bRel = true;   // 한 번 뗐다가 다시 누른 B는 연타(다음 펀치)로 본다
      // B를 펀치 때부터 계속 꾹 누르고 있으면: 능력 없음 → 흡입 / 능력 있음 → 능력 고유 기술
      if (p.combo === 1 && inp.held.b && !p.bRel && p.abT >= 9) {
        if (!p.ability) { p.state = 'inhale'; p.inhT = 0; p.capT = 0; sfx.inhale(); }
        else { p.state = 'normal'; abilityPress(); }
        break;
      }
      if (p.abT > 5 && p.pBuf > 0 && p.combo < 3) { p.pBuf = 0; punch(); break; }
      if (p.abT > (p.combo === 3 ? 14 : 10)) p.state = 'normal';
      break;
    }
    case 'upper': ctrl = false; p.vx *= .9; if (--p.abT <= 0) p.state = 'normal'; break;
    case 'dp':
      ctrl = false; p.abT--; p.vx = p.face * 1.1; if (p.abT > 14) p.inv = Math.max(p.inv, 2);
      if (p.t % 2 === 0) FX.add({ x: cx(p) + rnd(-8, 8), y: cy(p) + rnd(-6, 8), vy: 1, life: 14, max: 14, k: 'star', r: 1.6, c: elem(p.ability).col });
      if (p.abT <= 0) p.state = 'normal';
      break;
    case 'rush':
      ctrl = false; p.vx = p.face * 4.4; if (p.t % 2 === 0) FX.add({ x: cx(p) - p.face * 8, y: cy(p) + rnd(-4, 4), vx: -p.face, life: 12, max: 12, r: 3, c: elem(p.ability).col, k: 'puff' });
      if (--p.abT <= 0 || p.wall) {
        p.state = 'normal'; p.vx *= .4;
        // 달리다가 B를 꾹 누르고 있었으면 돌진이 끝나자마자 흡입으로 이어진다 (전에는 여기서 흡입이 안 나왔다)
        if (inp.held.b && !full()) { if (!p.ability) { p.state = 'inhale'; p.inhT = 0; p.capT = 0; sfx.inhale(); } else abilityPress(); }
      }
      break;
    case 'cast': ctrl = false; if (p.on) p.vx *= .6; else { airDrift(dir); grav = .15; } if (--p.abT <= 0) p.state = 'normal'; break;
    case 'spin':
      ctrl = false; if (p.ability === 'tornado') { if (dir) p.face = dir; grav = inp.held.a ? .05 : .14; maxFall = inp.held.a ? 1 : 2.4; p.vx = p.face * 2.8; } else p.vx = p.face * 2.6; if (p.t % 4 === 0) FX.dust(cx(p), p.y + p.h, 1);
      if (--p.spinT <= 0) { p.state = 'normal'; for (const s of W.shots) if (s.k === 'twister') s.life = 0; }
      break;
    case 'plunge': ctrl = false; p.vx = 0; grav = .6; maxFall = 8; break;
    case 'dive':
      ctrl = false; p.vx = p.face * 3.6; p.vy = 4.6; grav = 0; maxFall = 4.6;
      if (p.t % 2 === 0) FX.add({ x: cx(p) - p.face * 6, y: p.y, vx: -p.face, vy: -1, life: 12, max: 12, k: 'puff', r: 3, c: 'rgba(255,255,255,.8)' });
      if (p.wall) p.state = 'normal';
      break;
    case 'stone':
      ctrl = false; p.vx = 0; grav = .55; maxFall = 8; p.stoneT++;
      { const below = { x: p.x + 1, y: p.y + p.h, w: p.w - 2, h: Math.max(1, p.vy + 1) };
        if (p.vy > 2) tilesIn(below, (x, y) => { const v = map.get(x, y); if (v === 4 || v === 6) breakTile(x, y); }); }
      if ((inp.pressed('b') && p.stoneT > 12) || p.stoneT > 300) { p.state = 'normal'; FX.burst(cx(p), cy(p), '#c9c4bd', 8); }
      break;
    case 'burn':
      ctrl = false; p.vx = p.face * 4.2; p.vy = Math.min(p.vy, .5); grav = .05;
      if (p.t % 2 === 0) FX.add({ x: cx(p) - p.face * 8, y: cy(p) + rnd(-4, 4), vx: -p.face, life: 14, max: 14, r: 4, c: '#ff8c3a', k: 'puff' });
      if (--p.burnT <= 0 || p.wall) p.state = 'normal';
      break;
  }

  if (p.state === 'normal' && p.swim) { if (inp.pressed('down') && full()) swallow(); else swim(p, inp, dir); }
  else if (p.state === 'normal') {
    // 웅크리기
    p.crouch = inp.held.down && p.on && !full() && !p.ability || (inp.held.down && p.on && p.ability && !full());
    if (inp.pressed('down') && full()) swallow();
    const maxV = (full() ? PH.fullRun : (inp.run ? PH.run : PH.walk)) * (p.candy > 0 ? 1.12 : 1);
    if (!p.crouch) {
      const acc = p.on ? p.slick ? .075 : PH.acc : PH.airAcc;
      if (dir) {
        // 달리던 반대쪽으로 방향을 바꾸면: 뒤로 미끄러지는 대신 발을 딛고 브레이크 (먼지 + 브레이크 자세)
        if (p.on && p.vx * dir < -1.2) { if (!(p.skidT > 0)) { FX.dust(cx(p) + Math.sign(p.vx) * 4, p.y + p.h, 3, Math.sign(p.vx)); } p.skidT = 5; p.vx *= .84; if (p.t % 2 === 0) FX.dust(cx(p) + Math.sign(p.vx) * 5, p.y + p.h, 1); }
        p.vx += dir * acc; p.face = dir;
      } else p.vx *= p.on ? p.slick ? .984 : PH.fric : PH.airFric;
      if (Math.abs(p.vx) > maxV) p.vx = Math.sign(p.vx) * Math.max(maxV, Math.abs(p.vx) - .3);
      if (inp.run && p.on && dir && p.t % 6 === 0) FX.dust(cx(p) - p.face * 6, p.y + p.h, 1);
    } else { p.vx *= .7; if (dir) p.face = dir; }

    if (p.crouch && (inp.pressed('a') || inp.pressed('b'))) { // 슬라이딩
      if (p.on && map.get(Math.floor(cx(p) / T), Math.floor((p.y + p.h + 1) / T)) === 2 && inp.pressed('a')) { p.drop = 8; p.y += 1; p.on = false; }
      else { p.state = 'slide'; p.slideT = 22; sfx.slide(); shot({ k: 'slide', follow: { ox: 6, oy: 3 }, w: 14, h: 8, life: 22, dmg: 14, breaks: [4], pierce: true, wallStop: false }); }
    } else if (p.buf && p.coy) jump();
    else if (inp.pressed('a') && !p.on && p.airJ > 0 && !(p.swT > 0)) {   // 2단 점프 (윙은 3단). 날아다니지는 않는다
      p.airJ--; p.vy = full() ? PH.jumpFull : PH.jump2; p.buf = 0; p.djT = 20; p.sqx = .8; p.sqy = 1.25; sfx.flap();
      for (const d of [-1, 1]) FX.add({ x: cx(p) + d * 3, y: p.y + p.h, vx: d * 1.4, vy: .4, life: 14, max: 14, r: 3, c: 'rgba(255,255,255,.85)', k: 'puff' });
      if (p.ability === 'wing') for (let i = 0; i < 3; i++) FX.add({ x: cx(p) + rnd(-6, 6), y: p.y + p.h, vx: rnd(-1, 1), vy: rnd(.3, 1), life: 26, max: 26, r: 1.6, c: '#ffffff', k: 'star' });
    }
    else if (inp.pressed('b')) {
      if (full()) spit();
      else startAttack();
    } else if (inp.pressed('x') && p.ability) dropAbility(-p.face * 1.6);
    else if (inp.held.g && p.on && !full()) { p.state = 'guard'; sfx.guard(); }
    else if (inp.pressed('up')) { const d = W.doors.find(d => overlap(p, d)); if (d) goDoor(d.to); }
    if (p.state === 'normal' && !p.on && !inp.held.a && p.vy < PH.cut && !(p.springT > 0) && !(p.leap > 0)) p.vy = PH.cut;
  }

  if (p.swim && p.state !== 'normal') { grav = Math.min(grav, p.state === 'stone' || p.state === 'plunge' ? .3 : .05); maxFall = Math.min(maxFall, p.state === 'stone' || p.state === 'plunge' || p.state === 'dive' ? 4.4 : 1.6); if (p.vy < 0) p.vy *= .95; }
  if (p.swim) for (const f of W.flows) if (cx(p) > f.x0 && cx(p) < f.x1 && cy(p) > f.y0 && cy(p) < f.y1) { p.vx = clamp(p.vx + f.dx * .16, -4.2, 4.2); p.vy = clamp(p.vy + f.dy * .16, -4.2, 4.2); }
  setH((p.crouch && p.state === 'normal') || p.state === 'slide' ? 9 : 14);
  if (p.state !== 'normal') p.crouch = false;
  if (W.gk < 1 && !p.swim && !['plunge', 'dive', 'stone'].includes(p.state)) { grav *= W.gk; maxFall *= W.gk + .06; }   // 낮은 중력
  p.vy = Math.min(maxFall, p.vy + grav);
  if (pz) { if (!p.swim) p.vy += grav * (p.pl.g - 1); W.starMove(p); } else { moveX(map, p); moveY(map, p, p.drop > 0 || p.swim && inp.held.down); }
  if (W.irons.length) magCling(p, dir);
  if (p.swim && !p.orb && !(p.leap > 0) && p.vy <= 0 && p.y + 7 < top) { p.y = top - 5.9; p.vy = 0; p.face_ = 1; }   // 물 위로는 얼굴만 내민다
  if (p.swim && !p.orb && p.wall && dir === p.wall && p.y < top + 6 && p.state === 'normal') { p.vy = PH.jump; p.leap = 24; sfx.jump(); }   // 물가에서 앞으로 밀면 저절로 올라선다

  if (!p.on) p.topY = Math.min(p.topY, p.y);
  if (p.on && !wasOn) {
    const fh = p.y - p.topY; p.sqx = 1.3; p.sqy = .74; p.landT = 8;
    if (p.state === 'hover') p.state = 'normal';
    if (p.state === 'plunge' || p.state === 'dive') {
      for (const s of W.shots) if (s.k === 'plunge' || s.k === 'dive') s.life = 0;
      shot({ k: 'wave', x: cx(p) - 10, y: p.y + p.h - 8, w: 20, h: 8, life: 6, dmg: 14, breaks: p.ability === 'sword' ? [4, 7] : [4], pierce: true, wallStop: false });
      if (p.state === 'dive' || !p.ability) p.hbT = 14;
      p.state = 'normal'; Cam.shake(2.5, 8); groundSlam(cx(p), p.y + p.h, 1); sfx.land();
    }
    if (p.state === 'stone' && fh > 24) { // 스톤 착지 충격파
      Cam.shake(4, 12); sfx.stone(); groundSlam(cx(p), p.y + p.h, 1.6);
      for (const s of [-1, 1]) shot({ k: 'wave', x: cx(p) - 6, y: p.y + p.h - 8, w: 12, h: 8, vx: s * 2.6, life: 20, dmg: 16, breaks: [4], pierce: true });
    } else if (fh > 44) { FX.dust(cx(p), p.y + p.h, 6); sfx.land(); Cam.shake(Math.min(3, fh / 40), 8); }
  }
  if (p.on) p.topY = p.y;
  p.sqx += (1 - p.sqx) * .2; p.sqy += (1 - p.sqy) * .2; if (p.landT > 0) p.landT--; if (p.skidT > 0) p.skidT--; if (p.hbT > 0) p.hbT--; if (p.springT > 0) p.springT--; if (p.spitT > 0) p.spitT--; if (p.state !== 'ability') p.float = false; if (p.abilityT !== undefined) p.abilityT++;
  p.anim += p.on ? Math.abs(p.vx) * .18 : .1;
  if (p.on && p.state === 'normal' && Math.abs(p.vx) > 2.2) {
    const step = Math.floor(p.anim * RUN_CAD / Math.PI), d = Math.sign(p.vx);
    if (step !== p.stepN) { p.stepN = step; FX.add({ x: cx(p) - d * 3, y: p.y + p.h - 1, vx: -d * rnd(.6, 1.3), vy: -rnd(.3, .8), life: 16, max: 16, r: rnd(2, 3.2), c: 'rgba(255,255,255,.85)', k: 'puff' }); }
    if (!p.runOn) { p.runOn = true; for (let i = 0; i < 4; i++) FX.add({ x: cx(p) - d * 4, y: p.y + p.h - 1, vx: -d * rnd(1, 2.2), vy: -rnd(.2, 1), life: 20, max: 20, r: rnd(2.5, 4), c: 'rgba(255,255,255,.85)', k: 'puff' }); }
    if (Loop.frame % 5 === 0) FX.add({ x: cx(p) - d * 10, y: p.y + rnd(2, p.h - 3), vx: -d * 2.5, vy: 0, life: 10, max: 10, k: 'line', c: 'rgba(255,255,255,.7)' });
  } else if (!p.on || Math.abs(p.vx) < 1.5) p.runOn = false;
  if (p.on && p.ground === 1 && p.inv === 0 && ++p.safeT > 20) { p.safe = { x: p.x, y: p.y, flip: p.flip }; p.safeT = 0; }

  // 가시 / 구덩이
  const core = { x: p.x + 2, y: p.y + 3, w: p.w - 4, h: p.h - 3 };
  let spike = false; tilesIn(core, (x, y) => { if (map.get(x, y) === 3) spike = true; });
  if (spike) hurtPlayer(15, cx(p) + p.face * 10);
  if (p.y > map.ph + 40 || p.flip && p.y < -50) { hurtPlayer(15, cx(p), true); Object.assign(p, { x: p.safe.x, y: p.safe.y + (p.safe.flip ? 2 : -2), flip: !!p.safe.flip, vx: 0, vy: 0, state: 'normal' }); Cam.snap(p, map); }
}

// ---- 흡입: 전방 기류 안의 적·별블록·능력 별·별 파편을 입으로 끌어당긴다 ----
function doInhale() {
  const p = P, mx = p.face > 0 ? p.x + p.w : p.x, my = p.y + 7;
  const zone = { x: p.face > 0 ? mx : mx - 76, y: my - 22, w: 76, h: 44 };
  const [mX, mY] = p.pl ? W.starTurn(p, mx, my) : [mx, my], LZ = o => { if (!p.pl) return o; const [X, Y] = W.starTurn(p, cx(o), cy(o), -1); return { x: X - o.w / 2, y: Y - o.h / 2, w: o.w, h: o.h }; };
  p.inhT++;
  if (p.inhT % 2 === 0) FX.wind(mX, mY, p.face * (p.pl && Math.cos(p.pa) < 0 ? -1 : 1));
  if (p.inhT % 14 === 0) sfx.inhale();
  const pull = o => {
    const dx = mX - cx(o), dy = mY - cy(o), d = Math.hypot(dx, dy) || 1, sp = 1.4 + Math.max(0, 76 - d) * .06;
    o.x += dx / d * Math.min(sp, d); o.y += dy / d * Math.min(sp, d); o.sucked = 2;
    return d < 11;
  };
  for (const e of W.enemies) if (!e.dead && !e.big && overlap(zone, LZ(e))) { if (pull(e)) { e.dead = true; capture(e.d.ab); } }
  for (const s of W.eshots) if (s.inh && s.life > 0 && overlap(zone, LZ(s))) { s.vx *= .6; s.vy *= .6; if (pull(s)) { s.life = 0; capture(null); } }
  for (const it of W.items) if (!it.dead && it.inh && overlap(zone, LZ(it))) { if (pull(it)) { it.dead = true; capture(it.content); } }
  // 가까운 별 블록은 떼어내서 빨아들인다
  const near = { x: p.face > 0 ? mx : mx - 44, y: my - 14, w: 44, h: 28 };
  tilesIn(near, (x, y) => { if (W.map.get(x, y) === 4) { W.map.set(x, y, 0); repaintTiles(x, y); W.items.push(item('block', x * T + 2, y * T + 2)); FX.burst(x * T + 8, y * T + 8, '#ffd84a', 4, 1); } });
  if (p.capT > 0 && ++p.capT > 8) { p.state = 'normal'; return; }
  if (!Input.held.b && p.capT === 0) p.state = 'normal';
}
function capture(ab) {
  P.mouth.push(ab || null);
  if (P.capT === 0) P.capT = 1;
  sfx.capture(); P.sqx = 1.35; P.sqy = .85;
}
// 섬광탄: 머금은 개수(1~5)만큼 크기·위력·연출이 단계적으로 커진다
const STAR_LV = [null,
  { size: 10, dmg: 24, sp: 5.0, pierce: false, breaks: [4], col: '#fff7c2', glow: '#ffffff', name: '' },
  { size: 15, dmg: 42, sp: 5.2, pierce: true, breaks: [4, 7], col: '#ffe680', glow: '#fff3a0', name: '섬광탄 ×2' },
  { size: 20, dmg: 60, sp: 5.4, pierce: true, breaks: [4, 6, 7], col: '#ffc24a', glow: '#ffd890', name: '대형 섬광탄 ×3' },
  { size: 26, dmg: 80, sp: 5.6, pierce: true, breaks: [4, 5, 6, 7, 8], col: '#ff8a5a', glow: '#ffc0a0', name: '초대형 섬광탄 ×4' },
  { size: 32, dmg: 110, sp: 5.8, pierce: true, breaks: [4, 5, 6, 7, 8, 10], col: '#ff6ad0', glow: '#ffffff', name: '디럭스 섬광탄 ×5!' }];
function spit() {
  const p = P, lv = Math.min(5, p.mouth.length), L = STAR_LV[lv];
  p.mouth = []; p.spitT = 10;
  shot({ k: 'star', lv, x: cx(p) + p.face * (6 + L.size / 2) - L.size / 2, y: Math.min(p.y + 7 - L.size / 2, p.y + p.h - L.size - 1), w: L.size, h: L.size, vx: p.face * L.sp, life: 60 + lv * 10, dmg: L.dmg, breaks: L.breaks, pierce: L.pierce });
  sfx.spit(); for (let i = 1; i < lv; i++) setTimeout(() => sfx.capture(), i * 40);
  if (lv >= 3) sfx.boom();
  p.vx = -p.face * (1 + lv * .5); p.sqx = .8 - lv * .03; p.sqy = 1.15 + lv * .03;
  Cam.shake(.8 + lv * .8, 6 + lv * 2); Loop.hitstop = Math.max(Loop.hitstop, lv * 2);
  if (lv >= 4) Loop.flash = .55 + (lv - 4) * .25;
  FX.burst(cx(p) + p.face * 10, p.y + 7, L.col, 6 + lv * 4, 1.5 + lv * .5);
  if (lv >= 2) FX.text(cx(p), p.y - 8, L.name, L.col);
}
function swallow() {
  const p = P, ab = p.mouth.find(a => a);
  p.mouth = [];
  Save.data.swallowed = (Save.data.swallowed || 0) + 1; Save.write();
  if (ab) { p.state = 'swallow'; p.swT = 40; p.newAb = ab; p.abilityT = 0; if (p.ability) dropAbility(-p.face * 1.2, true); Loop.hitstop = 8; sfx.transform(); FX.stars(cx(p), cy(p), 8, '#fff'); }
  else { sfx.gulp(); p.sqx = 1.2; p.sqy = .8; FX.text(cx(p), p.y - 4, '꿀꺽', '#fff'); }
}
function dropAbility(vx, silent) {
  const p = P; if (!p.ability) return;
  W.items.push(item('abStar', cx(p) - 6, p.y - 6, { content: p.ability, vx: vx || -p.face * 1.6, vy: -3.6 }));
  if (!silent) { sfx.drop(); toast(`${ABILITY[p.ability].name} 능력 별이 튀어나왔어요 — 사라지기 전에 다시 흡입!`); }
  p.ability = null; if (p.state === 'ability' || p.state === 'stone') p.state = 'normal';
}

// ---- 카피 능력 커맨드 ----
function abilityHelp(a) {
  return { mirror: 'B 꾹: 빛 조각을 쏘고, 계속 누르면 날아오는 공격을 되비춰요', magnet: '고철을 끌어모아 → 떼면 던지기 · 철벽 쪽을 밀면 붙어 올라가요', bubble: '적을 물방울에 가둬요 · 톡 건드리면 펑! · 오래 꾹: 왕방울', fire: 'B 꾹: 화염 · 달리며 B: 버닝 돌진', cutter: 'B: 부메랑 · ▲+B: 올려베기', stone: 'B: 바위 변신(무적·낙하 쿵) · 다시 B: 해제', spark: 'B 꾹: 방전 · 오래 모았다 떼면 번개탄',
    beam: 'B: 채찍 빔 · 계속 꾹 → 떼면 파동 빔(벽 관통)', sword: 'B 연타: 3연 베기 · 달리며 B: 회전 베기 · 공중 ▼+B: 내려찍기', ice: 'B 꾹: 냉기 — 얼린 적은 밀어서 차기', bomb: 'B: 폭탄 던지기(▲ 높이, 달리며 멀리) · ▼+B: 설치', wing: '공중 A: 빠른 비행 · B: 깃털 3발 · 공중 ▼+B: 급강하', hammer: 'B: 내려치기(철블록도 부숨) · 달리며 B: 해머 회전 · 공중 ▼+B: 쿵', fighter: 'B 꾹: 초고속 연타 → 떼면 마무리 펀치 · ▲+B: 어퍼', tornado: 'B: 회오리로 변신(◀▶ 조종)', ninja: 'B: 수리검 · ▲+B: 세 갈래 수리검 · 공중 ▼+B: 낙하 베기', gravity: 'B: 중력 구체 → 중력장 · 공중 ▼+B: 아래로 투하' }[a];
}
function bubbleShot(size, dmg) {
  const p = P, up = Input.held.up ? -1.5 : Input.held.down ? 1.2 : 0; sfx.spit();
  shot({ k: 'bubble', big: size > 20, x: cx(p) + p.face * (8 + size / 2) - size / 2, y: cy(p) - size / 2 - 1, w: size, h: size, vx: p.face * 3.3, vy: up, life: 78, dmg, breaks: [4], pierce: size > 20 });
}
/** 물방울에 갇힌 적: 둥실 떠오른다. 건드리거나 때리면 펑 터지며 둘레의 적도 다친다 */
function trapEnemy(e) { if (e.trap > 0) return; e.trap = 260; e.burn = 0; e.dash = e.aim = e.roll = e.tuck = 0; sfx.capture(); }
function popTrap(e) {
  e.trap = 0; FX.burst(cx(e), cy(e), '#d8f8ff', 16, 2.6); FX.stars(cx(e), cy(e), 6, '#a8ecff'); sfx.puff();
  shot({ k: 'bubpop', x: cx(e) - 26, y: cy(e) - 26, w: 52, h: 52, life: 6, dmg: 18, breaks: [], pierce: true, wallStop: false, hits: new Set([e]) }); damageEnemy(e, 99, Math.sign(cx(e) - cx(P)) || 1);
}
function abilityPress() {
  const p = P, a = p.ability;
  if (a === 'fire') {
    if (Input.run && p.on && Math.abs(p.vx) > 2) { p.state = 'burn'; p.burnT = 30; sfx.dash(); shot({ k: 'burn', follow: { ox: 6, oy: 0 }, w: 18, h: 14, life: 30, dmg: 18, breaks: [4, 5], pierce: true, wallStop: false, tick: 10 }); }
    else { p.state = 'ability'; p.abT = 0; }
  } else if (a === 'cutter') {
    if (Input.held.up) { p.state = 'ability'; p.abT = 0; p.sub = 'upper'; p.vy = p.on ? -4.6 : -3; sfx.cutter(); shot({ k: 'upper', follow: { ox: 6, oy: -10 }, w: 16, h: 20, life: 14, dmg: 18, breaks: [4, 7], pierce: true, wallStop: false }); }
    else if (!W.shots.some(s => s.k === 'boomerang')) { sfx.cutter(); shot({ k: 'boomerang', x: cx(p) + p.face * 6 - 6, y: p.y + 2, w: 12, h: 12, vx: p.face * 4.6, life: 90, dmg: 12, breaks: [4, 7], pierce: true }); p.sqx = .85; }
  } else if (a === 'stone') { p.state = 'stone'; p.stoneT = 0; p.vy = Math.max(p.vy, 1); sfx.stone(); Cam.shake(1.5, 5); }
  else if (a === 'spark') { p.state = 'ability'; p.abT = 0; p.charge = 0; }
  else if (a === 'beam') { p.state = 'ability'; p.abT = 0; p.charge = 0; p.beamHits = new Set(); sfx.beam(); }
  else if (a === 'sword') {
    if (Input.run && p.on && Math.abs(p.vx) > 2) { p.state = 'spin'; p.spinT = 30; sfx.slash(); shot({ k: 'spin', follow: { ox: 0, oy: -4 }, w: 32, h: 20, life: 30, dmg: 14, breaks: [4, 7], pierce: true, wallStop: false, tick: 8 }); }
    else if (!p.on && Input.held.down) { p.state = 'plunge'; p.vy = 6; sfx.slash(); shot({ k: 'plunge', follow: { ox: 0, oy: 8 }, w: 12, h: 14, life: 240, dmg: 22, breaks: [4, 7], pierce: true, wallStop: false }); }
    else {
      p.combo = p.comboT > 0 ? p.combo % 3 + 1 : 1; p.comboT = 26; p.state = 'ability'; p.abT = 0;
      const big = p.combo === 3; sfx.slash(); if (big) { p.vx = p.face * 2.2; Cam.shake(1.5, 5); swordBeam(); } else if (lit()) swordBeam(false);
      shot({ k: 'slash', combo: p.combo, follow: { ox: big ? 12 : 10, oy: -3 }, w: big ? 24 : 18, h: big ? 20 : 16, life: 8, dmg: [10, 12, 20][p.combo - 1], breaks: [4, 7], pierce: true, wallStop: false });
    }
  }
  else if (a === 'ice') { p.state = 'ability'; p.abT = 0; }
  else if (a === 'bomb') {
    if (W.shots.filter(s => s.k === 'bomb').length >= 2) return;
    if (Input.held.down && p.on) shot({ k: 'bomb', x: cx(p) + p.face * 10 - 5, y: p.y + p.h - 12, w: 10, h: 10, vx: 0, vy: 0, fuse: 110, life: 999, dmg: 0, breaks: [], pierce: true, wallStop: false });
    else shot({ k: 'bomb', x: cx(p) + p.face * 6 - 5, y: p.y - 4, w: 10, h: 10, vx: p.face * (Input.run ? 3.6 : 2.5) + p.vx * .3, vy: Input.held.up ? -5.4 : -3.2, fuse: 75, thrown: true, life: 999, dmg: 0, breaks: [], pierce: true, wallStop: false });
    sfx.bombThrow(); p.state = 'ability'; p.abT = 0;
  }
  else if (a === 'wing') {
    for (const ang of [-.25, 0, .25]) shot({ k: 'feather', x: cx(p) + p.face * 6 - 5, y: p.y + 3, w: 10, h: 6, vx: p.face * 4.6 * Math.cos(ang), vy: 4.6 * Math.sin(ang), life: 40, dmg: 9, breaks: [4] });
    sfx.feather(); if (p.state !== 'hover') { p.state = 'ability'; p.abT = 0; }
  }
  else if (a === 'hammer') {
    if (Input.run && p.on && Math.abs(p.vx) > 2) { p.state = 'spin'; p.spinT = 30; sfx.slash(); shot({ k: 'spin', follow: { ox: 0, oy: -4 }, w: 34, h: 22, life: 30, dmg: 16, breaks: [4, 6, 7], pierce: true, wallStop: false, tick: 8 }); }
    else if (!p.on && Input.held.down) { p.state = 'plunge'; p.vy = 6; sfx.punch(3); shot({ k: 'plunge', col: '#ffd27a', follow: { ox: 0, oy: 8 }, w: 14, h: 14, life: 240, dmg: 26, breaks: [4, 6, 7], pierce: true, wallStop: false }); }
    else { p.state = 'ability'; p.abT = 0; p.vx *= .3; sfx.slash(); }
  }
  else if (a === 'fighter') {
    if (Input.held.up) { special('upper'); return; }
    p.state = 'ability'; p.abT = 0; p.combo = 1;
  }
  else if (a === 'tornado') {
    p.state = 'spin'; p.spinT = 60; p.vy = Math.min(p.vy, -1.5); sfx.dash(); sfx.slash();
    shot({ k: 'twister', follow: { ox: 0, oy: -6 }, w: 26, h: 28, life: 60, dmg: 10, breaks: [4], pierce: true, wallStop: false, tick: 6 });
  }
  else if (a === 'ninja') {
    if (!p.on && Input.held.down) { p.state = 'plunge'; p.vy = 6; sfx.slash(); shot({ k: 'plunge', col: '#c9d0ff', follow: { ox: 0, oy: 8 }, w: 12, h: 14, life: 240, dmg: 20, breaks: [4, 7], pierce: true, wallStop: false }); return; }
    if (W.shots.filter(s => s.k === 'shuriken').length >= 3) return;
    for (const ang of Input.held.up ? [-.35, 0, .35] : [0]) shot({ k: 'shuriken', x: cx(p) + p.face * 6 - 4, y: p.y + 2, w: 8, h: 8, vx: p.face * 6 * Math.cos(ang), vy: 6 * Math.sin(ang), life: 40, dmg: 10, breaks: [4, 7] });
    sfx.cutter(); p.state = 'ability'; p.abT = 0;
  }
  else if (a === 'bubble') { bubbleShot(14, 14); p.state = 'ability'; p.abT = 0; p.charge = 0; }
  else if (a === 'mirror') glint();
  else if (a === 'magnet') { p.state = 'ability'; p.abT = 0; p.mag = p.mt = 0; sfx.void(); }
  else if (a === 'parasol') {   // 땅: 우산 찌르기(꾹 누르면 우산 돌려 막기) / 공중: 우산 펴고 천천히 내려오기
    p.state = 'ability'; p.abT = 0; p.sub = p.on ? 'thrust' : 'float'; if (p.on) { sfx.slash(); p.vx *= .4; } else sfx.flap();
  }
  else if (a === 'cook') {   // 팬 흔들기 → 불쇼 → 완성 폭발 (폭발로 쓰러진 적은 음식이 된다)
    p.state = 'ability'; p.abT = 0; sfx.slash();
  }
  else if (a === 'gravity') {
    const down = !p.on && Input.held.down;
    shot({ k: 'voidorb', x: cx(p) + p.face * 6 - 6, y: p.y + 1, w: 12, h: 12, vx: down ? 0 : p.face * 3, vy: down ? 4 : -1.2, g: down ? .1 : .08, life: 38, dmg: 8, breaks: [4], pierce: false });
    sfx.void(); p.state = 'ability'; p.abT = 0;
  }
}
// ================= 격투 시스템 =================
// 능력에 따라 주먹이 바뀐다: 색, 부수는 블록, 추가 효과(화상·빙결·연쇄 전기·중력 등)
function elem(ab) {
  return ({
    fire: { col: '#ff7a3a', breaks: [4, 5], add: 4, fx: 'burn', name: '불주먹' },
    ice: { col: '#a8ecff', breaks: [4], add: 0, fx: 'freeze', name: '얼음주먹' },
    spark: { col: '#ffe14d', breaks: [4, 8], add: 3, fx: 'chain', name: '번개주먹' },
    stone: { col: '#bcb6ae', breaks: [4, 6], add: 8, fx: 'heavy', name: '바위주먹' },
    sword: { col: '#e8eefc', breaks: [4, 7], add: 6, fx: 'blade', reach: 8, name: '칼날 주먹' },
    cutter: { col: '#7ae08a', breaks: [4, 7], add: 2, fx: 'blade', reach: 4, name: '커터 주먹' },
    beam: { col: '#c9a0ff', breaks: [4, 8], add: 2, fx: 'beam', reach: 6, name: '빔 주먹' },
    bomb: { col: '#ff8a5a', breaks: [4, 6, 7, 10], add: 2, fx: 'bomb', name: '폭탄주먹' },
    wing: { col: '#ffffff', breaks: [4], add: 1, fx: 'feather', name: '깃털주먹' },
    hammer: { col: '#ffd27a', breaks: [4, 6, 7], add: 8, fx: 'heavy', name: '해머주먹' },
    fighter: { col: '#ff6a5a', breaks: [4], add: 5, fx: null, name: '파이터주먹' },
    tornado: { col: '#bfe4ee', breaks: [4], add: 2, fx: null, name: '바람주먹' },
    ninja: { col: '#c9d0ff', breaks: [4, 7], add: 3, fx: 'blade', reach: 3, name: '닌자주먹' },
    gravity: { col: '#9a6aff', breaks: [4, 6], add: 4, fx: 'pull', name: '중력주먹' },
    parasol: { col: '#ff8a5a', breaks: [4], add: 2, fx: null, name: '파라솔주먹' },
    bubble: { col: '#a8ecff', breaks: [4], add: 2, fx: null, name: '물방울주먹' },
    mirror: { col: '#c8ecff', breaks: [4, 8], add: 3, fx: null, name: '거울주먹' },
    magnet: { col: '#ff7a8a', breaks: [4, 6], add: 3, fx: 'pull', name: '자석주먹' },
    cook: { col: '#ffb04a', breaks: [4, 5], add: 3, fx: 'burn', name: '요리주먹' }
  })[ab] || { col: '#ffffff', breaks: [4], add: 0, fx: null, name: '주먹' };
}
// 방향 기록에서 커맨드 찾기 (넘버패드 표기, 바라보는 방향 기준: 6 앞, 2 아래, 3 앞아래)
function cmdDetect() {
  const h = Input.hist.slice(-20).map(d => { const x = d.x * P.face; return 5 + x - d.y * 3; });
  const seq = (arr) => { let i = 0; for (const v of h) { if (v === arr[i]) i++; if (i === arr.length) return true; } return false; };
  if (seq([6, 2, 3])) return 'dp';
  if (seq([2, 3, 6])) return 'qcf';
  return null;
}
function startAttack() {
  const p = P, c = cmdDetect();
  if (c === 'dp') return special('dp');
  if (c === 'qcf' || Input.held.g) return special('cannon');
  if (Input.held.up) return special('upper');
  if (!p.on && Input.held.down) return special('dive');
  if (Input.run && p.on && Math.abs(p.vx) > 2) return special('rush');
  punch();
}
function punch() {
  const p = P, E = elem(p.ability);
  p.combo = p.comboT > 0 && p.state === 'punch' ? Math.min(3, p.combo + 1) : (p.comboT > 0 ? p.combo % 3 + 1 : 1);
  p.comboT = 26; p.state = 'punch'; p.abT = 0; p.pBuf = 0; p.bRel = false;
  const fin = p.combo === 3, reach = (E.reach || 0) + (fin ? 4 : 0);
  if (fin) { p.vx = p.face * 2.2; } else if (p.on) p.vx += p.face * .7;
  shot({ k: 'punch', combo: p.combo, el: p.ability, col: E.col, fx: E.fx, follow: { ox: 10 + reach / 2, oy: p.combo === 2 ? 2 : -2 }, w: 12 + reach, h: 10, life: 6,
    dmg: [8, 9, 15][p.combo - 1] + E.add, breaks: E.breaks, pierce: true, wallStop: false });
  sfx.punch(p.combo); p.sqx = 1.1; p.sqy = .95;
  if (fin || lit()) swordBeam(fin);
  // 마무리 3타의 능력 효과
  if (fin && p.ability === 'bomb') setTimeout(() => { if (P.state === 'punch') explode({ x: cx(P) + P.face * 16 - 5, y: P.y, w: 10, h: 10, life: 1 }); }, 70);
  if (fin && p.ability === 'cutter' && !W.shots.some(s => s.k === 'boomerang')) shot({ k: 'boomerang', x: cx(p) + p.face * 6 - 6, y: p.y + 2, w: 12, h: 12, vx: p.face * 4.6, life: 90, dmg: 12, breaks: [4, 7], pierce: true });
  if (fin && p.ability === 'wing') for (const a of [-.2, .2]) shot({ k: 'feather', x: cx(p) + p.face * 6 - 5, y: p.y + 3, w: 10, h: 6, vx: p.face * 4.6 * Math.cos(a), vy: 4.6 * Math.sin(a), life: 36, dmg: 8, breaks: [4] });
  if (fin && p.ability === 'beam') for (let i = 1; i <= 5; i++) shot({ k: 'beamdot', x: cx(p) + p.face * (14 + i * 7) - 3, y: p.y + 2, w: 6, h: 6, life: 6, dmg: 6, breaks: [4, 8], pierce: true, wallStop: false });
}
/** 검 조각의 힘: 연속 공격의 끝에 빛의 칼날 (3개 짧게 · 6개 화면 절반 · 9개 적을 뚫음) */
function swordBeam(big = true) {
  const n = popcount(kitNow(2)); if (n < 3) return; const p = P, L = lit(); sfx.slash(); if (L) { shot({ k: 'blade', gold: true, x: cx(p) + p.face * 14 - 11, y: p.y + p.h - 28, w: 22, h: 27, vx: p.face * 6, life: 44, dmg: big ? 14 : 7, breaks: [4], pierce: true }); return; }
  shot({ k: 'blade', x: cx(p) + p.face * 12 - 7, y: p.y + p.h - 21, w: 14, h: 19, vx: p.face * 5.2, life: n >= 6 ? 38 : 12, dmg: 10, breaks: [4], pierce: n >= 9 });
}
function special(kind) {
  const p = P, E = elem(p.ability);
  if (kind === 'upper') { // ▲+B 어퍼컷
    p.state = 'upper'; p.abT = 16; p.vy = p.on ? -5 : -3.2; sfx.punch(3);
    shot({ k: 'uppercut', col: E.col, fx: E.fx, follow: { ox: 7, oy: -12 }, w: 14, h: 18, life: 10, dmg: 16 + E.add, breaks: E.breaks, pierce: true, wallStop: false });
  } else if (kind === 'dp') { // →↓↘+B 회오리 어퍼 (시작 무적, 다단 히트)
    p.state = 'dp'; p.abT = 26; p.vy = -6.3; p.on = false; sfx.punch(3); sfx.dash(); Cam.shake(1.5, 6);
    shot({ k: 'dpspin', col: E.col, fx: E.fx, follow: { ox: 4, oy: -6 }, w: 22, h: 24, life: 22, dmg: 10 + E.add, tick: 5, breaks: E.breaks, pierce: true, wallStop: false });
    FX.text(cx(p), p.y - 10, '회오리 어퍼!', E.col);
  } else if (kind === 'cannon') { // ↓↘→+B 또는 G+B: 손에서 쏘는 에너지포
    if (W.shots.some(s => s.k === 'cannon')) return punch();
    p.state = 'cast'; p.abT = 16; p.vx = -p.face * 1.2;
    const big = p.ability === 'stone' || p.ability === 'bomb';
    shot({ k: 'cannon', col: E.col, fx: E.fx, el: p.ability, x: cx(p) + p.face * 12 - 7, y: p.y - 1, w: big ? 18 : 14, h: big ? 18 : 14, vx: p.face * (p.ability === 'spark' ? 5.4 : 4.2), life: 60,
      dmg: 20 + E.add * 2, breaks: E.breaks.concat(E.fx === 'beam' ? [] : []), pierce: E.fx === 'beam' || E.fx === 'pull', wallStop: E.fx !== 'beam' });
    sfx.cannonShot(); Cam.shake(1.5, 6); FX.burst(cx(p) + p.face * 12, p.y + 6, E.col, 8, 1.8);
    FX.text(cx(p), p.y - 10, p.ability ? `${E.name.replace('주먹', '')} 에너지포!` : '에너지포!', E.col);
  } else if (kind === 'rush') { // 달리며 B: 돌진 스트레이트
    if (p.ability === 'fire') { p.state = 'burn'; p.burnT = 30; sfx.dash(); shot({ k: 'burn', follow: { ox: 6, oy: 0 }, w: 18, h: 14, life: 30, dmg: 18, breaks: [4, 5], pierce: true, wallStop: false, tick: 10 }); return; }
    p.state = 'rush'; p.abT = 16; sfx.dash(); sfx.punch(3);
    shot({ k: 'rushfist', col: E.col, fx: E.fx, follow: { ox: 10, oy: -1 }, w: 14, h: 12, life: 16, dmg: 18 + E.add, tick: 8, breaks: E.breaks, pierce: true, wallStop: false });
  } else if (kind === 'dive') { // 공중 ▼+B: 내려찍기
    p.state = 'plunge'; p.vy = 6; sfx.punch(2);
    shot({ k: 'plunge', col: E.col, follow: { ox: 0, oy: 8 }, w: 12, h: 14, life: 240, dmg: 20 + E.add, breaks: E.breaks.concat([6]), pierce: true, wallStop: false });
  }
}
// 주먹 판정이 적에게 맞았을 때의 능력 효과
function fistOnHit(s, e) {
  const fx = s.fx;
  if (fx === 'freeze' && e.hp <= s.dmg + 6) { freezeEnemy(e); return true; }
  if (fx === 'burn') { FX.burst(cx(e), cy(e), '#ff8a3a', 6, 1.6); }
  if (fx === 'chain') { const o = W.enemies.find(o => o !== e && !o.dead && Math.hypot(cx(o) - cx(e), cy(o) - cy(e)) < 70); if (o) { damageEnemy(o, 8, Math.sign(cx(o) - cx(e))); for (let i = 0; i <= 6; i++) FX.add({ x: cx(e) + (cx(o) - cx(e)) * i / 6 + rnd(-2, 2), y: cy(e) + (cy(o) - cy(e)) * i / 6 + rnd(-2, 2), life: 8, max: 8, r: 1.5, c: '#fff6a0' }); } }
  if (fx === 'pull') for (const o of W.enemies) if (o !== e && !o.dead) { const dx = cx(e) - cx(o), dy = cy(e) - cy(o), d = Math.hypot(dx, dy); if (d < 80) { o.x += dx / d * 10; o.y += dy / d * 4; } }
  if (fx === 'heavy') { Cam.shake(2, 6); Loop.hitstop = Math.max(Loop.hitstop, 5); }
  return false;
}
function startDive() { sfx.feather(); shot({ k: 'dive', follow: { ox: 4, oy: 0 }, w: 16, h: 16, life: 240, dmg: 24, breaks: [4], pierce: true, wallStop: false }); }
function airDrift(dir) { const p = P; if (p.on) return; if (dir) { p.vx += dir * .14; p.face = dir; } if (Math.abs(p.vx) > 1.4) p.vx = Math.sign(p.vx) * Math.max(1.4, Math.abs(p.vx) - .2); }
function explode(s) {
  s.life = 0; sfx.boom(); Cam.shake(3.5, 12); Loop.hitstop = Math.max(Loop.hitstop, 4);
  FX.burst(cx(s), cy(s), '#ffb347', 18, 3.4); FX.burst(cx(s), cy(s), '#fff1a8', 10, 2);
  shot({ k: 'blast', x: cx(s) - 30, y: cy(s) - 30, w: 60, h: 60, life: 10, dmg: 30, breaks: [4, 6, 7, 10], pierce: true, wallStop: false });
}
function abilityHold() {
  const p = P, a = p.ability; p.abT++;
  if (a === 'magnet') return magHold();
  if (a === 'mirror') return mirHold();
  if (a === 'bubble') {   // 계속 누르면 방울이 커진다 → 떼면 왕방울
    if (Input.held.b) { p.charge++; if (p.charge === 40) sfx.heal(); if (p.on) p.vx *= .85; return !p.on; }
    if (p.charge > 40) { bubbleShot(30, 30); Cam.shake(1.5, 6); } p.state = 'normal'; return true;
  }
  if (a === 'parasol') {
    if (p.sub === 'float') { p.float = true; if (p.on || !Input.held.b) { p.float = false; p.state = 'normal'; } return true; }
    if (p.sub === 'thrust') {
      if (p.abT === 3) shot({ k: 'parasol', follow: { ox: 14, oy: -1 }, w: 20, h: 12, life: 8, dmg: 16, breaks: [4], pierce: true, wallStop: false });
      if (p.on) p.vx *= .7;
      if (p.abT > 12) { if (Input.held.b) { p.sub = 'guard'; p.abT = 0; } else p.state = 'normal'; }
      return false;
    }
    // 우산 돌려 막기: 앞에서 오는 탄을 막고, 닿은 적에게 피해
    if (p.abT % 5 === 1) shot({ k: 'umbrella', follow: { ox: 10, oy: -4 }, w: 14, h: 22, life: 5, dmg: 5, breaks: [4], pierce: true, wallStop: false });
    if (p.abT % 10 === 1) sfx.dash();
    p.vx *= .6; if (!Input.held.b || p.abT > 150) p.state = 'normal';
    return false;
  }
  if (a === 'cook') {
    if (p.on) p.vx *= .7;
    if (p.abT > 10 && p.abT < 22 && p.abT % 3 === 0) { shot({ k: 'flame', x: cx(p) + p.face * 12 - 5, y: p.y - 2 + rnd(-2, 2), w: 10, h: 9, vx: p.face * rnd(1.2, 2), vy: rnd(-1, -.2), life: 12, dmg: 4, breaks: [4, 5], pierce: true }); if (p.abT % 6 === 0) sfx.fire(); }
    if (p.abT === 22) {
      shot({ k: 'dish', cook: true, x: cx(p) + p.face * 10 - 28, y: p.y - 18, w: 56, h: 40, life: 8, dmg: 22, breaks: [4, 5], pierce: true, wallStop: false });
      sfx.boom(); Cam.shake(2.5, 8); FX.burst(cx(p) + p.face * 14, p.y, '#ffb347', 16, 2.8); FX.burst(cx(p) + p.face * 14, p.y, '#fff1a8', 10, 2); FX.text(cx(p), p.y - 12, '완성!', '#ffd27a');
    }
    if (p.abT > 34) p.state = 'normal';
    return false;
  }
  if (a === 'fire') {
    if (p.abT % 3 === 0) { shot({ k: 'flame', x: cx(p) + p.face * 8 - 5, y: p.y + 3 + rnd(-2, 2), w: 10, h: 9, vx: p.face * rnd(2.8, 3.6), vy: rnd(-.3, .3), life: 16, dmg: 4, breaks: [4, 5], pierce: true }); }
    if (p.abT % 8 === 0) sfx.fire();
    p.vx *= .8;
    if (!Input.held.b) p.state = 'normal';
    return false;
  }
  if (a === 'hammer') {   // 들어올리기(0~6) → 내려찍기(7) → 충격파
    if (p.abT === 7) { Cam.shake(2.5, 8); sfx.stone(); if (p.on) { groundSlam(cx(p) + p.face * 14, p.y + p.h, 1); p.vx = -p.face * .8; } shot({ k: 'slash', combo: 3, follow: { ox: 13, oy: -2 }, w: 26, h: 22, life: 8, dmg: 26, breaks: [4, 6, 7], pierce: true, wallStop: false }); FX.dust(cx(p) + p.face * 14, p.y + p.h, 4); }
    if (p.on) p.vx *= .7; if (p.abT > 20) p.state = 'normal'; return false; }
  if (a === 'fighter') {   // 초고속 연타: 누르고 있는 동안 주먹이 쏟아지고, 떼면 마무리 한 방
    if (p.on) p.vx *= .7;
    if (Input.held.b && p.abT < 90) { if (p.abT % 4 === 1) { const E = elem(p.ability); shot({ k: 'punch', combo: 1 + p.abT % 2, el: 'fighter', col: E.col, follow: { ox: 12, oy: rnd(-4, 2) }, w: 14, h: 10, life: 4, dmg: 4, breaks: [4], pierce: true, wallStop: false }); sfx.punch(1); } return false; }
    p.state = 'normal'; p.comboT = 26; p.combo = 2; punch(); return false;
  }
  if (a === 'cutter' || a === 'bomb' || a === 'wing' || a === 'gravity' || a === 'ninja') { if (p.abT > (a === 'cutter' ? 14 : 10)) p.state = 'normal'; return true; }
  if (a === 'sword') {
    if (Input.pressed('b')) p.swordBuf = 8; else if (p.swordBuf > 0) p.swordBuf--;
    if (p.abT > 5 && p.swordBuf > 0) { p.swordBuf = 0; abilityPress(); return true; }   // 연타 입력을 받아 다음 베기로 이어간다
    if (p.abT > 9) p.state = 'normal'; else if (p.on) p.vx *= .8; return true;
  }
  if (a === 'ice') {
    if (p.abT % 3 === 0) shot({ k: 'frost', x: cx(p) + p.face * 8 - 5, y: p.y + 3 + rnd(-2, 2), w: 10, h: 9, vx: p.face * rnd(2.4, 3.2), vy: rnd(-.3, .3), life: 18, dmg: 0, breaks: [4], pierce: true });
    if (p.abT % 8 === 0) sfx.freeze();
    if (p.on) p.vx *= .8;
    if (!Input.held.b) p.state = 'normal';
    return false;
  }
  if (a === 'beam') {
    // 채찍 빔: 위에서 앞으로 부채꼴로 휘두른다. 휘두른 뒤에도 B를 누르고 있으면 차지 → 떼면 파동 빔(벽 관통)
    if (p.abT <= 16) {
      const k = p.abT / 16, ang = -1.3 + k * 1.9;
      for (let i = 1; i <= 4; i++) {
        const r = 6 + i * 8;
        shot({ k: 'beamdot', x: cx(p) + Math.cos(ang) * r * p.face - 3, y: p.y + 4 + Math.sin(ang) * r - 3, w: 6, h: 6, life: 3, dmg: 6, breaks: [4, 8], pierce: true, wallStop: false, hits: p.beamHits });
      }
      if (p.on) p.vx *= .7;
      return false;
    }
    if (Input.held.b) { p.charge++; if (p.charge % 6 === 0) FX.add({ x: cx(p) + rnd(-10, 10), y: cy(p) + rnd(-10, 10), vx: 0, vy: -.5, life: 14, max: 14, k: 'star', r: 1.5, c: '#ffe066' }); if (p.on) p.vx *= .7; return false; }
    if (p.charge > 40) { shot({ k: 'wavebeam', x: cx(p) + p.face * 8 - 9, y: p.y - 2, w: 18, h: 18, vx: p.face * 3.8, life: 75, dmg: 24, breaks: [4, 8], pierce: true, wallStop: false }); sfx.beam(); sfx.spit(); Cam.shake(1.5, 6); }
    p.state = 'normal'; return true;
  }
  if (a === 'spark') {
    p.vx *= .7; p.charge++;
    if (p.abT % 5 === 0) { shot({ k: 'aura', follow: { ox: 0, oy: -6 }, w: 34, h: 30, life: 5, dmg: 5, breaks: [4, 8], pierce: true, wallStop: false }); sfx.spark(); }
    if (!Input.held.b) {
      if (p.charge > 45) { shot({ k: 'bolt', x: cx(p) + p.face * 8 - 7, y: p.y, w: 14, h: 14, vx: p.face * 4, life: 60, dmg: 26, breaks: [4, 8] }); sfx.spark(); sfx.spit(); Cam.shake(1.5, 6); }
      p.state = 'normal';
    }
    return false;
  }
  p.state = 'normal'; return true;
}

const FALL = { at: '', n: 0 };   // 같은 곳에서 세 번 쓰러지면 과일을 하나 더 둔다
/** 난이도: 앞 세계일수록 덜 아프고, 같은 곳에서 세 번 쓰러지면 조금 더 봐준다 */
const EASE = { '1': .65, '2': .88, '3': .95, '4': .95 };
const easeOf = () => EASE[W.stage.id[0]] * (W.stage.id === '4-7' ? .9 : 1) * (FALL.at === `${W.stage.id}:${W.areaName}:${W.cp}` ? [1, 1, 1, .8, .7, .6][Math.min(5, FALL.n)] : 1) || 1;
function hurtPlayer(dmg, fromX, force) {
  const p = P;
  if (p.god) return false; dmg = Math.max(1, Math.round(dmg * easeOf()));
  if (!force && (p.inv > 0 || p.candy > 0 || ['roll', 'stone', 'burn', 'swallow', 'spin', 'plunge', 'dive', 'rush'].includes(p.state) || (p.state === 'dp' && p.abT > 14))) return false;
  if (!force && p.state === 'guard') {
    const sh = popcount(kitNow(1)), d = sh >= 6 && dmg <= 10 ? 0 : Math.max(1, Math.ceil(dmg * (sh >= 3 ? .12 : .25))); p.hp -= d; p.inv = 24; sfx.guard(); FX.stars(cx(p), cy(p), 4, '#9fe8ff'); p.vx = Math.sign(cx(p) - fromX) * 1.2;
    FX.text(cx(p), p.y - 4, '가드', '#9fe8ff');
  } else {
    FUN.hurt(); p.hp -= dmg; p.inv = W.stage.id[0] === '1' ? 112 : 90; p.state = 'hurt'; p.hurtT = 22;
    p.vx = (Math.sign(cx(p) - fromX) || -p.face) * 2.4 * (p.pl && Math.cos(p.pa) < 0 ? -1 : 1); p.vy = -3.6;
    Loop.hitstop = 6; Cam.shake(3, 12); sfx.hurt(); FX.stars(cx(p), cy(p), 5, '#ff9a9a');
    if (p.mouth.length) p.mouth = [];
    if (p.ability && dmg >= 10) dropAbility(Math.sign(cx(p) - fromX) * 1.8 || 1.8);
  }
  if (p.hp <= 0) {
    W.tl.fell++; toast(W.cp ? '쓰러졌어요… 중간 저장한 곳부터 다시!' : '쓰러졌어요… 구역 처음부터 다시!');
    p.hp = p.maxHp; p.ability = null; p.mouth = [];
    const at = `${W.stage.id}:${W.areaName}:${W.cp}`; if (FALL.at === at) FALL.n++; else { FALL.at = at; FALL.n = 1; }
    fade = 1; fadeTo = () => loadArea(W.stage.id, W.areaName, true, W.cp);
  }
  return true;
}

function stageClear() {
  if (W.rush) return rushNext();
  const id = W.stage.id, s = Save.stage(id), g0 = glassOwn(), f0 = goalMet(id);
  const k = PARTS.findIndex(q => q.id === id), before = k >= 0 ? kitMask(Math.floor(k / 9)) : 0; s.clear = true; armorMask = armorOf(); if (Save.data.runs) delete Save.data.runs[id]; Save.data.last = null; if (!s.best || W.time < s.best) s.best = W.time;
  for (const c of W.crystals) if (!s.crystals.includes(c)) s.crystals.push(c);
  const nx = nextStage(id); if (nx && !Save.data.unlocked.includes(nx)) Save.data.unlocked.push(nx);
  W.gotG = glassOwn() > g0 ? glassOwn() : 0; W.gotT = beaten() && !f0 && goalMet(id);
  W.st3 = FUN.stars(id); s.star = (s.star || 0) | W.st3.mask;
  Save.write();
  // 처음 구해 준 보스면 제 모습을 찾는 장면을 먼저 보여 준다
  if (k >= 0 && !(Save.data.rescued || []).includes(id)) startRescue(k, before, false); else showClear();
}
function showClear() { document.body.classList.remove('story'); bPause.textContent = '일시정지'; scene = 'clear'; W.cleared = 1; sfx.fanfare(); Sound.play('title'); }
// ── 구해 주는 장면과 갑옷 모음 화면 ──
const rescue = { k: 0, step: 0, t: 0, mask: 0, before: 0, album: false }, album = { sel: 0, t: 0, mask: 0 };
function startRescue(k, before, fromAlbum) { Object.assign(rescue, { k, step: 0, t: 0, mask: fromAlbum ? (2 << k % 9) - 1 : kitMask(Math.floor(k / 9)), before: fromAlbum ? (1 << k % 9) - 1 : before, album: fromAlbum }); scene = 'rescue'; document.body.classList.add('story'); bPause.textContent = '건너뛰기'; Sound.play('title'); }
function endRescue(tale = true) {   // tale: 갑옷을 완성했으면 1세계 마무리 이야기로 이어진다
  const id = PARTS[rescue.k].id, L = Save.data.rescued || (Save.data.rescued = []); if (!L.includes(id)) { L.push(id); Save.write(); }
  const go = rescue.album ? () => startAlbum(rescue.k) : showClear;
  if (tale && rescue.k === 8 && armorMask === 511) startStory('w1', go); else if (tale && rescue.k === 17 && kitMask(1) === 511) startStory('w2', go); else if (tale && rescue.k === 26 && kitMask(2) === 511) startStory('w3', go); else if (tale && rescue.k === 35 && kitMask(3) === 511) startStory('w4', go); else if (rescue.album) startAlbum(rescue.k); else showClear();
}
function nextRescue() {
  const len = rescueLen(rescue.k, rescue.step); if (rescue.t < len) { rescue.t = len; return; }
  const gained = rescue.mask !== rescue.before || rescue.album, last = popcount(rescue.mask) === 9 && rescue.k % 9 === 8;
  if (rescue.step === 0 && gained) rescue.step = 1; else if (rescue.step <= 1 && last) { rescue.step = 2; sfx.fanfare(); } else return endRescue();
  rescue.t = 0; sfx.flap();
}
function updateRescue() {
  const t = ++rescue.t, st = rescue.step, go = titleTap || Input.pressed('a'); titleTap = false;
  if (st === 0) { if (t === 12) sfx.freeze(); if (t === 48) sfx.heal(); if (t === 64) sfx.fanfare(); } else if (st === 1 && t === 47) { sfx.guard(); if (rescue.k > 8 ? popcount(rescue.mask) % 3 === 0 : hpOf(rescue.mask) > hpOf(rescue.before)) sfx.heal(); }
  if (Input.pressed('start')) endRescue(); else if (go && (st || t > 50)) nextRescue();   // 싸우던 버튼 연타로 장면이 바로 넘어가지 않게
}
// 제목 화면의 갑옷 버튼: 모은 개수를 보여 주고, 새 조각을 아직 안 봤으면 반짝인다
// 모음 화면은 갑옷부터, 2세계에 들어서면 방패도 함께 보여 준다
const kitCount = () => 1 + ['2-1', '3-1', '4-1'].filter(id => Save.data.unlocked.includes(id)).length, kitAll = () => KITS.reduce((n, _, w) => n + popcount(kitMask(w)), 0);
/** 모은 스타 크리스탈과 썬글라스 (20개마다 하나) */
const crystalSum = () => STAGE_ORDER.reduce((n, id) => n + ((Save.data.stages[id] || {}).crystals || []).length, 0), glassOwn = () => Math.min(9, Math.floor(crystalSum() / PER));
const wearGlass = k => { WEAR.k = k <= glassOwn() ? k : 0; Save.data.settings.glass = WEAR.k; };
WEAR.k = Math.min(Save.data.settings.glass || 0, glassOwn());
function armorButton() { const b = document.getElementById('bArmor'), w = kitCount() - 1, n = popcount(kitMask(w)), all = kitAll(); b.textContent = `${KITS[w].name} ${n}/9`; b.classList.toggle('new', all > (Save.data.armorTold || 0) || glassOwn() > (Save.data.glassTold || 0)); }
function startAlbum(k = 0) { const kit = Math.floor(k / 9), sel = k % 9; album.kit = kit; album.kits = kitCount() + 1; Save.data.armorTold = kitAll(); Save.write(); toastEl.classList.remove('show'); toTitle(); scene = 'album'; document.body.classList.add('story'); bPause.textContent = '닫기'; album.sel = sel; album.t = 0; album.mask = kitMask(kit); }
const albumKit = w => { if (w < 0 || w >= album.kits || w === album.kit) return; album.kit = w; const gl = w === album.kits - 1; album.mask = gl ? 0 : kitMask(w); album.sel = gl ? Math.max(0, (WEAR.k || glassOwn()) - 1) : 0; if (gl) { Save.data.glassTold = glassOwn(); Save.write(); } sfx.flap(); };
function endAlbum() { document.body.classList.remove('story'); bPause.textContent = '일시정지'; toTitle(); }
function openPart(k) { if (album.kit === album.kits - 1) { album.sel = k; if (k < glassOwn()) { wearGlass(WEAR.k === k + 1 ? 0 : k + 1); Save.write(); sfx.fanfare(); } else sfx.flap(); return; } if (album.mask >> k & 1) startRescue(k + album.kit * 9, 0, true); else { album.sel = k; sfx.flap(); } }
function updateAlbum() {
  album.t++; const tap = titleTap; titleTap = false; let s = album.sel;
  if (Input.pressed('right') && s % 3 === 2 && album.kit < album.kits - 1) return albumKit(album.kit + 1); if (Input.pressed('left') && s % 3 === 0 && album.kit > 0) return albumKit(album.kit - 1);
  for (const [key, d] of [['left', -1], ['right', 1], ['up', -3], ['down', 3]]) if (Input.pressed(key) && s + d >= 0 && s + d < 9) s += d;
  if (s !== album.sel) { album.sel = s; sfx.flap(); }
  if (Input.pressed('start')) return endAlbum();
  if (tap && album.kits > 1) { const w = albumTabs(tap.w, tap.h, album.kits).findIndex(c => tap.ux > c.x - 2 && tap.ux < c.x + c.w + 2 && tap.uy > c.y - 6 && tap.uy < c.y + c.h + 2); if (w >= 0) return albumKit(w); }
  if (tap) { const k = albumCells(tap.w, tap.h).findIndex(c => tap.ux > c.x - 3 && tap.ux < c.x + c.s + 3 && tap.uy > c.y - 3 && tap.uy < c.y + c.s + 3); if (k >= 0) { if (k === album.sel) openPart(k); else { album.sel = k; sfx.flap(); } } }
  else if (Input.pressed('a')) openPart(album.sel);
}

/* =========================================================
   13. 그리기
   ========================================================= */
const THEMES = {
  meadow: { sky: ['#3d9fe3', '#8fd3f7', '#e9f8ff'], sun: '#fff4c8', sunY: .2, mtn: ['#a3c9e8', '#c9e2f3'], hill1: '#93d39c', hill2: '#62bb6c', tree: '#3c9652', treeHi: '#5cb56c',
    dirt: '#9a6a3e', dirtDk: '#5e3a20', stone: '#b38658', grass: '#5bc45e', grassHi: '#a6e895', grassDk: '#3a9446', flowers: ['#ffffff', '#ffd84a', '#ff8ab0'], amb: 'pollen' },
  dusk: { sky: ['#241a4f', '#6e4688', '#f39a6c'], sun: '#ffd49a', sunY: .62, mtn: ['#4a3a6c', '#6a4a7c'], hill1: '#5a3f6e', hill2: '#3e2d52', tree: '#2a1e3e', treeHi: '#3e2e58',
    dirt: '#6a4a48', dirtDk: '#33222a', stone: '#8a6a66', grass: '#8a78b8', grassHi: '#c8b8f0', grassDk: '#5a4a88', flowers: ['#ffd49a'], amb: 'firefly', stars: true },
  snow: { sky: ['#4a78b8', '#aed0ee', '#f6fbff'], sun: '#ffffff', sunY: .22, mtn: ['#a6b6cc', '#e0eaf4'], hill1: '#7ab8a8', hill2: '#2e7a6a', tree: '#1a4a4a', treeHi: '#2e7a6a',
    dirt: '#6a7896', dirtDk: '#3a4262', stone: '#a6b6cc', grass: '#eef6ff', grassHi: '#ffffff', grassDk: '#c8dcf2', flowers: ['#ffffff'], amb: 'snow' },
  desert: { sky: ['#2f7ccc', '#7cbbe6', '#f6e2b4'], sun: '#fffbe8', sunY: .16, mtn: ['#c07a4e', '#e8a46c'], hill1: '#e0b070', hill2: '#c8945a', tree: '#3e9a4a', treeHi: '#7ac46a',
    dirt: '#c98a52', dirtDk: '#7a4426', stone: '#e0a070', grass: '#f2cf84', grassHi: '#fff0c0', grassDk: '#c89a56', flowers: ['#fff0c0'], amb: 'sand' },
  volcano: { sky: ['#1e0a16', '#5a1a22', '#d8582e'], sun: '#ffb070', sunY: .3, mtn: ['#3a2428', '#5a3430'], hill1: '#4a3034', hill2: '#2e1e22', tree: '#2a1e20', treeHi: '#4a3634',
    dirt: '#4a3c40', dirtDk: '#221a1e', stone: '#6a5a5e', grass: '#5e5054', grassHi: '#8a7a7a', grassDk: '#3a2e32', flowers: ['#ff8a3a'], amb: 'ember' },
  forest: { sky: ['#1e5a5a', '#5aa890', '#d8f0c8'], sun: '#fff4c8', sunY: .2, mtn: ['#3a7a6a', '#5a9a7a'], hill1: '#4a9a5a', hill2: '#2e7a44', tree: '#c84a8a', treeHi: '#ff7ab0',
    dirt: '#6a4a32', dirtDk: '#3a2614', stone: '#8a6a4a', grass: '#4ab45a', grassHi: '#8ae08a', grassDk: '#2a8a3e', flowers: ['#ff8ab0', '#ffe066'], amb: 'spore' },
  sky: { sky: ['#3a8ae0', '#8ac8f8', '#f0f8ff'], sun: '#ffffff', sunY: .18, mtn: ['#c8dcf4', '#eaf4ff'], hill1: '#ffffff', hill2: '#e0ecf8', tree: '#ffffff', treeHi: '#ffffff',
    dirt: '#c8d8f0', dirtDk: '#8aa0c8', stone: '#e8f0fa', grass: '#ffffff', grassHi: '#ffffff', grassDk: '#d4e2f4', flowers: ['#ffe066'], amb: 'pollen' },
  haunt: { sky: ['#0e0a22', '#2e1e4e', '#5a3a6e'], sun: '#f4f0ff', sunY: .22, mtn: ['#2a1e3e', '#3e2c56'], hill1: '#2e2244', hill2: '#1e1630', tree: '#1a1226', treeHi: '#2e2240',
    dirt: '#3e3450', dirtDk: '#1a1426', stone: '#5a4e6e', grass: '#5a4a7a', grassHi: '#8a7ab0', grassDk: '#3a2e56', flowers: ['#8affd8'], amb: 'firefly', stars: true },
  castle: { sky: ['#14143a', '#3a2a6a', '#c86a7a'], sun: '#fff0c0', sunY: .25, mtn: ['#2a2a4a', '#3e3e66'], hill1: '#2e2e50', hill2: '#20203a', tree: '#1a1a30', treeHi: '#2e2e4a',
    dirt: '#5a5a72', dirtDk: '#2a2a3e', stone: '#7a7a96', grass: '#8a8aa8', grassHi: '#c8c8e0', grassDk: '#5a5a7a', flowers: ['#ffe066'], amb: 'firefly', stars: true },
  cave: { sky: ['#070a18', '#121a34', '#24345a'], sun: '#8af4ff', sunY: 2, mtn: ['#1a2244', '#2e3e70'], hill1: '#1c2442', hill2: '#181e36', tree: '#4ac8f0', treeHi: '#c8f4ff',
    dirt: '#45456a', dirtDk: '#191a2c', stone: '#6a6a90', grass: '#5a6890', grassHi: '#a4b8e0', grassDk: '#333e62', flowers: ['#8af4ff', '#d0a8ff'], amb: 'firefly' }
};
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const rrect = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };

// ---------- 배경: 하늘 · 해 · 먼 산 · 구름 · 나무 언덕 · 가까운 언덕 (패럴랙스) ----------
// 배경 레이어는 테마마다 한 번만 '도트'로 구워 두고(가장자리 반투명 픽셀 제거) 패럴랙스로 이어 붙인다

// 발밑 그림자: 아래쪽 가장 가까운 바닥에 높이에 따라 작아지는 타원

/* =========================================================
   P. 픽셀 아트 (GBA풍 도트) — 팔레트 문자 그리드 → 오프스크린 스프라이트
   ========================================================= */
const hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function mkSpr(rows, pal) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), img = x.createImageData(w, h);
  rows.forEach((r, yy) => { for (let xx = 0; xx < w; xx++) { const col = pal[r[xx]]; if (!col) continue; const [R, G, B] = hexRGB(col), i = (yy * w + xx) * 4; img.data[i] = R; img.data[i + 1] = G; img.data[i + 2] = B; img.data[i + 3] = 255; } });
  x.putImageData(img, 0, 0); return c;
}
const shade = (hex, k) => { const [r, g2, b] = hexRGB(hex), f = v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))).toString(16).padStart(2, '0'); return '#' + f(r) + f(g2) + f(b); };

// ---- 썬글라스맨 파츠 (오른쪽을 보는 기준) ----
const KP = { o: '#173a35', m: '#6fd8b8', l: '#c4f7e6', d: '#3e9e82', b: '#d6fff1' };
const SPR = {};
SPR.body = mkSpr([
  '...oooooo...',
  '..ommmmmmo..',
  '.omllmmmmmo.',
  'omlllmmmmmmo',
  'omllmmmmmmmo',
  'omlmmmmmbbmo',
  'ommmmmmbbbbo',
  'ommmmmmbbbbo',
  'odmmmmmmbbdo',
  '.oddmmmmddo.',
  '..oooooooo..'], KP);
SPR.puff = mkSpr([
  '....oooooo....',
  '..oommmmmmoo..',
  '.omllmmmmmmmo.',
  '.omlllmmmmmmo.',
  'omlllmmmmmmmmo',
  'omllmmmmmmmmmo',
  'omlmmmmmmmbbmo',
  'ommmmmmmmbbbbo',
  'ommmmmmmmbbbbo',
  'odmmmmmmmmbbdo',
  'odmmmmmmmmmddo',
  '.oddmmmmmmddo.',
  '..oooooooooo..'], KP);
SPR.foot = mkSpr(['.ooo.', 'offfo', '.ooo.'], { o: '#173a35', f: '#3d8a78' });
SPR.arm = mkSpr(['.oo.', 'omlo', 'omdo', '.oo.'], KP);
SPR.stone = mkSpr([
  '....oooooo....',
  '..oollggggoo..',
  '.olllgggggggo.',
  '.ollgggggggGo.',
  'olggggggggggGo',
  'oggggeggegggGo',
  'oggggeggegggGo',
  'ogggggggggGGGo',
  'oGggggggggGGGo',
  '.oGGGgggGGGGo.',
  '..oooooooooo..'], { o: '#2e2c2a', l: '#d2cec8', g: '#9a958e', G: '#6e6a64', e: '#1a1a1a' });
const capCache = {};
function capSpr(ab) {
  const key = ab || 'none'; if (capCache[key]) return capCache[key];
  const A = ab ? ABILITY[ab] : null, c = A ? A.cap : '#ffcc33';
  return capCache[key] = mkSpr([
    '....oooooo...',
    '...occwcccoo.',
    '..occcccccco.',
    'otttcCCCCCCCo',
    '.ooooooooooo.'], { o: '#2a2010', c, C: shade(c, .72), w: shade(c, 1.55), t: A ? A.trim : '#ffb020' });
}
const DECO = {
  flame: mkSpr(['..y..', '.yRy.', '.rRr.', 'rRYRr', '.rrr.'], { y: '#ffe066', Y: '#fff6b0', r: '#ff8a3a', R: '#ff4a2a' }),
  blade: mkSpr(['....w', '...wW', '..wW.', '.wW..', 'oo...'], { w: '#f2fff6', W: '#9fc8b0', o: '#2a6a44' }),
  pebble: mkSpr(['.oo.', 'oggo', 'oGgo', '.oo.'], { o: '#4a4540', g: '#d8d2ca', G: '#a39c94' }),
  orb: mkSpr(['y...y', '.oyo.', 'oyYyo', '.oyo.', 'y...y'], { y: '#ffe14d', Y: '#fff8c0', o: '#8a6a10' }),
  wand: mkSpr(['...y.', '..yYy', '...y.', '..o..', '.o...'], { y: '#ffe066', Y: '#fffbe0', o: '#6a4a20' }),
  plume: mkSpr(['..w..', '.wwr.', '.wrr.', '..r..', '..o..'], { w: '#f2f4ff', r: '#ff5a6e', o: '#444444' }),
  flake: mkSpr(['w.w.w', '.www.', 'wwWww', '.www.', 'w.w.w'], { w: '#ffffff', W: '#a8e8ff' }),
  fuse: mkSpr(['...y.', '..yRy', '..o..', '.o...', 'o....'], { y: '#ffcc33', R: '#ff5a3c', o: '#c9a26a' }),
  wing: mkSpr(['ww...', 'wwww.', '.wwWo'], { w: '#ffffff', W: '#d8e0ec', o: '#9aa4b8' }),
  ring: mkSpr(['.ooooo.', 'o..k..o', '.ooooo.'], { o: '#c9a0ff', k: '#120a22' }),
  star: mkSpr(['.y.', 'yYy', '.y.'], { y: '#ffe066', Y: '#fffbe0' }),
  mallet: mkSpr(['oooooo', 'oWwwwo', 'owwwdo', 'oooooo', '..oo..', '..oh..', '..oh..'], { o: '#4a2a10', w: '#c98a4a', W: '#e8b070', d: '#9a6a3a', h: '#e8c890' }),
  band: mkSpr(['....rr', 'rrrrrR', 'RRRRR.', '....r.'], { r: '#ff5a5a', R: '#c02a2a' }),
  swirl: mkSpr(['.www.', 'w...w', 'w.ww.', 'w....', '.www.'], { w: '#e6f6fa' }),
  mask: mkSpr(['.kkkkk', 'kKKKKk', 'kkkkkk', '.k..k.', 'k....k'], { k: '#2e2e44', K: '#5a5a7a' })
};

// ---- 적 ----
const ESPR = {
  walker: mkSpr([
    '.....gG.....', '......g.....', '...oooooo...', '..oAAaaaao..', '.oAAaaaaaao.', '.oAaaacccco.',
    'oaaaacececco', 'oaaaacececco', 'oaaaaacccccao'.slice(0, 12), '.oaaaaaaaao.', '..oooooooo..', '..ff....ff..'],
    { o: '#5a2e12', a: '#f0a35e', A: '#ffd2a0', c: '#ffe8c8', e: '#2a1408', g: '#5cbf4a', G: '#8ae070', f: '#7a4a24' }),
  fireBug: mkSpr([
    '.....y......', '....yYy.....', '....yRy.....', '...oooooo...', '..oRRrrrroo.', '.oRrrrrrwwo.',
    '.orrrrrrweo.', 'oddddddddddo', '.oooooooooo.', '..f..f..f...'],
    { o: '#5a1208', r: '#ff6a3d', R: '#ffa070', d: '#c0381e', y: '#ffe066', Y: '#fff6b0', w: '#ffffff', e: '#220000', f: '#3a1008' }),
  cutterLeaf: mkSpr([
    '.....ww.....', '....wWo.....', '...oooooo...', '..oGGggggo..', '.oGgggggggo.', '.oggggegego.',
    '.oggggegego.', '.oggggggggo.', '..oggggggo..', '...oossoo...', '....ossso...'],
    { o: '#1a4a1a', g: '#4fc05c', G: '#8ae38f', w: '#eafff0', W: '#a8c8b0', e: '#112233', s: '#3a8a3a' }),
  stoneTurtle: mkSpr([
    '....oooooo......', '..ooSSssssoo....', '.oSSsdsssdsso...', 'oSssssssssssoo..', 'osdssssdsssskko.',
    'ossssssssssokeKo', 'oooooooooooookko', '.okk.....okk....'],
    { o: '#2e2a24', s: '#9a8f80', S: '#c8bdae', d: '#6f675c', k: '#5c7a4a', K: '#84a86a', e: '#111111' }),
  sparkBall: mkSpr([
    'z...ooo...z', '..ooYYyoo..', '.oYYyyyyyo.', '.oYyyyyyyo.', 'zoyyyeyeyoz', '.oyyyeyeyo.',
    '.oyyyyyyyo.', '.odyyyyydo.', '..ooddddo..', 'z...ooo...z'],
    { o: '#6a4a00', y: '#ffe14d', Y: '#fff6b0', d: '#e0b020', e: '#333333', z: '#fff6a0' }),
  moth: mkSpr([
    'ww......ww', 'wWw....wWw', 'wWWwoowWWw', '.wWopPowW.', '..opPppo..', '..opepeo..', '..oppppo..', '...oooo...'],
    { o: '#4a2a6a', p: '#c58cff', P: '#e6c8ff', w: '#f4ecff', W: '#c8b8e8', e: '#222222' }),
  beamEye: mkSpr([
    '....y.....', '...yyy....', '....y.....', '....o.....', '..oooooo..', '.oPPpppoo.', 'oPpwwwwppo',
    'oppwweewpo', 'oppwweewpo', 'opppwwwppo', '.oppppppo.', '..oooooo..'],
    { o: '#3a1a6a', p: '#b98cff', P: '#e0ccff', w: '#ffffff', e: '#2a1050', y: '#ffe066' }),
  swordCrab: mkSpr([
    '..........ww', '.........wWo', '........wWo.', '..o..o.oWo..', '..e..e.oo...', '.oooooooroo.',
    'orRRrrrrrrro', 'orrrrrrrrrro', 'oddddddddddo', '.oooooooooo.', '.d..d..d..d.'],
    { o: '#5a1a10', r: '#e8735a', R: '#ffa890', d: '#b44a36', w: '#eef2ff', W: '#a8b4d0', e: '#111111' }),
  iceSprite: mkSpr([
    'I....I....I', '.I...I...I.', '..I.ooo.I..', '...oIIioo..', 'IIoIiiiiioI', '..oiiieieio',
    '..oiiieieio', '...oiiiiio.', '..I.ooooo.I', '.I...I...I.', 'I....I....I'],
    { o: '#1a4a6a', i: '#bfeeff', I: '#ffffff', e: '#223344' }),
  bombBug: mkSpr([
    '.......f.y..', '......f.yYy.', '......f..y..', '...ooooo....', '..oBBbbbo...', '.oBbbbbbwo..',
    '.obbbbbweo..', '.obbbbbbbo..', '..obbbbbo...', '...ooooo....', '..l.l.l.....'],
    { o: '#111118', b: '#3a3a44', B: '#6a6a78', f: '#c9a26a', y: '#ffcc33', Y: '#fff0a0', w: '#ffffff', e: '#000000', l: '#222222' }),
  wingBird: mkSpr([
    '..ww........', '.wWww.......', '..wWWw......', '...ooooo....', '..oCCccco...', '.oCcccceobb.',
    '.occcccccobb', '.odcccccco..', '..odddddo...', '...ooooo....'],
    { o: '#6a4a20', c: '#fff4d6', C: '#ffffff', d: '#e0c890', b: '#ffb347', e: '#222222', w: '#ffffff', W: '#c8d0e0' }),
  hammerMole: mkSpr([
    '.......hh...', '......hHh...', '....oooooo..', '...oBBbbbbo.', '..oBbbbbbbbo', '..obbbpebpeo',
    '..obbbbbnbbo', '.oobbbbbbbbo', 'oddobbbbbbo.', 'o..oooooooo.', '...ff....ff.'],
    { o: '#3a2410', b: '#9a6a3a', B: '#c99060', p: '#ffffff', e: '#111111', n: '#ff9aa0', h: '#8a8a94', H: '#c8c8d0', d: '#c98a4a', f: '#5a3a1a' }),
  fistFrog: mkSpr([
    '..oo....oo..', '.oweo..oweo.', '.oeeoooeeoo.', 'oGggggggggGo', 'oggggrrrgggo', 'oggggggggggo',
    '.orrrrrrrro.', 'oWgggggggWWo', 'oWo.oooo.oWo', '.o........o.'],
    { o: '#1a4a1a', g: '#5ac05a', G: '#8ae38f', e: '#111111', w: '#ffffff', r: '#e84040', W: '#ffffff' }),
  whirlTop: mkSpr([
    '.....ww.....', '...wwwwww...', '..w.oooo.w..', '...oCCcco...', '..oCcccccco.', '.occeccecco.',
    '..occcccco..', '...occcco...', '....occo....', '.....oo.....', '..w......w..'],
    { o: '#3a6a7a', c: '#bfe4ee', C: '#ffffff', e: '#223344', w: '#e6f6fa' }),
  shadowNinja: mkSpr([
    '...oooooo...', '..oKKkkkko..', '.oKkkkkkkkr.', '.okwwkwwkkrr', '.okwekweko.r', '.okkkkkkkko.',
    '..oooooooo..', '.okkkkkkkko.', '..oo....oo..'],
    { o: '#111118', k: '#2e2e44', K: '#5a5a7a', w: '#ffffff', e: '#111111', r: '#e84040' })
};

// ---- 아이템 ----
const ISPR = {
  food: mkSpr(['....b.....', '...ooo....', '..oPPpoo..', '.oPpppppo.', '.owwwwwwo.', '.oppppppo.', '..oppppo..', '...oooo...'],
    { o: '#7a2a3a', p: '#ff9db0', P: '#ffd0da', w: '#ffffff', b: '#8b5a2b' }),
  tomato: mkSpr(['...g.g....', '....gGg...', '..oogoo...', '.orRrrro..', 'orRrrrrro.', 'orrrrrrro.', 'orrrrrrro.', '.orrrrro..', '..ooooo...'],
    { o: '#6a1010', r: '#e83b3b', R: '#ff9a9a', g: '#3a9a3a', G: '#6acd5a' }),
  crystal: mkSpr(['....o....', '...oCo...', '..oCcco..', '.oCccddo.', 'oCcccdddo', '.occcddo.', '..occdo..', '...odo...', '....o....'],
    { o: '#1a5a7a', c: '#8ff0ff', C: '#e8ffff', d: '#3ab8d8' }),
  star: mkSpr(['....o....', '...oYo...', 'ooooYyooo', 'oYYyyyydo', '.oyyyyyo.', '..oyyydo.', '.oyyoyydo', '.odo.odo.', '..o...o..'],
    { o: '#8a5a00', y: '#ffe066', Y: '#fff7c2', d: '#e0a820' }),
  candy: mkSpr(['..oooo..', '.oabcao.', 'oacbabco', 'obawacbo', '.oacbao.', '..oooo..', '...ss...', '...ss...', '...ss...'],
    { o: '#6a1a4a', a: '#ff6aa8', b: '#ffe066', c: '#6ad0ff', w: '#ffffff', s: '#d8d8d8' })
};

// ---- 썬글라스맨 합성: 32×32 임시 캔버스에 파츠를 1:1로 쌓고, 늘이기/줄이기·뒤집기만 화면에서 처리 ----
const KC = document.createElement('canvas'); KC.width = 72; KC.height = 64; const kc = KC.getContext('2d', { willReadFrequently: true });
// 주인공 '썬글라스맨': 얼굴(몸)에 가늘고 긴 팔다리가 바로 붙은 민트색 동그리 + 위로 솟은 머리카락 세 갈래 + 뾰족한 부메랑형 선글라스
// 주인공 '썬글라스맨' (사용자 스케치 기준): 아래로 뾰족한 V자 얼굴 = 몸, 위로 솟은 머리카락 세 갈래,
// 끝이 치켜 올라간 V자 선글라스, 한쪽 입꼬리를 올린 씨익 웃음, 큰 주먹, 가는 다리, 앞코가 뾰족한 신발
const LIMB = '#2f6f63', SOLE = '#5a3a10';
function px(x, y, c, w = 1, h = 1) { kc.fillStyle = c; kc.fillRect(x, y, w, h); }
function spike(cxp, baseY, h, lean, col, dark, bw = 5) {
  for (let pass = 0; pass < 2; pass++) for (let r = 0; r < h; r++) {
    const w = Math.max(1, Math.round(bw * (1 - r / h))), x = cxp - Math.floor(bw / 2) - Math.round(r * lean), y = baseY - r;   // 왼쪽 변이 곧고 오른쪽 변이 기운 삼각형
    if (pass === 0) { px(x - 1, y, KP.o, w + 2, 1); if (r === h - 1) px(x, y - 1, KP.o); }
    else { px(x, y, col, w, 1); if (w > 2) px(x + w - 1, y, dark, 1, 1); if (w > 3 && r % 2 === 0) px(x + 1, y, shade(col, 1.25), 1, 1); }
  }
}
// ---- 머리카락 시안: 다각형(점 목록)이나 원 [x, y, r]으로 그린다. 좌표는 머리 왼쪽 위가 (0,0), 위쪽이 -y ----
const HAIR = { n: +((/[?&]hair=(\d)/.exec(location.search) || [0, 0])[1]) };
const HAIRS = [null,
  /* 1 왕관   */ [[[0, 0], [-2, -8], [5, 0]], [[11, 0], [18, -8], [16, 0]], [[4, 0], [8, -13], [12, 0]]],
  /* 2 큰 불꽃 */ [[[0, 0], [-2, -9], [6, 0]], [[4, 0], [5, -12], [11, -3], [11, 0]], [[9, 0], [10, -15], [17, -5], [16, 0]]],
  /* 3 뒤로 넘김 */ [[[0, 0], [-6, -4], [-1, -4], [6, 0]], [[3, 0], [-3, -9], [3, -7], [11, 0]], [[7, 0], [2, -13], [9, -9], [16, 0]]],
  /* 4 뭉게   */ [[2, -1, 3], [14, -1, 3], [5, -4, 3], [11, -4, 3], [8, -6, 3]],
  /* 5 볏     */ [[[2, 0], [5, -13], [8, -7], [10, -11], [12, -5], [14, -7], [15, 0]]],
  /* 6 가시 다섯 */ [[[0, 0], [-3, -6], [4, 0]], [[13, 0], [19, -6], [16, 0]], [[2, 0], [2, -10], [7, 0]], [[9, 0], [14, -10], [14, 0]], [[5, 0], [8, -14], [11, 0]]]];
function span(x0, x1, y, pass, col, dark) {
  if (x1 < x0) return;
  if (pass === 0) { px(x0 - 1, y, KP.o, x1 - x0 + 3, 1); px(x0, y - 1, KP.o, x1 - x0 + 1, 1); px(x0, y + 1, KP.o, x1 - x0 + 1, 1); }
  else { px(x0, y, col, x1 - x0 + 1, 1); if (x1 - x0 > 1) px(x1, y, dark); if (x1 - x0 > 3 && (y & 1)) px(x0 + 1, y, shade(col, 1.2)); }
}
function poly(pts, ox, oy, pass, col, dark) {
  let y0 = 99, y1 = -99; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  for (let y = y0; y <= y1; y++) {
    let a = 99, b = -99; const yc = y === y0 ? y + .25 : y === y1 ? y - .25 : y;
    for (let i = 0; i < pts.length; i++) { const P1 = pts[i], P2 = pts[(i + 1) % pts.length]; if ((P1[1] - yc) * (P2[1] - yc) > 0 || P1[1] === P2[1]) continue; const x = P1[0] + (P2[0] - P1[0]) * (yc - P1[1]) / (P2[1] - P1[1]); a = Math.min(a, x); b = Math.max(b, x); }
    if (b >= a) span(ox + Math.round(a), ox + Math.max(Math.round(a), Math.round(b) - 1), oy + y, pass, col, dark);
  }
}
function disc(cxp, cyp, r, pass, col, dark) { for (let y = -r; y <= 0; y++) { const w = Math.round(Math.sqrt(r * r - y * y + r * .6)); span(cxp - w, cxp + w - 1, cyp + y, pass, col, dark); } }
const mirror = rows => rows.map(h => h + h.split('').reverse().join(''));
// 렌즈 안쪽(테두리 제외)에 비스듬한 반사광 줄을 넣는다
const hatch = rows => rows.map((row, r) => row.split('').map((ch, c) => {
  const G = (rr, cc) => (rows[rr] || '')[cc] === 'G';
  if (ch !== 'G' || !(G(r - 1, c) && G(r + 1, c) && G(r, c - 1) && G(r, c + 1))) return ch;
  const k = ((c < row.length / 2 ? c + r : row.length - 1 - c + r) % 4 + 4) % 4; return k === 0 ? 'W' : k === 1 ? 'H' : ch;
}).join(''));
const FISTP = ['..oooo..', '.oFFFFo.', 'oFLFFFFo', 'oFFFfFfo', 'oFFFfFfo', 'oFfFFFFo', '.oFFFFo.', '..oooo..'];
const SGM = {
  // 얼굴 = 몸: 옆이 곧게 내려오다가 아래에서 모여 턱이 뾰족한 방패 모양 (윗부분은 머리카락과 선글라스가 덮는다)
  head: mkSpr([
    '.oooooooooooooo.', 'omlmmmmmmmmmmmdo', 'omlmmmmmmmmmmmdo', 'omlmmmmmmmmmmmdo', 'omlmmmmmmmmmmmdo', 'omlmmmmmmmmmmmdo', 'ommmmmmmmmmmmmdo', 'ommmmmmmmmmmmmdo',
    'ommmmmmmmmmmmmdo', 'ommmmmmmmmmmmmdo', '.ommmmmmmmmmmdo.', '..ommmmmmmmmdo..', '...oommmmmdoo...', '.....oomdoo.....', '.......oo.......'], KP),
  // 걸을 때: 몸을 진행 방향으로 45도쯤 튼 모습. 턱이 앞쪽으로 치우치고, 선글라스는 앞(먼 쪽) 렌즈가 짧게 보인다
  headT: mkSpr([
    '.oooooooooooooo.', 'omlmmmmmmmmmmmdo', 'omlmmmmmmmmmmmdo', 'omlmmmmmmmmmmmdo', 'omlmmmmmmmmmmmdo', 'omlmmmmmmmmmmmdo', 'ommmmmmmmmmmmmdo', 'ommmmmmmmmmmmmdo',
    'ommmmmmmmmmmmmdo', 'ommmmmmmmmmmmmdo', '..ommmmmmmmmmdo.', '....ommmmmmmdo..', '......oommmdoo..', '........oomdoo..', '..........oo....'], KP),
  shadesT: mkSpr(['G............', 'GGG..........', '.GGGWG.......', '..GGGWGGGG...', '...GGGWGGWG..', '...GGGGWGGWG.', '....GGGGWGGWG', '.....GGGGGGGG', '......GGGGGGG', '.......GGGGG.', '.........GG..']
    .map((h, i) => h + ['........G', '......GGG', '....GWGG.', '..GGGWGG.', '.GWGGGG..', 'GGWGGGG..', 'GWGGGG...', 'GGGGGG...', 'GGGGG....', '.GGGG....', '.GG......'][i]),
    { G: '#141824', g: '#3a4258', H: '#7ad0ff', W: '#e8f6ff' }),
  puff: mkSpr([
    '...oooooooooooo...', '..ommllllmmmmmmo..', '.omllllmmmmmmmmmo.', 'omllmmmmmmmmmmmmmo', 'omlmmmmmmmmmmmmmmo', 'omlmmmmmmmmmmmmmdo', 'ommmmmmmmmmmmmmmdo',
    'ommmmmmmmmmmmmmmdo', '.ommmmmmmmmmmmmdo.', '.ommmmmmmmmmmmmdo.', '..ommmmmmmmmmmdo..', '...ommmmmmmmmdo...', '....oommmmmddo....', '......oooooo......'], KP),
  // 선글라스: 가운데가 깊게 파인 V자. 렌즈는 바깥 끝이 위로 치솟은 칼날 모양이고, 안쪽 아래에 꼭짓점이 하나씩 있다. 흰 빗금은 반사광
  shades: mkSpr(mirror([
    'G............', 'GGG..........', '.GGGWG.......', '..GGGWGGGG...', '...GGGWGGWG..', '...GGGGWGGWG.', '....GGGGWGGWG', '.....GGGGGGGG', '......GGGGGGG', '.......GGGGG.', '.........GG..']),
    { G: '#141824', g: '#3a4258', H: '#7ad0ff', W: '#e8f6ff' }),
  fist: mkSpr(FISTP, { o: '#3a2410', F: '#ffb020', f: '#c87a10', L: '#ffe09a' }),
  shoe: mkSpr(['..SSS......', '.SSSSB.....', '.SSSBSSBS..', 'SSSSBSSBSSS', 'ooooooooooo'], { S: '#ffcc33', B: '#c47a14', o: '#5a3a10' }),
  cuff: mkSpr(['oooo', 'FFFF', 'oooo'], { o: '#3a2410', F: '#ffb020' })
};
// 사용자가 직접 찍은 32×32 도트 머리(머리카락 + 선글라스 + 얼굴). o 테두리 · G 선글라스 · H 렌즈 반사 · m/d 얼굴 · h/e 머리카락
const USER_HEAD = [
  '.....ooo.....ooo......o',
  '....oooeo....oeo.....oo',
  '....ooheoo.ooheo...ooeo',
  '...ooohheooohheo..ooeo.',
  '...oohhheoohhheo.ooheo.',
  '...oohhheoohhheooohheo.',
  'GG.ohhhhhhhhhheoohheoo.',
  'GGGGhhhhhhhhhheohhheo..',
  '.GGGGGhhhhhhhhhhhhheo..',
  '.GGGGGGmmmmmmmmmmmmGGGG',
  '..GGGGGGGmmmmmmmmmmGGG.',
  '..GGGGGGGGmmmmmmmmmGGG.',
  '..GGGGGGGGGGmmmmmmGGGG.',
  '..GGGGGGGHHGGmmmmGGGG..',
  '..GGGGGGHHHHGGmmGGGGG..',
  '..GGGGGGHHHGGGmGGGGG...',
  '..omGGGHHHGGGHGGGGGG...',
  '..omGGHHHHGGGGGGGGGG...',
  '..omGGGGHGGGGmGGGGGG...',
  '..ommmmGGGGGmmGGGdo....',
  '..ommmmmGGGGmmmGGdo....',
  '..ommmmmmmmmmmmmmdo....',
  '..oommmmmmdoooommdo....',
  '...ooommmmmmmmmmmdo....',
  '......oommmmmmmmdoo....',
  '.......oommmmmdoo......',
  '.........oooooo........',
  '..........oo...........'];
const headCache = {};
function userHead(hc) { return headCache[hc] || (headCache[hc] = mkSpr(USER_HEAD, { o: KP.o, G: '#141824', H: '#7ad0ff', m: KP.m, d: KP.d, h: hc, e: hc === KP.m ? KP.d : shade(hc, .7) })); }
// 사용자가 직접 찍은 전신 도트(q = 원본, 비스듬한 모습)와 거기서 만든 정면·뒤·옆 모습. 모습마다 조각(몸통·왼팔·오른주먹·두 다리)으로 나눠 둔다.
// 칸: # 테두리 · m 몸 · w 흰색 · r 신발 · y 팔다리
const USER_VIEWS = {"q": {"x0": -2, "body": ["........................#........", ".......................#m#.......", ".................#....#m#........", "................#....#mm#........", "...............##...#mm#....##...", "..............#m#..#mmm#...#mm#..", ".............#mm#.#mmmm#..#mm#...", "............#mm#..#mmmm#.#mm#....", "...........#mmm#.#mmmm#.#mmm#....", "...........#mmm##mmmmm#.#mm#.....", "..........#mmmm#mmmmmmm#mmm#.....", "..........#mmmm#mmmmmmmmmmm#.....", ".......##.#mmmmmmmmmmmmmmm#......", "........##mmmmmmmmmmmmmmmm#.##...", "........###mmmmmmmmmmmmmmm###....", "........####mmmmmmmmmmmmm####....", ".........####mmmmmmmmmmm####.....", ".........#####mmmmmmmmm#####.....", ".........########mmmmm#####......", "..........#####w##mm##ww###......", ".........######ww#####w#####.....", ".........######www###ww###.......", ".........#m###www####w##m##......", ".........#mmm##w###m###mm#.......", ".........#mmmm####mmm##mmm#......", ".........#mmmmmm#mmmmmmmm##......", "..........##mmmmmm###mmm#.#......", "............##mmmmmmmmm#.........", "..............##mmmmmm##.........", "................###m###..........", "...................#.............", ".................................", ".................................", ".................................", ".................................", ".................................", "................................."], "armL": [".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".........y.......................", ".......####......................", "......#www#......................", ".....#wwwww#.....................", ".....#wwww###....................", ".....#wwwwww#....................", ".....#wwwwww#....................", "......##www#.....................", "........###......................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", "................................."], "fistR": [".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", "..........................y###...", "..........................#www#..", "..........................wwwww#.", "..........................#wwww#.", "..........................###ww#.", "..........................#www#..", "...........................####..", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", "................................."], "legL": [".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", "..............#y.................", ".............#y#.................", "...........##y#..................", ".........##w###..................", ".......###ww#rr#.................", "......#rrr#w##r#.................", ".....#rrrr#ww#r#.................", ".....###########................."], "legR": [".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".......................y#........", "......................#y#........", "......................###........", "......................####.......", ".....................#r#w##......", ".....................#r##rr#.....", ".....................##w#rrr#....", ".....................########...."], "y0": -8, "lt": 29, "mouth": [20, 26], "sh": [27, 24], "fo": [27, 21], "hat": [16, 5]}, "front": {"x0": -3, "body": [".......................................", "...................#...................", "..................#m#..................", "................#.#m#.#................", "...............##.#m#.##...............", "..............#m##mmm##m#..............", ".............#mm##mmm##mm#.............", "............#mm#.#mmm#.#mm#............", "...........#mmm#.#mmm#.#mmm#...........", "...........#mmm##mmmmm##mmm#...........", "..........#mmmm#mmmmmmm#mmmm#..........", "..........#mmmm#mmmmmmm#mmmm#..........", ".......##.#mmmmmmmmmmmmmmmmm#.##.......", "........##mmmmmmmmmmmmmmmmmmm##........", "........###mmmmmmmmmmmmmmmmm###........", "........####mmmmmmmmmmmmmmm####........", ".........####mmmmmmmmmmmmm####.........", ".........#####mmmmmmmmmmm#####.........", ".........########mmmmm########.........", "..........#####w##mmm##w#####..........", ".........######ww#####ww######.........", ".........######www###www######.........", ".........#m###www#####www###m#.........", ".........#mmm##w###m###w##mmm#.........", ".........#mmmm####mmm####mmmm#.........", ".........#mmmmmm#mmmmm#mmmmmm#.........", "..........##mmmmmm###mmmmmm##..........", "............##mmmmmmmmmmm##............", "..............##mmmmmmm##..............", "................###m###................", "...................#...................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", "......................................."], "armL": [".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".........y.............................", ".......####............................", "......#www#............................", ".....#wwwww#...........................", ".....#wwww###..........................", ".....#wwwwww#..........................", ".....#wwwwww#..........................", "......##www#...........................", "........###............................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", "......................................."], "fistR": [".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".............................y.........", "............................####.......", "............................#www#......", "...........................#wwwww#.....", "..........................###wwww#.....", "..........................#wwwwww#.....", "..........................#wwwwww#.....", "...........................#www##......", "............................###........", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", "......................................."], "legL": [".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", "..............#y.......................", ".............#y#.......................", "...........##y#........................", ".........##w###........................", ".......###ww#rr#.......................", "......#rrr#w##r#.......................", ".....#rrrr#ww#r#.......................", ".....###########......................."], "legR": [".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................................", ".......................y#..............", ".......................#y#.............", "........................#y##...........", "........................###w##.........", ".......................#rr#ww###.......", ".......................#r##w#rrr#......", ".......................#r#ww#rrrr#.....", ".......................###########....."], "y0": -8, "lt": 29, "mouth": [18, 26], "sh": [31, 24], "fo": [31, 21], "hat": [19, 2]}, "side": {"x0": -5, "y0": -18, "lt": 35, "mouth": [26, 31], "sh": [31, 28], "fo": [32, 24], "hat": [15, 2], "body": ["................................................", "............##..................................", "...........#mm#...........#.....................", "............#mm####.......##....................", "....##.......#mmmmm##.....#m#...................", "...#mm####...#mmmmmmm#....#m#...................", "....#mmmmm##.#mmmmmmmm#...#mm#..................", ".....#mmmmmm#.#mmmmmmmm#..#mmm#.................", ".....#mmmmmmm#mmmmmmmmmm#.#mmm#.................", "......#mmmmmmm#mmmmmmmmmm##mmm#.................", "......#mmmmmmmm#mmmmmmmmm#mmmmm#................", ".......#mmmmmmmmmmmmmmmmmmmmmmm#................", ".......#mmmmmmmmmmmmmmmmmmmmmmm#................", ".......#mm#mmmmmmmmmmmmmmmmmmmmm#..#............", "........#m##mmmmmmmmmmmmmmmmmmmm#..#............", "........#m###mmmmmmmmmmmmmmmmmmm#..#............", ".........#m####mmmmmmmmmmmmmmmmm#.##............", ".........#m#####mmmmmmmmmmmmmmmm####............", ".........#m#######mmmmmmmmmmmmmmm###............", "..........#m#######mmmmmmmmmmmmm###.............", "..........#mm########mmmmmmmmmmm###.............", "...........#m##########mmmmmmmm####.............", "...........#mm##########mmmmmm####..............", "...........#mmm########w#mmmm#w###..............", "............#mmm######www#mm##w#................", ".............mmm#####wwww####ww##...............", ".............#mmm####www#####w###...............", "..............#mm###wwww###m#w###...............", "...............#mm#wwww###mm#####...............", "...............#mm#wwww##mmmmmm##...............", "................#mm#ww##mmmmmmm##...............", "................#mmm##mmmm###mm#................", "................#mmmmmmmmmmmmmm##...............", ".................#mmmmmmmmmmmmm##...............", ".................##mmmmmmmmm####................", "..................##########....................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................"], "armL": ["................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "..........###...................................", ".........#www##.................................", ".........#wwwww#................................", "........#wwww####...............................", "........#wwwwwww#...............................", "........#wwwwwwww#..............................", "........#wwwwwwww#..............................", ".........#wwwwww##..............................", ".........#wwwww###..............................", "..........######................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................"], "fistR": ["................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................####............", "................................##ww#...........", "................................#w#w#...........", "................................w#ww#...........", "...............................#w#ww#...........", "...............................#wwww#...........", "...............................#www##...........", "...............................####.............", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................"], "legL": ["................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "..................#ww#..........................", "..................#w#...........................", ".................#ww#...........................", "................####............................", "...............##rr#............................", "..............#ww#r#............................", ".............#r#ww##............................", "............##r#www##...........................", "............#rrr#www#...........................", "...........##rrr##ww#...........................", "...........##########...........................", "................................................"], "legR": ["................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "............................w#..................", "............................#w#.................", ".............................##.................", ".............................#w#................", "...........................##########...........", "...........................#rrrrrrr#w##.........", "...........................#rrrrrr#www##........", "...........................#rrrrr#www#rr#.......", "...........................#rrrrr#ww#rrrr##.....", "..........................#rrrrr#www#rrrrrr#....", "..........................#rrrrr#ww#rrrr#####...", "..........................##############........", "................................................"]}, "punch": {"x0": -5, "y0": -18, "lt": 35, "mouth": [26, 31], "sh": [31, 28], "fo": [40, 24], "hat": [15, 2], "body": ["................................................", "............##..................................", "...........#mm#...........#.....................", "............#mm####.......##....................", "....##.......#mmmmm##.....#m#...................", "...#mm####...#mmmmmmm#....#m#...................", "....#mmmmm##.#mmmmmmmm#...#mm#..................", ".....#mmmmmm#.#mmmmmmmm#..#mmm#.................", ".....#mmmmmmm#mmmmmmmmmm#.#mmm#.................", "......#mmmmmmm#mmmmmmmmmm##mmm#.................", "......#mmmmmmmm#mmmmmmmmm#mmmmm#................", ".......#mmmmmmmmmmmmmmmmmmmmmmm#................", ".......#mmmmmmmmmmmmmmmmmmmmmmm#................", ".......#mm#mmmmmmmmmmmmmmmmmmmmm#..#............", "........#m##mmmmmmmmmmmmmmmmmmmm#..#............", "........#m###mmmmmmmmmmmmmmmmmmm#..#............", ".........#m####mmmmmmmmmmmmmmmmm#.##............", ".........#m#####mmmmmmmmmmmmmmmm####............", ".........#m#######mmmmmmmmmmmmmmm###............", "..........#m#######mmmmmmmmmmmmm###.............", "..........#mm########mmmmmmmmmmm###.............", "...........#m##########mmmmmmmm####.............", "...........#mm##########mmmmmm####..............", "...........#mmm########w#mmmm#w###..............", "............#mmm######www#mm##w######.######....", "..........###mmm#####wwww####ww###www#wwwwww#...", ".........#www##mm####www#####w###w####wwwwww#...", ".........#wwwww#m###wwww###m#w##.#...#wwwwwww#..", "........#wwww####m#wwww###mm####.....#ww#wwww#..", "........#wwwwwww#m#wwww##mmmmmm#.....#ww#wwww#..", "........#wwwwwwww#m#ww##mmmmmmm#......####ww#...", "........#wwwwwwww#mm##mmm####mm#.........###....", ".........#wwwwww##mmmmmm#kkk#mm#................", ".........#wwwww###mmmmm######mm##...............", "..........######.##mmmmmmmmm####................", "..................##########w#..................", "..................#ww#......#w#.................", "..................#w#........##.................", ".................#ww#........#w#................", "................####.......##########...........", "...............##rr#.......#rrrrrrr#w##.........", "..............#ww#r#.......#rrrrrr#www##........", ".............#r#ww##.......#rrrrr#www#rr#.......", "............##r#www##......#rrrrr#ww#rrrr##.....", "............#rrr#www#.....#rrrrr#www#rrrrrr#....", "...........##rrr##ww#.....#rrrrr#ww#rrrr#####...", "...........##########.....##############........", "................................................"], "armL": ["................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................"], "fistR": ["................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................"], "legL": ["................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................"], "legR": ["................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................", "................................................"], "whole": 1}};
// 썬글라스맨 동작 그림: 사용자가 준 동작 시트(걷기·달리기·점프·태클·가드·펀치·어퍼·흡입 등)를 게임 도트로 옮긴 것. 모두 오른쪽을 본다
const HERO = {"pal":{"a":"#0c0e14","b":"#282e3a","c":"#6e7682","d":"#28967e","e":"#4eceaa","f":"#84f0c8","g":"#bcfce4","h":"#ffffff","i":"#b8c2cc","j":"#e42830","k":"#961824","l":"#ff8c88","m":"#ffd23c","n":"#f08c32","o":"#a0a0a0","p":"#5a1420"},"frames":{"walk0":{"rows":[".......##..............","......#cc#.............","......#ggg##...........","......#dgggc##..#......","......#ceggggc##c#.....","..######eeggghcegg#....",".#cggccieegggggegi#....","..#fgggggegggggggg#....","...#eggggggggggggg#....","...#eeggagggggggggi#...","....#eegaaaogggggca#...","....#ceggaaooaaaoaa#...","...#ggggggooaaaaoa#....","..#ggeegffgaaafgaa#....","..#ceehgfffagfffag##...","..#cohdeefffgggggghc##.",".#cihhbeeeegggggohhhhg#","#ohhhhb##eeeggghhiihhi#","#chhhho##cedgghhhhhiii#","#chhhcccgeeoggchhhhic#.",".#cii#pphec##ghhhjji#..","..###pkkii#.#gikhjjc#..",".....#poik#.#ojjhccc#..",".....#ckkkp##ojpccc#...","......#####..#ppc##....","..............###......"],"cx":10,"hat":[10,2],"fo":[22,17]},"walk1":{"rows":["......##............",".....#oc##..........",".....#fggc#.........","......#eggg##..#....","......#efgggg##c#...",".######eegggggffc#..","#cgggiieegggggfgc#..",".#egggggegggggggg#..",".#ieegggggggggggg##.","..#ceegccggggggggoo#","...#eegaaaagggggoa#.","...#degaaaioaaaaaa#.","..#ggggggaiaaaaoa#..",".#fgeeggfgaaaggago#.",".#cceegdggaggggag#..","..###ggeeggggggfg#..","...#cgdeeeggggbiho#.","...#hhhcheefefbihh#.","..#chhhhhhggffcgghi#","..#chhhhhhcgggccohi#","..#chiikkhcgc##chi#.","...#cggpjkhhh#####..","....###pkkkjhjp#....",".......#ppjhjjjp#...","........#ppckppp#...",".........#######...."],"cx":10,"hat":[10,2],"fo":[19,18]},"walk2":{"rows":[".......##...............","......#ig##.............","......#iggg##...........",".......#egggi#..#.......","...###.#eggggg##g#......","..#ooc##eegggggegc#.....","..#gggggeegggggegg#.....","..#eegggggggggggfg#.....","...#eeggggggfffffgc#....","...#oeegaccgffffgcab#...","....#eegaaaccagaccb#....","....#ggggaaccaaacab#....","...#fgggggccaaabcb#.....","..#eeegggfggagggggo####.","..#ccggdefgggggggg#hhhc#",".#chhheeeeggggggggghhhh#",".#hhhhddeeegggggigghhhh#","#ohhhh###ieeggg###cciic#","#ohhih##ccedgg##..##cc#.",".#cgc#piieecggcc######..","..###pkkii###hhhkjpb#...","....#pkkic#.#iohhkcc#...",".....#kkkk#.#pjjccc#....",".....#pkkkp##pjccc#.....","......#####..#cc##......","..............##........"],"cx":11,"hat":[11,2],"fo":[23,15]},"walk3":{"rows":["......###.............",".....#ggc##...........","......#eggo##.........","......#eegggi#.##.....","..###.#eefgghi#gc#....",".#ccc##eegggghcgg#....",".#ggggggeegggggfg#....",".#ceffgggggggggggi#...","..#eefgggggggggggg#...","...#eeggaagggggggaa#..","...#deegaaaoogaaca#...","...#gggggaoobaaaca#...","..#gggggggibaagaa#....",".#cgeeeeggggagggac#...",".#coideeghgggggghh#...","#ciiieeeechggghhhhh#..","#gicihhheeghhhhhhhh#..","#ciiihhhhgcchbhihii#..",".#cgpphhggc#ifgbii###.","..#pjjhhgc#.#cgih#ppp#","..#pjjhco#...#hhkhjjp#","..#hhhcg#....#ikkikc#.","..#pjji#.....#ckjcc#..","..#pjp#.......#pkc#...","...#p#.........###....","....#................."],"cx":10,"hat":[10,1],"fo":[21,19]},"run0":{"rows":["..........##..............",".........#gc##............",".........#eggg#...........",".........#eeggo#..##......",".....###.#iegggh##cg#.....","....#gcc##iegggghcgc#.....","....#ggggggegggggefg#.....",".....#egggggggggggeg#.....",".....#ceggggggggggfgg#....","......#eeggcggggggggc#....","..#####eeggabagggggca#....",".#oohcchgggaaoocaaoca##...","#hhhhhhhhhggaobaaaia##g#..","#hhhhhcdeigfgaaaggaahhhh#.","#ihhhi#ceeeffaagggachhhhc#","#iiig##eeeefffgggggcicihc#",".####kkocceeegggggiihiii#.","...#pkkic#edegggc##gcio#..","..#cikigfeeeiihhc#.####...","..#piiggffc###chhh##pp#...",".#pkki#####...#ihhhjjpc#..",".#pkp#........#iijhjcc#...","..###..........#pjccc#....","...............#ppcc#.....","................####......"],"cx":12,"hat":[12,1],"fo":[25,14]},"run1":{"rows":["........##................",".......#ig##..............",".......#iggo##............","........#egghi#..#........","........#eggghh##g#.......","...######eegggghefg#......","..#cgggcceegggggdfg#......","...#eeggggggggfggfg#......","....#eegggggggggffg##.....","....#ceegcgggggggggci#....",".....#eeggaaagggggca####..",".....#geggaaooaaaaba#chh#.","...##ggggggaoaaaaca#chihh#",".##hhghhgggggaaggcagchghh#","#chhhhhceegggggggggcgiiic#","#hhhhhheeeegggggggihhiic#.","#hhhhcheeeeeggggfioccc##..","#iiihphhhhceeeeegc######..",".#ccpjjhhhggdddcggc##pkp#.","..##kjjhgggg####cghhhjjc#.","...#hhphcci#....#hhkhkcc#.","..#pjhhc###.....#hkjhcc#..","..#pjjc#.........#kkcc#...","..#pp##..........#pcc#....","...##.............###....."],"cx":13,"hat":[13,2],"fo":[25,13]},"run2":{"rows":["........###...............",".......#igg##.............",".......#dgghc#...#........","........#egggh###c#.......","....###.#eeggghccg#.......","...#gco##eegggggegi#......","...#ggggggegggggeeg#......","...#oeggggggggggggg#......","....#eeggggggggggggc#.....",".....#eeggabgggggggcc#....",".....#eeegaaacbgaaca####..","...##cgggggaocaaaoa##ghc#.",".##ihchhhgggcaaaabachhhhc#","#chhhhhchgfggaggggggchhhc#","#hhhhhheeegggggggggcgiihc#","#hhhhhheeeegggggggggggcc#.","#ciiikkhhheeggggo##i####..",".#oipkkhhheeeggg#..#......","..##kkiiffec##ggg#####....","..#pikkiofc#..#ghhcpjp#...","..#kkiio###...#chhhjjcc#..","..#kkp##......#ckjhccc#...","..#p##.........#kjccc#....","...#...........#ppco#.....","................####......"],"cx":12,"hat":[12,1],"fo":[25,13]},"run3":{"rows":["................#..............","...............#c##............","...............#ggo#...........","...............#eegc#..........","...........###.#eeggg#..##.....","..........#cci##gegggg##gi#....","..........#ggggieegggggcgd#....","..........#cfggggegggggegg#....","...........#eegggggggggggg#....","...........#ceggogggffffgg#....",".......#####oeegbbbggggfggi#...","......#hhhhcheeggaboogggaaa#...",".....#hhhhhhghhggaoobaaaca####.",".....#chhhhccehgggoaaaaaaa#cic#",".....#iiihc##eeefffaaffaachh##.","......#ccc##ceeefffffgffg#ch#..",".......###pkhhheefffggffiiiii#.",".........#kkhhhheeggggcciibioc#","........#ikkhggffdiggg########.",".......#pkikhggfc###ggg######..","..###..#kkkc#####...#chhojjph#.",".#cco#.#pp##........#iikhjcc#..",".#ccoi#o####........#iikhccc#..","#ccccooooooo#........#pkcc##...",".###########..........#cc#.....",".......................##......"],"cx":18,"hat":[18,1],"fo":[30,15]},"jump0":{"rows":["........##..............",".......#gi##............",".......#eggg##..........",".......#eefggc#..#......",".......#ceggghi##c#.....","...######eeggghodg#.....","..#cggghceegggggego#....","...#egggggegggggggg#....","....#eggggggggggfgg#....","....#ceggacggggggggc#...",".....#eegaaaoggggaca#...","....##ggggaaooaaaoaa#...","...#cggggggooaaaaoa#....","..#cgghhggggaagggac##...","..#ghhhhefggaggggahic#..",".#hhhhceeeffgggggchihh#.","#ihhhhcgieeeggggc#ighhh#","#ihhhi###cffeeeef##iihi#",".#iiii#.#cgg##ccgg#iii#.","..#ci#.#hhhc##ihhh####..","...##..#hhhc##pphhp#....","......#jjjhp##kkijjp#...",".....#pjjjji##ppcpjp#...","......#ppjp#..######....",".......####............."],"cx":11,"hat":[11,1],"fo":[23,16]},"jump1":{"rows":[".......####...............","......#oggo##.............",".......#egggo##.##........",".......#defgggc#gg#..###..","...###.#iegggggceg#.#cic#.","..#gho###eegggggegc#chhhc#",".#hhhhcgggegggggggg#hhhhi#","#chhhhgggggggggggggchiiic#",".#ohhhhggcgggggggggagiii#.",".#oiihgeggaaaogggacbggg#..","..#gighhfgaaooabbobagi#...","...##ighhffaobaaabaac#....","....#fedggggaaeaagao#.....","...#ofeedeggaiggggg#......","....###ceeegggllgg#.......","......#eeeeegggggo#.......","......#g##eeeeecfc#.......",".......###ggc#caff#.......",".......#ccgg#kiiff#.......","......#jhhgi#kkiig#.......","......#jjhh##kipi#........",".....#phhcc##pkhc#........",".....#pjjh#.#pkj#.........",".....#pjjp#..#pp#.........","......#pp#....##..........",".......##................."],"cx":12,"hat":[12,1],"fo":[21,11]},"jump2":{"rows":[".........#................","........#o##..............","........#ggi##............","........#egggc#..##.......","........#eegggg##cc#......","....#####iegggggceg#......","...#gggcgieegggggeg#......","...#dggggggegggggegc#.....","....#ceggggggggggggg#.....",".....#eeggagggggggggc#....",".....#ceegaaagggggoaa#....",".....#cegggaaocaaaoa##....","..###cchgggaocaaaaca#c#...",".#cchgggggfffaagggbghhg##.","#hhhhhcceefffagggggbihghc#","#hhhhi#eeeegggggggcoigghc#","#hhhhi#eeeeegggffc##igghc#",".#iii#.###cegheffgo##ccc#.","..###....#ichhihbgg#.###..","........#phhhckhcfi#......","........#kkhhckkgc#.......","........#chhc#chc#........","........#cjjc#kkk#........",".........#jjp#pk#.........",".........#pp#.##..........","..........##.............."],"cx":12,"hat":[12,2],"fo":[25,15]},"jump3":{"rows":[".........##..............","........#ic##............","........#dggg#...........","........#beggc#..##......","....###.#iegggg##ci#.....","...#iig###egggghigg#.....","...#ggggcceegggggeg#.....","....#eeggggggggggego#....","....#deggggggggggggc#....",".....#eeggaggggggggic#...",".....#ceegaaaogggggaa#...","....##ggggaaaocbacca#....","...#cggggggaocaaaiba##...","...#cfhhhgggcaaagcaiii#..","..#chhheeegggaggggahiih#.",".#hhhhceeeggggggggbiighi#","#chhhhcggeeeggggg##ciihc#","#cihhic##cegdgggc###iiic#",".#iiic#..#ihhchhhco#ii##.","..####....#chhhhhhhhkc#..","..........#hhhkkhkkccc#..","..........#cjhccpkkcco#..","..........#jjcccppccc#...","..........#pccc##cc##....","...........#gc#..##......","............##..........."],"cx":12,"hat":[12,1],"fo":[24,16]},"land":{"rows":[".............#...............","............#o##.............","............#ggo#............","............#fggg#...........",".......###..#efggc#..#.......","......#cgc###eefggc##c#......","......#cfgggieeggghccg#......",".......#eefggeegggggfg#......",".......#ceffggggggggfg#......","........#eegggggggggfg#......","........#eeegbcgggggfgc#.....",".......#gggggaaboggggcaa#....","......#ggggggaaooaaaaca#.....","......#geeeeggooaaaaca#......",".......##deegggaaffaaa#......",".......#eeeehgfggfffgc#......","....#..#ocddhhffggfbbgo#.....","..##i#..#ccfdheeffdfgihc#....",".#oiii##ihefchhdhbbfhhhic###.","#coiii##khhchhhhhkhhhhgihcii#","#oooio#kjjjhhhhhhkkijjiihiii#",".##ccooipjjkchhhhkipkkcooooo#","...####ooocc#iiic####iioc###.",".......#####.####....####...."],"cx":15,"hat":[15,1],"fo":[27,18]},"tackle0":{"rows":["............##............","...........#og#...........","...........#cgg#..........","......###..#cggg#.........",".....#cgc###eeggg#..#.....","......#gggi#eegggg##c#....","......#eegggeeggggofg#....","......#deggggggggggfg#....",".......#eegggggggggfg#....","....#.##eegacgggggggg#....","..##c#ccgegaabcggggggc#...",".#chhhhhhgggabocggggcaa#..","#hhhhhcighggaoocaaacaa#...","#hhhhc#ceegggcaaaaiaa##...","#ihhicceeeegggaafgoaacc#..","#ciii###ceegffgggggohhhh#.",".####...#feegfffgggchhhho#",".....###cgfeeeffgcihhihhi#","....#ohhggc#giocfi#chiih#.","...#phhhc##.##hcgi######..","..#okkhhc#...#hhhi#.......","..#phhhh#...#pjkhjp#......","..#jjjlo#...#pjhhjjp#.....","..#pkkp#.....##bpppp#.....","...####........#####......"],"cx":12,"hat":[12,0],"fo":[25,16]},"tackle1":{"rows":[".............##...........","............#cg#..........","............#ffg#.........",".......###..#dfgg#........","......#igi###eeggh#.......",".......#gggc#eegggc#.#....",".......#eegggeeggggi#c#...",".......#ceggggggggggeg#...","........#eegggggggggeg#...","..#######eegaagggggggg#...",".#hhhhchhfffaaaggggggg#...","#chhhhhhhhffgaaocggggg#...","#ihhhhc#ccgggaooaaaacaa#..","#ciihc##eeegggcaaaaoaa#...",".##co##ceeeggggaffgaa###..","...##..##ceegfgffffacggc#.","....####ggeeefffffgbbhi#..","...#cchcgghheefffgcgici##.","..#pjhhggcppbeeo###ciii#c#","..#pjkhcckkioego#..##ccc#.",".#pjhkpciiibibc#.....###..",".#jjjh##pkib###...........",".#pjp#.#pkp#..............","..#p#...###...............","...#......................"],"cx":12,"hat":[12,1],"fo":[25,18]},"tackle2":{"rows":["...............##.........",".........#....#gg#........","........#c##..#egg#.......","........#ggc#.#egg#.......","........#efgc##eggg#....#.","........#iegggeegggc####i#","........#ieggggegggg#oohh#","..#######begggggggggihhho#",".#chchcccceggaggggggeehh#.","#ihhhhhhhggggaagggggeghoi#","#ihhhhigghgggaaagggggghhc#","#iihhi##cigggaaccgggghhl#.",".#iio##ceeggggccaabbgchhc#","..###..#eeegggiaaaaacaahh#","........#eegghhaffaaahhl#.","...#####hheefhhhggaaihhih#","..#jphhhhhheegfgffcchollh#",".#pjjhhhckkbeeegfghhho#ll#",".#hhjhh#pkioeec#igihh#.#o#","#pjhhci#ikiooc#.#cihh#..#.","#pjji###pici##...#iic#....","#pjp#..#pp##......###.....",".###...#c#................","........#................."],"cx":14,"hat":[14,1],"fo":[25,14]},"tackle3":{"rows":["..............##................",".............#cc##..............",".............#gggg###..#........","..............#eggggc##g#.......","..............#eegggggcgg#......","..........#####deggggggeg#......",".........#ooocceeegggggfgi#.....",".........#gggggggfggggggggo#....","..........#eefffffgggggggga#....","...........#eeffaaccggggcca#....","...........#ceegaaaaoaaacaa####.","............#iegggaocaaacaoicoc#","...........#chhggggoaaffffciig#.","..........#cghhggggfagfffdccigg#",".........#chhhcdegffffggfg#ciii#","...##...#hhhic#eeeefffffec#####.","..#oi#.#ihhhhiceeeeeggfhfgc##pp#",".#oiii##iohhho####ooggghhghppjc#","#ooiiiiiicgcc#..#.###ghhhhjcpkc#","#oooioiii##i##.#i##..#ihjhcckcc#",".#ooooiiiooiii##ooo###iijccpcc#.",".#ooocccccciiiiiiiiooo#pkcccc#..","..####################.#pi###...","........................##......"],"cx":19,"hat":[19,2],"fo":[31,14]},"guard0":{"rows":[".....###..............","....#cgg##............",".....#eggc##..........",".....#eegggo#.##......",".#####eefgggc#gf#.....","#iooc#ieffgggceg#.....","#ggggggeefggggeg#.....","#ieffgggggggggggo#....",".#defgggggggggggh#....","..#eeffabgggggggaa#...","..#oeegaaaocgaoca##...",".##ggggfaooabbbaa#o##.","#igggggfooaaaaaaihhho#","#geeehhhhaafaaachhhhh#",".##ihchhhhcggggooihhh#","..#chhhhhhggggggggiic#","..#hhhiibefggf#gigcc#.","..#icccebeeefg######..","...###gfo###egh#......","...#hcgg#..#ohhc#.....","..#ihhhc#..#chhh##....","..#pphpi#..#pkkhhp#...",".#pjjjhh#..#kkikjjp#..",".#pjjjp#...#cpckkjp#..","..#pppi#....#######...","...####..............."],"cx":10,"hat":[10,2],"fo":[21,13]},"guard1":{"rows":["......###............",".....#ggc#...........",".....#dggg##...#.....",".....#iegggc#.#c#....",".#####ceegggg#fg#....","#gccc#ceegffggdg#....","#cgggggeefffggdgc#...",".#eeggggggggggggg#...",".#ceeggggggggggggi#..","..#deegaacggggggga#..","...#eefaaabhhhhhha#..","..#gggggaahhhhhhhi#..",".#ggggggfbhhhhciho#..","#ceeeefgffihiicohi#..",".###deehhechcfehhi#..","...#feeehhgceeefgc#..","..#cccdeeoeeeegegc#..","...####eeceeeeo###...",".....#cgg###cggi#....","....#hgh#...#cgc#....","...#ohhh#...#ihhc#...","..#pphpp#...#kkhhp#..",".#pkjjhc#..#ckkhjjp#.",".#pkjjpc#...#ppckkpc#","..#pcp##.....#######.","...###..............."],"cx":9,"hat":[9,1],"fo":[18,13]},"guard2":{"rows":["........##.................",".......#og##...............",".......#cggg##...#.........",".......#iefggi#.#g#........","........#effggg#cg#........","...######eefffggegc#.#.....","..#cgggcceefffggegg##o#.##.","...#eefggggffgogggg##l##lc#","....#eeffggggggloggoolill#.","....#ceegaacgggihioaihhlc#.",".....#eeeabbaicibcchhhhc#..","....##geggabooaaaohhhhhh##.","...#cgggggafcaahhhhlhhhllc#","...#geeeegggfchhhhhliihl##.","....##oeeehfgiilhhoiiihlc#.","......#eeeihhhhlohgiihill#.",".....#oeceehhgccciggioi#oc#","......####eeceedf###c#o###.","........##cgccccfg###.#o#..","....#..#chhhi###cicc#..#...","..##o#.#phhh#..#ii#cc#.....",".#occo#pkhho#...#pkhhp#....","#cccciiphjjp#...#kkhjjp#...",".#cccoiikjjkp#..#cccppp#...","..#######iii#....######....",".........###..............."],"cx":14,"hat":[14,3],"fo":[26,14]},"guard3":{"rows":["......###..............",".....#ggc##............",".....#cgggc#...#.......",".....#cegggg#.#i#......",".####.#efgggg#cg#......","#cccc##eegggggfg#......","#cgggggeegggggdgc#.....",".#eefgggggggggggg#.....","..#eeggggggggggggg#....","..#ceegaacggggggga#....","...#eegaaaooggbcaa##...","..#cggggabocaaaca#gg#..",".#gggfgggooaaaaaachhh#.",".#ceegihhhoagggaihhhhi#","..##cghhhhcggggfchihhi#","...#hhhhhhcfffgggiiih#.","...#hhihhiffffocgiic#..","...#coiccdeeefo#####...","....#hhfe###ifhc#......","....#hhh#...#chg#......","...#ihhh#...#hhhi#.....","..#pphhc#...#pkhhp#....","..#cjjhi#...#kkhjjp#...","..#kjjkc#...#occkkkc#..","..#pppc#.....#######...","...####................"],"cx":10,"hat":[10,1],"fo":[22,13]},"punch0":{"rows":["......###...............",".....#ggg#..............",".....#dggg##...#........",".....#degggc#.#o#.......",".####.#eegggg#ig#.......","#iiic#geegggggfgc#......","#igggggeegggggggg#......",".#eeggggggggggggg#......","..#eeggggggggggggo#.....","..#eeegaaggggggggac#....","...#eegaaaooggacaa###...","..#cggggaaocaaacaa#co#..",".#ggggghhciaaaaaa#chhh#.","#ggeefhhhcaafffaaihhhhi#",".##cgihhhiagggffcicihhi#","..#cghhhiifffffogiiiii#.","..#cghobddffffdcgccgg#..","...#ccbcddeeefi######...","....###ggogggggi#.......","....#hggc####igg#.......","...#cihh#...#ohhi#......","...#pppp#...#ppphp#.....","..#pjjhp#...#kjhjjp#....","..#kjjjc#...#ppopjjp#...","..#ckkp#.....#######....","...####................."],"cx":11,"hat":[11,2],"fo":[23,13]},"punch1":{"rows":["......##...................",".....#gg##.................",".....#cggg##...............",".....#cegggg#.##...........",".####.#effggg#og#..........","#occc#oeegggggfg#..........","#cgggggeegggggegc#.........",".#eefgggggggggggg#.........","..#eefggggggggggg#.........","..#eeegaagggggggca#........","...#eegaaaooggacaa#..####..","..#cggggaaocaaaca####oiii#.",".#gggggggccaaacaaccc#c###c#","#ceeehfhhfaagggaffggii##.#.",".##chhhhhhagggggccooiiic##.","..#hhhhhhhffffgc####iogggi#","..#ihihhicffffc#....######.","...#ciiiieeeef#............","....##ggooooifg#...........","...#hggg#####ggc#..........","..#cihhc#..#ghhhc#.........","..#pkhp#...#pkkhhp#........",".#ojjhp#...#pkkhjjp#.......",".#kjjjp#...#pppijjpp#......",".#pppp#.....########.......","..####....................."],"cx":11,"hat":[11,2],"fo":[26,13]},"punch2":{"rows":["......###.................",".....#ggc##...............",".....#cgggi#..............",".....#iegggg#..#..........",".####.#eegggg##g#.........","#gicc##eegggghfgc#........",".#gggggeeggggggec#.....#..",".#ceffggggggggggg#..#.#o#.","..#eeggggggggggggi##c##l#.","..#ceeggacggggggha##l#nm#.","...#eeggaaaoggaacac#mlhlh#","..#cgggggaocaaacaa#llhhhh#",".#ggggggggaaaaacaihhhhhch#",".#ceeeegggaahhhhhhhhhhhh#.","..##ceeggggfggggccihhhhhh#","...#feeegffffggoooiicihch#","...#cedeeefffgg####ihihhh#","....###cfeeeego#..#llnml#.","...##coggccocfg#..#o##nl#.","..#pphggc####chi#..#..#o#.","..#jjhhi#..#cihh##.....#..","..#jjki#...#ikkhhp#.......","..#kijj#...#pjjhjjp#......","..#pjjjp#..#cpikkjp#......","...#ppp#....#######.......","....###..................."],"cx":12,"hat":[12,3],"fo":[25,13]},"punch3":{"rows":["......###...............",".....#cgo#..............",".....#ifgg##............",".....#gegggg#.##........",".####.#eegggg#og#.......","#gccc##eegggggegi#......","#cgggggeegggggegg#......",".#ceggggggggggggg#......","..#eeggggggggggggc#.....","..#ceegaagggggggga#.....","...#eeeaaaaoggaaca####..","..#igfggaaocaaacaachhh#.",".#gggggggcoaaaacaahhhho#",".#geehhggggagggaochohhg#","..##ihiggggggggaicgiiih#","..#hhhhhgffffggcffgiii#.","..#hhhhhcefffff#igcg##..","..#chhhheeeeeoc#####....","...#oiicgciiiggc#.......","....#chhc####cgc#.......","....#hhhc#..#chhh#......","...#pphki#..#pkhhp#.....","..#ijjjk#...#kkhjjj#....","..#pjjjp#...#pocjjjp#...","...#ppp#.....#######....","....###................."],"cx":11,"hat":[11,2],"fo":[23,13]},"upper0":{"rows":["......###.............",".....#igc#............",".....#cggg##..........",".....#cefggc#.##......",".######effggc#oc#.....","#cggii#eeggggieg#.....",".#eggggeegggggeg#.....",".#eeffggggggggggc#....","..#eefggggggggggi#....","..#eeegacggggggggc#...","..#ieegbaaoggggcaa#...",".#cgggggaooaaaaca#....","#ggeegggcocaaacaa#....",".#cehhggfaaaffaa####..","..#hhggggaagggac#hcc#.",".#ohhhhhgffggggcihhhc#","..#chhhhhffffgciichhh#","..#cihhhieeecghiiihhh#","...#bciiccbochhcoiihi#","..#choco####iiic#iic#.",".#pphhc#...#kiih####..","#cjjjpi#..#pkkhjlp#...","#pjjjj#...#cpckjjp#...","#ppppp#....###cccc#...",".#####........####...."],"cx":9,"hat":[9,1],"fo":[21,16]},"upper1":{"rows":["........###...............",".......#ggc#..............",".......#eggg##............",".......#cegggc#.##........",".......#ieffggg#cg#..###..","...######eefggggeg#.#hhh#.","..#cgggggeegggggegg#ihhhc#","...#eeggggfgggggggg#hhhhh#","...#ceegggggggggggg#iiiii#","....#eeegaaggggfgggaiigii#",".....#eegaaaiiggaaaaihhoi#","....#cggggaahcaaaoahggooi#","...#cggggggcoaaaaaahggiio#","..#bbfhhhgggaafggagghoiii#","..#chhhhegggagggggchhoii#.",".#hhhhbeeeggggggghhhoiio#.","#chhhhceeeeegggghhhhoi##..","#hhhhhg##eeeeeechhhoi#....","#iiiiio#iggcgcefhhii#.....",".#iii##ihhg###ciho##......","..####ohhi#..#iihh#.......","....#cphhi#..#phhhc#......","....#ojjhp#..#kkijjj#.....","...#gjjjjo#..#cpokkkp#....","....#pppp#....###ccc#.....",".....####........###......"],"cx":14,"hat":[14,3],"fo":[25,12]},"upper2":{"rows":[".....####.........###..","....#gggc##..##..#hhc#.","....#eegggo##cg##hhhhc#","....#cegggggcegc#ihhhh#",".....#eegggggggg#ghihh#",".#####ceegggggfgciiggi#","#cggggggggggggggchhhho#","#ceegggagggggggcahchio#",".##eeggaaaacaaaoahhhio#","..#ceeggaaooaaacaghcio#","...#degggfoaagffgghii#.","...#ggggggfagggfgc#io#.","..#ogghhgggggggggg#oo#.","..#hhhheegggggggg##o#..",".#hhhheeeegggggf#.#o#..","#chhhheedeeeeedfc#o#...","#hhhhhc##efeedchh##....","#iihhc#.#hh##iigh#.....",".#coo#.#hhh#ppggc#.....","..###.#hhho#pkci#......",".....#pkhhc#phhh#......",".....#hhhp#.#jjk#......",".....#jjjp#.#pjp#......",".....#jjj#...#c#.......",".....#pjp#....#........","......###.............."],"cx":11,"hat":[11,2],"fo":[21,11]},"upper3":{"rows":["......###..............",".....#ggi#.............",".....#gggg##...........",".....#gefggc#.##.......",".####.#efffgg#cg#......","#ccco##eefffggegc#.....","#ggggggeefffggegc#.....",".#deffggggggggggg#.....","..#eefggggggggggg#.....","..#deegabgggggggga#....","...#eegaaaoogggcaa#....","..#cggggaaocaaaoa####..",".#cggggggcoaaaaca#hhh#.",".#feeehhhhaaffgachhhhh#","..#cchhhhhaggggachhhhh#","...#hhhhhhhggggffiiihh#","...#hhhihiiffgcefiiic#.","...#iciccceeefg#ii###..","....###gedgdgegc##.....","....#ccgc####ohh#......","....#hhho#..#ihhh#.....","...#chhho#..#chhhp#....","..#cjjjko#..#kkhjjp#...","..#pjjjp#...#ppcjjjp#..","...#pkpp#....##oooo#...","....####.......####...."],"cx":10,"hat":[10,2],"fo":[22,14]},"idle":{"rows":[".....###...............","....#igc#..............",".....#ggg##............",".....#egggg#..#........",".....#eegggg##g#.......",".#####degggggdgg#......","#ggggcdeegggggfg#......","#ceggggfffgffgfgg#.....",".#eegggfffggggggg#.....","..#eegaaggfgggggba#....","..#ceeaaaboggggca#.....","..#gefffaoocaabaa###...",".#ggfffgaocaaaca#chh#..","#ceeegfhhaaaggaachhhh#.",".##dhhhhhhagggacchhhhi#","..#cchhhhigggggiicihhi#","..#gghhhiiggggciiiiii#.","..#cgcooceeefe#ocic##..","...###cfecccegg####....","....#chh####cgg#.......","...#chhh#..#ihhh#......","...#phhh#..#chhhi#.....","..#kjjkp#..#kkhhjl#....",".#cjjjji#..#ckbpjjp#...","..#pjjp#....##biii#....","...####.......####....."],"cx":10,"hat":[10,2],"fo":[22,14]},"hurt":{"rows":[".................#.........","............##..#c#..#.....","....######.#ii#.#o###c#....","...#gggggc##cg###o#oc#.....","...#eeffggggeegooooho#.....","....#eeffggggegghhhh###....","....#ceefggffgfgaahhllo#...","...###eeeggfffgcaahho##....",".##ggggefgggfaaaaahh#......","#ggggggaaaaocaaaaao#o###...",".#eeeegaaaaoaafffg###ccc#..","..#ceeefffcaagggggiihhhhh#.","...##deffffaaaaaffiiihhhhb#","....#ggffffgpjjaff#cciiii#.","...#cgfhhgggjjggfc###cii#..","...#cehheeegggggdggc###p#..","....#chgeeeeheehhggghcjkc#.","...#ihhgeegcihhhhhohphjcb#.","...#hhhhc###chhhhhhikicbb#.","..#ohhhhi#..#ohhjjppkccb#..","..#chhhhi#..#ikhjcccpcc#...","..#cgiii#...#ikhbbb####....","...#####.....#kcbb#........",".............#ccb#.........","..............###.........."],"cx":13,"hat":[13,1],"fo":[26,12]},"win":{"rows":["....####................","...#cggc##...##...###...","....#fgggg###co#.#chc#..","....#ceffggc#gg##ohhhh#.",".....#eeffgggegg#hhhhho#",".#####eeffffgggg#hiihic#","#cgggggefffffgggbciiic#.","#cegggggggggffgccihhc#..",".#eeeggbabcgggaoachi#...","..#eeeggbbocaaaoahhc#...","...#eeggfoobaafaagg#....","...#fggggfcbgggagg#.....","..#dffhggggppaaggc#.....","..#cchhggggjjjagg#......",".#ihhbbeegggjjgg#.......",".#hhhheeeeeggggc#.......","#hhhhic##ggeeefgh#......","#ihhhi###gg##cggh#......","#iigic#chgc#ppigi#......",".#ccc##hhh##pkhh#.......","..####pkhh##pkhi#.......",".....#phcp##pjjc#.......",".....#kjhc#.#pjj#.......",".....#jjj#...#p#........",".....#pkp#....#.........","......###..............."],"cx":11,"hat":[11,2],"fo":[18,11]},"taunt":{"rows":["......##.................",".....#gc##...............",".....#gggc#..............",".....#egggg##.##.........",".....#ceggggg#cg#........",".######eegfggcfg#........","#gggggdeefffggfg#........",".#fgggggfffffgggg#.......",".#ceegffffggggggg#.......","..#eefgagggggggggc#......","..#ceefaaaoggggiba##..#..","..#ggfffaaocbabca##i##i#.",".#ggfffgfooaaabaa#chchhc#","#cgeehgggfaaagfc##chhhhg#",".##chhdgggiggggg#iihhic#.",".#ihhceegghhhgggghiiii#..","..#ihhheegggggbbggiii#...","..#ohhhheeeggd##ccoi#....","...#ohhhecccdgg#####.....","...#oiihg###cgg#.........","....#hhhh#.#chhh#........","....#chhh#.#iohhp#.......","...#cjhhp#.#kkhhjp#......","...#kjjkc#.#ppocjjp#.....","...#pjjp#...#######......","....####................."],"cx":11,"hat":[11,3],"fo":[24,12]},"inhale":{"rows":[".......##................","......#og##..............",".....#ceggc##...#........","......#dffggg###c#.......","......#cdfffggccdc#......","..#####geeffffgdegi#.....",".#cccccceefffffggfc##....",".#iffggggccgfffffgcci#...","..#cefffgaacoogfbaci#....","..#geefffaaaoccaaacc#....","...#ceefffgoocaaacbi#....","....#cedfffccaagfaac##...","...##cfffffffcpppoao#i#..","..#gcffefffffcpppbgog#...","..#deddfffffkkpppbgc#....","..#iccggdeffkkkpbpg###...",".#cicciddeffjlljpgcocc#..","#ic##ccdddffllllkgcciii#.","#g#.#ciicdefoklkgcoooi##.",".#...####ceddeefc#giciii#","........#cg####ded#oiii#.",".......#ggc#..#ceci####..","......##cci#.#cioh##.....",".....#c##cc#.#cpiigo#....","....#cii#p#..#okkijjj#...","...#ijjjji#..#okkcjjjg#..","...#okjjjc#...##ioooo#...","....######......#####...."],"cx":11,"hat":[11,2],"fo":[24,19]},"full":{"rows":["......###...............",".....#gcc##.............",".....#cggcc#....#.......",".....#aeffgo##.#o#......","......#dfffggc#dc#......",".######ceffffgcefc#.....","#cccgccceeffffgffg##....",".#dffggccbfffffggggi#...",".#ceefffaaaccgffaocc#...","..#cefffaaaoccaaaoc#....","...#defffaaocaaaoci#....","...#cddfffcccafffccc#...","..##cffffggcfocccfgc#...",".#goedefggfdoiiiicg##...",".#cddggfffffiohhoiggc#..","..#cggdfffffiihichffc#..","...#cddffffeihciihfocc#.","...#icddefffciiicfcccg#.","...#ciiieeefffffce#cio#.","....####deeceefeg##ccig#",".......#cfo###deg#.#iic#","......#cfc#..#cfo#..###.",".....#c#hc#.#boghc#.....",".....#ii#c#.#ccccic#....","....#iihcpi##ckkkhjj#...","...#hjjjjii##ckcikjjj#..","....#kjjkk#..#iccccbh#..",".....#####....#######..."],"cx":11,"hat":[11,2],"fo":[23,19]},"spit":{"rows":["........##.............",".......#cc##...........",".......#fggo##.........",".......#adfggo#..#.....",".......#oefffgc##o#....","...#####ieefffgggfo#...","..#occcocddffffgdfg#...","..#gdffggfdfffffgffc#..","...#cefffffffffffff###.","....#deffcbbffffffgcic#","....#ieefaaabccfggcco#.",".....#ddfaaaaocaaacbb#.","....#cfffffaooaaaacb#..","...#cfedffffcaaffcdch#.","..#iedcgeffffafffefc#..","..#cccggcdffffffeoic#..","...###ceddffffffciiic#.","....#icddddffffffccio#.",".####i###idddfffe#ccig#","#ioiii###deccccec##cci#",".#cii#ccfff####efo#icc#","..###cccfc#..#ocgi####.","...#ckkgac#..#cii#.#...","...#aphog#...#kop##i#..","....#kijc#...#kkcijjp#.","...#ajjjc#...#ppckjjjk#","....#kjk#.....##giiii#.",".....###........#####.."],"cx":12,"hat":[12,2],"fo":[22,19]},"charge":{"rows":[".........##.............","........#ch#............","........#cgo#...........","........#iegg#....##....","........#cdffg####cd#...","....#####odefffgcgfc#...","...#ccciccdeffffgdec#...","...#cfffggedfffffgeg#...","....#dfffffffffffffg#...","....#cdfffffffffffffo#..",".###.#ceffbbcfffffffba#.","#iii##gdefaaaoccffbcc#..","#ii#icccfgacoocaaaaci#..","#iicihhhoggiccbaaacc#...","#giccheeddghgcaggfce#...",".#gcchdfffegffafgfff#...","..#godfgggfegggggffi#...","...#idfhhhfeggffgcch#...","..#.#efhhhfecccdcgd#....",".#i##efffffchchcgc#.....",".#ggggfgechhhcgccgc#....","..#ii##ccchhicc#igg#....","...##.##cccoo###ii#.....",".....#o######.#cco#.##..","....#ii##k#...#pkp##oi#.","...#ijjjhp#...#pkiijjkg#","....#jjjjc#....##iioop#.",".....#ii##.......#####..","......##................"],"cx":11,"hat":[11,1],"fo":[20,15]},"rapid":{"rows":[".......##.......................","......#cc##.....................","......#cgci#....................","......#iffgc##..................","......#cdffgcc###...............",".######odffffgcig#..............","#gcccocgdfffffgdgc########......",".#deffggeeffffgggciigcoiig###...",".#ideffffffffffffgiiigiiiiiic#..","..#cdffffffffffffgcc##cccico#...","..#ceeffcccffffffgcc#.###ac#....","...#ceefaaaccfffoco#.....##.....","..#cgeggaacocaaacbi#####........",".#cfffffffocaaacbagggggi#####.#.","#gceeedgcffeafffocddddddiiicg#h#",".##iggchhifffffffcooiiiciciiiii#","..#gggghhhffcccfc#########cicc#.",".#ogohhhhhfffffggiii#.....#i##..","..#cciihhgefffo#giiio#.....#....","...##iciiiddedo##gic###.........",".....#cfc####dgg###ciii####.....","......#g#...#igh#..##iiciic#....","...###ci#...#ccio#..#ociic#.....","..#pc##h#...#ci####..##c##......",".#ki##ki#...#pki#ji#...#........","#oljjjci#..#ikkijjjo#...........","#ajjjjo#....#gpckkkk#...........",".#ciii#......#######............","..####.........................."],"cx":14,"hat":[14,4],"fo":[31,14]},"spin":{"rows":["......................##.........","..............########dc##.......",".............#ccdggfgc#ccg#......",".............##gddeffffdfgc#.#...","............#ocgfffffffeefc##c#..","...........#iggffgggffgfffgcof#..","..........#cgffffffeeffgffgdcf#..",".........#cfffefffeedddfgffedfc#.","........#ccdcffgffdeeeedgffeefe#.","........#c#cffgfdgffffedgeffeeg#.",".........#cfffgedgfeeffedeffef##.",".........#ffeffdffeffffedeffff#o#","........#cgdefffefeffffedfgffccd#","........#cfeefffefeffffedfggedfd#","........#oedeeffeefeeeeeefgfffe#.","........#ocideffdefffffdfggffec#.","....###.#ccgdefffdedeeeeggffed#..","..##iii#.###ceeefgdedffggfeec#...",".#iioiii####dfeefffgfffeeddcci#..","#ioooiii#ii#cfeeefefeeeeeeegooi#.",".#oooooiiiiigdfceeeeddefeecooh#..","..#ooooiiiiiiie#ieeedicddcoo##...",".#iiioooiiiiiiii##ceed###i##.....",".#iooooooooooiiiii#iccc#.#.......","..################.####.........."],"cx":20,"hat":[20,1],"fo":[32,12]},"headbutt":{"rows":[".##...........................","#gg##.........................","#iiii#........................",".##iii##....##...##.....#.....","...#iiii##.#ii#.#cc#...#i#....","....#igiig##ihi#cfg#..#ec#....",".....#iggiiggiiidegc##ifgg#...",".....#iigggiigiceefghgdegc#...","......#iigggiggdeefgcdefgc#...","......#iiiggcgcdeffffdfffo#...",".......#igiiegfeeffffffffg#...",".......#iiigdeffffaffffffgg#..",".......#oiccceffffabfffffci##.","........#icdddffffabcffffgcci#",".........#ideeffffaabfffgfef#.","..........#iedfffocccfffgegc#.","...........#cefffcoccfffffc#..","...........#geffffcaaffffcc#..","............#efffffbaaccfc#...","............#ceffeffecccci#...",".............#ceefdffcig##....","..............#cdccecc##......","...............#######........"],"cx":16,"hat":[16,4],"fo":[29,13]},"slide":{"rows":["......##.......................",".....#oo####...#...............","....#ooggcic###c#..............",".....#ceffgggcico#.............","......#dfffffggegc##...........","......#idfffffggfgii#..........","....####ddfffffffggc#..........","..##ccggfffffffffcco####.......",".#cfffffffffffffccibccgi#......","..#ceefffbabbocaaabaiiggi#.....","...#ceeefaaaaocaaccaoiiic#..#..","....#ieeeafaocbafffcccico#.#p#.",".....##defffcocfffffgicc#.#pki#",".....#iffeffffffcffc####.#pjci#",".....#ceedfffffffffcccc##ijjci#","....#oecoieeffffffceiiickj#cci#",".##..####ddeeeegeigiiccikjjcg#.","#ii#...#bbccdceeggccg##ickkcc#.","#iii#..#ichhhhghcfic##.##cog#..","#iic####chhhhhhhhocgkk#i####...","#oocggiiiihhhiihhcgkk#jjk#.....","#oooccccciiiiiiiiockckjjkc#....",".####################cgh##.....",".....................###......."],"cx":14,"hat":[14,2],"fo":[30,13]}}};
// 능력 변신 동작(파이어·아이스·폭탄·해머·파이터·스파크·스톤·토네이도): 사용자가 준 능력 기술 시트에서 옮긴 것
const HERO_AB = {"pal":{"A":"#c83c14","B":"#fff0aa","C":"#5aaae6","D":"#aadcfa","E":"#e6f8ff","F":"#3c5aaa","G":"#965f32","H":"#5f3a1e","I":"#cda064","J":"#4b443c","K":"#786e60","L":"#afa591","M":"#8ca0b4","N":"#64c8ff"},"frames":{"fire1":{"rows":["..........#............",".........#A###.........","........#jABBB##.......",".......#BjnABBBB#......","......#BBBjnnnjjB#.....",".....#BjBjjmmnnnBB#....","....#BjnjjnmBnAmBjB#...","...#BBnmnnmmBmnnnnBA#..","..#BBjnmmmBBBBmnmmnj#..","..#BjjnmBmBBBmAnnBnn#..","..#jnnnnBnmmAmAmAmmB#..","..#BnmmnmmmmmnmmmmmB#..","...#nnnnpppiggmmGgnpp#.","...#BnnAgbbboggggoKp#..","....#BMMggaboobbpLpp#..","...#KgggffaoobbppJpp#..","..#JggfBfffoKagggpp#...","..#BBMhBLfffgggHggK#...",".#BBhBBMMeffgggngg#....","#BBBBBkMMMeggggHL#.....","#BBBBBnBhJMMMMgKH#.....","#GBhBBBhhEgJJoJoBG#....","#BmBBABhGBH####HBBH#...",".#GllG#GBhBk##kIBBk#...","..####BABBk#.#kkABBG##.","....#knnhjj#.#AAAlnnnk#","....#Annjlk#..#kklAkjk#","....#AAAjk#....#######.",".....#####............."],"cx":11,"hat":[11,0],"fo":[20,14]},"fire2":{"rows":["..........#........",".........#A##......",".....#.##jnBB###...","....#B#BBjnABBBB#..","....#ABBBBnnnjjj##.",".....#BjBjnmmnnnBB#","...###AnjjnmmnmmBA#","..#BBBnmnnmmBmnmnn#","..#BBjnmmmBBBBmnmm#","..#BjjnmBmBBBmAnBm#","..#AnnnABnmmAmnmAm#","..#Anmmnmmmmmnnnmm#","...#nnnnpppGgimmgg#","...#AnnAgaaaoigggJ#","....#BeffaaaoobbpJ#","...#hgffffaoobbbpL#","..#KgffBfffoJbgiip#","..#BJHhBBfggggGnBL#",".#BBkBBMMgggggBnnn#","#BBBBBkoMMMgggGBBB#","#BBBBhk#hKMMMMgJB#.","#kBhhBB##EgKooBcgH#","#GmhBAGGGBH###BHBH#",".#GmmB#IhhBB##kIBB#","..####BABAk#.#kAIB#","....#knnBAA#.#AAAB#","....#AnnAlk#..#kkl#","....#kkAk##....###.",".....####.........."],"cx":10,"hat":[10,0],"fo":[18,17]},"fire4":{"rows":["..........#..............",".........#A##............",".....#..#jnBB###.........","....#G###jnABBBB#........","....#jBBBBnnnjjj##.......","....#hBjBjnmmnnnBB#......","....#BAnjjnmmnAmBjB#.....","...##jnmnmmmBmAmnnBB#....","..#BBjnmmmBBBBmnmmnj#....","..#BjjnmBnBBBmAnnBnA#....","..#AnnnBBnmmAmnmAmmB#....","..#nnnmmmmmmnnnnnmmB#....","...#nnnnpppHggnmgiGpi#...","...#AnnAfaaaoggggiJb#....","...#BHeffaaaoobbbLbb#....","...#JgffffaoobbbbKb#.....","..#JgeMBfffoJbgggJH#.....",".#BBJohBcffgggggggBB##...",".#BBBBIMMeggggGgggBBGB#..","#BBBBBkMMeeggggggHGBBBG#.","#BBBBBkB#JeeMMgJHhlABBBB#","#BhhhBk##BgJJhBcBBBnABG#.","#GmhmABGIBB###BHBBBBIIB#.",".#GGGG#IBBB#.#klBBG#B##..","..####BBBBk#.#kkAhBk#....","....#knnBAk#.#kAAljnn#...","...#iAnnjBk#..#kkljjjk#..","....#AAAA##....#######...",".....####................"],"cx":11,"hat":[11,0],"fo":[24,20]},"ice1":{"rows":["...........#............","..........#c#...........","......##..#EE#..........","...#.#Jc##cDE#..#.......","..#c##MEE#EEEE##c#......","..#EEccDEEDCEE#hh#......","..#DEhEDDFDCCEEEE##.....",".##FCEDEDECDhEFCEFM#....","#Fi#DCDCFDEFhiECDEF#....","#EEECCCDDEEFCEMFFD#.....",".#FFCDCEDEDFDCDFDF#.....",".#FCFEFcFdffdDdfddo#....","..#FFEDaaacggdggcba#....","..#FFFgaaaMobbbbbb##.#..","..#gggggaaMaabbiJbDD#E#.",".#ggeegggfoaaggJDDEEEDD#",".#cdeeeggggggDDcDDEDEED#","..##ffeegggggchEDEEDEED#","..#JfeeedggghhhMDDDEEED#","...####eeedFDDhhEcEDDgD#",".....##EgcecDDDEEEEDDD#.","....#cJEE####MDDDDDDD#..","....#ihhi#.#JiDEEDD##...","...##phhi#.#piiEEK#.....","..#pjjhkp#.#pGGEjll#....","..#jjjjLp#..#pJppjpp#...","..#pjjkp#....#######....","...#####................"],"cx":11,"hat":[11,0],"fo":[23,17]},"ice2":{"rows":[".............#.......","............#c#......","........#..#Eh#......","....##.#i###EDc#.##..","...#Fc##EEEFEhE##Ec#.","...#FhE#DDEFDCEMcEE#.","...#cDhEFDDFCCEEEDF#.","...##FCEEDDECCEECCFF#","..#c#FCgNNDDCEDECDD#.","..#EEECCDDEEFENEDFDF#","..#FCDCDFDDDCDCDDEFc#","...#FFFCccdfgdDDggCc#","...#FDFEDaaagggggMaa#","...#FFCdgaaaMcaaaMaa#","...#cgfDgfaMMaaaaJa#.","..#JgeffggfMaaffaaa#.","..#cecEfffgfffgggfc#.",".#JhhhEeefffggggggg#.","#hhhhMeeeeegggggg##..","#hhhhM##ceeeeefd#....","#iihiM###Eeeeedeg#...",".#cic##iEEc###Jfgi#..","..####cEhEc#.#iEhE##.",".....#pKhic#.#piphpp#","....#jjhhk#..#kkhhjl#","...#kjjjjp#..#ppopjj#","...#pjjjp#....######.","....#####............"],"cx":11,"hat":[11,0],"fo":[20,12]},"ice4":{"rows":[".............#..........","............#c#.........","........#..#EE#.........","....#..#c###EEc#.##.....","...#c###DEccEEh##cM#....","...#cEc#DDEMCChMcEi#....","...#FDhhDDEDCCDEEDc#....","....#DEDEDEENNEDCCFF#...","..###DCDCDDECEEECDDE#...",".#cEECCCDDEEFCCEFFDF#...","..#DCDCDDDENFDCDFEF#....","...#CCFFcDdffdCDddCc#...","...#FFCEaaaaggdgggaa#...","...#FCFdgaaaMJaaaMaa#...","...#ggffgaaMoaaaaaa#....","..#ggeffggfMaaffaaa#....","..#MeeEgfggfffffggc##...","..#ccEEeegffgggggggcc##.",".#chhheeeegggggggeMihEc#","#chhhiiideeegggd##DiEhE#","#hhhhh###geeeeeeg#ciiic#","#iihiJ#cEEc###Jggc#cii#.",".#cii#chhEo#.#iihh####..","..####pihhc#.#piphh##...","....#pjhhkp#.#kkhhjlp#..","...#pjjjjkp#.#pkijjjp#..","...#pjjjpi#...#######...","....######.............."],"cx":11,"hat":[11,0],"fo":[23,19]},"bomb1":{"rows":[".........................###.",".........######.........#GlG#",".......##FFFFCc#.......#nBnn#","......#EbFFFFFCF#......#nBBn#",".....#bbFFFFFFCFF#....##BGB#.",".###.#bbFFFFFFFFFF#.##iccc#..","#ccc#bbFFFFFFFMMFF##JcJJJJ#..","#FFFbbFFFgggggggggc#JMMJJJJ#.",".#FbbbbecaggggggggccJJJJJbb#.",".#FbaaeffaaaMgggMMahJJJJbbb#.","#cFFEffffaaMMaaaMaahbbbbbbJ#.","#EEEfffffffMaaaaaahhJbbbbb#..",".##geehEgggfaffgaghhiEbbhE#..","...#chheeggfgfffggEiEhhiic#..","..#chheeeefffffffMEfiiic##...",".#hhhiJdeeefffff########.....","#ihhhh###geeeeee#............","#iihhMoJggg###iEE#...........",".#ciiJ#EEEi#.#ihhE#..........","..####pMhii#.#pMhhp#.........","....#phhhjp##pkkhhjp#........","....#jjjjkp#.#kkijjjp#.......","...#pjjjji#...#######........","....######..................."],"cx":14,"hat":[14,0],"fo":[27,10]},"bomb2":{"rows":["........##................",".......#MM###.............",".......#MggEc##...........","........#efgggJ#.##.......","........#eeffggg#fc#......","....#####ceffgggEeE#......","...#cggggdeefggggefc#.....","...#defffggefggggggE##....","....#eeffffaggggggggco#...",".....#eeffgaaaMggggMaa#...",".....#ieegggaaMcaaaca#....",".....#gggggggMMaaaaaa#....","....#gggggggffaafffa#.....","...#ceeeefffffffffff#.....","....##deeffffggggggJJ##...","...##deeeefffgggffghhhh#..","..#pkpcdeefffggggMcihhhh#.",".#pjkhDhEeeefgggJ##chhhho#",".#hjEhfgggdeeeed#..#iiii#.","#phhiifgf#####ef#...##cJ#.","#jjhJJ###...#iegc#....##..","#jjp##......#iEEJ#........",".###.......#pkkhhp#.......","...........#pkkijjj#......","............#ppKpppp#.....",".............#######......"],"cx":13,"hat":[13,0],"fo":[25,17]},"bomb4":{"rows":["......##..............",".....#cg##............",".....#dggg##..........","......#effgg##.##.....","......#eeffggc#Jg#....","..#####eeffgggceg#....",".#cgggceeegggggeg##...",".#deffgggegggggggJJ#..","..#eefffgggggggghhhh#.","...#eefgcgggggffihhhi#","...#eeegaaaMggffMicic#","...##eeggaaMcaaaMiiiE#","..#JgggggaMMaaaabbiEc#",".#cggggggffaafffaaffi#",".#ceeEEfffffffgggfff#.","..#hhEeeefffgLgggfc#..",".#hhhEeeeegggggg###...","#hhhhMggeeegggdc#.....","#hhhhE##ggdeeeeg#.....","#iiiiM#cgg####dgi#....",".#iii#EhgM#.#JMEEi#...","..####phhi#.#pMihh##..","....#hhhkk#.#pkkhjjp#.","...#pjjjhk#.#pkiijjjp#","...#pjjjp#...########.","....#ppJ#.............",".....###.............."],"cx":11,"hat":[11,0],"fo":[21,12]},"hammer1":{"rows":[".........#..................","....##.##J##................","...#LG#GoKIH#...............","...#GGGGJIII#...............","..#pGGIIJEIII#..............",".#pGGIIIGiBII#..............","#oGIIIIGGJcIIH##............","#oJIIIGGGGJcLggg##..#.......","#ciIGGGGGGGJeffggc##g#......",".#iGGGGGGGGceffffggeec#.....",".#ccGGGHGHhheefffggeeg#.....","..#ccGHpHGEEeeechhhhhch#....","...#J###JhhcfhhhhiiJiiii#...","....##hhJhhhEEicdfffffcai#..",".....#hhJhhhJaacggfffMJa#...","......#cJiihhaaaMMaaaaaa#...",".....#JhMcchhhaaMcaaaMaa#...","......#hcciihhhMMaaggJa#....",".......##ggiiJigggggggg#....",".......#MeeeGGggegggggg#....",".......#JdeeeGGggggdfg#.....","........###eeeeeggggg#......",".........#cddceeeeeeMi#.....","..........####gfiid#fgJ#....","...........#cEg#####MfEE#...","..........#chhiJ#.#iiEhJ##..","..........#pihio#..#kkphpp#.",".........#phjhG#..#pkkhjjlp#",".........#jjjjG#...#ppipjjp#",".........#pjjjp#....#######.","..........#####............."],"cx":14,"hat":[14,0],"fo":[25,13]},"hammer2":{"rows":["......##.....................",".....#cg##.........#.........",".....#Eggc#.......#i#........",".....#iefgg#......#ii#.......",".###..#efggg#..#...#i#.......","#iMc###eegggE##c#...#i#......","#ggfggJeegggggefc#..#ii#.....",".#eefgggegggfgegc#...#i#.....",".#Jegggggggffgggg#...#iL#....","..#eegggggfffffgg#..#iiB##...","..#deegaacgffffggc#.#i#B#L#..",".#MggggaaaMgfgggaa##Li#BiL#..","#ggggfffaMMaaaaoaa##i#iBBL#..","#JeeeffffMaaaaaaa#..##iBBB#..",".#Jeeefggfaafffa#...#iiBBBL#.",".#eeeeggggggfffM#..#KIIILBL#.",".#eeeeefgggfggM#..#ocLIIILK#.","..##JfdeefEhJJcE#.#HJooEEoi#.","....#ggMeEEhhhJEo##pGGGIGGG#.","....#Jg##JDhhJEJIGGGGGIIGGG#.","...#ihhjGpDihJEiGGGGGGGIIGH#.","...#cjjcccpkJiiGi#pGGGGIIGGH#","...#kjccccpkkikGG##GGGGIGGp#.","...#pcccc##pKpppp##GGGGIIGp#.","...#cccJ#..####IIB#JGGGIIG#..","....####.......#BBBJcoJhiJ#..","...............#IBB##oiiJ#...","................###..####...."],"cx":14,"hat":[14,0],"fo":[28,21]},"hammer3":{"rows":[".............###...........#..............","............#ggi#.........#i#.............","............#dggM##........#i#............","............#defggc#..#.....##............","........#####defggEJ##c#....#i#...........",".......#dggg#JeegggEJdg#....#i#...........",".......#deffggeegggggeg#.....#i#..........","........#eeffggggggggegc#....#i#..........","........#ceegggggggfffgM#....#i#..........",".........#eeggagggfffffg#....#ii#.........",".........#eeggaaaMfffggca#.##iBi#.........",".......##ggggggaMMaaaaMaa##i#iBi#.........","......#cggeegffaMcaaaaaa#.#i#i#i#.........",".......#JeeeffffcaaggJaa#.#iEi#i#.........","........##eeefgggggggfM#..#IIIIIL#........","........#eeeefdgggggffi#.#EKJIIKLK#.......",".###.....#MeeeegghhgMMi#.#pJooiEKG#.......","#iiL#.....##ggeMchhhhihi##pGGGGIIG#...#...","#iii#......#gghhcchhcEiIHHHGGGIIIG#..#L#..","#Liii###..#chhphhiihchiGGGGGGGIIIGG##LL#..","#LLiiiii#.#oiGjcchiiJiiihhGGGIIIIGp#LL#...","#LLLiiiii##pjcccchGGiGGGihGGGIIIGG#LB##...","#LLiLLiiii#pcccchhppoGGLLBLGGIIIGGLBLLL##.","#LLLLLLiiiiJcccLLLLLLLLBBBBLGhKhKLBBLLLLL#","#LLLLLLLLiiiiiLiiiiiiLLLBBBhLhhhhhBBLL###.",".#####################LLBBhhhhhhhLLLLLL#..","....................#L#####iLLLLLLL####...",".....................#.....########......."],"cx":20,"hat":[20,0],"fo":[39,18]},"hammer4":{"rows":["........................##.....","...................#####pG#....",".......###........#iJGGIGG###..","......#ggc#......#oiIIIIIIIJJ#.","......#eggg##...##iJIIIIIIIioK#","......#eefggg#.#c#oGGIIIIIEiII#","......#ceggggE##f#cGGGGGGGEIII#","..#####MeeggggEeggcGGGGGGGoIII#",".#dgfgggeegggggeeg#HGGGGGJcIII#",".##eefgggghhhEhhhJJ#HGpHHJcIIH#","#chJefhhhhhcciiiiii##LHHGGcKI#.","#ciicchcJMcffffffgJc#HGG#####..",".#cciJegaaaaMffggMaa#JG#.......","#JhiceeggaaMMaaaaMa#hhhh#......",".#JcggggffaMcaaaoaaJchhh#......","..#geeggfffcaaffJaJEchhh#......","..#iehEgffffffgggggEGHii#......","..#hhhEeefffgggggffJIGJ#.......",".#EhhEeeeeggggggc##iIG#........","#chhhMJ#ieeeeeed#..#Gp#........","#chhhEi##EEdeeefg#..##.........","#cihiE#EEEc###Jggh#............",".##cM#ohhhc#.#iihh#............","...###pGhic#.#piphh##..........","....#pjhhkp#.#kkhhjlp#.........","...#pjjjjkp#.#ppMjjjp#.........","...#pjjjko#...#######..........","....######....................."],"cx":13,"hat":[13,0],"fo":[24,14]},"fighter1":{"rows":["...........##................","..........#MJ##..............","..........#gggc##............","..........#eegggc#..#........","...........#efffgg##c#.......","...##..#####eefffgg#gM#......","..#jp##cggdJeefgggggeg#......",".#pjjj#eeffggepgjjjjjg#......",".#ppjjpJeefpkjjjjjjjjjp#.....","..###pkpppkkkkjjjjjjjjpo#....",".#pppp#ppkkpaaJMggggggca#....","#pjjjjkkpeeegaaaMcggcMaac##..",".#pp##p#cgggggaMMaaaaDDcEEJ#.","..##..#JggggggfMaaaaFDEEDMEc#","......#feeeegggfafggDcDDDDcE#",".......##deeggggggggDMDhhDD#.","........#eeeeffggggDJhEhhDM#.","........#ieeeeeeggchhhDDDD#..",".........###feeeedciihhhc#...",".........##iggcgg#cJDiicJ#...","........#cJggc####cMgJJJ#....","........#ihhiJ#..#iihhJ#.....",".......#ppKhp#...#pkphhp#....","......#pljhkk#...#kkhhjlp#...",".....#pjjjjEp#...#ppppjkpp#..","......#pjjpp#.....########...",".......#####................."],"cx":15,"hat":[15,0],"fo":[28,13]},"fighter2":{"rows":["...........##........................","..........#ig##......................","..........#dggg##....................","..........#iefggM#..##...............","...........#eegggg##gc#..............","...##..#####eeggggg#gg#..............","..#pp##gggMMeeggffggeg#..............",".#pjjj#eeggggepjjjjjjg#..............",".#pppjk#eefpkkjjjjjjjjp#.............","..####kpppkkkpjjjjjjjjpJ#............",".##ppp#pppkpaaJcgggggiaa###...###....","#pjjjjkkpeeegaaaocggacaaJMJ#.#MCC##..",".#pp##p#cgggggaooaaaaMahhMJ##CCCDEC#.","..##..#cggggfffoaaagaabhiDcMCCDEhhEC#","......#feeeefffggaggMhchiDNDDDDhhhhC#",".......##ceeggggggggghhhEDDDDEDhhhhE#","........#eeeegggggggcEMhEiMCCCDEhhhM#","........#cdeeeggffgg#JchEi###CCCDEC#.",".........###feeeeeef###EEi#..#MCCC#..","........###fgg####egg##JMJ#...####...",".......#cEggg#...#igiJ####...........",".......#MhhEc#...#MihJ##.............","......#pphKJ#....#pkphpp#............",".....#pjjjkk#...#pkkhjjlp#...........",".....#jjjjip#....#ppijjjp#...........",".....#pjjjp#......#######............","......#####.........................."],"cx":18,"hat":[18,0],"fo":[36,14]},"fighter4":{"rows":["..........##.................",".........#cg###..............",".........#cgggg#.............","..........#efggg##.##........","..........#eeffggc#Mc#.......","..##..#####eefffggceg#.......",".#pj##ggggceeefffggeg#.......","#pjjjpeeffggeejjjjjjgo#......",".##pjkieefpkkjjjjjjjjk#......",".####ppppkkkkjjjjjjjjkE#.....","#pjjpppppkegaaJggggggaa#.....","#jjjjkkppeegaaaMcagaMaa####..","#p#####JgggggaMMaaaaoa##Ehc#.",".#...#MggggggfMcaafaaa#EEhh#.",".....#JeeeggggfggffffcihEEhc#","......##ggghhhhggfffgfMMiihJ#",".......#gghhhhcgggggMfgEicJ#.",".......#eMihhhMgfffc#MMJJ##..","........#iiiiMMeeeeJ#####....",".........##ggc###ifg#........","........#Eggg#..#icgh#.......","........#Ehhi#..#iihhJ#......",".......#pJhhp#..#pkkhhp#.....","......#jjjhkp#..#kkkhjjp#....",".....#pjjjjE#...#ppipppp#....","......#jjjp#.....#######.....",".......####.................."],"cx":14,"hat":[14,0],"fo":[28,14]},"spark1":{"rows":["...........#...#...............",".........##B#.#M#........#.....","........#ME#B#iCC####..##B#....","........#cegBBMCCBBgi##BBB#....","........#gCCgCCCDNCMCEB#BB#....",".......#gECDCCCDhDKCCCg##B#....","......##MCCCEEDDghBDCCgM#B#....",".....#EEgCCDDEBEEBKBEKgg##..#..",".....#gCgCIDEEhhGBDBBMCi#..#B#.","...#..#gCDGBIBBBmmCBBmB#..#BB#.","..#B###MCCImBGGIfIBIIGGg##BBh#.",".##BBBBBMIIgaacJgfIggicc#.#BB#.","#BBBBBBBBMfgaaaMMgggaMaa###BBB#",".#BBhhhhhggffaaMMaaaaca##BBhBB#","..#BBhhcgggfffMMaaaaaaa##BhhB#.","..#BBhhoeeBgfffMaggggfcBBBBhB#.","..#BBBcccEBeggggggggggcEEEEBB#.","...#BEEEEEeieggggggggicEMEhhB#.","..#BBhEFMceBBegggggghhcDFEhcB#.","..#BBhhhcBBBJeeeeeefhhhBMhhB#..",".#BBBBhEcB##cEgieidiEhBBBBB#...",".#BBBBBBB#McEhM###dgdEM##B#....","..########MEhEM###MiEgd##BB#...","........#cBLBiD#BiKIIBBBB##B#..",".......#MBBBBIi##iiIBBBBc##B#..","......#MImmBiJM##MMciiIIIM##...",".......#MmmIMM#..##iDDMii#.....",".......#EMEEE#.....######......","........#####.................."],"cx":15,"hat":[15,0],"fo":[30,13]},"spark2":{"rows":["......#.........................",".....#J##.......................",".....#ggg##.....................",".....#Meggg##..#................","......#eeffgg##c#..#......##....","..###.#eeBffgJ#cc##B#..#.#BI#...",".#MMi##eeBBggBgeg#BB#.#B#BB#....","#JegggBBLBBggBgfBBB#.#BBBBI#....",".#deffgBBBiBBBBBBB#..#BBBB#.....","..#eegggggggBgBBBgJ##IB#B#......","...#LBggaaoigggBLoa##B#.#.......","...#BBfgaaaocbBKKbb####..##.....","...#gBiBBaoobbbJBbcEcEc##BB#....","..#gggBBBfoJbfggJchhBEc#BBBB###.",".#cgeeeBgggggdgEchhhhBBBhBhBBBB#","..##deeeffggggghhhhhhBBBBBBhhBB#","....#eeefffgddcEhhhhh#####BBB##.","...#Jeeeeefggggccchc#..#.#B##...","....###ceeeeedfJ####B##B#.#.....",".....##ggJEJJ#fg##.#BBBBB#......","....#ccgg####JcgEi#.#BBBBB#.....","....#ihhi#..#cMEEJ#..#BBBB#.....","...#pGEip#..#pkkhhp#..###BI#....","..#pljhkp#..#pkkhjjp#....#II#...",".#pjjjjip#...#ppppppp#....##....","..#pjjp##.....#######...........","...####........................."],"cx":15,"hat":[15,0],"fo":[31,14]},"spark3":{"rows":[".....#.......................#......#...","....#B#............######...#B#...##B#..","....#BB#........###BBmBBB###BB#.##BB#...",".....#BB#.##..##BBBBBBBBmmBBB#.#BhB#....","......#BB#BB##BBBBBBBBBBBBBBB###BhB#....","......#BBBhhBBBBggoBBBBBBBBBBBB#BBB#....",".......#BBBBBBBBMgggKBBBBBBBBBmBhhB#....",".......#B#BmBBBBBMBggBBhhhBBBBhBB##.....","........##mBBBBBBMfBgBBBhghBBBhBm#......","........#BmBBBBBBMfBBBBBcfgBBBBBBm#.....","........#mBBiiiBBBfBBBBBBiBBBBBBBB#.....",".......#BBBBeeiiBBBBBBBBBBBBBBBBBBB#....",".......#BBBBhMfggBBhhhhhBBBBhhBBBBB#....","....#..#mBBBhhfiBBKcohhhhhKBJhBhBBB#....",".###B###mBhBBhLLBBKKihohhhhhhhBBBBBB#...","#BBBBBBBhBBBBhhhBBBKhoocEcBKBhhBBBBB###.",".####BBBBBBBhBBBBBhhhcchhccchhhBBBBBBBB#","....#BBBBBBhigcgiBBhhchhhhBhhhhhBBBB###.",".....###mBBhcMEBLBBBBhhhBBhBBhcEhBmB#...",".......#BBhhhEELhLiBBBBBBBLBiMEhhBm#....",".......#BBchhMicLofBBBBBBhhcgEihcBB#....","........#BBhhEMhBhLhLiihLhhhBihcBBB#....","........#BBcEicBBhhhhhBhBBhBBBBBBB#.....",".........#mBBBBBEcBhhhBBLKEhBBBBmB##....","........#BBBBBBKEhhhhBBBBEgKBBBmhhBB#...",".......#BBBBBBBKhhBBBBBGGGEhBBmmBBBh#...",".......#BB##BBLBIhGBBBBIIIhllGB##BBBB#..",".......#BB#.#GInBGLBBBBBBKGGGGG#.##BB#..","......#BB#..#KBBGGBBBBBBBBB####....#BI#.",".....#I##....##B#BBBBBmBBB#.........#BB#","......#........#.#########...........##."],"cx":20,"hat":[20,0],"fo":[39,16]},"spark4":{"rows":["......###...............",".....#igc##.............",".....#ieggM#............","......#efggg##.##.......","......#eeggggJ#cc#......","..#####eegggggJeg#......",".#gggggeeegggggegc#.....",".#defggggegggfgggg#.....","..#eeggggggggggfgg##....","...#eeggaggffgggggJi#...","...#eeegaaacggggiJa#....","...#ceggaaaooaaaoaa#....","..#cgggggaMoaaaaoa#.....",".#cgeeggfffaaffgaa####..",".#MeeEggffffffgggf#cMc#.","..#cEEeeefffgggggfchMhh#",".#chhEeeeefgggggcfDcihh#","#Jhhhi#ceeeggggc##JiEEc#","#hhhhE##ggeeedfg#.#JDc#.","#ihhic#cgg####fgJ#.###..",".#iii#EMgJ#.#JiEhc#.....","..####ihhi#.#JMEhK#.....","....#phhkp#.#pkkhhl#....","...#jljhkp#.#pkkhjjj#...","...#jjjjip#..#ppppppp#..","...#pjjp##....#######...","....####................"],"cx":11,"hat":[11,0],"fo":[23,16]},"stone1":{"rows":[".............###...............","............#EEE##.............","........##.#JKLLLL####.........",".......#oi#iKKKLLLJJKi#........","......#KKLLKLLJKLLLLKL#........","......#KKLcKKLLKLiiLKK#........","......#KJKJLioLJKLLKKii#.......","......#JJKKLLLLLKLLLLLc#.......",".....#JKKKKKLoooLLLLcLc#.......",".....#KKKKKJJJKcJLLcJKE#.......","....#LLLLKKaaaccJKJKobb#.......","...#KLLLKKKKaaooaabbobJL#......","...#KKJKKKiLKaocaabobKKKE####..","..##JKJKbKKiLcoaaLLKKLJJ#LLLi#.",".#cLLLKJJKKKLLLLLLLLKLJKJKoLLi#",".#KLLLJJJJKKLLLLLLLLKKJJLJKLLL#",".#KJLKK#iJJKKJLLLLLKcKJJJJLJLJ#","#cKLLJLi#JJJJKKLLLKJJ#iJJJJLL#.","#KLLLJJo##JJJKJJJJJKc##KJJJJi#.","#KKLKKoJ##KLJJJJJJJKL#.#iiii#..",".#JJKKK##JJLJ###piJKL#..####...","..#JJJ#.#EoLK#.#kiiJi#.........","...###.#pEhhE#.#kkii#..........",".......#kGhEJ#.#HiEE#..........",".......#Ehhh#...#kjj#..........",".......#jjjE#...#pkj#..........",".......#jjjp#....###...........",".......#pjp#...................","........###...................."],"cx":15,"hat":[15,0],"fo":[30,15]},"stone2":{"rows":[".......#....###.........","......#o#..#JLi#........",".....#KLL#.#KLLJ#.......",".....#KLLL#KKLLLi#......","....#JKiLLLJKJLLLJ#.....","....#JKKLLLJKKLLLL###...","...##JKJKLJKKKKLLL#KL#..","..#JiJJKKLLKLLJLLLLKLi#.",".#JKKJJKKLLKKLKKLLLLKi#.",".#JKJJKKKKKLiLLKKLJcJi#.",".#JJJKKKKKKLLLiKLLLKiL#.","#oLLLKKKKKKLLLLKLLLLLc#.","#JLLLoKKKKbbKKLKLLLcoK#.","#JKLLLLKKKbbbbKKKLLKbb#.","#KKKiLLKKKJbbbbaJKbbbLL#",".#KKKLLKKLLKbbbbabbbbKK#",".#JKKLJKKKiLaabaabbbJKJ#","..#KKKJJKKiLLKaLLLbKLJ#.","...##JJJKKKLLLLLLLLJc#..","....#iJJJKKLLLLLLLLKc#..",".....#JJJJKoKLLLLLKK#...","......##JJJKKJJJJJ##....","........###JKJJJJ#......","...........######......."],"cx":11,"hat":[11,0],"fo":[23,15]},"stone3":{"rows":[".............#......................","............#J##.####...............","...........#iLLc#KLLL#..............","...........#KKLLJKKLLL#.............","........####KKLLLKKJLLL###..........",".......#LLoLKKLLKLKKLLiKKL#.........",".......#KLLKKKKLKLLKLLLLKLK#........",".......#KLLKKKKKKKLLKLiKLLJ#........","..#....#KKKKKKKKLLLLKLLiKJJ#........",".#i#..#cJKKKKKKKLLLLKLLLJLL#.....#..",".#ii#.#KKcKLLKKKKJLLKLLLcLL#...##i#.","..#Li#oKKLLLKKKbbbKKKLLLcJK#..#ii#..","...#ii#JKKKKKKKKbbbbKKLJbaJ###ii#...","...#iiiiKKKJcKKKbbbbbbbbbbJJiiii#...","....#iiiiJKLKKKKKbbbbbbbbKLJLii#....","...#iiLiiKKLLLJLLKbbLLbbJJKLJJ#.#...","..##iiBLJKKKLLLLJiLLLLLoLJJKcL##i#..",".#LLiiLiJJKLLKLLKLKLLLLKcJiKKJiL#...",".##LLJKiiiJKKcccJcLLLLJJiiJKiiLo###.","#icKKKJLiiiKKKKcJcJLiKiLBJiiiKKcccE#",".#####KKLLiiiKKKKKiBiiLBiiiLcc#####.","....#KK####KKLLJoLiiLLcc#####ci#....",".....##...#cK##########o#....##.....",".........#o##..........#............","..........#........................."],"cx":17,"hat":[17,0],"fo":[35,19]},"stone4":{"rows":[".............#................","............#c##.........##...","...........#cgEJ#.......#iL#..","............#eggE##..##.#LLL#.","............#eegggg##ic##LKLL#","........#####eeggggg#fg##JKJL#",".......#ccccLLeggggggfg##iKKJ#",".......#ggggKLeegggggfgc#####.",".......#ceffgggggggggggc#.....","..##....#Jefggggggggggggc#....",".#JK#....#eeggaacggggggMa#....","#iKLi#...#MeegaaaMcaaaMaa#....","#cKLL#..##gggggaMMaaaaca####..","#cKLLJ##MgggggggMcaafcaa#Jcc#.","#JKKLL##JeffEgggfaagggggchhhi#",".#KKJJ#.#JhhiEfffggggggcJchhi#",".#JKKJ#.#KhhhEMfffggggefiihhc#","..####..#JihEicefggggg#fiiii#.",".........#ciiceeeeeeeg###i##..","..........###Jgg####egJ#.#....","...........#EcgJ#.#Jighc#.....","...........#ihhi#.#JihhJ#.....","..........#KKEpp#.#pkkhhp#....",".........#pljhkp#.#pkkijjj#...","........#pjjjjip#..#piipjjp#..",".........#pjjpp#....#######...","..........#####..............."],"cx":15,"hat":[15,0],"fo":[29,15]},"tornado1":{"rows":["...........###.................","..........#igE##...............","...........#eggg##..#..........","...........#eegggc##c#.........",".......#####deggggE#gi#........","......#MMMc#deggggEceg#........","......#Jgfgggeegggggeg#........",".......#effffgggggggggJ#.......","........#eefgggggggggggJ#......","........#ceegaaMggggggaa#......",".........#eegaaaMMaaaMaa#......","......###gggggaMMaaaaca###.....",".....#JhhhEEEggMaaagcaahhJ#....","...##JhhhiiMMffffgggggihhh##...","..#M#chhhhieeffffgggggiiEDcM#..",".#ii#chhiiceeeffggggg##iic#ii#.","#Mii##cDJ###ieeegggdc#M####MiM#",".#iiM###McMciffeeMMff##MM###iM#","..#Mi##MMMiJEff##piffJ#MM#ggc#.","...#MiiiiiiiiciiipkiicMgggi##..","....##MEhhiGoMig#i##gggcM##....","......##MhEoKiigiiKGKMcc#M#....","........#cMcEEEgEgiccc##MM#....",".........##cciMMiMMciMi###.....","........#..#ciiiiMcc###........",".......#M##cMMMMcc##...........",".......#MMiccccc##iM#..........","........##MMMMMMiMM#...........","..........#########............"],"cx":15,"hat":[15,0],"fo":[30,16]},"tornado2":{"rows":["............#####...........","...........#ccccc#####......",".......####cccMMMMcccc##....",".....##ciMMMiiiccccccEEc#...","....#ccMMiiccccccccicccEi#..","...#cihciccFccccciicccEiic#.","...#MMMEEcccFcccccccEEiic#..","....#MMMiEEEEEEEEggiiggc#...",".....#JcciicEEEiggggMccM#...",".....#icccciEEEEEiMMMMMEM#..",".....#icMMMMMcgiiggMMMgg#...","......#ccMMgggiggggggcc#....","..#...#MccMiggggMgcMMMJ#....",".#c#..#MggMaaagggggMMMai#...","#ci##..#eeggaaaMMggaMaa#....",".#igg###ggggaaMMaaaaMaa#....","..##iiigffgggaMcaaaaJa#.....","....#JeehEggggfaagggMf###...","....#chchiMMgggfgggfffEEJ#..","...#chhhcecMgggggggggMiEhh#.","...#hhhhEeeMMMgggggM#iiihhJ#","..#Ehhhhi##JMigggMcJ##iicic#","..#cihhii##JccMiMMiJc#ciii#.","...#iiic#..#cMMMEicii###c#..","....####..#c#JcMMcE##...#...","...........#ccciic#.........","...........#cMMccM#.........","...........#ccccc#..........","..........#cccc##...........","..........#cJ##.............","...........##..............."],"cx":14,"hat":[14,0],"fo":[27,20]},"tornado3":{"rows":[".......................###.#..........","......................#Mii#M##........",".......................##iiE#i#.......","..................###....#ccc#M#......",".................#cci#..#ciggEEM#.....","................#cEiiM##cEEEcccEE#....","................#hMMMMccEEEcccccEM#...","...............#chhhhciEEEccggcMcE#...","...............#EEhccccEEEMeffgMMEM#..","...........##..#EcciciMEhcMeegggMMi#..","..........#ii##cEcMEcEEEhcceegfggMgc#.",".........#MEMcciEiEMiEgEEfggegffgefg#.",".......##MEMMciEEiEiiEgEEfgggffggggg#.",".....##cccEicgiiEMEiEiEEMfaagggggggg#.",".####McggcEicggigiEiEhEEMffaaMggggggJ#","#iiiiMMMMcMMggiiggEgghgEiMfaaMcaggMaa#",".#######ccEcMMMEiiEgiEgMEcffocaaaaca#.","........#MgcMMMEMMgEiEiMEcggfaaggoaa#.",".........#MicicEMMMMiMiMEMggggffgfa#..","..........#i#cccEMcMgMgMMEeffffffgM#..","...........#.#ccEcMMMgcMMiceefffciM#..","..............##EgccMMciMEiccMcMcg#...","...............#ighhcccMMMgcccMcgc#...","................#EgMMMccMMMEcMcEg#....",".................#EgMM##cMMMgEEEM#....","..................#Mc#..##cccEEM#.....","...................##....##Miii#......","........................#MMMM##.......",".........................####........."],"cx":21,"hat":[21,0],"fo":[37,14]},"tornado4":{"rows":["................#.....................","...............#M##...................","...............#ggE##.................","...............#deggJ##..#............","...............#cefgggc##g#...........","............#####eegggE#fg#...........","...........#gggfMeeggggEegi#..........","...........#fffgggegggggggc#..........","............#effggggggggggg##.........","............#eeggagggggggggci#........",".............#eegaaaagggggJa#.........",".............#ggggaaMMaaaMaa#.........","............#ggggggMMaaaaMa#..........","...........#ggefggggcagggJa#..........","...........#gcEEgefffgggggcE##........",".....###...#EEEMeeffffgggghhhJ#.......","..###MhM#.#hhhEeeeeeffgggMihhM#.......",".#MhhEhho#MhhhhM##eeeeeeMciii#........",".#EhhhEhh##ihhci#cggcc#egJcic#.####...","#iiEEEiii##Jiic#EEgJ###ighc####EEMM#..","#iiEEEhiiii#####ihhi#.#iEhK##iiiiEhi#.",".#iiihhhiiii#.#hhhGp##pkkhhliiiiihhi#.",".#MEiEhhMM##.#jjjhGp##pkkijjl##MhhhiM#",".#iiiiEEhhhc#pjjjjp#..##Jpppp#ohhhii#.","..#MiiiiEEhhM#pppp#.....#####ohhiiM#..","...##MiM#MMMEEMMM#.......#iMoMM####...",".....###.########.........#####......."],"cx":19,"hat":[19,0],"fo":[36,20]}}};
Object.assign(HERO.pal, HERO_AB.pal); Object.assign(HERO.frames, HERO_AB.frames);
const HSPR = {};
// 달리기 박자: 큰 보폭 · 높이 드는 무릎 · 뒤로 차올리는 발꿈치
const RUN_CAD = .7;   // 달리기 발걸음 빠르기 (땅을 지나가는 속도에 맞춤)
const runStride = ps => ({ a: 1.05 * Math.sin(ps), bend: .1 + 1.75 * Math.pow(Math.max(0, Math.cos(ps)), 1.2) });
// 도트 달리기: 시트의 달리기 그림(run2)에서 다리를 지우고, 박자마다 다리를 새로 찍어 8장을 만든다 (두 다리가 몸 아래에서 교차)
(function buildPixelRun() {
  const B = HERO.frames.run2; if (!B) return;
  const H = B.rows.length, Wd = B.rows[0].length;
  for (let k = 0; k < 8; k++) {
    const g = B.rows.map(r => r.split(''));
    for (let y = 17; y < H; y++) for (let x = 0; x < Wd; x++) g[y][x] = '.';
    for (let x = 1; x < 13; x++) if ('kpj'.includes(g[16][x])) g[16][x] = 'c';
    for (let x = 0; x < Wd; x++) if (g[16][x] !== '.' && g[16][x] !== '#') g[17][x] = '#';
    const ps = k / 8 * Math.PI * 2, lift = k % 4 === 1 || k % 4 === 2 ? 1 : 0;   // 다리가 벌어질 때 몸이 1칸 뜬다
    if (lift) { g.shift(); g.push(Array(Wd).fill('.')); }
    const leg = (hx, hy, ph, far) => {
      const { a, bend } = runStride(ph), L1 = 3.4, L2 = 3.4;
      const kx = hx + Math.sin(a) * L1, ky = hy + Math.cos(a) * L1, sh = a - bend, ax = kx + Math.sin(sh) * L2, ay = ky + Math.cos(sh) * L2;
      const cells = new Map(), put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < Wd && y >= 0 && y < H - 1) cells.set(x + ',' + y, [x, y, c]); };
      for (let i = 0; i <= 8; i++) { const t = i / 8; put(hx + (kx - hx) * t, hy + (ky - hy) * t, far ? 'e' : 'f'); put(kx + (ax - kx) * t, ky + (ay - ky) * t, far ? 'e' : 'f'); }
      const fx = Math.round(ax), fy = Math.min(H - 3, Math.round(ay)), up = sh > .3 ? -1 : 0;   // 앞으로 뻗은 발은 발끝이 살짝 위
      put(fx - 1, fy, 'h'); put(fx, fy, far ? 'k' : 'j'); put(fx + 1, fy + up, far ? 'k' : 'j');
      put(fx - 1, fy + 1, far ? 'p' : 'k'); put(fx, fy + 1, 'h'); put(fx + 1, fy + 1, far ? 'p' : 'k'); put(fx + 2, fy + 1 + up, far ? 'p' : 'k');
      for (const [x, y, c] of cells.values()) if (!far || g[y][x] === '.' || g[y][x] === '#') g[y][x] = c;
      for (const [x, y] of cells.values()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && X < Wd && Y >= 0 && Y < H && g[Y][X] === '.') g[Y][X] = '#'; }
    };
    const hy = 16 - lift;
    leg(10, hy, ps + Math.PI, true); leg(13, hy, ps, false);
    HERO.frames['prun' + k] = Object.assign({}, B, { rows: g.map(r => r.join('')) });
  }
})();
// 능력 변신 색: 민트 몸을 능력 색 띠(어두움→밝음)로 바꿔 칠한다 (파이어=불꽃, 아이스=얼음, 스파크=번개, 스톤=바위, 토네이도=바람)
const AB_TINT = { fire: ['#a8321a', '#ff7a2a', '#ffc94a', '#fff0b0'], ice: ['#3a7aa8', '#8fd0f4', '#c8ecff', '#f4ffff'], spark: ['#a88a10', '#f4cf30', '#ffe97a', '#fffbd8'],
  stone: ['#5a5048', '#8d8478', '#b4aa9c', '#d8d0c2'], tornado: ['#6a8a98', '#a8c8d4', '#d0e6ee', '#f4fbfd'], gravity: ['#3a2066', '#6a48a8', '#9a7ad8', '#d0bcff'] };
const MINT = { d: 0, e: 1, f: 2, g: 3 };
const heroSpr = (n, ab) => { const k = n + (AB_TINT[ab] && !HERO_AB.frames[n] ? ':' + ab : ''); if (HSPR[k]) return HSPR[k];
  const pal = Object.assign({ '#': '#0c0c12' }, HERO.pal); if (AB_TINT[ab] && !HERO_AB.frames[n]) for (const c in MINT) pal[c] = AB_TINT[ab][MINT[c]];
  return HSPR[k] = mkSpr(HERO.frames[n].rows, pal); };
// 상태 → 그림 이름
function heroFrame(p) {
  if (W.ult && p === P && HDMODE) return W.ult.t < ULT.cut ? 'charge2' : 'beamfire';
  const st = p.state, t = Loop.frame, vy = p.vy || 0, walking = p.on && Math.abs(p.vx) > .3, run = walking && Math.abs(p.vx) > 2.2;
  const isFull = p.mouth && p.mouth.length > 0;
  if (typeof scene !== 'undefined' && scene === 'clear') return 'win';
  const a = p.ability, AF = n => HERO.frames[n] || (HDMODE && HERO_HD.frames[n]) ? n : null, HF = (n, alt) => HDMODE && HERO_HD.frames[n] ? n : alt;
  // 기본형 공격 시트: 연속 펀치 · 스핀 · 박치기 · 슬라이딩 · 에너지기파 · 섬광탄 (HD)
  if (HDMODE) {
    if (st === 'ability' && a === 'parasol') return p.sub === 'float' ? 'parasol4' : p.sub === 'guard' ? 'parasol3' : p.abT < 4 ? 'parasol1' : 'parasol2';
    if (st === 'ability' && a === 'cook') return p.abT < 10 ? 'cook1' : p.abT < 22 ? 'cook2' : 'cook3';
    if (st === 'ability' && a === 'fighter') return p.abT % 6 < 3 ? 'rapid1' : 'rapid0';
    if (st === 'punch' && p.combo === 3) return p.abT < 2 ? 'punch0' : p.abT < 8 ? 'rapid2' : 'rapid3';
    if (st === 'cast' && a !== 'fighter') return p.abT > 6 ? 'beamfire' : 'recoil';
    if (st === 'spin' && a !== 'tornado') return p.spinT > 26 ? 'spin0' : p.spinT > 3 ? 'spin1' : 'spin3';
    if (st === 'roll') return 'spin1';
    if (st === 'dive' || (st === 'plunge' && !a)) return 'hb1';
    if (st === 'slide') return p.slideT > 18 ? 'slide0' : p.slideT > 4 ? 'slide1' : 'slide3';
    if (st === 'normal' && p.hbT > 0) return p.hbT > 7 ? 'hb2' : 'hb3';
    if (st === 'normal' && p.spitT > 0) return 'spit';
  }
  if (st === 'stone') return p.stoneT < 6 ? 'stone1' : p.on ? 'stone3' : 'stone2';
  if (st === 'spin' && a === 'tornado') return p.spinT > 52 ? 'tornado1' : Math.floor(t / 3) % 2 ? 'tornado2' : 'tornado3';
  if (st === 'ability') {
    if (a === 'fire') return p.abT < 6 ? 'fire1' : 'fire2';
    if (a === 'ice') return p.abT < 6 ? 'ice1' : 'ice2';
    if (a === 'bomb') return p.abT < 5 ? 'bomb1' : 'bomb2';
    if (a === 'hammer') return p.abT < 7 ? 'hammer1' : p.abT < 13 ? 'hammer2' : 'hammer3';
    if (a === 'spark') return p.charge > 45 ? 'spark3' : Math.floor(t / 4) % 2 ? 'spark1' : 'spark2';
  }
  if (st === 'cast' && a === 'fighter') return p.abT > 10 ? 'fighter1' : 'fighter2';
  if (st === 'plunge' && a === 'hammer') return 'hammer2';
  // 능력이 있을 때 가만히 서 있으면 그 능력의 '복귀' 자세(불꽃 머리, 망치 든 모습 등)
  const still = st === 'normal' && p.on && Math.abs(p.vx) <= .3 && !(p.mouth && p.mouth.length) && !(p.landT > 4) && !p.crouch;
  if (still && a && AF(a + '4')) return a + '4';
  switch (st) {
    case 'punch': return p.abT < 2 ? 'punch0' : p.abT < 7 ? (p.combo === 3 ? 'punch2' : 'punch1') : 'punch3';
    case 'rush': case 'burn': return p.t % 6 < 3 ? 'tackle1' : 'tackle2';
    case 'guard': return 'guard1';
    case 'roll': case 'spin': return 'spin';
    case 'upper': case 'dp': return p.abT > 8 ? 'upper1' : 'upper2';
    case 'hurt': return 'hurt';
    case 'inhale': return 'inhale';
    case 'swallow': return 'full';
    case 'cast': return p.abT > 10 ? 'charge' : 'punch1';
    case 'slide': return 'slide';
    case 'dive': return 'headbutt';
    case 'plunge': return 'jump3';
    case 'hover': return Math.floor(t / 6) % 2 ? 'jump1' : 'jump2';
    case 'ability': {
      const a = p.ability;
      if (a === 'fire' || a === 'ice') return 'spit';
      if (a === 'spark' || a === 'beam') return p.abT > 16 || a === 'spark' ? 'charge' : 'upper1';
      if (a === 'sword' || a === 'hammer') return p.abT < 5 ? 'upper2' : 'punch2';
      if (a === 'fighter') return p.abT % 6 < 3 ? 'rapid' : 'punch1';
      if (p.sub === 'upper') return 'upper1';
      return p.abT < 6 ? 'punch1' : 'punch3';
    }
  }
  if (!p.on) return p.djT > 0 ? 'jump2' : vy < -1.5 ? 'jump1' : vy < 1.5 ? 'jump2' : 'jump3';
  if (p.landT > 4 || p.crouch || (p.skidT > 0 && st === 'normal')) return 'land';
  if (walking) return run ? (HDMODE ? 'run' + Math.floor(p.anim * .55) % 4 : 'prun' + Math.floor(p.anim * RUN_CAD / (Math.PI * 2) * 8) % 8) : 'walk' + Math.floor(p.anim * .7) % 4;
  if (isFull) return 'full';
  return 'idle';
}
function composeHero(p) {
  kc.setTransform(1, 0, 0, 1, 0, 0); kc.clearRect(0, 0, 72, 64);
  const n = heroFrame(p), F = HERO.frames[n], S = heroSpr(n, p.ability), t = Loop.frame;
  const idle = n === 'idle' || n === 'full' || /^[a-z]+4$/.test(n);
  const bob = idle && Math.floor(t / 26) % 2 ? -1 : 0;
  const x0 = 36 - F.cx, y0 = 62 - F.rows.length + bob;
  kc.drawImage(S, x0, y0);
  const A = p.ability ? ABILITY[p.ability] : null;
  if (A && !HERO.frames[p.ability + '4']) {
    if (A.deco === 'wings') { const w = p.state === 'hover' && Math.floor(t / 4) % 2 ? -1 : 0; kc.save(); kc.translate(x0 + F.cx - 4, 0); kc.scale(-1, 1); kc.drawImage(DECO.wing, 0, y0 + 12 + w); kc.restore(); kc.drawImage(DECO.wing, x0 + F.cx - 5, y0 + 10 + w); }
    else { const d = DECO[A.deco]; if (d) kc.drawImage(d, x0 + F.hat[0] - Math.floor(d.width / 2) - 1, y0 + Math.min(F.hat[1], 3) + 3 - d.height); }
  }
  const E = elem(p.ability), fxp = x0 + F.fo[0] - 2, fyp = y0 + F.fo[1] - 2;
  if (E.fx === 'burn' && (t >> 2) % 2) { px(fxp + 2, fyp - 2, '#ffd04a', 2, 2); px(fxp + 1, fyp - 1, '#ff5a2a'); }
  if (E.fx === 'chain' && t % 6 < 3) { px(fxp - 1, fyp + 1, '#fff6a0'); px(fxp + 6, fyp + 3, '#fff6a0'); }
  if (E.fx === 'freeze' && t % 20 < 4) px(fxp + 1, fyp + 1, '#ffffff');
  if (E.fx === 'pull' && t % 8 < 4) { px(fxp - 1, fyp - 1, '#c9a0ff'); px(fxp + 6, fyp + 6, '#c9a0ff'); }
}
const UC = { o: '#0c0c12', m: '#acf0bf' };
const partCache = {};
function userParts(ab, view) {
  const k = (ab || 'none') + view; if (partCache[k]) return partCache[k];
  const V = USER_VIEWS[view], fc = ab ? elem(ab).col : '#ffffff', pal = { '#': UC.o, m: UC.m, w: '#ffffff', r: view === 'side' || view === 'punch' ? '#ac3232' : '#cf4747', y: '#f1efb9', k: '#3a1020' }, palF = Object.assign({}, pal, { w: fc });
  const rowsOf = G => { const o = []; for (let y = V.lt; y < G.length; y++) o.push({ y, c: mkSpr(G.map((row, r) => r === y ? row : '.'.repeat(row.length)), pal) }); return o; };
  return partCache[k] = { V, x0: V.x0, body: mkSpr(V.body, pal), armL: mkSpr(V.armL, palF), fistR: mkSpr(V.fistR, palF), legL: rowsOf(V.legL), legR: rowsOf(V.legR) };
}
const fistCache = {};
function fistSpr(ab) {
  const k = ab || 'none'; if (fistCache[k]) return fistCache[k];
  const c = ab ? elem(ab).col : '#ffb020', c2 = ab === 'wing' ? '#d8e0ec' : shade(c, .72);
  return fistCache[k] = mkSpr(FISTP, { o: '#3a2410', F: c, f: c2, L: shade(c, 1.45) });
}
function composeKarbai(p) {
  if (HERO) return composeHero(p);
  kc.setTransform(1, 0, 0, 1, 0, 0); kc.clearRect(0, 0, 56, 56); kc.translate(12, 24);
  const st = p.state, isFull = p.mouth && p.mouth.length > 0, puff = st === 'hover' || isFull, t = Loop.frame;
  if (st === 'stone') { kc.drawImage(SPR.stone, 9, 17); return; }
  // 몸 전체가 사용자가 직접 찍은 도트다. 몸통·왼팔·오른주먹·두 다리로 잘라 두고, 동작에 따라 조각을 옮겨 붙인다
  const walking = p.on && Math.abs(p.vx) > .3, run = walking && Math.abs(p.vx) > 2.2, air = !p.on;
  // 방향: 걷기·달리기·돌진은 옆모습, 가드와 타이틀은 정면, 나머지는 원본(비스듬한 모습)
  const idle = st === 'normal' && p.on && !walking;
  // 모습: 큰 도트(46칸)가 기준. 주먹을 내지르는 동안은 사용자가 찍은 펀치 그림 한 장, 나머지는 옆모습을 조각내어 움직인다
  const hitting = st === 'punch' && p.abT < 7 || st === 'rush';
  const view = hitting ? 'punch' : 'side';
  const U = userParts(p.ability, view), X0 = U.x0, UV = U.V, Y0 = UV.y0, LT = UV.lt, t2 = t, flat = view === 'front' || view === 'back';
  const flapK = Math.floor(t / 4) % 2, vy = p.vy || 0;
  // 걸음: 한 바퀴(ph 0→2π) 동안 두 발이 번갈아 앞뒤로 가고, 앞으로 나가는 발은 들린다
  const ph = (p.anim * (run ? .55 : .7)) % 4 / 4 * Math.PI * 2, cs = Math.cos(ph), sn = Math.sin(ph);
  // 들썩임: 걸을 때는 두 발이 엇갈릴 때, 서 있을 때는 숨 쉬듯 천천히
  let bob = walking ? (Math.abs(cs) < .6 ? -1 : 0) : (st === 'normal' || st === 'guard') && p.on ? (Math.floor(t / 26) % 2 ? -1 : 0) : 0;
  const crouch = p.crouch && st === 'normal', landing = p.landT > 0 && p.on && st === 'normal' && !walking;
  if (st === 'slide' || crouch) bob = 5; else if (landing) bob = p.landT > 4 ? 3 : 1; else if (st === 'cast') bob = 1;
  // 다리: [뒷다리 dx, 들림, 앞다리 dx, 들림]. 엉덩이는 붙여 두고 발 쪽으로 갈수록 많이 움직인다(기울이기)
  const sd = run ? 5 : 3, up = run ? 4 : 3;
  let L = st === 'hover' ? [-1, -2 - flapK, 1, -1 - flapK]
    : st === 'slide' ? [-4, 0, 8, -1]                                           // 슬라이딩 킥: 앞발을 쭉 뻗는다
    : crouch ? [-2, 0, 2, 0]
    : st === 'spin' || st === 'roll' ? [2, -6, -1, -6]                          // 몸을 말아 공처럼
    : st === 'plunge' ? [-1, -6, 1, -6]
    : st === 'dive' ? [-4, -4, -3, -5]
    : st === 'burn' ? [-6, -1, 4, 0]
    : st === 'cast' ? [-3, 0, 3, 0]
    : landing ? [-3, 0, 3, 0]
    : air ? (vy < 0 ? [-1, -5, 2, -3] : [-4, -2, 3, -1])                       // 올라갈 때는 다리를 접고, 내려올 때는 벌린다
    : st === 'upper' || st === 'dp' ? [-2, 0, 2, -3]
    : st === 'inhale' ? [-2, 0, 2, 0]                                          // 흡입: 버티고 선다
    : st === 'guard' ? [-1, 0, 1, 0]
    : !walking ? [0, 0, 0, 0]
    : [Math.round(-sd * cs), -Math.round(Math.max(0, sn) * up), Math.round(sd * cs), -Math.round(Math.max(0, -sn) * up)];
  // 다리: 엉덩이(몸통에 붙어 함께 들썩임)에서 신발(땅을 딛거나 들림)까지 줄마다 조금씩 옮기고, 벌어진 틈은 메워서 끊기지 않게 한다
  const SH = UV.shoe || LT + 4;
  const leg = (rows, dx, lift) => {
    let x0 = null, y0 = 0;
    for (const q of rows) {
      const u = q.y >= SH ? 1 : (q.y - LT + 1) / (SH - LT + 1);
      const ox = Math.round(dx * u), oy = Math.round(bob * (1 - u) + lift * u);
      if (x0 !== null && q.y <= SH) { const n = Math.max(Math.abs(ox - x0), Math.abs(oy - y0)); for (let i = 1; i < n; i++) kc.drawImage(q.c, X0 + Math.round(x0 + (ox - x0) * i / n), Y0 + Math.round(y0 + (oy - y0) * i / n)); }
      kc.drawImage(q.c, X0 + ox, Y0 + oy); x0 = ox; y0 = oy;
    }
  };
  // 팔: 뒷주먹(ax, ay) · 앞주먹(rx, ry)
  let ax = 0, ay = 0, rx = 0, ry = 0, lean = 0;
  if (st === 'hover') { ay = flapK ? -5 : 1; ry = flapK ? -5 : 1; ax = -2; rx = 2; }
  else if (st === 'inhale') { rx = 4; ry = 2; ax = -3; ay = 1; lean = 1; }
  else if (st === 'hurt') { ax = -3; ay = -5; rx = 2; ry = -6; lean = -1; }
  else if (st === 'guard') { ax = 15; ay = -3; rx = -2; ry = -2; }
  else if (st === 'slide') { ax = -4; ay = -1; rx = -6; ry = -2; lean = -1; }
  else if (crouch) { ax = 2; ay = 0; rx = 1; ry = 0; }
  else if (st === 'spin' || st === 'roll') { ax = 8; ay = 3; rx = -4; ry = 3; }
  else if (st === 'plunge') { ax = -2; ay = -5; rx = 1; ry = 10; }               // 내려찍기: 주먹을 아래로
  else if (st === 'dive') { ax = -5; ay = -2; rx = -7; ry = -1; lean = 2; }       // 박치기: 머리부터, 팔은 뒤로
  else if (st === 'burn') { ax = 12; ay = -1; rx = 7; ry = 0; lean = 2; }
  else if (st === 'cast') { const ch = p.abT > 10; ax = ch ? 9 : 13; ay = 6; rx = ch ? 4 : 8; ry = 4; lean = ch ? 0 : -1; }   // 에너지포: 두 손을 모아 앞으로
  else if (landing) { ax = -3; ay = 2; rx = 3; ry = 2; }               // 가드: 두 주먹을 얼굴 앞에 모은다
  else if (st === 'upper' || st === 'dp') { rx = -1; ry = -12; ax = -2; ay = 2; }
  else if (st === 'swallow') { ax = 2; ay = -2 - flapK; rx = -1; ry = -2 - flapK; }
  else if (air) { if (vy < 0) { ay = -3; ry = -4; ax = -1; rx = 1; } else { ay = -7; ry = -8; ax = -3; rx = 2; } }
  else if (walking) { const a = run ? 3 : 2; ax = Math.round(a * cs); rx = Math.round(-a * cs); ay = -Math.abs(Math.round(sn)); ry = ay; lean = run ? 1 : 0; }
  if (UV.whole) { ax = 4; ay = 0; rx = 10; ry = 0; lean = 0; }   // 펀치 그림 동안: 다음 프레임부터 주먹이 이 자리에서 천천히 돌아온다
  // 부드럽게: 자세가 바뀔 때 주먹·다리·몸 기울기가 순간이동하지 않고 몇 프레임에 걸쳐 따라간다
  const tg = [ax, ay, rx, ry, lean, ...L];
  let z = p._pz; if (!z || z.length !== tg.length) z = p._pz = tg.slice();
  const kf = st === 'hurt' || UV.whole ? 1 : walking ? .55 : .35;
  for (let i = 0; i < tg.length; i++) { z[i] += (tg[i] - z[i]) * kf; if (Math.abs(tg[i] - z[i]) < .1) z[i] = tg[i]; }
  [ax, ay, rx, ry, lean] = z.slice(0, 5).map(Math.round); L = z.slice(5).map(Math.round);
  ax += lean; rx += lean;
  if (UV.whole) ax = ay = rx = ry = lean = 0;
  // 숨쉬기: 주먹은 몸보다 조금 늦게 따라 들썩인다
  const abob = idle ? (Math.floor((t - 7) / 26) % 2 ? -1 : 0) : bob;
  leg(U.legL, L[0], L[1]);
  // ---- 몸통(머리카락 + 선글라스 + 얼굴) ----
  kc.drawImage(U.body, X0 + lean, Y0 + bob);
  kc.drawImage(U.armL, X0 + ax, Y0 + ay + abob);   // 왼주먹은 몸 앞에 온다
  const A = p.ability ? ABILITY[p.ability] : null, bx = 7, bw = 17, by = 2 + bob;
  if (A) { const d = A.deco === 'wings' ? null : DECO[A.deco]; if (d) kc.drawImage(d, X0 + lean + UV.hat[0] - Math.floor(d.width / 2), Y0 + UV.hat[1] + bob - d.height); }
  if (A && A.deco === 'wings') { const w = st === 'hover' && flapK ? -1 : 0; kc.drawImage(DECO.wing, bx + bw - 1, by + 2 + w); kc.save(); kc.translate(bx + 1, 0); kc.scale(-1, 1); kc.drawImage(DECO.wing, 0, by + 2 + w); kc.restore(); }
  // ---- 입: 기본은 도트에 그려진 그대로. 다른 표정일 때만 지우고 다시 그린다 ----
  const mx = X0 + lean + UV.mouth[0], my = Y0 + UV.mouth[1] + bob, isF = isFull && !UV.whole;
  if (UV.whole) { }
  else if (st === 'inhale') {   // 크게 벌린 입: 얼굴 앞쪽에 어두운 타원 + 혀
    const ox = mx - 1, oy = my - 2;
    px(ox + 1, oy, UC.o, 4, 1); px(ox, oy + 1, UC.o, 6, 4); px(ox + 1, oy + 5, UC.o, 4, 1);
    px(ox + 1, oy + 1, '#3a1020', 4, 4); px(ox + 1, oy + 4, '#c8406a', 3, 1); px(ox + 2, oy + 3, '#c8406a', 2, 1);
  }
  else if (st === 'hurt') { px(mx, my, UC.m, 3, 1); px(mx, my - 1, UC.o, 4, 1); px(mx, my, '#3a1020', 4, 2); px(mx, my + 2, UC.o, 4, 1); }
  else if (isF) { px(mx - 1, my - 1, UC.o, 5, 1); px(mx + 4, my, UC.o, 1, 2); px(mx - 6, my - 2, '#ff9fb0', 2, 1); }   // 입에 머금음: 볼록한 입
  leg(U.legR, L[2], L[3]);
  // ---- 오른주먹(앞주먹): 멀리 뻗으면 팔을 선으로 잇는다 ----
  if (!flat && Math.abs(rx) + Math.abs(ry) > 2) { const n = Math.max(Math.abs(rx), Math.abs(ry)); for (let i = 0; i <= n; i++) px(X0 + lean + UV.sh[0] + Math.round((rx - lean) * i / n), Y0 + UV.sh[1] + abob + Math.round(ry * i / n), '#f1efb9', 1, 1); }
  kc.drawImage(U.fistR, X0 + rx, Y0 + ry + abob);
  const E = elem(p.ability), fxp = X0 + UV.fo[0] + rx, fyp = Y0 + UV.fo[1] + ry + abob;
  if (E.fx === 'burn' && (t2 >> 2) % 2) { px(fxp + 2, fyp - 2, '#ffd04a', 2, 2); px(fxp + 1, fyp - 1, '#ff5a2a'); }
  if (E.fx === 'chain' && t2 % 6 < 3) { px(fxp - 1, fyp + 1, '#fff6a0'); px(fxp + 6, fyp + 3, '#fff6a0'); }
  if (E.fx === 'freeze' && t2 % 20 < 4) px(fxp + 1, fyp + 1, '#ffffff');
  if (E.fx === 'blade') { const bl = p.ability === 'sword' ? 7 : 4; px(fxp + 5, fyp + 3, '#3a4258', bl, 2); px(fxp + 5, fyp + 3, E.col, bl, 1); }
  if (E.fx === 'pull' && t2 % 8 < 4) { px(fxp - 1, fyp - 1, '#c9a0ff'); px(fxp + 6, fyp + 6, '#c9a0ff'); }
}

// ---- 타일: 픽셀 단위로 직접 칠한다 (ImageData) ----
function repaintTiles(x, y) { if (!W.map.get(x, y)) GFX.clearTile(x, y); }

const BC = document.createElement('canvas'); BC.width = 64; BC.height = 72; const bctx = BC.getContext('2d', { willReadFrequently: true });
function drawSnowBossVec(b) {
  const x = b.x, y = b.y, f = b.face, t = b.t, mad = b.phase === 2;
  g.save(); if (b.dead) g.translate(rnd(-2, 2), rnd(-2, 2));
  const ball = (cx_, cy_, rx, ry) => {
    g.fillStyle = '#b8cce6'; g.beginPath(); g.ellipse(cx_, cy_, rx, ry, 0, 0, 7); g.fill();
    g.fillStyle = '#f4f8ff'; g.beginPath(); g.ellipse(cx_ - 1.5, cy_ - 1.5, rx - 2, ry - 2, 0, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx_ - rx * .4, cy_ - ry * .45, rx * .3, ry * .22, 0, 0, 7); g.fill();
  };
  const sq = b.roll > 0 ? Math.sin(b.roll * .9) * 1.5 : 0;
  // 막대 팔 (던지기 전엔 위로, 굴리기 전엔 앞으로)
  g.strokeStyle = '#6a4424'; g.lineWidth = 2; g.lineCap = 'round';
  const armUp = b.tele > 0, armFwd = b.roll > 0;
  for (const s of [-1, 1]) {
    const sx = x + 17 + s * 10, sy = y + 22, front = s === f;
    const ex = sx + s * (front && armFwd ? 13 : 9), ey = sy + (front && armUp ? -14 : front && armFwd ? 6 : -4);
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
    g.beginPath(); g.moveTo(ex - s * 3, ey + (ey < sy ? 2 : -1)); g.lineTo(ex + s * 1, ey - 3); g.stroke();
    if (front && armUp) ball(ex, ey - 5, 5, 5);
  }
  // 몸 두 덩이
  ball(x + 17, y + 33 + sq * .5, 16, 11);
  ball(x + 17, y + 14 + sq, 12, 11);
  // 목도리
  g.fillStyle = '#d83a3a'; g.fillRect(x + 7, y + 22 + sq, 20, 4);
  g.fillStyle = '#ff6a5a'; g.fillRect(x + 7, y + 22 + sq, 20, 1);
  const tail = Math.sin(t * .2) * 2;
  g.fillStyle = '#d83a3a'; g.fillRect(x + 17 - f * 8, y + 25 + sq, 4, 8 + tail);
  // 단추(석탄)
  g.fillStyle = '#22263a'; for (const k of [0, 1]) { g.beginPath(); g.arc(x + 17, y + 30 + k * 6, 1.5, 0, 7); g.fill(); }
  // 얼굴: 석탄 눈 · 당근 코 · 입
  const fx = x + 17 + f * 2, fy = y + 12 + sq;
  g.fillStyle = '#22263a';
  for (const s of [-1, 1]) { g.beginPath(); g.arc(fx + s * 4, fy - 1, 1.8, 0, 7); g.fill(); }
  if (mad) { g.strokeStyle = '#22263a'; g.lineWidth = 1.4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(fx + s * 6.5, fy - 6); g.lineTo(fx + s * 2, fy - 4); g.stroke(); } }
  g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(fx, fy + 1); g.lineTo(fx + f * 9, fy + 2.5); g.lineTo(fx, fy + 4); g.fill();
  for (let i = -2; i <= 2; i++) g.fillRect(fx + i * 2 - .8, fy + 6 + Math.abs(i) * (mad ? -.6 : .6), 1.6, 1.6);
  // 머리 장식: 솔잎 두 장과 빨간 열매
  g.fillStyle = '#2e7a5a'; g.beginPath(); g.ellipse(x + 13, y + 2 + sq, 5, 2, -.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 21, y + 2 + sq, 5, 2, .5, 0, 7); g.fill();
  g.fillStyle = '#e83a3a'; g.beginPath(); g.arc(x + 17, y + 3 + sq, 2.2, 0, 7); g.fill();
  g.restore();
}
// 선인장 장군: 팔 둘 달린 선인장 몸, 가시, 머리 위 꽃(화나면 빨갛게). 모래 속에 숨으면 땅 위로는 모래 둔덕만
function drawCactusBossVec(b) {
  const x = b.x, y = b.y, f = b.face, t = b.t, mad = b.phase === 2, gy = y + b.h;
  const sink = (b.sink || 0) * (b.h + 4);
  g.save(); if (b.dead) g.translate(rnd(-2, 2), rnd(-2, 2));
  if (sink > 0) { g.beginPath(); g.rect(x - 30, y - 40, b.w + 60, b.h + 40); g.clip(); }
  g.translate(0, sink);
  const bob = b.on && !b.under ? Math.sin(t * .12) * .8 : 0, sq = b.tele > 0 ? Math.sin(b.tele * .8) * 1.2 : 0;
  const body = (bx, by, w, h, r) => {
    g.fillStyle = '#2a6a36'; rrect(g, bx, by, w, h, r); g.fill();
    g.fillStyle = '#3e9a4a'; rrect(g, bx + 1, by + 1, w - 2.5, h - 2, r - 1); g.fill();
    g.fillStyle = '#6cc060'; rrect(g, bx + 2.5, by + 2.5, w * .28, h - 6, (r - 1) * .6); g.fill();
    g.strokeStyle = 'rgba(30,80,40,.55)'; g.lineWidth = .6; for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(bx + w * k / 3, by + 3); g.lineTo(bx + w * k / 3, by + h - 2); g.stroke(); }
    g.strokeStyle = '#fff6d0'; g.lineWidth = .5; for (let yy = by + 5; yy < by + h - 3; yy += 5) for (const sx of [bx, bx + w]) { const d = sx === bx ? -1 : 1; g.beginPath(); g.moveTo(sx, yy); g.lineTo(sx + d * 2.2, yy - 1); g.stroke(); }
  };
  // 팔 (가시 쏘기 전엔 위로 번쩍)
  const up = b.tele > 0 ? 6 : 0;
  for (const sd of [-1, 1]) {
    const ax = sd < 0 ? x - 6 : x + b.w - 2, ay = y + 14 + bob - (sd === f ? up : up * .5);
    body(ax, ay, 8, 16, 4); body(sd < 0 ? ax + 5 : ax - 5, ay + 10, 10, 7, 3);
  }
  body(x + 5, y + 2 + bob + sq, b.w - 10, b.h - 2 - bob - sq, 11);
  // 얼굴
  const fx = x + b.w / 2 + f * 3, fy = y + 16 + bob + sq;
  g.fillStyle = '#16301e'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(fx + sd * 4.5, fy, 1.8, 2.6, 0, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(fx + sd * 4.5 + .6, fy - 1, .7, 0, 7); g.fill(); }
  g.strokeStyle = '#16301e'; g.lineWidth = 1.3; g.lineCap = 'round';
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(fx + sd * 7.5, fy - (mad ? 5.5 : 4.5)); g.lineTo(fx + sd * 2.5, fy - (mad ? 3.5 : 4.8)); g.stroke(); }
  g.beginPath(); if (b.tele > 0 || b.erupt > 0) { g.fillStyle = '#16301e'; g.ellipse(fx, fy + 6, 3, 2.4, 0, 0, 7); g.fill(); } else { g.moveTo(fx - 3.5, fy + 6); g.quadraticCurveTo(fx, fy + (mad ? 3.5 : 8), fx + 3.5, fy + 6); g.stroke(); }
  // 볼 터치
  g.fillStyle = 'rgba(255,140,120,.45)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(fx + sd * 8, fy + 4, 2.2, 1.3, 0, 0, 7); g.fill(); }
  // 머리 꽃
  const fc = mad ? '#ff4a4a' : '#ff8ac0', fl = x + b.w / 2, ft = y + 2 + bob + sq;
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + Math.sin(t * .05) * .1; g.fillStyle = fc; g.beginPath(); g.ellipse(fl + Math.cos(a) * 3.2, ft - 1 + Math.sin(a) * 2, 2.6, 1.8, a, 0, 7); g.fill(); }
  g.fillStyle = '#ffe066'; g.beginPath(); g.arc(fl, ft - 1, 1.6, 0, 7); g.fill();
  g.restore();
  // 모래 둔덕 (숨어 있을 때)
  if (b.under > 0) {
    const k = Math.min(1, b.sink || 0), wob = b.under <= 34 ? Math.sin(b.under * 1.3) * 1.5 : 0;
    g.fillStyle = '#c89a56'; g.beginPath(); g.ellipse(cx(b) + wob, gy, 15 * k + 4, 5 * k + 1.5, 0, Math.PI, 7); g.fill();
    g.fillStyle = '#f2cf84'; g.beginPath(); g.ellipse(cx(b) + wob - 2, gy - .5, 11 * k + 2, 3.6 * k + 1, 0, Math.PI, 7); g.fill();
    if (b.under <= 34) { g.fillStyle = '#3e9a4a'; for (const sd of [-1, 0, 1]) { g.beginPath(); g.moveTo(cx(b) + sd * 6 - 1.5, gy - 3); g.lineTo(cx(b) + sd * 6, gy - 3 - (34 - b.under) * .12); g.lineTo(cx(b) + sd * 6 + 1.5, gy - 3); g.fill(); } }
  }
}
// 마그마 골렘: 둥근 현무암 몸에 용암 금, 빛나는 눈, 큰 주먹 둘. 화나면 금이 노랗게 달아오르고 머리에서 불꽃
function drawMagmaBossVec(b) {
  const x = b.x, y = b.y, f = b.face, t = b.t, mad = b.phase === 2;
  g.save(); if (b.dead) g.translate(rnd(-2, 2), rnd(-2, 2));
  const bob = b.on ? Math.sin(t * .1) * .8 : 0, sq = b.tele > 0 ? Math.sin(b.tele * .8) * 1.2 : 0;
  const glow = mad ? '#ffd04a' : '#ff7a2a', glow2 = mad ? '#fff2a8' : '#ffb84a';
  g.lineCap = 'round'; g.lineJoin = 'round';
  const fist = sd => {
    const front = sd === f, up = b.tele > 0 && front ? 14 : 0;
    const hx = x + b.w / 2 + sd * (b.w / 2 + 3), hy = y + 27 + bob - up + (front ? 0 : 1);
    g.fillStyle = '#2a2024'; g.beginPath(); g.arc(hx, hy, 6.5, 0, 7); g.fill();
    g.fillStyle = '#5a4c50'; g.beginPath(); g.arc(hx - 1, hy - 1, 5, 0, 7); g.fill();
    g.strokeStyle = glow; g.lineWidth = .8; g.beginPath(); g.moveTo(hx - 3, hy + 1); g.lineTo(hx, hy + 3); g.lineTo(hx + 3, hy + 1); g.stroke();
    if (up) { g.fillStyle = '#ff6a3a'; g.beginPath(); g.arc(hx, hy - 8, 5, 0, 7); g.fill(); g.fillStyle = '#ffd04a'; g.beginPath(); g.arc(hx - 1, hy - 9, 2.6, 0, 7); g.fill(); }
  };
  fist(-f);
  g.fillStyle = '#2a2024'; for (const sd of [-1, 1]) { rrect(g, x + b.w / 2 + sd * 9 - 5, y + b.h - 7, 10, 7, 3); g.fill(); }
  const bx = x + 1, by = y + 6 + bob + sq, bw = b.w - 2, bh = b.h - 10 - bob - sq;
  g.fillStyle = '#2a2024'; rrect(g, bx, by, bw, bh, 12); g.fill();
  g.fillStyle = '#4a3c40'; rrect(g, bx + 1.5, by + 1, bw - 3, bh - 3, 11); g.fill();
  g.fillStyle = '#6a5a5e'; g.beginPath(); g.ellipse(bx + bw * .3, by + bh * .22, bw * .2, bh * .12, -.4, 0, 7); g.fill();
  g.strokeStyle = glow; g.lineWidth = mad ? 1.6 : 1.1;
  for (const c of [[.16, .55, .3, .7, .24, .9], [.8, .5, .7, .68, .82, .86], [.5, .8, .44, .95, .56, 1]]) { g.beginPath(); g.moveTo(bx + bw * c[0], by + bh * c[1]); g.lineTo(bx + bw * c[2], by + bh * c[3]); g.lineTo(bx + bw * c[4], by + bh * c[5]); g.stroke(); }
  const fx = x + b.w / 2 + f * 3, fy = by + 12;
  for (const sd of [-1, 1]) {
    g.fillStyle = '#1a1214'; g.beginPath(); g.ellipse(fx + sd * 5, fy, 3.4, 2.6, 0, 0, 7); g.fill();
    g.fillStyle = glow2; g.beginPath(); g.ellipse(fx + sd * 5 + f * .6, fy + .3, 2, 1.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#1a1214'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(fx + sd * 8.5, fy - (mad ? 5 : 3.8)); g.lineTo(fx + sd * 2, fy - (mad ? 2.6 : 3.9)); g.stroke();
  }
  if (b.tele > 0 || !b.on) { g.fillStyle = '#1a1214'; g.beginPath(); g.ellipse(fx, fy + 8, 4.5, 2.8, 0, 0, 7); g.fill(); g.fillStyle = glow; g.beginPath(); g.ellipse(fx, fy + 8.6, 3, 1.6, 0, 0, 7); g.fill(); }
  else { g.fillStyle = glow; g.fillRect(fx - 4, fy + 7, 8, 1.4); }
  if (mad) for (let i = 0; i < 3; i++) { const hx = bx + bw * (.3 + i * .2), h = 6 + Math.sin(t * .3 + i * 2) * 2; g.fillStyle = i % 2 ? '#ffd04a' : '#ff6a3a'; g.beginPath(); g.moveTo(hx - 3, by + 2); g.quadraticCurveTo(hx - 2, by - h * .5, hx, by - h); g.quadraticCurveTo(hx + 2, by - h * .5, hx + 3, by + 2); g.fill(); }
  fist(f);
  g.restore();
}
// 버섯 왕: 보라 갓에 노란 점, 갓 위 작은 금관, 크림색 몸통 얼굴
function drawShroomBossVec(b) {
  const x = b.x, y = b.y, f = b.face, t = b.t, mad = b.phase === 2;
  g.save(); if (b.dead) g.translate(rnd(-2, 2), rnd(-2, 2));
  const sq = (b.land || 0) / 12 * 3 + (b.tele > 0 ? Math.sin(b.tele * .7) * 1.2 : 0), cx0 = x + b.w / 2;
  g.fillStyle = '#c8b090'; rrect(g, x + 7, y + 20 + sq, b.w - 14, b.h - 20 - sq, 8); g.fill();
  g.fillStyle = '#f4e8d0'; rrect(g, x + 8, y + 20 + sq, b.w - 16, b.h - 22 - sq, 7); g.fill();
  g.fillStyle = '#8a6a50'; for (const sd of [-1, 1]) { rrect(g, cx0 + sd * 7 - 5, y + b.h - 5, 10, 5, 2.5); g.fill(); }
  const fx = cx0 + f * 2, fy = y + 30 + sq * .6;
  g.fillStyle = '#2a1a2a'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(fx + sd * 4.2, fy, 1.7, 2.5, 0, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(fx + sd * 4.2 + .5, fy - 1, .7, 0, 7); g.fill(); }
  g.strokeStyle = '#2a1a2a'; g.lineWidth = 1.2; g.lineCap = 'round';
  if (mad) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(fx + sd * 7, fy - 4.5); g.lineTo(fx + sd * 2, fy - 3); g.stroke(); }
  g.beginPath(); if (b.tele > 0) { g.fillStyle = '#2a1a2a'; g.ellipse(fx, fy + 5, 2.4, 2, 0, 0, 7); g.fill(); } else { g.moveTo(fx - 3, fy + 4.5); g.quadraticCurveTo(fx, fy + (mad ? 3 : 6.5), fx + 3, fy + 4.5); g.stroke(); }
  g.fillStyle = 'rgba(255,140,170,.5)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(fx + sd * 7.5, fy + 3, 2, 1.2, 0, 0, 7); g.fill(); }
  const cw = 25 + sq * 1.2, ch = 15 - sq, cy0 = y + 22 + sq;
  g.fillStyle = mad ? '#6a2a9a' : '#5a3a8a'; g.beginPath(); g.ellipse(cx0, cy0, cw, ch, 0, Math.PI, 7); g.fill();
  g.fillStyle = mad ? '#a04ad8' : '#8a5ac8'; g.beginPath(); g.ellipse(cx0, cy0 - 1, cw - 1.5, ch - 1.5, 0, Math.PI, 7); g.fill();
  g.fillStyle = '#4a2a6a'; g.fillRect(cx0 - cw + 1, cy0 - 1, cw * 2 - 2, 2);
  g.fillStyle = '#ffe066'; for (const [dx, dy, r] of [[-14, -5, 3.4], [-4, -11, 2.8], [8, -8, 3.6], [17, -3, 2.4], [-19, -1, 2]]) { g.beginPath(); g.arc(cx0 + dx, cy0 + dy * ch / 15, r, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx0 - 9, cy0 - ch * .7, 4, 1.6, -.4, 0, 7); g.fill();
  const ky = cy0 - ch - 4; g.fillStyle = '#ffcc33'; g.beginPath(); g.moveTo(cx0 - 6, ky + 5); g.lineTo(cx0 - 6, ky); g.lineTo(cx0 - 3, ky + 2.5); g.lineTo(cx0, ky - 1); g.lineTo(cx0 + 3, ky + 2.5); g.lineTo(cx0 + 6, ky); g.lineTo(cx0 + 6, ky + 5); g.fill();
  g.fillStyle = '#ff4a6a'; g.beginPath(); g.arc(cx0, ky + 3, 1.2, 0, 7); g.fill();
  g.restore();
}
// 천둥 구름: 회색 먹구름에 화난 눈, 번개 칠 땐 몸이 번쩍. 지쳐 내려오면 눈이 빙글빙글
function drawThunderBossVec(b) {
  const x = b.x, y = b.y, t = b.t, f = b.face, mad = b.phase === 2, rest = b.rest > 0, fl = b.tele > 0 && b.tele % 8 < 4;
  g.save(); if (b.dead) g.translate(rnd(-2, 2), rnd(-2, 2));
  const body = rest ? '#8a90a8' : mad ? '#3e4462' : '#5a6488', hi = fl ? '#fff6c0' : rest ? '#b4bacc' : mad ? '#626a90' : '#8a94b8';
  const puffs = [[6, 15, 8], [15, 9, 10], [27, 8, 10], [35, 14, 7], [20, 17, 10]];
  g.fillStyle = body; for (const [dx, dy, r] of puffs) { g.beginPath(); g.arc(x + dx, y + dy + Math.sin(t * .1 + dx) * .6, r, 0, 7); g.fill(); }
  g.fillStyle = hi; for (const [dx, dy, r] of puffs) { g.beginPath(); g.arc(x + dx - r * .25, y + dy - r * .3 + Math.sin(t * .1 + dx) * .6, r * .55, 0, 7); g.fill(); }
  const fx = x + b.w / 2 + f * 3, fy = y + 14;
  if (rest) { g.strokeStyle = '#2a2e44'; g.lineWidth = 1; for (const sd of [-1, 1]) { g.beginPath(); for (let a = 0; a < 9; a += .5) { const r = a * .35; g.lineTo(fx + sd * 5 + Math.cos(a + t * .2) * r, fy + Math.sin(a + t * .2) * r); } g.stroke(); }
    g.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = t * .08 + i * 2.1; star5Path(g, x + b.w / 2 + Math.cos(a) * 14, y - 2 + Math.sin(a) * 3, 2.2); g.fill(); } }
  else {
    g.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(fx + sd * 5, fy, 3, 2.6, 0, 0, 7); g.fill(); }
    g.fillStyle = '#1a1e2e'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(fx + sd * 5 + f, fy + .4, 1.5, 0, 7); g.fill(); }
    g.strokeStyle = '#1a1e2e'; g.lineWidth = 1.6; g.lineCap = 'round'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(fx + sd * 9, fy - 4.5); g.lineTo(fx + sd * 2, fy - (mad ? 2 : 3)); g.stroke(); }
    g.fillStyle = '#1a1e2e'; g.beginPath(); g.ellipse(fx, fy + 6, b.tele > 0 ? 3.4 : 2.6, b.tele > 0 ? 2.4 : 1, 0, 0, 7); g.fill();
  }
  if (!rest && (b.tele > 0 || mad)) { g.fillStyle = '#ffe066'; for (const dx of mad ? [10, 30] : [20]) { const bx = x + dx, by = y + 24; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - 3, by + 6); g.lineTo(bx, by + 6); g.lineTo(bx - 2, by + 12); g.lineTo(bx + 4, by + 4); g.lineTo(bx + 1, by + 4); g.lineTo(bx + 3, by); g.fill(); } }
  g.restore();
}
// 유령 마법사: 보라 망토 끝이 하늘하늘, 별 박힌 고깔모자, 빛나는 눈, 지팡이 보석. 사라질 땐 투명해진다
function drawGhostBossVec(b) {
  const x = b.x, y = b.y, t = b.t, f = b.face, mad = b.phase === 2;
  g.save(); g.globalAlpha *= Math.max(.08, 1 - (b.fade || 0)); if (b.dead) g.translate(rnd(-2, 2), rnd(-2, 2));
  const cx0 = x + b.w / 2;
  g.fillStyle = mad ? '#4a2a7a' : '#5a3a8a'; g.beginPath(); g.moveTo(cx0 - 10, y + 12); g.quadraticCurveTo(cx0 - 15, y + 28, cx0 - 13, y + b.h);
  for (let i = 0; i <= 5; i++) { const xx = cx0 - 13 + i * 5.2; g.lineTo(xx, y + b.h - (i % 2 ? 0 : 4) + Math.sin(t * .2 + i) * 1.5); }
  g.quadraticCurveTo(cx0 + 15, y + 28, cx0 + 10, y + 12); g.fill();
  g.fillStyle = mad ? '#6a3aa8' : '#7a52b0'; g.beginPath(); g.moveTo(cx0 - 6, y + 14); g.quadraticCurveTo(cx0 - 9, y + 28, cx0 - 6, y + b.h - 4); g.lineTo(cx0 - 2, y + b.h - 6); g.quadraticCurveTo(cx0 - 4, y + 26, cx0 - 2, y + 14); g.fill();
  g.fillStyle = '#e8e0ff'; g.beginPath(); g.arc(cx0, y + 13, 8.5, 0, 7); g.fill();
  g.fillStyle = '#1a1030'; g.beginPath(); g.ellipse(cx0 + f * 1.5, y + 14, 6.5, 6, 0, 0, 7); g.fill();
  g.fillStyle = mad ? '#ff6a8a' : '#8affd8'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx0 + f * 1.5 + sd * 2.6, y + 13.5, 1.3, 2, 0, 0, 7); g.fill(); }
  g.fillStyle = mad ? '#3a1a6a' : '#4a2a7a'; g.beginPath(); g.moveTo(cx0 - 11, y + 7); g.lineTo(cx0 + 11, y + 7); g.lineTo(cx0 + f * 7 + 3, y - 12); g.lineTo(cx0 + f * 10, y - 9); g.lineTo(cx0 + f * 5 - 2, y - 13); g.closePath(); g.fill();
  g.fillStyle = '#ffe066'; star5Path(g, cx0 - 2, y, 2.2); g.fill(); star5Path(g, cx0 + 4, y - 5, 1.4); g.fill();
  g.fillStyle = '#e8e0ff'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(cx0 + sd * 12, y + 22 + Math.sin(t * .1 + sd) * 1.5, 2.6, 0, 7); g.fill(); }
  const wx = cx0 + f * 13, wy = y + 21; g.strokeStyle = '#8a6a4a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(wx, wy + 10); g.lineTo(wx + f * 2, wy - 8); g.stroke();
  g.fillStyle = b.tele > 0 && b.tele % 6 < 3 ? '#ffffff' : '#c8a8ff'; g.beginPath(); g.arc(wx + f * 2, wy - 10, 2.8, 0, 7); g.fill();
  g.restore();
}
// 수정 골렘: 짙은 남색 바위 몸, 등과 어깨에 하늘색·보라 수정, 빛나는 두 눈. 굴러올 땐 수정 박힌 공이 된다
function drawCrystalBossVec(b) {
  const x = b.x, y = b.y, t = b.t, f = b.face, mad = b.phase === 2, cx0 = x + b.w / 2;
  const glow = mad ? '#e0a8ff' : '#8af4ff', glow2 = mad ? '#f4e0ff' : '#e0fcff', cA = mad ? '#b07aff' : '#4ac8f0', cB = mad ? '#e8c8ff' : '#c8f4ff';
  g.save(); if (b.dead) g.translate(rnd(-2, 2), rnd(-2, 2));
  if (b.shk) g.translate(rnd(-1, 1), 0);
  g.lineJoin = 'round';
  const gem = (gx, gy, h, w, a, c1, c2) => { g.save(); g.translate(gx, gy); g.rotate(a); g.fillStyle = c1; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .72); g.lineTo(0, -h); g.lineTo(w, -h * .72); g.lineTo(w, 0); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .72); g.lineTo(0, -h); g.lineTo(-w * .1, 0); g.fill(); g.restore(); };
  if (b.act && b.act.id === 'roll' && (b.keepVx || b.shk)) {   // 몸을 만 공
    const R = 19, by = y + b.h - R;
    g.save(); g.translate(cx0, by); g.rotate(b.spinA || 0);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; gem(Math.cos(a) * (R - 3), Math.sin(a) * (R - 3), 12, 3.4, a + Math.PI / 2, i % 2 ? cA : '#8a5ad8', cB); }
    g.fillStyle = '#2a3058'; g.beginPath(); g.arc(0, 0, R - 2, 0, 7); g.fill();
    g.fillStyle = '#5a6698'; g.beginPath(); g.arc(-3, -3, R - 6, 0, 7); g.fill();
    g.strokeStyle = glow; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-8, 2); g.lineTo(-2, 6); g.lineTo(4, 1); g.lineTo(9, 5); g.stroke();
    g.restore(); g.restore(); return;
  }
  const bob = b.on ? Math.sin(t * .1) * .8 : 0, up = b.tele > 0 ? 6 : 0;
  const shine = b.tele > 0 && b.tele % 6 < 3;
  // 등 수정 (몸 뒤)
  gem(cx0 - f * 6, y + 12 + bob, 30, 5.5, -f * .3, cA, shine ? '#ffffff' : cB);
  gem(cx0 - f * 15, y + 16 + bob, 22, 4.2, -f * .75, '#8a5ad8', '#d8b8ff');
  gem(cx0 + f * 5, y + 11 + bob, 20, 4, f * .25, cA, cB);
  // 다리
  g.fillStyle = '#2a3058'; for (const sd of [-1, 1]) { rrect(g, cx0 + sd * 9 - 5, y + b.h - 8, 10, 8, 3); g.fill(); }
  const arm = (sd, front) => { const hx = cx0 + sd * (b.w / 2 + 2), hy = y + 26 + bob - (front ? up : 0);
    g.fillStyle = '#2a3058'; g.beginPath(); g.arc(hx, hy, 7, 0, 7); g.fill(); g.fillStyle = '#6a76ac'; g.beginPath(); g.arc(hx - 1, hy - 1, 5.2, 0, 7); g.fill();
    gem(hx, hy - 4, 9, 2.6, sd * .5, cA, cB); };
  arm(-f, false);
  // 몸
  const bx = x + 2, byy = y + 8 + bob, bw = b.w - 4, bh = b.h - 14 - bob;
  g.fillStyle = '#2a3058'; rrect(g, bx, byy, bw, bh, 12); g.fill();
  g.fillStyle = '#5a6698'; rrect(g, bx + 1.5, byy + 1, bw - 3, bh - 3, 11); g.fill();
  g.fillStyle = '#8a96c8'; g.beginPath(); g.ellipse(bx + bw * .32, byy + bh * .22, bw * .2, bh * .12, -.4, 0, 7); g.fill();
  // 가슴 수정 (빛)
  const gx = cx0 + f * 2, gy = byy + bh * .62;
  g.fillStyle = glow; g.globalAlpha = .35 + (shine ? .4 : 0); g.beginPath(); g.arc(gx, gy, 7, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillStyle = cA; g.beginPath(); g.moveTo(gx, gy - 5); g.lineTo(gx + 4, gy); g.lineTo(gx, gy + 5); g.lineTo(gx - 4, gy); g.fill();
  g.fillStyle = glow2; g.beginPath(); g.moveTo(gx, gy - 5); g.lineTo(gx - 4, gy); g.lineTo(gx, gy); g.fill();
  // 눈
  const ex = cx0 + f * 4, ey = byy + 9;
  for (const sd of [-1, 1]) {
    g.fillStyle = '#0a0c1a'; g.beginPath(); g.ellipse(ex + sd * 5, ey, 3.4, 2.8, 0, 0, 7); g.fill();
    g.fillStyle = b.dizzy > 0 ? '#ffe066' : glow2; g.beginPath(); g.ellipse(ex + sd * 5 + f * .6, ey + .3, 2, 1.6, 0, 0, 7); g.fill();
  }
  if (mad) { g.strokeStyle = '#0a0c1a'; g.lineWidth = 1.4; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(ex + sd * 8, ey - 5); g.lineTo(ex + sd * 2, ey - 3); g.stroke(); } }
  arm(f, true);
  g.restore();
}
// 어둠 기사: 짙은 갑옷, 금빛 왕관 투구, 붉은 눈 틈, 붉은 망토, 은빛 검. 돌진 전엔 자세를 낮추고 칼날이 반짝
function drawKnightBossVec(b) {
  const x = b.x, y = b.y, t = b.t, f = b.face, mad = b.phase === 2, prep = b.prep > 0, dash = b.dashT > 0;
  g.save(); if (b.dead) g.translate(rnd(-2, 2), rnd(-2, 2));
  const cx0 = x + b.w / 2, low = prep ? 4 : 0, lean = dash ? f * 3 : prep ? -f * 2 : 0;
  g.fillStyle = mad ? '#c8203a' : '#9a1a2e'; g.beginPath(); g.moveTo(cx0 - f * 4 + lean, y + 12 + low); g.quadraticCurveTo(cx0 - f * 18, y + 26, cx0 - f * (16 + (dash ? 8 : Math.sin(t * .1) * 2)), y + b.h - 2); g.lineTo(cx0 - f * 2, y + b.h - 6); g.fill();
  g.fillStyle = '#2a2a3e'; for (const sd of [-1, 1]) { rrect(g, cx0 + sd * 6 - 4 + lean * .3, y + b.h - 12, 8, 12, 2); g.fill(); }
  g.fillStyle = '#3a3a56'; rrect(g, cx0 - 11 + lean, y + 15 + low, 22, 20, 6); g.fill();
  g.fillStyle = '#5a5a7e'; rrect(g, cx0 - 9 + lean, y + 16 + low, 9, 17, 4); g.fill();
  g.fillStyle = '#ffcc33'; g.fillRect(cx0 - 11 + lean, y + 30 + low, 22, 2.2);
  const hx = cx0 + lean + f * 1.5, hy = y + 9 + low;
  g.fillStyle = '#3a3a56'; g.beginPath(); g.arc(hx, hy, 9, 0, 7); g.fill();
  g.fillStyle = '#5a5a7e'; g.beginPath(); g.arc(hx - 2.5, hy - 2.5, 5, 0, 7); g.fill();
  g.fillStyle = '#0e0e18'; g.fillRect(hx - 7 + f * 1.5, hy - 1, 12, 3.2);
  g.fillStyle = mad ? '#ff3a4a' : '#ff6a5a'; for (const sd of [-1, 1]) g.fillRect(hx + f * 1.5 + sd * 3 - 1.5, hy, 3, 1.4);
  g.fillStyle = '#ffcc33'; g.beginPath(); g.moveTo(hx - 7, hy - 6); g.lineTo(hx - 7, hy - 12); g.lineTo(hx - 3.5, hy - 8.5); g.lineTo(hx, hy - 13); g.lineTo(hx + 3.5, hy - 8.5); g.lineTo(hx + 7, hy - 12); g.lineTo(hx + 7, hy - 6); g.fill();
  const ax = cx0 + f * 11 + lean, ay = y + 24 + low, ang = dash ? 0 : prep ? -.9 : b.tele > 0 ? -1.4 : -.35, L = 22;
  const ex = ax + f * Math.cos(ang) * L, ey = ay + Math.sin(ang) * L;
  g.strokeStyle = '#e8eefc'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke();
  g.strokeStyle = '#9aa8c8'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax + f * 2, ay); g.lineTo(ex, ey); g.stroke();
  g.strokeStyle = '#ffcc33'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax - Math.sin(ang) * 4 * f, ay - Math.cos(ang) * 4 * -1); g.lineTo(ax + Math.sin(ang) * 4 * f, ay + Math.cos(ang) * 4 * -1); g.stroke();
  g.fillStyle = '#3a3a56'; g.beginPath(); g.arc(ax, ay, 3.2, 0, 7); g.fill();
  if (prep && b.prep % 6 < 3) { g.fillStyle = '#ffffff'; star5Path(g, ex, ey, 3); g.fill(); }
  g.restore();
}
function drawBossVec(b) {
  if (b.dead && b.deadT > 100) return;
  if (world1(g, b, Loop.frame)) return;
  if (SEA_DRAW[b.k]) return SEA_DRAW[b.k](g, b, Loop.frame, W);
  if (b.k === 'snow') return drawSnowBossVec(b);
  if (b.k === 'cactus') return drawCactusBossVec(b);
  if (b.k === 'magma') return drawMagmaBossVec(b);
  if (b.k === 'shroom') return drawShroomBossVec(b);
  if (b.k === 'thunder') return drawThunderBossVec(b);
  if (b.k === 'ghost') return drawGhostBossVec(b);
  if (b.k === 'knight') return drawKnightBossVec(b);
  if (b.k === 'crystal') return drawCrystalBossVec(b);
  const x = b.x, y = b.y, f = b.face;
  g.save(); if (b.flash % 2) g.globalAlpha = .55;
  if (b.dead) { g.translate(rnd(-2, 2), rnd(-2, 2)); }
  // 받침 기둥
  g.fillStyle = '#7a4f2a'; g.fillRect(x + 14, y + 30, 6, 14); g.fillRect(x + 6, y + 40, 22, 4);
  // 몸통 (짚 허수아비)
  g.fillStyle = '#e6c46a'; g.beginPath(); g.ellipse(x + 17, y + 22, 15, 13, 0, 0, 7); g.fill();
  g.strokeStyle = '#c9a24a'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x + 6 + i * 5, y + 12); g.lineTo(x + 4 + i * 5, y + 33); g.stroke(); }
  // 배 대포
  const hot = b.tele > 0 ? (b.tele % 6 < 3 ? '#ff5a3c' : '#ffcc33') : '#5a6470';
  g.fillStyle = '#3a4048'; g.beginPath(); g.arc(x + 17 + f * 6, y + 24, 7, 0, 7); g.fill();
  g.fillStyle = hot; g.beginPath(); g.arc(x + 17 + f * 10, y + 24, 4.5, 0, 7); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(x + 17 + f * 11, y + 24, 2.5, 0, 7); g.fill();
  // 머리 (호박 자루)
  g.fillStyle = '#d98a3a'; g.beginPath(); g.ellipse(x + 17, y + 6, 10, 8, 0, 0, 7); g.fill();
  g.fillStyle = '#4a7a2a'; g.fillRect(x + 16, y - 4, 3, 4);
  g.fillStyle = '#2a1a10'; g.beginPath(); g.moveTo(x + 12 + f * 2, y + 3); g.lineTo(x + 15 + f * 2, y + 6); g.lineTo(x + 11 + f * 2, y + 6); g.fill();
  g.beginPath(); g.moveTo(x + 22 + f * 2, y + 3); g.lineTo(x + 24 + f * 2, y + 6); g.lineTo(x + 20 + f * 2, y + 6); g.fill();
  g.fillRect(x + 13 + f * 2, y + 9, 9, 1.6);
  g.restore();
}
// 글자는 저해상도 버퍼가 아니라 최종 화면에 선명하게 그린다 (월드 좌표 → 화면 좌표로 바꿔 대기열에 넣음)
const TQ = [];
function txt(s, x, y, size, col = '#fff', al = 'center', plain = false) {
  if (g === GL) { const m = GL.getTransform(); TQ.push({ s, x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, size, col, al, plain, a: GL.globalAlpha }); return; }
  drawText({ s, x, y, size, col, al, plain, a: g.globalAlpha });
}
function drawText(o) {
  const a0 = g.globalAlpha; g.globalAlpha = o.a;
  g.font = `${o.size}px Jua, sans-serif`; g.textAlign = o.al; g.textBaseline = 'middle';
  if (!o.plain) { g.lineWidth = Math.max(2, o.size / 4.5); g.lineJoin = 'round'; g.strokeStyle = 'rgba(12,28,40,.9)'; g.strokeText(o.s, o.x, o.y); }
  g.fillStyle = o.col; g.fillText(o.s, o.x, o.y); g.globalAlpha = a0;
}
const fmt = f => { const s = f / 60; return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${Math.floor(s * 10 % 10)}`; };
function drawHUD() {
  const p = P, vw = view.vw, t = Loop.frame; if (W.boss && W.boss.intro > 0) { FUN.boss.hud(g, txt, rrect, vw, view.vh); return; }
  const xw = (p.maxHp - 100) * .8;   // 최대 체력이 늘면 막대도 길어진다
  // 체력 바
  g.fillStyle = 'rgba(10,22,34,.72)'; rrect(g, 6, 6, 128 + xw, 30, 8); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = 'rgba(0,0,0,.45)'; rrect(g, 12, 11, 116 + xw, 9, 4.5); g.fill();
  const hp = Math.max(0, p.hp / p.maxHp), low = p.hp <= 30;
  const hg = g.createLinearGradient(0, 11, 0, 20); hg.addColorStop(0, low && t % 20 < 10 ? '#ffb0b8' : '#ff8fa0'); hg.addColorStop(1, low ? '#e8203a' : '#e8485e');
  g.fillStyle = hg; rrect(g, 12, 11, Math.max(4, (116 + xw) * hp), 9, 4.5); g.fill();
  g.fillStyle = 'rgba(255,255,255,.45)'; rrect(g, 14, 12, Math.max(2, (112 + xw) * hp), 2.5, 1.5); g.fill();
  // 능력 배지
  const ab = p.ability ? ABILITY[p.ability] : null;
  if (ab && RETRO && abArt(g, p.ability, 19, 28, false, { free: true, soft: true, px: .6 })) { /* 그림 아이콘 */ } else {
  g.fillStyle = ab ? ab.cap : (full() ? '#ffb0b8' : '#7fe0c3'); g.beginPath(); g.arc(19, 28.5, 5, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke();
  if (ab) { g.fillStyle = ab.trim; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 1.2 : 2.6; g.lineTo(19 + Math.cos(a) * rr, 28.5 + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  }
  txt(ab ? ab.name : (full() ? `머금기 ×${Math.min(5, P.mouth.length)}` : '노멀'), 28, 28.5, 9, full() ? STAR_LV[Math.min(5, P.mouth.length)].col : '#ffffff', 'left');
  // 크리스탈
  const sv = Save.stage(W.stage.id);
  for (let i = 0; i < W.stage.crystals; i++) {
    const got = W.crystals.has(i) || sv.crystals.includes(i), x = 125 - (W.stage.crystals - 1 - i) * 9.5, y = 28.5;
    if (RETRO && art(g, 'diamond.i14', x, y, got ? { free: true, soft: true, px: .66 } : { free: true, soft: true, px: .62, hz: ['#56657e', .88] })) continue;
    if (got) { g.fillStyle = 'rgba(143,240,255,.3)'; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); }
    g.fillStyle = got ? '#8ff0ff' : 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 3.5, y); g.lineTo(x, y + 5); g.lineTo(x - 3.5, y); g.fill();
    if (got) { g.fillStyle = '#fff'; g.fillRect(x - 1, y - 2.5, 1, 2.5); }
  }
  // 스테이지 이름 + 시간
  g.font = '10px Jua, sans-serif'; const label = W.rush ? `보스 이어하기  ${Math.min(9, W.rush.i + 1)}/9` : `${W.stage.id}  ${W.stage.name}`, goal = !W.rush && beaten() ? GOAL[W.stage.id] * 60 : 0, lw = g.measureText(label).width + 22;
  const ly = vw < 430 ? 34 : 0;   // 좁은(세로) 화면에서는 위 버튼과 겹치지 않게 한 줄 아래로
  g.fillStyle = 'rgba(10,22,34,.62)'; rrect(g, vw / 2 - lw / 2, 6 + ly, lw, 28, 8); g.fill();
  txt(label, vw / 2, 14.5 + ly, 10, '#ffffff'); txt(goal ? `${fmt(W.time)} / 목표 ${fmt(goal)}` : fmt(W.time), vw / 2, 26.5 + ly, 8.5, goal ? W.time <= goal ? '#ffe98a' : '#ffb0a0' : '#cfefff');
  // 싸움터·열쇠 안내
  const lk = W.locks && W.locks.find(l => !l.open && l.x - P.x > -40 && l.x - P.x < 800), info = W.fight ? `남은 싸움 ${W.fight.waves.length - W.fight.wave}` : lk ? `열쇠 ${W.keys} / 3` : '';
  if (info) { g.fillStyle = 'rgba(10,22,34,.72)'; rrect(g, 6, 60, 72, 16, 7); g.fill(); txt(info, 42, 68.5, 10, '#ffe066'); }
  FUN.hud(g, txt, rrect, 39, vw); if (scene !== 'clear') { FUN.combo(g, txt, rrect, vw, 62 + ly); FUN.boss.hud(g, txt, rrect, vw, view.vh); }
  // 보스 체력
  if (W.boss && !(W.boss.intro > 0)) {
    const b = W.boss, bw = Math.min(220, vw - 60), bx = vw / 2 - bw / 2, by = view.vh - 18;
    g.fillStyle = 'rgba(10,22,34,.78)'; rrect(g, bx - 6, by - 14, bw + 12, 25, 8); g.fill(); g.strokeStyle = 'rgba(255,224,102,.6)'; g.lineWidth = 1; g.stroke();
    txt(b.name, vw / 2, by - 6, 9, '#ffe066');
    g.fillStyle = 'rgba(0,0,0,.5)'; rrect(g, bx, by, bw, 6, 3); g.fill();
    const bg = g.createLinearGradient(0, by, 0, by + 6); bg.addColorStop(0, '#ffd27a'); bg.addColorStop(1, '#ff7a2a');
    const dx = FUN.boss.bar(g, rrect, bx, by, bw); g.fillStyle = bg; rrect(g, bx + dx, by, Math.max(3, bw * b.hp / b.max), 6, 3); g.fill();
  }
}

/* =========================================================
   G. pixelcore 그리기 도우미 — 도트 그림은 G-버퍼(batch)에 찍어 빛을 받게 하고, 이펙트는 fx + 실제 광원으로
   ========================================================= */
const COLN = new Map();
const hslN = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return (f(0) << 16) | (f(8) << 8) | f(4); };
/** CSS 색 문자열 → [0xRRGGBB, 알파] */
function colN(s) {
  if (typeof s === 'number') return [s, 1];
  let v = COLN.get(s); if (v) return v;
  if (COLN.size > 4000) COLN.clear();
  let r = 255, g2 = 255, b = 255, a = 1, m;
  if (s[0] === '#') { if (s.length === 4) { r = parseInt(s[1] + s[1], 16); g2 = parseInt(s[2] + s[2], 16); b = parseInt(s[3] + s[3], 16); } else { r = parseInt(s.slice(1, 3), 16); g2 = parseInt(s.slice(3, 5), 16); b = parseInt(s.slice(5, 7), 16); } }
  else if ((m = /^rgba?\(([^)]+)\)/.exec(s))) { const q = m[1].split(',').map(Number); r = q[0]; g2 = q[1]; b = q[2]; if (q.length > 3) a = q[3]; }
  else if ((m = /^hsl\(([^)]+)\)/.exec(s))) { const q = m[1].split(',').map(parseFloat); const n = hslN(q[0], q[1] / 100, q[2] / 100); r = n >> 16; g2 = (n >> 8) & 255; b = n & 255; }
  v = [(r << 16) | (g2 << 8) | b, a]; COLN.set(s, v); return v;
}
const LINC = new Map();
/** 이번 프레임의 광원 하나 (색은 0xRRGGBB 또는 CSS 문자열) */
function lite(x, y, c, radius, intensity = 1, kind = 'point', gi = 1) {
  if (HDMODE) return glowHD(x, y, c, radius, intensity);
  const n = colN(c)[0]; let l = LINC.get(n); if (!l) { l = hexToLinear(n); LINC.set(n, l); }
  RR.addLight({ x, y, color: l, intensity, radius, kind, gi });
}
// 스프라이트(캔버스) → 같은 색 가로 줄 목록 [x, y, 길이, 색]
const RUNS = new WeakMap(), DYN = { n: 0, d: new Int32Array(8192 * 4) };
function scanRuns(px, w, h, out) {
  let n = 0; const d = out.d;
  for (let y = 0; y < h; y++) for (let x = 0; x < w;) {
    const i = (y * w + x) * 4; if (px[i + 3] < 110) { x++; continue; }
    const c = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2]; let len = 1;
    while (x + len < w) { const j = i + len * 4; if (px[j + 3] < 110 || ((px[j] << 16) | (px[j + 1] << 8) | px[j + 2]) !== c) break; len++; }
    if (n * 4 + 4 > d.length) break;
    d[n * 4] = x; d[n * 4 + 1] = y; d[n * 4 + 2] = len; d[n * 4 + 3] = c; n++; x += len;
  }
  out.n = n; out.w = w; out.h = h; return out;
}
function runsOf(cnv) {
  let r = RUNS.get(cnv);
  if (!r) { const im = cnv.getContext('2d').getImageData(0, 0, cnv.width, cnv.height); r = scanRuns(im.data, cnv.width, cnv.height, { n: 0, d: new Int32Array(cnv.width * cnv.height * 4) }); r.d = r.d.slice(0, r.n * 4); RUNS.set(cnv, r); }
  return r;
}
/** 줄 목록을 (dx, dy)에 찍는다. o: flip, sx, sy(늘이기), ax, ay(기준점), rot + py(회전과 그 축), white(번쩍) */
function blit(runs, dx, dy, o = {}) {
  const b = RR.batch, d = runs.d, sx = o.sx || 1, sy = o.sy || 1, ax = o.ax || 0, ay = o.ay || 0, f = o.flip ? -1 : 1, rot = o.rot || 0, py = o.py || 0;
  const cs = Math.cos(rot), sn = Math.sin(rot);
  for (let i = 0, n = runs.n * 4; i < n; i += 4) {
    const len = d[i + 2], c = o.white ? 0xffffff : d[i + 3], w = len * sx;
    const lx = f > 0 ? (d[i] - ax) * sx : (ax - d[i] - len) * sx, ly = (d[i + 1] - ay) * sy;
    if (!rot) b.rect(dx + lx, dy + ly, w, sy, c);
    else { const mx = lx + w / 2, my = ly + sy / 2 - py; b.rect(dx + mx * cs - my * sn - w / 2, dy + py + mx * sn + my * cs - sy / 2, w, sy, c, rot); }
  }
}
const mk = (z, emis = 0, shade = 'flat', mat = 0) => makeStyle({ z, occ: 0, emis, shade, outline: null, mat });
const S_ACT = mk(Z.ACTOR), S_HERO = mk(Z.HERO), S_HEROGLOW = mk(Z.HERO, 70), S_FLASH = mk(Z.ACTOR, 230), S_GLOW = mk(Z.ACTOR, 60), S_BRIGHT = mk(Z.ACTOR, 120),
  S_ROUND = mk(Z.ACTOR, 0, 'round'), S_BEVEL = mk(Z.ACTOR, 0, 'bevel'), S_ICE = mk(Z.ACTOR, 0, 'bevel', materialId({ gloss: 0.8, transl: 0.4 })), S_PROP = mk(Z.PROP);
// fx 묶음: 불투명(alpha) / 빛(add: 블룸까지 올라간다)
const FA = () => RR.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 }), FG = (gain = 1.5) => RR.fx.style({ blend: 'add', lit: false, gain, z: 0 });
const STARP = new Float32Array(20);
function star5(x, y, r, c, a = 1, rot = 0) {
  if (HDMODE) { G0.globalAlpha = a; G0.fillStyle = cssOf(c); star5Path(G0, x, y, r, rot); G0.fill(); G0.globalAlpha = 1; return; }
  const F = RR.fx;
  for (let i = 0; i < 10; i++) { const an = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; STARP[i * 2] = x + Math.cos(an) * rr; STARP[i * 2 + 1] = y + Math.sin(an) * rr; }
  for (let i = 0; i < 10; i++) { const j = (i + 1) % 10; F.tri(x, y, STARP[i * 2], STARP[i * 2 + 1], STARP[j * 2], STARP[j * 2 + 1], c, a); }
}
function arcF(x, y, rx, ry, a0, a1, w, c, a = 1) {
  const F = RR.fx, n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
  let px = x + Math.cos(a0) * rx, py = y + Math.sin(a0) * ry;
  for (let i = 1; i <= n; i++) { const an = a0 + (a1 - a0) * i / n, qx = x + Math.cos(an) * rx, qy = y + Math.sin(an) * ry; F.line(px, py, qx, qy, w, c, a); px = qx; py = qy; }
}

// 상황 도움말: 지금 무엇을 누르면 되는지 주인공 머리 위에 짧게 보여준다
function hintText() {
  const p = P, d = Save.data;
  if (!p || p.state === 'swallow' || scene !== 'play') return null;
  if (p.mouth && p.mouth.length) return p.mouth.some(a => a) ? '▼ 삼키면 능력 변신 · B 뱉기' : '▼ 삼키기 · B 뱉기';
  if ((d.swallowed || 0) < 2 && !p.ability && p.state === 'normal') {
    const e = W.enemies.find(e => !e.dead && Math.abs(cx(e) - cx(p)) < 72 && Math.abs(cy(e) - cy(p)) < 32);
    if (e) return e.d.ab ? `B 꾹: 빨아들여서 ${ABILITY[e.d.ab].name} 능력 얻기` : 'B: 펀치  ·  B 꾹: 빨아들이기';
  }
  if (p.ability && p.abilityT !== undefined && p.abilityT < 240) return `B: ${ABILITY[p.ability].name} 기술 · X: 버리기`;
  return null;
}
function drawHint() {
  const s = hintText(); if (!s) return;
  const x = Math.round(cx(P)), y = Math.round(P.y - 22 + Math.sin(Loop.frame * .12) * 1.5);
  txt(s, x, y, 7, '#fff6a0');
}
function drawSign(sg) { txt(sg.s, Math.round(sg.x) + 5, Math.round(sg.y - 7) + 7.5, 6.5, '#3a2208', 'left', true); }
function drawDoor(d) {
  const x = d.x, y = d.y, t = Loop.frame, F = RR.fx;
  FG(1.3);
  for (let i = 0; i < 4; i++) { const a = t * .05 + i * 1.6; F.pixel(x + 9 + Math.cos(a) * 5, y + 18 + Math.sin(a) * 6, 0xfff0b4, .9); }
  lite(x + 9, y + 2, 0xffe066, 46, .9 + Math.sin(t * .08) * .15, 'point');
  lite(x + 9, y + 22, 0x9a6aff, 30, .7, 'glow', .4);
  if (overlap(P, d)) txt('▲ 들어가기', x + 9, y - 10, 7, '#ffe066');
}
function drawKarbai(p, scale = 1) {
  if (HDMODE) return drawHeroHD(p, scale);
  composeKarbai(p);
  let sx = p.sqx, sy = p.sqy;
  if (p.mouth && p.mouth.length > 1) { const k = Math.min(5, p.mouth.length) - 1; sx *= 1 + k * .07; sy *= 1 + k * .04; }
  
  if (p.state === 'swallow') { const k = Math.sin(p.swT * .6) * .12; sx *= 1 + k; sy *= 1 - k; }
  const fx = Math.round(p.x + p.w / 2), fy = Math.round(p.y + p.h);
  const q8 = Math.PI / 4, rot = p.state === 'roll' ? p.face * Math.round((18 - p.rollT) * .35 / q8) * q8 : p.state === 'spin' ? p.face * (Math.floor((30 - p.spinT) / 2) % 8) * q8 : Math.round(flipRot(p) / q8) * q8;
  scanRuns(kc.getImageData(0, 0, 72, 64).data, 72, 64, DYN);
  const hot = p.candy > 0 || p.state === 'swallow' || p.state === 'burn' || p.state === 'dp';
  RR.batch.style(hot ? S_HEROGLOW : S_HERO);
  blit(DYN, fx, fy, { flip: p.face < 0, sx: Math.round(sx * 8) / 8 * scale, sy: Math.round(sy * 8) / 8 * scale, ax: 36, ay: 61, rot, py: -7 });
  if (p.state === 'guard' || p.state === 'roll') { FG(1.2); RR.fx.ring(fx, fy - 8, 11, 1, 0xa0e6ff, .9); lite(fx, fy - 8, 0xa0e6ff, 26, .6, 'glow', .3); }
  if (p.candy > 0) lite(fx, fy - 8, hslN(p.t * 12 % 360, .9, .7), 40, 1, 'point');
  if (p.state === 'swallow') lite(fx, fy - 8, 0xffffff, 44, 1.2, 'point');
}
function drawEnemy(e) {
  if (e.d.sea) { if (!(e.flash % 2)) drawEnemyHD(g, e, e.t, null); if (e.big && !e.kt) drawBigBar(e); return; }
  if (e.big && !e.kt) { FA(); RR.fx.ring(cx(e), cy(e), e.w / 2 + 2, 2, 0xffcc33, .8); drawBigBar(e); }
  const s = ESPR[e.k]; if (!s) { RR.fx.circle(cx(e), cy(e), e.w / 2, colN(e.d.col)[0], 1); return; }
  const bob = e.d.ai === 'walk' ? (Math.floor(e.t / 8) % 2) : 0;
  const x = Math.round(cx(e)), y = Math.round(e.y + e.h - s.height) - bob + (e.k === 'moth' || e.k === 'wingBird' ? 2 : 0);
  const glow = e.k === 'sparkBall' || e.k === 'fireBug' || e.k === 'beamEye';
  RR.batch.style(e.flash > 0 && e.flash % 2 ? S_FLASH : glow ? S_GLOW : S_ACT);
  blit(runsOf(s), x, y, { flip: e.face < 0, ax: s.width / 2, rot: e.rot || 0, py: s.height / 2 });
  if (e.k === 'sparkBall') lite(x, y + 5, 0xffe14d, 30, .8 + Math.sin(e.t * .3) * .2, 'point', .5);
  else if (e.k === 'fireBug') lite(x, y + 1, 0xff8a3a, 26, .8, 'point', .5);
  else if (e.k === 'beamEye') lite(x, y + 2, 0xc9a0ff, 24, .6, 'glow', .4);
  if (e.d.ab) { const b = RR.batch, A = ABILITY[e.d.ab], mx = Math.round(e.x + e.w), my = Math.round(e.y) - 4; b.style(S_BRIGHT); b.rect(mx, my, 4, 4, 0xffffff); b.rect(mx + 1, my + 1, 2, 2, colN(A.cap)[0]); }
}
function drawItem(it) {
  if (it.life > 0 && it.life < 90 && it.t % 6 < 3) return;
  const bob = it.phys ? 0 : Math.round(Math.sin(it.t * .1) * 1.5), x = Math.round(it.x), y = Math.round(it.y) + bob, b = RR.batch;
  const sp = { food: ISPR.food, tomato: ISPR.tomato, crystal: ISPR.crystal, candy: ISPR.candy, bit: ISPR.star }[it.kind];
  if (sp) {
    const shiny = it.kind === 'crystal' || it.kind === 'bit' || it.kind === 'candy';
    b.style(shiny ? S_GLOW : S_ACT); blit(runsOf(sp), x + 6 - Math.floor(sp.width / 2), y + 12 - sp.height);
    if (it.kind === 'crystal') { lite(x + 6, y + 6, 0x8ff0ff, 30, .8, 'point', .5); if (it.t % 40 < 8) { FG(1.6); RR.fx.star(x + 4.5, y + 1.5, 4, 0xffffff, 1); } }
    else if (it.kind === 'bit') lite(x + 6, y + 6, 0xffe066, 22, .6, 'point', .4);
    return;
  }
  if (it.kind === 'key') { b.style(S_GLOW); b.rect(x + 1, y + 2, 6, 6, 0xffcc33); b.rect(x + 3, y + 4, 2, 2, 0x2a1408); b.rect(x + 7, y + 4, 6, 2, 0xffcc33); b.rect(x + 9, y + 6, 1, 2, 0xffcc33); b.rect(x + 12, y + 6, 1, 3, 0xffcc33); lite(x + 6, y + 5, 0xffe066, 28, .8, 'point', .4); return; }
  if (it.kind === 'abStar') {
    if (it.pedestal) { b.style(S_PROP); b.rect(x - 2, Math.round(it.y) + 14, 16, 3, 0x3a2a5a); b.rect(x - 1, Math.round(it.y) + 14, 14, 1, 0x8a7aba); }
    b.style(S_BRIGHT); blit(runsOf(ISPR.star), x + 2, y + 2); b.rect(x + 5, y + 6, 3, 2, colN(ABILITY[it.content].cap)[0]);
    lite(x + 6, y + 6, ABILITY[it.content].cap, 26, .7, 'point', .4);
    if (it.t % 30 < 6) { FG(1.6); RR.fx.star(x + 1.5, y + 1.5, 3, 0xffffff, 1); RR.fx.star(x + 11.5, y + 9.5, 3, 0xffffff, 1); }
  } else if (it.kind === 'block') { b.style(S_BEVEL); b.rect(x - 2, y - 2, 16, 16, 0xe0a820); b.style(S_GLOW); b.rect(x + 3, y + 5, 6, 2, 0xfff7c2); b.rect(x + 5, y + 3, 2, 6, 0xfff7c2); }
}
// 보스 자세: 회전(돌진·구르기) · 납작(미끄럼) · 떨림(준비)
function bossPose(c, b) {
  const sx = b.sx || 1, sy = b.sy || 1, a = b.spinA || 0, jx = b.shk ? rnd(-1.2, 1.2) : 0;
  if (sx === 1 && sy === 1 && !a && !jx) return;
  const px = cx(b), py = a ? cy(b) : b.y + b.h;
  c.translate(px + jx, py); if (a) c.rotate(a); c.scale(sx, sy); c.translate(-px, -py);
}
// 보스 머리 위 신호: 빨간 느낌표(곧 큰 기술) · 빙글빙글 별(어질어질 = 때릴 기회) · 파란 막(막기 자세)
function drawBossMarks(b) {
  if (b.dead || b.intro > 0) return;
  const F = RR.fx, X = cx(b), top = b.y - 13;
  if (b.warn > 0 && b.warn % 10 < 7) { FA(); F.circle(X, top, 7.5, 0xffffff, 1); F.circle(X, top, 6, 0xff3a4a, 1); F.rect(X - 1, top - 4, 2, 5, 0xffffff, 1); F.rect(X - 1, top + 2.2, 2, 2, 0xffffff, 1); lite(X, top, 0xff5a5a, 30, .8, 'point', .2); }
  if (b.dizzy > 0) { FG(1.5); for (let i = 0; i < 3; i++) { const a = Loop.frame * .15 + i * 2.09; star5(X + Math.cos(a) * 13, b.y - 4 + Math.sin(a) * 3.5, 3.2, 0xffe066, 1, Loop.frame * .2); } FA(); }
  if (b.guardT > 0) { FG(1.4); F.ring(X, cy(b), b.h * .62 + Math.sin(Loop.frame * .3) * 1.5, 1.6, 0x8ac8ff, b.guardT < 20 && b.guardT % 6 < 3 ? .3 : .85); lite(X, cy(b), 0x8ac8ff, 46, .9, 'point', .3); FA(); }
}
function drawBoss(b) {
  if (b.dead && b.deadT > 100) return;
  const g0 = g, ox = Math.round(b.x) - 15, oy = Math.round(b.y) - 18;
  bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, 64, 72); bctx.translate(-ox, -oy);
  const fl = b.flash; b.flash = 0; g = bctx; bossPose(bctx, b); drawBossVec(b); g = g0; b.flash = fl;
  scanRuns(bctx.getImageData(0, 0, 64, 72).data, 64, 72, DYN);
  RR.batch.style(b.flash % 2 ? S_FLASH : S_ACT);
  blit(DYN, ox, oy);
  if (b.tele > 0) lite(cx(b) + b.face * 12, b.y + 24, b.tele % 6 < 3 ? 0xff5a3c : 0xffcc33, 56, 1.4, 'point');
  if (b.dead && b.deadT % 8 < 4) lite(cx(b), cy(b), 0xffb347, 90, 2, 'point');
  drawBossMarks(b);
}
function drawShot(s) {
  const F = RR.fx, B = RR.batch, X = cx(s), Y = cy(s), f = P.face;
  if (s.k === 'star' && HDMODE && himgOK) {
    const lv = s.lv || 1, L = STAR_LV[lv], dir = Math.sign(s.vx) || 1, w = L.size * 2.8, c = colN(L.col)[0];
    for (let i = 0; i < lv - 1; i++) F.ring(X, Y, L.size * .6 + 3 + i * 3 + (s.t % 6), 1, c, .6 - i * .1);
    drawAtlas('fx_bang', X - dir * w * .3, Y, w, dir < 0, 1, Math.sin(s.t * .4) * .05);
    if (s.t % 10 < 5) { G0.fillStyle = '#fffbe0'; sparkle(G0, X + dir * L.size * .2, Y - L.size * .5, 1.6); }
    lite(X, Y, L.col, 30 + lv * 14, .8 + lv * .3, 'point');
  }
  else if (s.k === 'star') {
    const lv = s.lv || 1, L = STAR_LV[lv], R = L.size * .55, pulse = 1 + Math.sin(s.t * .5) * .08, c = colN(L.col)[0], gl = colN(L.glow)[0], dir = Math.sign(s.vx);
    FG(1.2);
    for (let i = 1; i <= 2 + lv; i++) star5(X - dir * i * (3 + lv), Y, R * (1 - i * .12), gl, .5 - i * .07, s.t * .3 - i);
    for (let i = 0; i < lv - 1; i++) F.ring(X, Y, R + 3 + i * 3 + (s.t % 6), 1, i % 2 ? c : gl, .7 - i * .12);
    if (lv >= 5) star5(X, Y, R * 1.25 * pulse, hslN((s.t * 18) % 360, .9, .7), 1, -s.t * .2);
    FG(1.8); star5(X, Y, R * pulse, c, 1, s.t * .3); star5(X, Y, R * .55, 0xffffff, 1, s.t * .3);
    lite(X, Y, L.col, 34 + lv * 16, 1 + lv * .3, 'point');
  }
  else if (s.k === 'bubble') bubbleBall(g, X, Y, s.w / 2 + 1, s.t);
  else if (s.k === 'glint') drawGlint(g, s, X, Y, s.t);
  else if (s.k === 'scrap' && s.big) clump(g, X, Y, 13, s.t * .25 * Math.sign(s.vx || 1), 1);
  else if (s.k === 'scrap') junk(g, s.v, X, Y, 6.6, s.t * .3 * Math.sign(s.vx || 1));
  else if (s.k === 'blade') { const a = Math.min(1, s.life / 5); g.save(); g.translate(X, Y); g.scale(Math.sign(s.vx) || 1, 1); g.globalAlpha = a; for (const [c, L, H] of s.gold ? [['rgba(255,220,90,.55)', 19, 19], ['#ffe88a', 13, 15.5], ['#ffffff', 7, 12]] : [['rgba(150,200,255,.55)', 13, 14], ['#d8f0ff', 9, 11.5], ['#ffffff', 5, 9]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-5, -H); g.quadraticCurveTo(L * 1.7, 0, -5, H); g.quadraticCurveTo(L * .35, 0, -5, -H); g.fill(); } g.restore(); }
  else if (s.k === 'bubpop') { const k = 1 - s.life / 6; FA(); F.ring(X, Y, 10 + k * 18, 2.4 - k, 0xe8fcff, 1 - k * .6); }
  else if (s.k === 'puff') { FA(); F.circle(X, Y, 5 + s.t * .15, 0xe6faff, .85); }
  else if (s.k === 'flame') { FG(1.6); F.circle(X, Y, 3 + s.t * .25, s.t % 4 < 2 ? 0xff8a3a : 0xffd04a, .9); if (s.t % 3 === 0) lite(X, Y, 0xff8a3a, 30, .8, 'point', .5); }
  else if (s.k === 'boomerang') { FG(1.3); arcF(X, Y, 6, 6, s.t * .5, s.t * .5 + 3.4, 2.5, 0xe8fff0, 1); lite(X, Y, 0x7ae08a, 22, .5, 'glow', .3); }
  else if (s.k === 'aura') { FG(1.8); for (let i = 0; i < 6; i++) { const a = rnd(0, 6.28); F.line(X, Y, X + Math.cos(a) * 16, Y + Math.sin(a) * 14, 1, 0xfff08c, .5 + Math.random() * .5); } lite(X, Y, 0xffe14d, 54, 1.3, 'point'); }
  else if (s.k === 'bolt') { FG(2); F.circle(X, Y, 6, 0xfff6a0, 1); F.ring(X, Y, 9 + Math.random() * 2, 1.5, 0xffe14d, 1); lite(X, Y, 0xffe14d, 60, 1.6, 'point'); }
  else if (s.k === 'wave') { RR.fx.style({ blend: 'alpha', lit: false, gain: 1, z: Z.SURFACE + .02 }); F.ellipse(X, s.y + s.h, 7, 6, 0xe6dcc8, .8); }
  else if (s.k === 'upper') { FG(1.4); arcF(X, Y + 6, 10, 10, Math.PI * 1.1, Math.PI * 1.9, 2, 0xe8fff0, .9); }
  else if (s.k === 'beamdot') { FG(2); F.circle(X, Y, 2.6, s.t % 2 ? 0xffe066 : 0xd9b8ff, 1); if (s.t === 1) lite(X, Y, 0xc9a0ff, 20, .5, 'glow', .2); }
  else if (s.k === 'wavebeam') { FG(1.8); const d = Math.sign(s.vx), m = d < 0 ? Math.PI : 0; for (let i = 0; i < 3; i++) arcF(X - d * i * 5, Y, 7 + i * 2, 7 + i * 2, m - 1.1, m + 1.1, 2, i ? 0xd9b8ff : 0xffe666, .9 - i * .25); lite(X, Y, 0xc9a0ff, 56, 1.4, 'point'); }
  else if (s.k === 'slash') { FG(1.5); const m = f > 0 ? 0 : Math.PI, r = s.w * .55; arcF(X - f * 4, Y, r, r, m - 1.2, m + 1.2, s.combo === 3 ? 3 : 2, s.combo === 3 ? 0xfff0a0 : 0xe8eefc, .95); }
  else if (s.k === 'twister') { FG(1.3); for (let i = 0; i < 4; i++) { const r = 5 + i * 3.2; arcF(X, Y + 10 - i * 6, r, r * .45, s.t * .7 + i, s.t * .7 + i + 4.2, 2, i % 2 ? 0xe6f6fa : 0xbfe4ee, .85); } lite(X, Y, 0xbfe4ee, 34, .6, 'glow', .3); }
  else if (s.k === 'shuriken') { FG(1.4); const a = s.t * .6; for (let i = 0; i < 4; i++) { const q = a + i * Math.PI / 2; F.line(X, Y, X + Math.cos(q) * 5, Y + Math.sin(q) * 5, 2, i % 2 ? 0xc9d0ff : 0xffffff, 1); } F.circle(X, Y, 1.2, 0x2e2e44, 1); }
  else if (s.k === 'spin') { FG(1.4); arcF(X, Y, 16, 8, s.t * .6, s.t * .6 + 4.5, 2, 0xe8eefc, .85); }
  else if (s.k === 'plunge') { FG(1.3); F.tri(X - 4, s.y, X + 4, s.y, X, s.y + s.h + 4, colN(s.col || '#e8eefc')[0], .9); }
  else if (s.k === 'frost') { FG(1.2); F.circle(X, Y, 3 + s.t * .22, s.t % 4 < 2 ? 0xdcf8ff : 0x96dcff, .8); if (s.t % 4 === 0) lite(X, Y, 0x96dcff, 26, .5, 'glow', .3); }
  else if (s.k === 'icecube') { if (!s.blink) { B.style(S_ICE); B.rect(Math.round(s.x), Math.round(s.y), s.w, s.h, 0x7ccff0); B.style(S_GLOW); B.rect(Math.round(s.x) + 2, Math.round(s.y) + 2, 3, 6, 0xffffff); } }
  else if (s.k === 'bomb') {
    B.style(S_ROUND); B.circle(Math.round(X) + .5, Math.round(Y) + .5, 4.5, 0x3a3a46); B.style(S_ACT); B.rect(Math.round(X) - 2, Math.round(Y) - 3, 2, 2, 0x8a8a98);
    if (s.t % 6 < 3 || s.fuse < 30) { const c = s.fuse < 30 ? 0xff5a3c : 0xffcc33; FG(2); F.star(X + 3.5, s.y - 1.5, 4, c, 1); lite(X + 3, s.y - 2, c, 24, .9, 'point', .3); }
  }
  else if (s.k === 'blast') { const k = 1 - s.life / 10; FG(2.2); F.circle(X, Y, 14 + k * 18, 0xffb446, .7 - k * .6); F.circle(X, Y, 8 + k * 10, 0xfff5b4, .8 - k * .7); lite(X, Y, 0xffb446, 110, 2.6 * (1 - k), 'point', .3); }
  else if (s.k === 'feather') { const a = Math.atan2(s.vy, s.vx), ux = Math.cos(a) * 6, uy = Math.sin(a) * 6; FA(); F.line(X - ux, Y - uy, X + ux, Y + uy, 4, 0xffffff, 1); F.line(X - ux, Y - uy, X + ux, Y + uy, 1, 0xffcc33, 1); }
  else if (s.k === 'dive') { FG(1.3); F.ring(X, Y, 10, 1.5, 0xffffff, .8); }
  else if (s.k === 'voidorb') { FA(); F.circle(X, Y, 6, 0x1a0d33, 1); FG(1.6); arcF(X, Y, 8, 8, s.t * .3, s.t * .3 + 4, 1.2, 0xc9a0ff, 1); lite(X, Y, 0x9a6aff, 40, 1, 'point'); }
  else if (s.k === 'field') { const r = 30 + Math.sin(s.t * .2) * 3; FA(); F.circle(X, Y, r, 0x280f50, .35); FG(1.5); for (let i = 0; i < 3; i++) arcF(X, Y, r * (.35 + i * .25), r * (.35 + i * .25), -s.t * .15 + i, -s.t * .15 + i + 3.5, 1, 0xc9a0ff, .8); FA(); F.circle(X, Y, 5, 0x0a0414, 1); lite(X, Y, 0x9a6aff, 80, 1.2, 'point', .5); }
  else if (s.k === 'punch' || s.k === 'rushfist') {
    const PX = Math.round(s.follow ? X + f * 3 : X), PY = Math.round(Y), c = colN(s.col)[0];
    FG(1.5);
    for (let i = 0; i < 3; i++) F.rect(f > 0 ? PX - 4 - i * 3 - 3 : PX + 4 + i * 3, PY - 3 + i * 3, 3, 1, c, .9);
    F.rect(PX - 1, PY - 1, 3, 3, 0xffffff, 1);
    if (s.combo === 3 || s.k === 'rushfist') F.ring(PX + f * 2, PY, 5 + (6 - s.life), 1, c, 1);
    if (s.fx === 'burn') { const h = Loop.frame % 4 < 2 ? 0xffd04a : 0xff5a2a; F.rect(PX + f * 2, PY - 4, 2, 3, h, 1); F.rect(PX, PY - 6, 2, 2, h, 1); }
    if (s.fx === 'blade') { F.rect(f > 0 ? PX + 2 : PX - 12, PY - 1, 11, 2, c, 1); F.rect(f > 0 ? PX + 2 : PX - 12, PY - 1, 11, 1, 0xffffff, 1); }
    if (s.el) lite(PX, PY, s.col, 34, s.combo === 3 ? 1.3 : .8, 'point', .3);
    else if (s.combo === 3 || s.k === 'rushfist') lite(PX, PY, 0xffffff, 26, .7, 'glow', .2);
  }
  else if (s.k === 'uppercut') { FG(1.5); arcF(X, Y + 6, 9, 9, Math.PI * 1.15, Math.PI * 1.85, 2, colN(s.col)[0], 1); }
  else if (s.k === 'dpspin') { const r = 10, c = colN(s.col)[0]; FG(1.5); arcF(X, Y, r, r * .55, s.t * .7, s.t * .7 + 4.2, 2, c, 1); arcF(X, Y + 6, r * .8, r * .4, -s.t * .7, -s.t * .7 + 3.5, 2, c, .5); lite(X, Y, s.col, 40, 1, 'point', .3); }
  else if (s.k === 'cannon' && HDMODE && !s.el && P.state === 'cast') {
    const d = Math.sign(s.vx) || 1, hx = cx(P) + d * 11, hy = P.y + 5, len = X - hx, R = s.w * .55 + Math.sin(s.t * .8) * .8;
    const gr = G0.createLinearGradient(0, hy - R, 0, hy + R); gr.addColorStop(0, 'rgba(90,180,255,0)'); gr.addColorStop(.25, 'rgba(110,200,255,.85)'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.75, 'rgba(110,200,255,.85)'); gr.addColorStop(1, 'rgba(90,180,255,0)');
    G0.fillStyle = gr; G0.fillRect(Math.min(hx, X), hy - R, Math.abs(len), R * 2);
    G0.strokeStyle = 'rgba(220,245,255,.8)'; G0.lineWidth = .8; G0.beginPath();
    for (let i = 0; i <= 24; i++) { const xx = hx + len * i / 24; G0.lineTo(xx, hy + Math.sin(i * .9 - s.t * .6) * R * .8); } G0.stroke();
    G0.fillStyle = '#ffffff'; G0.beginPath(); G0.ellipse(X, hy, R * 1.1, R * 1.3, 0, 0, TAU); G0.fill();
    lite(X, hy, 0x8fd8ff, 70, 1.8, 'point'); lite(hx, hy, 0x8fd8ff, 40, 1.2, 'point');
  }
  else if (s.k === 'cannon') {
    const PX = Math.round(X), PY = Math.round(Y), R = s.w / 2, d = Math.sign(s.vx), c = colN(s.col)[0];
    FG(1.3); for (let i = 3; i >= 1; i--) F.circle(PX - d * i * 5, PY, R * (1 - i * .15), c, .25);
    FG(2); F.circle(PX, PY, R, c, 1); F.circle(PX + d, PY - 1, R * .5, 0xffffff, 1);
    if (s.t % 4 < 2) F.ring(PX, PY, R + 3, 1, c, 1);
    lite(PX, PY, s.col, 70, 1.8, 'point');
  }
  else if (s.k === 'burn') { FG(1.8); F.ellipse(X, Y, 13, 9, 0xff7828, .5); lite(X, Y, 0xff8a3a, 64, 1.6, 'point'); }
}
function drawEShot(s) {
  if (drawSeaShot(g, s, Loop.frame)) return;
  const F = RR.fx, B = RR.batch, X = cx(s), Y = cy(s);
  if (RETRO && newBG()) {   // 새 그림으로 날아오는 것들
    const fall = s.k === 'icicle' && !s.shard, n = s.k === 'drop' ? s.flake ? 'snowflake.i18' : 'raindrop.i16' : fall ? s.star ? 'star.i26' : s.rock ? 'lavarock.i26' : 'icicle.i32' : s.k === 'ball' && s.magma ? 'lavarock.i26' : s.k === 'roller' && s.tumble ? 'tumbleweed.i36' : s.k === 'flame' ? 'flame.i26' : null;
    if (n) {
      if (fall && s.wait > 0) { let ty = 0; while (ty < W.map.h && !solidT(W.map.get(Math.floor(X / T), ty))) ty++; FA(); F.ellipse(X, ty * T - 1, 7 - s.wait * .06, 2, 0x2a2440, .35 + (46 - Math.min(46, s.wait)) * .01); }
      const turn = s.k === 'roller' ? s.rot : s.magma && s.k === 'ball' || s.rock && !(s.wait > 0) ? Loop.frame * .12 : 0, dx = s.wait > 0 && s.wait % 6 < 3 ? 1 : 0; if (s.k === 'flame' || s.magma || s.rock) lite(X, Y, 0xff8a3a, 32, .9, 'point', .4);
      if (turn) { g.save(); g.translate(X, Y); g.rotate(Math.round(turn * 2.55) / 2.55); art(g, n, 0, 0); g.restore(); } else art(g, n, X + dx, Y, { i: Loop.frame >> 2 & 3 && n === 'flame.i26' ? (Loop.frame >> 2) % 6 : 0 }); if (s.k === 'ball' && Loop.frame % 4 === 0) FX.add({ x: X, y: Y, vx: rnd(-.3, .3), vy: -.4, life: 16, max: 16, r: 2, c: 'rgba(90,76,80,.7)', k: 'puff' }); return;
    }
  }
  if (s.k === 'ball' && s.snow) { B.style(S_ROUND); B.circle(Math.round(X) + .5, Math.round(Y) + .5, 5.5, 0xeef6ff); B.style(S_ACT); B.rect(Math.round(X) - 3, Math.round(Y) - 3, 2, 2, 0xffffff); B.rect(Math.round(X) + 1, Math.round(Y) + 2, 3, 1, 0xb8cce6); }
  else if (s.k === 'ball' && s.magma) {
    B.style(S_ROUND); B.circle(Math.round(X) + .5, Math.round(Y) + .5, 5.5, 0x4a3438); B.style(S_ACT);
    FG(1.6); RR.fx.circle(X + 1, Y + 1, 2.6, 0xff8a3a, 1); RR.fx.circle(X - 2, Y - 1, 1.2, 0xffd04a, 1); lite(X, Y, 0xff6a3a, 30, .9, 'point', .4); FA();
    if (Loop.frame % 4 === 0) FX.add({ x: X, y: Y, vx: rnd(-.3, .3), vy: -.4, life: 16, max: 16, r: 2, c: 'rgba(90,76,80,.7)', k: 'puff' });
  }
  else if (s.k === 'spore') { const r = 4.2 + Math.sin(s.life * .2) * .6; FA(); RR.fx.circle(X, Y, r + 1.5, 0xb05ae0, .35); RR.fx.circle(X, Y, r, 0xe8a8ff, .9); RR.fx.circle(X - 1.2, Y - 1.2, 1.4, 0xffffff, .9); lite(X, Y, 0xd08aff, 20, .5, 'point', .2); }
  else if (s.k === 'drop' && s.flake) { FA(); RR.fx.circle(X, Y, 2.8, 0xbfe4ff, .5); RR.fx.circle(X, Y, 1.8, 0xffffff, 1); for (let i = 0; i < 3; i++) { const a = i * 1.047 + s.life * .1; RR.fx.line(X - Math.cos(a) * 3.4, Y - Math.sin(a) * 3.4, X + Math.cos(a) * 3.4, Y + Math.sin(a) * 3.4, .8, 0xffffff, .9); } }
  else if (s.k === 'drop') { FA(); RR.fx.ellipse(X, Y + 1, 2.2, 3, 0x5aa8f0, 1); RR.fx.circle(X - .6, Y, .8, 0xe8f6ff, 1); }
  else if (s.k === 'orb' && s.spark) { const pul = 1 + Math.sin(Loop.frame * .4 + s.x) * .5; FG(1.8); RR.fx.circle(X, Y, 6 + pul, 0xffd84a, .45); RR.fx.circle(X, Y, 3.6, 0xfff6a0, 1); for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; RR.fx.line(X, Y, X + Math.cos(a) * 8, Y + Math.sin(a) * 8, 1, 0xffffff, .8); } lite(X, Y, 0xffe14d, 32, 1, 'point', .4); FA(); }
  else if (s.k === 'orb') { const pul = 1 + Math.sin(Loop.frame * .3 + s.x) * .4; FG(1.6); RR.fx.circle(X, Y, 6 + pul, 0x8a5aff, .45); RR.fx.circle(X, Y, 4, 0xc8a8ff, 1); RR.fx.circle(X, Y, 2, 0xffffff, 1); lite(X, Y, 0xa07aff, 30, .9, 'point', .4); FA(); }
  else if (s.k === 'swave') { const d = s.dir || 1; FG(1.6); for (let i = 0; i < 4; i++) RR.fx.ellipse(X - d * i * 2.5, Y, 3.2 - i * .5, 11 - i * 1.5, i ? 0x8a7aff : 0xe8e4ff, .9 - i * .18); lite(X, Y, 0x9a8aff, 30, .9, 'point', .4); FA(); }
  else if (s.k === 'bolt') {
    const F = RR.fx;
    if (s.wait > 0) { const k = 1 - s.wait / 44; FA(); F.ellipse(X, s.base, 5 + k * 6, 1.6 + k, 0xfff6a0, .35 + k * .55); for (let y = Math.max(0, Cam.y); y < s.base - 6; y += 10) F.rect(X - .5, y, 1, 5, 0xfff6a0, .15 + k * .3); }
    else { const top = Math.max(0, Cam.y) - 4, n = Math.ceil((s.base - top) / 12), a = Math.min(1, s.life / 6); FG(1.8); let px = X, py = top;
      for (let i = 1; i <= n; i++) { const nx = X + (i === n ? 0 : (hash(i, s.life >> 1) - .5) * 12), ny = Math.min(s.base, top + i * 12); F.line(px, py, nx, ny, 4, 0xfff06a, a); F.line(px, py, nx, ny, 1.6, 0xffffff, a); px = nx; py = ny; }
      lite(X, s.base - 20, 0xfff6a0, 70, 1.5, 'point', .6); FA(); }
  }
  else if (s.k === 'icicle' && s.shard) {
    const F = RR.fx, a = Math.atan2(s.vy, s.vx), ca = Math.cos(a), sa = Math.sin(a);
    FG(1.5);
    F.tri(X + ca * 7, Y + sa * 7, X - sa * 3.5, Y + ca * 3.5, X + sa * 3.5, Y - ca * 3.5, 0x4ac8f0, 1);
    F.tri(X - ca * 5, Y - sa * 5, X - sa * 3.5, Y + ca * 3.5, X + sa * 3.5, Y - ca * 3.5, 0x8a5ad8, 1);
    F.tri(X + ca * 6, Y + sa * 6, X - sa * 2, Y + ca * 2, X, Y, 0xe0fcff, 1);
    lite(X, Y, 0x8af4ff, 24, .7, 'point', .3); FA();
  }
  else if (s.k === 'icicle' && s.star) {
    const F = RR.fx;
    if (s.wait > 0) { let ty = 0; while (ty < W.map.h && !solidT(W.map.get(Math.floor(X / T), ty))) ty++; FA(); F.ellipse(X, ty * T - 1, 7 - s.wait * .06, 2, 0x3a2a6a, .35 + (46 - Math.min(46, s.wait)) * .01); }
    FG(1.6); star5(X, Y, 6, 0xffe066, 1, Loop.frame * .2); lite(X, Y, 0xffe066, 26, .8, 'point', .3); FA();
  }
  else if (s.k === 'icicle' && s.rock) {
    const F = RR.fx;
    if (s.wait > 0) { let ty = 0; while (ty < W.map.h && !solidT(W.map.get(Math.floor(X / T), ty))) ty++; FA(); F.ellipse(X, ty * T - 1, 7 - s.wait * .06, 2, 0x3a2420, .35 + (46 - Math.min(46, s.wait)) * .01); }
    B.style(S_ROUND); B.circle(Math.round(X) + .5, Math.round(Y) + .5, 5.5, 0x5a4648); B.style(S_ACT); B.rect(Math.round(X) - 3, Math.round(Y) - 3, 2, 2, 0x8a7476);
    FG(1.5); F.line(X - 2, Y + 1, X + 1, Y - 1, 1, 0xff8a3a, 1); F.line(X + 1, Y - 1, X + 3, Y + 2, 1, 0xffd04a, 1); FA();
  }
  else if (s.k === 'gspike') {
    const F = RR.fx;
    if (s.wait > 0) { const k = 1 - Math.min(1, s.wait / 40); FA(); F.ellipse(X, s.base, 5 + k * 4, 1.5 + k, s.wait % 8 < 4 ? (s.crys ? 0x8af4ff : 0xb08448) : (s.crys ? 0x4a5888 : 0x7a5a32), .45 + k * .5); if (s.wait % 5 === 0) FX.add({ x: X + rnd(-5, 5), y: s.base - 1, vx: rnd(-.4, .4), vy: -rnd(.6, 1.6), g: .1, life: 14, max: 14, r: rnd(1, 2), c: s.crys ? '#c8f4ff' : '#e8c48a' }); }
    else { const k = Math.min(1, (s.life0 - s.life) / 4) * Math.min(1, s.life / 6), h = s.h * k; FA();
      if (s.crys) { F.tri(X - 6, s.base, X + 6, s.base, X, s.base - h, 0x4ac8f0, 1); F.tri(X - 6, s.base, X - .5, s.base, X - .5, s.base - h * .96, 0xc8f4ff, 1); F.tri(X + 1, s.base, X + 7, s.base, X + 5, s.base - h * .5, 0x8a5ad8, 1); lite(X, s.base - h * .5, 0x8af4ff, 26, .6, 'point', .3); }
      else {
        F.tri(X - 6, s.base, X + 6, s.base, X, s.base - h, 0x3e7a2a, 1); F.tri(X - 3, s.base, X + 1.5, s.base, X - .5, s.base - h * .8, 0x6aa84a, 1);
        F.line(X - 3, s.base - h * .5, X - 6.5, s.base - h * .56, 1, 0xfff6d0, 1); F.line(X + 2, s.base - h * .34, X + 5.5, s.base - h * .4, 1, 0xfff6d0, 1);
      } }
  }
  else if (s.k === 'hand') {
    const F = RR.fx;
    if (s.wait > 0) { const k = 1 - Math.min(1, s.wait / 40); FA(); F.ellipse(X, s.base, 6 + k * 5, 2 + k, s.wait % 8 < 4 ? 0xc8a8ff : 0x6a4aaa, .4 + k * .5); }
    else { const k = Math.min(1, (s.life0 - s.life) / 5) * Math.min(1, s.life / 6), top = s.base - s.h * k; FG(1.4);
      F.rect(X - 4, top + 6, 8, Math.max(0, s.base - top - 6), 0x8a5aff, .55); F.circle(X, top + 6, 7, 0xb08aff, .85);
      for (const d of [-5, -1.7, 1.7, 5]) F.line(X + d * .6, top + 4, X + d, top - 4, 2, 0xe8d8ff, .9);
      lite(X, top, 0xa07aff, 30, .8, 'point', .3); FA(); }
  }
  else if (s.k === 'bslash') {
    const d = s.dir, a = Math.min(1, s.life / 4), m = d > 0 ? 0 : Math.PI, r = s.w * .55, X0 = X - d * 10;
    FG(1.8); arcF(X0, Y, r, s.h * .55, m - 1.3, m + 1.3, s.big ? 5 : 3.5, s.big ? 0xb8a8ff : 0x8a7aff, a); arcF(X0, Y, r - 2, s.h * .5, m - 1.1, m + 1.1, 1.6, 0xffffff, a);
    lite(X, Y, 0x9a8aff, 40, 1, 'point', .3); FA();
  }
  else if (s.k === 'pillar') {
    if (s.wait > 0) { const k = 1 - Math.min(1, s.wait / 54); FA(); RR.fx.ellipse(X, s.base, 6 + k * 5, 2 + k, s.wait % 8 < 4 ? 0xffd04a : 0xff6a3a, .5 + k * .5); if (s.wait % 5 === 0) FX.add({ x: X + rnd(-6, 6), y: s.base - 2, vx: rnd(-.3, .3), vy: -rnd(.8, 1.8), life: 18, max: 18, r: rnd(1.2, 2.2), c: '#ff8a3a', k: 'puff' }); }
    else { const k = Math.min(1, (36 - s.life) / 6); flameCol(X, s.base - (s.base - s.y) * k, s.base, Loop.frame, Math.min(1, s.life / 6)); }
  }
  else if (s.k === 'ball') { B.style(S_ROUND); B.circle(Math.round(X) + .5, Math.round(Y) + .5, 5.5, 0x3a4250); B.style(S_ACT); B.rect(Math.round(X) - 3, Math.round(Y) - 4, 2, 2, 0x9aa4b4); }
  else if (s.k === 'needle') {
    const a = s.ang || 0, c = Math.cos(a), sn = Math.sin(a);
    F.line(X - c * 5, Y - sn * 5, X + c * 5, Y + sn * 5, 1.6, 0x3e7a2a, 1); F.line(X + c * 2, Y + sn * 2, X + c * 6, Y + sn * 6, 1, 0xfff6d0, 1);
  }
  else if (s.k === 'roller' && s.tumble) {
    B.style(S_ROUND); B.circle(Math.round(X) + .5, Math.round(Y) + .5, 8, 0xb08448); B.circle(Math.round(X) + .5, Math.round(Y) + .5, 6, 0xd8b070); B.style(S_ACT);
    for (let i = 0; i < 5; i++) { const a = s.rot + i * 1.257; F.line(X, Y, X + Math.cos(a) * 7, Y + Math.sin(a) * 7, .9, 0x7a5a32, 1); }
  }
  else if (s.k === 'roller') {
    const r = 8; B.style(S_ROUND); B.circle(Math.round(X) + .5, Math.round(Y) + .5, r, 0xe4eefa); B.style(S_ACT);
    for (let i = 0; i < 3; i++) { const a = s.rot + i * 2.09; B.rect(Math.round(X + Math.cos(a) * 4.5) - 1, Math.round(Y + Math.sin(a) * 4.5) - 1, 2, 2, 0xa8bcd8); }
    if (Loop.frame % 4 === 0) FX.add({ x: X - Math.sign(s.vx) * 8, y: s.y + s.h - 2, vx: -Math.sign(s.vx) * .6, vy: -.6, life: 14, max: 14, r: 2, c: 'rgba(255,255,255,.8)', k: 'puff' });
  }
  else if (s.k === 'icicle') {
    const ix = Math.round(s.x), iy = Math.round(s.y) + (s.wait > 0 && s.wait % 6 < 3 ? 1 : 0);
    if (s.wait > 0) { let ty = 0; while (ty < W.map.h && !solidT(W.map.get(Math.floor(X / T), ty))) ty++; FA(); F.ellipse(X, ty * T - 1, 7 - s.wait * .06, 2, 0x3a4a6a, .35 + (46 - Math.min(46, s.wait)) * .01); }
    B.style(S_ACT); B.rect(ix + 1, iy, 6, 4, 0xbfeeff); B.rect(ix + 2, iy + 4, 4, 5, 0xa8e6ff); B.rect(ix + 3, iy + 9, 2, 5, 0x8fd3f7); B.rect(ix + 2, iy + 1, 1, 6, 0xffffff);
  }
  else if (s.k === 'flame') { FG(1.8); F.circle(X, Y, 4, Loop.frame % 4 < 2 ? 0xff6a3d : 0xffd04a, 1); lite(X, Y, 0xff8a3a, 36, 1, 'point', .5); }
  else if (s.k === 'wave') { RR.fx.style({ blend: 'add', lit: false, gain: 1.4, z: Z.SURFACE + .02 }); const bg = s.big ? 1.7 : 1; F.ellipse(X, s.y + s.h, 7 * bg, 9 * bg, s.magma ? 0xff8a3a : s.spore ? 0xd8a0ff : s.crys ? 0x8af4ff : 0xffc896, .85); if (s.magma) F.ellipse(X, s.y + s.h, 3.5 * bg, 6 * bg, 0xffd04a, .9); lite(X, s.y + s.h - 4, 0xffb070, 30, .8, 'point', .3); }
}
// ---- 용암 · 얼린 발판 · 불기둥 구멍 (지형 바로 위) / 불기둥 (적 위) ----
function drawLava() {
  if (!W.lavas || (!W.lavas.length && !W.geysers.length)) return;
  const F = RR.fx, t = Loop.frame, xa = Cam.x - 24, xb = Cam.x + view.vw + 24; FA();
  for (const L of W.lavas) {
    const a = Math.max(L.x0, xa), b = Math.min(L.x1, xb); if (a >= b) continue;
    const top = L.y, bot = W.map.ph + 8;
    F.rect(a, top + 4, b - a, bot - top - 4, 0x9a2214, 1);
    F.rect(a, top + 9, b - a, bot - top - 9, 0x6e160e, 1);
    F.rect(a, top + 1, b - a, 4, 0xff6a3a, 1);
    for (let x = Math.floor(a / 4) * 4; x < b; x += 4) { const w = Math.sin(x * .21 + t * .08) * 1.1 + Math.sin(x * .07 - t * .05) * .9, x2 = Math.max(a, x), x3 = Math.min(b, x + 4); if (x3 > x2) F.rect(x2, top + w - .6, x3 - x2, 2.6, 0xffb84a, 1); }
    for (let x = Math.floor(a / 16) * 16; x < b; x += 16) {
      const k = (t * .6 + hash(x, 3) * 200) % 110; if (k < 34) F.circle(x + 2 + hash(x, 5) * 12, top + 3 + hash(x, 7) * 7 - k * .08, .8 + k * .05, 0xfff2a8, 1 - k / 34);
      if (hash(x, 9) < .4) F.rect(x + hash(x, 11) * 10, top + 10 + hash(x, 13) * 8, 4, 1, 0xd8401e, .8);
    }
    for (let x = Math.floor(a / 48) * 48 + 24; x < b; x += 48) lite(x, top, 0xff6a3a, 52, .9, 'point', .5);
  }
  for (const c of W.crust) {
    const x = c.tx * T, y = c.ty * T, melt = c.t < 90 && c.t % 12 < 6;
    F.rect(x, y, T, 7, melt ? 0xffa070 : 0x9adcf8, 1); F.rect(x, y + 7, T, 4, melt ? 0xd8502a : 0x4a9cd0, 1);
    F.rect(x + 1, y + 1, T - 2, 1, 0xffffff, .85); F.rect(x + 3 + (c.tx % 3) * 3, y + 3, 4, 1, 0xdcf6ff, .8);
  }
}
function drawVents() {
  if (!W.geysers || !W.geysers.length) return;
  const F = RR.fx, xa = Cam.x - 24, xb = Cam.x + view.vw + 24; FA();
  for (const q of W.geysers) {
    if (q.x < xa || q.x > xb) continue;
    const m = geyPhase(q), hot = m >= GEY.warn, blink = hot && m < GEY.fire && m % 8 < 4;
    if (devArt('vent', q.x - 12, q.y - 5, 24, 10)) { if (hot) { F.ellipse(q.x, q.y - 3, 7, 2, blink ? 0xfff2a8 : 0xff8a3a, .8); lite(q.x, q.y - 2, 0xff6a3a, 26, m >= GEY.fire ? 1 : .6, 'point', .3); } continue; }
    F.ellipse(q.x, q.y + 1.5, 10, 4.5, 0x2e2226, 1); F.ellipse(q.x - 2, q.y, 7, 2.6, 0x5a4c50, 1);
    F.ellipse(q.x, q.y, 5.5, 2, hot ? (blink ? 0xfff2a8 : 0xff8a3a) : 0x8a2a18, 1);
    if (hot) lite(q.x, q.y - 2, 0xff6a3a, 26, m >= GEY.fire ? 1 : .6, 'point', .3);
  }
}
/** 장치 새 그림: 있으면 그리고 true. (x, y) 왼쪽 위, w×h 게임 단위 */
function devArt(n, x, y, w, h, o = {}) {
  if (!RETRO || !has('p_' + n)) return false; const c = o.cap ? null : prop(n, w, h, true, 6), g = G0; g.save(); g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.globalAlpha *= o.a === undefined ? 1 : o.a; if (o.rot) { g.translate(x + w / 2, y + h / 2); g.rotate(o.rot); g.translate(-x - w / 2, -y - h / 2); }
  if (o.cap) { const p = prop(n, h * 3.6, h, true, 6), z = p.height, W = o.W; g.drawImage(p, 0, 0, z, z, x, y, h, h); for (let a = h; a < W - h; a += h * 1.6) { const q = Math.min(h * 1.6, W - h - a); g.drawImage(p, z, 0, q / h * z, z, x + a - .1, y, q + .2, h); } g.drawImage(p, p.width - z, 0, z, z, x + W - h, y, h, h); }
  else g.drawImage(c, x, y, w, h); g.restore(); return true;
}
function drawDevices() {
  if (!W.plats) return;
  drawGates();
  const F = RR.fx, B = RR.batch, t = Loop.frame, xa = Cam.x - 40, xb = Cam.x + view.vw + 40, sky = W.area && W.area.theme === 'sky'; FA();
  for (const b of W.belts) {
    const a = Math.max(b.x0, xa), e = Math.min(b.x1, xb); if (a >= e) continue;
    F.rect(a, b.y - 1, e - a, 5, 0x2a2a3a, 1); F.rect(a, b.y - 1, e - a, 1, 0x6a6a8a, 1);
    for (let x = Math.floor(a / 8) * 8 + ((t * b.dir * .55) % 8 + 8) % 8; x < e - 3; x += 8) if (x > a) { const d = b.dir; F.line(x, b.y + .5, x + d * 2.5, b.y + 1.5, 1, 0xffcc33, 1); F.line(x + d * 2.5, b.y + 1.5, x, b.y + 2.5, 1, 0xffcc33, 1); }
    for (const x of [b.x0 + 2, b.x1 - 2]) if (!devArt('beltwheel', x - 4, b.y - 2, 8, 8, { rot: t * b.dir * .08 })) F.circle(x, b.y + 1.5, 2.2, 0x8a8aa8, 1);
  }
  for (const q of W.blinks) {
    const x = q.tx * T, y = q.ty * T; if (x + q.w * T < xa || x > xb) continue;
    const m = (W.hzT + q.ph) % BLK.cyc, on = m < BLK.off, warn = m >= BLK.warn && on;
    for (let i = 0; i < q.w; i++) for (let j = 0; j < q.h; j++) {
      const X = x + i * T, Y = y + j * T;
      if (!on) { const k = .35 + .2 * Math.sin(t * .1); for (let d = 0; d < 16; d += 4) { F.rect(X + d, Y, 2, 1, 0xc8a8ff, k); F.rect(X + d, Y + 15, 2, 1, 0xc8a8ff, k); F.rect(X, Y + d, 1, 2, 0xc8a8ff, k); F.rect(X + 15, Y + d, 1, 2, 0xc8a8ff, k); } continue; }
      const a = warn ? (t % 10 < 5 ? .35 : .9) : .95;
      if (devArt('blinkblock', X, Y, T, T, { a })) continue;
      F.rect(X, Y, T, T, 0x5a3a9a, a); F.rect(X + 1, Y + 1, T - 2, T - 2, 0x8a62d8, a); F.rect(X + 2, Y + 2, T - 4, 3, 0xc8a8ff, a);
      F.circle(X + 5.5, Y + 9, 1.3, 0x2a1a4a, a); F.circle(X + 10.5, Y + 9, 1.3, 0x2a1a4a, a);
    }
  }
  if (W.stals) for (const q of W.stals) {
    if (q.x < xa || q.x > xb || q.st === 'gone') continue;
    const k = q.st === 'grow' ? q.t / 40 : 1, sh = q.st === 'shake' ? (q.t % 4 < 2 ? -1 : 1) : 0, X = q.x + sh, Y = q.y, L = STAL.h * k, hw = STAL.w / 2 * (.5 + k * .5);
    if (q.st === 'shake' || q.st === 'fall') {   // 떨어질 자리에 그림자
      let ty = Math.floor((q.y + STAL.h) / T); while (ty < W.map.h && !solidT(W.map.get(Math.floor(q.x / T), ty)) && W.map.get(Math.floor(q.x / T), ty) !== 2) ty++;
      F.ellipse(q.x, ty * T - 1, 6, 1.8, 0x0a0c1a, .45);
    }
    if (devArt('stalactite', X - hw, Y - 1, hw * 2, L + 1)) { if (q.st === 'shake' && q.t % 8 < 4) F.tri(X - hw, Y, X + hw, Y, X, Y + L, 0xffffff, .35); continue; }
    F.tri(X - hw, Y, X + hw, Y, X, Y + L, 0x4a5888, 1);
    F.tri(X - hw, Y, X - hw * .1, Y, X - .5, Y + L * .96, 0x8a9ad0, 1);
    F.tri(X - hw * .7, Y + 1, X - hw * .3, Y + 1, X - .8, Y + L * .62, 0xc8f4ff, 1);
    if (q.st === 'shake' && q.t % 8 < 4) F.tri(X - hw, Y, X + hw, Y, X, Y + L, 0xffffff, .35);
  }
  for (const q of W.springs) {
    if (q.x < xa || q.x > xb) continue;
    const k = q.t > 0 ? Math.sin(q.t / 14 * Math.PI) : 0, X = q.x + 8, by = q.y + 8, cap = 4 - k * 2.5;
    if (devArt('spring', X - 9.5 - k * 2.5, by - 15 + k * 5, 19 + k * 5, 15 - k * 5)) continue;
    F.rect(X - 2.5, by - 5, 5, 5, 0xf4e8d0, 1);
    F.ellipse(X, by - 5 - cap * .4, 9 + k * 2, cap + 1.5, 0xc83a7a, 1); F.ellipse(X - 1, by - 6 - cap * .6, 7 + k * 2, cap * .7 + .8, 0xff6aa8, 1);
    for (const d of [-4, 1, 5]) F.circle(X + d, by - 6 - cap * .5 + Math.abs(d) * .15, 1.1, 0xfff0f6, 1);
  }
  for (const q of W.plats) if (q.pts) {   // 탈것이 지나는 길
    const L = q.len[q.len.length - 1];
    for (let s = 0, i = 1; s <= L; s += 14) { while (i < q.len.length - 1 && s > q.len[i]) i++; const k = (s - q.len[i - 1]) / (q.len[i] - q.len[i - 1]), X = q.pts[i - 1][0] + (q.pts[i][0] - q.pts[i - 1][0]) * k + q.w / 2, Y = q.pts[i - 1][1] + (q.pts[i][1] - q.pts[i - 1][1]) * k + 3; if (X > xa && X < xb) F.circle(X, Y, 1.3, 0xffe9a0, .75); }
  }
  for (const q of W.plats) {
    if (q.x + q.w < xa || q.x > xb) continue;
    if (sky ? devArt('skyplat', q.x - 1, q.y - 3, 0, 11, { cap: 1, W: q.w + 2 }) : devArt('platform', q.x - .5, q.y - .5, 0, Math.max(8, q.h + 1), { cap: 1, W: q.w + 1 })) ;
    else if (sky) { F.rect(q.x + 1, q.y + 1, q.w - 2, 6, 0xffcc33, 1); F.rect(q.x + 2, q.y + 7, q.w - 4, 2, 0xc08a1a, 1); for (let x = q.x + 4; x < q.x + q.w - 2; x += 6) F.circle(x, q.y + 1.5, 4, 0x9ab8de, 1); for (let x = q.x + 4; x < q.x + q.w - 2; x += 6) F.circle(x - .5, q.y + .8, 3.5, 0xffffff, 1); }
    else { F.rect(q.x, q.y, q.w, q.h, 0x3a3a52, 1); F.rect(q.x + 1, q.y, q.w - 2, 2, 0x9a9ac0, 1); F.rect(q.x + 2, q.y + 3, q.w - 4, 1, 0xffcc33, 1); }
    if (q.pts) { const m = q.x + q.w / 2 + Math.sin(t * .12) * 2; for (const d of [-7, 0, 7]) F.tri(m + d - 2, q.y + 8, m + d - 2, q.y + 14, m + d + 3, q.y + 11, 0xffe066, .95); }
  }
}
function flameCol(x, top, base, t, a = 1) {
  const F = RR.fx, h = base - top; if (h <= 1) return;
  FG(1.6);
  for (let y = base - 3; y > top + 3; y -= 5) F.circle(x + Math.sin(y * .3 + t * .5) * 1.8, y, 6.4 + Math.sin(y * .5 + t * .7) * 1.2, 0xff6a3a, .9 * a);
  F.rect(x - 3, top + 4, 6, h - 4, 0xffd04a, .95 * a); F.rect(x - 1.2, top + 6, 2.4, h - 8, 0xfff2a8, .9 * a);
  F.circle(x, top + 4, 7, 0xff8a3a, .9 * a); F.circle(x + Math.sin(t * .6) * 1.5, top + 2, 4.5, 0xffd04a, a); F.circle(x, top + 1, 2.4, 0xfff2a8, a);
  lite(x, top + h / 2, 0xff8a3a, 64, 1.3, 'point', .6); FA();
}
function drawGeysers() {
  if (!W.geysers || !W.geysers.length) return;
  const t = Loop.frame;
  for (const q of W.geysers) { if (Math.abs(q.x - Cam.x - view.vw / 2) > view.vw) continue; const m = geyPhase(q); if (m < GEY.fire) continue; const r = geyRect(q); flameCol(q.x, r.y, q.y, t, m > GEY.cyc - 6 ? (GEY.cyc - m) / 6 : 1); }
}
function drawFX() {
  const F = RR.fx; FA();
  for (const q of FX.list) {
    const k = q.life / q.max, v = colN(q.c), a = Math.min(1, k * 1.4) * v[1];
    if (q.k === 'bang') { if (HDMODE) { drawBangHD(q); FA(); } else F.circle(q.x, q.y, q.r * (1 + (1 - k) * 2), 0xfff6c8, k); }
    else if (q.k === 'star') star5(q.x, q.y, q.r + 1, v[0], a, q.life * .2);
    else if (q.k === 'line') F.line(q.x, q.y, q.x - q.vx * 3, q.y, 1, v[0], a);
    else if (q.k === 'spark') { FG(1.4); F.line(q.x, q.y, q.x - q.vx * 2.2, q.y - q.vy * 2.2, 1.3, v[0], a); FA(); }
    else if (q.k === 'ring') { FG(1.3); F.ring(q.x, q.y, q.r * (1.4 - k * .9), 1.6 * k + .4, v[0], k); FA(); }
    else if (q.k === 'streak') { const an = Math.atan2(q.vy, q.vx), L = q.r * (1.3 - k * .3); FG(1.6); F.line(q.x - Math.cos(an) * L, q.y - Math.sin(an) * L, q.x + Math.cos(an) * L, q.y + Math.sin(an) * L, 2.2 * k + .3, v[0], k); FA(); }
    else if (q.k === 'text') { g.globalAlpha = Math.min(1, k * 1.4); txt(q.s, q.x, q.y, 7, q.c); g.globalAlpha = 1; }
    else F.circle(q.x, q.y, q.r * (q.k === 'puff' ? .6 + k * .6 : 1), v[0], a);
  }
}
// 공기 중의 것: 낮엔 꽃가루, 저녁엔 반딧불이(진짜 작은 등불)
const dot = (x, y, s, c, a) => HDMODE ? RR.fx.circle(x + s / 2, y + s / 2, s * .5, c, a) : RR.fx.rect(x, y, s, s, c, a);
const AMB = [...Array(26)].map((_, i) => ({ x: hash(i, 21), y: hash(i, 22), s: .3 + hash(i, 23) * .7 }));
function drawAmbient(th, camX, camY) {
  const { vw, vh } = view, t = Loop.frame, F = RR.fx;
  for (const a of AMB) {
    const x = ((a.x * vw - camX * .6 * a.s + Math.sin(t * .01 + a.y * 9) * 20) % vw + vw) % vw, y = ((a.y * vh + t * .15 * a.s - camY * .3) % vh + vh) % vh;
    const X = camX + Math.round(x), Y = camY + Math.round(y);
    if (th.amb === 'firefly') { const k = Math.abs(Math.sin(t * .04 + a.x * 30)); if (k > .3) { FA(); dot(X, Y, 2, 0xfff2b0, k); if (a.s > .62) lite(X + 1, Y + 1, 0xffe68c, 22, .5 * k, 'glow', .3); } }
    else if (th.amb === 'snow') { const Ys = camY + Math.round(((a.y * vh + t * .55 * a.s - camY * .3) % vh + vh) % vh), Xs = X + Math.round(Math.sin(t * .03 + a.x * 20) * 6); FA(); dot(Xs, Ys, a.s > .55 ? 2 : 1.2, 0xffffff, a.s > .55 ? .85 : .6); }
    else if (th.amb === 'spore') { const Ye = camY + Math.round(((a.y * vh - t * .2 * a.s - camY * .3) % vh + vh) % vh), Xe = X + Math.round(Math.sin(t * .03 + a.x * 20) * 8), k = .5 + .5 * Math.sin(t * .06 + a.x * 50); FA(); dot(Xe, Ye, a.s > .6 ? 2 : 1.2, a.x > .5 ? 0xffb0e0 : 0xc8ffb0, .35 + k * .45); }
    else if (th.amb === 'ember') { const Ye = camY + Math.round(((a.y * vh - t * .45 * a.s - camY * .3) % vh + vh) % vh), Xe = X + Math.round(Math.sin(t * .04 + a.x * 20) * 6), k = .5 + .5 * Math.sin(t * .1 + a.x * 50); FG(1.4); dot(Xe, Ye, a.s > .6 ? 1.6 : 1, k > .5 ? 0xffb84a : 0xff6a3a, .5 + k * .4); }
    else if (th.amb === 'sand') { const Xs = camX + Math.round(((a.x * vw - t * 1.6 * a.s - camX * .6 * a.s) % vw + vw) % vw), Ys = Y + Math.round(Math.sin(t * .05 + a.x * 40) * 4); FA(); dot(Xs, Ys, a.s > .6 ? 1.6 : 1, 0xf8dca0, a.s > .6 ? .7 : .45); }
    else { FA(); dot(X, Y, a.s > .6 ? 2 : 1, 0xfffbe8, a.s > .6 ? .5 : .3); }
  }
}

const signW = str => { GL.font = '6.5px Jua, sans-serif'; return Math.ceil(GL.measureText(str).width) + 10; };
const TITLE_MAP = buildMap({ w: 48, h: 17, paint: [['rect', 0, 14, 48, 17, '#'], ['line', 6, 10, 3, '='], ['line', 38, 9, 3, '=']] });
let RR = null;   // 이번 프레임의 pixelcore 렌더러 (batch · fx · addLight)
// 물살: 흐르는 쪽으로 달리는 하얀 줄
function drawFlows() {
  const t = Loop.frame; g.lineCap = 'round';
  for (const f of W.flows) { const w = f.x1 - f.x0, h = f.y1 - f.y0, n = Math.ceil(w * h / 900); if (f.x1 < Cam.x - 20 || f.x0 > Cam.x + view.vw + 20) continue;
    for (let i = 0; i < n; i++) { const L = 14 + hash(i, 3) * 18, sp = 2.2 + hash(i, 5) * 1.4, u = f.dx ? ((t * sp * f.dx + hash(i, 1) * w) % w + w) % w : hash(i, 1) * w, v = f.dy ? ((t * sp * f.dy + hash(i, 2) * h) % h + h) % h : hash(i, 2) * h, x = f.x0 + u, y = f.y0 + v + (f.dx ? Math.sin(u * .05 + i) * 3 : 0);
      if (x < Cam.x - 40 || x > Cam.x + view.vw + 40 || solidT(W.map.get(Math.floor(x / T), Math.floor(y / T)))) continue; g.strokeStyle = `rgba(235,252,255,${.25 + hash(i, 7) * .4})`; g.lineWidth = .8 + hash(i, 8); g.beginPath(); g.moveTo(x, y); g.lineTo(x - f.dx * L, y - f.dy * L); g.stroke(); } }
}
// 먹물·어둠: 주인공 둘레만 보인다
function drawInk(x, y, w, h) {
  const q = W.ink; if (!q) return; const a = Math.min(1, q.t / 20, (q.dur - q.t) / 26) * .93, r = 74, X = cx(P), Y = cy(P);
  const gr = g.createRadialGradient(X, Y, 26, X, Y, r); gr.addColorStop(0, 'rgba(18,8,40,0)'); gr.addColorStop(1, `rgba(18,8,40,${a})`); g.fillStyle = gr; g.fillRect(x - 2, y - 2, w + 4, h + 4);
}
function render() {
  if (scene === 'map') return renderMap();
  if (HDMODE) return renderHD();
  const { vw, vh, scale: ps } = view;
  // 1) 게임 화면: pixelcore가 구운 레이어에 빛을 계산해 그린다. 캐릭터와 이펙트는 그 위에 매 프레임 찍는다
  g = GL; GL.setTransform(1, 0, 0, 1, 0, 0); GL.clearRect(0, 0, LR.width, LR.height); GL.imageSmoothingEnabled = false; TQ.length = 0;
  const title = isMenu();
  const camX = title ? Math.round(TITLE_MAP.pw / 2 - vw / 2) : Math.round(Cam.x + Cam.sx), camY = title ? TITLE_MAP.ph - vh : Math.round(Cam.y + Cam.sy);
  RR = GFX.begin(camX, camY, Loop.frame / 60);
  g.save(); g.translate(-camX, -camY);
  if (title) { drawTitle(); drawAmbient(THEMES.meadow, camX, camY); }
  else {
    const th = (THEMES[W.area.theme] || THEMES.sky);
    for (const sg of W.signs) if (Math.abs(sg.x - Cam.x - vw / 2) < vw) drawSign(sg);
    for (const d of W.doors) drawDoor(d);
    drawLava(); drawVents(); drawDevices(); PROP.draw(g, camX, vw, Loop.frame);
    const vis = o => Math.abs(cx(o) - Cam.x - vw / 2) < vw * .7;
    for (const it of W.items) if (vis(it)) drawItem(it);
    for (const e of W.enemies) if (vis(e)) { drawEnemy(e); if (e.trap > 0) bubbleBall(g, cx(e), cy(e), Math.max(e.w, e.h) * .72 + 3, e.t); }
    if (W.kos) for (const k of W.kos) drawEnemy(k);
    if (W.boss) drawBoss(W.boss);
    for (const s of W.eshots) drawEShot(s);
    drawGeysers();
    if (!(P.inv > 0 && P.state !== 'roll' && P.state !== 'guard' && (P.inv >> 2) % 2)) drawKarbai(P);
    PROP.drawFront(g, camX, vw, Loop.frame);
    drawHint();
    for (const s of W.shots) drawShot(s);
    drawFX();
    if (W.sea < Infinity) { const y0 = Math.max(camY, W.sea); GL.fillStyle = 'rgba(40,130,230,.3)'; GL.fillRect(camX, y0, vw + 2, vh); GL.fillStyle = '#e8fbff'; GL.fillRect(camX, W.sea, vw + 2, 1); drawFlows(); drawInk(camX, camY, vw, vh); PROP.drawDark(g, camX, camY, vw, vh, Loop.frame); } else { drawAmbient(th, camX, camY); if (W.area.dark) PROP.drawDark(g, camX, camY, vw, vh, Loop.frame); }
    if (W.showHit) {
      g.lineWidth = 1; g.strokeStyle = '#00ff9c'; g.strokeRect(P.x, P.y, P.w, P.h);
      g.strokeStyle = '#ff5a5a'; for (const e of W.enemies) g.strokeRect(e.x, e.y, e.w, e.h); if (W.boss) g.strokeRect(W.boss.x, W.boss.y, W.boss.w, W.boss.h);
      g.strokeStyle = '#ffe066'; for (const s of W.shots) g.strokeRect(s.x, s.y, s.w, s.h);
    }
  }
  g.restore();
  GFX.end();
  // 2) 겹침 캔버스: 아직 2D로 그리는 것들 + 글자
  G0.setTransform(1, 0, 0, 1, 0, 0); G0.clearRect(0, 0, cv.width, cv.height); G0.imageSmoothingEnabled = false;
  G0.drawImage(LR, view.ox, view.oy, LR.width * ps, LR.height * ps);
  if (Loop.flash > 0 && !title) { G0.fillStyle = `rgba(255,250,230,${Math.min(.8, Loop.flash)})`; G0.fillRect(0, 0, cv.width, cv.height); }
  // 3) HUD와 글자는 고해상도로 선명하게
  g = G0; G0.setTransform(ps, 0, 0, ps, view.ox, view.oy); G0.imageSmoothingEnabled = true;
  for (const o of TQ) drawText(o);
  drawUI();
}
function drawUI() {
  // HUD·메뉴는 화면 높이 236 기준의 별도 배율로 (도트 배율과 무관하게 크기 유지)
  const hs = cv.height / (HDMODE ? 262 : 236), keep = { vw: view.vw, vh: view.vh }, ps = view.scale;
  view.vw = cv.width / hs; view.vh = cv.height / hs; G0.setTransform(hs, 0, 0, hs, 0, 0);
  if (scene === 'title') drawTitleUI();
  const pic = f => f();   // 이야기 그림도 매끈하게
  if (scene === 'story') pic(() => (story.set === 'w1' ? drawWorld1 : story.set === 'w2' ? drawWorld2 : story.set === 'w3' ? drawWorld3 : story.set === 'w4' ? drawWorld4 : story.set === 'f2' ? drawFight2 : story.set === 'f3' ? drawFight3 : drawStory)(G0, story.i, story.t, view.vw, view.vh, story.set !== 'intro' ? drawArmored : (n, x, y, h, flip) => { const F = HERO_HD.frames[n]; if (F) drawAtlas(n, x, y - h / 2, h * F.w / F.h, flip, G0.globalAlpha); }, Input.device === 'keyboard' ? 'Space: 다음' : Input.device === 'pad' ? 'A: 다음' : '화면을 터치하면 넘어가요'));
  const okText = Input.device === 'keyboard' ? 'Space: 다음' : Input.device === 'pad' ? 'A: 다음' : '화면을 터치하면 넘어가요';
  if (scene === 'rescue') pic(() => drawRescue(G0, rescue, view.vw, view.vh, drawArmored, okText, hpOf));
  if (scene === 'album' && album.kit === album.kits - 1) drawGlassAlbum(G0, { sel: album.sel, t: album.t, kits: album.kits, own: glassOwn(), total: crystalSum(), wear: WEAR.k }, view.vw, view.vh, (k, x, y, h) => drawArmored('taunt', x, y, h, false, armorMask, false, k), Input.device === 'keyboard' ? 'Space를 누르면' : Input.device === 'pad' ? 'A를 누르면' : '한 번 더 누르면');
  else if (scene === 'album') drawAlbum(G0, album, view.vw, view.vh, drawArmored, Input.device === 'keyboard' ? 'Space: 그때 이야기 다시 보기' : Input.device === 'pad' ? 'A: 그때 이야기 다시 보기' : '한 번 더 누르면 그때 이야기를 볼 수 있어요', hpOf);
  if (!isMenu()) {
    drawHUD();
    if (W.showHit) txt(`FPS ${Loop.fps} · ${P.state} · ${P.x.toFixed(0)},${P.y.toFixed(0)} · 입력 ${Input.device} · ×${ps}`, 8, 46, 8.5, '#c8ffe8', 'left');
  }
  if (scene === 'pause') { g.fillStyle = 'rgba(10,22,32,.35)'; g.fillRect(0, 0, view.vw, view.vh); }
  if (scene === 'clear' && W.rush) {
    g.fillStyle = 'rgba(10,22,32,.55)'; g.fillRect(0, 0, view.vw, view.vh); const r = W.rush, x = view.vw / 2, y = view.vh * .3, ok = Input.device === 'keyboard' ? 'Space' : Input.device === 'pad' ? 'A' : 'A 버튼';
    txt('보스 아홉을 모두 이겼어요!', x, y, 24, '#ffcc33'); txt(`기록 ${fmt(W.time)}  ·  최고 ${fmt(Save.data.rush[r.w])}`, x, y + 32, 12); if (r.rec && !r.first) txt('새 기록이에요!', x, y + 52, 13, '#ff9ad0'); txt(`${ok}: 지도로`, x, y + 78, 12, '#ffe066');
  } else if (scene === 'clear') {
    g.fillStyle = 'rgba(10,22,32,.55)'; g.fillRect(0, 0, view.vw, view.vh);
    if (W.gotG || W.gotT) { const x = view.vw / 2, y = view.vh * .3 + 122; g.fillStyle = 'rgba(255,204,51,.2)'; rrect(g, x - 118, y - 17, 236, 34, 10); g.fill(); g.strokeStyle = '#ffcc33'; g.lineWidth = 1.6; g.stroke(); if (W.gotG) { drawGlasses(g, W.gotG, x - 88, y, .62); txt(`새 썬글라스! ${GLASS[W.gotG].name}`, x + 20, y + .5, 12, '#ffffff'); } else txt('★ 목표 시간 성공! 시간의 별을 받았어요', x, y + .5, 12, '#ffe066'); }
    const s = Save.stage(W.stage.id);
    const S3 = W.st3; txt('스테이지 클리어!', view.vw / 2, view.vh * .3 - (S3 ? 42 : 0), 30, '#ffcc33');
    if (S3) [[S3.coin, `코인 ${Math.floor(S3.n / S3.t * 100)}%`, '80% 모으기'], [S3.combo, `${W.tl.combo}연속`, '10연속 해 보기'], [S3.safe, S3.safe ? '안 쓰러짐' : `${W.tl.fell}번 쓰러짐`, '안 쓰러지기']].forEach(([ok, a, b], i) => { const x = view.vw / 2 + (i - 1) * 84, t = W.cleared - 14 - i * 14, k = t < 0 ? 0 : t < 8 ? 1.6 - t * .075 : 1; txt(ok && k ? '★' : '☆', x, view.vh * .3 - 13, 26 * (ok && k || 1), ok && k ? '#ffd23a' : '#8aa0b8'); txt(a, x, view.vh * .3 + 7, 10, ok ? '#ffffff' : '#c8d4e0'); txt(b, x, view.vh * .3 + 18, 7.5, ok ? '#ffe98a' : '#9ab0c4'); });
    txt(`기록 ${fmt(W.time)}  ·  최고 ${fmt(s.best)}`, view.vw / 2, view.vh * .3 + 32, 12);
    txt(`스타 크리스탈 ${s.crystals.length} / ${W.stage.crystals}`, view.vw / 2, view.vh * .3 + 50, 12, '#8ff0ff');
    const nx = nextStage(W.stage.id), ok = Input.device === 'keyboard' ? 'Space' : Input.device === 'pad' ? 'A' : 'A 버튼';
    if (nx) { txt(`${ok}: 지도로`, view.vw / 2, view.vh * .3 + 74, 13, '#ffe066'); txt(`${nx} ${STAGES[nx].name} 가는 길이 열려요!`, view.vw / 2, view.vh * .3 + 92, 9.5, '#e8fbff'); }
    else { txt('모든 스테이지를 깼어요! 고마워요', view.vw / 2, view.vh * .3 + 74, 12, '#ffe066'); txt(`${ok}: 지도로`, view.vw / 2, view.vh * .3 + 92, 11, '#e8fbff'); }
  }
  if (fade > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, fade)})`; g.fillRect(0, 0, view.vw, view.vh); }
  view.vw = keep.vw; view.vh = keep.vh;
  g = GL;
}
/* =========================================================
   HD 그리기 (Canvas2D, 1080p 기준)
   ========================================================= */
const TAU = Math.PI * 2;
const cssOf = (c, a = 1) => { const v = colN(c), n = v[0]; return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a * v[1]})`; };
// 빛: 색별로 한 번 만든 부드러운 원을 더하기 합성으로 찍는다
const GLOWC = new Map();
function glowHD(x, y, c, radius, intensity) {
  const n = colN(c)[0]; let cvs = GLOWC.get(n);
  if (!cvs) { cvs = document.createElement('canvas'); cvs.width = cvs.height = 64; const q = cvs.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, cssOf(n, 1)); gr.addColorStop(.35, cssOf(n, .45)); gr.addColorStop(1, cssOf(n, 0)); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); GLOWC.set(n, cvs); }
  const r = radius * .55, op = G0.globalCompositeOperation;
  G0.globalCompositeOperation = 'lighter'; G0.globalAlpha = Math.min(.9, intensity * .32);
  G0.drawImage(cvs, x - r, y - r, r * 2, r * 2);
  G0.globalAlpha = 1; G0.globalCompositeOperation = op;
}
// pixelcore의 fx·batch와 같은 모양의 Canvas2D 판 (이펙트 그리기 코드를 그대로 쓴다)
const HDRR = {
  fx: {
    // 더하기 합성은 밝은 하늘에서 하얗게 타 버리므로 HD에선 보통 합성 + 빛 번짐(glowHD)으로 나눈다
    style(o) { G0.globalCompositeOperation = o && o.blend === 'add' && W.area && /^(dusk|gloom)$/.test(W.area.theme) ? 'lighter' : 'source-over'; },
    circle(x, y, r, c, a = 1) { G0.fillStyle = cssOf(c, a); G0.beginPath(); G0.arc(x, y, Math.max(0, r), 0, TAU); G0.fill(); },
    ring(x, y, r, w, c, a = 1) { G0.strokeStyle = cssOf(c, a); G0.lineWidth = w; G0.beginPath(); G0.arc(x, y, Math.max(0, r), 0, TAU); G0.stroke(); },
    line(x1, y1, x2, y2, w, c, a = 1) { G0.strokeStyle = cssOf(c, a); G0.lineWidth = w; G0.lineCap = 'round'; G0.beginPath(); G0.moveTo(x1, y1); G0.lineTo(x2, y2); G0.stroke(); },
    rect(x, y, w, h, c, a = 1) { G0.fillStyle = cssOf(c, a); G0.fillRect(x, y, w, h); },
    tri(x1, y1, x2, y2, x3, y3, c, a = 1) { G0.fillStyle = cssOf(c, a); G0.beginPath(); G0.moveTo(x1, y1); G0.lineTo(x2, y2); G0.lineTo(x3, y3); G0.fill(); },
    star(x, y, r, c, a = 1) { G0.fillStyle = cssOf(c, a); sparkle(G0, x, y, r * .6); },
    ellipse(x, y, rx, ry, c, a = 1) { G0.fillStyle = cssOf(c, a); G0.beginPath(); G0.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); G0.fill(); },
    pixel(x, y, c, a = 1) { G0.fillStyle = cssOf(c, a); G0.beginPath(); G0.arc(x, y, .7, 0, TAU); G0.fill(); }
  },
  batch: {
    style() { G0.globalCompositeOperation = 'source-over'; },
    rect(x, y, w, h, c) { G0.fillStyle = cssOf(c); G0.fillRect(x, y, w, h); },
    circle(x, y, r, c) { const gr = G0.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.25, cssOf(c)); gr.addColorStop(1, cssOf(shadeN(c, .6))); G0.fillStyle = gr; G0.beginPath(); G0.arc(x, y, r, 0, TAU); G0.fill(); G0.strokeStyle = 'rgba(20,20,30,.8)'; G0.lineWidth = .6; G0.stroke(); }
  },
  addLight() { }
};
const shadeN = (c, k) => { const n = colN(c)[0]; return ((Math.round((n >> 16) * k)) << 16) | ((Math.round(((n >> 8) & 255) * k)) << 8) | Math.round((n & 255) * k); };

// ---- 주인공: 시트에서 뽑은 고해상도 그림 (아틀라스) ----
const HIMG = new Image(); let himgOK = false; HIMG.onload = () => { himgOK = true; }; HIMG.src = heroURL;
const AB_FRAMES = new Set(Object.keys(HERO_AB.frames));
// 머리장식(불꽃 머리·얼음 왕관·번개 왕관·머리띠·두건·모자·요리사 모자)을 이미 그린 능력 그림
const OWN_HAT = new Set(['fire1', 'fire2', 'fire4', 'ice1', 'ice2', 'ice4', 'spark1', 'spark2', 'spark3', 'fighter1', 'fighter2', 'fighter4', 'hammer1', 'hammer4', 'bomb1',
  'parasol1', 'parasol2', 'parasol3', 'parasol4', 'cook1', 'cook2', 'cook3', 'cook4']);
const HD_TINT = new Set(['stone', 'tornado', 'gravity']);
// 직접 그린 능력 디자인을 붙이는 능력 (이마 장식은 모든 능력)
const DESIGN_AB = new Set(['cutter', 'sword', 'beam', 'spark', 'ninja', 'gravity', 'stone', 'bomb', 'wing', 'fighter', 'tornado', 'fire', 'ice', 'hammer', 'parasol', 'cook', 'bubble', 'magnet', 'mirror']);
const HTINT = new Map();
// 능력 색 바꾸기: 민트색 몸(초록~청록 색상, 채도 있는 칸)을 능력 색 띠로 다시 칠한다
function heroTinted(n, ab) {
  const k = n + ':' + ab; let c = HTINT.get(k); if (c) return c;
  const F = HERO_HD.frames[n], ramp = AB_TINT[ab].map(h => hexRGB(h));
  c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const q = c.getContext('2d', { willReadFrequently: true });
  q.drawImage(HIMG, F.x, F.y, F.w, F.h, 0, 0, F.w, F.h);
  const im = q.getImageData(0, 0, F.w, F.h), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;
    const r = d[i], gg = d[i + 1], b = d[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
    if (mx - mn < 40 || gg < r + 20 || gg < b - 30) continue;   // 민트(초록 쪽) 칸만
    const l = (r * .3 + gg * .59 + b * .11) / 255, t = Math.min(2.999, Math.max(0, (l - .25) / .65 * 3)), j = Math.floor(t), f = t - j;
    const A = ramp[j], B = ramp[Math.min(3, j + 1)];
    d[i] = A[0] + (B[0] - A[0]) * f; d[i + 1] = A[1] + (B[1] - A[1]) * f; d[i + 2] = A[2] + (B[2] - A[2]) * f;
  }
  q.putImageData(im, 0, 0); HTINT.set(k, c); return c;
}
// 2단 점프 때 한 바퀴 공중제비 (앞으로 돈다)
const swimPose = p => p.swim && p.state === 'normal' && p.mouth.length === 0;
const swimRot = p => { const v = Math.hypot(p.vx, p.vy), a = v > .5 ? clamp(Math.atan2(p.vy, Math.abs(p.vx) + .4), -1.2, 1.2) + (v > 2 ? .95 : .7) : .12 + Math.sin(p.t * .05) * .06; p.swA = (p.swA || 0) + (a - (p.swA || 0)) * .16; return p.face * p.swA; };
const flipRot = p => (p.pl ? p.pa : 0) + flipRot0(p);
const flipRot0 = p => swimPose(p) ? swimRot(p) : p.djT > 0 && p.state === 'normal' && !p.on ? p.face * (1 - p.djT / 20) * Math.PI * 2 : 0;
function drawAtlas(n, x, y, w, flip, alpha = 1, rot = 0) {
  const F = HERO_HD.frames[n]; if (!F || !himgOK) return false; const h = w * F.h / F.w;
  G0.save(); G0.globalAlpha = alpha; G0.translate(x, y); if (rot) G0.rotate(rot); if (flip) G0.scale(-1, 1); G0.drawImage(HIMG, F.x, F.y, F.w, F.h, -w / 2, -h / 2, w, h); G0.restore(); return true;
}
// 섬광탄 대폭발: 폭발 직전 그림 → 하얀 섬광
function drawBangHD(q) {
  const k = 1 - q.life / q.max, r = Math.max(8, q.r);
  if (RETRO && newBG()) { const big = r > 12, fl = q.life > q.max - 3; if (fl) { G0.fillStyle = 'rgba(255,255,255,.8)'; G0.beginPath(); G0.arc(q.x, q.y, r * 1.5, 0, TAU); G0.fill(); } if (k < .75) art(G0, big ? 'explosion' : 'explosion.s', q.x, q.y, { i: Math.min(3, Math.floor(k * 5.4)) }); else { G0.globalAlpha = (1 - k) * 3; art(G0, 'smokepuff.s', q.x, q.y - k * 6, { i: Math.floor(k * 6) % 6, z: 1 }); G0.globalAlpha = 1; } return; }
  if (k < .45) drawAtlas('fx_det', q.x, q.y, r * (2.6 + k * 2), false, 1, k * .6);
  const R = r * (1.2 + k * 3.2), a = k < .3 ? k / .3 : 1 - (k - .3) / .7;
  const gr = G0.createRadialGradient(q.x, q.y, 0, q.x, q.y, R); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(.35, `rgba(255,246,200,${a * .8})`); gr.addColorStop(1, 'rgba(255,230,150,0)');
  G0.fillStyle = gr; G0.beginPath(); G0.arc(q.x, q.y, R, 0, TAU); G0.fill();
  G0.fillStyle = `rgba(255,252,230,${a * .9})`; G0.beginPath();
  for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + k, rr = i % 2 ? R * .28 : R * (1.05 + (i % 4 ? 0 : .25)); G0.lineTo(q.x + Math.cos(an) * rr, q.y + Math.sin(an) * rr); }
  G0.fill();
}
// 달리기: 시트의 달리기 그림은 다리가 늘 벌어진 채라서, 몸통만 쓰고 다리는 직접 그린다.
// 두 다리가 반 박자씩 어긋나게 앞뒤로 흔들려 몸 아래에서 교차한다 (앞으로 나가는 다리는 무릎을 굽히고, 땅을 차는 다리는 편다)
const RUN_BODY = { n: 'run2', cut: [[24, 94, 32, 60], [0, 102, 24, 60], [56, 102, 44, 60], [100, 96, 60, 60], [0, 62, 33, 42], [108, 62, 40, 36]],
  hip: [[62, 96], [78, 98]], sho: [[48, 84], [90, 90]] };
const LEGLESS = new Map();
function leglessBody(ab, m = armorMask) {
  const k = (ab || '-') + ':' + m + (W.bare ? 'b' : WEAR.k ? 'g' + WEAR.k : ''); let c = LEGLESS.get(k); if (c) return c;
  const F = HERO_HD.frames[RUN_BODY.n]; c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const q = c.getContext('2d');
  const B = ab && heroBase0(RUN_BODY.n, ab); if (B) q.drawImage(B, 0, 0); else q.drawImage(HIMG, F.x, F.y, F.w, F.h, 0, 0, F.w, F.h);
  for (const r of RUN_BODY.cut) q.clearRect(r[0], r[1], r[2], r[3]);
  // 몸통 위에 걸쳐 있던 뒷팔 소매(흰 띠)를 몸 색으로 덮는다
  const im = q.getImageData(26, 62, 30, 40), d = im.data, body = ab && HD_TINT.has(ab) && AB_TINT[ab] ? hexRGB(AB_TINT[ab][2]) : [176, 242, 222];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40 && d[i] > 170 && d[i + 1] > 170 && d[i + 2] > 170 && Math.abs(d[i] - d[i + 1]) < 30) { d[i] = body[0]; d[i + 1] = body[1]; d[i + 2] = body[2]; }
  q.putImageData(im, 26, 62); if (m) paintArmor(q, heroPixels(RUN_BODY.n), F, m, !ab, false); if (W.bare) bareFace(q, RUN_BODY.n); else if (WEAR.k) bareFace(q, RUN_BODY.n, WEAR.k);
  LEGLESS.set(k, c); return c;
}
// 팔: 다리와 반대로 앞뒤로 힘차게 흔든다 (팔꿈치는 직각으로 굽힘)
function runArm(q, sx, sy, ps, far) {
  const u = 1.05 * Math.sin(ps), L1 = 15, L2 = 13, line = far ? '#123832' : '#184840', skin = far ? '#8ccfbe' : '#b8f8e8';
  const ex = sx + Math.sin(u) * L1, ey = sy + Math.cos(u) * L1, f = u + 1.55, hx = ex + Math.sin(f) * L2, hy = ey + Math.cos(f) * L2;
  q.lineCap = 'round'; q.lineJoin = 'round';
  q.beginPath(); q.moveTo(sx, sy); q.lineTo(ex, ey); q.lineTo(hx, hy);
  q.strokeStyle = line; q.lineWidth = 10; q.stroke(); q.strokeStyle = skin; q.lineWidth = 6; q.stroke();
  q.fillStyle = line; q.beginPath(); q.arc(hx, hy, 15.5, 0, TAU); q.fill();
  const au = armorMask & 2; q.fillStyle = au ? far ? '#c08a2c' : '#ffd658' : far ? '#c8ccd4' : '#ffffff'; q.beginPath(); q.arc(hx, hy, 13, 0, TAU); q.fill();
  q.fillStyle = au ? far ? '#8a5c18' : '#e09a2a' : far ? '#9aa0ac' : '#d4d8e0'; q.beginPath(); q.arc(hx + 3, hy + 3.5, 8.5, .2, 2.4); q.fill();
  q.strokeStyle = line; q.lineWidth = 2.2; q.beginPath(); q.arc(hx - 1, hy - 1, 6.5, -1.9, .2); q.stroke();
  return [hx, hy];
}
function runLeg(q, hx, hy, ps, far, ab) {
  const { a, bend } = runStride(ps), L1 = 19, L2 = 18;
  const kx = hx + Math.sin(a) * L1, ky = hy + Math.cos(a) * L1, sh = a - bend, ax = kx + Math.sin(sh) * L2, ay = ky + Math.cos(sh) * L2;
  const R = ab && HD_TINT.has(ab) && AB_TINT[ab], skin = R ? (far ? R[2] : R[3]) : armorMask & 1 && !ab ? far ? '#a4b8d4' : '#e4effc' : far ? '#8ccfbe' : '#b8f8e8', line = far ? '#123832' : '#184840';
  q.lineCap = 'round'; q.lineJoin = 'round';
  q.beginPath(); q.moveTo(hx, hy); q.lineTo(kx, ky); q.lineTo(ax, ay);
  q.strokeStyle = line; q.lineWidth = 11; q.stroke(); q.strokeStyle = skin; q.lineWidth = 7; q.stroke();
  // 양말
  q.fillStyle = line; q.beginPath(); q.arc(ax, ay, 6.6, 0, TAU); q.fill(); q.fillStyle = far ? '#d8dce4' : '#f8f8f8'; q.beginPath(); q.arc(ax, ay, 4.6, 0, TAU); q.fill();
  // 운동화: 발끝이 앞. 차고 나갈 땐 발끝이 아래, 앞으로 뻗을 땐 발끝이 위
  q.save(); q.translate(ax, ay + 3); q.rotate(clamp(-sh * .75 + .05, -.7, .9));
  q.fillStyle = line; q.beginPath(); q.ellipse(8, 1.5, 17, 9.5, 0, 0, TAU); q.fill();
  const au = armorMask & 1; q.fillStyle = au ? far ? '#b07820' : '#ffc93e' : far ? '#7a1a34' : '#c02848'; q.beginPath(); q.ellipse(8, .4, 15, 7.4, 0, 0, TAU); q.fill();
  q.fillStyle = far ? '#a0a4b0' : '#f0f0f4'; q.fillRect(-5, 5, 26, 3.2);
  q.strokeStyle = far ? '#c8c8d0' : '#ffffff'; q.lineWidth = 3; q.beginPath(); q.moveTo(3, -5); q.lineTo(9, 3.5); q.stroke();
  q.restore();
}
// 그림자 주인공: 작은 캔버스에 주인공을 그린 뒤 어둡게 칠해 옮긴다 (3-9, 이야기)
const SHC = document.createElement('canvas'), SHQ = SHC.getContext('2d'); SHC.width = SHC.height = 360;
const SHTONE = { dark: ['rgba(74,54,160,.74)', 'rgba(20,12,56,.86)', '#a88cff'], mad: ['rgba(140,30,100,.74)', 'rgba(34,8,44,.86)', '#ff7ab8'], calm: ['rgba(190,180,255,.42)', 'rgba(110,90,210,.5)', '#ffffff'] };
SHADE.draw = (g, o, x, y, s = 1, mode = 'dark', a = 1) => {
  const c = SHTONE[mode]; if (!HDMODE || !himgOK) { g.save(); g.globalAlpha = a; g.fillStyle = '#241a54'; g.beginPath(); g.arc(x, y - 9 * s, 9 * s, 0, Math.PI * 2); g.fill(); g.restore(); return; }
  const q = SHQ, st = o.state === 'guard' || o.state === 'roll' || o.state === 'swallow' || o.state === 'burn' ? 'normal' : o.state; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, 360, 360); q.setTransform(5, 0, 0, 5, 180, 288);
  const keep = G0, eye = []; G0 = q; try { drawHeroHD({ eyeM: eye, t: 0, anim: 0, abT: 0, vx: 0, vy: 0, on: true, face: 1, combo: 1, spinT: 0, slideT: 0, djT: 0, ability: null, ...o, state: st, sqx: 1, sqy: 1, mouth: [], candy: 0, swim: false, w: 14, h: 14, x: -7, y: -14 }); } finally { G0 = keep; }
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; const G = q.createLinearGradient(0, 150, 0, 290); G.addColorStop(0, c[0]); G.addColorStop(1, c[1]); q.fillStyle = G; q.fillRect(0, 0, 360, 360);
  if (eye.length && mode !== 'calm') { const [M, X, Y, w, h] = eye; q.globalCompositeOperation = 'source-over'; q.setTransform(M); q.fillStyle = mode === 'mad' ? '#ff4a7a' : '#d8c4ff'; q.strokeStyle = '#ffffff'; q.lineWidth = .35; for (const d of [-1, 1]) { q.beginPath(); q.moveTo(X + d * w * .27 - w * .2, Y - h * .3 + (d < 0 ? 0 : h * .06)); q.lineTo(X + d * w * .27 + w * .2, Y - h * .3 + (d < 0 ? h * .06 : 0)); q.lineTo(X + d * w * .27 + w * .13, Y + h * .26); q.lineTo(X + d * w * .27 - w * .1, Y + h * .26); q.closePath(); q.fill(); q.stroke(); } q.setTransform(1, 0, 0, 1, 0, 0); }
  g.save(); g.globalAlpha *= a; g.shadowColor = c[2]; g.shadowBlur = 10; g.drawImage(SHC, x - 36 * s, y - 57.6 * s, 72 * s, 72 * s); g.restore();
};
function drawHeroHD(p, scale = 1) {
  if (!himgOK) return;
  let n = heroFrame(p); if (!HERO_HD.frames[n]) n = 'idle';
  const swims = swimPose(p); if (swims) n = Math.hypot(p.vx, p.vy) > .5 ? 'run2' : 'jump2';
  const legRun = /^run\d$/.test(n) && !!HERO_HD.frames[RUN_BODY.n]; if (legRun) n = RUN_BODY.n;
  const F = HERO_HD.frames[n], U = HERO_HD.pxu, t = Loop.frame;
  const idle = n === 'idle' || n === 'full' || /^[a-z]+4$/.test(n);
  const bob = idle && Math.floor(t / 26) % 2 ? -.8 : 0;
  let sx = p.sqx || 1, sy = p.sqy || 1;
  if (p.mouth && p.mouth.length > 1) { const k = Math.min(5, p.mouth.length) - 1; sx *= 1 + k * .07; sy *= 1 + k * .04; }
  if (p.state === 'swallow') { const k = Math.sin(p.swT * .6) * .12; sx *= 1 + k; sy *= 1 - k; }
  const q8 = Math.PI / 4, rot = p.state === 'roll' ? p.face * Math.round((18 - p.rollT) * .35 / q8) * q8 : p.state === 'spin' && (n === 'spin' || n === 'spin1') ? p.face * (Math.floor((30 - p.spinT) / 2) % 8) * q8 : flipRot(p);
  const fx = p.x + p.w / 2, fy = p.y + p.h + 1 + bob, wU = F.w / U, hU = F.h / U;
  const ab = p.ability;
  if (lit() && p.state !== 'swallow') {   // 진짜 빛의 무구: 금빛 기운과 몸을 도는 여덟 빛
    lite(fx, fy - 10, 0xffe28a, 44, .7, 'glow', .3); const A = G0.createRadialGradient(fx, fy - 11, 3, fx, fy - 11, 25); A.addColorStop(0, 'rgba(255,240,160,.6)'); A.addColorStop(1, 'rgba(255,220,110,0)'); G0.fillStyle = A; G0.beginPath(); G0.arc(fx, fy - 11, 25, 0, TAU); G0.fill();
    for (let i = 0; i < 8; i++) { const a = t * .045 + i * TAU / 8; G0.fillStyle = i % 2 ? '#fff6c8' : '#ffd84a'; sparkle(G0, fx + Math.cos(a) * 18, fy - 11 + Math.sin(a) * 9, 1.5 + .7 * Math.sin(t * .1 + i)); }
  }
  G0.save(); G0.translate(fx, fy);
  if (rot) { G0.translate(0, -hU * .45); G0.rotate(rot); G0.translate(0, hU * .45); }
  G0.scale((p.face < 0 ? -1 : 1) * sx * scale, sy * scale);
  const ox = -F.cx / U, oy = -hU;
  let by = 0, hand = F.fo ? [F.fo[0] - 14, F.fo[1]] : null;
  const inF = fn => { G0.save(); G0.translate(ox, oy + by); G0.scale(1 / U, 1 / U); fn(); G0.restore(); };
  const S = ab && DESIGN_AB.has(ab) ? (legRun ? shapeOf('run2#L', F, leglessBody(null, 0)) : shapeOf(n, F)) : null;
  if (legRun) {
    // 앞으로 기울인 몸 · 발이 땅을 찰 때 쑥 내려앉았다가 공중에서 떠오르는 반동 · 걸음마다 살짝 흔들리는 어깨
    const ps = swims ? (p.stroke || 0) * 2.2 : p.anim * RUN_CAD, air = Math.abs(Math.sin(ps)), lean = .13 + .05 * Math.sin(ps * 2);
    by = (-5 * air + 1.5) / U;
    const px = ox + 70 / U, py = oy + 110 / U;
    G0.translate(px, py); G0.rotate(lean); G0.scale(1 + .05 * (1 - air), 1 - .06 * (1 - air) + .03 * air); G0.translate(-px, -py);
    const [h0, h1] = RUN_BODY.hip, [s0, s1] = RUN_BODY.sho;
    if (S) inF(() => designBack(ab, S, p, t));
    inF(() => { runArm(G0, s0[0], s0[1], ps, true); runLeg(G0, h0[0], h0[1], ps + Math.PI, true, ab); });
    G0.drawImage(leglessBody(ab), ox, oy + by, wU, hU);
    inF(() => { runLeg(G0, h1[0], h1[1], ps, false, ab); hand = runArm(G0, s1[0], s1[1], ps + Math.PI, false); });
  } else {
    if (S) inF(() => designBack(ab, S, p, t));
    const B = heroBase(n, ab);
    if (B) G0.drawImage(B, ox, oy, wU, hU); else G0.drawImage(HIMG, F.x, F.y, F.w, F.h, ox, oy, wU, hU);
  }
  const HT = ab && ab !== 'bomb' && HERO_HD.frames['hat_' + ab];
  if (HT && F.gl && !OWN_HAT.has(n)) {
    const sg = HERO_HD.frames[HT.src].gl, k = clamp(F.gl[2] / sg[2], .85, 1.15);
    G0.drawImage(HIMG, HT.x, HT.y, HT.w, HT.h, ox + (F.gl[0] + HT.off[0] * k) / U, oy + by + (F.gl[1] + HT.off[1] * k) / U, HT.w * k / U, HT.h * k / U);
  }
  if (S) inF(() => designFront(ab, S, p, t, hand));
  if (p.eyeM && F.gl) p.eyeM.push(G0.getTransform(), ox + F.gl[0] / U, oy + by + F.gl[1] / U, F.gl[2] / U, F.gl[3] / U);
  const E = elem(p.ability);
  if (E.fx) { const X = ox + F.fo[0] / U, Y = oy + F.fo[1] / U;
    if (E.fx === 'burn' && (t >> 2) % 2) { G0.fillStyle = '#ffd04a'; G0.beginPath(); G0.arc(X, Y - 2, 1.6, 0, TAU); G0.fill(); G0.fillStyle = '#ff5a2a'; G0.beginPath(); G0.arc(X - .8, Y - 3.4, 1, 0, TAU); G0.fill(); }
    if (E.fx === 'chain' && t % 6 < 3) { G0.fillStyle = '#fff6a0'; sparkle(G0, X - 2, Y + 1, 1.6); sparkle(G0, X + 2.5, Y + 2.5, 1.4); }
    if (E.fx === 'freeze' && t % 20 < 4) { G0.fillStyle = '#ffffff'; sparkle(G0, X, Y, 1.8); }
    if (E.fx === 'pull' && t % 8 < 4) { G0.fillStyle = '#c9a0ff'; G0.beginPath(); G0.arc(X - 1.5, Y - 1.5, .8, 0, TAU); G0.arc(X + 2.5, Y + 2.5, .8, 0, TAU); G0.fill(); }
  }
  G0.restore();
  if (p.state === 'guard') { const m = kitNow(1); if (m) drawSuit(G0, m, fx + p.face * 8, fy - 9, .17, { kit: 1 }); }
  if (p.state === 'guard' || p.state === 'roll') { HDRR.fx.style({ blend: 'add' }); HDRR.fx.ring(fx, fy - 10, 13, 1, 0xa0e6ff, .8); HDRR.fx.style({}); lite(fx, fy - 10, 0xa0e6ff, 30, .6, 'glow', .3); }
  if (p.candy > 0) lite(fx, fy - 10, hslN(p.t * 12 % 360, .9, .7), 46, 1, 'point');
  if (p.state === 'swallow') lite(fx, fy - 10, 0xffffff, 50, 1.2, 'point');
}
// ---- 능력 모습: 만든 사람이 직접 그린 능력 디자인을 따른다 ----
// 그림마다 머리 뾰족 끝·등·앞 위치를 그림에서 바로 찾아(한 번만) 거기에 장식을 붙인다
const SHAPE = new Map();
function shapeOf(key, F, src) {
  let s = SHAPE.get(key); if (s) return s;
  const w = F.w, h = F.h, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true });
  if (src) q.drawImage(src, 0, 0); else q.drawImage(HIMG, F.x, F.y, w, h, 0, 0, w, h);
  const d = q.getImageData(0, 0, w, h).data, al = (x, y) => d[(y * w + x) * 4 + 3] > 128;
  const mint = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return false; const i = (y * w + x) * 4; return d[i + 3] > 128 && d[i + 1] > d[i] + 20 && d[i + 1] >= d[i + 2] - 30; };
  const nearMint = (x, y) => { for (let dy = 0; dy <= 6; dy++) for (let dx = -3; dx <= 3; dx++) if (mint(x + dx, y + dy)) return true; return false; };
  const [gx, gy, gw, gh] = F.gl || [w * .5, h * .33, w * .5, h * .25], cxH = gx - gw * .1, cyH = gy + gh * .1;
  const ylim = Math.min(h, Math.round(gy)), top = new Array(w).fill(-1), tips = [], R = 7;
  for (let x = 0; x < w; x++) for (let y = 0; y < ylim; y++) if (al(x, y)) { top[x] = y; break; }
  const dT = (x, t) => x < 0 || x >= w || top[x] < 0 ? 99 : top[x] - t;
  for (let x = 0; x < w; x++) {
    const t = top[x]; if (t < 0) continue; let ok = true;
    for (let dx = -R; dx <= R && ok; dx++) { const xx = x + dx; if (dx && xx >= 0 && xx < w && top[xx] >= 0 && (top[xx] < t || (top[xx] === t && dx < 0))) ok = false; }
    if (ok && Math.min(Math.max(dT(x - 9, t), dT(x - 12, t), dT(x - 15, t)), Math.max(dT(x + 9, t), dT(x + 12, t), dT(x + 15, t))) >= 5 && nearMint(x, t)) tips.push([x, t]);
  }
  const yl = Math.min(h, Math.round(gy + gh * .3)), left = new Array(h).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (al(x, y)) { left[y] = x; break; }
  const dL = (y, l) => y < 0 || y >= yl || left[y] < 0 ? 99 : left[y] - l;
  for (let y = 0; y < yl; y++) {
    const l = left[y]; if (l < 0 || l > gx - gw * .3) continue; let ok = true;
    for (let dy = -R; dy <= R && ok; dy++) { const yy = y + dy; if (dy && yy >= 0 && yy < yl && left[yy] >= 0 && (left[yy] < l || (left[yy] === l && dy > 0))) ok = false; }
    if (ok && Math.min(Math.max(dL(y - 9, l), dL(y - 12, l), dL(y - 15, l)), Math.max(dL(y + 9, l), dL(y + 12, l), dL(y + 15, l))) >= 5 && nearMint(l + 2, y - 3) && tips.every(p => Math.abs(p[0] - l) + Math.abs(p[1] - y) > 12)) tips.push([l, y]);
  }
  for (const p of tips) p.push(Math.atan2(p[1] - cyH, p[0] - cxH));
  const rowL = y => { y = clamp(Math.round(y), 0, h - 1); for (let x = 0; x < w; x++) if (mint(x, y)) return x; return gx - gw * .6; };
  const rowR = y => { y = clamp(Math.round(y), 0, h - 1); for (let x = w - 1; x >= 0; x--) if (mint(x, y)) return x; return gx + gw * .5; };
  let bot = h - 1; while (bot > 0 && ![...Array(w).keys()].some(x => al(x, bot))) bot--;
  s = { hasGl: !!F.gl, tips, gx, gy, gw, gh, rowL, rowR, bot, cxH, cyH, w, h }; SHAPE.set(key, s); return s;
}
// 이마 장식: 능력마다 관(머리띠)과 능력 모양의 보석. [관 색, 테두리 색, 보석 모양] — 관 색이 없으면 원래 머리띠·모자 위에 보석만 단다
const CIRCLET = {
  fire: ['#f2c040', '#7a4a10', 'flame'], ice: ['#e4f6ff', '#3a6a8a', 'snow'], spark: ['#f2c040', '#7a4a10', 'bolt'],
  cutter: ['#d6f4e0', '#1f5a36', 'moon'], sword: ['#e2e8f6', '#2d3a6a', 'blade'], beam: ['#c4a4ff', '#3a1a70', 'star'],
  mirror: ['#dce8ff', '#2a2a6a', 'mirror'], magnet: ['#e4eaf6', '#3a3f55', 'magnet'], stone: ['#b4a898', '#3a3430', 'rock'], bubble: ['#bfeeff', '#14507a', 'bubble'], bomb: ['#55556a', '#111118', 'bomb'], wing: ['#f2c040', '#7a4a10', 'wing'],
  ninja: ['#3a3a6a', '#141428', 'plate'], gravity: ['#6a44a8', '#1e0e40', 'diamond'], parasol: [null, '#8a2a4a', 'umbrella'],
  hammer: [null, '#5a3a1a', 'mallet'], fighter: [null, '#5a2a10', 'medal'], tornado: [null, '#2a5a70', 'swirl'], cook: [null, '#6a4a2a', 'spoon']
};
const crestXY = (ab, s) => ab === 'fighter' ? [s.gx + 8, s.gy - 5] : ab === 'tornado' ? [s.gx - s.gw * .08, s.gy - 7] : [s.gx - s.gw * .08, s.gy - 9];
// 몸 안쪽에만 칠하는 관 띠 (양옆의 작은 뾰족 장식까지)
function circletMark(q, s, c) {
  const [x0, y0] = crestXY('', s); q.save(); q.translate(s.gx, y0); q.rotate(-.04);
  q.fillStyle = c[1]; q.fillRect(-160, -6, 320, 12); q.fillStyle = c[0]; q.fillRect(-160, -4, 320, 8); q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect(-160, -3, 320, 2);
  q.restore();
  for (const d of [-1, 1]) { const x = x0 + d * 17; q.beginPath(); q.moveTo(x - 5, y0 - 4); q.lineTo(x, y0 - 13); q.lineTo(x + 5, y0 - 4); q.closePath(); q.fillStyle = c[0]; q.fill(); q.lineWidth = 2; q.strokeStyle = c[1]; q.lineJoin = 'round'; q.stroke(); }
}
// 관 가운데의 보석 (능력 모양)
function gemHD(q, kind, x, y, line, t, glow) {
  const ol = (w = 2.4) => { q.lineWidth = w; q.strokeStyle = line; q.lineJoin = 'round'; q.lineCap = 'round'; q.stroke(); };
  const jewel = (r, c0, c1) => { const g = q.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, c0); g.addColorStop(1, c1); return g; };
  const seat = (r, c) => { q.beginPath(); q.arc(x, y, r, 0, TAU); q.fillStyle = c; q.fill(); ol(); };
  if (kind === 'flame') { seat(9, '#f2c040'); q.beginPath(); q.moveTo(x, y - 13); q.quadraticCurveTo(x + 9, y - 3, x + 5, y + 5); q.quadraticCurveTo(x, y + 9, x - 5, y + 5); q.quadraticCurveTo(x - 8, y - 1, x - 3, y - 6); q.quadraticCurveTo(x - 1, y - 2, x, y - 13); q.fillStyle = jewel(10, '#ff7a3a', '#c01a10'); q.fill(); ol(2); q.beginPath(); q.moveTo(x, y - 4); q.quadraticCurveTo(x + 4, y + 1, x + 1, y + 5); q.quadraticCurveTo(x - 3, y + 3, x, y - 4); q.fillStyle = '#ffe066'; q.fill(); }
  else if (kind === 'snow') { seat(9, '#e4f6ff'); q.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2; q.moveTo(x, y); q.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); q.moveTo(x + Math.cos(a) * 7 + Math.cos(a + 1) * 3.5, y + Math.sin(a) * 7 + Math.sin(a + 1) * 3.5); q.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); q.lineTo(x + Math.cos(a) * 7 + Math.cos(a - 1) * 3.5, y + Math.sin(a) * 7 + Math.sin(a - 1) * 3.5); } q.lineWidth = 4.6; q.strokeStyle = line; q.stroke(); q.lineWidth = 2.2; q.strokeStyle = '#bfefff'; q.stroke(); q.beginPath(); q.arc(x, y, 3.4, 0, TAU); q.fillStyle = '#ffffff'; q.fill(); }
  else if (kind === 'bolt') { seat(9, '#f2c040'); q.beginPath(); q.moveTo(x + 3, y - 13); q.lineTo(x - 6, y + 1); q.lineTo(x - 1, y + 1); q.lineTo(x - 4, y + 12); q.lineTo(x + 7, y - 3); q.lineTo(x + 2, y - 3); q.closePath(); q.fillStyle = jewel(12, '#fff27a', '#f0a010'); q.fill(); ol(2.2); }
  else if (kind === 'mirror') handMirror(q, x, y - 3, 10, 0, t, false);
  else if (kind === 'magnet') { seat(9, '#ffe066'); horseshoe(q, x, y - 3, 11); }
  else if (kind === 'bubble') { seat(9.4, '#e8fbff'); q.beginPath(); q.arc(x, y - 1, 9, 0, TAU); q.fillStyle = jewel(9, '#8ae4ff', '#2a86d0'); q.fill(); ol(2.2); for (const [a, b, r] of [[-12, 4, 3], [12, 3, 3.6]]) { q.beginPath(); q.arc(x + a, y + b, r, 0, TAU); q.fillStyle = '#c8f4ff'; q.fill(); ol(1.8); } }
  else if (kind === 'moon') { seat(9, '#d6f4e0'); q.beginPath(); q.arc(x, y, 9, -2.4, 2.4); q.arc(x + 5, y - 1, 7, 2.2, -2.2, true); q.closePath(); q.fillStyle = jewel(10, '#7fe0a0', '#2a8a4a'); q.fill(); ol(2); }
  else if (kind === 'blade') { q.beginPath(); q.moveTo(x, y - 15); q.lineTo(x + 3.4, y - 9); q.lineTo(x + 3.4, y + 2); q.lineTo(x - 3.4, y + 2); q.lineTo(x - 3.4, y - 9); q.closePath(); q.fillStyle = '#f4f6fc'; q.fill(); ol(2); q.fillStyle = '#2d4a9a'; q.fillRect(x - 9, y + 1, 18, 4.5); q.beginPath(); q.rect(x - 9, y + 1, 18, 4.5); ol(1.8); q.beginPath(); q.arc(x, y + 9, 4.4, 0, TAU); q.fillStyle = jewel(5, '#6a9aff', '#1a3a9a'); q.fill(); ol(1.8); }
  else if (kind === 'star') { seat(9, '#c4a4ff'); star5Path(q, x, y, 12, Math.sin(t * .05) * .15); q.fillStyle = jewel(12, '#fff07a', '#e0a010'); q.fill(); ol(2); }
  else if (kind === 'rock') { q.beginPath(); [[0, -11], [9, -5], [8, 6], [0, 10], [-9, 6], [-8, -6]].forEach(([a, b]) => q.lineTo(x + a, y + b)); q.closePath(); q.fillStyle = jewel(11, '#e0a050', '#7a4a1a'); q.fill(); ol(); q.beginPath(); q.moveTo(x - 8, y - 6); q.lineTo(x, y - 1); q.lineTo(x + 9, y - 5); q.moveTo(x, y - 1); q.lineTo(x, y + 10); q.lineWidth = 1.4; q.strokeStyle = 'rgba(60,30,10,.7)'; q.stroke(); }
  else if (kind === 'bomb') { q.beginPath(); q.arc(x, y + 1, 9, 0, TAU); q.fillStyle = jewel(9, '#5a5a6a', '#14141c'); q.fill(); ol(); q.beginPath(); q.moveTo(x + 4, y - 7); q.quadraticCurveTo(x + 8, y - 12, x + 6, y - 15); q.lineWidth = 2.2; q.strokeStyle = '#8a6a30'; q.stroke(); if (t % 10 < 6) { burstPath(q, x + 6, y - 16, 4.5, 5, .45, t * .3); q.fillStyle = t % 4 < 2 ? '#ffd04a' : '#ff5a3c'; q.fill(); } }
  else if (kind === 'wing') { for (const d of [-1, 1]) { q.save(); q.translate(x + d * 7, y); q.scale(d, 1); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(6, -12, 16, -10); q.quadraticCurveTo(13, -6, 15, -4); q.quadraticCurveTo(10, -1, 12, 2); q.quadraticCurveTo(6, 4, 0, 3); q.closePath(); q.fillStyle = '#ffffff'; q.fill(); ol(2); q.restore(); } q.beginPath(); q.arc(x, y, 7.5, 0, TAU); q.fillStyle = jewel(8, '#7fd8ff', '#1a6aaa'); q.fill(); ol(); }
  else if (kind === 'plate') { q.beginPath(); q.roundRect(x - 15, y - 8, 30, 16, 3); q.fillStyle = '#c8d0e0'; q.fill(); ol(); q.fillStyle = '#8a94a8'; q.fillRect(x - 13, y + 3, 26, 2.5); shuriken(q, x, y - .5, 7, '#f4f6fc', '#1e1e34', t * .02); for (const d of [-11, 11]) { q.beginPath(); q.arc(x + d, y - 4, 1.4, 0, TAU); q.fillStyle = '#4a5468'; q.fill(); } }
  else if (kind === 'diamond') { const r = 12; q.beginPath(); q.moveTo(x, y - r); q.lineTo(x + r * .8, y); q.lineTo(x, y + r); q.lineTo(x - r * .8, y); q.closePath(); q.fillStyle = jewel(12, '#d8b8ff', '#5a2aa0'); q.fill(); ol(); q.beginPath(); q.moveTo(x, y - r * .6); q.lineTo(x, y + r * .6); q.moveTo(x - r * .5, y); q.lineTo(x + r * .5, y); q.lineWidth = 1.6; q.strokeStyle = '#ffffff'; q.stroke(); }
  else if (kind === 'umbrella') { seat(9, '#fff0f4'); q.beginPath(); q.moveTo(x - 10, y + 1); q.quadraticCurveTo(x, y - 14, x + 10, y + 1); q.quadraticCurveTo(x + 5, y - 2, x, y + 1); q.quadraticCurveTo(x - 5, y - 2, x - 10, y + 1); q.fillStyle = '#ff7a9a'; q.fill(); ol(2); q.beginPath(); q.moveTo(x, y + 1); q.lineTo(x, y + 8); q.quadraticCurveTo(x, y + 11, x + 3, y + 10); q.lineWidth = 2; q.strokeStyle = line; q.stroke(); }
  else if (kind === 'mallet') { seat(9, '#ffe0a0'); q.save(); q.translate(x, y); q.rotate(-.5); q.fillStyle = '#9a6a3a'; q.fillRect(-1.6, -3, 3.2, 13); q.beginPath(); q.roundRect(-8, -9, 16, 8, 2); q.fillStyle = '#c08850'; q.fill(); ol(2); q.restore(); }
  else if (kind === 'medal') { q.beginPath(); q.arc(x, y, 8.5, 0, TAU); q.fillStyle = jewel(9, '#ffe066', '#c08010'); q.fill(); ol(); star5Path(q, x, y + .5, 5, 0); q.fillStyle = '#e84040'; q.fill(); }
  else if (kind === 'swirl') { q.beginPath(); q.arc(x, y, 8.5, 0, TAU); q.fillStyle = jewel(9, '#bfefff', '#3aa0c8'); q.fill(); ol(); spiralPath(q, x, y, 6.5, t * .15, 1.6); q.lineWidth = 2; q.strokeStyle = '#ffffff'; q.stroke(); }
  else if (kind === 'spoon') { seat(9, '#ffffff'); q.save(); q.translate(x, y); q.rotate(.5); q.beginPath(); q.ellipse(0, -5, 3.4, 4.6, 0, 0, TAU); q.fillStyle = '#c8ccd8'; q.fill(); ol(1.6); q.fillRect(-1, -1, 2, 10); q.restore(); }
  // 반짝: 가끔 한 번씩, 변신 직후엔 크게
  const g = glow || ((t % 150) < 10 ? 1 - Math.abs((t % 150) - 5) / 5 : 0);
  if (g > 0) { q.save(); q.globalAlpha = Math.min(1, g); burstPath(q, x + 5, y - 5, 4 + 12 * g, 4, .2, 0); q.fillStyle = '#ffffff'; q.fill(); q.restore(); }
}
// 이마 장식 그리기 (+ 능력을 막 얻었을 때의 변신 반짝임)
function crestHD(ab, s, p, t) {
  const C = CIRCLET[ab]; if (!C || !s.hasGl) return;
  const [x, y] = crestXY(ab, s); let glow = 0;
  if (p.morphAb !== ab) { p.morphAb = ab; p.morphT = t; }
  const k = (t - p.morphT) / 50;
  if (k >= 0 && k < 1) {
    glow = 1.6 * (1 - k);
    const q = G0; q.save(); q.globalAlpha = (1 - k) * .95; q.strokeStyle = '#fff6c0'; q.lineWidth = 4.5;
    q.beginPath(); q.arc(x, y, 8 + k * 50, 0, TAU); q.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + k * 1.5, r1 = 10 + k * 24, r2 = r1 + 14 * (1 - k); q.beginPath(); q.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); q.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); q.stroke(); }
    q.restore();
  }
  G0.save(); const sc = k >= 0 && k < .3 ? 1 + .6 * Math.sin(k / .3 * Math.PI) : 1; G0.translate(x, y); G0.scale(sc, sc); G0.translate(-x, -y);
  gemHD(G0, C[2], x, y, C[1], t, glow); G0.restore();
}
// 몸 위에 그리는 무늬 (머리띠·돌 금): 몸 그림 안쪽에만 칠해진다
const MARKS = {
  stone(q, s) {
    q.lineCap = 'round'; q.lineJoin = 'round';
    s.tips.forEach(([x, y, a], i) => {
      const bx = -Math.cos(a), by = -Math.sin(a), nx = -by, ny = bx; let X = x + bx * 4, Y = y + by * 4; q.beginPath(); q.moveTo(X, Y);
      for (let k = 0; k < 4; k++) { const z = (k % 2 ? -1 : 1) * (i % 2 ? -1 : 1) * 4; X += bx * 7 + nx * z; Y += by * 7 + ny * z; q.lineTo(X, Y); if (k === 1) { q.lineTo(X + nx * 7 + bx * 3, Y + ny * 7 + by * 3); q.moveTo(X, Y); } }
      q.lineWidth = 3.4; q.strokeStyle = '#26221e'; q.stroke(); q.translate(1.2, 1.2); q.lineWidth = 1.2; q.strokeStyle = 'rgba(255,255,255,.45)'; q.stroke(); q.translate(-1.2, -1.2);
    });
  },
  tornado(q, s) {
    const y = s.gy - 7; q.save(); q.translate(s.gx, y); q.rotate(-.04);
    q.fillStyle = '#2a5a70'; q.fillRect(-160, -6, 320, 12); q.fillStyle = '#f4fbff'; q.fillRect(-160, -4, 320, 8); q.fillStyle = '#9ad8f0'; q.fillRect(-160, 1, 320, 2);
    q.restore();
  }
};
const HBASE = new Map(), HARM = new Map(), HPIX = new Map();
const heroPixels = n => { let v = HPIX.get(n); if (v) return v; const F = HERO_HD.frames[n], c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(HIMG, F.x, F.y, F.w, F.h, 0, 0, F.w, F.h); v = q.getImageData(0, 0, F.w, F.h); HPIX.set(n, v); return v; };
// 갑옷을 입은 그림: 능력이 없으면 온몸, 능력이 있으면 그 능력의 모습을 살리려고 장갑과 다리 보호대만
/** 필살기 장면의 큰 얼굴 */
function ultFace(q, x, y, h) {
  const n = ['charge2', 'guard0', 'idle'].find(k => HERO_HD.frames[k].gl), F = HERO_HD.frames[n]; if (!himgOK || !F) return; const c = heroBase(n, P.ability), k = h / 92; q.save(); q.imageSmoothingEnabled = false; q.translate(x, y);
  if (c) q.drawImage(c, 0, 0, F.w, F.h, -F.gl[0] * k, -F.gl[1] * k, F.w * k, F.h * k); else q.drawImage(HIMG, F.x, F.y, F.w, F.h, -F.gl[0] * k, -F.gl[1] * k, F.w * k, F.h * k); q.restore();
}
function heroArmored(n, ab, m) {
  const k = n + ':' + (ab || '-') + ':' + m; let c = HARM.get(k); if (c) return c; if (HARM.size > 220) HARM.clear();
  const F = HERO_HD.frames[n], B = heroBase0(n, ab); c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const q = c.getContext('2d', { willReadFrequently: true });
  if (B) q.drawImage(B, 0, 0); else q.drawImage(HIMG, F.x, F.y, F.w, F.h, 0, 0, F.w, F.h);
  paintArmor(q, heroPixels(n), F, m, !ab); HARM.set(k, c); return c;
}
/** 썬글라스를 벗은 얼굴(마지막 싸움에서 딱 한 번): 안경 자리를 몸 색으로 메우고 별빛 눈을 그린다 */
const FACES = new Map();
function faceOf(n) {
  let f = FACES.get(n); if (f !== undefined) return f; const F = HERO_HD.frames[n], w = F.w, h = F.h; if (!F.gl) { FACES.set(n, null); return null; }
  const d = heroPixels(n).data, [gx, gy, gw, gh] = F.gl, dk = (i, j) => { if (i < 0 || j < 0 || i >= w || j >= h) return false; const o = (j * w + i) * 4; return d[o + 3] > 100 && Math.max(d[o], d[o + 1], d[o + 2]) < 70; };
  const gray = o => { const a = Math.max(d[o], d[o + 1], d[o + 2]), b = Math.min(d[o], d[o + 1], d[o + 2]); return d[o + 3] > 100 && (a - b < 46 && a < 215 || a < 64); }, set = new Set(); let x0 = 1e9, y0 = 1e9, x1 = 0;
  for (let j = Math.max(2, Math.floor(gy - 3)); j < Math.min(h - 2, gy + gh * .75); j++) for (let i = Math.max(2, Math.floor(gx - gw / 2 - 4)); i < Math.min(w - 2, gx + gw / 2 + 4); i++) {
    let ok = true; for (const a of [-2, 0, 2]) for (const b of [-2, 0, 2]) if (!dk(i + a, j + b)) ok = false; if (!ok) continue;
    x0 = Math.min(x0, i); y0 = Math.min(y0, j); x1 = Math.max(x1, i); for (let a = -7; a < 8; a++) for (let b = -7; b < 8; b++) { const X = i + a, Y = j + b; if (X >= 0 && Y >= 0 && X < w && Y < h && gray((Y * w + X) * 4)) set.add(Y * w + X); }
  }
  f = set.size ? { set, x: x0 - 3, y: y0 - 3 } : null; FACES.set(n, f); return f;
}
function bareFace(q, n, gl = 0) {   // gl: 모은 썬글라스 번호면 그것을 씌운다
  const F = HERO_HD.frames[n], f = faceOf(n); if (!f) return; const im = q.getImageData(0, 0, F.w, F.h), d = im.data, at = (x, y) => { const o = (Math.round(y) * F.w + Math.round(x)) * 4; return [d[o], d[o + 1], d[o + 2]]; }; let c = at(f.x + 24, f.y - 7); if (Math.max(...c) < 110) c = [150, 244, 214];
  for (const o of f.set) { const x = o % F.w, k = o * 4; if (x > f.x + 61) { d[k + 3] = 0; continue; } d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } q.putImageData(im, 0, 0);
  q.save(); q.lineJoin = q.lineCap = 'round'; q.strokeStyle = '#0c1a18'; q.lineWidth = 3; q.beginPath(); q.moveTo(f.x + 60, f.y - 3); q.quadraticCurveTo(f.x + 63, f.y + 14, f.x + 57, f.y + 32); q.stroke();
  if (gl) { q.translate(f.x, f.y); GLASS[gl].d(q); q.restore(); return; }
  for (const [ex, ey, rx, ry] of [[20, 14, 11, 14.5], [46, 12.5, 9.4, 13.5]]) { const X = f.x + ex, Y = f.y + ey; q.fillStyle = '#ffffff'; q.lineWidth = 2.8; q.beginPath(); q.ellipse(X, Y, rx, ry, .06, 0, TAU); q.fill(); q.stroke(); q.save(); q.clip(); const G = q.createLinearGradient(0, Y - 10, 0, Y + 12); G.addColorStop(0, '#e07a1a'); G.addColorStop(.6, '#ffc83a'); G.addColorStop(1, '#fff2a0'); q.fillStyle = G; q.beginPath(); q.ellipse(X + 2.4, Y + 1.4, rx * .68, ry * .74, 0, 0, TAU); q.fill(); q.fillStyle = '#2a1408'; q.beginPath(); q.ellipse(X + 3, Y + 1, rx * .32, ry * .42, 0, 0, TAU); q.fill(); q.fillStyle = '#ffffff'; q.beginPath(); q.arc(X - .6, Y - 5, 3.3, 0, TAU); q.arc(X + 5, Y + 6, 1.7, 0, TAU); q.fill(); q.restore(); }
  q.lineWidth = 4; q.beginPath(); q.moveTo(f.x + 6, f.y - 5); q.lineTo(f.x + 30, f.y + .5); q.moveTo(f.x + 58, f.y - 5); q.lineTo(f.x + 39, f.y - .5); q.stroke(); q.restore();
}
const HBARE = new Map();
function bareHero(n, ab, m, gl = 0) {
  const k = n + ':' + (ab || '-') + ':' + m + ':' + gl; let c = HBARE.get(k); if (c) return c; if (HBARE.size > 160) HBARE.clear(); const F = HERO_HD.frames[n], B = m ? heroArmored(n, ab, m) : heroBase0(n, ab); c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const q = c.getContext('2d', { willReadFrequently: true });
  if (B) q.drawImage(B, 0, 0); else q.drawImage(HIMG, F.x, F.y, F.w, F.h, 0, 0, F.w, F.h); bareFace(q, n, gl); HBARE.set(k, c); return c;
}
const heroBase = (n, ab) => W.bare && himgOK && !n.startsWith('fx_') ? bareHero(n, ab, armorMask) : WEAR.k && himgOK && faceOf(n) ? bareHero(n, ab, armorMask, WEAR.k) : armorMask && himgOK && !n.startsWith('fx_') ? heroArmored(n, ab, armorMask) : heroBase0(n, ab);
// 이야기 장면용: 조각을 입은 주인공을 발 위치에 맞춰 그린다
function drawArmored(n, x, y, h, flip, m, bare, gl = WEAR.k) {
  const F = HERO_HD.frames[n]; if (!F || !himgOK) return; const s = h / 143, c = bare ? bareHero(n, null, m || 0) : gl && faceOf(n) ? bareHero(n, null, m || 0, gl) : m ? heroArmored(n, null, m) : heroBase0(n, null);
  G0.save(); G0.translate(x, y); G0.scale(flip ? -s : s, s); if (c) G0.drawImage(c, -F.cx, -F.h); else G0.drawImage(HIMG, F.x, F.y, F.w, F.h, -F.cx, -F.h, F.w, F.h); G0.restore();
}
function heroBase0(n, ab) {
  const F = HERO_HD.frames[n], tint = ab && HD_TINT.has(ab) && AB_TINT[ab] && !AB_FRAMES.has(n);
  const band = ab && F.gl && CIRCLET[ab] && CIRCLET[ab][0];
  if (!(ab && (MARKS[ab] || band))) return tint ? heroTinted(n, ab) : null;
  const k = n + ':' + ab; let c = HBASE.get(k); if (c) return c;
  if (HBASE.size > 160) HBASE.clear();
  c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const q = c.getContext('2d');
  if (tint) q.drawImage(heroTinted(n, ab), 0, 0); else q.drawImage(HIMG, F.x, F.y, F.w, F.h, 0, 0, F.w, F.h);
  const S = shapeOf(n, F);
  if (MARKS[ab]) { q.save(); q.globalCompositeOperation = 'source-atop'; MARKS[ab](q, S); q.restore(); }
  if (band) {   // 관 띠는 민트색 머리에만 (들어 올린 장갑·불꽃·얼음 위에는 안 칠함)
    const m = document.createElement('canvas'); m.width = F.w; m.height = F.h; const mq = m.getContext('2d', { willReadFrequently: true });
    mq.drawImage(HIMG, F.x, F.y, F.w, F.h, 0, 0, F.w, F.h); const fd = mq.getImageData(0, 0, F.w, F.h).data; mq.clearRect(0, 0, F.w, F.h);
    circletMark(mq, S, CIRCLET[ab]); const bi = mq.getImageData(0, 0, F.w, F.h), bd = bi.data;
    for (let i = 0; i < bd.length; i += 4) if (bd[i + 3] && !(fd[i + 3] > 128 && fd[i + 1] > fd[i] + 20 && fd[i + 1] >= fd[i + 2] - 30)) bd[i + 3] = 0;
    mq.putImageData(bi, 0, 0); q.drawImage(m, 0, 0);
  }
  HBASE.set(k, c); return c;
}
function shuriken(q, x, y, r, c1, c2, rot = 0) {
  q.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * .32 : r; q.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  q.closePath(); q.fillStyle = c1; q.fill(); q.lineWidth = 2.2; q.strokeStyle = c2; q.lineJoin = 'round'; q.stroke();
  q.fillStyle = c2; q.beginPath(); q.arc(x, y, r * .16, 0, TAU); q.fill();
}
function burstPath(q, x, y, r, rays, inner, rot) { q.beginPath(); for (let i = 0; i < rays * 2; i++) { const a = rot + i * Math.PI / rays, rr = i % 2 ? r * inner : r; q.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } q.closePath(); }
function spiralPath(q, x, y, r, rot, turns = 2.2) { q.beginPath(); for (let i = 0; i <= 36; i++) { const k = i / 36, a = rot + k * TAU * turns; q.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); } }
const stroke2 = (q, dark, lite, w1, w2) => { q.lineCap = 'round'; q.lineJoin = 'round'; q.lineWidth = w1; q.strokeStyle = dark; q.stroke(); q.lineWidth = w2; q.strokeStyle = lite; q.stroke(); };
// 등 뒤 망토 (닌자·그래비티)
function capeHD(q, s, p, t, c1, c2) {
  const run = Math.min(1, Math.abs(p.vx || 0) / 2.4), air = p.on === false ? 1 : 0, wv = Math.sin(t * (.12 + run * .2)) * (4 + run * 5);
  const nx = s.cxH - 14, ny = s.gy + s.gh * .55, L = Math.min(s.bot - 16, s.gy + s.gh * 1.9) - ny, bx = nx - 36 - run * 26 - air * 8;
  q.beginPath(); q.moveTo(nx + 30, ny + 8);
  q.quadraticCurveTo(nx - 20 - run * 10, ny - 2, bx + wv, ny + L * (1 - run * .3));
  const hem = 4; for (let i = 1; i <= hem; i++) { const k = i / hem, X = bx + wv + (nx + 12 - bx - wv) * k, Y = ny + L * (1 - run * .3) * (1 - k) + (L - 6) * k; q.lineTo(X - 4, Y + (i % 2 ? 7 : 0)); }
  q.quadraticCurveTo(nx + 22, ny + L * .45, nx + 30, ny + 8); q.closePath();
  q.fillStyle = c1; q.fill(); q.lineWidth = 3; q.strokeStyle = '#141420'; q.lineJoin = 'round'; q.stroke();
  q.beginPath(); q.moveTo(nx + 6, ny + 8); q.quadraticCurveTo(nx - 14, ny + L * .3, bx + 10 + wv * .8, ny + L * (.9 - run * .3));  q.lineWidth = 2.4; q.strokeStyle = c2; q.stroke();
}
// 깃털 날개 (뒤쪽 날개는 몸 뒤, 앞쪽 날개는 몸 위)
function wingHD(q, x, y, sc, rot, fill, line) {
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(sc, sc);
  q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(-14, -30, -44, -26); q.quadraticCurveTo(-50, -18, -44, -12);
  q.quadraticCurveTo(-48, -4, -40, 0); q.quadraticCurveTo(-42, 8, -32, 9); q.quadraticCurveTo(-30, 16, -20, 13); q.quadraticCurveTo(-12, 14, 0, 0); q.closePath();
  q.fillStyle = fill; q.fill(); q.lineWidth = 3; q.strokeStyle = line; q.lineJoin = 'round'; q.stroke();
  q.beginPath(); q.moveTo(-8, -4); q.quadraticCurveTo(-22, -10, -38, -10); q.moveTo(-8, 1); q.quadraticCurveTo(-20, 2, -30, 4); q.lineWidth = 1.8; q.stroke();
  q.restore();
}
// 칼날 뿔 (커터): 몸 뒤에서 옆으로 뻗는 초승달 날
function hornHD(q, x, y, dir, L) {
  q.beginPath(); q.moveTo(x, y - L * .22); q.quadraticCurveTo(x + dir * L * .55, y - L * .35, x + dir * L, y - L * .6);
  q.quadraticCurveTo(x + dir * L * .6, y + L * .02, x, y + L * .22); q.closePath();
  q.fillStyle = '#eefcf2'; q.fill(); q.lineWidth = 3; q.strokeStyle = '#1f5a36'; q.lineJoin = 'round'; q.stroke();
  q.beginPath(); q.moveTo(x + dir * L * .15, y - L * .08); q.quadraticCurveTo(x + dir * L * .55, y - L * .2, x + dir * L * .85, y - L * .5); q.lineWidth = 2.6; q.strokeStyle = '#3fbf6a'; q.stroke();
}
// 몸 그리기 전 (등 뒤에 붙는 것)
function designBack(ab, s, p, t) {
  const q = G0;
  if (ab === 'ninja') capeHD(q, s, p, t, '#3a3a6a', '#8a8ac8');
  else if (ab === 'gravity') capeHD(q, s, p, t, '#4a2a80', '#b88af8');
  else if (ab === 'wing') { const f = p.on === false ? Math.sin(t * .45) * .4 : Math.sin(t * .1) * .08, x = s.cxH - 8, y = s.gy + s.gh * .75;
    wingHD(q, x - 2, y - 10, 1.55, .6 - f * 1.2, '#c8d2e2', '#4a5468'); wingHD(q, x - 6, y + 2, 1.7, .22 - f, '#ffffff', '#4a5468'); }
  else if (ab === 'cutter') { const y = s.gy + s.gh * .45; hornHD(q, s.cxH - 10, y, -1, 66); const y2 = s.gy + s.gh * 1.2; hornHD(q, s.cxH - 6, y2, -1, 58); }
  else if (ab === 'sword') {
    q.save(); q.translate(s.cxH + 6, s.gy + s.gh * .7); q.rotate(Math.PI + .38);
    q.beginPath(); q.moveTo(0, -6); q.lineTo(64, -5.5); q.lineTo(80, 0); q.lineTo(64, 5.5); q.lineTo(0, 6); q.closePath(); q.fillStyle = '#eef2fc'; q.fill(); q.lineWidth = 3.2; q.strokeStyle = '#22305e'; q.lineJoin = 'round'; q.stroke();
    q.beginPath(); q.moveTo(20, 0); q.lineTo(70, 0); q.lineWidth = 2; q.strokeStyle = '#9aa8d0'; q.stroke();
    q.restore();
  }
}
// 몸 위 (머리 끝 장식·손 장식)
function designFront(ab, s, p, t, hand) {
  const q = G0, T = s.tips;
  if (ab === 'spark') T.forEach(([x, y, a], i) => { if ((t >> 2) % 3 === i % 3) return; const r = 11 + ((t + i * 5) >> 2) % 2 * 3, X = x + Math.cos(a) * 6, Y = y + Math.sin(a) * 6;
    burstPath(q, X, Y, r, 6, .4, t * .2 + i); q.fillStyle = '#fff4a0'; q.fill(); q.lineWidth = 2; q.strokeStyle = '#3a5ad8'; q.lineJoin = 'round'; q.stroke(); q.fillStyle = '#ffffff'; q.beginPath(); q.arc(X, Y, 2.2, 0, TAU); q.fill(); });
  else if (ab === 'sword') T.forEach(([x, y, a], i) => { const k = .7 + .3 * Math.sin(t * .15 + i * 2), X = x + Math.cos(a) * 5, Y = y + Math.sin(a) * 5;
    burstPath(q, X, Y, 13 * k, 4, .26, 0); q.fillStyle = '#ffffff'; q.fill(); q.lineWidth = 2.2; q.strokeStyle = '#4a6ad0'; q.lineJoin = 'round'; q.stroke(); });
  else if (ab === 'gravity') T.forEach(([x, y, a], i) => { spiralPath(q, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 9, -t * .08 + i * 2); stroke2(q, '#2a1450', '#d8b8ff', 5, 2.6); });
  else if (ab === 'beam') {
    T.forEach(([x, y, a], i) => { for (let j = -2; j <= 2; j++) { const b = a + j * .3, L = 14 + ((j + 3 + (t >> 3)) % 3) * 4, nx = -Math.sin(b), ny = Math.cos(b);
      q.beginPath(); q.moveTo(x - Math.cos(b) * 2, y - Math.sin(b) * 2); for (let k = 1; k <= 3; k++) { const z = (k % 2 ? 2 : -2); q.lineTo(x + Math.cos(b) * L * k / 3 + nx * z, y + Math.sin(b) * L * k / 3 + ny * z); }
      stroke2(q, '#3a1a70', j % 2 ? '#ffe066' : '#c9a0ff', 4.4, 2.2); } });
    if (hand) for (let i = 0; i < 3; i++) { const X = hand[0] + 16 + i * 12, Y = hand[1] + Math.sin(t * .22 - i * 1.3) * 3, r = 5.6 - i * 1.2;
      const gr = q.createRadialGradient(X - r * .3, Y - r * .3, 0, X, Y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, '#ffe066'); gr.addColorStop(1, '#9b5cff');
      q.fillStyle = gr; q.beginPath(); q.arc(X, Y, r, 0, TAU); q.fill(); q.lineWidth = 1.6; q.strokeStyle = '#3a1a70'; q.stroke(); }
  }
  else if (ab === 'bomb') {
    const up = T.filter(v => v[2] < -1).sort((u, v) => u[1] - v[1]).slice(0, 2);
    up.forEach(([x, y, a], i) => { const X = x + Math.cos(a) * 3, Y = y + Math.sin(a) * 3 + 2;
      q.fillStyle = '#1e1e28'; q.beginPath(); q.arc(X, Y, 7, 0, TAU); q.fill(); q.lineWidth = 2; q.strokeStyle = '#0a0a10'; q.stroke(); q.fillStyle = '#8a8aa0'; q.beginPath(); q.arc(X - 2.4, Y - 2.4, 2, 0, TAU); q.fill();
      if (!i) { q.beginPath(); q.moveTo(X + 2, Y - 6); q.quadraticCurveTo(X + 5, Y - 11, X + 3, Y - 14); q.lineWidth = 2; q.strokeStyle = '#8a6a30'; q.stroke(); if (t % 8 < 5) { q.fillStyle = t % 4 < 2 ? '#ffd04a' : '#ff5a3c'; burstPath(q, X + 3, Y - 15, 4, 5, .45, t * .3); q.fill(); } } });
    if (hand) { spiralPath(q, hand[0], hand[1], 7, t * .1, 1.8); stroke2(q, '#2b2b33', '#ff5a3c', 3.2, 1.4); }
  }
  else if (ab === 'bubble') T.forEach(([x, y, a], i) => bubbleBall(q, x + Math.cos(a) * 6, y + Math.sin(a) * 6 + Math.sin(t * .07 + i * 2) * 2, 6.5 + (i % 3) * 1.8, t + i * 9));
  else if (ab === 'mirror') T.forEach(([x, y, a], i) => handMirror(q, x + Math.cos(a) * 7, y + Math.sin(a) * 7 + Math.sin(t * .08 + i * 2) * 2, 5 + i % 2, a + Math.PI / 2, t + i * 9, false));
  else if (ab === 'magnet') T.forEach(([x, y, a], i) => junk(q, i, x + Math.cos(a) * 9, y + Math.sin(a) * 9 + Math.sin(t * .09 + i * 2) * 2, 7, t * .04 + i));
  else if (ab === 'tornado') {
    const y = s.gy - 7, x = s.rowL(y) + 2, w = Math.sin(t * .25) * 3;
    q.beginPath(); q.moveTo(x + 4, y - 2); q.quadraticCurveTo(x - 10, y - 6 + w, x - 20, y - 2 + w * 1.4); q.moveTo(x + 4, y + 2); q.quadraticCurveTo(x - 8, y + 6 + w, x - 18, y + 9 + w); stroke2(q, '#2a5a70', '#f4fbff', 6, 3.4);
    q.fillStyle = '#f4fbff'; q.beginPath(); q.arc(x + 2, y, 6.5, 0, TAU); q.fill(); spiralPath(q, x + 2, y, 6, t * .15, 1.6); stroke2(q, '#2a5a70', '#9ad8f0', 2.6, 1.2);
    if (hand) { spiralPath(q, hand[0], hand[1], 8, -t * .2, 2); stroke2(q, '#2a5a70', '#bfe4ee', 3, 1.4); }
  }
  crestHD(ab, s, p, t);
}

function drawBigBar(e) { const F = RR.fx, w = 34, x = cx(e) - w / 2, y = e.y - 12; F.rect(x - 1, y - 1, w + 2, 5, 0x0a1622, .8); F.rect(x, y, w * Math.max(0, e.hp / e.maxHp), 3, 0xff8a3a, 1); }
function drawEnemyHDw(e) {
  if (e.rot) { const r = e.rot; G0.save(); G0.translate(cx(e), cy(e)); G0.rotate(r); G0.translate(-cx(e), -cy(e)); e.rot = 0; drawEnemyHDw(e); e.rot = r; G0.restore(); return; }
  if (e.flip) { G0.save(); G0.translate(0, 2 * cy(e)); G0.scale(1, -1); e.flip = false; drawEnemyHDw(e); e.flip = true; G0.restore(); return; }
  const fl = e.flash > 0 && e.flash % 2;
  if (fl) G0.globalAlpha = .45;
  if (e.big) {
    const X = cx(e), Y = e.y + e.h; G0.save(); G0.translate(X, Y); G0.scale(1.8, 1.8); G0.translate(-X, -Y); drawEnemyHD(G0, e, e.t, null); G0.restore();
    if (e.hp > 0 && !e.kt) drawBigBar(e);
  } else drawEnemyHD(G0, e, e.t, e.d.ab ? ABILITY[e.d.ab].cap : null);
  G0.globalAlpha = 1; if (e.trap > 0) { if (e.trap > 60 || e.trap % 8 < 5) bubbleBall(G0, cx(e), cy(e), Math.max(e.w, e.h) * .72 + 3, e.t); }
  const x = cx(e), y = e.y + 4;
  if (e.k === 'sparkBall') lite(x, y, 0xffe14d, 34, .8 + Math.sin(e.t * .3) * .2, 'point', .5);
  else if (e.k === 'fireBug') lite(x, y, 0xff8a3a, 28, .8, 'point', .5);
  else if (e.k === 'beamEye') lite(x, y, 0xc9a0ff, 26, .6, 'glow', .4);
}
function drawItemHDw(it) {
  if (it.life > 0 && it.life < 90 && it.t % 6 < 3) return;
  const bob = it.phys ? 0 : Math.sin(it.t * .1) * 1.5, x = it.x, y = it.y + bob;
  if (it.kind === 'abStar' && it.pedestal) drawPedestalHD(G0, x, it.y + 14);
  drawItemHD(G0, it.kind, x, y, it.t, it.kind === 'abStar' ? ABILITY[it.content].cap : null, it.content);
  if (it.kind === 'crystal') lite(x + 6, y + 6, 0x8ff0ff, 30, .7, 'point', .5);
  if (it.kind === 'key') lite(x + 6, y + 6, 0xffe066, 30, .7, 'point', .5);
}
function drawBossHD(b) {
  if (b.dead && b.deadT > 100) return;
  const g0 = g; g = G0; G0.save(); if (b.flash % 2) G0.globalAlpha = .5;
  const fl = b.flash; b.flash = 0; bossPose(G0, b); drawBossVec(b); b.flash = fl; G0.restore(); g = g0;
  if (b.tele > 0) lite(cx(b) + b.face * 12, b.y + 24, b.tele % 6 < 3 ? 0xff5a3c : 0xffcc33, 56, 1.4, 'point');
  if (b.dead && b.deadT % 8 < 4) lite(cx(b), cy(b), 0xffb347, 90, 2, 'point');
  drawBossMarks(b);
}
// ---- 레트로: 세상을 점 하나 = 게임 반 칸인 작은 종이에 그린 뒤 크게 펼친다. 글자는 모아 두었다가 선명하게 따로 쓴다 ----
const PAPER = [], SHARP = { on: true, ms: 0, n: 0 };
function paper(i) {
  if (PAPER[i]) return PAPER[i]; const c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }), L = PAPER[i] = { c, q, tx: [] }, sb = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur');
  for (const k of ['fillText', 'strokeText']) q[k] = (s, x, y, mw) => { L.tx.push([k, s, x, y, mw, q.getTransform(), q.font, q.textAlign, q.textBaseline, q.fillStyle, q.strokeStyle, q.lineWidth, q.lineJoin, q.globalAlpha]); };
  q.crispImage = (...a) => { L.tx.push(['img', a, q.getTransform(), q.globalAlpha]); };   // 적 그림: 큰 화면에 바로 선명하게
  if (sb) Object.defineProperty(q, 'shadowBlur', { get: () => sb.get.call(q), set: v => sb.set.call(q, v * .35) });
  return L;
}
/** (ox, oy) = 화면 왼쪽 위의 좌표, S = 좌표 1의 화면 점 수. draw 안에서는 G0·g 가 작은 종이를 가리킨다 */
function onPaper(i, ox, oy, S, vw, vh, draw) {
  const L = paper(i), q = L.q, w = Math.ceil(vw / RPX) + 2, h = Math.ceil(vh / RPX) + 2, X = Math.floor(ox / RPX) * RPX, Y = Math.floor(oy / RPX) * RPX, G = G0, g1 = g, kk = S * RPX, dx = Math.round((X - ox) * S), dy = Math.round((Y - oy) * S);
  if (L.c.width !== w || L.c.height !== h) { L.c.width = w; L.c.height = h; } q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.imageSmoothingEnabled = true; q.setTransform(1 / RPX, 0, 0, 1 / RPX, -X / RPX, -Y / RPX); L.tx.length = 0;
  q.save(); G0 = g = q; try { draw(q); } finally { G0 = G; g = g1; } q.restore();
  if (SHARP.on) { const t0 = performance.now(); crisp(q, w, h); SHARP.ms += performance.now() - t0; if (i === 0 && ++SHARP.n >= 90) { if (SHARP.ms / SHARP.n > 7) SHARP.on = false; SHARP.ms = SHARP.n = 0; } }   // 느린 기기에서는 가장자리 다듬기를 건너뛴다
  G.save(); G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; G.imageSmoothingEnabled = false; G.drawImage(L.c, dx, dy, w * kk, h * kk); G.imageSmoothingEnabled = true;
  for (const o of L.tx) { if (o[0] === 'img') { const [, a, m, al] = o; G.setTransform(m.a * kk, m.b * kk, m.c * kk, m.d * kk, m.e * kk + dx, m.f * kk + dy); G.globalAlpha = al; G.imageSmoothingEnabled = Math.hypot(m.a, m.b) * kk * a[7] / a[3] < 1.4; G.drawImage(...a); G.imageSmoothingEnabled = true; continue; }
    const [k, s, x, y, mw, m, f, al, bl, fs, ss, lw, lj, ga] = o; G.setTransform(m.a * kk, m.b * kk, m.c * kk, m.d * kk, m.e * kk + dx, m.f * kk + dy); G.font = f; G.textAlign = al; G.textBaseline = bl; G.fillStyle = fs; G.strokeStyle = ss; G.lineWidth = lw; G.lineJoin = lj; G.globalAlpha = ga; mw === undefined ? G[k](s, x, y) : G[k](s, x, y, mw); }
  G.restore();
}
/** 팻말 기둥이 닿을 땅 */
function signFoot(sg) { if (sg.foot === undefined) { const tx = Math.floor((Math.round(sg.x) + 6) / T); let ty = Math.floor((sg.y + 10) / T); const e = ty + 7; while (ty < e && !solidT(W.map.get(tx, ty))) ty++; sg.foot = ty < e ? ty * T : sg.y + 37; } return sg.foot; }
function renderHD() {
  const { vw, vh, scale: S } = view;
  const title = isMenu(), map = title ? TITLE_MAP : W.map;
  const camX0 = title ? TITLE_MAP.pw / 2 - vw / 2 : Cam.x + Cam.sx, camY0 = title ? TITLE_MAP.ph - vh : Cam.y + Cam.sy;
  const camX = Math.round(camX0 * S) / S, camY = Math.round(camY0 * S) / S;
  g = G0; RR = HDRR; TQ.length = 0;
  G0.setTransform(1, 0, 0, 1, 0, 0); G0.globalAlpha = 1; G0.globalCompositeOperation = 'source-over'; G0.imageSmoothingEnabled = true; G0.imageSmoothingQuality = 'high';
  if (title && RETRO) titleView();
  HDR.drawBackground(G0, camX, camY, Math.max(0, map.ph - vh), Loop.frame / 60);
  G0.setTransform(S, 0, 0, S, -camX * S, -camY * S);
  const NG = RETRO && HDR.painted(), lay = (i, f) => { if (RETRO && !NG) return onPaper(i, camX, camY, S, vw, vh, f); G0.save(); f(); G0.restore(); };   // 새 그림일 때는 작은 종이를 거치지 않고 큰 화면에 매끈하게
  const SEA = !title && W.sea < Infinity && SEA_THEME[W.area.theme] ? SEA_THEME[W.area.theme].sea : null;
  const sgn = !title && W.signs.some(sg => Math.abs(sg.x - Cam.x - vw / 2) < vw);   // 팻말 글자는 배경 종이 위, 적은 그 앞에
  const actors = () => {
    for (const d of W.doors) { drawDoorHD(G0, d, Loop.frame); drawDoor(d); G0.globalCompositeOperation = 'source-over'; }
    const vis = o => Math.abs(cx(o) - Cam.x - vw / 2) < vw * .7;
    const SO = () => { G0.globalCompositeOperation = 'source-over'; };
    SO(); FUN.draw(G0, vis);
    for (const it of W.items) if (vis(it)) { SO(); drawItemHDw(it); }
    for (const e of W.enemies) if (vis(e)) { SO(); drawEnemyHDw(e); }
    if (W.kos) for (const k of W.kos) { SO(); G0.save(); G0.translate(cx(k), cy(k)); G0.rotate(k.rot); G0.translate(-cx(k), -cy(k)); drawEnemyHDw(k); G0.restore(); }
    SO(); if (W.boss) drawBossHD(W.boss);
    for (const s of W.eshots) { SO(); drawEShot(s); }
    SO(); drawGeysers();
    };
  const seaNow = () => drawSeaBack(G0, SEA, camX, camY, vw, vh, W.sea, map.ph, Loop.frame);
  if (NG && SEA) seaNow();
  lay(0, () => {
  if (!title && !SEA) PROP.drawBack(G0, camX, camY, vw, vh, Loop.frame);
  if (!title) for (const sg of W.signs) if (Math.abs(sg.x - Cam.x - vw / 2) < vw) drawSignHD(G0, sg, sg.w || (sg.w = signW(sg.s)), signFoot(sg));   // 팻말 판자는 지형 뒤
  if (SEA) { if (!NG) seaNow(); for (const sg of W.signs) if (sg.y > W.sea && Math.abs(sg.x - Cam.x - vw / 2) < vw) drawSignHD(G0, sg, sg.w || (sg.w = signW(sg.s)), signFoot(sg)); drawDecor(G0, SEA, map, camX, vw, camY, vh, W.sea, Loop.frame); }
  if (!title && SEA) PROP.drawBack(G0, camX, camY, vw, vh, Loop.frame);
  if (!title) { FA(); drawLava(); G0.globalCompositeOperation = 'source-over'; }
  if (NG) return;
  HDR.drawTiles(G0, camX, camY, vw, vh); if (RETRO) drawLand(G0, title ? titleTh : W.area.theme, map, camX, camY, vw, vh);
  front(); });
  // 새로 그린 땅: 뒤쪽 종이와 앞쪽 종이 사이에 큰 화면 그대로 그린다
  if (NG) { HDR.drawPainted(G0, camX, camY, vw, vh, S); drawLand(G0, title ? titleTh : W.area.theme, map, camX, camY, vw, vh); lay(3, front); }
  function front() {
  if (!title) { drawVents(); drawDevices(); G0.globalCompositeOperation = 'source-over'; PROP.draw(G0, camX, vw, Loop.frame); }
  if (!title) for (const sg of W.signs) if (Math.abs(sg.x - Cam.x - vw / 2) < vw) drawSign(sg);
  if (!title && !sgn) actors();
  }
  if (!title && sgn) lay(1, actors);
  if (title) { drawTitle(); lay(1, () => drawAmbient(THEMES.meadow, camX, camY)); }
  else {
    const th = (THEMES[W.area.theme] || THEMES.sky);
    G0.globalCompositeOperation = 'source-over';
    P.eyeM = W.ult ? [] : null;
    if (W.ult || !(P.inv > 0 && P.state !== 'roll' && P.state !== 'guard' && (P.inv >> 2) % 2)) { const f = P.fs === undefined || P.fs > .98 ? 1 : Math.abs(P.fs) < .12 ? .12 : P.fs; if (f !== 1) { G0.save(); G0.translate(0, cy(P)); G0.scale(1, f); G0.translate(0, -cy(P)); drawKarbai(P); G0.restore(); } else drawKarbai(P); }
    const SO = () => { G0.globalCompositeOperation = 'source-over'; };
    lay(2, () => {
    PROP.drawFront(G0, camX, vw, Loop.frame);
    drawHint(); FUN.boss.bubble(G0, txt, rrect);
    for (const s of W.shots) { SO(); if (s.ra) { G0.save(); G0.translate(cx(s), cy(s)); G0.rotate(s.ra); G0.translate(-cx(s), -cy(s)); drawShot(s); G0.restore(); } else drawShot(s); }
    SO();
    drawFX();
    if (SEA) { G0.globalCompositeOperation = 'source-over'; drawFlows(); drawSeaFront(G0, SEA, camX, camY, vw, vh, W.sea, Loop.frame); drawInk(camX, camY, vw, vh); PROP.drawDark(G0, camX, camY, vw, vh, Loop.frame); } else { drawAmbient(th, camX, camY); if (W.area.dark) PROP.drawDark(G0, camX, camY, vw, vh, Loop.frame); }
    });
    G0.globalCompositeOperation = 'source-over';
    if (W.showHit) {
      g.lineWidth = .5; g.strokeStyle = '#00ff9c'; g.strokeRect(P.x, P.y, P.w, P.h);
      g.strokeStyle = '#ff5a5a'; for (const e of W.enemies) g.strokeRect(e.x, e.y, e.w, e.h); if (W.boss) g.strokeRect(W.boss.x, W.boss.y, W.boss.w, W.boss.h);
      g.strokeStyle = '#ffe066'; for (const s of W.shots) g.strokeRect(s.x, s.y, s.w, s.h);
    }
  }
  G0.setTransform(1, 0, 0, 1, 0, 0); G0.globalCompositeOperation = 'source-over'; G0.globalAlpha = 1;
  if (!title) HDR.drawTint(G0);
  if (!title && W.ult && W.boss) { const E = P.eyeM, o = W.ult.o, q = E && E.length ? [E[0].a * E[1] + E[0].c * E[2] + E[0].e, E[0].b * E[1] + E[0].d * E[2] + E[0].f] : [(cx(P) - camX) * S, (P.y - camY) * S]; FUN.boss.drawUlt(G0, cv.width, cv.height, q, [(cx(o) - camX) * S, (cy(o) - camY) * S], S); G0.setTransform(1, 0, 0, 1, 0, 0); G0.globalAlpha = 1; }
  const zm = !title && FUN.boss.zoom(); if (zm) { const w = cv.width, h = cv.height, k = zm[0], sw = w / k, sh = h / k, sx = clamp((zm[1] - camX) * S - sw / 2, 0, w - sw), sy = clamp((zm[2] - camY) * S - sh / 2, 0, h - sh); G0.imageSmoothingEnabled = false; G0.drawImage(cv, sx, sy, sw, sh, 0, 0, w, h); G0.imageSmoothingEnabled = true; }
  if (Loop.flash > 0 && !title) { G0.fillStyle = `rgba(255,250,230,${Math.min(.8, Loop.flash)})`; G0.fillRect(0, 0, cv.width, cv.height); }
  drawUI();
}

const CONTROLS = {
  keyboard: ['① 방향키 이동 · Z 점프(2단) · X 펀치(꾹: 흡입) · C 가드 · V 능력 해제   ② WASD · J · K · L · I', '▲+펀치 어퍼컷 · 가드+펀치 또는 ↓↘→+펀치 에너지포 · →↓↘+펀치 회오리 어퍼', 'Shift 달리기 · 달리며 펀치 돌진 · 공중 ▼+펀치 내려찍기 · Enter 일시정지 · Tab 테스트 · M 소리 · F 전체화면'],
  pad: ['게임패드: 스틱/십자키 이동 · A 점프(2단) · X 펀치(꾹: 흡입) · B·LB·RB 가드 · Y 능력 해제 · LT·RT 달리기', '▲+X 어퍼컷 · 가드+X 또는 ↓↘→+X 에너지포 · →↓↘+X 회오리 어퍼 · 공중 ▼+X 내려찍기'],
  touch: ['스틱: 이동 (끝까지 밀면 달리기)  ·  A: 점프 (공중에서 한 번 더: 2단 점프)', 'B: 펀치  ·  B 꾹: 빨아들이기 → ▼ 삼키면 능력 변신'],
  touchMore: ['▲+B 어퍼컷 · G+B 에너지포 · 달리며 B 돌진 · 공중 ▼+B 내려찍기', 'G 가드 (G+◀▶ 구르기) · X 능력 버리기 · ↓↘→+B 에너지포 · →↓↘+B 회오리 어퍼']
};
function drawControls(y, more) { const L = (CONTROLS[Input.device] || CONTROLS.touch).slice(0, Input.device === 'touch' || !CONTROLS[Input.device] ? 2 : 1);
  if (more) L.push(...(Input.device === 'touch' || !CONTROLS[Input.device] ? CONTROLS.touchMore : CONTROLS[Input.device].slice(1)));
  L.forEach((l, i) => txt(l, view.vw / 2, y + i * 13, 8.5, '#e8fbff')); }
// 제목 화면 뒤 풍경은 고른 스테이지를 따라간다 (고르기를 멈추면 바뀐다)
let titleTh = 'meadow', titleWait = 0, titleId = '';
function titleView() {
  const id = scene === 'title' ? STAGE_ORDER[titleSel] : ''; if (id !== titleId) { titleId = id; titleWait = 10; } if (titleWait > 0 && --titleWait > 0) return; if (titleWait < 0) return; titleWait = -1;
  const st = STAGES[id], th = st ? Object.values(st.areas)[0].theme : 'meadow', use = SCN[th] ? th : th === 'heart' ? 'nox' : 'meadow'; if (use !== titleTh) { titleTh = use; GFX.setArea({ map: TITLE_MAP, theme: use, signs: [], doors: [], seed: 3 }); }
}
function drawTitle() {
  const t = Loop.frame, gx = TITLE_MAP.pw / 2 + (HDMODE ? view.vw * .3 : 0), gy = 14 * T;
  const air = Math.abs(Math.sin(t * .05)) * 14, fakeP = { x: gx - 6, y: gy - 14 - air, w: 12, h: 14, face: 1, sqx: 1, sqy: 1, anim: t * .1, on: air < 1, vx: 0, vy: Math.cos(t * .05) * -2, state: 'normal', ability: null, mouth: [] };
  drawKarbai(fakeP, HDMODE ? 1.6 : 2);
}
function drawTitleUI() {
  const { vw, vh } = view, t = Loop.frame;
  const by = titleY(vw, vh); txt('썬글라스맨', vw / 2, by, vw < 430 ? 32 : 36, '#ffcc33');
  txt('디럭스 포시스', vw / 2, by + 31, 21, '#ffffff');
  const id = STAGE_ORDER[titleSel], run = runOf(id), key = Input.device === 'keyboard' ? 'Space' : Input.device === 'pad' ? 'A' : '', n = STAGE_ORDER.filter(q => Save.stage(q).clear).length;
  titleBoxes(vw, vh, run).forEach((q, i) => {
    const on = !run || (key ? titleOpt === i : i === 0); g.fillStyle = on ? 'rgba(255,204,51,.95)' : 'rgba(10,22,34,.78)'; rrect(g, q.x, q.y, q.w, q.h, 10); g.fill(); g.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.stroke();
    txt(run && !i ? `이어서 하기 · ${id} ${areaLabel(run)}` : run ? '행성 지도' : n ? '행성 지도로' : '모험 시작!', q.x + q.w / 2, q.y + q.h / 2 + .5, run ? 12 : 15, on ? '#2a1a08' : '#ffffff', 'center', on);
  });
  if (key) txt(run ? `◀▶로 고르고 ${key}` : `${key}를 눌러 시작`, vw / 2, vh * .78, 10);
  if (n) { let st = 0; for (const q of STAGE_ORDER) st += popcount(Save.stage(q).star || 0); txt(`깬 스테이지 ${n} / 36   ★ ${st} / 108`, vw / 2, by + 55, 12, '#ffffff'); }
  drawControls(vh * .86);
}

/* =========================================================
   14. 메인 루프 (60fps 고정 스텝 + 히트스톱 + 슬로모션)
   ========================================================= */
// ── 시작 이야기: 처음 켰을 때 한 번 나오고, 제목 화면의 '이야기' 버튼으로 다시 볼 수 있다 ──
const story = { i: 0, t: 0, set: 'intro', after: null }, SETS = { intro: INTRO, w1: WORLD1, w2: WORLD2T, w3: WORLD3T, w4: WORLD4, f2: FIGHT2, f3: FIGHT3 };
function startStory(set = 'intro', after = null) { if (!after) toTitle(); scene = 'story'; document.body.classList.add('story'); Object.assign(story, { i: 0, t: 0, set, after }); bPause.textContent = '건너뛰기'; Sound.play(SETS[set][0].bgm); }
function endStory() {
  if (story.set === 'intro') Save.data.introSeen = true; else (Save.data.tales || (Save.data.tales = {}))[story.set] = true; Save.write();
  if (story.after) { const f = story.after; story.after = null; f(); return; }
  document.body.classList.remove('story'); bPause.textContent = '일시정지'; toTitle(); fade = 1;
}
function nextStory() {
  const S = SETS[story.set], len = storyLen(S, story.i); if (story.t < len) { story.t = len; return; }   // 글자가 나오는 중이면 먼저 다 보여 준다
  if (story.i + 1 >= S.length) { endStory(); return; }
  if (S[story.i + 1].bgm !== S[story.i].bgm) Sound.play(S[story.i + 1].bgm);
  story.i++; story.t = 0; sfx.flap();
}
function update() {
  Input.poll();
  if (Input.pressed('select')) toggleDbg();
  if (fade > 0) { fade += fadeTo ? .12 : -.08; if (fade >= 1 && fadeTo) { fadeTo(); fadeTo = null; } if (fade < 0) fade = 0; }
  if (scene === 'story') {
    story.t++; const go = titleTap || Input.pressed('a'); titleTap = false;
    if (Input.pressed('start')) endStory(); else if (go) { Sound.init(); nextStory(); }
    return;
  }
  if (scene === 'rescue') { updateRescue(); return; }
  if (scene === 'album') { updateAlbum(); return; }
  if (scene === 'title') {
    const run = runOf(STAGE_ORDER[titleSel]); if (run) for (const [k, v] of [['down', 1], ['right', 1], ['up', 0], ['left', 0]]) if (Input.pressed(k) && titleOpt !== v) { titleOpt = v; sfx.flap(); }
    if (titleTap) { const B = titleBoxes(titleTap.w, titleTap.h, run), k = B.findIndex(q => titleTap.ux > q.x - 6 && titleTap.ux < q.x + q.w + 6 && titleTap.uy > q.y - 10 && titleTap.uy < q.y + q.h + 10); titleTap = false; Sound.init(); if (run && k < 0) return; titleOpt = Math.max(0, k); titleGo(); }
    else if (Input.pressed('a') || Input.pressed('start')) { Sound.init(); titleGo(); }
    return;
  }
  if (scene === 'clear') { FX.update(); if (W.cleared++ > 40 && (Input.pressed('a') || Input.pressed('start'))) toMap(true); return; }
  if (scene === 'map') { if (MENU.open) { titleTap = false; MENU.key(Input); return; } const tap = titleTap; titleTap = false; if (Input.pressed('start')) { setPause(true); return; } MAP.update(tap); return; }
  if (scene === 'pause') { MENU.key(Input); return; }
  if (Input.pressed('start')) setPause(scene !== 'pause');
  if (scene !== 'play' || fadeTo) return;
  if (W.ult) { Loop.frame++; W.time++; if (Loop.flash > 0) Loop.flash = Math.max(0, Loop.flash - .05); FUN.boss.ult(); FX.update(); if (Cam.t > 0) { Cam.t--; const k = Cam.a * Cam.t / Cam.d; Cam.sx = rnd(-k, k); Cam.sy = rnd(-k, k); } return; }
  if (Input.pressed('b') && FUN.boss.tryUlt()) return;
  if (Loop.hitstop > 0) { Loop.hitstop--; return; }
  Loop.frame++; W.time++; if (Loop.flash > 0) Loop.flash = Math.max(0, Loop.flash - .05);
  PROP.update(); updatePlats(); updatePlayer(); updateWind(); updateBattles(); updateHazards(); updateStals(); updateEnemies(); updateBoss(); updateShots(); updateEShots(); updateItems(); FUN.update(); FX.update(); if (W.ink && ++W.ink.t >= W.ink.dur) W.ink = null;
  // 보스방에서는 썬글라스맨과 보스를 함께 화면에 담는다
  if (W.area.arena && W.boss) { Cam.follow({ x: (cx(P) + cx(W.boss)) / 2 + view.vw * .05 - P.w / 2, y: P.y, w: P.w, h: P.h, face: 0 }, W.map); Cam.x = clamp(Cam.x, cx(P) - view.vw + 34, cx(P) - 34); Cam.clamp(W.map); }
  else Cam.follow(P, W.map);
  if (W.fight) { const b = W.fight, lo = b.x0 - 12, hi = b.x1 + 12 - view.vw, to = lo < hi ? clamp(Cam.x, lo, hi) : (lo + hi) / 2; Cam.x += (to - Cam.x) * .25; Cam.clamp(W.map); }
}
let titleTap = false, titleOpt = 0;   // titleOpt: 0 이어서 하기, 1 행성 지도
const titleBoxes = (w, h, run) => run ? [{ x: w / 2 - 134, y: h * .585, w: 168, h: 34 }, { x: w / 2 + 44, y: h * .585, w: 90, h: 34 }] : [{ x: w / 2 - 76, y: h * .585, w: 152, h: 38 }], titleY = (w, h) => h * .2 + (w < 430 ? 11 : 0);
function titleGo() { const id = STAGE_ORDER[titleSel]; if (fadeTo) return; if (runOf(id) && !titleOpt) playStage(id); else { sfx.door(); fadeOut(() => toMap(false, id)); } titleOpt = 0; }
const fadeOut = f => { fade = Math.max(fade, .05); fadeTo = f; };
// ── 행성 지도 (map.js) ──
const MAP = makeMap({
  Input, view, themes: THEMES, txt: (...a) => txt(...a), box: (x, y, w, h, r, f, s) => { G0.fillStyle = f; rrect(G0, x, y, w, h, r); G0.fill(); G0.strokeStyle = s; G0.lineWidth = 1.4; G0.stroke(); },
  sfx: { pick: () => sfx.flap(), no: () => sfx.guard(), launch: () => { sfx.boom(); sfx.dash(); }, enter: () => sfx.door(), fly: () => sfx.dash(), open: () => { sfx.break(); sfx.fanfare(); }, jump: () => sfx.jump() },
  stage: id => { const v = Save.data.stages[id] || {}, q = runOf(id); return { open: Save.data.unlocked.includes(id), name: STAGES[id].name, clear: !!v.clear, stars: starText(v.star || 0), best: v.best ? fmt(v.best) : '', run: q ? areaLabel(q) : '' }; },
  theme: id => STAGES[id].areas.main.theme, cleared: w => STAGE_ORDER.filter(q => q[0] === String(w) && Save.stage(q).clear).length, beaten, get data() { return Save.data; }, save: () => Save.write(), play: n => Sound.play(n), toast: (...a) => toast(...a), busy: () => !!fadeTo,
  friend: id => (Save.data.rescued || []).includes(id) ? PARTS.findIndex(q => q.id === id) : -1, drawFriend, drawHero: mapHero,
  fade: fadeOut, start: id => startStage(id), startRush: k => startRush(k), ask: id => MENU.ask(id),
});
/** 지도 위 썬글라스맨: 건물 앞에서도 잘 보이게 하얀 테두리를 두른다 */
let MH = null;
function mapHero(p, z) {
  const u = 4, n = 80, keep = [G0, g, W.sea, RR]; if (!MH) MH = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = n * u; return c.getContext('2d'); }); const [q, k] = MH, X = p.x + p.w / 2 - n / 2, Y = p.y + p.h - n * .75;
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, n * u, n * u); q.setTransform(u, 0, 0, u, -X * u, -Y * u); W.sea = Infinity; G0 = g = q; try { drawKarbai(p, z); } finally { G0 = keep[0]; g = keep[1]; W.sea = keep[2]; }
  k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, n * u, n * u); k.drawImage(q.canvas, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#ffffff'; k.fillRect(0, 0, n * u, n * u);
  G0.globalAlpha = 1; G0.globalCompositeOperation = 'source-over'; for (let i = 0; i < 12; i++) G0.drawImage(k.canvas, X + Math.cos(i * TAU / 12) * 1.1, Y + Math.sin(i * TAU / 12) * 1.1, n, n); G0.drawImage(q.canvas, X, Y, n, n);
}
/** 지도로 간다. cleared: 방금 깨고 오는 길이면 다음 길이 열리는 모습을 보여 준다 */
function toMap(cleared, id) {
  const r = W.rush, at = r ? 'duel' : id || W.stage.id, w = r ? r.w : +at[0]; toTitle(); scene = 'map'; document.body.classList.remove('title'); document.body.classList.add('map'); bPause.textContent = '메뉴'; document.querySelector('#kA small').textContent = '들어가기'; if (viewNeedW !== 256) { viewNeedW = 256; resize(); } MAP.go(at, w, cleared && !r ? at : ''); fade = Math.max(fade, .9);
}
function renderMap() {
  const hs = cv.height / 262, keep = { vw: view.vw, vh: view.vh }; g = G0; RR = HDRR; TQ.length = 0; view.vw = cv.width / hs; view.vh = 262; G0.setTransform(hs, 0, 0, hs, 0, 0); G0.globalAlpha = 1; G0.globalCompositeOperation = 'source-over'; G0.imageSmoothingEnabled = true;
  MAP.draw(G0); if (fade > 0) { G0.fillStyle = `rgba(0,0,0,${Math.min(1, fade)})`; G0.fillRect(0, 0, view.vw, view.vh); } view.vw = keep.vw; view.vh = keep.vh; g = GL;
}
cv.addEventListener('pointerdown', e => { Sound.init(); if (isMenu() || scene === 'map') { const r = cv.getBoundingClientRect(), uh = HDMODE ? 262 : 236, uw = uh * r.width / r.height, fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height; titleTap = { x: fx * view.vw, ux: fx * uw, uy: fy * uh, w: uw, h: uh }; } });
for (const id of STAGE_ORDER) { const nx = nextStage(id); if (nx && Save.data.stages[id] && Save.data.stages[id].clear && !Save.data.unlocked.includes(nx)) Save.data.unlocked.push(nx); }
const unlockedStages = () => STAGE_ORDER.filter(id => Save.data.unlocked.includes(id));
// 타이틀에서 처음 고른 스테이지: 열린 것 중 아직 못 깬 첫 스테이지(다 깼으면 마지막)
let titleSel = (() => { const un = STAGE_ORDER.filter(id => Save.data.unlocked.includes(id)); const f = un.includes(Save.data.last) && runOf(Save.data.last) ? Save.data.last : un.find(id => !Save.stage(id).clear); return STAGE_ORDER.indexOf(f || un[un.length - 1] || '1-1'); })();
function toTitle() {
  W.lit = W.bare = W.tru = false; W.brk = 0; armorMask = armorOf(); armorButton(); lightButton();
  scene = 'title'; document.body.classList.remove('map'); document.body.classList.add('title'); bPause.textContent = '일시정지'; P = null; if (HDMODE && viewNeedW !== 256) { viewNeedW = 256; resize(); } W.boss = null; W.enemies = []; W.eshots = []; W.shots = []; W.items = [];
  const un = unlockedStages(), f = un.find(id => !Save.stage(id).clear); titleSel = STAGE_ORDER.indexOf(un.includes(Save.data.last) && runOf(Save.data.last) ? Save.data.last : f || (W.stage && beaten() && un.includes(W.stage.id) ? W.stage.id : un[un.length - 1])); W.rush = null; titleOpt = 0;
  titleTh = 'meadow'; titleId = '-'; GFX.setArea({ map: TITLE_MAP, theme: 'meadow', signs: [], doors: [], seed: 3 }); Sound.play('title');
}
let acc = 0, last = performance.now(), fc = 0, ft = 0;
function frame(now) {
  const dt = Math.min(100, now - last); last = now;
  fc++; ft += dt; if (ft >= 500) { Loop.fps = Math.round(fc * 1000 / ft); fc = ft = 0; }
  if (Loop.slowT > 0) { Loop.slowT -= dt / 16.7; }
  const ts = (Loop.slowT > 0 ? .3 : Loop.timeScale) * (scene === 'play' ? Loop.speed : 1);
  acc += dt * ts;
  while (acc >= 1000 / 60) { acc -= 1000 / 60; update(); }
  if (scene !== 'play') Loop.frame++;
  render();
  requestAnimationFrame(frame);
}

/* =========================================================
   15. 시스템 UI (버튼판, 일시정지, 소리, 전체화면, 테스트 패널)
   ========================================================= */
Input.bindStick(document.getElementById('lp')); Input.bindZone(document.getElementById('rp'));
const setTouchUI = on => document.body.classList.toggle('notouch', !on);
setTouchUI(matchMedia('(pointer:coarse)').matches);
Input.onDevice = d => { if (d === 'pad') { setTouchUI(false); toast('게임패드 연결: ' + Input.padName.slice(0, 30)); } else if (d === 'keyboard') setTouchUI(false); else setTouchUI(true); };
addEventListener('gamepadconnected', e => toast('게임패드 감지 — 아무 버튼이나 눌러 주세요'));
addEventListener('gamepaddisconnected', () => { toast('게임패드 연결이 끊겼어요'); setTouchUI(matchMedia('(pointer:coarse)').matches); });
addEventListener('touchstart', () => { if (Input.device !== 'pad') setTouchUI(true); }, { passive: true });
addEventListener('keydown', () => Sound.init());

const bPause = document.getElementById('bPause'), bMute = document.getElementById('bMute');
function setPause(on) { if (scene === 'story') { endStory(); return; } if (scene === 'rescue') { endRescue(); return; } if (scene === 'album') { endAlbum(); return; } if (scene === 'clear') { toMap(true); return; } if (scene === 'map') { if (!MAP.leaveSpace()) MENU.mapMenu(); return; } if (scene !== 'play' && scene !== 'pause') return; scene = on ? 'pause' : 'play'; bPause.textContent = on ? '계속하기' : '일시정지'; showMenu(on); }
// 일시정지 메뉴와 스테이지 고르기 (menu.js)
const SPEEDS = [[.7, '느리게'], [.8, '보통'], [.9, '빠르게'], [1, '아주 빠르게']];
const MENU = makeMenu({
  sfx, toast: (...a) => toast(...a), init: () => Sound.init(), device: () => Input.device, act: k => doMenu(k), open: id => Save.data.unlocked.includes(id),
  where: () => W.rush ? `보스 이어하기 ${W.rush.i + 1}/9` : `${W.stage.id} ${W.stage.name} · ${areaLabel({ area: W.areaName })}`,
  goals: () => { if (W.rush) return null; const s = FUN.stars(W.stage.id); return [[s.coin, `코인 ${Math.floor(s.n / s.t * 100)}% / 80%`], [s.combo, `연속 ${W.tl.combo} / 10`], [s.safe, s.safe ? '안 쓰러지는 중' : `${W.tl.fell}번 쓰러짐`]]; },
  ability: () => P && P.ability ? { name: elem(P.ability).name, help: abilityHelp(P.ability) } : null, abilities: () => Save.data.abilitiesSeen.filter(a => ABILITY[a]).map(a => ({ name: elem(a).name, help: abilityHelp(a) || '' })),
  settings: () => ({ mute: Sound.muted, speed: (SPEEDS.find(q => q[0] === Loop.speed) || SPEEDS[1])[1], fs: !!document.fullscreenElement }),
  stage: id => { const s = Save.data.stages[id] || {}, q = runOf(id); return { open: Save.data.unlocked.includes(id), name: STAGES[id].name, clear: !!s.clear, stars: starText(s.star || 0), run: q ? areaLabel(q) : '' }; },
  rush: () => beaten() ? { ...[1, 2, 3, 4].reduce((o, k) => { const v = (Save.data.rush || {})[k]; if (v) o[k] = `최고 ${fmt(v)}`; return o; }, {}) } : null,
  at: () => mapAt(), start: (id, fresh) => MAP.dive(() => fresh ? startStage(id) : playStage(id)), startRush: k => MAP.dive(() => startRush(k)),
});
function showMenu(on) { toastEl.classList.remove('show'); document.body.classList.toggle('paused', on); if (!on) return MENU.close(); const q = !W.rush && runOf(W.stage.id); MENU.menu(W.rush ? '나가면 다음에 첫 보스부터 다시 시작해요.' : q ? `나가도 괜찮아요. 다음에 ${areaLabel(q)}부터 이어서 할 수 있어요.` : '아직 저장 전이에요. 나가기 전에 저장하기를 눌러 주세요.'); }
/** 저장하기: 마지막 중간 저장 자리와 지금까지 모은 것을 남긴다 */
function saveNow() {
  if (W.rush) return MENU.menu('보스 이어하기는 끝까지 한 번에 해야 해요.', 'save'); const id = W.stage.id, R = Save.data.runs || (Save.data.runs = {});
  saveRun(); if (!R[id]) { R[id] = { area: W.areaName, cp: W.cp || 0, time: W.time, crystals: [...W.crystals], ability: P ? P.ability : null, fun: FUN.pack() }; Save.data.last = id; Save.write(); }
  sfx.fanfare(); let ok = false; try { ok = !!JSON.parse(localStorage.getItem(Save.key)).runs[id]; } catch (e) { } MENU.menu(ok ? `저장했어요! 다음에 ${areaLabel(R[id])}${R[id].cp ? '' : ' 처음'}부터 이어서 할 수 있어요.` : '이 기기에서는 저장할 수 없어요. 사생활 보호 모드인지 확인해 주세요.', 'save');
}
function doMenu(k) {
  if (k === 'title') { MENU.close(); if (scene === 'map') { toTitle(); fade = 1; } return; }
  if (k === 'go' && scene === 'map') return MENU.close();
  if (scene !== 'pause' && !(scene === 'map' && ['mute', 'speed', 'fs'].includes(k))) return;
  if (k === 'save') return saveNow();
  if (k === 'mute') { toggleMute(); return MENU.set('mute'); }
  if (k === 'speed') { const i = SPEEDS.findIndex(q => q[0] === Loop.speed); setSpeed(SPEEDS[(i + 1) % SPEEDS.length][0]); return MENU.set('speed'); }
  if (k === 'fs') { toggleFs(); setTimeout(() => { if (MENU.panel === 'pSet') MENU.set('fs'); }, 400); return; }
  if (k === 'quit') { const at = W.rush ? `${W.rush.w}-1` : W.stage.id, r = W.rush; saveRunTime(); scene = 'play'; bPause.textContent = '일시정지'; showMenu(false); W.rush = r; toMap(false, at); return; }
  setPause(false); if (k === 'retry') { fade = 1; fadeTo = () => { P.hp = P.maxHp; P.mouth = []; loadArea(W.stage.id, W.areaName, true); }; }
}
document.getElementById('bStage').addEventListener('click', e => { e.currentTarget.blur(); Sound.init(); if (scene === 'map') MENU.stages(mapAt()); });
const mapAt = () => { const k = Math.min(9, Math.max(1, MAP.S.k)); return `${MAP.S.w}-${k}`; };
// 화면을 벗어나거나 끄면 기록을 남기고 멈춰 둔다
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; saveRunTime(); if (scene === 'play') setPause(true); });
addEventListener('pagehide', saveRunTime);
bPause.addEventListener('click', e => { e.currentTarget.blur(); Sound.init(); setPause(scene !== 'pause'); });
function toggleMute() { Sound.setMuted(!Sound.muted); Save.data.settings.mute = Sound.muted; Save.write(); bMute.textContent = Sound.muted ? '소리 꺼짐' : '소리 켜짐'; }
function setSpeed(v) { Loop.speed = v; Save.data.settings.speed = v; Save.write(); for (const el of document.querySelectorAll('[data-speed]')) el.classList.toggle('on', +el.dataset.speed === v); }
setSpeed(Save.data.settings.speed || .8);
Sound.setMuted(!!Save.data.settings.mute); bMute.textContent = Sound.muted ? '소리 꺼짐' : '소리 켜짐';
document.getElementById('bArmor').addEventListener('click', e => { e.currentTarget.blur(); Sound.init(); if (scene === 'title') { const w = kitCount() - 1; startAlbum(w * 9 + Math.max(0, popcount(kitMask(w)) - 1)); } });
/** 게임을 깬 뒤: 제목 화면에서 진짜 빛의 무구를 켜고 끈다 */
function lightButton() { const b = document.getElementById('bLight'); b.hidden = !beaten(); b.textContent = `빛의 무구 ${trueOn() ? '켜짐' : '꺼짐'}`; b.classList.toggle('new', trueOn()); }
lightButton();
document.getElementById('bLight').addEventListener('click', e => { e.currentTarget.blur(); Sound.init(); if (scene !== 'title') return; Save.data.settings.light = !trueOn(); Save.write(); lightButton(); sfx.fanfare(); });
document.getElementById('bStory').addEventListener('click', e => { e.currentTarget.blur(); Sound.init(); if (scene === 'title') startStory(); });
bMute.addEventListener('click', e => { e.currentTarget.blur(); Sound.init(); toggleMute(); });
function toggleFs() {
  Sound.init(); const d = document.documentElement;
  if (document.fullscreenElement) { document.exitFullscreen().catch(() => { }); return; }
  if (!d.requestFullscreen) { toast('여기서는 전체화면을 쓸 수 없어요'); return; }
  d.requestFullscreen().then(() => { try { screen.orientation.lock('landscape').catch(() => { }); } catch (_) { } }).catch(() => toast('여기서는 전체화면을 쓸 수 없어요'));
}
document.getElementById('bFs').addEventListener('click', toggleFs);
const dbg = document.getElementById('dbg');
function toggleDbg() { dbg.classList.toggle('show'); }
if (!/[?&]test\b/.test(location.search)) document.getElementById('bTest').style.display = 'none';
document.getElementById('bTest').addEventListener('click', e => { e.currentTarget.blur(); toggleDbg(); });
const abRow = document.getElementById('dbgAb');
abRow.innerHTML = ['none', ...Object.keys(ABILITY)].map(k => `<button type="button" data-ab="${k}">${k === 'none' ? '없음' : ABILITY[k].name}</button>`).join('');
dbg.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; b.blur(); Sound.init();
  if (scene === 'story') endStory();
  if (scene === 'rescue') endRescue();
  if (scene === 'album') endAlbum();
  if (scene === 'title') startStage(STAGE_ORDER[titleSel]);
  if (b.dataset.speed) { setSpeed(+b.dataset.speed); toast(`게임 속도 ${Math.round(Loop.speed * 100)}%`); return; }
  if (b.dataset.ab) { P.ability = b.dataset.ab === 'none' ? null : b.dataset.ab; P.mouth = []; P.state = 'normal'; if (P.ability) toast(`${ABILITY[P.ability].name}: ${abilityHelp(P.ability)}`, 3000); return; }
  const c = b.dataset.cmd;
  if (c === 'stage') startStage(W.stage ? W.stage.id : '1-1');
  if (c === 'door') { if (W.areaName !== 'main') loadArea(W.stage.id, 'main', true); Object.assign(P, { x: 163 * T, y: 12 * T, vx: 0, vy: 0 }); Cam.snap(P, W.map); }
  if (c === 'boss') { if (scene !== 'play') scene = 'play'; loadArea(W.stage.id, 'boss', true); }
  if (c === 'god') { P.god = !P.god; b.classList.toggle('on', P.god); }
  if (c === 'heal') P.hp = P.maxHp;
  if (c === 'slow') { Loop.timeScale = Loop.timeScale < 1 ? 1 : .25; b.classList.toggle('on', Loop.timeScale < 1); }
  if (c === 'hit') { W.showHit = !W.showHit; b.classList.toggle('on', W.showHit); }
  if (c === 'reset') { Save.data = Save.fresh(); Save.write(); armorMask = 0; armorButton(); lightButton(); toast('세이브를 초기화했어요'); }
  if (['stage', 'door', 'boss'].includes(c)) dbg.classList.remove('show');
  if (scene === 'pause') setPause(false);
});

resize();
GFX.setArea({ map: TITLE_MAP, theme: 'meadow', signs: [], doors: [], seed: 3 });
Sound.play('title');
if (!Save.data.introSeen) startStory();
armorButton();
(document.fonts && document.fonts.load ? document.fonts.load('20px Jua').catch(() => { }) : Promise.resolve()).finally(() => { resize(); requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); }); });

// 자동 테스트용 훅 (게임 진행에는 영향 없음)
window.__karbai = { FUN, MENU, MAP, toMap, toTitle, stageClear, playStage, runOf, doMenu, get P() { return P; }, get W() { return W; }, get scene() { return scene; }, GFX, startStage, startStory, story, startRescue, startAlbum, rescue, album, heroArmored, bareHero, endStory, startRush, crystalSum, goalMet, WEAR, get titleSel() { return titleSel; }, get armor() { return armorMask; }, set armor(m) { armorMask = m; }, Save, STAGES, loadArea, Cam, KC, composeKarbai, HAIR, Input, spawnEnemy, view, heroFrame, Loop, step(n = 1, draw = true) { for (let i = 0; i < n; i++) update(); if (draw) render(); } };
