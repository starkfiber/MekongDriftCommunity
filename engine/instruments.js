import {vessel} from './course.js';

// Needles use a fixed dial, separate from the route canvas. The map reuses
// survey buffers and never reads back or reallocates the WebGL frame.
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const polar=(a,r)=>[82+r*Math.sin(a*Math.PI/180),76-r*Math.cos(a*Math.PI/180)].map(v=>v.toFixed(1)).join(' ');
function meter(){
 const digits=document.getElementById('speed'),group=digits.parentElement;
 group.id='cluster';
 const dial=document.createElement('div');
 const track='M'+polar(-99,67)+' A67 67 0 1 1 '+polar(99,67);
 let ticks='';
 for(let i=0;i<=24;i++){
   const a=-99+i*198/24;
   ticks+='<path d="M'+polar(a,60)+' L'+polar(a,i%4?57:53)+'" stroke="'+(i>=20?'#ff9c72':i%4?'#80a7a7':'#fff7d7')+'" stroke-width="'+(i%4?1:2)+'"/>';
 }
 dial.id='revDial';
 dial.innerHTML='<svg viewBox="0 0 164 92" aria-hidden="true"><path d="'+track+'" stroke="#54777a" stroke-width="6"/><path id="rimSpeed" d="'+track+'" pathLength="100" stroke="currentColor" stroke-width="6" stroke-dasharray="100"/>'+ticks+'<path id="needle" d="M78 18 L82 1 L86 18 L82 21 Z" fill="#fffae7" stroke="#05252e" stroke-width="1.4"/><g stroke="none" fill="#d7e3dc" text-anchor="middle" font-size="10" font-weight="800" font-style="normal"><text x="41" y="80">0</text><text x="82" y="37">80</text><text x="124" y="80">160</text></g></svg><span class="revReadout"><i>km/h</i></span>';
 if(digits.nextSibling?.nodeType===3)digits.nextSibling.remove();
 dial.querySelector('.revReadout').prepend(digits);
 const rack=document.createElement('div');rack.id='boatVitals';
 for(const id of ['condition','driftGauge','hull'])rack.append(document.getElementById(id));
 group.replaceChildren(dial,rack);
 const arc=dial.querySelector('#rimSpeed'),needle=dial.querySelector('#needle');
 let prior=-1,boost=false;
 return p=>{
   const n=clamp(Math.round(p.v*3.6),0,160);
   if(prior!==n){
     arc.setAttribute('stroke-dashoffset',100-n*.625);
     needle.setAttribute('transform','rotate('+(-99+198*n/160)+' 82 76)');
     prior=n;
   }
   if(boost!==!!p.boost){boost=!!p.boost;group.classList.toggle('overdrive',boost)}
 };
}

