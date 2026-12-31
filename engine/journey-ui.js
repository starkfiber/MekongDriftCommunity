// Menus consume the completed race and the receipt from collect(). No writes to the save.
import {circuit, earned, rank} from './journey.js';

const labels={
 en:['Goals','Circuit','Online','Time','Gates','Drifts','Hits','Wrecks','Lost','Bonus','Levels','Included','Vote sent','Left','Stars','Rematch','Public finishes','Season'],
 vi:['Mục tiêu','Chặng','Online','Thời gian','Cổng','Drift','Va chạm','Vỡ thuyền','Bị trừ','Thưởng','Cấp','Đã gồm','Đã chọn','Đã rời','Sao','Đua lại','Về đích công khai','Mùa'],
 km:['គោលដៅ','ផ្លូវ','អនឡាញ','ពេល','ច្រក','អូសទូក','ប៉ះ','ខូច','បាត់បង់','បន្ថែម','កម្រិត','រួមទាំង','បានបោះឆ្នោត','បានចេញ','ផ្កាយ','ប្រណាំងម្ដងទៀត','បញ្ចប់ការប្រណាំងសាធារណៈ','រដូវ'],
 lo:['ເປົ້າໝາຍ','ສະໜາມ','ອອນລາຍ','ເວລາ','ປະຕູ','ດຣິຟ','ຊົນ','ເຮືອພັງ','ເສຍ','ໂບນັດ','ລະດັບ','ລວມ','ໂຫວດແລ້ວ','ອອກແລ້ວ','ດາວ','ແຂ່ງໃໝ່','ຈົບການແຂ່ງສາທາລະນະ','ລະດູ'],
 th:['เป้าหมาย','สนาม','ออนไลน์','เวลา','ประตู','ดริฟต์','ชน','เรือพัง','เสีย','โบนัส','ระดับ','รวมแล้ว','โหวตแล้ว','ออกแล้ว','ดาว','แข่งอีกครั้ง','จบการแข่งสาธารณะ','ฤดูกาล']
};
const el=id=>document.getElementById(id);
function node(tag,text,cls){
 const item=document.createElement(tag);
 if(text!=null)item.textContent=text;
 if(cls)item.className=cls;
 return item;
}
function cover(id,course){
 const card=document.querySelector('#routes [data-scene="'+course.id+'"]');
 el(id).style.setProperty('--course-art',getComputedStyle(card).getPropertyValue('--still'));
}
export function journeyView(language,t){
 const [goals,courses,online,time,gates,drifts,hits,wrecks,lost,bonus,levels,included,sent,left,stars,rematch,finishes,season]=labels[language]||labels.en;
 function medals(bits){
   const group=node('span',null,'medals');
   group.dataset.noTranslate='';
   group.setAttribute('role','img');
   group.setAttribute('aria-label',stars+' '+[1,2,4].filter(bit=>bits&bit).length+'/3');
   for(const bit of [1,2,4])group.append(node('i','★',bits&bit?'won':''));
   return group;
 }
 const jumps=['showGoals','showCircuit','showBoards'].map(el);
 const pages=el('logPages');
 let jump=null;
 jumps.forEach((button,i)=>{
   button.textContent=[goals,courses,online][i];
   button.onclick=()=>{
     const section=el(button.getAttribute('aria-controls'));
     pages.scrollTop+=section.getBoundingClientRect().top-pages.getBoundingClientRect().top-8;
     // Short sections can share the same final scroll position.
     jump={index:i,at:pages.scrollTop};
     trackPage();
     section.focus({preventScroll:true});
   };
 });
 function trackPage(){
   if(jump&&Math.abs(pages.scrollTop-jump.at)>1)jump=null;
   const start=pages.getBoundingClientRect().top+18;
   const last=pages.scrollHeight-pages.scrollTop-pages.clientHeight<2;
   let index=0;
   if(el('circuit').getBoundingClientRect().top<=start)index=1;
   if(el('onlineGoals').getBoundingClientRect().top<=start||(last&&pages.scrollTop>4))index=2;
   if(jump)index=jump.index;
   jumps.forEach((button,i)=>button.setAttribute('aria-current',i===index?'location':'false'));
 }
 pages.onscroll=trackPage;
 function book(course,save,n,month,alias){
   cover('logbook',course);
   el('progressXP').value=(save.xp||0)%500;
   const title=node('div',season+' '+month+'  ·  '+finishes+' '+n);
   const track=node('div',null,'milestones');
   for(const [count,prize] of [[1,50],[3,150],[7,350]]){
     const stamp=node('div',null,n>=count?'claimed':'');
     stamp.append(node('b',(n>=count?'✓ ':'')+Math.min(n,count)+'/'+count),
       node('span','+'+prize+' '+t('credits','xu')));
     track.append(stamp);
   }
   el('season').replaceChildren(title,track,node('span',alias));
   jump=null;
   pages.scrollTop=0;
   trackPage();
 }
 function splits(p,course){
   cover('dialog',course);
   el('dialog').classList.add('finishPanel');
   const endless=course.id==='endless';
   const rows=[[endless?levels:time,endless?p.clears:p.time.toFixed(2)+' s'],
     [gates,endless?p.passed:p.passed+'/'+course.n],[drifts,p.drifts],
     [bonus,'+'+p.bonus],[hits,p.hits],[wrecks,p.wrecks],[lost,p.penalties?'−'+p.penalties:0]];
   el('splitTimes').replaceChildren(...rows.map(([name,value])=>{
     const cell=node('div');
     cell.append(node('span',name),node('b',value));
     return cell;
   }));
   el('splitTimes').hidden=false;
 }
 function receipt(panel,save,course,win,total){
   const tour=t('River circuit','Vòng đua sông')+' '+circuit(save).count+'/4';
   const rewards=node('div',null,'payout');
   rewards.append(node('strong','+'+total+' '+t('credits','xu')),node('strong','+'+win.gain+' XP'));
   if(win.stars)rewards.append(node('strong','+'+win.stars+' ★'));
   const status=node('div',null,'level');
   const meter=node('progress');
   meter.max=500;meter.value=save.xp%500;
   meter.setAttribute('aria-label',t('Rank','Hạng'));
   status.append(node('b',(win.rankUp?'↑ ':'')+t('Rank','Hạng')+' '+rank(save.xp)),meter,node('span',meter.value+'/500 XP'));
   const stamps=node('div',null,'stamps');
   stamps.append(node('span',tour),medals(earned(save,course)));
   if(win.record)stamps.prepend(node('b',t('Personal best','Kỷ lục cá nhân')));
   panel.replaceChildren(rewards,status,stamps);
   const extras=[];
   if(win.tourBonus)extras.push(courses+' +'+win.tourBonus);
   if(total>win.credits)extras.push(season+' +'+(total-win.credits));
   if(extras.length)panel.append(node('div',included+' · '+extras.join(' · '),'extras'));
   panel.hidden=false;
 }
 function votes(seats,mine,isPublic){
   const tally=seats.filter(p=>p.rematch).length+'/'+seats.length;
   el('rematch').textContent=(mine.rematch?sent:rematch)+'  '+tally;
   if(seats.length===1)return isPublic?online+' · '+rematch:rematch+' · '+t('Send the invite and keep this room open.','Gửi lời mời và giữ phòng này mở.');
   const next=isPublic?['All votes start the countdown.','Đủ phiếu sẽ bắt đầu đếm ngược.','ពេលគ្រប់គ្នាយល់ព្រម ការរាប់ថយក្រោយនឹងចាប់ផ្ដើម។','ໂຫວດຄົບແລ້ວເລີ່ມນັບຖອຍຫຼັງ.','เริ่มนับถอยหลังเมื่อโหวตครบ']:
     ['Everyone votes, then taps Ready.','Tất cả chọn đua lại rồi nhấn Sẵn sàng.','គ្រប់គ្នាបោះឆ្នោត រួចចុចត្រៀមខ្លួន។','ທຸກຄົນໂຫວດແລ້ວກົດພ້ອມ.','ทุกคนโหวตแล้วกดพร้อม'];
   return next[['en','vi','km','lo','th'].indexOf(language)]||next[0];
 }
 return {book,splits,receipt,medals,votes,left};
}
