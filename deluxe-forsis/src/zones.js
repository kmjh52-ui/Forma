// 2구역·3구역: 스테이지마다 1구역(직접 그린 길) 뒤에 이어지는 길.
// 아무리 빨리 달려도 한 스테이지가 2분은 걸리도록, 조각(구간)을 이어 붙여 만든다.
//   · 열쇠 건물: 층층이 돌며 열쇠 3개를 모아야 문이 열린다
//   · 싸움터: 양쪽이 막히고, 나오는 적을 모두 물리치면 열린다 (마지막은 대장 적)
//   · 탈것: 올라타면 출발해 넓은 구덩이를 건넌다
// 조각 하나 = { w(폭), p(칠하기), e(놓을 것), way(테스트 로봇이 지나갈 자리), open(동굴 천장을 튼다) }. 좌표는 모두 조각 기준
export const FLOAT = new Set(['sparkBall', 'beamEye', 'whirlTop']), FLY = new Set(['moth', 'wingBird']);
const en = (k, x, y = 13) => ({ t: 'enemy', k, x, y: FLOAT.has(k) ? y - 4 : FLY.has(k) ? y - 5 : y });
const spread = (ks, x0, x1, y = 13) => ks.map((k, i) => en(k, Math.round(x0 + (i + .5) * (x1 - x0) / ks.length), y));

