const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:'+Number(process.env.PORT||8696);
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720}});
  p.setDefaultTimeout(14000);
  await p.goto(base+'/mekongdrift');await p.click('#intro-race');
  const shot=name=>process.env.CAPTURE&&p.screenshot({path:process.env.CAPTURE+'/'+name+'.jpg',quality:90});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.click('#go');await p.waitForSelector('body[data-mode=run]');
  await p.waitForFunction(()=>parseInt(document.querySelector('#distance').textContent)<=12);
  await p.keyboard.down('d');await p.keyboard.down('Space');
  await p.waitForTimeout(207);
  await p.keyboard.up('Space');await p.keyboard.up('d');
  await p.waitForSelector('#driftGauge.ready');
  await p.waitForFunction(()=>document.querySelector('#message').innerText.includes('Drift'));
  console.log('Gate',await p.innerText('#message'),await p.innerText('#guide'));
  assert.match(await p.innerText('#message'),/Drift \+180/);
  assert.match(await p.innerText('#guide'),/Straighten/);
  await shot('release');
  await p.waitForFunction(()=>document.querySelector('#message').innerText.includes('Clean exit'));
  console.log('Exit',await p.innerText('#message'),await p.innerText('#score'));
  assert.match(await p.innerText('#message'),/Clean exit \+40/);
  assert.equal(Number(await p.innerText('#score')),220);
  await shot('exit');
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
