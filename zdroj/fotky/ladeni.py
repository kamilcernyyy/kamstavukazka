"""Jednotné ladění fotek Kamstav: klidnější zeleň a nebe, čisté světlo, stíny lehce do modré. Kámen zůstává věrný."""
import cv2,numpy as np
from PIL import Image
def ladit(im,klid=1.0):
    x=np.asarray(im.convert('RGB')).astype(np.float32)/255
    m=x.reshape(-1,3).mean(0); wb=(m.mean()/np.maximum(m,.02))**.28; x=np.clip(x*wb,0,1)          # část barevného závoje pryč
    y=x@np.array([.2126,.7152,.0722],np.float32); lo,hi=np.percentile(y,(.6,99.4)); lo*=.35; hi=hi+(1-hi)*.45; x=np.clip((x-lo)/(hi-lo),0,1)
    med=np.median(x@np.array([.2126,.7152,.0722],np.float32)); x=x**np.clip(np.log(.5)/np.log(max(med,.05)),.8,1.03)   # podobná světlost
    h=cv2.cvtColor(x.astype(np.float32),cv2.COLOR_RGB2HSV); H,S,V=h[...,0],h[...,1],h[...,2]
    w=lambda c,r,s:np.clip(1-(np.abs((H-c+180)%360-180)-r)/s,0,1)
    zel=w(100,32,22); neb=w(214,26,18); S*=1-.28*zel*klid-.24*neb*klid; V*=1-.03*zel*klid; H-=5*zel*klid; S*=.95; h[...,1]=S; h[...,0]=H%360
    x=cv2.cvtColor(h,cv2.COLOR_HSV2RGB); y=(x@np.array([.2126,.7152,.0722],np.float32))[...,None]
    x=x+(x*x*(3-2*x)-x)*.07; x=x+np.array([-.010,-.001,.020],np.float32)*(1-y)**3
    return Image.fromarray((np.clip(x,0,1)*255+.5).astype(np.uint8))
