import assert from 'node:assert/strict';
import {makeCourse,pilot,simulate} from '../engine/course.js';

const stock={engine:0,hull:0,livery:0};
function approach(version,ticks,from,brake=false){
 const c=makeCourse(0,undefined,version),p=pilot(c,stock);
 let held=0,peak=0,gate,exit,entry;
 for(let i=0;p.gate<2&&i<1500;i++){
   if(!held&&(from==='79'?Math.round(p.v*3.6)===79:p.d>=from))entry=p.v*3.6;
   if(entry)held++;
   simulate(c,p,held&&held<=ticks?(brake?(held<=19?7:10):1):0);
   if(held&&held<=ticks+50){
     const courseAngle=Math.atan((c.center(p.d+6)-c.center(p.d-2))/8);
     peak=Math.max(peak,Math.abs(p.yaw+courseAngle)*180/Math.PI);
   }
   if(p.gate===1)gate??=p.points;
   if(p.exits)exit??=p.points;
 }
 assert(held>0&&p.gate===2);
 return {entry,peak,gate,exit,passed:p.passed,hits:p.hits,penalties:p.penalties};
}
for(const from of ['79',34]){
 const old=approach(7,120,from),now=approach(false,120,from);
 const tap=approach(false,12,from),priorTap=approach(7,12,from);
 assert(old.hits>0&&old.passed<2);
 assert(now.hits===0&&now.passed===2&&now.penalties===0);
 assert(tap.peak<priorTap.peak*.65&&tap.hits===0);
 assert(now.peak<old.peak*.6);
 console.log('Village Sprint',from,{old,now,tap,priorTap});
}
const drift=approach(false,25,33,true);
assert.deepEqual([drift.gate,drift.exit,drift.passed,drift.hits],[180,220,2,0]);
const c=makeCourse(0),p=pilot(c,stock);
for(let i=0;i<900&&!p.hits;i++)simulate(c,p,p.d>=34?1:0);
assert.equal(p.impact?.kind,'bank');
assert(p.hp<100&&p.chain===0&&p.penalties>0&&p.points===100-p.penalties);
const offset=p.x-c.center(p.d);
for(let i=0;i<60;i++)simulate(c,p,-1);
assert(p.vel<0&&p.x-c.center(p.d)<offset&&p.hits===1);
console.log('PASS brake drift, clean exit, oversteer penalty and countersteer');
