import * as T from 'three'
const {sin,cos,PI,sqrt}=Math
const slate=0x424956, hood=0x212732, ivory=0xf3e4ca, gold=0xefaa32
function joint(parent,x=0,y=0,z=0){
 const g=new T.Group(); parent.add(g);g.position.set(x,y,z);return g
}
function oval(parent,color,x,y,z,a,b,c){
 let m=new T.Mesh(new T.SphereGeometry(1,28,18),new T.MeshStandardMaterial({color,roughness:.86}))
 m.position.set(x,y,z);m.scale.set(a,b,c);parent.add(m);return m
}
function hook(p,col,points,r){
 let path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 let geo=new T.TubeGeometry(path,12,r,10)
 let a=geo.attributes.position
 for(let i=0;i<a.count;i++){
 let t=Math.floor(i/11)/12,v=new T.Vector3().fromBufferAttribute(a,i).lerp(path.getPointAt(t),t*t)
 a.setXYZ(i,v.x,v.y,v.z)
 }
 p.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:col})))
}
// Build overlapping vanes into one indexed surface per joint.
function plumage(parent,emit){
 const pos=[],rgb=[],idx=[],uv=[]
 emit((x,y,z,dx,dy,dz,w,col,roll=0)=>{
 const l=Math.hypot(dx,dz),base=pos.length/3
 for(let i=0;i<=14;i++){
 let t=i/14,b=w*Math.pow(sin(PI*t),.43)*(1.15-.28*t)
 for(let j=0;j<=8;j++){
 let u=(j-4)/4,r=b*u
 pos.push(x+dx*t+r*dz/l*cos(roll),y+dy*t+.12*b*(1-u*u)+r*sin(roll)+.06*l*sin(PI*t),z+dz*t-r*dx/l*cos(roll))
 const c=new T.Color(col).multiplyScalar((.43+.65*t)*(1-.17*u))
 if(j===0||j===8||i===13)c.lerp(new T.Color(0xb6a99b),.23)
 rgb.push(c.r,c.g,c.b);uv.push(u,t)
 let k=base+i*9+j
 if(i*j)idx.push(k-10,k-1,k,k-10,k,k-9)
 }
 }
 })
 let g=new T.BufferGeometry()
 for(let [name,data,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
 g.setIndex(idx);g.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.82})
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec2 vane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvane=uv;')
 s.fragmentShader='varying vec2 vane;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float u=abs(vane.x),v=vane.y;
 float barbs=sin(740.*v-55.*u+8.*sin(40.*v));
 diffuseColor.rgb*=1.+.09*barbs+.3*exp(-100.*u)-.14*smoothstep(.25,.8,sin(26.*v-2.*u));`)
 }
 parent.add(new T.Mesh(g,mat))
}
export function falcon(){
 let bird=new T.Group(),head=joint(bird,0,.024,-.148),parts=[]
 oval(bird,slate,0,0,0,.076,.076,.189)
 oval(bird,ivory,0,-.025,-.027,.074,.065,.148)
 oval(head,hood,0,0,0,.055,.052,.065)
 oval(head,ivory,0,-.03,-.009,.054,.034,.052)
 oval(head,gold,0,-.005,-.057,.022,.016,.022)
 hook(head,0x34323a,[[0,-.004,-.062],[0,-.008,-.081],[0,-.028,-.083],[0,-.035,-.077]],.014)
 plumage(bird,f=>{
 for(let i=0;i<14;i++)for(let j=-6;j<=6;j++){
 let z=-.137+i*.018,a=j*.206+.05*sin(i*7+j),r=.079*sqrt(1-(z/.20)**2)
 f(r*sin(a),r*cos(a),z,.005*sin(a),.006-z*.14,.065,.014,i<2?0x353943:slate,-a)
 }
 })
 const tail=joint(bird,0,0,.107)
 plumage(tail,f=>{for(let i=-5;i<=5;i++)f(.005*i,-.001*Math.abs(i),0,i*.011,-.015,.194-.002*Math.abs(i),.019,0x343842)})
 for(let s of [-1,1]){
 const side=joint(bird);side.scale.x=s
 oval(head,hood,.047*s,-.023,-.03,.01,.032,.013).rotation.x=.26
 oval(head,gold,.045*s,.004,-.032,.009,.013,.013)
 oval(head,0x090808,.048*s,.005,-.033,.009,.011,.011)
 oval(head,0xffffff,.056*s,.009,-.036,.0016,.0016,.0016)
 for(let i=0;i<11;i++)for(let j=0;j<3;j++){
 let z=-.121+i*.019,y=-.036-j*.012,x=.074*sqrt(1-((y+.025)/.065)**2-((z+.027)/.148)**2)
 oval(side,0x473e38,x,y,z,.002,.002,.008).rotation.y=-z*3
 }
 const arm=joint(side,.042,.018,-.067),hand=joint(arm,.205,.004,-.02)
 plumage(arm,f=>{
 for(let row=0;row<4;row++)for(let i=0;i<15;i++){
 let u=i/14
 f(.206*u,.008*row+.014*sin(PI*u),-.02*u-.013*row,.042+.03*u,-.019,.195-.047*u-.029*row,.025,row?slate:0x2e3441)
 }
 })
 plumage(hand,f=>{
 for(let i=0;i<12;i++){
 let u=i/11
 f(0,.002*i,0,.055+.245*sin(u*1.72),-.026+.037*u,.152+.056*sin(u*PI)-.113*u,.026-.008*u,0x303643)
 }
 for(let row=0;row<3;row++)for(let i=0;i<16;i++){
 let u=i/15
 f(.137*u,.018+.008*row+.003*u,-.022-.009*row+.013*u,.052+.056*u,-.019,.13-.069*u-.023*row,.021,slate)
 }
 })
 const leg=joint(side,.031,-.05,.054)
 oval(leg,ivory,0,-.017,0,.021,.042,.032)
 oval(leg,gold,0,-.057,0,.009,.035,.009)
 for(let i=-1;i<=1;i++){
 oval(leg,gold,i*.01,-.086,-.015,.006,.007,.024)
 hook(leg,hood,[[i*.01,-.085,-.03],[i*.012,-.093,-.043],[i*.012,-.105,-.038]],.005)
 }
 parts.push({arm,hand,leg,s})
 }
 bird.pose=(t,dive,bank,grab)=>{
 let flex=.045*sin(4*t)+.19*grab
 bird.rotation.set(-.52*dive+.24*grab+.022*sin(3*t),0,bank)
 head.rotation.set(.26*dive,-.55*bank,-bank*.78)
 tail.rotation.x=.18*dive-.28*grab+.04*sin(t*6)
 tail.scale.x=1-.49*dive+.38*grab
 for(let {arm,hand,leg,s} of parts){
 arm.rotation.set(-.12*dive,-1.23*dive,.09+flex-.24*dive+s*bank*.21)
 hand.rotation.set(.13*grab,-.4*dive,.035+.085*sin(4*t-.8)+.24*grab)
 leg.rotation.x=-1.43+1.92*grab
 }
 }
 return bird
}
