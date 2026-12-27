import {V,sin,cos,min,max} from './flight.js'
export const home=new V(116,43,72)
export function hunt(seed){
 let targets=['runner','decoy','pair','pair','gold','runner','decoy'].map((type,i)=>({type,i,p:new V(),until:0}))
 return {targets,seed,points:0,carry:0,n:0,hits:0,banked:0,grab:0,msg:'',until:0}
}
export function tick(h,b){
 const {t,p}=b
 function note(msg){h.msg=msg;h.until=t+1.4}
 if(h.hits!==b.hits&&h.n){h.n=h.carry=0;note('Ribbons lost')}
 h.hits=b.hits
 for(let d of h.targets){
 const i=d.i,u=t+h.seed
 switch(i){
 case 0:d.p.set(32+20*sin(t*.74),57-8*sin(t*.55),116-23*sin(t*.69));break
 case 1:d.p.set(-23+23*sin(u*.61)+8*sin(u*1.9),41+8*sin(u),66+10*cos(u));break
 case 2:case 3:{
 let a=t*1.12+(i-2)*Math.PI
 d.p.set(83+26*sin(u*.33)+11*cos(a),33+7*cos(a),-72+19*cos(u*.33)+11*sin(a));break}
 case 4:d.p.set(h.seed>3?33:-74,16+6*sin(t), (h.seed>3?0:-136)+14*sin(u*.67));break
 case 5:d.p.set(-86+28*cos(u*.59),23+9*sin(u),14+42*sin(u*.59));break
 case 6:d.p.set(99+14*sin(u)+6*sin(2.6*u),52+6*cos(u),41+15*sin(.5*u))
 }
 if(t<d.until||!t)continue
 let dist=p.distanceTo(d.p)
 if(d.type==='pair'&&dist<11&&h.targets[5-i].until<t)d.p.y+=(11-dist)*.5
 if(p.distanceTo(d.p)<(h.n||h.banked?5:8)){
 d.until=t+11;h.n++;h.carry+=[10,15,20,20,40,10,15][i];h.grab=t;note(d.type.toUpperCase()+'   ×'+h.n)
 }
 }
 if(h.n&&home.distanceTo(p)<22){
 let value=h.n*h.carry;h.points+=value;h.banked+=h.n;h.n=h.carry=0;note('Banked +'+value)
 }
}