export const S = {
  // 평지
  flat: (w, ks = [], ex = []) => ({ w, p: [], e: [...spread(ks, 3, w - 1), ...ex], way: [[w - 1, 13]] }),
  // 계단 언덕: hs = 칸마다 꼭대기 높이
  hill: (hs, ks = [], food) => ({ w: hs.length * 5 + 4, p: hs.map((h, i) => ['rect', 2 + i * 5, h, 7 + i * 5, 14, '#']),
    e: [...ks.map((k, i) => { const j = Math.floor((i + .5) * hs.length / ks.length); return en(k, 4 + j * 5, hs[j] - 1); }), ...(food ? [{ t: 'food', x: 4 + food * 5, y: hs[food] - 1 }] : [])],
    way: [...hs.map((h, i) => [4 + i * 5, h - 1]), [hs.length * 5 + 3, 13]] }),
  // 구덩이: cl = 구름 [x, 줄, 길이]. o 로 용암·불기둥·바람·움직이는 발판·깜빡 블록·적을 더한다
  pit: (w, cl = [], o = {}) => ({ w: w + 6, p: [['rect', 3, 14, 3 + w, 17, '.'], ...cl.map(([x, y, n]) => ['line', 3 + x, y, n, '='])],
    e: [...(o.lava ? [{ t: 'lava', x: 3, x1: 3 + w, y: 15 }] : []), ...(o.gey || []).map(([x, ph]) => ({ t: 'geyser', x: 3 + x, y: 15, ph })),
      ...(o.wind ? [{ t: 'wind', x: 1, x1: w + 5, dir: o.wind, always: o.wind > 0 }] : []),
      ...(o.plat || []).map(([x, y, pw, ax, ay, per, ph]) => ({ t: 'plat', x: 3 + x, y, w: pw, ax, ay, per, ph })),
      ...(o.blink || []).map(([x, y, n, ph]) => ({ t: 'blink', x: 3 + x, y, w: n, ph })),
      ...(o.en || []).map(([k, x, y]) => en(k, 3 + x, y || 12)), ...(o.ex || []).map(q => ({ ...q, x: q.x + 3 }))],
    way: [[2, 13], ...(o.way || cl.map(([x, y, n]) => [3 + x + (n - 1) / 2, y - 1])).map(a => a), [w + 4, 13]] }),
  // 가시밭 + 구름
  spike: (w, cl = [], ks = []) => ({ w: w + 6, p: [['line', 3, 13, w, '^'], ...cl.map(([x, y, n]) => ['line', 3 + x, y, n, '='])], e: spread(ks, 3, 3 + w, 11), way: [[1, 13], ...cl.map(([x, y, n]) => [3 + x + (n - 1) / 2, y - 1]), [w + 4, 13]] }),
  // 열쇠 건물: 땅 → 2층(왼쪽으로) → 3층(오른쪽으로) → 문. 층마다 열쇠 하나
  vault: (ks = [], haz = '') => ({ w: 32, open: true, p: [['rect', 3, 10, 21, 11, '#'], ['rect', 8, 6, 25, 7, '#'],
      ...(haz === 'spike' ? [['line', 15, 5, 2, '^'], ['line', 11, 9, 2, '^']] : []), ...(haz === 'star' ? [['rect', 13, 7, 14, 10, 'C'], ['rect', 17, 11, 18, 14, 'C']] : [])],
    e: [{ t: 'sign', x: 0, y: 8.6, s: '열쇠 3개를 모으면 문이 열려요' }, { t: 'lock', x: 28 }, { t: 'key', x: 13, y: 12.8 }, { t: 'key', x: 4, y: 8.8 }, { t: 'key', x: 22, y: 4.8 },
      ...(haz === 'stal' ? [{ t: 'stal', x: 9, y: 11 }, { t: 'stal', x: 16, y: 11 }, { t: 'stal', x: 12, y: 7 }, { t: 'stal', x: 18, y: 7 }] : []),
      ...(haz === 'gey' ? [{ t: 'geyser', x: 24, y: 14, ph: 0, h: 3 }, { t: 'geyser', x: 9, y: 14, ph: 100, h: 2.6 }] : []),
      ...(haz === 'blink' ? [{ t: 'blink', x: 12, y: 7, w: 1, h: 3, ph: 0 }, { t: 'blink', x: 18, y: 11, w: 1, h: 3, ph: 80 }, { t: 'blink', x: 16, y: 0, w: 1, h: 6, ph: 40 }] : []),
      ...(haz === 'belt' ? [{ t: 'belt', x: 5, x1: 20, y: 10, dir: 1 }, { t: 'belt', x: 9, x1: 24, y: 6, dir: -1 }] : []),
      ...ks.map((k, i) => { const [x, y] = [[17, 13], [10, 9], [15, 5], [7, 13], [18, 9]][i]; return FLOAT.has(k) || FLY.has(k) ? { t: 'enemy', k, x, y: y - 1 } : { t: 'enemy', k, x, y }; })],
    way: [[13, 13], [23, 13], [19, 9], [4, 9], [10, 5], [22, 5], [25.5, 13], [30, 13]] }),
  // 세 탑: 탑 꼭대기마다 열쇠
  towers: (ks = [], o = {}) => ({ w: 40, open: true, p: [['rect', 6, 10, 9, 14, '#'], ['line', 12, 9, 2, '='], ['rect', 17, 6, 20, 14, '#'], ['line', 23, 9, 2, '='], ['rect', 28, 8, 31, 14, '#'], ...(o.spike ? [['line', 10, 13, 6, '^'], ['line', 21, 13, 6, '^']] : [])],
    e: [{ t: 'sign', x: 0, y: 8.6, s: '탑 위의 열쇠 3개를 모아요' }, { t: 'lock', x: 36 }, { t: 'key', x: 7, y: 8.8 }, { t: 'key', x: 18, y: 4.8 }, { t: 'key', x: 29, y: 6.8 }, ...ks.map((k, i) => en(k, [13, 24, 33, 3][i], o.spike && i < 2 ? 11 : 13))],
    way: [[7, 9], [12.5, 8], [18, 5], [23.5, 8], [29, 7], [34, 13], [38, 13]] }),
  // 세 다락방: 방마다 오른쪽으로 돌아 올라가 다락 끝의 열쇠를 가져온다
  attic: (ks = [], haz = '') => ({ w: 50, open: true, p: [0, 1, 2].flatMap(i => [['rect', 3 + i * 14, 0, 4 + i * 14, 10, '#'], ['rect', 4 + i * 14, 9, 13 + i * 14, 10, '#'], ...(haz === 'spike' ? [['line', 9 + i * 14, 8, 1, '^']] : [])]).concat([['rect', 45, 0, 46, 10, '#']]),
    e: [{ t: 'sign', x: 0, y: 8.6, s: '다락방마다 열쇠가 하나씩!' }, { t: 'lock', x: 47 }, ...[0, 1, 2].map(i => ({ t: 'key', x: 5 + i * 14, y: 7.8 })),
      ...(haz === 'stal' ? [0, 1, 2].map(i => ({ t: 'stal', x: 8 + i * 14, y: 10 })) : []), ...(haz === 'gey' ? [0, 1, 2].map(i => ({ t: 'geyser', x: 9 + i * 14, y: 14, ph: i * 70, h: 2.4 })) : []), ...(haz === 'belt' ? [0, 1, 2].map(i => ({ t: 'belt', x: 5 + i * 14, x1: 13 + i * 14, y: 9, dir: 1 })) : []),
      ...ks.map((k, i) => ({ t: 'enemy', k, x: [8, 25, 36, 11, 39][i], y: (FLOAT.has(k) || FLY.has(k) ? -1 : 0) + [13, 8, 13, 8, 8][i] }))],
    way: [...[0, 1, 2].flatMap(i => [[14.5 + i * 14, 13], [11 + i * 14, 8], [5 + i * 14, 8], [14.5 + i * 14, 13]]), [48.5, 13]] }),
  // 탈것: 올라타면 출발. pts = 지나는 자리 [x, 줄]
  ride: (len, pts = [], ens = [], ex = []) => ({ w: len + 10, open: true, p: [['rect', 5, 14, 5 + len, 17, '.']],
    e: [{ t: 'sign', x: 0, y: 8.6, s: '올라타면 출발! 떨어지지 않게 조심' }, { t: 'ride', x: 5, y: 14, w: 4, pts: [...pts.map(([x, y]) => [5 + x, y]), [1 + len, 14]] }, ...ens.map(([k, x, y]) => ({ t: 'enemy', k, x: 5 + x, y })), ...ex.map(q => ({ ...q, x: q.x + 5 }))],
    way: [[4, 13], [7, 13, 'ride', 4 + len], [len + 8, 13]] }),
  // 싸움터
  battle: (...waves) => ({ w: 24, p: [], e: [{ t: 'battle', x: 1, x1: 22, waves }], way: [[8, 13], [11, 13, 'fight'], [23, 13]] }),
  // 크리스탈 상자: 재료마다 부수는 능력이 다르다. 그 능력을 주는 적이 앞에 있다
  box: (ch, k, id, s) => ({ w: 18, p: [['rect', 9, 10, 14, 11, ch], ['rect', 9, 11, 10, 14, ch], ['rect', 13, 11, 14, 14, ch]], e: [{ t: 'sign', x: 1, y: 8.6, s }, en(k, 5), { t: 'crystal', id, x: 11, y: 12.8 }], way: [[7, 13], [11, 9], [16, 13]] }),
  // 가짜 벽 속 크리스탈
  secret: (id, top = 9) => ({ w: 18, p: [['rect', 5, top, 14, 14, '#'], ['rect', 5, 11, 12, 14, 'H']], e: [{ t: 'crystal', id, x: 10, y: 12.8 }, { t: 'food', x: 8, y: 13 }], way: [[3, 13], ...(top < 9 ? [[4, 13]] : []), [7, top - 1], [12, top - 1], [16, 13]] }),
  // 별 블록 벽 (아무 공격이나)
  star: (n = 2, ks = []) => ({ w: 10 + n * 5, p: [...Array(n)].map((_, i) => ['rect', 5 + i * 5, 10, 7 + i * 5, 14, 'C']), e: spread(ks, 6, 8 + n * 5), way: [...[...Array(n)].map((_, i) => [5.5 + i * 5, 9]), [8 + n * 5, 13]] }),
  // 버섯 징검다리
  mush: (n = 2, k = 'wingBird') => ({ w: 6 + n * 7 + 4, p: [['rect', 4, 14, 4 + n * 7, 17, '.'], ...[...Array(n)].map((_, i) => ['rect', 8 + i * 7, 12, 10 + i * 7, 17, '#'])],
    e: [{ t: 'spring', x: 2, y: 14 }, ...[...Array(n)].map((_, i) => ({ t: 'spring', x: 8.5 + i * 7, y: 12 })), en(k, 9, 11)], way: [[1, 13], ...[...Array(n)].map((_, i) => [8.5 + i * 7, 11, 'sp']), [6 + n * 7, 13]] }),
  // 높은 벽 + 버섯
  mushWall: (food = true) => ({ w: 16, p: [['rect', 8, 6, 12, 14, '#']], e: [{ t: 'spring', x: 4, y: 14 }, ...(food ? [{ t: 'food', x: 10, y: 5 }] : [])], way: [[2, 13], [4.5, 13, 'sp'], [10, 5], [14, 13]] }),
  // 높은 벽 + 구름 계단
  wall: (ks = []) => ({ w: 18, p: [['line', 3, 11, 3, '='], ['line', 6, 8, 2, '='], ['rect', 9, 6, 12, 14, '#']], e: spread(ks, 12, 17), way: [[4, 10], [6.5, 7], [10.5, 5], [15, 13]] }),
  // 고드름·종유석 길 (roof: 천장을 새로 만든다)
  drip: (w, xs, ks = [], roof = false, belt = 0) => ({ w, p: roof ? [['rect', 2, 5, w - 2, 7, '#']] : [], e: [...xs.map(x => ({ t: 'stal', x, y: roof ? 7 : 6 })), ...spread(ks, 4, w - 2), ...(belt ? [{ t: 'belt', x: 2, x1: w - 2, y: 14, dir: belt }] : [])], way: [[w - 1, 13]] }),
  // 벨트
  belt: (w, dir, ks = [], gey = [], spike = 0) => ({ w: w + 4 + spike + (spike ? 2 : 0), p: spike ? [['line', 2 + w, 13, spike, '^']] : [], e: [{ t: 'belt', x: 2, x1: 2 + w, y: 14, dir }, ...spread(ks, 3, w), ...gey.map(([x, ph]) => ({ t: 'geyser', x: 2 + x, y: 14, ph }))], way: spike ? [[w - 1, 13], [w + spike + 4, 13]] : [[w + 3, 13]] }),
  // 불기둥 길
  gey: (w, gs, ks = []) => ({ w, p: [], e: [...gs.map(([x, ph]) => ({ t: 'geyser', x, y: 14, ph })), ...spread(ks, 3, w - 1)], way: [[w - 1, 13]] }),
  // 유령 문 줄
  ghosts: (n, ks = []) => ({ w: 6 + n * 7, p: [...Array(n)].map((_, i) => ['rect', 5 + i * 7, 0, 7 + i * 7, 10, '#']), e: [...[...Array(n)].map((_, i) => ({ t: 'blink', x: 5 + i * 7, y: 10, w: 2, h: 4, ph: i * 90 })), ...spread(ks, 7, 6 + n * 7)], way: [[5 + n * 7, 13]] }),
  windy: (w, dir, ks = []) => ({ w, p: [['line', Math.floor(w / 2) - 1, 10, 3, '=']], e: [{ t: 'wind', x: 1, x1: w - 1, dir, always: dir > 0 }, ...spread(ks, 3, w - 2)], way: [[w - 1, 13]] }),
  // 능력 고르기 + 문
  end: (to, abs, s) => ({ w: 28, p: [], e: [{ t: 'sign', x: 1, y: 8.6, s: s || '보스 전에 능력을 골라요' }, ...abs.map((ab, i) => ({ t: 'abStar', ab, x: 6 + i * 2, y: i % 2 ? 10.6 : 12 })), { t: 'food', x: 18, y: 13 }, { t: 'door', x: 23, y: 12, to, label: to === 'boss' ? '보스' : '다음 구역' }], way: [[23.5, 13, 'door']] }),
  door: (to) => ({ w: 18, p: [], e: [{ t: 'tomato', x: 6, y: 13 }, { t: 'door', x: 12, y: 12, to, label: '다음 구역' }], way: [[12.5, 13, 'door']] })
};

