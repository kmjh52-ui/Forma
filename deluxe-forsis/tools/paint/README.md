# 그림 작업실
게임의 새 그림을 만드는 도구들이다. 옛 그림(CC0)을 밑그림으로 깔고, 공개된 그림 모델로 썬글라스맨의 그림체에 맞춰 다시 칠한다.
- `painter.py` 칠하는 일꾼: `jobs/*.json` 을 차례로 읽어 `out/` 에 그림을 남긴다
- `mk.py` `desc.py` `q1.py` `pq.py` 적·보스·물건 종이 (칸 0 은 늘 썬글라스맨)
- `bgq.py` 배경, `gq.py` 땅, `mapq.py` 행성 지도
- `cut.py` 바탕 지우기, `pack.py` `proppack.py` `bgpack.py` `grpack.py` 게임에 넣기
