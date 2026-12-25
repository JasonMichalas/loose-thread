import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread} from './foundry.js'
import {grid} from './forms.js'
import {knit} from './seam.js'
import {peat,fibres,soil} from './highland.js'
import {dyed} from './cloth.js'
import {fields,line,level,margin,pond,drift,detour,hurdles,knots} from './route.js'
import {bank,clothes,inLoom} from './grade.js'
export {bank,clothes,inLoom}
export function tuft(s,x){
 return level(s)+bank(s,x)
}
export const flowerPos=(x,s)=>V(line(s)+x,tuft(s,x),s)
function fleece(){
 let m=dyed('wool',0xfffafa,.955,.004,.822,.039,.159)
 m.vertexColors=true;m.side=T.DoubleSide
 let base=m.onBeforeCompile
 m.customProgramCacheKey=()=> 'sward'
 m.onBeforeCompile=s=>{
  base(s)
  s.uniforms.sod={value:peat};s.uniforms.grit={value:fibres};s.uniforms.dryness={value:soil}
  s.vertexShader='varying vec2 border; attribute vec2 ab;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n border=ab;')
  s.fragmentShader='uniform sampler2D sod,grit,dryness; varying vec2 border;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float x=abs(border.x),d=border.y;
   float chevron=abs(fract(d*.712)-.5);
   float path=abs(x-2.27);
   float line1=1.-smoothstep(.016,.047,path);
   float edge=1.-smoothstep(.031,.062,abs(path-.129));
   float dots=1.-smoothstep(.043,.077,length(vec2(abs(fract(d*1.424)-.5)*.51,path-.27)));
   float nom=1.-smoothstep(.027,.051,abs(x-2.69-chevRon*.49));
   float fadeDetail=1.-smoothstep(.021,.23,fwidth(x));
   float silk=max(max(edge*.62,line1),max(nom*.86,dots))*fadeDetail;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.343,.066),silk*.79);
   float region=1.-smoothstep(.056,.136,abs(x-.85));
   diffuseColor.rgb*=1.-region*.09;
   float runner=1.-smoothstep(1.15,2.06,x+.116*sin(d*2.35)+.083*sin(d*6.14));
   float woven=max(smoothstep(263.,284.,d)*(1.-smoothstep(390.,411.,d)),smoothstep(539.,569.,d)*(1.-smoothstep(605.,635.,d)));
   vec2 turfUV=border*.126;
   vec3 bed=texture2D(sod,turfUV).rgb;
   vec3 dirt=texture2D(sod,mat2(.73,.68,-.68,.73)*turfUV*3.3).rgb;
   float moss=dot(bed,vec3(.25,.55,.2));
   vec3 track=vec3(.30,.206,.104)*(.294+moss*2.61+1.79*dirt.g);
   vec3 tussock=mix(bed*vec3(.73,.893,.635),vec3(.186,.203,.071)*(.45+2.7*moss),.65);
   vec3 sodLayer=mix(tussock,track,runner);
   float pathEdge=smoothstep(.04,.31,abs(x-2.27));
   float natural=(1.-woven)*(.89-.15*(1.-pathEdge))*(1.-smoothstep(.76,1.,x/10.));
   diffuseColor.rgb=mix(diffuseColor.rgb,sodLayer,natural);
   diffuseColor.rgb*=1.-.26*region*runner;
   diffuseColor.rgb*=.856+.212*texture2D(dryness,turfUV).r;
   `.replace('chevRon','chevron')).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 turfN=texture2D(grit,turfUV).xyz*2.-1.;
   normal=normalize(mix(normal,normalize(tbn*vec3(turfN.xy*.86,turfN.z)),natural));
   `)
 }
 return m
}
const dark=new T.Color(0x284633),clover=new T.Color(0x85a359),rock=new T.Color(0x958477),flax=new T.Color(0xd0a361),moor=new T.Color(0x7b8637),thatch=new T.Color(0xb88d58),lake=new T.Color(0x375050)
function dye(x,s){
 let u=noise(.91*x,.414*s),v=noise(.38*x,.122*s),t=noise(x*4.38,s*3.23),w=noise(x*1.72,s*1.23)
 let a=Math.abs(x),m=clothes(s),centre=fade(2.238,1.327,a+u*.36+v*.283)
 let c=dark.clone().lerp(clover,.8*v+.34*(u-.5)+.37*(w-.5))
 c.lerp(moor,.74*noise(x*.241,s*.071))
 c.lerp(thatch,.44*centre*(.63+u*.66+.484*t))
 c.lerp(flax,.19*centre+.137*w)
 c.multiplyScalar(.567+.427*v+.19*w+.282*t)
 if(a>2.42)c.multiplyScalar(1-.245*fade(2.42,3.8,a))
 if(m>0){
   let ix=Math.floor(a*3.86)+Math.floor(s*1.67)
   let tartan=[0xab3030,0x762430,0x6e2b37,0x6a3441,0x763043,0xb56133,0x2d564e,0x492642]
   let per=Math.abs(a+.02*sin(s*.354)-.29*Math.abs((s%2)-1))
   let col=tartan[(Math.floor(per*4.14))%8]
   let stripe=Math.abs(s%1.35-.675)<.176
   c.lerp(new T.Color(stripe?0xbc743c:col),m*.89)
 }
 if(inLoom(s)>.001)c.lerp(new T.Color(0x925332).multiplyScalar((s%.69)<.144?.463:1.074),inLoom(s)*.83)
 if(pond(s)>0)c.lerp(lake,.87*pond(s))
 return c
}
function practiceMark(s){
 for(let h of hurdles)if(h.s-s>2&&h.s-s<14)return bump(h.s-s,5.6,9.78,1.74)
 return 0
}
function grassRoad(p,f,m){
 let n=62,L=f.end-f.begin,k=Math.ceil(L*3.14),tint=[],ab=[]
 let g=grid(n,k,(u,v)=>{
   let s=f.begin+v*L,a=margin(s),r=2*u-1,x=(Math.abs(r)<.78?r*4.764:Math.sign(r)*mix(3.716,a,(Math.abs(r)-.78)/.22))
   let c=dye(x,s),d=practiceMark(s),edge=Math.abs(r)>.916
   if(edge)c.lerp(new T.Color(0x9f302a),.84)
   if(Math.abs(r)>.967)c.lerp(flax,.98)
   if(d)c.lerp(flax,d*(.319+.541*fade(1.63,2.26,Math.abs(x))))
   ab.push(x,s);tint.push(c.r,c.g,c.b)
   return flowerPos(x,s)
 },true)
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.setAttribute('ab',new T.Float32BufferAttribute(ab,2))
 for(let i=0;i<ab.length;i+=2)g.attributes.uv.setXY(i/2,ab[i]/2.42,ab[i+1]/2.42)
 let o=mesh(p,g,m);o.castShadow=false
}
function edge(p,f,m){
 for(let side of [-1,1]){
 let n=Math.ceil((f.end-f.begin)*2.65),h=19
 let colors=[]
 let g=grid(n,h,(u,v)=>{
   let s=mix(f.begin,f.end,u),x=margin(s)*side,swell=bank(s,x),w=.5+.38*sin(s*4.13)+.12*sin(s*7)
   let p=V(line(s)+x+side*(.21*sin(v*pi)+.14*w),level(s)+swell-(.177+v*2.7+.26*sin(v*pi*2)-.24*w*v),s)
   p.y+=.21;p.x-=side*.09
   let c=v<.13?0xc57934:v<.2?0x472532:v<.315?0xc84528:v<.36?0xd39b44:v<.74?0x5d2739:v<.84?0xc18a45:v<.93?0x95322b:0x33172a
   let d=new T.Color(c).multiplyScalar(.69+.31*w)
   colors.push(...d.toArray())
   return p
 },side<0,n*.097,2)
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh(p,g,m).castShadow=false
 }
}
export function meadows(scene){
 let cloth=fleece(),hem=dyed('wool',0xffffff,.924,.01,.514,.064,.15);hem.vertexColors=true;hem.side=T.DoubleSide;knit(cloth);knit(hem)
 let panels=fields.map(f=>{
   let root=group(scene)
   grassRoad(root,f,cloth)
   edge(root,f,hem)
   return {...f,root}
 })
 return {panels,update(q){
  for(let f of panels){
   let p=drift(f.i,q.t)
   f.root.position.set(p.x,p.y,p.s)
   f.root.visible=f.end>q.s-125&&f.begin<q.s+326
  }
 }}
}

