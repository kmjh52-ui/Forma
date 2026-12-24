# 그림 그리는 일꾼: jobs/*.json 을 차례로 그린다. init=바탕 그림, st=얼마나 새로 그릴지, keep=그대로 둘 네모(그림체 본보기), tile=옆으로 이어지는 그림
import torch,time,json,glob,os,numpy as np
torch.set_num_threads(4)
from PIL import Image
from diffusers import StableDiffusionXLPipeline as P, DPMSolverMultistepScheduler as S
p=P.from_pretrained('x',torch_dtype=torch.bfloat16)
p.unet.to(memory_format=torch.channels_last)
p.scheduler=S.from_config(p.scheduler.config,use_karras_sigmas=True,algorithm_type='dpmsolver++')
V=p.vae;V.to(memory_format=torch.channels_last);V.enable_slicing();B=torch.bfloat16;SF=V.config.scaling_factor
convs=[m for n in (p.unet,p.vae) for m in n.modules() if isinstance(m,torch.nn.Conv2d)]
F=torch.nn.functional
def mk(m):
    o=m._conv_forward
    def f(x,w,b):
        if TILE and m.padding[1]>0: x=F.pad(x,(m.padding[1],m.padding[1],0,0),mode='circular');return F.conv2d(x,w,b,m.stride,(m.padding[0],0),m.dilation,m.groups)
        return o(x,w,b)
    m._conv_forward=f
TILE=False
for m in convs: mk(m)
# 칸마다 다른 설명: 그 칸의 점은 자기 설명만 본다
REG=None
class A:
    def __call__(self,at,hs,encoder_hidden_states=None,attention_mask=None,temb=None,**k):
        e=encoder_hidden_states;cross=e is not None;e=hs if e is None else e;b,n,_=hs.shape
        q,ky,v=at.to_q(hs),at.to_k(e),at.to_v(e);H=at.heads;f=lambda t:t.view(b,-1,H,t.shape[-1]//H).transpose(1,2);mk_=None
        if cross and REG and e.shape[1]>77:
            C,R,W,Hh=REG;z=round((W*Hh/n)**.5);w=W//z;h=n//w;c=(torch.arange(n)%w*C//w)+(torch.arange(n)//w*R//h)*C
            mk_=torch.zeros(1,1,n,e.shape[1]);mk_[0,0]=torch.where(torch.arange(e.shape[1])[None]//77==c[:,None],0.,float('-inf'));mk_=mk_.to(q.dtype)
        o=F.scaled_dot_product_attention(f(q),f(ky),f(v),attn_mask=mk_).transpose(1,2).reshape(b,n,-1)
        return at.to_out[0](o)
p.unet.set_attn_processor(A())
def enc(q): 
    with torch.inference_mode(): return p.encode_prompt(q,device='cpu',num_images_per_prompt=1,do_classifier_free_guidance=False)
C={}
def emb(q):
    if q not in C: e=enc(q);C[q]=(e[0],e[2])
    return C[q]
@torch.inference_mode()
def run(j):
    global TILE,REG
    T0=time.time();TILE=bool(j.get('tile'));w,h=j['w'],j['h'];n=j.get('steps',20);cfg=j.get('cfg',6.5);cut=j.get('cut',.6);g=torch.Generator().manual_seed(j.get('seed',1))
    e,pe=emb(j['p']);REG=None
    if j.get('cells'): z=[emb(q) for q in j['cells']];e=torch.cat([q[0] for q in z],1);pe=torch.stack([q[1] for q in z]).mean(0);REG=(j['C'],j['R'],w//8,h//8)
    u,pu=emb(j.get('n','')) 
    ids=torch.tensor([[max(h,1024),max(w,1024),0,0,max(h,1024),max(w,1024)]],dtype=B)
    s=p.scheduler;s.set_timesteps(n);noise=torch.randn(1,4,h//8,w//8,generator=g);x0=None;ts=s.timesteps;i0=0
    if j.get('init'):
        im=np.asarray(Image.open(j['init']).convert('RGB').resize((w,h),Image.BICUBIC),dtype=np.float32)/127.5-1
        x0=V.encode(torch.from_numpy(im).permute(2,0,1)[None].to(B).to(memory_format=torch.channels_last)).latent_dist.mode().float()*SF
    if x0 is not None and j.get('st',1)<1: i0=n-max(1,round(n*j['st']))
    ts=ts[i0:];s.set_begin_index(i0);sig=s.sigmas
    def noised(k): # DPM++ : alpha_t x0 + sigma_t eps
        a=1/(sig[k]**2+1)**.5;return a*x0+a*sig[k]*noise
    x=noised(i0) if x0 is not None else noise*s.init_noise_sigma
    t0=time.time();M=None
    if j.get('keep'):
        M=torch.ones(1,1,h//8,w//8)
        for a,b,c,d in j['keep']: M[:,:,b//8:d//8,a//8:c//8]=0
    for k,t in enumerate(ts):
        f=(i0+k)/n;two=f<cut;q=x.to(B).to(memory_format=torch.channels_last)
        c=p.unet(q,t,encoder_hidden_states=e,added_cond_kwargs=dict(text_embeds=pe,time_ids=ids)).sample.float()
        if two:
            z=p.unet(q,t,encoder_hidden_states=u,added_cond_kwargs=dict(text_embeds=pu,time_ids=ids)).sample.float();c=z+cfg*(c-z)
        x=s.step(c,t,x,return_dict=False)[0]
        if M is not None: x=M*x+(1-M)*(noised(i0+k+1) if k+1<len(ts) else x0)
    t1=time.time();o=V.decode((x/SF).to(B).to(memory_format=torch.channels_last)).sample[0].float().clamp(-1,1);TILE=False
    Image.fromarray(((o.permute(1,2,0).numpy()+1)*127.5).round().astype('uint8')).save(j['out']);print('   준비 %.0f 계산 %.0f 펼치기 %.0f'%(t0-T0,t1-t0,time.time()-t1),flush=True)
print('준비',flush=True)
while not os.path.exists('stop3'):
    L=sorted(glob.glob('jobs/*.json'))
    if not L: time.sleep(1);continue
    f=L[0];t=time.time()
    try: j=json.load(open(f));run(j);print(f[5:-5],round(time.time()-t),'초',flush=True)
    except Exception as e: print(f,'실패',repr(e)[:300],flush=True)
    os.replace(f,'done/'+f[5:])
