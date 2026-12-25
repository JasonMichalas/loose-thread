import {refresh} from './refresh.js'
import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread,oval,bake,rod,drum,box} from './foundry.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {grid} from './forms.js'
import {dyed} from './cloth.js'
import {line,level,margin,pond,drift,detour,hurdles,knots,fields,pointAt,locate,cuts,gap,bypass} from './route.js'
import {dusk} from './dusk.js'
import {stones} from './fences.js'
import {scatter} from './heath.js'
const flow=`
 uniform float passage;
 uniform vec4 dents[10];
 uniform vec3 shift;
 float spray(vec2 p,out vec2 d){
  d=vec2(0.);
  float cap=0.;
  for(int i=0;i<10;i++){
    vec2 delta=p-dents[i].xy;
    float t=dents[i].z;
    float r=length(delta);
    float v=r-.09-1.09*t;
    float amp=exp(-19.*v*v-3.77*t)*dents[i].w;
    cap+=amp*(.5+.5*cos(v*31.));
    d+=delta/max(.05,r)*sin(31.*v)*amp;
  }
  return cap;
 }
 vec2 curl(vec2 p){
  float t=passage;
  return vec2(sin(p.x*3.4+p.y*1.41+t*1.85)+cos(p.x*2.7+p.y*3.6-t*2.34),cos(p.y*1.63-p.x*1.9-t*1.74)+sin(p.y*3.52+p.x*2.81+t*1.21));
 }
`
function caustic(m,uniform){
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniform)
   s.vertexShader='varying vec3 location;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n location=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='varying vec3 location;\n'+flow+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 p=location.xz-shift.xz,off;
   float f=spray(p,off);vec2 rip=curl(p);
   vec2 v=p*13.4+rip*2.13+off*1.082;
   float caustic=pow(max(0.,1.-abs(.51*sin(v.x)+.43*cos(v.y+.66*passage))),9.);
   outgoingLight+=vec3(.317,.252,.146)*caustic*(.746+f);
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=> 'wetbed'
}
export function loch(scene,panels,sky,horse,master){
 const fi=locate(198),f=panels[fi],root=group(f.root),r=seeded(88)
 const dents=Array.from({length:10},()=>new T.Vector4(0,0,9,0))
 const uniforms={dents:{value:dents},shift:{value:f.root.position},passage:sky.time}
 let stone=dyed('hide',0xc6ba9e,.96,.002,.711),poses=[]
 caustic(stone,uniforms)
 for(let i=0;i<2166;i++){
   let x=r(-11.82,11.82),s=r(187.59,209.301),w=r(.044,.231)
   let h=w*r(.172,.44)
   if(Math.abs(x)>2.71&&r()<.136)h*=2.89
   if(Math.abs(x)>margin(s)*.84)continue
   let c=[0x554847,0x554835,0x743c26,0x23505b,0x676958,0x88857a,0x867159,0x526557][i%8]
   poses.push([V(line(s)+x,level(s)+.006,s),w,h,w*r(.647,1.26),r(0,6.12),c,r(.61,1.83)])
 }
 let bed=stones(root,{stone},r,poses)
 bed.castShadow=false
 let waterGeo=grid(15,76,(u,v)=>{
   let s=185.526+24.953*v
   let w=margin(s)*.875*fade(0,.122,v)*fade(1,.914,v)
   return V(line(s)+(u*2-1)*w,-s,0)
 },true)
 let reflector=new Reflector(waterGeo,{textureWidth:master?1512:554,textureHeight:master?846:312,multisample:master?2:0,clipBias:.000016,color:0xffffff,
 shader:{name:'Spring ford',uniforms:Reflector.ReflectorShader.uniforms,vertexShader:`
 uniform mat4 textureMatrix;
 varying vec3 pos;
 varying vec4 refl;
 void main(){vec4 p=vec4(position,1.);pos=(modelMatrix*p).xyz;refl=textureMatrix*p;gl_Position=projectionMatrix*modelViewMatrix*p;}`,
 fragmentShader:`
 #include <common>
 uniform sampler2D tDiffuse;
 uniform vec3 sun;uniform float distanceFade;
 uniform sampler2D grain;
 varying vec4 refl;
 varying vec3 pos;
 `+flow+`
 void main(){
  vec3 v=normalize(cameraPosition-pos);
  vec2 p=pos.xz-shift.xz,off;
  float foam=spray(p,off);
  vec2 churn=curl(p);
  vec2 fine=texture2D(grain,p*.107+vec2(.036,-.018)*passage).yz-.5;
  vec2 curr=churn*.007+fine*.113+off*.143;
  vec3 N=normalize(vec3(curr.x,1.,curr.y));
  float f=.121+.857*pow(1.-clamp(dot(N,v),0.,1.),4.);
  vec2 co=clamp(refl.xy/refl.w+curr*vec2(.152,.299),.002,.998);
  vec3 sky=texture2D(tDiffuse,co).rgb;
  float glint=max(0.,dot(reflect(-v,N),sun));
  vec3 water=mix(vec3(.026,.197,.181),sky,.22+.71*f);
  water+=vec3(3.1,2.1,1.283)*pow(glint,203.);
  water=mix(water,vec3(1.,.992,.86),clamp(.6*foam,.0,.757));
  gl_FragColor=vec4(water,distanceFade*min(.973,.365+f*.661+foam*.384));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`}})
 reflector.rotation.x=-pi/2;reflector.position.y=.631
 let m=reflector.material
 Object.assign(m.uniforms,uniforms,{distanceFade:{value:1},sun:{value:dusk},grain:{value:sky.skyMap}})
 m.side=T.DoubleSide;m.transparent=true;m.depthWrite=false;reflector.renderOrder=2
 root.add(reflector)
 reflector.camera.layers.set(2)
 horse.root.traverse(o=>o.layers.enable(2))
 for(let a of scene.children)if(a.renderOrder===990||a.isLight)a.layers.enable(2)
 let sparkle=new T.MeshBasicMaterial({color:0xffe6c1})
 let pearl=new T.MeshPhongMaterial({color:0xb6dfd6,emissive:0x36525d,specular:0xffffff,shininess:54,transparent:true,opacity:.728,depthWrite:false})
 let drop=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),pearl,670)
 let sun=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),sparkle,270)
 drop.frustumCulled=sun.frustumCulled=false;drop.renderOrder=3;root.add(drop,sun)
 let dummy=new T.Object3D()
 let beads=Array.from({length:61},(_,i)=>({x:r(.238,3.27)*(i%2?1:-1),z:r(-2.87,1.48),vy:r(1.33,4.27),t:r(-.067,.022),radius:r(.008,.037),j:i%5===3}))
 let splashes=Array.from({length:4},(_,i)=>{
 const sea=new T.MeshPhongMaterial({color:0xc2ece9,emissive:0x385b56,specular:0xffffff,transparent:true,side:T.DoubleSide,depthWrite:false,shininess:54})
 let wave=grid(36,6,()=>V())
 let o=mesh(root,wave,sea,0,0,0,false);o.renderOrder=4;o.frustumCulled=false
 return {o,sea,attr:wave.attributes.position,wave}
 })
 function crestAt(e,dt,x,z){
  let {o,sea,attr,wave}=splashes[e.leg]
  if(dt>.287||o.visible)return
  let t=Math.max(0,dt+.016),speed=e.leg>=2?1:.821
  let factor=fade(0,.044,t)*(1-fade(.13,.337,t))
  sea.opacity=.544*factor
  o.visible=true;o.position.set(x,.629,z)
  for(let i=0,k=0;i<7;i++)for(let j=0;j<=36;j++){
    let f=i/6,a=j*tau/36,l=sin(a)*.5+.5,twist=sin(a*11+e.leg+t*6.4)
    let r=.08+.27*f*f+t*1.04+.026*twist
    let h=f*factor*speed*(.063+.096*l+.044*sin(a*7)+.049*twist+.046*sin(a*3+e.leg))
    attr.setXYZ(k++,sin(a)*r*(.73+.51*t),h,cos(a)*r*.9-t*.67)
  }
  attr.needsUpdate=true;refresh(wave)
 }
 return {reflector,update(q,log,b){
  root.visible=q.s>123&&q.s<261
  m.uniforms.distanceFade.value=fade(124,159,q.s)*fade(256,224,q.s)
  if(!root.visible)return
  for(let ring of splashes)ring.o.visible=false
  let c=0,ni=0,no=0
  for(let i=log.length-1;i>=0&&c<10;i--){
   let e=log[i]
   if(e.t>q.t)continue
   if(q.t-e.t>1.15)break
   if(e.name!=='hoof'||e.surface!=='wet')continue
   let u=q.t-e.t,s=drift(fi,e.t)
   let x=line(e.s-s.s)+e.hx,z=e.s-s.s+e.hz
   crestAt(e,u,x,z)
   let datum=dents[c++]
   datum.set(x,z,u,1-fade(.641,1.067,u))
   if(u>.891)continue
   for(let p of beads){
    let t=u-p.t,y=.631+t*(p.vy-5.22*t)
    if(t<0||y<.625)continue
    let d=e.leg%2?1:-1
    dummy.position.set(x+(d*1.07+p.x)*t,y,z+p.z*t)
    dummy.scale.set(p.radius*.766,p.radius*(1.9-1.0*t),p.radius*.761)
    dummy.rotation.set(t*9.38,p.x+t*6,-p.z*.27+t*1.38)
    dummy.updateMatrix()
    if(p.j)sun.setMatrixAt(ni++,dummy.matrix);else drop.setMatrixAt(no++,dummy.matrix)
   }
  }
  if(q.s>186.7&&q.s<208.3&&b){
   for(let i=0;i<4;i++){
    let h=b.legs[i]
    if(h.ground||h.p<.81||h.sole.y>.155)continue
    let v=horse.root.localToWorld(h.sole.clone()).sub(f.root.position)
    if(v.y>.648)continue
    crestAt({leg:i},(.642-v.y)*.334,v.x,v.z)
   }
  }
  while(c<10)dents[c++].set(0,0,9,0)
  drop.count=no;sun.count=ni
  drop.instanceMatrix.needsUpdate=sun.instanceMatrix.needsUpdate=true
 }}
}
