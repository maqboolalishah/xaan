import sys, numpy as np
from PIL import Image, ImageFilter
S=sys.argv[1]; OUT=sys.argv[2]
def load(n):
    im=Image.open(f"{S}/cut/{n}.png").convert("RGBA"); a=im.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6))
    im.putalpha(a); return im
def hsv(rgb):
    mx=rgb.max(-1); mn=rgb.min(-1); d=mx-mn+1e-6
    r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    return h,d/(mx+1e-6),mx
def smooth(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def blur(m,r): return np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)))/255.
def ramp(L,stops):
    xs=[s[0] for s in stops]; cs=np.array([[int(s[1][i:i+2],16)/255 for i in (0,2,4)] for s in stops])
    return np.stack([np.interp(L,xs,cs[:,i]) for i in range(3)],-1)
R={
 'lime':[(0,'1d2600'),(.22,'677a00'),(.5,'c3e41a'),(.75,'dcff45'),(1,'fbffe0')],
 'chocolate':[(0,'0d0504'),(.3,'2e1710'),(.6,'5a3122'),(.85,'95614a'),(1,'f0d9cb')],
 'milk':[(0,'2b211b'),(.2,'8f8378'),(.5,'ddd5ca'),(.75,'f6f2ea'),(1,'ffffff')],
}
def go(n,keep,w):
    im=load(n); px=np.asarray(im).astype(float)/255; rgb,a=px[...,:3],px[...,3]
    h,s,v=hsv(rgb); m=blur(keep(h,s,v,rgb),1.2)
    L=rgb@np.array([.3,.59,.11]); q=L[(a>.9)&(m<.2)]; lo,hi=np.percentile(q,[.5,99.3]); med=np.median(q)
    t=np.clip((L-lo)/(hi-lo),0,1); g=np.log(.52)/np.log((med-lo)/(hi-lo)); t=t**g
    for c,st in R.items():
        o=ramp(t,st); o=o*(1-m[...,None])+rgb*m[...,None]
        save(Image.fromarray((np.dstack([o,a])*255).round().astype('uint8'),'RGBA'),f"{n}-{c}",w)
    save(im,f"{n}-original",w)
def save(im,name,w):
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(f"{OUT}/{name}.webp",quality=88,method=5); print(name,im.size)

from PIL import ImageDraw
W,H=1491,1062
band=Image.new('L',(W,H),0); d=ImageDraw.Draw(band); k=W/345
d.line([(x*k,y*k) for x,y in [(0,52),(8,72),(30,100),(60,118),(105,128),(150,118),(190,90),(215,50),(232,10)]],fill=255,width=int(26*k),joint='curve')
band=np.asarray(band.filter(ImageFilter.GaussianBlur(3)))/255.
go('weave',lambda h,s,v,c: band*smooth(h,21,27)*(1-smooth(h,65,80))*smooth(s,.06,.14)*smooth(v,.2,.35),1491)
go('satchel',lambda h,s,v,c: smooth(h,14,22)*(1-smooth(h,62,75))*smooth(s,.22,.34),841)
