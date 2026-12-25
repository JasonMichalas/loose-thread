import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread,oval,bake,rod,drum,box} from './foundry.js'
import {shape,sweep,point,link} from './workshop.js'
import {dyed} from './cloth.js'
import {grid,tor,weldSeam} from './forms.js'
import {scatter} from './heath.js'
const cloths=[]
export function mammothDyes(type=0){
 if(cloths[type])return cloths[type]
 const p=[
 [0x663928,0x391f22,0x945032,0xf5c289,0x923120],
 [0x393136,0x2a1c24,0x7d6159,0xead6ac,0x22544d],
 [0x803e22,0x422624,0xb56636,0xecc995,0x15404a],
 [0x99481e,0x643423,0xcd7846,0xffdea6,0x903b20]][type]
 const [chestnut,dark,tip,ivory,cloth]=p
 let k={
  chestnut,dark,tip,hide:dyed('hair',chestnut,.938,.019,.717,.102,.127,[2.52,1.35]),
  throat:dyed('hair',dark,.863,0,.616,.093,.092,[2.22,1.6]),
  rust:dyed('hair',tip,.84,.018,.761,.096,.131,[1.55,2]),
  ear:dyed('hide',0x925446,.921,.012,.72,.066,.358,[1.2,1.4]),
  skin:dyed('hide',0x59484c,.944,.016,.733,.037,.086,[2.3,1.6]),
  eye:mat(0x26171b,.148,.11),iris:mat(0xa56627,.376,.32),
  star:mat(0xffedcc,.22,.21,{emissive:0x824d2e}),
  tusk:dyed('metal',ivory,.613,.052,.109,.089,.147,[1.45,2.8]),
  linen:dyed('wool',cloth,.883,.089,.636,.127,.123,[3.2,3.2]),
  strap:dyed('hide',dark,.71,.084,.623,.026,.072),
  gild:dyed('metal',0xe8a958,.423,.671,.44,.061,.037),
  ring:dyed('metal',0x9a552f,.51,.725,.48,.071,.036)}
 return cloths[type]=k
}
// A tapered, curled lock. The thinner filaments lift away from the heavy wool at the pointed end.
const locks=[]
export function fibre(root,type,hairs,far=false){
 let k=far?1:0,s=locks[k]
 if(!s){
   let n=far?3:6,b=far?2:6
   let geo=grid(n,b,(u,v)=>{
     let a=tau*u,z=.113*sin(pi*v)+.133*v*v,x=.107*v-.113*v*v*v,w=.137*(1-v)+.577*sin(pi*sat(v*1.048))
     return V(x+sin(a)*w,v,z+cos(a)*w*.543)
   },false,1,1.43)
   weldSeam(geo,n,b)
   let m=dyed('hair',0xffeed9,.886,0,.57,.086,.092);m.vertexColors=true
   let colors=[]
   for(let j=0;j<=b;j++)for(let i=0;i<=n;i++){
    let h=.571+.46*fade(0,b*.43,j)+.36*(j/b)**2
    colors.push(h,h,h)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));s=locks[k]={geo,m}
 }
 // Tufts hang under gravity. Strip negative scales to keep consistent face winding.
 let poses=hairs.map(([pt,width,l,a,c,v,lean=0,tip=0])=>[pt,width,l,width,a,c,v,pi+lean,tip])
 return scatter(root,s.geo,s.m,poses,false)
}
function ear(root,k,side,young,far){
 let s=side,p=group(root,s*.434,.084,-.15)
 let shapeFn=(u,v)=>{
  let w=.147+.363*sin(pi*v)**.469
  let d=u*w
  return V(s*(d+.043+.049*sin(v*4)),.43-v*.854-.116*u*u,.003-.147*u+.092*sin(4.22*v)*u-.057*sin(u*4.721)+.012*u*sin(v*38))
 }
 let g=grid(far?9:30,far?10:32,shapeFn,s>0),mat=k.ear
 mat.side=T.DoubleSide
 mesh(p,g,mat)
 thread(p,k.hide,Array.from({length:13},(_,i)=>shapeFn(1,i/12)),.034,6)
 for(let j=0;j<4;j++)thread(p,k.skin,[shapeFn(.11,.324),shapeFn(.411,.237+j*.114),shapeFn(.87,.147+.211*j)],.012,j===1?6:4)
 if(!far){
  let rng=seeded(side*471),tufts=[]
  for(let i=0;i<62;i++){
   let v=rng(.184,1),pt=shapeFn(rng(.61,1.016),v)
   tufts.push([pt,rng(.008,.025),rng(.054,.16),rng(.3,1.8)*s,k.chestnut,rng(.614,1.43),-.33,-s*.22])
  }
  fibre(p,0,tufts)
 }
 bake(p)
 return p
}
function horn(root,k,type,s,child,far){
 let r=group(root,s*.244,-.273,.206)
 r.rotation.y=s*(.166+type*.022)
 let length=child?.363:1
 let path=[
 V(0,.0,0),V(s*.042,-.067,.212),V(.11*s,-.193,.556),
 V(.237*s,-.283,.875),V(.383*s,-.238,1.227),V(.506*s,-.058,1.496),
 V(s*.54,.281,1.718),V(s*.479,.665,1.803),V(s*.267,1.054,1.812),
 V(s*.056,1.252,1.701)]
 if(child)path=path.slice(0,6)
 if(type===1&&s===-1)path=path.slice(0,7)
 for(let i=0;i<path.length;i++){
  path[i].x*=1+type*.153
  path[i].y*=1-.117*type+.034*s
  path[i].z*=1+.044*type+.034*s
  path[i].y+=.046*s*sin(i)
 }
 let c=new T.CatmullRomCurve3(path,false,'catmullrom',.45)
 let n=far?8:28,L=far?16:77,ang=V(s,0,0),d=V(),x=V(),z=V(),row=[],cols=[]
 let r0=type===1&&s===-1?.041:.0012
 for(let i=0;i<=L;i++){
  let t=i/L,p=c.getPoint(t)
  d.copy(c.getTangent(t));z.crossVectors(ang,d).normalize();x.crossVectors(d,z)
  ang.copy(x)
  let rad=(r0+(.129-r0)*(1-t)**.812)*(1+.007*sin(97*t))
  row.push([p,x.clone(),z.clone(),rad])
 }
 let g=grid(n,L,(u,v,i,j)=>{
   let [p,x,z,r]=row[j],a=tau*u
   let d=r*(1+.012*sin(6*a+v*3.47)+.009*sin(3*a-v*4))
   let str=.69+.39*fade(.0,.4,v)+.032*sin(382*v+.6*sin(3*a))+.024*sin(82*v+sin(11*a))
   cols.push(str,str*.99,str*.96)
   return p.clone().addScaledVector(x,sin(a)*d).addScaledVector(z,cos(a)*d)
 },false,1,5)
 weldSeam(g,n,L);g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 k.tusk.vertexColors=true
 mesh(r,g,k.tusk)
 for(let f of [.106,.137,.15,.198]){
  let t=c.getPoint(f),u=tor(r,f===.137?k.strap:k.gild,t.x,t.y,t.z,(.129-r0)*(1-f)**.812+r0,f===.137?.013:.0062,far?12:32,6)
  u.quaternion.setFromUnitVectors(V(0,0,1),c.getTangent(f))
 }
 if(!far){
  for(let i=0;i<14;i++){
   let a=tau*i/14,j=Math.round(L*.181),[p,x,z,w]=row[j]
   let l=p.clone().addScaledVector(x,w*sin(a)).addScaledVector(z,w*cos(a))
   oval(r,k.ring,l.x,l.y,l.z,.008,.008,.008)
  }
 }
 if(child)r.scale.setScalar(length)
 bake(r);return r
}
function bell(p,k,far){
 let mount=group(p,0,-.37,.19)
 let o=group(mount)
 shape(o,k.gild,[[-.38,.074,.07],[-.373,.131,.131],[-.356,.137,.137],[-.342,.114,.114],[-.303,.092,.092],[-.214,.073,.073],[-.192,.042,.042],[-.18,.012,.012]],'y',far?10:28,far?1:2)
 for(let j=0;j<3;j++){
   let a=tor(o,k.ring,0,-.344+.049*j,0,j===0?.116:j===1?.091:.081,.006,far?10:23,5)
   a.rotation.x=pi/2
 }
 tor(o,k.gild,0,-.151,0,.038,.009,14,6)
 rod(o,k.strap,V(0,0,0),V(0,-.146,0),.021,.014)
 oval(o,k.ring,0,-.394,0,.034,.052,.034)
 if(!far)for(let i=0;i<8;i++){
   let a=tau*i/8
   oval(o,k.gild,.082*sin(a),-.262,.082*cos(a),.011,.019,.011)
 }
 bake(o)
 return mount
}
export function skull(parent,k,kind=0,far=false){
 const child=kind===3,seed=seeded(623+kind*44),tufts=[]
 let head=group(parent),ears=[],lids=[],tusks=[]
 shape(head,k.hide,[[-.51,.054,.084,.123],[-.474,.237,.243,.141],[-.366,.344,.324,.113],[-.252,.478,.402,.074],[-.088,.54,.477,.026],[.169,.576,.513,-.012],[.356,.52,.452,-.041],[.525,.37,.354,-.052],[.615,.127,.157,-.063],[.627,.004,.004,-.055]],'y',far?17:37,far?1:3)
 let crown=group(head,0,0,.015)
 for(let s of [-1,1]){
  oval(head,k.hide,s*.166,.338,-.011,.354,.361,.449)
  oval(head,k.skin,s*.268,-.293,.202,.171,.187,.219)
  let e=group(head,s*.352,-.071,.343)
  e.rotation.y=s*.811
  oval(e,k.skin,0,0,-.016,.139,.114,.052)
  oval(e,k.throat,0,0,.009,.071,.045,.036)
  oval(e,k.eye,0,0,.033,.052,.036,.027)
  oval(e,k.iris,-s*.004,0,.054,.028,.027,.009)
  oval(e,k.eye,-s*.006,0,.06,.02,.021,.005)
  oval(e,k.star,-.007,.014,.066,.0067,.006,.003)
  if(!far){
   thread(e,k.skin,[V(-.082,.031,.019),V(-.044,.047,.046),V(.009,.051,.056),V(.071,.021,.043),V(.093,.01,.024)],.014,7)
   for(let i=0;i<3;i++)thread(e,k.skin,[V(-.071,-.009,.023),V(-.031,-.052-i*.014,.031),V(.037,-.047-i*.014,.032),V(.083,-.021,.018)],.006,5)
   let lid=oval(e,k.skin,0,.038,.045,.065,.016,.021);lid.userData.dynamic=true;lids.push(lid)
  }
  bake(e)
  ears.push(ear(head,k,s,child,far))
  tusks.push(horn(head,k,kind,s,child,far))
  thread(head,k.linen,[V(.163*s,.609,.17),V(s*.417,.359,.271),V(s*.528,.062,.141),V(s*.454,-.26,.082),V(.231*s,-.481,.092),V(0,-.572,.036)],.045,8)
  thread(head,k.gild,[V(.179*s,.621,.177),V(s*.443,.357,.283),V(s*.553,.069,.151),V(s*.477,-.261,.092),V(.239*s,-.487,.11)],.014,6)
  for(let i=0;i<(far?38:266);i++){
    let a=seed(.146,2.994),y=seed(-.12,.644),top=y>.322,m=top?Math.max(.331,Math.sqrt(Math.max(.04,1-((y-.313)/.389)**2))):1
    let x=m*.541*sin(a),z=m*.453*cos(a)
    if(!top&&z>.078)continue
    let pt=V(s*x,y,z-.015),l=seed(.136,.314)+(top?0:.104)
    let color=[k.tip,k.chestnut,k.chestnut,k.dark][Math.floor(seed(0,4))]
    tufts.push([pt,seed(.028,.073),l,a*s+pi,color,seed(.681,1.329),seed(.041,.35),-.196*s])
  }
 }
 let count=far?44:543
 for(let i=0;i<count;i++){
  let u=seed(-.433,.433),v=seed(.171,.66),y=.36+.336*Math.pow(1-Math.abs(u)*1.51,.543)-v*.591
  let z=.462*Math.sqrt(1-(u/.553)**2)-(y-.198)**2*.493+seed(-.057,.029)
  tufts.push([V(u,y,z),seed(.018,.052),seed(.141,.288)+y*.098,seed(-.389,.436),seed()<.532?k.tip:k.chestnut,seed(.712,1.123),-.393-.063*sin(12*u),.88*u])
 }
 fibre(crown,kind,tufts,far)
 let nose=sweep(head,k.skin,far?13:44,far?8:24,1,6)
 nose.o.userData.dynamic=true
 let tip=group(head)
 oval(tip,k.skin,0,-.032,0,.09,.081,.093)
 for(let s of [-1,1])oval(tip,k.eye,s*.036,-.089,.01,.026,.018,.027)
 bake(tip)
 let b=bell(head,k,far)
 bake(head)
 return {head,tusks,nose:nose.o,tip,ears,bell:b,move(t,a,lift=0){
   let blink=bump((t+kind*.68)%5.1,2.33,2.4,.136)
   for(let lid of lids){lid.position.y=.044-.051*blink;lid.scale.y=.02+.022*blink}
   ears.forEach((g,i)=>{let d=i?1:-1;g.rotation.y=d*(.115+.162*sin(a+.946*d)+.058*sin(a*3.729));g.rotation.z=-d*(.222+.065*sin(a*2.7+.23*d))})
   b.rotation.z=.27*sin(a+.7);b.rotation.x=-.24-.22*sin(a*2.019)
   let s=.37*sin(a+.266),h=.14*cos(a*1.873)
   let tail=[V(0,.18,.289),V(0,-.078,.414),V(.012,-.311,.502),V(s*.223,-.653,.561),V(s*.484,-1.056,.599),V(s*.73,-1.39,.721),V(s*1.12,-1.622+h,.931),V(s*1.312,-1.539+h,1.213),V(s*1.361,-1.386+h,1.296)]
   for(let i=3;i<tail.length;i++){
     let u=(i-2)/6
     tail[i].y+=lift*(1.71*u+.79*u*u);tail[i].z+=lift*(sin(u*pi)*1.151+.34*u)
   }
   nose.set(tail,u=>(.082+.168*(1-u)**2.41)*(1+.031*sin(131*u)),u=>(.083+.132*(1-u)**2.48)*(1+.041*sin(131*u)))
   tip.position.copy(tail.at(-1));tip.quaternion.setFromUnitVectors(V(0,-1,0),tail.at(-1).clone().sub(tail.at(-2)).normalize())
 }}
}
