// Local river cards contain only whitelisted choices. No player text or code.
export const homes=[0x109984,0xe25632,0x4a77dc,0xe9a72f];
export function card(river,port,style,challenge){
 return [river,port,style,challenge].join('.');
}
export function unpack(text,rivers){
 const m=/^([a-z]+)\.(\d{1,2})\.([012])\.(rescue|freight|lights)$/.exec(text);
 if(!m)return;
 const r=rivers.find(a=>a.id===m[1]&&a.id!=='draft');
 if(!r?.stops[+m[2]])return;
 return {r,port:+m[2],style:+m[3],job:m[4]};
}
export function weather(c,p,time=p.time){
 // Compressed dry and wet seasons. No dependence on wall-clock or render rate.
 const wave=.5-.5*Math.cos(time*.083);
 const f=Math.max(0,Math.min(1,(wave-.25)/.65));
 c.flood=f*f*(3-2*f);
 // Decide once on approach so a channel never closes under a boat.
 const bars=c.sandbars??=c.items.filter(o=>o.kind==='island');
 let i=c.barIndex||0;
 while(i<bars.length&&bars[i].d-p.d<=60){
   bars[i++].submerged=c.flood>.72;
 }
 c.barIndex=i;
}
export function fishResult(save,region,rare,weight){
 save.fish??={};save.album??={};
 save.fish[region]=(save.fish[region]||0)+1;

 const key=region+(rare?'-gold':'');
 save.album[key]=Math.max(save.album[key]||0,weight);
}
export function cupResult(save,region,points){
 save.anglers??={};
 const before=save.anglers[region]||0;
 save.anglers[region]=Math.max(points,before);
 const rank=1+Number(points<1700)+Number(points<1100);
 const reward=rank===1&&before<1700?40:0;
 save.credits+=reward;
 return {rank,reward};
}
// Leave the whole pickup window clear. Traffic moves ±3 m around its
// base and hulls can touch within 6.1 m. Never move a shared obstacle.
export const rescueRunway=60;
export function rescuePoint(c){
 const dest=c.stops.find(s=>s.d>=1);
 if(!dest||dest.d<rescueRunway)return;
 const start=Math.min(115,dest.d*.5);
 const clear=d=>!c.traffic.some(o=>Math.abs(o.base-d)<22)&&
   !c.items.some(o=>(o.kind==='rock'||o.kind==='island')&&Math.abs(o.d-d)<o.length*.5+15);
 // Search nearest first. The last fallback lies inside makeTrip's
 // protected launch stretch, even for a mid-stream checkpoint.
 let d=start;
 for(let offset=0;offset<100;offset+=4){
   if(start-offset>=32&&clear(start-offset)){d=start-offset;break}
   if(start+offset<=dest.d-24&&clear(start+offset)){d=start+offset;break}
   d=25;
 }
 return {d,x:c.center(d)+Math.min(5,c.width(d)*.42),picked:false};
}
export function rescueStep(c,p){
 const m=c.rescue;
 if(!m||m.picked||m.missed)return;
 if(p.d>m.d+12){m.missed=true;return}
 if(Math.abs(p.d-m.d)<12&&Math.abs(p.x-m.x)<5&&!p.wreck){
   m.picked=true;c.job.rescued=true;
 }
}
