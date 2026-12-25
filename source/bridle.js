import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake,seeded} from './foundry.js'
import {grid,tor,coin,spun,along} from './forms.js'
import {shape,link,sweep,point} from './workshop.js'
export function bridle(root,k){
 let skull=group(root)
 let cheeks=shape(skull,k.bay,[
  [-.543,.006,.015,.235],[-.536,.05,.058,.235],[-.505,.079,.094,.223],[-.46,.094,.113,.211],[-.409,.093,.106,.192],[-.367,.081,.099,.156],[-.306,.092,.113,.121],[-.259,.107,.144,.082],
  [-.21,.131,.175,.038],[-.163,.131,.168,.026],[-.12,.121,.156,.025],[-.079,.113,.131,.016],[-.023,.098,.116,.005],[.015,.084,.085,-.004],[.048,.047,.045,-.011],[.055,.004,.004,-.009]
 ],'y',43,3,(v,a,t)=>{
   v.x*=1-.063*bump(t,.453,.63,.1)*cos(a)*cos(a)
   v.z+=.012*bump(t,.492,.63,.162)*cos(a)
 },[1,1.34])
 let ears=[],eyes=[],rnd=seeded(1914)
 let level=k.grey
 let suede=mat(0x302223,.749),sclera=mat(0x412620,.521)
 let warm=mat(0x9b6949,.833)
 let texture=seeded(824)
 shape(skull,k.grey,[[-.552,.012,.046,.223],[-.545,.055,.087,.234],[-.508,.079,.106,.23],[-.468,.095,.113,.222],[-.432,.095,.106,.216],[-.399,.071,.074,.204],[-.39,.015,.014,.194]],'y',32,3)
 oval(skull,k.hoof,0,-.498,.307,.071,.039,.037)
 // Soft lip, two whisker pads and chin.
 oval(skull,k.grey,0,-.509,.176,.064,.05,.061)
 for(let s of [-1,1]){
  oval(skull,k.bay,.069*s,-.202,-.003,.078,.099,.116).rotation.x=.142
  let rim=oval(skull,k.hoof,.072*s,-.447,.289,.033,.046,.026)
  rim.rotation.z=-s*.51
  let nostril=oval(skull,k.hole,.086*s,-.441,.304,.019,.028,.016);nostril.rotation.z=-s*.61;nostril.userData.dynamic=true
  let wrinkle=thread(skull,k.grey,[V(.076*s,-.433,.317),V(.093*s,-.42,.312),V(.099*s,-.437,.297),V(.099*s,-.468,.275)],.0052,8)
  thread(skull,k.hole,[V(0,-.522,.338),V(.047*s,-.51,.316),V(.087*s,-.494,.251),V(.093*s,-.467,.216)],.0037,8)
  // Outer orbital fold, lacrimal channel and a travelling upper lid.
  let eye=group(skull,.114*s,-.131,.116);eye.rotation.y=s*1.013;eye.rotation.x=-.113
  oval(eye,k.shadow,0,0,0,.051,.035,.021)
  oval(eye,sclera,0,-.001,.01,.037,.023,.02)
  oval(eye,k.eye,0,-.002,.014,.03,.021,.022)
  oval(eye,k.caramel,0,-.004,.032,.018,.015,.0056)
  oval(eye,k.eye,0,-.002,.035,.016,.0095,.0044)
  oval(eye,k.sparkle,.009,.006,.037,.0026,.0019,.0019)
  thread(eye,k.bay,[V(-.043,-.004,.012),V(-.019,-.02,.022),V(0,-.024,.023),V(.019,-.018,.021),V(.043,.001,.012)],.0046,6)
  thread(eye,suede,[V(-.036,-.007,.019),V(-.02,-.018,.025),V(0,-.02,.026),V(.024,-.015,.026),V(.034,-.003,.015)],.0024,6)
  thread(eye,k.bay,[V(-.043,.001,.009),V(-.019,.025,.02),V(0,.028,.023),V(.025,.018,.02),V(.042,0,.009)],.0061,6)
  for(let j=0;j<52;j++){
    let u=texture(.08,.947),x=(u-.5)*.064
    let a=V(x,.001+.018*sin(u*pi),.018+.016*sin(u*pi))
    rod(eye,j%6?k.dark:warm,a,a.clone().add(V(.23*x,.0035+texture(-.003,.004),texture(.003,.011))),.00076,.00016,4)
  }
  thread(eye,k.dark,[V(-.037,-.004,.019),V(-.025,.016,.027),V(0,.021,.028),V(.024,.012,.026),V(.034,-.005,.014)],.0035,6)
  let lid=oval(eye,k.shadow,0,.017,.024,.036,.006,.016)
  lid.userData.dynamic=true; bake(eye)
  eyes.push({lid,s,nostril})
  let ear=group(skull,.073*s,-.013,-.012)
  shape(ear,k.shadow,[[-.03,.024,.028],[.018,.039,.034],[.063,.037,.027,-.002,.006*s],[.111,.022,.019,.012,.009*s],[.147,.004,.004,.029,.012*s]],'y',24,3)
  let inside=oval(ear,k.rim,.005*s,.073,.021,.024,.052,.009);inside.rotation.x=.015
  thread(ear,k.dark,[V(-s*.013,0,.022),V(-s*.029,.053,.023),V(-s*.009,.104,.026),V(.011*s,.143,.031)],.006,6)
  for(let j=0;j<98;j++){
    let t=texture(.12,.95),x=.009*s*t+texture(-.026,.026)*(1-t**3)
    let o=V(x,.13*t,.023+.008*t)
    rod(ear,j%9===1?warm:j%4?k.dark:k.bay,o,o.clone().add(V(-x*.32,texture(.004,.023),texture(.002,.009))),.0014,.00019,4)
  }
  ears.push({ear,s})
  let path=[V(.082*s,.01,-.046),V(.132*s,-.046,.009),V(.147*s,-.135,.015),V(.139*s,-.199,.047),V(.119*s,-.272,.111),V(.101*s,-.332,.181),V(.099*s,-.416,.227)]
  let band=sweep(skull,k.bridle,30,7);band.set(path,.0034,.013)
  thread(skull,k.welt,path.map(a=>a.clone().add(V(.003*s,.004,.008))),.0014,6)
  let buckle=tor(skull,k.brass,.142*s,-.194,.047,.018,.0041,22,6);buckle.rotation.y=pi/2
  for(let i=0;i<4;i++)oval(skull,k.glint,s*(.13-i*.0046),-.23-i*.023,.075+i*.022,.003,.0035,.003)
  let bit=tor(skull,k.ring,.107*s,-.424,.217,.036,.0057,36,8);bit.rotation.y=pi/2
  let end=tor(skull,k.brass,.115*s,-.412,.228,.018,.0032,22,6);end.rotation.y=pi/2
  rod(skull,k.ring,V(.065*s,-.466,.221),V(.112*s,-.445,.222),.0062)
  let half=sweep(skull,k.bridle,24,7)
  let top=[V(0,-.065,.149),V(.062*s,-.062,.121),V(.102*s,-.057,.083),V(.124*s,-.045,.025),V(.108*s,-.033,-.057),V(0,-.016,-.126)]
  half.set(top,.015,.0046,V(0,1,0))
  thread(skull,k.brass,top.map(v=>v.clone().add(V(0,.012,.004))),.0028,6)
  for(let i=0;i<3;i++)oval(skull,k.glint,.041*s*(i+.1),-.063,.151-i*i*.0115,.0067,.0067,.0039)
  let nose=sweep(skull,k.saddle,22,6)
  let path2=[V(0,-.332,.249),V(.06*s,-.344,.232),V(.086*s,-.356,.195),V(.09*s,-.376,.134),V(.067*s,-.39,.088),V(0,-.4,.067)]
  nose.set(path2,.013,.0045,V(0,1,0))
  thread(skull,k.flax,path2.map(v=>v.clone().add(V(.002*s,.009,.004))),.0019,6)
  for(let i=0;i<13;i++){
   let x=rnd(.025,.081),y=rnd(-.524,-.48)
   let a=V(s*x,y,.329-x*.54)
   rod(skull,k.dark,a,a.clone().add(V(s*.013,-.022,.02)),.0009,.00025,3)
  }
 }
 // The white star follows the changing face profile. Individual edges vary with hair direction.
 let blaze=[[-.318,.002,.249],[-.286,.011,.245],[-.258,.014,.241],[-.204,.024,.229],[-.16,.031,.208],[-.128,.036,.192],[-.101,.027,.175],[-.077,.013,.152],[-.064,.003,.15]]
 shape(skull,k.cream,blaze.map(([y,w,z])=>[y,w,.012,z,.005*sin(y*61)]),'y',24,4,(v,a,t)=>{v.x*=.9+.142*sin(t*49+sin(a))+.086*cos(t*118)})
 for(let i=0;i<15;i++){
  let a=sweep(skull,[k.black,k.dark,k.curl][i%3],7,5)
  let x=rnd(-.055,.056)
  a.set([V(x,0,-.1),V(x,.063,.002),V(x+.016,.041,.088),V(x+.044,-.029,.132),V(x+.079,rnd(-.097,-.037),.128)],u=>.015*(1-u*u),u=>.008*(1-u))
 }
 for(let i=0;i<109;i++){
  let a=sweep(skull,[k.black,k.dark,k.curl,k.black,k.dark,k.shadow,k.tip][i%7],11,4)
  let x=texture(-.041,.033),j=texture(-.012,.013),w=texture(.00072,.002)
  a.set([V(x,0,-.092),V(x,.067+j,.001),V(x+.014,.049+j,.088),V(x+.042,-.021+j,.139),V(x+.053,texture(-.097,-.049),.15+j)],u=>w*(1-u*u),u=>w*.73*(1-u))
 }
 for(let {ear} of ears)bake(ear)
 bake(skull)
 return (b,q)=>{
  skull.position.copy(b.poll);skull.quaternion.copy(b.skull)
  let u=q.phase*tau,c=q.t
  for(let {ear,s} of ears){
    let flick=bump(c%4.58,2.63,2.72,.23)*(.49+s*.43)
    ear.rotation.z=-s*(.25+.123*sin(c*4.11+s)-.134*b.earCue+.277*flick)
    ear.rotation.y=s*(.43+.4*sin(c*2.08+s*.73)-.343*b.earCue+1.4*flick)
    ear.rotation.x=.125+.264*b.earCue+.186*b.push+.086*cos(u+s*.152)-.773*flick
  }
  for(let {lid,s,nostril} of eyes){
   let blink=bump((c+.007*s)%3.734,1.164,1.187,.076)
   lid.scale.y=.006+.018*blink;lid.position.y=.019-.019*blink;lid.position.z=.024+.007*blink
   nostril.scale.z=.017+.003*cos(u*.5-.63)
  }
 }
}
