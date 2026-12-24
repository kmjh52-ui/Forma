# 물건·블록 새 그림 → prop.webp + prop.json (이름 → 자리와 크기)
import json,os,numpy as np,cv2
from PIL import Image
from cut import cut
OUT='/home/user/forma/deluxe-forsis/src/hd/';ix=json.load(open('pidx.json'));S=json.load(open(OUT+'scenery.json'))
redo=json.load(open('predo.json')) if os.path.exists('predo.json') else {}   # 이름 → [종이, 칸]
skip=set(json.load(open('pskip.json'))) if os.path.exists('pskip.json') else set()
BLK=dict(cloudstep=(92,60),spike=(80,80),starblock=(96,96),iceblock=(96,96),rockblock=(96,96),crate=(96,96),elecblock=(96,96),ironblock=(96,96),plankstep=(96,42),panelstep=(96,42),signboard=(330,330),platform=(240,240),skyplat=(240,240),chestopen=(150,150))
def dots(k): return max([max(S[n][2],S[n][3]) for n in S if n.split('.')[0]==k] or [60])
L=[];C={}
def get(n):
    if n not in C: C[n]=cut(n)[0]
    return C[n]
for n,ks in ix.items():
    for i,k in enumerate(ks):
        if k in skip: continue
        a,c=redo.get(k,[n,i+1])
        if not os.path.exists(f'out/{a}.png'): continue
        r=get(a)[c]
        if not r: print('빈 칸',k);continue
        im=r['im'].astype(np.float32);h,w=im.shape[:2];m=max(BLK[k]) if k in BLK else max(110,dots(k)*2.8);s=min(1,m/max(w,h));W,H=max(1,round(w*s)),max(1,round(h*s));im[...,:3]*=im[...,3:]/255;im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA);A=im[...,3:];im=np.dstack([np.clip(im[...,:3]*255/np.maximum(A,1),0,255),np.where(A<4,0,A)]).round().astype(np.uint8);L.append((k,im))
L.sort(key=lambda q:-q[1].shape[0]);x=y=row=0;P=[];FW=1536
for k,im in L:
    h,w=im.shape[:2]
    if x+w>FW: x=0;y+=row+2;row=0
    P.append((k,im,x,y));x+=w+2;row=max(row,h)
A=np.zeros((y+row,FW,4),np.uint8);J={}
for k,im,x,y in P: h,w=im.shape[:2];A[y:y+h,x:x+w]=im;J['p_'+k]=dict(ax=x,ay=y,w=w,h=h)
Image.fromarray(A).save(OUT+'prop.webp',quality=88,method=6,alpha_quality=95);json.dump(J,open(OUT+'prop.json','w'),separators=(',',':'));print(len(P),'개',A.shape,os.path.getsize(OUT+'prop.webp')//1024,'KB')
