import {refresh} from './refresh.js'
import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake,seeded} from './foundry.js'
import {grid,tor,coin,spun,along} from './forms.js'
import {shape,link,sweep,point} from './workshop.js'
// Fit the body over the spine and sink the shoulders into the volume at the withers.
export function barrel(root,k){
 let back=group(root)
 let body=shape(back,k.bay,[
 [-1.004,.003,.012,.054],[-.98,.134,.118,.069],[-.926,.221,.226,.059],[-.832,.286,.337,.056],[-.696,.302,.39,.031],
 [-.576,.294,.388,.013],[-.438,.269,.355,-.003],[-.328,.266,.353,-.024],[-.147,.291,.363,-.034],[.04,.314,.392,-.031],[.212,.318,.402,-.014],[.331,.295,.421,.008],[.454,.262,.438,.013],[.559,.246,.414,.01],[.675,.198,.348,.005],[.748,.133,.261,.017],[.796,.037,.106,.007],[.801,.002,.003,.001]
 ],'z',52,4,(v,a,t)=>{
   let r=v.z
   v.y+=.04*Math.pow(1-Math.abs(sin(a)),4)*Math.max(-cos(a),0)*bump(r,.345,.57,.45)
   v.x*=1-.088*bump(r,-.48,-.325,.12)*Math.exp(-((v.y-.097)**2)/.013)
   v.y+=.019*sin(2.5*a-1.6)*sin(a)**2*bump(r,-.8,-.52,.164)
 },[2,2])
 let geo=body.geometry
 let C=new Float32Array(geo.attributes.position.count*3)
 for(let i=0;i<C.length/3;i++){
  let {x,y,z}=V().fromBufferAttribute(geo.attributes.position,i)
  let a=.98-.32*fade(-.148,-.369,y)-.12*fade(.157,.367,y)*bump(z,-.296,.284,.19)
  a+=.086*sin(z*8+9*y)+.032*sin(z*33+12*y)+.031*sin(48*y+24*z)*cos(z*42-11*y)
  a-=.19*Math.exp(-((y-.163-.11*sin(4*z))**2)/.024)+.18*Math.exp(-((z-.55+.62*y)**2)/.014)
  C.set([a,a*.98,a],i*3)
 }
 body.material=body.material.clone()
 body.material.onBeforeCompile=k.bay.onBeforeCompile;body.material.customProgramCacheKey=k.bay.customProgramCacheKey
 body.material.vertexColors=true;geo.setAttribute('color',new T.BufferAttribute(C,3))
 return {back,animate(b,q){
    back.position.copy(b.body);back.quaternion.copy(b.u)
    body.scale.x=1+.016*sin(q.phase*pi*.5-.76)
 }}
}
// A single stream of fine guard hair follows the deformed bundles.
// Each lock is at most 12 stations. No sorting or alpha-test shimmer.
function flyaways(root,locks,steps,count,tail=false){
 let g=new T.BufferGeometry(),pos=[],col=[],ix=[],rng=seeded(tail?393:116)
 let strands=[]
 for(let {hair,sweepLine,side} of locks){
  const grid=(hair||sweepLine).o.geometry.attributes.position
  for(let n=0;n<count;n++){
   const j=n%5,phase=rng(0,tau),curl=rng(.006,tail?.092:.021),index=pos.length/3,dx=rng(-1,1),y=rng(-1,1)
   let w=rng(.00091,tail?.0031:.00233)
   let c=new T.Color([0x261815,0x4c3021,0x39211f,0x6a4232,0x39251d,0x2a1817,0x38221f,0x1b1113,0x794736][Math.floor(rng(0,9))])
   strands.push({j,phase,curl,index,dx,y,w,grid})
   for(let i=0;i<=steps;i++){
    let a=index+i*2,b=.66+.51*i/steps
    pos.push(0,0,0,0,0,0);col.push(c.r*b,c.g*b,c.b*b,c.r*b,c.g*b,c.b*b)
    if(i>0)ix.push(a-2,a-1,a,a,a-1,a+1)
   }
  }
 }
 const P=new T.Float32BufferAttribute(pos,3)
 P.setUsage(T.DynamicDrawUsage);g.setIndex(ix);g.setAttribute('position',P);g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 let m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 let o=mesh(root,g,m,0,0,0,false);o.frustumCulled=false;o.receiveShadow=true
 return t=>{
   for(let {grid,j,phase,curl,index,dx,y,w} of strands){
    for(let i=0;i<=steps;i++){
     let u=i/steps,id=6*i+j,wave=.42*sin(7.6*u+phase-5*t),twist=.36*cos(8*u-6.1*t+phase)
     let width=w*(1-u**2),pull=u*curl,v=index+i*2
     let x=grid.getX(id)+pull*(dx+.46*wave),h=grid.getY(id)+pull*(y+twist),z=grid.getZ(id)-pull*(.47+.41*dx)
     P.setXYZ(v,x-width,h-width*dx,z+width*y)
     P.setXYZ(v+1,x+width,h+width*dx,z-width*y)
    }
   }
   P.needsUpdate=true;refresh(g)
 }
}
// The colour groups share a pair of streamed buffers. Sweep writers keep
// their individual views so each tuft still follows its own spline.
function brush(root,locks){
 const buckets=new Map(),dirty=[]
 for(let a of locks){
  const o=(a.hair||a.sweepLine).o
  const key=o.material.id*4+Number(o.castShadow)*2+Number(o.receiveShadow)
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push(o)
 }
 for(let items of buckets.values()){
  const first=items[0],geom=new T.BufferGeometry()
  for(let key of ['position','normal','uv']){
   let size=first.geometry.attributes[key].itemSize,n=items.reduce((n,o)=>n+o.geometry.attributes[key].array.length,0)
   let buf=new Float32Array(n),off=0
   for(let o of items){
    const src=o.geometry.attributes[key],next=off+src.array.length
    buf.set(src.array,off);src.array=buf.subarray(off,next);off=next
   }
   let attr=new T.BufferAttribute(buf,size)
   if(key!=='uv'){attr.setUsage(T.DynamicDrawUsage);dirty.push(attr)}
   geom.setAttribute(key,attr)
  }
  let ix=[],offset=0
  for(let o of items){
   for(let j of o.geometry.index.array)ix.push(offset+j)
   offset+=o.geometry.attributes.position.count;o.removeFromParent()
  }
  geom.setIndex(ix)
  const stream=mesh(root,geom,first.material,0,0,0,first.castShadow)
  stream.frustumCulled=false;stream.receiveShadow=first.receiveShadow;stream.matrixAutoUpdate=false
 }
 return ()=>{for(let a of dirty)a.needsUpdate=true}
}
export function crest(root,k){
 let m=sweep(root,k.bay,28,40,1.32,1.56)
 const rnd=seeded(167)
 let curtain=sweep(root,k.black,20,10),locks=[]
 for(let i=0;i<64;i++){
   let t=.14+.851*i/63,side=rnd()<.68?1:-1
   let hair=sweep(root,[k.black,k.black,k.dark,k.curl,k.tip][i%17===2?4:Math.floor(rnd(0,4))],13,5,1,1,false)
   locks.push({hair,t,side,r:rnd(.694,1.219),j:rnd(0,tau),w:rnd(.007,.018)})
 }
 const hairs=flyaways(root,locks,13,7),signal=brush(root,locks)
 const width=t=>.191-.071*t+.032*sin(t*pi)
 const depth=t=>.252-.135*t+.062*sin(t*pi)
 return (b,q)=>{
   let base=b.place(0,.092,.487),mid=point(base,b.poll,.57).add(V(0,.043+.041*b.push,-.013))
   let tip=b.head(0,-.103,-.026)
   let rise=b.place(0,.304,.659)
   let through=point(rise,mid,.94).add(V(0,.054,0))
   m.set([base,rise,through,point(through,tip,.61).add(V(0,.021,-.021)),tip],width,depth)
   let line=new T.CatmullRomCurve3([b.place(0,.349,.271),b.place(0,.532,.522),point(through,tip,.313).add(V(0,.151,-.122)),point(through,tip,.743).add(V(0,.123,-.091)),b.head(0,.014,-.028)])
   curtain.set(line.getPoints(8).map((a,i)=>a.add(V(0,-.038,.017))),u=>.069*sin(pi*u)+.021,u=>.076+.067*sin(pi*u))
   for(let {t,side,r,j,w,hair} of locks){
    let u=q.phase*tau-6*t+j*.41
    let a=line.getPoint(t).add(V(0,.014,.028)),f=sin(u)*.021*r
    let c=a.clone().add(V(.064*side,.029+.019*sin(j),-.072*r)),d=a.clone().add(V(.135*side*(.91+.14*r),.02-.057*r+f,-.155*r))
    let l=a.clone().add(V(side*(.152+.018*r+.019*cos(j)),-r*(.179-.072*t)+1.4*f,-.225*r-.028*cos(u)))
    hair.set([a,c,d,l],x=>w*(1-x*x),x=>.012*(1-x),V(0,1,0))
   }
   signal();hairs(q.t)
 }
}
export function train(root,k){
 const rnd=seeded(1902),locks=[]
 for(let i=0;i<29;i++){
 let sweepLine=sweep(root,[k.black,k.dark,k.black,k.curl,k.tip][i%9===1?4:i%4],12,5,1,1,i%3===0)
 locks.push({sweepLine,r:rnd(.8,1.1),x:rnd(-.086,.086),y:rnd(-.075,.069),j:rnd(0,tau)})
 }
 const fibres=flyaways(root,locks,12,15,true),signal=brush(root,locks)
 return (b,q)=>{
 let start=b.place(0,.223,-.899)
 for(let {sweepLine:s,r,x,y,j} of locks){
 let f=q.phase*tau,t=q.t,w=sin(t*3.48-.2*r)*.096-.174*b.steer
 let stream=sin(j+.59*f)*.012
 let pt=(u,d,h)=>start.clone().add(V(x*u+w*u*u+.113*sin(f*.63-u*4)*u+stream*u,y*u+h*r-.081*sin(f-u*4)*u,d*r))
 s.set([start,pt(.3,-.155,.0),pt(.64,-.338,-.131),pt(.83,-.59,-.267),pt(1,-.838,-.493-.075*sin(6*t+4*x)),pt(1.11,-1.197,-.667+y+stream*4-.106*sin(6*t-.72+4*x))],u=>.038*(.82+.31*sin(u*pi))*(1-u**3),u=>.031*(1-u*u))
 }
 signal();fibres(q.t)
 }
}
