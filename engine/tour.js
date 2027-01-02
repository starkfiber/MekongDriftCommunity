import {riverSpeed} from './course.js';
import {rescueRunway} from './life.js';
import {offer,settle,trail,failedJob} from './delta.js';
import {reach} from './reaches.js';
import {rivers,links} from './vietnam.js';
export {rivers};
export function continuation({river,sign}){
 const link=links.find(l=>(sign===1?l.from:l.to)===river.id);
 return link&&rivers.find(r=>r.id===(sign===1?link.to:link.from));
}
const clamp=x=>Math.min(1,Math.max(0,x));
// Active trips retain their own survey. Bound historical item arrays on long voyages.
const cache=new Map();
// Project into local kilometres and index by arc length. The chart keeps
// the survey shape. For the boat we straighten the broad heading changes
// while retaining the signed deviation of each bend from its local chord.
// This avoids reversing a forward-only camera on a real oxbow.
export function survey(r){
 if(cache.has(r))return cache.get(r);
 const lon=r.points.reduce((a,p)=>a+p[0],0)/r.points.length;
 const lat=r.points.reduce((a,p)=>a+p[1],0)/r.points.length;
 let km=0,prev;
 const points=r.points.map(([a,b])=>{
   const x=(a-lon)*111.32*Math.cos(lat*Math.PI/180),y=(lat-b)*111.2;
   if(prev)km+=Math.hypot(x-prev.x,y-prev.y);
   return prev={x,y,km};
 });
 function at(f){
   const target=clamp(f)*km;
   let a=0,b=points.length-1;
   while(b-a>1){const m=(a+b)>>1;if(points[m].km>target)b=m;else a=m}
   const p=points[a],q=points[b],u=(target-p.km)/Math.max(.000001,q.km-p.km);
   return {x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u};
 }
 const span=56,regions=Math.max(32,Math.min(196,Math.round(km*.58))),meters=span*regions;
 const step=14,n=meters/step,delta=60/meters,arr=new Float32Array(n+1);
 for(let i=0;i<=n;i++){
   const f=i/n,a=at(f-delta),b=at(f+delta),p=at(f);
   const dx=b.x-a.x,dy=b.y-a.y;
   const dist=(dx*(p.y-a.y)-dy*(p.x-a.x))/Math.max(.0001,Math.hypot(dx,dy));
   arr[i]=22*Math.tanh(dist*meters/(km*22));
 }
 for(let k=0;k<3;k++){
   const copy=arr.slice();
   for(let i=1;i<n;i++)arr[i]=(copy[i-1]+2*copy[i]+copy[i+1])*.25;
 }
 // Bound lateral acceleration at a sharp hairpin, independent of heading.
 for(let i=1;i<=n;i++)arr[i]=Math.max(arr[i-1]-5.7,Math.min(arr[i-1]+5.7,arr[i]));
 function center(d){
   const u=clamp(d/meters)*n,i=Math.floor(u),s=u-i;
   const a=arr[Math.max(0,i-1)],b=arr[i],c=arr[Math.min(n,i+1)],e=arr[Math.min(n,i+2)];
   return b+.5*s*(c-a+s*(2*a-5*b+4*c-e+s*(3*(b-c)+e-a)));
 }
 const seed=2001+rivers.indexOf(r)*99;
 const width=d=>(r.region==='delta'?15.4:13.5)+1.9*Math.sin(.038*d+seed)+.87*Math.cos(.093*d);
 const base={items:[],id:'explore',tour:true,seed,river:r,center,width,gates:[],length:meters};
 for(let j=0;j<regions;j++)reach(base,j,span,j%6===2);
 const result={points,at,km,meters,center,width,seed,items:base.items,regions,span};
 if(cache.size>=3)cache.delete(cache.keys().next().value);
 cache.set(r,result);return result;
}
// Only exact or numerically indistinguishable endpoints force a direction.
const endpoint=1e-7;
export const midstream=f=>f>endpoint&&f<1-endpoint;
export function makeTrip(r,f=0,sign=1,taken=new Set()){
 const map=survey(r);
 sign=sign===-1?-1:1;
 f=clamp(f);
 if(!midstream(f)){f=f>.5?1:0;sign=f?-1:1}
 const start=f*map.meters,length=sign===1?map.meters-start:start;
 const along=d=>start+d*sign;
 const center=d=>sign*map.center(along(d));
 const stops=r.stops.map(s=>({...s,d:sign*(s.f-f)*map.meters})).sort((a,b)=>a.d-b.d);
 // Drop entire split clusters near a fresh launch so the first steering
 // decision never happens while the screen is still changing.
 const items=map.items.filter(o=>{
   if((o.kind==='coin'||o.kind==='boost')&&taken.has(o.d))return false;
   const j=Math.floor(o.d/map.span);
   if(j%6===2&&Math.abs((j+.5)*map.span-start)<50)return false;
   return o.kind!=='rock'||Math.abs(o.d-start)>46;
 }).map(o=>({...o,d:sign*(o.d-start),x:o.x*sign,side:o.side*sign||0,origin:o.d}))
   .filter(o=>o.d>4&&o.d<length-4).sort((a,b)=>a.d-b.d);
 const traffic=[];
 for(let j=0;j<map.regions;j++){
   const base=sign*((j+.47)*map.span-start);
   if(base<48||base>length-8||j%6===2)continue;
   if(j%3===1||r.region==='city'&&j%3===0)traffic.push({base,f:j*5.13,edge:j%4?sign*(j%2?1:-1):0});
 }
 return {id:'explore',taken,banked:0,name:r.name,river:r,map,sign,seed:map.seed,stops,items,traffic,tour:true,
   center,width:d=>map.width(along(d)),slope:d=>(center(d+2)-center(d-2))*.25,
   length,fraction:d=>clamp(along(d)/map.meters),gates:[],firstGate:0,n:0};
}

