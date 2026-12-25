import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake,seeded} from './foundry.js'
import {grid,tor,coin,spun,along} from './forms.js'
import {shape,link,sweep,point} from './workshop.js'
import {dyed} from './cloth.js'
// Quilt draped over the ribs. Material edges and quilting bends are modelled on the same ruled patch.
export function saddler(back,k){
 const green=dyed('wool',0x133d38,.89,.02,.56,.05,.06)
 const red=dyed('coat',0xa82323,.954,.03,.68,.054,.21,[2,2])
 const brown=k.bridle,gold=k.brass
 const quilt=group(back)
 function pad(u,v,zoff=0){
  let alpha=mix(-1.861,1.861,u),z=mix(-.531,.375,v)
  z+=.115*fade(.33,.56,-z)*fade(1.34,1.88,Math.abs(alpha))-.047*fade(.14,.37,z)*fade(1.365,1.85,Math.abs(alpha))
  let a=.298+.041*sin(pi*v)+zoff+.0029*sin(alpha*20+t(v)*18)*cos(alpha*20-t(v)*18)
  let height=.391+zoff+.082*fade(.024,.382,z)+.041*fade(-.253,-.523,z)
  function t(x){return x*1.536}
  return V(sin(alpha)*a,cos(alpha)*height-.016,z)
 }
 let blanket=mesh(quilt,grid(74,49,(u,v)=>pad(u,v),true,1.5,1.2),red)
 blanket.material.side=T.DoubleSide
 for(let side of [-1,1]){
  const ns=(r=1)=>side<0?.5-.5*r:.5+.5*r
  function trail(a,b,m,r=.004,n=18){let v=[];for(let j=0;j<=n;j++)v.push(a(j/n));thread(quilt,m,v,r,b)}
  for(let offset of [1,.963,.926])trail(t=>pad(ns(offset),t,.002),6,offset===.963?k.glint:k.bridle,offset===1?.01:.004)
  for(let start of [0,.028,.056,.944,.972,1])trail(x=>pad(ns(x),start,.004),6,start===.972||start===.028?k.flax:k.bridle,start===0||start===1?.009:.004)
  for(let i=0;i<13;i++){
   let x1=.122+i*.061,t=pad(ns(.883),x1,.005)
   let a=box(quilt,k.flax,t.x,t.y,t.z,.005,.021,.021);a.rotation.x=.785
  }
  for(let i=0;i<8;i++){
   let j=i*.097+.144,pt=pad(ns(j),.022,.0)
   let mid=pt.clone().add(V(.003*side,-.053,-.027)),low=pt.clone().add(V(.002*side,-.126,-.063))
   rod(quilt,k.plaid,pt,mid,.007,.006,7);rod(quilt,k.plaid,mid,low,.006,.014,7)
   oval(quilt,k.brass,mid.x,mid.y,mid.z,.009,.009,.01)
  }
  // Saddle flap, billet straps and girth, moulded to the torso.
  let panel=mesh(quilt,grid(26,22,(u,v)=>{
   let a=mix(.245,1.546,u),z=mix(-.342,.358,v)
   z+=.09*u*u+.058*cos(v*pi*2)*sin(u*pi)
   return V(side*sin(a)*(.346-.032*Math.abs(v-.54)),.431*cos(a)+.002,z)
  },false,1,1),k.saddle);k.saddle.side=T.DoubleSide
  let welt=sweep(quilt,k.bridle,19,7)
  welt.set([V(.164*side,.426,-.325),V(.3*side,.263,-.207),V(.348*side,.05,-.101),V(.344*side,.03,.221),V(.29*side,.241,.287),V(.222*side,.373,.296)],.013)
  let girth=sweep(quilt,k.bridle,20,8)
  girth.set([V(.307*side,.228,.151),V(.339*side,-.084,.15),V(.251*side,-.31,.148),V(.105*side,-.407,.145),V(0,-.441,.144)],.048,.013,V(0,0,1))
  for(let j=0;j<2;j++){
   let buckle=group(quilt,.348*side,.132,.109+j*.065)
   for(let e of [-1,1]){box(buckle,gold,0,.034*e,0,.01,.009,.049);box(buckle,gold,0,0,.02*e,.01,.079,.009)}
   rod(buckle,gold,V(.008*side,-.038,0),V(.008*side,.011,0),.003)
   bake(buckle)
  }
  // Folded saddle bag with its own gusset, bindings, studs and lever lock.
  const bag=group(quilt,side*.319,.157,-.333);bag.rotation.x=-.135;bag.rotation.z=-side*.271
  box(bag,brown,0,0,0,.086,.237,.244,.034)
  box(bag,k.saddle,.028*side,.043,0,.069,.17,.247,.027)
  thread(bag,k.welt,[V(side*.058,.105,-.106),V(side*.062,.008,-.099),V(side*.062,-.017,0),V(side*.062,.008,.099),V(side*.058,.105,.106)],.0037,5)
  for(let j of [-1,1]){
   box(bag,brown,.065*side,.012,.062*j,.008,.214,.021,.003)
   box(bag,gold,.071*side,-.026,.062*j,.01,.042,.034,.003)
   oval(bag,k.hole,.076*side,-.026,.062*j,.004,.014,.011)
   oval(bag,k.glint,.072*side,.072,.062*j,.006,.005,.005)
  }
  bake(bag)
 }
 // Seat, raised cantle and low pommel.
 shape(quilt,brown,[[-.399,.047,.021,.464],[-.348,.2,.047,.478],[-.275,.212,.049,.448],[-.159,.163,.031,.416],[-.036,.133,.036,.421],[.086,.1,.041,.44],[.157,.112,.049,.481],[.238,.057,.032,.477],[.274,.002,.001,.476]],'z',28)
 let c=group(quilt,0,.468,-.418);c.rotation.x=-pi*.026
 let roll=drum(c,green,0,0,0,.084,.646,36);roll.rotation.z=pi/2
 for(let s of [-1,1]){
  for(let x of [.219,.297]){let band=drum(c,x<.24?brown:k.flax,s*x,0,0,.089,x<.24?.034:.009,32);band.rotation.z=pi/2}
  let cord=new T.CatmullRomCurve3(Array.from({length:60},(_,i)=>{let r=.074*(1-i/61),u=i*.36;return V(.326*s,r*sin(u),r*cos(u))}))
  mesh(c,new T.TubeGeometry(cord,58,.003,5,false),k.flax)
  box(c,k.brass,s*.219,.029,-.081,.04,.031,.009,.002)
 }
 // Brass saddle shuttle fixed to the left pannier. Its eye feeds the loose hem.
 let spool=group(quilt,-.342,.293,-.46)
 for(let i of [-1,1]){
   let flange=drum(spool,k.brass,i*.075,0,0,.095,.013,36);flange.rotation.z=pi/2
   let hub=drum(spool,k.bridle,i*.083,0,0,.033,.026,24);hub.rotation.z=pi/2
   let clip=box(spool,k.saddle,i*.095,.021,.063,.023,.052,.19,.008)
   for(let z of [.054,.104])oval(spool,k.glint,.105*i,.022,z,.007,.008,.008)
 }
 let winding=drum(spool,k.plaid,0,0,0,.073,.143,36);winding.rotation.z=pi/2
 for(let i=0;i<19;i++)tor(spool,i%4?k.welt:k.flax,-.068+i*.00745,0,0,.071,.0039,30,5).rotation.y=pi/2
 let neck=V(-.021,-.078,-.137)
 rod(spool,k.brass,V(.06,-.018,.01),neck,.009,.009,9)
 tor(spool,k.glint,-.046,-.078,-.137,.023,.0042,28,8)
 thread(spool,k.flax,[V(-.024,-.071,.0),V(-.041,-.073,-.044),V(-.046,-.078,-.137)],.0061,8)
 bake(spool);bake(c);bake(quilt)
}
export function linework(root,k,side){
 let st=sweep(root,k.bridle,15,7),seat=sweep(root,k.bridle,13,7)
 let hem=sweep(root,k.welt,15,5,1,1,false)
 const iron=group(root)
 let out=side*.067
 let shape=[V(-.065,-.013,.002),V(-.064,.04,0),V(-.038,.103,0),V(0,.122,0),V(.038,.103,0),V(.064,.04,0),V(.065,-.013,0)]
 thread(iron,k.ring,shape,.006,8)
 box(iron,k.ring,0,-.01,0,.142,.014,.047,.005)
 box(iron,k.hoof,0,-.003,0,.12,.007,.038)
 for(let r of [-1,1])oval(iron,k.glint,r*.064,-.009,.021,.008,.006,.005)
 bake(iron)
 return (b,q,leg,glove)=>{
   let z=side===1?1:0,bit=b.bit[z]
   let slack=.091+.024*sin(2*pi*q.phase-.36)-.027*q.coil+.012*b.push
   let strap=glove.clone()
   let a=point(strap,bit,.262).add(V(side*.069,-.781*slack,.016)),c=point(strap,bit,.632).add(V(side*.062,-.943*slack,.002))
   // The leather goes around the crest. It can touch the mane but
   // remains outside the neck when the rider gathers or crosses a seam.
   const neck=b.place(0,.481,.737),guide=b.head(0,-.139,-.043)
   a.x=side*Math.max(side*a.x,side*neck.x+.215)
   c.x=side*Math.max(side*c.x,side*guide.x+.164)
   let p=[strap,a,c,bit]
   st.set(p,.0034,.0093)
   hem.set(p.map(t=>t.clone().add(V(.002*side,.006,0))),.0019)
   let A=leg.ball.clone().add(V(0,-.006,.002))
   iron.position.copy(A);iron.quaternion.copy(leg.foot)
   let buckle=b.place(side*.282,.285,.056),ring=V(0,.123,0).applyQuaternion(leg.foot).add(A)
   seat.set([buckle,point(buckle,ring,.49).add(V(side*.023,-.01,.018)),ring],.0042,.016)
 }
}
