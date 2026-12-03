# Normalizza i decori ritagliati verso la home: sfondo avorio #f7eee4, saturazione, calore, luce e nitidezza.
import sys,glob,os,numpy as np
from PIL import Image
from scipy.ndimage import laplace,gaussian_filter
SRC=sys.argv[1]; DST=sys.argv[2]
NEWBG=np.array([247,238,228],np.float32)
T_SAT,T_WARM,T_VAL,T_SHARP=0.30,0.20,0.83,6.0
def hsv_stats(rgb,m):
    mx=rgb.max(-1);mn=rgb.min(-1);s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-3),0)
    return s[m].mean(),mx[m].mean()/255,((rgb[...,0]-rgb[...,2])/255)[m].mean()
def sharp(rgb,m): return np.abs(laplace(rgb.mean(-1)/255))[m].mean()*100
def mode_bg(rgb,al):
    m=al>0.95; mx=rgb.max(-1);mn=rgb.min(-1);s=(mx-mn)/np.maximum(mx,1)
    c=rgb[m&(s<0.12)&(mx>225)]
    if len(c)<0.02*m.sum() or len(c)<500: return None
    q=(c//3).astype(int);k=q[:,0]*10000+q[:,1]*100+q[:,2]
    v,n=np.unique(k,return_counts=True);top=v[n.argmax()]
    sel=c[k==top];return sel.mean(0)
for f in sorted(glob.glob(SRC+'/*/*.webp')):
    im=np.asarray(Image.open(f).convert('RGBA'),np.float32);rgb=im[...,:3].copy();al=im[...,3]/255
    bg=mode_bg(rgb,al)
    wbg=np.zeros(al.shape,np.float32)
    if bg is not None:
        d=np.sqrt(((rgb-bg)**2).sum(-1));wbg=np.clip(1-(d-4)/10,0,1)*(al>0.02)
    content=(al>0.6)&(wbg<0.5)
    if content.sum()<50: content=al>0.3
    s,v,w=hsv_stats(rgb,content)
    # saturazione: mescola verso il grigio di luminanza
    k=np.clip(T_SAT/max(s,1e-3),0.72,1.0)
    lum=(rgb*[0.299,0.587,0.114]).sum(-1,keepdims=True)
    out=lum+(rgb-lum)*k
    # calore: riduce il divario rosso-blu
    dw=(w*k-T_WARM)*255*0.5 if w*k>T_WARM else 0
    out[...,0]-=dw*0.5;out[...,2]+=dw*0.5
    # luce: porta la luminosità media verso la home (solo schiarire, max +6%)
    s2,v2,_=hsv_stats(np.clip(out,0,255),content)
    gain=np.clip(T_VAL/max(v2,1e-3),1.0,1.06);out=255-(255-out)/gain if gain>1 else out
    # sfondo vecchio del mockup -> avorio della home
    out=out*(1-wbg[...,None])+(rgb+(NEWBG-(bg if bg is not None else NEWBG)))*wbg[...,None]
    out=np.clip(out,0,255)
    # nitidezza: sfoca poco a poco finché arriva vicino alla home (solo decori grandi)
    r=0.0
    if content.sum()>20000:
        for r in np.arange(0.0,1.25,0.15):
            if r==0: test=out
            else:
                pm=np.dstack([out*al[...,None],al*255]);b=np.stack([gaussian_filter(pm[...,i],r) for i in range(4)],-1)
                a2=b[...,3]/255;test=np.where(a2[...,None]>1e-3,b[...,:3]/np.maximum(a2[...,None],1e-3),out)
            if sharp(test,content)<=T_SHARP: break
        if r>0: out=test;al=a2
    rel=os.path.relpath(f,SRC);o=os.path.join(DST,rel)
    Image.fromarray(np.dstack([np.clip(out,0,255),al*255]).astype(np.uint8),'RGBA').save(o,quality=88)
    s3,v3,w3=hsv_stats(out,content)
    print(f'{rel:30s} bg {None if bg is None else bg.round()} sat {s:.2f}->{s3:.2f} val {v:.2f}->{v3:.2f} warm {w:.2f}->{w3:.2f} blur {r:.2f} sharp->{sharp(out,content):.1f}')
