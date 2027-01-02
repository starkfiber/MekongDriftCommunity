import assert from 'node:assert/strict';
import {pilot,makeCourse} from '../engine/course.js';
import {school} from '../engine/school.js';
import {launchText} from '../engine/launch.js';

for(const brake of [6,9]){
 const course=makeCourse(0),p=pilot(course,{hull:0,engine:0});
 const lesson=school(course,p);
 function until(cue,input,held=false){
   for(let i=0;lesson.cue!==cue&&i<360;i++)lesson.step(input,held);
   assert.equal(lesson.cue,cue);
   for(const language of ['en','vi','th','lo','km'])assert(launchText(language)(cue));
 }
 function waits(input,held=false){
   const time=p.time;
   for(let i=0;i<300;i++)lesson.step(input,held);
   assert.equal(time,p.time);
 }
 until('turn',0); waits(0); waits(1);
 until('reset',6);until('turn',0);
 until('straight',-1);waits(-1);until('brake',0);
 assert.equal(lesson.stage,2);
 waits(0);until('go',brake,brake===9);assert.equal(p.v,0);
 waits(6);until('drift',0);assert.equal(lesson.stage,3);
 waits(1);waits(8,true);waits(7,true);
 until('reset',6);until('drift',0);
 until('release',10,true);assert(p.skid>.8&&p.vel>4);
 waits(10,true);until('bank',0);
 assert.equal(p.drifts,1);assert.equal(p.exits,1);assert.equal(course.gates.length,20);
 until('recover',0);assert.equal(p.impact.kind,'bank');assert.equal(p.hits,1);
 assert.equal(lesson.stage,4);assert(p.hp<100);
 waits(1);waits(0);until('settle',-1);waits(-1);until('done',0);
 assert.equal(p.hits,1);assert(Math.abs(p.vel)<1);
 console.log('PASS school brake',brake,'active seconds',p.time.toFixed(2),'bank hit',p.impact.d.toFixed(1),'m');
}
