import * as T from 'three'
const {sin,cos,pow,abs}=Math
export const shore=z=>118+.46*z-14*Math.exp(-(((z+119)/21)**2))+19*Math.exp(-(((z+155)/26)**2))+25*cos(.035*z+3.75)+24*sin(.012*z)+11*sin(z*.063)+5*sin(z*.133)
const expFall=(y,z)=>Math.exp(-(((y-41)/49)**6+((z+133)/29)**4))
export const height=z=>94+6*sin(z*.04)+2*sin(z*.17)
// Continuous random fields shear the sediment beds and cut vertical faults.
function field(x,y){
 const a=Math.floor(x),b=Math.floor(y)
 const ease=t=>t*t*(3-2*t), u=ease(x-a),v=ease(y-b)
 const hash=(i,j)=>{let n=sin(127.1*i+311.7*j)*43758.5453;return 2*(n-Math.floor(n))-1}
 return (1-v)*((1-u)*hash(a,b)+u*hash(a+1,b))+v*((1-u)*hash(a,b+1)+u*hash(a+1,b+1))
}
export function ledge(){
 let seed=44;const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const geo=new T.BufferGeometry(),verts=[],faces=[],cols=[]
 const col=new T.Color()
 for(let i=0;i<=640;i++){
 let z=85-i*1.5
 for(let j=0;j<=136;j++){
 let v=j/132,y=v*height(z)-2+sin(z*.17+v*2)*.47
 let gap=expFall(y,z)
 const h=y+2.1*field(z/37,y/23)+.48*field(z/8,y/14)
 const fault=z+.06*y+1.3*field(z/21,y/20)
 const crack=pow(abs(field(fault/18,h/2.3)),3)
 let x=shore(z)+28*gap+6*field(fault/13,h/25)+3.9*Math.tanh(3*field(fault/6,h/23))
 x+=1.7*field(fault/21,h/3)+.74*field(fault/5,h/1.6)+.9*crack+.34*rand()
 x-=gap*(13*Math.tanh((h-82)*1.8)+10*Math.tanh((h-89)*1.5))
 x+=.79*Math.tanh(5*field(fault/15,h/2.6))+1.56*Math.tanh(3*field(fault/3,h/11))
 x-=3.5*Math.exp(-(((h-85)/3)**4))*Math.exp(-(((z+133)/44)**4))
 if(j>132){x+=(j-132)*31;y=height(z)-1}
 let k=verts.length/3
 verts.push(x,y,z)
 col.set(j>132?0x898148:0xfff9f2).multiplyScalar((.84+.24*rand()-.19*crack)*(.7+.3*v)*(1-.18*gap))
 cols.push(...col.toArray())
 if(i*j)faces.push(k-138,k-137,k,k-138,k,k-1)
 }
 }
 geo.setIndex(faces);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
 return {geo,verts,rand}
}
