// Single Node worker. No background timer, cookies, peer identifiers or database.
// An authenticated request advances the whole room to one shared fixed tick.
// Only a steering and throttle choice is accepted; positions, finish times and scores never
// come from the client. Room codes are invitations, member tokens are private.
import {createHash,createHmac,randomBytes,randomInt} from 'node:crypto';
import {handlingVersion,makeCourse,pilot,simulate,step} from './course.js';

const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const codeRE=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/;
const tokenRE=/^[A-Za-z0-9_-]{32}$/;
const members=4, capacity=20, sessionTTL=45*60e3, idleTTL=90e3;
const countdown=4000, raceSeconds=180, tickMS=step*1000;
const fail=(status,error)=>({ok:false,status,error});
const limited=()=>fail(429,'Slow down and try again shortly.');
const missing=()=>fail(404,'Room not found. Check the invitation or create a new room.');
const expired=()=>fail(410,'Your seat expired. Join a new race.');
const invalid=()=>fail(400,'Invalid race request.');
const between=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const available=s=>s&&!s.left;
const cosmetics=['driver','helmet','trim'];
const validBuild=b=>b&&between(b.hull,2)&&between(b.engine,2)&&between(b.livery,4)&&
 cosmetics.every(k=>b[k]===undefined||between(b[k],2));
