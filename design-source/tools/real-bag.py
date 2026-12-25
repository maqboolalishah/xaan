import cv2,numpy as np,os,sys
from PIL import Image
S,P=sys.argv[1:3]
def cutout(n,out,w,gamma=1.0,cap=None,tint=1.0,hole=None):
    im=np.array(Image.open(f'{S}/rcut/{n}-2x.png')).astype(np.float32); a=im[...,3]/255; rgb=im[...,:3]
    # pull the edge in a touch, and repaint the rim from inside so no white studio light is left on it
    a=np.clip((cv2.GaussianBlur(cv2.erode(a,np.ones((5,5))),(0,0),1.1)-.08)/.88,0,1)
    if n=='front': a=np.clip((cv2.GaussianBlur(cv2.erode(im[...,3]/255,np.ones((5,5))),(0,0),3.2)-.32)/.36,0,1) # smooth outline, no thin parts to lose
    if n=='angle': H,W=a.shape; a[int(.5*H):int(.532*H),int(.698*W):int(.76*W)]=0 # half-hidden buckle that reads as a speck
    core=(cv2.erode((im[...,3]>250).astype(np.uint8),np.ones((13,13)))>0).astype(np.float32)
    num=cv2.GaussianBlur(rgb*core[...,None],(0,0),7); den=cv2.GaussianBlur(core,(0,0),7)[...,None]
    fill=num/np.maximum(den,1e-3); lum=rgb.mean(2); rim=(core<.5)&(den[...,0]>.01)&(lum>fill.mean(2)+14)
    m=cv2.GaussianBlur(rim.astype(np.float32),(0,0),1.2)[...,None]; rgb=rgb*(1-m)+fill*m
    if hole: # studio white seen through a ring or strap gap, only inside this part of the photo
        H,W=a.shape; x0,y0,x1,y1=hole; z=np.zeros_like(a); z[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]=1
        a=a*(1-z*np.clip((cv2.GaussianBlur(rgb.mean(2),(0,0),1)-150)/45,0,1))
    l=rgb.mean(2,keepdims=True); rgb=rgb*np.where(l>120,120+(l-120)*.45,l)/np.maximum(l,1) if n=='front' else rgb # calm the hard shine down the side
    v=np.clip(rgb/255,0,1); g=v.mean(2,keepdims=True); v=g+(v-g)*tint
    if cap: # tame the blown-out studio light on the back panel
        l=v.mean(2,keepdims=True); t=np.where(l>cap,cap+(l-cap)*.22,l); v=v*t/np.maximum(l,1e-3)
    v=v**gamma; v=np.clip(v+(v-cv2.GaussianBlur(v,(0,0),2.2))*.55,0,1)
    o=Image.fromarray(np.dstack([(v*255),(a*255)]).astype(np.uint8)); o=o.crop(o.getbbox()); o=o.resize((w,round(o.height*w/o.width)),Image.LANCZOS); o.save(f'{P}/bags/{out}.webp',quality=90); print(out,o.size); return o
O=[cutout('front','night-front',1300,1.1,tint=.45,hole=(.93,.33,1,.45)),cutout('angle','night-angle',1100,1.0,hole=(.66,.3,.86,.56)),cutout('side','night-side',1100,1.05,.42,.45)]
os.makedirs(P+'/details',exist_ok=True)
def sq(n,out,x,y,s):
    i=Image.open(f'{S}/real/{n}.png').crop((x,y,x+s,y+s)).resize((1100,1100),Image.LANCZOS); v=np.array(i).astype(np.float32); v=np.clip(v+(v-cv2.GaussianBlur(v,(0,0),2))*.5,0,255); Image.fromarray(v.astype(np.uint8)).save(f'{P}/details/{out}.webp',quality=86)
sq('logo','logo',0,190,720); sq('handle','top-handle',0,150,738); sq('back','back-pocket',0,60,738); sq('inside','inside',0,120,712); sq('sleeve','sleeve',0,150,730)
c=Image.new('RGB',(2000,1240),'#d6ff3f'); c.paste('#74452c',(1000,0,2000,820)); x=10
for o in O:
    j=o.copy(); j.thumbnail((640,800)); c.paste(j,(x,10),j); x+=665
for k,n in enumerate(['logo','top-handle','back-pocket','inside','sleeve']): c.paste(Image.open(f'{P}/details/{n}.webp').resize((395,395)),(k*400,835))
c.save(S+'/real/fin.png')
