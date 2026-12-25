import {refresh} from './refresh.js'
import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread,oval,bake,rod,drum,box} from './foundry.js'
import {shape,sweep,point,link} from './workshop.js'
import {grid,tor,weldSeam} from './forms.js'
import {dyed} from './cloth.js'
import {line,level,margin,pond,drift,detour,hurdles,knots,fields,pointAt,locate,cuts,gap,bypass} from './route.js'
import {flowerPos} from './sward.js'
const lifts={value:new T.Vector3(1,1,1)}
export function knit(m,grass=false){
 const key=m.customProgramCacheKey(),build=m.onBeforeCompile
 m.customProgramCacheKey=()=>key+'-spring'
 m.onBeforeCompile=s=>{
  build(s)
  s.uniforms.sink=lifts
  s.vertexShader='uniform vec3 sink;\n'+s.vertexShader.replace('#include <project_vertex>',`
  vec4 mvPosition=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   mvPosition=instanceMatrix*mvPosition;
  #endif
  float drop=dot(sink,vec3(1.)-smoothstep(vec3(4.5),vec3(14.),abs(vec3(mvPosition.z)-vec3(220.,449.,585.))));
  mvPosition.y-=drop;
  mvPosition=modelViewMatrix*mvPosition;
  gl_Position=projectionMatrix*mvPosition;`)
 }
}
function knot(parent,k,gold){
 let root=group(parent),basis=flowerPos(k.x,k.s)
 root.position.copy(basis)
 let wrap=group(root,0,.94,0)
 for(let i=0;i<3;i++){
  let a=i*tau/3,h=tor(wrap,gold,.159*sin(a),.159*cos(a),0,.237,.034,38,7)
  h.rotation.y=.27*sin(a);h.rotation.x=.22*cos(a)
 }
 let c=tor(wrap,gold,0,0,0,.125,.021,30,7)
 let hook=thread(wrap,gold,[V(-.3,.105,0),V(-.44,-.211,.04),V(.063,-.61,.099),V(.28,-.85,.459),V(.48,-.969,.793)],.027,7)
 bake(wrap)
 let lineMat=gold
 for(let s of [-1,1]){
  let path=Array.from({length:34},(_,i)=>{
   let d=i/33,z=k.s-11*(1-d)
   let x=k.x+(.84+.18*sin(12*d))*(1-d)*s
   return flowerPos(x,z).add(V(0,.026+.036*d+.03*cos(27*d),0))
  })
  let a=thread(parent,lineMat,path,.026,6)
 }
 return {wrap,root}
}
function sewAcross(parent,panel,key,i,g,materials){
 let {warp,red,gold,gilt,copper,flax}=materials
 const w=62,n=14
 let root=group(parent)
 let colors=[]
 let main=grid(n,w,(u,v,x,y)=>{
  let val=y%2===0?.621:1,co=x===0||x===n?0x672435:0xb87847
  let c=new T.Color(co).multiplyScalar(val);colors.push(c.r,c.g,c.b)
  return V()
 },true,5.1,14.4)
 main.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 let deck=mesh(root,main,warp);deck.frustumCulled=false;deck.castShadow=false
 let j=cuts.indexOf(g)
 let ends=knot(panel[j].root,key,gold)
 let ribbons=[]
 for(let d of [-1,1])for(let a=0;a<3;a++){
   let stripe=sweep(root,[red,gold,gilt][a],57,a===1?7:5,1,5,false);ribbons.push({d,a,stripe})
 }
 let chain=Array.from({length:2},(_,i)=>sweep(root,i?gold:gilt,113,6,1,4,false))
 let paths=Array.from({length:2},()=>[])
 let tail=sweep(root,gold,29,6)
 let mv=null
 function update(q){
  let dt=q.thread[i]<0?-1:q.t-q.thread[i],collect=dt>=0
  let travel=fade(.104,1.574,dt),raise=fade(1.014,2.117,dt)
  lifts.value.setComponent(i,(1-raise)*1.879)
  ends.root.visible=dt<.406&&Math.abs(q.s-key.s)<98
  ends.root.scale.setScalar(1-fade(0,.408,dt));ends.wrap.rotation.y=.18*sin(q.t*2.7)+fade(0,.45,dt)*pi*2;ends.wrap.position.y=.99+.069*sin(q.t*3.47)
  root.visible=Math.abs(q.s-key.bridge)<106
  if(!root.visible)return
  let from=drift(j,q.t),to=drift(j+1,q.t)
  let A=fields[j].end-.18,B=fields[j+1].begin+.18
  function pose(u,v){
    let d=mix(A,B,v),t=fade(0,1,v)
    let z=d+mix(from.s,to.s,t),x=line(d)+mix(from.x,to.x,t)
    let h=level(d)+mix(from.y,to.y,t)-bypass(d,i)*(1-raise)*1.879
    let drop=sin(v*pi)*(.046*cos(v*pi*4+q.t)+.096*(1-raise))
    let sock=.021*(.7+sin(v*tau*14))
    return V(x+u,h+sock+.013-drop,z)
  }
  let P=main.attributes.position,attr=main.attributes.color
  let board=(u)=>mix(4.234,3.951,raise)+.09*sin(u*7*pi)
  for(let y=0;y<=w;y++){
    let v=y/w,h=board(v)
    let p=pose(0,v)
    let colored=fade(v,v+.128,travel*1.14)
    for(let x=0;x<=n;x++){
     let u=x/n,t=2*u-1,index=y*(n+1)+x,hem=Math.abs(t)>.82
     P.setXYZ(index,p.x+t*h,p.y+.014*(y%2)+.052*t*t,p.z)
     let diag=(x+Math.round(y*.45))%6,shade=y%2===0?.641:1
     let c=hem?[.131,.043,.031]:[.326,.139,.042],e=diag===0||hem?[.961,.411,.061]:diag%2===0?[.357,.034,.022]:[.277,.037,.026]
     attr.setXYZ(index,shade*mix(c[0],e[0],colored),shade*mix(c[1],e[1],colored),shade*mix(c[2],e[2],colored))
    }
  }
  P.needsUpdate=attr.needsUpdate=true;refresh(main)
  for(let {d,a,stripe} of ribbons){
   let pts=Array.from({length:25},(_,k)=>{
    let v=k/24
    return pose(d*(board(v)-a*.207),v).add(V(0,.16-a*.031,0))
   })
   stripe.set(pts,a===0?.118:.041)
  }
  for(let ci=0;ci<2;ci++){
    let a=chain[ci];a.o.visible=travel>.015
    if(a.o.visible){
     let pts=Array.from({length:100},(_,k)=>{
      let v=k/99*travel
      let arg=23*pi*v+ci*pi
      return pose((.389+.061*sin(arg))*(2*ci-1),v).add(V(.08*cos(arg),.046+.101*sin(arg),0))
     })
     a.set(pts,.049,.048)
    }
  }
  tail.o.visible=collect&&dt<1.17
  if(tail.o.visible){
    let end=fade(-.38,.67,dt),knot=[]
    for(let n=0;n<21;n++){
     let v=n/20*end,s=mix(key.s,A,v),p=pointAt(s,q.t)
     knot.push(V(p.x+mix(key.x,0,v)+.45*sin(pi*v*4)*sin(pi*v),p.y+.072+1.44*sin(pi*v)*(1-fade(.14,1.12,dt)),s))
    }
    tail.set(knot,Math.max(.002,.045*(1-fade(.62,1.17,dt))))
  }
 }
 return update
}
export function stitch(world,panels){
 let warp=dyed('wool',0xfff6df,.81,.032,.8,.046,.11);warp.vertexColors=true;warp.side=T.DoubleSide
 let gold=dyed('metal',0xffcc48,.494,.536,.32,.073,.028)
 gold.emissive.set(0xff9a0a);gold.emissiveIntensity=.851
 let materials={gold,warp,gilt:dyed('metal',0xe59226,.55,.813,.4,.047,.021),red:dyed('wool',0x901c2b,.87,.029,.71,.18,.091)}
 let stages=knots.map((key,i)=>sewAcross(world,panels,key,i,cuts.find(g=>g.s===key.bridge),materials))
 return q=>{for(let fn of stages)fn(q)}
}
