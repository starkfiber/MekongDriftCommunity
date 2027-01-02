// Desktop Chrome only. The touch runs use synthetic multi-touch via CDP.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:'+Number(process.env.PORT||8696);
const output=process.env.CAPTURE;

async function run(browser,width,height,language,touch){
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'no-preference'});
  const errors=[];
  page.setDefaultTimeout(9500);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(lang=>localStorage.setItem('mekong.lang',lang),language);
  const key=page.keyboard;
  const click=id=>page.locator('#'+id).click();
  const focus=id=>page.locator('#'+id).focus();
  const save=()=>page.evaluate(()=>localStorage.getItem('mekong.drift.v2'));
  const shot=async name=>{
    if(output)await page.screenshot({path:output+'/'+name+width+'.jpg',quality:91});
  };
  const see=async cue=>{
    await page.waitForSelector('#coach[data-cue="'+cue+'"]');
    const issues=await page.evaluate(()=>{
      const faults=[];
      for(const el of document.querySelectorAll('#coach,#skipSchool,#left,#right,#brake,#gas,#pause')){
        const b=el.getBoundingClientRect();
        if(b.width<43.9||b.height<43.9||b.left<0||b.right>innerWidth+.5||b.bottom>innerHeight+.5||b.top<0||el.scrollWidth>el.clientWidth+1)
          faults.push(el.id+' clipped');
        if(el.tagName==='BUTTON'&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
          faults.push(el.id+' blocked');
      }
      return faults;
    });
    assert.deepEqual(issues,[],cue+' '+issues);
  };
  try{
    await page.goto(base+'/mekongdrift');
    await focus("intro-race");await key.press("Enter");
    await page.waitForSelector('#loading',{state:'hidden'});
    await page.waitForTimeout(290);
    await shot('start');
    await focus('jumpRace');await key.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'go');
    assert.equal(await page.getAttribute('#sound','aria-pressed'),'false');
    await key.press('f');
    await click('engineAudio');
    assert.equal(await page.getAttribute('#sound','aria-pressed'),'true');
    await focus('motion');await key.press('Space');
    assert.equal(await page.getAttribute('html','data-reduced'),'true');
    await shot('options');
    await key.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'closeFx');
    await key.press('Escape');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'fx');
    await click('sound');
    assert.equal(await page.getAttribute('#engineAudio','aria-pressed'),'false');
    await page.goto(base+'/mekongdrift#course=market');
    await page.waitForSelector('#routes [data-scene=market][aria-pressed=true]');
    await page.reload();await page.click('#intro-race');
    await page.waitForSelector('#loading',{state:'hidden'});
    assert.equal(await page.getAttribute('html','data-reduced'),'true');
    assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.launch')).animationName),'none');
    const before=await save();
    await focus('learn');await key.press('Enter');await see('turn');
    await key.press('Escape');await page.waitForSelector('#again');
    await key.press('Enter');await see('turn');
    const client=await page.context().newCDPSession(page);
    const point=async(id,k)=>{
      const b=await page.locator('#'+id).boundingBox();
      return {id:k,x:b.x+b.width/2,y:b.y+b.height/2};
    };
    const left=await point('left',1),right=await point('right',2),brake=await point('brake',3);
    const send=(...touchPoints)=>client.send('Input.dispatchTouchEvent',{type:touchPoints.length?'touchStart':'touchEnd',touchPoints});
    await key.press('ArrowRight');
    await see('turn');
    if(touch)await send(left);else await key.down('a');
    await see('straight');
    if(touch)await send();else await key.up('a');
    await see('brake');
    if(touch)await page.tap('#brake');else await key.press('Space');
    await see('go');
    assert.equal(await page.innerText('#speed'),'0');
    const resume=()=>touch?page.tap('#gas'):key.press('w');
    await resume();
    await see('drift');
    await shot('drift');
    if(touch){
      await send(brake);await send(brake,right);
    }else{
      await key.press('Space');await see('reset');await resume();await see('drift');
      await key.down('ArrowRight');await key.down('Space');
    }
    await see('release');
    if(touch)await send();else{await key.up('Space');await key.up('ArrowRight')}
    await see('bank');await see('recover');
    await shot('bank');
    if(touch)await send(left);else await key.down('ArrowLeft');
    await see('settle');
    if(touch)await send();else await key.up('ArrowLeft');
    await page.waitForSelector('body[data-mode=done]');
    await shot('complete');
    assert.equal(await save(),before);
    assert.equal(await page.evaluate(()=>localStorage.getItem('mekong.ui.practice')),'4');
    await key.press('Enter');await page.waitForSelector('body[data-mode=count]');
    assert.equal(JSON.parse(await save()).index,1);
    await key.press('Escape');await click('home');
    await page.goto(base+'/mekongdrift#lesson');
    await page.reload();
    await see('turn');
    await click('skipSchool');
    await page.waitForSelector('body[data-mode=count]');
    assert(!page.url().includes('#lesson'));
    assert.equal(await save(),before);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,language,touch?'emulated touch':'keyboard','four moves, settings, pause, unchanged save, return, skip');
  }catch(e){
    console.log(width,await page.innerText('body').catch(()=>''),errors);await shot('fault');throw e;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    for(const setup of [[1366,768,'en',false],[390,844,'vi',true],[568,320,'en',true],[320,568,'km',true],[844,390,'th',true],[768,1024,'lo',true]])
      await run(browser,...setup);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
