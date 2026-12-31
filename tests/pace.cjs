// Independent stock Chrome processes. Do not unlock frame rates or bypass GPU limits.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
const endurance=process.env.ENDURANCE==='1';
const browsers=[],pages=[],faults=[];
const onBoth=fn=>Promise.all(pages.map(fn));
async function run(){
 for(const [width,height] of [[1280,720],[844,390]]){
   const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
   browsers.push(browser);
   const page=await browser.newPage({viewport:{width,height}});
   page.setDefaultTimeout(30000);
   const start=Date.now();
   let phase;
   page.on('response',async r=>{
     if(!r.url().endsWith('/rooms'))return;
     const state=await r.json().catch(()=>null);
     if(state&&(!state.ok||state.phase!==phase)){
       phase=state.phase;
       console.log(width,Date.now()-start,phase,state.status,state.error||'');
     }
   });
   page.on('pageerror',e=>{if(!faults.length)console.error(e.stack);faults.push(e.message)});
   pages.push(page);
 }
 const [host,guest]=pages;
 await host.goto(base+(endurance?'#course=monsoon':'#race'));
 if(endurance)await host.click('#online');
 await host.click('#create');
 await host.waitForSelector('#ready');
 await guest.goto(host.url());
 await onBoth(p=>p.click('#ready'));
 await host.click('#launch:enabled');
 await onBoth(p=>p.waitForSelector('body[data-mode=run]'));
 // Slow throttle lengthens the rain run without altering the referee clock.
 if(endurance)await onBoth(p=>p.keyboard.press('KeyX'));
 await host.waitForTimeout(3000);
 // The new stock boat can cross Monsoon in 90 s even at half power.
 // Alternate short corrections to exercise banks, spray and recovery.
 async function corrections(){
   for(let i=0;i<45;i++){
     const key=i%2?'KeyA':'KeyD';
     await onBoth(p=>p.keyboard.down(key));
     await host.waitForTimeout(450);
     await onBoth(p=>p.keyboard.up(key));
     await host.waitForTimeout(1550);
   }
 }
 const steering=endurance?corrections():null;
 const samples=await onBoth(p=>p.evaluate(duration=>new Promise(resolve=>{
   const intervals=[],widths=[],buckets=[],modes=new Set();
   const canvas=document.querySelector('canvas[aria-label]');
   const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
   const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown';
   let start,prev,windowStart,k=0;
   function frame(now){
     modes.add(document.body.dataset.mode);
     if(start===undefined){start=prev=windowStart=now}
     else{intervals.push(now-prev);prev=now;k++}
     if(now-windowStart>=4900){
       buckets.push(+(1000*k/(now-windowStart)).toFixed(1));k=0;windowStart=now;
       widths.push(canvas.width);
     }
     if(now-start<duration)return requestAnimationFrame(frame);
     const sorted=intervals.sort((a,b)=>a-b);
     const ms=q=>+sorted[Math.floor(q*sorted.length)].toFixed(1);
     resolve({viewport:[innerWidth,innerHeight],gpu,mode:[...modes].join(','),end:document.querySelector('#roomTitle').textContent,
       fps:+(1000*intervals.length/(now-start)).toFixed(1),medianMs:ms(.5),p95Ms:ms(.95),p99Ms:ms(.99),
       over25ms:intervals.filter(dt=>dt>25).length,total:intervals.length,buckets,widths});
   }
   requestAnimationFrame(frame);
 }),endurance?90000:30000));
 await steering;
 console.log(JSON.stringify({version:browsers[0].version(),endurance,samples},null,2));
 assert(samples.every(s=>s.mode==='run'));
 assert.deepEqual(faults,[]);
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>Promise.all(browsers.map(b=>b.close())));
