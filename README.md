# forma

## 썬글라스맨 디럭스 포시스

`deluxe-forsis/index.html` 파일 하나로 된 GBA풍 도트 2D 횡스크롤 액션 게임입니다. 브라우저에서 바로 열면 됩니다.

- 1-1 "산들바람 초원", 1-2 "눈꽃 산길", 1-3 "모래바람 사막", 1-4 "불꽃 화산", 1-5 "버섯 숲", 1-6 "구름 하늘길", 1-7 "유령 저택", 1-8 "별빛 성" 스테이지와 보스전 (타이틀에서 ◀ ▶로 고르기)
- 펀치 콤보·연속펀치·회전·박치기·슬라이딩, 흡입·섬광탄, 가드 중 에너지포
- 복사 능력 16종 (새로 파라솔: 찌르기·회전 방패·둥실 낙하 / 쿡: 프라이팬 요리 폭발, 쓰러진 적은 음식이 됨)
- 스마트폰 터치, 키보드, 블루투스 게임패드 지원

### 키보드
- 방향키 + Z 점프 · X 공격/꾹 흡입 · C 가드 · V 능력 해제
- 또는 WASD + J 점프 · K 공격/흡입 · L 가드 · I 능력 해제
- Shift 달리기 · Enter 일시정지 · Tab 테스트 패널 · M 소리 · F 전체화면

### 그래픽 (HD)
기본 화면은 1080p(FHD) 기준 HD 그래픽입니다. 주인공은 캐릭터 시트 그림을 고해상도로 잘라 쓰고(`src/hd/hero.webp`, 추출 스크립트 `tools/extract_hd.py`), 배경·지형·적·아이템은 벡터로 그립니다(`src/hd.js`).
주소 끝에 `?gfx=pixel`을 붙이면 예전 도트 그래픽으로 볼 수 있습니다.

### 도트 그래픽 (pixelcore, `?gfx=pixel`)
화면은 [pixelcore](https://github.com/xikhar/pixelcore) 엔진(MIT 라이선스, © 2026 Shikhar)으로 그립니다. 배경과 땅은 층층이 구운 도트 그림이고, 빛과 그림자는 실시간으로 계산합니다. 느린 기기에서는 빛 품질이 자동으로 낮아집니다.

- `deluxe-forsis/index.html` — 완성본 (이 파일 하나만 열면 됩니다)
- `deluxe-forsis/classic/index.html` — 바꾸기 전 원래 그래픽
- `deluxe-forsis/src/` — 원본 소스 (`game.js` 게임, `px.js` 그래픽, `shell.html` 틀)
- `deluxe-forsis/vendor/pixelcore/` — 엔진 사본과 라이선스

고친 뒤 다시 만들기: `cd deluxe-forsis && npm i esbuild && node build.mjs`

### 웹에서 바로 하기 (GitHub Pages)
저장소 Settings → Pages에서 Source를 `Deploy from a branch`, 브랜치를 게임이 있는 브랜치, 폴더를 `/ (root)`로 두고 저장하면
`https://kmjh52-ui.github.io/Forma/` 주소에서 바로 게임이 열립니다. 블루투스 컨트롤러는 이 주소를 사파리·크롬으로 열었을 때 가장 잘 됩니다.
