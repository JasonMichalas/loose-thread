import {refresh} from './refresh.js'
import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake,seeded} from './foundry.js'
import {grid,tor,spun,weldSeam} from './forms.js'
import {shape,link,sweep,point,sample} from './workshop.js'
import {dyed} from './cloth.js'
// A continuous skin from coronary band through fetlock and carpus into the shoulder or quarter.
// Signed profile radii sculpt the rear tendons and the asymmetric stifle or elbow.
let legPelt=null
function longSkin(root,k,fore,white){
 const n=28,steps=34
 if(!legPelt){
  legPelt=dyed('bay',0xba7856,.81,0,.395,.059,.046)
  legPelt.vertexColors=true
 }
 let g=grid(n,steps,()=>V(),false,1,1.56)
 const o=mesh(root,g,legPelt)
 o.frustumCulled=false
 let C=new Float32Array((steps+1)*(n+1)*3),pos=g.attributes.position
 const angle=Array.from({length:n+1},(_,i)=>[sin(tau*i/n),cos(tau*i/n)])
 for(let j=0;j<=steps;j++)for(let i=0;i<=n;i++){
  let [s,t]=angle[i],u=j/steps
  let black=fade(20,14,j+sin(t*3)*.65),sock=white?fade(10.2,9.3,j+.654*sin(s*7-t)-.304*sin(t*4)):0
  let shade=1-.111*t*t-.125*fade(.87,1,u)
  C.set([mix(mix(.277,.026,black),1.87,sock)*shade,mix(mix(.182,.043,black),4.34,sock)*shade,mix(mix(.205,.101,black),5.91,sock)*shade],(j*(n+1)+i)*3)
 }
 g.setAttribute('color',new T.BufferAttribute(C,3))
 // Transport a horizontal ring up the leg. In the bulky upper leg the sections turn upright.
 return (h,b)=>{
  const {upper,knob,pivot,knee:kn,fetlock,hoof,axis,side:s}=h
  let x=s*(fore?.168:.177),limb=[],travel=sat(h.stride*1.4+.5)
  function level(pt,w,a,d=a,up=0){limb.push([pt.x,pt.y,pt.z,w,a,d,up])}
  let sole=hoof.clone().add(V(0,-.005,-.014).applyQuaternion(axis))
  let blend=(a,d,f,w,r,rr=r,x=0)=>level(point(a,d,f),w,r,rr,x)
  level(sole,.048,.045,.044)
  blend(sole,fetlock,.14,.052,.059)
  blend(sole,fetlock,.36,.047,.05)
  blend(sole,fetlock,.625,.04,.044)
  blend(sole,fetlock,.832,.046,.048,.052)
  level(fetlock,.049,.048,.069)
  blend(fetlock,kn,.072,.052,.047,.063)
  blend(fetlock,kn,.145,.042,.042,.056)
  blend(fetlock,kn,.213,.035,.038,.052)
  blend(fetlock,kn,.327,.031,.035,.05)
  blend(fetlock,kn,.435,.032,.035,.049)
  blend(fetlock,kn,.574,.035,.037,.049)
  blend(fetlock,kn,.681,.036,.037,.052)
  blend(fetlock,kn,.779,.039,.037,.053)
  blend(fetlock,kn,.861,.044,.042,.06)
  blend(fetlock,kn,.945,.054,.053,.064)
  level(kn,.056,.06,fore?.061:.096)
  blend(kn,pivot,.059,.053,.052,fore?.063:.091)
  blend(kn,pivot,.127,.046,.05,fore?.064:.078)
  blend(kn,pivot,.215,.049,.055,.063)
  blend(kn,pivot,.326,.057,.058,.068)
  blend(kn,pivot,.464,.068,.071,.085)
  blend(kn,pivot,.59,.079,.086,.102)
  blend(kn,pivot,.686,.085,.092,.113)
  blend(kn,pivot,.775,.091,.092,.12,.08)
  blend(kn,pivot,.855,.093,.092,.124,.23)
  blend(kn,pivot,.933,.092,.096,.132,.52)
  level(pivot,.1,fore?.121:.103,fore?.128:.151,.77)
  // Breath and the swing of the attached humerus read in the shape of the upper skin.
  if(fore){
   let hum=knob.clone()
   let a=point(pivot,hum,.375);a.z=mix(a.z,hum.z,.021)
   level(a,.114,.133,.16,.928)
   level(hum,.137,.155,.216,1)
   level(point(hum,upper,.36),.146,.177,.201,1)
   level(point(hum,upper,.625),.123,.143,.173,1)
   level(point(hum,upper,.892),.096,.107,.144,1)
   level(b.place(x*.732,.312,.411),.072,.106,.133,1)
   level(b.place(x*.451,.371,.431),.001,.002,.001,1)
  }else{
   let a=point(pivot,knob,.43),hip=point(upper,knob,.59)
   a.x=s*.178;a.y=Math.max(a.y,pivot.y+.08)
   level(a,.123,.179,.196,.972)
   level(point(a,hip,.412),.16,.228,.215,1)
   level(hip,.155,.266,.221,1)
   level(point(hip,upper,.884),.15,.237,.221,1)
   level(b.place(s*.165,.236,-.608),.136,.174,.196,1)
   level(b.place(s*.122,.307,-.62),.1,.132,.141,1)
   level(b.place(s*.061,.342,-.635),.017,.02,.023,1)
  }
  for(let pass=0;pass<4;pass++){
   const smoothed=limb.slice()
   for(let j=1;j<steps;j++){
    let f=(j>=24?.235:j>12&&j<20?.109:.019)
    smoothed[j]=limb[j].map((w,k)=>w+f*(limb[j-1][k]+limb[j+1][k]-2*w))
   }
   limb=smoothed
  }
  for(let j=0;j<=steps;j++){
   let [x,y,z,w,a,d,k]=limb[j],p=limb[Math.max(0,j-1)],f=limb[Math.min(steps,j+1)]
   let beta=Math.atan2(f[2]-p[2],f[1]-p[1])*(1-k)
   let dy=-sin(beta),dz=cos(beta)
   for(let i=0;i<=n;i++){
    let [u,v]=angle[i],r=w*u,zr=(v>=0?a:d)*v
    let muscle=bump(j,23,30,4)*(.015*sin(v*8+j*.481+.37)-.017*cos(v*5-.23*j))
    if(j>=7&&j<15)r*=1-.14*Math.exp(-((v+.54)**2)/.024)
    r*=1+muscle
    pos.setXYZ(j*(n+1)+i,x+r,y+dy*zr,z+dz*zr)
   }
  }
  pos.needsUpdate=true;refresh(g);weldSeam(g,n,steps)
  let normal=g.attributes.normal
  for(let r=25;r<=steps;r++)for(let i=0;i<=n;i++){
   let k=r*(n+1)+i
   let delta=V().fromBufferAttribute(pos,k).sub(b.body)
   let round=V(s*.91,delta.y*2.08,(delta.z-(fore?.49:-.553))*.88).normalize()
   let t=fade(25,33,r)*.767*fade(.046,.124,s*delta.x)
   let v=V().fromBufferAttribute(normal,k).lerp(round,t).normalize()
   normal.setXYZ(k,v.x,v.y,v.z)
  }
 }
}
export function quarter(root,k,index){
 const fore=index>=2,s=index%2?1:-1,white=fore?s===1:s===-1
 let body=longSkin(root,k,fore,white),foot=group(root)
 shape(foot,white?k.grey:k.hoof,[[-.076,.046,.047,.011],[-.073,.064,.089,.012],[-.045,.069,.086,.009],[.002,.063,.071,-.003],[.033,.052,.059,-.012],[.035,.001,.003,-.012]],'y',28,2,null,[1,.3],.812)
 let shoe=tor(foot,k.ring,0,-.074,.014,.057,.0055,24,6);shoe.rotation.x=pi/2;shoe.scale.y=1.38
 for(let side of [-1,1])for(let i=0;i<3;i++)oval(foot,k.hole,side*(.064-.003*i),-.052,.008+.021*i,.004,.006,.003)
 bake(foot)
 return (h,b)=>{body(h,b);foot.position.copy(h.hoof);foot.quaternion.copy(h.axis)}
}
