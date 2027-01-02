import {hulls,engines,raceSpeed} from './course.js';

const paint=['#f24f29','#11bd9c','#ffb108','#477ae1','#c554b2'];
const kits=['#ff7c24','#48d7ab','#eb4152'];
const cost=[0,150,300];

export function garage(save,lang,onBuild,onDriver){
 const t=(en,vi)=>lang==='vi'?vi:en;
 const root=document.querySelector('#custom'),credits=document.querySelector('#credits');
 const nav=document.createElement('nav');
 nav.id='garageTabs';
 nav.setAttribute('aria-label',t('Customize','Tùy chỉnh'));
 root.before(nav);
 let section=0;
 const paintTab={en:'Paint',vi:'Màu sơn',km:'ពណ៌',lo:'ສີ',th:'สี'}[document.documentElement.lang]||'Paint';
 const spec=save.build;
 const tabs=[t('Boat','Thuyền'),paintTab,t('Pilot','Tay lái')].map((label,i)=>{
   const b=document.createElement('button');
   b.id=['boatTab','paintTab','pilotTab'][i];
   b.type='button';
   b.setAttribute('aria-controls','custom');
   if(i===1)b.textContent=label;else b.innerHTML='<svg aria-hidden="true"><use href="#'+(i?'person':'tool')+'"/></svg>'+label;
   b.onclick=()=>select(i);
   nav.append(b);return b;
 });
 function select(index){
   section=index;
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===section));
   onDriver(section===2);render();root.scrollTop=0;
 }
 function render(){
   credits.textContent=save.credits+t(' credits',' xu');
   root.replaceChildren();
   function row(name,key,items,caption=''){
     const title=document.createElement('b'),options=document.createElement('div'),hint=document.createElement('span');
     title.textContent=name;title.id=key+'Title';
     options.className='row';options.id=key==='livery'?'paint':key+'Options';
     options.setAttribute('role','group');options.setAttribute('aria-labelledby',title.id);
     hint.id=key+'Hint';hint.textContent=caption;
     if(key==='engine')hint.setAttribute('role','status');
     title.append(hint);root.append(title,options);
     items.forEach((label,j)=>{
       const b=document.createElement('button');
       b.type='button';b.setAttribute('aria-pressed',spec[key]===j);
       if(key==='livery'){
         b.setAttribute('aria-label',label);b.style.setProperty('--paint',paint[j]);
       }else{
         b.textContent=label;
         if(key==='driver')b.style.setProperty('--kit',kits[j]);
         if(key==='engine'&&j>save.engine){
           const tag=document.createElement('span');tag.textContent=cost[j];b.append(tag);
           b.setAttribute('aria-label',label+' · '+cost[j]+t(' credits',' xu'));
         }
       }
       b.onclick=()=>{
         if(spec[key]===j){
           hint.classList.remove('locked');
           hint.textContent=caption;
           return;
         }
         if(key==='engine'&&j>save.engine){
           if(j>save.engine+1||save.credits<cost[j]){
             hint.textContent=j>save.engine+1?t('Upgrade to Tuned first.','Nâng lên máy độ trước.'):t('Earn '+(cost[j]-save.credits)+' more credits.','Cần thêm '+(cost[j]-save.credits)+' xu.');
             hint.classList.add('locked');return;
           }
           save.credits-=cost[j];save.engine=j;
         }
         spec[key]=j;onBuild();render();
         document.getElementById(options.id).children[j].focus({preventScroll:true});
       };
       options.append(b);
     });
   }
   if(section===0){
     row(t('Hull','Thân thuyền'),'hull',hulls.map(h=>h.name),t(hulls[spec.hull].desc,['Cân bằng','Drift dài','Bám nước'][spec.hull]));
     row(t('Engine','Động cơ'),'engine',t(engines,['Nguyên bản','Máy độ','Máy đua']),Math.round(raceSpeed(spec.engine)*3.6)+' km/h');
   }else if(section===1){
     const names=t(['Coral','Jade','Saffron','Cobalt','Orchid'],['San hô','Ngọc','Vàng','Xanh lam','Tím']);
     row(t('Paint','Màu sơn'),'livery',names,names[spec.livery]);
     row(t('Trim','Viền'),'trim',t(['Classic','Gold','Carbon'],['Cổ điển','Vàng kim','Carbon']),t('Drag to spin','Kéo để xoay'));
   }else{
     row(t('Pilot','Tay lái'),'driver',['Minh','Lan','Hải'],t('Drag to spin','Kéo để xoay'));
     row(t('Helmet','Mũ bảo hiểm'),'helmet',['Sprint','Rally','Jet'],t(['Full visor','Sun peak','Goggles'],['Kính kín','Có vành','Kính đua'])[spec.helmet]);
   }
 }
 return ()=>select(0);
}
