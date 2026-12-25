import {pi,tau,sin,cos,sat,mix,clamp,fade,bump,V} from './foundry.js'
export const GOAL=678,step=1/120
// s measures distance along the moving caravan. Positive x is to the left of the mount.
export const knots=[{s:176,x:2.33,bridge:220},{s:412,x:-2.36,bridge:449},{s:550,x:2.6,bridge:585}]
export const hurdles=[
 {s:45,w:3.3,kind:'rent'}, {s:102,w:1,kind:'dyke'},
 {s:282,w:4.7,kind:'rent'}, {s:361,w:4.3,kind:'shuttle'},
 {s:508,w:1.04,kind:'hedge'}, {s:646,w:4.5,kind:'eye'}]
export const cuts=[...hurdles.filter(g=>g.w>1.3),...knots.map((k,i)=>({s:k.bridge,w:15+i*2,kind:'seam',i}))].sort((a,b)=>a.s-b.s)
export const fields=Array.from({length:cuts.length+1},(_,i)=>({i,begin:i?cuts[i-1].s+cuts[i-1].w*.5:-42,end:i<cuts.length?cuts[i].s-cuts[i].w*.5:771}))
export const saves=[0,68,135,247,316,388,478,531,612,670]
export const hedge=[[22,-1],[66,-1],[83,-1],[134,1],[159,-1],[262,-1],[304,1],[391,1],[481,-1],[533,-1],[616,1]]
export function locate(s){
 let f=0
 while(f<cuts.length&&s>=cuts[f].s)f++
 return f
}
export function pond(s){return bump(s,191,205,5.3)}
export const sunken=(s)=>bump(s,187,209,15)
export function line(s){
 return 5.26*sin((s+11)*.036)+2.4*sin(s*.083-1.42)+5.24*cos(.019*s+1.768)+.96*sin(.126*s)
}
export function slope(s){return (line(s+.13)-line(s-.13))/.26}
export function level(s){
 let a=1.38*sin(.043*s-.33)+.535*sin(.091*s+1)+.27*sin(s*.163-.77)+1.2*sin(s*.031)
 return mix(a,.65-.165*pond(s),sunken(s))+10.5*bump(s,313,387,75)+3.3*bump(s,644,711,36)
}
export function grade(s){return (level(s+.15)-level(s-.15))/.3}
export function gait(i,t){return i*2.351+t*(.592+i*.009)}
export function drift(i,t){
 let a=gait(i,t)
 return {x:.811*sin(a)+.192*sin(2*a+.41),y:.37*cos(2*a+.12)+.091*sin(a),s:.435*sin(2*a-.916)}
}
export function gap(g,t){
 let i=cuts.indexOf(g)
 if(i<0)return [g.s-g.w*.5,g.s+g.w*.5]
 return [g.s-g.w*.5+drift(i,t).s,g.s+g.w*.5+drift(i+1,t).s]
}
export function pointAt(s,t){
 let i=locate(s),p=drift(i,t),other=i,edge
 // Follow both sheets during a leap. Use a softer change than the width of the raw tear.
 if(i<cuts.length&&cuts[i].s-s<14){edge=cuts[i];other=i+1}
 if(i&&s-cuts[i-1].s<14){edge=cuts[i-1];other=i-1}
 if(edge){
   let a=drift(other,t),f=fade(0,edge.w>10?11.8:6.25,Math.abs(s-edge.s))
   let k=(1-f)*.5
   p.x+=k*(a.x-p.x);p.y+=k*(a.y-p.y);p.s+=k*(a.s-p.s)
 }
 let z=s-p.s
 return {x:line(z)+p.x,y:level(z)+p.y,s,z,i,base:p}
}
export const fringe=(s)=>.27*sin(.33*s)+.24*cos(.641*s)+.11*sin(1.082*s)
export function margin(s){
 let w=6.4+.68*sin(s*.051)+fringe(s)
 w+=7*bump(s,181,207,18)+2.72*bump(s,111,135,16)
 w-=2.14*bump(s,321,387,24)
 return w
}
export const bypass=(s,n)=>bump(s,knots[n].bridge-4.5,knots[n].bridge+4.5,9.5)
export function detour(s,mask){
 for(let i=0;i<knots.length;i++)if(!(mask&(1<<i))&&Math.abs(knots[i].bridge-s)<25)return bypass(s,i)
 return 0
}
export function height(s,t,mask=7){return pointAt(s,t).y-1.879*detour(s,mask)}
export const normalPitch=(s,t,mask=7)=>-Math.atan((height(s+.6,t,mask)-height(s-.6,t,mask))/1.2)
export function footing(s,mask){
 if(pond(s)>.43)return 'wet'
 for(let i=0;i<knots.length;i++)if(bypass(s,i)>.16&&!(mask&(1<<i)))return 'wood'
 return s>323&&s<378?'wood':'turf'
}
export function pathLimit(s,mask,t){
 for(let i=0;i<knots.length;i++)if(bypass(s,i)>.69)return mask&(1<<i)?3.82:4.61
 if(Math.abs(s-361)<11)return 3.04
 if(Math.abs(s-646)<1.9)return 2.71
 return margin(s)-.22
}
export function lip(s,t,mask){
 let r=pointAt(s,t),p=normalPitch(s,t,mask)
 r.y-=1.879*detour(s,mask)
 r.pitch=p
 return r
}

