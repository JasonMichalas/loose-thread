import {refresh} from './refresh.js'
import {T,V,pi,tau,mesh,sin,cos,clamp,sat,mix} from './foundry.js'
// Custom loft with periodic perimeter and independent UV scale. An up vector along the path and the local X direction define screen-facing shoulders.
export function grid(n,m,fn,flip=false,s=1,t=1){
 const g=new T.BufferGeometry(),p=new Float32Array((n+1)*(m+1)*3),uv=new Float32Array((n+1)*(m+1)*2),ix=[]
 let k=0
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++,k++){
  let a=i/n,b=j/m,P=fn(a,b,i,j)
  p[k*3]=P.x;p[k*3+1]=P.y;p[k*3+2]=P.z;uv[k*2]=s*a;uv[k*2+1]=t*b
  if(j&&i){let l=k-n-2,h=k-n-1
   if(flip)ix.push(l,k,h,l,k-1,k);else ix.push(l,h,k,l,k,k-1)}
 }
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);refresh(g);return g
}
// Circular cross sections about Y. Each row is [y, x radius, z radius, x shift, z shift, rotation, corrugation].
export function spun(p,m,rows,n=24,e=1,s=1,t=1){
 function power(c){return Math.sign(c)*Math.pow(Math.abs(c),e)}
 let g=grid(n,rows.length-1,(u,v,i,j)=>{
 let a=u*tau,[y,w,d=w,x=0,z=0,spin=0,rip=0]=rows[j],q=1+rip*(sin(4*a+5*v)+.31*cos(7*a-14*v)+.24*sin(9*a+3*v))
 let h=power(sin(a))*w*q,k=power(cos(a))*d*q
 return V(x+h*cos(spin)+k*sin(spin),y,z+k*cos(spin)-h*sin(spin))
 },false,s,t)
 weldSeam(g,n,rows.length-1);return mesh(p,g,m)
}
export function weldSeam(g,n,m){
 let nor=g.attributes.normal
 for(let j=0;j<=m;j++){let i=j*(n+1);let a=V().fromBufferAttribute(nor,i).add(V().fromBufferAttribute(nor,i+n)).normalize();nor.setXYZ(i,a.x,a.y,a.z);nor.setXYZ(i+n,a.x,a.y,a.z)}
}
export function tor(p,m,x,y,z,r,d,n=56,k=8){return mesh(p,new T.TorusGeometry(r,d,k,n),m,x,y,z)}
export function coin(p,m,x,y,z,r,h,n=36){
 let b=mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z);b.rotation.x=pi/2;return b
}
export function along(o,a,b,rAxis=V(0,0,1)){
 let y=b.clone().sub(a),d=y.length();y.normalize()
 let x=y.clone().cross(rAxis).normalize(),z=x.clone().cross(y)
 o.position.copy(a);o.scale.y=d;o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
export function hinge(a,b,base,end,pole){
 let delta=b.clone().sub(a),d=clamp(delta.length(),Math.abs(base-end)+.0001,base+end-.00001)
 delta.normalize();let z=(base**2+d**2-end**2)/(2*d),h=Math.sqrt(Math.max(0,base**2-z**2))
 let perp=pole.clone().addScaledVector(delta,-pole.dot(delta)).normalize()
 return a.clone().addScaledVector(delta,z).addScaledVector(perp,h)
}
// Update a deformable tube along a set of centres in the y,z plane without opening the joints.
export function strip(parent,mat,radii,count=16,exp=1){
 let g=grid(count,radii.length-1,()=>V(),false,1,1)
 let o=mesh(parent,g,mat),P=g.attributes.position
 o.frustumCulled=false
 const circles=Array.from({length:count+1},(_,i)=>{let a=tau*i/count;return [sin(a),cos(a)].map(x=>Math.sign(x)*Math.abs(x)**exp)})
 function set(path){
  for(let i=0;i<radii.length;i++){
   let c=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dy,dz)||1
   let [w,h=w]=radii[i]
   for(let j=0;j<=count;j++){let [s,t]=circles[j];P.setXYZ(i*(count+1)+j,c[0]+s*w,c[1]-t*h*dz/d,c[2]+t*h*dy/d)}
  }
  P.needsUpdate=true;refresh(g);weldSeam(g,count,radii.length-1);g.computeBoundingSphere()
 }
 return {o,set}
}

