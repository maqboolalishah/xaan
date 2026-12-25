import numpy as np,math,random,sys
from PIL import Image,ImageDraw,ImageFilter
S=sys.argv[1]; N=1200; rng=np.random.default_rng(4); random.seed(4)
L=np.array([-.45,-.62,.64]); L/=np.linalg.norm(L)
Y,X=np.mgrid[0:N,0:N].astype(np.float32)
fuzz=np.array(Image.fromarray((rng.random((N//2,N//2))*255).astype(np.uint8)).resize((N,N),Image.BILINEAR)).astype(np.float32)/64-2
def stitch(u,v):  # little V stitches, one cell per unit
    r=np.floor(v); cv=v-r; cu=((u+.5*(r%2))%1)-.5
    d=np.minimum(np.abs(cu-.27*cv-.06),np.abs(cu+.27*cv+.06)); return np.exp(-(d/.17)**2)*(.55+.45*np.sin(np.pi*np.clip(cv*.92+.04,0,1)))
def blob(canvas,cx,cy,rx,ry,rot,col,rows,cols,flat=1.0):
    c,s=math.cos(rot),math.sin(rot); dx,dy=X-cx,Y-cy; x=(dx*c+dy*s)/rx; y=(-dx*s+dy*c)/ry; q=x*x+y*y; m=q<1
    z=np.sqrt(np.clip(1-q,0,1)); lat=np.arcsin(np.clip(y,-1,1)); lon=np.arctan2(x,z+1e-6)
    h=stitch(lon/np.pi*cols,(lat/np.pi+.5)*rows); gy,gx=np.gradient(h); 
    nx=(x*c/1-y*s)*flat-gx*3.2; ny=(x*s+y*c)*flat-gy*3.2; nz=z+.25; n=np.sqrt(nx*nx+ny*ny+nz*nz)
    d=np.clip((nx*L[0]+ny*L[1]+nz*L[2])/n,0,1); sh=(.56+.56*d)*(.70+.36*h)*(.80+.20*z)*(1+.05*fuzz)
    out=np.clip(np.array(col)[None,None]*sh[...,None]+0,0,255); e=np.clip((1-np.sqrt(q))*min(rx,ry)/2.2,0,1)*m
    # fuzzy yarn edge
    canvas[...,:3]=canvas[...,:3]*(1-e[...,None])+out*e[...,None]; canvas[...,3]=np.maximum(canvas[...,3],e*255)
def cord(canvas,pts,w,col):
    pts=np.array(pts,float)
    for k in range(int(len(pts))):
        x,y=pts[k]; t=pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]; t/=np.linalg.norm(t)+1e-6; x0,x1,y0,y1=int(x-w-2),int(x+w+3),int(y-w-2),int(y+w+3)
        yy,xx=np.mgrid[y0:y1,x0:x1]; dx,dy=xx-x,yy-y; r=np.hypot(dx,dy)/w; side=(dx*-t[1]+dy*t[0])/w; m=np.clip((1-r)*w/2,0,1)
        sh=.55+.45*np.sqrt(np.clip(1-side**2,0,1))*(.75+.25*np.sin(k*.42+side*3.2)); sh=sh-side*.12
        p=canvas[y0:y1,x0:x1]; p[...,:3]=p[...,:3]*(1-m[...,None])+np.array(col)*sh[...,None]*m[...,None]; p[...,3]=np.maximum(p[...,3],m*255)
def bez(a,b,c,n=260): t=np.linspace(0,1,n)[:,None]; return (1-t)**2*np.array(a)+2*t*(1-t)*np.array(b)+t*t*np.array(c)
def save(im,n):
    if isinstance(im,np.ndarray): im=Image.fromarray(np.clip(im,0,255).astype(np.uint8))
    b=im.getbbox(); im=im.crop(b); s=max(im.size); o=Image.new('RGBA',(s,s),(0,0,0,0)); o.paste(im,((s-im.width)//2,0)); o.resize((640,640),Image.LANCZOS).save(f'{S}/nc/{n}.png')
# crochet cherries
c=np.zeros((N,N,4),np.float32)
cord(c,bez((640,150),(420,330),(400,640)),17,(96,140,52)); cord(c,bez((640,150),(760,330),(790,700)),17,(96,140,52))
blob(c,800,235,190,92,.42,(112,168,62),7,5,.8); blob(c,385,800,232,226,.1,(214,30,44),11,8); blob(c,815,850,226,220,-.12,(224,34,48),11,8); save(c,'cherry')
# crochet daisy
c=np.zeros((N,N,4),np.float32)
for k in range(6):
    a=k*math.pi/3+math.pi/6; blob(c,600+300*math.cos(a),600+300*math.sin(a),232,172,a,(250,244,232),8,6,.75)
blob(c,600,600,178,178,0,(246,186,40),8,7); save(c,'daisy')
# faux-fur pompom
def pom(col,n):
    im=Image.new('RGBA',(N,N),(0,0,0,0)); d=ImageDraw.Draw(im); K=[]
    for _ in range(26000):
        v=rng.normal(size=3); v/=np.linalg.norm(v); 
        if v[2]>-.35: K.append(v)
    d.ellipse([255,295,945,985],fill=tuple(int(q*.8) for q in col)+(255,))
    K.sort(key=lambda v:v[2])
    for v in K:
        R=335; ln=95+rng.random()*85; p=np.array([600+v[0]*R,640+v[1]*R]); w=rng.normal(size=2)*.22; pts=[]
        for t in np.linspace(0,1,6): pts.append((p[0]+(v[0]+w[0]*t)*ln*t,p[1]+(v[1]+w[1]*t)*ln*t+22*t*t))
        l=max(0,float(v@L)); s=(.36+.74*l)*(.84+.3*rng.random())
        for i in range(5):
            f=s*(.72+.09*i); d.line([pts[i],pts[i+1]],fill=tuple(int(min(255,q*f+18*l*i/4)) for q in col)+(255,),width=4 if i<3 else 3)
    save(im.filter(ImageFilter.GaussianBlur(.6)),n)
pom((205,242,60),'pompom')
# silk tassel
im=Image.new('RGBA',(N,N),(0,0,0,0)); d=ImageDraw.Draw(im); base=(244,150,30)
for k in range(1500):
    u=rng.uniform(-1,1); z=rng.random(); x0=600+u*78; x1=600+u*(190+18*z)+rng.normal()*7; yb=1105-abs(u)*26+rng.normal()*13
    s=(.45+.62*z)*(1.08-.42*max(0,u+.15)-.16*(u<-.75)); pts=[(x0+(x1-x0)*(t**.62)+4*math.sin(t*5+k),400+(yb-400)*t) for t in np.linspace(0,1,14)]
    d.line(pts,fill=tuple(int(min(255,q*s)) for q in base)+(255,),width=4)
a=np.array(im).astype(np.float32)
def bead(cx,cy,rx,ry,col,ridg=0):
    x=(X-cx)/rx; y=(Y-cy)/ry; q=x*x+y*y; z=np.sqrt(np.clip(1-q,0,1)); dd=np.clip(x*L[0]+y*L[1]+z*L[2],0,1); r=1 if not ridg else .8+.2*np.cos(np.arctan2(x,z+1e-6)*ridg)
    o=np.array(col)*((.32+.8*dd)*r)[...,None]+255*(dd**26)[...,None]*.8; e=np.clip((1-np.sqrt(q))*min(rx,ry)/2,0,1)[...,None]; a[...,:3]=a[...,:3]*(1-e)+o*e; a[...,3]=np.maximum(a[...,3],e[...,0]*255)
bead(600,330,122,112,(246,156,34),0)
for k in range(7): bead(600,408+k*9,92,9,(217,182,92))
bead(600,190,62,58,(222,186,92),12); save(a,'tassel')
