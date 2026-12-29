import sys;sys.path[:0]=['/home/claude']
from fotky import *
from davka import VSE
from concurrent.futures import ProcessPoolExecutor
S=json.load(open('/home/claude/kv7/zdroj/rozmery.json'))
def j(k):
    im=Image.open(f'/home/claude/hot/{k}.png').convert('RGB')
    for w in(480,800):
        if w in S[k]['sizes']:x=doostri(im.resize((w,round(im.height*w/im.width)),Image.LANCZOS),.3);x.save(f'{O}{k}-{w}.avif',quality=49,speed=3)
if __name__=='__main__':
    S.pop('plot-sloupky-drevena-vypln',0)
    with ProcessPoolExecutor(2) as e:list(e.map(j,S))
    for i in range(1,6):
        im=Image.open(f'{O}uvod-{i}-m1200.webp').convert('RGB').resize((800,930),Image.LANCZOS);im.save(f'{O}uvod-{i}-m800.avif',quality=48,speed=3);print(os.path.getsize(f'{O}uvod-{i}-m800.avif')//1024)
