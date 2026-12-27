import {hunt,tick} from './hunt'
import {quarry} from './quarry'
import * as T from 'three'
import {falcon} from './falcon'
import {pilot,fly,V,sin,cos,max,min} from './flight'
import {bay} from './bay'
const r=new T.WebGLRenderer({antialias:true}),s=new T.Scene(),c=new T.PerspectiveCamera(64,1,.03,2000)
document.body.append(r.domElement)
function size(){c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();r.setSize(innerWidth,innerHeight)}
onresize=size;size()
const sun=new T.DirectionalLight(0xffdfbb,3);sun.position.set(-3,4,-2)
const f=falcon(),rig=new T.Group();rig.add(f)
s.add(rig,sun,new T.HemisphereLight(0xfffaff,0xe0e9ff,1.7))
const animate=bay(s)
let b=pilot(),mx=0,my=0,down=false,last=0,frames=[],active=false
const solo=location.search.includes('solo')
let h=hunt(1),show=solo?null:quarry(s,c,h)
function reset(){b=pilot();h=hunt(Math.random()*6);active=down=false;mx=my=0}
const aim=e=>{
 let x=e.clientX/innerWidth*2-1
 mx=Math.sign(x)*max(0,Math.abs(x)-.075)*1.2;my=e.clientY/innerHeight*2-1
 if(!solo&&b.t>=60)return;active=true
}
onpointermove=aim;onpointerdown=e=>{if(b.t>=60&&!solo)reset();aim(e);down=true};onpointerup=onblur=()=>down=false
onkeydown=e=>{if(e.key==='r'){reset()}}
window.readFlight=()=>({...b,h,fps:frames.length/frames.reduce((a,b)=>a+b,0)})
function draw(ms){
 let dt=last?(ms-last)*.001:0;last=ms
 frames.push(dt);if(frames.length>240)frames.shift()
 if(active&&(solo||b.t<60))for(let left=min(.08,dt);left>0;left-=1/120){fly(b,min(left,1/120),mx,my,down);if(show)tick(h,b)}
 const {p,yaw,pitch,roll,fold,t,speed}=b
 rig.position.copy(p);rig.rotation.set(pitch+.52*fold,-yaw,0,'YXZ')
 f.pose(t,fold,-roll*.89,h.grab?max(0,1-(t-h.grab)*2):0,b.stroke)
 c.rotation.set(pitch*.71-.16,-yaw,-roll*.13,'YXZ')
 c.position.copy(p).add(new V(0,.22,1.37).applyQuaternion(c.quaternion))
 c.fov=59+speed*.24;c.updateProjectionMatrix()
 if(!t)tick(h,b);show?.(b,h,active);animate(t);r.render(s,c);requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
