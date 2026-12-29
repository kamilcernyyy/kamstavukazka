"""Mapa kamene pro světlo: R,G = sklon, B = pořadí odkrývání (0 žíly a hřebeny, 1 plochy)."""
import cv2,os,numpy as np
from PIL import Image
A='pub/assets/';R='/home/claude/stare_img/'
def mapa(barva,relief,jm):
    r=Image.open(relief).convert('RGB');W,H=r.size;c=Image.open(barva).convert('RGB').resize((W,H),Image.LANCZOS);k=W/1100 if W>900 else 1.0
    g=cv2.cvtColor(np.asarray(c),cv2.COLOR_RGB2GRAY).astype(np.float32);P=64;pad=lambda x:np.vstack([x[-P:],x,x[:P]]);G=pad(g);b=lambda s:cv2.GaussianBlur(G,(0,0),s*k)
    hr=np.maximum(b(.9)-b(5),0)*1.2+np.maximum(b(3)-b(18),0)*1.5+np.maximum(b(9)-b(60),0)*1.1;n=pad(np.asarray(r,np.float32));sk=cv2.GaussianBlur(np.hypot(n[...,0]-128,n[...,1]-128),(0,0),1.4)/60
    o=hr/hr.std()+sk*.35
    st=lambda x,q:cv2.GaussianBlur(x,(0,0),q*k)      # vyrovnat místně: žíly mají být všude stejně výrazné
    o=o-st(o,70);o=o/(np.sqrt(st(o*o,90))+.12*o.std());o=o[P:-P];por=1-np.argsort(np.argsort(o.ravel())).reshape(o.shape)/o.size;x=np.asarray(r).copy();x[...,2]=(por*255).astype(np.uint8)
    Image.fromarray(x).save(f'{A}{jm}.avif',quality=52,speed=3,subsampling='4:4:4');print(jm,x.shape,os.path.getsize(f'{A}{jm}.avif')//1024)
for v in('','-m'):mapa(f'{A}modra{v}.avif',f'{R}relief{v}.avif','kamen'+v)
