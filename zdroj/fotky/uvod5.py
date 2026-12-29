"""Pět úvodních záběrů: výřez na počítač a na telefon, 2× rozlišení, stejné ladění, hloubková mapa pro pohyb kamery."""
import sys
from fotky import *
from zpr import sr,hloubka
O5='/home/claude/kv7/pub/foto/'
#      soubor      svisle  počítač (x0,y0,šířka)  telefon (x0,y0,šířka) v podílech; výška z poměru
U=[('304.jpg',0,(0,.255,1),(.12,.165,.86)),('363.jpg',1,(0,.06,1),(.16,.02,.66)),('582.jpg',0,(0,.13,1),(0,.12,1)),('109.jpg',0,(.03,.0,.97),(.3,.0,.66)),('446.jpg',1,(0,.06,1),(0,.05,1))]
def vyrez(im,b,p):
    w,h=im.size;x=int(b[0]*w);W=int(b[2]*w);H=int(W/p)
    if H>h:H=h;W=int(H*p)
    y=min(int(b[1]*h),h-H);return im.crop((x,y,min(x+W,w),y+H))
if __name__=='__main__':
    for i in [int(a) for a in sys.argv[2:]] or range(5):
        f,u,b,m=U[i];im=nacti(f)
        if u:im=svisle(im)[0]
        for s,bx,p,sz in(('',b,1.6,(2560,1600)),('m',m,.86,(1200,1395))):
            c=vyrez(im,bx,p);d=hloubka(c)
            if sys.argv[1]=='test':film(ladit(c)).resize((sz[0]//3,sz[1]//3)).save(f'/tmp/u{i}{s}.png');continue
            k=c if c.width>=sz[0]*.97 else sr(c,.5);k=film(ladit(k.resize(sz,Image.LANCZOS)),.06);z=np.random.default_rng(i).normal(0,1,(sz[1],sz[0],1)).astype(np.float32);z=cv2.GaussianBlur(z,(0,0),.7)[...,None]*3.2
            k=Image.fromarray(np.clip(np.asarray(doostri(k,.35),np.float32)+z,0,255).astype(np.uint8))
            for w in((2560,1600) if not s else (1200,800)):
                x=k if w==sz[0] else k.resize((w,round(sz[1]*w/sz[0])),Image.LANCZOS)
                x.save(f'{O5}uvod-{i+1}-{s}{w}.avif',quality=56 if w>1200 else 58,speed=4);x.save(f'{O5}uvod-{i+1}-{s}{w}.webp',quality=76,method=5)
            D=Image.fromarray((d*255).astype(np.uint8)).resize((512,round(512*sz[1]/sz[0])),Image.LANCZOS);D.save(f'{O5}uvod-{i+1}-{"m" if s else "d"}h.webp',quality=88,method=6)
            print(i,s,c.size,flush=True)
