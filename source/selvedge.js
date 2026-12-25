import {refresh} from './refresh.js'
import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread,oval,bake,rod,drum,box} from './foundry.js'
import {shape,sweep,point,link} from './workshop.js'
import {grid} from './forms.js'
import {dyed} from './cloth.js'
// One plane unpicks the horse from the cap to the sole. The knots then rewind in reverse order.
export function unpick(world,renderer,horse){
 let clip=new T.Plane(V(0,-1,0),2200)
 renderer.localClippingEnabled=true
 horse.root.traverse(o=>{if(o.isMesh){o.material.clippingPlanes=[clip];o.material.clipShadows=true}})
 let cloud=group(world)
 let N=163,n=11,p=[],seed=seeded(633)
 let tones=[0x3c1815,0x793624,0xb2542c,0x411d16,0x502e20,0xd99051,0x122e1c,0x1e654b,0x92251b,0xf5c679,0x872c23,0xffddb5]
 let colors=[],uv=[],ix=[],entries=[]
 for(let i=0;i<N;i++){
  let h=seed(.081,2.644)
  let c=new T.Color(tones[Math.floor(h>1.653?seed(6,12):seed(0,7))])
  let start=V(seed(-.343,.341),h,seed(-1.04,1.18)*(h<1.6?1:.4))
  entries.push({start,r:seed(.025,.083),a:seed(0,tau),speed:seed(3.21,6.52),delay:seed(-.056,.032)})
  for(let j=0;j<=n;j++){
    let k=p.length/3
    for(let d of [0,1]){p.push(0,0,0);uv.push(d,j/n);colors.push(c.r,c.g,c.b)}
    if(j)ix.push(k-2,k-1,k,k,k-1,k+1)
  }
 }
 let g=new T.BufferGeometry()
 for(let [s,d,f] of [['position',p,3],['uv',uv,2],['color',colors,3]])g.setAttribute(s,new T.Float32BufferAttribute(d,f))
 g.setIndex(ix)
 let wool=dyed('silk',0xffffff,.754,.115,.294,.147,.13)
 wool.side=T.DoubleSide;wool.vertexColors=true
 let o=mesh(cloud,g,wool,0,0,0,false);o.frustumCulled=false
 let attr=g.attributes.position
 return (q,m)=>{
  let fall=q.fall
  cloud.visible=!!fall
  horse.root.visible=true;clip.constant=2200
  if(!fall)return
  let t=q.t-fall.at,b=fall.rewound,w=b?1.53-t:t
  let y=fade(.022,.415,w),busy=fade(0,.091,w)*(1-fade(.575,.904,w))
  clip.constant=m.y+q.air+mix(2.824,-.33,y)
  horse.root.visible=y<.999
  cloud.position.set(m.x,m.y+q.air,q.s)
  cloud.rotation.y=m.yaw
  for(let i=0,index=0;i<N;i++){
    let {start,r,a,speed,delay}=entries[i]
    for(let j=0;j<=n;j++,index+=2){
     let u=j/n,l=sat((w-(2.74-start.y)*.129-delay-.083*u)*2.527)
     let angle=a+1.394*l+1.047*u+.526*sin(8*u+i+6*w)
     let radius=l*(.191+speed*.491)
     let width=r*(1-.82*u)*busy*fade(0,.056,l)
     let x=start.x+cos(angle)*radius-.331*w
     let h=start.y+(.357+.106*speed)*sin(l*pi)-2.336*l*l+.166*l*sin(u*6+i)
     let z=start.z+sin(angle)*radius*.681+u*l*.573
     let b=.386*angle+u*6,dx=width*cos(b),dy=width*sin(b)
     attr.setXYZ(index,x-dx,h-dy,z);attr.setXYZ(index+1,x+dx,h+dy,z)
    }
  }
  attr.needsUpdate=true;refresh(g)
 }
}

