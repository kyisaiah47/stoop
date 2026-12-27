import chalk from './art/chalk.jpg'
import cut from './art/cut.jpg'
import * as THREE from 'three'
import * as T from 'three'
const U={}
// Adapted from our Sketchline lighting study, deterministic mipmapped noise.
// noise is worked out once and looked up afterwards: uNf = four layers summed (repeats after 32), uNv = one layer (repeats after 256)
{ const V = 256, v = new Float32Array(V * V); let s = 11; for (let i = 0; i < V * V; i++) v[i] = (s = s * 16807 % 2147483647) / 2147483647;
  const at = (x, y, w) => v[(y % w) * V + (x % w)], n = (x, y, w, o) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = (p, q) => v[(((q % w) + o) % V) * V + (((p % w) + o * 3) % V)]; return (a(i, j) * (1 - f) + a(i + 1, j) * f) * (1 - g) + (a(i, j + 1) * (1 - f) + a(i + 1, j + 1) * f) * g; };
  const N = 512, d = new Uint16Array(N * N), h = THREE.DataUtils.toHalfFloat; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = x / 16, q = y / 16; d[y * N + x] = h(n(p, q, 32, 0) * .5 + n(p * 2, q * 2, 64, 37) * .25 + n(p * 4, q * 4, 128, 71) * .125 + n(p * 8, q * 8, 256, 13) * .0625 + .03); }
  const T = (a, w, o) => Object.assign(new THREE.DataTexture(a, w, w, THREE.RedFormat, THREE.HalfFloatType), { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, needsUpdate: true, ...o });
  U.uNf = { value: T(d, N, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 2 }) }; U.uNv = { value: T(Uint16Array.from(v, h), V, { minFilter: THREE.LinearFilter }) }; }
