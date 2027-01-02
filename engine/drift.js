import {intro} from "./intro.js";
let opening;
import {journeyView} from './journey-ui.js';
import {school,trainingCourse} from './school.js';
import {launchText,schoolView,readOption,remember} from './launch.js';
import {pendingRoom} from './seat.js';
import {paddock,courseTrace} from './paddock.js';
import {invitationURL,readInvitation,withoutRoom,pastedRoom,raceMessage} from './invitations.js';
import {governor} from './adaptive.js';
import {pursuit} from './pursuit.js';
import {crewLink} from './crew.js';
import {readLanguage,phrase} from './languages.js';
import {weather,rescuePoint,rescueStep,homes} from './life.js';
import {lifeText as L} from './life-words.js';
import {mooring,cruising,burnFuel} from './mooring.js';
import {prepareRapids,updateRapids} from './rapids.js';
import {lineUp,raceStep,racePlace,stageResult,award,trade,standing} from './regatta.js';
import {country,failedJob} from './delta.js';
import {flags,expedition,slalom} from './expedition.js';
import {crossing} from './delta.js';
import {themes,radio} from './themes.js';
import {arrive, trialPaint} from './community.js';
import {sketch} from './sketch.js';
import {translate,localize} from './locale.js';
import {rivers,makeTrip,explorer,continuation,midstream} from './tour.js';
import {instruments} from './instruments.js';
import {collectibles} from './collectibles.js';
import {obstacles} from './obstacles.js';
import {waterfalls} from './falls.js';
import {garage} from './garage.js';
import * as T from '../game/vendor/three.module.min.js';
import {createBanks} from './banks.js';
import {createBoat,createTrader} from './boats.js';
import {createEffects} from './effects.js';
import {height,suspension} from './ride.js';
import {highlights} from './reel-export.js';
import {rig,shots} from './camera.js';
import {motorSound} from './sound.js';
import {helm} from './controls.js';
import {client} from './race-net.js';
import {circuit,collect,earned,goals,nextMission,rank} from './journey.js';
import {nextGate,levelGoal,courses,makeCourse,hulls,engines,step,pilot,simulate,vessel} from './course.js';
import {pedals} from './pedals.js';
import {raceUI,driftReady,lineCue,forkAhead} from './race-ui.js';
import {challenge,invite,logTurn,replayRules} from './ghost.js';
import {river} from './river.js';

let lang=navigator.language.startsWith('vi')?'vi':'en';
lang=readLanguage(lang)==='vi'?'vi':'en';
const language=readLanguage(lang);
const t=(en,vi)=>lang==='vi'?vi:phrase(en,language);
document.documentElement.lang=readLanguage(lang);
const localPaint = trialPaint();
const sandbox = location.search === '?draft';
if (sandbox) {
  try { rivers.push(sketch(sessionStorage.getItem('draft'), lang)); }
  catch { location.replace('/#river'); }
}
document.querySelector('#pitch').textContent=t('Race long-tail boats through floating markets or explore four countries.','Lách qua chợ nổi trên chiếc vỏ lãi của bạn. Rủ bạn bè đua hoặc tự khám phá 24 tuyến sông qua bốn quốc gia.');
if(lang==='en')document.querySelector('meta[name=description]').content='Race long-tail boats with up to four players, drift through floating markets and explore 24 river sections in this free browser game.';

const $=s=>document.querySelector(s),show=(s,b)=>{const el=$(s);if(el.hidden!==!b)el.hidden=!b},write=(s,v)=>{const el=$(s),text=translate(String(v),lang);if(!el)throw Error("missing "+s);if(el.textContent!==text)el.textContent=text};
const {sin,cos,abs,min,max,atan,PI}=Math;
const journey=journeyView(language,t);
const copyUI=launchText(language);
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=readOption('motion')===null?motionQuery.matches:readOption('motion')==='true';
const features='noise normals rough ao hdr shadow reflect sss particles shafts blur grade wet rich'.split(' ');
const preset=i=>Object.fromEntries(features.map(k=>[k,i===2||(i===1?!['blur','shafts','rich'].includes(k):['normals','hdr','shadow','ao','rough','particles'].includes(k))]).map(([k,v])=>[k,v&&!(reduced&&['wet','blur'].includes(k))]));
const touchScreen=matchMedia('(pointer:coarse)').matches;
const raceView=raceUI(language,touchScreen,t('Score','Điểm'));
const standard=innerWidth<760||touchScreen||reduced?1:2;
let save={index:0,build:{hull:0,livery:0,engine:0,helmet:2},engine:0,credits:0,best:{}};
if(!sandbox)try{const rec=JSON.parse(localStorage.getItem('mekong.drift.v2'));if(rec&&courses[rec.index]&&hulls[rec.build.hull]&&engines[rec.build.engine])save={...save,...rec}}catch{}
if(![0,1,2].includes(save.quality))save.quality=save.fx?(!save.fx.reflect?0:save.fx.shafts?2:1):standard;
delete save.fx;
for(const k of ['trim','driver','helmet'])if(![0,1,2].includes(save.build[k]))save.build[k]=0;
$('#lang').textContent=t('VI','EN');$('#lang').lang=t('vi','en');
$('#lang').title=t('Tiếng Việt','English');$('#lang').setAttribute('aria-label',$('#lang').title);
$('#lang').onclick=()=>{try{localStorage.setItem('mekong.lang',t('vi','en'));location.reload()}catch{}};
const updateDials=instruments();

