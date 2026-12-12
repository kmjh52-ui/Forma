import { createGfx, Z, makeStyle, hexToLinear, materialId } from './px.js';
/* =========================================================
   0. 공통 설정 & 유틸
   ========================================================= */
const T = 16, VH = 168;   // 논리 화면 높이(작을수록 캐릭터가 크게 보임)
const cv = document.getElementById('c'), G0 = cv.getContext('2d');   // 글자·HUD용 겹침 캔버스
const GFX = createGfx(document.getElementById('gl'));               // 게임 화면: pixelcore 렌더러
const LR = document.createElement('canvas'), GL = LR.getContext('2d');   // 저해상도 게임 화면 버퍼
let g = GL;
const view = { scale: 1, vw: 480, vh: VH, ox: 0, oy: 0 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const cx = o => o.x + o.w / 2, cy = o => o.y + o.h / 2;
function resize() {
  const d = Math.min(devicePixelRatio || 1, 3);
  const w = cv.clientWidth, h = cv.clientHeight;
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
    item: () => [784, 1046].forEach((f, i) => tone(f, f, .08, 'square', .06, i * .06)),
    heal: () => [523, 784, 1046].forEach((f, i) => tone(f, f, .1, 'triangle', .07, i * .07)),
    fire: () => noise(.08, .06, 700),
    spark: () => tone(1800, 600, .06, 'sawtooth', .03),
    cutter: () => tone(1500, 900, .1, 'sawtooth', .04),
    stone: () => { tone(120, 40, .25, 'square', .12); noise(.25, .2, 400); },
    cannon: () => { tone(160, 40, .35, 'square', .14); noise(.35, .28, 600); },
    boom: () => { noise(.5, .35, 500); tone(90, 30, .5, 'sawtooth', .1); },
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
    title: { bpm: 110,
      mel: [79,0,84,0,83,81,79,0, 76,0,79,0,77,76,74,0, 72,74,76,79,81,79,76,74, 72,0,0,0,0,0,0,0],
      bass: [48,0,0,0,55,0,0,0, 53,0,0,0,50,0,0,0, 48,0,0,0,57,0,0,0, 55,0,0,0,48,0,0,0] }
  };
  function sched() {
    if (!ac || !song) return;
    const dur = 60 / song.bpm / 2;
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
  return { init, sfx, play, setMuted, get muted() { return muted; } };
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

/* =========================================================
   4. 타일맵 & 충돌
   ========================================================= */
// 타일 코드: 0 빈칸 1 땅 2 구름(아래 통과) 3 가시 4 별블록(아무 공격/흡입) 5 얼음(불) 6 바위(스톤/대형별) 7 나무(커터/대형별) 8 전기(스파크) 9 가짜벽(통과)
// 10 균열 철블록(밤 폭발로만)
const CH = { '#': 1, '=': 2, '^': 3, 'C': 4, 'I': 5, 'R': 6, 'W': 7, 'Z': 8, 'H': 9, 'X': 10 };
const TILE_COL = { 4: '#ffd84a', 5: '#a8e6ff', 6: '#8d8a86', 7: '#b07a44', 8: '#a77bff', 10: '#6a707a' };
const solidT = v => v === 1 || (v >= 4 && v <= 8) || v === 10;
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
  return { w, h, pw: w * T, ph: h * T, t,
    get(x, y) { if (x < 0 || x >= w) return 1; if (y < 0 || y >= h) return 0; return t[y * w + x]; },
    set(x, y, v) { if (x >= 0 && x < w && y >= 0 && y < h) t[y * w + x] = v; } };
}
function moveX(map, o) {
  o.x += o.vx; o.wall = 0;
  const t0 = Math.floor(o.y / T), t1 = Math.floor((o.y + o.h - .01) / T);
  if (o.vx > 0) { const tx = Math.floor((o.x + o.w) / T); for (let ty = t0; ty <= t1; ty++) if (solidT(map.get(tx, ty))) { o.x = tx * T - o.w; o.vx = 0; o.wall = 1; break; } }
  else if (o.vx < 0) { const tx = Math.floor(o.x / T); for (let ty = t0; ty <= t1; ty++) if (solidT(map.get(tx, ty))) { o.x = (tx + 1) * T; o.vx = 0; o.wall = -1; break; } }
}
function moveY(map, o, drop = false) {
  const pb = o.y + o.h; o.y += o.vy; o.on = false; o.bonk = false;
  const l = Math.floor(o.x / T), r = Math.floor((o.x + o.w - .01) / T);
  if (o.vy > 0) { const ty = Math.floor((o.y + o.h) / T); for (let tx = l; tx <= r; tx++) { const v = map.get(tx, ty); if (solidT(v) || (v === 2 && !drop && pb <= ty * T + .01)) { o.y = ty * T - o.h; o.vy = 0; o.on = true; o.ground = v; break; } } }
  else if (o.vy < 0) { const ty = Math.floor(o.y / T); for (let tx = l; tx <= r; tx++) if (solidT(map.get(tx, ty))) { o.y = (ty + 1) * T; o.vy = 0; o.bonk = true; break; } }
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
    this.x += (cx(p) - view.vw * .45 + p.face * 26 - this.x) * .1;
    this.y += (cy(p) - view.vh * .55 - this.y) * .08; this.clamp(map);
    if (this.t > 0) { this.t--; const k = this.a * this.t / this.d; this.sx = rnd(-k, k); this.sy = rnd(-k, k); } else this.sx = this.sy = 0;
  },
  clamp(map) { this.x = clamp(this.x, 0, Math.max(0, map.pw - view.vw)); this.y = clamp(this.y, 0, Math.max(0, map.ph - view.vh)); },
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
  gravity: { name: '그래비티', cap: '#3a2066', trim: '#c9a0ff', deco: 'ring', breaks: [4, 6], hidden: true }
};
const ENEMY = {
  walker: { name: '뽀글이', hp: 12, ab: null, w: 14, h: 12, ai: 'walk', sp: .45, col: '#f0a35e' },
  fireBug: { name: '불씨벌레', hp: 14, ab: 'fire', w: 14, h: 12, ai: 'walk', sp: .55, col: '#ff6a3d', shoot: true },
  cutterLeaf: { name: '칼날풀', hp: 14, ab: 'cutter', w: 14, h: 14, ai: 'hop', col: '#4fc05c' },
  stoneTurtle: { name: '돌거북', hp: 20, ab: 'stone', w: 16, h: 12, ai: 'walk', sp: .28, col: '#9a8f80' },
  sparkBall: { name: '찌릿볼', hp: 12, ab: 'spark', w: 12, h: 12, ai: 'float', col: '#ffe14d' },
  moth: { name: '팔랑이', hp: 8, ab: null, w: 12, h: 10, ai: 'fly', col: '#c58cff' },
  beamEye: { name: '번쩍눈', hp: 12, ab: 'beam', w: 12, h: 12, ai: 'float', col: '#b98cff' },
  swordCrab: { name: '칼집게', hp: 18, ab: 'sword', w: 16, h: 12, ai: 'walk', sp: .5, col: '#e8735a' },
  iceSprite: { name: '눈송이요정', hp: 12, ab: 'ice', w: 12, h: 12, ai: 'hop', col: '#bfeeff' },
  bombBug: { name: '폭탄벌레', hp: 14, ab: 'bomb', w: 14, h: 12, ai: 'walk', sp: .4, col: '#3a3a44' },
  wingBird: { name: '깃털새', hp: 10, ab: 'wing', w: 14, h: 10, ai: 'fly', col: '#fff4d6' },
  hammerMole: { name: '망치두더지', hp: 22, ab: 'hammer', w: 14, h: 12, ai: 'walk', sp: .35, col: '#9a6a3a' },
  fistFrog: { name: '권법개구리', hp: 16, ab: 'fighter', w: 14, h: 12, ai: 'hop', col: '#5ac05a' },
  whirlTop: { name: '회오리팽이', hp: 12, ab: 'tornado', w: 12, h: 12, ai: 'float', col: '#bfe4ee' },
  shadowNinja: { name: '그림자닌자', hp: 14, ab: 'ninja', w: 12, h: 12, ai: 'walk', sp: .8, col: '#2e2e44' }
};
// 스테이지 스키마: { id, name, areas: { 이름: { w, h, theme, bgm, spawn:[x,y], paint:[[op,...]], ents:[{t, ...}] } } }
// paint op: ['rect',x0,y0,x1,y1,문자] / ['line',x,y,길이,문자] / ['row',x,y,'문자열']   좌표 단위 = 타일
const STAGES = {
  '1-1': { id: '1-1', name: '산들바람 초원', crystals: 3, areas: {
    main: { w: 224, h: 17, theme: 'meadow', bgm: 'stage', spawn: [3, 12],
      paint: [
        ['rect', 0, 14, 224, 17, '#'],
        ['rect', 30, 14, 34, 17, '.'],
        ['rect', 20, 12, 22, 14, 'C'], ['line', 12, 11, 4, '='],
        ['line', 37, 13, 3, '^'],
        ['rect', 56, 8, 66, 9, '#'], ['rect', 65, 9, 66, 14, '#'], ['rect', 56, 9, 58, 14, 'I'],
        ['line', 72, 8, 4, '='], ['line', 76, 4, 4, '='], ['line', 68, 11, 3, '='],
        ['rect', 88, 11, 94, 12, 'R'], ['rect', 88, 12, 89, 14, '#'], ['rect', 93, 12, 94, 14, '#'],
        ['rect', 100, 10, 104, 11, 'C'], ['line', 106, 9, 4, '='],
        ['rect', 116, 6, 121, 14, '#'], ['rect', 116, 11, 121, 14, 'H'], ['line', 110, 10, 4, '='],
        ['rect', 134, 9, 146, 10, '#'], ['rect', 145, 10, 146, 14, '#'], ['rect', 134, 10, 136, 14, 'W'],
        ['rect', 150, 11, 152, 14, 'Z'], ['line', 156, 10, 4, 'C'],
        ['rect', 168, 14, 173, 17, '.'], ['line', 164, 9, 4, '='], ['line', 178, 11, 3, '='], ['rect', 182, 12, 184, 14, 'X'],
        ['rect', 196, 8, 209, 9, '#'], ['rect', 208, 9, 209, 14, '#'], ['rect', 196, 9, 198, 14, 'X']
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
        { t: 'sign', x: 3, y: 8.6, s: 'B: 펀치 · B 꾹: 흡입 → B 섬광탄 / ▼ 삼키기' },
        { t: 'sign', x: 23, y: 8.6, s: 'G+B: 에너지포 · ▲+B: 어퍼컷' },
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
  } }
};

/* =========================================================
   7. 월드 상태
   ========================================================= */
const W = { stage: null, areaName: '', area: null, map: null, enemies: [], shots: [], eshots: [], items: [], doors: [], signs: [], boss: null,
  time: 0, crystals: new Set(), cleared: 0, showHit: false };
let P = null;            // 플레이어
let scene = 'title';     // title | play | pause | clear
let fade = 0, fadeTo = null;

function loadArea(stageId, areaName, keepPlayer) {
  const st = STAGES[stageId], a = st.areas[areaName];
  W.stage = st; W.areaName = areaName; W.area = a; W.map = buildMap(a);
  W.enemies = []; W.shots = []; W.eshots = []; W.items = []; W.doors = []; W.signs = []; W.boss = null;
  const saved = Save.stage(stageId);
  for (const e of a.ents) {
    const x = e.x * T, y = e.y * T;
    if (e.t === 'enemy') spawnEnemy(e.k, x, y + T);
    else if (e.t === 'door') W.doors.push({ x: x, y: y - 8, w: 18, h: 24 + 8, to: e.to, label: e.label });
    else if (e.t === 'sign') W.signs.push({ x, y: Math.min(y + 2.2 * T, 12.2 * T), s: e.s });
    else if (e.t === 'abStar') W.items.push(item('abStar', x, y, { content: e.ab, life: -1, phys: false, bounce: false, pedestal: true }));
    else if (e.t === 'boss') W.boss = makeBoss(e.k, x, y);
    else if (e.t === 'crystal') { if (!W.crystals.has(e.id) && !saved.crystals.includes(e.id)) W.items.push(item('crystal', x + 2, y + 2, { id: e.id })); }
    else W.items.push(item(e.t, x + 2, y + 4));
  }
  const [sx, sy] = a.spawn;
  if (!keepPlayer || !P) P = makePlayer(sx * T + 2, sy * T + 2, P);
  else { Object.assign(P, { x: sx * T + 2, y: sy * T + 2, vx: 0, vy: 0, state: 'normal' }); P.spawn = { x: P.x, y: P.y }; P.safe = { ...P.spawn }; }
  Cam.snap(P, W.map);
  GFX.setArea({ map: W.map, theme: a.theme, signs: W.signs.map(sg => ({ x: sg.x, y: sg.y, w: signW(sg.s) })), doors: W.doors, seed: 7 });
  Sound.play(a.bgm);
}
function startStage(id) { W.time = 0; W.crystals = new Set(); W.cleared = 0; P = null; loadArea(id, 'main'); scene = 'play'; }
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
      it.vy = Math.min(5, it.vy + .25); const vy0 = it.vy;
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
  if (it.kind === 'crystal') { W.crystals.add(it.id); sfx.fanfare(); FX.stars(cx(it), cy(it), 10, '#8ff0ff'); toast(`스타 크리스탈 ${W.crystals.size + Save.stage(W.stage.id).crystals.filter(c => !W.crystals.has(c)).length} / ${W.stage.crystals}`); }
}
function heal(n) { P.hp = Math.min(P.maxHp, P.hp + n); sfx.heal(); FX.stars(cx(P), cy(P), 6, '#9effa6'); }

/* =========================================================
   9. 적
   ========================================================= */
function spawnEnemy(k, x, yBottom) {
  const d = ENEMY[k];
  W.enemies.push({ k, d, x, y: yBottom - d.h, w: d.w, h: d.h, vx: -(d.sp || 0), vy: 0, hp: d.hp, t: Math.floor(rnd(0, 120)), x0: x, y0: yBottom - d.h, face: -1, flash: 0, sucked: 0, on: false });
}
function updateEnemies() {
  for (const e of W.enemies) {
    if (Math.abs(e.x - P.x) > view.vw + 80) continue;
    e.t++; if (e.flash > 0) e.flash--;
    if (e.sucked > 0) { e.sucked--; continue; }
    const d = e.d;
    if (d.ai === 'walk') {
      e.vy = Math.min(6, e.vy + .3); const vx = e.vx; moveX(W.map, e); if (e.wall) e.vx = -vx; moveY(W.map, e);
      if (e.on) { const fx = e.vx > 0 ? e.x + e.w + 1 : e.x - 1; if (!solidT(W.map.get(Math.floor(fx / T), Math.floor((e.y + e.h + 2) / T))) && W.map.get(Math.floor(fx / T), Math.floor((e.y + e.h + 2) / T)) !== 2) e.vx = -e.vx; }
      e.face = Math.sign(e.vx) || e.face;
      if (d.shoot && e.t % 170 === 0 && Math.abs(cx(e) - cx(P)) < 130) { e.face = Math.sign(cx(P) - cx(e)) || 1; W.eshots.push({ k: 'flame', x: cx(e) + e.face * 8, y: e.y + 3, w: 8, h: 8, vx: e.face * 2.2, vy: 0, life: 50, dmg: 10 }); sfx.fire(); }
    } else if (d.ai === 'hop') {
      e.vy = Math.min(6, e.vy + .3); moveX(W.map, e); moveY(W.map, e);
      if (e.on) { e.vx *= .8; if (e.t % 90 === 0) { e.face = Math.sign(cx(P) - cx(e)) || -1; e.vy = -4.5; e.vx = e.face * 1.2; } }
    } else if (d.ai === 'float') { e.y = e.y0 + Math.sin(e.t * .05) * 10; e.face = Math.sign(cx(P) - cx(e)) || -1; }
    else if (d.ai === 'fly') { e.x = e.x0 + Math.sin(e.t * .02) * 40; e.y = e.y0 + Math.sin(e.t * .07) * 12; e.face = Math.cos(e.t * .02) > 0 ? 1 : -1; }
    if (e.y > W.map.ph + 30) e.dead = true;
    if (!e.dead && overlap(P, e)) {
      if (P.candy > 0 || ['stone', 'burn', 'spin', 'plunge', 'dive'].includes(P.state)) damageEnemy(e, 99, Math.sign(cx(e) - cx(P)));
      else hurtPlayer(12, cx(e));
    }
  }
  W.enemies = W.enemies.filter(e => !e.dead);
}
function damageEnemy(e, dmg, dir) {
  if (e.dead) return;
  e.hp -= dmg; e.flash = 8; Loop.hitstop = Math.max(Loop.hitstop, 3); sfx.hit();
  if (e.d.ai === 'walk' || e.d.ai === 'hop') { e.vx = dir * 1.5; e.vy = -2; }
  if (e.hp <= 0) { e.dead = true; FX.burst(cx(e), cy(e), e.d.col, 12); FX.stars(cx(e), cy(e), 5); sfx.kill(); Cam.shake(1.5, 6); }
}

/* =========================================================
   10. 보스 (Step 1: 포대 허수아비 — 다다다 포격 패턴의 시험판)
   ========================================================= */
function makeBoss(k, x, yBottom) { return { k, name: '포대 허수아비', x, y: yBottom - 44, w: 34, h: 44, vx: 0, vy: 0, hp: 260, max: 260, t: 0, flash: 0, face: -1, phase: 1, tele: 0, on: true, dead: false, deadT: 0, intro: 90 }; }
function updateBoss() {
  const b = W.boss; if (!b) return;
  if (b.dead) {
    b.deadT++;
    if (b.deadT % 8 === 0 && b.deadT < 100) { FX.burst(b.x + rnd(0, b.w), b.y + rnd(0, b.h), '#ffb347', 14, 3); sfx.boom(); Cam.shake(3, 10); }
    if (b.deadT === 110) { W.boss = null; stageClear(); }
    return;
  }
  if (b.intro > 0) { b.intro--; return; }
  b.t++; if (b.flash > 0) b.flash--;
  b.face = Math.sign(cx(P) - cx(b)) || -1;
  if (b.hp < b.max * .5 && b.phase === 1) { b.phase = 2; toast('포대 허수아비가 화났어요! 연속 포격'); }
  b.vy = Math.min(7, b.vy + .35); const wasOn = b.on; moveX(W.map, b); moveY(W.map, b);
  if (b.on && !wasOn) { Cam.shake(4, 14); sfx.stone(); for (const s of [-1, 1]) W.eshots.push({ k: 'wave', x: cx(b) - 6, y: b.y + b.h - 10, w: 12, h: 10, vx: s * 2.6, vy: 0, life: 70, dmg: 12 }); b.vx = 0; }
  const cyc = b.phase === 1 ? 150 : 110;
  const m = b.t % cyc;
  if (m === 40) b.tele = 30;
  if (b.tele > 0 && --b.tele === 0) {
    const shots = b.phase === 1 ? 1 : 3;
    for (let i = 0; i < shots; i++) {
      const dx = cx(P) - cx(b) + rnd(-20, 20) + (i - 1) * 40, tt = 50;
      W.eshots.push({ k: 'ball', x: cx(b) - 6 + b.face * 14, y: b.y + 18, w: 12, h: 12, vx: dx / tt, vy: -5.5 - i * .3, g: .22, life: 200, dmg: 15 });
    }
    sfx.cannon(); Cam.shake(2, 8); b.vx = -b.face * 1.2;
  }
  if (b.t % (b.phase === 1 ? 340 : 260) === 300 % (b.phase === 1 ? 340 : 260) && b.on) { b.vy = -7; b.vx = b.face * 1.6; }
  if (overlap(P, b)) { if (P.candy > 0) hitBoss(10); else hurtPlayer(16, cx(b)); }
}
function hitBoss(dmg) {
  const b = W.boss; if (!b || b.dead || b.intro > 0 || b.flash > 0) return false;
  b.hp -= dmg; b.flash = 10; sfx.hit(); Loop.hitstop = Math.max(Loop.hitstop, 4); Cam.shake(2, 6); FX.text(cx(b), b.y - 6, String(dmg), '#ffe066');
  if (b.hp <= 0) { b.hp = 0; b.dead = true; Loop.slowT = 90; sfx.boom(); toast('격파!'); W.eshots = []; }
  return true;
}
function updateEShots() {
  for (const s of W.eshots) {
    s.life--; s.x += s.vx; s.y += s.vy; if (s.g) s.vy += s.g;
    if (s.k === 'ball') {
      const tile = W.map.get(Math.floor(cx(s) / T), Math.floor((s.y + s.h) / T));
      if (solidT(tile) || s.y > W.map.ph) {
        s.life = 0; FX.burst(cx(s), s.y + s.h, '#ffb347', 14, 2.6); sfx.boom(); Cam.shake(2.5, 8);
        // 착탄하면 흡입 가능한 별 파편이 튄다 → 빨아들여 유성탄으로 반격
        for (const v of [-1.4, 1.4]) W.items.push(item('bit', cx(s) - 5, s.y - 10, { vx: v, vy: -3 }));
      }
    } else if (s.k === 'flame' || s.k === 'wave') { if (solidT(W.map.get(Math.floor(cx(s) / T), Math.floor(cy(s) / T)))) s.life = 0; }
    if (s.life > 0 && overlap(P, s)) { if (hurtPlayer(s.dmg, cx(s))) s.life = 0; }
  }
  W.eshots = W.eshots.filter(s => s.life > 0);
}

/* =========================================================
   11. 플레이어 공격(투사체/판정)
   ========================================================= */
// shot: { k, x,y,w,h, vx,vy, g, life, dmg, breaks:[타일코드], pierce, follow:{ox,oy}, wallStop, hits:Set, tick }
function shot(o) { const s = Object.assign({ vx: 0, vy: 0, g: 0, life: 20, dmg: 10, breaks: [4], pierce: false, wallStop: true, tick: 0, hits: new Set(), t: 0 }, o); W.shots.push(s); return s; }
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
    if (s.follow) { s.x = P.x + P.w / 2 + s.follow.ox * P.face - s.w / 2; s.y = P.y + s.follow.oy; }
    else if (s.k !== 'field') {
      if (s.k === 'boomerang' && s.t > 22) { const dx = cx(P) - cx(s), dy = cy(P) - cy(s), d = Math.hypot(dx, dy) || 1; s.vx += dx / d * .5; s.vy += dy / d * .5; s.vx *= .94; s.vy *= .94; if (d < 12) { s.life = 0; } }
      s.vy += s.g; s.x += s.vx; s.y += s.vy;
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
      if (s.fx !== undefined && fistOnHit(s, e)) continue;
      if (s.k === 'punch' || s.k === 'uppercut' || s.k === 'dpspin' || s.k === 'rushfist') { Loop.hitstop = Math.max(Loop.hitstop, s.combo === 3 || s.k !== 'punch' ? 5 : 3); FX.stars(cx(e), cy(e), 3, s.col || '#fff'); }
      damageEnemy(e, s.dmg, Math.sign(s.vx || P.face));
      if (s.k === 'star' && (s.lv || 1) >= 3) { FX.burst(cx(e), cy(e), STAR_LV[s.lv].col, 8 + s.lv * 2, 2.5); Cam.shake(1.5 + s.lv * .4, 6); }
      if (!s.pierce) { s.life = 0; break; }
    }
    // 적 탄환 상쇄 (공기탄·유성탄·냉기·빔)
    if (s.k === 'cannon' && s.el === 'bomb' && s.life <= 0) explode(s);
    if (['puff', 'star', 'frost', 'wavebeam', 'slash', 'cannon'].includes(s.k)) for (const es of W.eshots) if (es.k === 'flame' && overlap(s, es)) { es.life = 0; FX.burst(cx(es), cy(es), s.k === 'frost' ? '#bfeeff' : '#ffb347', 6); }
    if (W.boss && s.dmg > 0 && s.life > 0 && !s.hits.has('boss') && overlap(s, W.boss)) { if (hitBoss(s.dmg)) { s.hits.add('boss'); if (!s.pierce) s.life = 0; } }
    if (s.x < -50 || s.x > W.map.pw + 50) s.life = 0;
  }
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
  if (W.boss && !s.hits.has('boss') && overlap(s, W.boss)) { if (hitBoss(s.dmg)) { s.hits.add('boss'); s.life = 0; FX.burst(cx(s), cy(s), '#bfeeff', 12, 2.2); } }
}

