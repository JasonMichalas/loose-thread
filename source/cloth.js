import {T,V,mat,pi,tau,sin,cos,mix,clamp,sat,seeded,noise} from './foundry.js'
// Pack cavity and gloss response separately. UV v follows the length of the hair or the weave's warp.
const textures=new Map()
export const lightClock={value:0}
function raw(data,n,color=false){
 let t=new T.DataTexture(data,n,n,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=8
 if(color)t.colorSpace=T.SRGBColorSpace
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
export function maps(key){
 if(textures.has(key))return textures.get(key)
 let hair=key==='hair'||key==='bay',wool=key==='wool',cloth=key==='coat'||key==='silk',skin=key==='skin',metal=key==='metal',leather=key==='hide'
 let N=hair||wool||cloth?512:256,pix=N*N
 let height=new Float32Array(pix),col=new Uint8Array(4*pix),nm=new Uint8Array(4*pix),packed=new Uint8Array(4*pix)
 let rand=seeded(18141)
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
   let x=i/N,y=j/N
   let mass=noise(x*8,y*8,8),u=mass-.5,tone=noise(x*32,y*32,32)-.5
   let g=rand()-.5,grain=noise(x*128,y*128,128)-.5
   let a=0,c=0,rough=0
   if(hair){
    let curve=x+.027*u+.0017*sin(y*tau*2+sin(x*tau*5))
    let streak=noise(curve*256,y*16,256)-.5
    let strokes=sin(125*tau*curve+noise(x*32,y*32,32)*7)
    a=(key==='bay'?.13:.31)*streak+.078*strokes+.054*grain
    c=(hair&&key==='bay'?.143:.261)*streak+.143*u+.027*strokes+.049*g+.082*tone
    rough=.116*streak+.205*u+.07*g+.081*tone
   }else if(wool||cloth){
    let r=wool?40:76,h=x*r+.23*tone,l=y*r+.18*u
    let slope=cos(pi*h)*cos(pi*l),twist=sin((h-l)*9.425+u*5)
    let top=(sin(tau*h)+1)*.5,left=(sin(tau*l)+1)*.5
    let current=mix(left,top,.5+slope*.5)
    a=.65*current+.081*twist+.098*g+.05*tone
    c=(current-.5)*.24+.17*grain+.092*u+.068*g
    rough=.18*current+.1*tone
   }else if(metal){
    a=.037*g+.144*(noise(x*256,y*1,256)-.5);c=.078*g+.128*u+.043*tone;rough=.35*grain+.17*u+.05*g
   }else if(skin){
    a=.048*g+.072*grain+.038*tone;c=.06*g+.071*u+.07*tone;rough=.2*grain+.2*u
   }else{
    let crack=Math.pow(Math.abs(grain)*2,2)
    a=.38*crack+.34*tone+.21*grain+.115*g+.146*u
    c=.19*grain+.18*tone+.105*g+.141*u
    rough=.275*grain+.21*u-.16*crack
   }
   height[k]=a
   const byte=a=>Math.round(sat(a)*255),j4=k*4
   col[j4]=byte(.912+c);col[j4+1]=byte(.912+c-.042*u);col[j4+2]=byte(.912+c-.064*u);col[j4+3]=255
   packed[j4]=byte(.959+.37*Math.min(0,a-.09));packed[j4+1]=byte(.796+rough);packed[j4+2]=255;packed[j4+3]=255
 }
 for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k++){
  let id=(x,y)=>(x&(N-1))+N*(y&(N-1))
  let dx=height[id(x-1,y)]-height[id(x+1,y)],dy=height[id(x,y-1)]-height[id(x,y+1)]
  let d=127.5/Math.hypot(dx,dy,1)
  nm.set([128+d*dx,128+d*dy,127+d,255],4*k)
 }
 let q={map:raw(col,N,true),normalMap:raw(nm,N),roughnessMap:raw(packed,N)}
 textures.set(key,q);return q
}
export function dyed(key,color,rough=.89,metal=0,N=.5,shine=.067,back=.018,repeat=[1,1]){
 let data=maps(key),d={...data}
 if(repeat[0]!==1||repeat[1]!==1)for(let k in d){let t=d[k]=d[k].clone();t.repeat.set(...repeat);t.needsUpdate=true}
 let m=mat(color,rough,metal,{...d,normalScale:new T.Vector2(N,N),aoMap:d.roughnessMap,aoMapIntensity:.91})
 let fibre=['hair','bay','wool','silk','coat'].includes(key)
 m.customProgramCacheKey=()=>fibre?'dyedFibre':'dyedGrain'
 m.onBeforeCompile=s=>{
  s.uniforms.nap={value:new T.Vector2(shine,back)}
  s.fragmentShader='uniform vec2 nap;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 wN=inverseTransformDirection(normal,viewMatrix);
  vec3 wV=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
  vec3 sun=normalize(vec3(-.414,.274,.875));
  float rim=pow(1.-clamp(dot(wN,wV),.0,1.),3.8);
  vec3 tint=mix(vec3(.64,.77,1.),vec3(1.,.72,.35),smoothstep(-.4,.51,dot(wN,sun)));
  outgoingLight+=nap.x*tint*rim;
  outgoingLight+=nap.y*vec3(1.,.35,.098)*rim*max(.0,dot(-wN,sun));
  ${fibre?`vec3 strand=inverseTransformDirection(normalize(tbn[1]),viewMatrix);
  vec3 hf=normalize(wV+sun);
  float st=dot( strand, hf );
  float sheen=pow(max(.0001,1.-st*st),12.)*pow(max(0.,dot(wN,hf)),3.6);
  outgoingLight+=vec3(.093,.081,.072)*sheen*(.16+.84*max(.0,dot(wN,sun)))*(.15+.85*roughness);`:''}
  #include <opaque_fragment>`)
 }
 return m
}
export function stable(){
 let k={
 bay:dyed('bay',0x643325,.777,.006,.56,.132,.096),shadow:dyed('bay',0x4c261c,.87,.014,.43,.073,.12),black:dyed('hair',0x26171b,.78,0,.49,.068,.096),
 dark:dyed('hair',0x301b17,.87,0,.54,.04,.12),curl:dyed('hair',0x563027,.83,0,.49,.071,.153),tip:dyed('hair',0x89503c,.91,0,.4,.084,.144),
 cream:dyed('bay',0xffe6bc,.89,.02,.59,.096,.178),grey:dyed('hide',0x564647,.86,0,.44,.037,.036),hoof:dyed('hide',0x31282a,.73,0,.54,.038,.035),
 brass:dyed('metal',0xd99842,.52,.73,.32,.052,0),glint:mat(0xffda83,.34,.55),ring:mat(0xb7b9b1,.38,.72),lip:mat(0x261e1d,.78),hole:mat(0x180f11,.98),
 rim:dyed('skin',0x553532,.83,0,.37,.043,.31),eye:mat(0x170e0a,.143,.19),caramel:mat(0x452416,.319,.07),sparkle:mat(0xfffce4,.31,0,{emissive:0x9d8d79}),
 bridle:dyed('hide',0x4b261d,.77,.081,.67,.041,0),saddle:dyed('hide',0x8d4023,.72,.066,.69,.08,0),welt:dyed('hide',0xbe713f,.77,.02,.55,.067,.04),
 plaid:dyed('wool',0xa92d23,.98,.014,.64,.053,.17),flax:dyed('wool',0xf3cb84,.93,.01,.46,.085,.29),
 }
 return k
}
