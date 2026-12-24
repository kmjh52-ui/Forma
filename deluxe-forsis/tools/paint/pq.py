import json,os
from PIL import Image
import subprocess
from mk import sheet
need=subprocess.run(['node','../need.mjs'],capture_output=True,text=True).stdout.split('\n')[1];need=dict(q.split(':') for q in need.split('  '))
S=json.load(open('/home/user/forma/deluxe-forsis/src/hd/scenery.json'));A=Image.open('/home/user/forma/deluxe-forsis/src/hd/scenery.webp').convert('RGBA')
O='''cactus_plain|green cactus
mushroom|red mushroom with white dots
mushroom_plain|brown mushroom
blue_entoloma|two blue mushrooms
bush|round green bush
broadleaf|big green tree
sky_waterfall_isle|floating grassy island with a waterfall
floating_island|floating grassy island with a small tree
cloud|fluffy white cloud
gas_lamp|old gas street lamp glowing
sunken_wreck_seabed|sunken wooden shipwreck on sand
hydrothermal_vent|black underwater smoking vents
ice_crystal_hotel|big round ice dome building
officetower|blue glass office building
five_story_pagoda|tall five story pagoda with red roofs
tsunamisurge|big curling blue ocean wave
wave|blue ocean wave with white foam
meteor_impact_basin|brown round meteor crater
mithrilore|dark rock with shining silver ore
ironore|dark rock with gray iron ore
towercrane|yellow tower crane
shippingcontainer|red shipping container
steeldrum|blue steel oil barrel
bolt|shiny steel bolt screw
screwnut|shiny steel hexagon nut
ancientgear|bronze gear wheel
gasometer|gray gas meter box with pipes
coilspring|steel coil spring
neon_arcade_tower|purple neon arcade tower building
holo_wayfinder_pillar|futuristic blue hologram signpost
trafficcone|orange traffic cone
lunar_habitat_dome|white moon base dome with solar panel
bio_dome|glass greenhouse dome with plants
crystal_cliff_ridge|cluster of tall purple crystals on rock
crystal_cave|cave entrance with purple crystals
fluorite_octahedron|green and purple octahedron gem
stonecolumn|white marble column
fortress_citadel|gray stone fortress with red flags
championship_flag|red hanging banner with a golden star
cathedral_spire|gothic cathedral with two blue spires
crystal_alien_flora|pink crystal flower with purple leaves
whirlpoolwave|round blue whirlpool seen from above
power_plant|power plant with red white chimneys
piston|steel engine piston
starfragment|broken golden star
clocktower|wooden clock tower with a big clock
ancient_shrine_ruin|ruined white stone temple with broken columns
space_warp_gate|round space portal with purple swirl
blackhole|black hole with an orange glowing ring
rocket|red and white cartoon rocket flying diagonally
spaceport_base|white rocket launch base with dome and tower
colosseum_arena|round stone colosseum arena with red flags
padlock|golden padlock
diamond|sparkling light blue diamond gem
star|shiny golden star
coin|shiny golden coin with a star
treasurechest|closed red treasure chest with golden trim
mimicbox|treasure chest with teeth and tongue
mysterydoor|stone magic doorway with glowing golden light and steps
raindrop|blue water drop
snowflake|blue snowflake
tumbleweed|brown tumbleweed ball
icicle|blue icicle pointing down
flame|orange fire flame
boomerang|red boomerang
lightning|yellow lightning bolt
magicwand|magic wand with a golden star
ironsword|steel sword
explosive|round black bomb with a lit fuse
feather|white feather
hammer|big steel hammer
boxingglove|red boxing glove
tornado|gray tornado
shuriken|steel ninja star with a red gem
umbrella|blue and white umbrella
mirror|oval hand mirror with golden frame
magnet|red horseshoe magnet
fryingpan|black frying pan
grass|tuft of bright green grass
daisy|white daisy flower with green stem
poppy|red poppy flower with green stem
tulip|red tulip flower with green leaves
dandelionflower|yellow dandelion flower
snowdrop|white snowdrop flower
nightbloom|white night blooming flower
moss|green moss clump
coal|black coal lump
branchcoral|red branch coral
coral|red coral with green seaweed and a small blue fish
seashell|open pink clam shell with a pearl
conch|orange spiral conch shell
mist|x
willow|green weeping willow tree
deadtree|leafless dead brown tree
stump|tree stump with rings'''
O=dict(l.split('|') for l in O.split('\n'));os.makedirs('in/spr',exist_ok=True)
B='''cloudstep|fluffy white cloud platform with blue outline
spike|three sharp steel spikes on a metal base
starblock|square golden block with a big yellow star
iceblock|square light blue ice block, shiny
rockblock|gray cracked boulder rock
crate|square wooden crate with diagonal plank
elecblock|square purple metal block with a yellow lightning bolt
ironblock|square dark cracked iron block with yellow bolts
plankstep|short brown wooden plank with a golden band
panelstep|short golden metal beam with dark holes
signboard|wide blank wooden sign board, empty planks'''
B=dict(l.split('|') for l in B.split('\n'));L=[]
import numpy as np
for k in B:
    if k=='signboard':
        q=S['#plank'];t=A.crop((q[0],q[1],q[0]+q[2],q[1]+q[3])).resize((96,32));t.save(f'in/spr/{k}.png')
    else:
        im=np.asarray(Image.open(f'in/g/t_{k}.png').convert('RGB'),np.int32);d=np.abs(im-[236,236,240]).sum(2)>14;o=np.dstack([im,d*255]).astype('uint8');im=Image.fromarray(o,'RGBA');im=im.resize((im.width//4,im.height//4),Image.NEAREST);im.save(f'in/spr/{k}.png')
    L.append((k,B[k]))
for k in need:
    c=[n for n in S if n.split('.')[0]==k];q=S[max(c,key=lambda n:S[n][3]*(1 if n in(k,k+'.i92',k+'.i96',k+'.i100') or S[n][3]>40 else .8))];A.crop((q[0],q[1],q[0]+q[2],q[1]+q[3])).save(f'in/spr/{k}.png');L.append((k,O.get(k,k.replace('_',' '))))
first=['starblock','cloudstep','coin','apple','crate','diamond','signboard','star', 'daisy','poppy','tulip','dandelionflower','grass','sunflower','mysterydoor','key']
L.sort(key=lambda q:first.index(q[0]) if q[0] in first else 99)
STY='CH, single cute cartoon video game item, bold clean dark outlines, smooth cel shading, vivid colors, polished 2D platformer game art, plain light gray background'
ix={}
for i in range(0,len(L),8):
    n=f'p{i//8:02d}';ix[n]=[k for k,_ in L[i:i+8]];sheet(n,[f'in/spr/{k}.png' for k in ix[n]],[d for _,d in L[i:i+8]],st=.6,seed=70+i,sty=STY,pr='085_' if i<16 else '25_')
json.dump(ix,open('pidx.json','w'));print(len(L),len(ix))
