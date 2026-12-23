// 가라앉은 보물선(2-2)의 장치: 기울어지는 갑판 · 굴러다니는 통과 짐 · 보물상자 · 흔들리는 등불, 그리고 구역
import { art, newBG } from './scene.js';
import { composeSea, Q, arena, en, food, cr } from './sea.js';
const TAU = Math.PI * 2;

/* ---------- 움직임. C = 게임 쪽 도구 묶음 ---------- */
export function seaProps(C) {
  const { W, T, cx, cy, sfx, FX, Cam, rnd, clamp, overlap, item, hurtPlayer, spawnEnemy, ABILITY, bitCount, moveX } = C, P = () => C.P();
  const deckY = (d, x) => d.y + Math.tan(d.a) * (x - d.x);
  return {
    reset() { W.decks = []; W.rolls = []; W.chests = []; W.lamps = []; W.props = []; W.propT = 0; W.rockA = 0; },
    /** 구역 자료 → 장치. 만들었으면 true */
    add(e, x, y) {
      if (e.t === 'deck') { const d = { x, y, L: (e.w || 8) * T / 2, a: 0, ph: e.ph || 0 }; W.decks.push(d); if (e.barrel) W.rolls.push({ kind: 'barrel', d, s: 0, v: 0, w: 15, h: 15, x: x - 7, y: y - 15, rot: 0, st: 'roll', t: 0 }); }
      else if (e.t === 'cargo') W.rolls.push({ kind: 'crate', x0: x, x1: e.x1 * T, v: 0, w: 18, h: 18, x: (x + e.x1 * T) / 2 - 9, y: y - 18, rot: 0, st: 'slide', t: 0 });
      else if (e.t === 'chest') W.chests.push({ x, y: y + 1, w: 18, h: 15, c: e.c, id: e.id, open: 0, t: Math.floor(rnd(0, 99)) });
      else if (e.t === 'lamp') W.lamps.push({ x, y, L: e.L || 20 });
      else if (['mast', 'hull'].includes(e.t)) W.props.push({ k: e.t, x, y, x1: (e.x1 || 0) * T, y1: (e.y1 || 0) * T });
      else return false; return true;
    },
    /** 이어서 하기: 지나온 자리의 열쇠 상자는 빈 채로 */
    skip(px) { for (const c of W.chests) if (c.c === 'key' && c.x < px) c.open = 99; },
    /** 갑판에 내려앉기 (주인공) */
    land(o, pb, drop) {
      const was = o.deck; o.deck = null; if (o.on || o.vy < 0 || drop) return;
      for (const d of W.decks) { const x = cx(o); if (x < d.x - d.L || x > d.x + d.L) continue; const y = deckY(d, x), f = o.y + o.h; if (pb <= y + 6 && f >= y - (was === d ? 7 : 0)) { o.y = y - o.h; o.vy = 0; o.on = true; o.ground = 2; o.deck = d; return; } }
    },
    update() {
      const p = P(), t = ++W.propT; if (!W.decks.length && !W.rolls.length && !W.chests.length && !W.area.rock) return;
      for (const d of W.decks) {   // 선 쪽이 내려간다. 비면 파도에 맞춰 살살 흔들린다
        const on = p.deck === d && p.on, ta = on ? clamp((cx(p) - d.x) / d.L, -1, 1) * .32 : Math.sin(t * .02 + d.ph) * .13; d.a += (ta - d.a) * (on ? .045 : .03);
        if (on && p.state !== 'guard') { const v = p.vx; p.vx = Math.sin(d.a) * 1.7; moveX(W.map, p); p.vx = v; }
      }
      if (W.area.rock) {   // 배 전체가 기우뚱: 물도 짐도 낮은 쪽으로 쏠린다
        W.rockA = Math.sin(t * .0125) * .24; if (p.swim) p.vx = clamp(p.vx + Math.sin(W.rockA) * .1, -3.4, 3.4); if (t % 251 === 60) sfx.slide();
      }
      for (const r of W.rolls) {
        r.t++;
        if (r.st === 'gone') { if (r.t > 200 && Math.abs(r.d.x - cx(p)) > 50) { Object.assign(r, { st: 'drop', s: 0, v: 0, vy: 0, x: r.d.x - 7, y: r.d.y - 90 }); } continue; }
        if (r.st === 'drop') { r.vy += .3; r.y += r.vy; if (r.y + r.h >= r.d.y) { r.st = 'roll'; r.t = 0; sfx.stone(); FX.dust(cx(r), r.y + r.h, 4); } }
        else if (r.st === 'roll') { r.v = (r.v + Math.sin(r.d.a) * .13) * .994; r.s += r.v; r.rot += r.v / 7.5; r.x = r.d.x + r.s - 7.5; r.y = deckY(r.d, r.d.x + r.s) - r.h; if (Math.abs(r.s) > r.d.L) { r.st = 'fall'; r.vy = 0; r.t = 0; } }
        else if (r.st === 'fall') { const wet = r.y + 8 > W.sea; r.vy = wet ? r.vy * .9 - .02 : r.vy + .3; r.y += r.vy; r.x += r.v * (wet ? .3 : 1); r.rot += r.v / 9; if (wet && !r.wet) { r.wet = true; sfx.splash && sfx.splash(); } if (r.t > 90) { r.st = 'gone'; r.t = 0; r.wet = false; } }
        else if (r.st === 'slide') { r.v = clamp((r.v + Math.sin(W.rockA) * .09) * .985, -3, 3); r.x += r.v; if (r.x < r.x0 || r.x + r.w > r.x1) { r.x = clamp(r.x, r.x0, r.x1 - r.w); if (Math.abs(r.v) > 1) { if (Math.abs(cx(r) - cx(p)) < 200) { sfx.stone(); Cam.shake(1, 5); } } r.v *= -.25; } }
        const sp = Math.abs(r.v) > .7 || r.st === 'drop' && r.vy > 1;
        if (overlap(p, r) && r.st !== 'fall') { if (sp) hurtPlayer(8, cx(r)); else if (r.st === 'slide') p.x += Math.sign(cx(p) - cx(r)) * 1.2; }
        for (const s of W.shots) if (s.dmg > 0 && s.life > 0 && !s.hits.has(r) && overlap(s, r)) { s.hits.add(r); r.st = r.d ? 'gone' : 'broken'; r.t = 0; FX.burst(cx(r), cy(r), '#b07a44', 12, 2.2); sfx.break(); if (bitCount() < 6) W.items.push(item('bit', cx(r) - 5, r.y, { vy: -2.5 })); if (!s.pierce) s.life = 0; break; }
      }
      W.rolls = W.rolls.filter(r => r.st !== 'broken');
      for (const c of W.chests) {
        c.t++; if (c.open) { if (c.open < 99) c.open++; continue; }
        if (c.c === 'mimic') {   // 가까이 가면 이를 딱딱거리다가 튀어나온다
          const near = Math.hypot(cx(p) - cx(c), cy(p) - cy(c)); if (c.wake) { if (--c.wake === 0) { c.gone = true; spawnEnemy('mimic', c.x, c.y + c.h); FX.burst(cx(c), cy(c), '#c8a0ff', 12, 2.2); sfx.puff(); Cam.shake(1.5, 6); } } else if (near < 62) { c.wake = 34; sfx.guard(); }
          continue;
        }
        if (overlap(p, c) || W.shots.some(s => s.dmg > 0 && overlap(s, c))) {
          c.open = 1; sfx.fanfare(); FX.stars(cx(c), c.y, 8, '#ffe066'); let k = c.c, ex = { phys: true, vy: -2.6 };
          if (k === 'crystal' && (W.crystals.has(c.id) || C.gotCrystal(c.id))) k = 'food';
          if (k === 'bits') for (let i = 0; i < 3; i++) W.items.push(item('bit', cx(c) - 5, c.y - 10, { vx: (i - 1) * 1.2, vy: -3 }));
          else if (ABILITY[k]) W.items.push(item('abStar', cx(c) - 6, c.y - 12, { content: k, vy: -2.6, life: 900 }));
          else W.items.push(item(k, cx(c) - 6, c.y - 12, { ...ex, id: c.id }));
        }
      }
      W.chests = W.chests.filter(c => !c.gone);
    },
    /** 땅보다 뒤: 배 안쪽 판자벽 · 돛대 */
    drawBack(g, x, y, w, h, t) {
      for (const q of W.props) {
        if (q.k === 'hull') {
          const a = Math.max(q.x, x - 8), b = Math.min(q.x1, x + w + 8), y0 = Math.max(q.y, y - 8), y1 = Math.min(q.y1, y + h + 8); if (a >= b || y0 >= y1) continue;
          g.fillStyle = '#5a3a2c'; g.fillRect(a, y0, b - a, y1 - y0); g.save(); g.beginPath(); g.rect(a, y0, b - a, y1 - y0); g.clip();
          for (let Y = Math.floor(y0 / 11) * 11; Y < y1; Y += 11) { g.fillStyle = (Y / 11) % 2 ? 'rgba(255,200,140,.07)' : 'rgba(20,8,10,.1)'; g.fillRect(a, Y, b - a, 11); g.fillStyle = 'rgba(24,10,10,.55)'; g.fillRect(a, Y, b - a, .9); const off = (Y / 11 % 3) * 26; for (let X = Math.floor(a / 78) * 78 + off - 78; X < b; X += 78) g.fillRect(X, Y, .9, 11); }
          for (let X = Math.floor(a / 112) * 112 + 40; X < b + 20; X += 112) for (let Y = q.y + 62; Y < q.y1 - 30; Y += 104) {   // 둥근 창
            const G = g.createRadialGradient(X - 4, Y - 5, 2, X, Y, 15); G.addColorStop(0, '#a8f0ff'); G.addColorStop(1, '#2a86b8'); g.fillStyle = G; g.beginPath(); g.arc(X, Y, 14, 0, TAU); g.fill(); g.strokeStyle = '#2a140c'; g.lineWidth = 5.6; g.stroke(); g.strokeStyle = '#d8a23c'; g.lineWidth = 3.6; g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(X - 13, Y); g.lineTo(X + 13, Y); g.moveTo(X, Y - 13); g.lineTo(X, Y + 13); g.stroke(); }
          g.restore();
        } else if (q.k === 'mast' && q.x > x - 90 && q.x < x + w + 90) {
          const X = q.x, sw = Math.sin(t * .02) * 3; g.fillStyle = '#3a1e10'; g.fillRect(X - 6, q.y, 12, q.y1 - q.y); g.fillStyle = '#94602e'; g.fillRect(X - 5, q.y, 10, q.y1 - q.y); g.fillStyle = '#c08a4c'; g.fillRect(X - 3.6, q.y, 2.4, q.y1 - q.y);
          for (const [dy, s] of [[26, 1], [74, .8]]) { const Y = q.y + dy; g.fillStyle = '#f2e6c8'; g.strokeStyle = '#7a5a3a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X - 56 * s, Y); g.quadraticCurveTo(X - 40 * s + sw, Y + 22 * s, X - 52 * s, Y + 42 * s); g.lineTo(X - 34 * s, Y + 34 * s); g.lineTo(X - 20 * s, Y + 45 * s); g.lineTo(X - 2, Y + 36 * s); g.lineTo(X + 16 * s, Y + 46 * s); g.lineTo(X + 32 * s, Y + 33 * s); g.lineTo(X + 52 * s, Y + 42 * s); g.quadraticCurveTo(X + 62 * s + sw, Y + 20 * s, X + 56 * s, Y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(200,70,60,.8)'; for (const d of [-34, 0, 34]) g.fillRect(X + d * s - 5, Y + 1, 10, 30 * s); g.fillStyle = '#5a341a'; g.beginPath(); g.roundRect(X - 62 * s, Y - 3, 124 * s, 5, 2); g.fill(); }
          g.fillStyle = '#ffcc33'; g.beginPath(); g.arc(X, q.y, 6, 0, TAU); g.fill(); g.fillStyle = '#e8404a'; g.beginPath(); g.moveTo(X, q.y - 26); g.quadraticCurveTo(X + 14, q.y - 28 + sw, X + 28, q.y - 19 + sw); g.quadraticCurveTo(X + 14, q.y - 15 + sw, X, q.y - 11); g.fill(); g.fillStyle = '#94602e'; g.fillRect(X - 1, q.y - 28, 2, 26);
        }
      }
    },
    /** 땅보다 앞: 갑판 · 통 · 상자 · 등불 */
    draw(g, x, w, t) {
      const vis = (a, m = 60) => a > x - m && a < x + w + m;
      for (const q of W.lamps) if (vis(q.x)) {
        const a = -(W.area.rock ? W.rockA * 2.4 : Math.sin(t * .02 + q.x) * .12); g.save(); g.translate(q.x, q.y); g.rotate(a); g.strokeStyle = '#2a140c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, q.L); g.stroke();
        const G = g.createRadialGradient(0, q.L + 7, 2, 0, q.L + 7, 44); G.addColorStop(0, 'rgba(255,226,130,.6)'); G.addColorStop(1, 'rgba(255,226,130,0)'); g.fillStyle = G; g.fillRect(-44, q.L - 37, 88, 88); g.fillStyle = '#d8a23c'; g.strokeStyle = '#3a1e10'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, q.L + 2); g.lineTo(0, q.L - 3); g.lineTo(6, q.L + 2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff2a8'; g.beginPath(); g.roundRect(-5, q.L + 2, 10, 11, 2); g.fill(); g.stroke(); g.fillStyle = '#d8a23c'; g.fillRect(-6, q.L + 12, 12, 2.6); g.restore();
      }
      for (const d of W.decks) if (vis(d.x, d.L + 30)) {
        g.fillStyle = '#3a1e10'; g.beginPath(); g.moveTo(d.x - 5, d.y + 4); g.lineTo(d.x + 5, d.y + 4); g.lineTo(d.x + 9, d.y + 190); g.lineTo(d.x - 9, d.y + 190); g.fill(); g.fillStyle = '#7a4a26'; g.beginPath(); g.moveTo(d.x - 3.6, d.y + 4); g.lineTo(d.x + 3.6, d.y + 4); g.lineTo(d.x + 7, d.y + 190); g.lineTo(d.x - 7, d.y + 190); g.fill();
        g.save(); g.translate(d.x, d.y); g.rotate(d.a); const L = d.L / Math.cos(d.a); g.fillStyle = '#b87a42'; g.strokeStyle = '#3e2010'; g.lineWidth = 1.3; g.beginPath(); g.roundRect(-L, 0, L * 2, 9, 2.5); g.fill(); g.stroke(); g.fillStyle = '#eebf84'; g.fillRect(-L + 1.5, .7, L * 2 - 3, 2.2); g.fillStyle = 'rgba(62,32,16,.65)'; for (let i = -L + 17; i < L - 4; i += 17) g.fillRect(i, .6, 1, 8); g.fillStyle = '#ffcc33'; for (const s of [-1, 1]) g.fillRect(s * L - (s > 0 ? 5 : 0), 0, 5, 9);
        g.restore(); g.fillStyle = '#ffcc33'; g.strokeStyle = '#7a4a08'; g.lineWidth = 1; g.beginPath(); g.arc(d.x, d.y + 5, 4.4, 0, TAU); g.fill(); g.stroke();
      }
      for (const r of W.rolls) if (r.st !== 'gone' && vis(r.x)) {
        g.save(); g.translate(cx(r), cy(r)); if (r.st === 'fall') g.globalAlpha *= Math.min(1, (90 - r.t) / 25);
        if (r.kind === 'barrel') { g.rotate(r.rot); g.fillStyle = '#b8743c'; g.strokeStyle = '#3e2010'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 7.6, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#c8ccd8'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 5.8, 0, TAU); g.stroke(); g.fillStyle = '#e0a868'; g.beginPath(); g.arc(0, 0, 4.6, 0, TAU); g.fill(); g.strokeStyle = '#7a4a22'; g.lineWidth = .9; g.beginPath(); for (const a of [-2, 1.4]) { g.moveTo(a, -4); g.lineTo(a, 4); } g.stroke(); }
        else { g.fillStyle = '#c08a4c'; g.strokeStyle = '#3e2010'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(-9, -9, 18, 18, 2); g.fill(); g.stroke(); g.strokeStyle = '#7a4a22'; g.lineWidth = 2.4; g.strokeRect(-7, -7, 14, 14); g.beginPath(); g.moveTo(-6, 6); g.lineTo(6, -6); g.stroke(); g.fillStyle = '#ffe0a8'; for (const [a, b] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) { g.beginPath(); g.arc(a, b, 1, 0, TAU); g.fill(); } }
        g.restore();
      }
      for (const c of W.chests) if (vis(c.x)) chest(g, cx(c), c.y + c.h, c.open, c.c === 'mimic', c.wake || 0, c.t);
    }
  };
}
/** 보물상자. (x, 바닥 y) */
export function chest(g, x, y, open, mimic, wake, t) {
  if (newBG()) {   // 새 그림: 보물 상자와 입 벌린 상자 괴물
    const X = x + (wake ? Math.sin(t * 2) * 1.4 : 0); if (!wake) { const G = g.createRadialGradient(X, y - 8, 2, X, y - 8, 22); G.addColorStop(0, `rgba(255,224,102,${open ? .8 : .34 + .1 * Math.sin(t * .08)})`); G.addColorStop(1, 'rgba(255,224,102,0)'); g.fillStyle = G; g.fillRect(X - 22, y - 30, 44, 44); }
    if (wake) art(g, 'mimicbox.i34', X, y, { foot: true, i: (t >> 2) % 6 }); else art(g, 'treasurechest.i30', X, y, { foot: true, i: open ? 5 : mimic && t % 170 < 14 ? 4 : 0 }); if (open) for (let i = 0; i < 5; i++) { const u = (t * .03 + i * .2) % 1; g.fillStyle = `rgba(255,236,140,${1 - u})`; g.fillRect(X - 8 + i * 4, y - 12 - u * 16, 1.5, 1.5); } return;
  }
  g.save(); g.translate(x + (wake ? Math.sin(t * 2) * 1.4 : 0), y); const lift = open ? Math.min(1, open / 10) : wake ? .3 + .25 * Math.sin(t * .9) : mimic && t % 170 < 14 ? .16 : 0;
  if (!open && !mimic || !open && !wake) { const G = g.createRadialGradient(0, -8, 2, 0, -8, 20); G.addColorStop(0, `rgba(255,224,102,${.28 + .1 * Math.sin(t * .08)})`); G.addColorStop(1, 'rgba(255,224,102,0)'); g.fillStyle = G; g.fillRect(-20, -28, 40, 40); }
  g.strokeStyle = '#3e2010'; g.lineWidth = 1.2; g.fillStyle = wake || mimic && lift ? '#3a1030' : '#2a140c'; if (lift) { g.beginPath(); g.rect(-8.4, -12 - lift * 5, 16.8, 6 + lift * 5); g.fill(); }
  if (open) { g.fillStyle = '#ffd84a'; for (const [a, b, r] of [[-5, -9, 2.6], [0, -10, 3], [5, -9, 2.6]]) { g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill(); } }
  g.fillStyle = '#b8743c'; g.beginPath(); g.roundRect(-9, -9, 18, 9, 1.6); g.fill(); g.stroke(); g.fillStyle = '#ffcc33'; for (const a of [-7.6, 4.8]) g.fillRect(a, -9, 2.8, 9); g.fillStyle = '#e0a868'; g.fillRect(-4, -7.6, 8, 1.2);
  g.save(); g.translate(0, -9 - lift * 5); if (open) g.translate(0, -1); g.rotate(open ? -.12 * lift : lift * -.1); g.fillStyle = '#d08a4a'; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-9, -7, 0, -7); g.quadraticCurveTo(9, -7, 9, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffcc33'; g.fillRect(-7.6, -5, 2.8, 5); g.fillRect(4.8, -5, 2.8, 5); g.strokeRect(-9, -.6, 18, .4); g.restore();
  if (wake || mimic && lift) { g.fillStyle = '#ffffff'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 2.5 - 1.1, -9); g.lineTo(i * 2.5, -11.6); g.lineTo(i * 2.5 + 1.1, -9); g.fill(); } g.fillStyle = '#ff5a6a'; for (const a of [-3.4, 3.4]) { g.beginPath(); g.arc(a, -12.4 - lift * 3, 1.5, 0, TAU); g.fill(); } }
  else if (!open) { g.fillStyle = '#ffe066'; g.strokeStyle = '#7a4a08'; g.lineWidth = .8; g.beginPath(); g.roundRect(-2.6, -10.6, 5.2, 5.4, 1.2); g.fill(); g.stroke(); g.fillStyle = '#3a1e08'; g.beginPath(); g.arc(0, -8.4, .9, 0, TAU); g.fill(); g.fillRect(-.4, -8.4, .8, 2); }
  g.restore();
}

