// Two processes, separate storage, loopback only. Delay selected guest replies
// to simulate jitter without delaying input delivery or changing game time.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
const browsers=[],pages=[],errors=[];
const both=fn=>Promise.all(pages.map(fn));
const save=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('mekong.drift.v2')));
const capture=(p,file)=>process.env.CAPTURE?p.screenshot({path:process.env.CAPTURE+'/'+file+'.jpg'}):null;
async function check(p,selector){
 const visible=await p.locator(selector).evaluate(el=>{
   const {left,right,top,bottom}=el.getBoundingClientRect();
   return left>=0&&right<=innerWidth+1&&top>=0&&bottom<=innerHeight+1&&
     el.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2));
 });
 assert(visible,selector+' must be reachable at '+JSON.stringify(p.viewportSize()));
}
async function run(){
 for(const [width,height] of [[1366,768],[390,844]]){
   const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
   browsers.push(b);
   const p=await b.newPage({viewport:{width,height}});
   pages.push(p);
   p.setDefaultTimeout(85000);
   p.on('pageerror',e=>errors.push(e.message));
 }
 const [host,guest]=pages;
 await host.goto(base+'#course=market');
 await guest.goto(base+'#course=village');
 let delayed=0;
 await guest.route('**/rooms',async route=>{
   if(route.request().postDataJSON().op!=='poll'||delayed>=50)return route.continue();
   const ms=[10,110,285,50,190][delayed++%5];
   const response=await route.fetch();
   await new Promise(resolve=>setTimeout(resolve,ms));
   await route.fulfill({response}).catch(()=>{});
 });
 await both(p=>p.click('#online'));
 await host.click('#anyCourse');
 await host.waitForTimeout(200);
 await capture(host,'entry');
 await host.click('#quick');
 await host.waitForSelector('#searchRace');
 await capture(host,'search');
 await guest.click('#quick');
 await both(p=>p.waitForSelector('#names .row:nth-child(2)'));
 await both(async p=>assert.match(await p.innerText('#raceLabel'),/village sprint/i));
 await both(async p=>assert.match(await p.innerText('#searchRace'),/Countdown in/));
 await capture(guest,'matched');
 await both(p=>p.waitForSelector('body[data-mode=run]'));
 await guest.waitForTimeout(3500);
 await host.keyboard.press('KeyX');
 await guest.waitForTimeout(1200);
 await capture(guest,'race');
 await host.keyboard.press('KeyW');
 await guest.setViewportSize({width:844,height:390});
 for(const id of ['#brake','#left','#right','#pause'])await check(guest,id);
 await capture(guest,'wide');
 console.log('PASS opted-in Market host and locked Village guest, same route, resize during race');
 await both(p=>p.waitForSelector('#rematch:enabled',{timeout:195000}));
 const scores=await both(p=>p.locator('#names b').allTextContents());
 assert.deepEqual(scores[0],scores[1]);
 assert.equal(scores[0].length,2);
 assert(scores[0].every(s=>s.includes('pts')));
 assert.equal(delayed,50);
 assert.equal((await save(host)).index,1);
 await both(async p=>{
   await check(p,'#rematch');
   assert.equal((await save(p)).circuit.mask,1);
   const saved=await save(p);
   assert.equal(saved.season7.n,1);
   assert.equal(await p.innerText('#raceGain .payout strong:first-child'),'+'+saved.credits+' credits');
   assert.match(await p.innerText('#raceGain .extras'),/Season \+50/);
   assert.match(await p.innerText('#rematch'),/0\/2/);
   assert.match(await p.innerText('#raceGain'),/1\/4/);
 });
 await capture(host,'results');await capture(guest,'wide-results');
 await guest.setViewportSize({width:375,height:740});
 await capture(guest,'results-small');
 await check(guest,'#rematch');
 console.log('PASS 50 delayed replies, same scores',scores[0], 'one public finish per player');
 const before=await both(save);
 await guest.click('#rematch');
 await host.waitForFunction(()=>document.querySelector('#rematch').textContent.includes('1/2'));
 await host.click('#rematch');
 await both(p=>p.waitForSelector('#searchRace'));
 await both(p=>p.waitForSelector('body[data-mode=run]'));
 assert.deepEqual(await both(save),before);
 await both(async p=>{await p.click('#pause');await p.click('#home');await p.waitForSelector('#go')});
 console.log('PASS public vote, countdown and second race with unchanged rewards');
 await guest.reload();await guest.click('#intro-race');
 await guest.click('#rank');
 await guest.click('#showCircuit');
 await guest.waitForSelector('#circuitRoutes .stamped');
 assert.match(await guest.innerText('#circuitPrize'),/Finish all four/);
 assert.match(await guest.innerText('#licence'),/2 to next/);
 await capture(guest,'progress');
 await guest.locator('#circuitRoutes button').nth(2).click();
 assert.equal((await save(guest)).index,2);
 assert.equal((await save(guest)).circuit.mask,1);
 assert.deepEqual(errors,[]);
 console.log('PASS saved stamp, trophy log and course selection after reload');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>Promise.all(browsers.map(b=>b.close())));
