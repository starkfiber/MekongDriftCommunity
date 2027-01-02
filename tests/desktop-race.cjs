// Run beside PORT=8696 node server.mjs. Everything stays on loopback.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
const both=(pages,fn)=>Promise.all(pages.map(fn));
const racing=p=>p.waitForSelector('body[data-mode=run]');
const moving=p=>p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>15);
const stopped=p=>p.waitForFunction(()=>document.querySelector('#speed').textContent==='0');
async function run(){
 const browsers=[],pages=[],errors=[];
 try{
   for(const width of [1440,1024]){
     const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
     browsers.push(b);
     const p=await b.newPage({viewport:{width,height:width===1440?900:640}});
     pages.push(p);
     p.setDefaultTimeout(15000);
     p.on('pageerror',e=>errors.push(e.message));
   }
   const [host,guest]=pages;
   const lost=new Set(['join','ready']);
   const ops=[];
   await guest.route('**/rooms',async route=>{
     const {op}=route.request().postDataJSON();
     ops.push(op);
     if(lost.delete(op)){
       const response=await route.fetch();
       assert(response.ok());
       return route.abort('connectionreset');
     }
     return route.continue();
   });
   const focused=async(p,id)=>assert.equal(await p.evaluate(()=>document.activeElement.id),id);
   await host.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('Clipboard blocked')}}}));
   await host.goto(url);
   await host.click("#intro-race");
   await host.click('#online');
   await focused(host,'create');
   await host.keyboard.press('Tab');
   await focused(host,'code');
   await host.keyboard.type('xy');
   await host.keyboard.press('Enter');
   await host.waitForSelector('#code[aria-invalid=true]');
   await host.keyboard.press('Escape');
   await focused(host,'exitRoom');
   await host.keyboard.press('Escape');
   await focused(host,'online');
   await host.keyboard.press('Enter');
   await focused(host,'create');
   await host.keyboard.press('Enter');
   await host.waitForSelector('#ready');
   await focused(host,'ready');
   await host.click('#invite');
   await host.waitForSelector('#inviteFallback');
   const link=await host.inputValue('#inviteFallback');
   const code=await host.innerText('#roomCode');
   assert.equal(link,url+'?room='+code+'#room='+code);
   // Simulate a forwarded link with the fragment stripped.
   await guest.goto(link.split('#')[0]);
   await guest.waitForSelector('#ready');
   assert.equal(ops.filter(v=>v==='join').length,1);
   assert.equal(ops.filter(v=>v==='recover').length,1);
   await focused(guest,'ready');
   await guest.keyboard.press('Enter');
   await guest.waitForSelector('#ready[aria-pressed=true]');
   await host.waitForSelector('[data-mine=false][data-ready=true]');
   assert(await host.isVisible('#inviteFallback'));
   await host.keyboard.press('Escape');
   await focused(host,'invite');
   assert(await host.isHidden('#inviteFallback'));
   console.log('PASS keyboard navigation, invalid code, manual copy through guest Ready');
   assert.equal(ops.filter(v=>v==='ready').length,1);
   assert.equal(await host.locator('#names .row').count(),2);
   assert(await host.isHidden('#launch'));
   await host.click('#ready');
   await host.waitForSelector('#launch:enabled');
   console.log('PASS dropped Join and Ready replies, two occupied seats, no duplicate commands');
   if(process.env.CAPTURE)await host.screenshot({path:process.env.CAPTURE+'/desktop.jpg'});
   await host.click('#launch');
   await both(pages,racing);
   await both(pages,moving);
   await guest.keyboard.press('Space');
   await stopped(guest);
   await guest.keyboard.press('Escape');
   await guest.waitForSelector('body[data-mode=pause]');
   await guest.waitForTimeout(1700);
   await guest.keyboard.press('Escape');
   await guest.waitForTimeout(250);
   assert.equal(await guest.innerText('#speed'),'0');
   assert(+await host.innerText('#speed')>0);
   console.log('PASS Space stops, Escape menu holds at 0 while host moves');
   await guest.context().setOffline(true);
   await guest.waitForSelector('#standings[data-level=retry]');
   await guest.waitForTimeout(2200);
   await guest.context().setOffline(false);
   await guest.waitForSelector('#standings:is([data-level=good],[data-level=fair],[data-level=weak])');
   await guest.waitForTimeout(600);
   assert.equal(await guest.innerText('#speed'),'0');
   await guest.keyboard.press('KeyW');
   await moving(guest);
   await guest.keyboard.down('ArrowRight');
   await guest.waitForSelector('#right.on');
   await guest.keyboard.up('ArrowRight');
   await guest.waitForSelector('#right:not(.on)');
   assert.equal(ops.filter(v=>v==='join').length,1);
   assert.deepEqual(errors,[]);
   console.log('PASS mid-race disconnect, automatic recovery, W resumes, steering releases');
   if(process.env.FULL_RACE==='1'){
     // Leave both boats on auto throttle. Allow the full three-minute race clock.
     await both(pages,p=>p.waitForSelector('#rematch:enabled',{timeout:195000}));
     await both(pages,p=>focused(p,'rematch'));
     const standings=await both(pages,p=>p.locator('#names .row').evaluateAll(rows=>
       rows.map(r=>[r.querySelector('i').textContent,r.querySelector('b').textContent])));
     assert.equal(standings[0].length,2);
     assert.deepEqual(standings[0],standings[1]);
     assert(standings[0].every(([,score])=>score.includes('pts')));
     if(process.env.CAPTURE)await host.screenshot({path:process.env.CAPTURE+'/private-results.jpg'});
     console.log('PASS both finished, same results',standings[0]);
     await guest.keyboard.press('Enter');
     await guest.waitForSelector('#rematch:disabled');
     await both(pages,p=>p.waitForFunction(()=>document.querySelector('#rematch').textContent.includes('1/2')));
     if(process.env.CAPTURE)await guest.screenshot({path:process.env.CAPTURE+'/vote.jpg'});
     console.log('PASS both see 1/2 after guest vote');
     await host.keyboard.press('Enter');
     await both(pages,async p=>{
       await p.waitForSelector('#ready[aria-pressed=false]');
       await focused(p,'ready');
       assert.equal(await p.innerText('#roomCode'),code);
       assert.equal(await p.locator('#names .row').count(),2);
       assert(await p.isHidden('#launch'));
       await p.click('#ready');
     });
     await host.click('#launch:enabled');
     await both(pages,racing);
     await both(pages,moving);
     assert.equal(ops.filter(v=>v==='join').length,1);
     assert.deepEqual(errors,[]);
     console.log('PASS rematch, fresh Ready votes and second race on the same two seats');
   }
   await both(pages,async p=>{await p.click('#pause');await p.click('#home');await p.waitForSelector('body[data-mode=dock]')});
   // If even the recovery reply is lost, retry only on a deliberate click.
   await host.click('#online');
   await host.click('#create');
   await host.waitForSelector('#ready');
   const second=await host.innerText('#roomCode');
   lost.add('join');
   lost.add('recover');
   await guest.goto(host.url());
   await guest.waitForFunction(()=>document.activeElement.id==='join');
   assert.equal(await guest.inputValue('#code'),second);
   assert.equal(lost.size,0);
   await host.waitForSelector('#names .row:nth-child(2)');
   assert.equal(ops.filter(v=>v==='join').length,2);
   await guest.keyboard.press('Enter');
   await guest.waitForSelector('#ready');
   assert.equal(await guest.locator('#names .row').count(),2);
   assert.equal(await guest.innerText('#roomCode'),second);
   assert.equal(ops.filter(v=>v==='join').length,3);
   await both(pages,p=>p.click('#exitRoom'));
   assert.deepEqual(errors,[]);
   console.log('PASS lost Join and recovery replies, retained code, manual retry with exactly two seats');
 }finally{await both(browsers,b=>b.close())}
}
run().catch(e=>{console.error(e);process.exitCode=1});
