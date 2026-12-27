import {pilot,fly,sin,cos} from './flight.js'
import {hunt,tick,home} from './hunt.js'
import assert from 'node:assert/strict'
for(const plan of ['safe','greedy','explore','idle']){
let results=[]
for(let seed=0;seed<6;seed++){
let h=hunt(seed),b=pilot(),caught=0
for(let i=0;i<7200;i++){
tick(h,b)
const options=h.targets.filter(d=>d.until<=b.t)
let cost=d=>d.p.distanceTo(b.p)+(plan==='explore'&&d.type==='gold'?-125:0)
let target=h.n>=(plan==='greedy'?3:1)||!options.length?home:options.sort((a,b)=>cost(a)-cost(b))[0].p
let v=target.clone().sub(b.p),a=Math.atan2(v.x,-v.z)-b.yaw
const clamp=n=>Math.max(-1,Math.min(n,1))
fly(b,1/120,plan==='idle'?0:clamp(1.6*Math.atan2(sin(a),cos(a))),plan==='idle'?0:clamp(-v.y/19+.043*(b.speed-22)),plan!=='idle'&&v.y< -32)
assert(Number.isFinite(b.p.y)&&b.p.y>=1)
caught=Math.max(caught,h.n+h.banked)
}
results.push([h.points,caught,b.hits])
}
console.log(plan,JSON.stringify(results))
}
