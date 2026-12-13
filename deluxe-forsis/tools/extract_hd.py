# 시트에서 고해상도(HD) 프레임을 잘라 아틀라스(WebP) + 메타데이터(JSON)로 만든다
import json, sys
from PIL import Image
import numpy as np
from scipy import ndimage
U = '/root/.claude/uploads/15b4b2b8-be46-5516-b8b2-cc8225f9c2de/'
OUT = sys.argv[1]
def L(f): return np.asarray(Image.open(U + f).convert('RGB')).astype(int)
S1 = L('9964bd40-image.png'); DK = L('7f8e2f65-image.png')
P1, P2, P3 = L('e615a481-image.png'), L('f4fcb128-image.png'), L('eca2b06a-image.png')
K = 2720 / 2000; KJ = 2720 / 1024

def white_mask(a, d0=60, s0=35, keepk=.05):
    d = 765 - a.sum(2); sat = a.max(2) - a.min(2)
    m = (d > d0) | (sat > s0)
    m = ndimage.binary_opening(m, iterations=1)
    lab, n = ndimage.label(m)
    sizes = ndimage.sum(m, lab, range(1, n + 1)); big = sizes.max()
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > big * keepk])
    return ndimage.binary_fill_holes(keep)

def dark_mask(a):
    # 어두운 배경: 가장자리 색과 가까운 칸을 테두리에서부터 채워 배경으로 본다
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, 0)
    dist = np.abs(a - bg).sum(2)
    lum = a.sum(2)
    near = (dist < 70) & (lum < 200)
    lab, n = ndimage.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgm = np.isin(lab, list(border))
    m = ~bgm
    m = ndimage.binary_opening(m, iterations=2)
    lab, n = ndimage.label(m)
    sizes = ndimage.sum(m, lab, range(1, n + 1)); big = sizes.max()
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > big * .05])
    return ndimage.binary_fill_holes(keep)

def crop(A, k, x0, y0, x1, y1, dark=False):
    a = A[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)]
    return a, (dark_mask(a) if dark else white_mask(a))

raw = {}
rowsY = [165, 278, 393, 510, 625, 740, 855, 970, 1085]; colsX = [500, 750, 1000, 1250, 1500]
NAMES = [['walk0', 'walk1', 'walk2', 'walk3'], ['run0', 'run1', 'run2', 'run3'], ['jump0', 'jump1', 'jump2', 'jump3', 'land'],
         ['tackle0', 'tackle1', 'tackle2', 'tackle3'], ['guard0', 'guard1', 'guard2', 'guard3'], ['punch0', 'punch1', 'punch2', 'punch3'],
         ['upper0', 'upper1', 'upper2', 'upper3'], ['idle', 'hurt', 'win', 'taunt']]
for r, row in enumerate(NAMES):
    for c, n in enumerate(row):
        raw[n] = crop(S1, K, colsX[c] + 4, rowsY[r] + 4, colsX[c] + 140, rowsY[r + 1] - 4)
# 기본형 공격 시트(흡입·섬광탄 / 에너지기파 / 연속 펀치 / 스핀 / 박치기 / 슬라이딩) — 흰 배경 jpg 좌표
J = {
 'inhale': (262, 88, 345, 160), 'full': (398, 88, 455, 160), 'spit': (524, 88, 568, 160),
 'charge': (266, 176, 335, 245), 'charge2': (388, 176, 458, 242), 'beamfire': (512, 180, 634, 243), 'recoil': (908, 184, 1000, 243),
 'rapid0': (266, 262, 327, 328), 'rapid1': (388, 262, 458, 328), 'rapid2': (518, 262, 590, 328), 'rapid3': (660, 262, 716, 328),
 'spin0': (266, 336, 333, 402), 'spin1': (380, 336, 457, 402), 'spin2': (513, 336, 588, 402), 'spin3': (648, 336, 712, 402),
 'hb0': (266, 410, 327, 480), 'hb1': (385, 410, 457, 480), 'hb2': (520, 410, 590, 480), 'hb3': (648, 410, 717, 482),
 'slide0': (266, 488, 327, 554), 'slide1': (385, 486, 457, 556), 'slide2': (525, 484, 590, 556), 'slide3': (657, 486, 717, 556),
 'fx_bang': (570, 108, 628, 142), 'fx_det': (650, 90, 717, 152)}
