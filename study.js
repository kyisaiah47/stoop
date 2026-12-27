import * as T from 'three'
import {falcon} from './falcon'
const renderer=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(36,innerWidth/innerHeight,.01,50)
document.body.append(renderer.domElement);renderer.setSize(innerWidth,innerHeight)
scene.background=new T.Color(0xc5dbea)
let sun=new T.DirectionalLight(0xffe0b6,3.3);sun.position.set(-3,3,-2)
let bird=falcon();scene.add(bird,sun,new T.HemisphereLight(0xfffaff,0xf3e2da,1.95))
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
let last=0,samples=[]
function render(ms,fixed){
 let t=fixed??+(location.hash.slice(1)||ms/1000)%6
 bird.pose(t,smooth(t,1,2.1)-smooth(t,3.2,3.95),.36*Math.sin(t*Math.PI/3),smooth(t,3.5,4)-smooth(t,4.3,4.9))
 let a=1.06+1.02*Math.sin(t*1.04719755)
 camera.position.set(1.42*Math.sin(a),.56*Math.cos(t*1.04719755-1.05),1.42*Math.cos(a));camera.lookAt(0,0,0)
 renderer.render(scene,camera)
 if(fixed!=null)return; if(last)samples.push(ms-last);last=ms
 if(samples.length===120){document.title='STOOP '+(120000/samples.reduce((a,b)=>a+b)).toFixed(1)+' fps';samples=[]}
 requestAnimationFrame(render)
}
if(location.search==='?poses'){
 let c=document.createElement('canvas');c.width=1440;c.height=756
 document.body.replaceChildren(c);c.style.width='100vw'
 ;[0,1.5,2.4,3.1,4.1,5].forEach((t,i)=>{
 render(0,t);c.getContext('2d').drawImage(renderer.domElement,i%2*720,Math.floor(i/2)*252-62,720,378)
 })
}else requestAnimationFrame(render)
