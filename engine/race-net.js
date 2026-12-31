// A URL carries only the invitation code. Membership tokens stay in memory.
export function client(notify,disconnected,steer){
 let session=null,latest,sequence=0,stamp=0,errors=0;
 let timer,control=false,inflight=0,lastPoll=-Infinity,lastInput=0,tap=null;
 let requestID=0,ack=0;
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
   if(!session||control||inflight>=(live()?2:1))return;
   const changed=tap!==null||steer()!==lastInput;
   const period=globalThis.document?.hidden?2000:errors?600:live()?(latest?.busy?(changed?310:410):(changed?165:220)):latest?.phase==='results'?1550:900;
   timer=setTimeout(()=>action('poll'),Math.max(0,lastPoll+period-performance.now()));
 }
 function kick(){
   if(!session||!live())return;
   const input=steer();
   // Preserve one quick tap that both began and ended between reads.
   // A newer press replaces it. Expire pending taps on a stalled connection.
   if(input)tap=input!==lastInput?{input,time:performance.now()}:null;
   schedule();
 }
 function retire(seat){
   if(seat)fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',keepalive:true,body:JSON.stringify({op:'leave',...seat})}).catch(()=>{});
 }
 async function action(op,extra={}){
   const poll=op==='poll',opening=op==='match'||op==='create'||op==='join';
   if(control||(opening?!!session:!session)||(poll&&inflight>=(live()?2:1)))return;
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
     const short=tap&&t0-tap.time<375?tap.input:0;
     lastInput=live()?steer()||short:0;tap=null;
     Object.assign(data,{seq:++sequence,input:lastInput});
     inflight++;lastPoll=t0;
   }else control=true;
   schedule();
   try{
     const value=await request(data);
     if(id!==stamp){
       if(value.token)retire({code:value.code,token:value.token});
       return;
     }
     // Server revision orders concurrent replies even within the same ms.
     if(latest&&value.rev<=latest.rev)return;
     if(value.token)session={code:value.code,token:value.token};
     errors=0;ack=Math.max(ack,serial);
     if(!poll)lastPoll=t0;
     if(value.phase!=='racing'&&value.phase!=='countdown'){tap=null;lastInput=0}
     latest=value;notify(value,performance.now()-t0);
   }catch(err){
     if(id!==stamp||serial<ack)return;
     if(!session||[401,404,410].includes(err.status)||++errors>6){
       leave();disconnected(err.status?err.message:'Could not reach the room. Check your connection.',true);
     }else disconnected(err.status?err.message:'Reconnecting…',false);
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
    retire(session);session=null;
 }
 // Refresh stale lobby state promptly after visiting a messaging app.
 document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&session&&!inflight&&!control)action('poll');
 });
 window.addEventListener('pagehide',leave);
 return {action,leave,kick,active:()=>!!session};
}