let fx=preset(save.quality),turns=[],guest=challenge(location.hash);
let netBuild=null;
const build=()=>netBuild??guest?.build??save.build;
function persist(){if(sandbox)return false;try{localStorage.setItem('mekong.drift.v2',JSON.stringify(save));return true}catch{return false}}
function graphics(){
 try{return new T.WebGLRenderer({antialias:!touchScreen,alpha:false,powerPreference:'high-performance'})}
 catch(e){
   document.body.replaceChildren(Object.assign(document.createElement('p'),{id:'loading',textContent:'MekongDrift needs WebGL 2. Try a browser with hardware acceleration enabled.'}));
   throw e;
 }
}
const renderer=graphics();
renderer.info.autoReset=false;
const canvas=renderer.domElement;const clips=highlights(canvas,$('#clip'),t);document.body.append(canvas);
canvas.setAttribute('aria-label',t('River course','Đường sông'));
const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.12,270);
const sun=new T.DirectionalLight(0xffe2ab,2.38),ambient=new T.HemisphereLight(0xfff8ec,0x879481,1.8);
const fill=new T.DirectionalLight(0xfff6eb,1.12);fill.position.set(-5,7,4);
sun.position.set(3.43,4,-8);scene.add(sun,fill,ambient);
cam.layers.enable(1);
const water=river(renderer,scene,cam,touchScreen);
const drawLoot=collectibles(scene),drawRocks=obstacles(scene),drawFalls=waterfalls(scene);
// Avoid a large first frame followed by repeated render-target reallocations.
const initialCap=()=>touchScreen&&save.quality===1?1.05:1.65;
let adapt=governor(),cap=initialCap(),dirty=true;
function resize(){
 dirty=true;
 const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
 if(!w||!h)return;
 cam.aspect=w/h;cam.updateProjectionMatrix();
 const light=!fx.reflect&&!fx.shafts&&!fx.grade;
 renderer.setPixelRatio(min(devicePixelRatio,cap,light?1.05:1.65,Math.sqrt((light?990000:fx.rich?2250000:1540000)/w/h)));
 renderer.setSize(w,h,false);
}
window.addEventListener('resize',resize);resize();
const flagMat=new T.MeshBasicMaterial({color:0xffc02a,side:T.DoubleSide,fog:false});
const block=new T.BoxGeometry(),floatGeo=new T.CylinderGeometry(.23,.46,.62,8);
// Build all four pairs of flags and the finish arch in three batches.
const posts=new T.InstancedMesh(block,new T.MeshBasicMaterial({fog:false}),50);
const buoys=new T.InstancedMesh(floatGeo,flagMat,8);
const pose=new T.Object3D(),tint=new T.Color();
posts.frustumCulled=buoys.frustumCulled=false;
scene.add(posts,buoys);
function markers(n,view){
 posts.visible=buoys.visible=!view;
 if(view)return;
 let total=0,floats=0;
 function part(x,y,z,w,h,b,col,rz=0){
   pose.position.set(x,y,z);pose.scale.set(w,h,b);pose.rotation.z=rz;pose.updateMatrix();
   posts.setColorAt(total,tint.setHex(col));posts.setMatrixAt(total++,pose.matrix);
 }
 for(let j=n;j<min(course.n,n+3);j++){
   const g=nextGate(course,player,j-n);
   if(!g||g.d-player.d>(course.id==='monsoon'?57:100))continue;
   const z=-g.d;
   for(const s of [-1,1]){
     const x=g.x+s*(g.r+.19);
     const up=height(g.d,x,player.time,course.id==='monsoon')*.86;
     pose.position.set(x,.32+up,z);pose.scale.setScalar(1);pose.rotation.z=0;pose.updateMatrix();
     buoys.setMatrixAt(floats++,pose.matrix);
     part(x,1.66+up,z,.077,2.4,.09,0x152a2d);
     part(x,2.27+up,z,.78,1.62,.08,j===n&&driftReady(player)?0x78ffd3:0xffb016,s*.07);
     part(x,3.14+up,z,.88,.10,.1,0xfff5dc,s*.07);
     part(x,1.41+up,z,.88,.10,.1,0xfff5dc,s*.07);
     for(const v of [-1,1])part(x,2.31+up+v*.13,z,.41,.126,.105,0x102928,-s*v*.69);
   }
   if(!course.training&&j===course.n-1){
     const w=(g.r+.35)*2;
     part(g.x,3.25,z,w,.41,.08,0xfff6db);
     for(let i=-4;i<=4;i++)part(g.x+i*w/9,3.25,z,w/18,.42,.09,0x0f2124);
   }
 }
 posts.count=total;buoys.count=floats;
 posts.instanceMatrix.needsUpdate=buoys.instanceMatrix.needsUpdate=true;
 if(posts.instanceColor)posts.instanceColor.needsUpdate=true;
}
// Separate practice and personal records from ranked and shared runs.
let personal=null,focusPilot,angle=-1;
const bestKey=i=>'mekong.solo.v1.'+i;
function personalRun(i){if(sandbox)return;
 if(i>=4)return;
 try{
  const frag=localStorage.getItem(bestKey(i));
  if(!frag)return;
  const run=challenge(frag);
  if(run?.index===i&&(!run.legacy||run.legacy>=4))return {...run,frag};
 }catch{}
}
function storeRun(frag,p){
 if(!frag||personal&&personal.points>=p.points)return;
 if(sandbox)return;try{localStorage.setItem(bestKey(save.index),frag);
 $('#info').append(t('\nNew solo ghost · Race it in Trophies','\nBóng mới · Vào Cúp đua để thi đấu'));
 }catch{}
}
let course,banks,racer,copy,player,count=0,mode='dock',phase='solo',duel=false,first=null,record=[],tick=0,acc=0,orbit=0;
const traders=Array.from({length:5},(_,i)=>createTrader(i));
const fleet=Array.from({length:15},(_,i)=>{
 const o=traders[i%5].clone();o.visible=false;scene.add(o);return o;
});
function removeBoat(o){if(o){scene.remove(o);o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})}}
function boat(){
 removeBoat(racer);removeBoat(copy);
 const spec={...build(),hull:hulls[build().hull].id};
 racer=createBoat(spec, !guest && !netBuild ? localPaint : undefined);racer.userData.tail=racer.getObjectByName('tail');scene.add(racer);
 copy=createBoat({...spec,livery:3});
 copy.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.material.opacity=.38;m.material.depthWrite=false;m.material.color.set(0x97fffb);m.material.emissive.set(0x117583)}});
 copy.visible=false;scene.add(copy);
}
function choose(i,temporary=false,legacy=guest?.legacy){
 if(!temporary)save.index=i;
 course=makeCourse(i,i===4?Math.floor(Math.random()*2147483647):undefined,legacy);
 mount();if(!temporary){persist();dockText()}
}
function mount(){
 banks?.dispose();banks=createBanks(scene,course,traders);water.channel(course);
 const wet=course.id==='monsoon',night=course.id==='night'||course.festival;
 scene.fog=new T.FogExp2(night?0x403567:wet?0x91a9b4:0xffd39a,wet?.033:night?.013:.0135);
 sun.color.set(night?0xbdbefa:wet?0xaff2ff:0xffc67e);sun.intensity=night?1.05:wet?1.18:3.2;fill.intensity=night?.5:wet?.76:1.23;
 ambient.color.set(night?0x9cb4eb:wet?0xbad4e6:0xfff8ec);ambient.groundColor.set(night?0xab7064:0x879481);
 ambient.intensity=night?1.18:wet?1.5:1.86;
 const heading=course.sign||1;
 sun.position.set(3.43*heading,4,-8*heading);
 if(course.river?.region==='highlands'){
   scene.fog.color.set(0xbddfdf);sun.color.set(0xffedcc);ambient.color.set(0xe5f7ff);
 }else if(course.river?.region==='city'){
   scene.fog.color.set(0xf0dfd1);sun.color.set(0xffdbb8);
 }
 if(course.tour && course.river.id!=='draft'){
   const palette=themes[course.river.country||'vn'];
   if(!night){scene.fog.color.set(palette.fog);sun.color.set(palette.sun)}
   ambient.groundColor.set(palette.ground);
 }
 if(course.tour){course.dawn=sun.color.clone();course.haze=scene.fog.color.clone()}
 reset();
}
function reset(){
 lineOut=0;hauling=false;crewAtPier=false;
 player=pilot(course,build());tick=0;acc=0;clearInputs();power.reset();copy.visible=false;
 write('#notice','');write('#viewName','');write('#standings','');
}
const ladderCache=new Map(),pendingBoards=new Map();
let ladderRequest=0,scope='day';
write('#week',t('Weekly cup','Cúp tuần'));
function season(){
 paintCircuit();
 const alias=save.pilot7||t('Race online to get a call sign','Đua online để nhận tên đua');
 const month=new Date().toISOString().slice(0,7);
 const n=save.season7?.month===month?save.season7.n:0;
 journey.book(course,save,n,month,alias);
}
function paintCircuit(){
 const {mask,count}=circuit(save);
 write('#circuitLabel',t('River circuit','Vòng đua sông')+' · '+count+'/4');
 write('#circuitPrize',save.circuit?.paid?'✓ 200 '+t('credits','xu'):
   (count===4?t('Next finish','Lần về đích tiếp theo'):t('Finish all four','Hoàn thành cả 4 chặng'))+' · +200 '+t('credits','xu'));
 const stops=courses.map((route,i)=>{
   const button=document.createElement('button');
   button.type='button';
   const won=!!(mask&1<<i);
   const badge=document.createElement('i');
   badge.textContent=won?'✓':'0'+(i+1);
   button.append(badge,translate(route.name,lang),journey.medals(earned(save,route)));
   button.classList.toggle('stamped',won);
   if(i===save.index)button.setAttribute('aria-current','true');
   button.onclick=()=>{
     $('#logbook').close();duel=false;choose(i);$('#go').focus({preventScroll:true});
   };
   return button;
 });
 $('#circuitRoutes').replaceChildren(...stops.slice(0,4));
 $('#beyondCircuit').replaceChildren(stops[4]);
}
function seasonal(){
 const month=new Date().toISOString().slice(0,7);
 if(save.season7?.month!==month)save.season7={month,n:0};
 const bonus=({1:50,3:150,7:350})[++save.season7.n]||0;
 save.credits+=bonus;return bonus;
}
for(const [id,en,vi] of [['quick','Find race','Tìm trận'],['watch','Watch live','Xem trực tiếp'],['day','Today','Hôm nay'],['ever','All time','Mọi thời đại'],['film','▶ Watch replay','▶ Xem lại'],['filmNet','▶ Leave & watch replay','▶ Rời phòng và xem lại'],['copyFilm','Share','Chia sẻ']])write('#'+id,t(en,vi));
$('#stopFilm').ariaLabel=t('Exit','Thoát');
for(const id of ['day','week','ever'])$('#'+id).onclick=()=>{scope=id;rankings(save.index)};
async function rankings(i){
 for(const id of ['day','week','ever'])$('#'+id).setAttribute('aria-pressed',String(scope===id));
 write('#resetNote',scope==='week'?t('Public races only · Best score on this course · Monday 00:00 UTC','Chỉ đua công khai · Điểm cao nhất trên đường đua này · Thứ Hai 07:00 giờ Việt Nam'):scope==='ever'?t('Top 10 · Best per driver','Top 10 · Điểm cao nhất mỗi tay đua'):t('Top 10 · Resets at midnight UTC','Top 10 · Đặt lại lúc 07:00 giờ Việt Nam'));
 const board=$('#ladder'),id=++ladderRequest;
 show('#boardRace',i!==4&&location.protocol!=='file:');
 write('#boardRace',scope==='week'?t('Enter cup →','Thi đấu →'):t('Race online →','Đua online →'));write('#target','');
 if(i===4||location.protocol==='file:'){show('#leaders',false);return}
 show('#leaders',true);write('#ladder','Checking scores…');
 try{
   let data=ladderCache.get(i);
   if(!data||Date.now()-data.at>45000){
     if(!pendingBoards.has(i))pendingBoards.set(i,(async()=>{
     const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
     try{
       const r=await fetch('/mekongdrift/rooms',{method:'POST',credentials:'omit',cache:'no-store',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'board',course:i})});
       const data=await r.json();
       if(!r.ok||!data.ok||!Array.isArray(data.board))throw Error();
       data.at=Date.now();ladderCache.set(i,data);return data;
     }finally{clearTimeout(timer)}
     })().finally(()=>pendingBoards.delete(i)));
     data=await pendingBoards.get(i);
   }
   if(id!==ladderRequest)return;
   // The standalone referee has no official cup. Never offer a cup entry
   // or present the daily scores under a weekly heading in that case.
   const hasCup=Array.isArray(data.weekly);
   show('#week',hasCup);
   if(scope==='week'&&!hasCup){scope='day';return rankings(i)}
   data={...data,board:scope==='ever'?data.best:scope==='week'?data.weekly:data.board};
   board.replaceChildren();
   if(scope==='week'&&data.last?.length)$('#resetNote').append(t(' · Last winner ',' · Quán quân tuần trước ')+data.last[0].alias);
   const cutoff=data.board.length===10?data.board[9].points+1:null;
   write('#target',cutoff?t('Beat the cut · ','Vào top 10 · ')+cutoff.toLocaleString()+' '+t('pts','điểm'):t('Finish online to claim a spot','Về đích online để ghi tên'));
   board.textContent=data.board.length?'':'Finish an online race to set the first score.';
   data.board.forEach(({points,alias},j)=>{
     const row=document.createElement('div'),mark=document.createElement('b');
     const place=document.createElement('i'),driver=document.createElement('span');
     place.textContent=String(j+1).padStart(2,'0');
     driver.dataset.noTranslate='';driver.textContent=alias;
     row.className='row';mark.textContent=points.toLocaleString()+' pts';
     row.append(place,driver,mark);board.append(row);
   });
 }catch{if(id===ladderRequest)write('#ladder','Scores unavailable. Try again later.')}finally{localize(board,lang)}
}
$('#boardRace').onclick=()=>{$('#logbook').close();$('#online').click();if(scope==='week')$('#quick').click()};
$('#rank').onclick=()=>{
 if(mode!=='dock')return;
 settings(false);
 const best=personalRun(save.index);
 show('#personal',!!best);
 if(best){
   write('#personal',t('Race solo best · ','Đua với bóng · ')+best.points.toLocaleString()+t(' pts',' điểm'));
   $('#personal').onclick=()=>{$('#logbook').close();dock();guest=best;boat();choose(best.index,true);start()};
 }
 const bits=earned(save,course),xp=save.xp||0;
 const stars=courses.reduce((a,c)=>a+[1,2,4].filter(b=>earned(save,c)&b).length,0);
 const tier=[0,3,7,12].filter(n=>stars>=n).length-1;
 write('#licence',t('Pilot licence','Bằng lái')+'   /   '+[t('Rookie','Tân binh'),t('Navigator','Hoa tiêu'),t('Captain','Thuyền trưởng'),t('River ace','Cao thủ')][tier]+'   ·   '+stars+' ★'+(tier<3?'   /   '+([3,7,12][tier]-stars)+t(' to next',' sao để lên hạng'):''));
 write('#xp',t('Rank','Hạng')+' '+rank(xp)+'   /   '+xp%500+'/500 XP');
 write('#recordTitle',course.name);
 write('#best','Best   '+(save.best[course.id]||0).toLocaleString()+' pts   ·   '+save.credits+' credits');
 $('#tasks').replaceChildren(...goals(course).map((g,i)=>{
   const li=document.createElement('li');li.textContent=g[2];if(bits&1<<i)li.className='won';return li;
 }));
 localize($('#tasks'),lang);
 write('#tip',(save.index===4?'Eight gates per level. Pause to bank your run. ':'Slide through a gate, then straighten up for a clean exit. ')+'Each new star earns 25 credits and 75 XP.');
 write('#logGo',duel?'Start duel':save.index===4?'Ride endless':'Start race');
 $('#logbook').showModal();season();rankings(save.index);
};
$('#closeLog').onclick=()=>$('#logbook').close();
$('#inspectCourse').onclick=()=>$('#rank').click();
$('#logGo').onclick=()=>{$('#logbook').close();$('#go').click()};
function dockText(){
 write('#rank span',t('Trophies','Cúp đua'));
 $('#rank i').style.width=((save.xp||0)%500)/5+'%';
 $('#solo').setAttribute('aria-pressed',!duel);$('#king').setAttribute('aria-pressed',duel);
 document.querySelectorAll('#routes button').forEach((b,j)=>{
   b.setAttribute('aria-pressed',save.index===j);
   const marks=journey.medals(earned(save,courses[j]));
   const prev=b.querySelector('.medals');
   if(prev)prev.replaceWith(marks);else b.append(marks);
 });
 const tips=['Drift through the flags, then straighten up.','Skim past fruit boats without clipping them.','Steer into the current before the bend.','Watch for boats in the shadows.','Eight gates per level. Pause to bank your run.'];
 show('#objective',!duel);
 show('#inspectCourse',!duel);
 $('#inspectCourse').setAttribute('aria-label',$('#showGoals').textContent+' · '+translate(course.name,lang));
 show('#detail svg',!duel);
 write('#objective',duel?'':nextMission(save,course));
 write('#hint',duel?'Take turns on this device. Chase the first pilot’s ghost and beat their score.':tips[save.index]);
 $('#go').innerHTML=(course.id==='endless'?'Ride endless':duel?'Pilot 1 · Start':'Start race')+' <svg><use href="#arrow"/></svg>';
 localize($('#go'),lang);
 $('#jumpRace').textContent=$('#go').textContent.trim()+' ↓';
 write('#courseKey span',save.best[course.id]?'Personal best':'Boat setup');
 write('#courseKey b',save.best[course.id]?.toLocaleString()||hulls[save.build.hull].name+' / '+engines[save.build.engine]);
}
for(const [i,c] of courses.entries()){
 const route=document.createElement('button');
 const pts=courseTrace(c);
 route.dataset.scene=c.id;
 route.innerHTML='<small>0'+(i+1)+'<i> / 05</i></small><svg aria-hidden="true" viewBox="-4 -2 107 34"><polyline points="'+pts+'"/></svg><b>'+c.name+'</b><span>'+(i===4?'8 gates per level · Solo':c.length.toLocaleString('en')+' m · '+c.n+' gates')+'</span>';
 route.onclick=()=>{if(i===4)duel=false;if(i!==save.index)choose(i)};$('#routes').append(route);
}
for(const [i,id] of [[-1,'#prev'],[1,'#next']])$(id).onclick=()=>$('#routes').children[(save.index+i+courses.length)%courses.length].click();
$('#king').onclick=()=>{duel=true;if(save.index===4)choose(0);dockText()};$('#solo').onclick=()=>{duel=false;dockText()};
let driverView=false;
const shop=garage(save,lang,()=>{persist();boat()},v=>{driverView=v;orbit=0});
const ticket=$('#ticket'),linkField=$('#ticketURL');
const shareLabel=t('Invite or share','Mời hoặc chia sẻ');
write('#soloLink',t('Share solo course','Chia sẻ chặng chơi đơn'));
write('#raceFriend',t('Race a friend','Đua cùng bạn'));
$('#raceFriend').onclick=()=>{
 ticket.close();
 openRoom();
 $('#create').click();
};
$('#passCourse').title=shareLabel;
$('#passCourse').setAttribute('aria-label',shareLabel);
$('#closeTicket').setAttribute('aria-label',t('Close','Đóng'));
linkField.setAttribute('aria-label',t('Course link','Liên kết đường đua'));
$('#passCourse').onclick=()=>{
 settings(false);
 show('#raceFriend',save.index!==4&&location.protocol!=='file:');
 const url=new URL(location.href);url.search='';url.hash='course='+courses[save.index].id;
 linkField.value=url.href;
 write('#ticketTitle',shareLabel);
 $('#ticketName').textContent=$('#routes [aria-pressed=true] b').textContent;
 write('#copyCourse',t('Copy link','Sao chép'));
 write('#nativeCourse',t('Share','Chia sẻ'));
 show('#nativeCourse',typeof navigator.share==='function'&&/^https?:/.test(url.protocol));
 write('#copyStatus',/^(localhost|127\.0\.0\.1)$/.test(url.hostname)||url.protocol==='file:'?t('Local preview · This link works on this device only.','Bản thử · Liên kết chỉ dùng được trên thiết bị này.'):t('Opens this course in Solo.','Mở đường đua ở chế độ đơn.'));
 ticket.showModal();
};
$('#closeTicket').onclick=()=>ticket.close();
linkField.onclick=()=>linkField.select();
function manualCopy(){
 linkField.focus();linkField.select();linkField.setSelectionRange(0,linkField.value.length);
 write('#copyStatus',t('Select Copy on your device.','Chọn Sao chép trên thiết bị.'));
}
$('#copyCourse').onclick=async()=>{
 try{await navigator.clipboard.writeText(linkField.value);write('#copyStatus',t('Link copied','Đã sao chép liên kết'))}catch{manualCopy()}
};
$('#nativeCourse').onclick=async()=>{
 try{await navigator.share({title:'MekongDrift',text:$('#ticketName').textContent,url:linkField.value})}
 catch(e){if(e.name!=='AbortError')manualCopy()}
};
$('#jumpRace').onclick=event=>{
 event.preventDefault();
 $('#go').focus({preventScroll:true});
};
const tracks=$('#routes');
tracks.addEventListener('keydown',event=>{
 if(event.altKey||event.ctrlKey||event.metaKey||!['ArrowLeft','ArrowRight'].includes(event.key))return;
 event.preventDefault();
 if(event.repeat)return;
 $(event.key==='ArrowLeft'?'#prev':'#next').click();
 tracks.querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
let touch;
tracks.addEventListener('pointerdown',e=>{if(e.isPrimary)touch=[e.pointerId,e.clientX,e.clientY]});
tracks.addEventListener('pointercancel',()=>touch=null);
tracks.addEventListener('pointerup',e=>{
 if(!touch||touch[0]!==e.pointerId)return;
 const dx=e.clientX-touch[1],dy=e.clientY-touch[2];touch=null;
 if($('#prev').offsetWidth&&abs(dx)>35&&abs(dx)>abs(dy)*1.6)$(dx<0?'#next':'#prev').click();
});
document.addEventListener('pointerdown',e=>{if(!$('#settings').hidden&&!e.target.closest('#settings,#fx'))settings(false)});
let settingsOrigin;
function settings(open){
 const panel=$('#settings');
 show('#settings',open);
 $('#fx').setAttribute('aria-expanded',open);
 if(open){
   settingsOrigin=document.activeElement;
   clearInputs();
   panel.scrollTop=0;
   $('#presets [aria-pressed=true]')?.focus();
 }
}
function closeSettings(){
 settings(false);
 // Compact pause and finish layouts can hide the entire toolbar.
 for(const el of [$('#fx'),$('#extras'),settingsOrigin,$('#again'),$('#go')]){
   if(!el?.offsetWidth||getComputedStyle(el).visibility==='hidden')continue;
   el.focus();
   if(document.activeElement===el)break;
 }
}
$('#fx').onclick=()=>settings($('#settings').hidden);
$('#closeFx').onclick=closeSettings;
$('#settings').addEventListener('keydown',e=>{
 if(e.key!=='Tab')return;
 const buttons=[...$('#settings').querySelectorAll('button:enabled')];
 if(e.shiftKey&&e.target===buttons[0]){e.preventDefault();buttons.at(-1).focus()}
 if(!e.shiftKey&&e.target===buttons.at(-1)){e.preventDefault();buttons[0].focus()}
});
function apply(){
 [...$('#presets').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===save.quality));
 write('#presetHint',[t('Fewer effects for slower phones.','Giảm hiệu ứng cho máy cấu hình thấp.'),t('Water reflections with gentler motion.','Mặt nước phản chiếu, chuyển động dịu hơn.'),t('Full lighting and spray. Uses more battery.','Ánh sáng và bọt nước tối đa. Tốn pin hơn.')][save.quality]);
 fx=preset(save.quality);fx.economy=touchScreen&&save.quality===1;persist();resize();
}
[...$('#presets').children].forEach((b,i)=>b.onclick=()=>{adapt=governor();save.quality=i;cap=initialCap();apply()});
const ride=suspension();
const sound=motorSound(),effects=createEffects(scene);
let camRig=rig(cam,reduced);
const steering=helm(canvas,()=>mode,dx=>orbit+=dx,sound.wake,dir=>{
 power.turn(dir);
 if(phase==='online')net.kick();
});
function clearInputs(){power.interrupt();steering.clear()}
let lineOut=0,hauling=false,crewAtPier=false;
const canDrive=()=>!lineOut&&!hauling&&!$('#pedals').hidden;
const power=pedals(canDrive,()=>{if(phase==='online'&&canDrive())net.kick()},language,steering.input);
function drive(){return power.encode(steering.input())}
function preference(selector,name,on){
 const button=$(selector);
 button.setAttribute('aria-pressed',on);
 button.querySelector('span').textContent=copyUI(name);
 button.querySelector('b').textContent=copyUI(on?'on':'off');
}
function refreshMotion(value){
 reduced=value;
 document.documentElement.dataset.reduced=String(value);
 preference('#motion','motion',value);
}
refreshMotion(reduced);
function changeMotion(value){
 refreshMotion(value);
 camRig=rig(cam,reduced);
 apply();
}
$('#motion').onclick=()=>{
 remember('motion',!reduced);
 changeMotion(!reduced);
};
motionQuery.addEventListener('change',e=>{
 if(readOption('motion')===null)changeMotion(e.matches);
});
$('#optionsTitle').textContent=copyUI('settings');
$('#fx').setAttribute('aria-label',copyUI('settings'));
$('#sound').setAttribute('aria-label',copyUI('sound'));
preference('#engineAudio','sound',false);
// Audio stays quiet on page load. Only activate in a user gesture.
$('#sound').onclick=$('#engineAudio').onclick=()=>{
 const on=sound.toggle();
 $('#sound').setAttribute('aria-pressed',on);
 preference('#engineAudio','sound',on);
};
if(!window.AudioContext&&!window.webkitAudioContext){
 $('#sound').disabled=$('#engineAudio').disabled=true;
}
let shot=shots[save.camera]?save.camera:0,shotTimer;
$('#camera').onclick=()=>{
 shot=(shot+1)%shots.length;save.camera=shot;persist();
 write('#viewName',shots[shot]);clearTimeout(shotTimer);
 shotTimer=setTimeout(()=>write('#viewName',''),1450);
};
const extras=$('#extras');
extras.setAttribute('aria-label',({en:'More',vi:'Thêm',km:'ផ្សេងទៀត',lo:'ເພີ່ມ',th:'เพิ่มเติม'})[language]);
function fold(open=false){
 extras.setAttribute('aria-expanded',String(open));
 document.body.classList.toggle('moreTools',open);
}
extras.onclick=()=>fold(!document.body.classList.contains('moreTools'));
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#extras,#wave,#trade,#sound,#fx,#settings'))fold();
});
for(const id of ['#wave','#trade','#sound','#fx'])$(id).addEventListener('click',e=>{
 const restore=extras.offsetWidth&&e.currentTarget===document.activeElement;
 fold();
 if(restore)extras.focus({preventScroll:true});
});
function setMode(s){
 fold();
 if(s==='done')together.leave();
 if(mode==='moored'&&s!=='moored'){stopover.close();shot=shots[save.camera]?save.camera:0}
 show('#anchorBoat',false);
 dirty=true;
 radio.sync(course,s);
 show('#wave',false);show('#trade',false);
 mode=s;document.body.dataset.mode=mode;opening?.mode(s);
 const racing=s==='run'||s==='count';
 for(const id of ['#hud','#racing','#pause'])show(id,racing);
 show('#pedals',(phase!=='online'||room?.driveVersion===3)&&racing&&!film&&phase!=='film'&&!course.legacy);
 const practising=racing&&phase==='lesson';
 const timed=racing&&!practising&&!course.tour&&!film&&phase!=='film';
 document.body.classList.toggle('racingHud',timed);
 document.body.classList.toggle('onlineHud',timed&&phase==='online');
 document.body.classList.toggle('practising',practising);
 show('#schoolBar',practising);
 if(practising)show('#hud',false);
 show('#camera',racing);show('#lobby',s==='lobby');
 show('#tripTools',course.tour&&s==='pause');
 show('#end',s==='pause'&&course.id==='endless');
 show('#brand',!racing);show('#dialog',s==='pause'||s==='done'||s==='pass');show('#shop',s==='shop');show('#dock',s==='dock');
 $('#pause').setAttribute('aria-label',translate(phase==='online'?'Leave race options':'Pause',lang));
 if(!racing){clearInputs();settings(false)}
}
function dock(){
 const previous=mode;
 if((phase==='lesson'&&location.hash==='#lesson')||/^#(race|watch)$/.test(location.hash)){
   updateRoomAddress(location.pathname+location.search);
 }
 together.leave();
 personal=null;focusPilot=undefined;angle=-1;
 clips.cancel();filmId++;film=null;show('#broadcast',false);shot=shots[save.camera]?save.camera:0;
 if(location.hash.startsWith('#film='))history.replaceState(null,'',location.pathname+location.search);
 first=null;phase='solo';
 if(readInvitation(location.href)!==null)updateRoomAddress(withoutRoom(location.href));
 if(guest||netBuild||mode==='lobby'){
   guest=null;netBuild=null;leaveRoom();boat();
   if(/^#(room|duel)=/.test(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 }
 if(course.tour){
   atlas.mark(course,player);
   if(location.hash.startsWith('#river='))history.replaceState(null,'',location.pathname+location.search);
 }
 if(course.training||course.legacy||course.prior||course.id!==courses[save.index].id)choose(save.index);else reset();
 setMode('dock');dockText();
 if(previous==='lobby')$('#online').focus({preventScroll:true});
 if(previous==='shop')$('#garage').focus({preventScroll:true});
 if(['pause','done','pass'].includes(previous))$('#go').focus({preventScroll:true});
}
function start(secondRun=false){
 personal=!guest&&!duel?personalRun(save.index):null;
 if(guest)first=guest;else if(!secondRun)first=null;
 turns=[];sound.wake();
 phase=guest?'second':duel?(secondRun?'second':'first'):'solo';record=[{x:course.center(0),d:0,steer:0}];count=2.6;reset();settings(false);setMode('count');hud();
}
const detailButton=$('#raceDetails');
detailButton.onclick=()=>{
 const open=detailButton.getAttribute('aria-expanded')!=='true';
 detailButton.setAttribute('aria-expanded',String(open));
 if(!open)$('#dialog').scrollTop=0;
};
function dialog(s,tag,h,info,action){
 detailButton.hidden=true;
 detailButton.setAttribute('aria-expanded','false');
 raceView.dialog(s==='pause'&&!course.tour&&phase!=='lesson',phase==='online',course);
 $('#dialog').classList.remove('finishPanel');
 show('#splitTimes',false);
 $('#info').classList.remove('controlsGuide');
 show('#soloGain',false);
 show('#film',false);show('#advance',false);show('#challenge',false);write('#tag',tag);write('#headline',h);write('#info',info);write('#again',action);setMode(s);
 $('#dialog').scrollTop=0;
 if(s==='pause')$('#again').focus({preventScroll:true});
}
const tuition=schoolView(copyUI,touchScreen);
let exercise;
function lesson(){
 dock();
 netBuild={...save.build,hull:0,engine:0};
 boat();course=trainingCourse(makeCourse(0));mount();
 exercise=school(course,player);
 phase='lesson';shot=0;count=0;
 sound.wake();setMode('run');hud();
}
$('#learn').onclick=lesson;
function leaveSchool(){
 if(phase!=='lesson')return;
 dock();
 $('#go').click();
}
$('#skipSchool').onclick=leaveSchool;
function lessonStep(input){
 const moving=exercise.step(input,power.holding());
 if(exercise.cue!=='done')return moving;
 if(!sandbox)remember('practice',4);
 tuition.refresh();
 dialog('done',copyUI('school')+'  ·  4 / 4',copyUI('ready'),
   '✓ '+copyUI('moves')+'   ·   '+translate(courses[save.index].name,lang),
   $('#go').textContent.trim());
 $('#again').focus({preventScroll:true});
 return false;
}

const noonLight=new T.Color(0xfff4de),noonMist=new T.Color(0xc9e7f4);
function daylight(c,d){
 return Math.sin(Math.PI*c.fraction(d))**2;
}
const atlas=explorer({save,lang,persist,launch:castOff,translate:t});
// Closing a linked chart returns to the dock. A launch also closes the
// chart but owns a new resume link, so leave that address intact.
$('#atlas').addEventListener('close',()=>{
 if(mode==='dock'&&!$('#atlas').open&&/^#(river|village)=/.test(location.hash)){
   updateRoomAddress(location.pathname+location.search);
 }
});
const together=crewLink({scene,t,onAnchor:anchor,notify:msg=>{
 player.msg=msg;player.flash=2;
 if(mode==='moored')write('#pierNews',msg);
}});
const stopover=mooring({
 openCrew:(c,p)=>together.open(c,p),
 t,save,scene,checkpoint:()=>atlas.mark(course,player),
 repaint:()=>{boat();return racer},
 openMap:()=>atlas.open(),
 resume:()=>{
   if(hauling)return;
   hauling=true;clearInputs();power.reset();
   setMode('run');sound.wake();hud();
 }
});
function anchor(openCrew=false){
 if(mode!=='run'||!cruising(course)||player.wreck||lineOut||hauling)return;
 crewAtPier=openCrew===true;
 lineOut=.001;
 clearInputs();power.reset();
}
function secure(){
 lineOut=1;
 player.steer=player.helm=player.rate=player.vel=player.v=player.pitch=player.roll=player.heave=0;
 player.yaw=-atan(course.slope(player.d));
 player.boost=player.flash=acc=0;player.impact=null;
 shot=0;setMode('moored');sound.silence();
 stopover.open(course,player,racer);
 if(crewAtPier)together.open(course,player);
 crewAtPier=false;
}
$('#anchorBoat').onclick=()=>anchor();
const rope=new T.Mesh(new T.CylinderGeometry(.024,.024,1,6),new T.MeshLambertMaterial({color:0xefcb89}));
rope.visible=false;scene.add(rope);
const upAxis=new T.Vector3(0,1,0),drop=new T.Vector3();
function rigAnchor(){
 rope.visible=lineOut>0 && (mode==='run'||mode==='moored');
 if(!rope.visible)return;
 rope.position.set(.66,.51,-1.45).applyQuaternion(racer.quaternion).add(racer.position);
 drop.set(1.25,-1.08,-.65).applyAxisAngle(upAxis,racer.rotation.y).multiplyScalar(lineOut);
 rope.position.addScaledVector(drop,.5);
 rope.scale.y=drop.length();
 rope.quaternion.setFromUnitVectors(upAxis,drop.normalize());
}
radio.bind(lang);
$('#explore').lastChild.textContent=t('Explore','Khám phá');
$('#explore').onclick=()=>{settings(false);atlas.open()};
function castOff(r,f,sign,prior=null,options={}){
 if(!options.crossing)together.leave();
 course=makeTrip(r,f,sign,new Set(prior?.taken));
 expedition(course);
 course.cargo=save.hold?.length||0;
 course.fuel=prior?.fuel??100;
 course.reserve=!!prior?.reserve;
 course.village=options.village??save.villages?.[r.id]??0;
 course.houseColor=homes[save.houseRoof]??homes[0];course.flood=0;
 if(options.job?.kind==='rescue')course.rescue=rescuePoint(course);
 if(!sandbox&&!options.rapids)history.replaceState(null,'','#river='+r.id);
 if(options.rapids)prepareRapids(course);
 if(options.cup){
   course.slalom=slalom(course,options.level||1);
   course.stars=options.stars||0;
   course.crews=lineUp(course);
 }
 course.auto=options.auto;course.job=options.job;course.festival=course.job?.kind==='lights';
 course.name=r[lang];course.next=0;first=null;phase='tour';
 mount();player.pace=course.slalom||course.rapids?2:course.fuel<=0?0:save.pace??1;player.v=5;
 if(options.crossing)together.advance(course,player);
 if(course.job)course.job.startHits=player.hits;
 if(prior){
   player.hp=prior.hp||100;player.points=prior.points||0;
   player.coins=course.banked=prior.coins||0;
 }
 sound.wake();atlas.mark(course,player);atlas.visit(course,player);
 prevMode='dock';setMode('run');hud();
}
$('#trade').onclick=()=>{
 const stop=course.marketStop;
 if(mode!=='run'||course.rapids||!stop||Math.abs(player.d-stop.d)>40||!trade(save,course,stop))return;
 course.tradedUntil=worldTime+2;
 player.msg=country(course.river).goods[lang==='vi'?1:0]+' +10 · '+t('Trust','Uy tín')+' '+standing(save,course.river).points;
 player.flash=2;persist();show('#trade',false);
};
$('#wave').onclick=()=>{
 if(mode!=='run'||!course.tour||!course.neighbours)return;
 course.greeting=worldTime+2.8;
 player.msg=({vn:'Xin chào!',kh:'សួស្តី!',la:'ສະບາຍດີ!',th:'สวัสดี!'})[course.river.country||'vn'];
 player.flash=2;
};
function labelPace(){
 write('#pace',t(['Slow','Cruise','Fast'],['Chậm','Vừa','Nhanh'])[player.pace]+' ↻');
}
$('#pace').onclick=()=>{
 player.pace=(player.pace+1)%3;
 if(!course.slalom){save.pace=player.pace;persist()}
 labelPace();
};
$('#map').onclick=atlas.open;
$('#turnAround').onclick=()=>castOff(course.river,course.fraction(player.d),-course.sign,save.charts[course.river.id],{auto:course.auto});
window.addEventListener('pagehide',()=>atlas.mark(course,player));
let beforePause;
function pause(){
 if(film){dock();return}
 if(mode!=='run'&&mode!=='count')return;
 beforePause=mode;
 if(course.tour){
   atlas.mark(course,player);labelPace();
   write('#map',t('Map','Bản đồ'));
   show('#pace',!course.rapids);show('#turnAround',!course.rapids&&!course.slalom&&(!course.job||course.job.complete));
   if(course.rapids){
     dialog('pause',course.name,t('Falls run','Đổ thác'),t('Steer through the flags before each drop.','Lái qua cổng trước mỗi con dốc.'),'Resume');return;
   }
   write('#turnAround',t('Turn back','Quay lại'));
   $('#turnAround').disabled=!midstream(course.fraction(player.d));
   dialog('pause',course.name,course.sign===1?t('Downriver','Xuôi dòng'):t('Upriver','Ngược dòng'),
     course.slalom?t('Finish first and clear 60% in time. Win every stage in a country for its trophy.','Về nhất và qua 60% cổng đúng giờ. Thắng mọi chặng trong một nước để nhận cúp.') : t('Reach a new stop for 20 credits. Tap the speed to change pace.','Đến điểm mới để nhận 20 xu. Chạm vào tốc độ để điều chỉnh.')+'\n'+atlas.count(course.river)+' / '+course.stops.length+t(' places',' địa điểm'),'Resume');return
 }
 if(phase==='online'){
   if(room?.driveVersion===3)power.reset(6);
   dialog('pause','Online · clock running','Leave the race?',room?.driveVersion===3?
     'Braking. The race continues. Tap Go after returning to move again.':
     'Your boat will coast while the race continues. Returning to the dock gives up your seat.','Keep racing');
   return;
 }
 dialog('pause',course.name,'Paused','','Resume');
 // Keep online, tour and legacy messages specific to their controls.
 const lines=[
   ['← →',course.legacy?t('Steer with A / D, the arrow keys or either thumb.','Dùng A / D, phím mũi tên hoặc hai ngón cái để lái.'):raceView.turn]
 ];
 if(!course.legacy){
   lines.push(['Ⅱ',touchScreen?t('Tap Brake to stop · Go to resume','Nhấn Phanh để dừng · Đi để chạy tiếp'):raceView.stop]);
   lines.push(['»',touchScreen?copyUI('driftTip'):raceView.drift]);
 }
 lines.push(['★',t('Drift through the flags, then straighten up.','Drift qua cờ rồi trả lái.')]);
 if(phase!=='lesson'){
   lines.push(['×3',t('Chain three gates for a boost. Hits cost points and damage the hull.','Qua ba cổng liền để tăng tốc. Va chạm mất điểm và hỏng thuyền.')]);
   if(!course.legacy&&!course.v2&&!course.v3)
     lines.push(['+',t('Gold coins earn 25 points and 1 credit. Blue arrows give a boost.','Mỗi đồng vàng được 25 điểm và 1 xu. Mũi tên xanh giúp tăng tốc.')]);
 }
 const guide=$('#info');
 guide.scrollTop=0;
 guide.classList.add('controlsGuide');
 for(const [symbol,caption] of lines){
   const line=document.createElement('span'),key=document.createElement('b');
   key.setAttribute('aria-hidden','true');
   key.textContent=symbol;
   line.append(key,caption);
   guide.append(line);
 }
}
const quantity=(n,unit)=>n+' '+unit+(n===1?'':'s');
// Manual alternative for players who disable through travel.
function transfer(c){
 const link=crossing(c.river.id,c.sign);
 return link?.transfer?rivers.find(r=>r.id===link.next):undefined;
}
function finish(){
 const p=player;
 if(mode!=='run'&&!(mode==='pause'&&course.id==='endless'))return;
 if(course.tour){
   atlas.visit(course,p);atlas.mark(course,p);
   if(course.rapids){
     const {clears,drops}=course.rapids;
     save.falls??={};
     const key=course.river.id+'/'+course.sign;
     const best=save.falls[key]=Math.max(save.falls[key]||0,clears);
     persist();
     dialog('done',course.name,t('Falls run','Đổ thác'),clears+'/'+drops.length+' · '+clears*150+t(' pts · Best ',' điểm · Kỷ lục ')+best,t('Choose a river','Chọn sông'));return;
   }
   const race=course.slalom;
   let result=course.receipt||'';
   if(race){
     const {place,won}=stageResult(course,p);
     const required=Math.ceil(race.gates.length*.6);
     result='⚑ '+race.clears+'/'+required+(race.clears>=required?' ✓':' ✕')+
       ' · '+p.time.toFixed(2)+'/'+race.par.toFixed(2)+'s'+(p.time<=race.par?' ✓':' ✕');
     result+=' · '+place+'/3'+(place===1?' ✓':' ✕')+award(save,course,p,won);
     if(won){course.stars++;result='★ '+result}
     const key=course.river.id+'/'+course.sign;
     save.cups??={};
     if(won&&!save.cups[key]){save.credits+=60;result+=' +60'}
     if(won)save.cups[key]=Math.min(save.cups[key]||Infinity,p.time);
     persist();
   }
   const link=course.auto&&crossing(course.river.id,course.sign);
   if(link){
     const next=rivers.find(r=>r.id===link.next);
     const old=course, speed=p.v, message=result||(p.flash?p.msg:'');
     castOff(next,old.sign>0?0:1,old.sign,{...save.charts[old.river.id],taken:save.charts[next.id]?.taken||[]},{crossing:true,auto:true,cup:!!race,level:race?race.level+1:1,stars:old.stars});
     player.v=speed;
     player.msg=(link.transfer?t('Boat transfer · ','Chuyển bến · '):'')+next[lang];
     player.flash=3;
     if(message)player.arrival=message;
     const from=old.river.country||'vn',to=next.country||'vn';
     if(from!==to){
       player.msg=flags[from]+' → '+flags[to]+' '+themes[to][lang]+(link.transfer?t(' · Transfer',' · Chuyển bến'):'');
     }
     if(!reduced)$('#crossing').animate([{opacity:.92},{opacity:0}],{duration:760,easing:'ease-out'});
     return;
   }
   if(course.receipt)result+='\n';
   if(race)result+='\n'+t('Stage stars ','Sao chặng ')+course.stars+'/'+race.level+' ★\n';
   dialog('done',course.name,course.stops.at(-1).name,result+atlas.count(course.river)+' / '+course.stops.length+t(' places visited',' điểm đã ghé'),course.retry?t('Try again','Thử lại'):t('Choose a river','Chọn sông'));
   $('#again').focus({preventScroll:true});
   const next=continuation(course)||transfer(course);
   if(next){show('#advance',true);write('#advance',(transfer(course)?t('Transfer · ','Chuyển bến · '):t('Continue · ','Đi tiếp · '))+next[lang]+' →')}
   return;
 }
 if(phase==='first')first={points:p.points,record};
 const win=collect(save,course,p);
 persist();
 const score=p.points.toLocaleString()+' points';
 const goal=earned(save,course)===7?'★ ★ ★   Course mastered':'Next star · '+nextMission(save,course);
 if(course.id==='endless'){
   dialog('done','Endless River · '+Math.floor(p.d).toLocaleString()+' m',score,goal,'New river');
 }else if(phase==='first'){
   dialog('pass','King of the Mekong','Pilot 1 · '+p.points,'Pass the controls to Pilot 2. Chase the blue ghost on the same course. Highest score wins.','Start Pilot 2');
 }else if(phase==='second'){
   if(guest)dialog('done','King of the Mekong',p.points===first.points?'Dead heat':p.points>first.points?'You win!':'Ghost wins','Ghost · '+first.points+'   /   You · '+p.points,'Race again');
   else dialog('done','King of the Mekong',p.points===first.points?'Dead heat':p.points>first.points?'Pilot 2 wins!':'Pilot 1 wins!','Pilot 1 · '+first.points+'     /     Pilot 2 · '+p.points,'Rematch');
 }else{
   dialog('done',course.name+'  /  Best '+save.best[course.id].toLocaleString(),score,goal,'Race again');
   if(earned(save,course)&1){
      show('#advance',true);write('#advance','Next   /   '+courses[save.index+1].name+'  →');
   }
   const fragment=invite(save.index,p.build,turns);storeRun(fragment,p);
   if(fragment){
     offerFilm('#film',fragment);
     const url=location.href.split('#')[0]+fragment;
     show('#challenge',true);show('#link',false);write('#share','Copy ghost challenge link');
     shareAction('#sendGhost',url,translate('Beat my '+p.points.toLocaleString()+' on '+course.name+' in MekongDrift!',lang));
     $('#share').onclick=async()=>{
       try{await navigator.clipboard.writeText(url);write('#share','Copied · send to a friend')}
       catch{$('#link').value=url;show('#link',true);$('#link').select();write('#share','Select and copy below')}
     };
   }
 }
 if(phase==='solo'){
   detailButton.hidden=false;
   detailButton.querySelector('span').textContent=({
     en:'Race details',vi:'Chi tiết cuộc đua',km:'ព័ត៌មានលម្អិតនៃការប្រណាំង',
     lo:'ລາຍລະອຽດການແຂ່ງຂັນ',th:'รายละเอียดการแข่งขัน'
   })[language]||'Race details';
 }
 journey.splits(p,course);
 journey.receipt($('#soloGain'),save,course,win,win.credits);
 $('#again').focus({preventScroll:true});
}
$('#advance').onclick=()=>{
 if(mode==='done'&&course.tour){
   const next=continuation(course)||transfer(course);
   if(next){
     const sign=course.sign;
     castOff(next,sign>0?0:1,sign,{...save.charts[course.river.id],taken:save.charts[next.id]?.taken||[]},
       {cup:!!course.slalom,level:(course.slalom?.level||0)+1,stars:course.stars});
   }
   return;
 }
 if(mode!=='done'||phase!=='solo'||save.index===4)return;choose(save.index+1);start()};
$('#end').onclick=finish;
$('#go').onclick=()=>{if(!guest&&save.index===4)choose(4);start()};
$('#again').onclick=()=>{
 if(mode==='done'){
   if(phase==='lesson')return leaveSchool();
   if(course.tour)return course.retry?atlas.retry(course):atlas.open();
   if(course.id==='endless')return $('#go').click();
 }
 if(mode==='pause')return setMode(beforePause);
 start(mode==='pass');
};
$('#home').onclick=$('#back').onclick=dock;
$('#garage').onclick=()=>{
 orbit=0;setMode('shop');shop();
 $('#shop').scrollTop=0;
 $('#garageTabs [aria-pressed=true]').focus({preventScroll:true});
};
$('#pause').onclick=pause;function interrupted(){clearInputs();if(film){
 if(!film.live&&!film.end&&!film.paused&&!clips.holding())toggleFilm();
 }else if(phase!=='online')pause();sound.silence()}
window.addEventListener('blur',interrupted);
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupted();else sound.wake()});
window.onkeydown=e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing)return;
 if(document.querySelector('dialog[open]'))return;
 if(!$('#settings').hidden){
   if(e.code==='Escape'||e.code==='KeyF')closeSettings();
   return;
 }
 if(opening?.key(e))return;
 if(e.code==='Escape'&&document.body.classList.contains('moreTools')){
   fold();extras.focus({preventScroll:true});return;
 }
 if(mode==='moored'&&!$('#atlas').open){if(e.code==='Escape'||e.code==='KeyP')stopover.cancel();return}
 if(film&&e.code==='KeyP'){if(!film.live)toggleFilm();return}
 if(e.target.tagName==='INPUT'){
   if(e.code==='Escape'&&mode==='lobby'){
     e.preventDefault();
     if(e.target.id==='inviteFallback'){
       show('#inviteFallback',false);
       $('#invite').focus({preventScroll:true});
     }else $('#exitRoom').focus({preventScroll:true});
   }
   return;
 }
 if(e.code==='Escape'||e.code==='KeyP'){
   if(mode==='pause')setMode(beforePause);else if(mode==='shop'||mode==='lobby')dock();else pause();
 }else if(e.code==='KeyB')anchor();
 else if(e.code==='KeyF'){fold();settings(true)}
 else if(e.code==='KeyC'&&!$('#camera').hidden)$('#camera').click();
 else if(e.code==='Enter'&&!e.target.closest('button,a,select,textarea')){if(mode==='dock')$('#go').click();else if(!$('#dialog').hidden)$('#again').click()}
};
function showScore(p){
 write('#score',String(p.points).padStart(4,'0'));
 write('#multi','Score ×'+max(1,p.chain));
}
function hud(){
 const p=player,g=nextGate(course,p),free=course.id==='endless',online=phase==='online';
 const stopped=!course.tour&&mode==='run'&&!p.wreck&&!p.done&&p.v<1&&power.encode(0)===6;
 if(course.tour){
   course.near??=0;
   while(course.items[course.near]?.d<p.d-32)course.near++;
 }
 updateDials(p,course,fx,lang,room);
 if(course.tour){
   const next=course.stops[course.next]||course.stops.at(-1);
   write('#lap',(flags[course.river.country||'vn']||'')+' '+course.name);write('#distance',next.name);
   write('#multi',t('Places','Đã ghé'));write('#score',atlas.count(course.river)+' / '+course.stops.length);
   $('#bar i').style.width=100*p.d/course.length+'%';
   write('#clock',Math.ceil(max(0,next.d-p.d))+' m');
   write('#speed',Math.round(p.v*3.6));show('#driftGauge',false);
   write('#condition',p.boost?'Boost':course.sign===1?t('↓ Downriver','↓ Xuôi dòng'):t('↑ Upriver','↑ Ngược dòng'));
   show('#wave',!!course.neighbours&&mode==='run'&&!(course.greeting>worldTime));
   show('#anchorBoat',cruising(course)&&!p.wreck&&mode==='run');
   if(cruising(course)){
     const fuel=Math.ceil(course.fuel);
     $('#anchorBoat').classList.toggle('low',fuel<20);
     if($('#anchorBoat').disabled!==!!lineOut)$('#anchorBoat').disabled=!!lineOut;
     write('#anchorText',lineOut?Math.round(100*lineOut)+'%':fuel+'%');
     const label=t('Anchor','Thả neo')+' · '+fuel+'%';
     if($('#anchorBoat').getAttribute('aria-label')!==label)$('#anchorBoat').setAttribute('aria-label',label);
   }
   const market=course.rapids?null:course.marketStop;
   show('#trade',mode==='run'&&!!market&&course.river.id!=='draft'&&!save.trades?.includes(course.river.id+'/'+market.name));
   write('#trade',t('Trade +10','Bán hàng +10'));
   write('#wave',t('👋 Wave','👋 Vẫy tay'));
   const job=course.job;
   const m=course.rescue;
   const distance=Math.ceil(max(0,next.d-p.d))+' m';
   let cue;
   if(course.slalom){
     const r=course.slalom,gate=r.gates[r.index];
     const target=Math.ceil(r.gates.length*.6);
     const timeLeft=Math.max(0,Math.ceil(r.par-p.time));
     const line=lineCue(course,p,gate);
     write('#multi',t('Stage ','Chặng ')+r.level);
     write('#score',r.clears+' / '+target+(r.clears>=target?' ✓':' ⚑'));
     cue=line+' '+Math.ceil((gate?.d??course.length)-p.d)+' m  ·  '+timeLeft+'s';
   }else if(course.rapids){
     const r=course.rapids,gate=r.drops[r.index];
     write('#multi',t('Gates','Cổng'));write('#score',r.clears+' / '+r.drops.length);
     cue=lineCue(course,p,gate)+' '+Math.ceil((gate?.d??course.length)-p.d)+' m';
     write('#distance',t('Falls run','Đổ thác'));write('#clock',Math.ceil(course.length-p.d)+' m');
   }else if(m&&!job.complete){
     const offset=m.x-p.x-.77*(course.center(m.d)-course.center(p.d));
     cue=m.missed?L('missed'):m.picked?L('aboard')+' → '+job.name:
       (offset>4?'▶ ':offset< -4?'◀ ':'◆ ')+L('pickup')+' · '+Math.ceil(max(0,m.d-p.d))+' m';
   }else if(job&&!job.complete){
     cue=job.task+' → '+job.name;
     if(course.festival)cue=failedJob(job,p)?'✕ '+t('Try again','Thử lại'):cue+t(' · No hits',' · Không va chạm');
   }else if(touchScreen&&p.time>=4&&p.time<8){
     cue=t('Hold Brake · Slide ◀ on ▶ to drift left','Giữ Phanh · Vuốt nút ▶ sang trái để trượt');
   }else cue=p.time<4?t('Tap Brake to stop · Go to resume','Nhấn Phanh để dừng · Đi để chạy tiếp'):t('Next · ','Sắp đến · ')+next.name+'  /  '+distance;
   write('#guide',p.arrival&&p.time<3?p.arrival:cue);
   if(!course.rapids&&course.sight&&course.sight.d-p.d<87&&course.sight.d-p.d>-5)
     write('#distance',course.sight.label[lang==='vi'?2:1]);
   write('#message',p.flash>0?p.msg:'');
   const leader=course.crews?.reduce((a,b)=>a.boat.d>b.boat.d?a:b);
   write('#lead',leader?racePlace(course,p)+'/3 · '+leader.name+' '+(p.d>=leader.boat.d?'+':'−')+Math.round(abs(p.d-leader.boat.d))+' m':course.flood>.55?L('flood'):'');
   $('#condition').classList.toggle('hot',!!p.boost);
 }else{
 write('#lap',free?'Lv '+p.level+' · '+(p.gate%8+1)+'/8':(phase==='solo'||online?'Gate':phase==='first'?'P1':'P2')+' '+min(course.n,p.gate+1)+'/'+course.n);
 write('#distance',g?Math.ceil(g.d-p.d)+' m':'Finish');
 // The predicted boat can cross a flag or hit a rock ahead of the room.
 // Use the same confirmed score for both displays, even on a slow link.
 if(!online)showScore(p);
 $('#bar i').style.width=100*(free?p.d%384/384:min(1,p.d/course.length))+'%';
 write('#clock',free?Math.floor(p.d).toLocaleString()+' m':p.time.toFixed(1)+' s');write('#speed',Math.round(p.v*3.6));
 show('#driftGauge',!(course.legacy||course.v2));
 $('#driftGauge i').style.transform='scaleX('+(p.slide||0)+')';
 const ready=driftReady(p);
 $('#driftGauge').classList.toggle('ready',ready);
 $('#condition').classList.toggle('hot',ready||!!p.boost);
 write('#condition',p.wreck?'Repairing':p.exit?'Straighten!':ready?'Drift ready':p.boost?'Boost':course.id==='monsoon'?'Current '+(p.current<0?'←':'→')+' '+abs(p.current).toFixed(1):quantity(p.drifts,'drift'));
 // Forecast the carry after letting go. Taper the prediction close to
 // the line so the hint does not call for an impossible late reversal.
 const seconds=g?max(0,(g.d-p.d)/max(p.v,12)):0;
 const spec=hulls[p.build.hull],skid=p.skid||0;
 const carry=course.precision?min(seconds,(.60+.65*skid)/spec.grip):1/spec.grip;
 const helm=course.precision?min(seconds,.08+.045*skid)*p.helm:.125*p.steer;
 const err=g?g.x-p.x-.77*(course.center(g.d)-course.center(p.d))
    -p.vel*carry-helm*spec.turn-p.current*min(.48,seconds):0;
 const turn=err<-2?'◀  Left':err>2?'Right  ▶':'◆  On line';
 write('#guide',p.done?'Waiting for other pilots':p.wreck?'Relaunching…':stopped?raceView.resume:
   p.exit||ready&&g&&g.d-p.d<.46*p.v&&abs(err)<2?'Straighten!':
   mode==='count'||p.time<(course.classic||course.legacy?1.5:.8)?raceView.start:turn+(phase==='second'?'   /   Beat '+first.points:''));
 const goal=free?levelGoal(p.level):null;
 const objective=free?p.marks+'/'+goal.gates+' gates'+(goal.drifts?'  ·  '+p.slides+'/'+goal.drifts+' drifts':'')+'   +'+goal.bonus:
   !online&&phase==='solo'&&earned(save,course)!==7?'★  '+nextMission(save,course,p):'';
 write('#lead',phase==='second'?'Ghost  ·  '+(first.record[Math.floor(tick/4)]?Math.round(p.d-first.record[Math.floor(tick/4)].d)+' m':'Finished'):objective);
 const event=mode==='count'?String(max(1,Math.ceil(count))):p.done?'Finish!':p.time<.72?'GO!':p.flash>0?p.msg:'';
 raceView.feedback(event);
 write('#message',event);
 }
 const fork=forkAhead(course,p,g);
 if(fork&&!stopped)write('#guide',fork.submerged?L('channel'):course.sign===-1?t('◀ Boost    /    Coins ▶','◀ Tăng tốc    /    Xu ▶'):t('◀ Coins    /    Boost ▶','◀ Xu    /    Tăng tốc ▶'));
 if(phase==='lesson')tuition.render(exercise);
 if(phase==='solo'&&personal&&!personal.legacy&&mode==='count')write('#lead',t('Your ghost · ','Bóng của bạn · ')+personal.points+t(' pts',' điểm'));
 $('#hull').hidden=course.legacy;write('#health','Hull '+p.hp);
 $('#hull i').style.width=p.hp+'%';$('#hull').classList.toggle('low',p.hp<36);
 $('#hurt').style.opacity=p.impact&&!reduced?String(max(0,.66-(p.time-p.impact.time)*1.55)):0;
}
// Allocate two boats once, only on the first Cup. Far crews run physics only.
const crewHulls=[];
function drawCrews(time,d,view){
 for(let i=0;i<2;i++){
   const b=!view&&course.crews?.[i].boat;
   let hull=crewHulls[i];
   if(!b||b.wreck||abs(b.d-d)>86){if(hull)hull.visible=false;continue}
   if(!hull){
     hull=crewHulls[i]=createBoat({...b.build,hull:hulls[b.build.hull].id,livery:i?4:1,helmet:i?1:3});
     scene.add(hull);
   }
   hull.visible=true;
   hull.position.set(b.x,.055+b.heave,-b.d);
   hull.rotation.set(b.pitch,b.yaw,b.roll,'YXZ');
   hull.userData.pose?.(b.steer,b.roll,0,time,b.v);
 }
}
const stormMist=new T.Color(0x84a2b4);
const stranded=traders[0].clone();
const beacon=new T.Mesh(new T.TorusGeometry(2.3,.15,6,36),new T.MeshBasicMaterial({color:0xff6800}));
beacon.rotation.x=Math.PI/2;scene.add(stranded,beacon);
function fleetUpdate(time,d,view){
 const m=course.rescue;
 stranded.visible=beacon.visible=!!(m&&!view&&!m.picked&&!m.missed&&m.d-d<140);
 if(stranded.visible){
   traders[0].userData.detail(stranded,true);
   stranded.position.set(m.x,.07*sin(time*3),-m.d);
   beacon.position.set(m.x,.31+.12*sin(time*5),-m.d);
 }
 drawCrews(time,d,view);
 if(course.tour&&!course.festival&&!view){
   const noon=daylight(course,d);
   sun.position.y=4+6*noon;
   sun.intensity=3.2+.4*noon-1.8*course.flood;
   ambient.intensity=1.86+.27*noon;
   sun.color.copy(course.dawn).lerp(noonLight,noon*.73);
   scene.fog.color.copy(course.haze).lerp(noonMist,noon*.48).lerp(stormMist,course.flood);
   water.daylight(noon);
 }
 for(let i=0;i<5;i++)traders[i].userData.pose?.(time+i*1.9);
 let n=0;
 for(const tr of course.traffic){
   if((view&&tr.base<d+9)||tr.base<d-12||tr.base>d+126)continue;
   const b=vessel(course,tr,time),ship=fleet[n++];
   const near=b.d-d<35;
   traders[(n-1)%5].userData.detail(ship,near);
   ship.userData.crossSpeed=tr.edge?0:(vessel(course,tr,time+.05).x-b.x)*20;
   const swell=near?height(b.d,b.x,time,course.id==='monsoon')*.73:0;
   const hit=player.impact;
   const recoil=!view&&hit?.trader?.base===tr.base&&hit.trader.edge===tr.edge?-hit.side*sin(min(1,(time-hit.time)/.85)*PI):0;
   ship.position.set(b.x+recoil*1.15,swell+.037*sin(time*3+tr.f),-b.d);ship.rotation.set(0,b.yaw+.12*recoil,.029*sin(2*time+tr.f)+.34*recoil,'YXZ');
 }
 if(view&&course.id!=='market'){
   traders[0].userData.detail(fleet[0],true);fleet[0].userData.crossSpeed=0;
   const z=d+22;fleet[0].position.set(course.center(z)-course.width(z)+2.2,.04*sin(time*2),-z);fleet[0].rotation.y=-atan(course.slope(z));n=1;
 }
 for(const [i,o] of fleet.entries())o.visible=i<n;
}
let look=new T.Vector3(),target=new T.Vector3(),worldTime=0,prevMode='';
// Only allocate the interior on first entry. No river passes behind the cabin.
let roomView,roomModule,roomAngle=0;
function inside(dt){
 if(!roomView){
   roomModule??=import('./cabin.js').then(({cabin})=>{
     const space=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,180);
     roomView={space,camera,model:cabin(space)};
   }).catch(error=>{
     console.warn('Cabin',error);roomModule=null;
     if(course.inside)$('#outside')?.click();
   });
   return;
 }
 const {space,camera,model}=roomView;
 const portrait=cam.aspect<1;
 const angle=[.34,-.53,.04][course.angle||0];
 roomAngle+=(angle-roomAngle)*(reduced?1:1-Math.exp(-dt*6));
 const distance=course.angle===2?7.6:9.3;
 camera.aspect=cam.aspect;
 camera.position.set(distance*sin(roomAngle),course.angle===2?5.4:4.6,distance*cos(roomAngle));
 camera.lookAt(0,1.1,0);
 camera.fov=Math.max(39,360/PI*atan((portrait?.48:.68)/cam.aspect));
 camera.updateProjectionMatrix();
 camera.projectionMatrix.elements[portrait?9:8]=portrait?-Math.min(.42,192/innerHeight):-.31;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
 model.update(course,player,worldTime,true);
 renderer.info.reset();renderer.setRenderTarget(null);renderer.render(space,camera);
}
function draw(dt){
 const p=player,{steer,v}=p;
 const view=mode==='dock'||mode==='shop'||mode==='lobby',still=(mode==='pause'&&phase!=='online')||mode==='pass'||mode==='done';
 const d=view?[510,68,274,187,0][room?.course??save.index]:p.d,x=view?course.center(d):p.x;
 const angle=[.34,-.09,.11,.14,0][room?.course??save.index]+(reduced?0:(mode==='dock'?.157:.065)*sin(worldTime*.245));
 if(still)dt=0;
 else if(!view||!reduced)worldTime+=dt;
 const t=worldTime,portrait=cam.aspect<1,wide=cam.aspect>1.76,shopView=mode==='shop';
 if(phase==='online'){adjustX*=Math.exp(-dt*19);adjustD*=Math.exp(-dt*19)}
 if(mode==='moored'&&course.inside){
   inside(dt);prevMode=mode;return;
 }
 p.ride=ride(p,course,dt,!view);
 if(!view&&course.rapids?.splash)p.ride={...p.ride,slam:max(p.ride.slam,course.rapids.splash),wet:1};
 racer.visible=view||!p.wreck;
 racer.position.set(x,view?.028+(reduced?0:.033*sin(t*4)):.028+p.ride.lift+.42*p.heave,-d);
 if(!view&&phase==='online'){racer.position.x+=adjustX;racer.position.z-=adjustD}
 if(view)racer.rotation.set(.007,shopView&&driverView?2.78+orbit:-angle+2.08+(shopView?orbit:0),reduced?0:.012*sin(t*2),'YXZ');
 else racer.rotation.set(p.pitch+p.ride.pitch+(course.rapids?.pitch||0),p.yaw,p.roll+p.ride.roll,'YXZ');
 racer.userData.tail.rotation.y=(course.precision?p.helm??steer:steer)*(.25+.20*(p.skid||0));
 racer.userData.pose?.(steer,p.roll,p.ride.slam,t,v);
 racer.userData.portrait?.(shopView&&driverView);
 rigAnchor();
 if(mode==='moored'){
   const clock=together.clock(course);
   if(clock!==undefined)weather(course,p,clock);
   if(!reduced){racer.position.y+=.038*sin(t*2.3);racer.rotation.z+=.018*sin(t*1.65)}
   stopover.update(dt);
 }
 if(course.tour)together.update(course,p,dt);
 banks.update(d,t,fx);fleetUpdate(view?t:p.time,d,view);
 markers(p.gate,view||course.tour);
 drawRocks(course,p,t,fx,view);drawFalls(course,p,t,fx,view);drawLoot(course,p,t,fx,view);
 const sample=(phase==='second'?first:phase==='solo'&&!view&&!personal?.legacy?personal:null)?.record[Math.floor(tick/4)];
 copy.visible=!!sample&&!sample.wreck&&!view&&abs(sample.d-p.d)<96;
 if(copy.visible){
   copy.position.set(sample.x,.05,-sample.d);copy.rotation.set(.03,sample.yaw??(-atan(course.slope(sample.d))-.53*sample.steer),sample.roll??.16*sample.steer,'YXZ');
   const opacity=min(.43,Math.hypot(sample.x-p.x,sample.d-p.d)*.125);
   copy.traverse(o=>{if(o.isMesh)o.material.opacity=opacity});
   copy.userData.pose?.(sample.steer,sample.roll||0,0,t,v);
 }
 // Ride the same storm front at the same race time, including replays.
 const squall=course.id==='monsoon'?(reduced?.58:.5-.5*cos((view?t:p.time)*.31)):(course.flood||0);
 if(course.id==='monsoon'){
   scene.fog.density=.023+.012*squall;
   fill.intensity=1.45-.27*squall;
 }
 effects.update(dt,t,p,racer,fx,course,squall);
 if(view){
   const right=portrait?.23:wide?3.12:2.94;
   const track=mode==='dock'&&!reduced?.5-.5*Math.cos(.31*t):0;
   const back=(portrait?max(9.6,5.76/cam.aspect):max(8.85,12.5/cam.aspect))*(1-.055*track);
   const y=portrait?(shopView?3.32:1.74):shopView?2.9:1.5;
   target.set(x-sin(angle)*back-cos(angle)*right,y+.41*track,-d+cos(angle)*back-sin(angle)*right);
   const rise=portrait?(shopView?-min(5,back*(425/innerHeight-.175)):-.61):wide?-.64:.06;
   look.set(x-cos(angle)*right,rise,-d-sin(angle)*right);
   cam.fov=portrait?74:wide?42:48;
   if(shopView&&driverView){
     // Orbit around the seated pilot, not the boat origin. Keep the eyes
     // centred in the visible part of the viewport as the helm rotates.
     const yaw=racer.rotation.y,fx=x+.84*sin(yaw),fz=-d+.84*cos(yaw);
     const dist=portrait?3.12:2.82;
     const adj=portrait?0:Math.min(.96,cam.aspect*.55);
     target.set(fx-adj,1.56,fz+dist);
     look.set(fx-adj,portrait?1.07-Math.min(.84,480/innerHeight):1.06,fz);
     cam.fov=portrait?51:37;
   }
   cam.position.copy(target);
 }else{
   if(camRig(p,course,racer,shot,dt,t,['dock','shop','lobby','done','pass',''].includes(prevMode),save.quality))racer.visible=false;
 }
 if(view){cam.updateProjectionMatrix();cam.lookAt(look)}
 if(room||film?.live){cam.updateMatrixWorld();drawRivals(dt,view,room??film.snapshot)}
 // A slow sheet of light passes behind the monsoon clouds. One shared
 // envelope for the key light, water and sky, including the mirror pass.
 let storm=0;
 if(course.id==='monsoon'){
   if(fx.rich&&!reduced){
     const weatherTime=view?t:p.time,cycle=Math.floor(weatherTime/13),age=weatherTime-cycle*13-4.2-2*sin(cycle*7.83);
     if(age>0&&age<2.5)storm=Math.min(1,age*2.8)*Math.exp(-1.85*Math.max(0,age-.36));
   }
   sun.intensity=1.58-.4*squall+storm*1.26;fill.intensity=1.03-.27*squall+storm*.27;
 }
 prevMode=mode;sound.update(p,mode==='moored'?'pause':mode,course.flood>.45?'monsoon':course.id,t,storm,squall);
 renderer.info.reset();water.render(t,fx,racer,min(1,v/(course.precision?32:25)),p,dt,shot,mode==='run'||mode==='count',fleet,storm,squall);
}

