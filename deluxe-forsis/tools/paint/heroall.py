import json,sys,numpy as np
from PIL import Image
from heroaa import smooth,R
import subprocess,io
src=subprocess.run(['git','-C',R,'show','88c3695:deluxe-forsis/src/hd/hero.webp'],capture_output=True).stdout;im=np.asarray(Image.open(io.BytesIO(src)).convert('RGBA')).copy();F=json.load(open(R+'hero.json'))['frames'];o=im.copy()
for k,f in F.items(): s=np.s_[f['y']:f['y']+f['h'],f['x']:f['x']+f['w']];o[s]=smooth(im[s])
Image.fromarray(o).save(R+'hero.webp',quality=94,method=6,alpha_quality=100);print(len(F),o.shape,len(src)//1024)
