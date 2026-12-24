import numpy as np, json
from PIL import Image
from hdr import oku,yaz
from concurrent.futures import ProcessPoolExecutor
Image.MAX_IMAGE_PIXELS=None
K='../../'
P={'dogum':('qwantani_sunrise_puresky',None,0),'acik':('kloofendal_43d_clear_puresky','gok_acik',3072),'gunduz':('kloofendal_48d_partly_cloudy_puresky',None,0),'yagmur':('overcast_soil_puresky','gok_yagmur',3072),'sis':('kloofendal_misty_morning_puresky',None,0),'firtina':('mud_road_puresky',None,0),'batim':('belfast_sunset_puresky',None,0),'gece':('qwantani_moonrise_puresky','gok_gece',4096)}
# Ekrandaki gökyüzü görüntüsünü gok_bant.py üretir; buradaki webp çıktısı kullanılmaz.
def f(k):
    n,c,W=P[k]; a=oku(f'{n}_1k.hdr'); H,_,_=a.shape; h=a.reshape(H//2,2,H,2,3).mean((1,3)); L=h.mean(-1); hh,w=L.shape
    med=np.median(L[:hh//2]); t=(14 if k!='gece' else 7)*med; h=h*np.minimum(1,t/np.maximum(L,1e-9))[...,None]; el=(np.arange(hh)+.5)/hh; ag=np.sin(el*np.pi)[:,None,None]
    ust=h[:hh//2]; ort=(ust*ag[:hh//2]*np.cos(el*np.pi)[:hh//2,None,None]).sum((0,1))/(ag[:hh//2]*np.cos(el*np.pi)[:hh//2,None,None]).sum()/w; olc=ort.mean(); h/=olc
    yaz(K+f'public/doku/{k}.hdr',h); s=lambda e0,e1:(h[int((90-e1)/180*hh):int((90-e0)/180*hh)+1].reshape(-1,3).mean(0)).round(3).tolist()
    if c:
        im=np.asarray(Image.open(n+'.jpg').convert('RGB').resize((W,W//2),Image.LANCZOS)).astype(float); im+=np.random.default_rng(1).normal(0,.7,im.shape); Image.fromarray(np.clip(im+.5,0,255).astype('uint8')).save(K+f'public/doku/{c}.webp',quality=86)
    return k,{'ort':(ort/olc).round(3).tolist(),'ufuk':s(2,7),'orta':s(18,30),'tepe':s(55,80)}
if __name__=='__main__':
    import sys; P={k:v for k,v in P.items() if k in sys.argv[1:]} if sys.argv[1:] else P # yalnız adı verilenler yenilenir
    r=json.load(open(K+'src/gok.json')); r|=dict(ProcessPoolExecutor(3).map(f,P)); json.dump(r,open(K+'src/gok.json','w'),indent=1); [print(k,v) for k,v in r.items()]
