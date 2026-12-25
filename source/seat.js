import {T,V,pi,tau,sin,cos,sat,mix,clamp,fade,bump} from './foundry.js'
import {hinge} from './forms.js'
import {point} from './workshop.js'
const euler=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
// The irons absorb the short cycle. The pelvis damps the motion and the wrists track both the poll and reins.
export function positionRider(q,b){
 let a=q.phase*tau,j=b.jump,eff=b.effort,steer=b.steer
 let fold=b.push,shock=q.jolt||0,coil=q.coil||0
 let rise=.034+.012*eff-.029*cos(a-.377)*(1-.64*b.air)-.028*coil+.071*b.air-.052*shock
 rise=Math.max(.006,rise)
 let fore= .032*cos(a-.56)+.072*fold-.063*shock
 let frame=euler(b.pitch*.36,.013*sin(a-1.6)+.02*steer,b.roll*.53)
 let pelvis=b.place(.012*sin(a-1.26)+.056*steer,.537+rise,-.132+fore)
 const trunkLean=-.156*(q.rest||0)+.352+.128*eff+.124*sin(a-.55)*(1-.78*b.air)+.116*coil+.575*fold-.144*b.extension+.074*shock
 let spine=euler(trunkLean+b.pitch*.5,steer*.206-.052*cos(a-1.483)*q.lead,-steer*.146+sin(a-1.129)*.041)
 let place=(x,y,z)=>V(x,y,z).applyQuaternion(spine).add(pelvis)
 let center=place(0,.456,0),throat=place(0,.533,.026)
 let glance=(q.look||0)+steer*.19+.041*sin(q.t*3.13)
 let neck=euler(.059+.098*b.air+.058*sin(a-1.4)+.097*b.gather-.129*(q.earCue||0),glance+.19*steer,-.12*steer+.037*cos(a-1.28))
 let skull=V(0,.047,.034).applyQuaternion(neck).add(throat)
 let arms=[],legs=[]
 for(let side of [-1,1]){
  let s=side,ride=s*q.lead,foot=euler(-.136-.082*cos(a-.808)-.06*b.air+.06*shock,.127*s+.096*steer,.037*sin(a+.288*s))
  let ankle=b.place(s*.362,-.115+.014*sin(a+.18*ride)+.042*b.air,-.006-.071*fold+.026*cos(a-.161)+.028*ride)
  let hip=V(s*.096,.0,0).applyQuaternion(frame).add(pelvis)
  let thighLength=.436,shinLength=.421
  let d=ankle.distanceTo(hip)
  if(d>.821)ankle.lerp(hip,1-.821/d)
  let knee=hinge(hip,ankle,thighLength,shinLength,V(.418*s,.24,1))
  let ball=V(0,-.076,.125).applyQuaternion(foot).add(ankle)
  legs.push({hip,knee,ankle,foot,ball,side})
  let shoulder=place(s*.155,.432,.002)
  let hand=b.place(s*(.192+.027*fold)+.071*steer,.715-.024*coil+.018*sin(a-.54+s*.08)-.012*shock,.49+.224*fold+.041*eff+.031*sin(a-.755)+.04*s*steer)
  hand.y+=.041*sin(a-.19)*(1-.68*b.air)+.034*b.air
  let reach=shoulder.distanceTo(hand)
  if(reach>.546)hand.lerp(shoulder,1-.546/reach)
  let elbow=hinge(shoulder,hand,.295,.267,V(.425*s,-.93,-.9))
  arms.push({side:s,shoulder,elbow,hand,grip:euler(.232-.117*fold,.17*s+.22*steer,-.124*s)})
 }
 return {pelvis,frame,fore,rise,center,neck,spine,place,skull,arms,legs,fold,shock,coil,steer,throat,glance}
}
