# 새 배경들을 게임 폴더로 (옆이 이어지는지 재고, 목록 만들기)
import os,glob,numpy as np
from PIL import Image,ImageFilter
D='/home/user/forma/deluxe-forsis/src/hd/bg/';L=[]
for f in sorted(glob.glob('out/bg_*.png')+glob.glob('out/map?.png')):
    n=os.path.basename(f)[:-4];n=n[3:] if n[:3]=='bg_' else n
    if n.count('_')>(1 if n.startswith('sea_') else 0): continue
    im=Image.open(f).convert('RGB');a=np.asarray(im,np.float32);seam=np.abs(a[:,0]-a[:,-1]).mean();ref=np.abs(a[:,5]-a[:,6]).mean();im=im.filter(ImageFilter.UnsharpMask(1.2,60,2));im.save(D+n+'.webp',quality=80,method=6);L.append(n);print(n,'이음새 %.1f / 보통 %.1f'%(seam,ref),os.path.getsize(D+n+'.webp')//1024,'KB')
open(D+'index.js','w').write(''.join(f"import {n} from './{n}.webp';\n" for n in L)+f"export const BG = {{ {', '.join(L)} }};\n")
