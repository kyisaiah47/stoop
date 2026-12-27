"""Bake a tiling limestone relief with fissures, strata, contact light and mineral deposits."""
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
import sys
rng=np.random.default_rng(91)
N=int(sys.argv[1]);S=N/1024
v,u=np.indices((N,N),dtype=np.float32)/N
def noise(x,y=None):
 return map_coordinates(rng.normal(size=(y or x,x)).astype(np.float32),[v*(y or x),u*x],mode='grid-wrap')
def channel(t,w):
 d=abs((t+.5)%1-.5)
 return np.exp(-d*d/w**2)
warp=noise(4)*.014+noise(24)*.001+noise(60)*.0008
y=v+warp+.006*noise(9,4)
x=u+.006*noise(7,4)+.001*noise(58,27)+.016*noise(4)
height=noise(7)*16+noise(21,13)*5+noise(35,41)*3+noise(81)*1.2+noise(147)*.71+noise(300)*.36+noise(760)*.2
weather=noise(6,4)
for k in [3,5,9,15,29,56,104]:
 f=(v+warp*.26+noise(k,2)*.0007)*k
 s=np.tanh(np.sin(6.28*f)*11)
 height+=s*19/k*(.55+noise(6,7)*.3)
 height-=channel(f,.025)*np.maximum(.15,1+noise(5,9))*25/k
for k in [6,11,19]:
 t=x*k+.5*noise(4,3)
 height-=channel(t,.014)*np.maximum(0,1+noise(7,9))*23/k
height+=np.tanh(noise(17,7)*9)*2.8+np.tanh(noise(64)*3)*.45
height=gaussian_filter(height,.47*S,mode='wrap')
def relief(arr,a,b):
 return np.roll(arr,(a,b),(0,1))
def save(val,name):
 Image.fromarray(np.uint8(np.clip(val,0,1)*255)).save('art/'+name+'.jpg',quality=94,subsampling=0)
gx=(relief(height,0,-1)-relief(height,0,1))*S*.24
gy=(relief(height,-1,0)-relief(height,1,0))*S*.24
l=np.sqrt(gx*gx+gy*gy+1)
save(.5+.5*np.stack([-gx/l,gy/l,1/l],axis=2),'cut')
occlusion=np.zeros_like(u)
for angle in np.arange(16)*np.pi/8:
 horizon=np.zeros_like(u)
 for d in (2,4,7,11,16,23,33,46,66,95):
  ahead=relief(height,round(S*d*np.sin(angle)),round(S*d*np.cos(angle)))
  horizon=np.maximum(horizon,(ahead-height)*.59/d)
 occlusion+=horizon/np.sqrt(1+horizon*horizon)/16
mineral=np.clip(.4*noise(47,7)+weather,.0,1)
shade=np.clip((1.14-occlusion*1.4+.037*noise(300)+.062*noise(23,38)),.18,1.16)
save(shade[:,:,None]*(np.array([.91,.83,.72])-mineral[:,:,None]*[.02,.09,.14]),'chalk')
