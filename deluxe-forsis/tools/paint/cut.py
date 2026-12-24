# 새 그림 종이 → 바탕을 지운 낱장. 테두리의 번짐은 어두운 선 색으로 되돌리고 투명도로 바꾼다
import json,sys,numpy as np,cv2
from PIL import Image
from scipy import ndimage as N
BG=np.array([236,236,240],np.float32)
def cut(name,out=None):
    M=json.load(open(f'in/{name}.map.json'));im=np.asarray(Image.open(out or f'out/{name}.png').convert('RGB'),np.float32);src=np.asarray(Image.open(f'in/{name}.png').convert('RGB'),np.float32);S=M['S'];C=M['C'];H,W,_=im.shape
    # 바탕색은 칸마다 조금씩 다르다 → 가장자리 색으로 고르게
    b=np.zeros_like(im);k=0
    for y in range(0,H-S+1,S):
        for x in range(0,C*S,S):
            t=im[y:y+S,x:x+S];e=np.concatenate([t[:9].reshape(-1,3),t[:,:9].reshape(-1,3),t[:,-9:].reshape(-1,3)]);b[y:y+S,x:x+S]=np.median(e,0)
    b[b.sum(2)==0]=BG;b=cv2.GaussianBlur(b,(0,0),S/12);d=np.sqrt(((im-b)**2).sum(2));srcd=np.sqrt(((src-BG)**2).sum(2))
    near=d<34;lab,n=N.label(near);edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0};bg=np.isin(lab,list(edge))
    sz=N.sum(near,lab,range(1,n+1)) if n else []          # 다리 사이처럼 갇힌 바탕: 옛 그림에서도 바탕이던 곳만
    if n:
        was=N.mean((srcd<12).astype(np.float32),lab,range(1,n+1))
        for i in range(n):
            if i+1 not in edge and sz[i]>60 and was[i]>.6: bg|=lab==i+1
    fg=~bg;fg=N.binary_opening(fg,iterations=1);L,m=N.label(N.binary_dilation(fg,iterations=2));res=[]
    dist=N.distance_transform_edt(fg);core=dist>3.2;idx=N.distance_transform_edt(~core,return_distances=False,return_indices=True);inner=im[idx[0],idx[1]]
    den=np.sqrt(((inner-b)**2).sum(2))+1;al=np.clip((d-10)/(den*.86-10+1e-3),0,1);al=np.where(core,1,np.where(dist>0,al,0));col=np.where((al<.985)[...,None],np.clip((im-b*(1-al[...,None]))/np.maximum(al[...,None],.2),0,255),im);col=np.where((dist<2)[...,None],np.minimum(col,inner*1.15+8),col)
    al=np.clip((al-.34)/.56,0,1)*np.where(dist<4,np.clip((d-26)/44,0,1),1)      # 바깥 옅은 띠 걷어 내기
    cen=N.center_of_mass(fg,L,range(1,m+1)) if m else [];area=N.sum(fg,L,range(1,m+1)) if m else []
    for i,bx in enumerate(M['bx']):
        if i==0 or not bx: res.append(None);continue
        x0,y0=i%C*S,i//C*S;own=[j+1 for j in range(m) if x0<=cen[j][1]<x0+S and y0<=cen[j][0]<y0+S];big=max([area[j-1] for j in own] or [0]);own=[j for j in own if area[j-1]>max(24,big*.004)]
        a=al*np.isin(L,own);
        if a.max()<=0: res.append(None);continue
        ys,xs=np.where(a>.03);y1,y2,x1,x2=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        o=np.dstack([col,a*255])[y1:y2,x1:x2].round().clip(0,255).astype(np.uint8);res.append(dict(im=o,box=[int(x1),int(y1),int(x2-x1),int(y2-y1)],src=bx))
    return res,M
if __name__=='__main__':
    r,M=cut(sys.argv[1]);k=[q for q in r if q];S=M['S'];c=Image.new('RGB',(S*len(k)//(2 if len(k)>4 else 1)+S,S*(2 if len(k)>4 else 1)),(92,170,110));n=0;cols=c.width//S
    for q in k: i=Image.fromarray(q['im'],'RGBA');c.paste(i,(n%cols*S+(S-i.width)//2,n//cols*S+S-i.height-8),i);n+=1
    c.save('cut.png')