JP = L('f7ffe465-image.jpg')
def jmask(b, grow=3):
    # 모양은 흰 배경 jpg에서, 색은 2.7배 큰 다크 시트에서 — 겹침이 가장 큰 위치로 맞추고, 경계는 다크 시트로 다듬는다
    a = DK[int(b[1] * KJ):int(b[3] * KJ), int(b[0] * KJ):int(b[2] * KJ)]
    jm = white_mask(JP[b[1]:b[3], b[0]:b[2]], 60, 35, .03)
    up = np.asarray(Image.fromarray((jm * 255).astype(np.uint8)).resize((a.shape[1], a.shape[0]), Image.LANCZOS)) > 127
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(edge, 0)
    diff = np.abs(a - bg).sum(2) > 45
    def score(dx, dy):
        sh = np.roll(np.roll(up, dy, 0), dx, 1); return (sh & diff).sum() / max(1, (sh | diff).sum())
    best = max((score(dx, dy), dx, dy) for dy in range(-14, 15, 2) for dx in range(-14, 15, 2))
    best = max((score(best[1] + i, best[2] + j), best[1] + i, best[2] + j) for i in (-1, 0, 1) for j in (-1, 0, 1))
    m = np.roll(np.roll(up, best[2], 0), best[1], 1)
    if grow: m = (ndimage.binary_dilation(m, iterations=grow) & diff) | ndimage.binary_erosion(m, iterations=grow)
    m = ndimage.binary_opening(m, iterations=1)
    lab, n = ndimage.label(m); sizes = ndimage.sum(m, lab, range(1, n + 1))
    m = np.isin(lab, [i + 1 for i, sz in enumerate(sizes) if sz > sizes.max() * .03])
    jpg = np.roll(np.roll(up, best[2], 0), best[1], 1)
    # 다리 사이처럼 막힌 배경 빼기: jpg 에서 하얀 배경이고, 다크 시트에서도 배경색인 칸
    jrgb = np.asarray(Image.fromarray(JP[b[1]:b[3], b[0]:b[2]].astype(np.uint8)).resize((a.shape[1], a.shape[0]), Image.BILINEAR)).astype(int)
    jrgb = np.roll(np.roll(jrgb, best[2], 0), best[1], 1)
    hole = (jrgb.sum(2) > 690) & (np.abs(a - np.array([19, 22, 32])).sum(2) < 45)
    hole = ndimage.binary_opening(hole, iterations=1)
    return a, ndimage.binary_fill_holes(m) & ndimage.binary_dilation(jpg, iterations=2) & ~hole
for n, b in J.items(): raw[n] = jmask(b, 0 if n == 'charge2' else 3)

BOX = {
 'fire1': (P1, 540, 345, 650, 478), 'fire2': (P1, 900, 345, 990, 478), 'fire4': (P1, 1645, 345, 1760, 478),
 'ice1': (P1, 540, 515, 680, 650), 'ice2': (P1, 900, 515, 995, 650), 'ice4': (P1, 1640, 515, 1760, 650),
 'bomb1': (P2, 520, 175, 690, 320), 'bomb2': (P2, 900, 175, 1060, 320), 'bomb4': (P2, 1625, 175, 1790, 320),
 'hammer1': (P2, 515, 345, 690, 495), 'hammer2': (P2, 885, 345, 1060, 495), 'hammer3': (P2, 1232, 345, 1430, 495), 'hammer4': (P2, 1625, 345, 1795, 495),
 'fighter1': (P2, 520, 517, 690, 665), 'fighter2': (P2, 880, 517, 1060, 665), 'fighter4': (P2, 1625, 517, 1790, 665),
 'spark1': (P2, 520, 690, 690, 835), 'spark2': (P2, 875, 690, 1060, 835), 'spark3': (P2, 1235, 690, 1430, 835), 'spark4': (P2, 1625, 690, 1790, 835),
 'stone1': (P2, 525, 862, 690, 1010), 'stone2': (P2, 900, 862, 1030, 1010), 'stone3': (P2, 1245, 862, 1430, 1010), 'stone4': (P2, 1620, 862, 1790, 1010),
 'parasol1': (P3, 505, 690, 662, 838), 'parasol2': (P3, 830, 690, 1012, 838), 'parasol3': (P3, 1195, 690, 1398, 838), 'parasol4': (P3, 1600, 690, 1772, 838),
 'cook1': (P3, 500, 860, 662, 1010), 'cook2': (P3, 830, 860, 1005, 1010), 'cook3': (P3, 1195, 860, 1398, 1010), 'cook4': (P3, 1600, 860, 1772, 1010),
 'tornado1': (P3, 505, 175, 660, 325), 'tornado2': (P3, 840, 175, 1010, 325), 'tornado3': (P3, 1195, 175, 1395, 325), 'tornado4': (P3, 1585, 175, 1775, 325)}
