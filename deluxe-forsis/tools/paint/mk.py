# 본보기 썬글라스맨 + 여럿을 한 종이에 (C×R 칸). 칸 0 은 썬글라스맨 그대로
import json,sys
from PIL import Image,ImageFilter
import numpy as np
G='../plan/all/';BG=(236,236,240)
STY='CH, single cute cartoon video game character, bold clean dark outlines, smooth cel shading, vivid colors, polished 2D platformer game art, plain light gray background'
NEG='photo, realistic, 3d render, airbrush, blurry, pixelated, mosaic, text, letters, watermark, signature, noise, cropped, extra limbs, frame, border, drop shadow'
def cell(f,S,pad,bl):
    im=Image.open(f).convert('RGBA');im=im.crop(im.getbbox());z=min(S*pad/im.width,S*pad/im.height)
    n=Image.new('RGBA',(im.width+4,im.height+4));n.paste(im,(2,2));a=np.asarray(n,dtype=np.float32)/255;q=Image.fromarray(((a[...,:3]*a[...,3:]+np.array(BG)/255*(1-a[...,3:]))*255).astype('uint8')).resize((round(n.width*z),round(n.height*z)),Image.BICUBIC)
    return q.filter(ImageFilter.GaussianBlur(z*bl)) if bl and z>1.5 else q
def sheet(name,cells,desc,C=3,R=3,st=.6,bl=.45,seed=1,sty=STY,neg=NEG,steps=22,cfg=6.5,cut=.75,pad=.82,hero='서 있기',pr='05_'):
    S=1024//C;S-=S%8;W,H=1024,1024 if R==C else -(-R*S//64)*64;b=Image.new('RGB',(W,H),BG);bx=[]
    for i,f in enumerate([G+f'1_썬글라스맨/{hero}.png' if hero else None]+cells):
        x0,y0=i%C*S,i//C*S
        if not f: bx.append(None);continue
        q=cell(f,S,pad,0 if i==0 else bl);x=x0+(S-q.width)//2;y=y0+S-round(S*.07)-q.height;b.paste(q,(x,y));bx.append([x,y,q.width,q.height])
    b.save(f'in/{name}.png');json.dump(dict(cells=cells,S=S,C=C,bx=bx),open(f'in/{name}.map.json','w'),ensure_ascii=False)
    T=[sty.replace('CH',d) for d in ['small mint green spiky hero with black sunglasses, white gloves and red shoes']+desc];T+=[T[-1]]*(C*R-len(T))
    json.dump(dict(p=T[0],cells=T,C=C,R=R,n=neg,w=W,h=H,init=f'in/{name}.png',st=st,steps=steps,cfg=cfg,cut=cut,keep=[[0,0,S,S]] if hero else None,seed=seed,out=f'out/{name}.png'),open(f'jobs/{pr}{name}.json','w'))
def m(n,i=1,d='3_적'):
    import os
    a=G+f'{d}/{n}/{n} {i}.png';return a if os.path.exists(a) else G+f'{d}/{n}.png'
if __name__=='__main__':
    L=[m(n) for n in ('심술 고블린','잎날개 토끼','덥석 버섯','칼날 사마귀','밤송이 박쥐','이끼 바위 거인','불꼬리 사냥개','냄비 모자 양파')]
    D=['angry little green goblin with big pointed ears and small fangs, brown cloth','cute aqua bunny with pink ears and big green leaf wings','purple mushroom monster with white spots on the cap, big mouth with sharp fangs, little brown feet','green praying mantis insect with big eyes, thin legs and scythe arms','purple bat with spread wings, pointed ears and tiny fangs','mossy stone golem with glowing yellow eyes and huge fists','black lava hound dog with glowing orange cracks and a flaming tail','cute orange onion creature wearing a metal cooking pot as a helmet, holding a wooden spoon']
    sheet('d1',L,D,st=.62)
    sheet('d2',L[:3],D[:3],C=2,R=2,st=.66)
