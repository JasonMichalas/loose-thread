import {T,V,paint,mesh,pane,pi,tau,sin,cos,mix,clamp,sat,seeded,fade,bump} from './foundry.js'
// Woven jacquard ribbon. Typeset directly at UHD, in display space, after scene exposure.
function ribbon(time,stitches,life){
 let map=paint(1984,392,(g,w,h)=>{
   let rng=seeded(71782)
   const silk='#f4cf90',yellow='#f5b858',scarlet='#bf462c'
   g.translate(w/2,h/2)
   function tip(y,f){
    g.beginPath()
    for(let d of [1,-1]){
      g.lineTo(-d*f,d*y)
      g.lineTo(d*f,d*y)
      g.lineTo(d*(f+43),d*(y-45))
      g.lineTo(d*(f+101),d*(y-45))
      g.lineTo(d*(f+54),0)
      g.lineTo(d*(f+101),-d*(y-45))
      g.lineTo(d*(f+43),-d*(y-45))
    }
    g.closePath()
   }
   function diamond(x,y,r){
     g.beginPath()
     for(let i=0;i<4;i++)g.lineTo(x+r*cos(i*1.571),y+r*sin(i*1.571))
     g.closePath()
   }
   g.save();g.shadowBlur=22;g.shadowColor='#220a02a8';g.shadowOffsetY=12
   tip(137,844);g.fillStyle='#192921';g.fill();g.restore()
   tip(133,841)
   g.lineWidth=7;g.strokeStyle=silk;g.stroke()
   g.save();g.clip()
   for(let j=0;j<1974;j++){
    g.fillStyle=j%3?'#1a162f2b':'#eecab515';g.fillRect(-978+j,-176,1,382)
   }
   for(let j=0;j<288;j++){
    g.fillStyle=j%3?'#16122b27':'#eabc9310';g.fillRect(-984,-147+j,1968,1)
   }
   for(let d of [-1,1]){
    for(let y of [114,96]){
     g.fillStyle=y===96?silk:scarlet
     g.fillRect(-877,d*y-4,1754,8)
    }
    for(let i=-31;i<=31;i++){
     diamond(i*27,d*111,7);g.fillStyle=silk;g.fill()
    }
    g.fillStyle=scarlet;diamond(d*763,0,85);g.fill()
    g.strokeStyle=silk;g.lineWidth=4;g.stroke()
    for(let j=0;j<8;j++){
      g.save();g.translate(d*763,0);g.rotate(j*pi/4);g.scale(.573,1);diamond(0,30,19);g.fillStyle=silk;g.fill();g.restore()
    }
    diamond(d*763,0,11);g.fillStyle='#192921';g.fill()
    g.strokeStyle=silk;g.lineWidth=3
    g.beginPath();g.moveTo(d*255,-54);g.lineTo(d*255,54);g.stroke()
    for(let k of [-1,1]){g.fillStyle=silk;diamond(d*255,k*57,6);g.fill()}
   }
   g.restore()
   g.textAlign='center';g.textBaseline='middle'
   function small(x,y,t,z=38,ink=silk){
     g.font='bold '+z+'px Arial';g.letterSpacing='5px';g.fillStyle=ink;g.fillText(t,x,y)
   }
   small(-462,-35,'SEAMS')
   for(let j=0;j<3;j++){
     let x=-462+88*(j-1),y=32
     diamond(x,y,30);g.strokeStyle=silk;g.lineWidth=3;g.stroke()
     if(stitches&(1<<j)){g.fillStyle=yellow;diamond(x,y,21);g.fill()}
   }
   g.fillStyle='#fff7e2';g.font='bold 114px Georgia';g.letterSpacing='0px'
   g.fillText(time.toFixed(2),-12,4,363)
   g.font='italic 64px Georgia';g.fillStyle=yellow;g.fillText('s',172,25)
   small(461,-35,life?'RESCUES':'CLEAN')
   g.fillStyle='#fff7e2';g.font='bold 58px Georgia';g.fillText(life?String(life):'RIDE',461,38)
 })
 map.wrapS=map.wrapT=T.ClampToEdgeWrapping
 return map
}
export function rosette(camera){
 let m=new T.MeshBasicMaterial({transparent:true,opacity:1,depthWrite:false,depthTest:false,toneMapped:false,fog:false})
 let patch=pane(camera,m,0,0,-.24,1,1)
 patch.castShadow=patch.receiveShadow=false;patch.renderOrder=4000
 let key=''
 return (q,mode)=>{
   const age=q.finish?q.t-q.finish.at:-1
   let f=fade(2.303,2.964,age)
   if(!(patch.visible=f>.0001&&mode!=='live'&&mode!=='title'&&mode!=='saddle'))return
   let id=[q.finish.seconds,q.mask,q.life].join(';')
   if(key!==id){key=id;m.map?.dispose();m.map=ribbon(q.finish.seconds,q.mask,q.life);m.needsUpdate=true}
   let h=.48*Math.tan(camera.fov*pi/360),w=Math.min(.779,h*camera.aspect*.495,h*.971)
   m.opacity=f
   patch.position.y=h*(.387+.072*(1-f))
   patch.scale.set(w,w*392/1984,1)
 }
}