const {sin,cos,pow,abs,floor}=Math
const common=`
uniform sampler2D uNf;
uniform float clock;
varying vec3 world;
float noise2(vec2 p){return texture2D(uNf,p/32.).r;}
vec3 haze(vec3 col,float d){return mix(col,vec3(.66,.77,.91),1.-exp(-d*.00105));}
`
function material(shader){
 return new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`
 varying vec3 world;
 void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:common+'void main(){vec3 eye=world-cameraPosition; float d=length(eye);vec3 ray=eye/d;'+shader+`
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
}
const shore=z=>98+.39*z+24*cos(.035*z+3.75)+11*sin(z*.063)+5*sin(z*.133)
const expFall=(y,z)=>Math.exp(-((y-37)**2/820+(z+122)**2/460))
const height=z=>96+6*sin(z*.04)+2*sin(z*.17)
export function coast(s){
 U.clock={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(2000,48,24),material(`
 float a=length(ray-normalize(vec3(-.74,.085,-1.)));
 vec3 col=mix(vec3(.72,.78,.87),vec3(.16,.44,.8),smoothstep(-.09,.27,ray.y));
 col+=vec3(1.,.63,.31)*(.023/(.06+a*a)+1.5*exp(-a*26.));
 `))
 s.add(sky)
 const sea=new T.Mesh(new T.PlaneGeometry(3500,3500),material(`
 vec2 p=world.xz;
 float dt=clock*.64;
 float dist=98.+p.y*.39+24.*cos(.035*p.y+3.75)+11.*sin(p.y*.063)+5.*sin(p.y*.133)-p.x;
 float sand=noise2(.08*p);
 float reef=noise2(.21*p+3.*sand);
 float shallow=1.-smoothstep(3.,96.,dist+37.*(sand-.5));
 float sw=noise2(p*.36+vec2(dt*.4,0));
 vec2 q=p*vec2(.76,1.73)+sw*1.8;
 float rip=noise2(q+vec2(dt,-dt*.6))-.5;
 float fine=noise2(q*2.3-dt*.65)-.5;
 vec3 col=mix(vec3(.008,.111,.197),vec3(.006,.49,.49)*(.32+1.21*smoothstep(.21,.73,reef)),shallow);
 col*=.75+.55*sw+.8*rip;
 float spark=exp(-16.*pow(abs(ray.x+.57),2.));
 col+=vec3(1.,.89,.72)*spark*(.075+3.3*smoothstep(.15,.29,rip+fine*.65));
 col+=vec3(.21,.28,.32)*smoothstep(.18,.41,rip+fine*.74);
 col=mix(col,vec3(.91,.98,1.),smoothstep(2.,-3.,dist-4.*sw+2.*sin(dt+p.y*.35))*(.6+rip));
 col=haze(col,d);
 `))
 sea.rotation.x=-Math.PI/2;s.add(sea)
 let seed=44;const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const geo=new T.BufferGeometry(),verts=[],faces=[],cols=[]
 const col=new T.Color()
 for(let i=0;i<=640;i++){
 let z=85-i*1.5
 for(let j=0;j<=136;j++){
 let v=j/132,y=v*height(z)-2+sin(z*.17+v*2)*.47
 let crack=pow(abs(sin(y*.29+sin(.04*z)+.16*sin(z*.38))),12)
 let x=shore(z)+7.2*expFall(y,z)+3.7*sin(y*.054+z*.056)+2.8*Math.tanh(2.7*sin(z*.27+.46*sin(.12*y)))+.6*crack+.63*Math.tanh(4*sin(.41*y+.06*z))+.35*rand()
 if(j>132){x+=(j-132)*31;y=height(z)-1}
 let k=verts.length/3
 verts.push(x,y,z)
 col.set(j>132?0x898148:0xfff9f2).multiplyScalar((.84+.24*rand()-.19*crack)*(.7+.3*v))
 cols.push(...col.toArray())
 if(i*j)faces.push(k-138,k-137,k,k-138,k,k-1)
 }
 }
 geo.setIndex(faces);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
 const tex=src=>{
 const m=new T.TextureLoader().load(src)
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4
 return m
 }
 const map=tex(chalk);map.colorSpace=T.SRGBColorSpace
 const uv=[]
 for(let i=0;i<verts.length;i+=3)uv.push((verts[i+2]+.28*verts[i])/37,verts[i+1]/37)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const stone=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1,map,normalMap:tex(cut),normalScale:new T.Vector2(.49,.49)})
 stone.onBeforeCompile=sh=>{
 sh.uniforms.uNf=U.uNf
 sh.vertexShader='varying vec3 cliff;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncliff=position;')
 sh.fragmentShader='varying vec3 cliff;uniform sampler2D uNf;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 p=cliff.zy+.36*cliff.x;
 float grain=texture2D(uNf,p*.14).r;
 float bed=texture2D(uNf,p*vec2(.008,.061)+.027*grain).r;
 diffuseColor.rgb*=.39+.62*grain+.61*bed;
 diffuseColor.rgb*=1.-.39*smoothstep(.54,.78,texture2D(uNf,vec2(p.x*.03,p.y*.004)).r)*vec3(.3,.67,1.);
 `)
 }
 const cliffs=new T.Mesh(geo,stone);cliffs.castShadow=cliffs.receiveShadow=true;s.add(cliffs)
 function swarm(n,shape,base,place){
 let group=new T.InstancedMesh(shape,new T.MeshStandardMaterial({color:base}),n),tmp=new T.Object3D()
 for(let i=0;i<n;i++){
 let z=70-500*rand(),r=rand()
 place(tmp,z,r);tmp.rotation.y=rand()*6;tmp.updateMatrix();group.setMatrixAt(i,tmp.matrix)
 group.setColorAt(i,new T.Color().setScalar(.48+rand()*.55))
 }
 group.castShadow=group.receiveShadow=true;s.add(group)
 }
 swarm(640,new T.DodecahedronGeometry(1,2),0xb2a18a,(m,z,r)=>{
 let a=.5+r**4*8;m.position.set(shore(z)-rand()**3*16,0,z);m.scale.set(a,a*(.6+rand()),a*.91);m.rotation.z=rand()*.7
 })
 swarm(2400,new T.IcosahedronGeometry(1,0),0x898338,(m,z,r)=>{
 m.position.set(shore(z)+rand()*19,height(z)-1,z);m.scale.set(r*4,r*2.6,r*3)
 })
 return t=>U.clock.value=t
}
