// Drive through the same fixed steps as play. No position edits, invulnerability,
// reward injection or help for the player in the shipped simulation.
import assert from 'node:assert/strict';
import {rivers,makeTrip} from '../engine/tour.js';
import {offer,settle,trail,failedJob} from '../engine/delta.js';
import {rescuePoint,rescueStep,weather} from '../engine/life.js';
import {pilot,simulate,makeCourse,nextGate} from '../engine/course.js';
import {school,trainingCourse} from '../engine/school.js';
import {expedition,slalom,scoreLine} from '../engine/expedition.js';
import {raceStep,stageResult,lineUp} from '../engine/regatta.js';
import {driftReady,lineCue,forkAhead} from '../engine/race-ui.js';
import {nextMission} from '../engine/journey.js';

const stock={hull:0,engine:0};
const source=makeCourse(0);
const original=JSON.stringify(source);
for(let hardAfter=0;hardAfter<=144;hardAfter+=4){
  const c=trainingCourse(source),p=pilot(c,stock),lesson=school(c,p);
  let brakes=0;
  for(let tick=0;tick<1800&&lesson.cue!=='done';tick++){
    const input={launch:0,turn:-1,straight:0,brake:brakes<hardAfter?6:9,
      go:0,drift:10,release:0,bank:0,recover:-1,settle:0}[lesson.cue];
    if(lesson.cue==='brake')brakes++;
    lesson.step(input,input>=8);
  }
  assert.equal(lesson.cue,'done');
  assert.deepEqual([p.drifts,p.exits,p.hits],[1,1,1]);
}
assert.equal(JSON.stringify(source),original);
assert.equal(driftReady({slide:1,v:11}),false);
assert.equal(driftReady({slide:1,v:14,exit:65}),false);
assert.equal(driftReady({slide:1,v:14}),true);
const run=pilot(source,stock);
while(!run.done)simulate(source,run,0);
assert.equal(run.points,1942);
assert.equal(nextGate(source,pilot(source,stock)).d,45);
assert.equal(nextMission({marks:{night:3}},makeCourse(3),{hits:1}),'No-hit star · Next run');
console.log('PASS 37 brake transitions, clean exits, isolated practice and unchanged Village Sprint');
const fork={kind:'island',d:30};
const route={items:[fork],center:d=>d/3};
const boat={d:0,x:0,v:18,vel:0};
assert.equal(forkAhead(route,boat,{d:29}),undefined);
assert.equal(forkAhead(route,boat,{d:36}),fork);
assert.equal(forkAhead(route,{...boat,exit:1}),undefined);
assert.equal(lineCue(route,boat,{d:30,x:10,r:3.6}),'◆');
assert.equal(lineCue(route,boat,{d:30,x:6,r:3.6}),'◀');
assert.equal(lineCue(route,boat,{d:90,x:36,r:3.6}),'⚑');
const wreck={slalom:{index:0,gates:[{d:30,x:0,r:4}],clears:0,streak:2}};
scoreLine(wreck,{d:30,x:0,wreck:1});
assert.equal(wreck.slalom.clears,0);
assert.equal(wreck.slalom.streak,0);

let legs=0,receipts=0;
for(const r of rivers)for(const s of r.stops)for(const sign of [-1,1]){
  if(sign===1?s.f===1:s.f===0)continue;
  const c=makeTrip(r,s.f,sign);
  expedition(c);
  const m=c.rescue=rescuePoint(c);
  const label=[r.id,s.name,sign].join('/');
  assert(m&&m.d>=25&&m.d+12<c.stops.find(o=>o.d>=1).d,label);
  assert(c.traffic.every(o=>Math.abs(o.base-m.d)>=22),label);
  assert(c.items.every(o=>!['rock','island'].includes(o.kind)||Math.abs(o.d-m.d)>=15+o.length/2),label);
  c.job=offer(r,s.f,sign,'rescue','en');
  const p=pilot(c,stock);
  p.v=5;
  let steer=0;
  for(let tick=0;!m.missed&&!m.picked&&tick<2400;tick++){
    if(tick%18===0){
      const aim=m.d-p.d<30?m.x-c.center(m.d):0;
      const error=aim+c.center(p.d)-p.x-p.vel*.24;
      steer=Math.abs(error)>1?Math.sign(error):0;
    }
    simulate(c,p,steer);
    weather(c,p);rescueStep(c,p);
  }
  assert(m.picked,label);
  legs++;
  const save={credits:12,jobs:['prior']};
  for(const kind of ['rescue','freight','ferry','lights']){
    const job={...offer(r,s.f,sign,kind,'en'),startHits:0,rescued:true};
    const balance=save.credits;
    assert.equal(settle(save,{...job},{hits:0}),job.reward);
    assert.equal(settle(save,{...job},{hits:0}),0);
    if(kind==='rescue'||kind==='lights'){
      const failed={...job,rescued:false};
      assert(failedJob(failed,{hits:1}));
      assert.equal(settle(save,failed,{hits:1}),0);
    }
    assert.equal(save.credits,balance+job.reward);
    receipts++;
  }
  assert.equal(save.jobs[0],'prior');
}
console.log('PASS',legs,'directed legs with clear rescue windows and successful pickups,',receipts,'job payout/retry pairs');

// Six stages each way. A stock boat makes one digital decision every
// 150 ms, aiming for the boost channel at splits. No analogue shortcuts.
for(const sign of [-1,1])for(const [i,id] of (sign===1?[...trail].reverse():trail).entries()){
  const c=makeTrip(rivers.find(r=>r.id===id),sign===1?0:1,sign);
  expedition(c);
  c.slalom=slalom(c,i+1);c.crews=lineUp(c);
  const p=pilot(c,stock);
  p.pace=2;p.v=5;
  let input=0;
  for(let tick=0;!p.done&&tick<120*600;tick++){
    if(tick%18===0){
      const g=c.slalom.gates[c.slalom.index];
      const split=c.items.some(o=>o.kind==='island'&&o.d>p.d-12&&o.d<p.d+32);
      const aim=split?sign*6.5:g&&g.d-p.d<32?g.x-c.center(g.d):0;
      const error=c.center(p.d)+aim-p.x-p.vel*.24;
      input=Math.abs(error)>1.1?Math.sign(error):0;
    }
    simulate(c,p,input);raceStep(c,p);
  }
  assert(p.done&&stageResult(c,p).won,id+' '+sign);
  console.log('PASS Cup',sign,id,c.slalom.clears+'/'+c.slalom.gates.length,p.time.toFixed(1)+' s',p.hits,'hits');
}
