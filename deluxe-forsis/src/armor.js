// 갑옷 조각 모으기: 제 모습을 찾은 보스 아홉, 갑옷 조각 아홉, 구해 주는 장면과 모음 화면 (모두 Canvas2D)
import { view, PLACE } from './scene.js';
import { friend } from './bossart.js';
import { SEA_DRAW } from './seaboss.js';
import { rnd, clamp, glow, stars, gold, silver } from './story.js';
const TAU = Math.PI * 2, OL = '#4a2a10', ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };   // 살짝 튀며 멈춘다

export const PARTS = [
  { id: '1-1', part: '다리 보호대', got: '다리 보호대를 되찾았어요!', who: '밭지기 허수아비', say: '새들아, 미안해. 이제 대포는 안 쏠게.', bg: ['#6ec2f4', '#cdeeff', '#fff3c4', '#5cc05c', '#9a6236'] },
  { id: '1-2', part: '장갑', got: '장갑을 되찾았어요!', who: '설원의 눈털보', say: '얘들아, 이제 다시 눈싸움하자!', bg: ['#7ab4ea', '#c8e4fa', '#f4faff', '#f4faff', '#a8c0dc'] },
  { id: '1-3', part: '허리띠', got: '허리띠를 되찾았어요!', who: '사막 안내자 선인장', say: '물은 저쪽이야. 가시는 조심하고.', bg: ['#5cb4e4', '#ffe2ac', '#ffd08a', '#f0cc80', '#c88a48'] },
  { id: '1-4', part: '오른쪽 어깨', got: '오른쪽 어깨 갑옷을 되찾았어요!', who: '화산 돌지기', say: '휴, 이제 좀 식었네.', bg: ['#5a4a7c', '#c87a6a', '#ffc48a', '#6e5a58', '#43363a'] },
  { id: '1-5', part: '왼쪽 어깨', got: '왼쪽 어깨 갑옷을 되찾았어요!', who: '숲 잔치 임금님', say: '잔치를 다시 열자! 너도 꼭 와라.', bg: ['#3c9a90', '#a0dcb4', '#e8f8c4', '#4cb45c', '#7a5230'] },
  { id: '1-6', part: '등판', got: '등판을 되찾았어요!', who: '단비 구름', say: '무서웠지? 이번엔 단비를 내려 줄게.', bg: ['#4a9cf0', '#a4d8ff', '#ffffff', '#f6fbff', '#bcd8f4'] },
  { id: '1-7', part: '투구', got: '투구를 되찾았어요!', who: '저택의 사서', say: '책에 네 이야기가 있어. 마지막 장만 비었네.', bg: ['#2c2458', '#6a4c98', '#e0a884', '#6a5488', '#3c2e50'] },
  { id: '1-8', part: '가슴판', got: '가슴판을 되찾았어요!', who: '수호기사', say: '이번에는, 끝까지 지키겠다.', bg: ['#262a66', '#7a5ca0', '#ffb890', '#8a82a4', '#4c4666'] },
  { id: '1-9', part: '심장 보석', got: '심장 보석을 되찾았어요!', who: '동굴지기 골렘', say: '이 보석이 너를 보고 웃는구나.', bg: ['#142050', '#3468a4', '#94e4f4', '#5a80b4', '#2c4474'] },
  { id: '2-1', part: '손잡이', got: '손잡이를 되찾았어요!', who: '바다 안내원 문어', say: '길 잃은 배는 내가 안내하지.', bg: ['#4cc8ea', '#2f9fe0', '#7fe0f4', '#ffe2a4', '#d8a45c'], pal: 'octo' },
  { id: '2-2', part: '팔 끈', got: '팔 끈을 되찾았어요!', who: '보물선 지기 소라게', say: '보물은 나눠야 더 반짝이지.', bg: ['#2a5a80', '#3a84a8', '#8ad0dc', '#b08a5a', '#6a4a30'], pal: 'crab' },
  { id: '2-3', part: '아래판', got: '아래판을 되찾았어요!', who: '해초 숲 정원사', say: '숲이 다시 살랑살랑 춤추네.', bg: ['#1f7a6a', '#3aa880', '#b0f0b8', '#4a9a5a', '#2a5a3a'], pal: 'kelp' },
  { id: '2-4', part: '왼쪽 판', got: '왼쪽 판을 되찾았어요!', who: '조개 마을 여왕님', say: '네 용기가 진주보다 빛나는구나.', bg: ['#6a8ae0', '#b0a0f0', '#ffd8ec', '#f8d0e0', '#c890b0'], pal: 'pearl' },
  { id: '2-5', part: '오른쪽 판', got: '오른쪽 판을 되찾았어요!', who: '심해 등대지기 아귀', say: '이 등불로 이제 길을 비출게.', bg: ['#0a1030', '#142a5a', '#2a5a8a', '#24406a', '#142440'], pal: 'angler' },
  { id: '2-6', part: '위판', got: '위판을 되찾았어요!', who: '얼음 바다 고래 할아버지', say: '배 속을 간지럽힌 게 너였구나!', bg: ['#5a9ad8', '#a8dcf4', '#f0fcff', '#e8f6ff', '#9cc4e0'], pal: 'whale' },
  { id: '2-7', part: '테두리', got: '테두리를 되찾았어요!', who: '도시 순찰 상어', say: '태엽을 풀어 줘서 고마워.', bg: ['#2a4a6a', '#4a8a9a', '#a8dcc8', '#7a90a0', '#4a5a6a'], pal: 'shark' },
  { id: '2-8', part: '가운데 문양', got: '가운데 문양을 되찾았어요!', who: '용궁 수문장', say: '이 문은 너에게 늘 열려 있다.', bg: ['#1a4a8a', '#3a90b8', '#ffe0a0', '#e8c060', '#a87830'], pal: 'guard' },
  { id: '2-9', part: '바다 보석', got: '바다 보석을 되찾았어요!', who: '파도지기 바다뱀', say: '폭풍이 그쳤구나. 고맙다.', bg: ['#2a2a5a', '#4a6aa0', '#ffd8a0', '#6a90b0', '#34506e'], pal: 'serpent' },
  { id: '3-1', part: '칼자루 끝', got: '칼자루 끝을 되찾았어요!', who: '운석 밭지기 두더지', say: '땅속이 캄캄했어. 별이 이렇게 예뻤구나!', bg: ['#1a1240', '#4a3a80', '#c8a0e0', '#a89cc8', '#5c5474'], pal: 'mole' },
  { id: '3-2', part: '손잡이', got: '손잡이를 되찾았어요!', who: '고철 사막 고물장수', say: '쓸모없는 물건은 없어. 너도, 나도!', bg: ['#4a3a6a', '#a87a80', '#ffd0a0', '#c89a6a', '#7a5040'], pal: 'scorp' },
  { id: '3-3', part: '손잡이 끈', got: '손잡이 끈을 되찾았어요!', who: '톱니 공장 공장장', say: '오늘은 모두 쉬는 날로 하자!', bg: ['#3a3a5a', '#7a7a90', '#ffe0a0', '#8a8aa0', '#4a4a60'], pal: 'foreman' },
  { id: '3-4', part: '왼쪽 날밑', got: '왼쪽 날밑을 되찾았어요!', who: '네온 도시 배달부', say: '이제 급할 땐 나를 불러 줘!', bg: ['#1a1040', '#6a2a80', '#ff8ac8', '#4a3a70', '#2a2048'], pal: 'racer' },
  { id: '3-5', part: '오른쪽 날밑', got: '오른쪽 날밑을 되찾았어요!', who: '정거장 안내 인공지능', say: '오류를 고쳤습니다. 고맙습니다, 친구.', bg: ['#0a1030', '#2a3a70', '#a0d0ff', '#8a9ab8', '#4a5670'], pal: 'core' },
  { id: '3-6', part: '칼날 뿌리', got: '칼날 뿌리를 되찾았어요!', who: '거울 미로 요정', say: '거울 속 네가 먼저 웃던걸?', bg: ['#2a2a5a', '#7a8ac8', '#e8f0ff', '#a8b0d8', '#5a6090'], pal: 'witch' },
  { id: '3-7', part: '칼날 가운데', got: '칼날 가운데를 되찾았어요!', who: '숲지기 하얀 늑대', say: '어둠 속에서도 길은 있단다.', bg: ['#0c1430', '#24405a', '#a0d8c0', '#3a5a5a', '#1e2e3a'], pal: 'wolf' },
  { id: '3-8', part: '칼끝', got: '칼끝을 되찾았어요!', who: '옛 솔라 근위대장', say: '수호기사는 탑 꼭대기에 있다. 서둘러라.', bg: ['#1a1030', '#4a2a60', '#e0a0a0', '#6a5a80', '#3a2e50'], pal: 'guard38' },
  { id: '3-9', part: '달빛 보석', got: '달빛 보석을 되찾았어요!', who: '또 하나의 나', say: '이제 같이 가자.', bg: ['#0a0820', '#2a2060', '#c0c8ff', '#5a5a90', '#2a2a50'], pal: 'shade' },
  { id: '4-1', part: '첫째 빛 조각', got: '첫째 빛 조각을 얻었어요!', who: '별 씨앗 애벌레', say: '배가 고팠을 뿐이야. 별은 돌려줄게.', bg: ['#05050f', '#1c1a4a', '#5a4a90', '#e0a83a', '#3c3a66'], pal: 'worm' },
  { id: '4-2', part: '둘째 빛 조각', got: '둘째 빛 조각을 얻었어요!', who: '꿈속의 허수아비', say: '거꾸로 보니 하늘도 밭 같구나!', bg: ['#2a5a4a', '#6ab07a', '#e8f0a0', '#5a8a4a', '#2a3a3a'], pal: 'crook' },
  { id: '4-3', part: '셋째 빛 조각', got: '셋째 빛 조각을 얻었어요!', who: '별빛 해파리', say: '내 번개는 원래 길을 비추는 빛이야.', bg: ['#0a1a4a', '#2a5aa0', '#a0e0ff', '#3a6ab0', '#1a2a60'], pal: 'jellyq' },
  { id: '4-4', part: '넷째 빛 조각', got: '넷째 빛 조각을 얻었어요!', who: '옛 공장 거인', say: '이제 서두르지 않을래. 같이 쉬자.', bg: ['#1a1a30', '#5a4a5a', '#ffc890', '#6a6a80', '#3a3a50'], pal: 'giant' },
  { id: '4-5', part: '다섯째 빛 조각', got: '다섯째 빛 조각을 얻었어요!', who: '작은 별의 왕', say: '다시 빛나는 건 이렇게 따뜻하구나.', bg: ['#0a0820', '#3a2a5a', '#ffb87a', '#5a4a70', '#2a2040'], pal: 'starking' },
  { id: '4-6', part: '여섯째 빛 조각', got: '빛 조각을 얻고, 수호기사를 구했어요!', who: '시계탑 지기', say: '네 친구를 가둬서 미안해. 자, 문을 열게.', bg: ['#141a30', '#4a5a7a', '#ffe0a0', '#6a7a90', '#3a4458'], pal: 'warden' },
  { id: '4-7', part: '일곱째 빛 조각', got: '일곱째 빛 조각을 얻었어요!', who: '별똥별 쌍둥이', say: '우리 둘이 함께면 하나도 안 무서워!', bg: ['#04040c', '#1a1a40', '#6a6ac0', '#3a3a70', '#1a1a38'], pal: 'twins' },
  { id: '4-8', part: '여덟째 빛 조각', got: '여덟째 빛 조각을 얻었어요!', who: '하늘 문지기', say: '어서 와. 문은 늘 열려 있어야지.', bg: ['#0c0c24', '#3a3a7a', '#ffe8b0', '#6a6aa0', '#34345e'], pal: 'gatekeeper' },
  { id: '4-9', part: '빛의 핵', got: '빛의 핵을 되찾았어요!', who: '작은 그늘 이클립', say: '…고마워. 나의 빛.', bg: ['#1a1a4a', '#5a5ab0', '#fff0c0', '#7a7ad0', '#3a3a80'], pal: 'eclipse' }
];

