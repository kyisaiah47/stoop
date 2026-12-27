import * as T from 'three'
import {home} from './hunt'
import {V,sin,cos} from './flight'
export function quarry(s,c,h){
 let hud=document.createElement('div')
 document.body.append(hud)
 hud.style.cssText='position:absolute;inset:0;pointer-events:none;font:600 22px system-ui;color:white;text-shadow:0 1px 7px #142c45aa'
 function box(w,d,l,col,parent,x=0,y=0,z=0){
 let mesh=new T.Mesh(new T.BoxGeometry(w,d,l),new T.MeshStandardMaterial({color:col}))
 mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 let bank=box(3,14,3,0x103658,s,...home.toArray());box(10,4,1,0xff885e,bank,4,5)
 const models=h.targets.map(d=>{
 let m=new T.Group();s.add(m)
 box(1.6,.46,1,0xffffff,m)
 for(let x of [-1,1])for(let z of [-1,1]){
 box(.11,.11,1.52,0x435466,m,x*.64,0,z*.51).rotation.y=x*z*.84
 let disc=new T.Mesh(new T.CylinderGeometry(.69,.69,.044,20),new T.MeshBasicMaterial({color:0x293745,transparent:true,opacity:.38}))
 disc.position.set(x*1.19,.14,z*.96);m.add(disc)
 }
 let geo=new T.PlaneGeometry(1,1,1,36)
 let ribbon=new T.Mesh(geo,new T.MeshStandardMaterial({color:d.type==='gold'?0xffba33:0xff4436,emissive:0x6a160d,side:T.DoubleSide}))
 ribbon.frustumCulled=false;m.add(ribbon);return {m,geo}
 })
 return (b,h,active)=>{
 const {t,p}=b
 h.targets.forEach((d,i)=>{
 let {m,geo}=models[i];m.visible=t>=d.until;m.position.copy(d.p)
 let pos=geo.attributes.position
 for(let j=0;j<=36;j++){
 let u=j/36,a=u*13-t*5+i
 for(let k=0;k<2;k++){
 let w=(k-.5)*.49*(1-.6*u)
 pos.setXYZ(j*2+k,-u*3+u*.63*sin(a)+w*cos(a),-u*3.1-.2+u*.32*cos(a)+w*sin(a),u*5+w)
 }
 }
 pos.needsUpdate=true;geo.computeVertexNormals()
 })
 let vec=home.clone().sub(p),angle=Math.atan2(-vec.x,vec.z)+b.yaw
 let rel=Math.atan2(-vec.x,-vec.z)+b.yaw
 let guide=h.n?(Math.abs(sin(rel))<.15&&cos(rel)>0?'↑':sin(rel)>0?'←':'→')+' Bank '+Math.round(vec.length())+' m':''
 hud.innerHTML='<div style="display:flex;justify-content:space-between;padding:2vw"><span>'+h.points+' pts  '+(h.n?' +'+h.carry+' ×'+h.n:'')+'</span><span>'+guide+'</span><span>0:'+String(Math.ceil(60-t)).padStart(2,'0')+'</span></div><center style="margin-top:14vh">'+(t<h.until?h.msg:'')+'</center><center style="position:absolute;bottom:9%;width:100%">'+(!active?'Move to steer · Hold to dive':t>=60?'Hunt complete · Click to fly again':'')+'</center>'
 }
}
