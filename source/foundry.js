import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export {T}
export const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,abs=Math.abs,clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),sat=t=>clamp(t,0,1),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>sat(t)**2*(3-2*sat(t)),fade=(a,b,t)=>smooth((t-a)/(b-a)),bump=(x,a,b,d=1)=>fade(a-d,a,x)*(1-fade(b,b+d,x)),V=(...x)=>new T.Vector3(...x)
export function seeded(seed){return (a=0,b=1)=>a+(b-a)*(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
export function paint(w,h,fn,raw=false){
 const e=document.createElement('canvas');e.width=w;e.height=h
 const g=e.getContext('2d',{willReadFrequently:true});fn(g,w,h)
 const map=new T.CanvasTexture(e)
 if(!raw)map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 return map
}
export function noise(x,y,k=1024){
 let i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
 let hash=(a,b)=>{let h=Math.imul(a&(k-1),374761393)+Math.imul(b&(k-1),668265263);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967295}
 return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)
}
export const mat=(color,r=.7,metalness=0,props={})=>new T.MeshStandardMaterial({color,roughness:r,metalness,...props})
export const group=(p,x=0,y=0,z=0)=>{let o=new T.Group();p?.add(o);o.position.set(x,y,z);return o}
export function mesh(p,g,m,x=0,y=0,z=0,shadows=true){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=shadows;return o}
const cub=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,18,14),plane=new T.PlaneGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,18)
export function box(p,m,x,y,z,w,h,d,r=0){if(r>0)return mesh(p,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)),m,x,y,z)
 let o=mesh(p,cub,m,x,y,z);o.scale.set(w,h,d);return o}
export function oval(p,m,x,y,z,w,h,d){let o=mesh(p,sphere,m,x,y,z);o.scale.set(w,h,d);return o}
export function pane(p,m,x,y,z,w,h,ang=0){let o=mesh(p,plane,m,x,y,z);o.scale.set(w,h,1);o.rotation.x=ang;return o}
export function drum(p,m,x,y,z,r,h,segments=18){let o=mesh(p,segments===18?cyl:new T.CylinderGeometry(1,1,1,segments),m,x,y,z);o.scale.set(r,h,r);return o}
const up=V(0,1,0)
export function rod(p,m,a,b,r=.01,rr=r,n=8){
 let v=b.clone().sub(a);let o=mesh(p,new T.CylinderGeometry(rr,r,v.length(),n),m)
 o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(up,v.normalize());return o
}
export function thread(p,m,points,r=.01,n=4){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(6,points.length*3),r,n,false),m)}
export function tri(p,m,a,b,c,uv=[0,0,1,0,1,1]){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return mesh(p,g,m)
}
export function quad(p,m,a,b,c,d,uv=[0,0,1,0,1,1,0,1]){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return mesh(p,g,m)
}
export function bake(p){
 let dict=new Map()
 for(const o of p.children.slice()){
 if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.children.length||o.userData.dynamic)continue
 o.updateMatrix()
 let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 g.applyMatrix4(o.matrix);g.clearGroups()
 if(!dict.has(o.material))dict.set(o.material,[])
 dict.get(o.material).push(g);p.remove(o)}
 for(let [m,gs] of dict){let g=mergeGeometries(gs,false);let batch=mesh(p,g,m);batch.matrixAutoUpdate=false;for(let old of gs)old.dispose()}
}
export const soft=typeof document==="undefined"?null:paint(96,96,g=>{let b=g.createRadialGradient(48,48,1,48,48,48);for(let [pos,a] of [[0,1],[.3,.73],[.69,.2],[1,0]])b.addColorStop(pos,'rgba(255,255,255,'+a+')');g.fillStyle=b;g.fillRect(0,0,96,96)})
export function contact(p,x,y,z,w,d,a){
 let m=new T.MeshBasicMaterial({color:0x321f18,map:soft,transparent:true,opacity:a,depthWrite:false})
 let o=pane(p,m,x,y,z,w,d,-pi/2);o.castShadow=o.receiveShadow=false;o.renderOrder=1;return o
}
