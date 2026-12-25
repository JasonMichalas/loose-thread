import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade} from './foundry.js'
import {grid} from './forms.js'
import {lightProbe,highlands} from './highland.js'
export const dusk=V(-.414,.274,.875).normalize()
export const pale=0xffdb94
function cloudField(){
 const n=512,data=new Uint8Array(n*n*4)
 for(let y=0,d=0;y<n;y++)for(let x=0;x<n;x++){
   let f=(a,b)=>noise(x*a/n,y*b/n,a)
   let a=f(8,8),b=f(16,16),c=f(32,32),l=f(64,64),h=f(128,128),j=f(256,256)
   data[d++]=255*(.479*a+.246*b+.142*c+.077*l+.04*h+.016*j)
   data[d++]=255*(.486*b+.257*c+.145*l+.074*h+.038*j)
   data[d++]=255*(.523*c+.246*l+.148*h+.083*j)
   data[d++]=255
 }
 let q=new T.DataTexture(data,n,n,T.RGBAFormat)
 q.wrapS=q.wrapT=T.RepeatWrapping;q.generateMipmaps=true
 q.minFilter=T.LinearMipmapLinearFilter;q.magFilter=T.LinearFilter;q.needsUpdate=true
 return q
}
export function outdoors(world,master){
 const seed=seeded(572),skyMap=cloudField()
 const time={value:0},place={value:0},colors={value:new T.Color(0xf7ceb1)}
 let material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{polar:{value:lightProbe},clock:time,clouds:{value:skyMap},sunDir:{value:dusk}},
 vertexShader:`
 varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 uniform sampler2D polar; uniform float clock; uniform sampler2D clouds; uniform vec3 sunDir; varying vec3 ray;
 vec3 field(vec2 p){
   vec3 g=texture2D(clouds,.417*p).gbr;
   vec2 flow=p+.121*(g.zy-.5)+.028*(texture2D(clouds,1.56*p).yz-.5);
   vec3 m=texture2D(clouds,flow).rgb;
   return .735*m+.265*texture2D(clouds,flow*2.83+.224).rgb;
 }
 void main(){
  vec3 d=normalize(ray);float up=d.y,l=max(0.,dot(d,sunDir));
  float alt=asin(clamp(up,-.999,.999)),az=atan(d.x,d.z)+.442+clock*.00085;
  float h=alt*.72-.108;
  vec2 st=vec2(.612793+az*.15915494,.5+max(.0,h)*.31830989);
  vec3 col=texture2D(polar,st).rgb;
  float heat=pow(l,6.);
  col=mix(col,vec3(dot(col,vec3(.265,.64,.095))),.102)*mix(vec3(1.48,1.19,.967),vec3(.66,.805,1.09),smoothstep(.012,.43,up));
  vec3 horizon=mix(vec3(.528,.663,.766),vec3(2.431,1.457,.674),heat);
  col=mix(horizon,col,smoothstep(.05,.301,up));
  col+=vec3(1.18,.62,.284)*pow(l,21.)+vec3(6.,4.1,2.4)*pow(l,420.);
  col+=vec3(33.,26.,18.)*smoothstep(.99989,.999966,l);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 let shell=mesh(world,new T.SphereGeometry(1604,38,25),material,0,0,0,false);shell.renderOrder=990;shell.frustumCulled=false
 // A procession of distant ridges around the shallow glacial pan.
 let ridgeLine=highlands(world)
 // Real scene plane in the basin with projected step rings.
 const wakes=Array.from({length:8},()=>new T.Vector4(5000,5000,0,0))
 const floor=new T.ShaderMaterial({uniforms:{clock:time,clouds:{value:skyMap},sunDir:{value:dusk},swell:{value:wakes}},
 vertexShader:`varying vec3 worldPos;void main(){worldPos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(worldPos,1.);}`,
 fragmentShader:`uniform float clock;uniform vec3 sunDir;uniform sampler2D clouds;uniform vec4 swell[8];varying vec3 worldPos;
 void main(){
   vec3 v=cameraPosition-worldPos;float dist=length(v);v/=dist;
   vec2 p=worldPos.xz;
   vec3 curl=texture2D(clouds,p*.0034).rgb;
   float a=texture2D(clouds,p*.035+vec2(.003,.001)*clock).g;
   float b=texture2D(clouds,p*vec2(.006,.057)-vec2(.002,.003)*clock).b;
   float lake=smoothstep(.29,.663,curl.x*.686+curl.y*.314);
   float shadow=0.,r=0.;
   for(int i=0;i<8;i++){
     vec2 d=(p-swell[i].xy);float l=length(d);float x=l-4.-swell[i].z*10.;
     r+=cos(2.3*x)*exp(-x*x*.37-swell[i].z*.56);
     shadow+=exp(-dot(d,d)*.012)*swell[i].w;
   }
   vec3 norm=normalize(vec3(a*.119-.063+r*.065,1.,b*.164-.084+r*.082));
   vec3 refl=reflect(-v,norm);float lit=max(0.,dot(sunDir,refl));
   vec3 water=mix(vec3(.218,.142,.237),vec3(.836,.525,.381),.3+pow(1.-v.y,3.)*.63);
   vec3 col=mix(vec3(.377,.18,.264)*(.68+curl.z),water,lake);
   col+=vec3(3.7,1.75,.654)*lake*(pow(lit,141.)+.152*pow(lit,11.))+r*.067;
   col*=1.-.73*clamp(shadow,0.,1.);
   col=mix(col,vec3(.94,.571,.467),smoothstep(66.,403.,dist)*.96);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`})
 let basin=pane(world,floor,0,-38,0,1344,2066,-pi/2);basin.receiveShadow=basin.castShadow=false;basin.renderOrder=100
 const sun=new T.DirectionalLight(0xffddaf,4.13),sky=new T.HemisphereLight(0xd4e7ff,0xe5ccab,1.58)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(master?4096:2048)
 Object.assign(sun.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:1.55,far:132})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.0032;sun.shadow.bias=-.000049
 let fill=new T.DirectionalLight(0xc8e2ff,.834);fill.position.set(.416,.384,-.91)
 world.add(sun,sun.target,sky,fill)
 world.background=colors.value
 world.fog=new T.FogExp2(0xadbabe,.00694)
 return {time,wakes,skyMap,sun,update(q,m,camera){
  time.value=q.t
  shell.position.copy(camera.position)
  ridgeLine(q.s)
  let center=V(m.x,m.y+1,q.s+4.3)
  let unit=28/sun.shadow.mapSize.x
  center.set(Math.round(center.x/unit)*unit,Math.round(center.y/unit)*unit,Math.round(center.z/unit)*unit)
  sun.target.position.copy(center);sun.position.copy(center).addScaledVector(dusk,69.8)
 }}
}