for n, b in BOX.items(): raw[n] = crop(b[0], K, *b[1:])

def glasses(q):
    # 선글라스: 머리 쪽(위 65%)에서 가장 큰 어두운 덩어리 → [가운데x, 윗변y, 너비, 높이]
    al = q[..., 3] > 90; dark = al & (q[..., :3].max(2) < 70)
    hh = q.shape[0]; dark[int(hh * .65):] = False
    lab, k = ndimage.label(dark)
    if not k: return None
    sz = ndimage.sum(dark, lab, range(1, k + 1)); i = int(np.argmax(sz))
    if sz[i] < al.sum() * .025: return None
    ys, xs = np.nonzero(lab == i + 1)
    if xs.max() - xs.min() < q.shape[1] * .18: return None
    return [round(float((xs.min() + xs.max()) / 2), 1), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]

def height(n): yy, _ = np.nonzero(raw[n][1]); return yy.max() - yy.min() + 1
UNIT = 24          # 서 있는 키(게임 단위)
PXU = 6            # 게임 1단위 = 6px (1080p 화면은 약 6.4px)
base = height('idle')
SC = {}
for n in raw:
    ref = 'idle'
    if n in BOX: ref = 'tornado4' if BOX[n][0] is P3 else 'fighter4'
    if n in J: ref = None
    SC[n] = (24 if ref == 'idle' else 25) * PXU / height(ref) if ref else UNIT * PXU / base
# 다크 시트(같은 배치의 jpg 좌표 × KJ)는 캐릭터 크기가 액션 시트와 다를 수 있어 'full' 키로 맞춘다
hf = height('full'); SC_full = (UNIT * PXU * 0.92) / hf
for n in J: SC[n] = SC_full

frames = {}; imgs = {}
for n, (a, m) in raw.items():
    ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a = a[y0:y1, x0:x1]; m = m[y0:y1, x0:x1]
    m = ndimage.binary_erosion(m, iterations=1)          # 흰 배경 가장자리 번짐 제거
    rgba = np.dstack([a, (m * 255)]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    # 알파 프리멀티플라이 후 축소 (가장자리 색 번짐 방지)
    pm = np.asarray(im).astype(float); pm[..., :3] *= pm[..., 3:4] / 255
    s = SC[n]; W_ = max(1, round(im.width * s)); H_ = max(1, round(im.height * s))
    pmi = Image.fromarray(pm.astype(np.uint8), 'RGBA').resize((W_, H_), Image.LANCZOS)
    q = np.asarray(pmi).astype(float); al = q[..., 3:4]
    q[..., :3] = np.where(al > 0, q[..., :3] * 255 / np.maximum(al, 1), 0)
    out = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8), 'RGBA')
    om = np.asarray(out)[..., 3] > 100
    hh = om.shape[0]; band = om[int(hh * .2):int(hh * .6)]
    cxv = float(np.nonzero(band)[1].mean())
    top = np.nonzero(om[:, int(round(cxv))])[0]; ty = int(top.min()) if len(top) else 0
    rf = om[int(hh * .45):int(hh * .8)]; fx = int(np.nonzero(rf)[1].max()); fy = int(hh * .45) + int(np.nonzero(rf[:, fx])[0].mean())
    imgs[n] = out
    frames[n] = {'w': out.width, 'h': out.height, 'cx': round(cxv, 1), 'hat': [round(cxv, 1), ty], 'fo': [fx, fy]}
    g = glasses(np.asarray(out))
    if g: frames[n]['gl'] = g

