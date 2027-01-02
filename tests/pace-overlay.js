// Opt-in loopback review. Report visible gameplay frame intervals only.
// Keep the readout after a finish. Never send timing or inspect storage.
const output=document.createElement('output');
output.setAttribute('aria-hidden','true');
output.style.cssText='pointer-events:none;position:fixed;left:6px;top:32%;z-index:10000;padding:5px;color:white;background:#001b1ee6;font:11px monospace;white-space:pre';
document.body.append(output);
const times=[];
let last,display,completed=false,hidden=0,width,height;
function sample(now){
 const mode=document.getElementById('broadcast').hidden?document.body.dataset.mode:'film';
 const hide=mode==='film'||mode==='dock'||mode==='lobby'&&document.getElementById('rematch').hidden;
 if(output.hidden!==hide)output.hidden=hide;
 if(mode==='count'){
   times.length=0;last=display=hidden=0;completed=false;
   output.textContent='Measuring next run';
 }else if(mode==='run'&&!document.hidden){
   if(last)times.push(now-last);
   last=now;
   width=innerWidth;height=innerHeight;
 }else last=0;
 if(times.length&&(!display||now-display>=2000||!last&&!completed)){
   display=now;completed=!last;
   const sorted=times.slice().sort((a,b)=>a-b);
   const ms=times.reduce((a,b)=>a+b,0);
   output.textContent=width+' × '+height+' · '+(ms/1000).toFixed(1)+' s\n'+
    (times.length*1000/ms).toFixed(1)+' fps · p95 '+sorted[Math.ceil(.95*times.length)-1].toFixed(1)+' ms\n'+
    times.length+' frames · '+hidden+' hidden';
 }
 requestAnimationFrame(sample);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(last)hidden++;last=0}});
requestAnimationFrame(sample);
