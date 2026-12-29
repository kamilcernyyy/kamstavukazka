"""SR (Real-ESRGAN general) + hloubka (MiDaS), oba modely přes onnxruntime."""
import onnxruntime as ort,numpy as np,cv2
from PIL import Image,ImageOps
o=ort.SessionOptions();o.intra_op_num_threads=2
_s=_d=None
def nacti(f): return ImageOps.exif_transpose(Image.open('/home/claude/orig/'+f)).convert('RGB')
def sr(im,sila=.7,tile=384,pad=12):
    """2× větší obrázek. sila = kolik z modelu, zbytek je poctivé zvětšení originálu (drží přirozenou strukturu)."""
    global _s;_s=_s or ort.InferenceSession('/home/claude/mdl/sr.onnx',o)
    x=np.asarray(im,np.float32)/255;H,W=x.shape[:2];y=np.zeros((H*2,W*2,3),np.float32);p=np.pad(x,((pad,pad),(pad,pad),(0,0)),'reflect')
    for i in range(0,H,tile):
        for j in range(0,W,tile):
            h,w=min(tile,H-i),min(tile,W-j);t=p[i:i+h+2*pad,j:j+w+2*pad].transpose(2,0,1)[None];r=_s.run(None,{'x':t})[0][0].transpose(1,2,0)[pad*4:(pad+h)*4,pad*4:(pad+w)*4]
            y[i*2:(i+h)*2,j*2:(j+w)*2]=cv2.resize(r,(w*2,h*2),interpolation=cv2.INTER_AREA)
    b=cv2.resize(x,(W*2,H*2),interpolation=cv2.INTER_CUBIC);y=y*sila+b*(1-sila)
    return Image.fromarray((np.clip(y,0,1)*255+.5).astype(np.uint8))
def hloubka(im):
    """0 = daleko, 1 = blízko; hrany dotažené podle fotky."""
    global _d;_d=_d or ort.InferenceSession('/home/claude/mdl/midas.onnx',o)
    x=np.asarray(im,np.float32)/255;t=cv2.resize(x,(384,384),interpolation=cv2.INTER_AREA);n=_d.get_inputs()[0].name
    def r(a): return _d.run(None,{n:((a-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
    d=(r(t)+r(t[:,::-1])[:,::-1])/2
    d=(d-d.min())/(d.max()-d.min());W=1024;H=round(W*im.height/im.width) if im.width>=im.height else 0
    if not H:H=1024;W=round(H*im.width/im.height)
    g=cv2.resize(x,(W,H),interpolation=cv2.INTER_AREA);d=cv2.resize(d.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);d=cv2.ximgproc.guidedFilter(g,d,14,4e-4);d=cv2.dilate(d,np.ones((5,5)));d=cv2.GaussianBlur(d,(0,0),2.2)
    return np.clip((d-np.percentile(d,.5))/(np.percentile(d,99.5)-np.percentile(d,.5)),0,1)