/* ---------- 배에 쓰는 구역 조각. 갑판 윗면 = 10번째 줄, 물 = 12번째 줄 ---------- */
const DK = 10, FL = 21, hull = (x, y, x1, y1) => ({ t: 'hull', x, y, x1, y1 }), box = (x, y, c, id) => ({ t: 'chest', x, y, c, ...(id !== undefined ? { id } : {}) }), lamp = (x, y, L) => ({ t: 'lamp', x, y, L });
const bow = () => ({ w: 12, p: [['rect', 0, DK, 12, FL, '#'], ['rect', 0, 8, 2, DK, '#']], e: [] });
/** 기울어지는 갑판들. pits = [통?, 바닥 상자, 적…] */
const decks = pits => ({ w: pits.length * 13 + 4, p: [...pits.map((_, i) => ['rect', i * 13, DK, i * 13 + 4, FL, '#']), ['rect', pits.length * 13, DK, pits.length * 13 + 4, FL, '#']],
  e: pits.flatMap(([b, c, ...ens], i) => [{ t: 'deck', x: i * 13 + 8.5, y: DK, w: 8, barrel: b, ph: i * 2 }, ...(c ? [box(i * 13 + 5, 20, ...[].concat(c))] : []), ...ens.map(([k, dy]) => en(k, i * 13 + 9, dy))]) });
