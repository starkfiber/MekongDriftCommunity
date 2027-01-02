// Compare the displayed garage and route speeds against the handling update.
// Use real controls in a disposable profile and leave the user's save alone.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[],key='mekong.drift.v2';
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8500);
  const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const snap=name=>process.env.CAPTURE&&p.screenshot({path:process.env.CAPTURE+'/'+name+'.jpg'});
  await p.addInitScript(()=>localStorage.setItem('mekong.lang','en'));
  await p.goto(url);await p.click('#intro-race');await p.waitForSelector('#go');
  await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({index:0,build:{hull:0,engine:0,livery:1},engine:0,credits:450,best:{market:423},other:'keep'})),key);
  await p.reload();await p.click('#intro-race');await p.tap('#garage');
  const engine=i=>p.tap('#engineOptions button:nth-child('+(i+1)+')');
  await engine(2);
  assert.equal((await save()).credits,450);
  assert.match(await p.innerText('#engineHint'),/Tuned first/);
  const speeds=[];
  for(const i of [0,1,2,0,2]){
    await engine(i);
    speeds.push(await p.innerText('#engineHint'));
    if(i===1)await snap('tuned');
    assert.equal((await save()).build.engine,i);
  }
  await p.tap('#back');await p.reload();await p.click('#intro-race');await p.tap('#garage');
  const s=await save();
  assert.deepEqual([s.credits,s.engine,s.build.engine,s.other,s.best.market],[0,2,2,'keep',423]);
  console.log('PASS purchase order, reselect without charge, reload, old fields',speeds);
  await p.tap('#back');await p.goto(url+'#river=hau/6');await p.waitForSelector('#atlas[open]');
  await snap('estimate');
  const estimate=await p.innerText('#destination');
  console.log('Hậu 4032 m upstream, middle pace',estimate);
  assert.match(estimate,/~4 min/);
  assert.deepEqual(speeds,['95 km/h','104 km/h','113 km/h','95 km/h','113 km/h']);
  // A saved boat without fuel crawls. A new departure gets normal pace.
  await p.evaluate(k=>{
    const rec=JSON.parse(localStorage.getItem(k));
    rec.charts.hau={f:.8,sign:-1,fuel:0,taken:[],hp:100,coins:0,points:0};
    localStorage.setItem(k,JSON.stringify(rec));
  },key);
  await p.tap('#closeChart');await p.goto(url);await p.reload();await p.click('#intro-race');
  await p.waitForSelector('#go');await p.goto(url+'#river=hau');
  await p.waitForSelector('#atlas[open]');
  assert.equal(await p.inputValue('#pier'),'0.8');
  assert.match(await p.innerText('#destination'),/~8 min/);
  await p.selectOption('#pier','1');
  assert.match(await p.innerText('#destination'),/~4 min/);
  assert.equal((await save()).charts.hau.fuel,0);
  console.log('PASS empty tank resume, fresh pier estimate, saved fuel unchanged');
  await p.tap('#closeChart');await p.waitForURL(url);
  for(const link of ['#river=hau','#race','#watch']){
    const exit=link.startsWith('#river')?'#closeChart':'#exitRoom';
    for(let n=0;n<2;n++){
      await p.goto(url+link);await p.waitForSelector(exit);
      await p.tap(exit);await p.waitForURL(url);await p.waitForSelector('#go');
      await p.reload();await p.click('#intro-race');await p.waitForSelector('#go');
      assert.equal(p.url(),url);
      assert.equal(await p.locator('#atlas[open]').count(),0);
    }
  }
  console.log('PASS closed links stay closed on reload and can be opened again');
  await p.goto(url+'#lesson');await p.waitForSelector('#skipSchool');
  console.log('PASS dock links to lobby and practice');
  assert.deepEqual(errors,[]);
  console.log('PASS garage speed and route estimate');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
