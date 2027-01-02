// Play in a clean local profile. Read the visible game and send real browser
// inputs. No injected player state, debug clock or simulated game results.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
const screens=[[1366,768,'en'],[568,320,'vi'],[320,568,'km'],[390,844,'lo'],[844,390,'th']];
async function layout(p,stage){
  const faults=await p.evaluate(()=>{
    const errors=[], visible=[];
    for(const el of document.querySelectorAll(
      '#hud,.tools button,#guide,#lead,#standings,#message,#chart,#notice,#viewName,#cluster,'+
      '#brake,#gas,#left,#right,#raceSummary,#raceHelp,#info,#again,#home,#end')){
      const r=el.getBoundingClientRect();
      if(!r.width||!r.height||getComputedStyle(el).visibility==='hidden')continue;
      if(r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5)errors.push(el.id+' clipped');
      if(el.matches('button')&&(r.width<43.9||r.height<43.9||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))))errors.push(el.id+' target');
      if(el.scrollWidth>el.clientWidth+2)errors.push(el.id+' overflow');
      for(const [other,b] of visible){
        if(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)errors.push(el.id+' overlaps '+other.id);
      }
      visible.push([el,r]);
    }
    return errors;
  });
  assert.deepEqual(faults,[],stage);
}
async function drive(browser,[width,height,lang]){
  const touch=width<1000;
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  const snap=async label=>{
    if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/hud-'+lang+'-'+label+'.jpg'});
  };
  const wait=selector=>p.waitForSelector(selector);
  const key=k=>p.keyboard.press(k);
  const inspect=async label=>{await snap(label);await layout(p,lang+' '+label)};
  try{
    await p.addInitScript(code=>localStorage.setItem('mekong.lang',code),lang);
    await p.goto(url);await p.click('#intro-race');
    await p.click('#go');
    await wait('.racingHud[data-mode=count] #clock');
    await inspect('count');
    await wait('body[data-mode=run]');
    await wait('#message[data-tone=gain]');
    if(lang!=='en')assert.doesNotMatch(await p.innerText('#message'),/Clean/);
    if(lang!=='en')assert.doesNotMatch(await p.innerText('#guide'),/Left|Right|On line/);
    await inspect('gain');
    await key('KeyC');
    await wait('#viewName');
    assert(await p.isHidden('#guide'));
    await inspect('camera');
    await p.click('#extras');
    await wait('#fx');
    await inspect('tools');
    await p.click('#extras');
    await key('Escape');
    await wait('#raceSummary');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'again');
    assert(await p.isHidden('#info'));
    const score=await p.textContent('#score');
    assert((await p.innerText('#raceSummary')).includes(score));
    await inspect('pause');
    await key('Shift+Tab');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'raceHelp');
    await key('Enter');
    await wait('#info');
    assert.equal(await p.getAttribute('#raceHelp','aria-expanded'),'true');
    assert.equal(await p.locator('#info span').count(),6);
    await inspect('controls');
    await key('Tab');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'info');
    await key('End');
    await p.waitForTimeout(350);
    assert(await p.locator('#info').evaluate(el=>el.scrollTop+el.clientHeight>=el.scrollHeight-2));
    await key('Escape');
    await wait('.racingHud');
    if(touch)await p.tap('#brake');else await key('Space');
    await p.waitForFunction(()=>document.querySelector('#speed').textContent==='0');
    await p.waitForSelector('#guide');
    await inspect('stop');
    if(!touch)assert.match(await p.innerText('#guide'),/W/);
    if(touch)await p.tap('#gas');else await key('KeyW');
    await p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>20);
    if(touch){
      const client=await p.context().newCDPSession(p);
      const touches=await p.evaluate(()=>['brake','right'].map((name,id)=>{
        const r=document.getElementById(name).getBoundingClientRect();
        return {id,x:r.x+r.width/2,y:r.y+r.height/2};
      }));
      const send=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
      await send('touchStart',touches);
      await wait('#brake.drifting');
      touches[1].x-=40;
      await send('touchMove',touches);
      await wait('#left.on');
      await send('touchEnd',[]);
      await client.detach();
    }else{
      await p.keyboard.down('KeyD');await p.keyboard.down('Space');
      await wait('#brake.drifting');
      await p.keyboard.up('Space');await p.keyboard.up('KeyD');
    }
    await wait('#brake[aria-pressed=false]');
    await p.click('#pause');
    await wait('#raceHelp[aria-expanded=false]');
    await p.click('#home');
    await wait('#go');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,lang,'clock, callouts, camera, tools, pause, guide, stop, restart, drift and dock');
  }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
   for(const screen of screens){
     try{await drive(b,screen)}catch(error){console.error(screen,error);process.exitCode=1}
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
