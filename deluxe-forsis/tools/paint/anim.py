# 옛 그림의 여덟 장면 움직임(어디가 어디로 갔나)을 재서 새 그림 한 장을 똑같이 움직인다
import json,numpy as np,cv2
from PIL import Image
from cut import cut
HD='/home/user/forma/deluxe-forsis/src/hd/'
class Old:
    def __init__(s,t): s.J=json.load(open(HD+t+'.json'));s.A=Image.open(HD+t+'.webp').convert('RGBA')
    def fr(s,k):
        q=s.J[k];return [np.asarray(s.A.crop((q['at'][i],q['at'][i+1],q['at'][i]+q['w'],q['at'][i+1]+q['h'])),np.float32) for i in range(0,16,2)]
def comp(a,P,U):
    a=np.pad(a,((P,P),(P,P),(0,0)));A=a[...,3:]/255;c=a[...,:3]*A+np.array([120,90,200])*(1-A);return cv2.resize(c.astype(np.uint8),None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC),cv2.resize(A[...,0],None,fx=U,fy=U,interpolation=cv2.INTER_LINEAR)
def frames(old,k,r,z,dens,force=1.):
    """r: cut 결과, z: 종이에서 옛 점 하나의 크기, dens: 새 그림에서 옛 점 하나를 몇 점으로. → (그림들, 여백 P(옛 점))"""
    F=old.fr(k);h,w=F[0].shape[:2];ys,xs=np.where(F[0][...,3]>0);ox,oy=xs.min(),ys.min();P=14;U=4;W,H=(w+2*P),(h+2*P)
    # 새 그림을 옛 그림의 자리(여백 P)에 올린다
    x=(r['box'][0]-r['src'][0])/z-2+ox+P;y=(r['box'][1]-r['src'][1])/z-2+oy+P;im=r['im'].astype(np.float32);im[...,:3]*=im[...,3:]/255
    s=dens/z;M=np.array([[s,0,x*dens],[0,s,y*dens]],np.float32);src=im
    if s<1: k0=max(.01,(1/s-1)*.45);src=cv2.GaussianBlur(im,(0,0),k0)
    N=cv2.warpAffine(src,M,(W*dens,H*dens),flags=cv2.INTER_CUBIC);N=np.clip(N,0,255)
    c0,a0=comp(F[0],P,U);g0=cv2.cvtColor(c0,cv2.COLOR_RGB2GRAY);out=[];dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);gy,gx=np.mgrid[0:H*dens,0:W*dens].astype(np.float32);seen=[]
    for i in range(8):
        same=next((j for j in range(i) if np.array_equal(F[i],F[j])),None)
        if same is not None: out.append(out[same]);continue
        if i==0: out.append(N);continue
        c1,a1=comp(F[i],P,U);fl=dis.calc(cv2.cvtColor(c1,cv2.COLOR_RGB2GRAY),g0,None);m=np.maximum(a1,.0)[...,None]+1e-3;sg=U*2.2;fl=cv2.GaussianBlur(fl*m,(0,0),sg)/cv2.GaussianBlur(m,(0,0),sg)[...,None]
        fl=cv2.resize(fl,(W*dens,H*dens),interpolation=cv2.INTER_LINEAR)*(dens/U)*force;out.append(np.clip(cv2.remap(N,gx+fl[...,0],gy+fl[...,1],cv2.INTER_CUBIC,borderValue=0),0,255))
    return out,P
def unpre(a): A=np.maximum(a[...,3:],1);return np.dstack([np.clip(a[...,:3]*255/A,0,255),a[...,3]]).round().astype(np.uint8)
if __name__=='__main__':
    import sys
    idx=json.load(open('idx.json'));n=sys.argv[1];old=Old('mobs' if n[0] in 'de' else 'bosses');R,M=cut(n);rows=[]
    from mk import G
    for k,r in zip(idx[n],R[1:]):
        F0=old.fr(k)[0];ys,xs=np.where(F0[...,3]>0);z=r['src'][2]/(xs.max()-xs.min()+1+4);O,P=frames(old,k,r,z,3);b=np.zeros((150,150*8,3),np.uint8)+np.array([110,160,120],np.uint8)
        for i,o in enumerate(O):
            u=Image.fromarray(unpre(o));u.thumbnail((150,150));t=Image.fromarray(b);t.paste(u,(i*150,0),u);b=np.array(t)
        rows.append(b)
    Image.fromarray(np.vstack(rows)).save('anim.png')
