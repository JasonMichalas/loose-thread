import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread,oval,bake,rod,drum,box} from './foundry.js'
import {shape,sweep,point,link} from './workshop.js'
import {grid,tor,weldSeam} from './forms.js'
import {dyed} from './cloth.js'
import {line,level,margin,pond,drift,detour,hurdles,knots,fields,pointAt,locate,cuts,gap,bypass} from './route.js'
import {flowerPos} from './sward.js'
import {dusk} from './dusk.js'
import {scatter} from './heath.js'
function spool(p,k,red=true){
 let base=group(p)
 let wood=shape(base,k.wood,[[-3.14,.11],[-3.028,1.08],[-2.973,1.96],[-2.862,2.117],[-2.653,2.11],[-2.512,1.9],[-2.456,1.13],[-2.375,.851],[2.375,.851],[2.456,1.13],[2.512,1.9],[2.653,2.11],[2.862,2.117],[2.973,1.96],[3.028,1.08],[3.14,.11]],'y',47,2)
 drum(base,red?k.red:k.navy,0,0,0,1.804,4.981,48)
 for(let s of [-1,1]){
  let y=s*2.761
  let a=tor(base,k.copper,0,y,0,2.106,.054,48,7);a.rotation.x=pi/2
  let b=tor(base,k.gilt,0,s*2.982,0,1.771,.039,42,6);b.rotation.x=pi/2
  let d=tor(base,k.gilt,0,s*3.082,0,.867,.082,28,6);d.rotation.x=pi/2
  drum(base,k.axle,0,3.073*s,0,.641,.354)
  for(let i=0;i<12;i++){
   let a=tau*i/12
   drum(base,k.copper,sin(a)*1.47,s*3.006,cos(a)*1.47,.081,.094,8)
  }
 }
 for(let i=0;i<24;i++){
   let y=i*.206-2.37
   let c=tor(base,red?(i%4?k.red:k.scarlet):k.teal,0,y,0,1.836,.131,37,5)
   c.rotation.x=pi/2+.033*sin(i*.655)
 }
 for(let j=0;j<3;j++){
   let knots=Array.from({length:34},(_,i)=>{
    let a=tau*i/33,r=1.98
    return V(sin(a)*r,1.478*cos(a*1.0+j*2.087),cos(a)*r)
   })
   thread(base,red?k.scarlet:k.teal,knots,.064,6)
 }
 bake(base);return base
}
function thimble(scene,k,x,s,height,tilt){
 let root=group(scene,x,-39,s)
 let width=.52*height
 root.scale.setScalar(height)
 root.rotation.z=tilt
 shape(root,k.copper,[[-.015,.38],[.025,.611],[.079,.602],[.111,.56],[.162,.547],[.232,.523],[.73,.463],[.84,.439],[.902,.389],[.942,.302],[.961,.009]],'y',46,3,null,[2,2])
 for(let [y,r,d] of [[.038,.62,.045],[.125,.554,.018],[.236,.528,.021],[.847,.429,.016],[.91,.37,.017]]){
  tor(root,y>.23?k.gilt:k.axle,0,y,0,r,d,46,6).rotation.x=pi/2
 }
 let etch=[]
 for(let j=0;j<7;j++){
  let h=j/6,y=.299+.471*h,r=.518-.061*h
  for(let i=0;i<36;i++){
   let a=tau*(i+.5*(j%2))/36
   let t=V(sin(a)*r,y,cos(a)*r)
   etch.push([t,.029,.026,.008,a,0x8c5035,.946,-.048])
  }
 }
 let holes=scatter(root,new T.SphereGeometry(1,7,5),k.axle,etch)
 bake(root);root.traverse(o=>{o.castShadow=false})
 return root
}
function cog(p,k,x,y,z){
 let frame=group(p,x,y,z),g=tor(frame,k.copper,0,0,0,2.53,.21,51,8)
 tor(frame,k.gilt,0,0,.114,2.414,.082,43,6)
 for(let i=0;i<26;i++){
  let a=tau*i/26
  let tooth=box(frame,k.axle,2.789*sin(a),2.789*cos(a),0,.287,.337,.381)
  tooth.rotation.z=-a
  if(i%2===0){
    rod(frame,k.wood,V(0,0,0),V(sin(a)*2.437,cos(a)*2.437,0),.108,.088,7)
    let rivet=drum(frame,k.gilt,sin(a)*2.568,cos(a)*2.568,.226,.069,.076,8);rivet.rotation.x=pi/2
  }
 }
 let hub=drum(frame,k.gilt,0,0,0,.495,1.142,27);hub.rotation.x=pi/2
 drum(frame,k.axle,0,0,.27,.25,1.0).rotation.x=pi/2
 bake(frame);return frame
}
function arch(scene,k,s,index){
 let center=group(scene,line(s),level(s),s)
 let brace=group(center)
 let cogs=[]
 for(let d of [-1,1]){
   let x=d*12.761
   box(center,k.wood,x,-11.919,0,1.731,57.16,2.439,.16)
   box(center,k.copper,x*.93,-7.228,0,.263,43.722,2.557)
   for(let j=0;j<5;j++){
    box(center,k.axle,x,-12.29+6.39*j,0,2.021,1.134,2.799,.116)
    box(center,k.gilt,x,-12+6.39*j,0,2.168,.147,2.821)
   }
   for(let h of [13,16.392])box(center,k.copper,x,h,0,2.21,.482,2.71,.095)
   let r=cog(center,k,x,8.35,-1.543)
   r.scale.setScalar(1.307)
   cogs.push({r,d})
   let m=cog(center,k,x,2.136,-1.53)
   m.scale.setScalar(.87);cogs.push({r:m,d:-1.64*d})
   rod(center,k.wood,V(x,5.91,0),V(5.641*d,12.656,0),.342,.421,8)
   rod(center,k.gilt,V(x,4.133,0),V(5.641*d,12.656,0),.146,.146,8)
   rod(center,k.axle,V(x,-9.6,0),V(5.641*d,-1.813,0),.611,.372,8)
 }
 box(center,k.wood,0,13.42,0,29.806,1.493,2.22,.173)
 box(center,k.gilt,0,13.847,-1.134,30.064,.16,.201)
 box(center,k.axle,0,12.211,0,28.903,.62,1.72,.083)
 for(let j=0;j<29;j++){
  let x=(j-14)*.839
  let bar=box(brace,k.copper,x,7.396,0,.221,8.448,.323)
  let bead=box(brace,k.gilt,x,3.227,0,.26,.354,.377);bead.rotation.z=.137
  for(let d of [-1,1]){
    let a=V(x+d*.118,3.219,-.12),b=V(x+.33*d,5.16,-.121)
    rod(brace,k.axle,a,b,.023,.032,5)
  }
 }
 box(brace,k.wood,0,3.934,0,25.39,.548,.566,.083)
 box(brace,k.gilt,0,3.944,-.30,25.553,.177,.14)
 bake(center);bake(brace)
 return {center,s,update(q){
  let near=bump(q.s,s-5,s+12,14.4)
  brace.position.y=2.61+1.543*sin(q.t*2.684+index)+3.827*near
  brace.position.z=-.84*sin(q.t*2.684+index-.286)
  for(let c of cogs)c.r.rotation.z=c.d*(q.t*.897+index)
 }}
}
function rigging(scene,k,s,e){
 let root=group(scene)
 let offset=(s-e)*.005
 for(let d of [-1,1]){
  for(let i=0;i<45;i++){
   let w=i/44,side=d*(7.04+6.42*w),theta=pi*w
   let pts=Array.from({length:12},(_,j)=>{
     let u=j/11,z=mix(s,e,u),a=line(z),b=level(z)
     let bed=mix(line(s),line(e),u),h=mix(level(s),level(e),u)
     return V(bed+side+sin(pi*u)*(2.19*sin(w*pi*3.1)+d),h-1.071+4.57*w+sin(u*pi)*(-3.431-4.1*w)+.123*sin(i*1.3+u*pi),z)
   })
   thread(root,i%9===1?k.gilt:i%3===0?k.red:i%5===1?k.teal:k.flax,pts,.044+.014*(i%4),5)
  }
 }
 bake(root);return root
}
function yarnball(p,k,z,d,h){
 let root=group(p,line(z)+32*d,h,z),b=group(root)
 let obj=oval(b,d===1?k.navy:k.red,0,0,0,3.98,3.84,4.216)
 let r=seeded(z)
 for(let i=0;i<57;i++){
   let t=tor(b,i%4===0?k.gilt:d===1?k.teal:k.scarlet,0,0,0,r(3.76,4.197),.11,31,5)
   t.rotation.set(r(-2,2),r(0,pi),r(0,pi))
 }
 bake(b)
 thread(root,d===1?k.teal:k.red,[V(2,-3.3,1),V(3.9,-8,2),V(1.33,-12,-1),V(2,-19,-7),V(-10,-36,-12)],.087,6)
 return {root,z,b}
}
export function flyingMill(world,panels,k){
 k.axle=dyed('metal',0x42353b,.545,.714,.512)
 k.wood=dyed('hide',0x5b302a,.749,.089,.621,.038,.057,[1,5])
 k.red=dyed('wool',0x9d2933,.924,.021,.733,.072,.149,[3.2,2])
 k.scarlet=dyed('silk',0xe14324,.788,.027,.461,.086,.18)
 k.teal=dyed('silk',0x08605e,.788,.027,.461,.093,.173)
 let drums=[]
 for(let [x,z,y,l,a] of [[-45,97,11,2.4,.616],[28,217,9.3,2.927,-.448],[-36,232,3,1.641,.731],[39,311,21,3.241,-.269],[-34,408,21,2.358,.367],[-29,469,9,3.136,-.524],[33,621,13,2.417,.443]]){
  let root=group(world,x,y,z),c=spool(root,k,x<0)
  c.scale.setScalar(l)
  root.rotation.z=a
  let cord=thread(root,x<0?k.plaid:k.teal,[V(0,0,0),V(x>0?-5:6,-4,-1),V(x>0?-10:9,-9,-5),V(x>0?-11:13,-14,-7),V(x>0?-10:8,-26,-13),V(x>0?-15:12,-73,-17)],.117,6)
  root.traverse(o=>o.castShadow=false)
  if(Math.abs(z-198)<36)root.traverse(o=>o.layers.enable(2))
  drums.push({root,c,z,y})
 }
 let steel=[thimble(world,k,57,79,54,-.137),thimble(world,k,-72,189,63,.164),thimble(world,k,132,464,61,-.08),thimble(world,k,-117,752,42,.24)]
 let arches=[326,387,459].map((s,i)=>arch(world,k,s,i))
 let fibres=[[283,326],[326,387],[387,459],[459,516]].map(([a,b])=>[a,b,rigging(world,k,a,b)])
 let balls=[yarnball(world,k,314,-1,31),yarnball(world,k,429,1,16),yarnball(world,k,635,-1,13)]
 return q=>{
  for(let a of arches){
    a.center.visible=Math.abs(q.s-a.s)<242
    if(a.center.visible)a.update(q)
  }
  for(let [a,b,r] of fibres)r.visible=q.s<b+64&&q.s>a-165
  for(let {root,c,z,y} of drums){
    root.visible=Math.abs(q.s-z)<194
    if(!root.visible)continue
    root.position.y=y+1.043*sin(q.t*.615+z)
    c.rotation.y=q.t*.837
  }
  for(let o of steel)o.visible=Math.abs(q.s-o.position.z)<233
  for(let a of balls){
   a.root.visible=Math.abs(q.s-a.z)<188
   if(a.root.visible)a.b.rotation.set(q.t*.21,0,q.t*.36)
  }
 }
}
