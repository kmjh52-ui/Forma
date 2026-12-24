// 재미 장치: 코인 길 · 연속으로 쓰러뜨리기(볼링) · 피버 · 스테이지 별 세 개
//   코인 길은 스테이지의 길(way)이나, 길이 없으면 들머리에서 문까지 가장 넓은 길을 찾아 그 위에 놓는다
import { art } from './scene.js';
import { makeThrill } from './thrill.js';
const OPEN = v => v === 0 || v === 2 || v === 9, HS = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const FEVER = 100, COMBO_T = 170;
const WORD = [[12, '최고예요!'], [8, '굉장해요!'], [5, '멋져요!'], [3, '좋아요!']];

export function makeFun(C) {
  const { W, T, FX, sfx, cx, cy, solidT, buildMap, STAGES, ENEMY, toast, Sound } = C, memo = new Map();
  let coins = [], loose = [], gotN = 0, pop = 0, coinT = 0, coinK = 0, cmbA = 0, full = 0;
  const blank = () => ({ got: {}, combo: 0, fell: 0 });
  W.tl = blank(); W.fever = 0; W.cmb = 0; W.cmbT = 0;

  /** 들머리에서 문까지의 길 (넓은 쪽을 좋아한다) */
  function route(m, a) {
    const w = m.w, h = m.h, d = a.ents.find(e => e.t === 'door'); if (!d) return [];
    const open = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m.get(x, y) !== 1 && m.get(x, y) !== 3;
    const cost = new Float32Array(w * h).fill(1e9), from = new Int32Array(w * h).fill(-1), Q = [...Array(40)].map(() => []);
    const near = (x, y) => { let n = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!open(x + i, y + j)) n++; return n + (solidT(m.get(x, y)) ? 8 : 0); };
    let s = Math.floor(a.spawn[1]) * w + Math.floor(a.spawn[0]); cost[s] = 0; Q[0].push(s); let left = 1;
    for (let c = 0; left > 0 && c < 9000; c++) { const L = Q[c % 40]; while (L.length) { const i = L.pop(); left--; if (cost[i] !== c) continue; const x = i % w, y = (i - x) / w;
      for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + p, Y = y + q; if (!open(X, Y)) continue; const k = Y * w + X, n = c + 2 + near(X, Y) * 2; if (n < cost[k]) { cost[k] = n; from[k] = i; Q[n % 40].push(k); left++; } } } }
    let e = Math.min(h - 1, Math.floor(d.y)) * w + Math.floor(d.x); for (let j = 0; j < 4 && cost[e] > 9e8 && e >= w; j++) e -= w;
    const out = []; for (; e >= 0 && cost[e] < 9e8; e = from[e]) out.push([e % w, (e - e % w) / w]); return out.reverse();
  }
  /** 구역의 코인 자리(칸)와 볼링 줄 */
  function plan(id, ar) {
    const key = id + ar; let R = memo.get(key); if (R) return R; const a = STAGES[id].areas[ar]; R = { coins: [], rows: [] }; memo.set(key, R); if (ar === 'boss' || a.arena) return R;
    const m = buildMap(a), sea = a.sea === undefined ? 1e9 : a.sea, solid = (x, y) => y < m.h && solidT(m.get(x, y)), stand = (x, y) => solid(x, y) || m.get(x, y) === 2, P = []; let br = true;
    const push = (x, y) => { P.push([x, y, br]); br = false; };
    if (Array.isArray(a.way)) { const ok = q => !q[2] || q[2] === 'sp';
      [a.spawn, ...a.way].forEach((q, i, L) => { const n = L[i + 1]; if (!n || !ok(q) || !(ok(n) || n[2] === 'door' || n[2] === 'fight')) { br = true; return; } const N = Math.max(1, Math.round(Math.abs(n[0] - q[0]))); for (let j = 0; j < N; j++) push(Math.round(q[0] + (n[0] - q[0]) * j / N), q[1] + (n[1] - q[1]) * j / N); });
    } else for (const q of route(m, a)) push(q[0], q[1]);
    // 땅 위로 맞추기
    const path = []; let cut = true;
    for (const [x, y0, b] of P) { if (b) cut = true; let y = Math.round(y0), n = 0, g = 0; while (n++ < 4 && solid(x, y)) y--; if (solid(x, y) || y < 1) { cut = true; continue; }
      if (y < sea && !solid(x, y - 1)) { let d = 0; while (d < (a.way ? 5 : 9) && !stand(x, y + d + 1) && y + d + 1 < m.h) d++; if (stand(x, y + d + 1)) { y += d; g = 1; } else if (a.way) y -= 1; else if (y + 3 < sea) { cut = true; continue; } }
      if (m.get(x, y) === 3) { y -= 3; g = 0; } if (y < 1 || !OPEN(m.get(x, y))) { cut = true; continue; }
      path.push([x, y, cut, g]); cut = false; }
    // 줄 · 언덕 · 물결 모양으로 다섯에서 일곱 개씩
    const seed = [...key].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7), taken = a.ents.filter(e => !['sign', 'battle', 'wind', 'belt', 'lava', 'flow'].includes(e.t)), far = (x, y) => !R.coins.some(q => Math.hypot(q[0] - x, q[1] - y) < .95) && !taken.some(e => e.t !== 'enemy' && Math.abs(e.x - x) < 1.2 && Math.abs(e.y - y) < 1.6);
    let i = 5, g = 0; while (i < path.length - 4) { const n = 5 + Math.floor(HS(seed + g) * 3), S = path.slice(i, i + n); if (S.length < 5) break; const c = S.findIndex((q, j) => j && q[2]); if (c > 0) { i += c; continue; }
      const kind = Math.floor(HS(seed + g * 3 + 1) * 3), flat = S.every(q => q[3] && q[1] === S[0][1]);
      S.forEach(([x, y, , gr], j) => { let up = !flat || kind === 0 ? 0 : kind === 1 ? Math.sin(j / (n - 1) * Math.PI) * 2.6 : j % 2 * 1.1, Y = y - up; while (up > 0 && !OPEN(m.get(x, Math.floor(Y)))) { up = Math.max(0, up - 1); Y = y - up; } if (far(x, Y)) R.coins.push([x, Y]); });
      g++; i += n + 6 + Math.floor(HS(seed + g * 7) * 4); }
    // 볼링 줄: 평평한 길에 서 있는 적 뒤로 같은 적을 나란히 세운다
    const N = id[0] === '1' ? 2 : 3; let last = -99;
    for (const e of a.ents.filter(e => e.t === 'enemy' && !e.c && ENEMY[e.k] && ENEMY[e.k].ai === 'walk' && !ENEMY[e.k].big).sort((p, q) => p.x - q.x)) { const x = Math.floor(e.x), y = Math.floor(e.y), x1 = x + Math.ceil(N * 1.6) + 1; if (x < 12 || x - last < 36 || y >= sea) continue; let ok = true;
      for (let i = x; i <= x1 && ok; i++) ok = solid(i, y + 1) && !solid(i, y) && !solid(i, y - 1) && m.get(i, y) !== 3;
      if (!ok || a.ents.some(q => q !== e && !['sign', 'wind', 'food'].includes(q.t) && (q.x1 ? q.x1 > x - 2 && q.x < x1 + 2 : q.x > x - 3 && q.x < x1 + 2))) continue;
      last = x; R.rows.push({ k: e.k, x: e.x + 1.6, y: e.y, n: N }); }
    return R;
  }
  const total = id => Object.keys(STAGES[id].areas).reduce((n, ar) => n + plan(id, ar).coins.length, 0), have = () => Object.values(W.tl.got).reduce((n, s) => n + s.size, 0);
  const F = {
    plan, total, have, get coins() { return coins; }, get loose() { return loose; }, get on() { return C.P() && C.P().candy > 0; },
    reset(q) { W.tl = blank(); W.fever = 0; W.cmb = W.cmbT = 0; if (q) { for (const k in q.got || {}) W.tl.got[k] = new Set(q.got[k]); W.tl.combo = q.combo || 0; W.tl.fell = q.fell || 0; W.fever = q.fever || 0; } },
    pack: () => ({ got: Object.fromEntries(Object.entries(W.tl.got).map(([k, s]) => [k, [...s]])), combo: W.tl.combo, fell: W.tl.fell, fever: Math.floor(W.fever) }),
    load(id, ar, cp) { const R = W.rush ? { coins: [], rows: [] } : plan(id, ar), g = W.tl.got[ar] || (W.tl.got[ar] = new Set()); loose = []; W.cmb = W.cmbT = 0; F.boss.reset(); coins = R.coins.map(([x, y], i) => ({ i, x: x * T + T / 2, y: y * T + T / 2 - 1, w: 0, h: 0, f: 0 })).filter(c => !g.has(c.i));
      for (const r of R.rows) if (r.x > cp + 6 || !cp) for (let i = 0; i < r.n; i++) { C.spawnEnemy(r.k, (r.x + i * 1.6) * T, (r.y + 1) * T); W.enemies[W.enemies.length - 1].t = 20; } },
    bump() { cmbA = 12; },
    burst(x, y, c) { for (let i = 0; i < c && loose.length < 50; i++) { const a = -Math.PI / 2 + (i - (c - 1) / 2) * .42; loose.push({ x, y, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 3, t: 0 }); } },
    gain(n) { if (W.boss || W.rush || F.on) return; W.fever = Math.min(FEVER, W.fever + n); if (W.fever >= FEVER) { W.fever = 0; full = 1; const P = C.P(); P.candy = 480; sfx.transform(); C.Cam.shake(3, 12); FX.stars(cx(P), cy(P), 14, '#ffe066'); toast('피버! 부딪히기만 해도 적이 날아가요', 2200); } },
    pick(c) { const P = C.P(); coinK = coinT > 0 ? Math.min(14, coinK + 1) : 0; coinT = 34; sfx.coin(coinK); pop = 6; FX.add({ x: c.x, y: c.y, life: 8, max: 8, k: 'ring', r: 7, c: '#ffe89a' }); F.gain(1); if (P.hp < P.maxHp && ++gotN % 10 === 0) { P.hp = Math.min(P.maxHp, P.hp + 3); } },
    /** 적을 쓰러뜨렸다 */
    ko(e, bowl) { const P = C.P(); if (!P) return; W.cmb = W.cmbT > 0 ? W.cmb + 1 : 1; W.cmbT = COMBO_T; cmbA = 12; W.tl.combo = Math.max(W.tl.combo, W.cmb); const n = W.cmb;
      if (n >= 2) sfx.combo(n); if (bowl) FX.text(cx(e), e.y - 12, '볼링!', '#8ff0ff'); const w = WORD.find(q => q[0] === n); if (w) FX.text(cx(P), P.y - 18, w[1], '#ff9ad0');
      F.gain(4 + Math.min(6, n)); F.burst(cx(e), cy(e), Math.min(8, 2 + Math.floor(n / 2))); },
    /** 날아가는 적이 다른 적을 맞힌다 */
    bowl(k) { if (k.kt > 22) return; for (const e of W.enemies) if (!e.dead && !(e.trap > 0) && k.hitE !== e && k.x < e.x + e.w + 3 && k.x + k.w > e.x - 3 && k.y < e.y + e.h + 4 && k.y + k.h > e.y - 4) { k.hitE = e; W.bowling = true; C.damageEnemy(e, e.big ? 16 : 40, Math.sign(k.kvx) || 1); W.bowling = false; k.kvy = -2.4; C.Loop.hitstop = Math.max(C.Loop.hitstop, 4); C.Cam.shake(2, 6); break; } },
    hurt() { W.cmb = W.cmbT = 0; F.boss.hurt(); },
    update() { const P = C.P(); if (!P) return; if (coinT > 0) coinT--; if (pop > 0) pop--; if (cmbA > 0) cmbA--; if (W.cmbT > 0 && --W.cmbT === 0) W.cmb = 0; Sound.rate(F.on ? 1.3 : F.boss.rate()); F.boss.update();
      const px = cx(P), py = cy(P), R = F.on ? 84 : 17, g = W.tl.got[W.areaName];
      if (full && !F.on) { full = 0; toast('피버 끝! 코인을 모아 또 해 봐요', 1500); }
      for (const c of coins) { const dx = px - c.x, dy = py - c.y; if (Math.abs(dx) > 100 && !c.f) continue; const d = Math.hypot(dx, dy); if (c.f || d < R) { c.f++; const v = Math.min(d, 3 + c.f * .5); c.x += dx / (d || 1) * v; c.y += dy / (d || 1) * v; if (d < 11) { c.dead = 1; g.add(c.i); F.pick(c); } } }
      if (coins.some(c => c.dead)) coins = coins.filter(c => !c.dead);
      for (const c of loose) { c.t++; if (c.t < 20) { c.x += c.vx; c.y += c.vy; c.vy += .16; c.vx *= .96; } else { const dx = px - c.x, dy = py - c.y, d = Math.hypot(dx, dy), v = Math.min(d, 2 + (c.t - 20) * .4); c.x += dx / (d || 1) * v; c.y += dy / (d || 1) * v; if (d < 11) { c.dead = 1; F.pick(c); } } }
      if (loose.length) loose = loose.filter(c => !c.dead);
    },
    draw(g, vis) { const f = C.Loop.frame; for (const c of coins) if (vis(c)) art(g, 'coin.i20', c.x, c.y + Math.sin(f * .08 + c.i) * 1, { i: ((f >> 3) + c.i) % 6 }); for (const c of loose) art(g, 'coin.i20', c.x, c.y, { i: (c.t >> 1) % 6 }); },
    /** 화면 위 막대: 코인 수와 피버 */
    hud(g, txt, rrect, y, vw) { const bs = !!W.boss; if (W.rush && !bs || bs && (W.boss.dead || W.boss.intro > 0)) return; const f = C.Loop.frame, on = F.on, rd = bs && W.fever >= 100, B = vw < 430 ? 52 : 78, k = on ? C.P().candy / (full ? 480 : 600) : W.fever / FEVER;
      g.fillStyle = 'rgba(10,22,34,.72)'; rrect(g, 6, y, B + 50, 17, 7); g.fill(); if (bs) txt('★', 16, y + 9, 11, '#ffd23a'); else art(g, 'coin.i20', 16, y + 8.5 - (pop > 3 ? 1.5 : 0), { free: true, soft: true, px: .54, i: 0 }); if (!bs) txt(String(have()), 24, y + 9, 9.5, '#ffe89a', 'left');
      g.fillStyle = 'rgba(0,0,0,.5)'; rrect(g, 50, y + 4.5, B, 8, 4); g.fill(); if (k > .02) { const q = g.createLinearGradient(50, 0, 50 + B, 0); if (on || rd) for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, `hsl(${(i * 60 + f * 8) % 360},95%,66%)`); else { q.addColorStop(0, '#ffd23a'); q.addColorStop(1, '#ff6ab0'); } g.fillStyle = q; rrect(g, 50, y + 4.5, Math.max(7, B * Math.min(1, k)), 8, 4); g.fill(); }
      txt(on ? '피버!' : bs ? rd ? f % 20 < 12 ? '쏴라!' : '필살기' : '필살기' : '피버', 50 + B / 2, y + 9, 7.5, '#ffffff');
    },
    /** 연속 기록: 큰 숫자와 남은 시간 */
    combo(g, txt, rrect, vw, y) { if (W.cmb < 2) return; const k = W.cmbT / COMBO_T, n = W.cmb, s = 1 + cmbA / 12 * .5, c = n >= 12 ? `hsl(${C.Loop.frame * 9 % 360},95%,72%)` : n >= 8 ? '#ff8ac8' : n >= 5 ? '#ffb03a' : '#ffe066'; txt(String(n), vw - 52, y, 24 * s, c, 'right'); txt('연속!', vw - 48, y + 3, 11, '#ffffff', 'left'); g.fillStyle = 'rgba(10,22,34,.6)'; rrect(g, vw - 78, y + 14, 58, 4, 2); g.fill(); g.fillStyle = c; rrect(g, vw - 78, y + 14, Math.max(3, 58 * k), 4, 2); g.fill(); },
    /** 스테이지 별: 코인 80% · 10번 연속 · 한 번도 안 쓰러지기 */
    stars(id) { const n = have(), t = total(id) || 1; return { n, t, coin: n >= t * .8, combo: W.tl.combo >= 10, safe: !W.tl.fell, mask: (n >= t * .8 ? 1 : 0) | (W.tl.combo >= 10 ? 2 : 0) | (W.tl.fell ? 0 : 4) }; },
  };
  F.boss = makeThrill(C, F);
  return F;
}
export const starText = m => [1, 2, 4].map(b => m & b ? '★' : '☆').sort().reverse().join('');
