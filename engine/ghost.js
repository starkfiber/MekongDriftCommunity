import {handlingVersion,pilot,simulate,makeCourse,hulls,engines} from './course.js';

// Encode only steering durations and setup in the fragment. A recipient always
// simulates from the start. The message never supplies a score or position.
const limit=120*240;
export function logTurn(r,input){
 const last=r.at(-1);
 if(last?.input===input)last.n++;
 else r.push({input,n:1});
}
// Each handling generation has a plain and an extended (pedal) encoding.
export function replayRules(version){
 return version===handlingVersion?false:version===2?7:5;
}
export function invite(i,b,turns,legacy=false){
 if(i>3)return '';
 const kit=(b.driver||0)+3*(b.helmet||0)+9*(b.trim||0);
 const extended=turns.some(t=>t.input>1);
 const base=legacy===7?6:legacy?4:8;
 const bytes=[base+Number(extended),i,b.hull,b.engine,b.livery,kit];
 let total=0;
 for(const {input,n} of turns){
   total+=n;
   if(total>limit)return '';
   let ticks=n;
   while(ticks>0){
     const part=Math.min(ticks,extended?256:1024);
     const code=(part-1)*(extended?16:4)+input+1;
     if(code<128)bytes.push(code);else bytes.push((code&127)|128,code>>7);
     ticks-=part;
   }
   if(bytes.length>2100)return '';
 }
 return '#duel='+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function challenge(hash){
 if(!/^#duel=[a-zA-Z0-9_-]{8,2800}$/.test(hash))return;
 let a;
 try{a=Uint8Array.from(atob(hash.slice(6).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))}catch{return}
 const [v,index,hull,engine,livery]=a;
 if(v<1||v>9||index>(v===1?2:3)||!hulls[hull]||!engines[engine]||livery>4)return;
 const kit=v>=4?a[5]:0;
 if(kit>26)return;
 const build={hull,engine,livery};
 if(kit)Object.assign(build,{driver:kit%3,helmet:Math.floor(kit/3)%3,trim:Math.floor(kit/9)});
 const extended=v===5||v===7||v===9;
 const legacy=v===1?true:v<8?v:false,course=makeCourse(index,undefined,legacy),p=pilot(course,build);
 const turns=[],record=[{x:p.x,d:0,steer:0}];let tick=0;
 for(let i=v>=4?6:5;i<a.length;i++){
   let code=a[i];
   if(code&128){if(++i===a.length||a[i]>31||!a[i])return;code=(code&127)|(a[i]<<7)}
   const input=(code&(extended?15:3))-1,n=(code>>(extended?4:2))+1;
   if(input>(extended?10:1)||tick+n>limit)return;
   turns.push({input,n});for(let j=0;j<n;j++){
     if(p.done)return;
     simulate(course,p,input);
     if(++tick%4===0)record.push({x:p.x,d:p.d,steer:p.steer,yaw:p.yaw,roll:p.roll,wreck:p.wreck});
   }
 }
 if(p.done)return {index,legacy,build,points:p.points,turns,record};
}
