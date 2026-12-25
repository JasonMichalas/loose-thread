import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread,oval,bake,rod,drum,box,contact} from './foundry.js'
import {shape,sweep,point,link} from './workshop.js'
import {furBatch} from './farfield.js'
import {grid,tor,weldSeam} from './forms.js'
import {mammothDyes,skull,fibre} from './matriarch.js'
import {line,level,margin,pond,drift,detour,hurdles,knots,fields} from './route.js'
function caparison(body,k,far,rng){
 const n=far?24:51
 let colors=[]
 let top=grid(n,far?7:28,(u,v)=>{
   let a=(u-.5)*3.76,z=(v-.5)*2.67+.055*sin(a*7)
   let r=Math.sqrt(1-(z/2.26)**2)
   let dx=1.054*r*sin(a),h=1.157*r*cos(a)
   let p=V(dx,h,z-.17)
   let q=Math.min(u,v,1-u,1-v)
   let c=q<.045?0xad6a34:q<.083?0x453031:q<.126?0xbd803e:q<.17?0x511f2d:0x735349
   colors.push(...new T.Color(c).toArray())
   return p
 },true,5,4)
 let m=k.linen.clone();m.vertexColors=true;m.color.set(0xffffff);m.side=T.DoubleSide
 top.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh(body,top,m)
 let fringe=[]
 for(let side of [-1,1]){
  let s=side
  for(let f of [-1.23,1.03]){
   let pts=Array.from({length:13},(_,i)=>{
    let a=i*2.85/12
    return V(s*.986*sin(a),1.127*cos(a),f+sin(a)*.11)
   })
   thread(body,k.strap,pts,.063,6);thread(body,k.gild,pts.map(v=>v.clone().add(V(.021*s,0,.063))),.014,5)
  }
  for(let i=0;i<(far?12:37);i++){
   let z=rng(-1.252,1.27),w=1.012*Math.sqrt(1-(z/2.26)**2)
   fringe.push([V(w*s,-.257,z-.17),rng(.037,.081),rng(.15,.43),s*.26,rng()>.57?0xbc4d23:0xbd843d,rng(.69,1.29),.052,-s*.104])
  }
 }
 fibre(body,0,fringe,far)
}
function bulk(parent,kind,far){
 let k=mammothDyes(kind),calf=kind===3,rng=seeded(8353+kind)
 let pivot=group(parent),body=group(pivot),head=skull(pivot,k,kind,far)
 // The high shoulders slope down toward the narrow, shaggy hindquarters.
 shape(body,k.hide,[
 [-1.931,.017,.19,-.172],[-1.85,.424,.514,-.146],[-1.554,.758,.867,-.061],[-1.18,.907,.951,-.031],[-.877,.936,.976,-.038],[-.336,1.018,1.037,-.029],[.341,1.012,1.072,.013],[.683,.946,1.057,.042],[1.028,.867,.991,.119],[1.287,.716,.888,.081],[1.424,.54,.661,.048],[1.465,.139,.31,.073]],'z',far?19:31,far?1:3,null,[2,3])
 let skirt=[]
 for(let s of [-1,1]){
  oval(body,k.throat,s*.374,-.021,1.113,.428,.765,.467)
  for(let i=0;i<(far?58:414);i++){
   let z=rng(-1.777,1.323),h=rng(-.737,.36),w=.981*Math.sqrt(Math.max(.037,1-(h/.947)**2))*Math.sqrt(Math.max(.131,1-(z/2.152)**2))
   let color=rng()<.43?k.dark:k.chestnut
   skirt.push([V(s*w,h,z),rng(.034,.083),rng(.193,.642),rng(1,2.38)*s,color,rng(.469,1.18),.218,-.122*s])
  }
 }
 fibre(body,kind,skirt,far)
 if(!calf)caparison(body,k,far,rng)
 let feet=[]
 for(let z of [-1,1])for(let s of [-1,1]){
  let hip=group(pivot,.57*s,-.29,z*1.07-.122),leg=group(hip)
  shape(leg,k.throat,[[-1.817,.186,.211],[-1.792,.25,.264],[-1.652,.27,.273],[-1.431,.246,.264],[-1.244,.228,.259],[-.82,.256,.269],[-.532,.34,.337],[-.26,.396,.527],[.132,.327,.447],[.391,.181,.319],[.485,.003,.003]],'y',far?10:21,far?1:2)
  shape(leg,k.skin,[[-1.83,.19,.216,.038],[-1.812,.274,.287,.057],[-1.753,.289,.292,.052],[-1.656,.261,.271,.027]],'y',far?11:21,1)
  if(!far)for(let i=-1;i<2;i++)oval(leg,k.skin,i*.112,-1.757,.317-i*i*.021,.062,.047,.03)
  bake(leg);feet.push({hip,leg,z,s})
 }
 let tail=sweep(pivot,k.throat,9,5)
 tail.o.frustumCulled=true;tail.o.geometry.boundingSphere=new T.Sphere(V(0,-.55,-1.92),1.22)
 head.nose.frustumCulled=true;head.nose.geometry.boundingSphere=new T.Sphere(V(0,-.53,.85),2.22)
 let skirtHair=group(pivot)
 bake(body)
 if(far){
   const skip=new Set([head.bell,...head.ears,head.tip,head.nose])
   furBatch(head.head,'h'+kind,skip)
   furBatch(body,'b'+kind,skip)
   for(let i=0;i<2;i++)furBatch(head.ears[i],'e'+kind+':'+i,skip)
   for(let f of feet)furBatch(f.leg,'l'+kind,skip)
   furBatch(head.bell,'j'+kind, new Set())
 }
 function pose(t,a,hello=0,baby=0){
  pivot.position.set(0,2.108+.028*cos(2*a),0)
  pivot.rotation.z=.023*sin(a)
  body.rotation.x=.021*sin(2*a)
  let neck=head.head
  neck.position.set(.069*sin(a+.37),(far?.303:.495)+.068*sin(2*a-.316)+.148*hello+.22*baby,1.435+.061*cos(a))
  neck.rotation.set((far?.077:-.033)+.083*sin(2*a+.137)-.309*hello-.161*baby,.079*sin(a-.53),.041*sin(a+.3),'YXZ')
  if(calf)neck.scale.setScalar(1.13)
  head.move(t,a,baby)
  for(let f of feet){
   let phase=a+(f.s>0?pi:0)+(f.z<0?1.67:0)
   f.hip.rotation.x=.187*cos(phase)
   f.leg.position.y=.125*Math.max(0,sin(phase))**2-.025*cos(2*a)-.023*f.s*sin(a)
  }
  tail.set([V(0,.224,-1.746),V(.14*sin(a),-.154,-1.963),V(.27*sin(a-.1),-.748,-2.059),V(.43*sin(a-1),-1.304,-2.081)],u=>.058-.025*u+.054*bump(u,.876,.94,.13))
 }
 parent.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=!far}})
 return {pose,feet,head,pivot}
}
export function march(world,sky){
 let troupe=[]
 function add(x,z,size,angle,kind,far,site,tag,phase){
   let root=group(world,x,-38,z)
   root.scale.setScalar(size);root.rotation.y=angle
   let b=bulk(root,kind,far)
   if(!site)root.position.y=-38+.084*size
   let shadow=contact(world,x,-37.945,z,size*3.67,size*5.96,.681)
   shadow.rotation.order='YXZ';shadow.rotation.y=angle
   let a={root,x,z,size,angle,kind,site,tag,b,shadow,phase}
   troupe.push(a);return a
 }
 const front=add(-59.2,21.5,14.407,pi*.49,0,false,null,'rising',1.913)
 const friend=add(49.7,140,12.41,-1.691,1,false,null,'mist',2.92)
 const pass=add(-56.21,263,12.79,1.484,2,false,null,'ford',1.286)
 const guard=add(59.5,394,13.44,-1.519,0,false,null,'hill',.095)
 const train=add(-55.44,535,13.62,1.748,1,false,null,'bell',-1.619)
 const dam=add(49,672,12.48,-1.514,2,false,null,'dam',-.97)
 const calf=add(-11.69,691,3.346,1.77,3,false,null,'calf',.36)
 let land=[]
 for(let f of fields){
  let L=f.end-f.begin,n=Math.max(1,Math.round(L/39))
  for(let j=0;j<n;j++){
   let s=mix(f.begin,f.end,(j+.51)/n)
   let trial=troupe.slice(0,6).sort((a,b)=>Math.abs(a.z-s)-Math.abs(b.z-s))[0]
   let z=trial.x>0?-1:1
   let sz=(level(s)+38)/3.53
   let m=add(line(s)+2.23*z,s,sz,z*1.562,(f.i+j+1)%3,true,f,'field',f.i*2.351)
   m.root.scale.x*=Math.min(1.48,Math.max(.911,L/(2.94*n*sz)))
   m.b.head.head.scale.x/=m.root.scale.x/sz
   land.push(m)
  }
 }
 const rand=seeded(2123)
 for(let i=0;i<17;i++){
  let s=i%2?1:-1
  add(s*rand(74,157),-12+i*48+rand(-21,21),rand(7.7,13.74),-s*rand(.714,1.76),i%3,true,null,'far',rand(0,tau))
 }
 let worldFeet=V()
 function update(q){
   let slot=0
   for(let a of troupe){
    let {root,z,x,size,angle,kind,b,site,tag,phase,shadow}=a
    let dist=z-q.s
    let show=dist>-80&&dist<232
    if(tag==='far')show=dist>-113&&dist<193
    root.visible=shadow.visible=show
    if(!show)continue
    let c=phase+q.t*(site?.592+site.i*.009:.589+kind*.041),wake=0,baby=0
    if(site){
     let p=drift(site.i,q.t)
     root.position.set(x+p.x,-38+p.y,z+p.s)
    }else if(tag==='calf'){
     continue
    }else{
      let passing=tag==='far'?12:1.04
      root.position.x=x+passing*sin(.097*q.t+phase)
      root.position.z=z+passing*1.23*sin(.107*q.t+phase)
      if(tag==='rising')wake=-.8+1.83*fade(.041,2.139,q.t)*fade(6.32,3.07,q.t)
      else wake=.683*bump(dist,-3,27,21)
    }
    b.pose(q.t,c,wake,baby)
    shadow.position.x=root.position.x;shadow.position.z=root.position.z
    if(slot<=6&&Math.abs(dist)<87&&tag!=='far'&&tag!=='calf'){
     for(let i of [1,2]){
      let h=b.feet[i],phase=c+(h.s>0?pi:0)+(h.z<0?1.67:0)
      h.leg.localToWorld(worldFeet.set(0,-1.818,0))
      sky.wakes[slot++].set(worldFeet.x,worldFeet.z,((phase+pi)%tau+tau)%tau,.86-.62*Math.max(0,sin(phase)))
     }
    }
   }
   for(;slot<8;slot++)sky.wakes[slot].set(5000,5000,0,0)
 }
 return {troupe,update,front,land,calf}
}
