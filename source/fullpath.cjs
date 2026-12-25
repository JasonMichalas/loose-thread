const {chromium}=require('playwright-core'),url=require('url'),path=require('path'),assert=require('node:assert')
const test=process.argv[2]||'keys',label=process.argv[3]||'rideTest1',touch=test==='pad'
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--force-high-performance-gpu','--use-angle=d3d11','--disable-renderer-backgrounding']})
try{
 let p=await b.newPage({viewport:touch?{width:844,height:390}:{width:1280,height:720},hasTouch:touch}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('request',e=>{if(/^http/.test(e.url())&&!e.isNavigationRequest())errors.push(e.url())})
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-427))})
 let start=Date.now()
 const shot=(s)=>p.screenshot({path:label+'-'+s+'.jpg',quality:89})
 const until=(fn,v=null,timeout=24000)=>p.waitForFunction(fn,v,{timeout})
 const read=()=>p.evaluate(()=>{let {q,practice,start,ended,pause,touch}=view();return {t:q.t,s:q.s,x:q.x,life:q.life,cleared:q.cleared,mask:q.mask,finish:q.finish,practice,start,ended,pause,touch}})
 let t0=process.env.SITE||url.pathToFileURL(path.resolve(process.env.TARGET||'index.html')).href
 await p.goto(t0,{timeout:180000})
 await p.evaluate(()=>window.loaded)
 console.log('Load ms',Date.now()-start,await p.evaluate(()=>{let gl=document.querySelector('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 let cd=touch?await p.context().newCDPSession(p):null
 async function tap(id){if(touch)await p.tap('#'+id);else await p.click('#'+id)}
 let r=null
 async function pointer(type,dx=0){
  if(type==='touchStart'&&!r)r=await p.locator('#gather').boundingBox()
  assert(r)
  await cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+r.width*.5+dx,y:r.y+r.height*.5,id:1}]})
 }
 async function down(){if(touch)await pointer('touchStart');else await p.keyboard.down('Space')}
 async function up(){if(touch)await pointer('touchEnd');else await p.keyboard.up('Space')}
 const rec=()=>p.evaluate(()=>localStorage.getItem('LooseThread.Record.v1'))
 await shot('menu')
 if(test==='practice'){
   await tap('watch')
   await until(()=>view().q.jumpPhase>.24)
   await p.keyboard.press('t')
   let s=await read();console.log('Midair',s);assert(s.practice)
   await until(()=>view().q.s>50)
   await p.keyboard.press('c');assert(await p.evaluate(()=>view().seated));await shot('saddle')
 }else{
   await tap('go')
   await until(()=>view().q.t>.52)
   if(test==='edge'){
    await p.keyboard.down('d')
    await until(()=>view().q.life>0);await p.keyboard.up('d')
    await shot('unravel')
    await until(()=>!view().q.fall)
    await until(()=>view().q.life===2)
    await shot('fall')
    await until(()=>!view().q.fall)
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
    let w=await read();assert(w.pause)
    await p.waitForTimeout(330);assert(w.t===(await read()).t)
    await tap('go');await p.keyboard.press('p');await shot('pause');await tap('go')
    await p.keyboard.press('m');assert(await p.evaluate(()=>view().muted));await p.keyboard.press('m')
    await p.keyboard.press('f');await p.keyboard.press('f')
    console.log('Two rescues and pause',w)
   }
 }
 await p.evaluate(()=>{
   let last=0;window.timing=[];window.hitches=[]
   requestAnimationFrame(function tick(t){if(last>0)timing.push(t-last);if(last>0&&t-last>150)hitches.push([t-last,view().q.s]);last=t;if(!view().ended)requestAnimationFrame(tick)})
 })
 if(touch)r=await p.locator('#gather').boundingBox()
 let previous=(await read()).life
 for(let z of [45,102,282,361,508,646]){
   if((await read()).s>z)continue
   if(z===282||z===508||z===646){
     const [k,sign,bit]=z===282?[176,1,1]:z===508?[412,-1,2]:[550,1,4]
     const a=sign===1?'a':'d',b=sign===1?'d':'a'
     await until((k)=>view().q.s>=k-11,k,28000)
     await p.keyboard.down(a)
     await until(sign=>(view().q.x+.115*view().q.vx)*sign>2.34,sign)
     await p.keyboard.up(a)
     await until(k=>view().q.s>k+.25,k)
     const q=await read()
     console.log('Knot',k,q.x,'mask',q.mask)
     assert(q.mask & bit)
     if(k===412)await shot('weaving')
     await p.keyboard.down(b)
     await until(sign=>(view().q.x+.144*view().q.vx)*sign<.46,sign)
     await p.keyboard.up(b)
   }
   await until(z=>view().q.s>=z-view().q.speed*1.22,z,41000)
   await down()
   await until(z=>view().q.s>=z-view().q.speed*.715,z)
   await up()
   await until(z=>view().q.s>z+6||view().q.fall,z)
   let r=await read()
   console.log('Cleared',z,r.cleared,r.life,r.t.toFixed(2))
   if(r.life!==previous)console.log(JSON.stringify(await p.evaluate(()=>{let {q,trace}=view();return {controls:trace.slice(-6),events:q.log.slice(-6),reason:q.fall}})))
   assert.equal(r.life,previous)
   if(test==='practice'&&z===282){await p.click('#lens');assert(!await p.evaluate(()=>view().seated));await shot('follow')}
 }
 await until(()=>view().ended)
 await shot('result')
 const finish=await read(),best=await rec()
 console.log('Finish',JSON.stringify(finish),'best',best)
 assert.equal(finish.mask,7);assert.equal(finish.cleared,6);assert(finish.finish)
 if(test==='practice')assert(!best)
 else assert(+JSON.parse(best)[previous?'rescued':'clean']>0)
 console.log('Frame ms',await p.evaluate(()=>{let s=timing.sort((a,b)=>a-b);return [s.length,...[.50,.95,.99,1].map(n=>Number(s[Math.floor(n*(s.length-1))].toFixed(1)))]}))
 console.log('Over 150 ms',await p.evaluate(()=>hitches.sort((a,b)=>b[0]-a[0]).slice(0,8)))
 await tap('go');await until(()=>view().q.t>.28);assert.equal((await read()).life,0)
 await p.reload({timeout:150000});await p.evaluate(()=>window.loaded);assert.equal(await rec(),best)
 assert.deepEqual(errors,[]);console.log('PASS',test)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


