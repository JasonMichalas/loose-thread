import {refresh} from './refresh.js'
import {T,V,mesh,group,pi,tau,sin,cos,clamp,sat,mix} from './foundry.js'
import {grid,weldSeam} from './forms.js'
// Smooth a short list of control loops into a continuous contour.
export function sample(rows,t){
 let n=rows.length-1,k=clamp(Math.floor(t),0,n-1),u=clamp(t-k,0,1),p=rows[Math.max(0,k-1)],a=rows[k],b=rows[k+1],q=rows[Math.min(n,k+2)]
 return a.map((v,j)=>v+.5*u*(b[j]-p[j]+u*(2*p[j]-5*v+4*b[j]-q[j]+u*(3*(v-b[j])-p[j]+q[j]))))
}
export function shape(p,m,rows,axis='y',sides=32,sub=3,modify=null,uv=[1,1],e=1){
 // Along y, each section is [height,x width,z depth,z offset,x offset]. Along z, exchange y and z.
 rows=rows.map(([t,a,b=a,c=0,d=0])=>[t,a,b,c,d])
 let z=axis==='z',N=(rows.length-1)*sub
 let l=Array.from({length:N+1},(_,j)=>sample(rows,j/sub))
 let power=x=>Math.sign(x)*Math.pow(Math.abs(x),e)
 let g=grid(sides,N,(u,v,i,j)=>{
   let [r,x,w,d=0,a=0]=l[j],b=u*tau
   let dx=power(sin(b))*Math.max(.00005,x),dz=power(cos(b))*Math.max(.00005,w)
   let pt=z?V(a+dx,d-dz,r):V(a+dx,r,d+dz)
   if(modify)modify(pt,b,v,l[j])
   return pt
 },false,...uv)
 weldSeam(g,sides,N)
 return mesh(p,g,m)
}
export const point=(a,b,t)=>a.clone().lerp(b,t)
export function link(o,a,b,side=V(1,0,0)){
 let dy=b.clone().sub(a),h=dy.length();dy.normalize()
 let dz=side.clone().cross(dy).normalize(),dx=dy.clone().cross(dz)
 o.position.copy(a);o.scale.y=h;o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(dx,dy,dz))
}
// Dynamic swept sections, stable against pole flips. Flattened widths for leather or hair.
export function sweep(p,m,steps,sides=8,u=1,v=1,cast=true){
 let g=grid(sides,steps,()=>V(),false,u,v),o=mesh(p,g,m,0,0,0,cast),P=g.attributes.position
 o.frustumCulled=false
 let row=Array.from({length:sides+1},(_,i)=>[sin(tau*i/sides),cos(tau*i/sides)])
 let y=V(),x=V(),z=V(),tmp=V()
 // Reuse spline inputs and sample vectors, including on the long reins.
 const pts=Array.from({length:steps+1},()=>V())
 const curve=new T.CatmullRomCurve3([],false,'catmullrom',.45)
 function set(path,r1,r2=r1,axis=V(1,0,0)){
  curve.points=path
  for(let i=0;i<=steps;i++)curve.getPoint(i/steps,pts[i])
  x.copy(axis)
  for(let i=0;i<=steps;i++){
   let c=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(steps,i+1)],t=i/steps
   y.subVectors(b,a).normalize()
   z.crossVectors(x,y)
   if(z.lengthSq()<.00001)z.crossVectors(V(0,0,1),y)
   z.normalize();x.crossVectors(y,z).normalize()
   let w=typeof r1==='number'?r1:r1(t),h=typeof r2==='number'?r2:r2(t)
   for(let j=0;j<=sides;j++){
    let [s,t2]=row[j]
    tmp.copy(c).addScaledVector(x,s*w).addScaledVector(z,t2*h)
    P.setXYZ(i*(sides+1)+j,tmp.x,tmp.y,tmp.z)
   }
  }
  P.needsUpdate=true;refresh(g);weldSeam(g,sides,steps)
 }
 return {o,set}
}
