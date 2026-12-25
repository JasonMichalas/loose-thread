import {T,V,mat,group,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,paint,noise,fade,bump,thread} from './foundry.js'
import {knit} from './seam.js'
import {line,level,margin,pond,drift,detour,hurdles,knots} from './route.js'
import {flowerPos,clothes} from './sward.js'
export function scatter(p,geometry,m,poses,cast=false){
 if(!poses.length)return
 let o=new T.InstancedMesh(geometry,m,poses.length),w=new T.Object3D()
 let c=new T.Color()
 for(let i=0;i<poses.length;i++){
   let [v,r,h,d,y,col,l=1,rx=0,rz=0]=poses[i]
   w.position.copy(v);w.scale.set(r,h,d);w.rotation.set(rx,y,rz,'YXZ');w.updateMatrix()
   o.setMatrixAt(i,w.matrix);o.setColorAt(i,c.set(col).multiplyScalar(l))
 }
 p.add(o);o.matrixAutoUpdate=false;o.castShadow=cast;o.receiveShadow=true;o.computeBoundingSphere();o.boundingSphere.radius+=1
 return o
}
function plant(kind,seed){
 let r=seeded(seed),p=[],uv=[],col=[],ix=[],norm=[]
 function tri(pos,shades,turn){
  let j=p.length/3
  pos.forEach((v,i)=>{
   p.push(v.x,v.y,v.z);norm.push(sin(turn)*.48,.88,cos(turn)*.48)
   let s=shades[i];col.push(s[0],s[1],s[2]);uv.push(v.x,v.y)
  })
  ix.push(j,j+1,j+2);if(pos.length===4)ix.push(j,j+2,j+3)
 }
 function tint(x,a=1,b=1){return [x,x*a,x*b]}
 let tall=kind===2
 let blades=kind===0?7:kind===1?9:3
 for(let i=0;i<blades;i++){
  let a=i*2.39,b=.4+r(-.24,.39),long=r(.67,1.07)
  let corner=(t,d=0)=>V(sin(a)*(.164+b*t*t)+d*cos(a),t*long,cos(a)*(.164+b*t*t)-d*sin(a))
  let w=(kind===0?.111:kind===1?.058:.025)*r(.74,1.3),turn=r(0,tau)
  let A=tint(.382,.92,.78),B=tint(r(.776,1.23)),C=tint(r(1.15,1.53),1.015,.863)
  if(tall){
   A=[.16,.313,.048];B=[.264,.407,.088];C=[.34,.491,.107]
  }
  tri([corner(-.071,-w),corner(-.071,w),corner(.556,w*.57),corner(.556,-w*.57)],[A,A,B,B],turn)
  tri([corner(.556,-w*.57),corner(.556,w*.57),corner(1)],[B,B,C],turn)
  if(tall){
   for(let j=0;j<6;j++){
    let t=.671+j*.065,k=(.083-j*.006)*r(.74,1.22)
    let side=a+j*2.39
    let pt=corner(t).add(V(k*.576*sin(side),0,k*.576*cos(side)))
    let ll=pt.clone().add(V(0,-k*.439,0)),top=pt.clone().add(V(.014,k*1.03,0))
    let l=tint(r(.463,.956),.83,.9),mid=tint(r(1.09,1.37),.937,.964),high=tint(r(1.28,1.69),1.37,1.02)
    for(let d=0;d<3;d++){
     let u=side+d*tau/3,h=u+tau/3
     let v1=pt.clone().add(V(k*sin(u),k*.446,k*cos(u))),v2=pt.clone().add(V(k*sin(h),k*.446,k*cos(h)))
     tri([ll,v1,v2],[l,mid,mid],u);tri([v2,v1,top],[mid,mid,high],u)
    }
   }
  }
 }
 let g=new T.BufferGeometry()
 for(let [k,d,n] of [['position',p,3],['normal',norm,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(d,n))
 g.setIndex(ix);return g
}
export function grow(panels,light){
 let n=seeded(96228)
 let g=[plant(0,6572),plant(1,3174),plant(2,4728)]
 let player={value:new T.Vector3()}
 let mats=[0,1,2].map(i=>{
  let m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  m.customProgramCacheKey=()=>'felt'+i
  m.onBeforeCompile=s=>{
   s.uniforms.clock=light.time;s.uniforms.mare=player
   s.vertexShader='uniform float clock; uniform vec3 mare; varying float tip;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 loc=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
    vec2 uv0=loc.xz*.462;
    float w=sin(uv0.x*.77+uv0.y-clock*2.1)*.618+sin(uv0.x*2.1+uv0.y*.56-clock*2.47)*.403;
    float dd=distance(cameraPosition,loc);
    float f=1.-smoothstep(${[13,26,34][i]}.,${[25,46,57][i]}.,dd);
    f*=smoothstep(.72,2.218,dd);
    vec3 off=loc-mare;
    float brush=(1.-smoothstep(.0,.76,abs(off.x)))*(1.-smoothstep(.0,1.824,abs(off.z)));
    tip=position.y;
    transformed.x+=tip*tip*(.174*w+sign(off.x)*brush*.826);
    transformed.z+=tip*.137*cos(uv0.y*1.718-clock*2.57);
    transformed.y*=max(.001,f*(1.-brush*.65));
    transformed.xz*=f;
   `)
   s.fragmentShader='varying float tip;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=vec3(.124,.076,.026)*max(0.,tip)*diffuseColor.rgb;
    #include <opaque_fragment>`)
  }
  knit(m,true);return m
 })
 let patches=[]
 for(let f of panels){
  for(let base=f.begin;base<f.end;base+=17){
   let end=Math.min(f.end,base+17),cat=[[],[],[]]
   for(let j=0;j<(end-base)*212;j++){
    let s=n(base,end),row=j%4,x=(row?n(1.62,margin(s)*.989):n(0,2.4))*(n()<.5?1:-1)
    if(s>690&&s<697.2&&x<-.53)continue
    if(pond(s)>.16||clothes(s)>.59||Math.abs(x)>margin(s)*.981)continue
    let a=Math.abs(x),v=noise(x*.633,s*.325),mass=noise(x*.192,s*.16),nut=noise(x*1.38,s*.803),y=n(0,tau),w=fade(1.42,3.54,a),p=flowerPos(x,s)
    let size=n(.6,1.27),h=(.042+.28*w*(.429+v*.78+.427*nut))*size,r=h*n(.691,1.34)
    if(a<1.53&&n()>.47)continue
    let type=a<2.1?0:1,rough=(.618+.48*v+.32*nut)*n(.74,1.151)
    let flower=n()<.225&&w>.43&&mass+.54*nut>.816
    if(flower)type=2
    let color=flower?[0xae809d,0x775589,0xb86485,0xd1ac9d,0x955c93][Math.floor(n(0,5))]:mass>.64?0x818e44:mass>.39?0x666d39:0x3c492b
    if(!flower&&v>.618)color=0xa59254
    if(a<1.58)color=n()<.7?0xa2974a:0xdfb66a
    if(flower){
      p.y-=.03;r*=.893;h*=1.86
    }
    cat[type].push([p,r,h,r,y,color,rough])
   }
   for(let i=0;i<3;i++){
    let o=scatter(f.root,g[i],mats[i],cat[i]);if(o)patches.push([o,base,i])
   }
  }
 }
 return (q,m)=>{player.value.set(m.x,m.y,q.s)
  for(let [o,s,i] of patches)o.visible=Math.abs(q.s-s-8)<[37,59,71][i]
 }
}
