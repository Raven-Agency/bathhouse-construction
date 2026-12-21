"""Rebuild seamless metric UV material maps; requires Pillow and NumPy."""
from math import tau
from pathlib import Path
import numpy as np
from PIL import Image
out=Path(__file__).resolve().parents[1]/'public/materials'
out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(42)
V,U=np.mgrid[0:384,0:1536];u=U/1536;v=V/384
warp=.011*np.sin(tau*(u+v))+.006*np.sin(tau*(3*u+2*v))+.003*np.sin(tau*(5*u-v))
knots=[(.18,.26,.61),(.59,.71,.46),(.84,.44,.74)]
for x,y,s in knots:
 dx=(u-x+.5)%1-.5;dy=(v-y+.5)%1-.5
 warp+=.052*s*np.exp(-((dx/(.074*s))**2+(dy/(.185*s))**2))
g=v+warp
rings=.57*np.sin(tau*22*g+1.6*np.sin(tau*(4*g+u)))+.23*np.sin(tau*(65*g+u))+.18*np.sin(tau*(103*g-2*u))
shade=8*rings+2.6*np.sin(tau*(8*g-u))+.9*rng.normal(0,1.3,g.shape)
for x,y,s in knots:
 dx=(u-x+.5)%1-.5;dy=(v-y+.5)%1-.5;r=np.sqrt((dx/(.043*s))**2+(dy/(.059*s))**2)
 shade-=np.exp(-2*r*r)*23 + np.exp(-r*r)*5*np.cos(17*r)
def save(name,a,quality=84):
 Image.fromarray(np.uint8(np.clip(a,0,255))).save(out/name,quality=quality,method=6)
save("larch.webp",np.array([226,205,172])+shade[:,:,None]*[1,.9,.72],88)
save("larch-grain.webp",223+shade*1.35,86)
V,U=np.mgrid[0:256,0:256]
matrix=rng.normal(0,2.4,(256,256))+2*np.sin(tau*((U+2*V)/256))
micropores=np.minimum(0,rng.normal(.45,2.6,(256,256)))*2
save("mineral.webp",np.array([191,188,183])+(matrix+micropores)[:,:,None])
streak=.45*rng.normal(0,3.8,(256,1))+rng.normal(0,1.5,(256,256))
save("zinc.webp",np.array([151,153,155])+streak[:,:,None])
