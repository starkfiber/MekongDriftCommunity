// The two local crews race the same water and obstacles as the player.
// Their pickups and collision state never enter the player's passport.
import {pilot,simulate} from './course.js';
import {slalom,scoreLine} from './expedition.js';
import {trail} from './delta.js';

const names={vn:['Cá Bống','Phù Sa'],kh:['Bassac','Tonlé'],la:['Khong','Pakse'],th:['Mun','Ubon']};
export function lineUp(c){
 const region=c.river.country||'vn';
 return names[region].map((name,i)=>{
   const route={...c,taken:new Set(),slalom:slalom(c,c.slalom.level)};
   const boat=pilot(route,{hull:i?2:0,engine:0});
   boat.pace=2;
   boat.v=5;
   boat.x+=(i?1:-1)*4;
   return {name,route,boat,lane:i?1:-1};
 });
}
export function raceStep(c,p){
 scoreLine(c,p);
 for(const {boat:b,route:r,lane} of c.crews){
   if(b.done)continue;
   const g=r.slalom.gates[r.slalom.index];
   const reach=g&&g.d-b.d<(lane>0?19:24);
   const line=reach?g.x-r.center(g.d)+lane*1.25:lane*3.9;
   const aim=r.center(b.d)+line+.8*Math.sin(b.d*.066+lane);
   const input=(aim-b.x-.25*b.vel)*.28;
   // Crews ease off in short windows. Later rounds give fewer passing opportunities.
   const period=14+2*c.slalom.level;
   b.pace=(b.time+(lane>0?5:0))%period<(lane>0?3.2:4.6)?1:2;
   simulate(r,b,Math.max(-1,Math.min(1,input)));
   scoreLine(r,b);
 }
}
export function racePlace(c,p){
 return 1+c.crews.filter(({boat})=>boat.done?(!p.done||boat.time<p.time):boat.d>p.d).length;
}
export function stageResult(c,p){
 const place=racePlace(c,p);
 const {par,clears,gates}=c.slalom;
 return {place,won:place===1&&p.time<=par&&clears>=Math.ceil(gates.length*.6)};
}
export function championship(save,region){
 const stages=region==='kh'?trail.slice(1,4):[trail[({vn:0,la:4,th:5})[region]]];
 const wins=stages.filter(id=>save.titles?.includes(id)).length;
 return {wins,total:stages.length,champion:wins===stages.length};
}
export function award(save,c,p,qualified){
 if(!qualified||racePlace(c,p)!==1)return '';
 const id=c.river.id,region=c.river.country||'vn';
 save.titles??=[];
 if(save.titles.includes(id))return '';
 save.titles.push(id);
 const title=championship(save,region);
 if(title.champion){save.credits+=100;return ' 🏆 +100'}
 return ' 🥇 '+title.wins+'/'+title.total;
}
export function trade(save,c,stop){
 if(!stop||c.river.id==='draft')return false;
 save.trades??=[];
 const key=c.river.id+'/'+stop.name;
 if(save.trades.includes(key))return false;
 save.trades.push(key);
 save.credits+=10;
 return true;
}
export function standing(save,r){
 const visits=r.stops.reduce((n,s)=>n+Number(!!save.trades?.includes(r.id+'/'+s.name)),0);
 const jobs=save.jobs?.filter(id=>id.startsWith(r.id+'/')).length||0;
 const points=visits+jobs*2;
 return {visits,points,rank:points>=5?3:points>=2?2:points?1:0};
}
