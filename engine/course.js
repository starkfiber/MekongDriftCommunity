import {reach,collectOrHit} from './reaches.js';
// Fixed-step, channel-relative arcade dynamics. Positive d = downstream (-Z),
// positive x = right. Rendering never feeds back into steering or scoring.
import * as original from './legacy.js';
const {sin,cos,abs,atan,tanh,min,max,exp,floor}=Math;
const clamp=(v,lo,hi)=>min(hi,max(lo,v));
export const handlingVersion=3;
export const step=1/120, wreckTime=1.65;
export const engines=original.engines;
export const hulls=[
 {id:'swift',name:'Swift',desc:'Balanced handling',grip:4.7,turn:15,inertia:1,armour:1},
 {id:'dart',name:'Dart',desc:'Long slides',grip:3.5,turn:17,inertia:.87,armour:1.08},
 {id:'barge',name:'Keel',desc:'Extra grip',grip:6.1,turn:14.5,inertia:1.13,armour:.83}
];

// A deterministic reach can be reconstructed directly at any distance without
// replaying random draws from the start. Cubic interpolation joins tangents.
function sample(seed,i){
 let a=(seed^Math.imul(i,0x9e3779b1))|0;
 a=Math.imul(a^(a>>>16),0x7feb352d);
 a=Math.imul(a^(a>>>15),0x846ca68b);
 return ((a^(a>>>16))>>>0)/4294967296;
}
function channel(seed,d,spacing){
 const m=d/spacing,i=floor(m),f=m-i;
 const a=sample(seed,i),b=sample(seed,i+1);
 return a+(b-a)*(f*f*(3-2*f));
}
function river(seed){
 return {
   center:d=>27*(channel(seed,d,68)-.5)+10*(channel(seed+101,d,23)-.5)+4*sin(.045*d),
   width:d=>10.5+5*channel(seed+19,d,93)+.6*sin(.14*d),
 };
}
export const courses=[
 ...original.courses.map((c,i)=>({...c,hint:[
   'Slide between the flags, then ease off. Three gates in a row give a speed boost.',
   'Skim past fruit boats for extra points. A collision breaks your streak.',
   'Read the current. Steer against it early, then release as you cross the flags.'
 ][i]})),
 {id:'night',name:'Lantern Run',length:1080,seed:888,n:24,
  tag:'Lanterns',hint:'Follow the lights. Watch for sampans drifting out of the shadows.',
  center:d=>10*sin(.027*d)+7*tanh(1.85*sin(.066*d+.2))+5*sin(.093*d-.35),
  width:d=>12.6+1.55*sin(.038*d)+.4*sin(.125*d)},
 {id:'endless',name:'Endless River',length:Infinity,seed:3701,n:Infinity,
  tag:'Endless',hint:'Eight gates per level. Chase bonus points as the river gets faster.',
  ...river(3701)}
];
// Every eight flags the current, traffic mix and race pace step up. The
// challenge caps out so a long run remains navigable on a small screen.
export const stageSize=8;
export function levelGoal(level){
 const n=clamp(floor(level)-1,0,10);
 return {gates:n===0?4:n<4?5:6,drifts:n<2?0:n<6?1:2,bonus:300+100*n};
}
const weave=[-1.8,3.4,-3.8,2.2,-4.4,.5,4.6,-3.1];
function gate(c,j){
 const forever=c.id==='endless',market=c.id==='market';
 const d=forever?(j+1)*48:(j+1)*c.length/c.n;
 if(forever){
   const level=floor(j/stageSize),hard=min(1,level/10);
   const side=sample(c.seed+47,level)>.5?1:-1;
   const m=weave[j%stageSize]*side*(.76+.3*hard)+(sample(c.seed+61,j)-.5)*1.7;
   return {d,x:c.center(d)+m,r:4.25-.97*hard};
 }
 const slalom=!c.v2&&c.id==='village';
 const offset=j===c.n-1?0:slalom?weave[j%stageSize]:(market?6:4.2)*sin(j*1.83+.26);
 return {d,x:c.center(d)+offset,r:market?4.15:3.65};
}
export function makeCourse(i,seed,legacy=false){
 if(legacy===true&&i<3)return {...original.makeCourse(i),legacy:true,firstGate:0};
 const c={...courses[i],firstGate:0,gates:[],traffic:[],legacy:false,prior:!!legacy,classic:!!legacy&&legacy<=5,precision:!legacy,v2:legacy===2,v3:legacy===3,items:[]};
 if(i===4&&Number.isInteger(seed)){c.seed=seed|0;Object.assign(c,river(c.seed))}
 c.slope=d=>(c.center(d+2)-c.center(d-2))/4;
 if(i===4){extendCourse(c,0);return c}
 for(let j=0;j<c.n;j++){
   c.gates.push(gate(c,j));
   reach(c,j,c.length/c.n);
   if(i===1){
     c.traffic.push({base:j*50+27,f:j*3.4,edge:0});
     for(const side of [-1,1])c.traffic.push({base:12+j*50+(side===1?12:0),f:j*7+side,edge:side});
   }else if(i===3&&j%3===1){
     c.traffic.push({base:j*45+24,f:j*1.78,edge:0});
   }
 }
 c.items.sort((a,b)=>a.d-b.d);
 return c;
}
export function nextGate(c,p,j=0){return c.gates[p.gate+j-c.firstGate]}
export function extendCourse(c,d){
 if(c.id!=='endless')return;
 const first=max(0,floor(d/48)-2);
 if(first===c.firstGate&&c.gates.length)return;
 c.firstGate=first;
 // Keep existing object identities through a sliding window. A contact always
 // belongs to the same merchant on either side of a reach boundary.
 c.items=c.items.filter(o=>o.d>=first*48&&o.d<(first+11)*48);
 c.gates=c.gates.filter(g=>g.d>first*48&&g.d<=(first+11)*48);
 c.traffic=c.traffic.filter(t=>t.base>=first*48&&t.base<(first+11)*48);
 for(let j=first;j<first+11;j++){
   if(c.gates.some(g=>g.d===(j+1)*48))continue;
   c.gates.push(gate(c,j));
   const split=!c.v2&&!c.v3&&j%7===3;
   reach(c,j,48,split);
   if(split)continue;
   const random=sample(c.seed+7,j);
   if(j>0&&random<.16+min(.53,floor(j/stageSize)*.063))c.traffic.push({base:j*48+26,f:j*3.2,edge:0});
   if(j>0&&random>.55)c.traffic.push({base:j*48+13,f:j*2.1,edge:random>.8?1:-1});
 }
 c.items.sort((a,b)=>a.d-b.d);
 c.gates.sort((a,b)=>a.d-b.d);c.traffic.sort((a,b)=>a.base-b.base);
}
export function vessel(c,t,time){
 if(c.legacy)return original.vessel(c,t,time);
 const a=t.f+time*(c.id==='night'?.31:.38),d=t.base+cos(a)*3;
 const span=min(8.5,c.width(d)-3.5);
 const x=c.center(d)+(t.edge?t.edge*(c.width(d)-2.7)+.58*sin(a):span*sin(a));
 return {d,x,yaw:t.edge?-.8*atan(c.slope(d)):-.62*cos(a)};
}
export function pilot(c,build){
 extendCourse(c,0);
 return {...original.pilot(c,build),hp:100,wreck:0,wrecks:0,impact:null,coins:0,turbos:0,pickup:null,pace:1,
  yaw:-atan(c.slope(0)),roll:0,pitch:0,heave:0,helm:0,rate:0,slip:0,
  kick:0,gatePoints:0,penalties:0,closePasses:0,bonus:0,
  slide:0,hold:0,exit:0,exits:0,
  ...(c.id==='endless'?{level:1,clears:0,marks:0,slides:0,levelWin:false}:{})};
}
function collide(p,kind,side,force,trader=null){
 // Resolve the impulse independently of the damage cooldown. A continuing
 // scrape cannot repeatedly drain the hull in a few frames.
 const traffic=kind==='traffic';
 p.vel=side*max(traffic?9:5,abs(p.vel)*.33+4*force);
 if(p.lock>0)return;
 const damage=Math.round((traffic?19+20*force:12+20*force)*hulls[p.build.hull].armour);
 p.hp=max(0,p.hp-damage);
 const penalty=min(p.points,5*Math.round((20+55*force+(traffic?35:0)+(p.hp===0?75:0))/5));
 p.penalties+=penalty;p.points-=penalty;
 p.impact={kind,side,force,time:p.time,x:p.x,d:p.d,damage,penalty,trader,wreck:p.hp===0};
 p.slide=p.hold=p.exit=0;
 p.hits++;p.chain=0;p.boost=0;p.lock=.88;
 p.v*=.64-.39*force;
 p.kick=side*(.6+force);p.rate=side*1.8*force;
 p.msg=(traffic?'Traffic hit':kind==='rock'?'Rock hit':'Bank hit')+(penalty?'  −'+penalty:'');p.flash=.94;
 if(!p.hp){
   p.wrecks++;p.wreck=wreckTime;p.v=p.vel=0;
   p.msg='Hull broken!'+(penalty?'  −'+penalty:'');p.flash=wreckTime;
 }
}
// A moving hull keeps displacing the racer after the first impulse. Work
// in the merchant’s hull frame so the two paths stay apart even around a bend.
function separate(c,p){
 const hit=p.impact;
 if(!hit?.trader||p.wreck||p.time-hit.time>1.35)return;
 const b=vessel(c,hit.trader,p.time),dz=abs(p.d-b.d);
 if(dz>=5.2)return;
 const nx=cos(b.yaw),nz=sin(b.yaw);
 const lateral=(p.x-b.x)*nx+(p.d-b.d)*nz;
 const width=(2.1+.62*abs(sin(p.yaw-b.yaw)))*min(1,(5.2-dz)/2.05);
 const depth=(width-lateral*hit.side)/nx;
 if(depth<=0)return;
 // Bound even the worst head-on correction to 15 cm per tick.
 p.x+=hit.side*min(.15,depth);
 if(p.vel*hit.side<0)p.vel*=.56;
}
function trafficStep(c,p){
 separate(c,p);
 for(const t of c.traffic){
   if(abs(t.base-p.d)>11||p.visited.has(t))continue;
   const b=vessel(c,t,p.time),dx=p.x-b.x,dz=p.d-b.d;
   // Capsule centre lines rotate with both hulls. Measure nearest point
   // distance in the horizontal plane, not just overlapping axis boxes.
   if(abs(dz)<6.1&&abs(dx)<6.1){
     const ax=-sin(p.yaw),az=cos(p.yaw),bx=-sin(b.yaw),bz=cos(b.yaw);
     const ab=ax*bx+az*bz,ad=ax*dx+az*dz,bd=bx*dx+bz*dz;
     const s=clamp((ab*bd-ad)/max(.00001,1-ab*ab),-1.85,1.85);
     const u=clamp(ab*s+bd,-2.14,2.14);
     const v=clamp(ab*u-ad,-1.85,1.85);
     const qx=dx+v*ax-u*bx,qz=dz+v*az-u*bz;
     if(qx*qx+qz*qz<1.75*1.75){
       const across=dx*bz-dz*bx;
       const side=t.edge?-t.edge:(across>=0?1:-1);
       p.visited.add(t);
       collide(p,'traffic',side,clamp((.45*abs(p.vel)+p.v*(.55+.45*abs(qz)/1.75))/26,.25,1),t);
       break;
     }
   }
   if(dz>5.8){
     p.visited.add(t);
     if(!t.edge&&abs(dx)<4.5&&p.lock<=0&&p.v>10){
       p.points+=75;p.closePasses++;p.msg='Close pass   +75';p.flash=1;
     }
   }
 }
}
// Keep recorded challenges on their original input-to-motion curve.
function classicMotion(c,p,input,dt){
 const hard=input>=8, stopping=input>=5, slow=input>=2&&!stopping;
 input-=hard?9:stopping?6:slow?3:0;
 const h=hulls[p.build.hull],storm=c.id==='monsoon';
 // Tiller response drives a damped yaw spring. The light hull winds up
 // faster but sheds sideways speed more slowly. Opposite lock bites earlier.
 const recovery=clamp((.88-p.lock)*3.2,.18,1);
 const turn=clamp(input,-1,1)*recovery;
 p.steer+=(turn-p.steer)*(1-exp(-dt*(input===0?19:17)));
 const frequency=17/h.inertia;
 p.rate+=(frequency*frequency*(p.steer-p.helm)-1.78*frequency*p.rate)*dt;
 p.helm=clamp(p.helm+p.rate*dt,-1,1);
 const opposite=p.vel*p.steer<0;
 // Shift weight onto the bow, then let the stern settle progressively.
 const skid=hard&&input!==0?clamp((p.v-5)/8,0,1):0;
 p.skid=(p.skid||0)+(skid-(p.skid||0))*(1-exp(-dt*(skid?14:5)));
 const grip=(1-.32*p.skid)*(h.grip-(storm?.45:0))*(opposite?1.32:1);
 const thrust=clamp(.52+p.v*.022,.5,1.1);
 const target=(1+.28*p.skid)*p.helm*h.turn*thrust*(stopping?clamp(p.v/9,0,1):1);
 // A planing hull has less lateral bite. Let the stern carry through on
 // release, then load the opposite rail as the helm crosses neutral. Keep
 // v2 lateral response exact for old shared challenges.
 const plane=c.v2?0:clamp((p.v-10)/15,0,1)*clamp(abs(p.vel)/8,0,1);
 const bite=1+plane*(opposite?.13:-.19);
 const lateral=(target-p.vel)*grip*bite;
 p.vel+=lateral*dt;
 const pace=p.level?min(10,p.level-1)*.64:0;
 const cruise=(c.tour?[9,16,24][p.pace]+1.9*c.sign:22+2.4*p.build.engine)+(p.boost>0?7:0)+pace;
 // Quadratic water resistance, planing lift and turn-induced drag.
 const drag=.14*abs(p.vel)+.075*abs(lateral)+2.4*abs(p.helm);
 const speed=slow?max(4,.52*cruise-drag):max(7,cruise-drag);
 if(stopping){
   // Reverse thrust plus drag. Retain the stern slide on entry, settle at rest.
   p.v=max(0,p.v-((hard?15:9)+.022*p.v*p.v)/h.inertia*dt);
   if(!p.v)p.vel=0;
 }else
 p.v+=(speed*speed-p.v*p.v)/speed*(1.03/h.inertia)*dt;
 p.current=c.tour?c.sign*(1.45+1.75*(c.flood||0))*sin(p.d*.061):storm?4.3*sin(.052*p.d+1.1)+1.6*cos(.132*p.d):
   c.id==='endless'?(2.1+.44*pace)*(channel(c.seed+33,p.d,42)-.5):0;
 if(stopping)p.current*=min(1,p.v/4);
 return lateral;
}
const timedPace=[9,16,24],tourPace=[9,19,28];
// UI estimates and the simulation share the same unboosted speeds in m/s.
// Leave the historical challenge equations above frozen.
export const raceSpeed=engine=>26.5+2.4*engine;
export const riverSpeed=(pace,sign,timed=false)=>(timed?timedPace:tourPace)[pace]+1.9*sign;
function handling(c,p,input,dt){
 const hard=input>=8, stopping=input>=5, slow=input>=2&&!stopping;
 input-=hard?9:stopping?6:slow?3:0;
 const h=hulls[p.build.hull],storm=c.id==='monsoon';
 // A quick helm moves the bow first. Let the stern catch up more
 // gradually, especially with the brake held or a light hull fitted.
 const turn=clamp(input,-1,1)*clamp((.88-p.lock)*3.2,.18,1);
 p.steer+=(turn-p.steer)*(1-exp(-dt*(input===0?25:24)));
 const frequency=22/h.inertia;
 p.rate+=(frequency*frequency*(p.steer-p.helm)-1.8*frequency*p.rate)*dt;
 p.helm=clamp(p.helm+p.rate*dt,-1,1);
 const skid=hard&&input!==0?clamp((p.v-5)/8,0,1):0;
 p.skid=(p.skid||0)+(skid-(p.skid||0))*(1-exp(-dt*(skid?16:6)));
 const opposite=p.vel*p.steer<0;
 const plane=clamp((p.v-10)/16,0,1)*clamp(abs(p.vel)/9,0,1);
 const grip=(h.grip-(storm?.45:0))*(1-.34*p.skid);
 // Countersteer bites quickly. A neutral tiller sheds ordinary corner
 // slip sooner, without snapping a drifting boat back onto its line.
 // Keep the original collision impulse and coast during lockout.
 const release=c.precision&&p.lock<=0?1.68-.66*p.skid:1.25-.23*p.skid;
 const bite=opposite?1.56:!input?release:1.08-.16*plane;
 const thrust=clamp(.53+p.v*.022,.53,1.15);
 let target=(1+.25*p.skid)*p.helm*h.turn*thrust*(stopping?clamp(p.v/9,0,1):1);
 // Ease outward helm as available water runs out. Never steer for the
 // player. Preserve brake slides, reversals and steering away from a hit.
 const recovering=p.lock>0&&(!input||p.impact?.side===Math.sign(input));
 if(c.precision&&target&&!stopping&&!opposite&&!recovering){
   const mid=c.center(p.d);
   const outward=Math.sign(p.helm)*(p.x-mid+.24*p.vel-.23*(c.center(p.d+20)-mid));
   // The split channels in Endless need more travel past the centre line.
   const edge=clamp((outward-.15)/3.65,0,1);
   const low=clamp((20-p.v)/8,0,1);
   const gain=c.id==='endless'?.81+.07*low-.14*edge:.97+.03*low-.77*edge;
   // The opening bend in Village Sprint loads the boat against the
   // left rail before the first flags. Blend in full travel by 35 m.
   const launch=c.id==='village' ? 1-.58*clamp((35-p.d)/10,0,1) : 1;
   const response=gain*launch;
   target*=response+(1-response)*p.skid;
 }
 const lateral=(target-p.vel)*grip*bite;
 p.vel+=lateral*dt;
 const pace=p.level?min(10,p.level-1)*.64:0;
 // Preserve the sightseeing crawl and the Cup schedule. Engine steps
 // apply only to races. All pilots share the same boost increment.
 const cruise=(c.tour?riverSpeed(p.pace,c.sign,c.slalom||c.rapids):raceSpeed(p.build.engine))+(p.boost>0?7:0)+pace;
 const drag=.125*abs(p.vel)+.035*abs(lateral)+1.55*abs(p.helm);
 const speed=slow?max(4,.52*cruise-drag):max(7,cruise-drag);
 if(stopping){
   // Keep steering authority during a short brake tap. Straight braking
   // engages full reverse thrust to limit stopping distance at higher speed.
   const decel=hard?21-7*p.skid:11;
   p.v=max(0,p.v-(decel+.029*p.v*p.v)/h.inertia*dt);
   if(!p.v)p.vel=0;
 }else{
   const response=p.v<speed?1.28:1.03;
   p.v+=(speed*speed-p.v*p.v)/speed*(response/h.inertia)*dt;
 }
 p.current=c.tour?c.sign*(1.45+1.75*(c.flood||0))*sin(p.d*.061):storm?4.3*sin(.052*p.d+1.1)+1.6*cos(.132*p.d):
   c.id==='endless'?(2.1+.44*pace)*(channel(c.seed+33,p.d,42)-.5):0;
 if(stopping)p.current*=min(1,p.v/4);
 return lateral;
}
function motion(c,p,input,dt){
 // Local feedback reads the last simulated control, including in replays.
 p.input=input;
 const lateral=c.classic?classicMotion(c,p,input,dt):handling(c,p,input,dt);
 const h=hulls[p.build.hull],storm=c.id==='monsoon';
 const next=min(c.length,p.d+p.v*dt);
 p.x+=(c.center(next)-c.center(p.d))*.77+(p.vel+p.current)*dt;
 p.d=next;
 // Look downstream of the tangent so the bow leads the stern.
 // Limit angular velocity through tight bends, including on impact.
 const tangent=atan((c.center(p.d+6)-c.center(p.d-2))/8);
 // Ordinary bow angle follows the actual track. Load the bow sooner
 // under braking so a deliberate slide can still charge at the flags.
 const rake=.22+.40*p.skid+(input>=5?.22*(1-p.skid):0);
 const bow=c.precision?rake*p.helm+.3*atan(p.vel/max(12,p.v)):(.63+.24*p.skid)*p.helm;
 const yawGoal=clamp(-tangent-bow-.18*p.kick,-1.38,1.38);
 const maxYaw=dt*3.3/h.inertia;
 p.yaw+=clamp((yawGoal-p.yaw)*(1-exp(-dt*17)),-maxYaw,maxYaw);
 p.slip=-p.yaw-tangent-atan(p.vel/max(p.v,5));
 const wave=sin(p.d*.64+p.time*2.4)+.55*cos(p.d*1.51-p.time*4);
 const chop=(storm?1.5:1)*(.35+min(1,p.v/28));
 const roll=(c.precision?.09+.17*p.skid:.14+.12*p.skid)*p.helm+.0022*lateral+.025*wave*chop-.16*p.kick;
 p.roll+=(clamp(roll,-.36,.36)-p.roll)*(1-exp(-dt*8));
 p.pitch+=(.002*p.v+.013*wave*chop+.06*abs(p.kick)-p.pitch)*(1-exp(-dt*11));
 p.heave=.03*wave*chop+.018*min(1,p.v/24);
 p.kick*=exp(-dt*5.8);
}
// Charge only from a real sideways skid while the hull is moving fast
// enough to plane. Holding a straight line in a cross-current, a tap at
// the timing line, and sideways recoil from the bank earn no drift.
function slide(p,dt){
 if(p.lock>0){p.slide=p.hold=p.exit=0;return}
 const lateral=abs(p.vel),angle=abs(p.slip);
 const skidding=p.v>11&&lateral>2.7&&angle>.058;
 if(skidding&&!p.exit){
   const weight=min(1,lateral/5)*min(1,angle/.105);
   p.slide=min(1,p.slide+dt*11*weight);
   if(p.slide===1)p.hold=.43;
 }else if(p.hold>0)p.hold=max(0,p.hold-dt);
 else p.slide=max(0,p.slide-dt*2.9);
 // Require recovery before awarding a controlled exit. The last gate
 // has no run-out, so its drift already contributes the full base award.
 if(p.exit){
   const elapsed=p.d-p.exit;
   if(elapsed>=7&&elapsed<=15&&lateral<6.5&&abs(p.helm)<.65){
     const extra=40*p.chain;
     p.points+=extra;p.gatePoints+=extra;p.exits++;p.exit=0;
     p.msg='Clean exit  +'+extra;p.flash=.79;
   }else if(elapsed>15)p.exit=0;
 }
}
function stage(p,pass,drift){
 if(pass)p.marks++;
 if(drift)p.slides++;
 if(p.gate%stageSize!==0)return;
 const goal=levelGoal(p.level);
 p.levelWin=p.marks>=goal.gates&&p.slides>=goal.drifts;
 if(p.levelWin){
   p.clears++;p.bonus+=goal.bonus;p.points+=goal.bonus;
   if(!p.wreck&&!p.lock){p.msg='Level '+p.level+'  +'+goal.bonus;p.flash=1.25}
 }else if(!p.wreck&&!p.lock){
   p.msg='Level '+(p.level+1);p.flash=1.1;
 }
 p.level++;p.marks=p.slides=0;
}
export function simulate(c,p,input,dt=step){
 if(p.done)return;
 if(c.legacy){
   original.simulate(c,p,input,dt);
   p.yaw=-atan(c.slope(p.d))-.53*p.steer;p.roll=.14*p.steer;p.pitch=.03;
   return;
 }
 p.time+=dt;p.boost=max(0,p.boost-dt);p.lock=max(0,p.lock-dt);p.flash=max(0,p.flash-dt);
 if(p.wreck>0){
   p.wreck=max(0,p.wreck-dt);
   if(!p.wreck){
     p.hp=100;p.v=6;p.x=c.center(p.d);p.lock=.88;
     p.steer=p.helm=p.rate=p.pitch=p.roll=p.heave=p.slip=p.kick=0;
     p.yaw=-atan(c.slope(p.d));p.msg='Back afloat';p.flash=.8;
   }
   return;
 }
 const oldD=p.d,oldX=p.x;
 motion(c,p,input,dt);
 if(c.id==='endless'){
   const first=c.firstGate;extendCourse(c,p.d);
   if(first!==c.firstGate)for(const t of p.visited)if(t.base<c.firstGate*48)p.visited.delete(t);
 }
 collectOrHit(c,p,oldD,oldX,collide);
 if(c.traffic.length)trafficStep(c,p);
 const center=c.center(p.d),limit=c.width(p.d)-1.35,offset=p.x-center;
 if(abs(offset)>limit){
   const side=offset>0?-1:1;
   p.x=center-side*limit;
   if(!p.wreck&&p.d<c.length)collide(p,'bank',side,clamp((abs(p.vel)+.35*p.v)/22,.22,1));
 }
 if(c.tour){p.done=p.d>=c.length;return}
 if(!c.v2)slide(p,dt);
 const g=nextGate(c,p);
 if(g&&p.d>=g.d){
   const pass=!p.wreck&&abs(p.x-g.x)<g.r;
   const drift=pass&&(c.v2?abs(p.vel)>4&&p.v>11:p.slide===1&&p.v>11);
   if(pass){
     p.chain=min(5,p.chain+1);p.best=max(p.best,p.chain);p.passed++;
     const award=(drift?180:100)*p.chain;p.points+=award;p.gatePoints+=award;
     if(drift){
       p.drifts++;
       if(!c.v2&&p.d<c.length){p.exit=g.d;p.hold=.16}
     }
     if(p.chain>=3)p.boost=max(p.boost,1.7);
     p.msg=(drift?'Drift':'Clean')+'  +'+award+(p.boost?'   BOOST':'');p.flash=1;
   }else if(!p.wreck){p.chain=0;p.msg='Missed gate';p.flash=1}
   p.gate++;
   if(p.level)stage(p,pass,drift);
 }
 if(p.d>=c.length){
   p.done=true;p.bonus=max(0,Math.round((c.length/14-p.time)*15));p.points+=p.bonus;
 }
}
