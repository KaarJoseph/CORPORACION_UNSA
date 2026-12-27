import sys,math,numpy as np
from PIL import Image
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from scipy.ndimage import gaussian_filter
D,O=sys.argv[1:]
X0,Y0=286,520; A=np.zeros((768,1280))
for i in range(5):
    for j in range(3):
        a=np.asarray(Image.open(f'{D}/{X0+i}-{Y0+j}.png').convert('RGB')).astype(float); A[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
def px(lon,lat):
    n=1024; r=math.radians(lat); return ((lon+180)/360*n-X0)*256,((1-math.asinh(math.tan(r))/math.pi)/2*n-Y0)*256
for n,c in(('Sigsig',(-78.79,-3.05)),('Gualaquiza',(-78.58,-3.40))):
    x,y=px(*c); print(n,round(x),round(y),round(A[int(y),int(x)]),'m')
x0,yb=px(-79.12,-3.52); x1,yt=px(-78.22,-2.98); x0,x1,yt,yb=map(int,(x0,x1,yt,yb)); x0=max(x0,0); yt=max(yt,0); print(x0,x1,yt,yb,A.shape)
Z=gaussian_filter(A,3)[yt:yb,x0:x1]; h,w=Z.shape; k=1600/w
def rdp(p,e):
    if len(p)<3: return p
    a,b=p[0],p[-1]; d=b-a; L=np.hypot(*d); q=p-a
    s=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/L if L>1e-6 else np.hypot(q[:,0],q[:,1]); i=int(s.argmax())
    return np.vstack([rdp(p[:i+1],e)[:-1],rdp(p[i:],e)]) if s[i]>e else np.array([a,b])
sys.setrecursionlimit(9999); H=round(h*k); out={1:'',2:''}
cs=plt.contour(Z,levels=np.arange(600,4000,200))
for lv,segs in zip(cs.levels,cs.allsegs):
    for s in segs:
        p=s*k
        if np.hypot(*np.diff(p,axis=0).T).sum()<130: continue
        p=np.round(rdp(p,.9)).astype(int); d=np.diff(p,axis=0)
        out[2 if lv%1000==0 else 1]+=f'M{p[0][0]} {p[0][1]}l'+' '.join(f'{a} {b}' for a,b in d if a or b)
svg=lambda W,H,b,x='':f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"{x}>{b}</svg>'
open(O+'/relieve.svg','w').write(svg(1600,H,f'<g fill="none" stroke="#fff" stroke-linejoin="round"><path stroke-width="1.1" opacity=".7" d="{out[1]}"/><path stroke-width="2.2" d="{out[2]}"/></g>')); print('relieve',1600,H)
# Tejido de mullos: rombos concéntricos, 28x28 cuentas
N,P=28,8; g={}
for r in range(N):
    for c in range(N):
        d=(min(c,N-c)+min(r,N-r))%14; o=1 if d in(0,1) else .55 if d in(6,7) else .22
        g[o]=g.get(o,'')+f'M{c*P+4} {r*P+4}h0'
open(O+'/mullos.svg','w').write(svg(N*P,N*P,'<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round">'+''.join(f'<path opacity="{o}" d="{d}"/>' for o,d in g.items())+'</g>'))
# Franja tejida del pie
C=16; R=5; g={}
for r in range(R):
    for c in range(C):
        z=abs(c%8-4); d=(r+z)%8
        col='#f0a92b' if d in(2,) else '#b81f2d' if d==3 else '#fff' if d==4 else '#0f7f97' if d==5 else '#1d3f9e' if d==6 else '#1f5a21'
        g[col]=g.get(col,'')+f'M{c*6+3} {r*6+3}h0'
open(O+'/franja.svg','w').write(svg(C*6,R*6,'<g fill="none" stroke-width="5.2" stroke-linecap="round">'+''.join(f'<path stroke="{o}" d="{d}"/>' for o,d in g.items())+'</g>'))