// Shared-clock race. The local simulation hides input latency. Only the server
// can advance a score, declare a finish or accept a rematch.
let room=null,startClock=0,sampled=0,rtt=0,adjustX=0,adjustD=0,reward=0,board='';
const lobby=paddock(language,text=>translate(text,lang));
function onlineInput(){
 if(mode==='pause'&&room?.driveVersion===3)return 6;
 return mode==='run'||mode==='count'?drive():0;
}
const rivals=new Map(),net=client(syncRoom,networkError,onlineInput,lobby.signal);
let waitingInvite;
function cancelInvite(){
 waitingInvite?.abort();
 waitingInvite=null;
}
function leaveRoom(){
 cancelInvite();
 net.leave();room=null;reward=0;board='';adjustX=adjustD=0;
 for(const v of rivals.values()){v.userData.tag.remove();removeBoat(v)}
 rivals.clear();show('#inviteFallback',false);
}
function updateRoomAddress(url){
 // In embedded browsers, the address bar may be read-only. Keep the lobby usable.
 try{history.replaceState(history.state,'',url)}catch{}
}
// A lobby selection is temporary. Only a room snapshot sets the racing course.
let roomChoice=0;
function previewCourse(index){
 roomChoice=(index+4)%4;
 lobby.header(courses[roomChoice],'online');
}
$('#coursePrev').onclick=()=>previewCourse(roomChoice-1);
$('#courseNext').onclick=()=>previewCourse(roomChoice+1);
function openRoom(code='',index=save.index===4?0:save.index){
 $('#lobby').classList.remove('podium');
 $('#lobby').scrollTop=0;
 setMode('lobby');previewCourse(index);show('#joinPanel',true);show('#seats',false);
 write('#roomCourse',t('2–4 pilots · Highest score wins','2–4 tay đua · Điểm cao nhất thắng'));
 const offline=location.protocol==='file:';
 write('#netStatus',offline?'Play at MekongDrift Community to race friends.':save.index===4?'Endless River is solo. Create a Village Sprint race or join a friend.':'');
 setFlexible(false);
 $('#code').value=code;$('#quick').disabled=$('#watch').disabled=$('#join').disabled=$('#create').disabled=offline;
 $('#code').removeAttribute('aria-invalid');
 if(!code&&!offline)$('#create').focus({preventScroll:true});
}
function networkError(msg,fatal){
 if(fatal){
   const code=room?.public?'':room?.code||$('#code').value;
   const flexible=$('#anyCourse').getAttribute('aria-pressed')==='true';
   dock();openRoom(code,roomChoice);setFlexible(flexible);
 }
 write('#netStatus',msg==='Reconnecting…'?lobby.retryHint:msg);write('#notice',msg);
 if(fatal){
   if($('#code').value)$('#join').focus({preventScroll:true});
   $('#netStatus').scrollIntoView({block:'nearest'});
 }
}
write('#anyCourse span',t('Any course','Mọi chặng'));
function setFlexible(any){
 $('#anyCourse').setAttribute('aria-pressed',String(any));
 lobby.searchHint(any);
}
$('#anyCourse').onclick=()=>setFlexible($('#anyCourse').getAttribute('aria-pressed')!=='true');
$('#quick').onclick=()=>{
 cancelInvite();write('#netStatus',t('Finding pilots…','Đang tìm đối thủ…'));
 net.action('match',{course:roomChoice,any:$('#anyCourse').getAttribute('aria-pressed')==='true',build:save.build});
};
$('#cancelSearch').onclick=()=>{
 const flexible=$('#anyCourse').getAttribute('aria-pressed');
 dock();openRoom('',roomChoice);
 setFlexible(flexible==='true');
 $('#quick').focus({preventScroll:true});
};
$('#online').onclick=()=>openRoom();$('#exitRoom').onclick=dock;
$('#create').onclick=()=>{cancelInvite();write('#netStatus','Creating…');net.action('create',{course:roomChoice,build:save.build})};
function joinRace(raw){
 cancelInvite();
 const code=pastedRoom(raw);
 if(!code){
   write('#netStatus','Enter the six characters on the invitation.');
   $('#code').setAttribute('aria-invalid','true');
   $('#code').select();$('#netStatus').scrollIntoView({block:'nearest'});return;
 }
 $('#code').removeAttribute('aria-invalid');
 $('#code').value=code;$('#code').blur();
 write('#netStatus','');
 net.action('join',{code,build:save.build});
}
function editInvitation(){
 cancelInvite();
 $('#code').removeAttribute('aria-invalid');
 write('#netStatus','');
}
$('#code').addEventListener('input',editInvitation);
$('#code').addEventListener('paste',e=>{
 const code=pastedRoom(e.clipboardData?.getData('text')||'');
 if(code){e.preventDefault();editInvitation();$('#code').value=code}
});
$('#joinForm').onsubmit=e=>{e.preventDefault();joinRace($('#code').value)};
function enterInvitation(code){
 openRoom(code);
 if(!code||$('#join').disabled){if(!code)write('#netStatus','Enter the six characters on the invitation.');return}
 // A link can open offline or in a background preview. Wait for the
 // first visible, online visit. Never replay an ambiguous join.
 cancelInvite();
 waitingInvite=new AbortController();
 const options={signal:waitingInvite.signal};
 const join=()=>{
   if(document.hidden)return;
   if(!navigator.onLine){
     write('#netStatus',t('Offline. Waiting for signal…','Mất mạng. Đang chờ kết nối…'));
     return;
   }
   cancelInvite();
   if(mode==='lobby'&&!net.active()&&$('#code').value===code&&!net.resume(code))joinRace(code);
 };
 document.addEventListener('visibilitychange',join,options);
 window.addEventListener('online',join,options);
 join();
}
const mySeat=r=>r.players.find(p=>p.id===r.you);
$('#ready').onclick=()=>net.action('ready',{ready:!mySeat(room).ready});
$('#launch').onclick=()=>net.action('start');$('#rematch').onclick=()=>net.action('rematch');
function shareAction(button,url,text){
 const share=$(button);share.hidden=!navigator.share||!/^https?:/.test(location.protocol);
 share.onclick=async()=>{
   try{await navigator.share({title:'MekongDrift',text,url})}
   catch(e){if(e.name!=='AbortError')$(button==='#sendGhost'?'#share':'#invite').click()}
 };
}
$('#invite').onclick=async()=>{
 const url=invitationURL(location.href,room.code);
 try{await navigator.clipboard.writeText(url);if(room&&url===invitationURL(location.href,room.code))lobby.copied(true)}
 catch{if(!room||url!==invitationURL(location.href,room.code))return;$('#inviteFallback').value=url;show('#inviteFallback',true);$('#inviteFallback').select()}
};
function drawBoard(r,results){
 const mine=mySeat(r),host=r.host===r.you,seats=r.players.filter(q=>!q.left);
 const ordered=results?[...r.players].sort((a,b)=>a.rank-b.rank):seats;
 const ready=seats.length>1&&seats.every(q=>q.ready);
 const searching=r.public&&!results;
 show('#searchRace',searching);
 if(searching){
   const waiting=seats.length<2;
   const seconds=waiting?Math.floor((r.now-r.searchAt)/1000):Math.ceil((r.launchAt-r.now)/1000);
   write('#searchRace span',waiting?(r.flexible?t('Any course','Mọi chặng'):course.name):t('Countdown in','Đếm ngược sau'));
   write('#searchRace time',Number.isFinite(seconds)?Math.max(0,seconds)+' s':'…');
 }
 const key=JSON.stringify([r.phase,r.course,r.round,r.host,r.you,ordered.map(q=>[q.id,q.ready,q.rematch,q.left,q.points])]);
 if(board===key)return;board=key;
 $('#ready').setAttribute('aria-pressed',String(mine.ready));
 $('#launch').classList.toggle('gold',ready);
 $('#ready').classList.toggle('gold',!mine.ready);
 lobby.header(course,r.public?'quick':'private',results?[]:seats);
 show('#cancelSearch',searching&&seats.length===1);
 if(results)write('#roomTitle',mine.dnf?'Time is up':mine.rank===1?'You win!':'Race results');
 write('#roomCourse',hulls[mine.build.hull].name+' / '+engines[mine.build.engine]);
 show('#joinPanel',false);show('#seats',true);show('#invitation',!results&&!r.public);
 if(results||r.public||$('#roomCode').textContent!==r.code||$('#seats').dataset.round!==String(r.round)){
   show('#inviteFallback',false);lobby.copied(false);
 }
 $('#seats').dataset.round=String(r.round);
 $('#roomCode').textContent=r.code;
 shareAction('#sendRoom',invitationURL(location.href,r.code),raceMessage(language,translate(course.name,lang),r.code));
 $('#lobby').classList.toggle('podium',results);
 $('#names').replaceChildren(...ordered.map(q=>{
   const row=lobby.pilot(q,r,results);
   if(results&&q.left)row.querySelector('span').append(' · '+journey.left);
   return row;
 }));
 show('#launch',host&&!results&&!r.public&&ready);$('#launch').disabled=!ready;
 show('#ready',!results&&!r.public);write('#ready',mine.ready?'Unready':'Ready');
 show('#rematch',results);$('#rematch').disabled=mine.rematch;
 write('#roomRule',results?(mine.done?mine.time.toFixed(2)+' s · ':'')+journey.votes(seats,mine,r.public):
   (seats.length<2?t('Send the invite and keep this room open.','Gửi lời mời và giữ phòng này mở.'):
   ready?(host?'Your crew is ready.':'Waiting for the host.'):
   mine.ready?t('Waiting for other pilots…','Đang chờ tay đua khác…'):'Each pilot must tap Ready.'));
 show('#filmNet',false);
 if(results&&mine.done&&mine.turns)offerFilm('#filmNet',invite(r.course,mine.build,mine.turns,replayRules(r.handlingVersion)));
 if(r.public&&!results){
  write('#roomRule',seats.length<2?t('Waiting for another pilot…','Đang chờ đối thủ…'):t('Match found · Starting shortly','Đã tìm thấy đối thủ · Sắp xuất phát'));
 }
}
function syncRoom(r,ping,restored){
 const old=room,me=mySeat(r);room=r;sampled=performance.now();rtt=min(ping,500);
 write('#netStatus','');write('#notice','');
 if(!old){
   $('#lobby').scrollTop=0;
   // Copying the browser address while waiting should invite a friend too.
   if(!r.public)updateRoomAddress(invitationURL(location.href,r.code));
   if(r.driverName){save.pilot7=r.driverName;persist()}netBuild=me.build;boat();choose(r.course,true,replayRules(r.handlingVersion));
 }else if(old.course!==r.course||old.handlingVersion!==r.handlingVersion){
   // Only the public queue can move a waiting pilot. Preserve the saved course.
   choose(r.course,true,replayRules(r.handlingVersion));
 }
 const end=r.phase==='results';
 if(r.phase==='lobby'||end){
   if(mode!=='lobby'){setMode('lobby');phase='solo';reset()}
   if(!end||!me.done)show('#raceGain',false);
   if(end&&old?.phase!=='results'&&me.done){
      const win=collect(save,course,me);
      reward=win.credits+(r.public?seasonal():0);ladderCache.delete(r.course);persist();
      journey.receipt($('#raceGain'),save,course,win,reward);
   }
   drawBoard(r,end);
   if(!old&&!$('#cancelSearch').hidden)$('#cancelSearch').focus({preventScroll:true});
   if(end&&old?.phase!=='results')$('#rematch').focus({preventScroll:true});
   if(!end&&!r.public&&(!old||old.round!==r.round))$('#ready').focus({preventScroll:true});
   return;
 }
 if(phase!=='online'){
   phase='online';reset();board='';adjustX=adjustD=0;setMode('count');
   if(restored)power.reset(me.input);
   for(const v of rivals.values()){v.userData.tag.remove();removeBoat(v)}
   rivals.clear();
 }
 startClock=sampled+(r.startAt-r.now)-rtt*.5;
 if(r.phase==='racing'){
   const next={...me,visited:new Set(me.visited.map(i=>course.traffic[i]))};
   for(let i=0;i<Math.round(min(160,rtt*.5)/1000/step)&&!next.done;i++)simulate(course,next,onlineInput());
   adjustX=T.MathUtils.clamp(player.x+adjustX-next.x,-1.6,1.6);
   adjustD=T.MathUtils.clamp(player.d+adjustD-next.d,-2,2);
   if(next.wreck||next.hits!==player.hits||next.done)adjustX=adjustD=0;
   player=next;acc=0;
   if(mode==='count')setMode('run');else if(mode==='pause')beforePause='run';
 }
 showScore(me);
 const lines=[...r.players].sort((a,b)=>a.rank-b.rank).map(q=>
   q.rank+'  '+(q.id===r.you?'YOU':'P'+(q.id+1)+' ')+'   '+(q.dnf?'DNF':q.points+(q.done?' ✓':'')));
 if(board!==lines.join('|')){
   board=lines.join('|');$('#standings').replaceChildren(...lines.map((text,i)=>{
     const span=document.createElement('span');span.textContent=translate(text,lang);if(me.rank===i+1)span.className='me';return span;
   }));
 }
}
const projection=new T.Vector3();
function drawRivals(dt,view,room){
 if(!room)return;
 const now=performance.now();
 for(const q of room.players){
   if(q.id===room.you)continue;
   let o=rivals.get(q.id);
   if(view||q.left||q.wreck||abs(q.d-player.d)>100){
     if(o){o.visible=false;o.userData.tag.hidden=true}continue;
   }
   if(!o){
     const livery=q.build.livery===netBuild.livery?(q.build.livery+1+(q.id-room.you+4)%4)%5:q.build.livery;
     o=createBoat({...q.build,livery,hull:hulls[q.build.hull].id});
     const materials=new Set();
     o.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.material.depthWrite=false;materials.add(m.material)}});
     o.userData.fadeMaterials=[...materials];
     o.userData.follow=pursuit();
     const label=document.createElement('span');label.className='pilotLabel';
     label.textContent='P'+(q.id+1);$('#racing').append(label);o.userData.tag=label;
     scene.add(o);o.visible=false;rivals.set(q.id,o);
   }
   const {x,d,pitch,yaw,roll,steer,heave}=o.userData.follow(q,course,now,sampled,rtt);
   const alpha=min(.92,Math.hypot(d-player.d,x-player.x)*.29);
   o.position.set(x,heave+.03,-d);
   o.visible=alpha>.05;o.rotation.set(pitch,yaw,roll,'YXZ');
   if(o.visible){
     o.userData.pose?.(steer,roll,0,worldTime,q.v);
     if(alpha!==o.userData.opacity){
       o.userData.opacity=alpha;
       for(const mat of o.userData.fadeMaterials)mat.opacity=alpha;
     }
   }
   projection.copy(o.position);projection.y+=2.23;projection.project(cam);
   const tag=o.userData.tag;
   const hide=alpha<.5||projection.z>1||projection.z<0||abs(projection.x)>.87||projection.y<-.47||projection.y>.44;
   if(tag.hidden!==hide)tag.hidden=hide;
   if(!tag.hidden)tag.style.transform='translate('+Math.round((projection.x+1)*innerWidth/2-14)+'px,'+Math.round((1-projection.y)*innerHeight/2-22)+'px)';
 }
}
let last,frames=0,since=0;
let film=null,filmId=0;
function offerFilm(id,frag){
 show(id,!!frag);
 $(id).onclick=()=>playFilm(frag);
}
const angles=[t('Auto','Tự động'),t('Chase','Bám đuôi'),t('Cockpit','Buồng lái'),t('Cinema','Điện ảnh'),t('High','Trên cao'),t('Waterline','Sát mặt nước')];
function angleText(){write('#angle','◉ '+angles[angle+1])}
$('#angle').onclick=()=>{angle=angle===4?-1:angle+1;angleText();shot=angle<0?0:angle;dirty=true};
$('#follow').onclick=()=>{
 const pilots=film.snapshot.players.filter(p=>!p.left&&!p.done);
 const next=pilots[(pilots.findIndex(p=>p.id===film.pilot)+1)%pilots.length];
 if(next)focusPilot=next.id;
};
function broadcast(label){
 angleText();show('#follow',!!film.live);
 write('#follow',t('Switch pilot','Đổi tay đua'));
 setMode('run');
 for(const id of ['#hud','#racing','#camera','#pause'])show(id,false);
 show('#broadcast',true);write('#onAir',label);write('#filmScore','');
 for(const id of ['#clip','#copyFilm','#filmRate','#filmPause'])show(id,!film.live);
 show('#raceFilm',false);
 show('#highlight',!film.live);
 write('#highlight',t('Highlights','Điểm nhấn'));
 $('#filmProgress').value=0;
 $('#filmProgress').setAttribute('aria-label',t('Course progress','Tiến độ đường đua'));
 $('#stopFilm').setAttribute('aria-label',t('Back to dock','Về bến'));
 $('#filmRate').setAttribute('aria-label',t('Replay speed','Tốc độ phát'));
 write('#filmPause',t('Pause','Tạm dừng'));
 $('#clip').disabled=false;
}
$('#stopFilm').onclick=dock;
function toggleFilm(){
 if(!film||film.live)return;
 if(film.end){playFilm(film.frag);return}
 film.paused=!film.paused;
 write('#filmPause',film.paused?t('Resume','Tiếp tục'):t('Pause','Tạm dừng'));
 if(film.paused){clips.stop();sound.silence()}
 else sound.wake();
 $('#clip').disabled=film.paused&&!clips.holding();
}
$('#filmPause').onclick=toggleFilm;
// Rebuild the exact steering stream. Prefer clean exits and close passes.
// Skip only the lead-in, leaving three seconds to read the approach.
$('#highlight').onclick=()=>{
 if(!film||film.live||clips.holding())return;
 const run=challenge(film.frag);if(!run)return;
 const track=makeCourse(run.index,undefined,run.legacy),demo=pilot(track,run.build);
 let best=-1,at=0,n=0;
 for(const part of run.turns)for(let j=0;j<part.n;j++){
  const {drifts,exits,closePasses,passed,hits}=demo;
  simulate(track,demo,part.input);n++;
  const value=demo.exits>exits?6:demo.drifts>drifts?5:demo.closePasses>closePasses?4:demo.passed>passed?3:demo.hits>hits?2:0;
  if(value&&value>=best&&n>360&&n<run.record.length*4-125){best=value;at=n}
 }
 const skip=Math.max(0,(at||n)-360);
 playFilm(film.frag);
 for(let j=0;j<skip;j++){
   const part=film.turns[film.at];simulate(course,player,part.input);
   if(!--part.n)film.at++;
 }
 // Only retime highlight playback. Leave live clocks and recorded inputs intact.
 if(at&&!reduced&&save.quality===2)film.peak=at*step;
 prevMode='dock';angle=2;angleText();
};
$('#raceFilm').onclick=()=>{
 if(!film?.end)return;
 const rival=challenge(film.frag);
 if(!rival)return;
 dock();guest=rival;boat();choose(guest.index,true);start();
};
$('#filmRate').onclick=()=>{if(film&&!film.live){film.peak=0;film.rate=film.rate===1?.5:film.rate===.5?2:1;write('#filmRate',film.rate+'×')}};
function playFilm(frag){
 const data=challenge(frag);if(!data)return;
 dock();netBuild=data.build;boat();choose(data.index,true,data.legacy);phase='film';
 film={frag,turns:data.turns,at:0,rate:1};write('#filmRate','1×');
 broadcast(t('Replay','Xem lại')+' / '+translate(course.name,lang));
 const url=location.href.split('#')[0]+frag.replace('#duel=','#film=');
 history.replaceState(null,'',url);
 write('#copyFilm',t('Share','Chia sẻ'));
 $('#copyFilm').onclick=async()=>{
  try{if(navigator.share)await navigator.share({title:'MekongDrift',url});
  else{await navigator.clipboard.writeText(url);write('#copyFilm',t('Copied','Đã chép'))}}
  catch(e){if(e.name!=='AbortError')prompt(t('Copy link','Sao chép liên kết'),url)}
 };
}
$('#watch').onclick=()=>{
 cancelInvite();
 const flexible=$('#anyCourse').getAttribute('aria-pressed')==='true';
 const id=++filmId;let code,checkedStart=false,empty=false;
 $('#courseStrip').inert=true;
 show('#joinPanel',false);write('#netStatus',t('Finding a live race…','Đang tìm trận…'));
 async function follow(){
  if(id!==filmId)return;
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4000);
  try{
   const res=await fetch('/mekongdrift/rooms',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({op:'watch',code,focus:focusPilot})});
   const r=await res.json();if(id!==filmId)return;
   // Client countdown can end just before the first racing snapshot.
   if(!code&&!checkedStart&&res.status===404){checkedStart=true;setTimeout(follow,650);return}
   if(!r.watch){empty=res.status===404;throw Error()}
   const q=mySeat(r);
   if(!code||film.pilot!==q.id){
    if(code){leaveRoom();prevMode='dock'}
    netBuild=q.build;boat();if(!code)choose(r.course,true,replayRules(r.handlingVersion));
    film={live:true,pilot:q.id};phase='film';code=r.code;
    broadcast(t('LIVE · Pilot ','TRỰC TIẾP · Tay đua ')+(q.id+1));
   }
   show('#follow',r.players.filter(p=>!p.left&&!p.done).length>1);
   film.snapshot=r;sampled=performance.now();rtt=0;
   write('#onAir',t('LIVE','TRỰC TIẾP')+' · '+translate(course.name,lang)+' · P'+(q.id+1)+' · '+t('Place ','Hạng ')+q.rank+'/'+r.players.length);
   player={...q,visited:new Set(q.visited.map(n=>course.traffic[n]))};acc=0;film.age=0;
   setTimeout(follow,document.hidden?2000:350);
  }catch{
   if(id!==filmId)return;
   dock();openRoom('',roomChoice);setFlexible(flexible);
   write('#netStatus',code?t('Live feed ended','Đã kết thúc phát trực tiếp'):empty?t('No public race available. Start one!','Chưa có trận công khai. Hãy tạo trận!'):'Could not reach the room. Check your connection.');
   $(empty?'#quick':'#watch').focus({preventScroll:true});
  }finally{clearTimeout(timer)}
 }
 follow();
};
function playFrame(dt){
 if(film.end||film.paused)return;
 shot=angle>=0?angle:reduced?0:[2,4,3,0][Math.floor(player.time/5)%4];
 let rate=film.rate||1;
 if(film.peak&&!film.live){
   const offset=player.time-film.peak;
   const ease=T.MathUtils.smoothstep;
   rate=1-.54*ease(offset,-.8,-.12)+.88*ease(offset,.08,.34)-.34*ease(offset,.42,1.02);
   write('#filmRate',rate.toFixed(1)+'×');
   if(offset>=1.02){film.peak=0;write('#filmRate','1×')}
 }
 acc+=dt*rate;
 while(acc>=step&&!player.done){
  const part=film.turns?.[film.at];
  if(film.live){if((film.age+=step)>.5)break}
  else if(!part)break;
  simulate(course,player,film.live?player.input:part.input);
  if(part&&!--part.n)film.at++;
  acc-=step;
 }
 write('#filmScore',player.points.toLocaleString()+t(' pts',' điểm')+'   ·   '+player.time.toFixed(1)+'s');
 $('#filmProgress').value=min(1,player.d/course.length);
 if(!film.live&&(player.done||!film.turns[film.at])){
   film.end=true; sound.silence();clips.stop();
   write('#onAir',translate(course.name,lang)+t(' · Finish',' · Về đích'));
   write('#filmPause',t('Replay','Xem lại'));
   write('#raceFilm',t('Race ghost','Đua với bóng'));
   show('#raceFilm',true);show('#filmRate',false);show('#clip',clips.holding());
 }
}
let lastHud=-Infinity;
function frame(now){
 if(opening?.draw(now)){last=now;requestAnimationFrame(frame);return}
 const dt=min(.1,max(0,(now-(last??now))/1000));last=now;
 if(phase==='online'&&mode==='count')count=(startClock-performance.now())/1000;
 if(mode==='count'){if(phase!=='online')count-=dt;if(count<=0)setMode('run')}
 if(film)$('#highlight').hidden=!!film.live||clips.holding();
 if(film?.paused||film?.end){
   if(dirty){dirty=false;draw(0);sound.silence()}
   frames=since=0;requestAnimationFrame(frame);return;
 }
 if(film)playFrame(dt);else if(mode==='run'&&hauling){
   // No movement, acceleration or fuel use until the rope is clear.
   lineOut=max(0,lineOut-dt/.48);
   if(!lineOut){hauling=false;clearInputs()}
 }else if(mode==='run'){
   acc+=dt;const input=lineOut?9:drive();
   while(acc>=step&&!player.done){
     if(phase==='lesson'){
       if(!lessonStep(input)){acc=0;break}
       acc-=step;continue;
     }
     if(phase==='solo'&&course.id!=='endless')logTurn(turns,input);
     const before=player.d;
     simulate(course,player,input);
     if(course.slalom)raceStep(course,player);
     else if(course.rapids)updateRapids(course,player);
     else if(cruising(course)){
       burnFuel(course,player,player.d-before);
       weather(course,player,together.clock(course));rescueStep(course,player);
     }
     acc-=step;tick++;
     if(phase==='first'&&tick%4===0)record.push({x:player.x,d:player.d,steer:player.steer,yaw:player.yaw,roll:player.roll,wreck:player.wreck});
   }
   if(lineOut&&!player.done){
     lineOut=min(1,lineOut+dt/.6);
     if(player.wreck){lineOut=0;crewAtPier=false}
     else if(lineOut===1&&player.v===0)secure();
   }
   if(player.done&&phase!=='online'&&phase!=='lesson')finish();
 }
 // Keep input, physics, passport triggers and rendering at full cadence.
 if(!film&&course.tour&&(mode==='count'||mode==='run'))atlas.visit(course,player);
 if(!film&&(mode==='count'||mode==='run')&&
    (mode==='count'||now-lastHud>=32||lineOut)){
   lastHud=now;hud();
 }
 // The still frame stays on screen beneath the menu. Never throttle an
 // active room, even while a player has the leave dialog open.
 const still=mode==='pass'||mode==='done'||(mode==='pause'&&phase!=='online');
 if(still&&!dirty){adapt(0,0,false);since=frames=0;requestAnimationFrame(frame);return}
 dirty=false;draw(dt);if(film&&!film.live)clips.draw(player,translate(course.name,lang));
 if(!since)since=now;
 else frames++;
 if(now-since>=950){
   const fps=1000*frames/(now-since);
   const sample=adapt(fps,renderer.getPixelRatio(),mode==='run'&&!document.hidden&&now-since<1500,touchScreen&&save.quality===1);
   frames=0;since=now;
   if(sample){
     fx.economy=sample.mirrors;
     fx.conserve=sample.conserve===true;
     if(sample.cap!==undefined&&sample.cap!==cap){cap=sample.cap;resize()}
   }
 }
 requestAnimationFrame(frame);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()});
