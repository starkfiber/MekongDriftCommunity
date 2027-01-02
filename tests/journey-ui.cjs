// Run against the loopback community build in an isolated Chrome profile.
// Exercise real finishes, once-only awards, and the return trip through Trophies.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
const key='mekong.drift.v2';

async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
   const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(15000);
   const save=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   const click=id=>page.click('#'+id);
   const view=id=>page.waitForSelector('body[data-mode="'+id+'"]',{timeout:145000});
   const shot=async name=>{
     if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/'+name+'.jpg',quality:90});
   };
   await page.goto(url);await page.click('#intro-race');
   await page.waitForSelector('#go');
   const old={index:0,credits:55,xp:480,best:{market:2200,monsoon:100,night:100},
     marks:{market:2},build:{hull:0,engine:0,livery:1},futureField:'keep'};
   await page.evaluate(([k,data])=>localStorage.setItem(k,JSON.stringify(data)),[key,old]);
   await page.reload();await page.click('#intro-race');
   await click('inspectCourse');
   assert.equal(await page.locator('#circuitRoutes .stamped').count(),3);
   assert.equal(await page.getAttribute('#circuitRoutes button:nth-child(2) .medals','aria-label'),'Stars 1/3');
   assert.equal((await save()).credits,55);
   await click('logGo');
   await view('done');
   const first=await save();
   assert(await page.isVisible('#raceDetails'));
   assert(await page.isVisible('#soloGain .payout'));
   assert(await page.isHidden('#splitTimes div:nth-child(4)'));
   assert(await page.isHidden('#film'));
   await page.focus('#raceDetails');
   await page.keyboard.press('Space');
   assert(await page.isVisible('#splitTimes div:nth-child(4)'));
   assert(await page.isVisible('#film'));
   await page.focus('#again');
   assert.equal(first.best.village,2035);
   assert.equal(first.best.market,2200);
   assert.equal(first.marks.market,2);
   assert.equal(first.credits,392);
   assert.equal(first.xp,610);
   assert.deepEqual(first.circuit,{mask:15,paid:true});
   assert.equal(first.futureField,'keep');
   assert.equal(await page.innerText('#soloGain .payout strong:first-child'),'+337 credits');
   assert.match(await page.innerText('#soloGain .extras'),/Circuit \+200/);
   assert.match(await page.innerText('#soloGain .level'),/Rank 2/);
   assert.equal(await page.evaluate(()=>document.activeElement.id),'again');
   await shot('bonus');
   console.log('PASS legacy save, +337 credits including +200, rank 2, XP 610, independent stars');
   await page.keyboard.press('Enter');
   await view('run');await view('done');
   const second=await save();
   assert.equal(await page.getAttribute('#raceDetails','aria-expanded'),'false');
   assert.equal(second.credits-first.credits,112);
   assert.equal(second.xp-first.xp,55);
   assert.equal(second.best.village,2035);
   assert.deepEqual(second.marks,first.marks);
   assert.equal(await page.locator('#soloGain .extras').count(),0);
   assert.doesNotMatch(await page.innerText('#soloGain'),/Personal best/);
   await shot('repeat');
   await click('advance');await view('run');
   assert.equal((await save()).index,1);
   await click('pause');
   assert(await page.isHidden('#splitTimes'));
   assert(await page.isHidden('#soloGain'));
   await click('home');await page.reload();await page.click('#intro-race');
   await click('rank');
   assert.equal(await page.innerText('#recordTitle'),'Floating Market');
   assert.equal((await save()).credits,504);
   await click('showCircuit');
   await page.click('#beyondCircuit button');
   assert.equal((await save()).index,4);
   await click('rank');
   assert(await page.isHidden('#boardRace'));
   assert(await page.isHidden('#leaders'));
   await click('logGo');await view('run');
   await click('pause');await click('end');await view('done');
   assert.match(await page.innerText('#splitTimes'),/Levels/);
   assert.doesNotMatch(await page.innerText('#dialog'),/undefined|NaN/);
   assert(await page.isHidden('#advance'));
   await click('again');await view('run');
   await click('pause');await click('home');
   assert.deepEqual(errors,[]);
   console.log('PASS repeat +112, +55 XP, no duplicate bonus or star, Next, pause, reload, Endless banking and retry');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
