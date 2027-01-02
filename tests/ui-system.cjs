// Run with the loopback review server and installed Chrome. No live accounts.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
const sizes=[[320,568],[390,844],[568,320],[768,1024],[820,600],[1024,576],[1366,768]];
const selected='#routes [aria-pressed=true]';

async function inspect(page,stage) {
  const faults=await page.evaluate(()=>{
    const issues=[];
    const box=el=>el.getBoundingClientRect();
    const visible=el=>el.offsetWidth && getComputedStyle(el).visibility!=='hidden';
    const view=document.querySelector('dialog[open]')||document;
    for(const b of view.querySelectorAll('button')){
      if(!visible(b))continue;
      const label=b.id||b.textContent.trim().slice(0,20);
      const r=box(b);
      if(r.width<43.99||r.height<43.99)issues.push(label+' small');
      if(b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2)issues.push(label+' overflow');
      if(document.body.dataset.mode==='dock'&&!view.open){
        if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)issues.push(label+' clipped');
        if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(label+' obscured');
      }
    }
    if(document.body.dataset.mode==='dock'&&!view.open){
      const title=document.querySelector('#title');
      if(box(title).bottom>box(document.querySelector('.launch')).top)issues.push('title overlaps courses');
      const name=document.querySelector('#routes [aria-pressed=true] b');
      if(box(name).width>box(name.parentElement).width-8)issues.push('course name clipped');
      for(const card of document.querySelectorAll('#routes button')){
        const medals=box(card.querySelector('.medals'));
        if(!medals.width)continue;
        for(const item of card.querySelectorAll('small,svg,b,span:not(.medals)')){
          const r=box(item);
          if(Math.min(medals.right,r.right)-Math.max(medals.left,r.left)>1&&
             Math.min(medals.bottom,r.bottom)-Math.max(medals.top,r.top)>1)
            issues.push(card.dataset.scene+' stars overlap '+item.tagName);
        }
      }
    }
    return issues;
  });
  if(faults.length)console.log('FAIL',stage,faults);
  return faults.length;
}

async function run(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  const errors=[];
  let failures=0;
  try{
    for(const lang of ['en','vi','km','lo','th']){
      const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
      p.setDefaultTimeout(12000);
      p.on('pageerror',e=>errors.push(e.message));
      await p.addInitScript(code=>localStorage.setItem('mekong.lang',code),lang);
      await p.goto(base);await p.click('#intro-race');
      await p.waitForSelector('#loading',{state:'hidden'});
      assert.equal(await p.getAttribute('html','lang'),lang);
      const focus=selector=>p.locator(selector).evaluate(el=>document.activeElement===el);
      const check=async stage=>{failures+=await inspect(p,lang+' '+stage)};
      for(const [width,height] of sizes){
        await p.setViewportSize({width,height});
        await check('solo '+width);
        await p.click('#king');
        await check('duel '+width);
        await p.click('#solo');
      }
      // The bottom action must work without scrolling the sheet into position.
      for(const [width,height] of [[568,320],[320,568]]){
        await p.setViewportSize({width,height});
        for(const [open,scroller,action,exit] of [
          ['#garage','#custom','#back','#back'],['#explore','#charts','#sail','#closeChart']
        ]){
          await p.click(open);
          for(const bottom of [false,true]){
            await p.locator(scroller).evaluate((el,end)=>el.scrollTop=end?el.scrollHeight:0,bottom);
            const hit=await p.locator(action).evaluate(el=>{
              const r=el.getBoundingClientRect();
              return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
            });
            assert(hit,lang+' '+action+' '+width+' bottom='+bottom);
          }
          await p.click(exit);
        }
      }
      await p.focus(selected);
      for(const course of ['market','monsoon','night','endless','village']){
        await p.keyboard.press('ArrowRight');
        assert.equal(await p.getAttribute(selected,'data-scene'),course);
        assert(await focus(selected));
        await check('picker '+course);
      }
      await p.keyboard.press('ArrowLeft');
      assert.equal(await p.getAttribute(selected,'data-scene'),'endless');
      await p.click('#next');
      const trace=await p.getAttribute(selected+' polyline','points');
      assert.equal(trace.split(' ').length,100);
      assert(!trace.includes('NaN'));
      await p.click('#online');
      await p.waitForSelector('#lobby');
      assert.equal(await p.getAttribute('#riverLine','points'),trace);
      await p.click('#exitRoom');
      assert(await focus('#online'));
      await p.focus('#garage');
      await p.keyboard.press('Enter');
      assert(await focus('#boatTab'));
      await check('garage');
      await p.click('#paintTab');
      assert(await p.isVisible('#paint button'));
      await check('paint');
      await p.click('#pilotTab');
      assert(!await p.isVisible('#paint button'));
      await check('pilot');
      await p.keyboard.press('Escape');
      assert(await focus('#garage'));
      await p.click('#lang');
      assert(await focus('#languageSheet [aria-pressed=true]'));
      await p.keyboard.press('Escape');
      assert(await focus('#lang'));
      await p.click('#fx');
      assert(await focus('#presets [aria-pressed=true]'));
      await p.keyboard.press('Escape');
      assert(await focus('#fx'));
      await p.click('#go');
      await p.waitForSelector('body[data-mode=count]');
      await p.keyboard.press('Escape');
      assert(await focus('#again'));
      assert.equal(await p.locator('.controlsGuide span').count(),6);
      if(lang!=='en')assert.doesNotMatch(await p.innerText('#info'),/Steer with|Blue arrows|Chain three|Brake to stop/);
      await check('pause');
      await p.keyboard.press('Enter');
      await p.waitForSelector('#pause');
      await p.click('#pause');
      await p.click('#home');
      assert(await focus('#go'));
      console.log(lang,'checked layouts, solo/duel, five courses, keyboard return and pause');
      await p.close();
    }
    assert.deepEqual(errors,[]);
    assert.equal(failures,0);
    console.log('PASS UI system');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
