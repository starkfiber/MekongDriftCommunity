// Visual correction only. Each fresh snapshot replaces the target. Preserve
// the displayed hull's offset and let it decay instead of dragging a moving
// target behind by a frame-dependent amount.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const axes=['x','d','yaw','pitch','roll','heave','steer'];
export function pursuit(){
 const point={},offset={},out={};
 let last,at=0,arrival,latency;
 return function sample(q,course,now,received,rtt){
   const age=Math.max(0,now-received)*.001;
   // Coast briefly through jitter, then fade velocity to zero on a long gap.
   const elapsed=age+Math.min(.16,rtt*.0005);
   const t=q.done?0:Math.min(.24,elapsed)+.13*(1-Math.exp(-Math.max(0,elapsed-.24)/.13));
   point.d=Math.min(course.length,q.d+q.v*t);
   point.x=q.x+.77*(course.center(point.d)-course.center(q.d))+(q.vel+(q.current||0))*t;
   const edge=Math.max(0,course.width(point.d)-1.35);
   const centre=course.center(point.d);
   point.x=clamp(point.x,centre-edge,centre+edge);
   point.yaw=q.yaw;point.pitch=q.pitch;point.roll=q.roll;point.heave=q.heave;point.steer=q.steer;
   if(last!==q){
     const reset=!last||now-at>750||last.wrecks!==q.wrecks||last.hits!==q.hits||
       Math.abs(out.d-point.d)>9||q.done;
     if(!reset){
       // Continue the preceding motion up to this frame before comparing it.
       const dt=Math.min(.05,(now-at)*.001);
       const previousAge=(at-arrival)*.001+latency;
       const oldD=out.d;
       const advance=dt*Math.exp(-Math.max(0,previousAge-.24)/.13);
       out.d+=last.v*advance;
       out.x+=.77*(course.center(out.d)-course.center(oldD))+(last.vel+(last.current||0))*advance;
     }
     for(const axis of axes)offset[axis]=reset?0:out[axis]-point[axis];
     last=q;arrival=received;latency=Math.min(.16,rtt*.0005);
   }
   const fade=Math.exp(-Math.max(0,now-at)/75);
   for(const axis of axes){
     offset[axis]*=fade;
     out[axis]=point[axis]+offset[axis];
   }
   at=now;
   return out;
 };
}
