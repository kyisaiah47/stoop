import * as T from 'three'
import {mantle} from './mantle'
import {coast} from './coast'
import {pilot,fly,V,sin,cos,min,max} from './flight'
const r=new T.WebGLRenderer({antialias:true}),s=new T.Scene(),c=new T.PerspectiveCamera(52,16/9,.033,4800)
r.setSize(1920,1080,false)
r.domElement.style='width:min(100vw,177.77778vh);height:auto;display:block;margin:auto'
document.body.append(r.domElement)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
s.fog=new T.FogExp2(0xb7cee5,.002)
const sun=new T.DirectionalLight(0xffdeb3,3.7)
sun.position.set(-150,151,-123);sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-220,right:220,top:220,bottom:-220,near:1,far:650})
sun.shadow.normalBias=.22
s.add(sun,sun.target,new T.HemisphereLight(0xd9e8ff,0x9aaec7,1.43))
async function setup(){let water=await coast(s)
const ready= new Promise(resolve=>T.DefaultLoadingManager.onLoad=resolve)
return {water,ready}}
const drone=new T.Group()
s.add(drone)
function part(g,col,x,y,z){
 let m=new T.Mesh(g,new T.MeshStandardMaterial({color:col}));m.position.set(x,y,z);drone.add(m);return m
}
let shell=part(new T.SphereGeometry(.32,24,14),0xece9de,0,0,0);shell.scale.set(.87,.53,1.4)
part(new T.BoxGeometry(.23,.19,.19),0x292f31,0,-.14,.23)
for(let x of [-1,1])for(let z of [-1,1]){
 part(new T.BoxGeometry(.055,.065,.78),0xdde0d7,x*.31,0,z*.26).rotation.y=x*z*.88
 part(new T.CylinderGeometry(.077,.06,.19),0x323338,x*.58,.03,z*.48)
 let rotor=part(new T.CylinderGeometry(.36,.36,.009,28),0xc1c0bc,x*.58,.14,z*.48)
 rotor.material.transparent=true;rotor.material.opacity=.42
}
for(let x of [-1,1]){
 part(new T.CylinderGeometry(.017,.016,.4),0x45464b,x*.24,-.24,.17).rotation.z=x*.32
 part(new T.CylinderGeometry(.02,.02,.47),0xebede9,x*.29,-.43,.12).rotation.x=Math.PI*.5
}
part(new T.CylinderGeometry(.077,.07,.08),0x101315,0,-.15,.34).rotation.x=Math.PI*.5
const silk=new T.PlaneGeometry(1,1,1,100)
let ribbon=new T.Mesh(silk,new T.MeshStandardMaterial({color:0xff4e39,emissive:0x84211a,side:T.DoubleSide,roughness:.4,transparent:true,opacity:.89}))
ribbon.material.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec2 silkUV;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsilkUV=uv;')
 sh.fragmentShader='varying vec2 silkUV;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float edge=pow(abs(silkUV.x*2.-1.),8.);
 diffuseColor.rgb+=vec3(1.,.39,.25)*(.11+.065*sin(43.*silkUV.x+sin(silkUV.y*51.))+.41*edge);
 `)
}
ribbon.frustumCulled=false;s.add(ribbon)
function tow(t){
 let a=silk.attributes.position
 for(let i=0;i<=100;i++){
 let u=i/100,phase=10*u-4*t
 for(let k=0;k<2;k++){
 let w=(k-.5)*.39*(.42+sin(u*2.8))*(1-u**8)
 a.setXYZ(i*2+k,drone.position.x-u*7.35+.46*sin(phase)*sin(u*3.14)+w*(.8+.39*cos(phase)),drone.position.y-.22-u*1.94+.18*sin(phase+.74)*u+w*(.56*sin(phase)-.62),drone.position.z+u*6.1+w)
 }
 }
 a.needsUpdate=true;silk.computeVertexNormals()
}
export async function start(){return launch()}
async function launch(){
 const {water,ready}=await setup();const f=await mantle();await ready;s.add(f)
 let lag=0,back=0,b=pilot(),mx=0,my=0,held=false,last=0,active=location.search.includes('play'),frames=[]
 b.p.set(0,89,0);b.speed=18;b.pitch=-.22;b.fold=.94
 onpointerdown=()=>{held=true;active=true}
 onpointerup=onblur=()=>held=false
 onpointermove=e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}
 const review=location.search.includes('reel')
 window.stats=()=>({frames:frames.length,fps:frames.length/frames.reduce((a,b)=>a+b,0),p95:frames.slice().sort((a,b)=>a-b)[Math.floor(.95*frames.length)],tri:r.info.render.triangles,width:r.domElement.width,height:r.domElement.height})
 function draw(ms){
 let dt=last?(ms-last)*.001:0;last=ms
 if(dt)frames.push(dt)
 let t=b.t
 if(review||active)for(let left=min(.08,dt);left>0;left-=1/120){
 let auto=review&& !active
 fly(b,min(left,1/120),auto?-.18*Math.exp(-((t-.62)**2)/.7)+.033*sin(t*1.4):mx,auto?-.07+.15*cos(t*1.6):my,auto?(t<.71||t>5.2&&t<6.25||t>10.8&&t<12.03):held,true)
 }
 let {p,pitch,yaw,fold,roll}=b
 lag+=(yaw-lag)*(1-Math.exp(-dt*7))
 back+=(max(0,.94-fold)-back)*(1-Math.exp(-dt*3.4))
 f.position.copy(p);f.pose(t,fold,-roll*.91,0,b.stroke);f.rotation.order='YXZ';f.rotation.y=-yaw-.53*(1-back);f.rotation.x=pitch
 c.rotation.set(pitch*.49-.15,-lag,-roll*.085,'YXZ')
 c.position.copy(p).add(new V(.22-.187*back,.102+.303*back,.329+1.04*back).applyQuaternion(c.quaternion))
 c.fov=52+.16*(b.speed-18);c.updateProjectionMatrix()
 let lead=16+5*sin(1.4*t)
 drone.position.set(5.9+lead*sin(yaw)-3.1*sin(t*1.64)-2*back,-4.9+pitch*6+1.32+2.6*back+1.35*sin(t),-lead*cos(yaw)).add(p)
 drone.rotation.set(.07,.45+.27*sin(t),-.18*cos(t))
 water(t);tow(t)
 r.render(s,c)
 const shot=new URLSearchParams(location.search).get("shot");if(shot&&!active)r.domElement.toBlob(blob=>fetch("/"+shot,{method:"POST",body:blob}))
 r.shadowMap.autoUpdate=false
 if(active||review)requestAnimationFrame(draw)
 }
 window.redraw=draw;draw(performance.now())
 window.kick=()=>{last=0;active=false;requestAnimationFrame(draw)}
 if(!review&&!active)onpointerdown=()=>{held=true;active=true;requestAnimationFrame(draw)}
}
