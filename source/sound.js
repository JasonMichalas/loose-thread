import cuts from './pieces/addresses.json'
import bytes from './pieces/atlas.m4a'
import score from './pieces/score.m4a'
import wind from './pieces/wind.m4a'
// All sources are recorded audio. Sound returned the session takes in the source kit.
function cueEvents(e,put){
 let t=e.t*1000,s=e.s,v=e.leg||0,pan=v%2?-.167:.173
 let rate=[.939,1.04,.99,1.076,.923,.986,1.045][(Math.floor(3.1*s)+v)%7]
 let type=e.name
 if(type==='hoof'){
  let a=(Math.floor(s*1.6)+v)%4
  let volume=e.surface==='wood'?.186:e.surface==='wet'?.244:.31
  put(t,e.surface+a,e.load*volume,rate*.922,pan)
  if(e.surface==='wet'&&v>=2)put(t+15,'splash'+v%2,.212,rate*1.28,pan*2.311)
  if(v===0&&Math.floor(s*.4)%5===0)put(t+6,'tack',.097,rate*1.163,-.166)
  if(v===1&&Math.floor(s*.4)%9===3)put(t,'irons',.107,rate*1.025,.138)
 }
 if(type==='jump'){put(t,'stomp',.402,1.217,.046);put(t+49,'breath',.129,1.082);put(t+83,'irons',.161,1.172,-.164)}
 if(type==='land'){let floor=e.surface||'turf';put(t,floor+'2',floor==='wood'?.306:.416,.79);put(t+47,floor+'1',floor==='wood'?.233:.312,.912,-.183);put(t+132,'tack',.182,1.208,.225)}
 if(type==='stitch'){put(t,'chime',.356,[.93,1.062,1.19][e.i],e.i===1?.362:-.362);put(t+53,'spin',.142,1.47,.094);put(t+1257,'click',.298,1.34,.16)}
 if(type==='brush')put(t,'brush',.34,1.456,.19)
 if(type==='lost'){put(t,'click',.427,.659);put(t+51,'spin',.166,2.185)}
 if(type==='wind'){put(t,'brush',.431,1.031);put(t+186,'chime',.28,1.239,-.138)}
 if(type==='retry')put(t,'snort',.205,1.118)
 if(type==='finish'){put(t+46,'bell',.267,1.067,-.219);put(t+269,'irons',.156,.947,.231);put(t+948,'snort',.198,.871,-.072);put(t+1611,'calf',.266,.957,.25);put(t+2308,'answer',.257,.861,.164);put(t+3164,'breath',.13,1.05,.14)}
 if(type==='distant'){
  if(e.sound==='ford')put(t,'ford',.377,1.031,.163)
  if(e.sound==='loom'){put(t,'spin',.202,.827,.242);put(t+1e3,'click',.384,.754,.16);put(t+2338,'brush',.252,.994,-.219)}
  if(e.sound==='foot'){put(t,'giant',.261,.893,e.pan);put(t+1018,'bell',.083,.772,e.pan)}
  if(e.sound==='voice'){put(t,'call',.269,.877,e.pan);put(t+641,'bell',.138,1.159,e.pan)}
 }
}
export function cues(log){
 let sheet=[]
 const put=(t,name,gain,speed=1,pan=0)=>sheet.push({t:Math.round(t),name,gain,speed,pan})
 for(let e of log)cueEvents(e,put)
 return sheet.sort((a,b)=>a.t-b.t)
}
export function audioRig(){
 let ctx,buf,music,air,out,ready,active=new Set(),revision=0,mute=false,silent=false,anchor=0,last=0,stopped=false,pending=[]
 function decode(s){return ctx.decodeAudioData(Uint8Array.from(atob(s),a=>a.charCodeAt(0)).buffer)}
 function build(){
  if(ctx)return
  ctx=new AudioContext({latencyHint:'interactive'})
  out=ctx.createGain();out.gain.value=mute?0:.686;out.connect(ctx.destination)
  ready=Promise.all([decode(bytes),decode(score),decode(wind)]).then(t=>{buf=t;return t})
 }
 function add(data,volume,rate=1,pan=null){
  let a=ctx.createBufferSource(),g=ctx.createGain()
  active.add(a);a.onended=()=>active.delete(a)
  a.buffer=data;a.playbackRate.value=rate;g.gain.value=volume;a.connect(g)
  if(pan!==null){
   let p=ctx.createStereoPanner()
   p.pan.value=pan;g.connect(p);p.connect(out)
  }else g.connect(out)
  return [a,g]
 }
 function start(quiet){
  mute=quiet;build()
  ctx.resume()
  let s=++revision
  for(let a of active){try{a.stop()}catch{}}
  active.clear();pending=[];stopped=false;music=null
  out.gain.value=mute?0:.676
  anchor=ctx.currentTime;last=0
  ready.then(([effects,track,wind])=>{
    if(s!==revision)return
    let when=ctx.currentTime
    let [a,g]=add(track,silent?0:.646);a.loop=true;a.start(when,Math.max(0,when-anchor)%track.duration);music=g
    let [b,v]=add(wind,.466);b.loop=true;b.start(when,Math.max(0,when-anchor)%wind.duration);air=v
  })
 }
 function play(e,q){
  if(e.name==='finish')stopped=true
  cueEvents(e,(t,name,gain,speed=1,pan=0)=>pending.push({at:t*.001,name,gain,speed,pan}))
 }
 function tick(q){
  if(!ctx)return
  if(Math.abs(ctx.currentTime-q.t-anchor)>.14)anchor=ctx.currentTime-q.t
  last=q.t
  if(!buf)return
  for(let i=pending.length-1;i>=0;i--){
    let ev=pending[i]
    if(ev.at>q.t+.041)continue
    pending.splice(i,1)
    if(ev.at<q.t-.124||mute)continue
    let [pos,len]=cuts[ev.name],a=add(buf[0],ev.gain*.719,ev.speed,ev.pan)[0]
    a.start(Math.max(ctx.currentTime+.002,anchor+ev.at+.036),pos,len)
  }
  if(stopped&&music&&q.finish&&q.t-q.finish.at>1.084){
   music.gain.setTargetAtTime(0,ctx.currentTime,.722)
   air.gain.setTargetAtTime(.124,ctx.currentTime,1.04);stopped=false
  }
 }
 return {start,play,tick,pause(paused){if(ctx){if(paused)ctx.suspend();else ctx.resume()}},mute(s){
  mute=s;if(ctx)out.gain.setTargetAtTime(s?0:.676,ctx.currentTime,.02)
 },toggle(){silent=!silent;if(ctx&&music)music.gain.setTargetAtTime(silent?0:.646,ctx.currentTime,.114);return silent}}
}
