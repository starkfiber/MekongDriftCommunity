import assert from 'node:assert/strict';
import {makeCourse,pilot,simulate,handlingVersion,nextGate,vessel,hulls} from '../engine/course.js';
import {invite,challenge} from '../engine/ghost.js';
import {createRoomService} from '../engine/rooms.mjs';

const stock={hull:0,engine:0,livery:0};
function bench(build,classic){
 const c={...makeCourse(0,undefined,classic),center:()=>0,slope:()=>0,width:()=>1000,gates:[],items:[],n:0};
 const p=pilot(c,build);
 const advance=(boat,input,n)=>{for(let i=0;i<n;i++)simulate(c,boat,input)};
 advance(p,0,120);
 const launch=p.v;
 advance(p,0,480);
 const stop={...p},corner={...p},slide={...p};
 advance(stop,6,19);advance(stop,9,240);
 assert.equal(stop.v,0);
 advance(corner,1,60);
 const travel=corner.x,retained=corner.v/p.v;
 advance(corner,-1,30);
 advance(slide,7,19);advance(slide,10,15);
 const lateral=slide.vel;
 advance(slide,0,120);
 const residual=Math.abs(slide.vel);
 return {launch,cruise:p.v,stopping:stop.d-p.d,travel,retained,reverse:corner.vel,lateral,residual};
}
for(const hull of [0,1,2])for(const engine of [0,1,2]){
 const kit={...stock,hull,engine};
 const old=bench(kit,5),fast=bench(kit,7),current=bench(kit,false);
 assert(current.launch>old.launch*1.2);
 assert(current.cruise>old.cruise+4);
 assert(current.stopping<old.stopping);
 assert(fast.travel>old.travel&&current.retained>old.retained);
 assert(current.travel>2&&current.travel<fast.travel);
 assert.equal(current.cruise,fast.cruise);
 assert(current.reverse<0&&current.lateral>old.lateral);
 assert(current.residual<.5&&current.residual<old.residual);
}
console.log('PASS 9 builds, launch, corner speed, countersteer, slide, recovery and hard stop');

// Captured before the handling change. Old scores must never be resimulated
// with faster physics, even if they beat the player's new personal best.
for(const [fragment,version,points] of [
 ['#duel=BAAAAAAA_R_9H_0f_R_dHA',4,1942],
 ['#duel=BQAAAAAA8R8hqAJb8R_xH_Ef8R_xH_Ef8R_xH_Ef8R_xH_Ef8R_xH_Ef8R_xH_EfsQg',5,2564],
 ['#duel=BgAAAAAA3QbqAf0f_R_9H4Ub',6,1493],
 ['#duel=BwAAAAAA8RqoB_Ef8R_xH_Ef8R_xH_Ef8R_xH_Ef8R_xH_Ef8R_xH5EU',7,1225]
]){
 const run=challenge(fragment);
 assert.equal(run?.legacy,version);
 assert.equal(run.points,points);
 assert.equal(invite(0,stock,run.turns,version>=6?7:true),fragment);
}
console.log('PASS pre-tune ghosts with and without brake inputs');

// A stock pilot can still earn all three Lantern Run stars. Read the
// next gate at 150 or 200 ms intervals, lifting before crossing traffic.
for(const [rules,ticks,scope,lift,gap] of [[7,18,18,30,2],[false,24,18,30,2]]){
 const c=makeCourse(3,undefined,rules),p=pilot(c,stock),hull=hulls[0];
 let input=0;
 for(let tick=0;!p.done&&tick<120*120;tick++){
   if(tick%ticks===0){
     const g=nextGate(c,p),mid=c.center(p.d);
     let e=g.x-p.x-.77*(c.center(g.d)-mid)-p.vel/hull.grip-.125*p.steer*hull.turn;
     const boat=c.traffic.find(o=>!o.edge&&o.base-p.d>1&&o.base-p.d<scope);
     if(boat){
       const b=vessel(c,boat,p.time+(boat.base-p.d)/Math.max(10,p.v));
       const offset=b.x-c.center(b.d);
       if(Math.abs(offset)<6)e=mid+offset+(offset>0?-6:6)-p.x-p.vel*.22;
     }
     const slow=c.traffic.some(o=>o.base-p.d<lift&&o.base-p.d>-5);
     input=(p.exit||Math.abs(e)<gap?0:Math.sign(e))+(slow?3:0);
   }
   simulate(c,p,input);
 }
 assert(p.done&&p.hits===0&&p.passed===24&&p.exits>=4);
 console.log('PASS Lantern Run',p.passed,'gates',p.exits,'exits',p.hits,'hits');
}

// Poll at the same instant with different requested builds. The host spec
// applies to both. Compare against an independent local run at every packet.
for(let course=0;course<4;course++){
 let now=10000;
 const request=createRoomService(()=>now);
 const host=request({op:'create',course,build:stock});
 const guest=request({op:'join',code:host.code,build:{hull:2,engine:2,livery:2}});
 const send=(s,op,data)=>request({op,code:host.code,token:s.token,...data});
 for(const s of [host,guest])assert(send(s,'ready',{ready:true}).ok);
 now=send(host,'start').startAt;
 const c=makeCourse(course),p=pilot(c,stock);
 let previous=0,tick=0,state;
 for(let seq=0;seq<1500;seq++,now+=100){
   const input=course===0?0:seq<17?0:seq<19?7:seq===19?10:seq===30?9:seq===31?-1:0;
   for(const s of [host,guest]){
     state=send(s,'poll',{seq,input});
     assert.equal(state.handlingVersion,handlingVersion);
     while(tick<state.tick){simulate(c,p,previous);tick++}
     const own=state.players.find(x=>x.id===s.you);
     for(const key of ['x','d','v','vel','drifts','hits','exits','points','done'])assert.equal(own[key],p[key],key);
     if(p.done){
       const link=invite(course,own.build,own.turns);
       const replay=challenge(link);
       assert.equal(replay?.legacy,false);
       assert.equal(replay.points,p.points);
     }
   }
   if(p.done)break;
   previous=input;
 }
 assert.equal(state.phase,'results');
 console.log('PASS local, two seats and replays agree',c.id,tick,p.points);
}