// 앞에 빈 땅 n칸을 붙인다 (팻말은 앞쪽에 그대로 둔다)
const lead = (n, s) => ({ ...s, w: s.w + n, p: s.p.map(o => o[0] === 'rect' ? [o[0], o[1] + n, o[2], o[3] + n, o[4], o[5]] : [o[0], o[1] + n, ...o.slice(2)]),
  e: s.e.map(e => e.t === 'sign' ? e : { ...e, x: e.x + n, ...(e.x1 !== undefined ? { x1: e.x1 + n } : {}) }), way: s.way.map(q => [q[0] + n, ...q.slice(1)]) });
{ const v = S.vault, a = S.attic; S.vault = (...q) => lead(6, v(...q)); S.attic = (...q) => lead(6, a(...q)); }
const cave = th => th === 'cave' || th === 'station' || th === 'flipmead';
export function compose(theme, bgm, name, segs) {
  const paint = [], ents = [], way = [], parts = []; let x = 0;
  for (const s of [S.flat(6), ...segs]) {   // 들어서자마자 적과 부딪히지 않게 빈 땅부터
    for (const [op, a, ...r] of s.p) paint.push(op === 'rect' ? [op, a + x, r[0], r[1] + x, r[2], r[3]] : [op, a + x, ...r]);
    if (cave(theme) && s.open) paint.unshift(['rect', x, 1, x + s.w, 6, '.']);
    for (const e of s.e) ents.push({ ...e, x: e.x + x, ...(e.x1 !== undefined ? { x1: e.x1 + x } : {}), ...(e.pts ? { pts: e.pts.map(([a, b]) => [a + x, b]) } : {}) });
    for (const q of s.way) way.push([q[0] + x, q[1], q[2], q[3] === undefined ? undefined : q[3] + x]);
    parts.push([x, s.w]); x += s.w;
  }
  if (cave(theme)) paint.unshift(['rect', 0, 0, x, 6, '#']);
  paint.unshift(['rect', 0, 14, x, 17, '#']);
  return { w: x, h: 17, theme, bgm, name, spawn: [3, 12], paint, ents, way, parts };
}

