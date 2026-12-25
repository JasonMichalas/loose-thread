import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread,oval,bake,rod,drum,box} from './foundry.js'
import {shape,sweep,point,link} from './workshop.js'
import {grid} from './forms.js'
import {dyed} from './cloth.js'
import {line,level,margin,pond,drift,detour,hurdles,knots,fields,pointAt,locate,cuts,gap,bypass} from './route.js'
import {flowerPos} from './sward.js'
import {scatter} from './heath.js'
import {stones} from './fences.js'
function leaves(clock){
 let m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.customProgramCacheKey=()=>'birch'
 m.onBeforeCompile=s=>{
  s.uniforms.clock=clock
  s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vec3 p=instanceMatrix[3].xyz;
  float t=clock*2.15+.457*p.x+.58*p.z;
  transformed.z+=.127*sin(t+position.x*2.47);
  transformed.y+=.083*cos(t*1.221+p.x+position.z)+.037*sin(p.z+position.x*6.79+clock*4.);
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float back=smoothstep(.15,.83,dot(normalize(vViewPosition),normalize(vNormal)));
   outgoingLight+=diffuseColor.rgb*vec3(.425,.332,.181)*(.51+.49*back);
   #include <opaque_fragment>`)
 }
 let p=[],norm=[],uv=[],col=[],ix=[],rng=seeded(235)
 for(let i=0;i<36;i++){
  let h=rng(-.576,.676),a=i*2.4,r=Math.pow(rng(),.331)
  let c=V(r*sin(a),h+r*-.218,r*cos(a)),turn=a+rng(-.55,.55)
  let w=rng(.093,.183),l=w*rng(1.43,2.14),off=rng(-.1,.207)
  let j=p.length/3,shade=.873+h*.44+rng(-.15,.42)
  for(let [x,z,b] of [[0,0,0],[-w,.58,-.6],[0,1.66,1],[w,.47,.3],[0,.49,0]]){
   let pt=V(c.x+cos(turn)*x+sin(turn)*l*z,c.y-z*off+(z===.49?.06:0),c.z+cos(turn)*z*l-sin(turn)*x)
   p.push(pt.x,pt.y,pt.z);norm.push(sin(a)*.59,.66+b*.39,cos(a)*.59)
   uv.push(x,z);col.push(shade,shade,shade)
  }
  for(let i=0;i<4;i++)ix.push(j+i,j+4,j+(i+1)%4)
 }
 let g=new T.BufferGeometry()
 for(let [k,d,n] of [['position',p,3],['normal',norm,3],['color',col,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(d,n))
 g.setIndex(ix)
 return [g,m]
}
function bark(){
 let m=dyed('hide',0xe8cdaa,.915,.017,.687)
 let build=m.onBeforeCompile;m.customProgramCacheKey=()=>'silver'
 m.onBeforeCompile=s=>{build(s)
  s.vertexShader='varying vec3 silver;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n silver=position;')
  s.fragmentShader='varying vec3 silver;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float a=sin(silver.y*66.+1.47*sin(silver.z*9.516))+sin(silver.y*31.+silver.x*5.79)+.381*sin(33.*silver.x);
  float mask=smoothstep(1.332,1.874,a)+smoothstep(.2,-.69,silver.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.074,.047,.033),clamp(mask,0.,1.));`)}
 return m
}
function birch(p,s,d,size,k,seed,leaves,variant=0){
 let r=seeded(seed)
 let root=group(p),fol=[],tips=[],w=margin(s)
 let x=d*(w-r(.778,1.27)),c=flowerPos(x,s)
 root.position.copy(c)
 let j=0
 for(let sprout=0;sprout<(variant?1:2);sprout++){
  let bend=r(-.48,.65),toward=d*(sprout===0?.81:-.482)
  let start=V(0,-.179,0),last=start
  let v=V(r(-.572,.516),4.33,r(-.65,.421)),height=r(4.27,5.455)
  function branch(t){return V(t*t*toward+.142*sin(t*4.161)*d,height*t-.191,bend*t+.139*sin(t*7.413))}
  for(let i=0;i<7;i++){
    let t=i/7,b=branch((i+1)/7)
    let w=sprout?.078:.128
    rod(root,k.birch,last,b,w*(1.07-t*.87),w*(1.07-(t+.1428)*.87),10)
    last=b
  }
  let branches=variant?14:22
  for(let i=0;i<branches;i++){
    let t=.227+.782*i/branches,a=i*2.39+sprout*2.07
    let pt=branch(t),w=r(.841,1.376)*(.742+.32*sin(t*pi)-.46*t)
    let edge=pt.clone().add(V(w*cos(a),r(.244,1.08),w*sin(a)))
    let h=point(pt,edge,.57).add(V(0,r(.048,.236),0))
    rod(root,k.birch,pt,h,.041*(1.19-t*.51),.019,7)
    rod(root,k.twig,h,edge,.022,.006,5)
    let count=variant?3:6
    for(let n=0;n<count;n++){
     let u=a+3.51*n,radius=r(.137,.64)
     let bud=point(h,edge,n/count).add(V(radius*sin(u),r(.113,.452),radius*cos(u)))
     rod(root,k.twig,point(h,edge,n/count*.86),bud,.011,.002,4)
     let size=r(.241,.416),tone=r()<.218?0xbe8033:r()<.354?0x99a04f:r()<.62?0x758238:0x535f32
     let growth=(.651+t*.57)*r(.717,1.331)
     fol.push([bud,size,size*.84,size*.969,r(-pi,pi),tone,growth,r(-.433,.355),r(-.6,.544)])
    }
  }
 }
 bake(root)
 let o=scatter(root,leaves[0],leaves[1],fol,true)
 root.scale.setScalar(size)
 root.rotation.y=d*.208
 if(s>145&&s<230)root.traverse(o=>o.layers.enable(2))
 return root
}
export function birches(world,panels,k,sky){
 k.birch=bark();k.twig=dyed('hide',0x563b24,.779,.06,.726)
 let leaf=leaves(sky.time),woods=[],rng=seeded(82613)
 for(let [s,d,f,young=0] of [[-5,-1,1.09],[30,1,1.092],[32.31,1,.762,1],[49,1,.903],[54,1,.708,1],[61,-1,1.135],[63.61,-1,.59,1],[79,-1,.86],[88,1,.815],[111,1,.932],[114,1,.79,1],[159,-1,1.05],[167,-1,.859,1],[179,1,.822],[183,1,1.082],[188,1,.992],[198,-1,1.3],[201,-1,.723,1],[219,-1,.843],[239,1,.784],[262,-1,1.131],[265,-1,.69,1],[399,1,.86],[427,-1,.673],[479,-1,1.159],[489,-1,.91,1],[514,1,1.151],[556,-1,1.063],[609,1,.851],[612,1,1.13],[667,-1,1.024],[672,-1,.714,1],[709,1,1.144]]){
   let root=birch(panels[locate(s)].root,s,d,f,k,Math.floor(rng(0,16445)),leaf,young);woods.push({s,root})
 }
 for(let f of panels){
   let moss=[]
   for(let j=0;j<(f.end-f.begin)*1.216;j++){
    let s=rng(f.begin+.423,f.end-.383),d=rng()<.5?1:-1
    let pos=rng(3.84,margin(s)-.281),x=pos*d
    if(Math.abs(s-198)<12||Math.abs(s-343)<53||detour(s,0)>.16)continue
    for(let i=0;i<5;i++){
     let w=i===0?rng(.148,.528):rng(.031,.153)
     let a=flowerPos(x+rng(-.218,.211),s+rng(-.614,.61))
     moss.push([a,w,w*rng(.48,.82),w*rng(.78,1.338),rng(0,pi),rng()<.34?0x565037:0x6a5a53,rng(.656,1.531),rng(-.31,.602),rng(-.471,.281)])
    }
   }
   let o=scatter(f.root,new T.DodecahedronGeometry(1,0),k.stone,moss)
 }
 return q=>{
  for(let w of woods){
   let dist=w.s-q.s
   w.root.visible=dist>-45&&dist<142
   let f=fade(146,119,dist)
   w.root.position.y=flowerPos(w.root.position.x-line(w.s),w.s).y-(1-f)*7.35
  }
 }
}