const active=r=>r.seats.filter(available);
const sessionClock=()=>{
 const t0=Date.now(),origin=performance.now();
 return ()=>t0+Math.floor(performance.now()-origin);
};
function bucket(now,size,perSecond){
 return {now,size,tokens:size,rate:perSecond/1000};
}
function allow(b,now){
 b.tokens=Math.min(b.size,b.tokens+Math.max(0,now-b.now)*b.rate);
 b.now=now;
 if(b.tokens<1)return false;
 b.tokens--;return true;
}
function codeFor(rooms,prefix){
 let code;
 do{code=prefix+Array.from({length:6-prefix.length},()=>alphabet[randomInt(alphabet.length)]).join('')}while(rooms.has(code));
 return code;
}
export function driverName(key){
 const digest=createHash('sha256').update(key).digest();
 return ['Lotus','Otter','Heron','Kite','Prawn','Reed','Tiger','Gecko','Mango','Koi','Papaya','Ibis'][digest[0]%12]+' '+digest.toString('hex',1,6).toUpperCase();
}
function seat(room,id,choice,now,identity){
 // Lock performance to the host. Only validated appearance choices follow
 // each driver. Older clients can omit any or all three new options.
 const build={...room.spec,livery:choice.livery};
 for(const k of cosmetics)if(choice[k]!==undefined)build[k]=choice[k];
 const names=['Lotus','Otter','Heron','Kite','Prawn','Reed','Tiger','Gecko','Mango','Koi','Papaya','Ibis'];
 const alias=identity?driverName(identity):names[randomInt(names.length)]+' '+randomInt(100,1000);
 return {id,alias,token:randomBytes(24).toString('base64url'),last:now,steered:0,input:0,
   turns:[],seq:-1,ready:false,left:false,dnf:false,rematch:false,rate:bucket(now,30,20),p:pilot(room.track,build)};
}
function depart(r,s){
 s.left=true;s.input=0;s.ready=false;s.dnf=!s.p.done;
 if(r.phase==='lobby')r.seats[s.id]=null;
 if(r.host===s.id)r.host=active(r)[0]?.id??-1;
}
// Keep final standings until every connected pilot has seen them and
// elected to play again. Departures cannot block the next round.
function checkRematch(r){
 if(r.phase!=='results'||r.host<0||!active(r).every(s=>s.rematch))return;
 r.round++;r.phase='lobby';r.tick=0;r.startAt=0;r.wait=0;
 r.flexible=false;r.searchAt=null;
 for(const s of r.seats)if(s){
   if(s.left)r.seats[s.id]=null;
   else{ s.turns=[];s.overflow=false;s.p=pilot(r.track,s.p.build);s.ready=s.rematch=s.dnf=false;s.seq=-1;s.input=0;s.steered=0 }
 }
}
function autoStart(r,now){
 if(!r.public||r.phase!=='lobby')return;
 const n=active(r).length;
 if(n<2){r.wait=0;r.searchAt??=now;return}
 r.flexible=false;r.searchAt=null;
 r.wait ||= now+4500;
 if(n===members||now>=r.wait){r.wait=0;r.phase='countdown';r.startAt=now+countdown}
}
function advance(r,now){
 const live=r.phase==='countdown'||r.phase==='racing';
 for(const s of active(r)){
   if(now-s.last>(live?15e3:r.public?12e3:60e3))depart(r,s);
 }
 if(!live||r.host<0){checkRematch(r);return}
 if(r.phase==='countdown'&&active(r).length<2){
   r.phase='lobby';r.startAt=0;r.wait=0;
   for(const s of r.seats)if(s){if(s.left)r.seats[s.id]=null;else{s.ready=false;s.input=0}}
   return;
 }
 if(now<r.startAt)return;
 r.phase='racing';
 const target=Math.min(Math.floor((now-r.startAt)/tickMS),Math.round(raceSeconds/step));
 const racing=active(r);
 while(r.tick<target){
   const t=r.startAt+r.tick*tickMS;
   for(const s of racing){
     if(s.p.done)continue;
     if(t-s.steered>600)s.input=3*Math.round(s.input/3)||0; // Centre the helm, preserve throttle and brake.
     const last=s.turns.at(-1);
     if(last?.input===s.input)last.n++;
     else if(s.turns.length<2200)s.turns.push({input:s.input,n:1});
     else s.overflow=true;
     simulate(r.track,s.p,s.input);
   }
   r.tick++;
   if(racing.every(s=>s.p.done))break;
 }
 if(r.tick*tickMS>=raceSeconds*1000-.01){
   for(const s of racing)if(!s.p.done)s.dnf=true;
 }
 if(racing.every(s=>s.p.done||s.dnf))r.phase='results';
}
function motionSummary(p){
 const {build,points,hp,gate,passed,drifts,hits,wrecks,bonus,done}=p;
 const short=n=>Math.round(n*1000)/1000;
 return {build,points,hp,gate,passed,drifts,hits,wrecks,bonus,done,
   x:short(p.x),d:short(p.d),v:short(p.v),vel:short(p.vel),time:short(p.time),
   current:short(p.current||0),steer:short(p.steer),pitch:short(p.pitch),yaw:short(p.yaw),roll:short(p.roll),
   heave:short(p.heave),wreck:short(p.wreck)};
}
function snapshot(r,me,now,issue=false,watch=false){
 const seats=r.seats.filter(Boolean);
 // Score first, with finish time or progress as a tie-breaker. A pilot who
 // disconnects after crossing the line keeps the result for everyone else.
 const order=[...seats].sort((a,b)=>Number(a.dnf)-Number(b.dnf)||
   Number(b.p.done)-Number(a.p.done)||b.p.points-a.p.points||b.p.d-a.p.d||
   a.p.time-b.p.time||a.id-b.id);
 const players=seats.map(s=>{
   const p=s===me?{...s.p,...(r.phase==='results'?{alias:s.alias,...(!watch&&!s.overflow?{turns:s.turns}:{})}:{}),visited:Array.from(s.p.visited,t=>r.track.traffic.indexOf(t))}:motionSummary(s.p);
   return {...p,id:s.id,name:s.alias.includes(' ')&&s.alias.length>10?s.alias:'Pilot '+(s.id+1),seq:s.seq,input:s.input,ready:s.ready,left:s.left,rematch:s.rematch,
     dnf:s.dnf,rank:order.indexOf(s)+1};
 });
 return {ok:true,status:200,driveVersion:3,handlingVersion,public:!!r.public,watch,code:r.code,...(issue?{token:me.token,driverName:me.alias}:{}),you:me.id,host:r.host,
   ...(r.public&&r.phase==='lobby'?{flexible:!!r.flexible,searchAt:r.searchAt??now,launchAt:r.wait||0}:{}),
   course:r.course,round:r.round,phase:r.phase,rev:++r.revision,now,startAt:r.startAt,tick:r.tick,players};
}

