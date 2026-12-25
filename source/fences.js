import {refresh} from './refresh.js'
import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread,oval,bake,rod,drum,box} from './foundry.js'
import {shape,sweep,point,link} from './workshop.js'
import {grid,tor,weldSeam} from './forms.js'
import {dyed} from './cloth.js'
import {line,level,margin,pond,drift,detour,hurdles,knots,fields,pointAt,locate,cuts,gap,bypass,hedge} from './route.js'
import {flowerPos,tuft} from './sward.js'
import {scatter} from './heath.js'
export function stones(p,k,rng,list,weight=1){
 let g=new T.DodecahedronGeometry(1,1)
 let pos=g.attributes.position
 for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   let r=.839+.288*noise(x*5+y,z*5)
   let shape=(v)=>Math.sign(v)*Math.pow(Math.abs(v),.671)*r
   pos.setXYZ(i,shape(x),shape(y),shape(z))
 }
 refresh(g)
 let o=scatter(p,g,k.stone,list,true)
 return o
}
function lintel(p,s,k,r){
 let rows=[]
 let root=group(p,line(s),level(s),s)
 let glow=[]
 for(let i=0;i<4;i++){
   for(let x=-5.4;x<5.43;){
    let h=r(.123,.193),w=i<3?r(.161,.417):r(.098,.187)
    let y=i*.187+.04+.61*fade(2.42,5.19,Math.abs(x))+r(-.033,.02)
    let q=r(.666,1.411)
    let pt=V(x+w,y,r(-.064,.079))
    rows.push([pt,w+.043,h,.267,r(-.251,.26),r()<.65?0x847267:0x5f5e54,q,r(-.088,.08),r(-.193,.183)])
    if(i===3&&r()<.54){
      glow.push([V(x+w,y+h*.916,-.054),w+.071,.056,.197,r(-.2,.25),0x6a8731,r(.82,1.38)])
    }
    x+=1.937*w
   }
 }
 stones(root,k,r,rows)
 stones(root,k,r,glow)
 for(let d of [-1,1]){
  let x=d*5.313
  if(d<0)continue
  box(root,k.oak,x,.987,0,.24,2.38,.22,.035)
  for(let i of [1.73,1.915])box(root,k.copper,x,i,0,.251,.075,.237,.013)
  oval(root,k.gilt,x,2.243,0,.138,.216,.139)
 }
 return root
}
function hedgeJump(p,s,k,r){
 let root=group(p,line(s),level(s),s)
 let sprouts=[]
 for(let d of [-1,1]){
  for(let j=0;j<2;j++)box(root,k.oak,0,.27+j*.244,d*.209,10.36,.108,.103,.015)
  for(let j=0;j<7;j++){
    let x=j*1.654-4.95
    box(root,k.oak,x,.374,d*.263,.122,.922,.114,.015)
    box(root,k.flax,x,.719,d*.263,.133,.066,.132,.011)
  }
 }
 for(let i=0;i<275;i++){
  let x=r(-5.71,5.71),z=r(-.141,.135),y=r(.662,.829)+.49*fade(2.91,5,Math.abs(x))
  let v=V(x+r(-.231,.208),y,z+r(-.21,.19))
  rod(root,k.bark,V(x,-.082,z),v,.021,.009,5)
  for(let d of [-1,1]){
   let a=v.clone().add(V(d*.097,r(-.146,.035),r(-.118,.113)))
   sprouts.push([a,.066,.129,.072,r(-1.3,1.3),r()<.29?0xd2802f:0x6d5929,r(.55,1.39),d*.455,r(-.972,.926)])
  }
 }
 scatter(root,new T.IcosahedronGeometry(1),k.leaf,sprouts,true)
 bake(root)
 return root
}
function eye(p,k){
 let root=group(p)
 // The needle is forged from an oval solid section. Its lower edge forms the takeoff hem.
 let rim=new T.CatmullRomCurve3([V(0,-.65,0),V(-1.87,-.267,0),V(-2.772,1.95,0),V(-2.416,4.265,0),V(-1.134,6.525,0),V(0,7.11,0),V(1.134,6.525,0),V(2.416,4.265,0),V(2.772,1.95,0),V(1.87,-.267,0)],true)
 let tube=mesh(root,new T.TubeGeometry(rim,113,.405,22,true),k.nickel)
 for(let d of [-1,1]){
   let ridge=mesh(root,new T.TubeGeometry(rim,121,.064,8,true),k.gilt)
   ridge.position.z=.403*d
   for(let j=0;j<17;j++){
    let v=rim.getPoint((j+.449)/17)
    oval(root,k.copper,v.x,v.y,d*.451,.052,.054,.03)
   }
 }
 shape(root,k.nickel,[[-36,.02,.02],[-31,.277,.262],[-21,.466,.391],[-6,.636,.504],[-3,.771,.584],[-1.42,.911,.597],[-.32,1.024,.382],[-.16,.452,.321]],'y',34,3)
 for(let [j,col] of [k.plaid,k.gilt,k.navy,k.copper,k.plaid].entries()){
   let r=tor(root,col,0,-1.44-j*.25,0,.897-j*.036,.163,64,10)
   r.rotation.x=1.58;r.scale.y=.74
 }
 for(let h of [-1,1]){
    let pts=[V(33*h,14,-16),V(14*h,19,-9),V(5*h,12,-2),V(h*1.03,5.27,-.78),V(h*.661,5.42,.94),V(6*h,8,7.125),V(17*h,11,14),V(31*h,12,22)]
    thread(root,k.plaid,pts,.171,9)
    thread(root,k.flax,pts.map(v=>v.clone().add(V(.051,.114,.113))),.038,6)
 }
 bake(root);return root
}
function shuttle(world,k){
 let root=group(world)
 let spindle=group(root,0,-.02,0)
 let w=shape(spindle,k.oak,[[-11.371,.016,.143],[-10.768,.277,.492],[-8.607,.567,.691],[-5,.67,.71],[5,.67,.71],[8.607,.567,.691],[10.768,.277,.492],[11.371,.016,.143]],'y',22,4)
 spindle.rotation.z=pi/2
 let b=shape(spindle,k.gilt,[[-8.51,.576,.702],[-8.16,.651,.781],[-7.93,.571,.697]],'y',24)
 for(let j of [-7.717,7.717,-9.6,9.6]){
  let e=tor(spindle,k.copper,0,j,0,Math.abs(j)>9?.481:.681,.071,27,6);e.rotation.x=pi/2
 }
 for(let j=0;j<53;j++){
  let e=tor(spindle,j%9===1?k.gilt:j%3===0?k.flax:k.plaid,0,j*.209-5.45,0,.702,.148,18,6);e.rotation.x=pi/2
 }
 bake(spindle)
 for(let d of [-1,1]){
  let cord=thread(root,k.flax,[V(d*8,.42,0),V(d*12,.377,.13),V(27*d,1.77,.46),V(d*39,2.85,.442)],.141,7)
 }
 return {root,spin(t){spindle.rotation.x=.417*sin(t)}}
}
export function gantry(world,panels,k){
 let m=group(world,line(678),level(678),678)
 for(let s of [-1,1]){
   let x=s*4.09
   let st=shape(m,k.oak,[[-2,.247],[.3,.235],[.8,.164],[1,.196],[1.381,.161],[3.391,.14],[4.776,.143],[5.16,.194],[5.44,.085],[5.576,.032]],'y',19)
   st.position.x=x
   for(let h of [1.09,1.37,4.69,5.138])drum(m,k.gilt,x,h,0,.223,.107,16)
   oval(m,k.gilt,x,5.563,0,.132,.246,.132)
   let t=box(m,k.plaid,x,3.257,0,.627,2.039,.042)
   for(let i=0;i<5;i++){
    let d=box(m,k.flax,x,2.56+i*.272,-.021,.151,.151,.03);d.rotation.z=.782
   }
 }
 let curve=[V(-4.3,5.028,0),V(-2,4.61,.12),V(0,4.49,.12),V(2,4.61,-.04),V(4.3,5.028,0)]
 thread(m,k.gilt,curve,.052,6)
 for(let i=0;i<21;i++){
  let x=i*.399-3.99,y=4.46+x*x*.035
  let post=box(m,i%2===0?k.navy:k.plaid,x,y-.288,0,.356,.568,.037,.014)
  post.rotation.z=x*.087
  let d=box(m,k.flax,x,y-.278,-.029,.138,.138,.023);d.rotation.z=.786
 }
 bake(m);return m
}
export function hurdles3D(world,panels){
 let k={gilt:dyed('metal',0xebbf75,.492,.629,.231,.094,.069),nickel:dyed('metal',0xcfbfa5,.43,.558,.181,.14,.037),copper:dyed('metal',0xcb662f,.691,.526,.47,.057,.086),bark:dyed('hide',0x56352e,.91,.022,.714),oak:dyed('hide',0x683824,.718,.061,.656),stone:dyed('hide',0xffece6,.984,.003,1.114),plaid:dyed('wool',0xb73136,.823,.029,.681),flax:dyed('wool',0xffdf89,.843,.043,.6,.073,.172),navy:dyed('wool',0x193232,.891,.016,.691),leaf:new T.MeshLambertMaterial({color:0xffffff})}
 let r=seeded(9128)
 let fence=lintel(panels[locate(102)].root,102,k,r)
 let thorn=hedgeJump(panels[locate(508)].root,508,k,r)
 let needle=eye(world,k),float=shuttle(world,k),finish=gantry(world,panels,k)
 let brush=hedge.map(([s,d])=>{
   let root=group(panels[locate(s)].root)
   root.position.copy(flowerPos(d*3.407,s))
   let bush=[]
   for(let i=0;i<77;i++){
    let x=r(-.881,.881),z=r(-1.18,1.18),h=.14+.652*Math.max(0,1-x*x-.648*z*z)
    let pt=V(x,h*r(.617,1.07),z)
    rod(root,k.bark,V(x*.629,-.39,z*.71),pt,.031,.011,4)
    bush.push([pt,.228,r(.179,.342),.23,r(-1.54,1.56),r()<.3?0xb6583a:0x546424,r(.531,1.22),x*.439,-x*.826])
   }
   bake(root);scatter(root,new T.IcosahedronGeometry(1,0),k.leaf,bush,true)
   return {root,s,d}
 })
 let root=group(world)
 return {k,update(q){
  for(let b of brush){
   b.root.visible=Math.abs(b.s-q.s)<89
   b.root.rotation.x=.416*q.jar*bump(q.s-b.s,.23,4,2)
  }
  let m=pointAt(646,q.t)
  needle.position.set(m.x,m.y,646);needle.visible=q.s>362
  let h=pointAt(361,q.t)
  float.root.position.set(h.x+1.31*sin(.947*q.t),h.y-1.397,361.05)
  float.spin(q.t);float.root.visible=Math.abs(361-q.s)<149
  let p=drift(locate(678),q.t)
  finish.position.set(line(678)+p.x,level(678)+p.y,678+p.s)
  finish.visible=q.s>509
 }}
}