# 머리장식: 능력 그림에서 모자·머리띠·불꽃 같은 부분만 떼어, 선글라스 위치를 기준으로 다른 모든 자세에 씌운다
def hatpart(src, pred=None, band=.25, win=(1.25, 1.1)):
    # pred 없음: 선글라스 윗변보다 위(머리 꼭대기 전체: 불꽃·얼음왕관·모자) / pred 있음: 그 색(머리띠·두건)만
    q = np.asarray(imgs[src]).astype(int); al = q[..., 3] > 90
    gl = frames[src]['gl']; gx, gy, gw, gh = gl
    hh, ww = al.shape; reg = np.zeros_like(al)
    reg[:int(gy + gh * band), max(0, int(gx - gw * win[0])):min(ww, int(gx + gw * win[1]))] = True
    dark = al & (q[..., :3].max(2) < 110)
    labd, kd = ndimage.label(dark); gid = labd[int(gy + gh / 2), int(gx)]
    if pred is None:
        m = al & reg & (labd != gid if gid else True)
    else:
        core = pred(q[..., 0], q[..., 1], q[..., 2]) & al & reg
        core = ndimage.binary_opening(core, iterations=1)
        m = core | (ndimage.binary_dilation(core, iterations=2) & dark & (labd != gid))
    # 선글라스 가까이에 붙은 큰 덩어리만 (땀방울·효과선 제거)
    lab, k = ndimage.label(ndimage.binary_dilation(m, iterations=2) & m | m); sz = ndimage.sum(m, lab, range(1, k + 1))
    m = np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > sz.max() * .12])
    m = ndimage.binary_fill_holes(m) & al
    ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    o = q[y0:y1, x0:x1].copy(); o[..., 3] = np.where(m[y0:y1, x0:x1], o[..., 3], 0)
    return Image.fromarray(o.astype(np.uint8), 'RGBA'), [int(x0 - gx), int(y0 - gy)]
HATS = {
 'fire': ('fire4', None), 'ice': ('ice4', None), 'spark': ('spark1', None), 'parasol': ('parasol2', None), 'cook': ('cook4', None),
 'fighter': ('fighter4', lambda r, g, b: (r > 150) & (g < 90) & (b < 90)),
 'hammer': ('hammer4', lambda r, g, b: (np.minimum(np.minimum(r, g), b) > 150) & (np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b) < 45)),
 'bomb': ('bomb1', lambda r, g, b: (b > 110) & (b > r + 50) & (g < b)),
}
for ab, (src, pred) in HATS.items():
    im, off = hatpart(src, pred, .12 if pred is None else .5, (1.25, 1.1) if pred is None else (2.2, 1.0))
    n = 'hat_' + ab; imgs[n] = im; frames[n] = {'w': im.width, 'h': im.height, 'cx': 0, 'hat': [0, 0], 'fo': [0, 0], 'off': off, 'src': src}

# 선반식 패킹
order = sorted(frames, key=lambda n: -frames[n]['h'])
AW = 2048; x = y = rowh = 0; PAD = 2
for n in order:
    f = frames[n]
    if x + f['w'] + PAD > AW: x = 0; y += rowh + PAD; rowh = 0
    f['x'], f['y'] = x, y; x += f['w'] + PAD; rowh = max(rowh, f['h'])
AH = y + rowh
atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
for n in order: atlas.paste(imgs[n], (frames[n]['x'], frames[n]['y']))
atlas.save(OUT + '/hero.webp', 'WEBP', quality=86, method=6)
atlas.save(OUT + '/hero_atlas.png')
json.dump({'pxu': PXU, 'frames': frames}, open(OUT + '/hero.json', 'w'))
print('atlas', AW, AH, len(frames))
print({n: (frames[n]['w'], frames[n]['h']) for n in ['idle', 'full', 'inhale', 'fighter4', 'tornado4', 'fire4', 'stone4']})
