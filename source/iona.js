import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake,seeded} from './foundry.js'
import {grid,tor,coin,spun,along} from './forms.js'
import {shape,link,sweep,point} from './workshop.js'
import {faceCast} from './anatomy.js'
import {dyed} from './cloth.js'
// Iona, keeper of the west herd. Local origin is under the jaw. All dimensions in metres.
export function portrait(root,k){
 let skull=group(root),h=group(skull),hair=group(skull),locks=[],brows=[],lids=[],random=seeded(1831)
 let flesh=dyed('skin',0xc38360,.819,.015,.27,.055,.47),flush=dyed('skin',0xb0674e,.89,.006,.34,.044,.52)
 let cheek=dyed('skin',0xc17b59,.884,.01,.37,.056,.46),lips=mat(0x974737,.711),line=mat(0x793d32,.91)
 let brow=dyed('hair',0x563832,.87,0,.41,.026,.13),ash=dyed('hair',0xbab5a8,.76,0,.42,.089,.136)
 let pewter=dyed('hair',0x827974,.85,0,.41,.071,.168),white=dyed('hair',0xe8e5d7,.78,0,.38,.07,.126)
 let shell=dyed('coat',0xf3ddad,.87,.02,.4,.088,.132),green=k.green
 let mask=group(skull,0,.098,-.009)
 mask.rotation.y=pi;mask.scale.set(.98,.951,.968)
 const express=faceCast(mask,k)
 for(let s of [-1,1]){
  // Silver hair lifted from under a waxed jockey cap.
  for(let i=0;i<62;i++){
   let c=random(.981,1.016),z=random(-.081,.068),r=random(.00065,.00261)
   let level=z>.027?.078+random(-.015,.016):.032+random(-.013,.018)
   let a=sweep(hair,[ash,pewter,ash,white][i%4],8,5)
   a.set([V(s*.065,.135,z*.71),V(s*.078,.118,z*.89),V(s*.082*c,level,z-.029),V(s*.061*c,level*.427,z-.072)],u=>r*(1-u*u),u=>r*.79*(1-u),V(0,0,1))
  }
 }
 oval(hair,pewter,0,.099,-.064,.084,.093,.069)
 for(let i=0;i<38;i++){
  let a=(i/37-.5)*pi*.94
  let l=sweep(hair,[ash,pewter,ash,white,pewter][i%5],7,5)
  l.set([V(.073*sin(a),.156,-.051-.046*cos(a)),V(.086*sin(a),.115,-.058-.078*cos(a)),V(.08*sin(a),.046,-.06-.065*cos(a)),V(.028*sin(a),.012,-.111)],.0052,.004)
 }
 // Ivory twill cap with stitched gores, a stitched peak, chin strip and an enamel pin.
 let cap=group(h,0,.133,-.019)
 cap.rotation.x=-.082
 shape(cap,shell,[[-.012,.087,.11],[.008,.096,.116],[.046,.091,.106,-.002],[.077,.074,.086,-.004],[.097,.047,.056,-.009],[.107,.018,.022,-.011],[.108,.002,.003,-.012]],'y',44,4)
 shape(cap,green,[[-.011,.092,.113],[.005,.098,.118],[.011,.096,.117]],'y',42,2)
 let visor=mesh(cap,grid(34,8,(u,v)=>{
   let a=u*2.7-1.35
   return V(.096*sin(a)*(1+.058*v),.009-.021*v-.017*Math.pow(sin(a),2),cos(a)*(.109+.068*v))
 },true),shell)
 shell.side=T.DoubleSide
 for(let i=0;i<8;i++){
   let a=tau*i/8
   thread(cap,k.welt,Array.from({length:10},(_,i)=>{let b=i*pi/18;return V(.096*sin(a)*cos(b),.009+.099*sin(b),.116*cos(a)*cos(b)-.009*sin(b))}),.00091)
 }
 oval(cap,k.brass,0,.108,-.009,.009,.007,.01)
 let pin=tor(cap,k.glint,0,.043,.107,.015,.0021,24);pin.rotation.x=-.258
 rod(cap,k.brass,V(-.012,.029,.112),V(.012,.058,.106),.0019)
 bake(cap);bake(hair);bake(h)
 for(let i=0;i<3;i++)locks.push(sweep(root,[ash,pewter,white][i],24,7))
 let tie=group(root),neck=sweep(root,flesh,9,24),scarf=sweep(root,k.plaid,8,27)
 oval(tie,k.plaid,0,0,0,.019,.016,.019)
 for(let s of [-1,1])oval(tie,ash,.006*s,-.021,-.021,.009,.026,.022).rotation.x=.869
 return (r,b,q)=>{
  skull.position.copy(r.skull);skull.quaternion.copy(r.neck)
  let base=r.place(0,.503,.014),nape=V(0,.045,-.022).applyQuaternion(r.neck).add(r.skull)
  neck.set([base,r.throat,nape],t=>.048+.009*t,t=>.055+.006*t)
  let knot=r.place(0,.457,.011)
  scarf.set([knot,base,r.throat,point(r.throat,nape,.235)],t=>.082+.008*sin(3.43*t)-.021*t,t=>.089+.005*cos(9.2*t)-.016*t)
  let blink=bump(q.t%3.621,2.214,2.241,.063)
  let focus=r.glance+.038*Math.tanh(5*sin(q.t*2.311))
  express(blink,.048+.42*(1+sin(q.t*3.493))+.723*r.fold+1.19*r.shock,focus*.61,.047-.118*r.fold,-.423-.376*b.gather+.62*b.earCue)
  let start=V(0,.027,-.116).applyQuaternion(r.neck).add(r.skull)
  let c=q.phase*tau
  let path=t=>start.clone().add(V(.085*sin(c*.54-t*4.4)*t-.13*t*b.steer+.057*t,-.244*t+.13*r.fold*t-.046*t*sin(c-3*t),-(.429+.024*r.fold)*t-.047*sin(pi*t)))
  for(let i=0;i<3;i++){
   let points=Array.from({length:26},(_,j)=>{
    let a=j/25,u=tau*(2.85*a+i/3),v=.0175-.0084*a
    return path(a).add(V(sin(u)*v,cos(u)*v*.447,cos(u)*v))
   })
   locks[i].set(points,t=>.0156-.007*t)
  }
  tie.position.copy(path(1))
 }
}
