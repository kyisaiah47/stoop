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
 const noise=sin(pos.length*47.325);dy+=noise*.0016;dz+=noise*.003;w*=1+.06*noise;const l=Math.hypot(dx,dz),base=pos.length/3
 for(let i=0;i<=14;i++){
 let t=i/14,b=w*Math.pow(sin(PI*t),.29)*(1.08-.10*t)
 for(let j=0;j<=8;j++){
 let u=(j-4)/4,r=b*u
 pos.push(x+dx*t+r*dz/l*cos(roll),y+dy*t+.12*b*(1-u*u)+r*sin(roll)+.06*l*sin(PI*t),z+dz*t-r*dx/l*cos(roll))
 const c=new T.Color(col).multiplyScalar((.23+.84*t+.08*noise)*(1-.17*u))
 if(j===0||j===8||i===13)c.lerp(new T.Color(0xb6a99b),.115)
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
 diffuseColor.rgb*=1.+.135*barbs+.3*exp(-100.*u)-.29*smoothstep(.25,.8,sin(26.*v-2.*u));`)
 }
 parent.add(new T.Mesh(g,mat))
}
export function falcon(){
 let bird=new T.Group(),head=joint(bird,0,.024,-.148),parts=[]
 // Continuous contour from brow to rump, with a pale barred breast
 const rings=[[-.211,.002,.023],[-.205,.025,.024],[-.188,.046,.024],[-.155,.055,.022],[-.125,.049,.018],[-.085,.065,.004],[-.034,.073,-.002],[.025,.067,-.005],[.083,.055,-.008],[.15,.03,-.009],[.19,.003,-.01]]
 const contour=new T.CatmullRomCurve3(rings.map(v=>new T.Vector3(...v)))
 const skin=(u,a)=>{
 let {x:z,y:r,z:h}=contour.getPoint(u)
 return new T.Vector3(r*sin(a),h+r*cos(a),z)
 }
 const P=[],C=[],I=[]
 for(let i=0;i<=100;i++)for(let j=0;j<=96;j++){
 let a=(j/48-1)*PI,v=skin(i/100,a),k=P.length/3
 P.push(...v.toArray())
 const bib=Math.abs(a)>1.36+.87*Math.exp(-(((i-20)/4)**2))+.07*sin(i*.82)+.32*Math.max(0,1-i/22)
 const bar=sin(i*1.35+.5*sin(a*9)+.3*cos(j*3))+.34*sin(j*1.25+i*.16)>.84&&i>34
 C.push(...new T.Color(bib?bar?0x675949:ivory:i<32?hood:slate).multiplyScalar(.85+.13*sin(k*243)).toArray())
 if(i*j)I.push(k-98,k-97,k,k-98,k,k-1)
 }
 let skinGeo=new T.BufferGeometry()
 skinGeo.setAttribute('position',new T.Float32BufferAttribute(P,3));skinGeo.setAttribute('color',new T.Float32BufferAttribute(C,3));skinGeo.setIndex(I);skinGeo.computeVertexNormals()
 bird.add(new T.Mesh(skinGeo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})))
 oval(head,gold,0,-.005,-.057,.017,.013,.019)
 hook(head,0x34323a,[[0,-.004,-.062],[0,-.008,-.081],[0,-.028,-.083],[0,-.035,-.077]],.011)
 plumage(bird,f=>{
 for(let i=0;i<22;i++)for(let j=-7;j<=7;j++){
 let a=j*.19+.06*sin(i*7+j),u=.07+i*.038
 let v=skin(u,a),w=skin(u+.099,a),r=.002+.003*sin(i*.13)
 f(v.x,v.y,v.z,w.x-v.x+r*sin(a),w.y-v.y+r*cos(a),w.z-v.z,.006+.009*sin(PI*u),i<6?hood:slate,-a)
 }
 })
 const tail=joint(bird,0,0,.107)
 plumage(tail,f=>{for(let i=-5;i<=5;i++)f(.005*i,-.001*Math.abs(i),0,i*.011,-.015,.194-.002*Math.abs(i),.019,0x343842)})
 for(let s of [-1,1]){
 const side=joint(bird);side.scale.x=s
 oval(head,gold,.047*s,.005,-.030,.007,.010,.010)
 oval(head,0x100d0a,.049*s,.005,-.031,.006,.008,.008)
 oval(head,0xffffff,.054*s,.008,-.035,.0009,.0009,.0009)
 const arm=joint(side,.042,.016,-.067),hand=joint(arm,.205,.004,-.02)
 plumage(arm,f=>{
 for(let row=0;row<4;row++)for(let i=0;i<15;i++){
 let u=i/14
 f(.206*u,.008*row+.014*sin(PI*u),-.02*u-.008*row,.042+.03*u,-.019,.193-.047*u-.032*row,.025,row?slate:0x2e3441)
 }
 })
 plumage(hand,f=>{
 for(let i=0;i<12;i++){
 let u=i/11
 f(0,.002*i,0, .048+.247*sin(u*1.87),-.026+.037*u,.142+.007*sin(u*PI)-.116*u,.035-.021*u,0x303643)
 }
 for(let row=0;row<3;row++)for(let i=0;i<16;i++){
 let u=i/15
 f(.137*u,.018+.008*row+.003*u,-.012-.005*row+.013*u,.052+.056*u,-.019,.13-.069*u-.023*row,.021,slate)
 }
 })
 plumage(arm,f=>{
 for(let i=0;i<11;i++)for(let j=0;j<5;j++){
 let u=i/10
 f(.016*i,.023+.009*sin(u*PI)+.001*j,-.041+.019*j,.052-.02*u,-.007,.058,.018,0x495260)
 }
 })
 plumage(arm,f=>{
 for(let j=0;j<6;j++)for(let i=0;i<6;i++){
 const u=i/6
 f(-.018+.014*i,.049-.017*u-.002*j,-.008+j*.016,.059,-.01,.079,.018,0x4c5362,-.31)
 }
 })
 const leg=joint(side,.031,-.05,.054)
 oval(leg,ivory,0,-.017,0,.021,.042,.032)
 oval(leg,gold,0,-.057,0,.009,.035,.009)
 const digits=joint(leg,0,-.086,0)
 for(let i=-1;i<=1;i++){
 oval(digits,gold,i*.01,0,-.015,.006,.007,.024)
 hook(digits,hood,[[i*.01,0,-.03],[i*.012,-.008,-.043],[i*.012,-.023,-.033]],.006)
 }
 parts.push({arm,hand,leg,digits,s})
 }
 const neck={value:new T.Matrix4()},bend=[]
 function warp(mesh,code,uniform){
 const m=mesh.material,prev=m.onBeforeCompile
 m.customProgramCacheKey=()=>code
 m.onBeforeCompile=function(shader,r){
 prev.call(this,shader,r)
 shader.uniforms.bend=uniform
 shader.vertexShader='uniform '+(uniform===neck?'mat4':'vec2')+' bend;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code)
 }
 }
 for(const m of bird.children.filter(m=>m.isMesh))
 warp(m,'transformed=mix(position,(bend*vec4(position,1.)).xyz,1.-smoothstep(-.135,-.068,position.z));',neck)
 for(const {hand,s} of parts){
 const u={value:new T.Vector2()};bend.push([u,s])
 warp(hand.children[0],'float f=max(position.x,0.)/.3; transformed.y+=f*f*(bend.x+position.z*bend.y); transformed.z+=.04*f*f*bend.y;',u)
 }
 bird.pose=(t,dive,bank,grab,stroke=0)=>{
 let flex=stroke*.45*sin(t*16)+.041*sin(PI*4*t/3)+.22*grab
 bird.rotation.set(-.52*dive+.24*grab+.022*sin(PI*t),0,bank)
 head.rotation.set(.22*dive-.18*grab,-.4*bank-.05*sin(PI*t),-bank*.67)
 head.updateMatrix();neck.value.copy(head.matrix).multiply(new T.Matrix4().makeTranslation(0,-.024,.148))
 for(const [u,s] of bend)u.value.set((.044*sin(4*PI*t/3-1.6)-.085*grab+s*.055*bank)*(1-dive),.24*sin(t*PI*2)*(.9-.8*dive))
 tail.rotation.x=.18*dive-.28*grab+.04*sin(t*PI*2)
 tail.scale.x=1-.49*dive+.38*grab
 for(let {arm,hand,leg,digits,s} of parts){
 arm.rotation.set(0,-1.414*dive,(.09+flex+s*bank*.21)*(1-dive)+.035*dive,"YZX")
 hand.rotation.set(.13*grab,-.57*dive-.23*dive*(1-dive),(.035+.13*sin(4*PI*t/3-.8)+.24*grab)*(1-dive)-.155*dive,"YZX")
 hand.rotation.z+=stroke*.39*sin(t*16-1.1)+.12*sin(t*PI*2-.4)*(1-dive)*grab
 arm.scale.x=1-.26*dive
 arm.scale.z=1-.52*dive
 hand.scale.x=1-.17*dive
 leg.position.y=-.009-.04*grab
 leg.rotation.x=-1.65+2.14*grab
 digits.rotation.x=-.88+.96*Math.exp(-(((grab-.86)/.1)**2))
 leg.scale.setScalar(.61+.39*grab)
 }
 }
 return bird
}
