import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake,seeded} from './foundry.js'
import {grid,tor,coin,spun,along} from './forms.js'
import {shape,link,sweep,point} from './workshop.js'
import {dyed} from './cloth.js'
import {castHand} from './anatomy.js'
import {flaps} from './garment.js'
import {positionRider} from './seat.js'
import {portrait} from './iona.js'
import {saddler,linework} from './saddler.js'
export function rider(root,k,back){
 k.green=dyed('coat',0x114738,.85,.012,.481,.064,.13)
 const pine=k.green,seam=dyed('coat',0x39725a,.891,.021,.35,.049,.12),dark=dyed('coat',0x0d2923,.92,0,.52,.064,.12)
 const buff=dyed('coat',0xae926f,.86,.026,.55,.054,.084),oat=dyed('wool',0xf3dbba,.87,.02,.536,.06,.212),russet=dyed('hide',0x8c4129,.69,.05,.54,.041,.016),leather=dyed('hide',0x562916,.754,.033,.45,.069,.021)
 saddler(back,k)
 const head=portrait(root,k),torso=group(root),belt=group(root)
 let jacket=shape(torso,pine,[[-.073,.106,.086,-.013],[-.016,.158,.131,-.009],[.025,.171,.132,-.016],[.071,.153,.104,-.01],[.113,.13,.099,-.003],[.15,.122,.093],[.206,.125,.095],[.253,.138,.107,.005],[.339,.159,.124,.015],[.398,.164,.109,.008],[.441,.165,.097,.003],[.469,.153,.078],[.485,.1,.07],[.495,.069,.048],[.494,.052,.04]],'y',34,3,(v,a,t)=>{
   let r=bump(v.y,.024,.249,.14)*.0053*sin(6*a+t*32+sin(t*42))
   v.x+=r*sin(a);v.z+=r*cos(a)
 },[1.32,1.12],.86)
 shape(torso,leather,[[.104,.137,.106],[.11,.139,.109],[.144,.133,.105],[.146,.126,.101]],'y',34)
 box(torso,k.brass,0,.126,.112,.061,.041,.014,.003)
 box(torso,k.hole,0,.126,.119,.043,.027,.005,.0019)
 thread(torso,dark,[V(0,.138,.104),V(0,.276,.119),V(0,.341,.139),V(0,.391,.12),V(0,.443,.103),V(0,.488,.052)],.006)
 for(let i=0;i<5;i++){
  let h=.17+i*.058
  oval(torso,k.brass,.011,h,.107+.032*bump(h,.318,.341,.116),.007,.007,.004)
 }
 // Split collar. A bright woven stock draws the eye to her face.
 shape(torso,oat,[[.467,.075,.081,.016],[.499,.081,.083,.012],[.52,.066,.074,.021],[.554,.057,.063,.029],[.573,.054,.058,.032]],'y',26)
 shape(torso,k.plaid,[[.458,.083,.082,.022],[.47,.098,.101,.017],[.489,.098,.1,.025],[.51,.091,.088,.024],[.532,.081,.094,.035],[.536,.075,.085,.032]],'y',30,2,(v,a,t)=>{v.y+=.008*sin(a*3+pi*t)})
 for(let s of [-1,1]){
  thread(torso,seam,[V(.123*s,.435,-.059),V(.106*s,.38,-.09),V(.051*s,.277,-.108),V(.083*s,.148,-.085)],.003)
  thread(torso,k.flax,[V(.06*s,.472,.076),V(.081*s,.423,.099),V(.023*s,.335,.142)],.0042)
  thread(torso,k.brass,[V(.149*s,.46,-.021),V(.117*s,.447,-.071),V(.062*s,.437,-.094),V(0,.429,-.104)],.0033)
  for(let j=0;j<3;j++){
   let x=.014+j*.013
   thread(torso,k.flax,[V(s*x,.382+j*.002,-.107),V(s*(x+.021),.405,-.102),V(s*(x+.032),.418,-.096)],.0024)
  }
  let pouch=group(torso,.128*s,.125,.021)
  box(pouch,leather,0,0,0,.063,.077,.089,.009);box(pouch,russet,s*.009,.019,.002,.062,.049,.094,.009)
  box(pouch,k.brass,s*.039,.004,.002,.008,.02,.014,.002);bake(pouch)
 }
 const shawl=tor(torso,k.glint,0,.388,-.109,.033,.0035,30,6)
 rod(torso,k.glint,V(-.029,.365,-.111),V(.033,.421,-.102),.0032)
 // The bobbin is on the saddle rack, clear of the jacket.
 shape(torso,pine,[[-.083,.062,.083],[-.068,.144,.126],[-.023,.166,.142],[.045,.154,.116],[.088,.141,.111]],'y',24)
 let coat=[]
 let arms=[],legs=[]
 // The compression bands gather in the inside of a bend. Their angle varies round the arm.
 const ripple=(v,a,t)=>{
   const bunch=.72*bump(v.y,.613,.913,.11)+.34*bump(v.y,.16,.28,.126)
   const crease=(.55+.33*cos(a+.14))*bunch*(.0063*sin(v.y*53+2.9*sin(a+.7)+.62*sin(a*3+12*t))+.0033*cos(19*v.y+4*a))
   v.y+=.007*sin(a*3+t*18)+.009*cos(a*2+9*t);v.x+=sin(a)*crease;v.z+=cos(a)*crease
 }
 for(let side of [-1,1]){
  let s=side
  oval(torso,pine,.143*s,.43,0,.068,.061,.079)
  const shoulder=group(root),under=group(root),mitt=group(root),thigh=group(root),boot=group(root),foot=group(root)
  shape(shoulder,pine,[[-.195,.021,.021],[-.14,.056,.059],[-.035,.069,.077],[.066,.075,.079],[.314,.069,.07],[.626,.059,.069],[.783,.055,.057],[.816,.059,.062],[.893,.054,.056],[.952,.061,.061],[1.045,.055,.057],[1.153,.014,.021]],'y',34,5,ripple)
  shape(shoulder,dark,[[.373,.07,.076],[.421,.07,.075],[.49,.067,.072]],'y',23)
  shape(shoulder,k.flax,[[.388,.071,.077],[.404,.071,.077]],'y',23)
  shape(under,pine,[[-.162,.017,.022],[-.07,.049,.055],[.026,.061,.061],[.172,.057,.059],[.236,.058,.06],[.304,.054,.055],[.401,.057,.058],[.483,.052,.054],[.596,.05,.052],[.671,.044,.045],[.841,.039,.037],[.943,.037,.036],[1.04,.018,.02]],'y',32,5,ripple)
  shape(under,dark,[[.667,.051,.052],[.74,.05,.049],[.82,.044,.045]],'y',19)
  shape(under,k.flax,[[.781,.048,.048],[.816,.046,.046]],'y',22)
  shape(under,leather,[[.822,.039,.041],[.833,.044,.046],[.88,.044,.046],[.974,.039,.041],[1.055,.036,.037],[1.127,.032,.031]],'y',28)
  shape(under,russet,[[.84,.045,.047],[.871,.045,.047],[.98,.039,.044]],'y',28)
  for(let j=0;j<20;j++){
    let a=j*pi/10
    rod(under,k.welt,V(sin(a)*.0458,.873,cos(a)*.047),V(sin(a+.164)*.0458,.873,cos(a+.164)*.047),.00079)
  }
  oval(under,k.brass,s*.045,.92,0,.0029,.014,.0041)
  shape(mitt,leather,[[-.045,.019,.016,.028],[-.016,.031,.038,.03],[.012,.03,.044,.031],[.029,.025,.039,.027],[.045,.012,.018,.032]],'y',21)
  // Inside-hand axis follows the line of the leather reins. Roll the thumb to the top.
  let palm=group(mitt)
  palm.matrixAutoUpdate=false
  palm.matrix.set(0,.614*s,.26*s,.022*s,-.865,0,0,-.006,0,.231,-.587,.063,0,0,0,1)
  let grasp=castHand(palm,k)
  let notch=group(mitt,.001*s,-.006,.071)
  let stem=drum(notch,k.bridle,0,0,0,.0122,.087,18)
  let turn=sweep(notch,k.bridle,15,7)
  turn.set([V(0,.023,0),V(-.006*s,.044,.002),V(-.021*s,.045,-.004),V(-.031*s,.026,-.037),V(-.036*s,-.043,-.043),V(-.026*s,-.083,-.031)],.00252,.0082)
  oval(notch,leather,-.019*s,.029,.006,.014,.017,.024).rotation.y=-s*.51
  for(let j=0;j<4;j++)thread(notch,k.welt,[V(.015*s,j*.016-.029,-.001),V(.013*s,j*.016-.029,.009)],.0012,5)
  shape(thigh,buff,[[-.218,.019,.016],[-.122,.079,.084],[-.001,.085,.101],[.126,.095,.102],[.352,.094,.093],[.635,.077,.074],[.826,.061,.068],[1,.062,.062],[1.098,.041,.042],[1.13,.006,.008]],'y',24)
  thread(thigh,k.saddle,[V(.088*s,.132,.011),V(.096*s,.314,.003),V(.077*s,.63,0),V(.063*s,.913,0)],.003)
  shape(boot,leather,[[-.088,.03,.021],[-.014,.06,.057],[.137,.062,.066],[.333,.06,.081,-.009],[.571,.05,.068,-.008],[.846,.038,.05],[1.021,.04,.043],[1.071,.031,.031]],'y',24)
  shape(boot,russet,[[.006,.068,.064],[.021,.067,.067],[.183,.065,.073],[.201,.064,.073]],'y',24)
  shape(boot,k.welt,[[.192,.065,.074],[.202,.065,.074]],'y',24)
  box(boot,k.brass,.065*s,.103,0,.011,.036,.031,.002)
  shape(foot,russet,[[-.068,.046,.106,.054],[-.061,.05,.121,.064],[-.021,.049,.1,.048],[.012,.045,.061,.009],[.056,.045,.049,0],[.067,.035,.041]],'y',24,3,null,[1,1],.718)
  box(foot,k.hole,0,-.069,.059,.098,.019,.254,.008)
  box(foot,k.hole,0,-.086,-.02,.089,.023,.079,.006)
  for(let g of [shoulder,under,notch,thigh,boot,foot])bake(g)
  arms.push({grasp,shoulder,under,mitt,strap:linework(root,k,s)})
  legs.push({thigh,boot,foot})
  let skirt=flaps(root,pine,dark,k.flax,s)
  let braid=sweep(root,k.plaid,11,7)
  let ribbon=sweep(root,k.flax,10,5)
  coat.push({s,skirt,braid,ribbon})
 }
 bake(torso)
 return (b,q)=>{
  let r=positionRider(q,b)
  torso.position.copy(r.pelvis);torso.quaternion.copy(r.spine)
  head(r,b,q)
  for(let i=0;i<2;i++){
   let {grasp,shoulder,under,mitt,strap}=arms[i],{thigh,boot,foot}=legs[i]
   let arm=r.arms[i],leg=r.legs[i],s=leg.side,turn=b.steer
   link(shoulder,arm.shoulder,arm.elbow)
   link(under,arm.elbow,arm.hand)
   mitt.position.copy(arm.hand);mitt.quaternion.copy(arm.grip)
   link(thigh,leg.hip,leg.knee);link(boot,leg.knee,leg.ankle)
   foot.position.copy(leg.ankle);foot.quaternion.copy(leg.foot)
   let pressure=.8*b.gather+.2*b.earCue+.116*sin(q.phase*tau+.3*s)
   grasp(.914+.077*pressure,.75+.23*pressure)
   strap(b,q,leg,V(.002*s,-.048,.071).applyQuaternion(arm.grip).add(arm.hand))
   let {skirt,braid,ribbon}=coat[i],a=q.phase*tau
   skirt(b,r,q)
   let from=r.place(.066*s,.511,-.051)
   let trail=[from,from.clone().add(V(.076*s,.028,-.147)),from.clone().add(V(.111*s,.018+.043*sin(a),-.288)),from.clone().add(V(.146*s-turn*.154,-.073+.057*sin(a-1),-.436-.089*s))]
   braid.set(trail,u=>.024-.012*u,.0045)
   ribbon.set(trail.map(v=>v.add(V(s*.007,.005,.0))),.0021)
  }
  return r
 }
}
