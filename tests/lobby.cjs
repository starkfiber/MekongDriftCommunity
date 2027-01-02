// Use an isolated loopback server so the public queue starts empty.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
const sizes=[[1366,768],[390,844],[568,320],[320,568],[844,390],[820,600],[1024,576]];
const browsers=[],errors=[];
const capture=async(p,name)=>{
 if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/'+name+p.viewportSize().width+'.jpg'});
};
async function check(p,stage,selectors){
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height});
  await p.waitForTimeout(100);
  const issues=await p.evaluate(ids=>{
    const root=document.getElementById('lobby'),bad=[];
    if(root.scrollWidth>root.clientWidth+1)bad.push('horizontal scroll');
    for(const id of ids){
      const el=document.getElementById(id),r=el.getBoundingClientRect();
      if(r.width<43.9||r.height<43.9||r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||
         el.scrollWidth>el.clientWidth+2||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push(id);
    }
    return bad;
  },('exitRoom '+selectors).split(' '));
  if(issues.length||[1366,390,568].includes(width))await capture(p,stage);
  assert.deepEqual(issues,[],stage+' '+width+' '+issues.join(', '));
 }
}
async function run(){
 for(let i=0;i<2;i++)browsers.push(await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-renderer-backgrounding','--disable-background-timer-throttling']}));
 const page=async(i,lang='en')=>{
   const p=await browsers[i].newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
   p.setDefaultTimeout(12000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(lang=>localStorage.setItem('mekong.lang',lang),lang);
   await p.goto(base+'#race');await p.waitForSelector('#create');
   return p;
 };
 const host=await page(0),guest=await page(1);
 const setup='coursePrev courseNext create code join quick watch anyCourse';
 const room='invite ready';
 await check(host,'online',setup);
 const saveIndex=()=>host.evaluate(()=>JSON.parse(localStorage.getItem('mekong.drift.v2')).index);
 const original=await saveIndex();
 for(const name of ['market','monsoon','night','village','market']){
   await host.click('#courseNext');
   assert.equal(await host.getAttribute('#lobby','data-track'),name);
   assert.equal(await host.getAttribute('#riverLine','points'),await host.getAttribute('#routes [data-scene='+name+'] polyline','points'));
 }
 assert.equal(await saveIndex(),original);
 await host.click('#watch');
 await host.waitForSelector('#create');
 assert.match(await host.innerText('#netStatus'),/No public race/);
 await host.route('**/rooms',r=>r.abort());
 await host.click('#watch');await host.waitForSelector('#create');
 assert.match(await host.innerText('#netStatus'),/connection/);
 await host.unroute('**/rooms');
 assert.equal(await host.getAttribute('#lobby','data-track'),'market');
 await host.click('#anyCourse');
 assert.match(await host.innerText('#publicHint'),/All four/);
 await host.click('#quick');await host.waitForSelector('#cancelSearch');
 assert(!/Host/.test(await host.innerText('#names')));
 await check(host,'queue','cancelSearch');
 await host.click('#cancelSearch');
 assert.equal(await host.getAttribute('#anyCourse','aria-pressed'),'true');
 assert.equal(await host.getAttribute('#lobby','data-track'),'market');
 console.log('PASS 4 courses, empty and unavailable feeds, flexible queue, cancellation and preserved choice');
 await guest.fill('#code','ZZZZZZ');await guest.click('#join');
 await guest.waitForFunction(()=>/not found/.test(document.querySelector('#netStatus').textContent));
 assert.equal(await guest.inputValue('#code'),'ZZZZZZ');
 await check(guest,'missing',setup);
 await host.click('#create');await host.waitForSelector('#ready');
 await check(host,'private',room);
 const code=await host.innerText('#roomCode');
 // Slow the guest's join, keep polling slow until the indicator is captured,
 // then allow normal replies and confirm the indicator recovers.
 let slow=true;
 await guest.route('**/rooms',async r=>{
   if(slow)await new Promise(resolve=>setTimeout(resolve,750));
   await r.continue();
 });
 await guest.fill('#code',code);await guest.click('#join');await guest.waitForSelector('#ready');
 await guest.waitForSelector('#linkQuality[data-level=weak]');
 assert.match(await guest.innerText('#linkText'),/Weak/);
 await capture(guest,'weak');
 slow=false;
 await guest.waitForSelector('#linkQuality[data-level=good]');
 await guest.unroute('**/rooms');
 console.log('PASS weak connection after delayed join, then normal polling');
 assert.equal(await guest.getAttribute('#lobby','data-track'),'market');
 await guest.click('#ready');
 await host.waitForSelector('[data-mine=false][data-ready=true]');
 assert.match(await host.innerText('#readyCount'),/1\s*\/\s*2/);
 assert(await host.isHidden('#launch'));
 await host.click('#ready');await host.waitForSelector('#launch');
 await guest.waitForSelector('#readyCount[data-all=true]');
 assert(await guest.isHidden('#launch'));
 await check(host,'grid',room+' launch');
 await check(guest,'guest',room);
 await guest.context().setOffline(true);
 await guest.waitForSelector('#linkQuality[data-level=retry]');
 assert(await guest.locator('#ready').evaluate(el=>el.inert));
 assert.equal(await guest.getAttribute('#linkQuality','data-ping'),'');
 await check(guest,'offline','invite');
 await guest.context().setOffline(false);
 await guest.waitForSelector('#linkQuality[data-level=good]');
 assert.match(await guest.innerText('#linkText'),/Back online/);
 assert.equal(await guest.getAttribute('#ready','aria-pressed'),'true');
 assert.equal(await guest.innerText('#roomCode'),code);
 await guest.click('#ready');await host.waitForSelector('#launch',{state:'hidden'});
 await guest.click('#exitRoom');await host.click('#exitRoom');
 assert.equal(await saveIndex(),original);
 console.log('PASS missing room, host authority, guest Ready and reconnect, revoked Ready, saved course intact');
 // Watch in an isolated third window without taking a racing seat.
 await host.click('#online');await guest.click('#online');
 await host.click('#quick');await guest.click('#quick');
 for(const p of [host,guest])await p.waitForSelector('body[data-mode=run]');
 const spectator=await page(0),ops=[];
 spectator.on('request',r=>{if(r.url().endsWith('/rooms'))ops.push(r.postDataJSON().op)});
 await spectator.click('#watch');
 await spectator.waitForSelector('#follow');
 const pilot=await spectator.innerText('#onAir');
 assert.match(pilot,/LIVE/);
 await spectator.click('#follow');
 await spectator.waitForFunction(old=>document.querySelector('#onAir').textContent.includes(old?'P2':'P1'),pilot.includes('P1'));
 await capture(spectator,'spectate');
 await spectator.click('#stopFilm');await spectator.waitForSelector('#online');
 assert(ops.length>=2&&ops.every(op=>op==='watch'));
 console.log('PASS live public spectator changed pilots and exited without taking a seat');
 await spectator.close();await host.close();await guest.close();
 for(const lang of ['vi','km','lo','th']){
   const p=await page(0,lang);
   await check(p,lang+'-online',setup);
   await p.click('#create');await p.waitForSelector('#ready');
   await check(p,lang+'-private',room);
   await p.click('#exitRoom');await p.close();
   console.log('PASS',lang,'setup and room at seven sizes');
 }
 assert.deepEqual(errors,[]);
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>Promise.all(browsers.map(b=>b.close())));
