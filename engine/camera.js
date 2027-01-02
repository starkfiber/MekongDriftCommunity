import {rideHeight} from './rapids.js';
import {nextGate} from './course.js';
import * as T from '../game/vendor/three.module.min.js';
const {sin,cos,min,max,atan,exp}=Math,clamp=T.MathUtils.clamp;
export const shots=['Chase','Cockpit','Cinema','High chase','Waterline'];
const bridges=new Set(['hau','cham','islands']);
export function rig(cam,reduced){
 const eye=new T.Vector3(),focus=new T.Vector3(),goal=new T.Vector3(),aim=new T.Vector3(),bow=new T.Vector3();
 let framing=0,last=0,lerp=0,zoom=0,push=0,boosting=false;
 let lastCourse,lastD=0,lastX=0,rail=0,travel=0;
 return (p,c,vessel,kind,dt,t,clip,quality=1)=>{
   const portrait=cam.aspect<1,night=c.id==='night',d=p.d,x=p.x;
   const cut=!!p.wreck,view=cut?3:kind;
   // The bank window extends just 24 m behind the boat. A new river has
   // its own origin. Never interpolate from the old coordinate system or
   // through a skipped stretch of water after a seek or spectator switch.
   const reset=clip||lastCourse!==c||Math.abs(d-lastD)>6||Math.abs(x-lastX)>6;
   lastCourse=c;lastD=d;lastX=x;
   if(reset){zoom=push=0;boosting=p.boost>0}
   const yaw=vessel.rotation.y,heading=atan((c.center(d+9)-c.center(d-4))/13);
   const chase=view===0&&!reduced;
   // Look along the boat’s path, rather than banking with each keypress.
   // Damp the lens independently so a brake tap won't pump the horizon.
   const followTrack=chase&&c.precision;
   const snapPose=reset||last!==view;
   rail+=(clamp((p.vel||0)/11,-1,1)-rail)*(snapPose?1:1-exp(-dt*10));
   travel+=(min(1,p.v/34)-travel)*(snapPose?1:1-exp(-dt*7));
   const pace=followTrack?travel:Math.min(1,p.v/(chase?34:26)),wind=reduced?0:pace;
   const impact=p.impact,age=impact?p.time-impact.time:9;
   const shock=(reduced||age<0||age>.6)?0:impact.force*exp(-age*7.7);
   if(view!==last){lerp=reduced?0:.34;last=view}
   let fov=portrait?76:61,roll=0;
   if(view===1){
     push=0;boosting=p.boost>0;
     // Eye just ahead of the pilot's visor, with a stabilized horizon.
     goal.set(0,p.build.hull===1?1.25:p.build.hull===2?1.45:1.33,.382);
     if(reduced){
       // Follow yaw and the actual river grade without inheriting wave heave or roll.
       goal.x=vessel.position.x+sin(yaw)*goal.z;
       goal.z=vessel.position.z+cos(yaw)*goal.z;
       goal.y+=.028;
     }else goal.applyQuaternion(vessel.quaternion).add(vessel.position);
     const a=-yaw*.53+heading*.47;
     aim.set(goal.x+sin(a)*10,goal.y-(portrait?2.14:1.48),goal.z-cos(a)*10);
     fov=portrait?89:75;roll=wind*vessel.rotation.z*.34;
   }else{
     const cinematic=view===2,wide=view===3,low=view===4;
     // Brief lens compression then pull back on boost, independent of simulation time.
     if(!boosting&&p.boost>0&&!reset)push=.62;
     boosting=p.boost>0;
     push=clip||cut||!boosting?0:max(0,push-dt);
     const u=1-push/.62;
     const strength=cinematic||low?1:view===0?.48:0;
     const snap=push>0&&!reduced&&quality===2?sin(2*Math.PI*u)*sin(Math.PI*u)*strength:0;
     // Offset some follow lag at speed so the hull stays large in frame.
     // Leave space for the boost surge and keep the stable view unchanged.
     const length=(wide?12.2:low?8.1:cinematic?8.9:portrait?10.6:9.55)-(chase?1.6*pace:0)-snap*1.65;
     const arm=low?(portrait?1.6:2.2):cinematic&&!reduced?(portrait?2.1:3.64)*sin(.41*t+.93):0;
     const depth=d-length*cos(heading*.69);
     const rim=c.width(depth)-2.7,mid=c.center(depth);
     // Keep impacts in view on narrow screens, where the bank can occupy
     // most of the frame. Retain some downstream lead through each turn.
     const follow=portrait?.88:.78,lead=portrait?.17:.39;
     const tx=clamp(follow*x+(1-follow)*c.center(d)-sin(heading)*length*.66+arm,mid-rim,mid+rim);
     const h=low?(reduced?1.95:1.48-.46*pace):wide?(night?4.2:7.25):cinematic?2.9+wind*.75*cos(.61*t):(portrait?4.42:3.96)-(chase?.74*pace:0);
     goal.set(tx,h,-depth);aim.set(x*(1-lead)+c.center(d+10)*lead,.65,-d-(wide?5.4:6.8));
     if(followTrack){
       aim.x+=rail*pace*(portrait?.38:.76);
       goal.y-=.23*pace*pace;
       fov+=2.4*pace*pace;
     }
     if(cinematic){aim.x+=arm*.24;fov-=4;roll=-wind*p.steer*.044}
     if(wide)fov-=6;
     if(low){aim.y=1.04;roll=-wind*p.steer*.032}
     fov-=snap*6;
   }
   // Aim a narrow phone view a fraction into the next turn. The influence
   // fades both on approach and at the handoff, avoiding a snap at the flags.
   const gate=!cut&&(c.slalom?c.slalom.gates[c.slalom.index]:nextGate(c,p));
   if(gate){
     const delta=gate.d-d;
     const weight=clamp((delta-1)*.085,0,1)*clamp((44-delta)*.06,0,1);
     const xAtGate=goal.x+(aim.x-goal.x)*(gate.d+goal.z)/max(1,goal.z-aim.z);
     const shift=(gate.x-xAtGate)*(goal.z-aim.z)/max(7,gate.d+goal.z);
     aim.x+=weight*clamp(shift,-3.65,3.65)*(portrait?.72:.32)*(view===1?.75:1);
   }
   const motion=(reduced||cut?0:[.56,.43,1][quality])*pace;
   const ride=p.ride;
   if(ride){
     if(view!==1)goal.y+=motion*(ride.lift*.87+ride.slam*.26);
     aim.y+=motion*(ride.lift*.47+ride.pitch*(view===1?3.1:1.7)-.35*ride.slam);
     roll+=motion*(ride.roll*.35-(followTrack?rail:p.steer)*(view===3?.012:.033));
   }
   // Anticipate the three low landmark decks, even in high chase.
   // The bamboo crossing has poles down to 4.15 m. Allow room for
   // the offset between the smoothed camera and the boat.
   if(c.sight&&view!==1&&bridges.has(c.river.id)){
     const gap=Math.abs(c.sight.d+goal.z);
     const clearance=T.MathUtils.smoothstep(gap,7,35);
     goal.y=min(goal.y,3.55+clearance*5);
   }
   if(c.rapids){
     // Follow the water at the lens and at the look-ahead point independently.
     // Keep the bow visible from waterline view as it peels over the crest.
     const origin=rideHeight(c,d);
     goal.y+=rideHeight(c,-goal.z)-origin;
     aim.y+=rideHeight(c,-aim.z)-origin;
     const dive=-c.rapids.pitch;
     if(view!==1)goal.y+=dive*(reduced?.6:1.5);
     if(!reduced)fov+=dive*9;
   }
   // Frame the house above the bottom sheet, keeping the horizon level.
   const offset=c.house&&portrait?Math.min(.7,360/innerHeight):0;
   framing+=(offset-framing)*(reset||reduced?1:1-exp(-dt*11));
   if(c.house){
     const at=d+9,mid=c.center(at),room=max(0,c.width(at)-4.5);
     const side=x-mid;
     const house=mid+clamp(side*.78+(side>0?-2:2),-room,room);
     goal.set(house-3,3.8,-d+6);
     aim.set(house-(portrait?0:3),1.6,-at);
     fov=portrait?70:43;
   }
   if(reset||reduced){eye.copy(goal);focus.copy(aim);lerp=0}
   else{
     const rate=lerp>0?10:view===1?47:view===2?10:16;
     eye.lerp(goal,1-exp(-dt*rate));focus.lerp(aim,1-exp(-dt*(view===1?23:14)));
     if(view===1&&lerp<=0)eye.copy(goal);
     // A series of short fast-forward ticks can also outrun the smoothing.
     // Carry both points together so the view direction remains stable.
     const drift=max(0,eye.z-goal.z-4);
     eye.z-=drift;focus.z-=drift;
     const z=-eye.z,b=c.center(z),w=c.width(z)-1.04;
     eye.x=clamp(eye.x,b-w,b+w);lerp=max(0,lerp-dt);
   }
   if(c.rapids)eye.y=max(eye.y,rideHeight(c,-eye.z)-rideHeight(c,d)+.76);
   if(view===4)eye.y=max(.86,eye.y);
   cam.position.copy(eye);cam.position.y+=.12*shock*sin(age*89);
   cam.position.x+=.19*shock*cos(age*53);
   zoom=reset?0:zoom+((p.boost>0?3.8:0)-zoom)*(1-exp(-dt*6.5));
   cam.fov=fov+wind*((chase?(quality===1?7:8.5):5)+zoom)+motion*(ride?.slam||0)*1.1;
   cam.near=.11;cam.updateProjectionMatrix();
   if(framing>.001){
     cam.projectionMatrix.elements[9]-=framing;
     cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
   }
   cam.lookAt(focus);
   cam.rotateZ(roll+shock*.044*sin(age*53));
   // During a push-in the near camera can briefly intersect the driver's mesh.
   bow.copy(vessel.position);bow.y+=1;
   return lerp>0&&eye.distanceTo(bow)<2.2;
 };
}