// Each river has its own bookmark. Save only at landmarks, pauses or on
// leaving a page, never on every steering tick.
export function explorer({save,lang,persist,launch,translate}){
 const $=s=>document.querySelector(s);
 const t=translate??((en,vi)=>lang==='vi'?vi:en);
 const atlas=document.createElement('dialog');
 atlas.id='atlas';atlas.setAttribute('aria-labelledby','chartName');
 atlas.innerHTML=`<div class="row"><small>${t('Free ride','Du ngoạn')} &nbsp; / &nbsp; <span id="found"></span></small><button id="pageRivers" aria-label="${t('More rivers','Các sông khác')}"></button><button id="closeChart" class="round" aria-label="${t('Close map','Đóng bản đồ')}"><svg><use href="#close"/></svg></button></div>
 <div id="charts"><div id="rivers"></div><div id="routeGrid"><div>
 <h2 id="chartName"></h2><div id="routeChart"></div></div>
 <div id="plan"><label for="pier">${t('Cast off from','Điểm xuất phát')}</label>
 <select id="pier"></select><div class="row" id="way"><button data-sign="1">↓ ${t('Downriver','Xuôi dòng')}</button><button data-sign="-1">↑ ${t('Upriver','Ngược dòng')}</button></div>
 <select id="job" aria-label="${t('Pier job','Việc ở bến')}"></select>
 <label id="through"><input id="voyage" type="checkbox" checked> ${t('Keep sailing across regions','Tự đi tiếp qua các vùng')}</label>
 <p id="destination"></p></div></div>
 <a class="worldLink" href="/world">${t("River Passport","Hộ chiếu sông nước")} ↗</a><p class="fine">${t('Real river bends, shorter rides. Scenery is imagined.','Theo dòng sông thật. Lộ trình rút gọn, cảnh vật hư cấu.')}<br><a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> · ${t('Places adapted from','Địa danh theo')} <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">(CC BY 4.0)</a></p></div>
 <button id="sail" class="gold">${t('Cast off','Khởi hành')} <svg><use href="#arrow"/></svg></button>`;
 document.body.append(atlas);
 const options=$('#rivers'),pier=$('#pier'),chart=$('#routeChart');
 save.charts??={};save.found??=[];
 let r,f,sign;
 function selectStop(index){
   pier.selectedIndex=pier.options.length-r.stops.length+index;
   pier.onchange();
 }
 const key=(r,s)=>s.name;
 const places=new Set(rivers.flatMap(r=>r.stops.map(s=>s.name)));
 save.found=[...new Set(save.found.map(x=>x.split('/').pop()).filter(x=>places.has(x)))];
 const seen=(r,s)=>save.found.includes(key(r,s));
 const count=r=>r.stops.filter(s=>seen(r,s)).length;
 const total=places.size;
 function availableJob(kind){
   const job=offer(r,f,sign,kind,lang);
   if(!job)return;
   const distance=(r.stops.find(s=>s.name===job.name).f-f)*sign*survey(r).meters;
   if(distance>=(kind==='rescue'?rescueRunway:1))return job;
 }
 function draw(){
   if(!midstream(f))sign=f>.5?-1:1;
   for(const b of atlas.querySelectorAll('[data-sign]')){
     const dir=Number(b.dataset.sign);
     b.disabled=(dir===1?1-f:f)<=endpoint;b.setAttribute('aria-pressed',sign===dir);
   }
   const jobs=$('#job'), previous=jobs.value;
   jobs.replaceChildren(new Option(t('Free roam','Du ngoạn'),'free'));
   if(trail.includes(r.id)&&((sign===-1&&f===1)||(sign===1&&f===0)))
     jobs.add(new Option(t('River Cup · Race two crews','Cúp sông · Đua với hai đội'),'cup'));
   if(['karst','highlands'].includes(r.region)&&r.id!=='draft'&&survey(r).meters*(sign===1?1-f:f)>=200)
     jobs.add(new Option(t('Falls run · Downhill','Đổ thác · Vượt dốc'),'rapids'));
   jobs.hidden=r.id==='draft';
   $('#through').hidden=!trail.includes(r.id);
   for(const kind of ['rescue','freight','ferry','lights']){
     const work=availableJob(kind);
     if(!work)continue;
     const pay=save.jobs?.includes(work.id)?'✓':'+'+work.reward;
     jobs.add(new Option(work.task+' · '+pay+(kind==='lights'?t(' · No hits',' · Không va chạm'):''),kind));
   }
   jobs.value=previous||'free';
   if(!jobs.value)jobs.value='free';
   const selected=availableJob(jobs.value);
   const dest=selected?r.stops.find(s=>s.name===selected.name):sign===1?r.stops.at(-1):r.stops[0];
   const saved=resumePoint();
   const pace=saved?.fuel<=0?0:save.pace??1;
   const mins=Math.max(1,Math.round(Math.abs(dest.f-f)*survey(r).meters/riverSpeed(pace,sign)/60));
   $('#destination').textContent=jobs.value==='cup'?t('Win in time with 60% of gates · 3 in a row boosts speed','Về nhất đúng giờ, qua 60% cổng · 3 cổng liên tiếp để tăng tốc'):t('To ','Đến ')+dest.name+'   ·   ~'+mins+t(' min',' phút');
   if(jobs.value==='rapids'){
     $('#through').hidden=true;
     $('#destination').textContent=t('Follow the arrows · Hit each gate for +150','Theo mũi tên · Qua mỗi cổng +150');
   }else if(jobs.value==='free'&&r.id!=='draft'){
     $('#destination').textContent+=t(' · Anchor to fish or refuel',' · Thả neo để câu cá hoặc đổ xăng');
   }
   const m=survey(r),xs=m.points.map(p=>p.x),ys=m.points.map(p=>p.y);
   const x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0;
   const k=Math.min(285/w,132/h),px=p=>166+(p.x-x0-w*.5)*k,py=p=>85+(p.y-y0-h*.5)*k;
   const path=m.points.map(p=>px(p).toFixed(1)+','+py(p).toFixed(1)).join(' ');
   const here=m.at(f),there=m.at(dest.f);
   const route=[here,...m.points.filter(p=>(p.km/m.km-f)*sign>0&&(dest.f-p.km/m.km)*sign>0).sort((a,b)=>sign*(a.km-b.km)),there];
   const tag=(p,name,dy,color)=>'<text x="'+Math.max(58,Math.min(274,px(p)))+'" y="'+Math.max(12,Math.min(164,py(p)+dy))+'" text-anchor="middle" fill="'+color+'">'+name+'</text>';
   chart.innerHTML=`<svg viewBox="0 0 332 170" aria-hidden="true"><polyline points="${path}" stroke="#123c3a" stroke-width="16"/><polyline points="${path}" stroke="#4a7475" stroke-width="5"/><polyline points="${route.map(p=>px(p)+','+py(p)).join(' ')}" stroke="#60ebc8" stroke-width="4"/>
    ${r.stops.map((s,i)=>'<circle data-point="'+i+'" cx="'+px(m.at(s.f))+'" cy="'+py(m.at(s.f))+'" r="4.3" fill="'+(seen(r,s)?'#ffbe40':'#fffaea')+'" stroke="#06292d" stroke-width="2"/>').join('')}
    <circle cx="${px(here)}" cy="${py(here)}" r="8" fill="#ffbe40" stroke="#132522" stroke-width="3"/>${tag(here,pier.selectedOptions[0].text.replace('✓ ',''),py(here)>py(there)?17:-11,'#ffcf69')}${tag(there,dest.name,py(here)>py(there)?-10:17,'#f9fff5')}</svg>`;
   chart.querySelectorAll('[data-point]').forEach(el=>el.onclick=()=>selectStop(+el.dataset.point));
 }
 let draftVillage;
 function choose(river){
   draftVillage=undefined;
   r=river;
   const page=Math.floor(rivers.indexOf(r)/6);
   [...options.children].forEach((b,i)=>b.hidden=Math.floor(i/6)!==page);
   const pages=Math.ceil(rivers.length/6),next=$('#pageRivers');
   next.hidden=pages<2;
   next.textContent=t('More','Thêm')+'  '+(page+1)+'/'+pages+' ›';
   next.setAttribute('aria-label',t('More rivers','Các sông khác')+' '+(page+1)+' / '+pages);
   next.onclick=()=>{
     choose(rivers[((page+1)%pages)*6]);
     $('#charts').scrollTop=0;
   };
   const last=save.charts[r.id];
   $('#job').value='free';
   f=last?.f??0;sign=last?.sign||1;
   [...options.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',rivers[i]===r));
   $('#chartName').textContent=r[lang];
   pier.replaceChildren();
   if(last&&midstream(f))pier.add(new Option(t('Last position','Vị trí cũ'),f));
   else f=f>.5?1:0;
   for(const s of r.stops)pier.add(new Option((seen(r,s)?'✓ ':'')+s.name,s.f));
   pier.value=String(f);draw();
 }
 $('#job').onchange=draw;
 pier.onchange=()=>{f=+pier.value;draw()};
 for(const b of atlas.querySelectorAll('[data-sign]'))b.onclick=()=>{sign=Number(b.dataset.sign);draw()};
 $('#closeChart').onclick=()=>atlas.close();
 function resumePoint(){
   const saved=save.charts[r.id];
   return pier.selectedIndex===0&&saved?.f===f&&midstream(f)?saved:null;
 }
 $('#sail').onclick=()=>{
   atlas.close();
   launch(r,f,sign,resumePoint(),{
     village:draftVillage,
     rapids:$('#job').value==='rapids',
     auto:$('#job').value!=='rapids'&&$('#voyage').checked&&trail.includes(r.id),
     cup:$('#job').value==='cup',
     job:availableJob($('#job').value)
   });
 };
 function open(initial,stop,village){
   options.replaceChildren();$('#found').textContent=save.found.length+' / '+total+' '+t('places','địa điểm');
   for(const a of rivers){
     const b=document.createElement('button');
     b.innerHTML=a[lang]+' <span>'+count(a)+'/'+a.stops.length+'</span>';
     b.onclick=()=>choose(a);options.append(b);
   }
   choose(rivers.find(a=>a.id===initial)||rivers.find(a=>a.id===save.river)||rivers[0]);
   if(Number.isInteger(stop)&&r.stops[stop]){
     sign=-1;selectStop(stop);
   }
   draftVillage=village;
   atlas.showModal();$('#charts').scrollTop=0;
 }
 function mark(c,p){
   if(!c?.tour||c.rapids)return;
   save.river=c.river.id;save.charts[save.river]={f:c.fraction(p.d),sign:c.sign,taken:[...c.taken],hp:p.hp,coins:p.coins,points:p.points,fuel:c.fuel,reserve:!!c.reserve};return persist();
 }
 function visit(c,p){
   if(c.rapids)return;
   if(p.coins>c.banked){
     save.credits+=p.coins-c.banked;c.banked=p.coins;
   }
   while(c.stops[c.next]?.d<=p.d+.000001){
     const s=c.stops[c.next++];
     if(s.d<1)continue;
     if(c.job?.name===s.name&&!c.job.complete){
       // A retry starts at the departure pier, never an old save snapshot.
       // For a midstream departure, use the last pier before this landing.
       const missed=failedJob(c.job,p);
       const origin=c.stops[c.next-2];
       if(missed&&origin)c.retry={pier:c.river.stops.findIndex(o=>o.f===origin.f),sign:c.sign,kind:c.job.kind};
       const reward=settle(save,c.job,p);
       c.receipt=c.job.task+' · '+s.name+(missed?t(' · Try again',' · Thử lại'):reward?'  +'+reward:' ✓');
       p.msg=c.receipt;
       p.flash=2.6;
       mark(c,p);
     }
     if(seen(c.river,s))continue;
     save.found.push(key(c.river,s));
     save.credits+=20;
     const discovery='⚓ +20';
     if(c.job?.name===s.name)c.receipt+='  ·  '+discovery;
     p.msg=c.job?.name===s.name?c.receipt:s.name+'  +20';
     p.flash=2.6;mark(c,p);
   }
 }
 function retry(c){
   const {pier,sign:direction,kind}=c.retry;
   open(c.river.id,pier,c.village);
   sign=direction;
   draw();
   $('#job').value=kind;
   draw();
   $('#job').focus();
 }
 return {open,visit,mark,count,retry};
}