const mast = (...c) => ({ w: 24, p: [['rect', 0, DK, 24, FL, '#'], ['rect', 2, 7, 8, 8, '='], ['rect', 15, 4, 21, 5, '='], ['rect', 4, 1, 10, 2, '=']], e: [{ t: 'mast', x: 12, y: -1, y1: DK }, en('barrelCrab', 16, 9), box(18, 3, 'bits'), box(6, 0, ...c)] });
const hold = (c1, c2, ens) => ({ w: 36, p: [['rect', 0, DK, 36, FL, '#'], ['rect', 11, 0, 25, DK, '#'], ['rect', 4, DK, 8, 20, '.'], ['rect', 4, 16, 30, 20, '.'], ['rect', 12, 12, 24, 16, '.'], ['rect', 28, DK, 32, 20, '.'], ['rect', 16, 14, 20, 15, '=']], e: [hull(4, 12, 32, 20), lamp(14, 12, 14), lamp(22, 12, 14), box(17.4, 13, ...[].concat(c1)), box(5, 19, ...[].concat(c2)), ...ens.map(q => en(...q))] });
/** 열쇠가 든 상자 셋을 찾는 창고 */
const store = (ens, extra = []) => { const v = Q.vault(ens); return { ...v, e: [hull(3, 3, 43, 20), ...v.e.filter(e => e.t !== 'key'), box(15, 19, 'key'), box(13, 6, 'key'), box(26, 19, 'key'), ...extra, lamp(16, 3, 14), lamp(27, 10, 12)] }; };
const inside = s => ({ ...s, e: [hull(0, 0, s.w, FL), ...s.e] });
const roof = segs => segs.map(s => { const q = inside(s); return { ...q, p: [['rect', 0, 0, s.w, 3, '#'], ...q.p], e: [...q.e, ...(s.w > 14 ? [lamp(s.w / 2, 3, 22)] : [])] }; });
const cargo = (w, slides, ens = [], ex = []) => ({ w, p: slides.flatMap(([a, b], i) => i ? [['rect', a - 2, 17, a, FL, '#']] : []), e: [...slides.map(([a, b]) => ({ t: 'cargo', x: a, x1: b, y: FL })), ...ens.map(q => en(...q)), ...ex] });
const { open, slalom, cave, battle, plug, secret, flow, end } = Q;

