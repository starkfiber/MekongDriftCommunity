import {forgetSeat,lifetime,parkSeat,takeSeat} from './seat.js';
export function client(notify,disconnected,steer,signal=()=>{}){
 let session=null,latest,sequence=0,stamp=0,errors=0;
 let timer,control=false,inflight=0,lastPoll=-Infinity,lastInput=0,tap=null;
 let requestID=0,ack=0;
 let parked=false,lastReply=0,lag=0,resuming=false,retryAt=0;
 let pendingJoin=null;
 const url='/mekongdrift/rooms';
 const live=()=>latest?.phase==='racing'||latest?.phase==='countdown';
 async function request(data){
   // A cold mobile connection can take longer than a race update.
   const opening=['create','join','match'].includes(data.op);
   const abort=new AbortController(),deadline=setTimeout(()=>abort.abort(),opening?9000:4300);
   try{
     const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',signal:abort.signal,body:JSON.stringify(data)});
     const value=await res.json();
     if(!value.ok)throw Object.assign(new Error(value.error||'Room unavailable'),{status:value.status||res.status});
     return value;
   }finally{clearTimeout(deadline)}
 }
 function schedule(){
   clearTimeout(timer);
   // Two outstanding reads keep the tiller responsive over higher-latency
   // links. Never build a backlog. Regular updates ~4.5 Hz, changes <= 6.1 Hz. Keep a short tap through one steering interval.
   if(!session||parked||control||inflight>=(live()?2:1))return;
   if(errors){
     if(inflight)return;
     timer=setTimeout(()=>action('poll'),Math.max(0,retryAt-performance.now()));
     return;
   }
   const changed=tap!==null||steer()!==lastInput;
   const period=globalThis.document?.hidden?2000:live()?(latest?.busy?(changed?310:410):(changed?165:220)):latest?.phase==='results'?1550:900;
   timer=setTimeout(()=>action('poll'),Math.max(0,lastPoll+period-performance.now()));
 }
 function kick(){
   if(!session||!live()||errors||parked)return;
   const input=steer();
   // Preserve one quick tap that both began and ended between reads.
   // A newer press replaces it. Expire pending taps on a stalled connection.
   if(input)tap=input!==lastInput?{input,time:performance.now()}:null;
   schedule();
 }
 function retire(seat){
   if(seat)fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',keepalive:true,body:JSON.stringify({op:'leave',...seat})}).catch(()=>{});
 }
 // The referee may have accepted Join just as the network disappeared.
 // Look for that exact seat once. A lookup can never allocate a seat.
 async function join(data,id){
   if(pendingJoin?.code!==data.code||pendingJoin.until<=Date.now()){
     const bytes=crypto.getRandomValues(new Uint8Array(24));
     const proof=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_');
     pendingJoin={code:data.code,proof,until:Date.now()+lifetime('lobby',false)};
   }
   const joinProof=pendingJoin.proof;
   try{
     return await request({...data,joinProof});
   }catch(error){
     if(id!==stamp||error.status<500)throw error;
     signal('retry');
     disconnected('Reconnecting…',false);
     try{
       return await request({op:'recover',code:data.code,joinProof});
     }catch{
       // A failed lookup cannot distinguish a missing seat from an old
       // referee. Keep the invitation for a deliberate retry.
       throw error;
     }
   }
 }
 async function action(op,extra={}){
   const poll=op==='poll',opening=op==='match'||op==='create'||op==='join';
   if(parked||control||(opening?!!session:!session)||(poll&&inflight>=(live()?2:1)))return;
   if(opening){forgetSeat();signal('connecting')}
   if(session&&errors&&op!=='poll')return;
   const id=stamp,t0=performance.now(),serial=++requestID;
   const data={op,...session,...extra};
   if(opening){
    try{
     let key=localStorage.getItem('mekong.driver7');
     if(!/^[0-9a-f]{32}$/.test(key||'')){
      key=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
      localStorage.setItem('mekong.driver7',key);
     }
     data.driverKey=key;
    }catch{}
   }
   if(latest)data.round=latest.round;
   if(poll){
     inflight++;lastPoll=t0;
   }
   if(poll&&!resuming){
     const short=tap&&t0-tap.time<375?tap.input:0;
     lastInput=live()?steer()||short:0;tap=null;
     Object.assign(data,{seq:++sequence,input:lastInput});
   }
   if(!poll)control=true;
   schedule();
   try{
     const value=await (op==='join'?join(data,id):request(data));
     if(id!==stamp){
       if(value.token)retire({code:value.code,token:value.token});
       return;
     }
     // Server revision orders concurrent replies even within the same ms.
     if(latest&&value.rev<=latest.rev)return;
     if(value.token){
       session={code:value.code,token:value.token};
       pendingJoin=null;
     }
     const elapsed=performance.now()-t0;
     // A cold join can include a much slower initial handshake.
     lag=lag&&!errors&&!latest?.token ? lag*.75+elapsed*.25 : elapsed;
     lastReply=Date.now();
     errors=0;ack=Math.max(ack,serial);
     if(!poll)lastPoll=t0;
     if(value.phase!=='racing'&&value.phase!=='countdown'){tap=null;lastInput=0}
     const restored=resuming;
     if(restored)sequence=Math.max(0,value.players.find(p=>p.id===value.you).seq);
     resuming=false;
     latest=value;
     signal(lag<200?'good':lag<550?'fair':'weak',lag);
     notify(value,elapsed,restored);
   }catch(err){
     if(id!==stamp||serial<ack)return;
     // Never replay a create, join, Ready or Start after a lost response.
     // A poll reconciles the actual seat, round and permissions.
     if(!session||[400,401,404,410].includes(err.status)){
       const retry=op==='join'&&(!err.status||err.status>=500)?pendingJoin:null;
       leave();disconnected(err.status?err.message:'Could not reach the room. Check your connection.',true);
       pendingJoin=retry;
     }else if(err.status===409||err.status===403){
       disconnected(err.message,false);
     }else{
       errors++;tap=null;
       const budget=latest?lifetime(latest.phase,latest.public):15000;
       if(Date.now()-lastReply>budget){
         leave();disconnected('Connection lost. Try joining again.',true);
         return;
       }
       const delay=Math.min(3500,400*2**Math.min(errors-1,4));
       retryAt=performance.now()+(err.status===429?3500:delay)+Math.random()*150;
       signal('retry');
       disconnected('Reconnecting…',false);
     }
   }finally{
     if(id===stamp){
       if(poll)inflight--;else control=false;
       schedule();
     }
   }
 }
 function leave(){
    clearTimeout(timer);stamp++;control=false;latest=null;sequence=errors=inflight=lastInput=0;
    tap=null;lastPoll=-Infinity;
    parked=resuming=false;lag=retryAt=lastReply=0;
    pendingJoin=null;forgetSeat();signal('idle');
    retire(session);session=null;
 }
 // A refreshed tab first asks for its existing seat, without steering.
 function resume(code){
   const seat=takeSeat(code);
   if(!seat||session||control)return false;
   session=seat;resuming=true;lastReply=Date.now();
   signal('retry');action('poll');return true;
 }
 function wake(){
   if(document.hidden||parked||!session||inflight||control)return;
   clearTimeout(timer);action('poll');
 }
 window.addEventListener('pagehide',event=>{
   if(!session)return;
   if(!event.persisted&&!parkSeat(session,latest,lastReply)){leave();return}
   parked=true;clearTimeout(timer);tap=null;
 });
 window.addEventListener('pageshow',event=>{
   if(!event.persisted||!parked)return;
   parked=false;wake();
 });
 document.addEventListener('visibilitychange',wake);
 window.addEventListener('online',wake);
 window.addEventListener('offline',()=>{
   if(session){signal('retry');disconnected('Reconnecting…',false)}
 });
 return {action,leave,kick,resume,active:()=>!!session};
}
