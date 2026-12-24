# 새 땅 그림 → 여덟 칸×네 줄(72화소). 하늘은 지우고, 속 두 줄은 위아래로 이어지게 섞는다
import os,glob,sys,numpy as np,cv2
from PIL import Image
from scipy import ndimage as N
D='/home/user/forma/deluxe-forsis/src/hd/gr/';L=[];Q=128
for f in sorted(glob.glob('out/gr_*.png')):
    n=os.path.basename(f)[3:-4]
    if '_' in n: continue
    im=np.asarray(Image.open(f).convert('RGB'),np.float32);src=np.asarray(Image.open(f'in/g/g_{n}.png').convert('RGB'),np.float32);bg=np.median(im[:60].reshape(-1,3),0)
    d=np.sqrt(((im-bg)**2).sum(2));lab,_=N.label(d<40);top=set(np.unique(lab[0]))-{0};sky=np.isin(lab,list(top));sky[Q+30:]=False
    fg=~sky;fl,k=N.label(fg);big=np.bincount(fl.ravel())[1:].argmax()+1;fg=fl==big;      # 떨어진 조각 버리기
    a=cv2.GaussianBlur(fg.astype(np.float32),(0,0),1.1);a=np.clip((a-.35)/.5,0,1)
    inner=N.distance_transform_edt(~N.binary_erosion(fg,iterations=3),return_distances=False,return_indices=True);c2=im[inner[0],inner[1]];col=np.where((N.distance_transform_edt(fg)<3)[...,None],np.minimum(im,c2+10),im);col=np.where(fg[...,None],col,c2)
    soft=np.zeros_like(col)
    for i in range(3): soft[...,i]=cv2.GaussianBlur(np.pad(col[Q+20:,:,i],((0,0),(256,256)),mode='wrap'),(0,0),40)[:,256:-256].mean(0,keepdims=True).repeat(512,0)
    k=np.clip((np.arange(512)-Q-40)/60,0,1)[:,None,None]*.38;col=col*(1-k)+soft*k      # 땅속은 차분하게
    # 땅 윗선이 칸의 윗줄에 오게
    ys=fg.argmax(0);line=int(np.percentile(ys,75));sh=line-Q
    body=col[2*Q:4*Q].copy();pre=col[2*Q-44:2*Q];w=np.linspace(0,1,44)[:,None,None];w=w*w*(3-2*w);body[-44:]=body[-44:]*(1-w)+pre*w
    o=np.zeros((4*Q,1024,4),np.float32);y=np.clip(np.arange(2*Q)+sh,0,511);o[:2*Q,:,:3]=col[y];o[:2*Q,:,3]=a[y]*255;o[Q+34:2*Q,:,3]=255;o[2*Q:,:,:3]=body;o[2*Q:,:,3]=255
    p=o.copy();p[...,:3]*=p[...,3:]/255;p=cv2.resize(p,(576,288),interpolation=cv2.INTER_AREA);A=np.maximum(p[...,3:],1);p[...,:3]=p[...,:3]*255/A
    Image.fromarray(p.round().clip(0,255).astype(np.uint8)).save(D+n+'.webp',quality=84,method=6);L.append(n);print(n,'윗선',line,os.path.getsize(D+n+'.webp')//1024,'KB')
open(D+'index.js','w').write(''.join(f"import {n} from './{n}.webp';\n" for n in L)+f"export const GR = {{ {', '.join(L)} }};\n")
