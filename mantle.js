import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import binary from './art/peregrine.glb'
export async function mantle(){
 const {scene}=await new GLTFLoader().parseAsync(binary.buffer,'')
 const f=scene.getObjectByName('Mantle'),bone=n=>f.skeleton.getBoneByName(n)
 f.material=new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide,vertexColors:true})
 f.material.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec2 vane;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvane=uv;')
 sh.fragmentShader='varying vec2 vane;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float u=abs(2.*vane.x-1.),v=vane.y;
 if(v>0.){
 float barbs=sin(170.*v+22.*u+4.*sin(17.*v))+sin(243.*v+15.*u);
 float fringe=smoothstep(.71,1.,u)+smoothstep(.78,1.,v);
 diffuseColor.rgb*=1.04+.13*barbs+.19*exp(-u*60.)+.28*fringe;
 diffuseColor.rgb+=vec3(.061,.054,.05)*fringe*(.79+.21*barbs);
 }
 `)
 }
 f.frustumCulled=false
 scene.pose=(t,d,roll,grab=0,stroke=0)=>{
 scene.rotation.z=roll
 bone('neck').rotation.set(-.08*d-.08*grab,.7*roll,-.39+.06*Math.sin(t*2))
 bone('tail').rotation.x=-.07+.09*Math.sin(t*3)
 for(let s of [-1,1]){
 let j=s>0?'R':'L',wave=stroke*.4*Math.sin(t*14)+.068*Math.sin(t*3)
 bone(j+'arm').rotation.set(0,-s*(.1+wave)*(1-d),-s*d*1.40,'ZYX')
 bone(j+'wrist').rotation.set(.03,-s*(.045+.12*Math.sin(t*3-.94))*(1-d),-s*.38*d)
 bone(j+'tip').rotation.set(.03,-s*.15*Math.sin(t*3-1.71)*(1-.82*d),-s*.07*d)
 bone(j+'foot').rotation.x=1.85*grab
 }
 }
 return scene
}
