// 일시정지 메뉴와 스테이지 고르기: 계속하기 · 저장하기 · 기술표 · 구역 처음부터 · 설정 · 스테이지 나가기
const KEYS = { touch: { a: 'A', b: 'B', g: 'G', x: 'X', d: '▼', u: '▲', run: '스틱 끝까지', mv: '스틱' }, keyboard: { a: 'Z', b: 'X', g: 'C', x: 'V', d: '▼', u: '▲', run: 'Shift', mv: '방향키' }, pad: { a: 'A', b: 'X', g: 'B', x: 'Y', d: '▼', u: '▲', run: 'RT', mv: '스틱' } };
const MOVES = [
  ['움직이기', [['걷기 · 달리기', '{mv} · {run}'], ['점프 · 2단 점프', '{a} · 공중에서 {a}'], ['슬라이딩', '{d} + {b}'], ['막기 · 구르기', '{g} · {g} + ◀▶']]],
  ['주먹 기술', [['3연속 펀치', '{b} {b} {b}'], ['돌진 펀치', '달리며 {b}'], ['어퍼컷', '{u} + {b}'], ['에너지포', '{g} + {b}  또는  ↓↘→ + {b}'], ['회오리 어퍼', '→↓↘ + {b}'], ['내려찍기', '공중에서 {d} + {b}']]],
  ['변신', [['빨아들이기', '{b} 꾹 누르기'], ['삼켜서 변신', '머금고 {d}'], ['뱉어서 쏘기', '머금고 {b}'], ['능력 버리기', '{x}']]],
  ['특별한 기술', [['피버', '코인을 모으고 적을 쓰러뜨려 막대 채우기'], ['썬글라스 빔', '보스전에서 필살기 막대가 가득 차면 {b}'], ['반격', '공격을 아슬아슬하게 피한 바로 뒤에 때리기'], ['볼링', '때려서 날린 적으로 다른 적 맞히기']]],
];
export const WORLDS = [['1세계', '누리온', '갑옷'], ['2세계', '마레온', '방패'], ['3세계', '베리온', '검'], ['4세계', '블랙홀 녹스', '빛의 무구']];
const CSS = `
.pan{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:rgba(8,14,26,.8)}
.pan[hidden]{display:none}
.pan h2{margin:0;font-size:22px;font-weight:400;color:var(--accent);text-shadow:0 2px 0 #000}
.pan h2 small{font-size:13px;color:#cfefff;margin-left:8px}
.pan p{margin:0;font-size:12.5px;color:#cfefff;text-align:center;min-height:18px}
.pan button{font:inherit;color:#fff;background:#16283a;border:2px solid #4a6780;border-radius:12px;font-size:15px;min-height:46px;padding:6px 10px;box-shadow:0 3px 0 #0a141e}
.pan button.on{background:var(--accent);color:#2a1a08;border-color:#fff}
.pan .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:min(560px,100%)}
.pan .goal{display:flex;gap:16px;font-size:13px;color:#dbe8f2}
.pan .goal b{font-weight:400;color:#8aa0b8}.pan .goal .y,.pan .goal .y b{color:#ffd23a}
.pan .list{width:min(620px,100%);flex:1;min-height:0;overflow-y:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;background:rgba(10,22,34,.7);border:2px solid #34506a;border-radius:12px;padding:4px 14px 12px}
.pan .list h3{margin:12px 0 4px;font-size:14px;font-weight:400;color:var(--accent)}
.pan .list div{display:flex;justify-content:space-between;gap:14px;padding:5px 0;border-top:1px solid rgba(255,255,255,.12);font-size:13.5px}
.pan .list div span:last-child{color:#a8e4ff;text-align:right}
.pan .foot{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.pan .tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:6px;width:min(640px,100%)}
.pan .tabs button{font-size:13px;min-height:44px;padding:3px 4px;line-height:1.15}.pan .tabs small{display:block;font-size:10.5px;opacity:.85}
#pStage,#pAsk{background:#0e1a2a}
#pStage .g{width:min(640px,100%);gap:8px}
#pStage .g button{min-height:58px;padding:5px 6px;line-height:1.25;font-size:14px}
#pStage .g small{display:block;font-size:11px;color:#ffd23a}
#pStage .g .on small{color:#7a3a00}
#pStage .g .cur{border-color:#8ff0ff}
.pan button.lock{opacity:.42}
.paused .bar,.picking .bar,.picking #help{display:none}
#toast{z-index:7}
@media (max-height:360px){.pan{gap:6px}.pan button,#pStage .g button{min-height:44px}.pan h2{font-size:18px}}
@media (orientation:portrait){#pMenu .g{grid-template-columns:repeat(2,minmax(0,1fr))}#pMenu .g button{min-height:56px}#pStage .g button{min-height:68px}.pan .goal{gap:10px;font-size:12px}}
`;
export function makeMenu(C) {
  const el = (t, a = {}, h = '') => { const e = document.createElement(t); Object.assign(e, a); if (h) e.innerHTML = h; return e; }, wrap = document.getElementById('wrap'); document.head.append(el('style', { textContent: CSS }));
  const pan = id => { const e = el('div', { id, className: 'pan', hidden: true }); wrap.append(e); return e; }, pMenu = pan('pMenu'), pMove = pan('pMove'), pSet = pan('pSet'), pStage = pan('pStage'), pAsk = pan('pAsk');
  let cur = null, sel = null, back = null, world = 1, say = '', onMap = false, fromList = false;
  const btns = () => cur ? [...cur.querySelectorAll('button')] : [], pick = b => { btns().forEach(x => x.classList.toggle('on', x === b)); sel = b; if (b) b.scrollIntoView({ block: 'nearest' }); };
  const btn = (m, t, c = '') => `<button type="button" data-m="${m}" class="${c}">${t}</button>`;
  const show = (p, first, b) => { for (const q of [pMenu, pMove, pSet, pStage, pAsk]) { q.hidden = q !== p; if (q !== p) q.textContent = ''; } cur = p; back = b || null; document.body.classList.toggle('picking', !!p); if (p) pick(first ? p.querySelector(first) : p.querySelector('button')); else sel = null; };
  const goals = () => { const s = C.goals(); return s ? `<div class="goal">${s.map(([ok, t]) => `<span class="${ok ? 'y' : ''}"><b>${ok ? '★' : '☆'}</b> ${t}</span>`).join('')}</div>` : ''; };
  const M = {
    get open() { return !!cur; }, get panel() { return cur && cur.id; },
    close() { show(null); onMap = false; },
    menu(note, first) { if (onMap) return M.mapMenu(first); say = note === undefined ? say : note; pMenu.innerHTML = `<h2>일시정지<small>${C.where()}</small></h2>${goals()}<div class="g">${btn('go', '계속하기')}${btn('save', '저장하기')}${btn('moves', '기술표 보기')}${btn('retry', '구역 처음부터')}${btn('set', '설정')}${btn('quit', '스테이지 나가기')}</div><p id="menuNote">${say}</p>`; show(pMenu, first ? `[data-m=${first}]` : null, () => C.act('go')); },
    /** 행성 지도에서 여는 메뉴 */
    mapMenu(first) { onMap = true; pMenu.innerHTML = `<h2>메뉴<small>행성 지도</small></h2><div class="g">${btn('go', '계속하기')}${btn('list', '스테이지 목록')}${btn('moves', '기술표 보기')}${btn('set', '설정')}${btn('title', '제목 화면으로')}</div><p id="menuNote">걸어가서 스테이지 앞에 서면 들어갈 수 있어요.</p>`; show(pMenu, first ? `[data-m=${first}]` : null, () => C.act('go')); },
    moves() { const k = KEYS[C.device()] || KEYS.touch, f = s => s.replace(/\{(\w+)\}/g, (_, n) => k[n]), row = ([a, b]) => `<div><span>${a}</span><span>${f(b)}</span></div>`, ab = C.ability(), L = C.abilities();
      const sub = s => k.b === 'B' ? s : s.replace(/X/g, k.x).replace(/B/g, k.b);
      pMove.innerHTML = `<h2>기술표</h2><div class="list">${ab ? `<h3>지금 능력: ${ab.name}</h3><div><span>${sub(ab.help)}</span></div>` : ''}${MOVES.map(([h, r]) => `<h3>${h}</h3>${r.map(row).join('')}`).join('')}<h3>모은 능력 ${L.length}개</h3>${L.length ? L.map(a => `<div><span style="white-space:nowrap">${a.name}</span><span>${sub(a.help)}</span></div>`).join('') : '<div><span>적을 빨아들이고 삼키면 여기에 쌓여요</span></div>'}</div><div class="foot">${btn('back', '돌아가기')}</div>`; show(pMove, null, () => M.menu(undefined, 'moves')); pMove.querySelector('.list').scrollTop = 0; },
    set(first) { const s = C.settings(); pSet.innerHTML = `<h2>설정</h2><div class="g">${btn('mute', s.mute ? '소리 꺼짐' : '소리 켜짐')}${btn('speed', `게임 속도<br>${s.speed}`)}${btn('fs', s.fs ? '전체화면 끄기' : '전체화면 켜기')}</div><div class="foot">${btn('back', '돌아가기')}</div>`; show(pSet, first ? `[data-m=${first}]` : null, () => M.menu(undefined, 'set')); },
    /** 세계마다 스테이지 고르기. at = 처음에 가리킬 스테이지 */
    stages(at, w) { fromList = true; world = w || +at[0] || 1; const rush = C.rush(), T = WORLDS.map(([a, b], i) => `<button type="button" data-w="${i + 1}" class="${C.open(`${i + 1}-1`) ? '' : 'lock'}">${a}<small>${b}</small></button>`).join('') + (rush ? `<button type="button" data-w="5">★<small>보스 이어하기</small></button>` : '');
      const cell = id => { const s = C.stage(id); return s.open ? `<button type="button" data-s="${id}" class="${s.run ? 'cur' : ''}">${id}<br>${s.name}<small>${s.run ? s.clear ? '하던 곳 · ' : '하던 곳' : ''}${s.clear ? s.stars : s.run ? '' : '새 스테이지'}</small></button>` : `<button type="button" data-s="${id}" class="lock">${id}<br>잠김<small>&nbsp;</small></button>`; };
      pStage.innerHTML = `<h2>스테이지 고르기<small>${world === 5 ? '보스 아홉과 이어서 싸워요' : `${WORLDS[world - 1][1]} · ${WORLDS[world - 1][2]} 조각`}</small></h2><div class="tabs">${T}</div><div class="g">${world === 5 ? [1, 2, 3, 4].map(k => `<button type="button" data-r="${k}">${k}세계 보스<small>${rush[k] || '첫 도전'}</small></button>`).join('') : [...Array(9)].map((_, i) => cell(`${world}-${i + 1}`)).join('')}</div><div class="foot">${btn('close', '지도로 돌아가기')}</div>`;
      pStage.querySelector(`[data-w="${world}"]`).style.borderColor = '#ffcc33'; show(pStage, w ? `[data-w="${world}"]` : `[data-s="${at}"]`, () => M.close()); },
    ask(id, list) { fromList = !!list; const s = C.stage(id); pAsk.innerHTML = `<h2>${id} ${s.name}</h2><p>${s.run}까지 했어요. 어떻게 할까요?</p><div class="g" style="width:min(420px,100%);grid-template-columns:1fr 1fr">${`<button type="button" data-go="${id}">이어서 하기</button><button type="button" data-new="${id}">처음부터</button>`}</div><div class="foot">${btn('back', '돌아가기')}</div>`; show(pAsk, null, () => fromList ? M.stages(id) : M.close()); },
    press(b) { const d = b.dataset; C.sfx.flap();
      if (d.w) { if (b.classList.contains('lock')) return C.toast('아직 갈 수 없는 세계예요'); return M.stages(`${d.w}-1`, +d.w); }
      if (d.s) { if (b.classList.contains('lock')) return C.toast('앞 스테이지를 먼저 깨야 열려요'); const s = C.stage(d.s); return s.run ? M.ask(d.s, true) : (show(null), C.start(d.s, true)); }
      if (d.r) { show(null); return C.startRush(+d.r); }
      if (d.go || d.new) { show(null); return C.start(d.go || d.new, !!d.new); }
      if (d.m === 'back') return back && back(); if (d.m === 'close') return M.close(); if (d.m === 'list') return M.stages(C.at());
      if (d.m === 'moves') return M.moves(); if (d.m === 'set') return M.set(); C.act(d.m); },
    /** 키보드와 게임패드로 고르기 */
    key(I) { const L = btns(); if (!L.length) return; if (!L.includes(sel)) pick(L[0]);
      if (I.pressed('start') || I.pressed('b')) { C.sfx.flap(); return back && back(); } if (I.pressed('a')) return M.press(sel);
      const list = cur.querySelector('.list'); for (const [k, x, y] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) { if (list && y && I.held[k]) list.scrollTop += y * 9; if (!I.pressed(k)) continue; const c = sel.getBoundingClientRect(), X = c.left + c.width / 2, Y = c.top + c.height / 2; let best = null, bd = 1e9;
        for (const b of L) if (b !== sel) { const r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - X, dy = r.top + r.height / 2 - Y, f = dx * x + dy * y; if (f < 8) continue; const d = f + Math.abs(x ? dy : dx) * 2.4; if (d < bd) { bd = d; best = b; } } if (best) { pick(best); C.sfx.flap(); } } },
  };
  for (const p of [pMenu, pMove, pSet, pStage, pAsk]) p.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); C.init(); pick(b); M.press(b); } });
  return M;
}
