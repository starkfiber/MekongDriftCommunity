import {simulate} from './course.js';

// A separate stretch of water. A restart must always restore the race flags.
export function trainingCourse(source){
  return {...source,training:true,gates:[],n:0,items:[],traffic:[]};
}

// Practice waits for the pilot instead of moving the boat past a lesson.
// Only move() advances simulation time. The approach to the bank is guided.
export function school(source, pilot) {
  const course=source.training?source:trainingCourse(source);
  let cue='launch', stage=1, resume;
  const move=input=>simulate(course,pilot,input);
  function tick(input) {
    const stopped=input>=5;
    const direction=input-(input>=8?9:stopped?6:input>=2?3:0);
    const neutral=!direction;
    switch(cue) {
      case 'launch':
        move(0);
        if(pilot.d>=16)cue='turn';
        break;
      case 'turn':
        if(input!==-1)return false;
        move(input);
        if(pilot.helm<-.73)cue='straight';
        break;
      case 'straight':
        if(!neutral)return false;
        move(0);
        if(Math.abs(pilot.helm)<.08){stage=2;cue='brake'}
        break;
      case 'brake':
        if(!stopped||!neutral)return false;
        move(input);
        if(!pilot.v)cue='go';
        break;
      case 'go':
        if(input!==0)return false;
        move(input);
        if(pilot.v>=18){
          // Braking distance varies. Place the flags relative to the restart.
          const d=pilot.d+6;
          const x=pilot.x+.77*(course.center(d)-course.center(pilot.d))+2;
          course.gates.push({d,x,r:3.65});
          course.n=1;
          stage=3;cue='drift';
        }
        break;
      case 'drift':
        if(input!==10)return false;
        move(input);
        if(pilot.skid>.8 && pilot.vel>4)cue='release';
        break;
      case 'release':
        if(input!==0)return false;
        move(0);
        if(pilot.exits>0){stage=4;cue='bank'}
        break;
      case 'bank':
        move(1);
        if(pilot.impact?.kind==='bank')cue='recover';
        break;
      case 'recover':
        if(input!==pilot.impact.side)return false;
        move(input);
        if(Math.abs(pilot.x-course.center(pilot.d))<course.width(pilot.d)*.64)cue='settle';
        break;
      case 'settle':
        if(!neutral)return false;
        move(0);
        if(Math.abs(pilot.helm)<.08 && Math.abs(pilot.vel)<1)cue='done';
        break;
      case 'reset':
        if(input!==0)return false;
        cue=resume;
        break;
    }
    return true;
  }
  return {
    get cue(){return cue},
    get stage(){return stage},
    step(input,holdingBrake=false){
      // A straight brake latches. Tell players how to resume after an
      // early stop, an interrupted touch, or a slow-throttle selection.
      if((input>=2 && !holdingBrake && !['launch','go','brake','bank','reset'].includes(cue)) ||
         (cue==='go' && input>=2 && input<5)){
        resume=cue;cue='reset';
      }
      return tick(input);
    }
  };
}