/* =========================================================
   12. 플레이어 — 썬글라스맨
   ========================================================= */
const PH = { grav: .34, maxFall: 5.8, walk: 1.7, run: 3.0, acc: .28, airAcc: .2, fric: .66, airFric: .93,
  jump: -6.3, jumpFull: -5.2, cut: -2.4, coyote: 6, buffer: 7, hGrav: .12, hFall: 1.05, hFlap: -2.7, hRun: 1.25, fullRun: 1.25 };
function makePlayer(x, y, old) {
  return { x, y, w: 12, h: 14, vx: 0, vy: 0, face: 1, on: false, state: 'normal', t: 0,
    hp: old ? old.hp : 100, maxHp: 100, ability: old ? old.ability : null, mouth: [], crouch: false,
    coy: 0, buf: 0, inv: 0, candy: 0, sqx: 1, sqy: 1, anim: 0, topY: y, drop: 0, god: old ? old.god : false,
    inhT: 0, capT: 0, abT: 0, charge: 0, swT: 0, newAb: null, hurtT: 0, rollT: 0, slideT: 0, burnT: 0, stoneT: 0,
    spawn: { x, y }, safe: { x, y }, safeT: 0 };
}
const full = () => P.mouth.length > 0;
function setH(h) { if (P.h !== h) { P.y += P.h - h; P.h = h; } }

