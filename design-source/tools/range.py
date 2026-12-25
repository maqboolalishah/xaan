# Builds the rest of the sample range. Usage: range.py <folder with cut/> <out>
import sys,os
src=open(os.path.join(os.path.dirname(__file__),'recolor.py')).read(); exec(src[:src.index("from PIL import ImageDraw")])
def gb(a,r):
    k=np.exp(-.5*(np.arange(-3*r,3*r+1)/r)**2); k/=k.sum(); n=3*r
    a=np.pad(a,((n,n),(0,0),(0,0)),'edge'); a=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,a)
    a=np.pad(a,((0,0),(n,n),(0,0)),'edge'); return np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),1,a)
def heal(im,box,off):
    a=np.asarray(im).astype(float); c=a[...,:3]; x0,y0,x1,y1=box; p=60
    X0,Y0,X1,Y1=x0-p,y0-p,x1+p,y1+p; reg=c[Y0:Y1,X0:X1].copy(); m=np.zeros(reg.shape[:2]); m[p:-p,p:-p]=1
    f=reg.copy(); f[m>0]=reg[m==0].mean(0)
    for r in [40]*8+[14]*14: b=gb(f,r); f=np.where(m[...,None]>0,b,reg)
    s=c[Y0+off[1]:Y1+off[1],X0+off[0]:X1+off[0]]; det=s-gb(s,14)
    w=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(5)))[...,None]/255.
    a[Y0:Y1,X0:X1,:3]=reg*(1-w)+(gb(f,3)+det)*w
    return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
def fix(n,f):
    base=load; g=globals()
    im=f(base(n)); g['load']=lambda _:im; return base
none=lambda h,s,v,c: v*0
def run(n,out,cols,keep,w,f=lambda i:i):
    base=fix(n,f); R0=dict(R)
    for k in list(R):
        if k not in cols: del R[k]
    s0=globals()['save']; globals()['save']=lambda im,name,w: s0(im,name.replace(n,out),w) if (name.split('-')[-1] in cols) else None
    go(n,keep,w); globals()['save']=s0; globals()['load']=base; R.update(R0)
def saddle(i):
    i=heal(i,(652,688,760,732),(0,-60)); a=np.asarray(i).copy(); h,s,v=hsv(a[...,:3]/255.); X=np.arange(a.shape[1])/a.shape[1]
    a[(s<.14)&(v>.8)&((X<.13)|(X>.9))]=0; return Image.fromarray(a,'RGBA')
def tote(i):
    a=np.asarray(i).copy(); h,s,v=hsv(a[...,:3]/255.); b=np.zeros(s.shape,bool); b[10:210,580:780]=1; a[b&(s<.42)&(v>.3)]=0
    al=Image.fromarray(a[...,3]).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)); a[...,3]=np.minimum(a[...,3],np.asarray(al)); return Image.fromarray(a,'RGBA')
gold=lambda h,s,v,c: np.maximum(smooth(h,24,31)*(1-smooth(h,65,80))*smooth(v,.35,.5), (1-smooth(s,.2,.32))*smooth(v,.5,.65))
run('rosepack','pack',['original','chocolate','lime'],none,1400,lambda i:heal(i,(638,338,868,562),(-235,40)))
run('noirpack','night',['original'],none,1400,lambda i:heal(i,(985,350,1205,580),(-240,30)))
run('saddle','saddle',['original','chocolate','milk'],gold,1207,saddle)
run('tote','tote',['original','chocolate','lime'],none,1100,tote)
run('canvas','errand',['original','chocolate','milk'],none,1048)
