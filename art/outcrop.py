import bpy,random,os,math
from mathutils import Vector as V,noise
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(43);U=random.uniform
def make(label,verts,faces,colors):
 g=bpy.data.meshes.new(label)
 g.from_pydata(verts,[],faces);g.update()
 col=g.color_attributes.new(name='Albedo',type='FLOAT_COLOR',domain='POINT')
 for i,c in enumerate(colors):col.data[i].color=(*c,1)
 obj=bpy.data.objects.new(label,g);bpy.context.collection.objects.link(obj)
 return obj
for index in range(4):
 verts=[];faces=[];colors=[]
 for j in range(6):
  x,y=U(-.74,.74),U(-.7,.7)
  a=U(.55,1.2);b=U(.4,1);h=U(.42,1.25)
  for i in range(12):
   for k in range(12):
    t=i/11;ang=k*2*pi/12
    p=V((cos(ang),sin(ang),2*t-.6))
    p*=1/(sum(abs(l)**6 for l in p)**(1/6))
    p.x+=.15*math.tanh(4*cos(t*10+.2*p.y))+.31*t
    p.y+=.22*t
    p=V((x+p.x*a,y+p.y*b,p.z*h))
    p+=noise.noise_vector(p*3)*.074
    v=max(.08,.26+.42*p.z+U(-.11,.09))
    colors.append((v,v*.88,v*.73))
    l=len(verts);verts.append(p)
    if i:faces.append((l-12,l-12+(1 if k!=11 else -11),l+(1 if k!=11 else -11),l))
  faces.append(tuple(range(len(verts)-12,len(verts))))
 make('Fallen'+str(index),verts,faces,colors)
verts=[];faces=[];colors=[]
for i in range(350):
 a=U(0,6.28);z=U(-.08,1);r=(1-z*z)**.5*U(.74,1.07)
 p=V((cos(a)*r,sin(a)*r,z*.84))
 d=V((cos(a+.6),sin(a+.6),U(-.4,1.4)))*U(.1,.27)
 w=V((-sin(a),cos(a),.01))*.112
 k=len(verts)
 verts.extend((p-w,p+d,p+w,p+V((0,0,.09))))
 faces.extend(((k,k+1,k+3),(k+3,k+1,k+2)))
 col=V((.19,.22,.045))*U(.4,1.55)*(.46+z*.6)
 colors.extend([col*.51,col*1.36,col*.7,col])
make('Thyme',verts,faces,colors)
bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(__file__),'stone.glb'),export_active_vertex_color_when_no_material=True,export_animations=False)
