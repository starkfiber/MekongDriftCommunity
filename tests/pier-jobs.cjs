const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:'+Number(process.env.PORT||8696);
const url=base+'/mekongdrift';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const shot=name=>process.env.CAPTURE&&p.screenshot({path:process.env.CAPTURE+'/'+name+'.jpg',quality:92});
  p.setDefaultTimeout(18000);
  const mode=m=>p.waitForSelector('body[data-mode='+m+']');
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mekong.drift.v2')));
  const open=async hash=>{
   await p.goto(base+'/world');
   await p.evaluate(()=>localStorage.setItem('mekong.lang','en'));
   await p.goto(url+hash);
   await p.waitForSelector('#atlas[open]');
  };
  for(const tryNo of [1,2,3]){
   if(tryNo===2)await p.setViewportSize({width:390,height:844});
   if(tryNo===3)await p.setViewportSize({width:844,height:390});
   await open('#village=krongno.3.0.rescue');
   await p.click('[data-sign="1"]');
   assert.equal(await p.inputValue('#job'),'rescue');
   await p.click('#sail');await mode('run');
   await p.waitForFunction(()=>document.querySelector('#guide').innerText.includes('orange'));
   if(tryNo===1){
    await p.keyboard.press('Escape');await mode('pause');
    assert(await p.isHidden('#turnAround'));
    await p.click('#again');await mode('run');
   }
   await p.waitForTimeout(1500);await shot('approach'+tryNo);
   if(tryNo===3){
    await p.waitForFunction(()=>parseFloat(document.querySelector('#clock').innerText)<100);
    await p.keyboard.down('a');await p.waitForTimeout(1440);await p.keyboard.up('a');
   }
   await p.waitForFunction(m=>document.querySelector('#guide').innerText.includes(m),tryNo===3?'missed':'Aboard');
   await shot('pickup'+tryNo);
   await mode('done');
   const state=await save(),text=await p.innerText('#info');
   console.log('receipt',tryNo,text,state.credits,state.jobs);
   assert.equal(state.jobs.length,1);
   assert.match(text,tryNo===1?/\+65.*\+20/:tryNo===2?/✓/:/Try again/);
   if(tryNo>1)assert.doesNotMatch(text,/\+65|\+20/);
   if(tryNo===3)assert.doesNotMatch(text,/✓/);
   await shot('receipt'+tryNo);
   if(tryNo===3){
     assert.equal(await p.innerText('#again'),'Try again');
     await p.keyboard.press('Enter');await p.waitForSelector('#atlas[open]');
     assert.equal(await p.inputValue('#job'),'rescue');
     assert.equal(await p.inputValue('#pier'),'0.92316');
     assert.equal(await p.getAttribute('[data-sign="1"]','aria-pressed'),'true');
     await shot('retry');
     assert.deepEqual(await save(),state);
     console.log('PASS Enter restores the missed job, pier and direction without writing');
   }
  }
  await open('#river=hau/0');
  await p.selectOption('#job','cup');
  await p.click('#sail');await mode('run');await p.waitForTimeout(2300);
  await shot('cup');
  assert.match(await p.innerText('#score'),/⚑/);
  await p.keyboard.press('Escape');await mode('pause');
  assert(await p.isHidden('#turnAround'));
  const before=(await save()).pace;
  await p.click('#pace');assert.equal((await save()).pace,before);
  console.log('PASS Cup pause, route and pace protection');
  // A saved position just short of the pier still permits deliveries.
  await p.goto(base+'/world');
  await p.evaluate(()=>{
   const key='mekong.drift.v2',save=JSON.parse(localStorage.getItem(key));
   save.charts.krongno={f:.99,sign:1,hp:98,coins:0};
   localStorage.setItem(key,JSON.stringify(save));
  });
  await open('#river=krongno');
  assert.equal(await p.locator('#job option[value=rescue]').count(),0);
  assert.equal(await p.locator('#job option[value=freight]').count(),1);
  console.log('PASS short saved approach keeps freight and omits rescue');
  await p.setViewportSize({width:390,height:844});
  await open('#river=krongno/0/rapids');
  assert.equal(await p.inputValue('#job'),'rapids');
  await p.click('#sail');await mode('run');
  await p.waitForFunction(()=>document.querySelector('#guide').innerText.includes('▶'));
  await shot('drop');
  await p.waitForFunction(()=>document.querySelector('#guide').innerText.includes('⚑'));
  assert.match(await p.innerText('#guide'),/m/);
  assert.deepEqual(errors,[]);
  console.log('PASS Falls cue on approach and distant next flag, no page errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
