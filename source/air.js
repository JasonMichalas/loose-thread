import {T,V,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump} from './foundry.js'
import {line,level,margin,pointAt} from './route.js'
import {dusk} from './dusk.js'
// Single-scattering approximation inside the loom. Project the reeds and the moving
// batten along the key direction. The finite volume is accumulated in view slices.
function shafts(world,light,s,i){
 let axis=V(line(s),level(s),s)
 let G=new T.BoxGeometry(31,21,24)
 let m=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{lamp:{value:dusk},base:{value:axis},cloud:{value:light.skyMap},clk:light.time,open:{value:0},offset:{value:0}},
  vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`varying vec3 wp;uniform vec3 lamp,base;uniform sampler2D cloud;uniform float clk,open,offset;
  void main(){
   vec3 dir=normalize(wp-cameraPosition),c=cameraPosition-base;
   vec3 r=1./(dir+.000001),p=r*c,w=abs(r)*vec3(15.5,10.5,12.);
   vec3 a=-w-p,b=w-p;float beg=max(.25,max(max(a.x,a.y),a.z)),end=min(42.,min(min(b.x,b.y),b.z));
   if(end<=beg)discard;
   // Shade entrance faces until the camera crosses into the volume.
   if(gl_FrontFacing==(max(max(a.x,a.y),a.z)<.05))discard;
   float len=end-beg;
   float k=1./lamp.z;
   float trace=0.;
   for(int j=0;j<14;j++){
    float ft=(float(j)+.5)/14.;
    vec3 loc=c+(beg+ft*len)*dir+vec3(0.,6.,-9.);
    vec3 pole=loc+lamp*(offset-loc.z)*k;
    float horizontal=1.-smoothstep(8.7,11.7,abs(pole.x));
    float high=smoothstep(open+.25,open+2.,pole.y)*(1.-smoothstep(10.,12.32,pole.y));
    float mask=1.-smoothstep(.0,.175,abs(fract(pole.x/.839)-.5));
    float trunc=smoothstep(1.,4.7,loc.y)*(1.-smoothstep(9.25,12.7,loc.y))*smoothstep(-21.,-12.,loc.z)*(1.-smoothstep(-2.,1.,loc.z));
    trace+=horizontal*high*mask*trunc;
   }
   vec2 st=(wp.xz+wp.y)*.021+vec2(.007*clk,0.);
   float g=texture2D(cloud,st).g;
   float phase=pow(max(0.,dot(dir,lamp)),3.6);
   float lum=trace*(len/14.)*(.25+.75*phase)*(.01+.019*g)*(1.-smoothstep(13.,47.,beg));
   gl_FragColor=vec4(vec3(1.,.727,.411),lum);
  }`})
 let o=mesh(world,G,m,axis.x,axis.y+6,axis.z-9,false);o.renderOrder=3
 return q=>{
  o.visible=Math.abs(q.s-s+9)<39
  let near=bump(q.s,s-5,s+12,14.4)
  m.uniforms.open.value=5.781+1.543*sin(q.t*2.684+i)+3.827*near
  m.uniforms.offset.value=-.84*sin(q.t*2.684+i-.286)
 }
}
// Flecks are distributed at world-space addresses. They cross the sunlight
// at their own speed so a turning lens cannot drag them across the background.
function lint(world,light){
 let positions=[],seed=seeded(32390)
 let randoms=[]
 for(let i=0;i<8900;i++){
   let z=seed(-10,712),x=seed(-18,18),h=seed(.268,9.3),p=seed()
   positions.push(x+line(z),level(z)+h,z);randoms.push(p,seed(),seed())
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('fuzz',new T.Float32BufferAttribute(randoms,3))
 let m=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 uniforms:{clk:light.time,pixels:{value:1},src:{value:dusk}},
 vertexShader:`uniform float clk,pixels;uniform vec3 src;attribute vec3 fuzz;varying float ink;
 void main(){
  vec3 p=position;
  p.x+=sin(position.z*1.1+clk*.89)+cos(position.y*1.33+clk*.39);
  p.y+=.31*sin(position.x+clk*(1.+fuzz.z));
  p.z+=.234*cos(position.z*1.681+clk);
  vec3 ray=p-cameraPosition;float d=length(ray);
  float glint=pow(max(0.,dot(src,ray/d)),5.);
  ink=smoothstep(1.33,4.,d)*(1.-smoothstep(7.,23.,d))*(.23+.72*glint)*smoothstep(.162,.998,fuzz.x)*(.78+.22*sin(3.*clk+position.z));
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp((8.+fuzz.y*18.)/max(2.,d),1.,6.)*pixels;
 }`,
 fragmentShader:`varying float ink;
 void main(){vec2 v=gl_PointCoord*2.-1.;gl_FragColor=vec4(1.,.801,.454,ink*(1.-smoothstep(.02,1.,dot(v,v))));}`})
 let o=new T.Points(g,m);o.renderOrder=6;world.add(o);o.frustumCulled=false
 return m
}
export function lateSun(world,light,renderer){
 let comb=[326,387,459].map((s,i)=>shafts(world,light,s,i))
 let pollen=lint(world,light)
 return q=>{
  pollen.uniforms.pixels.value=renderer.domElement.height/820
  for(let f of comb)f(q)
 }
}
