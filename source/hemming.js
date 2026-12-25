import {T,V,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,fade,bump,thread,oval,bake,rod,drum,box,contact} from './foundry.js'
import {grid} from './forms.js'
import {dyed} from './cloth.js'
import {line,level,drift,fields,margin,cuts,detour,pointAt} from './route.js'
import {flowerPos} from './sward.js'
import {sweep} from './workshop.js'
const z=693.78
const path=(x,v)=>V(line(z)+x,level(z)+.386+.033*sin((x+1)*9)-.77*fade(-4,-13,x)-2.01*fade(-10,-25,x)+.24*sin(v*1.52)**2,z+v*2.35-.054*(x+4))
export function nursery(world,calf){
 const cream=dyed('wool',0xffcc79,.823,.076,.571,.091,.153),wine=dyed('wool',0x771b2a,.896,.013,.686,.043,.081),claret=dyed('wool',0xfffbec,.85,.042,.565,.071,.134)
 claret.vertexColors=true;claret.side=T.DoubleSide
 const parent=group(world)
 let c=[],n=212,b=30
 let g=grid(b,n,(u,v,i,j)=>{
   let d=u*2-1,x=mix(-29,-2.14,v),k=Math.abs(d)
   let edge=k>.892||k>.619&&k<.742
   let col=new T.Color(k>.947?0x67212c:edge?0xf9bd57:k>.835?0xc44023:Math.abs((j%20)-10)+Math.abs(i-15)<6?0xd46732:0x84303b)
   col.multiplyScalar(.724+.265*(j%2));c.push(...col.toArray())
   return path(x,d)
 },false,5,21)
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 mesh(parent,g,claret)
 for(let s of [-1,1]){
  for(let k=0;k<4;k++){
   let chain=Array.from({length:135},(_,i)=>{
    let x=mix(-29,-2.58,i/134)
    return path(x,s*(.971+.04*cos(i*.916+k*pi/2))).add(V(0,.044+.097*sin(i*.916+k*pi/2),0))
   })
   thread(parent,k%2?wine:cream,chain,.078,6)
  }
  for(let j=0;j<52;j++){
    let p=path(-28+j*.473,s*.978)
    thread(parent,j%3?wine:cream,[p,p.clone().add(V(.026,-.355,s*.25)),p.clone().add(V(.226,-.95+.163*sin(j),s*.36)),p.clone().add(V(.327,-1.47+.241*sin(j),s*.26))],.086,5)
  }
 }
 bake(parent)
 let shade=contact(parent,0,.1,0,4.87,2.14,.704)
 calf.root.traverse(o=>{if(o.isMesh)o.castShadow=true})
 return q=>{
  if(!(parent.visible=calf.root.visible=q.s>586))return
  let age=q.finish?q.t-q.finish.at:-1,off=drift(fields.length-1,q.t)
  parent.position.set(off.x,off.y,off.s)
  let joined=q.mask===7
  let t=clamp(age+.09,0,3.8)*(joined?1:.27)
  let dist=t<.48?t*t/.96:t<2.8?t-.24:2.56+(t-2.8)-.5*(t-2.8)**2
  let x=-12.13+2.857*dist
  let foot=path(x,0),wave=fade(.58,2.73,age)*fade(4.29,3.1,age)
  let breath=fade(2.13,3.67,age),a=dist*5.017+.141*sin(q.t*2)
  const {root,b}=calf
  root.scale.setScalar(.787)
  root.position.copy(foot).add(parent.position)
  root.rotation.set(-.101*(1-breath),1.44+.274*breath,.034*sin(a),'YXZ')
  let move=fade(.02,.47,t)*fade(3.83,2.86,t)*(joined?1:.33)
  b.pose(q.t,a,.023,.53*wave+.29*breath)
  for(let f of b.feet){
    f.hip.rotation.x*=1.53*move
    f.leg.position.y*=move
  }
  shade.position.copy(foot).add(V(0,.067,0))
 }
}
export function fray(scene,panels,k){
 const rng=seeded(835733)
 let layers=[]
 for(let i=0;i<cuts.length;i++){
  const gap=cuts[i]
  for(let s of [-1,1]){
   let f=panels[i+(s===1?0:1)],z=s===1?f.end:f.begin
   let g=group(f.root)
   for(let j=0;j<55;j++){
     let x=margin(z)*(j/27-1)
     if(gap.kind==='seam'&&Math.abs(x)<4.03)continue
     let p=flowerPos(x,z)
     let length=rng(.49,3.28),dx=rng(-.79,.79)
     let e=p.clone().add(V(dx,-length,s*rng(.35,1.79)))
     let pts=[p.clone().add(V(.02,-.067,-s*.104)),p.clone().add(V(0,-.116,.132*s)),p.clone().add(V(.13*dx,-.232,.26*s)),e.clone().lerp(p,.3).add(V(.047,-.08,.12*s)),e]
     thread(g,[k.flax,k.red,k.teal,k.wood,k.gilt,k.flax][Math.floor(rng(0,6))],pts,rng(.015,.057),5)
   }
   bake(g);g.traverse(o=>o.castShadow=false);layers.push({g,z})
  }
 }
 const gold=dyed('silk',0xfb9c16,.623,.39,.39,.111,.117)
 gold.emissive.set(0xff7804);gold.emissiveIntensity=.045
 let lineNew=sweep(scene,gold,87,6,1,16,false),strand=sweep(scene,k.red,87,5,1,16,false)
 return (q,m,body,mount)=>{
  for(let {g,z} of layers)g.visible=Math.abs(q.s-z)<70
  if(!(lineNew.o.visible=strand.o.visible=!q.fall&&q.s>1))return
  let pts=[],pts2=[]
  let age=q.finish?q.t-q.finish.at:0
  let t0=fade(.22,2.16,age)
  const guide=body.place(-.388,.215,-.597).applyQuaternion(mount.quaternion).add(mount.position)
  for(let j=0;j<=46;j++){
    let u=j/46,lag=1-fade(0,.232,u),s=guide.z-u*(2.9+u*24.8)
    let r=pointAt(s,q.t)
    let w=-.447+.114*sin(s*.643)+q.x*cos(u*1.46)
    let x=mix(r.x+w,guide.x-.136*sin(9.4*u)-sin(m.yaw)*(guide.z-s),lag)
    let h=r.y+.023+.014*sin(s*4.7)-detour(s,q.mask)*1.879
    let y=mix(h,guide.y-.304*u,lag*(1-t0))
    let pt=V(x,y,s)
    pts.push(pt);pts2.push(pt.clone().add(V(.008*sin(14*u*pi),.009*cos(14*u*pi),0)))
  }
  lineNew.set(pts,u=>.0076*fade(1,.83,u))
  strand.set(pts2,u=>.0051*fade(1,.83,u))
 }
}
