import json,sys
from mk import sheet,m,G
from desc import MOBS,BOSS
K=json.load(open('../plan/nm.json'));BN=dict(knightF='어둠 기사 (착한 모습)',crabG='유령 게 (다른 색)',queen='조개 여왕',fan='부채 조개',bike='네온 오토바이',rider='네온 폭주족',wolfW='그림자 늑대 (착한 모습)',wormF='별 먹는 벌레 (착한 모습)',star='별의 왕',twinB='어둠 쌍둥이 (파랑)',twinP='어둠 쌍둥이 (분홍)',gate='마왕의 문지기',lil='꼬마 유령')
mob=sorted(MOBS);first=['goblin','florabbit','mushroommimic','mantis','bat','golem','cinderhound','onionsoldier'];mob=[k for k in mob if k not in first]
idx={'d1':first}
for i in range(0,len(mob),8):
    L=mob[i:i+8];n=f'e{i//8:02d}';idx[n]=L;sheet(n,[m(K['mob'][k]) for k in L],[MOBS[k] for k in L],st=.62,seed=10+i,pr='10_')
b=sorted(BOSS,key=lambda k:list(BOSS).index(k))
for i in range(0,len(b),8):
    L=b[i:i+8];n=f'f{i//8:02d}';idx[n]=L;sheet(n,[m(BN.get(k) or K['boss'][k],d='2_보스') for k in L],[BOSS[k] for k in L],st=.6,seed=40+i,pr='20_')
json.dump(idx,open('idx.json','w'))
