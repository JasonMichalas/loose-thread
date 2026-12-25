import {T,V} from './foundry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {dyed} from './cloth.js'
// Retain the silhouettes and bones. Fuse only rigid batches at distances above 35 metres.
// Reuse a single mesh for all heads of the same coat in the procession.
let shared=new Map(),swatch
export function furBatch(part,id,skip){
 let a=[]
 part.updateWorldMatrix(true,true)
 let inv=part.matrixWorld.clone().invert()
 function gather(o){
   if((o!==part&&skip.has(o))||o.isInstancedMesh||o.userData.dynamic)return
   if(o.isMesh)a.push(o)
   else for(let h of o.children)gather(h)
 }
 gather(part)
 if(!a.length)return
 if(!shared.has(id)){
   let geometry=[]
   for(let o of a){
    let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
    const rgb=o.material.color,attr=g.attributes.color,n=g.attributes.position.count
    const colors=new Float32Array(3*n)
    for(let i=0;i<n;i++){
      colors[3*i]=rgb.r*(attr?attr.getX(i):1)
      colors[3*i+1]=rgb.g*(attr?attr.getY(i):1)
      colors[3*i+2]=rgb.b*(attr?attr.getZ(i):1)
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3));geometry.push(g)
   }
   shared.set(id,mergeGeometries(geometry,false))
 }
 for(let o of a)o.removeFromParent()
 if(!swatch){swatch=dyed('hair',0xfff8ed,.861,.029,.531,.047,.061);swatch.vertexColors=true;swatch.side=T.DoubleSide}
 part.add(new T.Mesh(shared.get(id),swatch))
}
