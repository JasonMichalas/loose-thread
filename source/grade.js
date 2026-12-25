import {pi,fade,bump,noise,sin} from './foundry.js'
export const clothes=(s)=>bump(s,284,390,21)+bump(s,569,605,30)
export const inLoom=s=>bump(s,326,380,14)
export function bank(s,x){
 let e=Math.abs(x)
 let field=fade(2.42,5.51,e)
 let lake=bump(s,184,212,7)
 let roll=(.151+.231*sin(.133*s+.187*x)+.38*noise(.131*x,.17*s)+.097*sin(1.472*x+.62*s))*field
 let swell=.216*fade(3.21,6.83,e)+.376*field*noise(.524*x,.126*s)
 let v=roll+swell
 let hollow=x>0?.838*bump(s,-6,16,15):.41*bump(s,94,111,12)+.51*bump(s,489,532,11)
 return v*(1-hollow)*(1-.82*clothes(s))*(1-lake)+.04*field*lake
}
