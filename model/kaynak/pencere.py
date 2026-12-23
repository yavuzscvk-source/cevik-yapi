# Komşu bina pencere atlası: üst sıra 4 pencere, alt sıra 4 balkon kapısı. A kanalı: cam (1) / doğrama (0,5)
import numpy as np, random
from PIL import Image, ImageDraw, ImageFilter
N=512; S=2; random.seed(4)
def tile(v,kapi):
    W=N*S; im=Image.new('RGB',(W,W),(236,236,233)); m=Image.new('L',(W,W),128); d=ImageDraw.Draw(im); dm=ImageDraw.Draw(m)
    k=lambda a:int(a*W); koyu=v==2
    F=(58,60,62) if koyu else (240,240,238); G=(38,39,41) if koyu else (196,197,196)
    d.rectangle([0,0,W,W],fill=(196,192,184)); d.rectangle([k(.03),k(.03),k(.97),k(.97)],fill=F)
    b=k(.075); y0,y1=b,W-b; n=2 if not(v==3 and not kapi) else 3; xs=[b+(W-2*b)*i/n for i in range(n+1)]
    for i in range(n):
        x0,x1=int(xs[i]+k(.022)),int(xs[i+1]-k(.022)); g0,g1=y0+k(.022),y1-k(.022); d.rectangle([x0-6,g0-6,x1+6,g1+6],fill=G)
        w,h=x1-x0,g1-g0; Y=np.linspace(0,1,h)[:,None,None]; X=np.linspace(0,1,w)[None,:,None]
        a=np.array([46,58,68])*(1-Y)+np.array([20,25,30])*Y; a=np.broadcast_to(a,(h,w,3)).copy()
        a+=np.clip(1-np.abs(X-(.25+.35*Y)-.1*i)*7,0,1)*16                                # eğik yansıma
        tur={0:'tul',1:'yari',2:'acik',3:'stor'}[v] if not kapi else {0:'yari',1:'tul',2:'acik',3:'yari'}[v]
        fx=np.linspace(0,1,w); kivrim=(.5+.5*np.sin(fx*W/N*np.pi*16+np.sin(fx*9)*2))
        def kumas(alpha,renk): 
            c=np.array(renk)[None,None,:]*(.72+.28*kivrim[None,:,None])*(1-.18*Y); return a*(1-alpha)+c*alpha
        if tur=='tul': a=kumas(.62,(214,212,204))
        if tur=='yari':
            q=((fx<.5) if i==0 else (fx>.5))[None,:,None]*1.0; a=kumas(.9*q,(203,190,168) if v!=3 else (150,164,170))
        if tur=='acik': 
            e=((fx<.16) if i==0 else (fx>.84))[None,:,None]*1.0; a=kumas(.85*e,(188,184,176)); a+=((Y>.62)&(X>.3)&(X<.75))*np.array([16,12,8])
        if tur=='stor':
            pan=.35 if i!=1 else .55; sl=((np.linspace(0,1,h)*26)%1)[:,None,None]; c=np.array([206,203,194])*(.8+.2*np.clip(sl*3,0,1)); a=np.where(Y<pan,c,a)
        t=Image.fromarray(np.clip(a,0,255).astype('uint8')); im.paste(t,(x0,g0)); dm.rectangle([x0,g0,x1,g1],fill=255)
        ds=ImageDraw.Draw(im); ds.line([x0,g0,x1,g0],fill=(12,14,16),width=9); ds.line([x0,g0,x0,g1],fill=(18,20,22),width=6)
        if i==n-1: d.rectangle([x0-k(.03),k(.5),x0-k(.018),k(.6)],fill=(150,150,150))
    if v==1 and not kapi: # yarı inik panjur
        h=int(W*.42); sl=np.arange(h)%28/28; c=(np.array([222,220,212])[None,None]*(.72+.28*np.clip(sl*2.2,0,1))[:,None,None]).repeat(W-2*b,1); im.paste(Image.fromarray(c.astype('uint8')),(b,y0)); dm.rectangle([b,y0,W-b,y0+h],fill=128); d.rectangle([b,y0+h,W-b,y0+h+10],fill=(120,118,112))
    # üst gölge (lento)
    g=np.array(im).astype(float); sh=np.ones(W); sh[:k(.12)]=np.linspace(.5,1,k(.12)); g*=sh[:,None,None]; im=Image.fromarray(g.astype('uint8'))
    im.putalpha(m); return im.resize((N,N),Image.LANCZOS)
A=Image.new('RGBA',(N*4,N*2))
for r in range(2):
    for v in range(4): A.paste(tile(v,r==1),(v*N,r*N))
A.save('public/doku/pencere.webp',quality=86,alpha_quality=90,exact=True)
s=np.array(Image.open('public/doku/siva.webp').convert('RGB')).astype(float)/255; print('siva ort',(s**2.2).mean((0,1)),'sapma',(s**2.2).std((0,1)))
B=Image.new('RGB',A.size,(255,0,255)); B.paste(A.convert('RGB')); B.save('c_atlas.jpg')
