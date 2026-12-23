# Komşu bina pencere atlası: üst sıra 4 pencere, alt sıra 4 balkon kapısı. A kanalı: cam (1) / doğrama (0,5)
import numpy as np
from PIL import Image, ImageFilter
N=512; S=2; W=N*S; R=np.random.default_rng(7)
yy,xx=np.mgrid[0:W,0:W]/W
def yum(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ses(n,k,s=1.):                                                       # yumuşak 1B gürültü (kumaş kıvrımı)
    a=R.random(k+3); q=np.linspace(0,k,n); i=q.astype(int); f=q-i; f=f*f*(3-2*f); return (a[i]*(1-f)+a[i+1]*f-.5)*2*s
def profil(im,x0,y0,x1,y1,c,g=10):                                        # pahlı doğrama çıtası: üst/sol kenar aydınlık, alt/sağ koyu
    x0,y0,x1,y1=[int(v) for v in (x0,y0,x1,y1)]; h,w=y1-y0,x1-x0
    if h<=0 or w<=0: return
    a=np.ones((h,w)); X=np.arange(w)[None]; Y=np.arange(h)[:,None]
    a=a+.07*(X<g)+.09*(Y<g)-.16*(X>=w-g)-.14*(Y>=h-g); im[y0:y1,x0:x1]=np.array(c)*a[...,None]
def kumas(w,h,renk,kiv,ince):                                             # dökümlü perde: düzensiz pileler, aşağıda koyulaşma
    x=np.linspace(0,1,w); faz=x*kiv*2*np.pi+ses(w,9,2.2); p=.5+.5*np.sin(faz); p=p**.7; e=.5+.5*np.sin(faz*2.7+1); b=.5+.38*p+.12*e
    Y=np.linspace(0,1,h)[:,None]; kay=1-.22*Y-.25*np.exp(-Y*18); return np.array(renk)[None,None]*(b[None]*kay)[...,None], (ince+(1-ince)*(1-p)*.5)[None,:,None]
def tile(v,kapi):
    koyu=v==2; F=(62,64,66) if koyu else (232,232,229); im=np.ones((W,W,3))*np.array((168,165,158)); m=np.full((W,W),128.)
    k=lambda a:int(round(a*W)); profil(im,k(.02),k(.02),k(.98),k(.98),F,12); b=k(.072); n=2; ic=k(.03)
    im[b-8:W-b+8,b-8:W-b+8]=np.array(F)*.45                               # kanat ile kasa arasındaki fitil
    xs=[b+(W-2*b)*i/n for i in range(n+1)]
    for i in range(n):
        ax,ay,bx,by=xs[i]+3,b,xs[i+1]-3,W-b; alt=k(.24) if kapi and v in (1,3) else 0; profil(im,ax,ay,bx,by,F,9)
        x0,x1,g0,g1=int(ax+ic),int(bx-ic),int(ay+ic),int(by-ic-alt); w,h=x1-x0,g1-g0
        if alt: profil(im,x0,g1+ic,x1,by-ic,np.array(F)*.97,14)            # alt dolgu panel
        im[g0-7:g1+7,x0-7:x1+7]=np.array(F)*.3; Y=np.linspace(0,1,h)[:,None,None]; X=np.linspace(0,1,w)[None,:,None]
        a=np.array([33,38,43])*(1-Y)+np.array([13,15,17])*Y                # karanlık oda
        a=np.broadcast_to(a,(h,w,3)).copy(); arka=np.exp(-((X-.6)**2*9+(Y-.3)**2*7)); a+=arka*np.array([26,21,14])*(1 if i==0 else .6)
        fx=X[0,:,0]
        if v==0:                                                          # boydan tül
            c,o=kumas(w,h,(216,214,207),7 if not kapi else 8,.62); a=a*(1-o)+c*o
        if v==1:                                                          # yarıya toplanmış kalın perde + ince tül
            c,o=kumas(w,h,(206,204,198),8,.42); a=a*(1-o)+c*o; q=yum(.46,.40,fx) if i==0 else yum(.54,.60,fx); c,_=kumas(w,h,(176,158,134),9,1); q=q[None,:,None]; a=a*(1-q)+c*q
        if v==2:                                                          # perde kenarda, içerisi görünür
            q=yum(.24,.19,fx) if i==0 else yum(.76,.81,fx); c,_=kumas(w,h,(170,168,162),11,1); q=q[None,:,None]; a=a*(1-q)+c*q; a+=yum(.60,.64,Y)*(X>.3)*np.array([20,16,11])*yum(1.,.75,Y)
        if v==3:                                                          # iki kanatta aynı hizada inik stor
            s=(np.linspace(0,1,h)*(34 if not kapi else 44))%1; c=np.array([204,200,190])*(.80+.2*yum(0,.35,s)-.12*yum(.8,1,s))[:,None,None]; pan=.46; q=yum(pan+.003,pan-.003,Y); a=a*(1-q)+c*q; e=np.exp(-((Y-pan-.012)/.010)**2); a=a*(1-e)+np.array([120,117,110])*e
            c,o=kumas(w,h,(198,196,190),6,.35); o=o*(1-q); a=a*(1-o)+c*o
        # camda gök yansıması: yukarıda açık, ufukta karşı binaların koyu silueti
        a=a*.93+np.array([92,108,122])*(.34*yum(.75,0,Y)+.05); egik=yum(.10,0,np.abs(((X+.42*Y+.13*i)%1.0)-.5)); a+=egik*np.array([15,17,19])
        gl=np.minimum(yum(0,.05,Y),yum(0,.035,X)); a*=.45+.55*gl            # çerçevenin cama düşen gölgesi
        im[g0:g1,x0:x1]=a; m[g0:g1,x0:x1]=255
        if i==1: profil(im,ax+k(.006),k(.50),ax+k(.022),k(.60),(172,172,170),4)
    im*=(.55+.45*yum(0,.10,yy))[...,None]*(.90+.10*yum(0,.05,xx))[...,None]; im+=R.normal(0,1.2,(W,W,1))
    o=Image.fromarray(np.clip(im,0,255).astype('uint8')); o.putalpha(Image.fromarray(m.astype('uint8'))); return o.resize((N,N),Image.LANCZOS)
A=Image.new('RGBA',(N*4,N*2))
for r in range(2):
    for v in range(4): A.paste(tile(v,r==1),(v*N,r*N))
A.save('public/doku/pencere.webp',quality=88,alpha_quality=90,exact=True)
