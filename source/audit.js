import assert from 'node:assert/strict'
import {film,director,advance,arrive,orientation,seams} from './race.js'
import {movement,period,beat} from './gait.js'
import {positionRider} from './seat.js'
import {V,T,pi,sin,bump,clamp,sat} from './foundry.js'
import {step,hurdles,drift} from './route.js'
const test=(msg,A)=>{console.log(msg,A)}
function play(plan={},other=()=>({}),diagnostic=false){
 let q=arrive(),last=null,trace={max:0,knee:0,arm:0,feet:0,post:0,count:0,leg:0,landing:0,joints:0,motion:0}
 for(let i=0;i<14800;i++){
  advance(q,{...director(q,plan),...other(q)})
  if(diagnostic&&!q.finish&&!q.fall){
   let b=movement(q),r=positionRider(q,b),m=orientation(q),p=m.base
   let M=new T.Quaternion().setFromEuler(new T.Euler(m.pitch,m.yaw,0,'YXZ'))
   let soles=b.legs.map(h=>h.sole.clone().applyQuaternion(M).add(V(m.x-p.x,m.y-p.y,m.s-p.s)))
   if(last){
   trace.arm=Math.max(trace.arm,...r.arms.map((v,i)=>v.hand.distanceTo(last.r.arms[i].hand)))
   trace.knee=Math.max(trace.knee,...b.legs.map((v,i)=>v.knee.distanceTo(last.b.legs[i].knee)))
   for(let k=0;k<4;k++){
    let h=b.legs[k],old=last.b.legs[k]
    let leg=soles[k].distanceTo(last.soles[k])
    if(leg>trace.leg){trace.leg=leg;trace.joints=[q.t,q.s,k,h.p,h.toe,h.sole.toArray(),old.sole.toArray()]}
    if(h.ground&&old.ground&&h.p>=old.p){
     let dx=soles[k].x-last.soles[k].x,dz=soles[k].z-last.soles[k].z
     if(Math.hypot(dx,dz)>trace.max)trace.where=[q.t,q.s,k,h.p,h.toe,dx,dz];trace.max=Math.max(trace.max,Math.hypot(dx,dz));trace.feet++
    }
   }
   }
   last={soles,b,r};trace.count++
  }
  if(q.finish||q.life>4)break
 }
 if(diagnostic){test('trace',JSON.stringify(trace));assert.ok(trace.max<1e-5&&trace.knee<.248&&trace.arm<.11)}
 return q
}
for(let plan of [{},{binary:true},{ignore:true},{urge:1},{urge:-1},{release:.4},{release:.72}]){
 let q=play(plan,undefined,Object.keys(plan).length===0)
 test(JSON.stringify(plan),[q.finish?.seconds,q.life,q.cleared,seams(q.mask),q.peak])
 assert.ok(q.finish&&!q.life&&q.cleared===6)
}
let q=play({},q=>q.life===0?{jump:false}:q.life===1&&!q.fall?{turn:1}:{})
let losses=q.log.filter(e=>e.name==='lost')
test('rescues',losses);assert.equal(losses.length,2);assert.ok(q.finish)
for(let l of losses)assert.ok(Math.abs(q.log.find(z=>z.name==='retry'&&z.t>l.t).t-l.t-1.53)<.009)
let t=film(3600),p=arrive(),a=0
for(let i=0;i<7200;i++){
 if(t.cmd[a+1]?.[0]===i)a++
 let [k,turn,jump,urge]=t.cmd[a]
 advance(p,{turn,jump:!!jump,urge})
}
assert.deepEqual(p.log,t.q.log);assert.equal(p.s,t.q.s)
console.log('Verified replay',t.cmd.length,'commands',p.log.length,'cues',p.finish)

