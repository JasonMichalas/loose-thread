import {T} from './foundry.js'
// Area-weighted, indexed, tightly packed xyz. Keep the same triangle order as
// BufferGeometry.computeVertexNormals and avoid getter calls on the hot path.
export function refresh(g){
 const v=g.attributes.position
 if(!g.index||v.itemSize!==3||!v.array||v.isInterleavedBufferAttribute)return g.computeVertexNormals()
 let a=g.attributes.normal
 if(!a){a=new T.BufferAttribute(new Float32Array(v.array.length),3);g.setAttribute('normal',a)}
 const p=v.array,b=a.array,r=g.index.array
 b.fill(0)
 for(let i=0,k=r.length;i<k;i+=3){
  const u=r[i]*3,j=r[i+1]*3,h=r[i+2]*3
  const x=p[h]-p[j],y=p[h+1]-p[j+1],z=p[h+2]-p[j+2]
  const X=p[u]-p[j],Y=p[u+1]-p[j+1],Z=p[u+2]-p[j+2]
  const dx=y*Z-z*Y,dy=z*X-x*Z,dz=x*Y-y*X
  b[u]+=dx;b[u+1]+=dy;b[u+2]+=dz
  b[j]+=dx;b[j+1]+=dy;b[j+2]+=dz
  b[h]+=dx;b[h+1]+=dy;b[h+2]+=dz
 }
 for(let i=0,k=b.length;i<k;i+=3){
  const x=b[i],y=b[i+1],z=b[i+2],inv=1/(Math.sqrt(x*x+y*y+z*z)||1)
  b[i]=x*inv;b[i+1]=y*inv;b[i+2]=z*inv
 }
 a.needsUpdate=true
}