export const STAGE22 = {
  '2-2': { id: '2-2', name: '가라앉은 보물선', crystals: 5, areas: {
    main: composeSea('wreck', 'sea', '기우뚱 갑판', [
      bow(), decks([[0, 'food'], [1, 'bits', ['boneFish', 17]], [1, 'mimic', ['blubFish', 16]]]), mast('crystal', 0), hold(['crystal', 1], 'food', [['barrelCrab', 14, 19], ['boneFish', 24, 17], ['bubbleShrimp', 26, 18]]),
      battle(['boneFish', 'boneFish'], ['barrelCrab', 'bubbleShrimp', 'barrelCrab'], ['puffer', 'boneFish', 'puffer']), plug(14, [['bubbleShrimp', 11, 16]]), decks([[1, 'food', ['jelly', 16]], [1, 'bubble', ['boneFish', 15], ['urchin', 20]]]),
      store(['barrelCrab', 'boneFish', 'urchin', 'bubbleShrimp']), decks([[1, 'bits', ['sawFish', 16]], [1, 'mimic', ['boneFish', 17]]]), end('a2', ['bubble', 'hammer', 'cutter'])
    ], { sea: 12, start: [4, 8] }),
    a2: composeSea('wreck', 'sea', '흔들리는 배 속', roof([
      cargo(30, [[3, 14], [16, 29]], [['boneFish', 10, 10], ['bubbleShrimp', 20, 9]], [box(24, 20, 'food')]), slalom([12, 5, 13], [['barrelCrab', 10, 20], ['boneFish', 19, 11]]),
      cargo(38, [[3, 13], [15, 25], [27, 37]], [['urchin', 14, 16], ['jelly', 20, 10], ['boneFish', 30, 8]]), battle(['barrelCrab', 'barrelCrab'], ['bubbleShrimp', 'boneFish', 'bubbleShrimp'], ['*boneFish', 'jelly']),
      cave(38, [[2, 5, 10, 9], [6, 5, 10, 19], [6, 15, 24, 19], [20, 6, 24, 19], [20, 6, 36, 10], [12, 9, 17, 13], [15, 13, 17, 15]], [['boneFish', 14, 17], ['urchin', 22, 18], ['puffer', 28, 8]], [box(12.4, 12, 'crystal', 2), box(23, 18, 'food'), { t: 'cargo', x: 10, x1: 20, y: 19 }]),
      store(['jelly', 'barrelCrab', 'boneFish', 'puffer']), cargo(28, [[3, 14], [16, 27]], [['sawFish', 14, 10], ['bubbleShrimp', 22, 12]]), slalom([5, 13, 7], [['puffer', 10, 11], ['boneFish', 19, 12]]), end('a3', [])
    ]), { sea: -4, start: [2, 12], rock: true }),
    a3: composeSea('wreck', 'sea', '선장의 보물 창고', roof([
      cargo(32, [[4, 16], [18, 31]], [['boneFish', 12, 9], ['mimic', 24, 20]], [box(8, 20, 'bits'), box(28, 20, 'mimic')]), flow(26, -1, 9, [['boneFish', 14, 11]]),
      cave(40, [[2, 9, 12, 13], [8, 9, 12, 19], [8, 15, 32, 19], [28, 5, 32, 19], [28, 5, 38, 9], [16, 7, 24, 12], [19, 12, 21, 15, 'H']], [['barrelCrab', 16, 18], ['barrelCrab', 24, 18], ['puffer', 30, 12]], [box(17, 11, 'crystal', 3), box(21, 11, 'mimic'), box(12, 18, 'mimic'), box(26, 18, 'food'), box(30, 18, 'bits')]),
      battle(['mimic', 'mimic'], ['sawFish', 'boneFish', 'sawFish'], ['*barrelCrab', 'bubbleShrimp']), store(['puffer', 'sawFish', 'jelly', 'mimic', 'boneFish'], [box(9, 19, 'mimic'), box(32, 19, 'mimic')]), slalom([13, 5, 13, 6], [['barrelCrab', 10, 20], ['bubbleShrimp', 18, 11], ['sawFish', 28, 12]], 4),
      cargo(30, [[3, 15], [17, 29]], [['jelly', 14, 10], ['puffer', 20, 9]], [box(12, 20, 'crystal', 4)]), battle(['boneFish', 'sawFish'], ['barrelCrab', 'puffer', 'barrelCrab'], ['*mimic']), end('boss', ['bubble', 'sword', 'hammer', 'spark', 'bomb'], '보물을 지키는 유령 게가 있어요')
    ]), { sea: -4, start: [2, 12], rock: true }),
    boss: arena('wreck', 'crab', 19, 11, { rows: 11, e: [hull(1, 0, 27, 11), lamp(6, 0, 26), lamp(22, 0, 26)] })
  } }
};
