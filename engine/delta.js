import vn from './region-vn.js';
import kh from './region-kh.js';
import la from './region-la.js';
import th from './region-th.js';

export const regions={vn,kh,la,th};
export const country=r=>regions[r.country||'vn'];
// The Mun is a tributary. Move the boat between piers at two breaks in the survey.
export const trail=['hau','bassac','cham','treng','islands','mun'];
export function crossing(id,sign){
 const index=trail.indexOf(id);
 if(index<0)return;
 const next=trail[index-sign];
 if(next)return {next,transfer:Math.min(index,index-sign)>=3};
}
import {lifeText} from './life-words.js';
export function offer(r,f,sign,kind,lang){
 const place=r.stops.filter(s=>(s.f-f)*sign>1e-7).sort((a,b)=>sign*(a.f-b.f))[0];
 if(!place||!['rescue','freight','ferry','lights'].includes(kind))return;
 const region=country(r),i=lang==='vi'?1:0;
 const task=kind==='rescue'?lifeText('rescue'):kind==='lights'?region.event[i]:kind==='freight'?region.goods[i]:['Passengers','Chở khách'][i];
 return {id:[r.id,sign,place.name,kind].join('/'),kind,name:place.name,task,reward:kind==='rescue'?65:kind==='lights'?50:kind==='ferry'?35:25};
}
export function failedJob(job,p){
 return job.kind==='rescue'?!job.rescued:job.kind==='lights'&&p.hits>job.startHits;
}
export function settle(save,job,p){
 if(!job||job.complete)return;
 job.complete=true;
 if(failedJob(job,p))return 0;
 save.jobs??=[];
 if(save.jobs.includes(job.id))return 0;
 save.jobs.push(job.id);
 save.credits+=job.reward;
 return job.reward;
}
