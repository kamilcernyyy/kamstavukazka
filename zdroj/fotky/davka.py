import json,sys,os
from concurrent.futures import ProcessPoolExecutor
from fotky import *
from seznam import NOVE
S=json.load(open('stare.json'));S['dlazba-chodnik-zidka'][1]=[0,0,.905,1];S['dlazba-terasa-drevnik'][1]=[.047,0,1,1]
UP={'krb-interier-vysoky','plot-sloupky-drevena-vypln','zidka-obklad-podezdivky','obklad-schodiste','obklad-fasada-drevo','dlazba-pred-domem','dlazba-chodnik-zidka','dlazba-terasa-drevnik'}
S['dlazba-sachovnice'][1]=[0,.14,1,1]
VSE={k:(v[0],v[1],k in UP,False) for k,v in S.items()}
VSE|={'krb-obklad':('krb-obklad-1600.webp',None,True,True),'vyvysene-zahony-2':('vyvysene-zahony-2-1600.webp',None,False,True),'zahony-stavba':('vyvysene-zahony-1-1536.webp',None,False,True)}
VSE|={k:(v[0],v[1],bool(v[2]),False) for k,v in NOVE.items()}
def jede(k):
    f,b,u,w=VSE[k];im,q=priprav(f,b,u,w);im.save(f'/home/claude/hot/{k}.png',compress_level=1);return k,im.size,q
if __name__=='__main__':
    os.makedirs('hot',exist_ok=True);K=sys.argv[1:] or list(VSE)
    with ProcessPoolExecutor(2) as e:
        for r in e.map(jede,K):print(*r,flush=True)
