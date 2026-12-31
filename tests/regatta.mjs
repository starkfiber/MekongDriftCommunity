import assert from 'node:assert/strict';
import {rivers,makeTrip} from '../engine/tour.js';
import {expedition,slalom} from '../engine/expedition.js';
import {lineUp,trade,standing,championship,award,raceStep,racePlace,stageResult} from '../engine/regatta.js';
import {trail} from '../engine/delta.js';
import {simulate,pilot} from '../engine/course.js';
const save={credits:0};
for(const [i,id] of trail.entries()){
 const r=rivers.find(r=>r.id===id),c=makeTrip(r,1,-1);
 expedition(c);c.slalom=slalom(c,i+1);c.crews=lineUp(c);
 const b=pilot(c,{engine:0,hull:0});b.pace=2;b.v=5;
 while(!b.done&&b.time<600){
   const gate=c.slalom.gates[c.slalom.index];
   const target=gate&&gate.d-b.d<23?gate.x-c.center(gate.d):0;
   simulate(c,b,Math.max(-1,Math.min(1,(c.center(b.d)+target-b.x-b.vel*.24)*.32)));
   raceStep(c,b);
 }
 assert(b.done);
 console.log(id,b.time.toFixed(1),racePlace(c,b),c.crews.map(a=>[a.boat.d.toFixed(),a.boat.hits,a.boat.time.toFixed(1)]));
 assert(c.crews.every(a=>a.boat.d>0&&a.route.taken!==c.taken));
 assert(trade(save,c,r.stops[0]));assert(!trade(save,c,r.stops[0]));
 assert.equal(standing(save,r).points,1);
 const winner={d:c.length,done:true,time:1};
 assert(!award(save,c,winner,false));assert(award(save,c,winner,true));assert(!award(save,c,winner,true));
}
for(const region of ['vn','kh','la','th'])assert(championship(save,region).champion);
assert.equal(save.credits,460);

const stage={
 slalom:{par:20,clears:3,gates:Array(5)},
 crews:[{boat:{done:true,time:18}},{boat:{done:true,time:22}}]
};
const finished=time=>({done:true,time});
assert.deepEqual(stageResult(stage,finished(17)),{place:1,won:true});
assert.deepEqual(stageResult(stage,finished(19)),{place:2,won:false});
const lateWinner={...stage,slalom:{...stage.slalom,par:16}};
assert.deepEqual(stageResult(lateWinner,finished(17)),{place:1,won:false});
stage.slalom.clears=2;
assert.deepEqual(stageResult(stage,finished(17)),{place:1,won:false});
console.log('PASS stage wins require first place, enough gates and a finish within par');