export function instruments(){
 const tick=meter(),frame=document.createElement('div');
 frame.id='chart';
 frame.innerHTML='<canvas id="chartWater" width="240" height="280" aria-hidden="true"></canvas><span id="loot"><svg viewBox="0 0 20 20" aria-hidden="true"><circle fill="#ffc348" stroke="#fff1af" stroke-width="1.5" cx="10" cy="10" r="8.5"/><path fill="#865408" stroke="none" d="M10 4.5 14 10 10 15.5 6 10Z"/></svg><b>0</b></span>';
 document.getElementById('racing').append(frame);
 const count=frame.querySelector('b'),ctx=frame.querySelector('canvas').getContext('2d');
 const left=new Float32Array(42),right=new Float32Array(42),middle=new Float32Array(42);
 let last=-Infinity,coins=-1,route;
 const visible=(d,base)=>d>=base-20&&d<=base+123;
 function dot(x,y,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 }
 function arrow(x,y,a,size,fill){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(size,size);ctx.beginPath();
   ctx.moveTo(0,-8);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.closePath();
   ctx.strokeStyle='#00272a';ctx.lineWidth=2.3;ctx.stroke();ctx.fillStyle=fill;ctx.fill();ctx.restore();
 }
 return (p,c,fx,lang,room)=>{
   tick(p);
   const n=p.coins||0;
   if(n!==coins){coins=n;count.textContent=n>9999?'9999+':String(n)}
   if(!ctx)return;
   const now=performance.now();
   if(route===c&&now-last<(fx.economy?90:fx.rich?42:fx.wet?57:85))return;
   last=now;route=c;
   const base=p.d;
   // A compressed downstream scale keeps roughly three gates on screen.
   // Sample the real channel so split paths and bends stay in world space.
   let lo=Infinity,hi=-Infinity;
   for(let i=0;i<42;i++){
     const d=clamp(base-28+i*4,0,c.length??Infinity);
     const x=middle[i]=c.center(d),w=c.width(d);
     left[i]=x-w;right[i]=x+w;lo=Math.min(lo,x-w);hi=Math.max(hi,x+w);
   }
   const scale=Math.min(2.45,104/Math.max(1,hi-lo)),mid=(lo+hi)*.5;
   const X=x=>60+(x-mid)*scale,Y=d=>118-(d-base);
   ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,120,140);
   ctx.lineWidth=1;ctx.strokeStyle='#a1eed713';ctx.beginPath();
   for(let x=0;x<120;x+=24){ctx.moveTo(x,0);ctx.lineTo(x,140)}
   for(let y=(118+base)%24;y<140;y+=24){ctx.moveTo(0,y);ctx.lineTo(120,y)}
   ctx.stroke();
   ctx.beginPath();
   for(let i=0;i<42;i++)ctx.lineTo(X(left[i]),146-i*4);
   for(let i=41;i>=0;i--)ctx.lineTo(X(right[i]),146-i*4);
   ctx.closePath();ctx.fillStyle='#176378';ctx.fill();
   ctx.lineWidth=2;ctx.strokeStyle='#75d2c3';ctx.stroke();
   ctx.strokeStyle='#ffffff62';ctx.lineWidth=1.4;ctx.beginPath();
   for(let i=0;i<41;i+=2){ctx.moveTo(X(middle[i]),146-4*i);ctx.lineTo(X(middle[i+1]),142-4*i)}
   ctx.stroke();
   const from=Math.max(0,p.gate-(c.firstGate||0));
   if(c.gates)for(let i=from;i<c.gates.length;i++){
     const g=c.gates[i];if(g.d>base+123)break;
     if(g.d<base)continue;
     const x=X(g.x),y=Y(g.d),w=g.r*scale;
     ctx.fillStyle=i===from&&p.slide===1?'#8dffad':'#ffd36d';
     ctx.fillRect(x-w,y-1,w*2,2);ctx.fillRect(x-w-1,y-3,3,6);ctx.fillRect(x+w-2,y-3,3,6);
   }
   if(c.items)for(let j=c.near||0;j<c.items.length;j++){
     const v=c.items[j];
     if(v.d>base+134)break;
     if(v.submerged||!visible(v.d,base)||((v.kind==='coin'||v.kind==='boost')&&(v.d<base||(p.pickup?.d===v.d&&p.pickup.x===v.x))))continue;
     const x=X(v.x),y=Y(v.d),r=clamp((v.radius||1.7)*scale,2.6,22);
     if(v.kind==='rock'){
       dot(x,y,r,'#a7afb5');dot(x+.6,y+.6,r*.65,'#364752');
     }else if(v.kind==='island'){
       ctx.beginPath();ctx.ellipse(x,y,r,Math.max(4,(v.length||16)/2),0,0,Math.PI*2);
       ctx.fillStyle='#32664d';ctx.fill();ctx.strokeStyle='#abd995';ctx.stroke();
     }else if(v.kind==='falls'){
       ctx.fillStyle='#b9f7ff';ctx.fillRect(x-r,y,r*2,3);ctx.fillRect(x-r,y+5,r*2,1);
     }else if(v.kind==='coin')dot(x,y,2.8,'#ffce36');
     else if(v.kind==='boost'){
       ctx.strokeStyle='#81ffb8';ctx.lineWidth=2.6;ctx.beginPath();
       for(let j=0;j<2;j++){ctx.moveTo(x-4,y+j*4);ctx.lineTo(x,y+j*4-3);ctx.lineTo(x+4,y+j*4)}
       ctx.stroke();
     }
   }
   if(c.traffic)for(const t of c.traffic){
     if(t.base<base-21||t.base>base+126)continue;
     const b=vessel(c,t,p.time);dot(X(b.x),Y(b.d),3.3,'#ff9670');
   }
   if(room?.players)for(const q of room.players){
     if(!q.left&&!q.wreck&&q.id!==room.you&&visible(q.d,base))arrow(X(q.x),Y(q.d),-q.yaw,.77,'#c7f4ff');
   }
   arrow(X(p.x),118,-p.yaw,1.21,'#fff8df');
 };
}
