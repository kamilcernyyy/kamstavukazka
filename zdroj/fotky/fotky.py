"""Fotky Kamstav z originálů: srovnat svislice, ořez, světlo a barva, jemné doostření, AVIF+WebP žebřík do pub/foto."""
import sys,os,json,cv2,numpy as np
sys.path[:0]=['/home/claude','/home/claude/kv7']
from PIL import Image,ImageOps
from ladeni import ladit
from zpr import nacti
O='/home/claude/kv7/pub/foto/';W3='/home/claude/src-img/img/'
def svisle(im,mez=11):
    """Najde svislé hrany a vyrovná sbíhání i náklon, jako by fotil stativ."""
    g=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2GRAY);k=1000/max(g.shape);s=cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);L=cv2.createLineSegmentDetector().detect(s)[0]
    if L is None:return im
    L=np.asarray(L).reshape(-1,4)/k;v=L[:,2:]-L[:,:2];v=v.astype(float);n=np.hypot(*v.T);a=np.degrees(np.arctan2(np.abs(v[:,0]),np.abs(v[:,1])));m=(n*k>45)&(a<22);L=L[m];n=n[m]
    if len(L)<6:return im
    w,h=im.size;f=.78*max(w,h);K=np.array([[f,0,w/2],[0,f,h/2],[0,0,1]]);Ki=np.linalg.inv(K);r=np.radians
    def H(p,q):
        A=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]]);B=np.array([[np.cos(q),-np.sin(q),0],[np.sin(q),np.cos(q),0],[0,0,1]]);return K@A@B@Ki
    P=np.c_[L[:,:2],np.ones(len(L))].T;Q=np.c_[L[:,2:],np.ones(len(L))].T;best=(1e9,0,0)
    for p in np.arange(-mez,mez+.1,.5):
        for q in np.arange(-3,3.1,.5):
            M=H(r(p),r(q));a=M@P;b=M@Q;d=b[:2]/b[2]-a[:2]/a[2];e=np.degrees(np.arctan2(np.abs(d[0]),np.abs(d[1])));c=(np.minimum(e,3)*n).sum()/n.sum()+.012*abs(p)+.03*abs(q)
            if c<best[0]:best=(c,p,q)
    _,p,q=best;M=H(r(p),r(q));c=np.array([[0,0,1],[w,0,1],[w,h,1],[0,h,1]]).T;c=M@c;c=(c[:2]/c[2]).T;x0=max(c[0,0],c[3,0]);x1=min(c[1,0],c[2,0]);y0=max(c[0,1],c[1,1]);y1=min(c[2,1],c[3,1])
    T=np.array([[1,0,-x0],[0,1,-y0],[0,0,1]])@M;return Image.fromarray(cv2.warpPerspective(np.asarray(im),T,(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)),(p,q)
def film(im,v=.10):
    """Pryč s mobilním HDR: měkký přechod do světel, hlubší stíny, klidnější barvy, jemná vinětace."""
    x=np.asarray(im,np.float32)/255;l=x@np.array([.2126,.7152,.0722],np.float32);b=cv2.GaussianBlur(l,(0,0),max(im.size)/28);k=np.clip(l+(b-.46)*.16*np.clip(1-abs(b-.5)*1.2,0,1),0,1);x*=((k+.02)/(l+.02))[...,None]
    x=np.where(x>.8,.8+(1-np.exp(-(x-.8)/.2*1.15))*.2/(1-np.exp(-1.15)),x);x=np.clip(x,0,1);x=x+(x*x*(3-2*x)-x)*.16;g=(x@np.array([.2126,.7152,.0722],np.float32))[...,None];x=g+(x-g)*.93
    H,W=x.shape[:2];yy,xx=np.mgrid[-1:1:H*1j,-1:1:W*1j].astype(np.float32);x*=(1-v*np.clip((xx*xx+yy*yy)/2,0,1)**1.4)[...,None];return Image.fromarray((np.clip(x,0,1)*255+.5).astype(np.uint8))
def doostri(im,s=.45,r=.9):
    x=np.asarray(im,np.float32);l=cv2.cvtColor(im and np.asarray(im),cv2.COLOR_RGB2YCrCb)[...,0].astype(np.float32);d=l-cv2.GaussianBlur(l,(0,0),r);d=np.sign(d)*np.maximum(np.abs(d)-1.2,0);d=np.clip(d,-22,22);return Image.fromarray(np.clip(x+(d*s)[...,None],0,255).astype(np.uint8))
def priprav(f,box=None,up=False,web=False):
    im=Image.open(W3+f).convert('RGB') if web else nacti(f);u=''
    if up:
        r=svisle(im)
        if isinstance(r,tuple):im,u=r
    if box:w,h=im.size;im=im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h)))
    return film(ladit(im)),u
def zebrik(k,im):
    w0,h0=im.size;m=min(w0,2048);lad=[w for w in(480,800,1200,1600) if w<m*.93]+[m]
    for w in lad:
        x=doostri(im if w==w0 else im.resize((w,round(h0*w/w0)),Image.LANCZOS),.4 if w>1000 else .3);x.save(f'{O}{k}-{w}.webp',quality=78,method=5);x.save(f'{O}{k}-{w}.avif',quality=57 if w>900 else 58,speed=5)
    return {'w':m,'h':round(h0*m/w0),'sizes':lad}
