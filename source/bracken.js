import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake,seeded,contact} from './foundry.js'
import {rider} from './rider.js'
import {barrel,crest,train} from './paddock.js'
import {quarter} from './pelt.js'
import {bridle} from './bridle.js'
import {movement} from './gait.js'
import {stable} from './cloth.js'
export function bracken(world){
 let root=group(world)
 let k=stable(),body=barrel(root,k),legs=Array.from({length:4},(_,i)=>quarter(root,k,i)),mane=crest(root,k),tail=train(root,k),face=bridle(root,k)
 let mount=rider(root,k,body.back)
 let feet=legs.map(()=>contact(root,0,.015,0,.46,.66,.85)),shade=contact(root,0,.019,0,1.6,3.12,.34)
 return {root,update(q){
  let b=movement(q);body.animate(b,q);face(b,q)
  for(let i=0;i<4;i++){let h=b.legs[i];legs[i](h,b)
   feet[i].position.set(h.sole.x,.017,h.sole.z);feet[i].material.opacity=.8*Math.exp(-h.sole.y*8)
  }
  shade.material.opacity=.41*Math.exp(-q.air*2)
  mane(b,q);tail(b,q)
  b.rider=mount(b,q)
  return b
 }}
}
