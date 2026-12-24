// 보스전을 짜릿하게: 등장 장면 · 아슬아슬 피하기와 반격 · 썬글라스 빔(필살기) · 분노 · 마지막 한 방
const lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = Math.max(0, Math.min(1, k)), k * k * (3 - 2 * k)), TAU = Math.PI * 2;
export const ULT = { cut: 40, beam: 46, end: 104 };
export function makeThrill(C, FUN) {
  const { W, FX, sfx, cx, cy, Loop, Cam, toast, view, Input } = C; let dodgeCd = 0, counter = 0, lastHp = 1, ghost = 1, shake = 0, near = null, phase = 1, dz = 0, clean = true, say = null, warned = false;
  W.ult = null;
  const live = () => { const b = W.boss; return b && !b.dead && !(b.intro > 0) ? b : null; };
  const target = () => { const b = W.boss, w = W.twin; return b && b.duo && w && (b.down > 0 || b.h1 <= 0) ? w : b; };
  const canUlt = () => { const b = live(); if (!b || W.fever < 100 || b.under || b.in || b.fin || b.go) return false; if (b.duo) { const o = target(); return !(o.down > 0); } return true; };
  const shout = (s, c, n = 60, big = 26) => { say = { s, c, t: 0, n, big }; };
  const V = {
    get ready() { return !!live() && W.fever >= 100; }, canUlt,
    reset() { dodgeCd = counter = dz = shake = 0; ghost = lastHp = 1; near = null; phase = 1; clean = true; say = null; warned = false; W.ult = null; },
    gain(n) { if (!live() || W.ult) return; const f = W.fever; W.fever = Math.min(100, f + n); if (f < 100 && W.fever >= 100) { sfx.transform(); const P = C.P(); FX.stars(cx(P), cy(P), 12, '#ffe066'); shout('필살기 준비!', '#ffe066', 50, 20); } },
    /** 보스를 때렸다 (막힌 공격은 dmg 0) */
    hit(dmg) { if (W.ult) return; const b = W.boss; shake = 6; if (dmg > 0) { W.cmb = W.cmbT > 0 ? W.cmb + 1 : 1; W.cmbT = 130; FUN.bump(); V.gain(4 + Math.min(3, dmg * .15)); if (b && b.dizzy > 0) FUN.burst(cx(b), cy(b), 1); } else V.gain(1); },
    /** 아슬아슬하게 피한 바로 뒤의 한 방은 더 아프다 */
    counter(dmg) { if (counter <= 0 || W.ult) return dmg; counter = 0; const b = target(); FX.text(cx(b), b.y - 22, '반격!', '#8ff0ff'); sfx.combo(9); Loop.hitstop = Math.max(Loop.hitstop, 9); Cam.shake(4, 10); FX.stars(cx(b), cy(b), 10, '#8ff0ff'); return Math.round(dmg * 1.6); },
    hurt() { clean = false; near = null; counter = 0; V.gain(6); },
    dodge() { const P = C.P(); dodgeCd = 80; counter = 75; Loop.slowT = Math.max(Loop.slowT, 15); sfx.dodge(); V.gain(12); FX.text(cx(P), P.y - 14, '아슬아슬!', '#8ff0ff'); FX.add({ x: cx(P), y: cy(P), life: 14, max: 14, k: 'ring', r: 26, c: '#8ff0ff' }); FX.stars(cx(P), cy(P), 6, '#8ff0ff'); },
    die() { Loop.hitstop = Math.max(Loop.hitstop, 12); Loop.flash = .8; shout(clean ? '완벽한 승리!' : '격파!', clean ? '#8ff0ff' : '#ffcc33', 110, 34); if (clean) sfx.combo(14); },
    /** B를 누르면 필살기: 준비가 되어 있을 때만 */
    tryUlt() { const P = C.P(); if (!canUlt() || ['hurt', 'swallow', 'inhale'].includes(P.state) || P.mouth.length) return false; const b = target(); say = null; W.fever = 0; W.ult = { t: 0, o: b, dir: Math.sign(cx(b) - cx(P)) || 1 }; P.face = W.ult.dir; if (P.state !== 'normal') P.state = 'normal'; P.pBuf = 0; Loop.slowT = 0; Loop.hitstop = 0; sfx.charge(); return true; },
    ult() { const u = W.ult, b = W.boss, P = C.P(); u.t++; P.inv = 70; if (P.vy > 0) P.vy = 0; if (!b || b.dead) { W.ult = null; return; }
      if (u.t === ULT.cut) { sfx.beamBig(); Cam.shake(6, ULT.beam + 10); Loop.flash = .5; }
      const o = u.o, X = cx(o), Y = cy(o), n = u.t - ULT.cut;
      if (n > 4 && n < ULT.beam && n % 5 === 0) { const d = Math.max(1, Math.round(b.max * .012)); if (b.duo) { o.fl = 0; const r = b.duo(d, 9, o); if (r) b.hp = Math.max(1, r.hp); } else b.hp = Math.max(1, b.hp - d); o.flash = 6; sfx.hit(); W.cmb++; W.cmbT = 130; FUN.bump(); FX.text(X + (n % 3 - 1) * 14, o.y - 8 - n % 10, String(d), '#ffe066'); FX.burst(X, Y, n % 10 ? '#ffd23a' : '#ff8a3a', 8, 3); }
      if (n === ULT.beam) { sfx.boom(); Loop.flash = .7; Cam.shake(8, 22); FX.burst(X, Y, '#ffd23a', 26, 4.4); FX.burst(X, Y, '#ff6a3a', 18, 3.4); FX.add({ x: X, y: Y, life: 20, max: 20, k: 'ring', r: 70, c: '#ffffff' }); FUN.burst(X, Y, 8);
        const d = Math.round(b.max * .06), sv = {}; for (const k of ['shell', 'veil', 'steel', 'roots', 'guardF', 'guardT', 'onHit', 'cap']) { sv[k] = b[k]; b[k] = k === 'onHit' ? null : 0; } b.flash = 0; b.hitO = o; if (b.duo) { o.fl = 0; b.fl = 0; } C.hitBoss(d, 9); for (const k in sv) if (b[k] === 0 || b[k] === null) { if (sv[k] === undefined) delete b[k]; else b[k] = sv[k]; } b.flash = 10; }
      if (u.t >= ULT.end) { W.ult = null; P.inv = 60; } },
    update() { const P = C.P(), b = W.boss; if (say && ++say.t > say.n) say = null; if (!b || !P) return;
      if (shake > 0) shake--; if (dodgeCd > 0) dodgeCd--; if (counter > 0) { counter--; if (counter % 4 === 0) FX.add({ x: cx(P) + (Math.random() - .5) * 16, y: cy(P) + (Math.random() - .5) * 18, vx: 0, vy: -.5, life: 12, max: 12, k: 'star', r: 1.6, c: '#8ff0ff' }); }
      const k = Math.max(0, b.hp / b.max); if (k > lastHp + .02) ghost = k; lastHp = k; ghost = ghost > k ? Math.max(k, ghost - .004) : k;
      if (b.intro === 86) { sfx.boom(); Cam.shake(3, 40); } if (b.dead) return; if (b.intro > 0) return;
      if (b.phase === 2 && phase === 1) { shout('화났다!', '#ff5a5a', 60, 30); Loop.slowT = Math.max(Loop.slowT, 26); Cam.shake(6, 24); FX.add({ x: cx(b), y: cy(b), life: 22, max: 22, k: 'ring', r: 90, c: '#ff5a5a' }); FX.burst(cx(b), cy(b), '#ff5a5a', 22, 3.6); } phase = b.phase;
      if (!warned && k < .25 && !(b.fm < 3)) { warned = true; shout('조금만 더!', '#ff9ad0', 55, 22); sfx.combo(6); }
      if (b.dizzy > 0 && !dz) { FX.text(cx(b), b.y - 24, '지금이야!', '#ffe066'); sfx.combo(5); } dz = b.dizzy > 0;
      // 아슬아슬: 가까이 스쳐 지나간 공격
      if (dodgeCd > 0 || P.inv > 0 || P.candy > 0 || P.state === 'hurt' || P.state === 'guard' || P.god && !C.test()) { near = null; return; }
      const box = (o, m) => P.x - m < o.x + o.w && P.x + P.w + m > o.x && P.y - m < o.y + o.h && P.y + P.h + m > o.y, fast = b.fast || Math.abs(b.vx || 0) > 1.9 || b.air && Math.abs(b.vy || 0) > 2;
      if (near) { if (!box(near, 11)) { near = null; V.dodge(); } else if (near.life !== undefined && near.life <= 0) near = null; return; }
      for (const s of W.eshots) if (s.dmg > 0 && !(s.wait > 0) && s.life > 0 && Math.hypot(s.vx || 0, s.vy || 0) > .8 && box(s, 8)) { near = s; return; }
      if (fast && !b.under && !(b.dizzy > 0) && box(b, 7)) near = b;
    },
    rate() { const b = W.boss; return !b ? 1 : b.dead ? .7 : b.hp / b.max < .25 ? 1.32 : b.phase === 2 ? 1.16 : 1; },
    /** 화면을 보스 쪽으로 당긴다: [배율, 세상 x, 세상 y] */
    zoom() { const b = W.boss; if (!b) return null; if (b.intro > 0) { const t = 90 - b.intro, k = ease(t / 16) * (1 - ease((t - 58) / 26)); return k > .01 ? [1 + k * .4, cx(b), cy(b)] : null; } if (b.dead && b.deadT < 70) { const k = ease(b.deadT / 7) * (1 - ease((b.deadT - 44) / 24)); return k > .01 ? [1 + k * .5, cx(b), cy(b)] : null; } return null; },
    /** 필살기 그림. eye = 썬글라스의 화면 자리 */
    drawUlt(g, w, h, eye, to, S) { const u = W.ult, t = u.t, q = S * 2, R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(x / q) * q, Math.round(y / q) * q, Math.max(q, Math.round(a / q) * q), Math.max(q, Math.round(b / q) * q)); };
      g.save(); g.fillStyle = `rgba(14,8,40,${.62 * (t < ULT.cut + ULT.beam ? Math.min(1, t / 8) : Math.max(0, 1 - (t - ULT.cut - ULT.beam) / 14))})`; g.fillRect(0, 0, w, h);
      if (t < ULT.cut) { const k = ease(t / 7) * (1 - ease((t - ULT.cut + 5) / 5)), H = h * .36 * k, y = h * .5 - H / 2; g.save(); g.beginPath(); g.moveTo(0, y + h * .05); g.lineTo(w, y - h * .05); g.lineTo(w, y + H - h * .05); g.lineTo(0, y + H + h * .05); g.closePath(); g.save(); g.clip();
        const G = g.createLinearGradient(0, 0, w, 0); G.addColorStop(0, '#ff7a2a'); G.addColorStop(1, '#ffd23a'); g.fillStyle = G; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const Y = h * .28 + (i * 71 % 100) / 100 * h * .44, L = w * (.2 + (i * 37 % 10) / 20), X = w - ((t * 46 * S / 3 * (1 + i % 3 * .5) + i * 233) % (w + L)); R(X, Y, L, q * (1 + i % 2), i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(255,90,60,.6)'); }
        C.face(g, w * (.3 - .05 * (1 - k)) + t * S * .3, h * .5, h * .5); g.restore(); g.strokeStyle = '#ffffff'; g.lineWidth = q * 1.5; g.stroke(); g.restore();
        if (t > 14 && t < 32) { const s = Math.sin((t - 14) / 18 * Math.PI) * h * .13, X = w * .36 + t * S * .3, Y = h * .47; g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * .04, r = i % 2 ? s * .16 : s; g.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } g.closePath(); g.fill(); }
      } else if (t < ULT.cut + ULT.beam + 8) { const n = t - ULT.cut, k = Math.min(1, n / 5) * Math.max(0, 1 - Math.max(0, n - ULT.beam) / 8), a = Math.atan2(to[1] - eye[1], to[0] - eye[0]), L = Math.min(1, n / 4) * Math.hypot(w, h) * 1.2, B = (17 + Math.sin(n * 1.7) * 2.5) * S * k;
        g.translate(eye[0], eye[1]); g.rotate(a); for (const [m, c] of [[1.75, 'rgba(255,90,60,.35)'], [1.3, '#ff7a2a'], [.95, '#ffd23a'], [.5, '#ffffff']]) { const s0 = 7 * S; R(s0 * 3, -B * m, L, B * m * 2, c); R(s0 * 1.8, -B * m * .72, s0 * 1.4, B * m * 1.44, c); R(s0, -B * m * .42, s0, B * m * .84, c); R(s0 * .5, -B * m * .18, s0 * .6, B * m * .36, c); }
        for (let i = 0; i < 12; i++) { const X = (n * 26 * S + i * 97 * S) % (L || 1), Y = Math.sin(i * 4.3 + n * .4) * B * 1.5; R(X, Y, 16 * S, q, i % 2 ? '#ffffff' : '#ffe89a'); } g.rotate(-a);
        for (let i = 0; i < 6; i++) { const z = i * TAU / 6 + n * .2, r = B * (1.2 + (n + i) % 3 * .3); R(Math.cos(z) * r, Math.sin(z) * r, q * 2, q * 2, '#ffffff'); } }
      g.restore(); },
    /** 화면 위 글자: 등장 이름 · 외침 · 필살기 안내 */
    hud(g, txt, rrect, vw, vh) { const b = W.boss, f = Loop.frame; 
      if (b && b.intro > 0) { const t = 90 - b.intro, k = ease(t / 10) * (1 - ease((t - 72) / 16)), H = 27 * k; g.fillStyle = '#0a0614'; g.fillRect(0, 0, vw, H); g.fillRect(0, vh - H, vw, H); const e = ease((t - 6) / 10) * (1 - ease((t - 70) / 12)); if (e > .02) { g.save(); g.globalAlpha = e; const x = vw / 2 + (1 - ease((t - 6) / 12)) * 90, y = vh * .74; g.fillStyle = 'rgba(20,8,34,.72)'; g.beginPath(); g.moveTo(0, y - 18); g.lineTo(vw, y - 24); g.lineTo(vw, y + 18); g.lineTo(0, y + 24); g.fill(); txt(b.name, x, y - 2, vw < 430 ? 28 : 34, '#ffcc33'); txt(W.rush ? `${W.rush.i + 1}번째 보스` : `${W.stage.name}의 보스`, x, y - 26, 10, '#ffffff'); g.restore(); } return; }
      if (b && !b.dead && b.phase === 2) { const a = .16 + .1 * Math.sin(f * .12); for (const [x0, x1] of [[0, 34], [vw, vw - 34]]) { const G = g.createLinearGradient(x0, 0, x1, 0); G.addColorStop(0, `rgba(255,40,60,${a})`); G.addColorStop(1, 'rgba(255,40,60,0)'); g.fillStyle = G; g.fillRect(Math.min(x0, x1), 0, 34, vh); } }
      if (say) { const t = say.t, k = t < 7 ? 1.9 - t * .13 : 1; g.save(); g.globalAlpha = Math.min(1, t / 4, (say.n - t) / 12); txt(say.s, vw / 2, vh * .32, say.big * k, say.c); g.restore(); }
      if (W.ult && W.ult.t < ULT.cut) { const t = W.ult.t, k = ease((t - 6) / 7); if (k > .02) { g.save(); g.globalAlpha = k; txt('썬글라스 빔!', vw * .66 + (1 - k) * 80, vh * .5, vw < 430 ? 25 : 34, '#ffffff'); g.restore(); } }
    },
    /** 머리 위 "B!" 말풍선 (세상 좌표) */
    bubble(g, txt, rrect) { if (!V.ready || W.ult || !canUlt()) return; const P = C.P(), f = Loop.frame, y = P.y - 30 + Math.sin(f * .15) * 2, x = cx(P); g.fillStyle = f % 16 < 8 ? '#ffcc33' : '#ffffff'; rrect(g, x - 10, y - 9, 20, 17, 6); g.fill(); g.strokeStyle = '#3a1a08'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.moveTo(x - 3, y + 8); g.lineTo(x, y + 12); g.lineTo(x + 3, y + 8); g.fill(); txt(Input.device === 'keyboard' || Input.device === 'pad' ? 'X' : 'B', x, y, 12, '#3a1a08', 'center', true); },
    bar(g, rrect, bx, by, bw) { const k = shake > 0 ? Math.sin(shake * 2.4) * shake * .4 : 0; if (ghost > lastHp + .002) { g.fillStyle = '#ffffff'; rrect(g, bx + k, by, Math.max(3, bw * ghost), 6, 3); g.fill(); } return k; },
  };
  return V;
}
