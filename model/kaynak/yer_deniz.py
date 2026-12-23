# deniz dalgası (rüzgâr spektrumu), taşlı toprak ve kayalık yamaç dokuları
import numpy as np; from PIL import Image
K='../../public/doku/'
def deniz(n=512,L=90.,U=5.5,al=.3):
    rg=np.random.default_rng(4); k=2*np.pi*np.fft.fftfreq(n,L/n); kx,ky=np.meshgrid(k,k); km=np.hypot(kx,ky); km[0,0]=1e9; g=9.81; Lw=U*U/g; c=(kx*np.cos(al)+ky*np.sin(al))/km; P=np.exp(-1/(km*Lw)**2)/km**4*(.25+.75*c*c)*np.exp(-(km*.09)**2)*(1+1.2*np.exp(-((km-2.2)/1.4)**2)); P[0,0]=0
    h=(rg.normal(size=(n,n))+1j*rg.normal(size=(n,n)))*np.sqrt(P); F=lambda a:np.real(np.fft.ifft2(a)); z=F(h); s=1/z.std(); sx,sy=F(1j*kx*h)*s,F(1j*ky*h)*s; r=np.sqrt((sx**2+sy**2).mean()); sx/=r; sy/=r; z=z*s; z=np.sign(z)*abs(z)**.9
    v=np.stack([-sx*.33,-sy*.33,z*.22],-1); print('egim',r,abs(sx).max()); Image.fromarray(np.clip(v*127.5+127.5,0,255).astype('uint8')).save(K+'su_n.webp',quality=90)
deniz()
def al(n,ad,sat,k,oz=1024,q=80):
    d=np.asarray(Image.open(f'x_{n}_d.jpg').convert('RGB')).astype(float)/255; g=d.mean(-1,keepdims=True); d=g+(d-g)*sat; d=np.clip(d*np.array(k),0,1); from PIL import ImageFilter
    Image.fromarray((d*255).astype('uint8')).resize((oz,oz),Image.LANCZOS).save(K+ad+'.webp',quality=q); Image.open(f'x_{n}_n.jpg').convert('RGB').resize((oz//2,oz//2),Image.BOX).save(K+ad+'_n.webp',quality=84); l=d**2.2; print(ad,l.mean((0,1)))
al('dry_ground_rocks','toprak',.62,[1.08,1.05,1.05]); al('aerial_rocks_01','kayalik',.8,[1.04,1.0,.97])
