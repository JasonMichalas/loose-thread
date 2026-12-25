import {V,pi,tau,sin,cos,sat,mix,clamp,fade,bump} from './foundry.js'
import {pointAt,line,level,grade,slope,height,drift} from './route.js'
// t, unwrapped angle from tail, ground distance, height, look across, aim height,
// lead distance, vertical angle of view, horizon tilt, how much to track the turn.
const path=[
 [0,129,2.54,2.047,-.03,1.817,.697,35.35,-1.7,.81],
 [.791,100,3.98,1.57,-.41,1.498,.566,38,-.7,.52],
 [1.87,69,7.23,1.65,-2.11,1.39,1.18,38,.22,.21],
 [2.67,43,6.99,2.14,-1.17,1.34,.74,41,1.02,.52],
 [3.71,11,6.134,2.46,.11,1.58,.78,42,.61,.77],
 [5.26,1,6.69,2.91,0,1.29,1.58,43,0,.81],
 [6.8,-28,6.12,2.23,.09,1.5,1.15,41,-.49,.62],
 [8.36,-80,6.84,1.74,.49,1.52,1.18,36,-.31,.47],
 [9.56,-91,8.35,2.84,1.2,1.6,1.01,36,.28,.19],
 [11.52,-61,41.53,16.79,4.03,-9.41,1.04,51,.53,.06],
 [12.49,-47,27.23,13.43,4.532,-5.7,4.93,48,1.35,.17],
 [14.14,-11,6.53,2.78,.05,1.22,1.27,43,0,.72],
 [15.17,-40,5.86,1.54,.02,1.21,.39,41,-1.21,.51],
 [16.22,-99,5.85,.62,.06,.915,.067,39,-.27,.39],
 [16.9,-96,6.42,.98,.18,1.113,.16,39,.32,.41],
 [18.36,-11,7.14,3.62,.02,1.25,1.15,42,.67,.67],
 [20.42,14,7.04,2.41,0,1.14,.86,39,0,.72],
 [21.72,36,6.59,1.99,0,1.37,.68,39,-1.2,.46],
 [23.07,77,6.94,2.46,-.29,1.33,.69,38,-1.6,.47],
 [24.36,44,7.18,2.22,-.58,1.29,1.28,41,.63,.48],
 [26.41,2,6.53,2.61,0,1.22,1.07,43,.3,.64],
 [27.64,-11,7.26,3.38,.12,1.23,1.61,44,0,.67],
 [29.46,-58,9.97,9.51,.27,.87,1.38,40,1.61,.14],
 [30.59,-32,7.87,5.66,.47,1.08,.94,42,.22,.36],
 [31.63,2,6.51,2.49,.16,1.34,1.46,42,0,.63],
 [33.41,15,5.62,1.83,-.27,1.23,.73,41,-.36,.74],
 [34.68,26,6.22,1.23,-.31,1.36,.96,39,-.56,.64],
 [36.72,8,7.48,2.76,.08,1.12,1.69,43,.3,.79],
 [38.53,-9,6.76,1.86,.19,1.27,.73,42,.39,.61],
 [39.86,-31,6.34,1.35,.27,1.37,1.02,41,-.67,.67],
 [41.62,-89,6.08,1.16,.19,1.51,.27,38,-1.05,.26],
 [42.79,-110,6.18,1.24,.08,1.37,.37,39,.06,.22],
 [44.86,-12,6.87,3.83,.41,1.17,1.85,42,1.14,.56],
 [46.16,13,6.81,3.96,-.27,1.12,1.5,44,-.64,.52],
 [47.78,54,10.36,4.08,-1.17,.54,1.37,44,-1.41,.2],
 [49.59,26,7.58,2.91,-.31,1.01,1.19,43,.18,.38],
 [51.64,4,5.83,1.87,.1,1.36,.67,42,.25,.72],
 [52.88,-9,6.49,2.63,.19,1.35,.97,44,0,.71],
 [54.24,2,6.81,2.81,.06,1.23,1.04,42,0,.68],
 [55.96,9,6.61,2.62,-.21,1.31,1.09,42,-.19,.47],
 [57.13,77,8.61,3.36,-1.62,1.31,1.69,38,-.37,.21],
 [58.32,113,8.81,2.57,-1.97,1.53,1.39,38,.23,.07],
 [60.2,148,8.82,1.807,-1.74,1.217,.908,39,0,.09]
]
let inv=pi/180
function rail(t){
 let i=0
 while(i<path.length-2&&path[i+1][0]<=t)i++
 let a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(path.length-1,i+2)]
 let h=c[0]-b[0],u=sat((t-b[0])/h)
 return b.map((val,k)=>{
  let vb=(c[k]-a[k])/(c[0]-a[0])*h,vc=(d[k]-b[k])/(d[0]-b[0])*h
  // Hermite tangents must not let a long crane lift pull the lens back through the subject.
  if(k===2||k===3||k===5||k===7){
   const limit=(v,p,n)=>p*n<=0?0:Math.sign(v)*Math.min(Math.abs(v),2*Math.min(Math.abs(p),Math.abs(n)))
   vb=limit(vb,(b[k]-a[k])*h/Math.max(.001,b[0]-a[0]),c[k]-b[k])
   vc=limit(vc,c[k]-b[k],(d[k]-c[k])*h/Math.max(.001,d[0]-c[0]))
  }
  return mix(val,c[k],u*u*(3-2*u))+u*(1-u)*((1-u)*vb-u*vc)
 })
}
function sight(s){
 return Math.atan((line(s+9)-line(s-7))/16)
}
export function cameraLine(camera,q,m,live){
 let scale=1,axis=camera.aspect
 let s=q.s,angle=sight(s),pitch=(level(s+5.23)-level(s-5.23))/10.46
 let time=live&&q.blend===undefined?(q.finish?55.45+q.t-q.finish.at:0):q.t
 let [_,a,r,h,x,y,z,f,bank,follow]=rail(time)
 let match=q.blend??(live?1-fade(55.45,56.67,time):0)
 if(match>0){
   const boost=clamp((q.speed-12.25)*.21,-.74,1)
   a=mix(a,5.4-3.1*q.lean,match);r=mix(r,6.27+.26*boost,match)
   h=mix(h,2.79+.1*boost,match);x=mix(x,-.34*q.x+.185*q.lean,match)
   y=mix(y,1.22,match);z=mix(z,1.08,match);f=mix(f,42.28+boost*1.73,match)
   bank=mix(bank,-.8*q.lean,match);follow=mix(follow,.934,match)
 }
 const heading=angle*follow
 const az=a*inv-heading
 let air=q.air
 if(axis<1.46){
   let narrow=sat((1.46-axis)/.95)
   r*=1+.584*narrow;f+=14*narrow
 }
 camera.position.set(m.x+sin(az)*r,m.y+h+.447*air-cos(az)*r*pitch*.7,s-cos(az)*r)
 let look=V(m.x+x*cos(heading)+z*sin(heading),m.y+y+.647*air+z*pitch*.76,s+z*cos(heading)-x*sin(heading))
 camera.fov=f
 camera.lookAt(look);camera.rotateZ(bank*inv)
 camera.updateProjectionMatrix()
}
