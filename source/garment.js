import {refresh} from './refresh.js'
import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump} from './foundry.js'
import {grid} from './forms.js'
import {sweep,point} from './workshop.js'
// Split riding coat. A pair of bias-cut cloth panels, with a bound hem and a slate silk lining.
// Their roots ride the pelvis. The tips catch air and part above the back of the saddle.
export function flaps(root,cloth,edge,braid,s){
 let n=14,m=14,g=grid(n,m,()=>V()),o=mesh(root,g,cloth)
 o.frustumCulled=false;cloth.side=T.DoubleSide
 let hem=sweep(root,edge,18,6),cord=sweep(root,braid,14,5),binding=sweep(root,edge,12,5)
 const P=g.attributes.position
 return (b,r,q)=>{
  let w=q.phase*tau,c=q.t,wave=sin(w-.92+s*.292),yaw=b.steer
  let corners=[],piping=[],lip=[]
  for(let i=0;i<=n;i++){
   let u=i/n,theta=u*2.293,x=sin(theta),z=-cos(theta)
   let upper=r.place(.14*s*x,.117,.11*z-.007)
   let mid=r.place(.196*s*x,.012+.018*sin(u*pi),.147*z-.027)
   let end=b.place(s*(.012+.271*sin(u*1.93))-.055*yaw*(1-u),.586+.119*r.fold+.062*wave+.038*sin(4*c)-.268*u*u+.035*(1-u)*sin(c*6.53-9*u+s),-.482+.535*Math.pow(u,1.42)+.026*cos(w-.12+u*5))
   end.y+=.091*sin(pi*u)*r.fold+.051*fade(.41,0,u)
   end.z-=.05*r.fold
   let center=point(mid,end,.512)
   center.y+=.047
   center.x+=s*.052*sin(pi*u*.89)
   let path=new T.CatmullRomCurve3([upper,mid,center,end],false,'catmullrom',.344)
   for(let j=0;j<=m;j++){
    let t=j/m
    let pt=path.getPoint(t),flute=sin(u*18-1.6*t+.7*sin(w*.7-t))*fade(.03,.63,t)
    pt.x+=s*.009*flute*x
    pt.z+=.013*flute*z
    pt.y+=.013*t*flute
    P.setXYZ(j*(n+1)+i,pt.x,pt.y,pt.z)
    if(j===m)corners.push(pt)
    if(j===m-1)piping.push(pt)
    if(i===0)lip.push(pt)
   }
  }
  P.needsUpdate=true;refresh(g)
  hem.set(corners,.0042);cord.set(piping,.00175);binding.set(lip,.0033)
 }
}
