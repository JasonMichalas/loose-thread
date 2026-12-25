import {T,V,pi,tau,sin,cos,clamp,sat,mix,fade,bump} from './foundry.js'
import {sample,point} from './workshop.js'
import {hinge} from './forms.js'
export const legs=[[-1,-1],[-1,1],[1,-1],[1,1]]
export const frac=x=>x-Math.floor(x)
export const period=speed=>clamp(.565-speed*.008,.418,.522)
export const event=(fore,side,lead=1)=>fore>0?.48+.077*lead*side:.0705+.0705*lead*side
export function beat(leg,phase,lead){
 let [fore,side]=legs[leg]
 return frac(phase-event(fore,side,lead))
}
export function rootPose(q){
 let a=tau*q.phase,v=q.air||0,coil=q.coil||0,r=q.jolt||0
 let j=q.jumpPhase??0,stretch=sin(pi*j),extension=sin(tau*j)
 let kneel=.094*coil+.101*r
 let rest=q.rest||0,force=(1-.89*fade(0,.225,j)*fade(1,.777,j))*(1-rest)
 let neck=.065*cos(a+.61)+.089*extension
 let y=1.169+.061*cos(a+.42)*force-kneel+v+.012*rest*sin(q.t*3.1)
 let pitch=.092*sin(a-.73)*force-.052*coil+.074*r-.29*extension
 let roll=-.042*sin(a)*q.lead*force-.136*(q.steer||0)
 let sway=.026*q.lead*sin(a+1.01)*force
 let u=new T.Quaternion().setFromEuler(new T.Euler(pitch,.041*q.lead*cos(a+.42)*force,roll,'YXZ'))
 let place=(x,h,z)=>V(x,h,z).applyQuaternion(u).add(V(sway,y,0))
 return {pitch,roll,sway,y,place,u,neck,stretch,extension,body:place(0,0,0),jump:j}
}
function hermite(v0,v1,d0,d1,t){let a=t*t,b=a*t;return (2*b-3*a+1)*v0+(b-2*a+t)*d0+(3*a-2*b)*v1+(b-a)*d1}
export function hoofMotion(q,l,body){
 let [front,side]=legs[l],f=front===1,lead=.5+.5*side*q.lead
 let span=period(q.speed)*q.speed
 let step=f?.211:.219
 let center=(f?.611:-.574)+(.128*lead-.064),p=beat(l,q.phase,q.lead)
 let baseX=side*(f?.179:.192)
 let d=span*step*.5
 let ground=p<step,u=sat((p-step)/(1-step)),load=ground?sin(pi*p/step):0
 let stride=ground?d-p*span:hermite(-d,d,-span*(1-step),-span*(1-step),u)
 let x=baseX,y=0,z=center+stride
 let relax=fade(0,.15,u)*fade(1,.78,u)
 let lift=relax*(f?.195:.154)+sin(u*pi)*(f?.192:.131)
 let toe=ground?.24*fade(step-.049,step,p):.24*fade(.12,0,u)+(f?1.005:.93)*sin(pi*Math.min(1,u*1.35))-.3*fade(.614,.84,u)*fade(1,.852,u)
 if(!ground){
  z+=relax*(f?-.156*cos(pi*u):.151*sin(pi*u))
  x+=relax*side*(f?.042:.014)
  y+=lift
 }
 if(ground&&q.locks?.[l]&&!body.jump){
  let s=q.locks[l]
  z=s.forward??s.s-q.s
  x=s.side??s.x-q.x
  y=s.dy||0
 }else if(q.locks?.[l]){
  let a=q.locks[l],w=fade(0,.15,Math.max(p-step,body.jump))
  x+=(a.xx||0)*(1-w);z+=(a.zz||0)*(1-w)
 }
 let j=body.jump,c=q.coil||0
 let tuck=f?fade(0,.195,j)*fade(.884,.521,j):fade(.045,.414,j)*fade(1,.688,j)
 if(j===0||j===1)tuck=0
 let ease=f?fade(.02,.208,j):fade(.094,.322,j)
 if(j>0&&j<1){
  let bt=f?fade(0,.15,j)*fade(1,.822,j):fade(.005,.245,j)*fade(1,.772,j)
  let jumpZ=f?mix(-.037,1.08+(.206*lead-.068),fade(.434,.833,j)):mix(-1.368,-.36,fade(.16,.628,j))
  y+=q.air*ease+(1-ease)*q.air*.82
  y=mix(y,q.air+(f?.487:.403)*tuck+.025*bt,bt)
  z=mix(z,jumpZ,bt)
  toe=mix(toe,f?1.36*tuck-.36*fade(.46,.867,j):.925+.28*sin(pi*j),bt)
  x+=side*.034*bt
  ground=false
 }
 if(q.rest>0){
  let k=fade(.024,.956,q.rest)
  x=mix(x,baseX,k);z=mix(z,(f?.582:-.631)+(f?.04:-.08)*side,k)
  y*=1-k;toe*=1-k;load=mix(load,.63,k)
 }
 let sole=V(x,y,z),axis=new T.Quaternion().setFromAxisAngle(V(1,0,0),toe)
 let hoof=V(0,.081,0).applyQuaternion(axis).add(sole);hoof.y+=.047*Math.abs(sin(toe))
 let fetlock=V(0,.154-load*.031,-.072).applyQuaternion(axis).add(hoof)
 if(!f)fetlock.z-=.131*sin(toe)*fade(.052,.67,toe)
 return {f,side,p,ground,u,load,tuck,step,lead,sole,hoof,fetlock,toe,axis,stride,center}
}
// Smooth reach bound. Relax close to extension to keep the knee pole from flipping under load.
const greater=(x,y,w=.04)=>(x+y+Math.hypot(x-y,w))*.5
export function articulate(q,l,b){
 let h=hoofMotion(q,l,b),{f,side,p,ground,u,load,tuck,step,lead,sole,hoof,fetlock,toe,axis,stride,center}=h
 let swing=clamp((sole.z-center)*1.25,-1,1),x=side*(f?.181:.188)
 if(f){
  let blade=b.place(x*.92,.27,.39+.083*swing)
  let hum=b.place(x,-.004+.052*tuck,.636+.101*swing)
  let elbow=b.place(x,-.262+.105*tuck,.432+.244*swing+.218*tuck)
  elbow.y=greater(elbow.y,fetlock.y+.212,.101)
  let down=fade(.212,.01,sole.y)*fade(.857,0,Math.abs(toe))
  let draw=elbow.clone().sub(fetlock)
  elbow.lerp(draw.setLength(greater(draw.length(),.841,.08)).add(fetlock),down*.616)
  hum.lerp(elbow,.143)
  hum.y=Math.max(elbow.y+.166,hum.y)
  hum.z=clamp(hum.z,elbow.z-.1,elbow.z+.26)
  // Glide the shoulder to the limit of the two lower bone lengths at full extension.
  let len=elbow.distanceTo(fetlock)
  let adjust=fetlock.clone().sub(elbow).multiplyScalar((greater(len,.846,.067)-.846)/len)
  elbow.add(adjust);hum.addScaledVector(adjust,.495);blade.addScaledVector(adjust,.223)
  let reach=elbow.distanceTo(fetlock)
  let length=greater(reach+.006,mix(.855,.767,down),.035)
  let knee=hinge(elbow,fetlock,length*.531,length*.469,V(side*.022,0,1))
  return {...h,upper:blade,knob:hum,pivot:elbow,knee}
 }else{
  let pelvis=b.place(x,.171,-.582+.059*swing)
  let stifle=b.place(x,-.253+.031*load+.054*tuck,-.329+.152*swing+.097*tuck)
  stifle.y=greater(stifle.y,fetlock.y+.189,.094)
  let len=stifle.distanceTo(fetlock)
  stifle.lerp(fetlock,(greater(len,.917,.086)-.917)/len)
  let hock=hinge(stifle,fetlock,.52,.412,V(.071*side,-.06,-1))
  let rump=b.place(x,-.016,-.719+.145*swing)
  return {...h,upper:pelvis,knob:rump,pivot:stifle,knee:hock}
 }
}
export function movement(q){
 const b=rootPose(q)
 b.legs=legs.map((_,i)=>articulate(q,i,b))
 const a=q.phase*tau,j=b.jump,effort=(q.speed-10)/6
 let gather=q.coil||0,steer=q.steer||0,air=sin(j*pi)
 let rise=.056*sin(a-.54)*(1-.9*air)*(1-(q.rest||0))+.041*effort-.069*(q.rest||0)*sin(q.t*3.19)
 let push=fade(.06,.43,j)*fade(.88,.52,j)
 let poll=b.place(.037*sin(a-.73)*q.lead+.08*steer,.731+rise-.192*push-.037*gather,1.008+.077*effort+.154*push-.054*gather)
 let turn=.061*sin(a-.748)*q.lead+.163*steer+.117*(q.look||0),rotX=-.3-.069*sin(a+.235)-.188*push+.098*gather
 let skull=new T.Quaternion().setFromEuler(new T.Euler(rotX,turn,-.05*steer+.032*cos(a),'YXZ'))
 let head=(x,y,z)=>V(x,y,z).applyQuaternion(skull).add(poll)
 return {...b,poll,head,skull,turn,air,push,effort,gather,steer,earCue:q.earCue||0,bit:[-1,1].map(s=>head(s*.099,-.412,.228))}
}

