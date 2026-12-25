import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake,seeded,contact,pane} from './foundry.js'
import {scanned} from './highland.js'
import {lateSun} from './air.js'
import {rosette} from './rosette.js'
import {readout} from './readout.js'
import {cameraLine} from './pursuit.js'
import {nursery,fray} from './hemming.js'
import {audioRig,cues} from './sound.js'
import {saddled} from './saddle.js'
import {loch} from './ford.js'
import {birches} from './wood.js'
import {royal} from './hart.js'
import {flyingMill} from './mill.js'
import {unpick} from './selvedge.js'
import {bracken} from './bracken.js'
import {hurdles3D} from './fences.js'
import {stitch} from './seam.js'
import {march} from './caravan.js'
import {outdoors} from './dusk.js'
import {meadows} from './sward.js'
import {grow} from './heath.js'
import {arrive,advance,film,orientation} from './race.js'
import {pointAt,height} from './route.js'
const c=document.getElementById('flight'),url=new URLSearchParams(location.search),master=url.has('master'),capture=url.has('probe')||master
const renderer=new T.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:capture,powerPreference:'high-performance'})
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.941
renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.enabled=true
const world=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.065,1860)
world.add(camera)
function resize(){
 let scale=Math.min(2,devicePixelRatio,Math.sqrt(2950000/(innerWidth*innerHeight)))
 let w=master?3840:Math.round(innerWidth*scale),h=master?2160:Math.round(innerHeight*scale)
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
const light=outdoors(world,master),horse=bracken(world),field=meadows(world),grass=grow(field.panels,light)
const herd=march(world,light),seams=stitch(world,field.panels)
const gates=hurdles3D(world,field.panels)
let track=capture?film():null
const mill=flyingMill(world,field.panels,gates.k)
const hem=nursery(world,herd.calf),edges=fray(world,field.panels,gates.k)
const hart=royal(world,gates.k)
const woods=birches(world,field.panels,gates.k,light)
const brook=loch(world,field.panels,light,horse,master)
const winding=unpick(world,renderer,horse)
const award=rosette(camera),sunbeam=lateSun(world,light,renderer)
const shots={end:[-4.17,2.71,10.73,-1.92,1.67,1.78,38],lift:[7.23,1.86,-1.13,-1.94,1.33,1.29,36],stag:[-6.913,1.52,-1.13,.46,1.62,1.647,34],stags:[-4.27,1.071,5.051,1.123,1.46,0,38],ford:[-5.75,.71,2.02,.08,.898,.051,38],river:[-.747,.92,6.72,.1,.76,0,43],trunk:[-9,3.55,-5.51,-24,1,7,49],herd:[-32,14,-38,0,-13,15,53],look:[3.61,1.14,-3.16,-5.45,1.68,6.43,43],low:[-3.85,.88,-2.16,.02,1.26,.15,43],turf:[-2.85,.42,.73,0,.81,.113,44],side:[-5.68,1.38,0,0,1.5,0,39],hero:[2.92,1.31,4.52,0,1.51,.152,39],front:[.7,1.65,5.87,0,1.44,.05,38],rear:[.441,1.88,-4.43,0,1.381,.3,43],wide:[7.42,3.54,-6.45,0,1.26,3.22,43],sky:[-13.41,12,-11.2,0,1,1.7,47]}
function cameraAt(q,m,mode,body){
 if(mode==='saddle'){
   // Forward eye point, ahead of the peak. The rider absorbs high-frequency
   // bounce. Steering still affects aiming and the shoulders lead into turns.
   let high=body.rider.skull, local=V(.058*q.steer,mix(2.421+q.air-.173*body.push-.058*body.gather,high.y+.133,.341),.268+.31*body.push)
   local.z=Math.max(local.z,high.z+.21)
   let yaw=m.yaw*.82+q.steer*.031
   let tilt=m.pitch*.674+.169+body.push*.166-.115*body.extension-.043*body.gather+.031*q.jolt
   local.applyQuaternion(horse.root.quaternion).add(horse.root.position)
   camera.position.copy(local)
   camera.fov=camera.aspect>1.17?74:88
   let d=V(sin(yaw),-Math.tan(tilt),cos(yaw))
   camera.lookAt(local.clone().add(d))
   camera.rotateZ(-.038*q.steer+.009*sin(q.phase*tau-.74))
   camera.updateProjectionMatrix();return
 }
 if(!mode||mode==='live'||mode==='movie')return cameraLine(camera,q,m,mode==='live')
 if(mode==='face'||mode==='hands'||mode==='poll'){
 let t=mode==='face'?body.rider.skull.clone().add(V(0,.098,0)):mode==='hands'?body.rider.arms[0].hand.clone():body.head(0,-.106,.12)
 let d=mode==='face'?V(-.319,.043,.517):mode==='hands'?V(-.412,.199,.171):V(-.92,.17,.644)
 camera.position.copy(t).add(d).applyQuaternion(horse.root.quaternion).add(horse.root.position);camera.lookAt(t.applyQuaternion(horse.root.quaternion).add(horse.root.position));camera.fov=39;camera.updateProjectionMatrix();return
 }
 let a=shots[mode]||[.657,2.52,-6.14,0,1.18,.73,41]
 let title=mode==='title'
 if(title)a=camera.aspect>.95?[-4.73,1.52,2.61,.12,1.353,-2.62,39]:[-3.61,1.54,4.76,.04,.48,.06,58]
 let [x,y,z,tx,ty,tz,f]=a,angle=m.yaw*.735
 if(!title&&camera.aspect<1.38){z*=1.24;f+=10}
 function place(x,y,z){return V(m.x+x*cos(angle)+z*sin(angle),m.y+y+q.air*.6-z*m.pitch*.69,q.s+z*cos(angle)-x*sin(angle))}
 camera.position.copy(place(x,y,z))
 camera.fov=f
 camera.lookAt(place(tx,ty,tz))
 camera.updateProjectionMatrix()
}
function render(q,mode){
 let m=orientation(q)
 horse.root.position.set(m.x,m.y,q.s)
 horse.root.rotation.set(m.pitch,m.yaw,0,'YXZ')
 let body=horse.update(q);winding(q,m)
 cameraAt(q,m,mode,body)
 light.update(q,m,camera);award(q,mode);sunbeam(q)
 field.update(q);grass(q,m);herd.update(q);seams(q);gates.update(q);woods(q);hart(q);mill(q);hem(q);edges(q,m,body,horse.root)
 brook.update(q,track?.q.log||window.view().q.log,body)
 renderer.render(world,camera)
 return {t:q.t,s:q.s,tris:renderer.info.render.triangles,calls:renderer.info.render.calls}
}
// Invisible panels never contribute to the main or reflected draws.
 // When they return we update the whole branch, including static children.
const update=T.Object3D.prototype.updateMatrixWorld
function activeBranch(force){if(this.visible)update.call(this,true)}
for(let a of [...herd.troupe,...field.panels])a.root.updateMatrixWorld=activeBranch
const sound=audioRig()
if(capture){
 window.poseAt=(i,mode)=>render(track.frames[clamp(i,0,3600)],mode)
 if(url.has('yuv'))window.pixels=readout(renderer)
 window.cueSheet=()=>cues(track.q.log)
 window.view=()=>({q:track.q,inputs:track.cmd})
}else window.view=saddled(renderer,render,sound,url)
window.loaded=scanned.then(()=>{
 if(capture)window.poseAt(0)
 else {
  let phase=document.querySelector('#loading small')
  renderer.setSize(224,126,false)
  phase.innerText='Fitting the reins'
  // Upload splash, colored strand and loom materials before controls unlock.
  // Warming actual passes includes the clipped mirror shaders and directional shadows.
  // The stag's first material variant otherwise compiles in the middle of
  // a canter, where it caused a visible hitch on the first approach.
  render({...arrive(0,68),s:68,t:.05},'live')
  let events=window.view().q.log
  events.push({t:0,name:'hoof',leg:1,s:194,hx:0,hz:.67,surface:'wet'})
  render({...arrive(0,194),t:.074},'live')
  events.pop()
  render({...arrive(0,356),s:356},'live')
  render({...arrive(0,673),s:673,fall:{at:0,rewound:false},t:.08},'live')
  resize()
  render({...arrive(),phase:.031,speed:0,rest:1},'title')
 }
 document.querySelector('#loading').hidden=true
})


