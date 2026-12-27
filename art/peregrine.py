"""Blender source. Coordinates in metres, forward along +Y."""
import bpy, random, math, os
from math import cos,sin,pi,sqrt
from mathutils import Vector as V
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(89)
U=random.uniform
verts=[];faces=[];colors=[];weights=[];uv=[]
def xyz(p):return (p[0],-p[2],p[1])
def color(h):return V(tuple((int(h[i:i+2],16)/255.)**2.2 for i in (0,2,4)))
def grid(n,m,fn):
 for i in range(n+1):
  for j in range(m+1):
   p,c,w,t=fn(i/n,j/m)
   k=len(verts);verts.append(xyz(p));colors.append(c);uv.append(t);weights.append(w)
   if i*j:faces.append((k-m-2,k-m-1,k,k-1))
def mix(a,b,f):
 f=min(1,max(0,f));return {a:1-f,b:f}
def ell(p,r,c,b):
 def surf(u,v):
  a=u*pi;d=2*pi*v
  return V(p)+V((r[0]*sin(a)*cos(d),r[1]*cos(a),r[2]*sin(a)*sin(d))),color(c),{b:1},(0,0)
 grid(10,16,surf)
rings=[(-.223,.001,.026),(-.215,.027,.028),(-.199,.045,.028),(-.178,.053,.027),(-.157,.055,.025),(-.13,.055,.02),(-.093,.065,.011),(-.06,.071,.005),(-.01,.073,0),(.055,.062,-.005),(.118,.04,-.009),(.176,.013,-.016),(.187,.001,-.017)]
def contour(u,a):
 i=min(11,int(u*12));f=u*12-i
 z,r,h=V(rings[i]).lerp(V(rings[i+1]),f)
 return V((r*sin(a),h+r*cos(a),z))
def body(u,v):
 a=(v-.5)*2*pi;p=contour(u,a)
 pale=abs(a)>1.48+.76*math.exp(-((u-.27)/.058)**2)+.16*cos(15*u)
 c=color(('564638' if u>.45 and sin(112*u+.6*cos(a*5))>.57 else 'f1dfc5') if pale else ('202432' if u<.37 else '373b46'))
 return p,c*U(.82,1.06),mix('neck','body',(u-.33)*6),(0,0)
grid(90,64,body)
def plume(a,b,w,n,width,c,bone,N=7):
 a=V(a);b=V(b);n=V(n);w=V(w);base=color(c)*U(.77,1.23)
 width*=U(.84,1.13)
 sweep=U(-.25,.25)*width
 b+=w*U(-.29,.29)*width+n*U(-.13,.13)*width+(b-a)*U(-.11,.12)
 arc=U(.04,.22)
 def vane(t,v):
  u=2*v-1;r=width*(.003+sin(pi*t))**.47
  p=a.lerp(b,t)+w*(r*u+sweep*sin(t*pi))+n*(r*(.31-.28*u*u+arc*u)+.001*t)
  shade=.32+.85*t-.12*u
  cc=(base*shade).lerp(color('d2c0ab'),(.066 if abs(u)>.96 or t>.98 else .0))
  return p,cc,bone(p),(v,t)
 grid(N,6,vane)
for i in range(27):
 u=.048+i*.031
 for j in range(-8,9):
  a=j*.17+U(-.06,.06)
  p=contour(u,a);q=contour(u+U(.082,.136),a+U(-.1,.1))
  n=V((sin(a),cos(a),0))
  plume(p,q+n*U(.001,.004),(cos(a),-sin(a),0),n,.006+.005*sin(u*pi),'272b35' if u<.34 else '454b59',lambda p:mix('neck','body',(p.z+.16)*14),5)
bones={'body':((0,0,0),None),'neck':((0,.018,-.13),'body'),'tail':((0,0,.11),'body')}
for j in range(-6,7):plume((.004*j,-.009,.1),(.012*j,-.026,.302-.0015*abs(j)),(1,0,0),(0,1,0),.017,'353b48',lambda p:{'tail':1})
ell((0,.021,-.22),(.014,.011,.014),'e5a52f','neck')
def beak(u,v):
 r=.010*(1-u*u);a=v*2*pi
 return (r*cos(a),.02-.024*u*u+r*sin(a),-.224-.019*sin(u*2.2)),color('272832'),{'neck':1},(0,0)
