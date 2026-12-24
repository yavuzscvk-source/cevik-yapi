import os; import numpy as np; from PIL import Image
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/doku/')
def kare(a):
    c,m=(np.asarray(Image.open(f'y_{a}_{n}.png').convert('RGB')).astype(float)/255 for n in range(2)); m=m[...,:1]; H,W=c.shape[0]//2,c.shape[1]//2
    q=lambda x:x.reshape(H,2,W,2,-1).mean((1,3)); w=q(m); tb=(c*m).sum((0,1))/m.sum(); d=np.where(w>.02,q(c*m)/np.maximum(w,1e-4),0); g=np.where(w>.02,1,0.)
    for _ in range(12): # kenar dolgusu: küçültülmüş dokuda açık renk çizgi çıkmaz
        s=sum(np.roll(d*g,(y,x),(0,1)) for y in(-1,0,1) for x in(-1,0,1)); k=sum(np.roll(g,(y,x),(0,1)) for y in(-1,0,1) for x in(-1,0,1)); yeni=(g==0)&(k>0); d=np.where(yeni,s/np.maximum(k,1e-4),d); g=np.where(yeni,1,g)
    w[:,:3]=w[:,-3:]=0; w[:3]=0; return np.concatenate([np.clip(np.where(g>0,d,tb),0,1),np.clip(w*1.3,0,1)],-1)
im=Image.fromarray((np.concatenate([kare(a) for a in 'absp'],1)*255+.5).astype('uint8'),'RGBA'); im.save(K+'yaprak.webp',quality=82,alpha_quality=75,method=6,exact=True); print(im.size,os.path.getsize(K+'yaprak.webp'))
z=Image.new('RGBA',im.size,(140,170,205,255)); z.alpha_composite(im); z.convert('RGB').resize((1400,700)).save('yaprak.jpg')
