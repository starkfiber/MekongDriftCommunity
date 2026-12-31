import assert from 'node:assert/strict';
import {createRoomService} from '../engine/rooms.mjs';
import {circuit,collect} from '../engine/journey.js';
import {pursuit} from '../engine/pursuit.js';
import {makeCourse} from '../engine/course.js';
import {governor} from '../engine/adaptive.js';

let now=1000;
const build={engine:0,hull:0,livery:1};
const service=()=>createRoomService(()=>now);
const match=(race,course,any=false)=>race({op:'match',build,course,any});
const send=(race,s,op='poll')=>race({op,token:s.token,code:s.code});
{
 const race=service();
 const privateRace=race({op:'create',build,course:0});
 const a=match(race,0),b=match(race,1);
 assert.notEqual(a.code,b.code);
 assert.notEqual(a.code,privateRace.code);
 assert.equal(match(race,1,true).code,b.code);
 assert.equal(match(race,3,true).code,a.code);
 assert.equal(match(race,1,'no').status,400);
 assert.equal(send(race,privateRace).players.length,1);
 console.log('PASS private room isolation, course locks, exact preference and wider search');
}
{
 const race=service();
 const a=match(race,1);
 const other=match(race,2);
 for(let n=2;n<=4;n++){
   const added=match(race,3,true);
   assert.equal(added.code,a.code);
   assert.equal(added.players.length,n);
   assert.equal(added.phase,n===4?'countdown':'lobby');
 }
 assert.equal(match(race,1,true).code,other.code);
 assert.equal(send(race,a).players.length,4);
 console.log('PASS oldest compatible room, full grid starts immediately and excludes late arrivals');
}
{
 const race=service();
 const a=match(race,2,true),b=match(race,3);
 assert.equal(a.code,b.code);
 assert.equal(send(race,a).course,3);
 assert.equal(send(race,a).flexible,false);
 assert.notEqual(match(race,2).code,b.code);
 now+=4501;
 assert.equal(send(race,a).phase,'countdown');
 assert.equal(send(race,b,'leave').ok,true);
 assert.equal(send(race,a).phase,'lobby');
 const c=match(race,3);
 assert.equal(c.launchAt,now+4500);
 console.log('PASS consent to change course, queue lock and countdown cancellation');
}
{
 const race=service();
 const a=match(race,0),b=match(race,0);
 now+=4600;
 assert.equal(send(race,b).phase,'countdown');
 let state;
 for(let i=0;i<100;i++){
   now+=2000;
   state=send(race,a);send(race,b);
   if(state.phase==='results')break;
 }
 assert.equal(state.phase,'results');
 send(race,a,'rematch');
 const rematch=send(race,b,'rematch');
 assert.equal(rematch.round,2);
 assert.equal(rematch.phase,'lobby');
 assert.equal(rematch.launchAt,now+4500);
 console.log('PASS full public round and fresh rematch countdown');
}
{
 const save={best:{village:40},credits:0,xp:490};
 const finish=i=>collect(save,makeCourse(i),{points:100,done:true,passed:3,drifts:1,hits:1});
 assert.equal(circuit(save).count,1);
 assert(finish(1).rankUp);
 assert.equal(finish(2).tourBonus,0);
 assert.equal(finish(2).tourBonus,0);
 assert.equal(finish(3).tourBonus,200);
 assert.equal(finish(3).tourBonus,0);
 assert.equal(circuit(JSON.parse(JSON.stringify(save))).count,4);
 assert.equal(save.credits,550);
 assert.equal(save.xp,615);
 console.log('PASS old scores, rank up, repeats, save reload and exactly one circuit reward');
}
{
 const save={best:{village:0,market:150,monsoon:400,night:300},credits:0,xp:0};
 const finish=i=>collect(save,makeCourse(i),{points:1,done:true,passed:0,drifts:0,hits:1});
 assert.equal(circuit(save).count,4);
 assert.equal(finish(4).tourBonus,0);
 assert.equal(finish(0).tourBonus,200);
 assert.equal(finish(3).tourBonus,0);
 console.log('PASS fully completed old card pays once on a regular finish, never on Endless');
}
{
 const next=pursuit(),c=makeCourse(0);
 let state,arrival=0,maximum=0,prior;
 const samples=[0,220,535,590,880,1140,1500,1740];
 for(let ms=0;ms<=1900;ms+=10){
   if(samples.length&&ms>=samples[0]){
     arrival=samples.shift();
     const d=arrival*.02;
     state={d,x:c.center(d),v:20,vel:0,yaw:0,pitch:0,roll:0,heave:0,steer:0};
   }
   const p=next(state,c,ms,arrival,40);
   if(prior!==undefined)maximum=Math.max(maximum,Math.abs(p.d-prior));
   prior=p.d;
 }
 assert(maximum<.45);
 assert(next(state,c,9000,arrival,40).d<=state.d+7.41);
 assert.equal(next({...state,d:580},c,9010,9010,0).d,580);
 assert.equal(next({...state,d:600,done:true},c,9050,9050,50).d,600);
 console.log('PASS jitter, stale coast limit, snap on re-entry and finish. Peak 10ms change',maximum.toFixed(3),'m');
}
{
 const adapt=governor();
 assert(!adapt(56,1,true).mirrors);
 assert(adapt(57,1,true).mirrors);
 assert(adapt(56,1,true).conserve);
 for(let i=0;i<11;i++)assert(adapt(60,.82,true).conserve);
 assert(!adapt(60,.82,true).conserve);
 console.log('PASS sustained dips trim work and stable performance restores it');
}
