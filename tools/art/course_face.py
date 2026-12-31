import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageOps
from scipy.spatial import cKDTree
from scipy import ndimage as nd
N=12500; rng=np.random.default_rng(7)
im=Image.open('me.jpg').convert('RGB'); a=np.asarray(im).astype(float)
# background: near white, joined to the top or the sides
w=(a.min(2)>236); lab,_=nd.label(w); keep=set(np.unique(np.r_[lab[0],lab[:300,0],lab[:300,-1]]))-{0}
bg=np.isin(lab,list(keep)); bg=nd.binary_dilation(bg,iterations=2)
g=np.asarray(ImageOps.autocontrast(im.convert('L'))).astype(float)/255
m=(~bg).astype(float); g=g**.6
I=nd.gaussian_filter(g*m,30)/np.maximum(nd.gaussian_filter(m,30),.02); gain=np.clip((.68/np.maximum(I,.05))**.8,.75,1.35)
yy=np.arange(g.shape[0])[:,None]; gain=1+(gain-1)*np.clip((345-yy)/30,0,1)            # the head only, not the suit
g=np.clip(g*gain,0,1); g=np.clip(g+1.3*(g-nd.gaussian_filter(g,3))+.35*(g-nd.gaussian_filter(g,16)),0,1)*.95+.03   # local contrast, so eyes and beard read
g[bg]=0
ed=np.hypot(nd.sobel(nd.gaussian_filter(np.where(bg,0.,1.),1),0),nd.sobel(nd.gaussian_filter(np.where(bg,0.,1.),1),1))
ed[:,:6]=0; ed[:,-6:]=0; d=np.clip(g,0,1)**2.0+.03*(~bg)+.10*np.clip(ed,0,1)*(~bg)
h,W=d.shape; fade=np.clip((h-np.arange(h))/90,0,1)**1.2; d*=fade[:,None]; cx=np.minimum(np.arange(W),W-1-np.arange(W)); d*=np.clip(cx/50,0,1)[None,:]; d=d[80:]; g=g[80:]; h=d.shape[0]
S=3; D=nd.zoom(d,S,order=1).clip(0); H,WW=D.shape
p=rng.choice(D.size,N,p=(D/D.sum()).ravel()); P=np.c_[p%WW,p//WW].astype(float)
ys,xs=np.mgrid[0:H,0:WW]; Q=np.c_[xs.ravel(),ys.ravel()]; wt=D.ravel(); m=wt>.004; Q=Q[m]; wt=wt[m]
for _ in range(28):
    k=cKDTree(P).query(Q,workers=4)[1]; s=np.bincount(k,wt,N); ok=s>0
    P[ok,0]=np.bincount(k,wt*Q[:,0],N)[ok]/s[ok]; P[ok,1]=np.bincount(k,wt*Q[:,1],N)[ok]/s[ok]
lum=nd.map_coordinates(nd.zoom(g,S,order=1),[P[:,1],P[:,0]],order=1).clip(0,1)
order=rng.permutation(N); P=P[order]; lum=lum[order]
out=np.zeros((N,3),'<u2'); out[:,0]=P[:,0]/WW*65535; out[:,1]=P[:,1]/H*65535; out[:,2]=lum*65535
out.tofile('face.bin')
Z=2; V=Image.new('RGB',(WW*Z//2*1,H*Z//2),(17,13,12)); dr=ImageDraw.Draw(V)
A,B,C=np.array([168,52,79]),np.array([240,164,80]),np.array([250,240,224])
for (x,y),l in zip(P,lum):
    c=A+(B-A)*min(l/.5,1) if l<.5 else B+(C-B)*((l-.5)/.5); r=1.1+1.5*l
    dr.ellipse([x-r,y-r,x+r,y+r],fill=tuple(int(v) for v in c))
V.save('face.png'); print(V.size)
