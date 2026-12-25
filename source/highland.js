import {T,V,noise,tau,fade,sin,cos,group,mesh} from './foundry.js'
import {grid} from './forms.js'
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js'
import sunrise from './scans/kloppenheim_06_puresky.hdr'
import stone from './scans/rock_face_03Diffuse.jpg'
import limestone from './scans/rock_face_03nor_gl.jpg'
import turf from './scans/aerial_grass_rock.jpg'
import on from './scans/aerial_grass_rockn.jpg'
import ro from './scans/aerial_grass_rockr.jpg'
import skin from './scans/iona.jpg'
function radiance(bytes){
 const f=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))
 const src=new RGBELoader().parse(f.buffer)
 const o=new T.DataTexture(src.data,src.width,src.height,T.RGBAFormat,src.type)
 o.colorSpace=T.LinearSRGBColorSpace;o.magFilter=o.minFilter=T.LinearFilter
 o.flipY=true;o.wrapS=T.RepeatWrapping;o.needsUpdate=true
 return o
}
export const lightProbe=radiance(sunrise)
let done=[]
function layer(source,rgb=false){
 const image=new Image(),o=new T.Texture(image)
 o.wrapS=o.wrapT=T.RepeatWrapping;o.anisotropy=6
 if(rgb)o.colorSpace=T.SRGBColorSpace
 image.src='data:image/jpeg;base64,'+source
 done.push(image.decode().then(()=>{o.needsUpdate=true}))
 return o
}

export const crag=layer(stone,true),schist=layer(limestone),peat=layer(turf,true),fibres=layer(on),soil=layer(ro),dermis=layer(skin,true)
export const scanned=Promise.all(done)
// Radially warped, layered corries with chipped rock shelves and late spring snow.
export function highlands(world){
 const ranges=[]
 for(let j=0;j<3;j++){
   let radius=[230,392,638][j],offset=j*147
   let attributes=[]
   let g=grid(1490,44,(u,t)=>{
     let a=tau*u,xx=sin(a),zz=cos(a)
     let sample=(f,x=0,z=0)=>noise(f*xx+x+offset,f*zz+z+offset*.57)
     const sweep=sample(2.4),plate=sample(5.2,0,13),warp=sample(13.45,0,3),rise=(1-t)
     let theta=a+rise*.14*(plate-.15)+.018*rise*(2*warp-1)
     let width=.52+.48*t,x=sin(theta)*width,z=cos(theta)*width
     let off=offset+3.16,swale=sample(8,3,7)
     const f=(k,drift)=>noise(off+x*k+rise*drift*k,off+z*k+.11*drift*k)
     let rift=1-Math.abs(2*f(6.7,.06)-1)
     let gorge=1-Math.abs(2*f(16,.095)-1)
     let spur=1-Math.abs(2*f(41,.16)-1)
     let frac=f(104,.12),grit=f(247,.204),ridge= .543*sweep+.45*plate+.146*swale+.076*warp
     let broken=(rift-.53)*.177+(gorge-.53)*.102+(spur-.51)*.055+(frac-.5)*.03+(grit-.5)*.017
     let relief=(ridge-.525+broken)*[72,147,231][j]
     let y=-54+(55+relief+[0,19,53][j])*t**1.56+(6+7*j)*sin(t*3.14159)*(gorge*.31+spur*.19+rift*.5-.52)
     let r=radius*(.54+.46*t+.056*warp+.07*plate)-2.4*spur-4.9*gorge-10*rift
     attributes.push(y, .75*gorge+.25*rift, frac)
     return V(r*xx,y,r*zz)
   },true)
   g.setAttribute('ridge',new T.Float32BufferAttribute(attributes,3))
   let rock=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{texture0:{value:crag},rockN:{value:schist},range:{value:j}},
   vertexShader:`
    attribute vec3 ridge;
    varying vec3 vP,vN,vR;
    void main(){vP=position;vR=ridge;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
   fragmentShader:`
    varying vec3 vP,vN,vR;
    uniform sampler2D texture0,rockN;
    uniform float range;
    void main(){
     vec3 n=normalize(vN);
     if(dot(vP,n)>0.)n=-n;
     vec2 st=vec2(atan(vP.x,vP.z)*19.09859,vP.y*.037);
     vec3 limestone=texture2D(texture0,st).rgb;
     vec3 d=texture2D(rockN,st).xyz*2.-1.;
     float rock=dot(limestone,vec3(.39,.42,.19));
     float rain=texture2D(texture0,st*vec2(.31,.28)+.26).g;
     vec3 light=normalize(vec3(-.414,.274,.875));
     vec3 B=normalize(cross(n,vec3(0.,1.,.04)));
     vec3 m=normalize(n+.4*(B*d.x+cross(n,B)*d.y));
     float lightness=clamp(dot(light,m)*.91+.14,.0,1.);
     vec3 stone=mix(vec3(.048,.06,.085),vec3(.269,.205,.157),clamp(rock*2.8+.16*rain,0.,1.));
     vec3 fell=mix(vec3(.057,.074,.042),vec3(.184,.159,.058),smoothstep(.056,.353,rain));
     stone=mix(stone,fell,smoothstep(.262,.829,n.y)*(1.-smoothstep(15.,56.,vP.y)));
     float snow=smoothstep(84.,124.,vP.y-16.*sin(st.x*.68)+m.y*18.-vR.y*26.+28.*rain+rock*37.)*smoothstep(.028,.394,m.y);
     stone=mix(stone,vec3(.88,.897,.911),snow);
     vec3 c=stone*(vec3(.36,.485,.692)+vec3(1.71,1.137,.69)*lightness)*(.62+.52*vR.y);
     float sun=max(.0,dot(normalize(vP),light));
     vec3 haze=mix(vec3(.33,.404,.512),vec3(1.23,.77,.419),pow(sun,5.));
     float fog=clamp(.109+.127*range+.746*exp(-max(0.,vP.y+31.)*.032),.0,.965);
     c=mix(c,haze,fog);
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`})
    let o=mesh(world,g,rock,0,0,0,false);o.renderOrder=141+j;ranges.push(o)
 }
 return s=>ranges.forEach((g,i)=>{g.position.z=s-(s-345)*[.194,.118,.043][i];g.position.x=28*(i-1)})
}

