const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base='http://127.0.0.1:8696/mekongdrift';
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
 for(const width of [390,1280]){
   const phone=width===390;
   const p=await b.newPage({viewport:{width,height:phone?844:760},isMobile:phone,hasTouch:phone});
   p.setDefaultTimeout(10000);
   const errors=[];
   p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
   p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,300));errors.push(m.text())}});
   const tap=s=>phone?p.tap(s):p.click(s);
   const photo=name=>p.screenshot({path:(process.env.EVIDENCE||'.local/evidence/mooring')+'/'+name+width+'.jpg'});
   const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mekong.drift.v2')));
   await p.addInitScript(lang=>localStorage.setItem('mekong.lang',lang),phone?'vi':'en');
   await p.goto(base+'#river=hau/6');await tap('#sail');
   await p.waitForSelector('#trade:not([hidden])',{state:'attached'});await tap('#anchorBoat');
   await p.waitForSelector('#mooring');
   const start=await save();assert(start.charts.hau.fuel<100);
   assert((await p.locator('#mooring').boundingBox()).height<360);await photo('stop');await tap('#castLine');
   await p.waitForSelector('#fishReel:enabled');await photo('bite');await tap('#fishReel');
   await p.waitForSelector('#mooring');assert.equal((await save()).fish.vn,1);
   await tap('#sellCatch');assert.equal((await save()).credits,start.credits+8);
   await tap('#paintStop');await tap('#shades button:nth-child(2)');await tap('#pit');
   const serviced=await save();assert.equal(serviced.build.livery,1);assert.equal(serviced.charts.hau.fuel,100);
   assert.equal(serviced.charts.hau.f,start.charts.hau.f);
   await tap('#castLine');await tap('#fishCancel');await tap('#weigh');await p.waitForTimeout(360);
   await tap('#pause');const paused=await save();
   assert.equal(p.url(),base+'#river=hau');
   await p.reload();assert.equal(+(await p.inputValue('#pier')),paused.charts.hau.f);
   await tap('#sail');await p.waitForSelector('#anchorBoat');await tap('#pause');
   assert((await save()).charts.hau.fuel<=paused.charts.hau.fuel);
   console.log(width,'stop, fish, service, restore PASS');
   await p.goto(base.split('/mekongdrift')[0]+'/world');
   await p.goto(base+'#river=islands/0/rapids');assert.equal(await p.inputValue('#job'),'rapids');
   const prior=(await save()).river;await tap('#sail');
   await p.waitForSelector('body[data-mode=run]');
   assert(!await p.isVisible('#anchorBoat'));
   await p.waitForFunction(()=>/1[0-9] m$/.test(document.querySelector('#guide').textContent));
   await photo('crest');await p.waitForTimeout(1050);await photo('drop');
   await tap('#pause');assert((await p.innerText('#map')).length);assert.equal((await save()).river,prior);
   console.log(width,'rapids PASS');assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await b.close()}
})();
