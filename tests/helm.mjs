import assert from 'node:assert/strict';
import {pilot,makeCourse,simulate,step} from '../engine/course.js';
import {challenge,invite,logTurn} from '../engine/ghost.js';
for(const hull of [0,1,2]){
 const build={hull,livery:0,engine:0};
 const c=makeCourse(0),p=pilot(c,build),turns=[];
 function tick(input){simulate(c,p,input);logTurn(turns,input)}
 for(let j=0;j<2/step;j++)tick(0);
 const v=p.v;
 for(let j=0;j<2/step;j++)tick(3);
 assert(p.v<v*.75);
 for(let j=0;j<3/step;j++)tick(6);
 assert.equal(p.v,0);
 const d=p.d;
 for(let j=0;j<1/step;j++)tick(7);
 assert.equal(p.d,d);
 for(let j=0;j<220/step&&!p.done;j++)tick(0);
 assert(p.done);
 const replay=challenge(invite(0,build,turns));
 assert.equal(replay.points,p.points);
 assert.deepEqual(replay.turns.reduce((n,t)=>n+t.n,0),turns.reduce((n,t)=>n+t.n,0));
}
console.log('PASS all hulls slow, stop, stationary steering, restart, replay');

{
 const build={hull:0,livery:0,engine:0},course=makeCourse(0),boat=pilot(course,build);
 const maxTicks=120*240;
 let racingTicks=0;
 while(!boat.done&&racingTicks<maxTicks){
   simulate(course,boat,0);
   racingTicks++;
 }
 assert(boat.done&&racingTicks<maxTicks);
 const turns=[{input:6,n:maxTicks-racingTicks},{input:0,n:racingTicks}];
 const replayAtLimit=challenge(invite(0,build,turns));
 assert.equal(replayAtLimit?.turns.reduce((sum,turn)=>sum+turn.n,0),maxTicks);
 turns[0].n++;
 assert.equal(invite(0,build,turns),'');
}
console.log('PASS replay duration boundary');

import {createRoomService} from '../engine/rooms.mjs';
let now=10000;
const referee=createRoomService(()=>now);
const build={hull:0,engine:0,livery:0};
const host=referee({op:'create',course:0,build});
const guest=referee({op:'join',code:host.code,build});
function send(seat,op,extra={}){
 return referee({op,token:seat.token,code:host.code,...extra});
}
for(const seat of [host,guest])assert(send(seat,'ready',{ready:true}).ok);
assert(send(host,'start').ok);
now+=4000;
assert.equal(send(host,'poll',{input:11,seq:1}).status,400);
let state;
for(let seq=1;seq<=32;seq++){
 now+=200;
 state=send(host,'poll',{input:seq>9?6:0,seq});
 assert(state.ok);
}
const me=state.players.find(p=>p.id===host.you);
assert.equal(me.v,0);
assert(state.players.find(p=>p.id===guest.you).d>me.d);
console.log('PASS two-seat referee, braking and rejected inputs');
assert.equal(state.driveVersion,3);
now+=900;
const held=send(host,'poll').players.find(p=>p.id===host.you);
assert.equal(held.v,0);
assert.equal(held.d,me.d);

// Hold braking must settle sooner than a tap. Countersteer and then release.
const c=makeCourse(0);
const tap=pilot(c,build),hard=pilot(c,build),corner=pilot(c,build);
for(const pilotState of [tap,hard,corner])pilotState.v=21;
for(let j=0;j<36;j++){
 simulate(c,tap,6);
 simulate(c,hard,9);
 simulate(c,corner,10);
}
assert(hard.v<tap.v && corner.skid>.9 && corner.vel>0);
for(let j=0;j<120;j++)simulate(c,corner,0);
assert(corner.skid<.01);
console.log('PASS hold braking, steering load and recovery');