const { attic, flat, hill, pit, spike, vault, towers, ride, battle, box, secret, star, mush, mushWall, wall, drip, belt, gey, ghosts, windy, end, door } = S;
const F = x => ({ t: 'food', x, y: 13 });
const ZONES = {
  '1-1': { m: [187, [['walker', 'walker'], ['walker', 'moth', 'walker'], ['fireBug', 'cutterLeaf']]], ab: ['fire', 'sword', 'cutter'], n2: '꽃바람 언덕', n3: '노을 언덕길',
    a2: [flat(14, ['walker', 'walker']), hill([12, 10, 8, 10, 12], ['walker', 'cutterLeaf', 'walker'], 2), pit(6, [[2, 11, 2]], { en: [['moth', 3]] }), battle(['walker', 'walker'], ['walker', 'moth', 'walker'], ['fireBug', 'walker', 'cutterLeaf']),
      vault(['walker', 'walker', 'cutterLeaf'], 'star'), box('W', 'cutterLeaf', 3, '나무 상자: 커터로 베기'), ride(40, [[14, 11], [26, 13]], [['moth', 14, 8], ['moth', 26, 9], ['wingBird', 33, 8]], [{ t: 'food', x: 20, y: 8 }]), star(2, ['stoneTurtle', 'walker']), wall(['walker']), attic(['walker', 'moth', 'cutterLeaf'], ''), door('a3')],
    a3: [flat(12, ['fistFrog']), pit(12, [[2, 11, 2], [7, 10, 2]], { en: [['moth', 6]] }), towers(['walker', 'swordCrab', 'walker']), hill([11, 8, 11], ['stoneTurtle', 'sparkBall', 'walker'], 1), secret(4), ride(36, [[10, 12], [18, 9], [28, 12]], [['sparkBall', 13, 8], ['sparkBall', 25, 7]], [{ t: 'food', x: 18, y: 5 }]),
      spike(7, [[1, 10, 2], [5, 9, 2]], ['moth']), vault(['swordCrab', 'fistFrog', 'walker'], 'spike'), battle(['walker', 'fistFrog'], ['cutterLeaf', 'stoneTurtle'], ['swordCrab', 'moth', 'swordCrab'], ['*walker'])] },
  '1-2': { m: [200, [['iceSprite', 'walker'], ['walker', 'moth', 'iceSprite'], ['stoneTurtle', 'swordCrab']]], ab: ['fire', 'hammer', 'ice'], n2: '얼음 폭포 길', n3: '눈보라 고개',
    a2: [flat(12, ['walker', 'iceSprite']), drip(20, [6, 11, 15], ['walker', 'walker'], true), pit(14, [[2, 11, 2], [7, 9, 2], [11, 11, 2]], { en: [['wingBird', 7]] }), vault(['walker', 'iceSprite', 'stoneTurtle'], 'stal'), battle(['iceSprite', 'walker'], ['iceSprite', 'moth', 'iceSprite'], ['swordCrab', 'iceSprite', 'walker']),
      box('I', 'fireBug', 3, '얼음 상자는 불로 녹여요'), ride(42, [[10, 12], [20, 13], [30, 11]], [['wingBird', 12, 8], ['iceSprite', 40, 13], ['moth', 26, 9]], [{ t: 'food', x: 30, y: 7 }]), spike(9, [[1, 10, 2], [6, 9, 2]], ['sparkBall']), hill([11, 9, 6, 9], ['bombBug', 'walker'], 2), towers(['iceSprite', 'walker', 'bombBug']), door('a3')],
    a3: [flat(12, ['swordCrab']), hill([12, 9, 12], ['iceSprite', 'stoneTurtle']), pit(18, [[2, 11, 2], [7, 9, 2], [12, 10, 2]], { en: [['moth', 5], ['wingBird', 12]] }), battle(['walker', 'walker', 'walker'], ['bombBug', 'iceSprite'], ['shadowNinja', 'iceSprite', 'shadowNinja']), towers(['iceSprite', 'walker', 'hammerMole'], { spike: true }), attic(['iceSprite', 'walker', 'hammerMole'], 'stal'), secret(4),
      drip(24, [5, 9, 13, 17, 20], ['walker', 'fistFrog'], true), ride(38, [[8, 10], [18, 13], [28, 10]], [['sparkBall', 14, 8], ['wingBird', 24, 9]], [{ t: 'food', x: 8, y: 6 }]), battle(['iceSprite', 'iceSprite'], ['swordCrab', 'moth', 'hammerMole'], ['*iceSprite'])] },
  '1-3': { m: [196, [['walker', 'cutterLeaf'], ['bombBug', 'moth', 'walker'], ['swordCrab', 'panChef']]], ab: ['fire', 'sword', 'bomb'], n2: '모래 폭풍 길', n3: '잠든 신전',
    a2: [flat(12, ['walker', 'bombBug']), windy(24, -1, ['walker', 'cutterLeaf']), pit(16, [[2, 11, 2], [8, 10, 2], [13, 11, 2]], { wind: 1, en: [['wingBird', 8]] }), vault(['swordCrab', 'walker', 'bombBug'], 'spike'), battle(['walker', 'cutterLeaf'], ['bombBug', 'moth', 'swordCrab'], ['hammerMole', 'cutterLeaf']),
      box('X', 'bombBug', 3, '금 간 철은 폭탄으로'), hill([12, 9, 6, 9, 12], ['stoneTurtle', 'sparkBall', 'walker'], 2), ride(40, [[12, 10], [24, 13]], [['moth', 12, 7], ['wingBird', 22, 9], ['moth', 32, 9]], [{ t: 'food', x: 12, y: 6 }]), attic(['walker', 'swordCrab', 'cutterLeaf'], 'spike'), door('a3')],
    a3: [flat(12, ['panChef']), pit(20, [[2, 11, 2], [7, 10, 2], [12, 11, 2], [16, 10, 2]], { wind: -1, en: [['moth', 10]] }), towers(['swordCrab', 'panChef', 'walker']), star(3, ['stoneTurtle', 'hammerMole']), battle(['shadowNinja', 'walker'], ['panChef', 'swordCrab', 'moth'], ['beamEye', 'bombBug', 'walker']), secret(4),
      windy(26, -1, ['walker', 'whirlTop', 'swordCrab']), ride(38, [[10, 12], [18, 8], [28, 12]], [['sparkBall', 10, 8], ['beamEye', 27, 8]], [{ t: 'food', x: 18, y: 4 }]), spike(9, [[1, 10, 2], [6, 10, 2]], ['moth']), vault(['panChef', 'hammerMole', 'walker'], 'spike'), battle(['bombBug', 'bombBug'], ['shadowNinja', 'hammerMole'], ['*swordCrab'])] },
  '1-4': { m: [198, [['fireBug', 'walker'], ['walker', 'moth', 'fireBug'], ['hammerMole', 'bombBug']]], ab: ['ice', 'hammer', 'sword'], n2: '끓는 바위길', n3: '용암 폭포 아래',
    a2: [flat(12, ['fireBug']), gey(24, [[7, 0], [13, 80], [19, 160]], ['walker']), pit(16, [[2, 11, 2], [7, 10, 2], [12, 11, 2]], { lava: 1, gey: [[5, 0], [10.5, 120]] }), battle(['fireBug', 'walker'], ['bombBug', 'fireBug', 'moth'], ['hammerMole', 'fireBug']), vault(['fireBug', 'stoneTurtle', 'walker'], 'gey'),
      box('R', 'stoneTurtle', 3, '바위 상자: 스톤으로 깨요'), hill([11, 8, 11], ['bombBug', 'fireBug'], 1), ride(42, [[10, 11], [20, 12], [30, 10]], [['moth', 14, 8], ['wingBird', 25, 8], ['sparkBall', 35, 9]], [{ t: 'food', x: 30, y: 6 }]), towers(['stoneTurtle', 'fireBug', 'walker']), door('a3')],
    a3: [flat(12, ['iceSprite', 'fireBug']), pit(22, [[2, 11, 2], [8, 10, 2], [13, 11, 2], [18, 10, 2]], { lava: 1, gey: [[6, 60], [16.5, 0]], en: [['moth', 12]] }), towers(['fireBug', 'panChef', 'walker'], { spike: true }), battle(['fireBug', 'fireBug'], ['panChef', 'bombBug', 'fireBug'], ['shadowNinja', 'hammerMole', 'moth']), attic(['fireBug', 'panChef', 'walker'], 'gey'), secret(4),
      gey(28, [[5, 0], [10, 50], [15, 100], [20, 150]], ['fistFrog']), wall(['swordCrab']), ride(38, [[8, 12], [18, 9], [28, 11]], [['beamEye', 13, 7], ['moth', 24, 8]], [{ t: 'food', x: 18, y: 5 }]), battle(['fireBug', 'walker', 'fireBug'], ['swordCrab', 'hammerMole'], ['*fireBug'])] },
  '1-5': { m: [199, [['parasolShroom', 'walker'], ['walker', 'moth', 'cutterLeaf'], ['fistFrog', 'parasolShroom']]], ab: ['fire', 'cutter', 'spark'], n2: '버섯 계곡', n3: '달빛 버섯 숲',
    a2: [flat(12, ['parasolShroom']), mush(2), mushWall(), battle(['parasolShroom', 'walker'], ['cutterLeaf', 'moth', 'cutterLeaf'], ['parasolShroom', 'fistFrog', 'parasolShroom']), vault(['parasolShroom', 'walker', 'cutterLeaf'], 'star'), box('Z', 'sparkBall', 3, '전기 상자: 스파크로 부숴요'),
      pit(14, [[2, 11, 2], [7, 9, 2], [11, 11, 2]], { en: [['wingBird', 7]] }), ride(40, [[12, 11], [24, 12]], [['moth', 10, 8], ['moth', 20, 9], ['wingBird', 31, 9]], [{ t: 'food', x: 12, y: 7 }]), star(2, ['fistFrog']), attic(['parasolShroom', 'moth', 'fistFrog'], ''), door('a3')],
    a3: [flat(12, ['fistFrog', 'walker']), mush(3), towers(['parasolShroom', 'walker', 'cutterLeaf'], { spike: true }), hill([11, 8, 11], ['bombBug', 'parasolShroom'], 1), battle(['walker', 'walker', 'walker'], ['fistFrog', 'cutterLeaf'], ['whirlTop', 'parasolShroom', 'fistFrog']), secret(4), mushWall(),
      ride(38, [[9, 12], [19, 8], [29, 12]], [['sparkBall', 14, 8], ['wingBird', 26, 8]], [{ t: 'food', x: 19, y: 4 }]), spike(9, [[1, 10, 2], [6, 9, 2]], ['moth']), vault(['fistFrog', 'parasolShroom', 'cutterLeaf'], 'star'), battle(['parasolShroom', 'moth'], ['shadowNinja', 'fistFrog'], ['*parasolShroom'])] },
  '1-6': { m: [194, [['walker', 'wingBird'], ['cutterLeaf', 'moth', 'walker'], ['wingBird', 'swordCrab']]], ab: ['wing', 'beam', 'cutter'], n2: '흐르는 구름 섬', n3: '번개 구름 위',
    a2: [flat(12, ['walker']), pit(16, [], { plat: [[5, 12, 3, 2.5, 0, 240, 0], [12, 11, 3, 2, 0, 220, 2]], way: [], en: [['wingBird', 8]] }), flat(8, ['cutterLeaf']), battle(['walker', 'wingBird'], ['moth', 'cutterLeaf', 'moth'], ['wingBird', 'beamEye', 'walker']), vault(['walker', 'cutterLeaf', 'stoneTurtle'], ''), box('X', 'bombBug', 3, '금 간 철은 폭탄으로'),
      ride(46, [[10, 10], [22, 13], [34, 9]], [['wingBird', 12, 8], ['moth', 22, 9], ['sparkBall', 34, 6]], [{ t: 'food', x: 10, y: 6 }]), pit(14, [[2, 11, 2], [7, 9, 2], [11, 11, 2]], { en: [['moth', 7]] }), windy(20, -1, ['walker', 'swordCrab']), towers(['cutterLeaf', 'walker', 'stoneTurtle']), door('a3')],
    a3: [flat(12, ['parasolShroom']), pit(18, [[8, 10, 2]], { plat: [[4, 11.5, 2, 0, 2, 200, 0], [13.5, 11, 3, 2, 0, 220, 1]], way: [], en: [['sparkBall', 9]] }), towers(['wingBird', 'walker', 'swordCrab']), battle(['wingBird', 'wingBird'], ['whirlTop', 'walker', 'whirlTop'], ['beamEye', 'stoneTurtle', 'moth']), attic(['walker', 'whirlTop', 'cutterLeaf'], ''), secret(4),
      pit(14, [[3, 11, 2], [9, 10, 2]], { wind: 1, en: [['moth', 6]] }), ride(44, [[8, 9], [18, 12], [28, 8]], [['sparkBall', 13, 7], ['wingBird', 23, 9], ['moth', 34, 8]], [{ t: 'food', x: 28, y: 4 }]), hill([12, 9, 12], ['walker', 'cutterLeaf']), battle(['walker', 'wingBird', 'walker'], ['whirlTop', 'swordCrab'], ['*wingBird'])] },
  '1-7': { m: [208, [['walker', 'moth'], ['shadowNinja', 'walker'], ['beamEye', 'shadowNinja']]], ab: ['sword', 'fire', 'beam'], n2: '한밤의 복도', n3: '종탑 지붕',
    a2: [flat(12, ['walker']), ghosts(3, ['walker', 'shadowNinja']), pit(16, [], { blink: [[0, 14, 5, 0], [6, 14, 5, 80], [12, 14, 4, 160]], way: [], en: [['beamEye', 8, 11]] }), vault(['shadowNinja', 'walker', 'moth'], 'blink'), battle(['walker', 'moth'], ['shadowNinja', 'beamEye'], ['shadowNinja', 'moth', 'shadowNinja']), box('W', 'cutterLeaf', 3, '나무 상자: 커터로 베기'),
      ride(42, [[10, 12], [20, 10], [30, 13]], [['moth', 12, 8], ['beamEye', 22, 6], ['moth', 32, 9]], [{ t: 'food', x: 20, y: 6 }]), hill([12, 9, 12], ['fireBug', 'stoneTurtle'], 1), attic(['shadowNinja', 'walker', 'beamEye'], 'spike'), door('a3')],
    a3: [flat(12, ['shadowNinja']), spike(14, [[1, 10, 2], [6, 9, 3], [11, 10, 2]], ['moth']), towers(['shadowNinja', 'beamEye', 'walker'], { spike: true }), ghosts(3, ['walker', 'iceSprite']), battle(['walker', 'walker', 'moth'], ['iceSprite', 'shadowNinja'], ['beamEye', 'hammerMole', 'beamEye']), secret(4), wall(['swordCrab']),
      ride(40, [[10, 9], [20, 13], [30, 9]], [['beamEye', 15, 7], ['moth', 25, 9]], [{ t: 'food', x: 30, y: 5 }]), vault(['shadowNinja', 'swordCrab', 'beamEye'], 'blink'), battle(['shadowNinja', 'shadowNinja'], ['sparkBall', 'swordCrab', 'moth'], ['*shadowNinja'])] },
  '1-8': { m: [211, [['walker', 'swordCrab'], ['shadowNinja', 'moth', 'walker'], ['hammerMole', 'swordCrab']]], ab: ['sword', 'hammer', 'fire', 'ice', 'beam'], n2: '성 안쪽 복도', n3: '왕의 계단',
    a2: [flat(10, ['swordCrab']), belt(20, -1, ['walker', 'swordCrab'], [[10, 0]]), pit(14, [], { lava: 1, plat: [[4, 12, 2, 1.5, 0, 200, 0], [10, 11, 3, 2, 0, 220, 2]], way: [], en: [['moth', 7]] }), battle(['shadowNinja', 'walker'], ['swordCrab', 'beamEye'], ['hammerMole', 'swordCrab', 'moth']), vault(['swordCrab', 'shadowNinja', 'fireBug'], 'belt'), box('I', 'fireBug', 3, '얼음 상자는 불로 녹여요'),
      ghosts(2, ['shadowNinja']), ride(42, [[10, 10], [20, 13], [30, 10]], [['beamEye', 13, 7], ['wingBird', 24, 9], ['sparkBall', 34, 7]], [{ t: 'food', x: 10, y: 6 }]), mush(2, 'moth'), towers(['walker', 'hammerMole', 'swordCrab']), door('a3')],
    a3: [flat(10, ['hammerMole']), belt(16, 1, ['walker'], [], 4), towers(['shadowNinja', 'swordCrab', 'walker'], { spike: true }), battle(['swordCrab', 'swordCrab'], ['shadowNinja', 'iceSprite', 'shadowNinja'], ['hammerMole', 'beamEye', 'bombBug']), gey(22, [[6, 0], [11, 70], [16, 140]], ['fireBug']), attic(['swordCrab', 'hammerMole', 'shadowNinja'], 'belt'), secret(4),
      pit(18, [[2, 11, 2], [8, 10, 2], [14, 11, 2]], { wind: 1, en: [['wingBird', 9]] }), ride(40, [[8, 12], [20, 8], [30, 12]], [['sparkBall', 12, 8], ['beamEye', 26, 7]], [{ t: 'food', x: 20, y: 4 }]), battle(['walker', 'shadowNinja', 'walker'], ['iceSprite', 'swordCrab', 'fireBug'], ['*swordCrab', 'moth'])] },
  '1-9': { m: [208, [['walker', 'iceSprite'], ['sparkBall', 'stoneTurtle', 'walker'], ['hammerMole', 'iceSprite']]], ab: ['hammer', 'fire', 'sword', 'beam', 'stone'], n2: '반짝이는 갱도', n3: '수정 심장부',
    a2: [flat(10, ['walker']), drip(24, [6, 11, 16, 20], ['iceSprite', 'walker']), pit(12, [], { plat: [[3.5, 12, 2, 1.5, 0, 190, 0], [9, 12, 2, 1.5, 0, 190, 2]], way: [], en: [['sparkBall', 6, 12]] }), vault(['stoneTurtle', 'walker', 'iceSprite'], 'stal'), battle(['walker', 'stoneTurtle'], ['iceSprite', 'beamEye', 'iceSprite'], ['hammerMole', 'bombBug']), box('R', 'hammerMole', 3, '바위 상자: 해머로 깨요'),
      drip(20, [7, 13], ['swordCrab'], false, -1), ride(42, [[10, 12], [20, 10], [30, 13]], [['sparkBall', 13, 9], ['moth', 23, 8], ['beamEye', 33, 9]], [{ t: 'food', x: 20, y: 6 }]), star(2, ['stoneTurtle']), attic(['iceSprite', 'stoneTurtle', 'fistFrog'], 'stal'), door('a3')],
    a3: [flat(10, ['fistFrog']), spike(12, [[1, 10, 2], [5, 9, 2], [9, 10, 2]], ['moth']), towers(['iceSprite', 'hammerMole', 'walker'], { spike: true }), drip(26, [5, 9, 13, 17, 21], ['bombBug'], false, 1), battle(['iceSprite', 'walker', 'iceSprite'], ['stoneTurtle', 'sparkBall'], ['hammerMole', 'swordCrab', 'moth']), secret(4, 9),
      ride(40, [[10, 10], [20, 13], [30, 10]], [['beamEye', 14, 7], ['sparkBall', 26, 8]], [{ t: 'food', x: 10, y: 6 }]), hill([12, 10, 12], ['bombBug', 'stoneTurtle']), vault(['stoneTurtle', 'bombBug', 'hammerMole'], 'stal'), battle(['stoneTurtle', 'stoneTurtle'], ['iceSprite', 'fistFrog', 'iceSprite'], ['*stoneTurtle', 'sparkBall'])] }
};

