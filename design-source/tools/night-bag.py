import cv2,numpy as np,sys,os
from PIL import Image
S=sys.argv[1]; P=os.path.expanduser('~/xaan/public')
Image.open(S+'/vid/first.png').save(P+'/hero/skate.webp',quality=70)
im=np.array(Image.open(S+'/cut4/noir4k.png')); a=im[...,3].copy(); rgb=im[...,:3].copy()
k=im.shape[1]/1400
def P4(*v): return [int(q*k) for q in v]
poly=np.array([P4(*p) for p in [(866,328),(900,308),(1008,308),(1046,326),(1062,470),(975,514),(874,486)]])
mask=np.zeros(a.shape,np.uint8); cv2.fillPoly(mask,[poly],255)
x0,y0,x1,y1=P4(780,220,1150,600); win=rgb[y0:y1,x0:x1].astype(np.float32); mw=mask[y0:y1,x0:x1]
# colour and light: spread smoothly in from the edges
d=8; sm=cv2.resize(cv2.GaussianBlur(win,(0,0),6*k*.6),None,fx=1/d,fy=1/d,interpolation=cv2.INTER_AREA); ms=cv2.resize(cv2.dilate(mw,np.ones((25,25))),(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST)>0
fill=sm.copy(); fill[ms]=sm[~ms].mean(0)
for _ in range(4000): b=cv2.blur(fill,(3,3),borderType=cv2.BORDER_REPLICATE); fill[ms]=b[ms]
low=cv2.resize(fill,(win.shape[1],win.shape[0]),interpolation=cv2.INTER_CUBIC)
# grain and soft creases: from the clean leather just below
def grain(x,y):
    q0,r0,q1,r1=P4(x,y,x+210,y+140); t=rgb[r0:r1,q0:q1].astype(np.float32); return t-cv2.GaussianBlur(t,(0,0),14*k)
A=grain(850,508); B=grain(1000,508)[:A.shape[0],::-1]; h0=A.shape[0]; w0=min(A.shape[1],B.shape[1]); off=P4(80)[0]; ov=h0-off
r=np.linspace(0,1,ov)[:,None,None]
hi=np.zeros((off+h0,w0,3),np.float32); hi[:off]=A[:off,:w0]; hi[off:h0]=A[off:,:w0]*np.sqrt(1-r)+B[:ov,:w0]*np.sqrt(r); hi[h0:]=B[ov:,:w0]
lay=np.zeros_like(win); oy,ox=P4(300)[0]-y0,P4(860)[0]-x0; h=min(hi.shape[0],lay.shape[0]-oy); lay[oy:oy+h,ox:ox+hi.shape[1]]=hi[:h]
al=cv2.GaussianBlur(mw.astype(np.float32)/255,(0,0),4*k)[...,None]
rgb[y0:y1,x0:x1]=np.clip(win*(1-al)+(low+lay)*al,0,255).astype(np.uint8)
f=np.clip((rgb.astype(np.float32)/255)**0.74*1.02,0,1); out=(f*255).astype(np.uint8)
o=Image.fromarray(np.dstack([out,a])); o.save(S+'/night4k.png',compress_level=1)
o.resize((1400,round(o.height*1400/o.width)),Image.LANCZOS).save(S+'/night-new.webp',quality=88); o.resize((1400,round(o.height*1400/o.width)),Image.LANCZOS).save(P+'/bags/night.webp',quality=88)
os.makedirs(P+'/details',exist_ok=True)
for n,(l,t,r) in {'handle':(520,-30,560),'zip':(262,130,470),'pocket':(560,690,560),'side':(200,740,480)}.items():
    b=tuple(int(v*k) for v in (l,t,l+r,t+r)); c=o.crop(b); bg=Image.new('RGB',c.size,'#d6ff3f'); bg.paste(c,(0,0),c); bg.resize((1000,1000),Image.LANCZOS).save(f'{P}/details/{n}.webp',quality=86)
sh=Image.new('RGB',(1900,1000),'#d6ff3f'); q=o.resize((820,1000)); sh.paste(q,(0,0),q)
for i,n in enumerate(['handle','zip','pocket','side']): sh.paste(Image.open(f'{P}/details/{n}.webp').resize((490,490)),(880+(i%2)*505,(i//2)*505))
sh.save(S+'/bag.png'); o.crop(tuple(P4(650,150,1340,700))).convert('RGB').resize((1035,825)).save(S+'/patch.png')
