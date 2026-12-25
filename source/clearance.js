import {cameraLine} from './pursuit.js'
import {film,orientation} from './race.js'
import {pointAt,height} from './route.js'
import {bank} from './grade.js'
import {T,V,clamp,sat} from './foundry.js'
const frames=film().frames
function report(live){
 let camera=new T.PerspectiveCamera(42,16/9,.065,1860),last=null,lastUnit,record={}
 function worst(k,i,val){if(!(k in record)||val>record[k].value)record[k]={frame:i,value:+val.toFixed(5)}}
 for(let i=0;i<3600;i++){
   let q=frames[i],m=orientation(q)
   cameraLine(camera,q,m,live)
   let {x,y,z}=camera.position,g=pointAt(z,q.t),h=bank(g.z,x-g.x),diff=y-g.y-h
   if(Math.abs(x-g.x)<7)worst('negative lens clearance m',i,-diff)
   let a=V(m.x,m.y+q.air+1.24,q.s)
   for(let j=1;j<=16;j++){
     let pt=camera.position.clone().lerp(a,j/16)
     let bed=pointAt(pt.z,q.t),ground=bed.y+bank(bed.z,pt.x-bed.x)
     if(Math.abs(pt.x-bed.x)<=6.4)worst('negative sight clearance m',i,ground-pt.y)
   }
   if(last){
    worst('translation per frame m',i,last.distanceTo(camera.position))
    worst('optical rotation per frame degrees',i,lastUnit.angleTo(camera.quaternion)*180/Math.PI)
   }
   camera.updateMatrixWorld()
   // The opening portrait frames the rider and the mare's head. Its tilt
   // gradually brings the hooves into shot before the first full side view.
   for(let h of [!live&&i<59?1.31*Math.max(0,1-i/59):0,2.52]){
     let pt=V(m.x,m.y+q.air+h,q.s).project(camera)
     worst('vertical NDC magnitude',i,Math.abs(pt.y));worst('horizontal NDC magnitude',i,Math.abs(pt.x))
   }
   last=camera.position.clone();lastUnit=camera.quaternion.clone()
 }
 console.log(live?'Playing':'Replay',record)
 if(record['negative lens clearance m'].value>=0||record['negative sight clearance m'].value>=0||record['vertical NDC magnitude'].value>=1)process.exitCode=1
}
report(false);report(true)