grid(14,16,beak)
for s,j in [(1,'R'),(-1,'L')]:
 for x,y,z,r,c in [(.048,.045,-.188,.0067,'efab27'),(.050,.045,-.188,.0056,'090910'),(.053,.047,-.19,.0007,'fffcef')]:
  ell((x*s,y,z),(r*.71,r,r),c,'neck')
 bones[j+'arm']=((s*.045,.018,-.09),'body')
 bones[j+'wrist']=((s*.232,.024,-.097),j+'arm')
 bones[j+'tip']=((s*.356,.026,-.057),j+'wrist')
 bones[j+'foot']=((s*.026,-.034,.062),'body')
 ell((s*.026,-.04,.083),(.013,.012,.033),'d6a349',j+'foot')
 for k in range(3):ell((s*.026+(k-1)*.009,-.046,.117),(.004,.005,.017),'282325',j+'foot')
 def wt(p):
  x=abs(p.x)
  if x<.09:return mix('body',j+'arm',(x-.03)/.06)
  if x<.30:return mix(j+'arm',j+'wrist',(x-.184)/.085)
  return mix(j+'wrist',j+'tip',(x-.306)/.123)
 for row in range(5):
  for i in range(19):
   u=i/18;x=.048+u*.18
   plume((s*x,.022+row*.004,-.09-.006*row),(s*(x+.043+.012*u),.005+.009*sin(pi*u)+.008*row,.121-.045*u-.032*row),(s,0,0),(0,1,0),.022-.001*row,'383e4d' if row<2 else '4e5666',wt)
 for i in range(13):
  u=i/12
  plume((s*.195,.018+.001*i,-.081),(s*(.27+.289*sin(u*1.82)),.014+.028*u,.092-.147*u+.044*sin(pi*u)),(s*(1-u),0,-u),(0,1,0),.035-.019*u,'303543',wt,13)
 for j1 in range(4):
  for i in range(17):
   u=i/16;x=.198+.176*u
   plume((s*x,.04,-.112+.015*u),(s*(x+.063+.024*u),.024+.005*j1,.049-.052*u-.032*j1),(s*.72,0,-.67),(0,1,0),.018,'495061',wt)
 for i in range(8):
  for k in range(6):
   x=.018+i*.012
   plume((s*x,.065-i*.003,-.12+.019*k),(s*(x+.061),.056-.003*i,-.023+.019*k),(s,0,0),(0,1,0),.018,'464e5e',wt)
 # Short shoulder coverts over the wrist, staggered and swept along the mantle.
 for i in range(7):
  for k in range(5):
   x=.022+i*.009
   z=-.134+k*.017+U(-.004,.004)
   y=.073-i*.0027+.003*sin(k*.85)
   plume((s*x,y,z),(s*(x+.021),y-.003,z+.051),(s*.91,0,-.41),(0,1,0),.012,'414958',wt,6)
arm=bpy.data.armatures.new('Flight');rig=bpy.data.objects.new('Peregrine',arm)
bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
for name,(p,parent) in bones.items():
 b=arm.edit_bones.new(name);b.head=xyz(p);b.tail=b.head+V((0,.04,0))
 if parent:b.parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
mesh=bpy.data.meshes.new('Mantle');mesh.from_pydata(verts,[],faces);mesh.update()
o=bpy.data.objects.new('Mantle',mesh);bpy.context.collection.objects.link(o);o.parent=rig
for p in mesh.polygons:p.use_smooth=True
col=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
for i,c in enumerate(colors):col.data[i].color=(*c,1)
layer=mesh.uv_layers.new(name='Vane')
for l in mesh.loops:layer.data[l.index].uv=uv[l.vertex_index]
groups={n:o.vertex_groups.new(name=n) for n in bones}
for i,w in enumerate(weights):
 for n,v in w.items():
  if v:groups[n].add([i],v,'REPLACE')
o.modifiers.new('Flight','ARMATURE').object=rig
print(len(faces)*2,'triangles')
bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(__file__),'peregrine.glb'),export_active_vertex_color_when_no_material=True,export_animations=False)
