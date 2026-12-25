import {T,V,sat,sin,cos,pi,tau,fade,bump,mix,clamp} from './foundry.js'
import {arrive,advance,director,tapeFrame,blend,seams,orientation} from './race.js'
import {hurdles,knots,step,GOAL,pointAt} from './route.js'
const $=s=>document.getElementById(s)
const show=(s,v)=>{$(s).hidden=!v}
const words=(s,v)=>{if($(s).textContent!==v)$(s).textContent=v}
const bestKey='LooseThread.Record.v1'
function read(){try{return JSON.parse(localStorage.getItem(bestKey)||'{}')||{}}catch{return {}}}
function store(v){try{localStorage.setItem(bestKey,JSON.stringify(v))}catch{}}
export function saddled(renderer,draw,music,url){
 let q=arrive(),start=true,pause=false,watch=false,practice=false,muted=false,ended=false,steps=0,first=true
 let seated=false
 let taken=-11,now=0,idle=0,last=null,lead=0,jump=false,pressed=false,touch=matchMedia('(pointer:coarse)').matches
 let bank=0,meter=0,held={},tap=false,stick=0,best=read(),saved=false,msg='',end=0,events=[],trace=[]
 const mark=document.querySelectorAll('#status i')
 const keymap={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'fast',ArrowUp:'fast',KeyS:'slow',ArrowDown:'slow',Space:'jump'}
 function guide(){
  let tips=touch?[['Drag','Steer to the gold thread'],['Hold','Release over pale grass to jump'],['Steady','Shorten the stride before a leap']]:[['A · D','Steer towards a gold thread'],['Space','Hold, then release on pale grass'],['W · S','Urge forward or shorten the stride']]
  $('guide').innerHTML=tips.map(([k,a])=>'<div><b>'+k+'</b>'+a+'</div>').join('')
 }
 const titleMarkup=$('title').innerHTML
 function layout(){
  let showMenu=start||pause||ended
  show('ink',showMenu);show('start',showMenu)
  let run=!showMenu
  show('tools',true);show('lens',run&&!watch);words('lens',seated?'Follow':'Saddle');show('controls',run&&!watch&&touch);show('watching',run&&watch)
  show('status',run&&!watch);show('hold',!start&&!ended);show('again',!start&&!ended)
  show('record',showMenu&&!!(best.clean||best.rescued))
  if(showMenu)show('hint',false)
  if(showMenu){
   words('record',[best.clean?'Clean ride  '+best.clean.toFixed(2)+' s':'',best.rescued?'With rescues  '+best.rescued.toFixed(2)+' s':''].filter(Boolean).join('     ·     '))
   if(pause){
    words('over',watch?'Watching the ride':practice?'Practice ride':'On the crossing')
    $('title').innerHTML='Ride <em>paused</em>'
    words('info','Catch the braided gold knots. Gather on the approach and release in the pale grass.')
    words('go','Continue');words('watch','Start over')
    guide()
   }else if(ended){
    words('over',watch?'The filmed line':practice?'Practice complete':q.finish.life?'Crossing complete':'Clean crossing')
    $('title').innerHTML=q.finish.seconds.toFixed(2)+' <em>s</em>'
    let v=seams(q.mask)
    words('info',v===3?'Three seams held. The calf reached the herd.':v+' of 3 seams held. You took the lower path home.')
    $('guide').innerHTML='<div><b>Streak</b>'+q.peak+' jumps in a row</div><div><b>Rescues</b>'+q.life+'</div><div><b>Result</b>'+(watch||practice?'Practice ride':saved?'Personal best':'Ride complete')+'</div>'
    words('go','Ride again');words('watch','Watch the ride')
   }else{
    words('over','The last crossing');$('title').innerHTML=titleMarkup
    words('info','Ride the backs of a moving herd. Catch three gold threads to sew a path for the calf.')
    words('go','Ride now');words('watch','Watch the ride')
    guide()
   }
  }
  words('speaker',muted?'Sound off':'Sound on');words('hold',pause?'Resume':'Pause')
  words('watching',touch?'Take the reins':'Take the reins · T')
 }
 function resetKeys(){
  held={};stick=0;tap=false
  $('pad').firstElementChild.style.transform=''
  for(let id of ['fast','slow','gather'])$(id).classList.remove('held')
 }
 function begin(film=false){
   start=pause=practice=ended=false;watch=film
   q=arrive();taken=-11;bank=0;now=0;last=null;end=0;msg='';trace=[];events=[]
   resetKeys();layout();music.start(muted)
 }
 function take(){
  if(!watch||q.finish||pause)return
  taken=q.t;watch=false;practice=true;layout();msg='Practice ride';end=q.t+1.26
 }
 function hold(on){
   if(start||ended)return
   pause=on;resetKeys();q.hold=false;q.ready=0;bank=0;now=0;last=null;layout();music.pause(on)
 }
 $('watching').onclick=take
 $('go').onclick=()=>pause?hold(false):begin(false)
 $('watch').onclick=()=>pause?begin(false):begin(true)
 $('again').onclick=()=>begin(false)
 $('hold').onclick=()=>hold(!pause)
 function mute(){muted=!muted;layout();music.mute(muted)}
 $('speaker').onclick=mute
 function lens(){
  if(watch||pause||ended||start||q.finish)return
  seated=!seated
  words('lens',seated?'Follow':'Saddle')
 }
 $('lens').onclick=lens
 function press(k,a){
   if(!a){held[k]=false;return}
   if(start||ended||pause||watch||q.fall)return
   if(k==='jump'&&!held.jump)tap=true
   held[k]=true
 }
 addEventListener('keydown',e=>{
   let k=e.code
   if(e.metaKey||e.ctrlKey||e.altKey)return
   if(keymap[k]||['KeyT','KeyP','KeyR','KeyM','KeyF','Enter','Escape'].includes(k))e.preventDefault()
   if(e.repeat)return
   if(k==='KeyC'){lens();return}
   if(k==='KeyR'){begin(false);return}
   if(k==='KeyM'){mute();return}
   if(k==='KeyF'){let silent=music.toggle();msg=silent?'Music off':'Music on';end=q.t+1.07;return}
   if(k==='KeyT'){take();return}
   if(k==='Escape'||k==='KeyP'){hold(!pause);return}
   if(k==='Enter'||k==='Space'){
    if(start||ended){begin(false);return}
    if(pause){hold(false);return}
   }
   if(keymap[k])press(keymap[k],true)
 })
 addEventListener('keyup',e=>{if(keymap[e.code])press(keymap[e.code],false)})
 addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;layout()}},true)
 for(let [id,k] of [['gather','jump'],['fast','fast'],['slow','slow']]){
   let btn=$(id)
   btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);press(k,true);btn.classList.add('held')}
   btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>{press(k,false);btn.classList.remove('held')}
 }
 let pad=$('pad'),finger=null,origin=0,knob=pad.firstElementChild
 function drag(e){
   if(finger!==e.pointerId)return
   let r=pad.getBoundingClientRect()
   stick=clamp((origin-e.clientX)/Math.min(51,r.width*.32),-1,1)
   knob.style.transform='translateX('+(-stick*32)+'px)'
 }
 function release(e){
   if(e.pointerId!==finger)return
   finger=null;stick=0;knob.style.transform=''
 }
 for(let c of [pad,$('flight')]){
  c.onpointerdown=e=>{if(watch||pause||start||ended)return
   e.preventDefault();finger=e.pointerId
   let r=c.getBoundingClientRect()
   origin=c===pad?r.left+r.width*.5:e.clientX
   c.setPointerCapture(finger);drag(e)}
  c.onpointermove=drag;c.onlostpointercapture=c.onpointerup=c.onpointercancel=release
 }
 addEventListener('blur',()=>hold(true))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hold(true)})
 function stepOnce(){
  last=tapeFrame(q)
  let input=watch?director(q):{turn:stick||(+!!held.left-+!!held.right),urge:+!!held.fast-+!!held.slow,jump:tap||!!held.jump}
  tap=false
  let prev=trace.at(-1)
  if(!prev||prev[1]!==input.turn||prev[2]!==input.urge||prev[3]!==input.jump)trace.push([q.seq,input.turn,input.urge,input.jump])
  advance(q,input);steps++
  for(let e of q.events){
    music.play(e,q)
    if(e.name==='lost'){resetKeys();msg=({rent:'Missed the far edge',edge:'Off the hem',eye:'Missed the eye',dyke:'Caught the wall',hedge:'Clipped the hedge',shuttle:'Lost the shuttle'})[e.reason]||'Loose thread';end=q.t+1.489}
    if(e.name==='stitch'){msg='Seam '+['I','II','III'][e.i]+'  ·  Joined';end=q.t+1.229}
    if(e.name==='detour'){msg='Lower path';end=q.t+1.06}
    if(e.name==='finish'){
      let k=q.life?'rescued':'clean';saved=false
      if(!practice&&!watch&&(!best[k]||q.clock<best[k])){saved=true;best[k]=q.clock;store(best)}
      show('watching',false);show('lens',false);show('controls',false);show('status',false);end=0
    }
  }
  music.tick(q)
  if(q.finish&&q.t-q.finish.at>=4.249){ended=true;layout();music.pause(true)}
 }
 function drawHints(){
  mark.forEach((v,i)=>v.classList.toggle('spun',Boolean((1<<i)&q.mask)))
  let s=q.t<end?msg:''
  if(!q.fall&&!q.finish&&!watch){
   if(q.t<2.11&&!q.hold)s=touch?'Hold for the jump':'Hold Space to gather'
   let g=hurdles.find(h=>h.s>q.s&&h.s<q.s+19)
   if(g&&!q.jump){
    let u=(g.s-q.s)/q.speed
    if(u<.825&&u>.338)s=q.hold?'Release':'Jump'
    else if(u>.822)s=q.hold?'Gathering':touch?'Hold to jump':'Hold Space'
   }
  }
  let yes=!watch&&s&&!ended&&!pause&&!q.finish
  show('hint',!!yes);if(yes)words('hint',s)
 }
 function tick(t){
   let dt=now?clamp((t-now)*.001,0,.123):0;now=t
   if(pause||ended)return
   if(start){
    idle+=dt
    let a={...q,phase:1.021+.019*sin(idle*2),speed:0,rest:1,look:.29+.093*cos(idle*.843),t:idle,s:0}
    draw(a,'title');return
   }
   bank+=dt
   while(bank>=step&&!ended){stepOnce();bank-=step}
   let out=blend(last,tapeFrame(q),bank/step)
   if(practice&&!watch&&q.t-taken<.837)out.blend=fade(0,.837,q.t-taken)
   draw(out,watch?'movie':seated&&!q.finish&&!q.fall?'saddle':'live')
   drawHints()
 }
 layout();show('ui',true)
 renderer.setAnimationLoop(tick)
 return ()=>({q,pause,watch,practice,start,ended,trace,muted,touch,steps,bank,seated})
}
