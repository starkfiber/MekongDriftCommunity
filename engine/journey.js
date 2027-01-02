// One save per browser. Marks are awarded once, independently, on a finish.
const tasks=[
 [['passed',10,'Pass 10 gates'],['best',4,'Chain 4 gates'],['exits',3,'Land 3 clean exits']],
 [['passed',12,'Pass 12 gates'],['closePasses',2,'Skim past 2 boats'],['exits',4,'Land 4 clean exits']],
 [['passed',14,'Pass 14 gates'],['drifts',5,'Drift 5 gates'],['best',5,'Chain 5 gates']],
 [['passed',16,'Pass 16 gates'],['exits',4,'Land 4 clean exits'],['clean',1,'Finish without a hit']],
 [['clears',1,'Beat a level'],['d',1500,'Ride 1,500 m'],['clears',5,'Beat 5 levels']]
];
export const rank=xp=>1+Math.floor(xp/500);
// One local tour card. Four regular race finishes, in any order.
// Older saves have best scores only for completed courses.
const routes=['village','market','monsoon','night'];
export function circuit(save){
 const mask=save.circuit?.mask??routes.reduce((bits,id,i)=>bits|(Object.hasOwn(save.best,id)?1<<i:0),0);
 const first=routes.findIndex((_,i)=>!(mask&1<<i));
 return {mask,first,count:routes.filter((_,i)=>mask&1<<i).length};
}
export const goals=c=>tasks[coursesIndex(c)];
const coursesIndex=c=>['village','market','monsoon','night','endless'].indexOf(c.id);
export const earned=(save,c)=>save.marks?.[c.id]||0;
export const achieved=(goal,p)=>(goal[0]==='clean'?+(p.done&&!p.hits):p[goal[0]]||0)>=goal[1];
export function nextMission(save,c,p){
 const all=goals(c),bits=earned(save,c);
 const target=all.find((g,i)=>!(bits&(1<<i))&&!(p&&achieved(g,p)));
 if(!target)return bits===7?'All stars won':'Finish to claim stars';
 const [k,n,name]=target;
 if(k==='clean'&&p?.hits)return 'No-hit star · Next run';
 return p&&k!=='clean'?name+' · '+Math.floor(p[k]||0)+'/'+n:name;
}
export function collect(save,c,p){
 let stars=0;
 const i=routes.indexOf(c.id);
 const before=circuit(save);
 const record=p.points>(save.best[c.id]||0);
 let tourBonus=0;
 if(p.done&&i!==-1){
   const mask=before.mask|(1<<i);
   const paid=save.circuit?.paid===true;
   if(mask===15&&!paid)tourBonus=200;
   save.circuit={mask,paid:paid||tourBonus>0};
 }
 save.marks??={};
 const xp=save.xp||0;
 let bits=earned(save,c);
 goals(c).forEach((g,i)=>{
   if(!(bits&1<<i)&&achieved(g,p)){stars++;bits|=1<<i}
 });
 save.marks[c.id]=bits;
 const gain=5*p.passed+10*p.drifts+5*(p.exits||0)+25*(p.clears||0)+75*stars;
 save.xp=xp+gain;
 const credits=tourBonus+(p.coins||0)+(c.id==='endless'?0:50)+5*p.passed+5*p.drifts+25*stars;
 save.credits+=credits;
 save.best[c.id]=Math.max(save.best[c.id]||0,p.points);
 const level=rank(save.xp);
 return {credits,stars,gain,tourBonus,record,rankUp:level>rank(xp),line:(stars?'★ +'+stars+'  ·  ':'')+'+'+gain+' XP  ·  '+(level>rank(xp)?'Rank up! ':'Rank ')+level};
}
