import {riverArt} from './intro-art.js';
import {themes} from './themes.js';
import {rivers} from './vietnam.js';

const copy={
 en:['Race','Online','Free roam','Garage','Vietnam','Cambodia','Laos','Thailand','Music','Main menu'],
 vi:['Đua','Trực tuyến','Du ngoạn','Xưởng','Việt Nam','Campuchia','Lào','Thái Lan','Nhạc','Menu chính'],
 km:['ប្រណាំង','អនឡាញ','ដើរលេង','រោងទូក','វៀតណាម','កម្ពុជា','ឡាវ','ថៃ','តន្ត្រី','ម៉ឺនុយ'],
 lo:['ແຂ່ງເຮືອ','ອອນລາຍ','ສຳຫຼວດ','ອູ່ເຮືອ','ຫວຽດນາມ','ກຳປູເຈຍ','ລາວ','ໄທ','ດົນຕີ','ເມນູ'],
 th:['แข่งเรือ','ออนไลน์','สำรวจ','โรงเรือ','เวียดนาม','กัมพูชา','ลาว','ไทย','เพลง','เมนูหลัก']
};
const paths={
 race:'M2 22 7 3c6-5 9 4 16 0l-3 11c-7 4-10-5-16 0',
 map:'m2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3ZM8 2v17M16 5v17',
 trophy:'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-5 1h10',
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13ZM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 mute:'M4 9h4l5-5v16l-5-5H4zM17 10l5 5m0-5-5 5'
};
const icon=id=>id==='race'?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 22 7 3"/><path stroke="none" fill="currentColor" d="M7 3h5l-1 4H6zm9 0h5l-1 4h-5zm-5 4h4l-1 4h-4zm8 0h4l-1 4h-4zM5 11h5l-1 4H4zm9 0h4l-1 4h-4z"/></svg>':'<svg aria-hidden="true" viewBox="0 0 24 24">'+(paths[id]?'<path d="'+paths[id]+'"/>':'<use href="#'+id+'"/>')+'</svg>';
export function intro({enteringCourse,language,atlas,save,reduced}){
 const $=s=>document.querySelector(s),labels=copy[language]||copy.en;
 const root=document.createElement('section');
 root.id='opening';root.hidden=true;root.dataset.noTranslate='';
 const regions=Object.keys(themes);
 root.innerHTML=`<canvas aria-hidden="true"></canvas>
 <div class="opening-tools">
 <button data-tool="rank">${icon('trophy')}</button><button id="introMusic" aria-label="${labels[8]}"></button>
 <button data-tool="fx">${icon('sliders')}</button><button data-tool="lang">${language.toUpperCase()}</button></div>
 <div class="opening-choices"><img alt="MekongDrift" src="/engine/river-logo.svg">
 ${['race','world','map','tool'].map((id,i)=>`<button id="intro-${id}">${icon(id)}${labels[i]}${i?'':icon('arrow')}</button>`).join('')}</div>
 <div class="opening-place">${icon('pin')}<span aria-live="polite"></span></div>
 <div class="opening-route">${regions.map((id,i)=>`<button data-region="${id}"><i aria-hidden="true">${['🇻🇳','🇰🇭','🇱🇦','🇹🇭'][i]}</i>${labels[i+4]}</button>`).join('')}</div>`;
 document.body.append(root);
 let art;
 function scene(){return art??=riverArt(root.querySelector('canvas'))}
 const back=document.createElement('button');
 back.id='introBack';back.dataset.noTranslate='';
 back.innerHTML=icon('chev')+labels[9];$('#brand').after(back);
 let region=rivers.find(r=>r.id===save.river)?.country||'vn',song,origin,playing=false;
 const music=$('#introMusic');
 function musicState(on){
   music.innerHTML=icon(on?'speaker':'mute');
   music.setAttribute('aria-pressed',on);
 }
 function sync(){
   const audible=playing&&!root.hidden&&!document.hidden;
   if(!audible){song?.pause();musicState(false);return}
   if(song?.dataset.region!==region){
     song?.pause();song=new Audio('/media/'+region+'.mp3');
     song.loop=true;song.volume=.33;song.dataset.region=region;
   }
   const current=song;
   musicState(true);
   song.play().catch(()=>{if(current===song&&current.paused&&playing&&!root.hidden&&!document.hidden){musicState(false);playing=false}});
 }
 music.onclick=()=>{
   playing=!playing;
   try{localStorage.setItem('river.music',playing?'on':'off')}catch{}
   sync();
 };
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>song?.pause());
 window.addEventListener('pageshow',sync);
 function select(id){
   region=id;scene().visit(id);
   $('.opening-place span').textContent=themes[id].title;
   root.querySelectorAll('[data-region]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.region===id));
   sync();
 }
 for(const b of root.querySelectorAll('[data-region]'))b.onclick=()=>{
   try{playing=localStorage.getItem('river.music')!=='off'}catch{}
   select(b.dataset.region);
 };
 function show(focus){
   root.hidden=false;document.body.classList.add('in-opening');
   select(region);origin=null;
   if(focus)focus.focus();
 }
 function hide(){
   root.hidden=true;document.body.classList.remove('in-opening');sync();
 }
 for(const b of root.querySelectorAll('[data-tool]')){
   const target=$('#'+b.dataset.tool);
   b.setAttribute('aria-label',target.getAttribute('aria-label')||target.title||target.innerText);
   b.onclick=()=>{target.click();if(b.dataset.tool==='fx')root.inert=true};
 }
 new MutationObserver(()=>{
   if(!$('#settings').hidden||!root.inert)return;
   root.inert=false;
   if(!root.hidden)root.querySelector('[data-tool=fx]').focus({preventScroll:true});
 })
   .observe($('#settings'),{attributes:true,attributeFilter:['hidden']});
 const race=$('#intro-race');
 back.onclick=()=>show(race);
 race.onclick=()=>{hide();$('#go').focus()};
 for(const [id,action] of [['world','online'],['tool','garage']]){
   const b=$('#intro-'+id);
   b.onclick=()=>{hide();origin=b;$('#'+action).click()};
 }
 $('#intro-map').onclick=()=>{
   const saved=rivers.find(r=>r.id===save.river);
   const route=saved&&(saved.country||'vn')===region?saved:rivers.find(r=>(r.country||'vn')===region);
   atlas.open(route.id);
 };
 const initial=!enteringCourse&&!location.hash&&!location.search&&document.body.dataset.mode==='dock';
 if(initial)show();
 window.addEventListener('hashchange',()=>{if(location.hash)hide()});
 return {
   draw(now){
     if(root.hidden)return false;
     if(!document.hidden)art.draw(now,reduced());
     return true;
   },
   mode(s){
     if(s!=='dock'){
       hide();
       if(s!=='shop'&&s!=='lobby')origin=null;
     }
     else if(origin)show(origin);
   },
   key(e){
     if(!root.hidden){
       if(e.code==='Enter'&&!root.contains(e.target))race.click();
       return true;
     }
     if(e.code==='Escape'&&document.body.dataset.mode==='dock'){show(race);return true}
     return false;
   }
 };
}