/* ---------- 갑옷 조각 (한 벌로 맞췄을 때의 자리에 그린다. 가운데가 0,0, 높이 약 130) ---------- */
/** 보물 묶음: 0 갑옷(1세계) · 1 방패(2세계). 번호 k의 묶음은 k/9, 그 안의 자리는 k%9 */
/** 빛 조각에 담긴 이클립의 기억 */
const MEMO = ['나는 그림자를 돌봤어', '모두 빛만 좋아했지', '아무도 쉬러 오지 않았어', '그래서 문을 닫았어', '빛을 버리면 편할 줄 알았어', '배가 더 고파졌어', '별을 삼켜도 추웠어', '누가 와 주길 기다렸어'];
export const KITS = [
  { name: '갑옷', title: '빛의 갑옷', done: '금 간 갑옷 완성!', say: '금이 가 있지만, 꽤 든든해요.', next: ['다음 목적지는', '바다의 위성 마레온'], perk: n => [`최대 체력 ${100 + 10 * Math.floor(n / 3)}`, n < 9 ? `${3 - n % 3}개 더 모으면 체력이 늘어요` : ''] },
  { name: '방패', title: '빛의 방패', done: '금 간 방패 완성!', say: '막으면 날아온 것을 튕겨 내요.', next: ['다음 목적지는', '그림자의 위성 베리온'], perk: n => [n < 3 ? '아직 힘이 깨어나기 전' : n < 6 ? '막을 때 피해가 절반!' : n < 9 ? '작은 공격은 다 막아요!' : '막으면 되돌려 줘요!', n < 9 ? `${3 - n % 3}개 더 모으면 더 단단해져요` : ''] },
  { name: '검', title: '빛의 검', done: '금 간 검 완성!', say: '휘두르면 빛의 칼날이 날아가요.', next: ['다음 목적지는', '검은 구멍 녹스'], perk: n => [n < 3 ? '아직 힘이 깨어나기 전' : n < 6 ? '연속 공격 끝에 빛의 칼날!' : n < 9 ? '칼날이 멀리 날아가요!' : '칼날이 적을 뚫고 가요!', n < 9 ? `${3 - n % 3}개 더 모으면 더 날카로워져요` : ''] },
  { name: '빛', title: '빛의 조각', done: '빛이 모두 모였어요!', say: '흩어진 빛이 하나가 됐어요.', next: ['이제', '모두의 별로'], perk: n => [n < 2 ? '하나 더 모으면 체력 +5!' : `최대 체력 +${5 * Math.floor(Math.min(8, n) / 2)}`, n > 0 && n < 9 ? '이클립의 기억: ' + MEMO[n - 1] : ''] }
];
const AT = [[0, 47], [0, 12], [0, 23], [27, -21], [-27, -21], [0, -8], [0, -47], [0, 0], [0, -4], [0, 6], [0, 6], [0, 44], [-20, 2], [20, 2], [0, -34], [0, 0], [0, -4], [0, -4], [0, 60], [0, 44], [8, 52], [-17, 28], [17, 28], [0, 13], [0, -14], [0, -48], [0, 29]];
const PIECE_S = [1.05, 1.15, 1.3, 1.6, 1.6, .7, 1.12, .92, 2.3, 1.6, 1.6, 1.5, 1.15, 1.15, 1.35, .82, 1.5, 2.6, 2.3, 1.8, 1.5, 1.4, 1.4, 1.6, 1.25, 1.2, 2.5];
const ORDER1 = [5, 0, 7, 2, 8, 1, 3, 4, 6], ORDER2 = [9, 10, 11, 12, 13, 14, 15, 16, 17], ORDER3 = [19, 20, 18, 23, 24, 25, 21, 22, 26], ORDER4 = [27, 28, 29, 30, 31, 32, 33, 34, 35];
for (let i = 0; i < 9; i++) { const a = i * TAU / 8 - TAU / 4; AT.push(i < 8 ? [Math.cos(a) * 36, Math.sin(a) * 36] : [0, 0]); PIECE_S.push(i < 8 ? 1.5 : 1.7); }
const blue = (g, y0, y1) => { const q = g.createLinearGradient(-30, y0, 20, y1); q.addColorStop(0, '#d8f8ff'); q.addColorStop(.45, '#6cc4ee'); q.addColorStop(1, '#2a72c0'); return q; };
/** 방패 바깥선 */
const shieldPath = (g, m = 0) => { g.beginPath(); g.moveTo(0, -56 + m); g.quadraticCurveTo(24, -46 + m, 46 - m, -48 + m); g.quadraticCurveTo(50 - m, 24, 0, 66 - m * 1.3); g.quadraticCurveTo(-50 + m, 24, -46 + m, -48 + m); g.quadraticCurveTo(-24, -46 + m, 0, -56 + m); g.closePath(); };
function shieldPiece(g, k) {
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#123058'; g.lineWidth = 1.7; const fs = c => { g.fillStyle = c; g.fill(); g.stroke(); };
  if (k === 0) { g.beginPath(); g.roundRect(-14, -1, 28, 9, 4.5); fs(gold(g, -1, 8)); for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 14, 3.5, 6.5, 0, TAU); fs(silver(g, -3, 10)); } }
  else if (k === 1) { g.beginPath(); g.moveTo(-20, -8); g.quadraticCurveTo(0, -18, 20, -8); g.lineTo(20, 2); g.quadraticCurveTo(0, -7, -20, 2); g.closePath(); fs('#a85a34'); g.beginPath(); g.moveTo(-20, 12); g.quadraticCurveTo(0, 4, 20, 12); g.lineTo(20, 22); g.quadraticCurveTo(0, 14, -20, 22); g.closePath(); fs('#a85a34'); g.beginPath(); g.roundRect(-6, -14, 12, 9, 2); fs(gold(g, -14, -5)); }
  else if (k <= 5) { g.save(); shieldPath(g, 3); g.clip(); g.beginPath(); if (k === 2) { g.moveTo(-50, 18); g.lineTo(0, 32); g.lineTo(50, 18); g.lineTo(50, 70); g.lineTo(-50, 70); } else if (k === 3) { g.moveTo(-50, -20); g.lineTo(0, -14); g.lineTo(0, 32); g.lineTo(-50, 18); } else if (k === 4) { g.moveTo(50, -20); g.lineTo(0, -14); g.lineTo(0, 32); g.lineTo(50, 18); } else { g.moveTo(-50, -20); g.lineTo(0, -14); g.lineTo(50, -20); g.lineTo(50, -70); g.lineTo(-50, -70); } g.closePath(); fs(k === 3 ? blue(g, -20, 60) : k === 4 ? blue(g, -60, 34) : k === 2 ? blue(g, 0, 80) : blue(g, -56, -4)); g.restore();
    g.save(); g.beginPath(); if (k === 2) g.rect(-60, 17, 120, 60); else if (k === 5) g.rect(-60, -70, 120, 53); else g.rect(k === 3 ? -60 : 0, -20, 60, 50); g.clip(); shieldPath(g, 3); g.stroke(); g.restore(); }
  else if (k === 6) { shieldPath(g); g.moveTo(0, -46); const m = 9; g.moveTo(0, -56 + m); g.quadraticCurveTo(-24, -46 + m, -46 + m, -48 + m); g.quadraticCurveTo(-50 + m, 24, 0, 66 - m * 1.3); g.quadraticCurveTo(50 - m, 24, 46 - m, -48 + m); g.quadraticCurveTo(24, -46 + m, 0, -56 + m); fs(gold(g, -56, 66)); g.fillStyle = '#fff6c8'; for (const [x, y] of [[-37, -40], [37, -40], [-31, 20], [31, 20], [0, 52]]) { g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); } }
  else if (k === 7) { for (let i = 0; i < 8; i++) { g.save(); g.translate(0, -4); g.rotate(i * TAU / 8); g.beginPath(); g.moveTo(-4.5, -12); g.lineTo(0, -25); g.lineTo(4.5, -12); g.closePath(); fs(gold(g, -25, -10)); g.restore(); } g.beginPath(); g.arc(0, -4, 14, 0, TAU); fs(gold(g, -18, 10)); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, 1); g.quadraticCurveTo(-5, -4, 0, 1); g.quadraticCurveTo(5, 6, 9, 1); g.stroke(); }
  else { g.beginPath(); g.moveTo(0, -15); g.bezierCurveTo(12, -2, 8, 7, 0, 7); g.bezierCurveTo(-8, 7, -12, -2, 0, -15); g.closePath(); const q = g.createLinearGradient(0, -15, 0, 7); q.addColorStop(0, '#e8ffff'); q.addColorStop(.5, '#4ad4f8'); q.addColorStop(1, '#1a6ad0'); fs(q); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-3, -2, 1.8, 3, .3, 0, TAU); g.fill(); }
}
/** 검 조각: 위로 세운 칼 한 자루 (칼끝 -66, 칼자루 끝 66) */
function swordPiece(g, k) {
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#2a1a58'; g.lineWidth = 1.7; const fs = c => { g.fillStyle = c; g.fill(); g.stroke(); }, steel = (y0, y1) => { const q = g.createLinearGradient(-12, y0, 12, y0 + 4); q.addColorStop(0, '#f4f0ff'); q.addColorStop(.48, '#c8c4f0'); q.addColorStop(.52, '#9a94d8'); q.addColorStop(1, '#7a70c0'); return q; };
  if (k === 0) { g.beginPath(); g.arc(0, 60, 8, 0, TAU); fs(gold(g, 52, 68)); g.beginPath(); g.arc(0, 60, 3.6, 0, TAU); fs('#8a6af0'); g.fillStyle = '#fff'; g.beginPath(); g.arc(-1.2, 58.6, 1.1, 0, TAU); g.fill(); }
  else if (k === 1) { g.beginPath(); g.roundRect(-5, 33, 10, 22, 3); fs('#4a3a8a'); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-3, 35, 2, 18); }
  else if (k === 2) { for (const y of [37, 43, 49]) { g.beginPath(); g.moveTo(-6, y + 3); g.lineTo(6, y - 2); g.lineTo(6, y + 1.6); g.lineTo(-6, y + 6.6); g.closePath(); fs('#ff7ab0'); } g.beginPath(); g.moveTo(5, 50); g.quadraticCurveTo(18, 48, 16, 58); g.quadraticCurveTo(15, 64, 23, 66); g.lineTo(18, 70); g.quadraticCurveTo(9, 66, 11, 58); g.quadraticCurveTo(11, 53, 5, 54); g.closePath(); fs('#ff7ab0'); }
  else if (k === 3 || k === 4) { const d = k === 3 ? -1 : 1; g.beginPath(); g.moveTo(0, 24); g.lineTo(d * 14, 24); g.quadraticCurveTo(d * 26, 24, d * 32, 13); g.quadraticCurveTo(d * 36, 28, d * 24, 34); g.quadraticCurveTo(d * 14, 38, 0, 35); g.closePath(); fs(gold(g, 14, 38)); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(d * 17, 27.4, 6, 1.5, d * -.1, 0, TAU); g.fill(); }
  else if (k <= 7) { g.beginPath(); if (k === 5) { g.moveTo(-10, 25); g.lineTo(-11, 3); g.lineTo(-4, 0); g.lineTo(3, 4); g.lineTo(11, 0); g.lineTo(10, 25); } else if (k === 6) { g.moveTo(-11, 3); g.lineTo(-11, -29); g.lineTo(-3, -33); g.lineTo(4, -28); g.lineTo(11, -32); g.lineTo(11, 0); g.lineTo(3, 4); g.lineTo(-4, 0); } else { g.moveTo(-11, -29); g.lineTo(-10, -48); g.quadraticCurveTo(-7, -60, 0, -67); g.quadraticCurveTo(7, -60, 10, -48); g.lineTo(11, -32); g.lineTo(4, -28); g.lineTo(-3, -33); } g.closePath(); fs(steel(-66, 25)); g.save(); g.clip(); g.fillStyle = 'rgba(120,230,255,.55)'; g.fillRect(-1.6, -56, 3.2, 90); g.restore(); }
  else { g.beginPath(); g.arc(0, 29, 7.6, 0, TAU); const q = g.createRadialGradient(-2, 26, 1, 0, 29, 8); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, '#b8c8ff'); q.addColorStop(1, '#5a5ae0'); fs(q); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(.6, 29, 4.4, -1.9, 1.9); g.quadraticCurveTo(3, 29, -.8, 24.9); g.fill(); }
}
/** 빛 조각: 여덟 갈래로 빛나는 조각과 가운데 핵 */
function lightPiece(g, k) {
  g.lineJoin = 'round'; g.strokeStyle = '#7a4a10'; g.lineWidth = 1.7; if (k < 8) { g.save(); g.rotate(k * TAU / 8); const q = g.createLinearGradient(-9, -54, 9, -18); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, k % 2 ? '#ffe27a' : '#a8f0ff'); q.addColorStop(1, k % 2 ? '#f0a02a' : '#4a9ae0'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -58); g.lineTo(11, -34); g.lineTo(5, -17); g.lineTo(-5, -17); g.lineTo(-11, -34); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(0, -55); g.lineTo(-8, -34); g.lineTo(-1, -34); g.closePath(); g.fill(); g.restore(); }
  else { const q = g.createRadialGradient(-4, -4, 1, 0, 0, 16); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, '#fff0a0'); q.addColorStop(1, '#ffa83a'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 2.4 : 9, a = i * TAU / 8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
}
function piece(g, k, icon = false) {
  if (k >= 27) return lightPiece(g, k - 27);
  if (k >= 18) return swordPiece(g, k - 18);
  if (k >= 9) return shieldPiece(g, k - 9);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = OL; g.lineWidth = 1.7;
  const fs = c => { g.fillStyle = c; g.fill(); g.stroke(); };
  if (k === 0) for (const d of [-1, 1]) {   // 다리 보호대
    g.beginPath(); g.moveTo(d * 5, 32); g.lineTo(d * 18, 32); g.quadraticCurveTo(d * 20, 46, d * 18, 56); g.lineTo(d * 5, 56); g.quadraticCurveTo(d * 3, 44, d * 5, 32); g.closePath(); fs(silver(g, 32, 56));
    g.beginPath(); g.ellipse(d * 11.5, 33, 8, 5.5, 0, 0, TAU); fs(gold(g, 27, 39));
    g.beginPath(); g.moveTo(d * 4, 55); g.quadraticCurveTo(d * 24, 50, d * 27, 63); g.lineTo(d * 4, 63); g.closePath(); fs(gold(g, 52, 63));
  } else if (k === 1) for (const d of [-1, 1]) {   // 장갑 (조각 그림에서는 두 짝을 가까이 붙인다)
    g.save(); if (icon) g.translate(-d * 27, 0);
    g.beginPath(); g.moveTo(d * 32, -3); g.lineTo(d * 47, 0); g.lineTo(d * 45, 14); g.lineTo(d * 33, 13); g.closePath(); fs(silver(g, -3, 14));
    g.beginPath(); g.ellipse(d * 39, 20, 9, 8.5, 0, 0, TAU); fs(gold(g, 11, 29));
    g.lineWidth = 1.1; for (const o of [-3.5, 0, 3.5]) { g.beginPath(); g.moveTo(d * 39 + o, 21); g.lineTo(d * 39 + o, 27); g.stroke(); } g.lineWidth = 1.7;
    g.beginPath(); g.ellipse(d * 39.5, -1, 9, 3.4, d * .15, 0, TAU); fs(gold(g, -5, 3)); g.restore();
  } else if (k === 2) {   // 허리띠
    g.beginPath(); g.moveTo(-18, 19); g.quadraticCurveTo(0, 25, 18, 19); g.lineTo(17, 27); g.quadraticCurveTo(0, 33, -17, 27); g.closePath(); fs('#a85a34');
    g.beginPath(); g.roundRect(-7, 18.5, 14, 12, 3); fs(gold(g, 18, 31)); g.beginPath(); g.arc(0, 24.5, 2.8, 0, TAU); fs('#7fe8ff');
  } else if (k === 3 || k === 4) {   // 어깨
    const d = k === 3 ? 1 : -1; g.beginPath(); g.moveTo(d * 15, -14); g.quadraticCurveTo(d * 13, -31, d * 27, -31); g.quadraticCurveTo(d * 42, -30, d * 41, -11); g.quadraticCurveTo(d * 29, -17, d * 15, -14); g.closePath(); fs(gold(g, -31, -11));
    g.beginPath(); g.moveTo(d * 19, -21); g.quadraticCurveTo(d * 29, -28, d * 37, -19); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.stroke(); g.strokeStyle = OL; g.lineWidth = 1.7;
    g.beginPath(); g.moveTo(d * 27, -31); g.lineTo(d * 31, -40); g.lineTo(d * 34, -29); g.closePath(); fs(silver(g, -40, -29));
  } else if (k === 5) {   // 등판: 뒤에서 펼쳐진 작은 빛의 날개
    for (const d of [-1, 1]) for (const [a, L] of [[.15, 44], [-.28, 48], [-.72, 44]]) { g.save(); g.translate(d * 8, -8); g.scale(d, 1); g.rotate(a); g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(L * .6, -11, L, -2); g.quadraticCurveTo(L * .6, 7, 0, 6); g.closePath(); fs(silver(g, -10, 8)); g.restore(); }
    g.beginPath(); g.roundRect(-15, -24, 30, 32, 8); fs(gold(g, -24, 8));
  } else if (k === 6) {   // 투구
    g.beginPath(); g.moveTo(-17, -33); g.quadraticCurveTo(-19, -61, 0, -62); g.quadraticCurveTo(19, -61, 17, -33); g.quadraticCurveTo(12, -29, 9, -33); g.lineTo(9, -43); g.quadraticCurveTo(0, -47, -9, -43); g.lineTo(-9, -33); g.quadraticCurveTo(-12, -29, -17, -33); g.closePath(); fs(silver(g, -62, -30));
    g.beginPath(); g.moveTo(-18, -46); g.quadraticCurveTo(0, -53, 18, -46); g.lineTo(18, -41); g.quadraticCurveTo(0, -48, -18, -41); g.closePath(); fs(gold(g, -52, -41));
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 16, -46); g.quadraticCurveTo(d * 30, -52, d * 29, -67); g.quadraticCurveTo(d * 21, -62, d * 15, -55); g.closePath(); fs(gold(g, -67, -46)); }
    g.beginPath(); g.moveTo(0, -72); g.lineTo(5, -60); g.lineTo(0, -49); g.lineTo(-5, -60); g.closePath(); fs('#7fe8ff');
  } else if (k === 7) {   // 가슴판
    g.beginPath(); g.moveTo(-17, -24); g.quadraticCurveTo(0, -13, 17, -24); g.quadraticCurveTo(24, -4, 17, 21); g.quadraticCurveTo(0, 28, -17, 21); g.quadraticCurveTo(-24, -4, -17, -24); g.closePath(); fs(silver(g, -24, 25));
    g.strokeStyle = 'rgba(110,140,190,.75)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-15, 8); g.quadraticCurveTo(0, 14, 15, 8); g.moveTo(0, 5); g.lineTo(0, 20); g.stroke();
    g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-17, -24); g.quadraticCurveTo(0, -13, 17, -24); g.lineTo(18.5, -18); g.quadraticCurveTo(0, -7, -18.5, -18); g.closePath(); fs(gold(g, -24, -9));
  } else {   // 심장 보석
    g.beginPath(); g.moveTo(0, 5); g.bezierCurveTo(-14, -5, -8, -16, 0, -9.5); g.bezierCurveTo(8, -16, 14, -5, 0, 5); g.closePath(); const q = g.createLinearGradient(0, -14, 0, 5); q.addColorStop(0, '#ffb0c0'); q.addColorStop(.5, '#ff5a78'); q.addColorStop(1, '#c0204a'); fs(q);
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-4, -8.5, 2, 1.3, -.5, 0, TAU); g.fill();
  }
}
/** 조각 하나를 그림표처럼 그린다 (x, y가 가운데, 지름 약 44·s) */
export function drawPart(g, k, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); const q = s * PIECE_S[k] * .8; g.scale(q, q); g.translate(-AT[k][0], -AT[k][1]); piece(g, k, true); g.restore(); }
// 아직 못 찾은 조각은 어두운 그림자로 자리만 보여 준다
const GHOST = [];
function ghost(k) { let c = GHOST[k]; if (c) return c; c = GHOST[k] = document.createElement('canvas'); c.width = 480; c.height = 600; const q = c.getContext('2d'); q.translate(240, 320); q.scale(4, 4); piece(q, k); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#5c6c98'; q.fillRect(0, 0, 480, 600); return c; }
/** 갑옷 한 벌: mask에 든 조각만 색이 있다. hide = 아직 날아오는 조각 */
export function drawSuit(g, mask, x, y, s, { hide = -1, crack = false, kit = 0 } = {}) {
  const ORDER = [ORDER1, ORDER2, ORDER3, ORDER4][kit], has = k => mask >> (k - kit * 9) & 1;
  g.save(); g.translate(x, y); g.scale(s, s);
  g.globalAlpha = .3; for (const k of ORDER) if (!has(k) || k === hide) g.drawImage(ghost(k), -60, -80, 120, 150); g.globalAlpha = 1;
  for (const k of ORDER) if (has(k) && k !== hide) piece(g, k);
  if (crack && kit === 2) { g.strokeStyle = '#4a3a90'; g.lineWidth = 1.3; g.lineJoin = 'round'; for (const L of [[[-10, -20], [-4, -16], [-6, -8], [1, -3]], [[9, 14], [4, 10], [6, 4]], [[-7, -52], [-2, -48], [-3, -42]]]) { g.beginPath(); L.forEach(([a, b]) => g.lineTo(a, b)); g.stroke(); } }
  else if (crack && kit) { g.strokeStyle = '#1a3a66'; g.lineWidth = 1.3; g.lineJoin = 'round'; for (const L of [[[26, -40], [20, -28], [27, -18], [22, -6]], [[-32, 14], [-24, 20], [-27, 30], [-18, 40]], [[8, 58], [4, 48], [10, 40]]]) { g.beginPath(); L.forEach(([a, b]) => g.lineTo(a, b)); g.stroke(); } }
  else if (crack) { g.strokeStyle = '#6a4a2a'; g.lineWidth = 1.3; g.lineJoin = 'round'; for (const L of [[[12, -14], [7, -6], [12, 0], [8, 9], [12, 17]], [[-14, 3], [-9, 8], [-12, 16]], [[8, -60], [5, -54], [9, -50]], [[-33, -28], [-29, -22], [-34, -17]], [[14, 36], [10, 43], [14, 50]]]) { g.beginPath(); L.forEach(p => g.lineTo(...p)); g.stroke(); } }
  g.restore();
}

/* ---------- 제 모습을 찾은 친구들 (발밑이 0,0, 키 약 80) ---------- */
function eyes(g, x, y, d, r, t, c = '#2a1a20') {   // 웃는 눈과 뜬 눈을 번갈아
  const happy = t % 160 > 96; for (const k of [-1, 1]) {
    if (happy) { g.strokeStyle = c; g.lineWidth = r * .62; g.lineCap = 'round'; g.beginPath(); g.arc(x + k * d, y + r * .5, r, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
    else { g.fillStyle = c; g.beginPath(); g.ellipse(x + k * d, y, r * .78, r * 1.1, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + k * d + r * .25, y - r * .42, r * .34, 0, TAU); g.fill(); }
  }
}
function smile(g, x, y, r, c = '#2a1a20', open = false) { g.beginPath(); if (open) { g.arc(x, y, r, 0, Math.PI); g.closePath(); g.fillStyle = '#8a2a3a'; g.fill(); g.strokeStyle = c; g.lineWidth = r * .28; g.stroke(); } else { g.arc(x, y - r * .5, r, Math.PI * .15, Math.PI * .85); g.strokeStyle = c; g.lineWidth = r * .34; g.lineCap = 'round'; g.stroke(); } }
function cheeks(g, x, y, d, r) { g.fillStyle = 'rgba(255,120,140,.5)'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(x + k * d, y, r, r * .6, 0, 0, TAU); g.fill(); } }
const FR = [
  (g, t, fs) => {   // 허수아비: 대포 대신 멜빵바지, 어깨에 새
    g.beginPath(); g.rect(-3, -26, 6, 26); fs('#8a5a30'); const w = Math.sin(t * .07) * .12;
    for (const d of [-1, 1]) { g.save(); g.translate(d * 12, -44); g.rotate(d * (-.12 + w)); g.beginPath(); g.moveTo(0, -5); g.lineTo(d * 24, -4); g.lineTo(d * 24, 5); g.lineTo(0, 6); g.closePath(); fs('#d8504a'); g.fillStyle = '#f0cc6a'; g.strokeStyle = '#a87a2a'; g.lineWidth = 1; for (const a of [-3, 0, 3]) { g.beginPath(); g.moveTo(d * 24, a - 1.5); g.lineTo(d * 32, a * 1.8); g.lineTo(d * 24, a + 1.5); g.fill(); g.stroke(); } g.restore(); }
    g.beginPath(); g.moveTo(-14, -52); g.quadraticCurveTo(-20, -30, -16, -20); g.lineTo(16, -20); g.quadraticCurveTo(20, -30, 14, -52); g.closePath(); fs('#d8504a');
    g.beginPath(); g.moveTo(-11, -40); g.lineTo(11, -40); g.lineTo(17, -19); g.lineTo(-17, -19); g.closePath(); fs('#4a78c8'); g.beginPath(); g.rect(-4, -36, 8, 7); fs('#ffd86a');
    g.beginPath(); g.ellipse(0, -62, 17, 14, 0, 0, TAU); fs('#f0963c'); g.strokeStyle = 'rgba(160,80,20,.5)'; g.lineWidth = 1.1; for (const d of [-7, 7]) { g.beginPath(); g.ellipse(0, -62, Math.abs(d), 13, 0, d < 0 ? Math.PI * .6 : -Math.PI * .4, d < 0 ? Math.PI * 1.4 : Math.PI * .4); g.stroke(); }
    eyes(g, 0, -63, 6.5, 3.2, t); smile(g, 0, -56, 5, '#2a1a20', true); cheeks(g, 0, -57, 11, 2.8);
    g.beginPath(); g.ellipse(0, -73, 23, 5, 0, 0, TAU); fs('#e8c060'); g.beginPath(); g.moveTo(-12, -74); g.quadraticCurveTo(-9, -89, 0, -89); g.quadraticCurveTo(9, -89, 12, -74); g.closePath(); fs('#f0cc6a'); g.beginPath(); g.rect(-12, -78, 24, 4); fs('#c8483a');
    const by = -56 - Math.abs(Math.sin(t * .09)) * 4; g.beginPath(); g.ellipse(33, by, 6, 5, 0, 0, TAU); fs('#7ac4f0'); g.beginPath(); g.moveTo(38, by - 1); g.lineTo(43, by); g.lineTo(38, by + 2); g.closePath(); fs('#ffb030'); g.fillStyle = '#1a1a2a'; g.beginPath(); g.arc(35, by - 1.5, 1, 0, TAU); g.fill();
  },
  (g, t, fs) => {   // 눈사람: 당근 코가 머리 위에 있다
    g.strokeStyle = '#7a4e2c'; g.lineWidth = 4; for (const d of [-1, 1]) { const a = d > 0 ? Math.sin(t * .12) * 5 : 0; g.beginPath(); g.moveTo(d * 18, -32); g.lineTo(d * 34, -46 + a); g.lineTo(d * 38, -54 + a); g.moveTo(d * 34, -46 + a); g.lineTo(d * 41, -46 + a); g.stroke(); }
    g.beginPath(); g.ellipse(0, -20, 26, 21, 0, 0, TAU); fs('#ffffff', '#8aa8cc'); g.beginPath(); g.arc(0, -54, 18, 0, TAU); fs('#ffffff', '#8aa8cc');
    g.fillStyle = 'rgba(150,185,225,.35)'; g.beginPath(); g.ellipse(6, -13, 18, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#4a4a5c'; for (const y of [-26, -16]) { g.beginPath(); g.arc(0, y, 2.4, 0, TAU); g.fill(); }
    g.beginPath(); g.roundRect(-17, -41, 34, 8, 4); fs('#e8485a'); g.beginPath(); g.roundRect(7, -37, 8, 16, 2); fs('#d03a50');
    eyes(g, 0, -57, 7, 3.2, t); cheeks(g, 0, -50, 11, 3); g.beginPath(); g.ellipse(0, -48, 2.4, 3, 0, 0, TAU); g.fillStyle = '#8a2a3a'; g.fill();
    g.beginPath(); g.moveTo(-14, -70); g.quadraticCurveTo(-7, -80, 0, -71); g.quadraticCurveTo(7, -80, 14, -70); g.quadraticCurveTo(0, -64, -14, -70); g.closePath(); fs('#3a9a5a'); g.save(); g.translate(5, -73); g.rotate(-.35 + Math.sin(t * .08) * .08); g.beginPath(); g.moveTo(-3.5, 0); g.lineTo(0, -20); g.lineTo(3.5, 0); g.closePath(); fs('#ff9a3a'); g.restore();
    if (t % 120 < 80) { g.fillStyle = '#4a78b8'; g.font = '15px Jua, sans-serif'; g.textAlign = 'center'; g.fillText('?', 27, -72 + Math.sin(t * .1) * 2); }
  },
  (g, t, fs) => {   // 선인장 안내자: 어깨띠와 물통, 손을 흔든다
    const a = Math.sin(t * .13) * .18; for (const d of [-1, 1]) { g.save(); g.translate(d * 17, -28); if (d > 0) g.rotate(a); g.strokeStyle = '#1f5a2c'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(d * 13, 0); g.lineTo(d * 13, -18); g.stroke(); g.strokeStyle = '#5cb858'; g.lineWidth = 11.5; g.stroke(); g.restore(); }
    g.beginPath(); g.roundRect(-20, -74, 40, 74, 20); fs('#4eae50', '#1f5a2c'); g.fillStyle = '#8ad87a'; g.beginPath(); g.roundRect(-15, -66, 7, 54, 4); g.fill(); g.strokeStyle = 'rgba(30,100,50,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(9, -66); g.lineTo(9, -8); g.stroke();
    g.beginPath(); g.moveTo(-20, -38); g.lineTo(20, -14); g.lineTo(20, -7); g.lineTo(-20, -31); g.closePath(); fs('#e8a83a'); g.beginPath(); g.roundRect(9, -17, 14, 16, 5); fs('#5aa8e8'); g.beginPath(); g.rect(13, -21, 6, 4); fs('#c88a4a');
    eyes(g, 0, -54, 7.5, 3.4, t); smile(g, 0, -44, 5, '#1a2a1a'); cheeks(g, 0, -46, 13, 3.2);
    for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + .3; g.beginPath(); g.ellipse(8 + Math.cos(q) * 6, -76 + Math.sin(q) * 5, 4.4, 3.6, q, 0, TAU); fs('#ff8ac0', '#b03a78'); } g.beginPath(); g.arc(8, -76, 3.6, 0, TAU); fs('#ffe066', '#b08a20');
  },
  (g, t, fs) => {   // 화산 돌지기: 식은 돌, 이끼와 꽃
    for (const d of [-1, 1]) { g.beginPath(); g.roundRect(d * 13 - 8, -13, 16, 13, 5); fs('#7a7078', '#3a3238'); g.beginPath(); g.arc(d * 34, -28 + Math.sin(t * .07 + d) * 1.5, 11, 0, TAU); fs('#9a9098', '#3a3238'); }
    g.beginPath(); g.roundRect(-28, -66, 56, 58, 20); fs('#a49aa2', '#3a3238'); g.fillStyle = '#c4bcc4'; g.beginPath(); g.ellipse(-11, -55, 11, 6, -.4, 0, TAU); g.fill();
    g.strokeStyle = '#7a7078'; g.lineWidth = 1.8; for (const L of [[[-19, -32], [-13, -24], [-17, -15]], [[20, -34], [14, -26], [19, -17]]]) { g.beginPath(); L.forEach(p => g.lineTo(...p)); g.stroke(); }
    g.beginPath(); g.moveTo(-26, -53); g.quadraticCurveTo(-22, -70, 0, -69); g.quadraticCurveTo(20, -69, 26, -54); g.quadraticCurveTo(18, -59, 13, -54); g.quadraticCurveTo(6, -62, -2, -56); g.quadraticCurveTo(-10, -63, -15, -54); g.quadraticCurveTo(-20, -57, -26, -53); g.closePath(); fs('#6cc068', '#2a6a38');
    eyes(g, 0, -42, 8.5, 3.6, t); smile(g, 0, -29, 6); cheeks(g, 0, -33, 15, 3.4);
    g.strokeStyle = '#2a6a38'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(11, -66); g.quadraticCurveTo(12, -74, 14, -78); g.stroke(); for (let i = 0; i < 5; i++) { const q = i * TAU / 5; g.beginPath(); g.arc(14 + Math.cos(q) * 4, -80 + Math.sin(q) * 4, 3, 0, TAU); fs('#ffffff', '#8a90a8'); } g.beginPath(); g.arc(14, -80, 2.4, 0, TAU); fs('#ffd04a', '#a87a20');
    for (let i = 0; i < 3; i++) { const u = (t * .008 + i / 3) % 1; g.globalAlpha = (1 - u) * .5; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-14 + i * 9 + Math.sin(u * 6 + i) * 4, -72 - u * 24, 3 + u * 4, 0, TAU); g.fill(); } g.globalAlpha = 1;
  },
  (g, t, fs) => {   // 버섯 임금님: 잔을 들었다
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 10, -4, 9, 5, 0, 0, TAU); fs('#9a7250', '#4a3020'); } g.beginPath(); g.roundRect(-17, -40, 34, 37, 13); fs('#fff2da', '#8a6a4a');
    g.beginPath(); g.moveTo(-17, -16); g.lineTo(17, -16); g.lineTo(21, -3); g.lineTo(-21, -3); g.closePath(); fs('#d84a5a'); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-21, -6, 42, 4, 2); g.fill();
    eyes(g, 0, -31, 6.5, 3, t); smile(g, 0, -23, 5, '#2a1a2a', true); cheeks(g, 0, -25, 11, 3); const up = Math.sin(t * .1) * 3;
    g.strokeStyle = '#8a6a4a'; g.lineWidth = 8; g.beginPath(); g.moveTo(16, -20); g.lineTo(27, -29 + up); g.stroke(); g.strokeStyle = '#fff2da'; g.lineWidth = 5; g.stroke(); g.beginPath(); g.roundRect(23, -44 + up, 12, 14, 3); fs('#c88a4a'); g.fillStyle = '#ffffff'; for (const d of [-3, 1, 5]) { g.beginPath(); g.arc(28 + d, -45 + up, 3, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(-40, -38); g.quadraticCurveTo(-34, -76, 0, -76); g.quadraticCurveTo(34, -76, 40, -38); g.quadraticCurveTo(0, -31, -40, -38); g.closePath(); fs('#9a68d8', '#4a2a7a'); g.fillStyle = '#ffe066'; for (const [x, y, r] of [[-24, -48, 5], [-7, -62, 4.4], [13, -52, 5.4], [28, -45, 3.6]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-16, -67, 6, 2.6, -.4, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-10, -74); g.lineTo(-11, -88); g.lineTo(-5, -81); g.lineTo(0, -91); g.lineTo(5, -81); g.lineTo(11, -88); g.lineTo(10, -74); g.closePath(); fs(gold(g, -90, -74)); g.beginPath(); g.arc(0, -79, 2, 0, TAU); fs('#ff5a7a');
  },
  (g, t, fs) => {   // 단비 구름
    const y = -50 + Math.sin(t * .05) * 3, P = [[-25, 4, 14], [-10, -9, 18], [11, -10, 17], [27, 3, 13], [0, 7, 18]]; g.fillStyle = '#5a88c0'; for (const [a, b, r] of P) { g.beginPath(); g.arc(a, y + b, r + 1.8, 0, TAU); g.fill(); } g.fillStyle = '#ffffff'; for (const [a, b, r] of P) { g.beginPath(); g.arc(a, y + b, r, 0, TAU); g.fill(); } g.fillStyle = 'rgba(150,195,240,.35)'; g.beginPath(); g.ellipse(0, y + 14, 26, 8, 0, 0, TAU); g.fill();
    eyes(g, 0, y - 1, 8, 3.6, t, '#28406a'); smile(g, 0, y + 9, 5.5, '#28406a'); cheeks(g, 0, y + 7, 15, 3.4);
    for (let i = 0; i < 9; i++) { const u = (t * .016 + rnd(i)) % 1, x = -26 + i * 6.5, yy = y + 26 + u * 26; g.globalAlpha = 1 - u * .7; g.fillStyle = '#5ab4f8'; g.beginPath(); g.moveTo(x, yy - 5); g.quadraticCurveTo(x + 3.4, yy + 1, x, yy + 3); g.quadraticCurveTo(x - 3.4, yy + 1, x, yy - 5); g.fill(); } g.globalAlpha = 1;
    g.strokeStyle = '#3a9a4a'; g.lineWidth = 2; for (const x of [-18, 2, 20]) { const s = 1 + Math.sin(t * .06 + x) * .1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -8 * s); g.stroke(); g.fillStyle = '#5cc45c'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * 3.6, -9 * s, 4, 2.2, -d * .5, 0, TAU); g.fill(); } }
  },
  (g, t, fs) => {   // 사서: 하얀 유령, 동그란 안경, 책
    const y = Math.sin(t * .05) * 3 - 5; g.beginPath(); g.moveTo(-20, y - 40); g.bezierCurveTo(-20, y - 70, 20, y - 70, 20, y - 40); g.quadraticCurveTo(25, y - 18, 23, y); for (let i = 1; i <= 6; i++) g.lineTo(23 - i * 7.7, y + (i % 2 ? -6 : 0) + Math.sin(t * .1 + i) * 1.4); g.quadraticCurveTo(-25, y - 18, -20, y - 40); g.closePath(); fs('#f4f0ff', '#7a62b0');
    eyes(g, 0, y - 42, 8, 3, t, '#3a2a5a'); g.strokeStyle = '#c89a3a'; g.lineWidth = 1.7; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 8, y - 42, 6.6, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(-1.4, y - 42); g.lineTo(1.4, y - 42); g.stroke(); smile(g, 0, y - 32, 4, '#3a2a5a'); cheeks(g, 0, y - 34, 14, 2.8);
    g.beginPath(); g.ellipse(0, y - 59, 25, 5.5, 0, 0, TAU); fs('#6a48a8', '#2e1a58'); g.beginPath(); g.moveTo(-14, y - 60); g.quadraticCurveTo(-5, y - 76, 9, y - 92); g.quadraticCurveTo(12, y - 74, 14, y - 60); g.closePath(); fs('#7e5ac0', '#2e1a58'); g.fillStyle = '#ffe066'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.9 : 4.4, a = i * TAU / 10 - Math.PI / 2; g.lineTo(2 + Math.cos(a) * r, y - 69 + Math.sin(a) * r); } g.fill();
    g.save(); g.translate(0, y - 17); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, 1); g.quadraticCurveTo(d * 9, -5, d * 19, -1); g.lineTo(d * 19, 13); g.quadraticCurveTo(d * 9, 9, 0, 15); g.closePath(); fs('#fffbe8', '#8a4a2a'); g.strokeStyle = '#b0a080'; g.lineWidth = 1; if (d < 0) for (const q of [2, 5.5, 9]) { g.beginPath(); g.moveTo(-4, q + 1); g.lineTo(-15, q - 2); g.stroke(); } } g.restore();
  },
  (g, t, fs) => {   // 수호기사: 은빛 갑옷과 파란 망토
    g.beginPath(); g.moveTo(-10, -54); g.quadraticCurveTo(-32, -28, -30 + Math.sin(t * .06) * 3, -3); g.lineTo(6, -6); g.lineTo(10, -54); g.closePath(); fs('#3f7ae0', '#1c3a80');
    for (const d of [-1, 1]) { g.beginPath(); g.roundRect(d * 9 - 6.5, -20, 13, 20, 3); fs(silver(g, -20, 0), '#3a4668'); } g.beginPath(); g.roundRect(-18, -52, 36, 35, 9); fs(silver(g, -52, -17), '#3a4668'); g.beginPath(); g.rect(-18, -25, 36, 5); fs(gold(g, -25, -20));
    g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 3.4 : 7, a = i * TAU / 16; g.lineTo(Math.cos(a) * r, -37 + Math.sin(a) * r); } g.closePath(); g.fillStyle = '#ffc93a'; g.fill();
    g.beginPath(); g.arc(0, -63, 15.5, 0, TAU); fs(silver(g, -78, -48), '#3a4668'); g.beginPath(); g.roundRect(-11.5, -68, 23, 10, 5); fs('#202a4a', '#3a4668'); g.fillStyle = '#8ae8ff'; const bl = t % 130 < 6 ? .15 : 1; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 5, -63, 2.5, 3.2 * bl, 0, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(-13, -73); g.lineTo(-14, -87); g.lineTo(-6.5, -79); g.lineTo(0, -90); g.lineTo(6.5, -79); g.lineTo(14, -87); g.lineTo(13, -73); g.closePath(); fs(gold(g, -90, -73));
    g.beginPath(); g.moveTo(24, -34); g.lineTo(28, -34); g.lineTo(28, -4); g.lineTo(26, 0); g.lineTo(24, -4); g.closePath(); fs('#eef6ff', '#3a4668'); g.beginPath(); g.roundRect(18, -37, 16, 4.4, 2); fs(gold(g, -37, -32)); g.beginPath(); g.rect(24.2, -46, 3.6, 9); fs('#7a4ac0'); for (const [x, y] of [[-21, -34], [22, -40]]) { g.beginPath(); g.arc(x, y, 5.6, 0, TAU); fs(silver(g, y - 6, y + 6), '#3a4668'); }
  },
  (g, t, fs) => {   // 동굴지기 골렘: 맑은 수정
    const gem = (x, y, h, w, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .72); g.lineTo(0, -h); g.lineTo(w, -h * .72); g.lineTo(w, 0); g.closePath(); fs(c, '#2a5a90'); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .72); g.lineTo(0, -h); g.lineTo(-w * .2, 0); g.fill(); g.restore(); };
    gem(-14, -52, 34, 6.5, -.4, '#6adcff'); gem(12, -54, 38, 7, .25, '#ff9ac8'); gem(0, -56, 30, 6, -.05, '#ffe27a'); for (const d of [-1, 1]) { g.beginPath(); g.roundRect(d * 13 - 8, -13, 16, 13, 5); fs('#6a8cc8', '#2a3a6a'); g.beginPath(); g.arc(d * 34, -29 + Math.sin(t * .08 + d) * 2, 11, 0, TAU); fs('#9ab8ea', '#2a3a6a'); gem(d * 34, -36 + Math.sin(t * .08 + d) * 2, 14, 4, d * .3, d < 0 ? '#ffe27a' : '#6adcff'); }
    g.beginPath(); g.roundRect(-28, -64, 56, 56, 20); fs('#8aaee6', '#2a3a6a'); g.fillStyle = '#c2dafa'; g.beginPath(); g.ellipse(-11, -53, 11, 6, -.4, 0, TAU); g.fill(); eyes(g, 0, -42, 9, 3.8, t, '#1c2850'); smile(g, 0, -30, 6, '#1c2850', true); cheeks(g, 0, -33, 16, 3.6);
    if (t % 40 < 20) { g.fillStyle = '#ffffff'; for (const [x, y] of [[-24, -80], [22, -88]]) { g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 1.1 : 4, a = i * TAU / 8; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } }
  }
];
export function drawFriend(g, k, x, y, s, t, f = -1) { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; if (friend(g, k, t, f)) return g.restore(); if (PARTS[k].pal) { g.translate(0, -36); g.scale(1.25, 1.25); SEA_DRAW[PARTS[k].pal](g, { x: -22, y: -21, w: 44, h: 42, face: -1, phase: 1, tele: 0, dizzy: 0, calm: true, t }, t); } else FR[k](g, t, (c, o = OL) => { g.fillStyle = c; g.fill(); g.strokeStyle = o; g.lineWidth = 1.8; g.stroke(); }); g.restore(); }
// 그늘에 물든 모습: k가 1이면 온통 보라 그림자, 0이면 제 모습
const SH = typeof document !== 'undefined' ? document.createElement('canvas') : null;
function shaded(g, i, x, y, s, t, k) {
  if (k <= 0) return drawFriend(g, i, x, y, s, t);
  if (SH.width !== 520) { SH.width = 520; SH.height = 520; } const q = SH.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 520, 520);
  drawFriend(q, i, 260, 480, 4.4, 20); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(44,20,78,${.88 * k})`; q.fillRect(0, 0, 520, 520);
  const u = s / 4.4; g.drawImage(SH, x - 260 * u, y - 480 * u, 520 * u, 520 * u);
}

/* ---------- 화면 ---------- */
function fit(g, s, size, max) { g.font = `${size}px Jua, sans-serif`; const w = g.measureText(s).width; if (w > max) { size *= max / w; g.font = `${size}px Jua, sans-serif`; } return size; }
function label(g, s, x, y, size, c, max = 1e9, al = 'center') { size = fit(g, s, size, max); g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size / 4.5; g.strokeStyle = 'rgba(12,20,40,.85)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
function caption(g, w, h, a, b, n, done, t, ok) {
  const top = h * .76, size = Math.min(14, w / 25); g.fillStyle = 'rgba(6,8,22,.95)'; g.fillRect(0, top, w, h - top); g.fillStyle = '#ffcc33'; g.fillRect(0, top, w, 1.2); g.textBaseline = 'middle'; g.textAlign = 'left'; let left = n;
  [a, b].forEach((s, i) => { fit(g, s, size, w - 24); const x = w / 2 - g.measureText(s).width / 2; g.fillStyle = i ? '#ffe066' : '#ffffff'; g.fillText(s.slice(0, Math.max(0, left)), x, top + h * .058 + i * size * 1.42); left -= s.length; });
  if (done && t % 50 < 34) { g.textAlign = 'center'; g.font = `${size * .68}px Jua, sans-serif`; g.fillStyle = '#9fd8ff'; g.fillText(ok, w / 2, h - 9); }
}
const lineOf = k => `${PARTS[k].who}: "${PARTS[k].say}"`, TALK = 84;
/** 장면이 다 나올 때까지 걸리는 시간 */
export const rescueLen = (k, step) => step === 0 ? TALK + Math.ceil((lineOf(k).length + PARTS[k].got.length) * 2) : step === 1 ? 74 : 96;
function rays(g, x, y, r, t, c, n = 12) { g.save(); g.translate(x, y); g.rotate(t * .006); g.fillStyle = c; for (let i = 0; i < n; i++) { g.rotate(TAU / n); g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * .1, -r); g.lineTo(r * .1, -r); g.fill(); } g.restore(); }

/** 구해 주는 장면. step 0 제 모습 찾기 · 1 갑옷에 조각 끼우기 · 2 갑옷 완성. hero(이름, x, 발 y, 키, 뒤집기, 입은 조각) */
export function drawRescue(g, { k, step, t, mask, before }, w, h, hero, ok, hpOf) {
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); const X = w / 2, kit = Math.floor(k / 9), KT = KITS[kit], arm = kit ? 511 : mask;
  if (step === 0) {
    const H = h * .76, gy = H * .86, B = PARTS[k].bg, D = Math.min(w * .2, 100), fx = X + D, hx = X - D, s = 1.18, sh = 1 - ease((t - 34) / 26);
    const q = g.createLinearGradient(0, 0, 0, gy); q.addColorStop(0, B[0]); q.addColorStop(.6, B[1]); q.addColorStop(1, B[2]); const seen = PLACE[k] && view(g, PLACE[k], w, h * .955, 300 + k * 37, t / 60); if (!seen) { g.fillStyle = q; g.fillRect(0, 0, w, H); if (k > 5 && k < 9) stars(g, w, H * .6, t, 46, .8); }
    if (sh < 1) { g.globalAlpha = 1 - sh; rays(g, fx, gy - 44, w, t, 'rgba(255,255,255,.13)'); g.globalAlpha = 1; }
    if (!seen) for (const [off, a, c] of [[30, .35, 1], [14, .6, 2]]) { g.globalAlpha = a; g.fillStyle = B[3]; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, gy - off + Math.sin(x * .016 * c + k + c) * 9); g.lineTo(w, H); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = B[4]; g.fillRect(0, gy, w, H); g.fillStyle = B[3]; g.fillRect(0, gy, w, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, gy, w, 1.6);
    g.fillStyle = 'rgba(0,0,0,.2)'; for (const x of [hx, fx]) { g.beginPath(); g.ellipse(x, gy + 3, 32, 4, 0, 0, TAU); g.fill(); }
    if (sh > 0) glow(g, fx, gy - 44, 90, '120,50,190', .6 * sh);
    const jump = t > 64 ? Math.abs(Math.sin((t - 64) * .1)) * 9 * (1 - ease((t - 64) / 70)) : 0; shaded(g, k, fx + (sh > .5 ? (rnd(t) - .5) * 3 : 0), gy + 3 - jump, s, t, sh);
    for (let i = 0; i < 30; i++) { const u = clamp((t - 10 - rnd(i) * 34) / 46); if (u <= 0 || u >= 1) continue; const a = rnd(i + 40) * TAU; g.globalAlpha = (1 - u) * .75; g.fillStyle = i % 3 ? '#4a2a86' : '#7a4ac8'; g.beginPath(); g.arc(fx + Math.cos(a) * (24 + u * 34), gy - 44 + Math.sin(a) * 30 - u * 78, 9 * (1 - u * .5), 0, TAU); g.fill(); } g.globalAlpha = 1;   // 빠져나가는 그늘
    if (t > 46 && t < 74) glow(g, fx, gy - 44, 40 + (t - 46) * 7, '255,250,220', 1 - (t - 46) / 28);
    const m = clamp((t - 62) / 50), px = fx + (X - fx) * ease(m), py = gy - 50 + (gy - 104 - gy + 50) * ease(m) - Math.sin(m * Math.PI) * 26 + (m >= 1 ? Math.sin(t * .06) * 3 : 0);
    hero(t > 100 ? 'win' : 'idle', hx, gy + 4, 74, false, kit ? 511 : before);
    if (k === 32 && t > 70) { const u = ease((t - 70) / 40), x = fx + D * .78 * u; g.globalAlpha = Math.min(1, (t - 70) / 24); drawFriend(g, 7, x, gy + 3 - Math.abs(Math.sin(u * 9)) * 5 * (1 - u), .82, t); g.globalAlpha = 1; }   // 풀려난 수호기사
    if (t > 62) { glow(g, px, py, 54, '255,240,170', .85); rays(g, px, py, 40, t, 'rgba(255,236,150,.4)', 10); drawPart(g, k, px, py, .95 * back((t - 62) / 26)); }
    label(g, PARTS[k].who, fx, 17, 13, '#ffffff', w * .44); const L = lineOf(k), n = Math.floor((t - TALK) / 2); caption(g, w, h, L, PARTS[k].got, n, n >= L.length + PARTS[k].got.length, t, ok);
    g.fillStyle = 'rgba(0,0,0,' + (1 - clamp(t / 18)) + ')'; g.fillRect(0, 0, w, h);
  } else {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#141c4c'); q.addColorStop(.6, '#30357a'); q.addColorStop(1, '#5c4a90'); g.fillStyle = q; g.fillRect(0, 0, w, h); stars(g, w, h * .9, t, 80, .8);
    const n = popcount(mask), done = step === 2, wide = w > 380, sx = wide ? X - 96 : X - 74, sy = h * .5, tx = wide ? X + 74 : X + 82, s = Math.min(1.36, h / 190);
    if (!done) {
      const u = ease((t - 12) / 34), hit = t > 46; if (hit) { glow(g, sx, sy, 130, '255,236,160', .5); if (t < 66) rays(g, sx, sy, 160, t, `rgba(255,240,180,${.3 * (1 - (t - 46) / 20)})`); }
      drawSuit(g, mask, sx, sy + 4, s, { hide: hit ? -1 : k, kit }); if (!hit) { const ax = sx + AT[k][0] * s, ay = sy + 4 + AT[k][1] * s, x = tx + (ax - tx) * u, y = h * .3 + (ay - h * .3) * u; glow(g, x, y, 46, '255,240,170', .8); drawPart(g, k, x, y, 1.4 - u * .3); }
      if (t > 46 && t < 74) for (let i = 0; i < 14; i++) { const a = i * TAU / 14, v = (t - 46) / 28; g.globalAlpha = 1 - v; g.fillStyle = '#ffe98a'; g.beginPath(); g.arc(sx + AT[k][0] * s + Math.cos(a) * v * 62, sy + AT[k][1] * s + Math.sin(a) * v * 62, 3 * (1 - v) + .6, 0, TAU); g.fill(); } g.globalAlpha = 1;
      const hp1 = hpOf(mask), hp0 = hpOf(before), mw = Math.min(190, (w - tx) * 2 - 12); label(g, PARTS[k].part, tx, h * .25, 21, '#ffcc33', mw); label(g, `${KT.name} 조각 ${n} / 9`, tx, h * .37, 13, '#ffffff', mw);
      if (kit) { const [a, b] = KT.perk(n), up = KT.perk(n - 1)[0] !== a, z = t > 50 ? back((t - 50) / 20) : 0; if (z > 0) label(g, a, tx, h * .53, 14 * (up ? Math.max(.01, z) : 1), up ? '#9effa6' : '#d8f4ff', mw); if (b) label(g, b, tx, h * .64, 11, '#bfe4ff', mw); }
      else { const bw = Math.min(130, mw), hb = hp0 + (hp1 - hp0) * ease((t - 50) / 22), bx = tx - bw / 2, by = h * .47; g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.roundRect(bx - 3, by - 3, bw + 6, 15, 7); g.fill(); g.fillStyle = '#ff5a72'; g.beginPath(); g.roundRect(bx, by, bw * hb / 130, 9, 4.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.roundRect(bx + 2, by + 1.4, Math.max(2, bw * hb / 130 - 4), 2.4, 1.2); g.fill();
      if (hp1 > hp0) { const z = t > 50 ? back((t - 50) / 20) : 0; if (z > 0) label(g, `최대 체력 ${hp0} → ${hp1}`, tx, h * .59, 15 * Math.max(.01, z), '#9effa6', mw); }
      else { label(g, `최대 체력 ${hp1}`, tx, h * .58, 11, '#ffd0d8', mw); if (n < 9) label(g, `${3 - n % 3}개 더 모으면 체력이 늘어요`, tx, h * .66, 11, '#bfe4ff', mw); } }
      if (t > 74 && t % 50 < 34) label(g, ok, tx, h * .8, 11, '#9fd8ff', mw);
    } else {
      rays(g, sx, sy, w, t, 'rgba(255,232,150,.12)', 14); glow(g, sx, sy, 150, '255,232,150', .6); const z = back(t / 26); hero('win', sx, h * .87, 158 * Math.max(.05, z), false, arm); if (kit) drawSuit(g, mask, sx - 34, h * .66, .62 * Math.max(.05, z), { kit, crack: true });
      label(g, KT.done, tx, h * .27, 22 * Math.max(.05, back((t - 14) / 22)), '#ffcc33', Math.min(196, (w - tx) * 2 - 12)); const mw = Math.min(200, (w - tx) * 2 - 12);
      if (t > 40) label(g, KT.say, tx, h * .43, 12, '#ffffff', mw); if (t > 60) label(g, KT.perk(9)[0], tx, h * .53, 14, '#9effa6', mw); if (t > 78) { label(g, KT.next[0], tx, h * .65, 11, '#bfe4ff', mw); label(g, KT.next[1], tx, h * .73, 14, '#7fd6ff', mw); }
      if (t > 96 && t % 50 < 34) label(g, ok, tx, h * .87, 11, '#9fd8ff', mw);
    }
    g.fillStyle = 'rgba(0,0,0,' + (1 - clamp(t / 12)) + ')'; g.fillRect(0, 0, w, h);
  }
  g.restore();
}
export const popcount = m => { let n = 0; for (; m; m >>= 1) n += m & 1; return n; };

/** 갑옷 모음 화면의 칸 자리 (그리기와 누르기가 함께 쓴다) */
export function albumCells(w, h) { const c = Math.min(50, w * .125, h * .21), gap = c * .16, x0 = w / 2 + (w > 380 ? 26 : 2), y0 = h * (w < 430 ? .25 : h < 250 ? .15 : .2); return Array.from({ length: 9 }, (_, k) => ({ x: x0 + (k % 3) * (c + gap), y: y0 + Math.floor(k / 3) * (c + gap), s: c })); }
/** 갑옷·방패 고르는 꼬리표 자리 */
export function albumTabs(w, h, n) { const c = albumCells(w, h), y = c[0].y - 25; return Array.from({ length: n }, (_, i) => ({ x: c[0].x + i * Math.min(52, (w - c[0].x - 4) / n), y, w: Math.min(48, (w - c[0].x - 4) / n - 4), h: 20 })); }
export function drawAlbum(g, { sel, t, mask, kit = 0, kits = 1 }, w, h, hero, hint, hpOf) {
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#141c4c'); q.addColorStop(.6, '#30357a'); q.addColorStop(1, '#5c4a90'); g.fillStyle = q; g.fillRect(0, 0, w, h); stars(g, w, h * .9, t, 70, .7);
  const cells = albumCells(w, h), n = popcount(mask), sx = (cells[0].x) / 2; glow(g, sx, h * .5, 120, '255,232,150', .12 + n * .04);
  const KT = KITS[kit]; if (kits > 1) albumTabs(w, h, kits).forEach((q, i) => { g.fillStyle = i === kit ? '#ffcc33' : 'rgba(8,12,34,.6)'; g.beginPath(); g.roundRect(q.x, q.y, q.w, q.h, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.stroke(); g.font = '12px Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = i === kit ? '#2a1a08' : '#ffffff'; g.fillText(i === kits - 1 ? '안경' : KITS[i].name, q.x + q.w / 2, q.y + q.h / 2 + .5); });
  label(g, KT.title, sx, 20, 17, '#ffcc33', cells[0].x - 14); drawSuit(g, mask, sx, h * (kit === 2 ? .475 : .5), Math.min(1.32, h / (kit === 2 ? 212 : 196), cells[0].x / 112), { crack: n === 9, kit }); label(g, n === 9 ? KT.done : `조각 ${n} / 9`, sx, h * .855, 12, '#ffffff', cells[0].x - 14); label(g, kit ? KT.perk(n)[0] : `최대 체력 ${hpOf(mask)}`, sx, h * .92, 11, '#ffb0bc', cells[0].x - 14);
  cells.forEach(({ x, y, s }, k) => { const have = mask >> k & 1, on = k === sel; g.fillStyle = have ? 'rgba(255,236,170,.2)' : 'rgba(8,12,34,.5)'; g.beginPath(); g.roundRect(x, y, s, s, 8); g.fill(); g.strokeStyle = on ? '#ffcc33' : have ? 'rgba(255,236,170,.6)' : 'rgba(255,255,255,.2)'; g.lineWidth = on ? 2.4 : 1.2; g.stroke();
    if (have) drawPart(g, k + kit * 9, x + s / 2, y + s * .44, s / 58); else { g.globalAlpha = .75; label(g, '?', x + s / 2, y + s * .44, s * .4, '#8a98c8'); g.globalAlpha = 1; } label(g, PARTS[k + kit * 9].id, x + s / 2, y + s * .87, s * .17, have ? '#ffffff' : '#8a98c8'); });
  const L = cells[0], R = cells[2], mid = (L.x + R.x + R.s) / 2, mw = Math.min((w - mid) * 2 - 8, 230), y = cells[8].y + cells[8].s + 15, P = PARTS[sel + kit * 9], have = mask >> sel & 1;
  label(g, have ? `${P.part} · ${P.who}` : `${P.id} 보스를 이기면 얻어요`, mid, y, 12, have ? '#ffe066' : '#c8d4f4', mw); label(g, have ? hint : '아직 그늘 속에 있어요', mid, y + 16, 9.5, '#9fd8ff', mw);
}

/* ---------- 게임 속 주인공에게 갑옷 입히기 (그림마다 한 번만 칠해 둔다) ---------- */
const GOLD = [[92, 52, 14], [206, 128, 26], [255, 202, 66], [255, 246, 200]], SILVER = [[52, 70, 104], [128, 156, 196], [206, 224, 244], [255, 255, 255]];
function ramp(R, l) { const t = clamp(l, 0, .999) * 3, j = Math.floor(t), f = t - j, A = R[j], B = R[j + 1]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f]; }
// 장갑 찾기: 하얀 덩어리 가운데 먼지(누런 회색)·렌즈 반사·광선·요리사 모자·양말을 뺀 것
function gloves(s, w, h, top) {
  const out = new Uint8Array(w * h), seen = new Uint8Array(w * h), white = p => { const i = p * 4, a = Math.min(s[i], s[i + 1], s[i + 2]); return s[i + 3] > 100 && a > 140 && Math.max(s[i], s[i + 1], s[i + 2]) - a < 44; };
  for (let p0 = 0; p0 < w * h; p0++) { if (seen[p0] || !white(p0)) continue; const L = [p0]; seen[p0] = 1; let r = 0, q = 0, b = 0, sy = 0;
    for (let n = 0; n < L.length; n++) { const p = L[n], x = p % w; r += s[p * 4]; q += s[p * 4 + 1]; b += s[p * 4 + 2]; sy += p / w; for (const z of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (z >= 0 && z < w * h && !seen[z] && white(z)) { seen[z] = 1; L.push(z); } }
    const n = L.length; r /= n; q /= n; b /= n; if (n < 40 || n > 1200 || b < r || r < 190 || q - r > 30 || q > 247 || sy / n < top || (sy / n > h * .8 && n < 250)) continue; for (const p of L) out[p] = 1; }
  return out;
}
/** ctx(그림 크기 그대로)에 갑옷을 덧칠한다. src = 원래 그림의 픽셀, F.gl = 썬글라스 자리, full = 능력이 없을 때(온몸), arms = 장갑도 칠할지 */
export function paintArmor(ctx, src, F, mask, full, arms = true) {
  const w = F.w, h = F.h, im = ctx.getImageData(0, 0, w, h), d = im.data, s = src.data, G = F.gl; let face = G ? G[1] + G[3] / 2 : h * .5; if (G) face = Math.min(face, G[1] + 20);
  const chin = face + 17, belly = chin + 24, lum = i => (s[i] * .3 + s[i + 1] * .59 + s[i + 2] * .11) / 255, put = (i, c) => { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; };
  const mint = i => s[i + 3] > 100 && s[i + 1] > s[i] + 20 && s[i + 1] >= s[i + 2] - 30, gx = G ? G[0] : w / 2;
  const gv = mask & 2 && arms ? gloves(s, w, h, full || !G ? 0 : G[1] + 6) : null;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (d[i + 3] < 8 || s[i + 3] < 8) continue; const r = s[i], q = s[i + 1], b = s[i + 2];
    if (mask & 1 && y > h * .62 && r > q + 55 && r > b + 35) { put(i, ramp(GOLD, (lum(i) - .1) / .42)); continue; }
    if (gv && gv[y * w + x]) { put(i, ramp(GOLD, (lum(i) - .42) / .6)); continue; }
    if (!full || !G || !mint(i)) continue; const l = (lum(i) - .2) / .72, off = Math.abs(x - gx + 8), cv = off * off / 420;   // 배 쪽은 둥글게
    if (y > belly) { if (mask & 1) put(i, ramp(SILVER, l)); continue; }
    if (mask & 4 && off < 36 && y + cv > belly - 8 && y + cv < belly) { put(i, ramp(GOLD, l * .85)); continue; }
    if (mask & 128 && off < 38 && y + cv > chin) { put(i, y + cv < chin + 2.5 ? [74, 60, 60] : ramp(SILVER, l)); continue; }
    if (mask & 32 && x < gx && y > G[1] - 14 && ((x - gx + 8) / 41) ** 2 + ((y - G[1] - 14) / 44) ** 2 > 1) { put(i, ramp(SILVER, l)); continue; }
    if (mask & 64) { const v = y - (G[1] - 18 - (x - gx) * .05); if (v > -11 && v < 2) put(i, v < -9 || v > 0 ? [90, 52, 14] : ramp(GOLD, l * .9 + .08)); }
  }
  ctx.putImageData(im, 0, 0); if (!full || !G) return;
  const row = (y, dir) => { y = Math.round(clamp(y, 0, h - 1)); for (let x = dir < 0 ? 0 : w - 1; x >= 0 && x < w; x -= dir) if (mint((y * w + x) * 4)) return x; return gx; };
  ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 2.4;
  const sy = chin - 3; for (const [bit, dir] of [[16, -1], [8, 1]]) if (mask & bit) { let x = row(sy + 6, dir); x = dir < 0 ? Math.max(x, gx - 46) : Math.min(x, gx + 32); ctx.beginPath(); ctx.ellipse(x - dir * 5, sy + 2, 12, 9, dir * .5, 0, TAU); ctx.fillStyle = gold(ctx, sy - 8, sy + 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x - dir * 5 - 3, sy - 2, 4, 2, -.3, 0, TAU); ctx.fill(); }
  if (mask & 64) { const y = Math.max(15, G[1] - 24), x = gx - G[2] * .08; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 6, y); ctx.closePath(); ctx.fillStyle = '#7fe8ff'; ctx.fill(); ctx.stroke(); }
  if (mask & 256) { const x = gx - 8, y = chin + 12; ctx.translate(x, y); ctx.scale(1.05, 1.05); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-13, -4, -8, -14, 0, -7.5); ctx.bezierCurveTo(8, -14, 13, -4, 0, 6); ctx.closePath(); ctx.fillStyle = '#ff5a78'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-3.6, -5.4, 1.9, 1.2, -.5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