/** 1구역 X칸 자리에 폭 n칸의 빈 땅을 끼워 넣는다 */
function widen(m, X, n) {
  m.w += n;
  for (const o of m.paint) if (o[0] === 'rect') { if (o[1] >= X) o[1] += n; if (o[3] > X) o[3] += n; } else if (o[1] >= X) o[1] += n;
  for (const e of m.ents) { if (e.x >= X) e.x += n; if (e.x1 !== undefined && e.x1 > X) e.x1 += n; }
}
/** 1구역 문을 2구역으로 돌리고, 2·3구역을 붙인다. 크리스탈은 구역마다 하나씩 더해 5개 */
export function extendStages(STAGES) {
  for (const [id, z] of Object.entries(ZONES)) {
    const st = STAGES[id], m = st.areas.main, boss = st.areas.boss; st.crystals = 5; m.name = st.name;
    for (const e of m.ents) { if (e.t === 'door') { e.to = 'a2'; e.label = '다음 구역'; } if (e.t === 'sign' && /능력을 골라요/.test(e.s)) e.s = '능력을 골라 다음 구역으로!'; }
    widen(m, z.m[0], 24); m.ents.push({ t: 'battle', x: z.m[0] + 1, x1: z.m[0] + 22, waves: z.m[1] });
    st.areas = { main: m, a2: compose(m.theme, m.bgm, z.n2, z.a2), a3: compose(m.theme, m.bgm, z.n3, [...z.a3, end('boss', z.ab)]), boss };
  }
}
