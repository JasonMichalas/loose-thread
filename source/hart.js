import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread,oval,bake,rod,drum,box} from './foundry.js'
import {shape,sweep,point,link} from './workshop.js'
import {grid} from './forms.js'
import {dyed} from './cloth.js'
import {line,level,margin,pond,drift,detour,hurdles,knots,fields,pointAt,locate,cuts,gap,bypass} from './route.js'
import {tuft} from './sward.js'
import {hinge} from './forms.js'
import {frac} from './gait.js'
function limb(root,col,cream,dark,f,s){
 let leg=group(root),shank=group(root),toe=group(root),waist=group(root)
 let upper=shape(waist,col,[[-.081,.04,.04],[.06,.104,.158],[.24,.078,.147],[.77,.061,.092],[1.028,.051,.056],[1.057,.011,.014]],'y',17,2)
 let hoof=shape(toe,dark,[[-.077,.026,.057,.024],[-.059,.04,.066,.029],[.014,.028,.025,0],[.056,.017,.024,-.009]],'y',14)
 shape(leg,col,[[-.09,.033,.036],[.122,.053,.064],[.54,.041,.046],[.931,.028,.031],[1.03,.024,.024]],'y',14,2)
 shape(shank,cream,[[-.069,.026,.03],[.134,.034,.036],[.47,.023,.023],[1.04,.022,.021]],'y',12,2)
 oval(leg,col,0,.982,0,.035,.042,.034)
 bake(leg);bake(shank);bake(toe);bake(waist)
 return (frame,phase,j)=>{
   let lead=s>0
   let a=frac(phase-(lead?.119:0)-(f?.38:0)),g=.148
   let walk=a<g,slide=sat((a-g)/(1-g))
   let stride=walk?.389-5.254*a:-.389*cos(pi*slide)-.264*sin(2*pi*slide)
   let lift=walk?0:.163*sin(pi*slide)+.057*sin(pi*slide*2)
   let tuck=fade(.06,.4,j)*fade(.944,.58,j),u=sin(j*pi)
   let dz=f?mix(-.037,.914,fade(.44,.872,j)):mix(-1.07,-.19,fade(.12,.68,j))
   let x=f?.333:-.375
   let launch=fade(0,.189,j)*fade(1,.824,j)
   let tip=V(s*.114,.076+mix(lift,.37*tuck,launch)+u*1.153,mix(x+stride,dz,launch))
   let pivot=frame(s*.111,.0,x)
   let elbow=frame(s*.108,-.234+.12*tuck,x+(f?-.11:.167)+.134*stride)
   let low=elbow.distanceTo(tip)
   if(low>.785)elbow.lerp(tip,1-.785/low)
   let p=hinge(elbow,tip,.43,.371,V(s*.071,0,f?1:-1))
   link(waist,pivot,elbow);link(leg,elbow,p);link(shank,p,tip)
   toe.position.copy(tip);toe.rotation.x=.675*sin(pi*slide)+.68*tuck
 }
}
export function royal(world,k){
 let root=group(world),body=group(root),nape=group(body),skull=group(nape,0,.49,.204),run=[],rnd=seeded(57219)
 let gold=dyed('silk',0xd17c2b,.716,.154,.62,.148,.239)
 let bark=dyed('wool',0x773118,.853,.065,.609,.133,.178)
 let ivory=dyed('silk',0xf3da9f,.671,.157,.61,.143,.317)
 let antler=dyed('metal',0xe8c283,.699,.39,.324,.09,.121)
 let dark=mat(0x251920,.59),eye=mat(0x1e0e0a,.143)
 shape(body,gold,[[-.622,.01,.025,.049],[-.581,.117,.144,.012],[-.429,.178,.218,.001],[-.277,.174,.198],[-.079,.157,.204,-.02],[.13,.185,.239,-.026],[.313,.168,.251,.021],[.419,.121,.189,.064],[.476,.023,.03,.106]],'z',27,3)
 oval(body,ivory,0,-.071,.029,.15,.167,.379)
 oval(body,ivory,0,.027,-.529,.139,.151,.117)
 let tail=oval(body,bark,0,.128,-.61,.062,.047,.155)
 tail.rotation.x=.674
 nape.position.set(0,.009,.319)
 shape(nape,bark,[[-.163,.098,.106,.022],[-.037,.163,.156,.016],[.149,.148,.131,.078],[.337,.092,.121,.153],[.516,.074,.091,.215],[.582,.016,.018,.242]],'y',17,2)
 shape(skull,gold,[[-.108,.019,.033],[-.071,.101,.136],[.023,.102,.127],[.09,.094,.1,-.027],[.158,.071,.074,-.068],[.267,.046,.039,-.096],[.283,.016,.02,-.096]],'z',17,3)
 oval(skull,dark,0,-.096,.263,.057,.034,.049)
 let ear=[]
 for(let s of [-1,1]){
  oval(skull,eye,.091*s,.017,.079,.023,.026,.029)
  oval(skull,ivory,.111*s,.027,.077,.004,.006,.007)
  let pin=group(skull,.057*s,.041,-.057)
  let leaf=oval(pin,bark,.074*s,.042,-.021,.096,.047,.036)
  leaf.rotation.z=s*.48;ear.push(pin)
  let base=V(s*.069,.079,-.027)
  let beam=[base,V(.132*s,.206,-.075),V(.23*s,.273,-.183),V(.314*s,.413,-.247),V(.418*s,.544,-.271),V(.49*s,.676,-.35)]
  for(let i=1;i<beam.length;i++){
    let x=beam[i-1],y=beam[i]
    rod(skull,antler,x,y,.031-.004*i,i===5?.001:.031-.004*i,8)
    if(i>1){
      let tip=x.clone().add(V(.011*s,.156+.063*sin(i),.212-i*.017))
      let mid=point(x,tip,.47).add(V(s*.054,-.032,0))
      rod(skull,antler,x,mid,.022,.013,8);rod(skull,antler,mid,tip,.013,.0011,7)
    }
  }
  for(let j=0;j<2;j++)thread(body,ivory,[V(.16*s,.03,-.443),V(.168*s,.077,-.291),V(.158*s,.041,-.089),V(.172*s,.076,.056),V(.189*s,.022,.192)].map(v=>v.add(V(0,-j*.027,0))),.0046,4)
  for(let i=0;i<31;i++){
    let z=rnd(-.524,.29),h=rnd(.019,.115)
    let w=.17-.043*fade(.057,.136,h)+.013*sin(z*9.3)
    oval(body,ivory,s*w,h,z,.008,.012,.017)
  }
  for(let f of [true,false])run.push(limb(root,f?gold:bark,ivory,dark,f,s))
 }
 bake(skull);bake(nape);bake(body)
 let comet=Array.from({length:6},(_,i)=>sweep(world,i%2===1?k.flax:k.plaid,17,5,1,1,false))
 let leaves=group(world)
 let N=93
 let confetti=new T.InstancedMesh(new T.OctahedronGeometry(1),k.gilt,N),d=new T.Object3D()
 let colors=Array.from({length:N},(_,i)=>[rnd(-1.4,1.4),rnd(-.56,2.1),rnd(-2.87,.31),rnd(.031,.094)])
 confetti.frustumCulled=false;leaves.add(confetti)
 return q=>{
  let s=q.s,t=q.t,z=s+mix(12,-.9,fade(69,116,s))+mix(0,8.491,fade(122,151,s)),x=2.477+.314*sin(.134*s)+3.114*fade(136,148,s)+.853*fade(98,66,s)
  let scale=fade(60,79,s)*fade(151,139,s)
  let r=pointAt(z,t)
  root.visible=leaves.visible=scale>.002
  for(let c of comet)c.o.visible=root.visible
  if(!root.visible)return
  let j=fade(94.4,109.8,z),lift=sin(j*pi),leap=fade(134,148,s)
  let h=tuft(r.z,x)+r.base.y
  let phase=s/5.375+.333,a=phase*tau
  root.position.set(r.x+x,h+leap*2.39,z)
  root.scale.setScalar(1.13*scale)
  root.rotation.y=Math.atan((line(z+2)-line(z-2))*.25)+.133*fade(136,147,s)
  body.position.set(0,.926+.062*cos(a)-.038*lift+lift*1.153,0)
  body.rotation.x=.05*sin(a)-.319*sin(tau*j)+.038
  let transform=(x,y,z)=>V(x,y,z).applyQuaternion(body.quaternion).add(body.position)
  nape.rotation.x=.438+.088*sin(a+.64)+.239*lift;skull.rotation.x=-.19+.106*sin(a-.73)-.239*lift
  skull.rotation.y=-.419*bump(s,116,124,5)+.086*cos(4.3*t)
  for(let i=0;i<ear.length;i++)ear[i].rotation.y=.323*sin(7*t+i)
  for(let f of run)f(transform,phase,j)
  for(let i=0;i<comet.length;i++){
   let c=comet[i],start=body.localToWorld(V(0,.153,-.599))
   let path=Array.from({length:9},(_,j)=>{
    let a=j/8
    return start.clone().add(V(.359*a*sin(a*8-t*5+i)+a*.43,a*(sin(a*6.79-t*6+i*.816)*.282+.22*i-.545),-a*(1.843+.163*i)))
   })
   c.set(path,u=>.014*scale*(1-u*u),.005)
  }
  let emission=1-scale
  leaves.visible=emission>.006
  if(leaves.visible){
   for(let i=0;i<N;i++){
    let [x,y,z,w]=colors[i]
    d.position.copy(root.position).add(V(x*emission,.977+y*emission,z*emission))
    d.rotation.set(i-t*9,i*.7+t*16,i*.52)
    d.scale.set(w*.47,w,w*.28).multiplyScalar(Math.sqrt(emission*scale)*2)
    d.updateMatrix();confetti.setMatrixAt(i,d.matrix)
   }
   confetti.instanceMatrix.needsUpdate=true
  }
 }
}
