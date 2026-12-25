import {T,V,group,mesh,mat,oval,box,rod,thread,drum,pi,tau,cos,sin,fade,mix,sat,clamp,seeded,bake} from './foundry.js'
import {grid,tor,spun} from './forms.js'
import {dyed as finish} from './cloth.js'
import {dermis} from './highland.js'
import head from './scans/mira.json'
import grasp from './scans/grasp.json'
// The CC0 MakeHuman mesh has been reshaped, cropped, subdivided and rigged to
// this climbing profile. These are millimetres. Cast wraps target a 23 mm rail.
function surface(data) {
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(data.st,2))
 g.setIndex(data.index)
 g.computeVertexNormals()
 return g
}
function skin(color) {
 const m=finish('skin',color,.756,0,.092,.032,.123,[7,7])
 m.vertexColors=true;m.map=dermis;m.color.set(0xfff2ea);m.aoMapIntensity=.4
 m.side=T.DoubleSide
 return m
}
const sq=x=>x*x,exp=Math.exp
export function castHand(p,k){
 const obj=group(p)
 obj.scale.setScalar(.001)
 const g=surface(grasp),P=g.attributes.position
 const col=new T.BufferAttribute(new Float32Array(P.count*3),3)
 g.setAttribute('color',col)
 const m=finish('hide',0x59382a,.682,.013,.21,.057,.003);m.vertexColors=true;m.side=T.DoubleSide
 const hand=mesh(obj,g,m);hand.frustumCulled=false
 const keys=[grasp.p,...grasp.keys].map(d=>new Float32Array(d))
 const color=col.array,rnd=seeded(88)
 let chalk=new Float32Array(P.count)
 for(let i=0;i<P.count;i++){
  const j=i*3,px=keys[8][j],py=keys[8][j+1],pz=keys[8][j+2]
  let tip=fade(-14,-42,pz),knuckle=exp(-sq((pz-10)/10)),warm=knuckle+.6*tip
  let back=fade(47,4,pz),side=fade(19,47,Math.abs(px))
  let value=.745+.22*back-.23*side-.143*tip+.02*rnd(-1,1)-.38*fade(45,76,pz)
  col.setXYZ(i,value+.082*warm,value-.123*warm,value-.184*warm)
  chalk[i]=tip
 }
 let last=-1,pressure=-1,curve=-1
 const base=color.slice()
 return (closure,tension)=>{
  let state=sat(closure)*8,idx=Math.min(7,Math.floor(state)),u=state-idx
  if(Math.abs(last-closure)>.0001){
   let a=keys[idx],b=keys[idx+1],p=keys[Math.max(0,idx-1)],f=keys[Math.min(8,idx+2)]
   let w1=u*u*(3-2*u),w2=.5*u*(1-u)*(1-u),w3=.5*u*u*(u-1)
   for(let j=0;j<a.length;j++)P.array[j]=a[j]+(b[j]-a[j])*w1+(b[j]-p[j])*w2+(f[j]-a[j])*w3
   g.computeVertexNormals()
   P.needsUpdate=true;last=closure
  }
  if(Math.abs(curve-closure)>.001||Math.abs(pressure-closure*tension)>.011){
   pressure=closure*tension;curve=closure
   for(let i=0;i<P.count;i++){
    let w=chalk[i]*pressure;let occ=mix(grasp.shade[i],grasp.bent[i],closure)/255;let contact=1-fade(23.1,38,Math.hypot(P.getY(i)+24,P.getZ(i)+24));let v=Math.max(.086,1-occ*1.04-.5*contact*closure)
    col.setXYZ(i,v*(base[3*i]+.096*w),v*(base[3*i+1]+.132*w),v*(base[3*i+2]+.146*w))
   }
   col.needsUpdate=true
  }
 }
}
function nearFace(P,x,y){
 let best=Infinity,d=0
 for(let i=0;i<P.count;i++){
  let a=P.getX(i)-x,b=P.getY(i)-y,z=P.getZ(i)
  if(Math.abs(a)>10||Math.abs(b)>10||z>-49)continue
  let dist=a*a+b*b+(z+90)*.22
  if(dist<best){best=dist;d=z}
 }
 return d
}
export function faceCast(parent,k){
 let root=group(parent),data=surface(head),P=data.attributes.position
 root.scale.set(.001019,.001,.001)
 let rgb=new T.BufferAttribute(new Float32Array(P.count*3),3)
 data.setAttribute('color',rgb)
 let rnd=seeded(4859)
 // Iona has fuller cheeks, a softer nasal bridge and a squarer jaw.
 for(let i=0;i<P.count;i++){
   let x=P.getX(i),y=P.getY(i),z=P.getZ(i)
   const cheek=exp(-sq((y+27)/21)-sq((Math.abs(x)-43)/19))
   P.setX(i,x*(1+.043*cheek+.049*fade(-45,-76,y)))
   P.setZ(i,z-2.69*cheek+1.92*fade(-91,-109,z)*fade(-49,-35,y))
 }
 data.computeVertexNormals()
 const active=[],m=skin(0xca9074),actor=mesh(root,data,m)
 const dark=mat(0x392b24,.681),brow=mat(0x56493f,.76),tear=mat(0x552d27,.62)
 for(let j=0;j<P.count;j++){
   let x=P.getX(j),y=P.getY(j),z=P.getZ(j),a=Math.abs(x)
   let cheek=exp(-sq((a-37)/15)-sq((y+24)/16))
   let socket=exp(-sq((a-28)/15)-sq((y+1)/11))*fade(-45,-73,z)
   let browline=exp(-sq((a-29)/20)-sq((y-11)/6))*fade(-53,-76,z)
   let vein=exp(-sq((a-5)/10)-sq((y+35)/9))
   let nostril=exp(-sq((a-7)/4.3)-sq((y+37)/2.6))*fade(-90,-99,z)
   let separation=y+61.44+.67*exp(-sq((a-14)/5))-.31*exp(-sq((a-7)/3))
   let lip=fade(24,16,a)*fade(-49,-54,y)*fade(-70,-66,y)*fade(-79,-91,z)
   let slit=exp(-sq(separation/1.53))*fade(24,16,a)*fade(-75,-89,z)
   let lids=socket*fade(13,9,Math.abs(a-29))*exp(-sq((y+.76)/4.91))
   let upper=exp(-sq((y-.9-3.1*sin(pi*sat((a-16)/23)))/1.9))*socket
   let arc=sat((a-12.4)/36.5)
   let ridge=exp(-sq((11.68+4.94*sin(arc*2.9)-3*arc*arc-y)/(2.6-.9*arc)))*fade(9,16,a)*fade(50,39,a)*fade(-42,-64,z)
   let corner=exp(-sq((a-20)/3)-sq((y+61)/3))*fade(-72,-85,z)
   let shade=1-.59*ridge-.47*upper-.29*corner-.23*fade(-58,-117,y)-.27*fade(5,32,y)-.27*fade(50,72,a)-.19*socket-.11*browline-.32*lids-.541*nostril-.473*slit
   shade*=(.994+.015*rnd(-1,1))*(1-.82*head.shade[j]/255)
   let warmth=cheek*.038+vein*.038+lip*.111
   let tint=clamp(shade,.059,1)
   rgb.setXYZ(j,tint*(.985+.33*warmth-.023*lip),tint*(.937-warmth-.076*lip),tint*(.93-warmth*.51-.069*lip))
   if(z<-48 && y<27){
    let gap=(a-28)*.037-1.22
    let close=fade(16,9,Math.abs(a-28))*fade(11,5,Math.abs(y))*fade(-59,-79,z)
    let press=fade(1,-.38,separation)*fade(29,9,a)*fade(-59,-86,z)+.27*fade(-63,-74,y)*fade(-104,-91,y)*fade(41,16,a)*fade(-59,-86,z)
    let jaw=fade(0,1.08,-separation)*fade(24,7,a)*fade(-68,-81,z)
    let topLip=fade(.12,1.09,separation)*fade(10,4,separation)*fade(21,8,a)*fade(-71,-91,z)
    let cornerLift=exp(-sq((a-20)/9)-sq((y+61)/7))*fade(-62,-86,z)
    if(close||press||browline>.002||topLip||cornerLift)active.push([j,y,z,(gap-y)*close,.6*press+.4*jaw-.24*topLip,browline,cornerLift,lip,separation,x])
   }
 }
 const eyes=[],frame=group(root)
 const ivory=mat(0xaa9b8e,.34),cornea=mat(0x493a26,.27),pupil=mat(0x0e0b0b,.12)
 ivory.envMapIntensity=.24;cornea.envMapIntensity=.7;pupil.envMapIntensity=.45
 for(let s of [-1,1]){
  const gl=group(root,s*28.62,-.11,-64.72)
  oval(gl,ivory,0,0,0,14.54,14.48,14.46)
  oval(gl,dark,0,0,-13.93,5.64,5.61,1.02)
  oval(gl,cornea,0,0,-14.21,5.15,5.16,1.09)
  for(let i=0;i<42;i++){
   let a=tau*i/42,u=V(cos(a),sin(a),0)
   rod(gl,i%3?brow:tear,u.clone().multiplyScalar(2.84).add(V(0,0,-15.08)),u.clone().multiplyScalar(rnd(4.09,4.76)).add(V(0,0,-14.71)),.138,.108,4)
  }
  oval(gl,pupil,0,0,-15.09,2.36,2.45,.616)
  oval(gl,k.sparkle,.94,1.29,-15.564,.648,.478,.318)
  oval(gl,ivory,-1.69,-1.39,-15.53,.302,.211,.106)
  bake(gl);eyes.push([gl,s])
  const rc=new T.Raycaster(V(),V(0,0,1))
  let sample=(x,y)=>{rc.ray.origin.set(x,y,-144);return rc.intersectObject(actor,false)[0]?.point.z||nearFace(P,x,y)}
  let start=[]
  for(let i=0;i<14;i++){
   let p=i/13,x=12.4+p*36.5,y=11.2+4.94*sin(p*2.9)-3*p*p
   start.push(V(s*x,y,sample(s*x,y)-.15))
  }
  let curve=new T.CatmullRomCurve3(start)
  for(let j=0;j<183;j++){
    let a=rnd(.001,.893),z=1.6*(1-a)
    let u=curve.getPoint(a),v=curve.getPoint(a+rnd(.024,.087))
    u.y+=rnd(-1.6,1.6);v.y=u.y+rnd(.33,2.17)-a
    u.z-=rnd(.04,.31);v.z-=rnd(.065,.2)
    rod(frame,j%4?dark:brow,u,v,rnd(.113,.193),.026,5)
  }
  // Buckled webbing passes forward of the ear and under the chin.
  const path=[[72,38,-24],[67,7,-34],[65,-26,-35],[57,-56,-49],[43,-83,-53],[21,-99,-64],[0,-106,-62]]
  const rows=path.map(a=>V(s*a[0],a[1],a[2]))
  thread(frame,k.bridle,rows,4.65,7)
  thread(frame,k.saddle,rows.map(o=>o.clone().add(V(s*.68,0,-3.49))),1.37,5)
  box(frame,k.ring,64*s,-33,-41,7,14,9,1.81).rotation.z=-.22*s
  tor(frame,k.brass,s*69,-44,1,6.53,1.12,26,6).rotation.y=s*1.04
 }
 oval(frame,mat(0x1b0f10,.81),0,-62.51,-84.97,16.68,6.14,4.27)
 const enamel=mat(0x968579,.53)
 for(let s of [-1,1])for(let i=0;i<3;i++){
   let x=[3.47,9.78,14.61][i]
   box(frame,enamel,s*x,-60.99+i*.331,-87.77+.0182*x*x,[6.94,5.39,4.6][i],4.74-i*.21,2.45,.77).rotation.y=-s*x*.029
 }
 bake(frame)
 return (blink,mouth,look,pitch,stress)=>{
  for(let [gl,s] of eyes){
   gl.rotation.y=clamp(look,-.24,.24)+s*.021
   gl.rotation.x=clamp(pitch,-.13,.19)
  }
  for(let [i,y,z,blinkY,drop,raise,corner,lip,gap,x] of active){
   let effort=stress*.436+mouth*.197
   let wince=corner*effort*(x>0?.979:.49)
   let squint=blinkY*sat(blink+.078+.184*sat(-stress))
   P.setX(i,x+Math.sign(x)*(.63*wince-.196*lip*mouth))
   P.setY(i,y+squint-drop*mouth*.61+raise*stress+wince)
   P.setZ(i,z-Math.abs(squint)*.219+.234*drop*mouth-1.397*lip*fade(.33,3,Math.abs(gap))+.16*wince)
  }
  P.needsUpdate=true;data.computeVertexNormals()
 }
}
const matte=mat(0x99533e,.912)



