// One local private room. Separate windows and browser stores for all five roles.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift#race';
async function run(){
 const chrome=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
 const errors=[];
 try{
  const pages=[];
  for(const [width,height] of [[568,320],[320,568],[390,844],[844,390],[667,375]]){
   const p=await chrome.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(16000);p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);await p.waitForSelector('#create');pages.push(p);
  }
  const [host,next,,,late]=pages;
  await host.click('#create');await host.waitForSelector('#ready');
  const code=await host.innerText('#roomCode');
  for(const p of pages.slice(1)){
    await p.fill('#code',code);await p.click('#join');
    if(p!==late)await p.waitForSelector('#ready');
  }
  await late.waitForFunction(()=>/four boats/.test(document.querySelector('#netStatus').textContent));
  assert.equal(await late.inputValue('#code'),code);
  for(const p of pages.slice(0,4))await p.click('#ready');
  await host.waitForSelector('#launch');
  for(const p of pages.slice(0,4)){
    await p.waitForSelector('#readyCount[data-all=true]');
    assert.equal(await p.locator('#names .row').count(),4);
    assert.equal(await p.isVisible('#launch'),p===host);
    const bad=await p.evaluate(()=>{
      const lobby=document.querySelector('#lobby');
      const list=['#exitRoom','#ready','#invite','#launch','#names .row:last-child'];
      const issues=list.filter(s=>{
        const el=document.querySelector(s),r=el.getBoundingClientRect();
        return !el.hidden&&(!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||r.top<0||r.bottom>innerHeight+1);
      });
      if(lobby.clientWidth<lobby.scrollWidth-1)issues.push('scroll');
      return issues;
    });
    if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/full'+p.viewportSize().width+'.jpg'});
    assert.deepEqual(bad,[],p.viewportSize().width+': '+bad);
  }
  console.log('PASS four seats, full-room refusal, one host, four responsive layouts');
  await host.click('#exitRoom');
  await next.waitForSelector('#launch');
  assert.match(await next.innerText('#names [data-mine=true]'),/Host/);
  await late.click('#join');await late.waitForSelector('#ready');
  await next.waitForSelector('#launch',{state:'hidden'});
  await late.click('#ready');await next.waitForSelector('#launch');
  console.log('PASS next host, late guest uses retained code, launch waits for replacement pilot');
  for(const p of pages.slice(1))await p.click('#exitRoom');
  assert.deepEqual(errors,[]);
 }finally{await chrome.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
