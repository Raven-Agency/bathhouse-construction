"""Rebuild the original, tileable UV material maps; requires Pillow and numpy."""
from math import tau
from pathlib import Path
import numpy as np
from PIL import Image
out=Path(__file__).resolve().parents[1]/'public/materials'
out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(42)
V,U=np.mgrid[0:256,0:1024];u=U/1024;v=V/256
warp=.011*np.sin(tau*(u+v))+.006*np.sin(tau*(3*u+2*v))+.003*np.sin(tau*(5*u-v))
for x,y,s in [(.22,.40,1),(.72,.79,.7)]:
 dx=(u-x+.5)%1-.5;dy=(v-y+.5)%1-.5
 warp+=.07*s*np.exp(-((dx/(.073*s))**2+(dy/(.15*s))**2))
g=v+warp
grain=.52*np.sin(tau*22*g+1.6*np.sin(tau*(4*g+u)))+.33*np.sin(tau*(65*g+u))+.18*np.sin(tau*(102*g-2*u))
shade=12*grain+4*np.sin(tau*8*g)+rng.normal(0,1.9,g.shape)
for x,y,s in [(.22,.40,1),(.72,.79,.7)]:
 dx=(u-x+.5)%1-.5;dy=(v-y+.5)%1-.5;r=np.sqrt((dx/(.033*s))**2+(dy/(.055*s))**2)
 shade-=np.exp(-2*r*r)*43 + np.exp(-r*r)*10*np.cos(17*r)
def save(name,a):
 Image.fromarray(np.uint8(np.clip(a,0,255))).save(out/name,quality=84,method=6)
save("larch.webp",np.array([206,172,129])+shade[:,:,None]*[1,.9,.71])
stone=rng.normal(0,4,(256,256))+3*np.sin(tau*(U[:,:256]/256+V[:,:256]/256))
save("mineral.webp",np.array([177,174,166])+stone[:,:,None])
streak=.58*rng.normal(0,4,(256,1))+rng.normal(0,2,(256,256))
save("zinc.webp",np.array([135,141,143])+streak[:,:,None])
