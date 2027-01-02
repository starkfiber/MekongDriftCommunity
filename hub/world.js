import {readLanguage,languagePicker,phrase} from '/engine/languages.js';
import {championship,standing} from '/engine/regatta.js';
import {flags} from '/engine/expedition.js';
import {regions,trail} from '/engine/delta.js';
import {land} from '/engine/land.js';
import {rivers} from '/engine/vietnam.js';
import {themes} from '/engine/themes.js';
const $=s=>document.querySelector(s);
const code=readLanguage('vi'),lang=code==='vi'?'vi':'en';
const tr=text=>phrase(text,code);
const t=(en,vi)=>lang==='vi'?vi:tr(en);
document.documentElement.lang=code;
try{if(!localStorage.getItem('mekong.lang'))localStorage.setItem('mekong.lang',code)}catch{}
languagePicker($('#language'),code);
const region=r=>r.country||'vn';
const group=id=>rivers.filter(r=>region(r)===id);
const tour=[...trail,'sap'].map(id=>rivers.find(r=>r.id===id));
let save={};
function refresh(){
 try{save=JSON.parse(localStorage.getItem('mekong.drift.v2'))||{}}catch{}
}
refresh();
const found=name=>save.found?.includes(name);
let river,port,detail=false;
const music=new Audio();
music.loop=true;
function radio(){
 $('#music').textContent=(music.paused?'▷  ':'Ⅱ  ')+themes[region(river)].title+'　·　'+t('River radio','Nhạc trên sông');
}
$('#music').onclick=async()=>{
 if(!music.paused){music.pause();return}
 music.src='/media/'+region(river)+'.mp3';
 try{await music.play()}catch{$('#music').textContent=t('Try again','Thử lại')}
};
music.onplay=music.onpause=radio;
window.onpagehide=()=>music.pause();
document.onvisibilitychange=()=>{if(document.hidden)music.pause();else{refresh();draw()}};
function pick(r,i=r.stops.length-1){
 if(river&&region(river)!==region(r))music.pause();
 river=r;port=i;detail=!tour.includes(r);
 const routes=$('#routes');
 routes.replaceChildren(...group(region(r)).map(a=>new Option(a[lang],a.id)));
 routes.value=r.id;
 draw();
}
$('#routes').onchange=e=>pick(rivers.find(r=>r.id===e.target.value));
$('#routes').ariaLabel=t('River','Sông');
$('#zoom').onclick=()=>{detail=!detail;draw()};
function draw(){
 // Rebuilding the river's lists must not send keyboard users back to the header.
 const active=document.activeElement;
 const list=active?.parentElement;
 const index=list?.matches('#countries,#ports,#journey')?[...list.children].indexOf(active):-1;
 const country=region(river),theme=themes[country];
 document.body.style.setProperty('--gold',theme.accent);
 $('#countries').replaceChildren(...Object.entries(themes).map(([id,style])=>{
   const names=[...new Set(group(id).flatMap(r=>r.stops.map(s=>s.name)))];
   const b=document.createElement('button');
   b.innerHTML='<span class="flag">'+flags[id]+'</span> '+tr(style[lang])+'<span>'+names.filter(found).length+' / '+names.length+'</span>';
   b.setAttribute('aria-pressed',id===country);
   b.onclick=()=>{pick(group(id)[0]);detail=true;draw()};return b;
 }));
 const stop=river.stops[port];
 const cup=championship(save,country),trust=standing(save,river);
 const pack=regions[country],i=lang==='vi'?1:0;
 $('#village').textContent=tr(pack.detail[i]);
 $('#honours').textContent=(cup.champion?'🏆 ': '⚑ ')+tr(theme[lang])+' '+cup.wins+'/'+cup.total+'　·　'+t(['Visitor','Trader','Regular','Local hero'][trust.rank],['Du khách','Bạn hàng','Khách quen','Người hùng'][trust.rank])+' '+trust.points;
 $('#cargo').textContent=tr(pack.goods[i])+'　·　'+tr(pack.event[i]);
 $('#ledger').textContent=(save.jobs?.length||0)+t(' jobs done',' chuyến đã xong')+'　 /　'+(save.credits||0)+t(' credits',' xu');
 $('#journey').replaceChildren(...trail.map((id,index)=>{
   const r=tour[index],b=document.createElement('button');
   b.textContent=(index===0?'Cần Thơ':r[lang]);
   b.setAttribute('aria-pressed',r===river);
   b.onclick=()=>pick(r);return b;
 }));
 $('#caption').textContent=t('RIVER PASSPORT','HỘ CHIẾU SÔNG NƯỚC')+'　/　'+country.toUpperCase();
 $('h1').textContent=stop.name;
 $('#tip').textContent=t('Pick a pier. Reach the next one for a stamp and 20 credits on your first visit.','Chọn bến khởi hành. Đến bến mới để nhận dấu và 20 xu lần đầu ghé.');
 $('#ports').replaceChildren(...river.stops.map((s,i)=>{
   const b=document.createElement('button');
   b.textContent=(found(s.name)?'✓ ':'○ ')+s.name;
   b.setAttribute('aria-pressed',i===port);
   b.onclick=()=>{port=i;detail=true;draw()};return b;
 }));
 const href='/mekongdrift#river='+river.id;
 $('#play').href=href+'/'+port;
 const ride=$('#fallsRun');
 ride.hidden=!['highlands','karst'].includes(river.region);
 ride.href=href+'/0/rapids';
 ride.textContent=t('Falls run · Start upstream','Đổ thác · Từ thượng nguồn')+'  ↗';
 $('#play').textContent=t('Free roam','Du ngoạn')+'　→';
 $('#resume').textContent=save.charts?.[river.id]?t('Last position','Vị trí cũ'):'';
 $('#resume').href=href;
 $('#note').textContent=t('Shortened rides with imagined scenery. Switch sections at Khone Falls and between Pakse and the Mun. For play only.','Hành trình rút ngắn, phong cảnh hư cấu. Đổi tuyến tại thác Khone và giữa Pakse với sông Mun. Chỉ dùng trong trò chơi.');
 $('#zoom').textContent=detail?t('Overview','Toàn cảnh'):t('Zoom in','Phóng to');
 radio();chart();
 if(index>=0)list.children[index]?.focus({preventScroll:true});
}
function chart(){
 const shown=detail?[river]:[...new Set([...tour,river])];
 const points=shown.flatMap(r=>r.points);
 const bounds=i=>{const a=points.map(p=>p[i]);return [Math.min(...a),Math.max(...a)]};
 const [w,e]=bounds(0),[s,n]=bounds(1);
 const k=Math.min(286/(e-w),343/(n-s));
 const xy=([a,b])=>[200+(a-(w+e)/2)*k,212-(b-(n+s)/2)*k].map(x=>+x.toFixed(1));
 const poly=p=>p.map(xy).join(' ');
 const lines=Object.entries(land).map(([id,[p]])=>'<polygon points="'+poly(p)+'" fill="'+themes[id].accent+'" fill-opacity=".11" stroke="#63817c" stroke-width=".8"/>').join('');
 const paths=shown.map(r=>'<polyline points="'+poly(r.points)+'" fill="none" stroke="'+themes[region(r)].accent+'" stroke-width="'+(r===river?5:2.5)+'"/><polyline data-r="'+r.id+'" points="'+poly(r.points)+'" stroke="transparent" stroke-width="15" fill="none"/>').join('');
 let marks='',labels=[],pin;
 for(const r of [river,...shown.filter(r=>r!==river)]){
   const d=[0];
   r.points.slice(1).forEach(([x,y],i)=>d.push(d[i]+Math.hypot((x-r.points[i][0])*Math.cos(y*Math.PI/180),y-r.points[i][1])));
   for(const i of [...new Set([...(r===river?[port]:[]),...r.stops.map((_,i)=>i)])]){
     const a=r.stops[i],target=a.f*d.at(-1);
     const j=Math.max(1,d.findIndex(v=>v>=target)),u=(target-d[j-1])/(d[j]-d[j-1]||1);
     const [x,y]=xy(r.points[j].map((v,l)=>v*u+r.points[j-1][l]*(1-u)));
     const active=r===river&&i===port;
     if(active)pin=[x,y];
     const left=x>200;
     const label=!labels.some(v=>Math.abs(v-y)<19);
     if(label)labels.push(y);
     marks+='<g data-p="'+r.id+'/'+i+'"><circle cx="'+x+'" cy="'+y+'" r="'+(active?7:3.8)+'" fill="'+(found(a.name)?'#ffcd54':'white')+'" stroke="#052930" stroke-width="2"/>'+(label?'<text x="'+(x+(left?-12:12))+'" y="'+(y+4)+'" text-anchor="'+(left?'end':'start')+'">'+a.name+'</text>':'')+'</g>';
   }
 }
 const gaps=detail?'':[[tour[3].points[0],tour[4].points.at(-1)],[tour[4].points[0],tour[5].points.at(-1)]].map(pair=>'<polyline points="'+poly(pair)+'" stroke="#fff" stroke-dasharray="3 3" stroke-width="1.5"/>').join('');
 const tags=detail?'':[['th',78,30],['la',320,84],['kh',86,225],['vn',307,365]].map(([id,x,y])=>'<text x="'+x+'" y="'+y+'" style="fill:'+themes[id].accent+';font-size:10px;letter-spacing:1.3px" text-anchor="middle">'+tr(themes[id][lang]).toUpperCase()+'</text>').join('');
 $('#map').innerHTML=lines+gaps+paths+tags+marks+'<circle cx="'+pin[0]+'" cy="'+pin[1]+'" r="11" stroke="white" fill="none" pointer-events="none"/>';
}
$('#map').onclick=e=>{
 const p=e.target.closest('[data-p]')?.dataset.p;
 const id=p?.split('/')[0]||e.target.dataset.r;
 if(id){pick(rivers.find(r=>r.id===id),p?+p.split('/')[1]:undefined);detail=true;draw()}
};
pick(tour[0]);
