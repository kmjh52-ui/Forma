# 장치 밑그림(간단한 도형) → 칠하기
import json
from PIL import Image,ImageDraw
from mk import sheet
Z=8
def mk(n,w,h,f):
    im=Image.new('RGBA',(w*Z,h*Z),(0,0,0,0));d=ImageDraw.Draw(im);f(lambda k,b,c,**o:getattr(d,k)([v*Z for v in b],fill=c,outline='#1a1226',width=o.get('w',5),**({'radius':o['r']*Z} if 'r' in o else {})),lambda p,c:d.polygon([(x*Z,y*Z) for x,y in p],fill=c,outline='#1a1226',width=5));im.resize((w*3,h*3),Image.LANCZOS).save(f'in/spr/{n}.png')
def spring(r,p): r('rounded_rectangle',(9,12,17,24),'#f4e8d0',r=2);r('pieslice',(0,0,26,28),'#ff6aa8') if 0 else r('ellipse',(0,1,26,17),'#ff6aa8');[r('ellipse',(x,4,x+5,8),'#fff0f6',w=1) for x in(4,11,18)]
def plat(r,p): r('rounded_rectangle',(0,0,40,10),'#6a6a90',r=3);r('rounded_rectangle',(2,1,38,4),'#ffcc33',r=1);[r('ellipse',(x,5,x+3,8),'#8ff0ff',w=2) for x in(6,18,31)]
def skyp(r,p): r('rounded_rectangle',(2,5,38,12),'#ffcc33',r=2);[r('ellipse',(x,0,x+10,9),'#ffffff') for x in(0,8,16,24,30)]
def blink(r,p): r('rounded_rectangle',(0,0,24,24),'#8a62d8',r=3);r('rounded_rectangle',(3,3,21,8),'#c8a8ff',r=2,w=1);r('ellipse',(5,11,9,16),'#2a1a4a');r('ellipse',(15,11,19,16),'#2a1a4a')
def stal(r,p): p([(0,0),(14,0),(7,26)],'#6a88c8');p([(2,1),(6,1),(6,18)],'#c8f4ff')
def lock(r,p): r('rounded_rectangle',(0,0,16,24),'#b07a44',r=1);r('rectangle',(0,2,16,7),'#ffcc33');r('rectangle',(0,17,16,22),'#ffcc33');r('rectangle',(6,7,10,17),'#7a4a24',w=2)
def vent(r,p): p([(0,12),(6,2),(24,2),(30,12)],'#5a4c50');r('ellipse',(6,0,24,6),'#ff8a3a')
def orb(r,p): r('ellipse',(0,0,20,20),'#8a8aa8');r('ellipse',(5,5,15,15),'#5a5a78');r('ellipse',(8,8,12,12),'#ffcc33')
L=[('spring',26,25,spring,'pink bouncy mushroom with white dots and a short cream stem'),('platform',40,11,plat,'long flat futuristic metal hover platform with golden top edge and small cyan lights'),('skyplat',40,13,skyp,'long fluffy white cloud platform on a golden tray'),('blinkblock',24,24,blink,'square purple magic jelly block with two cute black eyes'),('stalactite',14,27,stal,'pointed blue crystal stalactite pointing down'),('lockpillar',16,24,lock,'thick wooden pillar segment with two golden metal bands'),('vent',30,13,vent,'small gray volcanic rock crater with glowing orange lava on top'),('beltwheel',20,20,orb,'round steel gear wheel with a golden center')]
for n,w,h,f,_ in L: mk(n,w,h,f)
S='CH, single cute cartoon video game object, bold clean dark outlines, smooth cel shading, vivid colors, polished 2D platformer game art, plain light gray background'
sheet('p20',[f'in/spr/{q[0]}.png' for q in L],[q[4] for q in L],st=.6,seed=31,sty=S,pr='11_')
P=json.load(open('pidx.json'));P['p20']=[q[0] for q in L];json.dump(P,open('pidx.json','w'))
