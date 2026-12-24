# 썬글라스맨 그림: 생김새·색은 그대로, 계단진 테두리만 매끈하게 (키워서 부드럽게 → 가장자리 다시 또렷하게 → 되돌리기)
import sys,json,numpy as np,cv2
from PIL import Image
R='/home/user/forma/deluxe-forsis/src/hd/'
def smooth(im,Z=4):
    h,w=im.shape[:2];P=4;p=np.pad(im,((P,P),(P,P),(0,0))).astype(np.float32);A=p[...,3]/255;H,W=A.shape
    up=lambda q,m=cv2.INTER_CUBIC:cv2.resize(q,(W*Z,H*Z),interpolation=m)
    sm=np.clip((cv2.GaussianBlur(up(A),(0,0),1.25*Z)-.5)*1.6*Z+.5,0,1)          # 매끈한 실루엣
    keep=cv2.GaussianBlur(up(A),(0,0),.5*Z);sm=np.maximum(sm,np.clip((keep-.82)*6,0,1))   # 뾰족한 끝·가는 곳은 지킨다
    # 색: 투명한 곳은 가까운 색으로 채운 뒤 살짝만 부드럽게
    from scipy import ndimage as N
    ix=N.distance_transform_edt(A<.6,return_distances=False,return_indices=True);C=p[ix[0],ix[1],:3];c=cv2.GaussianBlur(up(C),(0,0),.55*Z)
    # 바깥 윤곽선: 원래 테두리 색(주변에서 가장 어두운 색)을 매끈한 실루엣 안쪽 1.9화소에 두른다
    D=C.sum(2);er=cv2.erode(D,np.ones((5,5),np.uint8));dark=np.zeros_like(C);m=(D<=er+6)&(A>.6);jx=N.distance_transform_edt(~m,return_distances=False,return_indices=True);dark=cv2.GaussianBlur(C[jx[0],jx[1]],(0,0),2.2)
    d=cv2.distanceTransform((sm>.5).astype(np.uint8),cv2.DIST_L2,5)/Z;t=np.clip((1.75-d)/.7+.5,0,1)
    wasl=up(cv2.GaussianBlur((D<250).astype(np.float32),(0,0),1.6));t=t*np.clip(wasl*3.2,0,1);c=c*(1-t[...,None])+np.minimum(up(dark),c+30)*t[...,None]
    q=np.dstack([c*sm[...,None],sm*255]);q=np.clip(cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA),0,255)[P:-P,P:-P];B=q[...,3:];return np.dstack([np.clip(q[...,:3]*255/np.maximum(B,1),0,255),np.where(B<6,0,B)]).round().astype(np.uint8)
if __name__=='__main__':
    im=np.asarray(Image.open(R+'hero.webp').convert('RGBA'));F=json.load(open(R+'hero.json'))['frames'];o=[]
    for k in ('idle','run1' if 'run1' in F else list(F)[4]):
        f=F[k];c=im[f['y']:f['y']+f['h'],f['x']:f['x']+f['w']]
        for v in (c,smooth(c)): b=Image.new('RGBA',(c.shape[1],c.shape[0]),(110,190,130,255));b.alpha_composite(Image.fromarray(v,'RGBA'));o.append(b.resize((b.width*4,b.height*4),0))
    W=sum(q.width for q in o[:2]);z=Image.new('RGB',(W,o[0].height+o[2].height));z.paste(o[0],(0,0));z.paste(o[1],(o[0].width,0));z.paste(o[2],(0,o[0].height));z.paste(o[3],(o[2].width,o[0].height));z.save('../plan/z.png');print(z.size)
