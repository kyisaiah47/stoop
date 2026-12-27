"""Cycles diffuse lighting on the exact near field of the browser cliff.
node --input-type=module -e "import {ledge} from './ledge.js';console.log(JSON.stringify(ledge().verts))" > ../look/points.json
Run blender --background --factory-startup --python art/bake.py -- width samples.
"""
import bpy,sys,os,json,math,time
import numpy as np
from mathutils import Vector
W,samples=map(int,sys.argv[-2:])
H=W//2
root=os.path.abspath('../look')
verts=json.load(open(root+'/points.json'))
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=samples
s.cycles.use_adaptive_sampling=False
s.cycles.max_bounces=4;s.cycles.diffuse_bounces=3
s.render.threads_mode='FIXED';s.render.threads=4
world=bpy.data.worlds.new("Sea haze");s.world=world;world.use_nodes=True
world.node_tree.nodes.get("Background").inputs[0].default_value=(.57,.71,1,1)
world.node_tree.nodes.get("Background").inputs[1].default_value=.65
def surface(name,c):
 m=bpy.data.materials.new(name);m.use_nodes=True
 node=m.node_tree.nodes['Principled BSDF']
 node.inputs['Base Color'].default_value=(*c,1)
 node.inputs['Roughness'].default_value=.89
 return m
points=[(x,-z,y) for x,y,z in zip(verts[::3],verts[1::3],verts[2::3])]
faces=[]
for i in range(1,641):
 for j in range(1,137):
  k=i*137+j
  faces.extend(((k-138,k-137,k),(k-138,k,k-1)))
def build(name,poly,mat):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(points,[],poly);mesh.update()
 o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
 mesh.materials.append(mat)
 return o
m=surface('Limestone',(.67,.52,.37))
end=192*136*2
target=build('Shelf',faces[:end],m);build('Far',faces[end:],m)
layer=target.data.uv_layers.new(name='Lightmap')
for loop in target.data.loops:
 i,j=divmod(loop.vertex_index,137)
 layer.data[loop.index].uv=(i/192,j/136)
for poly in target.data.polygons:poly.use_smooth=True
bpy.ops.mesh.primitive_plane_add(size=4000,location=(0,0,0))
bpy.context.object.data.materials.append(surface('Sea',(.014,.24,.29)))
bpy.ops.object.light_add(type='SUN')
light=bpy.context.object
light.rotation_euler=Vector((.84,-.79,-.45)).to_track_quat('-Z','Y').to_euler()
light.data.energy=3.75;light.data.angle=.072;light.data.color=(1,.81,.56)
bpy.ops.object.select_all(action='DESELECT')
target.select_set(True);bpy.context.view_layer.objects.active=target
image=bpy.data.images.new('Bounce',width=W,height=H,float_buffer=True)
node=m.node_tree.nodes.new('ShaderNodeTexImage');node.image=image;m.node_tree.nodes.active=node
start=time.monotonic()
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=2)
pix=np.empty(W*H*4,dtype=np.float32)
image.pixels.foreach_get(pix)
pix=pix.reshape(H,W,4)
print('Luminance percentiles',np.percentile(pix[:,:,1],[2,25,50,80,97]),flush=True)
assert pix[:,:,1].mean()>.02
pix[:,:,:3]=np.clip(pix[:,:,:3]/2.5,0,1)
image.pixels.foreach_set(pix.ravel())
image.file_format='PNG';image.filepath_raw=root+'/light-'+str(W)+'-'+str(samples)+'.png';image.save()
print('Bake time',time.monotonic()-start,flush=True)
