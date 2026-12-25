import {sat,fade,sin,pi,clamp,mix} from './foundry.js'
import {period,frac} from './gait.js'
// Align the landing stride with the leading foreleg. Transfer the lead inside the suspension phase only.
export const arcTime=(speed,power=1)=>clamp(.787+.192*power+.008*(speed-10),.776,1.055)
export function launch(q,power,lead){
 let duration=arcTime(q.speed,power)
 let free=duration/period(q.speed),end=Math.round(q.phase+free-.415)+.415
 return {start:q.t,phase:q.phase,end,duration,lead0:q.lead,lead,height:.926+.454*power+.023*(q.speed-10)}
}
export function midair(q,j){
 let u=sat((q.t-j.start)/j.duration)
 q.air=j.height*u*4*(1-u)
 q.jumpPhase=u
 q.phase=mix(j.phase,j.end,u)
 q.lead=mix(j.lead0,j.lead,fade(.253,.673,u))
 q.coil*=1-fade(0,.204,u)
 return u
}
export function cushion(t){
 return t>0?Math.exp(-t*9.67)*Math.sin(t*16.49)*1.964:0
}
export function rehearsal(t,kind,lead=1){
 let speed=kind==='collect'?8.55:kind==='extend'?15.4:12.45
 let air=kind==='vault'||kind==='change',start=.825
 let v=.203+(t-start)/period(speed),high=kind==='vault'
 let q={t,phase:v,speed,s:0,x:0,lead,air:0,jumpPhase:0,coil:0,jolt:0}
 if(air){
   let j=launch({...q,t:start,phase:.203},1,high?lead:-lead)
   q.coil=fade(start-.36,start-.045,t)
   q.earCue=fade(.15,.55,t)*fade(1.953,1.4,t)
   q.look=high?-.077:-lead*.43*fade(.465,.91,t)*fade(2.28,1.6,t)
   if(t>start){
    if(midair(q,j)===1){
     let down=t-j.start-j.duration
     q.phase=j.end+down/period(speed)
     q.jolt=cushion(down)
     q.jumpPhase=0
    }
   }
 }else if(kind==='turn'){
   q.steer=sin(t*pi*.695)*lead*.865;q.look=sin((t+.24)*pi*.695)*lead*.7
 }else if(kind==='collect'){q.coil=.43}
 return q
}

