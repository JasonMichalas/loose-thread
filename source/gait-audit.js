import {movement,period,beat,legs} from './gait.js'
import {positionRider} from './seat.js'
import {V,T,pi,sin,bump,clamp,sat} from './foundry.js'
let ranges={},detail={}
function note(k,d,label){
 if(!isFinite(d))throw new Error(k+' NaN at '+label)
 if(!ranges[k])ranges[k]=[1e9,-1e9]
 let r=ranges[k]
 r[0]=Math.min(r[0],d)
 if(d>r[1]){r[1]=d;detail[k]=label}
}
let n=0
for(let speed of [8.4,11.8,14.45,16.3])for(let lead of [-1,1])for(let jump of [false,true])for(let steer of [-1,0,1]){
 let prev=null,before=null
 for(let i=0;i<270;i++){
  let t=i/120,v=jump?sat((t-.668)/.89):0,a=jump?4*v*(1-v)*1.416:0
  let q={speed,lead,steer,t,s:speed*t,x:0,phase:t/period(speed),jumpPhase:v,air:a,coil:jump?bump(t,.554,.611,.15):0,jolt:jump?bump(t,1.598,1.649,.082):0}
  let b=movement(q),r=positionRider(q,b)
  let tag=[speed,lead,jump,steer,i]
  n++
  let track={poll:b.poll,hip:r.pelvis,head:r.skull}
  for(let l=0;l<4;l++){
   let h=b.legs[l]
   for(let field of ['hoof','knee','pivot','fetlock','knob'])track[field+l]=h[field]
   if(!jump&&h.ground&&prev?.legs[l].ground&&h.p>=prev.legs[l].p)note('slip',(h.sole.z-prev.legs[l].sole.z)+speed/120,tag)
   if(h.ground)note('vertical',h.sole.y,tag)
   note('cannon',h.fetlock.distanceTo(h.knee),tag)
   note('forearm',h.pivot.distanceTo(h.knee),tag)
  }
  for(let l=0;l<2;l++){
   let arm=r.arms[l],leg=r.legs[l]
   for(let field of ['hand','elbow','shoulder'])track[field+l]=arm[field]
   for(let field of ['knee','ankle','hip'])track['rider'+field+l]=leg[field]
   note('elbowAngle',arm.hand.clone().sub(arm.elbow).angleTo(arm.shoulder.clone().sub(arm.elbow))*180/pi,tag)
   note('kneeAngle',leg.hip.clone().sub(leg.knee).angleTo(leg.ankle.clone().sub(leg.knee))*180/pi,tag)
   note('thighError',Math.abs(leg.hip.distanceTo(leg.knee)-.436),tag)
   note('height',r.pelvis.distanceTo(b.place(0,.438,-.112)),tag)
  }
  if(prev)for(let [k,d] of Object.entries(track)){
   let name=k.replace(/[0-9]/g,'')+(jump?'J':'')
   let dist=d.distanceTo(prev.track[k]);note(name,dist,tag)
   if(before)note('acc'+name,d.clone().add(before.track[k]).addScaledVector(prev.track[k],-2).length(),tag)
  }
  before=prev;prev={legs:b.legs,track}
 }
}
console.log('ticks',n)
for(let [n,r] of Object.entries(ranges)){
 if(n.startsWith('acc')&&r[1]<.018)continue
 console.log(n.padEnd(16),r.map(x=>+x.toFixed(5)).join(' .. '),JSON.stringify(detail[n]))
}