// Tests supply a separate server clock. No request or context can set time.
export function createRoomService(clock=sessionClock(),store=null,maxRooms=capacity,prefix=''){
 const rooms=new Map(),clients=new Map();
 const salt=randomBytes(32);
 let sweep=0,day=-1;
 // Ten daily marks per track, limited to one best per seat over rematches.
 // No name entry, invitation, request details or credentials on the board.
 const empty=()=>Array.from({length:4},()=>[]);
 const saved=store?.load?.();
 let boards=saved?.daily||empty(),best=saved?.best||empty();
 day=saved?.day??-1;
 const commit=()=>store?.save?.({day,daily:boards,best});
 const rank=(a,b)=>b.points-a.points||a.time-b.time;
 function settle(r,now){
   advance(r,now);
   if(r.phase!=='results'||r.listed===r.round)return;
   r.listed=r.round;
   const entries=boards[r.course];
   for(const s of r.seats){
     if(!s?.p.done||s.dnf)continue;
     const row={alias:s.alias,points:s.p.points,time:Math.round(s.p.time*100)/100};
     store?.finish?.(r.course,row,r.public,now);
     if(s.mark&&entries.includes(s.mark)){
       if(rank(row,s.mark)>=0)continue;
       entries.splice(entries.indexOf(s.mark),1);
     }
     entries.push(row);s.mark=row;
     const all=best[r.course];
     if(!s.best||rank(row,s.best)<0){
       if(all.includes(s.best))all.splice(all.indexOf(s.best),1);
       all.push(row);s.best=row;all.sort(rank);all.splice(10);
     }
   }
   entries.sort(rank);entries.splice(10);commit();
 }
 const watches=bucket(clock(),32,20),reads=bucket(clock(),120,50),burst=bucket(clock(),760,620),opens=bucket(clock(),32,2),joins=bucket(clock(),128,40);
 function admit(context,now,op){
   if(op==="watch"&&!allow(watches,now))return false;
   if(op==="match"||op==="recover")op="join";
   if(!allow(op==='board'?reads:burst,now))return false;
   const client=context?.client;
   // Keep only a process-local keyed digest for the short-lived rate bucket.
   // Admission keys must come from the server's trusted network layer.
   if(typeof client==='string'&&client.length&&client.length<=128){
     const key=createHmac('sha256',salt).update(client).digest('base64url');
     let c=clients.get(key);
     if(!c){
       if(clients.size>=4096)return false;
       c={all:bucket(now,160,96),open:bucket(now,6,.1),join:bucket(now,24,.5)};
       clients.set(key,c);
     }
     if(!allow(c.all,now)||op==='create'&&!allow(c.open,now)||op==='join'&&!allow(c.join,now))return false;
   }
   return op==='create'?allow(opens,now):op==='join'?allow(joins,now):true;
 }
 return function handle(payload,context={}){
   const now=clock(),op=payload?.op;
   if(now>=sweep){
     sweep=now+5e3;
     for(const [key,c] of clients)if(now-c.all.now>120e3)clients.delete(key);
     for(const [key,r] of rooms)if(now-r.last>idleTTL||now-r.created>sessionTTL)rooms.delete(key);
   }
   // Only the local dispatcher may inspect availability. Never expose room
   // codes, seats or pilot information in the placement response.
   if(context.inspectMatch===true && op==='match'){
     let best=null;
     for(const r of rooms.values()){
       if(!r.public||r.phase!=='lobby')continue;
       if(r.course!==payload.course&&!payload.any&&!r.flexible)continue;
       if(!active(r).some(s=>now-s.last<=12000))continue;
       if(r.wait && now>=r.wait)continue;
       const exact=r.course===payload.course;
       if(!best||exact&&!best.exact)best={exact,created:r.created};
       if(exact)break;
     }
     return {best,space:rooms.size<maxRooms};
   }
   if(!admit(context,now,op))return limited();
   const today=Math.floor(now/86400000);
   if(today!==day){day=today;for(const list of boards)list.length=0}
   if(op==='board'){
     if(!between(payload.course,3))return invalid();
     return {ok:true,status:200,best:best[payload.course].map(row=>({...row})),board:boards[payload.course].map(row=>({...row}))};
   }
   if(op==='watch'){
     if(payload.code!==undefined&&!codeRE.test(String(payload.code)))return invalid();
     const r=payload.code?rooms.get(payload.code):[...rooms.values()].find(v=>v.public&&v.phase==='racing');
     if(!r?.public||r.phase!=='racing')return fail(404,'No live race');
     settle(r,now);
     if(r.phase!=='racing'||r.host<0)return fail(404,'No live race');
     const leader=active(r).sort((a,b)=>Number(a.p.done)-Number(b.p.done)||b.p.points-a.p.points)[0];
     const focus=active(r).find(s=>s.id===payload.focus&&!s.p.done);
     return snapshot(r,focus||leader,now,false,true);
   }
   if(!['match','create','join','recover','poll','ready','start','leave','rematch'].includes(op))return invalid();
   const b=payload.build;
   const identity=typeof payload.driverKey==='string'&&/^[a-f0-9]{32}$/.test(payload.driverKey)?payload.driverKey:null;
   if((op==='match'||op==='create'||op==='join')&&!validBuild(b))return invalid();
   if(op==='match'){
     if(!between(payload.course,3)||('any' in payload&&typeof payload.any!=='boolean'))return invalid();
     // First available on the requested course, then the oldest compatible
     // public lobby. Only a solo pilot who opted in can change course.
     let candidate;
     for(const r of rooms.values()){
       if(!r.public||r.phase!=='lobby')continue;
       if(r.course!==payload.course&&!payload.any&&!r.flexible)continue;
       settle(r,now);
       if(r.host<0){rooms.delete(r.code);continue}
       autoStart(r,now);
       if(r.phase!=='lobby'||!r.seats.includes(null))continue;
       if(r.course===payload.course){candidate=r;break}
       candidate??=r;
     }
     if(candidate){
       const r=candidate,id=r.seats.indexOf(null);
       if(!payload.any&&r.course!==payload.course){
         r.course=payload.course;r.track=makeCourse(r.course);
         for(const s of active(r))s.p=pilot(r.track,s.p.build);
       }
       const me=seat(r,id,b,now,identity);r.seats[id]=me;r.last=now;
       autoStart(r,now);return snapshot(r,me,now,true);
     }
     if(!allow(opens,now))return limited();
   }
   if(op==='create'||op==='match'){
     if(!between(payload.course,3))return invalid();
     if(rooms.size>=maxRooms)return fail(503,'All docks busy. Try again shortly.');
     const code=codeFor(rooms,prefix);
     const room={public:op==="match",flexible:op==='match'&&payload.any===true,searchAt:now,
       code,course:payload.course,track:makeCourse(payload.course),spec:{hull:b.hull,engine:b.engine},
       created:now,last:now,startAt:0,tick:0,round:1,revision:0,phase:'lobby',host:0,seats:Array(members).fill(null)};
     room.seats[0]=seat(room,0,b,now,identity);rooms.set(code,room);
     return snapshot(room,room.seats[0],now,true);
   }
   if(typeof payload.code!=='string'||payload.code.length>16)return invalid();
   const code=payload.code.trim().toUpperCase();
   if(!codeRE.test(code))return invalid();
   const r=rooms.get(code);
   if(!r)return missing();
   if(now-r.last>idleTTL||now-r.created>sessionTTL){rooms.delete(code);return expired()}
   if(op==='join'||op==='recover'){
     if(r.public)return missing();
     // A random proof belongs only to one pending join in one private lobby.
     // Never identify a returning seat by its alias, address or public code.
     const proof=payload.joinProof;
     if(proof!==undefined&&(typeof proof!=='string'||!tokenRE.test(proof)))return invalid();
     if(op==='recover'&&!proof)return invalid();
     if(r.phase!=='lobby')return fail(409,'This race has already started.');
     settle(r,now);
     if(r.host<0){rooms.delete(code);return expired()}
     const proofDigest=proof&&createHash('sha256').update(proof).digest('hex');
     if(proofDigest){
       const existing=active(r).find(s=>s.joinDigest===proofDigest);
       if(existing){
         if(existing.joinConfirmed)return missing();
         existing.last=r.last=now;
         return snapshot(r,existing,now,true);
       }
       if(op==='recover')return missing();
     }
     const n=r.seats.indexOf(null);
     if(n===-1)return fail(409,'All four boats are taken.');
     const me=seat(r,n,b,now,identity);r.seats[n]=me;r.last=now;
     if(proofDigest)me.joinDigest=proofDigest;
     return snapshot(r,me,now,true);
   }
   const token=payload.token;
   const me=typeof token==='string'&&tokenRE.test(token)&&r.seats.find(s=>s?.token===token);
   if(!me)return fail(401,'This seat is unavailable. Please rejoin.');
   if(me.left)return expired();
   if(!allow(me.rate,now))return limited();
   if(op==='ready'&&typeof payload.ready!=='boolean')return invalid();
   const steering=op==='poll'&&payload.input!==undefined;
   if(steering&&(!Number.isInteger(payload.input)||payload.input< -1||payload.input>10||!between(payload.seq,Number.MAX_SAFE_INTEGER)))return invalid();
   if(payload.round!==undefined&&!between(payload.round,1e6))return invalid();
   settle(r,now);
   if(me.left){if(r.host<0)rooms.delete(code);return expired()}
   r.last=me.last=now;
   // Acknowledge once. Keep the digest to reject delayed duplicate Joins
   // without disclosing the seat token or allocating a second boat.
   if(me.joinDigest)me.joinConfirmed=true;
   if(op==='leave'){
     depart(r,me);
     if(r.host<0)rooms.delete(code);else settle(r,now);
     return {ok:true,status:200};
   }
   // Stale control packets from an earlier race can only refresh the view.
   if(payload.round!==undefined&&payload.round!==r.round)return snapshot(r,me,now);
   if(r.public&&['start','ready'].includes(op))return invalid();
   if(op==='poll'){
     if(steering&&payload.seq>me.seq){
       me.seq=payload.seq;me.steered=now;me.input=payload.input;
     }
   }else if(op==='ready'){
     if(r.phase!=='lobby')return fail(409,'Race in progress.');
     me.ready=payload.ready;
   }else if(op==='start'){
     if(me.id!==r.host)return fail(403,'Only the host can start.');
     if(r.phase!=='lobby')return fail(409,'Race in progress.');
     if(active(r).length<2)return fail(409,'Invite another pilot first.');
     if(!active(r).every(s=>s.ready))return fail(409,'Waiting for every pilot to be ready.');
     r.startAt=now+countdown;r.phase='countdown';
   }else if(op==='rematch'){
     if(r.phase!=='results')return fail(409,'Finish the race first.');
     me.rematch=true;checkRematch(r);
   }
   autoStart(r,now);return snapshot(r,me,now);
 };
}

// A route bundle can be loaded more than once in dev. Share a single table
// within this process. Horizontal scaling needs a shared room owner first.
// Do not let a hot-reloaded v4 referee inherit v3 tracks without pickups.
const service=Symbol.for("MekongDrift.roomService.v6");
export const handle=globalThis[service]??=createRoomService();
