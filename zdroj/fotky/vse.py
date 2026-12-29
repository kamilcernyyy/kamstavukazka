import json,os,sys
from concurrent.futures import ProcessPoolExecutor
from davka import VSE
from fotky import *
def j(k): return k,zebrik(k,Image.open(f'/home/claude/hot/{k}.png').convert('RGB'))
if __name__=='__main__':
    with ProcessPoolExecutor(2) as e:R=dict(e.map(j,VSE))
    json.dump(R,open('/home/claude/kv7/zdroj/rozmery.json','w'),indent=0);print('hotovo',len(R))
