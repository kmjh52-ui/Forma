# 새 그림들을 한 장으로: paint.webp(그림) + flow.webp(움직임 표) + paint.json
import json,os,sys,numpy as np,cv2
from PIL import Image
from cut import cut
from anim import Old,comp
OUT='/home/user/forma/deluxe-forsis/src/hd/';idx=json.load(open('idx.json'));skip=set(json.load(open('skip.json')) if os.path.exists('skip.json') else [])
redo=json.load(open('redo.json')) if os.path.exists('redo.json') else {}   # 다시 그린 것: 이름 → [종이, 칸]
G=4;P=14;U=4;old=dict(m=Old('mobs'),b=Old('bosses'));DENS=dict(m=3,b=2.2);items=[]
def one(t,k,r):
    F=old[t].fr(k);h,w=F[0].shape[:2];ys,xs=np.where(F[0][...,3]>0);ox,oy=xs.min(),ys.min();z=r['src'][2]/(xs.max()-xs.min()+1+4);d=DENS[t]
    x=(r['box'][0]-r['src'][0])/z-2+ox;y=(r['box'][1]-r['src'][1])/z-2+oy;bw,bh=r['box'][2]/z,r['box'][3]/z       # 새 그림의 자리(옛 점)
    # 움직임
    c0,_=comp(F[0],P,U);g0=cv2.cvtColor(c0,cv2.COLOR_RGB2GRAY);dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);same=[];fl=[]
    for i in range(8):
        j=next((j for j in range(i) if np.array_equal(F[i],F[j])),None)
        if j is not None: same.append(same[j]);continue
        same.append(len(fl) if i else 0)
        if i==0: fl.append(None);continue
        c1,a1=comp(F[i],P,U);f=dis.calc(cv2.cvtColor(c1,cv2.COLOR_RGB2GRAY),g0,None);m=a1[...,None]+1e-3;sg=U*2.2;f=cv2.GaussianBlur(f*m,(0,0),sg)/cv2.GaussianBlur(m,(0,0),sg)[...,None]/U;fl.append(np.clip(f,-15.8,15.8))
    # 장면마다 얼마나 넘치나 → 종이 크기
    mg=max([0]+[float(np.abs(f).max()) for f in fl if f is not None]);mg=min(P-1,mg*.8+1)
    X0,Y0=np.floor(max(x-mg,-P)),np.floor(max(y-mg,-P));X1,Y1=np.ceil(min(x+bw+mg,w+P)),np.ceil(min(y+bh+mg,h+P));W,H=int(round((X1-X0)*d)),int(round((Y1-Y0)*d));s=d/z
    im=r['im'].astype(np.float32);im[...,:3]*=im[...,3:]/255;im=np.pad(im,((3,3),(3,3),(0,0)))
    if s<1: im=cv2.GaussianBlur(im,(0,0),max(.01,(1/s-1)*.42))
    N=np.clip(cv2.warpAffine(im,np.array([[s,0,(x-X0)*d-3*s],[0,s,(y-Y0)*d-3*s]],np.float32),(W,H),flags=cv2.INTER_CUBIC),0,255);A=N[...,3:];N=np.dstack([np.clip(N[...,:3]*255/np.maximum(A,1),0,255),np.where(A<4,0,A)]).round().astype(np.uint8)
    gw,gh=int(np.ceil((X1-X0)/G))+1,int(np.ceil((Y1-Y0)/G))+1;fr=[]
    for f in fl[1:]:
        gy,gx=np.mgrid[0:gh,0:gw].astype(np.float32);q=cv2.remap(f.astype(np.float32),((gx*G+X0+P)*U).astype(np.float32),((gy*G+Y0+P)*U).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);e=np.full((gh,gw,3),128,np.uint8);e[...,:2]=np.clip(np.round(q*8+128),0,255);fr.append(e)
    return dict(n=f'{t}_{k}',im=N,x=int(X0),y=int(Y0),w=W,h=H,d=d,gw=gw,gh=gh,fr=fr,same=same)
def shelf(L,W,key):
    L=sorted(L,key=lambda q:-key(q)[1]);x=y=row=0
    for q in L:
        w,h=key(q)
        if x+w>W: x=0;y+=row+2;row=0
        yield q,x,y;x+=w+2;row=max(row,h)
for n,ks in idx.items():
    if not os.path.exists(f'out/{n}.png'): continue
    R,_=cut(n)
    for k,r in zip(ks,R[1:]):
        t='b' if n[0]=='f' else 'm'
        if f'{t}_{k}' in skip or f'{t}_{k}' in redo or not r: continue
        items.append(one(t,k,r))
for q,(n,c) in redo.items():
    if os.path.exists(f'out/{n}.png'):
        r=cut(n)[0][c]
        if r: items.append(one(q[0],q[2:],r))
W=2048;J={};pl=list(shelf(items,W,lambda q:(q['w'],q['h'])));H=max(y+q['h'] for q,x,y in pl);A=np.zeros((H,W,4),np.uint8)
for q,x,y in pl: A[y:y+q['h'],x:x+q['w']]=q['im'];J[q['n']]=dict(ax=x,ay=y,w=q['w'],h=q['h'],x=q['x'],y=q['y'],d=q['d'],G=G,gw=q['gw'],gh=q['gh'],same=q['same'])
FW=1024;pf=list(shelf([q for q in items if q['fr']],FW,lambda q:(q['gw']*len(q['fr']),q['gh'])));FH=max(y+q['gh'] for q,x,y in pf);B=np.full((FH,FW,3),128,np.uint8)
for q,x,y in pf:
    J[q['n']].update(fx=x,fy=y)
    for i,f in enumerate(q['fr']): B[y:y+q['gh'],x+i*q['gw']:x+(i+1)*q['gw']]=f
Image.fromarray(A).save(OUT+'paint.webp',quality=88,method=6,alpha_quality=95);Image.fromarray(B).save(OUT+'flow.webp',lossless=True,method=6);json.dump(J,open(OUT+'paint.json','w'),separators=(',',':'))
print(len(items),'개',A.shape,os.path.getsize(OUT+'paint.webp')//1024,'KB / 움직임',B.shape,os.path.getsize(OUT+'flow.webp')//1024,'KB')
