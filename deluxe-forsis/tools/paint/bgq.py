import json,sys,os,numpy as np
from PIL import Image,ImageFilter
NM=dict(l.split(':') for l in '''meadow:1-1 산들바람 초원
dusk:1-1 산들바람 초원 보스
snow:1-2 눈꽃 산길
desert:1-3 모래바람 사막
volcano:1-4 불꽃 화산
forest:1-5 버섯 숲
sky:1-6 구름 하늘길
haunt:1-7 유령 저택
castle:1-8 별빛 성
cave:1-9 수정 동굴
reef:2-1 산호 바다
pearl:2-4 조개 마을
ice:2-6 얼음 바다
city:2-7 물에 잠긴 도시
palace:2-8 용궁
storm:2-9 폭풍의 눈
moon:3-1 운석 들판
scrap:3-2 고철 사막
factory:3-3 톱니 공장
neon:3-4 네온 도시
station:3-5 우주 정거장
mirror:3-6 거울 미로
shade:3-7 그림자 숲
keep:3-8 마왕성
throne:3-9 빈 왕좌
nox:4-1 빨려드는 하늘
skysea:4-3 하늘에 뜬 바다
ruinfac:4-4 부서진 공장
starfield:4-5 별들의 무덤
jail:4-6 멈춘 시간의 감옥
gloom:4-7 빛이 사라진 길
gate:4-8 마왕의 문'''.split('\n'))
D=dict(l.split('|') for l in '''meadow|sunny green meadow with rolling hills, old stone windmills with wooden sails, small red roof houses, pink cherry trees, distant snowy mountains, fluffy white clouds in a blue sky
dusk|sunset meadow with rolling hills, old windmills and barns, haystacks, purple and orange evening sky, big setting sun, distant mountains
snow|snowy mountain valley with igloos and cozy wooden cabins, snow covered fir trees, icy blue mountains, bright winter sky
desert|golden sand desert with dunes, pyramids, red rock mesas, palm trees and cactus, warm hazy blue sky
volcano|dark volcanic land with erupting volcanoes, glowing lava rivers, black basalt rocks and dead trees, dark red smoky sky
forest|enchanted giant mushroom forest, red and blue mushrooms, treehouses, ferns, misty teal green light
sky|kingdom above the clouds, floating grassy islands with waterfalls, a white castle on a cloud, rainbow, bright blue sky
haunt|spooky haunted manor on a hill at night, graveyard, dead trees, iron gates, full moon, purple sky
castle|grand starlight castle with many towers and banners at twilight, pink and purple starry sky, moon
cave|dark crystal cave interior with big glowing blue and purple crystals, stalactites, glowing mushrooms, deep blue shadows
reef|tropical beach by the sea with palm trees, stilt huts, a lighthouse on a cliff, blue sky and clouds
pearl|white seaside town with blue domes and pastel pink houses, palm trees, giant seashells, pastel pink and blue sky
ice|arctic sea with big icebergs, ice arches and igloos, pale blue sky
city|flooded modern city with tall buildings and radio towers above calm water, hazy pink and lavender sunset sky
palace|oriental sea palace with pagodas, red gates and cherry trees, misty mountains, soft teal and golden sky
storm|stormy sea coast with basalt cliffs, a lighthouse and ruins, dark blue gray thunder clouds, lightning far away
moon|purple moon surface with craters, white dome base and rockets, asteroids, big planet in a starry purple sky
scrap|scrapyard desert at sunset with cranes, old containers, tires and rusty factory chimneys, orange and purple sky
factory|inside a huge steampunk factory with giant brass gears, pipes, furnaces and pistons, dark blue and copper colors
neon|futuristic neon city at night with skyscrapers, pink and cyan lights, blank glowing signs, purple sky
station|inside a futuristic space station hall with big windows showing stars and a planet, dark blue metal walls, cyan lights
mirror|magical crystal mirror palace hall with tall crystals, pale marble columns and arches, soft lavender blue light
shade|dark misty shadow forest with twisted willows and dead trees, glowing blue mushrooms, moonlight, teal and navy colors
keep|inside a dark demon castle hall with stone walls, iron gates, purple torches, red banners and tall columns
throne|empty royal throne hall at night with tall columns, statues, big arched windows with the moon, deep blue colors
nox|black hole in a dark starry sky pulling floating islands and rocks, glowing violet alien crystals
skysea|magical sea floating in the night sky, big blue waves and waterfalls falling from floating islands, coral, stars, teal glow
ruinfac|ruined broken factory at night with giant broken gears, chimneys and cranes, dark navy and rusty orange glow
starfield|graveyard of fallen stars, giant broken golden stars and cracked planets half buried in purple ground, nebula sky
jail|frozen clock tower prison, giant clocks, stopped gears, iron bars and hourglasses, cold dark blue fog
gloom|lonely dark ruined road with a dead lighthouse, broken columns and dead trees, almost black indigo sky with few stars
gate|giant demon gate with a swirling purple portal, tall dark stone columns and arches, deep violet starry sky
$reef|underwater coral reef, colorful corals and anemones, sun rays from above, clear turquoise blue water, bubbles
$wreck|underwater sunken wooden pirate ship on the sea floor, broken masts, seaweed, blue green water, light rays
$kelp|underwater kelp forest with tall green seaweed and mossy ruins, green teal water, light rays
$pearl|underwater pearl village with giant pink seashells, white columns and pearls, pastel pink and blue water
$deep|deep dark sea floor with hydrothermal vents, glowing jelly mushrooms, black rocks, very dark navy water
$ice|underwater beneath the ice, huge icebergs from above and pale blue crystals, cold bright blue water
$city|sunken modern city underwater, tall drowned buildings with seaweed, street lamps, blue gray water
$palace|underwater oriental dragon palace with red pagodas and gates, golden lanterns, corals, blue green water
$storm|dark underwater ruins with columns and stone arches, wreckage, swirling dark blue violet water'''.split('\n'))
SEA=dict(reef='3fb4e0 1470a8',wreck='2f9ab4 12506e',kelp='3aa88c 0e4a48',pearl='9ac8f0 6a7cc0',deep='14305c 060c24',ice='a8e0f8 3a88c8',city='6a9ab8 24466a',palace='38a4b0 124a6c',storm='34487c 10163a')
STY='2D platformer video game background, %s, cartoon game art, clean cel shading, thin dark outlines, vivid colors, soft atmosphere, layered depth, wide panorama'
NEG='photo, realistic, 3d render, characters, people, animals, text, letters, watermark, blurry, noise, pixelated, frame, border'
def bg(k,seed=2,st=None,extra='',pr='30_',out=None):
    f=k.replace('$','sea_');W,H=1344,704
    if k[0]=='$':
        a,b=[np.array([int(q[i:i+2],16) for i in(0,2,4)],np.float32) for q in SEA[k[1:]].split()];t=np.linspace(0,1,H)[:,None,None]**.9;im=Image.fromarray(np.broadcast_to(a*(1-t)+b*t,(H,W,3)).astype('uint8'));st=st or .93
    else: im=Image.open(f'../plan/all/7_배경/{NM[k]}.png').convert('RGB').resize((1344,756),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6)).crop((0,20,1344,724));st=st or .7
    im.save(f'in/bg_{f}.png');json.dump(dict(p=STY%(D[k]+extra),n=NEG,w=W,h=H,init=f'in/bg_{f}.png',st=st,steps=22,cfg=6.5,cut=.75,seed=seed,tile=True,out=out or f'out/bg_{f}.png'),open(f'jobs/{pr}{f}.json','w'))
if __name__=='__main__':
    for k in (sys.argv[1:] or D): bg(k)
