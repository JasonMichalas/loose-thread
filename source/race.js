import {T,V,sat,sin,cos,pi,tau,fade,bump,mix,clamp} from './foundry.js'
import {event,period,frac,beat,legs} from './gait.js'
import {launch,midair,cushion,arcTime} from './suspension.js'
import {GOAL,step,knots,hurdles,cuts,fields,hedge,saves,footing,pointAt,lip,normalPitch,slope,margin,detour,drift,gap,pathLimit} from './route.js'
export function arrive(t=0,s=0,mask=0){
 return {t,s,x:0,speed:12.27,phase:.352,life:0,gains:0,ride:0,vx:0,steer:0,lead:1,lean:0,mask,saved:{s,mask},record:[],log:[],events:[],stamp:0,combo:0,peak:0,cleared:0,clock:0,waiting:0,hold:false,ready:0,coil:0,jolt:0,landing:-100,air:0,jumpPhase:0,jump:null,fall:null,stumbles:0,passed:0,jar:0,earCue:0,look:0,finish:null,seq:0,shake:0,thread:[-1,-1,-1],locks:[null,null,null,null],thud:0,rest:0,run:0,steptime:0}
}
export const seams=mask=>(mask&1)+(mask>>1&1)+(mask>>2&1)
function cue(q,name,obj={}){
 let e={name,t:q.t,s:q.s,x:q.x,...obj}
 q.log.push(e);q.events.push(e)
}
function lose(q,reason){
 if(q.fall||q.finish)return
 q.fall={at:q.t,reason,s:q.s,x:q.x,rewound:false}
 q.life++;q.combo=0;q.vx=0;q.waiting=0;q.hold=false;q.ready=0
 cue(q,'lost',{reason})
}
const relax=(a,b,k)=>mix(a,b,1-Math.exp(-k*step))
function reset(q){
 let old=q.fall
 Object.assign(q,{...arrive(q.t,q.saved.s,q.saved.mask),ride:q.ride,life:q.life,peak:q.peak,cleared:q.cleared,stumbles:q.stumbles,thread:q.thread.map((x,i)=>q.saved.mask&(1<<i)?x:-1),log:q.log,events:q.events,record:q.record,fall:old,clock:q.clock,stamp:q.stamp,seq:q.seq})
 old.rewound=true
 cue(q,'wind')
}
export function tapeFrame(q){
 let {t,s,x,phase,speed,lead,steer,coil,jumpPhase,air,jolt,earCue,look,mask,life,fall,finish,vx,clock,combo,peak,cleared,stumbles,jar,lean,shake,thud,rest,ride}=q
 return {t,s,x,phase,speed,lead,steer,coil,jumpPhase,air,jolt,earCue,look,mask,life,fall:fall&&{...fall},finish:finish&&{...finish},vx,clock,combo,peak,cleared,stumbles,jar,lean,shake,thud,rest,ride,thread:q.thread.slice(),locks:q.locks.map(p=>p&&{side:p.side,forward:p.forward,dy:p.dy,xx:p.xx,zz:p.zz})}
}
export function blend(a,b,f){
 if(!a||f>=1||a.life!==b.life||Math.abs(a.s-b.s)>2)return b
 let q={...b}
 for(let key of ['t','s','x','phase','speed','lead','steer','coil','air','jolt','earCue','look','vx','lean','shake','thud','rest']){
 q[key]=mix(a[key],b[key],f)}
 q.jumpPhase=(a.jumpPhase>.95&&b.jumpPhase===0)?mix(a.jumpPhase,1,f):mix(a.jumpPhase,b.jumpPhase,f)
 q.locks=b.locks.map((l,i)=>{let o=a.locks[i];if(!l||!o)return l
 return {side:mix(o.side,l.side,f),forward:mix(o.forward,l.forward,f),dy:mix(o.dy,l.dy,f),xx:l.xx,zz:l.zz}})
 return q
}
export function orientation(q){
 let r=lip(q.s,q.t,q.mask)
 let yaw=Math.atan(slope(r.z)+q.vx/Math.max(7,q.speed))
 let pitch=q.air>0?mix(r.pitch,0,Math.sin(pi*q.jumpPhase)**2):r.pitch
 return {...r,x:r.x+q.x,yaw,pitch}
}
function footprints(q,lastPhase){
 let m=orientation(q),sy=sin(m.yaw),cy=cos(m.yaw),cp=cos(m.pitch),p=m.base,hi=0
 for(let i=0;i<4;i++){
 let ph=beat(i,q.phase,q.lead),[f,side]=legs[i],duration=f>0?.211:.219
 let delta=ph-duration
 if(q.jumpPhase>.146||delta>.168||q.finish&&q.rest>.74){q.locks[i]=null;continue}
 let lock=q.locks[i]
 let root=f>0?.611:-.574
 if(!lock||ph<lock.last){
   let span=period(q.speed)*q.speed
   let x=side*(f>0?.179:.192),z=root+side*q.lead*.064+span*(.5*duration-ph)
   if(delta<=0&&q.jumpPhase===0){
    lock=q.locks[i]={x:m.x+x*cy+z*sy*cp-p.x,s:q.s+z*cy*cp-x*sy-p.s,side:x,forward:z,dy:0,last:ph}
    if(!q.finish||q.rest<.57)cue(q,'hoof',{leg:i,surface:footing(q.s,q.mask),hx:x*cy+z*sy*cp+q.x,hz:z*cy*cp-x*sy,load:f>0?1.09:.83})
    q.thud=f>0?.83:.44
   }
 }else if(delta<=0&&q.jumpPhase===0){
   let x=lock.x-m.x+p.x,s=lock.s-q.s+p.s
   lock.side=x*cy-s*sy;lock.forward=(s*cy+x*sy)/cp
   lock.last=ph
   let span=period(q.speed)*q.speed
   lock.xx=lock.side-side*(f>0?.179:.192);lock.zz=lock.forward-root-side*q.lead*.064-span*(.5*duration-ph)
 }
 if(lock&&delta<=0)hi++
 }
}
const landmarks=[[6,'voice',.331],[34,'foot',.368],[82,'foot',-.363],[121,'foot',-.36],[189.5,'ford',0],[237,'voice',.418],[292,'foot',.425],[343,'loom',.176],[405,'foot',-.431],[437,'loom',.19],[511,'voice',.483],[567,'foot',-.419],[658,'foot',-.429]]
export function advance(q,input={}){
 q.seq++;q.t=q.seq*step+q.stamp;q.events.length=0
 let old=q.s,lastPhase=q.phase
 if(!q.finish){q.clock+=step;q.ride+=step}
 if(q.fall){
  let dt=q.t-q.fall.at
  if(dt>=.94&&!q.fall.rewound)reset(q)
  if(dt<1.53)return q
  q.fall=null;q.justReset=true;cue(q,'retry');return q
 }
 if(q.finish){
  let u=q.t-q.finish.at
  q.rest=fade(0,2.1,u)
  q.speed=Math.max(0,12.27*(1-q.rest))
  q.vx=relax(q.vx,-q.x*2.7*fade(0,.63,u),6);q.x+=q.vx*step
  q.s+=q.speed*step;q.phase+=step/period(q.speed)*(1-fade(0,1.56,u))
  q.look=fade(.38,1.87,u)*.712;q.steer*=.948;q.jolt*=.944;q.coil=0;q.earCue=.32+.27*sin(u*3.2)
  footprints(q,lastPhase)
  return q
 }
 let urge=clamp(input.urge||0,-1,1),guide=clamp(input.turn||0,-1,1)
 if(input.jump&&!q.justReset&&!q.jump&&!q.waiting){q.hold=true;q.ready=Math.min(1,q.ready+step*2.7)}
 if(!input.jump){
  q.justReset=false
  if(q.hold&&!q.jump&&!q.waiting&&q.t-q.landing>.086){
   let p=frac(q.phase),end=(.186-p+1)%1,near=hurdles.find(e=>e.s>q.s&&e.s-q.s<13)
   let wait=end*period(q.speed)
   // A narrow input buffer lets a slightly early release use the next push-off.
   q.waiting=Math.min(wait,.161)
   if(near){
    let target=(near.s-q.s)/q.speed-arcTime(q.speed,.61+.39*q.ready)*.50
    q.waiting=clamp(wait,Math.max(0,target-.075),Math.min(.277,Math.max(0,target+.042)))
    q.waiting=Math.min(.277,q.waiting)
   }
   q.waiting+=step;q.hold=false
  }
  if(!q.waiting){q.hold=false;q.ready=0}
 }
 let lower=detour(q.s,q.mask)
 q.shake=relax(q.shake,0,7);q.jar=relax(q.jar,0,4);q.thud=relax(q.thud,0,25)
 q.coil=relax(q.coil,(q.waiting||q.hold?Math.max(.36,q.ready):0)+.16*Math.max(0,-urge),q.hold?12:19)
 q.speed=relax(q.speed,12.27+urge*(urge>0?3.72:3.47)-q.jar*3.51-lower*3.45-.51*q.coil,q.jump?.83:2.45)
 q.speed=Math.max(7.86,q.speed)
 q.vx=relax(q.vx,guide*(q.speed*.42)-q.x*(guide?0:.28),q.jump?2.54:6.48)
 q.x+=q.vx*step
 q.s+=q.speed*step
 let future=pointAt(q.s+9,q.t+.67)
 let wish=clamp(guide*.77+q.vx*.052+slope(q.s+8)*.46,-1,1)
 q.steer=relax(q.steer,wish,4.7)
 let aim=knots.find(k=>k.s>q.s&&k.s<q.s+27)
 let glance=aim?clamp((aim.x-q.x)*.182,-.46,.46):clamp(slope(future.z)*.74+guide*.23,-.52,.52)
 q.look=relax(q.look,glance,4.51)
 q.earCue=relax(q.earCue,hurdles.some(h=>h.s>q.s&&h.s<q.s+16)?1:0,8)
 if(q.waiting){
  q.waiting-=step
  if(q.waiting<=1e-8){
   q.waiting=0
   let lead=Math.abs(q.steer)>.13?Math.sign(q.steer):Math.sign(slope(q.s+12))||-q.lead
   q.jump=launch(q,.61+.39*q.ready,lead);q.ready=0
   cue(q,'jump',{lead,duration:q.jump.duration})
  }
 }
 if(q.jump){
  if(midair(q,q.jump)>=1){
    q.landing=q.t;q.air=0;q.jump=null;q.jumpPhase=0
    q.shake=.6;cue(q,'land',{surface:footing(q.s,q.mask)})
  }
 }else q.phase+=step/period(q.speed)
 q.jolt=cushion(q.t-q.landing)
 footprints(q,lastPhase)
 for(let [s,sound,pan] of landmarks)if(q.s>=s&&old<s)cue(q,'distant',{sound,pan})
 for(let i=0;i<knots.length;i++){
   let k=knots[i]
   if(q.s>=k.s&&old<k.s){
    if(Math.abs(q.x-k.x)<1.53&&q.air<1.06){
      q.mask|=1<<i;q.thread[i]=q.t;cue(q,'stitch',{i})
    }else cue(q,'detour',{i})
   }
 }
 for(let [s,d] of hedge)if(old<s&&q.s>=s&&q.x*d>2.42&&q.air<.73){
  q.jar=1;q.stumbles++;q.combo=0;q.shake=.41;cue(q,'brush',{d})
 }
 if(q.air<.127&&Math.abs(q.x)>pathLimit(q.s,q.mask,q.t))lose(q,'edge')
 for(let h of hurdles){
  if(Math.abs(h.s-q.s)>6)continue
  let [a,b]=gap(h,q.t)
  let length=h.kind==='dyke'?.617:h.kind==='hedge'?.546:.106
  let c=h.kind==='shuttle'?sin(q.t*.947)*1.31:0
  if(q.s>a&&q.s<b&&q.air<length)lose(q,h.kind)
  if(h.kind==='eye'&&Math.abs(q.s-h.s)<.44&&Math.abs(q.x)>2.17)lose(q,'eye')
  if(h.kind==='shuttle'&&Math.abs(q.s-h.s)<.5&&Math.abs(q.x-c)>3.29)lose(q,'edge')
  if(q.s>=h.s&&old<h.s&&!q.fall){
   q.combo++;q.peak=Math.max(q.peak,q.combo);q.cleared++;cue(q,'clear',{kind:h.kind})
  }
 }
 if(!q.fall&&!q.jump){
 for(let s of saves)if(q.s>=s&&s>q.saved.s&&Math.abs(q.x)<4.03)q.saved={s,mask:q.mask}
 if(q.s>=GOAL){
 q.finish={at:q.t,seconds:q.clock,life:q.life,mask:q.mask,peak:q.peak}
 q.hold=false;q.waiting=0
 cue(q,'finish',{...q.finish})
 }}
 return q
}
export function director(q,plan={}){
 let {s,x,vx}=q
 let jump=hurdles.some(h=>{let left=(h.s-s)/q.speed
 return left<1.145&&left>(plan.release??.609)})
 let desired=0
 for(let k of knots)desired+=k.x*bump(s,k.s-3,k.s+.4,19.5)
 desired+=1.17*sin(s*.082)*bump(s,52,136,18)+.78*sin(s*.092)*bump(s,247,345,22)+.73*sin(s*.068)*bump(s,438,514,12)
 if(plan.ignore)desired=0
 let err=(desired-x)*1.93-vx*.19
 return {turn:plan.binary?(Math.abs(err)>.342?Math.sign(err):0):clamp(err/4.83,-1,1),jump,urge:plan.urge||0}
}
export function film(where=3600,plan={}){
 let q=arrive(),frames=[tapeFrame(q)],cmd=[],last=''
 for(let i=0;i<2*where;i++){
  let a=director(q,plan)
  a.turn=Number(a.turn.toFixed(5));let sig=[a.turn.toFixed(5),a.jump?1:0,a.urge].join(',')
  if(sig!==last)cmd.push([i,...sig.split(',').map(Number)])
  last=sig
  advance(q,a)
  if(i%2===1)frames.push(tapeFrame(q))
 }
 return {q,frames,cmd}
}
