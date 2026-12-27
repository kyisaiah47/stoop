import bounce from './art/bounce.jpg'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import stoneBytes from './art/stone.glb'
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
varying vec3 world; uniform sampler2D surfEdge;
float noise2(vec2 p){return texture2D(uNf,p/32.).r;}
vec2 slope(vec2 p){
 float v=noise2(p);
 return (vec2(noise2(p+vec2(.084,0)),noise2(p+vec2(0,.084)))-v)*11.9;
}
vec3 haze(vec3 col,float d){return mix(col,vec3(.63,.73,.83),1.-exp(-d*.00061));}
`
function material(shader){
 return new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`
 varying vec3 world; uniform sampler2D surfEdge;
 void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:common+'void main(){vec3 eye=world-cameraPosition; float d=length(eye);vec3 ray=eye/d;'+shader+`
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
}
import {shore,height,ledge} from './ledge.js'
export async function coast(s){
 const kit=(await new GLTFLoader().parseAsync(stoneBytes.buffer,'')).scene
 U.clock={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(4400,48,24),material(`
 float a=length(ray-normalize(vec3(-.88,.05,-1.)));
 vec3 col=mix(vec3(.72,.78,.87),vec3(.16,.44,.8),smoothstep(-.09,.24,ray.y));
 col+=vec3(1.,.63,.31)*(.016/(.075+a*a)+1.5*exp(-a*26.));
 `))
 s.add(sky)
 const {geo,verts,rand}=ledge()
 const edge=new T.DataTexture(Float32Array.from({length:641},(_,i)=>verts[i*137*3+9]),641,1,T.RedFormat,T.FloatType)
 edge.needsUpdate=true
 U.surfEdge={value:edge}
 const sea=new T.Mesh(new T.PlaneGeometry(7200,7200),material(`
 vec2 p=world.xz;
 float dt=clock*.64;
 float zi=clamp((85.-p.y)/1.5,0.,639.);
 float dist=mix(texelFetch(surfEdge,ivec2(int(zi),0),0).r,texelFetch(surfEdge,ivec2(int(zi)+1,0),0).r,fract(zi))-p.x;
 dist+=smoothstep(875.,1080.,-p.y)*300.;
 float sand=noise2(.08*p);
 float reef=noise2(.21*p+3.*sand);
 float shallow=1.-smoothstep(3.,96.,dist+56.*(sand-.5));
 float sw=noise2(p*.36+vec2(dt*.4,0));
 vec2 q=p*vec2(.76,1.73)+sw*1.8;
 float rip=noise2(q+vec2(dt,-dt*.6))-.5;
 float fine=noise2(q*2.3-dt*.65)-.5;
 vec3 col=mix(vec3(.008,.111,.197),vec3(.006,.49,.49)*(.32+1.21*smoothstep(.21,.73,reef)),shallow);
 col*=.75+.55*sw+.8*rip;
 vec2 n=slope(p*.19+dt*.16)*.65+slope(p.yx*.37-vec2(dt*.24,-dt*.13))*.57+slope(p*1.4-dt*.4)*.34;
 n*=mix(.214,.095,smoothstep(70.,485.,d));
 vec3 normal=normalize(vec3(-n.x,1.,-n.y));
 float fresnel=pow(1.-max(0.,dot(normal,-ray)),4.);
 col*=vec3(.53,.66,.76)*(.48+.52*smoothstep(1.,32.,dist));
 col+=vec3(.37,.53,.68)*fresnel*.65;
 vec3 H=normalize(normalize(vec3(-.82,.10,-1.))-ray);
 float nh=max(dot(normal,H),0.);
 float glitter=pow(nh,910.)*1.4+pow(nh,145.)*.19;
 col+=vec3(1.,.82,.59)*glitter;
 float drain=dist-1.2*sin(dt+.34*p.y)-4.*sw;
 float foam=(1.-smoothstep(0.,4.,abs(drain)))*(.46+.73*rip)+.46*exp(-.25*abs(drain-8.))*smoothstep(.49,.73,reef+rip);
 col=mix(col,vec3(.81,.91,.95),clamp(foam,0.,1.));
 col=haze(col,d);
 `))
 sea.rotation.x=-Math.PI/2;s.add(sea)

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
 const indirect=tex(bounce);indirect.colorSpace=T.SRGBColorSpace
 indirect.wrapS=indirect.wrapT=T.ClampToEdgeWrapping
 const atlas=[]
 for(let k=0;k<verts.length/3;k++)atlas.push(Math.floor(k/137)/192,(k%137)/136)
 geo.setAttribute('atlas',new T.Float32BufferAttribute(atlas,2))
 stone.onBeforeCompile=sh=>{
 sh.uniforms.bounce={value:indirect};sh.uniforms.uNf=U.uNf
 sh.vertexShader='attribute vec2 atlas;varying vec2 lightUV;varying vec3 cliff;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncliff=position;lightUV=atlas;')
 sh.fragmentShader='uniform sampler2D bounce;varying vec2 lightUV;varying vec3 cliff;uniform sampler2D uNf;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 lighting=texture2D(bounce,lightUV).rgb*2.5;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.33,.38,.45)+1.16*lighting,1.-smoothstep(.82,1.,lightUV.x));
 float cut=exp(-pow(abs((cliff.z+141.)/32.),4.))*(1.-smoothstep(61.,84.,cliff.y));
 diffuseColor.rgb*=mix(vec3(1.15,1.10,1.04),vec3(.38,.45,.54),cut);
 vec2 p=cliff.zy+.36*cliff.x;
 float grain=texture2D(uNf,p*.14).r;
 float bed=texture2D(uNf,p*vec2(.008,.061)+.027*grain).r;
 diffuseColor.rgb*=.39+.62*grain+.61*bed;
 diffuseColor.rgb*=1.-.39*smoothstep(.54,.78,texture2D(uNf,vec2(p.x*.03,p.y*.004)).r)*vec3(.3,.67,1.);
 `)
 }
 const cliffs=new T.Mesh(geo,stone);cliffs.castShadow=cliffs.receiveShadow=true;s.add(cliffs)
 function swarm(n,shape,base,place){
 let group=new T.InstancedMesh(shape,new T.MeshStandardMaterial({color:base,vertexColors:true,side:T.DoubleSide}),n),tmp=new T.Object3D()
 for(let i=0;i<n;i++){
 let z=70-500*rand(),r=rand()
 place(tmp,z,r);tmp.rotation.y=rand()*6;tmp.updateMatrix();group.setMatrixAt(i,tmp.matrix)
 group.setColorAt(i,new T.Color().setScalar(.48+rand()*.55))
 }
 group.castShadow=group.receiveShadow=true;s.add(group)
 }
 for(let i=0;i<4;i++)swarm(53,kit.getObjectByName('Fallen'+i).geometry,0xffffff,(m,z,r)=>{
 let a=.31+r**5*6.2;m.position.set(verts[3*(137*Math.round((85-z)/1.5)+3)]-1-rand()**3*17,-.4,z);m.scale.set(a,a*(.52+rand()),a*.91);m.rotation.z=rand()*.57
 })
 swarm(540,kit.getObjectByName('Thyme').geometry,0xffffff,(m,z,r)=>{
 z=47-228*rand()
 m.position.set(shore(z)+rand()*13,height(z)-1.4,z);m.scale.set(r*3.2,r*2.17,r*2.85)
 })
 const lookout=-111
 const man=new T.Group();s.add(man)
 man.position.set(verts[3*(137*131+132)]+3,height(lookout)-.7,lookout)
 function limb(x,y,z,x2,y2,z2,r,col){
 let a=new T.Vector3(x,y,z),b=new T.Vector3(x2,y2,z2)
 let m=new T.Mesh(new T.CapsuleGeometry(r,a.distanceTo(b),5,10),new T.MeshStandardMaterial({color:col}))
 m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());m.castShadow=true;man.add(m)
 }
 for(let j of [-1,1])limb(0,.1,j*.22,0,.85,j*.115,.099,0x35373b)
 limb(0,.87,0,0,1.38,0,.23,0xb27332)
 limb(0,1.65,0,0,1.73,0,.124,0x453722)
 limb(0,1.38,.14,-.26,1.75,.48,.078,0xab6c29)
 limb(0,1.38,-.17,.09,1,-.36,.072,0x915231)
 man.scale.setScalar(1.35)
 return t=>U.clock.value=t
}
