import json,sys
from PIL import Image,ImageFilter
GR='green grass with soft blades hanging over the edge';D=dict(l.split('|') for l in '''meadow|%s, warm brown dirt with round stones
dusk|dark olive grass hanging over the edge, dark purple brown dirt with round stones
snow|thick fluffy white snow, pale blue packed snow and ice
desert|smooth golden sand, layered yellow sandstone waves
volcano|dark gray ash crust, dark brown cracked volcanic rock
forest|teal green moss and grass hanging over the edge, reddish brown dirt with round stones
sky|soft turquoise grass hanging over the edge, blue dirt with round blue stones
haunt|gray green dead grass, dark gray cracked stone
castle|gray stone slabs, gray castle brick wall
cave|light blue crystal crust, blue cracked cave rock
reef|smooth golden sand, layered yellow sandstone waves
wreck|wooden ship deck planks, brown wooden boards with nails
kelp|bright green moss, olive green dirt with round stones
pearl|soft white pink sand, layered pastel pink waves
deep|dark blue crust, dark navy cracked rock
ice|thick white snow, bright blue ice with crystals
city|pale green stone slabs with moss, gray blue brick wall
palace|turquoise jade slabs, beige carved palace bricks
storm|pale blue gray crust, blue gray cracked rock
moon|lavender moon dust, gray purple cracked moon rock
scrap|orange rusty sand, layered brown sand waves
factory|golden brass edge, dark blue steel panels with rivets
nox|golden crust, dark violet cracked rock
jail|golden edge, dark blue steel panels with rivets
gloom|dark purple grass hanging over the edge, very dark purple old bricks
skysea|cyan glowing grass hanging over the edge, dark purple blue dirt with round stones
keep|crimson red carpet edge, dark purple stone panels with rivets
neon|cyan and pink glowing neon edge, very dark purple metal panels
starfield|white star dust crust, gray blue cracked rock with blue crystals
ruinfac|golden rusty edge, dark indigo steel panels with rivets
gate|golden edge, dark purple stone panels with rivets
heart|golden crust, purple cracked rock
throne|silver blue edge, dark navy stone panels with rivets
shade|teal grass hanging over the edge, dark brown purple dirt with round stones
mirror|white marble edge, lavender blue crystal panels
station|cyan glowing edge, pale blue gray metal panels with rivets'''.split('\n'))
STY='side view platformer game ground tile, seamless terrain, top surface: %s, below, cartoon game art, bold clean dark outlines, smooth cel shading, vivid colors, plain background above'
NEG='photo, realistic, 3d render, blurry, pixelated, mosaic, text, watermark, noise, characters, trees, sky, clouds, frame'
def q(t,st=.56,seed=5,pr='28_g_'):
    d=D[t].replace('%s',GR);im=Image.open(f'in/g/g_{t}.png').convert('RGB').filter(ImageFilter.GaussianBlur(1.9));im.save(f'in/gr_{t}.png')
    json.dump(dict(p=STY%d,n=NEG,w=1024,h=512,init=f'in/gr_{t}.png',st=st,steps=22,cfg=6,cut=.75,seed=seed,tile=True,out=f'out/gr_{t}.png'),open(f'jobs/{pr}{t}.json','w'))
if __name__=='__main__':
    q('meadow',pr='084_g_');q('dusk',pr='084_g_')
    for t in D:
        if t not in('meadow','dusk'): q(t)
