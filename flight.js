import * as T from 'three'
export const {sin,cos,hypot,atan2,min,max,exp}=Math
export const V=T.Vector3
export const rocks=[]
for(let i=-6;i<14;i++){
 let a=i*.18,r=232+24*sin(i*1.6)
 rocks.push([r*cos(a),r*sin(a),40+7*cos(i),85+30*cos(i*1.7)])
}
rocks.push([64,0,17,50],[4,0,17,50],[-138,-71,31,37],[-44,-136,26,70],[-103,-136,21,70])
export const updrafts=[[33,42],[-93,-65],[94,-109],[0,160]]
export const arches=[[34,0,38],[-74,-136,46]]
export function pilot(){
 return {p:new V(32,63,137),yaw:0,roll:0,pitch:0,speed:21,t:0,stroke:0,fold:0,hits:0,wind:0}
}
export function fly(b,dt,x,y,down,coastal=false){
 b.t+=dt
 let {p,speed}=b
 let radius=hypot(p.x,p.z),gust=T.MathUtils.smoothstep(radius,185,224)
 if(coastal)gust=0
 let home=atan2(-p.x,p.z)-b.yaw
 let turn=x*(1-gust)+Math.sign(sin(home)||1)*gust*1.45
 if(cos(home)>.65)turn=x*.35+sin(home)
 if(radius<185||coastal)turn=x
 const ease=(k,t,n)=>b[k]+=(t-b[k])*(1-exp(-n*dt))
 if(!coastal)for(let [a,z,r,h] of rocks){
 const dx=a-p.x,dz=z-p.z,d=hypot(dx,dz)
 if(d>r+21||p.y>h+1)continue
 let side=atan2(dx,-dz)-b.yaw
 if(cos(side)>.33)turn-=Math.sign(sin(side)||1)*1.65*(1-T.MathUtils.smoothstep(d,r,r+21))
 }
 ease('roll',min(1.25,max(-1.25,turn)),5)
 b.yaw+=b.roll*dt*min(2.1,38/speed)
 let lift=0
 if(!coastal)for(let [a,z] of updrafts)lift=max(lift,1-T.MathUtils.smoothstep(hypot(p.x-a,p.z-z),6,28))
 b.lift=lift
 ease('fold',down?1:0,down?4:7)
 let angle=down?-.93-y*.31:-.095-y*.74+min(.61,(speed-20)*.045)
 ease('stroke',!down&&y<-.26&&speed<20?1:0,4)
 if(speed<18)angle=min(angle,.05+.27*b.stroke)
 
 ease('pitch',max(-1.23,min(.92,angle+lift*.49-(max(0,p.y-100)*.05))),3.7)
 const dy=sin(b.pitch)*speed
 b.speed=T.MathUtils.clamp(speed+dt*((20-speed)*.27-12*sin(b.pitch)+lift*6+3.6*b.stroke),14,56)
 p.y+=dt*(dy+lift*11)
 if(p.y<1.1){p.y=1.1;b.pitch=down?0:.09}
 const step=dt*speed*cos(b.pitch)
 p.x+=step*sin(b.yaw)+dt*(b.wind-gust*p.x*.13);p.z-=step*cos(b.yaw)+dt*gust*p.z*.13
 if(!coastal)for(let [a,z,r,h] of rocks){
 let dx=p.x-a,dz=p.z-z,d=hypot(dx,dz)
 if(d<r+1&&p.y<h+1){
 p.x=a+dx*(r+1)/d;p.z=z+dz*(r+1)/d
 let out=atan2(dx,-dz)-b.yaw
 if(cos(out)<0){b.yaw+=Math.sign(sin(out)||1)*(Math.acos(cos(out))-1.18);b.speed*=.76;b.hits++}
 }
 }
 if(!coastal)for(let [a,z,h] of arches)if(Math.abs(p.x-a)<29&&Math.abs(p.z-z)<10&&Math.abs(p.y-h)<8){
 p.y=h+Math.sign(p.y-h||1)*8;b.pitch=0;b.hits++
 }
}
