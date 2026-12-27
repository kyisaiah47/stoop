import * as T from 'three'
const {sin,cos,pow,abs}=Math
export const shore=z=>118+.46*z+25*cos(.035*z+3.75)+24*sin(.012*z)+11*sin(z*.063)+5*sin(z*.133)
const expFall=(y,z)=>Math.exp(-((y-54)**2/700+(z+102)**2/690))
export const height=z=>94+6*sin(z*.04)+2*sin(z*.17)
export function ledge(){
 let seed=44;const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const geo=new T.BufferGeometry(),verts=[],faces=[],cols=[]
 const col=new T.Color()
 for(let i=0;i<=640;i++){
 let z=85-i*1.5
 for(let j=0;j<=136;j++){
 let v=j/132,y=v*height(z)-2+sin(z*.17+v*2)*.47
 let crack=pow(abs(sin(y*.29+sin(.04*z)+.16*sin(z*.38))),12)
 let x=shore(z)+22*expFall(y,z)+6.*sin(y*.054+z*.056)+2.8*Math.tanh(2.7*sin(z*.27+.46*sin(.12*y)))+.6*crack+.63*Math.tanh(4*sin(.41*y+.06*z))+.35*rand()
 let gap=expFall(y,z)
 x-=gap*(13*Math.tanh((y-64)*.7)+5*Math.tanh((y-74)*1.5))
 x+=.82*Math.tanh(3*sin(y*1.24+.081*z+sin(z*.33)))+1.89*Math.tanh(2*sin(z*.81+y*.051))
 
 if(j>132){x+=(j-132)*31;y=height(z)-1}
 let k=verts.length/3
 verts.push(x,y,z)
 col.set(j>132?0x898148:0xfff9f2).multiplyScalar((.84+.24*rand()-.19*crack)*(.7+.3*v)*(1-.38*gap))
 cols.push(...col.toArray())
 if(i*j)faces.push(k-138,k-137,k,k-138,k,k-1)
 }
 }
 geo.setIndex(faces);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
 return {geo,verts,rand}
}