function updatePlayer() {
  const p = P, inp = Input, map = W.map;
  const dir = (inp.held.right ? 1 : 0) - (inp.held.left ? 1 : 0);
  const wasOn = p.on;
  p.t++;
  if (p.inv > 0) p.inv--;
  if (p.comboT > 0) p.comboT--;
  if (p.candy > 0) { p.candy--; if (p.t % 3 === 0) FX.add({ x: cx(p) + rnd(-6, 6), y: cy(p) + rnd(-6, 6), vy: -.5, life: 16, max: 16, k: 'star', r: 2, c: `hsl(${p.t * 12 % 360},90%,70%)` }); }
  p.buf = inp.pressed('a') ? PH.buffer : Math.max(0, p.buf - 1);
  p.coy = p.on ? PH.coyote : Math.max(0, p.coy - 1);
  if (p.drop > 0) p.drop--;
  let grav = PH.grav, maxFall = PH.maxFall, ctrl = true;

  const jump = (v = PH.jump) => { p.vy = full() ? PH.jumpFull : v; p.buf = 0; p.coy = 0; p.on = false; p.sqx = .72; p.sqy = 1.3; FX.dust(cx(p), p.y + p.h, 3); sfx.jump(); };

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
      if (!inp.held.g || !p.on) p.state = 'normal';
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
    case 'ability': ctrl = abilityHold(); airDrift(dir); break;
    case 'punch': {
      ctrl = false; p.abT++; if (p.on) p.vx *= .7; else { airDrift(dir); grav = .22; }
      if (inp.pressed('b')) p.pBuf = 8; else if (p.pBuf > 0) p.pBuf--;
      // B를 꾹 누르고 있으면: 능력 없음 → 흡입 / 능력 있음 → 능력 고유 기술
      if (p.combo === 1 && inp.held.b && p.abT >= 9) {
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
      ctrl = false; if (p.ability === 'tornado') { if (dir) p.face = dir; grav = inp.held.a ? -.05 : .08; maxFall = 1.2; p.vx = p.face * 2.8; } else p.vx = p.face * 2.6; if (p.t % 4 === 0) FX.dust(cx(p), p.y + p.h, 1);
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

  if (p.state === 'normal') {
    // 웅크리기
    p.crouch = inp.held.down && p.on && !full() && !p.ability || (inp.held.down && p.on && p.ability && !full());
    if (inp.pressed('down') && full()) swallow();
    const maxV = full() ? PH.fullRun : (inp.run ? PH.run : PH.walk);
    if (!p.crouch) {
      const acc = p.on ? PH.acc : PH.airAcc;
      if (dir) { p.vx += dir * acc; p.face = dir; } else p.vx *= p.on ? PH.fric : PH.airFric;
      if (Math.abs(p.vx) > maxV) p.vx = Math.sign(p.vx) * Math.max(maxV, Math.abs(p.vx) - .3);
      if (inp.run && p.on && dir && p.t % 6 === 0) FX.dust(cx(p) - p.face * 6, p.y + p.h, 1);
    } else { p.vx *= .7; if (dir) p.face = dir; }

    if (p.crouch && (inp.pressed('a') || inp.pressed('b'))) { // 슬라이딩
      if (p.on && map.get(Math.floor(cx(p) / T), Math.floor((p.y + p.h + 1) / T)) === 2 && inp.pressed('a')) { p.drop = 8; p.y += 1; p.on = false; }
      else { p.state = 'slide'; p.slideT = 22; sfx.slide(); shot({ k: 'slide', follow: { ox: 6, oy: 3 }, w: 14, h: 8, life: 22, dmg: 14, breaks: [4], pierce: true, wallStop: false }); }
    } else if (p.buf && p.coy) jump();
    else if (inp.pressed('a') && !p.on && !full()) { p.state = 'hover'; p.vy = Math.min(p.vy, PH.hFlap); p.sqx = 1.25; p.sqy = .85; sfx.flap(); }
    else if (inp.pressed('b')) {
      if (full()) spit();
      else startAttack();
    } else if (inp.pressed('x') && p.ability) dropAbility(-p.face * 1.6);
    else if (inp.held.g && p.on && !full()) { p.state = 'guard'; sfx.guard(); }
    else if (inp.pressed('up')) { const d = W.doors.find(d => overlap(p, d)); if (d) goDoor(d.to); }
    if (p.state === 'normal' && !p.on && !inp.held.a && p.vy < PH.cut) p.vy = PH.cut;
  }

  setH((p.crouch && p.state === 'normal') || p.state === 'slide' ? 9 : 14);
  if (p.state !== 'normal') p.crouch = false;
  p.vy = Math.min(maxFall, p.vy + grav);
  moveX(map, p); moveY(map, p, p.drop > 0);

  if (!p.on) p.topY = Math.min(p.topY, p.y);
  if (p.on && !wasOn) {
    const fh = p.y - p.topY; p.sqx = 1.3; p.sqy = .74; p.landT = 8;
    if (p.state === 'hover') p.state = 'normal';
    if (p.state === 'plunge' || p.state === 'dive') {
      for (const s of W.shots) if (s.k === 'plunge' || s.k === 'dive') s.life = 0;
      shot({ k: 'wave', x: cx(p) - 10, y: p.y + p.h - 8, w: 20, h: 8, life: 6, dmg: 14, breaks: p.ability === 'sword' ? [4, 7] : [4], pierce: true, wallStop: false });
      p.state = 'normal'; Cam.shake(2.5, 8); FX.dust(cx(p), p.y + p.h, 8); sfx.land();
    }
    if (p.state === 'stone' && fh > 24) { // 스톤 착지 충격파
      Cam.shake(4, 12); sfx.stone(); FX.dust(cx(p), p.y + p.h, 10);
      for (const s of [-1, 1]) shot({ k: 'wave', x: cx(p) - 6, y: p.y + p.h - 8, w: 12, h: 8, vx: s * 2.6, life: 20, dmg: 16, breaks: [4], pierce: true });
    } else if (fh > 44) { FX.dust(cx(p), p.y + p.h, 6); sfx.land(); Cam.shake(Math.min(3, fh / 40), 8); }
  }
  if (p.on) p.topY = p.y;
  p.sqx += (1 - p.sqx) * .2; p.sqy += (1 - p.sqy) * .2; if (p.landT > 0) p.landT--;
  p.anim += p.on ? Math.abs(p.vx) * .18 : .1;
  if (p.on && p.ground === 1 && p.inv === 0 && ++p.safeT > 20) { p.safe = { x: p.x, y: p.y }; p.safeT = 0; }

  // 가시 / 구덩이
  const core = { x: p.x + 2, y: p.y + 3, w: p.w - 4, h: p.h - 3 };
  let spike = false; tilesIn(core, (x, y) => { if (map.get(x, y) === 3) spike = true; });
  if (spike) hurtPlayer(15, cx(p) + p.face * 10);
  if (p.y > map.ph + 40) { hurtPlayer(15, cx(p), true); Object.assign(p, { x: p.safe.x, y: p.safe.y - 2, vx: 0, vy: 0, state: 'normal' }); Cam.snap(p, map); }
}

// ---- 흡입: 전방 기류 안의 적·별블록·능력 별·별 파편을 입으로 끌어당긴다 ----
function doInhale() {
  const p = P, mx = p.face > 0 ? p.x + p.w : p.x, my = p.y + 7;
  const zone = { x: p.face > 0 ? mx : mx - 76, y: my - 22, w: 76, h: 44 };
  p.inhT++;
  if (p.inhT % 2 === 0) FX.wind(mx, my, p.face);
  if (p.inhT % 14 === 0) sfx.inhale();
  const pull = o => {
    const dx = mx - cx(o), dy = my - cy(o), d = Math.hypot(dx, dy) || 1, sp = 1.4 + Math.max(0, 76 - d) * .06;
    o.x += dx / d * Math.min(sp, d); o.y += dy / d * Math.min(sp, d); o.sucked = 2;
    return d < 11;
  };
  for (const e of W.enemies) if (!e.dead && overlap(zone, e)) { if (pull(e)) { e.dead = true; capture(e.d.ab); } }
  for (const it of W.items) if (!it.dead && it.inh && overlap(zone, it)) { if (pull(it)) { it.dead = true; capture(it.content); } }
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
  p.mouth = [];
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
  if (ab) { p.state = 'swallow'; p.swT = 40; p.newAb = ab; if (p.ability) dropAbility(-p.face * 1.2, true); Loop.hitstop = 8; sfx.transform(); FX.stars(cx(p), cy(p), 8, '#fff'); }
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
  return { fire: 'B 꾹: 화염 · 달리며 B: 버닝 돌진', cutter: 'B: 부메랑 · ▲+B: 올려베기', stone: 'B: 바위 변신(무적·낙하 쿵) · 다시 B: 해제', spark: 'B 꾹: 방전 · 오래 모았다 떼면 번개탄',
    beam: 'B: 채찍 빔 · 계속 꾹 → 떼면 파동 빔(벽 관통)', sword: 'B 연타: 3연 베기 · 달리며 B: 회전 베기 · 공중 ▼+B: 내려찍기', ice: 'B 꾹: 냉기 — 얼린 적은 밀어서 차기', bomb: 'B: 폭탄 던지기(▲ 높이, 달리며 멀리) · ▼+B: 설치', wing: '공중 A: 빠른 비행 · B: 깃털 3발 · 공중 ▼+B: 급강하', hammer: 'B: 내려치기(철블록도 부숨) · 달리며 B: 해머 회전 · 공중 ▼+B: 쿵', fighter: 'B 꾹: 초고속 연타 → 떼면 마무리 펀치 · ▲+B: 어퍼', tornado: 'B: 회오리로 변신(◀▶ 조종)', ninja: 'B: 수리검 · ▲+B: 세 갈래 수리검 · 공중 ▼+B: 낙하 베기', gravity: 'B: 중력 구체 → 중력장 · 공중 ▼+B: 아래로 투하' }[a];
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
      const big = p.combo === 3; sfx.slash(); if (big) { p.vx = p.face * 2.2; Cam.shake(1.5, 5); }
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
    else { p.state = 'ability'; p.abT = 0; p.vx *= .3; sfx.slash(); setTimeout(() => { if (P.state !== 'ability' || P.ability !== 'hammer') return; Cam.shake(2.5, 8); sfx.stone(); shot({ k: 'slash', combo: 3, follow: { ox: 13, oy: -2 }, w: 26, h: 22, life: 8, dmg: 26, breaks: [4, 6, 7], pierce: true, wallStop: false }); FX.dust(cx(P) + P.face * 14, P.y + P.h, 4); }, 110); }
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
    gravity: { col: '#9a6aff', breaks: [4, 6], add: 4, fx: 'pull', name: '중력주먹' }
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
  p.comboT = 26; p.state = 'punch'; p.abT = 0; p.pBuf = 0;
  const fin = p.combo === 3, reach = (E.reach || 0) + (fin ? 4 : 0);
  if (fin) { p.vx = p.face * 2.2; }
  shot({ k: 'punch', combo: p.combo, el: p.ability, col: E.col, fx: E.fx, follow: { ox: 10 + reach / 2, oy: p.combo === 2 ? 2 : -2 }, w: 12 + reach, h: 10, life: 6,
    dmg: [8, 9, 15][p.combo - 1] + E.add, breaks: E.breaks, pierce: true, wallStop: false });
  sfx.punch(p.combo); p.sqx = 1.1; p.sqy = .95;
  // 마무리 3타의 능력 효과
  if (fin && p.ability === 'bomb') setTimeout(() => { if (P.state === 'punch') explode({ x: cx(P) + P.face * 16 - 5, y: P.y, w: 10, h: 10, life: 1 }); }, 70);
  if (fin && p.ability === 'cutter' && !W.shots.some(s => s.k === 'boomerang')) shot({ k: 'boomerang', x: cx(p) + p.face * 6 - 6, y: p.y + 2, w: 12, h: 12, vx: p.face * 4.6, life: 90, dmg: 12, breaks: [4, 7], pierce: true });
  if (fin && p.ability === 'wing') for (const a of [-.2, .2]) shot({ k: 'feather', x: cx(p) + p.face * 6 - 5, y: p.y + 3, w: 10, h: 6, vx: p.face * 4.6 * Math.cos(a), vy: 4.6 * Math.sin(a), life: 36, dmg: 8, breaks: [4] });
  if (fin && p.ability === 'beam') for (let i = 1; i <= 5; i++) shot({ k: 'beamdot', x: cx(p) + p.face * (14 + i * 7) - 3, y: p.y + 2, w: 6, h: 6, life: 6, dmg: 6, breaks: [4, 8], pierce: true, wallStop: false });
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
  if (a === 'fire') {
    if (p.abT % 3 === 0) { shot({ k: 'flame', x: cx(p) + p.face * 8 - 5, y: p.y + 3 + rnd(-2, 2), w: 10, h: 9, vx: p.face * rnd(2.8, 3.6), vy: rnd(-.3, .3), life: 16, dmg: 4, breaks: [4, 5], pierce: true }); }
    if (p.abT % 8 === 0) sfx.fire();
    p.vx *= .8;
    if (!Input.held.b) p.state = 'normal';
    return false;
  }
  if (a === 'hammer') { if (p.on) p.vx *= .7; if (p.abT > 20) p.state = 'normal'; return false; }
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

function hurtPlayer(dmg, fromX, force) {
  const p = P;
  if (p.god) return false;
  if (!force && (p.inv > 0 || p.candy > 0 || ['roll', 'stone', 'burn', 'swallow', 'spin', 'plunge', 'dive', 'rush'].includes(p.state) || (p.state === 'dp' && p.abT > 14))) return false;
  if (!force && p.state === 'guard') {
    const d = Math.max(1, Math.ceil(dmg * .25)); p.hp -= d; p.inv = 24; sfx.guard(); FX.stars(cx(p), cy(p), 4, '#9fe8ff'); p.vx = Math.sign(cx(p) - fromX) * 1.2;
    FX.text(cx(p), p.y - 4, '가드', '#9fe8ff');
  } else {
    p.hp -= dmg; p.inv = 90; p.state = 'hurt'; p.hurtT = 22;
    p.vx = (Math.sign(cx(p) - fromX) || -p.face) * 2.4; p.vy = -3.6;
    Loop.hitstop = 6; Cam.shake(3, 12); sfx.hurt(); FX.stars(cx(p), cy(p), 5, '#ff9a9a');
    if (p.mouth.length) p.mouth = [];
    if (p.ability && dmg >= 10) dropAbility(Math.sign(cx(p) - fromX) * 1.8 || 1.8);
  }
  if (p.hp <= 0) {
    toast('쓰러졌어요… 구역 처음부터 다시!');
    p.hp = p.maxHp; p.ability = null; p.mouth = [];
    fade = 1; fadeTo = () => loadArea(W.stage.id, W.areaName, true);
  }
  return true;
}

function stageClear() {
  const id = W.stage.id, s = Save.stage(id);
  s.clear = true; if (!s.best || W.time < s.best) s.best = W.time;
  for (const c of W.crystals) if (!s.crystals.includes(c)) s.crystals.push(c);
  if (!Save.data.unlocked.includes('1-2')) Save.data.unlocked.push('1-2');
  Save.write();
  scene = 'clear'; W.cleared = 1; sfx.fanfare(); Sound.play('title');
}

/* =========================================================
   13. 그리기
   ========================================================= */
const THEMES = {
  meadow: { sky: ['#3d9fe3', '#8fd3f7', '#e9f8ff'], sun: '#fff4c8', sunY: .2, mtn: ['#a3c9e8', '#c9e2f3'], hill1: '#93d39c', hill2: '#62bb6c', tree: '#3c9652', treeHi: '#5cb56c',
    dirt: '#9a6a3e', dirtDk: '#5e3a20', stone: '#b38658', grass: '#5bc45e', grassHi: '#a6e895', grassDk: '#3a9446', flowers: ['#ffffff', '#ffd84a', '#ff8ab0'], amb: 'pollen' },
  dusk: { sky: ['#241a4f', '#6e4688', '#f39a6c'], sun: '#ffd49a', sunY: .62, mtn: ['#4a3a6c', '#6a4a7c'], hill1: '#5a3f6e', hill2: '#3e2d52', tree: '#2a1e3e', treeHi: '#3e2e58',
    dirt: '#6a4a48', dirtDk: '#33222a', stone: '#8a6a66', grass: '#8a78b8', grassHi: '#c8b8f0', grassDk: '#5a4a88', flowers: ['#ffd49a'], amb: 'firefly', stars: true }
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
const HERO = {"pal":{"a":"#fcfdfc","b":"#e2fdf8","c":"#b8fce5","d":"#d0f6eb","e":"#cfdee0","f":"#a9fcde","g":"#aaf9dd","h":"#9ef9d8","i":"#99f2d2","j":"#8cdbc7","k":"#a2bcbe","l":"#949598","m":"#5db9ab","n":"#518f89","o":"#a93847","p":"#403a42","q":"#1e373a","r":"#15161e","s":"#ffe26e","t":"#eea248"},"frames":{"walk0":{"rows":["............#...........................","...........#j##.........................","...........#jdc##.......................","...........#nfcce##.....................","...........#njffcdd##...................","............#mjfffcdc##......#..........","............#mmfffffcdk#....#p#.........","............#nmmfffffcdd#..#nc#.........","............#mmmffffffcdd#.#mgq#........","...#####.....#mmjffffffddb#nmfb#........","..#nnnnn######mmmffffffcddemjid#........","..#igggcgnqqrnmmmffffffccddnmhdn#.......","...#mihhhfcccgmmmhfffffcgcdcmidd#.......","...#nmjhhhhhhhhhhhfffcgccgdchhcd#.......","....#mmmhhhhhhhhhggggcgccggfffcd#.......",".....#mmmhhhhiigggggcgccccccfgcdc#......",".....#kmmmhhgrqpqggggcccccccfcccj#......","......#mmmmhgprrqqqngcccccccccmk#.......","......#pmmmjgjrrrrrrrrncccgcgq##........",".......#pmmmfcprrrrrllnrpkgrrr#.........","......#ppmmgfcgprrrlllqqrrrrrr#.........","......#pcffffcgirrpllqprrrrrr#..........",".....#lgffgggcggmqlllqqrrrrrq##.........","....#ccgfggggcgggqnlrlrrriinrqq#........","...#icgmmmnnkcggggnrrrrphihhqrrq#.......","...#pnmmmnbbccgfgggjnnihhhhhhjmgp#......","...#qqqpnaadjmgggghhgihhhhhhhhinq#......","....####baepnmmfhghgginnnnnhghq#####....","....#lkleepmmmmmhhffgggggggggpmgkebl##..","...#bbabppnmmmmmmjhhgggggffgn#kkkdbbbe#.","..#kklkbbp#p#pmmmmmhgggggggk#.#keeaabae#","..#aaaaee#.#.##pmmmmihjgggp#..#ekkbapaa#",".#aaaaaab#.....#qnmmjhnnjn#....#kenapaa#","#baaaaaaae#.....##qpjggnp#......#dlpkba#","#baaaaaaae#.....#nmm#mggm#......#eeeekk#",".#baaaakke#..###nmmn##jcgn#.....#ndede#.",".#kkbbkkn####gnnmmn#..#ggi##...#######..","..#nkkk###rplcnmmn#...#nileb#.#qprp#....","...####.#roopkgpl#.....#baaak#ppooop#...","........#pooopiig#.....#deeooaeooooop#..","........#rooool##.....#leeooaatoopn##...","........#rpookkor##....#poooaaoppn#.....",".........#rlloooorr#...#poookpp#n#......","..........#poooooor#...#pooopn#.#.......","..........#rpoooopr#...#poopnn#.........","...........#rrrrrrr#....#ppppp#.........","............#######......#####.........."],"cx":18,"hat":[18,3],"fo":[39,32]},"walk1":{"rows":["...........##......................","..........#qk##....................","..........#jccl##..................","..........#mjhcdd#.................","...........#mihccd##...............","...........#mmhhgcdd##......#......","...........#nmihfggddd#....#n#.....","............#mmgggggddb#..#nhp#....","............#mmiggggcdbd#.#jij#....","..######....#mmmgggggcdbb#nmic#....",".#pppppn####qmmmggggcccbbjmmic#....","#pmgfcccgggpnmmmigggccccbdmmigl#...",".#qmjhffccccghimmggggccccdgjigc#...","..#nmmifgghhgggggggggcgggcggggc#...","...#pmmjgghhhggggcccccggggggggd#...","....#nmmihggnngggccccgggggggggc#...",".....#mmmjggnnpqqgccggggggggghg#...",".....#pmmmignrrpppppcggffffggk#....","......#pjjmggrrrrrrpqqlihgiqrr#....","......#pjjjggkrrrrrlkprrrnrrr#.....",".....#qqmjgccgnrrrkklrprrrrrr#.....",".....#pccccgccgqrpkkrprrrrrr##.....","....#ncccccccggiqpknprrrrqrr#q#....","..##cgggggggcggggqlrprrqjinrrrr#...",".#ncgjjmmmmlcggggiqrrrpiiihirrjg#..","..#nmmmmmmnbcjgghhhjjiihhhhhhigk#..","...##ppmmndbnmhhgfhimighghhhhin#...",".....####lddnmihhhhhinppppjhip#....","........#gcnnmmjhhhhhghgcgggnn#....","........#dcnnmmmmihhhfffffgnpg##...",".......##kepppmmmmmjfffggip##kab#..","......#aaaab###mmmmjmjjjjp#kkkbe#..","......#abbbe#..##mmginmmq##kllbaa#.","......#eaaaa#....#ngcnqmm#.#ndbaa#.",".....#eaaaaaa#....#gcj#jj#.#leelaa#",".....#aaaaaaae####l#cdjjj#.#kpelaa#",".....#baaaaeelrppelldd#g#..#ekpebk#",".....#eaaadknpooobl#dd##....#eeee#.",".....#lekkkknoooob#kkkk#.....####..","......######poooooeaaaae#..........","...........#rpoooolaaae####........","............#poooopoookakpr##......","............#rpoopoooaaaooopq#.....",".............#pporootaeooooooq#....","..............#rproooeooooooop#....","...............##rpppppppppppr#....",".................#############....."],"cx":17,"hat":[17,3],"fo":[34,35]},"walk2":{"rows":["............###...........................","...........#cdk##.........................","...........#piddd##.......................","............#mfcddk#......................","............#mmcfcdd##....................","............#nmgffgcdd##.....##...........","............#qmmffffgddd#...#mn#..........",".............#mmhffgggddd#.#nin#..........","....####.....#mmmhffffgdbb#nmjd#..........","...#qqqq###.##mmmhhggggcdbnmmjdp#.........","..#mggcccnn#nqmmmjfgggggcddmmjdp#.........","..#pmigfcccdcgmmmmfgggggccdgmjdd#.........","...#nmmhhhhcccccfhgfggggggcciicd#.........","....#nmmhhhhhffggfggggggggggfhcd#.........",".....#mmmihhhccgfgggfgfgfggfffgdd#........",".....#nmmmihgrrqkgfgggggffffffgdd#........","......#mmmmhgprqppplggggfffffggl#.........","......#qmmmmfgrrrpppppnghhhggkq#..........","......#rqmmmffgrrrrrnllqrkgqrr#...........","......#qqmmiffcnrrrrllprrrrrrr#...........","......#pmgfgggfgprrllllrrrrrr##...........",".....#pgfggggfgfcrrllprrrrqrr#p#..........","....#qjhhggggggffhrllprrrnjqrppr#.........","...#nmmmmmmnqggfffhrrrrrkhihnqrqg#........","..#nmmmmmqlbdcfgffhiqqnhhhhhhinggq#.......","...#qqpnqbabnnjgffhhhihhhhhhhhhgqrr######.","...#rqppbbenmmmfhhhhhjpggggghhiprrqeaeaae#","...#aaanlenmmmmmhhhhhhhlennghgplqpelaeaaa#","..##eaaalnmmmmmmmhhhhhhhhhhhiqeekkenaklaa#",".#eaaaebblnnnmmmmmmhhhhhhhhgq#kekdkepnaaa#","#eaaaaakk#####mmmmmmhhhhhhj##.##pdkbnbaaa#","#aaaaaaab#....##mmmmjcpmim#.....#kknkkkkk#","#aaaaaaab#......##qnmcdqp#.......##plkkk#.","#beaaaakb#...#..#nmpqcckp#.........###k#..","#kjeeeekk####l##nmmm#nggg#............#...",".#neeee###rrkknnmmm#.#mcc#....#####.......","..##pn#.#rpokkmmmm#...#cdn##.#pprpp#......","....##.#rooonkkpq#....#gkaaa#ppoooop#.....",".......#rooopkkkl#.....#aaakleoooopp#.....",".......#roooonp##.....#ekkoeaaoopp##......","........#rookkl##.....#lkootaaop##........","........#roloooor#.....#pootalp#..........","........#rroooooop#....#pooop##...........",".........#rpooooopr#...#poop#.............","..........#rrrrrrrr#...#poo#..............","...........########.....#pq#..............",".........................##..............."],"cx":19,"hat":[19,3],"fo":[41,28]},"walk3":{"rows":["............###.........................","...........#cck##.......................","...........#mfddd##.....................","...........#nmfcdbe##...................","...........#nmjhfcddk#.......#..........","...........#pmmhhhgcdd##....#n#.........","............#pmmhhhfcbbd#..#pk#.........","............#nmmhhhffgbb#..#mgp#........","...#####....#nmmmhffffcbb##nmcm#........","..#lllnn###.#nmmmhffffgcbbqmjcc#........","..#gcccccnk##nmmmhfffffcdbdjjcc#........","..#njfhfgcddcgjmmjffgccccbbgjgcn#.......","...#njihfffgfggfgfgfccccccdcffck#.......","....#nmjfffffggggggccgccccccffck#.......",".....#mmjgfgggggggcccccccccfffcd#.......",".....#mmmjfgnrprnlcccccccccfffgd#.......","......#mmmjfgrrqrqpqccccgccffgk#........","......#pmmmmcjrrrrrqppkcgffikr#.........","......#qmmmmccprrrrrkkpqqgnrr#..........","......#qmmmgcccrrrrlllppqrrrr#..........",".....#qnfcfcccccqrnllrpqrrrrr#..........",".....#ncfffgcccccrllppqrrrrrr#..........","...##ncccffcccccckrlqqrrrignrr##........","..#pkcgmmmmmmccccglrrrrnhhhhlqrn#.......","..#ppnmmmmmmmfffffggkkihhhfffggn#.......","..#rrqqqpnmmmiffccjghihgffgffgipp#......","..#pppkknqmmmmjmdapjgkqnllgggqqlln#.....",".#pneeekpmmmmmmmnbanicggggnlpaaaaa#.....","#neekee#nmmmmmmmnnbakkggckakpaaaaaa#....","#eennkk######pmmmnmdaba###aaaaaaaaa#....","#kkknnee#....#pnmmpjdbaaakaaeaaaaaa#....","#lkeenke#.....#pmmmnnneeeeabkaaaaee#....","#nkkeeek##....#qign#kn####ekkkeeke#.....",".##keepprr##.##edc#.##....#k#kkkk#......","...###poopbb#qkdck#........#.####...##..","....#rooooaa#ddccp#..........##...##rr#.","....#pooooabbdcnq#.........##bd###ppoop#","...#rpooooaek####.........#eabeleooooop#","...#rpaaeookj#...........#kebeolaoooop#.","...#rpaaaao##............#kekooeboop##..","...#rpooealq#.............#nooolel##....","...#rpoooop#..............#poooop#......","...#rpoooor#..............#pooop#.......","....#rooor#................#poo#........","....#roopr#................#rrr#........",".....#rrr#..................###.........","......###..............................."],"cx":17,"hat":[17,2],"fo":[39,36]},"run0":{"rows":["...................#...........................","..................#n#..........................",".................#ncm##........................",".................#micde#.......................","..................#mjhdd##.....................","..................#mmhhcdd##...................","..................#jmjhhgddl#......#...........","..................#pmmhhhgddd#....#n#..........","...................#mmhhffgddb#..#qc#..........",".........######....#mmmffffcdbk#.#nc#..........","........#jgnnpp#####mmmgffffcdb##qmc#..........","........#nmgcccppnqnmmmffffcfcddnmjcd#.........","........#pmmihgccddcmmmfccccffdbdmmjc#.........",".........#qmmhhhhggcgggggcccffcddjjic#.........","..........#mmmffhhfggggccccffffcdcjhc#.........","..........#pmmmffggggcccccccffffffffc#.........","...........#nmmjggprpccccccfffffffffdd#........","...........#qmmmgfgrqpqqccccfffffffcdb#........","..........#rrnmmmffqrrrpqqcccffffcccn#.........","..........#rrqmmmfggrrrrrqlqpccgcjnqp#.........",".......###rrqqjmigfcrrrrrkklqrkgqrrlp#.........","...####eqqrqppnngcfggrrrlklqprrrrrqkp#.........","..#beeeaapdbbbbbqkcggcrrkkqprrrrrrppq#.........",".#aaaaaeabkbbbbbbdkggcmrkpprrrrrrrkpqr##.###...","#aaaaaabbapppppnibdgffcnrpqrrrjgprpprrqq#ked#..","#aaaaaaaleppmmmnqmggfffglrrrnhhhgprrnqqklbaaa#.","#kaaaaaelpqrrqqmmmmfffffgijhhhhhggmngqlaapaaad#","#kkealee######nmmmmffffffjqghhhggggg##kaa#aaaa#",".#keeeke#...#nmmmmmmghhhhhiqqqqgggg#.#k#bkaaaa#","..#ee########mmmmmmmmihhhhggggcggj#..#ekkkkaaa#","...##..#qprr######nmmmmghfggggccn#...#eeklkke#.","......#rpooop#....#mmmmmfgjggcck#.....#ekkkk#..","......#roooope#...#qnmmmiggpgck#.......#e###...",".....#rpooopeee###pmqqnnmgddnq#.........#......",".....#rooopkbenmmnmmmn###mibbe#................","....#rlkoopkepmjjjmm##...##ebb#................","...#rplkkopleepjjjj#.......#ebb###..######.....","...#poookkp########.........#beaaa##ppooor#....","..#rpoooopr#.................#aaaapaooooop#....","..#roooopr#.................#kaaeoeaoooon#.....","..#rpoprr#..................#kekooeaooo##......","...#rrr##....................#koooeaop#........","....###......................#poooopn#.........",".............................#pooop##..........",".............................#qpopn#...........","..............................#pr##............","...............................##.............."],"cx":23,"hat":[23,3],"fo":[46,27]},"run1":{"rows":["................#...............................","...............#m##.............................","..............#ncck##...........................","...............#mfddd##.........................","...............#pmgfdde##.......................","...............#nmjfggdbe#.......#..............","...............#nmmhggcdbb#.....#p#.............","................#mmjggggcbb#...#nj#.............","................#mmmggggccbb###pjj#.............","......##...##...#mmmiggggccbbnqmjcn#............",".....#pk###mn####mmmmggcggcdbdnmjgn#............",".....#nmcddddkkknmmmmggcgcgcddjnjgn#............","......#mmigggccdddcmmggggggggddijgd#............",".......#mmjfffgccdccgggggcggggchigd#............",".......#pmmmffggggggcccccgggggghfgdk#...........","........#qmmmffgcccccccccgggggggggcd#...........",".........#mmmjggpqqrlcccggggggggghge#...........",".........#qmmmjggrrpqprnggggggggggqq#...........","..........#qmmmggnrrrrrpprqggggjprppr##....#....","..........#qmmmjgiqrrrrlklrrrprrr#pprrr####e#...",".........#qqmmifgfjrrrpllrprrrrrr#pqrrrpnbaaa#..",".........#qccccggggmrrllpqrrrrrrrqnrrrqnpkbaaa#.","........#nddccccggggnrllrprrrrrrqqqrrrnaankbaa#.","......##kgnnebenngfggnqrprrrngirrprrrrnkaelbaaa#","....##aepngbbbbbcgggggprrrriggginrqjrrnkppkdaaa#","..##eeaaanbbkppmmggggggmmjcggggggjippqekkkppke#.",".#baabeaaa###qmqmmgggccgjgcccccgggmpp#eekkkkk#..",".#aaaaaeaa#.#nmmmmgcccccgnnnllccggpkgelkkkkk#...","#baaaaabkd##nmmmmmmiccccccccggcggpngdbb#kk##....","#baaaaaae#.#nmmmmmmmmjccgcccgggip###ll#.##......","#leaaakbk########nmnmmmmggccggjp#...##..........",".#keeenel#rr#....#qqmmmmmjigjnpp#...............","..#eeen##rrpr#....#ncjnmmmmmnnjjn#........##....","...#####rpoopk#...#ddcpnnnnnpnjcc#......##qq#...","......#rpooooaa###gdcnp#######nicd###..#ppoor#..",".....#rpooooaaebcccci##.......##cd#ba##poooopr#.",".....#rpooopaaedcccg#...........##aaapaoooonn#..",".....##eaeooeae#jnnp#...........#edaoaaooonn#...","....#rpaaaaor#e#####............#ekooaaoonnn#...","....#poooeakr##.................#eoooaknnnn#....","...#rpoooolp#...................#noooonnnn#.....","...#rpoooop#....................#rpooonn##......","....#pooor#......................#poon##........","....#pppr#........................#p##..........",".....#rr#..........................#............","......##........................................"],"cx":24,"hat":[24,4],"fo":[47,23]},"run2":{"rows":["...............##..............................","..............#qd##............................","..............#nddd##..........................","..............#pmcdde##........................","...............#nmccddk##......................","...............#nmifgcdbe##.....##.............","...............#qmmffggcddp#...#np#............","................#mmhfggfcddk#.#pip#............","................#mmmfgffgcbb#.#nhn#............","......######....#mmmgggggcdbd#nmjdp#...........",".....#nmmnkc#####mmmjgggcccbbdmmmdp#...........",".....#nhfggggggmnmmmmggcccccbbmmmdk#...........","......#nmmfhggcdddcjjgcccccccbdjjdd#...........",".......#mmmghgggggcccgcccggcgcdggddq#..........","........#mmmhgggggccccccgggggggggddl#..........","........#nmmmfggqqkcccccccccggggggde#..........",".........#mmmmggpnnpqkccgcccccggggcd#..........",".........#nmmmjggrrqppppkccccccggnrr#..........",".........#qnmmmjfnrrrqpnnpqcccgnqq##...........",".........#qqmmmhfgqrrrrlllpqrrrqq#pq#..........",".........#qqcccggfgrrrpllppqqqrrr#pqr##.###....",".........#pggggggggmrrllnprrrrrrpqqrrrr#edb#...","......###nmppppnggfglrllqrrrrrrr#prrrqpnkbbb#..","...###bepndaaaabigfggnrpprrrggkrqqrrqpbalbaaa#.","..#kkeaaapcbeedbdgggggmrrrngghghqrniqpdbakaaae#",".#daaaebaanpnpqqmggggghhjihhhghhhiiqqknlkkaaae#","#eaaaaaeedqrpqmmmhgggghgpjgggghhhiqqqeekpkkbae#","#aaaaaaall###mmmmmgggggggnrrrrhhiqkk#edekkkkk#.","#aaaaaaae#.#nmmmmmmmghfgggghghiinqddd#edenkk#..","#eeaaaaee###mnnnnmmmmhhgfgghhghn###ddk#kk###...",".#eeeklee#r######nmmmmjhggjgggn#...###.##......","..#kek#l#pop#....#nnmmmmhgjnmp#................","...###.#pooor##...#qnmmmjfggq#.................","......#pooooeed###mmnq#nnpggg##................",".....#rpoookeelmnmmmm#.###pgggq#...............",".....#ploooleekjjjmm#.....#ngccq#...######.....",".....#keeookkkkmjjm#.......#nck#a#.#qppppr#....","....#poeeeookk#####.........#kbaab#pooooopr#...","...#rooolekp##...............#aableaooop#qr#...","...#roooool#................#aadooaaopp#.##....","...#roooop#.................#kkoooaap##........","...#rpopr#...................#ooool##..........","....#rrr#....................#pooop#...........",".....###.....................#poop#............",".............................#rop#.............","..............................#rp#.............","...............................##.............."],"cx":23,"hat":[23,4],"fo":[46,25]},"run3":{"rows":["................................##.........................","...............................#dj#........................","...............................#icd##......................","...............................#mmgde#.....................","...............................#mmggdd##...................","...............................#jmgggcde#..................","...............................#nmigggcdd#.................",".....................#####.....#nmmgfggcdb##...##..........","....................#mklpq#....#nmmgggggdddp#.#kn#.........","....................#pgccde#####mmmggggggdbk###gn#.........",".....................#mjggdcccdlmmmjggggccdbkpmgm#.........",".....................#mmmhhhggccgmmhggcccccddnmfcn#........","......................#mmjhgggggcccggggcccgddmmgcn#........","......................#nmmggggggggccggcgggggdcigcm#........","......................#qnmmgggckccccgggggggggcggck#........","......................#rnmmmccgqppgccgggggggggggci#........","......................#rqmmmjccqrrprkcggggggggghcd#........","...................###rrqnmmmickrrrqpqkgggcccgggde#........","..............#####bpqrqqnmmmcccqrrrqpnpjgggggckk#.........",".............#baaekaaqlkkkpmgggcirrrqlllrqigger##..........","............#kaaaabeaeebbbbpqjcggprrlllqlqrrrrr#...........","...........#kaaaaaaebancgdbbencgglrpllqprrrrrrr#...........","...........#kaaaaaaedbpqqqpdbbggggpnlrprrrrrrr#.......##...","...........#lbaaaaaakkpmmnnqkjhhhghqqprrrrnlr#q#.....#be#..","...........#kedaaaaanrrrqqnnpmjhhhhjrrrrniiinrq##...#qbaa#.","............#lkkknbkqrrrrqmmmmmhhhhhiiiiiiiiiqrpk#...#naaa#",".............#kklnl#####qmmmmmmgggghhqiiiiiiiiqjp###.#naaa#","..............#####..###mmmmmmmmgggggipniiiiiiiq##kk##laaa#","....................#pr##q#qnmmmmggggggiijniijqk##jjkllbaa#","...................#poop##.###mmmjggggggghgim#kkkkkjjkkkke#","..................#pooool#...#qmmmmgcmnjhgin#.#kkkkgjjmkk#.",".................#rpooooaa#..#qqmmmmgccnqmn#...#ll##kl###..",".................#pooopaae###qjjqpnnmjggmn#.....##..##.....","................##keoopab#ckjjijn#####nggc#................","...............#qpkkkopabdghiijp#.....#nccc#......####.....","...............#pookkkpee##jmmn#.......#ncgg###..#pppr#....","..............#pooooll###..####.........##gc#ab##poooop#...",".....#####....#poooop#....................#aaaalaoooop#....","....#nllkk#...#poopp#....................#ekaaoaaooo##.....","...#lllkkkk#..######.....................#ejeooaaop#.......","....#llkkkkk##kl#.........................#koooakp#........","..###nllkkkklkkkk###.##...................#poooo##.........",".#llllllllkkkkkkklln#ll##.................#pooo#...........","#lllllllllkkkkkkkkkkkllll#................#roop#...........",".#lllllllllllllllllllllll#.................#r##............","..#######################...................#.............."],"cx":33,"hat":[33,0],"fo":[58,27]},"jump0":{"rows":["..............###.........................",".............#cdk#........................","............#qmcdd##......................",".............#nmfcbb##....................",".............#nmhfgdbd##..................","..............#mmfffcdbk#.................","..............#mmfffffddd#....##..........","..............#nmmfhhhhcdd#..#nc#.........","..............#nmmhhhhhfddd##qmg#.........",".....##########nmmjhhhhhfdbd#njck#........","....#ggccckpqrrpmmmhhhhffcddjmjce#........","....#nmihhgddddgmmmhffffffcddmmcb#........",".....#nmhhhhhghhhimhffffffccdcifbe#.......","......#mmmhhhhhhhhhfffffffffcgfgdk#.......","......#mmmmhhhhgggfffffffffffffgdi#.......",".......#mmmjhhmrrkjgfgfccfffffffcgn#......",".......#pmmmjggqrpqqqgcgccfffffgci#.......","........#nmmmhhqrrrnnqqigcfffgglr#........","........#qmmmjfirrrrrqlprnggggrr#.........","........#rpmmjfhnrrrrlllqprnprq#..........","........#qljicccgrrrpllqprrrrrr#..........",".......#ncccfccccjrrllnrprrrrrq#..........","......#ldccggcccccjqllrnrrrnpr#p#.........",".....#jccjpneecgcggkrrprrrihhmrqr#........","....#pqmppaaabdjgcggiqrrjhhfffjrpj##......","....#qqpeaabdnnjggcggggchfffffhgiqqq##....","....#baedddqnmmmgggcggnqgcgffffj#eepkn#...","...#keaab#qnmmmmmfggfgggnqqqggi#eeenemd#..","..#aaaekak#mmmmmmmfhhhhhffggggn##lnebbab#.",".#aaaaaak##nnnnmmmmhhhhhfhhfgm#..#kdkaaab#","#eaaaaaak#.#####mmmmmjhhfffiq#...#klkeaaa#","#daaaaabk#......#mjjmmmmmmmqnn#...#ekkkaa#","#eebaaekk#.......#jjnnmmmmqnmjj#..#kklkeb#",".#eekkklk#......#nhb########nicc#..#keek#.","..#eekk##.....###cbb#.....###gb#....####..","...####......#ke#bb#.....#kbkee#..........",".............#eaakek#....#kbaaak#.........","............##laaaa#....#ppkeelq###.......","...........#polklopr#..#rpooolaaoop##.....","..........#potleeaor#..#rooolaaoooopp#....",".........#roooooolkpr#.#roookkoooooop#....",".........#roooooookp#...#rppppoooooop#....",".........#rooooooopr#....###rrrrrrprp#....","..........#rppppprr#........#########.....","...........########......................."],"cx":20,"hat":[20,3],"fo":[41,30]},"jump1":{"rows":["............###...............................","...........#igp##.............................","...........#ngdel##...........................","...........#qmgdbbd##.........................","............#nmgccbbd##......##...............","............#nmfgcgcbbb##...#mm#..............","............#nmmgcgcccddc#.#qij#..............",".............#nmmcgggggddd##micp#.....####....","....##.......#nmmgggggggddeqmicl#....#ebbd#...","..##bb##.....#mmmjggggfggddmmmgk#....#baaaa#..",".#lbaaae######nmmmggggggggddmmgcq#..#dl#aaaa#.",".#aaaaen#pddddnmmmjgggggggcdghgdkq##baaalaaee#","#aaaaklaanjddbdcffffgggggggcgffcdqrqekeknkeed#","#aaaanbbekjgggggfffffgggggggffggcnrrnkknllee#.","#eaaepppekjgggggcgffffggfgggggfgcpppnkkkkkk#..","#kkenbebbnngggrqqpqlgggffgfgfffglpprlckkeek#..","#leeeabeebpmhhirrrpprpqgggggggnrlnrrqccklp#...",".#nekkkebkpmmhinrrrrrplqrpggqrrlprrrjpncm#....","..#ppebbeppnmihirrrrrllrprrrqqrlprrmfgq##.....","...##nlnnbanmjhhjqrrnllqprrrrrppnrrgm##.......","....#pqqndbbpmihfjqrllqlrrrrrrlpprkgq#........",".....#qqqpebbpnhffmrllrrrrqjmrrqrrkn#.........",".....#rqnjqjbbknfhfjqrprrqmfggnqqjq#..........",".....#qjijnqldbcggggjqrpmjfffgfmgc#...........","....#njmmmmmppjcggggghijjgggffggg#............",".....##nnmmmmnmmggggggrrrrrrrcfck#............",".......##rqqnmmmgggccciottorkgci#.............",".........#rqmmmmmjgccccptstrgfcp#.............","..........#mmmmmmmmggcgcpppggip#..............","..........#mmmnnmmmmmjgggcggnq#...............","...........######qmmmmmmmmmqnq#...............","................#nmmnnmmmn#nmjq#..............","................#kfin######njhj#..............","................#bdj#..#####mhg#..............","............####abdk#.#rpknnihj#..............","...........#pld#bbc#.#rooknmiiq#..............","..........#ppeebbc#..#pookcnnq#...............","..........#ooaale#...#poookde#................",".........#poolaabd#..#poooopr#................","........#ppotoold#...#rkeeakr#................","........#qpbaalor#...#roollop#................","........#roleaal#....#rpoooor#................","........#rooooep#.....#pooor#.................","........#rooooor#.....#rooor#.................","........#roooopr#.....#rpor#..................","........#rpoopr#.......##r#...................",".........#pprr#..........#....................","..........#r##................................","...........#.................................."],"cx":21,"hat":[21,4],"fo":[35,22]},"jump2":{"rows":["...............###............................","..............#gcl##..........................","..............#ngccc##........................","...............#mggcdd##......................","...............#mmfggcdd##....................","...............#mmhgggcdbb#.....##............","...............#nmmggggcdbb#...#cd#...........","................#mmjgccccdbb#.#nhk#...........","......####......#mmmccccccdbd#qmic#...........",".....#nkmi####..#mmmgccccccddinmjc#...........",".....#lggcdckk##nmmmjcccccgcdcmnjcp#..........","......#nmhggccdddmmmmcccgggggdcjjcd#..........",".......#mmhhhgggccdcgcccggggggchjcc#..........",".......#mmmhgggggcccgcccgggfffffhccn#.........","........#mmmhggggccccggggggfffffffcn#.........",".........#mmmhggrrqqpgggggfffgffffce#.........",".........#nmmmhgirrrppqlggggfgfgglq#..........","..........#mmmmggnrrrrqpqnncgggirr#...........","..........#qmmmhgirrrrrlkqqrpnrqq#............",".........#qpmmfhhgjrrrlllqqrrrrrpp#...........",".........#qdihgghhhmrrlkqnrrrrrr#r#...........",".......##kqnppqihhhhqrllqrrrrrrr#pr#..##......",".....##pnlbbabdghhhhhqnrprrrjgiqqprq##ke#.....","..###aadlddcgiicghhhhhqrrrniggggqqkq##nal##...",".#kaaeaabpnpnnnmmhhhhhhiiiggggggggiqp#kandd#..","#aaaaaebanpqppmmmhhhhghgphggggggggqppldbedda#.","#aaaaaakenqrqmmmmmhhhggggnnlllgggprqkkdkedbaa#","#aaaaaaek###nmmmmmmigggggfggghign#####keeddaa#","#baaaaeek#.#mmmmmmmmmjigggghhihn#....#eeeqkeb#","#keaalee#...#####mmmmjgngghhijq##....#neenek#.",".#keeel#.........#nmnidknjiinpmjm#....#nn###..","..#eee#...........###ndanmmqqnjjc#.....##.....","...###............###nda######mjcq#...........","................##ke#gbb#rpebpjjcn#...........","...............#roaakbb##poe#mjjk#............","..............#rooaak###rookknnn#.............","..............#roolaabe#roopkeek#.............","..............#rooooeeq#rooop###..............","..............#roolllor##oeee#................","..............#rpaaaaep##looop#...............","..............#rlooolep##pooop#...............","..............#rpooooor##pooop#...............","...............#roooop#.#rpopr#...............","...............#rpooor#..#rpr#................","................#roop#....###.................",".................#rp#.........................","..................##.........................."],"cx":22,"hat":[22,3],"fo":[45,27]},"jump3":{"rows":["................###.........................","...............#jgp#........................","...............#mhcd##......................","...............#pmhcbb##....................","................#mjfgbbk#...................","................#miffcdbd#..................","................#mmiffgdbb#.....##..........","......#.........#mmmfffgdbd#...#kn#.........",".....#p#####....#mmmffffgdbd#..#gp#.........",".....#jcddln#####mmmgffffgdbj##mgn#.........",".....#pjgcbbbknpqmmmmfffffgdbnmjcc#.........","......#nmihgdbbdgmmmmffffffcbdmmccn#........",".......#mmhhfgcddddjmgfffffcdbdjfce#........",".......#nmmhhgggggggfgffffcccdbiccd#........","........#mmmfffggggffcgcgcgcccdccdd#........","........#nmmjffgrnigcccccccccccccddq#.......",".........#mmmhfgrrnnpccccccccccccdd#........",".........#qmmmfgnrrrpppkcccccccccce#........",".........#qmmmgfgrrrrrppnccccccgpq#.........",".........#qmmmffgmrrrrrllqqpgirrr#..........","........#qlcccfffgqrrrlllqprrrrr##..........",".......##ccccffffgirrlllrprrrrrr#q#.........","......#jijjmmmmgffgjrllrprrrrrrrqp#.........",".....#mmmmpnaabcgffgnqrprrrrmprpprr###......",".....#qqnpbabbbcgggfgnrrrrmifiprprqkpl#.....","....#lenqbbenppnggggggigiihhfggjrgpcdnk###..","...#lebaakkpnmmmiggggggkgggggfgginne#eekee#.","..#aaabebb#mmmmmmggggggjpmjigfghn###ekledbb#",".#aaaaaaek#nmmmmmmigggfgggiiiggk#.#kklkeebb#","#baaaaaaan#####mmmmmgggffffgggp#...#nkeeedb#","#baaaaaaab#....#mmjimggggfhhgq#.....#eelldb#","#kbaaaabek#.....#mjcjnjggggiq#......#eeelee#","#lkkaae#ek#......#mibpnmmmppnj#......#ekl##.",".#kkkkk#k#........##abpnn###jjg#......###...","..##kkl##..........#aae##...#jcd########....","....###............#db##..####kaaabrpoop#...","....................#baa##rrr#eaaopatopn#...","...................#aaaepooop#abooaopnn#....","..................#laapklopnn#poooopnnn#....","..................#nkolaopnnn#pooopnnn#.....","...................#oooppnnn##roonnnn#......","..................#qooopnnn#.#roonnn#.......","..................#roopnnn#...#rnn##........","...................#op#n##.....###..........","...................#r#.#....................","....................#......................."],"cx":21,"hat":[21,2],"fo":[43,29]},"land":{"rows":[".......................##............................","......................#pg##..........................","......................#pggq#.........................",".......................#mcdp#........................",".......................#jhdd##.......................",".......................#mhgcbk#......................",".......................#jmhgcde#.....................","............###........#mmhhgcdd#....................","...........#pnn##......#mmihhgcdb#....#..............","...........#nccde#######mmmhhggddd####q#.............","............#qjgcddpqqqqmmmhggggdbkrrpjg#............",".............#mmggccccknmmmhggggcddpqmjcq#...........",".............#pmmhhgcccfjmmhggggcdbdpmjc#............",".............#nmmhhhhhfggfjhggggccdbmmjc#............","..............#mmmhhhhhgggggggggcccdcmjcp#...........","..............#mmmmhhgjgggcccgcgcccdhiicn#...........","...............#mmmhhrpqlcgcccccgggchhhcq#...........","...............#qmmmhgqrrqgccccccccgghhck#...........","...............#qmmmhgprrqpricgggcggghhgg#...........","..............#qqmmmggirrrrprrccggggghhg#............",".............#qmhiihhggnrrrrkkqqggggghn#.............","............#mhhiihhhhgirrrlkkrprnlrrr#..............","...........#ghhiihhhggghmrllkrprrrrrr#...............","...........#nnmmmmmmgggggqllqprrrrrrr#...............","............#qnmmmmmgggggirrprrrrnrr#................",".............###pnmmmhimggqrrrrniin#.................","...............#nmmmngdpgggglmihiiin###..............","..............#nmmmmqbaaiggccghihhhinmm#.............",".............#mmmmmmnkaajhhpqqjghhhihjqe#............","..............###ppqnpaanhiicckqqhihn#ede#...........",".................#jjmqaakmjjjhfggijqq##eb#...........","....####........##niinbabpmmjjiigqqmjn##dd##.........","..##lkkk#......#ekpiin#bb#nnmmmmppnjjm#.#ede#........",".#lkkkkk#.....#kaljjjn##ebe#pnp###qjj#.#bdkkl#.......","#lkkkkkkk#...#plalmmn##baad#####kekj#..#bkebaa#...##.","#llkkkkkl#..#pooeeee##eaeeabb##peeaba###keeeaaa#.#kk#","#llkkkkl#...#oookknp#.#laaaaabrpoopolpp#ee#eeaa##kkk#","#llllkkkl###ooooooop#.#kaaaaakroookeeooope#kked#kkkk#","#llllkkkklqrpooooooor#nkaaaaakpoolkkoooopplkl##kkkkl#",".##llklkkkkprpoooooop#nkaaaaaeppolkoooooo#####kkkkll#","...###nnllkkllppppppr##llkkkkk##r###pprrpnlkkkklll##.","......########nllpnp#..#lllll#..#...####lllk######...","..............######....#####...........####........."],"cx":26,"hat":[26,1],"fo":[45,33]},"tackle0":{"rows":[".......................###.....................","......................#ngn#....................","......................#nhfn#...................","......................#nhfck#..................","......................#nihgde#.................","............##........#nmhggdc#................","...........#pn#.......#nmhggcdd#...............","...........#kdg##.....#nmhggccde#..............","...........#qgcdd###..#nmjgcccddk#....#........","............#migcddk###mmmgccccdb#####n#.......","............#mmhggddcgnmmmggccccbdprqng#.......","............#qmmhhgcddcmmmccccccddeqpjg#.......",".............#mmjffggcccgigccccgdddpmjc#.......",".............#mmmgggggcccgccgggggddjmjc#.......",".............#nmmjggcccccgcccgggggdjmic#.......",".............#nmmmfcqrplcggggggffgdhihdn#......",".............#qmmmigcrrpqcggggffffgghfcn#......","............#qpmmmigirrrqqpggggffggffgcp#......",".......#####qpjgihgggmrrrrppggffffgffgcn#......","....###blrpkeelqmgggfjrrrrrlpkfffffffcck#......","...#knkaanbbbbbblqgggjprrrllnrrgfggfkpp#.......","..#aaaakabpdccidbbiggimrrllnrnqrnqqrrq#........",".#aaaaaakbnqqqqpkbbghhinpllrnrrrrrrrlp#........","#aaaaaaakdnqrrnnpmjhhhhmqlrnrrrrrrrlpq#........","#kaaaaaaeqprrqnmmmihhhhfnrprrrrmrqlnpqr#.......","#kkaaaeeeqrrqmmmmmmhhhfggnqqnjigjrlqrrr#.......","#nkkadnek####mmmmmmhhhgggihhhhggfm###########..",".#lkke#k#....###nmmmhhgfgjqggggggcgm#.#beaaae#.","..####.#........#nmmmhfgfgjqqgcccccn#.#belkaa#.","................#qmmmmgffffghgncccpl#.#eedbaae#","................#mmmmmmhfffgfgggjpkee#e##ebaae#","...............#nhjmnmmmgffffggm##lebkd#kdbaae#","..............#ddcjp#nnmmjijjnq#..#keke#kkebak#","..........##.#bbdk##.###pn##pmmj#..###ebkkedb#.","........##bd#abdj#......##.##mjgk#....###kkl#..",".......#qebdbbd##.........#ppndd#........###...","......#poeaa###...........#dekbe#..............",".....#poooaabek#..........#baekb#..............","....#poolopppe#..........#ppbbbk###............","...#roeaaaaeop#.........#pooooeaeop##..........","...#potooolepr#.........#ooooeaeoooop#.........","...#poooooooo#..........#pooleeoooooo#.........","...#rooooooop#..........#prrp#poooooo#.........","....#pppppppr#...........####.##rrrpp#.........",".....########...................#####.........."],"cx":23,"hat":[23,0],"fo":[46,30]},"tackle1":{"rows":[".........................#.....................","........................#p#....................","........................#ic#...................","........................#mgd#..................","........................#mjcd##................","........................#mmhcbd#...............","..............##........#mmhgcbk#..............",".............#kb###.....#mmffgcbe#.............",".............#kbbep#....#mmhffgdb#.............",".............#phcddd##..#mmigcccbb#............","..............#mihgdbd##nmmigggccbb#....#......","..............#mmihfcbbdmmmmgcgggcdk####l#.....","..............#mmmhffgcbdjmjcgggfgcdqrqmj#.....","..............#pmmjgggggddcfgggggfcdmqmhc#.....","...............#mmmgggcgfccggggggfgdgmmhd#.....","...............#nmmjggqrgfgggggggggccmmcd#.....","...............#qmmmffkppiggffggggggcjjdd#.....","......####....#qqmmmifirpqpggffgggggghgbdn#....","...###kpba####qnjmmmhhhrrrprggfggccccccdcn#....","..#aaaadeaklbaannghihhhrrrrprnggcccccccdg#.....",".#aaaaaaebbnbbaakqmihhfmrrrrlnqccccccccbg#.....","#laaaaaabeapkcidbbpmhhhirrrlkknrgccccfcdi#.....","#lbaaaaabkbqqqqnjbbjhhhhqrlklqqprncgnnm##......","#kkaaaaaeppqrrrqqnjbhfffjqllqpprrrrrr##........",".#kkekpkeqprrrrqnmnjcfgggqnrnrrrrrrrq#.........","..#eeknkk###rrqmmmmjhfgggjrprrrrqrrr#..........","...######...#qmmmmmmhhfgghnqqnmihhr#...........",".............#mmmmmmjhhhhfiihhhhhhj#.#.........","..............###nnmmihhhhjpihhihiij#m#...###..",".................#mmmmhhhhhhqnjihiiijn#..#ede#.","................#jjmmmmihhhhhijqihhj##...#kkee#","...............#ecjmnmmmmhhhhhhhhinqm##..#kkeb#",".......#####.##bbdep#nmmmmihhihiinqjg#k#.#kkaa#","......#pqqbe#dbdde#####nmmnniiinq##keekk#kkeaa#",".....#poolaebbcj##qrr###nmjp#####..#e#kkpkkdab#","....#poooealdc###rpoolkqqmjn#.......#.#kpkked#.","...#rooookaade##rpoooekmmmih#..........#nkkd#..","..#qpeaaooeael##ppoooeknmmim#...........####...","..#polaaaoop###rpkkopek#####...................","..#oooteaepr#.#rpokkppe#.......................",".#roooooelr#..#poookkq#........................",".#roooooop#..#roooop##.........................",".#roooopr#...#rooopr#..........................","..#poppr#.....#pprr#...........................","..#rrrr#.......#r##............................","...####.........#.............................."],"cx":23,"hat":[23,10],"fo":[46,32]},"tackle2":{"rows":[".............................##.................","............................#pj#................","............................#ncp#...............",".................##.........#mjd#...............","................#jm##......#njgcj#..............","................#ncgq#.....#nmggcl#.............","................#nfccn#....#nmggcb#.............","................#qmhccp#...#mmgccbe#.....##...#.","................#pmihgck#.#nmmgccdd#....#rr#.#r#",".................#mmhgcdd##mmmgcccdk####ror##rt#",".................#mmfggcddmmmmgcffdcqrrpptrrose#",".................#mmgggccddmmjfgffcdmrrpstrlset#",".................#mmjgggggcimigfffgccqrtsslsesp#","................#rmmmggggghhhffggffcdqospqpeelr#","...########.....#qmmmgggrqggggggggfcdlrqnjpasrr#","..#nkklpeae#####ppmmmgggrprgffgfgcccdgnmmjnetr#.",".#leaaabkaapddppghjmmgggrrpqgffgccccdcmmgeasprp#",".#baaaaaeaalbbbdpjggffggrrrpngfcccccbdmmdrettls#",".#aaaaaaaeapedebdpphffgirrrrrqgcccccdchcbpeeaet#",".#aaaaaaalapqqmgbbnjfffgnrrrqpkcccccccfgbpaeetp#",".#kbaabaannprrqnmdbgfffgmrrrnlplccccccfckeaetor#",".#kkenpbbpprrrrqqmdcgfffmrplllprlcccgffdrlastrr#","..#keklelrprrrqnmnmgfgggirlllrqprgccffcbqbaatpr#","...##ppqrrprqnmmmmmgggccgplrrnrrrrppppprpnpeaso#",".....#rrrrprrqmmmmmggccccjqqprrrrrrrrprqprqlaaa#","......#########pmmmmgcccnpnrrrrrrrrql#####eessl#","...............#qmmmgggpaapmmmmmjprlp#.#kaasopr#","...............#pmmmjgnbkeaniiiiiip####baaasttr#","......###.....##emmmmjnnbabaniiiii#.#reeaaaeprp#",".....#rrr#...#kddjmnmmjmqqeabpjhihm##lsessaal##.","....#ppppk###ebddk##nmjiijnpdqqhijn##plsstsalr#.","...#poooaakbbbde#####nmmjjjjnmjimqkllppssrttslr#","..#rooooaabbbdk##rrr##nmmmmmijjpn#eeaapptrrptsr#","..#pooooaa######roook##pppn#####e#lneaaplr##ptt#",".#poeeooaabk#.#roookk##mmm#....#ekkaaaa#pr#.#po#",".#peaaaooeek#.#poooknkkmmq#....#ekkeaaa###...#p#","#roooaaao###..#poookllkkm#.....#lkkeaaa#......#.","#rooooekr#...#rlkkolk####.......#lkkkbk#........","#poooool#...#roolkkp#............#lkk##.........","#poooopr#...#rooool#..............###...........","#pooprr#....#rooopr#............................","#rprr##.....#rporr#.............................",".####........#rr##..............................","..............##................................"],"cx":26,"hat":[26,8],"fo":[47,26]},"tackle3":{"rows":["..........................###...............................",".........................#nmk###............................","..........................#cccdk##..........................","..........................#njfcddd###.......##..............","...........................#mjhffdddk#.....#nn#.............","...........................#mmmhffcbbd##...#in#.............","...........................#nmmhfffgcbbk###pgcq#............","............................#nmmffffgcbbdn#mmcd#............","............................#pmmhfgffggdddmmmhd#............","..........................###nmmmffffffgcddjmhcg#...........","...................#######qrqqmmmhfffffffcdciicm#...........","..................#nnmjccpnnnnmmmjffffffffgchhcd#...........","..................#kggcccccccccchhfffffffffffffdk#..........","...................#mmjhhhhhhhhhhhhffffffffffffcd#..........","....................#mmmhhhhhhhhhhhhfffffffffffgp#..........",".....................#mmmjffhirqnniihghfhfffffpq#...........","......................#mmmmfhhnrpqppnrngggfgjqr#r#..........","......................#qmmmmffgrrrrrrlnprrlnrp#np#..........",".......................#nmmmmffjrrrrrllpnrrrrr#qpr##.#......",".......................#qnmmmiggirrrpllqrrrrrr#prrrr#e####..",".......................#rqmmjggggjrrllpnrrrrrr#rrrllpelddb#.",".......................#pebbcgggggnrllrqrrqjinrrqnkkneeeebe#",".......................#dbpqppmggfgkqrprrphiihjjjqnnkeeeeee#","......................#dpnaabdcggfffiqrnihhhhhhimqkkkeeeeee#","....................###qbaaaddcggffffhhghhhhghhiqrpn#keenee#","...................#aab#aae#pqnmjfffhhhnnnqqqhhn####.#eekke#",".................##lebaal###nmmmmffhhhhhihhhhhm#......##n##.","................#eaaaaebe#.#nmmmmmhfhfhhhhhhhjq#........#...",".......#.......#eaaaaaakk#.#mmmmmmmjggfghhhhjqnj#........##.","....###n##.....#aaaaaaae#.#nmmmmmmmmmmjjghijnnjig#......#pp#","...#kkkkkl#....#kaaaaaab#..#nn##qnmmmmcdkpmm##njic######poo#","..#kkkkkkkl#...#lbaaaaee#...##..####nnmdddd#..##ickeknrpoop#",".##lkkkkkkk#....#lkeek#e#...........###pcdbb#####klppppooon#","#lllkkkkkkk#####.#lkee##...............##gddlaep#pooonpoonn#","#llllkkkkkknkkkk#.####...................#kkaalpaloonnponnn#","#lllllkkkllkkkkkk#...####.....##..........#aakoaaoonnpoonn#.","#llllllllllkkkkkk####kkkp#...#np###.......#keooaapnnpoonn#..",".#lllllllllkkkkkklklnkkkkl##..#llll#......#dkooopnnnponn#...","..#nllllllllllkklklkkkkkkkll###llkkl#####..#poopnn##pp##....","..#llllllllllllllllllkkkkkkkkkkklkkklllll#.#pooon#.#qp#.....","..#lllllllnpplpplllnpnlllkkkkkkkkkkkkkkkkk##qpopn#..##......","...#######################################..#ppp#...........",".............................................###............"],"cx":37,"hat":[37,4],"fo":[59,27]},"guard0":{"rows":["...........#............................","..........#i##..........................",".........#mgck#.........................",".........#nmgcd###......................","..........#mmhgcce#.....................","..........#mmhhfcdd##......#............","..........#nmmhffcddd#....#n#...........","...........#mmfffgcdbb#..#pgq#..........","...........#mmjffcccbbb#.#jhn#..........",".######....#mmmgcccccbbd#nmiq#..........","#deeeee#####mmmgffccgcdbkqmig#..........","#kgccddbbbgnmmmgffffffgddmmjg#..........",".#mihhgcdddcgjmjffggfffcdimjck#.........",".#nmjhffggccccgfffgfffffcfhhck#.........","..#nmmfggccccgffffffffffffhhdd#.........","...#mmmhgggklccgffffffffffffcde#........","...#pmmmhhhqppqggfffffffffffcdd#........","....#mmmmhhmrrqprrgfhffffffcnp#.........","....#qmmmjhiqrrrprprqggffcgrnnp#........","....#qnmmmhhjrrrrpllrrrglrplnnr#........","....#qnmmhhhinrrrlllpprrrqqlnqrr#.......","...#pgfffghhimrrlllrprrrrrplnrrrq###....","..#kcgffffhhijnrllqprrrrrrlprrrqqlaa#...",".#kffgffijjhinmrpppqrrqmnrqrrrrqeaaaa#..","#nmmmmmmmmmmqkllrrrrrnjiimrrrqq#peaaaa#.",".##pqmmnnbkpaaaabrnmjjiihhiimq#.#laaaa#.","...#qqqqakpaaaaaappniiihhhhhqqq##laaaa#.","....###barlaaaaaakinrrrrihhi##q##kdaaaa#",".....#lakblaaaaaaeiiggghhhjekqkeekkkkb#.",".....#aaealaaaakekiihhhihj#edkneelkkdk#.","....#kbb#bkkeeekk#jhhhhhm#.#keklkelp##..",".....#kedeknkkl##njhhhhn#...#lk#nnnp#...",".....#nk##kl#p#nmmmmmmnqn#...##.####....","......##..##nmm##nmmm#mjcj#.............","...........#jjn#.####.#jddk#............","..........#ddg#........#iba#............",".......###bbb#.........#naa##...........","......#le#bbk#.........##ab#a#..........","......#eaaeea#........#lbbaae#..........",".....#rpaaaak#........#kkeeep###........","....#rpolloo#.........#rpoooaaer##......","...#rlaaaaaor#.......#rpoooaaaoopr#.....","..#rooooooaep#.......#roooleeoooopq#....","..#roooooooe#........#rpookkoooooop#....","..#roooooool#.........#rrrpppooooop#....","...#pooooop#...........############.....","....#qqppp#.............................",".....#####.............................."],"cx":18,"hat":[18,4],"fo":[39,27]},"guard1":{"rows":["...........#.........................","..........#c##.......................","..........#cdd###....................","..........#nicddn#...................","..........#qjhgddd##.................","..........#nmiffcdbd#......##........","..........#nmmhffgcbb##...#pn#.......","...........#mmmfgggcbbj#.#qmg#.......","...........#mmmicccccddn##qicq#......",".####......#mmmhfccggcddqqnjdp#......","#nkkd#######nmmhgcgcggcdgnnjcb#......","#piddddbekenmmmmfffgffgddjnnck#......",".#pmiggccbbbdmmmgggffgggdcjmhd#......","..#nmmgfggccdcccfffffgffgdiiid#......","..#qmmmggcfffffffffffffffhhhhcd#.....","...#nmmmfffgggggffffhfffhfhhhhd#.....","....#nmmjfgkrppnkghffhhhhgffhhd#.....",".....#mmmjggrrrpprmggllkghgllrr#.....",".....#nmmmhhnrrrrqqrreanpnpeaal#.....",".....#qmmmjhiqrrrrrknaaaapaaaaa#.....",".....#qnmmihhmrrrrkkkaaaaepaaaaa#....","....#qkgihiihhnrrneeaaaaaapkaaaa#....","...#lgghiihiihmnrneaaaaaabpkdkaa#....","..#jcfhhhihhiiimnqlaaaaaaepqpeaa#....",".#mmmmmmmmmjihhimpqeaaaaekplkbbb#....","..#pnmmmmnmjbenijndkkkeekqpnnkkk#....","...##qpmnmmmaannmnkbalnnpnqkkeda#....",".....##qmmmnlaapqqqpkdeqjjn#baa#.....","......#nmmmmqkbalbekpnqmmmmn##ea#....","......#mmmmmmqkdaabkqmmmmmnnmidb#....",".....#knqnqqmmqlkelqmmmmmn##mjgd#....","......######nmmqpnqmmmmmn#..#nnn#....","............#nmnnnmmmmmnp#...###.....","............#mjmnnnnnnqmjc#..........","...........#iggp########mid#.........","..........#kddm#........#ibb#........","........###bab#.........#kba#........",".......#db#ab#.........#e#####.......",".......#eaaaab#........#kbaaae#......","......#plaaae#.........#kkaaaor##....","....##pooloop#.........#pooppaapr#...","...#rpleaaaoo#........#rooooaaeoor##.","...#plooootaor#.......#poooebeoooopr#","...#pooooooler#.......#poookklooooop#","...#pooooooop#........#prrrpppooooor#","...#pooooopp#..........#############.","....########........................."],"cx":17,"hat":[17,3],"fo":[32,25]},"guard2":{"rows":["................###................................","...............#ccj##..............................","...............#ngcdc##............................","................#mfcddd##..........................","................#mjfgcbbb##........................","................#mmgffcdbbd#.....##................","................#nmjfffgcdbd#...#ip#...............",".................#mmfffffgdbd#.#mgp#...............",".................#mmmffhfffddd#nmgjq#.....#........",".......########..#mmmhhhhhhfddkmmhfq#....#p#.......","......#ddddbbkk##nmmmjhhhhhhhccnmjfm#####rlr######.","......#qjhggdbbbdcjmmmhhhhigggcgmmfjqrrrroorrrrrro#",".......#mmfggggggccghhhhhhittkgiiffcqrrrrtorrrrrtl#","........#mmmfgggffhhhhhhhhhgttkkkifcqrrrpsorrrpttr#","........#qmmmggggggghhhhhhhhetstkihdprrrssorrtstrr#",".........#nmmmgggrqnqggfhhhhesetsiieprrpasoptssor#.","..........#mmmmhhirrppqphgfhiseeskppprrsaetsastrrr#","..........#qmmmmhhrrrrrrpppgiesekqlnrrreaaaastrrpl#","...........#pmmmihjrrrrrkklrqppppolprqprlaaetorrpr#","..........#qqnmmhiinrrrnklrlrrqpppprrbaareaatrrrrr#","..........#qpmmhhhhjprrllppqrrrrrpppbaaabqaasorrrr#",".........##mcfhhhhhhmqpllrprrraaapqdetsaaenaaestto#","........#pjgffhhhhhhhmqlpprlleaaaapesstsaareaesttt#",".......#mihfjjmmmfffhhjqrrrseaaaaaarttteeerestprrq#",".......#mmmmmmmmmfgckghjnlneaaaaaaappsakpereetrqpp#","........##pnnmnnmjdaepihjqpsaateaaapnpkllsraasprrp#","..........####qmmmnbalpgjqeastsaase#kkplepaaaatrr#.",".............#mmmmnmbanqppeesttlss#.#kkknlessestr#.","............#mmmmmmqkbaabbpeastprq#..#qptaetptsstr#","...........#mmmmmmmmqjbabgpnelqq##...#rsttstrrrttt#","............#pn###nmnpgdijpqqql#.....#rstostr##rro#",".............##...#mmnpnqqnmmnq##....#rtortsp#.##r#","...................#mmmpnmmmnpjjm#....#rr#ptor#..#.","...................#njip######jjge#....##.#qtr#....",".................#.#ndb#......#mjdb#.......#rr#....","................#e##bab#.......#njae##......#r#....","...............#pbabab#.........##e#ab#......#.....","...###..##....#ppaa###.........#keeaaap#...........","..#llp##ln##.#roolbdde#.........#eeeelor##.........","...#lllpllpn##pooope##..........#ppppoaapr#........","..###llllkkkl#ooeaaae##........#rooooaatoop##......",".#ppplllkkkkknplatoooop#.......#roookdtoooopr#.....","#lnnlllllllkkklpooooooop#......#rooonlooootop#.....",".##nllllllllkeklooooooop#.......#rrr##ppppppp#.....","...#############ppppppp#.........###..#######......","................#######............................"],"cx":29,"hat":[29,7],"fo":[50,25]},"guard3":{"rows":["..........#.............................",".........#k##...........................",".........#gdd##.........................",".........#nhccd###......................",".........#qmffcddl#.....................","..........#mjffgcdd#......##............","..........#mmhfffcdd##...#qm#...........","..........#mmjffffcddd#..#ji#...........","..........#nmmffffccbbg##njc#...........",".######...#nmmhggcccdbdk#mjck#..........","#cdddde####nmmmgccccccbdnnjcc#..........","#jfgccddddmmmmmhccccccddcnngc#..........",".#mjihhgcddccmmmcccccccddinfd#..........",".#nmmhffggccccccccccccggdghfdk#.........","..#mmmgfggccccccccccgggggfffdk#.........","..#pmmmgggcppccccggggggggffgcdp#........","...#nmmmggjrppqngggffffgccccccq#........","....#mmmmggqrrpppqigggggccccqq#.........","....#pmmmjgjrrrrrqnppgcgcglrnlr#........","....#qmmmjggnrrrrpllqqrnrqqlppr#........","....#qjmmfggjrrrrllqnrrrrqqlnrrr#.......","...#qncffhhhhmrrllnqprrrrrnnprrrr###....","..#pgcghhhhhhinrllrnrrrrrrlqqrrqpkaa#...",".#mihijjmjigghjmqpprrrnjmrqprrrqbaaaa#..",".#mmmmmmnmjkqqqqprqrrjggfmqqqr##naaaaa#.","..##nmmpeknnaaaaqmmjgggggfhikq##paaaaaa#","....#qplekpaaaaablmigggggggipq##peaaaaa#",".....#qbkraaaaaabrjpqqqqggin##.#pkbaaaa#",".....#db#aaaaaaadrihhhhhhgk#....#kkkee#.",".....#b#abaaaaaaeqihhhhhij#......##ken#.","....#bd#aekaaabkkqihiihim#.........###..",".....#gieeleaekkknjhhhin#...............",".....#kk#kklbk#nnmmmmmnpn#..............","......##.###nnn#nnnnn#njj##.............","..........#jjjn######.#jidk#............","..........#djm#........#gaa#............",".......###aag#.........#lba##...........","......#eb#ab#..........##ke#e#..........","......#kbdeee#........#eaaaaa#..........",".....#pleaaak#........#leaaalp##........","....#roplooop#........#pppoplekr##......","...#poeaaalop#.......#qpoooaaaoorr#.....","..#rloooolaop#.......#poooobaoooopr#....","..#qoooooooe#........#pppplklooooop#....","..#poooooool#.........#rrrppoooooop#....","...#pooooop#...........############.....","....##pppp#.............................","......####.............................."],"cx":18,"hat":[18,4],"fo":[39,26]},"punch0":{"rows":["............#..............................","...........#k##............................","...........#cdk##..........................","...........#mcddl#.........................","...........#mmffde##.......................","...........#mmhffddd##......#..............","...........#mmmfffcbbd#....#n#.............","............#mmffffcdbb#..#pil#............","............#mmjfccccbbb#.#ngl#............",".#######....#mmmccccccbbb#qmfk#............","#qjjkknn#####mmmcccccccbbknjfcn#...........",".#ncddbbbbdknmmmicccccccbbmmjc#............","..#mmgcdddddcgmmmccfffffcbgmjgn#...........","...#mmffffffccfffffffffffdchhgd#...........","...#nmmhfcccccccfffffffffffffcd#...........","....#mmmgccccccccfffffffffffffd#...........","....#nmmmgccrpqkcgfffffffffcccde#..........",".....#mmmmffgrrqpqnggfffffccccl#...........",".....#qmmmjffrrrrrrrqqgfffcclqq#...........",".....#qnmmmffjrrrrrklprrjgrrqlp#...........",".....#qmmmmffhjrrrlllqnrrrrrpqpr#....##....","....#qicgfcfghjqrrlkqprrrrrrnprr#####ln#...","...##gcgccccppqnrlklrprrrrrnpprrrrppbaaa#..","..#mcccgccgpaaalqqnrprrrnjrrqrrrrppnaaaae#.",".#njjjmmmmqaaaaaqqrrrrqmiijqrrrrqeapdaaaae#","..#qpnmmmqkaaaaaeqmnnmiiiihinnrrrkaaeaaaae#","...##qpkqnaaaaaabqiiiihhhhhhhprrqndekaaaae#",".....#dnbkaaaaaaeqiimqpnnnhhhp###knnkeaaae#",".....#eladkaaaakeqiiiiiiihhhpkd##kkenkkke#.",".....#elbakkeeklnniihihhihhn#jdbbkeaalkk#..",".....#de#dkkkk##pmhhhhhhhhn#.#gcclkeell#...",".....#ee##kl##nnnnmihhhhhn#...#kl######....","......##..##.#nnnnnmmmmmnq#....##..........",".............#mmnqnmmmnnmji#...............","............#ijm########ncdb#..............","...........#eddj#.......#ebb#..............",".........###ddd#........##bb#..............","........#dbddd#........#nk#bk#.............",".......#kkbeke#........#lkbabd#............",".......#lkeaae#.........#kbaaen##..........","......#ooopolp#........#ppppooekp#.........",".....#pkaaakop#........#poooeaakop##.......","....#peooooaao#........#poooaaoooopr#......","....#oooooooak#........#poolekooooopr#.....","....#ooooooook#........#rppplooooooor#.....","....#pooooopp#..........######rrrrrr#......",".....#rrrpr##.................######.......","......#####................................"],"cx":19,"hat":[19,4],"fo":[42,25]},"punch1":{"rows":["...........##.....................................","..........#nk#....................................","..........#mcc##..................................","..........#qjccd##................................","...........#mjgcdd##..............................","...........#mmhffcdd##............................","...........#mmjfffcddd#....##.....................","...........#mmmhfffcdbd#..#ni#....................","...........#nmmhfffccdbb#.#jj#....................",".#######...#qmmjgffcccbb##njfn#...................","#njmlmmm#####mmmfgccgcdbbnmjcn#...................",".#njcddddddlmmmmggccccgdddmmcc#...................","..#mmhcccccccimmggcgggggddimcd#...................","..#nmmhhhhggcccccgccccgggdgffd#...................","...#mmmhhhgggccccccgccgggcgffdn#..................","...#nmmmhhggggcccccccgggggfffcd#..................","....#mmmmgggrpqjcccccgfggggggdb#..................","....#qmmmmgcnrqqqplgccfgggggcq#...................",".....#nmmmjgcrrrrqrqqncggggpr#....................",".....#qmmmmgfmrrrrlllqrqgnrr#p#...................",".....#qmmmgggjqrrrllppnrrrrr#p#...................","....#pgfgfggggmrrlllrnrrrrrqrp#..........######...","...#pgggggggghinrllrprrrrrr#prr###..#####ebbbaa#..","..#njihiiiighhhjqlqprrrrmnrrprqqqp##pnaeeaaaaaaa#.",".#lmmmmjmnmjkkmijqrrrrnhgfmrrqnccgccceaaaaaaaaaab#","..#qqmmpeaenlblqnjjkkmhgfffggnmjjjjmpeblkbabeaaab#","...#rqpeelqbaaaanngiihhggfgggpnmmmnnpkeleeekleaab#","...#qpblnlkaaaaaeqgjnnnnngggiq########eleeeeneebe#","....#debalaaaaaaariiiiiiihhh##........###eeeekek#.","...#kdebakaaaaaaariihhhihhiq#............##ee###..","....#k#bakkaaaaakqiiihiiiiq#...............##.....",".....##lekkeaaeknpiiiiiiiq#.......................",".......##klkekekpmmmmjmmp#........................",".........####pnnpmmmmmqmjj#.......................","...........#kmmm#######pjic#......................","..........#eddn#.......#qide#.....................",".......###eddd#.........#ddd#.....................","......#bd#dd##..........##db##....................",".....#leabkk#..........#eeebbe##..................",".....#pkeaabe#.........#kbaaekpq#.................","....#pooppop#..........#rppoplkpq##...............","...#plaaaeop#.........#pooooaaaoorr#..............","..#nlooolaap#.........#poooeaeoooor#..............","..#ooooooolp#.........#poookkooooooq#.............",".#roooooooop#.........#pppplloooooop#.............","..#poooooop#...........###qrqqpppppp#.............","...#qppppq#...............##########..............","....######........................................"],"cx":21,"hat":[21,5],"fo":[49,25]},"punch2":{"rows":["...........#...................................","..........#e##.................................","..........#bdl##...............................","..........#mgddl##.............................","..........#njfcddd##...........................","..........#nmiffcbbk#..........................","..........#nmmfffcbbd#.....##..................","...........#mmiffccdbb#...#cp#.................","...........#mmmcccccbbb###qin#.................",".#######...#mmmccccccbbdpqjjjq#................","#nmmmmmn####mmmgccccccbbdnjjjl#............##..","#pmccdbbbbbnmmmjcccccccbdjmmgn#...........#rp#.",".#nmihfcbbbbgmmmcccfcffcbcmmgk#...........#rr#.","..#mmjhfffccccccccffffffccffgcq#######...#rlr#.","...#mmmfffffcccccffffffffcfffdqrrrrrrr###rrtp#.","...#pmmmfffcccccfffffffffffffdnrrrrrlrprrrltp#.","...#nmmmmffnppnlccffffffffffcbepprrrttpqrrttp#.","....#qmmmjffrrppppkffffffffcblqprrrrotorrtstr#.","....#qmmmmffnrrrppqrrggfffgrrnpqrrrrrssortetr#.",".....#qmmmfffqrrrrnlnrqiiqrqkpprrrprrsstteatop#","....#rqmmhfffhrrrrllrnqrrrrplpqrrrtttteeeaastt#","....#pbgffffhhprrllnpprrrrrlpprrrrpsseaaaaaaea#","...#kcghhffffhgrpllrnrrrrrpnpprrqqqnkrrrrreaae#","..#cghhhfffffhhgrprnrrrpkrqqprrrqbbpaaaaaaleas#",".#mmmmmmmmmhhfhfjrrrrppppppnnnpqeaabaaaaaaapaa#","..#qnmmmmmjhhfffhmmgbbaaaaaaaaalaakaaaaaaaaqaa#","...##qnmnmmhhfffffggeeeeeeeeeeenealeaaaaaaaqae#",".....##qmmmmfffffhjnqqpppppr####kklkaekkaabres#","......#mmmmmmfffffffffnnmfhq##ll#rrrekqkbdknes#",".....#nimmmmmmffffhhffihfhq#lkeselttrrlkkkpees#","......#nnppqmmmmffffffhhfn#.##krprrpterrrrests#",".......#####nmmmmmfffhfgn#...#elllrrsesssestpo#","...........#qmmmmmmjjjmqp#...#l#ll#rsstttsstrr#","...........#khjnnmmmmnpmi#....#.##rtstprotstr#.","...........#ffcp#######iii#......#rttr##rtst#..",".....######gfck#......#pige#.....#rtr#..#rtt#..","....#rpeandccg#........#kcd#.....#lr#...#rtt#..","...#pooealbbe#.........#kbal#.....##.....#rt#..","..#roooeabll#.........#kbaaab#...........#rp#..","..#pooooaabk#.........#kkbbb####..........##...","..#poooookk#..........#pppplaeqp#..............","..#pooeaae#..........#rooolaaaopp#.............","..#pokeooor#.........#roooeblootop#............","...#plooooor#........#roolkkoooooop#...........","...#pooooooo#........#rrrp#ooooooor#...........","...#proooppp#.........####.#rrrrrr#............","....########................######............."],"cx":23,"hat":[23,8],"fo":[46,26]},"punch3":{"rows":["...........#..............................","..........#l#.............................",".........#lcc###..........................","..........#mccck##........................","..........#njffcde#.......................","..........#mmiffcdd##.....................","..........#nmjfffgddd#.....##.............","...........#mmfffccddd#...#gk#............","...........#mmjfccccddd#.#mgi#............",".######....#mmmfcccfcddd##mfi#............","#mmkkkk#####mmmffffffgdcinmhgj#...........","#kccdddddddjmmmjfgfffffccmmjgk#...........",".#mmgggcdccccmmmfffffffcccmmgc#...........","..#mmjgggggggghhffffffffccfffc#...........","..#nmmmggggggfffffffffffgcfffcn#..........","...#nmmmfgggggfffffffffffffffcg#..........","...#qjmmjghqqppggffffffffffffcc#..........","....#qmmmhhjrrqprricffffffffcg#...........","....#qnmmmhgnrrrrqrqqggfffg###............",".....#qmmmhgmrrrrrllnrrkgpr#..............","....#qrmmmgffnrrrrllqnrrrr#........####...","....#pghhhhffjprrllpqrrrrr#.......#daaa#..","...#kghhhhhhhhmrpllrprrrrr#.......#aaaaa#.","..#ihhhjjjjhhhhnrlqprrrnhqr#......#laaaaa#",".#jjjmmmnmjfhhhhnrrrrrnfffqr#######paaaaa#","..#qnmnqbbdhhhhhhhnmmmhfffgmmpqqpp#peaaaa#","...#qqpebbpmhhhhhhihhhfffcfgirqqlepkkkekd#","...#q#pbprqpnhhhhhinqppppcfgqkqqneakkkkee#","....#baeeabbnnhhhhhhhhggggfpkigckedekke##.","...#eaeaaaalnpmhhhhhhhhhggm##jiij#kek##...","...#bbeaaaaaaknmjhhhhhhhhk#..#nkm####.....","...#ekaaaaaaakpmmmhhhhhhm#....###.........","....#kaaaaaabnnmmmmmmmmnq#................",".....#baaaaaepmnqnmmmnpmie#...............","......#eeeee#gjq#######kcde#..............",".......#eee#ebe#.......#jdd#..............","........###bbd#.........#dd##.............",".......#ee#bd#..........#ed#l#............",".......#kea#bb#........#kdeaab#...........","......#rlbaaal#........#keaaapr##.........",".....#rpopooop#.......#rpppooeerr#........","....#rlaaaaoor#.......#poookaaaopr#.......","...#peooookaor#.......#poooaaeoooor#......","...#pooooooel#........#pooleeoooooor#.....","...#poooooool#........#rrrp#poooooop#.....","...#poooooop#..........####.#rrrrrrr#.....","....#pppppr#.................#######......",".....######..............................."],"cx":18,"hat":[18,4],"fo":[41,25]},"upper0":{"rows":["...........##...........................","..........#ng##.........................","...........#gci##.......................","...........#mfgdk#......................","...........#mmfgdd##....................","...........#mmhfgddd#...................","...........#nmjfffdbb#..................","..##........#mmfffcdbb#....##...........",".#qq###.....#mmggggcbbd#..#pk#..........",".#ccnqq##...#mmjggcccbbi##pjc#..........",".#nccdddl###pmmmgggcgcbbk#mmg#..........",".#qmighcdddnnmmmgggggccbdqmmcd#.........","..#mmjhhhgcddmmmfggcgcgdbcmmcd#.........","..#qmmjhhhgggccfggggggggddhmcd#.........","...#mmmmhggggggggggggggggdgfcc#.........","...#pmmmgggjiggggggggggggggfcc#.........","....#nmmmggqqppggggggfgfffgfccc#........","....#qmmmjgmrrprqkggggfggfffgcd#........","....#qnmmmhgrrrpnrrgggfggfggjg#.........","....#qqmmmggjrrrrrprpigggggg##..........","...#qnhjmjgghrrrrpllqrrggrr#............","..#ngffffggghmrrlllpnrrrrr#.............",".#ccgfhiigggfhnrllnqrrrrrr#.............","#ijmmmmmnggffhjrlnqprrrprr#.............",".#npmmnpbbghhhhmrrrrrrnmmr#.............","..#rqqkbbnmhhhhhjqqqnjjhhjr#............","...#qbbb#pggghhhmiihhhffgggi#...........","...#bba####qlngghnphhhfggggj#......##...","...#babebkeaae#iihinqqqpgggqb##...#be#..","...#bb#aalbaabd#iiihgcccggqed#e#..#aaa#.","...#gdaakbaaaabdqihhhggghn#ekkk#.#eaaa#.","....##abkaaaaaaeqmhhhggiq#.##ekk#eaaaaa#","......#kkaaaaaekqmjhhinqm##.#ekkleaaaa#.",".......#kbaaaee#nmmmmn#mgbe##kkkkkaaaa#.","......###keeeek#######.#ebe#.###kkeaae#.",".....#bb##keek#.......##kee#...#lkkke#..","....#lbb######.......#lk#e#k#...#nk##...","...#poeabek#.........#kkkkke##...##.....","..#rpppeaae#.........#ppkke#lr#.........","..#peaaaoop#........#pooopkaaop#........",".#ptoooteop#........#poooaatooop#.......","#roooooookr#........#pooobeooooop#......","#roooooool#.........#rrrploooooooq#.....","#rpoooooop#..........#####prrrrrp#......",".#ppppppp#................#######.......","..#######..............................."],"cx":16,"hat":[16,2],"fo":[39,31]},"upper1":{"rows":["...............#...............................","..............#q#..............................",".............#dcc##............................",".............#ngcdj##..........................","..............#mccddk##........................","..............#mmfcddbe#.......................","..............#mmfcccddd##....##...............","..............#pmjccccdbbk#..#mk#..............","..............#nmmcccccdbbk#.#jg#..............",".....######....#mmjcccccdbbk##mcq#.....#####...","....#pppppn###.#mmmccccccdbdkmmgi#....#aaaab#..","....#gccdbbnpm#qmmmccccccgddcmmggp####eaaaaaa#.","....#pjgccdbbbbdmmmhcggfffgddjmfcqrrqqplaaaaae#",".....#nmjfccccddcggfcffffffgdghfcnrrraabkaaaaa#","......#mmmfcccccgcffgfffffffgfffccqrrbabnkdbkk#","......#nmmmffccccgfffffffffffffffcqrrlklpnlnkk#",".......#mmmmffcrrpggfffffffffffffcqrrrkeeekkkp#",".......#pmmmmfgrrpqpqjffffffffffgnnrrpnkeeeknl#",".......#pmmmmffgrrrrqprngfffffkqpnrrrnebkllqpk#",".......#rqmmmjhhnrrrrrkkrrpgirrlqnrrrqpbaaeqlk#",".......#rqpmmhhhirrrrleerprrrprlpprrrqqqkkpllk#",".......#pnjmhhhhhmrrlkernrrrrrrlprrrqncgqrlelk#","......#qgfhihhfhhinqllqprrrrrrlqrrrrncdepkeklk#",".....#ncciiiijjhffjqplrprrrnmrpprrrpgdeqlkkkkk#",".....#gijjnqqqgffffjqrrrrpmihnrrqrgcdkqqkeekek#","....#qpnpqpaaabfffffinqpmiihhgmnnncclrrnkeekkl#","....#qqqnaaaaeejffffcgjiihffffggpnnqrrpneeepk#.","....#aaeeaalpqmmffffffqqggggffgjqqqrrqnkeeppl#.","...#leaaa###mmmmmcfffffgkkkjgggqrrrrrqlkee#ll#.",".##aaabeaa#mmmmmmmccffffhhfhggprrrrrrpkee##l#..","#eaaaaabee#nnqnmmmmccfffhhhhgqrrrrrrrkee##l#...","#baaaaaae#.####nmmmmjgfgghggprrrrrrrkkee#.#....","#aaaaaaab#.....#pmmmmmjgggmqqrrrrrrlkek#.......","#baaaaaed#.....#mmmnnmmmmpqmprrrrrlkek#........","#deaaakle#.....#cim#######mmkprrnlkkl#.........",".#kekkkn#.....#bdcn#......#kkknlkll##..........","..#kkkk#...###bbbe#.......#kkdkll##............","...####...#kdnaae#........##bb###..............",".........#pebanll#.......#ke#bbb#..............",".........#pkbaaek#.......#kebbapr#.............","........#qppoaak#.......#rrkkelklq#............","........#oeaaeop#.......#pooooaaatp##..........",".......#lkooteeo#.......#poooebeoooor#.........","......#pooooookl#.......#poookkoooooop#........","......#poooooool#.......#rrrplloooooor#........","......#poooooopr#........#####rrrrrrr#.........",".......#rppppr##..............#######..........","........######................................."],"cx":25,"hat":[25,6],"fo":[46,23]},"upper2":{"rows":["........###................................",".......#nmk###....................####.....",".......#nicddb###........##......#ebae##...","........#mmhfdbdi###....#nn#....#aabaaab#..","........#qmmffcdbbde##..#cd#....#d#baaaaa#.",".........#nmmfffcdbbdn#.#jcd#...#el#daaaa#.",".........#nmmfffffccbdc#pmcd#..#ebbbbbaeb#.","..........#mmmfffcffcbbbnmmdb#.#eed##eeke#.","..........#mmmifffffccbbdnjdb#..#elkkekkk#.","..........#nmmmffcffcccbbgicb#...#eedbeek#.",".##########qmmmjffffccccccffdd#..#kkeeek#k#","#qqqpjbbbddccjjjfffffffccccccd###pbeeeekkk#","#igcffgffffggfffffcffccccccccrprrrpbabapkk#",".#nmmjhhhhhhngggggfffcfccccqrpprrrqpnqqqkk#","..#nmmmhfhhhrrqprrrqqqcgcgrplpprrrnaapkkkk#","...#nmmmmfhhmrrrrrrllpprrrrrlprrrqbakpkkkk#","....##mmmmhhhnrrrrqllpqrrrrrkprrqnbapkeklk#",".....#nmmmmhhhnrrrllnprrrrrrnqrrqdbbpkekql#","......#qmmmjhhimrrllqprrqjjpqrqngbbppkelr#.","......#qnmjhhhhhjqqnnrrnhhhhinijdbeqnkel#..","......#piffhhhhhhjnrrrphhhhhhhfgdlqrlkek#..","......#ldcfhfgfhhhjjjihfhhfhhffgnqrrlkkl#..",".....#nddgpqbkffffhhhiqrrqqmhffgqrrrrkk#...","....#pjmnqdaaagfffffhnmfccffhffqrrrprkk#...","....#qqqqaadepnfffffmiffhfffffjqrrrrpk#....","....#aaakblqqmmmfgfffffffffffhqrrrrrll#....","...#lneaanqqmmmmmfffffffffffiqqrrrrrl#.....","..#aaaaedaqmmmmmmmgffffffffjnqrrrrrl#......",".#aaaaaaee#nmnqqmmmmjfffgjmpn######l#......","#kaaaaaaab#pq###qpmmmmmmmnqmjd#....#.......","#kaaaaaada###...#pmmqmmnn##qjaa#...........","#kaaaaabnb#.....#mijq####..##aa#...........",".#laaaaknk#.....#cbd#....###jba#...........",".#pkkkben#......#bbb#.###edjjg#............","..###k###.....###bb#.#rppeepk#.............",".....#......##epaae#.#rooleejb#............","...........#reapee#..#rooonkk#.............","..........#rpkaabba#.#roooolp#.............","..........#ropkaaa#...#paaaaep#............",".........#rpoopppp#...#qekeaaq#............",".........#rlaaakop#...#roooooq#............",".........#rlllaaer#...#rpoooop#............",".........#rooooolr#....#rooop#.............",".........#rooooorr#....#rpopr#.............",".........#rooooor#......#rrr#..............",".........#roooorr#.......###...............","..........#ppppr#..........................","...........#####..........................."],"cx":22,"hat":[22,5],"fo":[40,21]},"upper3":{"rows":["..........###............................",".........#mdd##..........................",".........#qjcdd##........................","..........#micdbd##......................","..........#mjhhcddd#.....................","..........#mmhhfgdbb##.....#.............","..........#qmmffggcbbd#...#j#............","...........#mmifgggcbbd#.#nc#............",".###.......#mmmffffgcbb##qjcd#...........","#kkg######.#mmmfffffgcbbmmmfc#...........","#jhcccddkk#nmmmmfggffgcddmmhcn#..........",".#mmmhfcdddgmmmmggfffffddhmhck#..........",".#qmmjfffggcgfhhfffffffgdhhhfd#..........","..#nmmhffggggfgfffffffffcffhfc#..........","...#mmmffggggfgfhhhhfffffffffdk#.........","...#pmmmfffrrqqhhhhhfffffffffdb#.........","....#nmmmffnrqpqqmggffffffffgp#..........","....#nmmmjfgrrrrqprqnfffffgpqq#..........","....#qpmmmhfjrrrrrllprqggqrqlq#..........","....#qqmmmhhhprrrpllrpprrrppp#...........","....#pghhhfhhiqrrllpprrrrrrlpr#..........","...#jgfhhhhhhfmrlllrprrrrrpnprr#######...","..#jffhhhhhhffijqlpnrrrmnrnprrrrpkaaae#..",".#ijmmmmmmhgnqqqprrrrqmffjrrrrrpkeaaaaa#.",".#qpmmmmndcqeaaaepnnnjffffgjjppeaeaaaaaa#","..###qnpddnkaaaaaejihffffffghqppaeeaaaaa#",".....#qdbppaaaaaaepiigccggffnqpnbkkaaaaa#","......#b#b#aaaaaaa#gkkkkkhhnnkpklpkeaaaa#",".....#bd#bnaaaaaae#fffffhinqihnkklkkkee#.",".....#bk#bkeaaaeee#hffffhn##nhjnkenlkk#..",".....#bk#bkkeeekkbmhfffgn#..#mhnkek###...",".....#ejndklkkk##njjiiim#....#n####......","......#n#####nnmnnmmmnnmi##...#..........",".......#...#qmmn#######migd#.............","...........#chn#.......#mcdk#............",".........##dccq#........#dde#............","........#e#bd##.........#dbe##...........",".......#kaklk#.........#beelae#..........",".......#kbaabe#........#ebaaapr#.........","......#ppkael#.........#lkkkplpr##.......",".....#plaaeop#........#rooooaaaorr#......","....#ptoooeeop#.......#poooaaeooopr#.....","....#ooooooelp#.......#poooeeoootorr#....","....#oooooool#........#ppppkoooooopq#....","....#rooooop#..........#####prrrrrr#.....",".....#rpqrr#................#######......","......#####.............................."],"cx":18,"hat":[18,3],"fo":[40,25]},"idle":{"rows":["..........#.............................",".........#n#............................",".........#ic##..........................",".........#pfcd##........................",".........#pmfcdb##......................","..........#mjfgdbd##....................","..........#mmfffcbbe#.....##............","..........#nmjffccdbb#...#nk#...........","..........#qmmfccccdbd#..#jc#...........","..#.......#pmmjfccccdbb##qjg#...........",".#n#####..#qmmmfgccccddd#njg#...........","#jfhigdn###qmmmfgcggfgddgnjhc#..........","#pmjhhfddbdmmmmiffggffgddmjic#..........",".#mmjhhffcddcjmjfffffffgchjhdb#.........","..#mmmffffffhhhffgffffffcgffdk#.........","..#pmmmffffgghhhffffffffffffcd#.........","...#mmmmffgrrlggggffffffffcccd#.........","...#qmmmmfgrrprqgggfgggfcccccd#.........","....#pmmmihirrrpprrngggccccc##..........","....#qnmmmhhqrrrqqlnrrgcccq#............","....#qqmmmhhjrrrrpllqqrprr#.............","....#qcmmhhhhnrrqllppprrrr#.............","...#ecchhgghfjqrlllrprrrrr#.......###...","..#cchihfgfgggmrllrprrrrqr#......#aae#..",".#jjmjjmpmiinmnnqrprrrnjmpr##...#laaaa#.",".#nnmmmnnbjqkllpprrrnmhhfjqrp##.#neaaae#","..#qpnnqabqlaaabpqmmmihfffimqrq##peaaab#","...#rqqdernaaaaabqmniggggghmrrpp##kaaaa#","....##ed#kkaaaaablijqqqrkghq###k##kaaaa#",".....#e#aekaaaaaeekhghhhhgnjjk#eelkkeek#","....#ee#bekaaaaee#jhhhhhhj##kelkeknkkk#.","....#eeedbkdbbkke#hhhhhhi#.#kek#eelkk#..","....#kee#ekkkkkk#nmhhhhjq#..#ke##kk##...",".....###.#k#####nnnnmnqpn#...##..##.....","..........#.#mmp##nnp##mgd#.............","...........#jjn#..###..#gdb#............","..........#dbd#........#gcb#............","........###bb#.........##cb##...........",".......#ba#e#.........#kellaa#..........",".......#kaaab#........#keaaak##.........",".....##rpaaae#.......#qpkeekppr#........","....#qqpeloop#.......#ppooolaalr##......","...#qplkeealo#.......#roookaatoopr#.....","...#rkoooooeo#.......#poooeeloooorr#....","...#poooooole#.......#rpookkoooooor#....","...#pooooooo#.........#####pqpppppr#....","...#ppooooor#..............########.....","...#prrrrrr#............................","....#######............................."],"cx":17,"hat":[17,4],"fo":[39,27]},"hurt":{"rows":["................................##..............","...............................#rr#......#......","............................##.#lp#....##r#.....","........................#..#pr#rtr#..##rlp#.....","......#####............#j#.#rlrrtr#.#rptl#......",".....#pjgce#######....#pjm##rprosor#rotlr#......",".....#pjccdddddedb###.#nmh##rqrttorptttl#.......","......#qmihhhffddbbbl##qmmgrpttsttttaelp#.......",".......#nmmhhhfffcdbbdenmmigrtsestsaatp#........","........#nmmhhhffffcdbbdjmifgreeqeaastr###......","........#qmmmhhfffffhgdcccifclprrbaettrrrr###...","........#qnmmmhhfffgjhhhmgjihjppraaestttotopp#..","........#rqmmmmhhffmjhhhhnqjjrprreaaaasstorp#...",".......#rrqnmmmjhgnqhhhhhfcgrlprraaasttprrr#....",".....##qqqqmmmmmnnmihhhhhhirrlprraastrrrrr#.....","..###nlldddciijmmjjmlllkkmrrrpqrqleastrrrr#.....",".#ppccdccfffqrrppqqqllrrrrrrpnqrqlsopllorr#.....","#nghihffffffirrrrrrqllrprrrrrnrqqreprrrrrr#.....",".#pmmmjfffhhhnrrrrrpllrprrnmprrnqrpkrrrrrr#.....","..#qnmmmmjfhhimqrrrllpnrrnjhimmiprrnqppqqpp###..","...##nmmmmmmhhhjmrrllrnrrfhhhhihhrrqqqlpnbaaak#.",".....#qmmmmmmhhhijnrprrrihhgghhhgqkkqkakbaaaaaa#","......##pmmmmihhhhijqqmjmrrrrphhgpeenaaeaaaaaaa#",".......#qqnmifhhhhhhiiiqrrrrrrjhjqkkqkkkeekkkee#",".......#rqjfffhhhhhhhhmrroorrrmhjqqqqkkkeeppkkk#",".......#pncfimpjhhhhfgrooooopqiiqrrrrrrqkkepppn#",".......#pcfjmlacifffgcpootoggghm#########kk####.",".......#iimmbabjnifffgqoopcgffjq##.......##.....","......#njmmnaakqmmifffgpigggfhncde##........##..","......#mmn#aaa#mmmmmhhijjhhjjnnjdbbe#.....##rr#.",".......###baa##nmmmmmmdnnmmmnqnnjgdd###..#roopr#","........##ee##qnmmnmmjdbknmn#####pjg#aa##looop#.",".......#eaaa##qmmp##qqngba##.....###dbbpaaoop#..","......#ebbbbb##nq#..###ncbb#......#kbeooaaop#...","......#eeaaekl###......#jba#...####lklooak##....","......#aaaaaak#.........#k#####rrrpploooo#......",".....#aaaaaaab#..........#baakrooopprpoop#......",".....#aaaaaaebd#........#ebeleooopppqropp#......",".....#aaaaaaneb#........#ekpaeoop#####pp#.......",".....#eebaaenl#.........#kooakpp#.....##........","......#eeeeee#..........#rookl##................","......#nlllll#...........#ooo#..................",".......######............#oop#..................",".........................#rp#...................",".........................#rp#...................","..........................##...................."],"cx":25,"hat":[25,4],"fo":[47,24]},"win":{"rows":["........##................................",".......#pp##..............................",".......#kcce##............................","........#mcddb####.......##.......#####...","........#nmhfcbbdk##....#mn#.....#aaaae#..",".........#mmfffcddde##..#gc#.....#aaaaaa#.",".........#nmmffffcdddn#.#jcl#...##leaaaaa#",".........#nmmjhhfhhfddd#pmce#..#baaaebaaa#","..........#mmmfhhhhhgdddnmid#..#bbad#edaa#","..........#mmmihhhhhhgdbcmmcb#.#een##eelk#",".....######nmmmfhhhfffgbbchfd####ekkkkkkk#",".####pppllpmmmmifffffffcdgffdnrrrpkekkkk#.","#jjiggcbbbdddccffffffffcffffclqprbbklnl#..","#nmmjhhhhhhgccccccfffffffffgppprrqbbek#...",".#nmmmfffffprrprccccffffffirqpqrrqpekk#...","..#pmmmmfffirrrqpprqqppggppqlprrrqdkq#....","...#qmmmmhfhprrrrrlllqqrrrrrlqrrrebe#.....","....##mmmmjhhnrrrrllqprrrrrnpprrpbd#......",".....#qmmmmghhnrrlllqrrrrqrpnrrqedi#......","......#qmmjfffhmqplqprrqiimqrrmpcd#.......","......#qmjffffffmqlpqrqgfhhhjjgmgn#.......","......#nhffffffffmqqqqggfgggffgmn#........",".....#phhfjnmfffffmnmnggggpfffcq#.........","....#nihjmqndffffffrrrrrrrrgffcq#.........","....#nmmqlaabghhhfgpooooprnfffj#..........","....#qqqeaaeqphhhhhiooooorgffcq#..........","...#qqqpabpqmmmjhhhhkoooooffcn#...........","...#aaaepqqnmmmmmihhhkppogfcnq#...........","..#klkbab##mmmmmmmjhhhhggfgnq#............","..#aaaakeb#mnq#nnmmmmiiimnnjj#............",".#aaaaaae#.###.##jimnnnnnqmjce#...........","#eaaaaaabk#.....#ihn#nq####jcb#...........","#eaaaaaakk#.....#ffn###..##ndbb#..........","#eaaaaakkk#....#kchn#..##e#jcbe#..........",".#ebaaekl#.....#ddj#..#rpe#id##...........","..#kkkkk#...###ebdp#.#rppee##.............","...#####...#pakab##..#roolbbb#............","..........#rpaadee#..#roopppp#............",".........#rppeaaab#..#rooeeep#............",".........#rooplaap#..#qoeaaae#............",".........#poakoooq#...#pkootor#...........",".........#paaaaaor#...#pooooor#...........",".........#poootao#.....#poooop#...........",".........#pooooop#.....#ppoooq#...........",".........#pooooop#......#pppp#............",".........#poooor#........####.............",".........#rooor#..........................","..........#rpr#...........................","...........###............................"],"cx":19,"hat":[19,4],"fo":[32,22]},"taunt":{"rows":["..........#..................................",".........#q##................................",".........#mgl##..............................",".........#pgcdk##............................","..........#ngfbbd##..........................","..........#nmhgdbbe#.........................","..........#mmjfccdbd##.....#.................","...........#mmfffcdbbm#...#k#................","...........#mmhfffgdbdm#..#jm#...............","...........#mmmffffcdbbk##nic#...............",".#######...#mmmiffffgdbdnqjid#...............","#mjccccm###pmmmjfgffggcddnjjdk#..............",".#mjgffccccnmmmmgffffffcdcmjcl#..............",".#nmmifffgcdcfjmffffffhhdchicd#..............","..#nmmjfffffffhhhfffffffgfhhgdk#.............","...#mmmifgffffhhhffffffffffffcc#.............","....#mmmgfgprmihghhfffffffffffc#.............","....#nmmmhhnrrpppgghhhfhfffffgn#.............",".....#mmmmhgrrrrrnqqgffffffil##..............",".....#qmmmhhjrrrrrllnpkgfgrr#................",".....#qmmmihhnrrrrlllrrrrrq#.................","....#qpgiihhhjrrrpllrprrrrp#.......##.....#..","...##cdhihhhhhmrrllpprrrrrq#......#aa#####e#.","..#kcciiihhhhhhmrllrprrrprr#.....#paakppnaaa#",".#nijjmjmqnhhhhhnrrprrnmjmrq##..##qeanklaae#.","..#pnnnnpbdhhhhhimrrqmihhhjqqp##rrpablaaae#..","..#rqqqkbbeihhhhpmjjjihhfhhhirrrrqnaaaaaee#..","...#qqbbdqqmhhhhhlprrngggghfjqrrqpnaaaabee#..","....#bbb#nmmmhhhhneaaanqrggipgprpaneaekee#...","....#bb###nmmmhhhhpkaaaqgfgpkccpnaleekee#....",".....#e#ab##nmmmhffnqpqcgg###icdpeekkek#.....","......#aakaaknmmmffffccfgn#..#mckpeenq#......",".....#aakaaaa#nmmmiffffiq#....#mknnelp#......",".....#kkaaaaaanmmmnnnnqpkp#....#######.......","......#laaaaa#mmn#nnnqqnig#..................","......#leaaae#hfp######njhk#.................","......#kleae#kci#......#mhh#.................",".......#kke##bd#.......#kgg##................","........##eb#b##......#kkc#ka#...............",".........#kaaaek#.....#lebbae###.............","........#rleaad#......#pkeaaprrr#............",".......#roollopr#....#rppoolaaor##...........","......#plkaaalor#....#roookaatoopr#..........","......#looooteor#....#roooeeloooopr#.........",".....#rooooooll#.....#rpopkkoooooor#.........",".....#roooooopr#......##rr##rrrrrr#..........",".....#rpoooprr#.........##..######...........","......##rppr##...............................","........####................................."],"cx":19,"hat":[19,5],"fo":[44,23]},"inhale":{"rows":[".............###......................................","............#hcc##....................................","............#mgccc##..................................","............#nmiiccd###...............................",".............#mjiiiccdk##.....##......................",".............#mmiiiihccdd##..#ng#.....................",".............#nmmiiiiihcccg#.#mc#.....................","..............#mmjiiiiiihccd#nmgc#....................","..............#mmmiiiiiiiicccnmmg#....................","..............#mmmjiiiiiiiiccgmmhc#...................","....###########nmmmiiiiiiiiicgijig#...................","...#jcccccccccjpqqmiiiiiiiiiihiiihj#..................","...#nmiiiggggggqqpnqpljiiiiiiiiiih#...................","....#nmjiiiiiiihnrrqqppqqniiiiiin#....................",".....#mmmiiiiiiigrrrrrrlllrqqikrr#....................","......#mmjiiiiiiinrrrrrlllqnrrrrr#....................","......#nmmmiiiiiihqrrrlllpnrrrrrr#....................",".......#mmmmiiiiiiirrllllprrrrrrr#................###.",".......#qmmmmiiiiiihrnllrprrrpjrrr###...........##nll#","........#nmmmmiiiiihiqprnrrrmiijprrrj#........##nnnlk#","........#rmmmmiiiiiiiiqrrrpiiiiiimnji#.......#nnnkkkl#","........#rnmiiiiiiiiiiijmiiprrrrniiiin#.....#nnkkkln#.","........#mhiiiiiiiiiiiiihjpppppppmmiiqq#####kkkkn###..",".......#kiiiiiiiiiiiiiiiiqpppppppnjginnnllkkklnn#.....","......#jiiiimmjiiiiiiiiirpppppppplcgjnppppppppp#......",".....#jjmmmnqqqjiiiiiiiqppppppppplccnppppppppp#.......","....#mnnmmqqkghiiiiiiinpoooppppppmcipppppn####........","....#rrrrqnggghmmiiiiipooooopppppicjpppnpnnpnn#.......","....#rrrrigggnqnmiiiiipoottooppppcjnnnnnnnnnnnn#......","....#kabpjggrqnnniiiiirootttoopplgknnnnllkkllln##.....","...##baaa###nnnnnniiijroootttoppcg#kkklkl#lllkklk###..","..#baaeebb#nnnnnnnmiiirooooottplgn#kkkkkkk###lnkkknn#.",".#baaaable######nnnmiijpoooooopgn#kkkkkenek#.###lkkk#.","#aaaaaaab#......#nnnmiiipoooppik#.#nkkkkked#....##lkk#","#aaaaaaaa#.......#mmnnmiiiiiii##...#kklkkee##.....#l#.","#daaaaakd#......#mmmpnnnmmmmk#......#k#kkkkll##....#..","#kkaaakke#......#iij#########........#kkkk##lll##.....",".#kkekk#l#.....#khhk#.................####..##nll#....","..#kkkk##......#jhg#..........................#nll#...","...####......##nig#..........#...#.............##l#...","............#e#egk#.........#e###b#.............#nl#..","...........#kab##b#........#lebbaae#.............#ll#.","...........#kbaaaae#.......#kkebae###............#ll#.","..........##reeeek#........#rpllnleer##..........#ln#.",".........#reaaanop#.......#rooooobaaoor#..........##..","........#reeeeaaoor#......#pooooebeoooor#.............",".......#rooottotaor#......#rooolkkoooooor#............",".......#poootttolor#.......#rrrpkpppppppr#............",".......#roooootoor#.........#############.............",".......#rpooooopr#....................................","........#rrrrrr##.....................................",".........######......................................."],"cx":25,"hat":[25,5],"fo":[53,33]},"full":{"rows":[".............####..............................","............#jgck##............................",".............#mfcdd##..........................",".............#miiccdk##........................",".............#mmiiicddc##......#...............",".............#mmiiiiicccc#....#g#..............","..............#mmiiiiiiccc##..#jg#.............","..............#mmiiiiiiigcck##mjc#.............","..............#mmmiiiiiiihccgnmmcd#............","....#####.....#mmmiiiiiiiihccnmmcd#............","...#jgggg######mmmmiiiiiiiihccjmcdd#...........","...#mhhccdcccgnnnnmiiiiiiiiihcghhcd#...........","....#niiiihccgjqqqrrniiiiiiihhhhhgc#...........",".....#mmiiiiiiiprrrqpqrpniiihhhhip#............",".....#nmmiiiiiiirrrrrrrllqrnhhiqrp#............","......#mmmiiiiiijrrrrrpllnprrqqrr#.............",".......#mmmiiiiiiqrrrrlllqprrrrrq#.............",".......#mmmmiiiiiirrrlllqnrrrrrrq##............","........#mmmmiiiiiiqqllnprrrrmrr#rq##..........","........#qmmmmiiiiihqnlqprrriiiqrqrqj#.........","........#rnmmiiiijjhgqrrrrqiiiiiqqqjj#.........","........#qjiiiiiiihijjjmmiiiiiiihiijgd#........",".......#kiiiiiiiicdcgnkiikprrrrqniimcb#........","......#jiiiijjjjcdbdggnjqqkkkkkknrnigdb#.......",".....#jjmmmnnjgjdddcgggqqekkkkkkklriigd#.......","....#nnnnpqnggiiiggihhhnkekkeeeelepjiic#.......","....#qqnrqiccjmiiiiiiiinkerreeepqeppiig#.......","....#rrrpcccknjiiiiiiiinkerreeeppepqjiir#......","....#rrricgqqnjiiiiiiiinkeeeekkeeelqjinne#.....","...#lebeqnqnnnmiiiiiiiiqkeeeprrleekpjnqeep#....","...#kbaaa##nnmmmiiiiiiqpkkekleenkeqjj#kelke#...","..#eaabkee#nmmmmmiiijnnpkkkkkkkklqjm##knneee#..",".#eaaaaakk#####nmmmjjihipnlllllppjj#.#nkkekee#.",".#aaaaaaa#.....##nmmmiiiimnnnnnjjj#..#kkeeneee#","#eaaaaaaak#......#mmmmmiijjjjjjm##...#lkkkneek#","#kaaaaaebe#.....#mmmnnmmmmmmmn##......#kppkee#.","#lkaaabkek#.....#mjm##########.........#kkkk#..",".#kkeeekk#......#gfj#...................####...","..##kkk##......#lcg#...........................","....###.......##gcj#.............#.............",".............#e#gg#.........##.##e#............","............#kbe##a#.......#eb#bbe#............","............#keabae#.......#kedbbe#............","...........#rpkebbk#.......#rlkkk#####.........","..........#rpolpppp#......#roooolbaepr#........","..........#leeaaboor#.....#oooooeakooor#.......",".........#poooooteor#.....#ooookelooooop#......","........#roooooooolr#.....#rrppkkooooooor#.....","........#roooooooor#.......######rrrrrrr#......",".........#rpooooor#..............#######.......","..........#rrrrrr#.............................","...........######.............................."],"cx":21,"hat":[21,3],"fo":[46,33]},"spit":{"rows":["...............###........................","..............#mcc##......................","...............#ifcd##....................","...............#miiccd##..................","...............#miiihccd##................","...............#mmiiiifcck#...............","...............#nmiiiiiiccd#....##........","................#mmiiiiiigcd#..#mc#.......","................#mmiiiiiiigcd##nmf#.......","......#####.....#mmmiiiiiiifcd#nmfd#......",".....#ccccc######mmmiiiiiiiicccmmfd#......",".....#mhfcccccccmmnmjiiiiiiihccjmhd#......",".....#nmjiiiiffccfhjiiiiiiiiiicfiicd#.....","......#mmmiiiiiihiiiiiiiiiiiiiiiiicd#.....",".......#mmmiiiiiiiiiiiiiiiiiiiiiiigdb#....",".......#mmmmiiiirrpjiiiiihiiiiiiiiicb#....","........#mmmmiiirpqqplhhhihiihiiiihc#.....","........#mmmmmiimrrrqpppmhhiiiiihhn#......",".........#mmmmmihqrrrrrplppqiiiipr#.......",".........#qmmmmiihrrrrrqllrrrrrrrr#.......",".........#rnmmiiiijrrrrllnpqrrrrrq#.......",".........#qghhhhiiimrrlllpprrrrrr##.......","........#jhhhhhiiiiiqrllqprrrrprr#r#......",".......#ihiihhiiihiiiqrpprrrriijrrrr#.....","......#mjjmmmmnihhiiiiprrrrniiiijrrni#....",".....#mmmmmqqnmniiiiiiiijmjiiiiijjjii#....",".....#rqnnqpcccchiiiiiiiiiiiiiiqrkiin#....",".....#rrrqkccdkmniiiiiiiiiiiiinrkkjnr#....","....#kaaapgilqpnmjiiiiiiiiiiiiiplkkpr#....","...#klebaa##rnmmmmiiiiiiiiiiiijipkkkn#....","..#baaaeeae#nmmmmmniiiiiiiiiiinqng#leb###.",".#aaaaaaekk#nn#nnnmmiiiiiiiiiiihj##ke#edb#","#kaaaaaaan#.##.##nmmmmiiiiiiiiij##kk#eeeb#","#kaaaaaaae#......#nmmmmmiiiiij##..##keke#.",".#kaaaaeke#......#mjnnmmmmmmn##....#kkkk#.",".#kkkdk#kk#.....#mjj###nnn##nnn#...#kkl#e#","..#kkkk###...#..#jij#..###.#mmm#....#kkkd#","...####.....#n##jjj#........#mm#.....#kkk#",".........###ee#mjjn#........#mm#......#k#.","........#rrke#jjjj#........##jg##......#..",".......#ropleejjp#........#ee###b#........",".......#poolebe#e#........#kbbbaa#........","......#rooopnebek#........#kkeaal####.....","......#rokekllk##.........#ppppplbepr#....","......#pkebeek#..........#pooookeatoor#...",".......#eooooll#.........#oooookeooooor#..","......#poooooor#.........#pooolkloooooor#.","......#roooooor#..........#rrrp#prrrrrrr#.",".......#roooor#............####.########..","........#rpprr#...........................",".........#####............................"],"cx":21,"hat":[21,2],"fo":[41,34]},"charge":{"rows":[".................#.........................","................#g##.......................","................#jcc##.....................","................#nicdl#....................",".................#micdd##..................",".................#miigddd##................",".................#mmiihhddd#...............",".................#mmihhhhcdd##....##.......",".................#mmmhhhhihddd#..#mj#......",".................#mmmihiiiihdde##nmi#......",".......######....#mmmjhiiiiiicd##mmhd#.....","......#jhgcdd#####mmmmhiiiiiiicdnmmhd#.....",".......#niiicccddjmmmmiiiiiiiigdcmmhc#.....",".......#nmiiiihccccfjmjiiiiiiiicdimhd#.....","........#nmjiiiihhhiiiiiiiiiiiiichhicd#....","........#rmmjhiiihiiiiiiiiiiiiiiiiiick#....","........#rnmmiiiiiiiiiiiiiiiiiiiiiiihg#....","........#rrmmmiiipqrqjiiiiiiiiiiiiiihc#....","....####rrrqmmmiiiqrppqqnihiiiiiiiiigd#....","..##qqqrrrrrmmmmiiprrrpnprriiiiiiiii##.....",".#qnmnqrrrrrrmmmjiirrrrrrllqrqiijqq#.......","#qkkpqqrrrrrrmmmjhgkqqrrnllpprrrrr#........","#qjqqqrrrllqpmjiggccnqqqlllqprrrrr#........","#qgqqrrlenlkpqqggcccjmplklqnrrrrrr#........","#qkqqrllpeabeabpgccmkgjpkpnrrrrmqr##.......","#qknqqepbaaanbbnncibdjgqqpqrrpihiqrr##.....","#qqlqqklaaaamnmnmigdbjgiqrqqjhhihhqrqn#....",".#qnpqpbaalknmmjmjgddjgiijmhhhhhiiijj#.....","..#qpqlaaannmjjjijmmdcjiijmhhhhhiiiin#.....","...#qqkkabnjjgccgjjcgdghhgkqpppmhijp#......","....#qendnmicdaabdgjmdcggggghhhhhjq#.......",".....#qknmijdaaaaacjmcdcgghhhhhinnm#.......",".....#qqpmjibaaaaadgmccccghhhiipjgm#.......","....#qqqpmjgbaaaaadgmnpncmhhhimici#........","...#qpqqpjjccaaaabggnaabpqkmj#cccm#........","..#qkqqqpnjjcdbbdgjineaadnab#cccm#.........","..#qkqqppnjcjjccjjijnnaaapaalcgk#..........","..#ninppnjnmjjjjjnnnneaaekdb#j##...........","..#pkdkcgnnnnmmjmkeldaaekkke##.............","..#qpkgjnppppnnnnaaaaaekknkk#..............","...#qppppqqqpppmpeaaakkkknk#...............","....#######qkepddpkkkkkk###...###.###......","...........#dae###nll###.....#eba#aae#.....","...........#kaaaab###........#keaaae#......",".........##ppkaabe#.........#rpllllpp###...","........#rpeeenpp#.........#roooooeaalpr#..",".......#rleltaakor#........#rooooebaootor#.",".......#ooooootaop#........#rooolkeoooooor#","......#pooooooooer#.........#rrrlklooooooo#","......#roooooooor#...........######rrrrrrr#",".......#pooooopr#..................#######.","........########..........................."],"cx":20,"hat":[20,2],"fo":[38,26]},"rapid":{"rows":["...........#.............................................","..........#e##...........................................","..........#igc##.........................................","..........#nigcc##.......................................","...........#miiccd##.....................................","...........#mmiihcdd#....................................","...........#mmiiiiccd#...................................","...........#mmmiiiigcd##....##...........................","...........#nmmiiiiihcde#..#nm#..............######......","...........#nmmiiiiiiicd#..#mi#..........#.##aaaaak#.....",".######....#nmmmiiiiiiicd##mmgk#........#e#kaaaaaaae#....","#jccddc#####nmmmiiiiiiiiccnmmgc#.......#eakaaaaaaaaa#....","#nmhcdcccccjmmmmiiiiiiiiccgmmhc#.......#aakaaaaaaaaae#...",".#mmhhhgcccccgmniiiiiiiiiccimice#......#eekkkeekdaabk#...","..#mmihhiiiiiiiiiiiiiiiiihdiiice#.....#leekkkekpkeeee#...","..#mmmihiiiiiiiiiiiiiiiiiihiiigk#......#kkkleeenleee#....","...#mmmjiiijjjiiiiiiiiiiiiiiiiid#.......#klrneeklln#.....","...#nmmmiiirrpqniiiiiiiiiiiiiihd#........#rrrreekpp#.....","....#mmmmiijrrpprqjhiiiiiiiiiih#..........#qqqqqqpp#.....","....#nmmmjiirrrrpppplhiiiiiiiiq#..........#qqqqqqpp#.....","....#qnmmmiijrrrrrrllrriiiijrrp#...........#rrrrrrp#.....","....#rqmmmiiiqrrrrplllqrrlrrr#q#...........######qqr##...","....#rmjmihihjrrrqlllqnrrrrrr#q#..........#rrrrrplkkke#..","...#qiiiiiihhhmrrlllrprrrrrr#rpr###....###rraaqbaaaaaab#.","..#jiiiiiiiihhhmrllrprrrrrrr#qqrrpk####klkllaabaaaaaaaae#",".#jiiiiiihhhiiiinrqrprrrmijrrprrmhgcddddddlkaedaaaaaaaaa#",".#mmmmmmmnihhhiiinrrrrnjiiijrrrrmjiijjjmmmnkabkeeellaaaa#","..#rnmmncgirrrqiiijiiiiiiiiiinmrnnnnnppqqqqlkkkeeepkebea#","..#rrrpdcpqeaaerjiijiiiihhiiiin#####rrrrrrrrklqeeelnkeee#","...#rlbkqraaaaabrjjjnmkjjjhihj#.....#rrrrrrrrrrqkeeklkk#.","...#pakqepaaaaaanmiiippppphhi#.......##qqrrrrrrrpkeknk#..","...#bbnakaaaaaaaa#iiiiiiiiii#..........###############...","..#ec#bakaaaaaaaa#iiiiiiiii#..........##.................","..#gc#eakaaaaaaaekiiiiiiii#..........#bk######...........","...###kekkbaaaeeenjiiiiii#..........#aalaaaabe#..........","......#ekkeekeeenmmmmmmm#..........#aabaaaaaaae#.........",".......###kkkkk#mmmmmn##...........#aakaaaaaaaaa#........","..........#####.######.............#kkkaaaaaaaaa#........","..................................#lkkkebabaaaab#........","...................................#l#keekkeaaed#........",".....##.............................#.#kknpeeeee#........","....#eb#...............##...#.........#kklpeeek#.........","....#bb####...........#ek###a#.........#kkeeee#..........","...##baabeb#..........#keaaaa#..........#lkl##...........","..#rpkeaadk#..........#lkeeepr#..........###.............","..#pooppppr#.........#rpppppkae##........................",".#rlaabeoo#..........#rooooaaaeop##......................","#ptoookaeo#..........#poooebaoootor#.....................","#oooooookk#..........#poookkloooooo#.....................","#oooooooop#...........##rr#kpoooooor#....................","#roooooor#..............##.#########.....................",".#rrrrrr#................................................","..######................................................."],"cx":27,"hat":[27,8],"fo":[56,26]},"spin":{"rows":[".........................................###.................","........................................#kjn#................","..........................##########.....#mjp#...............",".........................#jjcddbdcdd####..#mhn##.............","..........................##nnjjigcdcckp#.#mmccq#............","............................#nnmjjiiiiiin##mmjcj#............","............................##qnnmjiiiiiijnqjmggg#...........",".........................###kjmjjmjiiiiiiijmmmmgc#....#......",".......................##ckccchjjjiiiiiiiiijmmmicd#..#n#.....",".....................##cdccgijjjgccggiiicgiijjjigc#..#j#.....","....................#icccijjiidddddccgiiidbiijjjicm##njn#....","...................#gggijjjjgcciiiiiiiiiiidbiijjjgmqrnjn#....","..................#ggiiijjjiijjjjjmmnnmjjjiddijjjhjprmji#....",".................#jhjjmmmmjijiijjmmmmnnnnjjidgjjjijnnmjj#....","................#jjjnnnnjiiicgjjjjjjjmmmnnjjddijjijnmmjj#....","...............#njmpqnnjiiidcjjjjmnnmmmmnnnnidgjjhjmmmjj#....","...............#jqrrrniiiidbjjjnnniiiiimmnnnncdijhimmmjjn#...","................#rrrniiiicbcjmnniiiiiiiijmnnnccjjhimimjj#....",".................#rpiiiiiddjjnniiiiiiiiiijnnnncmmhiiimjmq#...",".................#rnhiiicdgjnnjiijjjmmiiiimnnnjmjiiigmjnq#...",".................#ngiiiiddjmnniiijjnmmmjiijnnnnmmidihmjqqp#..",".................#mggjjidgjmmmiijjnjjjjmjijmmnnmmidiijjqqpr#.",".................#ggjmjgdjjjnmiijnjijjjmiimmmnnmjidijjnqqqmn#","................#khgmmmgdjjjnjjjjnijjjiiijmmmnnmjcdijjqqqmjn#","................#nhmmmmccjgmnmmjinihjjiiijmmmnnmjddjjnqqmjm#.","................#mjmmmmccjgmnmmjimjijiiiijmnmnnjidcmmqpjjmn#.","................#jjmmmmgcjijmmmjijmjiiiimmmmmnmiidgjjjjjmn#..","................#jmmpmmjgjijjnmmiimmmmmmmmmjmmjicdjjjjjmmp#..","...............#kjmn#jmmhjiijnmmjiiimmjjmjijnjigddijjimmn#...","...............#nmn##jjmhjjijjnmmmjiihiiiijnnigddijjimmn#....","................#m#.#jjmijjiijnnmmmmiiiijmmmmcbdiijjmnn#.....",".....#####......#m#.#jjmmjmghijnnmmnnmmmmnnjddgiiijmmn#......","....#lkkkl##.....#..#jjmmmmiciggnnmmmnnnnjicgiiijmmmn#.......","....#lkkkkkl#.......#pimmmmmcicgcdmmjjjiiiiiiimmmmmp#........","...##lkkkkkk#.......#pjjmmmmmcjccddciiiiiijmmmmnnn##.........",".##lnnlkkkkkk#.......#njmmmmmiimjjicdgiiiijmmmmnp####........","#llllnlkkkkkk#..###..#njjmmpmmgjmmjjggjjjmmmmmmmmmnnm#.......","#pllllllkkkkk#.#lln#.#njjmnqmmmimmmmmmmjjjjjmmmmmmjij#.......","#pllllllllkkkn##llll#.#mjjn#pmmmjmmmmmmmmjiiihhhiiii#........",".#lllllllllkkkl#lkkkl###jjq##pmmjjmmmnnmmnnnmmmmmm##.........","..#llllllllllkkklkkkklkl#jn#.#nmmmjmmn##nnnnnnn###...........","...#nllllllkkllkkkkkkkkklnm#..##mmmmmmn########..............",".#####rlllllkkkkkkkkkkkkkkl###..#nmmmmm##....................","#pllllllllllllllllkkkkkkkkkkll#####nmmmmp#...................","#llllllllllllllllllllllkkkkkkkkkkl###pmmm#...................",".####l#nlllllllllllllllllkkkkkkkkkklll#n#....................",".....#.###############################.#....................."],"cx":37,"hat":[37,3],"fo":[60,22]},"headbutt":{"rows":[".........#...................................","........#n#..................................",".........#n##................................","..........#ll##..............................","...........#lkl#........#....................",".#####......##ll##.....#j#...........#.......","#llnnn##....###kkk#....#jc#.........#k#......",".#kklnnn##.#nn##nlk##.#nmc#........#pg#......","..#kkknnnn###nnn#nnln##mmfc#.......#mf#......","...#kkkknnnnnnklnnnnnpqmmicd#.....#nmfj#.....","....#kkkkknnnnkkkknnnqnmmicc#....#nmjfc#.....","....#lkkkkeklllkkkklnrmmiifcn####nmmjfc#.....",".....#lkkkeeekkkkkkkkqmmiiiccrrrqnmmihc#.....",".....##lkeeeeekkkkkkqmmmiiifcprrmnniiic#.....","....#p#nkeeeqqqpkkkkqmmmiiiifgqnnnjiiic#.....","....#llnnkeekngnpqlqqmmmiiiiffnnnmiiiifg#....",".....#lllnkekqmgggqnmmmmiiiiihinnjiiiifg#....","......#lkklkkqmmgffhmmmjiijiiiinmiiiiifg#....",".......#nkkkknmmhfgiimmjiiqniiimiiiiiicc#....","........#nkkkkqmmiiiijiijjqriiiiiiiiiicc#....",".........#nnkkqmmjiiiiiijjrpjiiiiiiiiicc#....",".........#ppppqnmmiiiiiiiqrpqiiiiiiiiiccr#...",".........#qqqqqqmmmiiiiijrrrqiiiiiiiiiccrp#..",".........#nmmmmmmmjiiiiij####miiiiiiiicc####.","..........#nmmmmmmiiiiiik#...#iiiiiiiicjqnng#","...........#nmmmmjiiiiiim#...#iiiiiiihcmmmfi#","............#nmmmiiiiiii#....#iiiiiiiccmmhc#.",".............#nmniiiiiii#.....#iiiiiifimmgj#.","..............#mmiiiiiij#.....#iiiiiiiijfg#..","..............#mmiiiiiij#.....#iiiiiiiiif#...","..............#nmiiiiiii#......#iiiiiiigg#...","..............#mmjiiiqpii##....#jiiiiiic#....","...............#mmiiiijqijm###..###jiig#.....","...............#nmiiiiipiiijmm#....####......","................#mmiiiiinijjjm#..............",".................#mmiiiinjjjjj#..............","..................#mmiiiiqjjjj#..............","...................#nmmmjnjjjjn#.............","....................##nmmmmmmmn#.............","......................#########.............."],"cx":23,"hat":[23,5],"fo":[44,24]},"slide":{"rows":["...............####..............#...........................","..............#gggj#######......#g#..........................","..............#mhhfgccdccl##...#nic#.........................","...............#mmiiiihccccc##.#nmgk#........................","...............#nmmiiiiiihccdc##nmjc#........................","................#mmjiiiiiiigcdccnmmcd#.......................","................#mmmiiiiiiiiiccdcmmfc#.......................",".................#mmmiiiiiiiiigcdfiicc#......................",".................#mmmmiiiiiiiiiicgiiicd#.....................","................##nmmmmiiiiiiiiiiiiiihd#.....................","...............#rrrmmmmjiiiiiiiiiiiiiiq#.....................","...........####qkccfhiiiiiiiiiiiiiiiinq#.....................","........###cgccccffiiiiiiiiiiiiiiiiinq#q#....####............",".......#jiiiiiiiiiiiiiiiiiiiiiiiiiinrr#qq####ebdd#...........","........#nmmjiiiiiiinrqqqrrrqqrrqpqrrr#qrrpleeddee#..........",".........#nmmmjiiiiiqrqqrppplllqrrrrrr#prrkleedeeek#.........","..........##mmmmmiiiirrrrrrrllqprrrrrqprrrkleekkekk#.........","............#mmmmmiiijrrrrrrllrprrrnprprrrklkekkkkk#.........",".............#mmmmmjiiiprrrlllprrrqjijqqjrklkkkqkklr#....###.","..............#pmmmmiiiijrrllpprrpjiiiiiirrqqkkkrrrrr####rrr#","..............#rqmmmiiiiiiprlqprqiiiiiiiirrrrqnrrrrrrrrrroop#","...............#rmmiiiiiiiiiqqqnhiiiijiiirrrrrrrrrrrrrrpoop#.","...............#qiiiiiiiiiiiiiihghiqqjiimrrrrrrrrrrrrrrooop#.","...............#iiijmmmiiiiiiiiiqqqjiiiirrrrrrrrrrrrrrooop#..","..............#iijmmmnkiiiiiiiiiiiiiiiij##########b##eeopp#..",".............#mimmm##bdcmiiiiiiiiiiiiii#nkkkkkk##bbeldbor#...",".............#mnnn#bbdinmmiiiiiiiiiiiimnmmmjccgjebbooeek#....","..............#####bdm#nmmmmjjjiiiiiin#nnnnmkkkkedeoooon#....","..###............#bbk#nnmmmmmmmmmmmjn#.#########kekoooop#....",".#llk###........#bbd##nnnmmmmmmjfccn##.........#kkkooop#.....","#lkkkkll##....###ke##nnnn#nnnmmmmgccdd#..#......#knooop#.....","#lllkkkkkk#..#eaaab#.#n##.###nm#nmjiddd##e#......##roop#.....","#lllkkkkkkk###ekkaae#.#......##.####jcdd#de##......#rpr#.....","#llllkkkkk##aaaaakkk#.......##......#ngibbepr####...###......",".#llllkkl#baaaaaaae#.......#kn##.....##kebooebeor##..........","..#nlllllbaaaaaaaaal#####.#lkkkq##..#kkeeooabaooorr#.........",".#lllllllekeaabekbakkkkkk##lkkkklp##.#llpoobaloooopr#........","#lllllllll#kkkkk##eklkkkkklllkkkkkkl##rpooleloooooop#........","#lllllllllllllllll#llkkkkkkkkkkkkkkkklppoooloooooooor#.......",".###rqpplnllllllll##lllkkkkkkkkkkkkkkkkkkklpppppprrr#........","....##############..################################........."],"cx":32,"hat":[32,1],"fo":[60,19]}}};
const HSPR = {};
const heroSpr = n => HSPR[n] || (HSPR[n] = mkSpr(HERO.frames[n].rows, Object.assign({ '#': '#0c0c12' }, HERO.pal)));
// 상태 → 그림 이름
function heroFrame(p) {
  const st = p.state, t = Loop.frame, vy = p.vy || 0, walking = p.on && Math.abs(p.vx) > .3, run = walking && Math.abs(p.vx) > 2.2;
  const isFull = p.mouth && p.mouth.length > 0;
  if (typeof scene !== 'undefined' && scene === 'clear') return 'win';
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
  if (!p.on) return vy < -1.5 ? 'jump1' : vy < 1.5 ? 'jump2' : 'jump3';
  if (p.landT > 4 || p.crouch) return 'land';
  if (walking) return run ? 'run' + Math.floor(p.anim * .55) % 4 : 'walk' + Math.floor(p.anim * .7) % 4;
  if (isFull) return 'full';
  return 'idle';
}
function composeHero(p) {
  kc.setTransform(1, 0, 0, 1, 0, 0); kc.clearRect(0, 0, 72, 64);
  if (p.state === 'stone') { kc.drawImage(SPR.stone, 21, 45); return; }
  const n = heroFrame(p), F = HERO.frames[n], S = heroSpr(n), t = Loop.frame;
  const idle = n === 'idle' || n === 'full';
  const bob = idle && Math.floor(t / 26) % 2 ? -1 : 0;
  const x0 = 36 - F.cx, y0 = 62 - F.rows.length + bob;
  kc.drawImage(S, x0, y0);
  const A = p.ability ? ABILITY[p.ability] : null;
  if (A) {
    if (A.deco === 'wings') { const w = p.state === 'hover' && Math.floor(t / 4) % 2 ? -1 : 0; kc.save(); kc.translate(x0 + F.cx - 8, 0); kc.scale(-1, 1); kc.drawImage(DECO.wing, 0, y0 + 24 + w); kc.restore(); kc.drawImage(DECO.wing, x0 + F.cx - 9, y0 + 21 + w); }
    else { const d = DECO[A.deco]; if (d) kc.drawImage(d, x0 + F.hat[0] - Math.floor(d.width / 2) - 3, y0 + Math.min(F.hat[1], 6) + 7 - d.height); }
  }
  const E = elem(p.ability), fxp = x0 + F.fo[0] - 3, fyp = y0 + F.fo[1] - 3;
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
function drawBossVec(b) {
  if (b.dead && b.deadT > 100) return;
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
  const p = P, vw = view.vw, t = Loop.frame;
  // 체력 바
  g.fillStyle = 'rgba(10,22,34,.72)'; rrect(g, 6, 6, 128, 30, 8); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = 'rgba(0,0,0,.45)'; rrect(g, 12, 11, 116, 9, 4.5); g.fill();
  const hp = Math.max(0, p.hp / p.maxHp), low = p.hp <= 30;
  const hg = g.createLinearGradient(0, 11, 0, 20); hg.addColorStop(0, low && t % 20 < 10 ? '#ffb0b8' : '#ff8fa0'); hg.addColorStop(1, low ? '#e8203a' : '#e8485e');
  g.fillStyle = hg; rrect(g, 12, 11, Math.max(4, 116 * hp), 9, 4.5); g.fill();
  g.fillStyle = 'rgba(255,255,255,.45)'; rrect(g, 14, 12, Math.max(2, 112 * hp), 2.5, 1.5); g.fill();
  // 능력 배지
  const ab = p.ability ? ABILITY[p.ability] : null;
  g.fillStyle = ab ? ab.cap : (full() ? '#ffb0b8' : '#7fe0c3'); g.beginPath(); g.arc(19, 28.5, 5, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke();
  if (ab) { g.fillStyle = ab.trim; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 1.2 : 2.6; g.lineTo(19 + Math.cos(a) * rr, 28.5 + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  txt(ab ? ab.name : (full() ? `머금기 ×${Math.min(5, P.mouth.length)}` : '노멀'), 28, 28.5, 9, full() ? STAR_LV[Math.min(5, P.mouth.length)].col : '#ffffff', 'left');
  // 크리스탈
  const sv = Save.stage(W.stage.id);
  for (let i = 0; i < W.stage.crystals; i++) {
    const got = W.crystals.has(i) || sv.crystals.includes(i), x = 100 + i * 11, y = 28.5;
    if (got) { g.fillStyle = 'rgba(143,240,255,.3)'; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); }
    g.fillStyle = got ? '#8ff0ff' : 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 3.5, y); g.lineTo(x, y + 5); g.lineTo(x - 3.5, y); g.fill();
    if (got) { g.fillStyle = '#fff'; g.fillRect(x - 1, y - 2.5, 1, 2.5); }
  }
  // 스테이지 이름 + 시간
  g.font = '10px Jua, sans-serif'; const label = `${W.stage.id}  ${W.stage.name}`, lw = g.measureText(label).width + 22;
  g.fillStyle = 'rgba(10,22,34,.62)'; rrect(g, vw / 2 - lw / 2, 6, lw, 28, 8); g.fill();
  txt(label, vw / 2, 14.5, 10, '#ffffff'); txt(fmt(W.time), vw / 2, 26.5, 8.5, '#cfefff');
  // 보스 체력
  if (W.boss) {
    const b = W.boss, bw = Math.min(220, vw - 60), bx = vw / 2 - bw / 2, by = view.vh - 18;
    g.fillStyle = 'rgba(10,22,34,.78)'; rrect(g, bx - 6, by - 14, bw + 12, 25, 8); g.fill(); g.strokeStyle = 'rgba(255,224,102,.6)'; g.lineWidth = 1; g.stroke();
    txt(b.name, vw / 2, by - 6, 9, '#ffe066');
    g.fillStyle = 'rgba(0,0,0,.5)'; rrect(g, bx, by, bw, 6, 3); g.fill();
    const bg = g.createLinearGradient(0, by, 0, by + 6); bg.addColorStop(0, '#ffd27a'); bg.addColorStop(1, '#ff7a2a');
    g.fillStyle = bg; rrect(g, bx, by, Math.max(3, bw * b.hp / b.max), 6, 3); g.fill();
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
  const F = RR.fx;
  for (let i = 0; i < 10; i++) { const an = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; STARP[i * 2] = x + Math.cos(an) * rr; STARP[i * 2 + 1] = y + Math.sin(an) * rr; }
  for (let i = 0; i < 10; i++) { const j = (i + 1) % 10; F.tri(x, y, STARP[i * 2], STARP[i * 2 + 1], STARP[j * 2], STARP[j * 2 + 1], c, a); }
}
function arcF(x, y, rx, ry, a0, a1, w, c, a = 1) {
  const F = RR.fx, n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
  let px = x + Math.cos(a0) * rx, py = y + Math.sin(a0) * ry;
  for (let i = 1; i <= n; i++) { const an = a0 + (a1 - a0) * i / n, qx = x + Math.cos(an) * rx, qy = y + Math.sin(an) * ry; F.line(px, py, qx, qy, w, c, a); px = qx; py = qy; }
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
  composeKarbai(p);
  let sx = p.sqx, sy = p.sqy;
  if (p.mouth && p.mouth.length > 1) { const k = Math.min(5, p.mouth.length) - 1; sx *= 1 + k * .07; sy *= 1 + k * .04; }
  
  if (p.state === 'swallow') { const k = Math.sin(p.swT * .6) * .12; sx *= 1 + k; sy *= 1 - k; }
  const fx = Math.round(p.x + p.w / 2), fy = Math.round(p.y + p.h);
  const q8 = Math.PI / 4, rot = p.state === 'roll' ? p.face * Math.round((18 - p.rollT) * .35 / q8) * q8 : p.state === 'spin' ? p.face * (Math.floor((30 - p.spinT) / 2) % 8) * q8 : 0;
  scanRuns(kc.getImageData(0, 0, 72, 64).data, 72, 64, DYN);
  const hot = p.candy > 0 || p.state === 'swallow' || p.state === 'burn' || p.state === 'dp';
  RR.batch.style(hot ? S_HEROGLOW : S_HERO);
  blit(DYN, fx, fy, { flip: p.face < 0, sx: Math.round(sx * 8) / 8 * scale, sy: Math.round(sy * 8) / 8 * scale, ax: 36, ay: 61, rot, py: -7 });
  if (p.state === 'guard' || p.state === 'roll') { FG(1.2); RR.fx.ring(fx, fy - 8, 11, 1, 0xa0e6ff, .9); lite(fx, fy - 8, 0xa0e6ff, 26, .6, 'glow', .3); }
  if (p.candy > 0) lite(fx, fy - 8, hslN(p.t * 12 % 360, .9, .7), 40, 1, 'point');
  if (p.state === 'swallow') lite(fx, fy - 8, 0xffffff, 44, 1.2, 'point');
}
function drawEnemy(e) {
  const s = ESPR[e.k]; if (!s) return;
  const bob = e.d.ai === 'walk' ? (Math.floor(e.t / 8) % 2) : 0;
  const x = Math.round(cx(e)), y = Math.round(e.y + e.h - s.height) - bob + (e.k === 'moth' || e.k === 'wingBird' ? 2 : 0);
  const glow = e.k === 'sparkBall' || e.k === 'fireBug' || e.k === 'beamEye';
  RR.batch.style(e.flash > 0 && e.flash % 2 ? S_FLASH : glow ? S_GLOW : S_ACT);
  blit(runsOf(s), x, y, { flip: e.face < 0, ax: s.width / 2 });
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
  if (it.kind === 'abStar') {
    if (it.pedestal) { b.style(S_PROP); b.rect(x - 2, Math.round(it.y) + 14, 16, 3, 0x3a2a5a); b.rect(x - 1, Math.round(it.y) + 14, 14, 1, 0x8a7aba); }
    b.style(S_BRIGHT); blit(runsOf(ISPR.star), x + 2, y + 2); b.rect(x + 5, y + 6, 3, 2, colN(ABILITY[it.content].cap)[0]);
    lite(x + 6, y + 6, ABILITY[it.content].cap, 26, .7, 'point', .4);
    if (it.t % 30 < 6) { FG(1.6); RR.fx.star(x + 1.5, y + 1.5, 3, 0xffffff, 1); RR.fx.star(x + 11.5, y + 9.5, 3, 0xffffff, 1); }
  } else if (it.kind === 'block') { b.style(S_BEVEL); b.rect(x - 2, y - 2, 16, 16, 0xe0a820); b.style(S_GLOW); b.rect(x + 3, y + 5, 6, 2, 0xfff7c2); b.rect(x + 5, y + 3, 2, 6, 0xfff7c2); }
}
function drawBoss(b) {
  if (b.dead && b.deadT > 100) return;
  const g0 = g, ox = Math.round(b.x) - 15, oy = Math.round(b.y) - 18;
  bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, 64, 72); bctx.translate(-ox, -oy);
  const fl = b.flash; b.flash = 0; g = bctx; drawBossVec(b); g = g0; b.flash = fl;
  scanRuns(bctx.getImageData(0, 0, 64, 72).data, 64, 72, DYN);
  RR.batch.style(b.flash % 2 ? S_FLASH : S_ACT);
  blit(DYN, ox, oy);
  if (b.tele > 0) lite(cx(b) + b.face * 12, b.y + 24, b.tele % 6 < 3 ? 0xff5a3c : 0xffcc33, 56, 1.4, 'point');
  if (b.dead && b.deadT % 8 < 4) lite(cx(b), cy(b), 0xffb347, 90, 2, 'point');
}
function drawShot(s) {
  const F = RR.fx, B = RR.batch, X = cx(s), Y = cy(s), f = P.face;
  if (s.k === 'star') {
    const lv = s.lv || 1, L = STAR_LV[lv], R = L.size * .55, pulse = 1 + Math.sin(s.t * .5) * .08, c = colN(L.col)[0], gl = colN(L.glow)[0], dir = Math.sign(s.vx);
    FG(1.2);
    for (let i = 1; i <= 2 + lv; i++) star5(X - dir * i * (3 + lv), Y, R * (1 - i * .12), gl, .5 - i * .07, s.t * .3 - i);
    for (let i = 0; i < lv - 1; i++) F.ring(X, Y, R + 3 + i * 3 + (s.t % 6), 1, i % 2 ? c : gl, .7 - i * .12);
    if (lv >= 5) star5(X, Y, R * 1.25 * pulse, hslN((s.t * 18) % 360, .9, .7), 1, -s.t * .2);
    FG(1.8); star5(X, Y, R * pulse, c, 1, s.t * .3); star5(X, Y, R * .55, 0xffffff, 1, s.t * .3);
    lite(X, Y, L.col, 34 + lv * 16, 1 + lv * .3, 'point');
  }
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
  const F = RR.fx, B = RR.batch, X = cx(s), Y = cy(s);
  if (s.k === 'ball') { B.style(S_ROUND); B.circle(Math.round(X) + .5, Math.round(Y) + .5, 5.5, 0x3a4250); B.style(S_ACT); B.rect(Math.round(X) - 3, Math.round(Y) - 4, 2, 2, 0x9aa4b4); }
  else if (s.k === 'flame') { FG(1.8); F.circle(X, Y, 4, Loop.frame % 4 < 2 ? 0xff6a3d : 0xffd04a, 1); lite(X, Y, 0xff8a3a, 36, 1, 'point', .5); }
  else if (s.k === 'wave') { RR.fx.style({ blend: 'add', lit: false, gain: 1.4, z: Z.SURFACE + .02 }); F.ellipse(X, s.y + s.h, 7, 9, 0xffc896, .85); lite(X, s.y + s.h - 4, 0xffb070, 30, .8, 'point', .3); }
}
function drawFX() {
  const F = RR.fx; FA();
  for (const q of FX.list) {
    const k = q.life / q.max, v = colN(q.c), a = Math.min(1, k * 1.4) * v[1];
    if (q.k === 'star') star5(q.x, q.y, q.r + 1, v[0], a, q.life * .2);
    else if (q.k === 'line') F.line(q.x, q.y, q.x - q.vx * 3, q.y, 1, v[0], a);
    else if (q.k === 'text') { GL.globalAlpha = Math.min(1, k * 1.4); txt(q.s, q.x, q.y, 7, q.c); GL.globalAlpha = 1; }
    else F.circle(q.x, q.y, q.r * (q.k === 'puff' ? .6 + k * .6 : 1), v[0], a);
  }
}
// 공기 중의 것: 낮엔 꽃가루, 저녁엔 반딧불이(진짜 작은 등불)
const AMB = [...Array(26)].map((_, i) => ({ x: hash(i, 21), y: hash(i, 22), s: .3 + hash(i, 23) * .7 }));
function drawAmbient(th, camX, camY) {
  const { vw, vh } = view, t = Loop.frame, F = RR.fx;
  for (const a of AMB) {
    const x = ((a.x * vw - camX * .6 * a.s + Math.sin(t * .01 + a.y * 9) * 20) % vw + vw) % vw, y = ((a.y * vh + t * .15 * a.s - camY * .3) % vh + vh) % vh;
    const X = camX + Math.round(x), Y = camY + Math.round(y);
    if (th.amb === 'firefly') { const k = Math.abs(Math.sin(t * .04 + a.x * 30)); if (k > .3) { FA(); F.rect(X, Y, 2, 2, 0xfff2b0, k); if (a.s > .62) lite(X + 1, Y + 1, 0xffe68c, 22, .5 * k, 'glow', .3); } }
    else { FA(); F.rect(X, Y, a.s > .6 ? 2 : 1, 1, 0xfffbe8, a.s > .6 ? .5 : .3); }
  }
}

const signW = str => { GL.font = '6.5px Jua, sans-serif'; return Math.ceil(GL.measureText(str).width) + 10; };
const TITLE_MAP = buildMap({ w: 48, h: 17, paint: [['rect', 0, 14, 48, 17, '#'], ['line', 6, 10, 3, '='], ['line', 38, 9, 3, '=']] });
let RR = null;   // 이번 프레임의 pixelcore 렌더러 (batch · fx · addLight)
function render() {
  const { vw, vh, scale: ps } = view;
  // 1) 게임 화면: pixelcore가 구운 레이어에 빛을 계산해 그린다. 캐릭터와 이펙트는 그 위에 매 프레임 찍는다
  g = GL; GL.setTransform(1, 0, 0, 1, 0, 0); GL.clearRect(0, 0, LR.width, LR.height); GL.imageSmoothingEnabled = false; TQ.length = 0;
  const title = scene === 'title';
  const camX = title ? Math.round(TITLE_MAP.pw / 2 - vw / 2) : Math.round(Cam.x + Cam.sx), camY = title ? TITLE_MAP.ph - vh : Math.round(Cam.y + Cam.sy);
  RR = GFX.begin(camX, camY, Loop.frame / 60);
  g.save(); g.translate(-camX, -camY);
  if (title) { drawTitle(); drawAmbient(THEMES.meadow, camX, camY); }
  else {
    const th = THEMES[W.area.theme];
    for (const sg of W.signs) if (Math.abs(sg.x - Cam.x - vw / 2) < vw) drawSign(sg);
    for (const d of W.doors) drawDoor(d);
    const vis = o => Math.abs(cx(o) - Cam.x - vw / 2) < vw * .7;
    for (const it of W.items) if (vis(it)) drawItem(it);
    for (const e of W.enemies) if (vis(e)) drawEnemy(e);
    if (W.boss) drawBoss(W.boss);
    for (const s of W.eshots) drawEShot(s);
    if (!(P.inv > 0 && P.state !== 'roll' && P.state !== 'guard' && (P.inv >> 2) % 2)) drawKarbai(P);
    for (const s of W.shots) drawShot(s);
    drawFX();
    drawAmbient(th, camX, camY);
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
  // HUD·메뉴는 화면 높이 236 기준의 별도 배율로 (도트 배율과 무관하게 크기 유지)
  const hs = cv.height / 236, keep = { vw: view.vw, vh: view.vh };
  view.vw = cv.width / hs; view.vh = cv.height / hs; G0.setTransform(hs, 0, 0, hs, 0, 0);
  if (scene === 'title') drawTitleUI();
  if (scene !== 'title') {
    drawHUD();
    if (W.showHit) txt(`FPS ${Loop.fps} · ${P.state} · ${P.x.toFixed(0)},${P.y.toFixed(0)} · 입력 ${Input.device} · ×${ps}`, 8, 46, 8.5, '#c8ffe8', 'left');
  }
  if (scene === 'pause') { g.fillStyle = 'rgba(10,22,32,.6)'; g.fillRect(0, 0, view.vw, view.vh); txt('일시정지', view.vw / 2, view.vh * .4, 28); txt('START · 일시정지 버튼으로 계속', view.vw / 2, view.vh * .4 + 26, 11); txt('테스트 버튼: 능력 장착 · 보스전 바로 가기', view.vw / 2, view.vh * .4 + 42, 10, '#cfe'); drawControls(view.vh * .4 + 64); }
  if (scene === 'clear') {
    g.fillStyle = 'rgba(10,22,32,.55)'; g.fillRect(0, 0, view.vw, view.vh);
    const s = Save.stage(W.stage.id);
    txt('스테이지 클리어!', view.vw / 2, view.vh * .3, 30, '#ffcc33');
    txt(`기록 ${fmt(W.time)}  ·  최고 ${fmt(s.best)}`, view.vw / 2, view.vh * .3 + 32, 12);
    txt(`스타 크리스탈 ${s.crystals.length} / ${W.stage.crystals}`, view.vw / 2, view.vh * .3 + 50, 12, '#8ff0ff');
    txt('A: 다시 하기   ·   1-2는 다음 단계에서 열려요', view.vw / 2, view.vh * .3 + 74, 11, '#e8fbff');
  }
  if (fade > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, fade)})`; g.fillRect(0, 0, view.vw, view.vh); }
  view.vw = keep.vw; view.vh = keep.vh;
  g = GL;
}
const CONTROLS = {
  keyboard: ['① 방향키 이동 · Z 점프 · X 펀치(꾹: 흡입) · C 가드 · V 능력 해제   ② WASD · J · K · L · I', '▲+펀치 어퍼컷 · 가드+펀치 또는 ↓↘→+펀치 에너지포 · →↓↘+펀치 회오리 어퍼', 'Shift 달리기 · 달리며 펀치 돌진 · 공중 ▼+펀치 내려찍기 · Enter 일시정지 · Tab 테스트 · M 소리 · F 전체화면'],
  pad: ['게임패드: 스틱/십자키 이동 · A 점프 · X 펀치(꾹: 흡입) · B·LB·RB 가드 · Y 능력 해제 · LT·RT 달리기', '▲+X 어퍼컷 · 가드+X 또는 ↓↘→+X 에너지포 · →↓↘+X 회오리 어퍼 · 공중 ▼+X 내려찍기'],
  touch: ['B 펀치(꾹: 흡입) · ▲+B 어퍼 · G+B 에너지포 · 스틱 끝까지 밀면 달리기 · 달리며 B 돌진 · 공중 ▼+B 내려찍기', '↓↘→+B 에너지포 · →↓↘+B 회오리 어퍼 · A 점프·호버링 · G 가드 · X 능력 해제']
};
function drawControls(y) { (CONTROLS[Input.device] || CONTROLS.touch).forEach((l, i) => txt(l, view.vw / 2, y + i * 13, 8.5, '#e8fbff')); }
function drawTitle() {
  const t = Loop.frame, gx = TITLE_MAP.pw / 2, gy = 14 * T;
  const fakeP = { view: 'front', x: gx - 6, y: gy - 14 - Math.abs(Math.sin(t * .06)) * 26, w: 12, h: 14, face: 1, sqx: 1, sqy: 1, anim: t * .1, on: false, state: 'normal', ability: null, mouth: [] };
  drawKarbai(fakeP, 2);
}
function drawTitleUI() {
  const { vw, vh } = view, t = Loop.frame;
  txt('썬글라스맨', vw / 2, vh * .2, 36, '#ffcc33');
  txt('디럭스 포시스', vw / 2, vh * .2 + 32, 22, '#ffffff');
  if (t % 60 < 40) txt(Input.device === 'keyboard' ? 'Z 또는 Space로 시작' : 'A 또는 화면을 터치해서 시작', vw / 2, vh * .5, 14);
  const s = Save.stage('1-1');
  if (s.clear) txt(`1-1 클리어 · 최고 ${fmt(s.best)} · 크리스탈 ${s.crystals.length}/3`, vw / 2, vh * .5 + 18, 10, '#ffe066');
  drawControls(vh * .5 + 34);
}

/* =========================================================
   14. 메인 루프 (60fps 고정 스텝 + 히트스톱 + 슬로모션)
   ========================================================= */
function update() {
  Input.poll();
  if (Input.pressed('select')) toggleDbg();
  if (fade > 0) { fade += fadeTo ? .12 : -.08; if (fade >= 1 && fadeTo) { fadeTo(); fadeTo = null; } if (fade < 0) fade = 0; }
  if (scene === 'title') { if (Input.pressed('a') || Input.pressed('start') || titleTap) { titleTap = false; Sound.init(); startStage('1-1'); } return; }
  if (scene === 'clear') { FX.update(); if (Input.pressed('a') || Input.pressed('start')) startStage('1-1'); return; }
  if (Input.pressed('start')) setPause(scene !== 'pause');
  if (scene !== 'play' || fadeTo) return;
  if (Loop.hitstop > 0) { Loop.hitstop--; return; }
  Loop.frame++; W.time++; if (Loop.flash > 0) Loop.flash = Math.max(0, Loop.flash - .05);
  updatePlayer(); updateEnemies(); updateBoss(); updateShots(); updateEShots(); updateItems(); FX.update();
  // 보스방에서는 썬글라스맨과 보스를 함께 화면에 담는다
  if (W.area.arena && W.boss) Cam.follow({ x: (cx(P) + cx(W.boss)) / 2 + view.vw * .05 - P.w / 2, y: P.y, w: P.w, h: P.h, face: 0 }, W.map);
  else Cam.follow(P, W.map);
}
let titleTap = false;
cv.addEventListener('pointerdown', () => { Sound.init(); if (scene === 'title') titleTap = true; });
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
function setPause(on) { if (scene !== 'play' && scene !== 'pause') return; scene = on ? 'pause' : 'play'; bPause.textContent = on ? '계속하기' : '일시정지'; }
bPause.addEventListener('click', e => { e.currentTarget.blur(); Sound.init(); setPause(scene !== 'pause'); });
function toggleMute() { Sound.setMuted(!Sound.muted); Save.data.settings.mute = Sound.muted; Save.write(); bMute.textContent = Sound.muted ? '소리 꺼짐' : '소리 켜짐'; }
function setSpeed(v) { Loop.speed = v; Save.data.settings.speed = v; Save.write(); for (const el of document.querySelectorAll('[data-speed]')) el.classList.toggle('on', +el.dataset.speed === v); }
setSpeed(Save.data.settings.speed || .8);
Sound.setMuted(!!Save.data.settings.mute); bMute.textContent = Sound.muted ? '소리 꺼짐' : '소리 켜짐';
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
document.getElementById('bTest').addEventListener('click', e => { e.currentTarget.blur(); toggleDbg(); });
const abRow = document.getElementById('dbgAb');
abRow.innerHTML = ['none', ...Object.keys(ABILITY)].map(k => `<button type="button" data-ab="${k}">${k === 'none' ? '없음' : ABILITY[k].name}</button>`).join('');
dbg.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; b.blur(); Sound.init();
  if (scene === 'title') startStage('1-1');
  if (b.dataset.speed) { setSpeed(+b.dataset.speed); toast(`게임 속도 ${Math.round(Loop.speed * 100)}%`); return; }
  if (b.dataset.ab) { P.ability = b.dataset.ab === 'none' ? null : b.dataset.ab; P.mouth = []; P.state = 'normal'; if (P.ability) toast(`${ABILITY[P.ability].name}: ${abilityHelp(P.ability)}`, 3000); return; }
  const c = b.dataset.cmd;
  if (c === 'stage') startStage('1-1');
  if (c === 'door') { if (W.areaName !== 'main') loadArea('1-1', 'main', true); Object.assign(P, { x: 163 * T, y: 12 * T, vx: 0, vy: 0 }); Cam.snap(P, W.map); }
  if (c === 'boss') { if (scene !== 'play') scene = 'play'; loadArea('1-1', 'boss', true); }
  if (c === 'god') { P.god = !P.god; b.classList.toggle('on', P.god); }
  if (c === 'heal') P.hp = P.maxHp;
  if (c === 'slow') { Loop.timeScale = Loop.timeScale < 1 ? 1 : .25; b.classList.toggle('on', Loop.timeScale < 1); }
  if (c === 'hit') { W.showHit = !W.showHit; b.classList.toggle('on', W.showHit); }
  if (c === 'reset') { Save.data = Save.fresh(); Save.write(); toast('세이브를 초기화했어요'); }
  if (['stage', 'door', 'boss'].includes(c)) dbg.classList.remove('show');
  if (scene === 'pause') setPause(false);
});

resize();
GFX.setArea({ map: TITLE_MAP, theme: 'meadow', signs: [], doors: [], seed: 3 });
Sound.play('title');
(document.fonts && document.fonts.load ? document.fonts.load('20px Jua').catch(() => { }) : Promise.resolve()).finally(() => { resize(); requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); }); });

// 자동 테스트용 훅 (게임 진행에는 영향 없음)
window.__karbai = { get P() { return P; }, get W() { return W; }, get scene() { return scene; }, GFX, loadArea, Cam, KC, composeKarbai, HAIR, Input };
