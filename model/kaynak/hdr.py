import numpy as np
def oku(p):
    f=open(p,'rb').read(); i=f.index(b'\n\n')+2; j=f.index(b'\n',i); t=f[i:j].split(); H,W=int(t[1]),int(t[3]); b=np.frombuffer(f,np.uint8,offset=j+1); o=np.zeros((H,W,4),np.uint8); k=0
    for y in range(H):
        k+=4
        for c in range(4):
            x=0
            while x<W:
                n=int(b[k]); k+=1
                if n>128: o[y,x:x+n-128,c]=b[k]; k+=1; x+=n-128
                else: o[y,x:x+n,c]=b[k:k+n]; k+=n; x+=n
    return o[...,:3]*np.exp2(o[...,3:].astype(float)-136)
def yaz(p,a):
    H,W,_=a.shape; m=np.maximum(a.max(-1),1e-9); e=np.ceil(np.log2(m)+1e-9); s=256/np.exp2(e); o=np.concatenate([np.clip(a*s[...,None],0,255),(e+128)[...,None]],-1).astype(np.uint8)
    out=bytearray(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n'%(H,W))
    for y in range(H):
        out+=bytes([2,2,W>>8,W&255])
        for c in range(4):
            r=o[y,:,c]; x=0
            while x<W:
                n=1
                while x+n<W and n<127 and r[x+n]==r[x]: n+=1
                if n>3: out+=bytes([128+n,r[x]]); x+=n; continue
                s0=x; 
                while x<W and x-s0<128:
                    if x+3<W and r[x]==r[x+1]==r[x+2]==r[x+3]: break
                    x+=1
                out+=bytes([x-s0])+r[s0:x].tobytes()
    open(p,'wb').write(out)