function courseLink(){
 const index=courses.findIndex(c=>location.hash==='#course='+c.id);
 if(index<0)return false;
 history.replaceState(null,'',location.pathname+location.search);
 save.index=index;return true;
}
// Some messaging apps return to a bare game URL. Only a handoff in
// this tab can restore a room without a code. Respect other deep links.
const initialRoom=readInvitation(location.href) ??
 (!location.hash&&!location.search ? pendingRoom() : null);
const enteringCourse=courseLink();
apply();boat();
window.addEventListener('hashchange',()=>{
 // Following a second game link in an open tab does not reload the page.
 if(mode==='dock'&&!document.querySelector('dialog[open]')&&/^#(river=|village=|lesson$|race$|watch$)/.test(location.hash)){
   settings(false);arrive(atlas);return;
 }
 if(mode==='dock'&&courseLink()){duel=false;choose(save.index);localize(tracks,lang);return}
 if(/^#(room|duel|film)=/.test(location.hash)||guest||film)location.reload();
});
if(location.hash.startsWith('#film=')&&challenge(location.hash.replace('#film=','#duel='))){
 choose(save.index);playFilm(location.hash.replace('#film=','#duel='));
}else if(guest){
 first=guest;choose(guest.index,true);
 dialog('pass','King of the Mekong','Beat the ghost',course.name+' · '+guest.points+' points to beat.\nRace with the same boat and conditions. Your own garage stays unchanged.','Start race');
}else{
 choose(save.index);
 setMode('dock');
 if(initialRoom!==null)enterInvitation(initialRoom);
}
localize(document,lang);$('#loading').hidden=true;requestAnimationFrame(frame);
if(initialRoom===null)arrive(atlas);
opening=intro({enteringCourse,language,atlas,save,reduced:()=>reduced});
