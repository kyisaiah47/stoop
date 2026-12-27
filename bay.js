import * as T from 'three'
import {rocks,updrafts,arches,sin,cos} from './flight'
export function bay(scene){
 scene.background=new T.Color(0xdce7ea);scene.fog=new T.FogExp2(0xdce7ea,.0029)
 function add(g,c,x,y,z){
 let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c}))
 m.position.set(x,y,z);scene.add(m);return m
 }
 const tube=(r,h)=>new T.CylinderGeometry(r,r,h,48)
 const block=(x,y,z)=>new T.BoxGeometry(x,y,z)
 add(block(2400,1,2400),0x90a3ab,0,-.5,0)
 scene.add(new T.GridHelper(600,60,0x999999,0xbbcacc))
 for(let [x,z,r,h] of rocks)add(tube(r,h),0xaeaba6,x,h/2,z)
 for(let [x,z,h] of arches)add(block(60,15,19),0xb6b3ad,x,h,z)
 add(tube(6,37),0xffffff,-138,55,-71)
 add(tube(7,6),0x676767,-138,75,-71)
 let wisps=[]
 for(let [x,z] of updrafts)for(let j=0;j<6;j++){
 let m=add(new T.TorusGeometry(13,.13,5,34,1.9),0xfff9dd,x,0,z)
 m.rotation.x=-1.57;wisps.push(m)
 }
 return t=>wisps.forEach((m,i)=>{m.position.y=(t*10+i*13)%78;m.rotation.z=i+t})
}
