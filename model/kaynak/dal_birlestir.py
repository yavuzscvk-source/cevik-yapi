import numpy as np; from PIL import Image
K='../../public/doku/'; px=384
def oku(a,n,p): return np.asarray(Image.open(f'k_{a}_{n}.png').convert('RGB')).astype(float)/255
def kare(a,p):
    c,m,n=(oku(a,i,p) for i in range(3)); m=m[...,:1]; N=c.shape[0]; f=N//p
    q=lambda x:x[:p*f,:p*f].reshape(p,f,p,f,-1).mean((1,3)); w=q(m); tb=(c*m).sum((0,1))/m.sum(); 
    d=np.where(w>.02,q(c*m)/np.maximum(w,1e-4),0); g=np.where(w>.02,1,0.)
    for _ in range(10): # kenar dolgusu
        s=sum(np.roll(d*g,(y,x),(0,1)) for y in(-1,0,1) for x in(-1,0,1)); k=sum(np.roll(g,(y,x),(0,1)) for y in(-1,0,1) for x in(-1,0,1)); yeni=(g==0)&(k>0); d=np.where(yeni,s/np.maximum(k,1e-4),d); g=np.where(yeni,1,g)
    d=np.where(g>0,d,tb); nn=q(n*m)/np.maximum(w,1e-4); nn=np.where(w>.02,nn,[.5,.5,1.]); return d,np.clip(w*1.25,0,1),nn
def yaz(ad,izgara,p,nk):
    R=[];
    for sat in izgara: R.append([np.concatenate(x,1) for x in zip(*[kare(a,p) for a in sat])])
    c,a,n=[np.concatenate(x,0) for x in zip(*R)]; im=Image.fromarray((np.concatenate([np.clip(c,0,1),a],-1)*255+.5).astype('uint8'),'RGBA'); im.save(K+ad+'.webp',quality=84,alpha_quality=80,method=6,exact=True)
    if nk: Image.fromarray((n*255+.5).astype('uint8')).resize((im.width//2,im.height//2),Image.BOX).save(K+ad+'_n.webp',quality=82)
    print(ad,im.size,a.mean()); return im
a=yaz('calik',[[f'm{i}_{e}' for i in range(8)] for e in range(2)],px,True); b=yaz('dal',[['d0','d1']],512,False)
s=Image.new('RGB',(1536,900),(150,175,200)); s.paste(a.resize((1536,384)),(0,0),a.resize((1536,384))); s.paste(Image.open(K+'calik_n.webp').crop((0,0,768,192)),(0,390)); s.paste(b.resize((1000,500)),(300,395),b.resize((1000,500))); s.save('../c_kart.jpg',quality=88)
