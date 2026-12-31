// Start the local review game with PORT=8696. Two separate browser processes,
// two storage partitions. No external messaging app or real contacts involved.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:8696/mekongdrift';

async function play() {
  const browsers=[], pages=[], errors=[], operations=[[],[]];
  try {
    for (const i of [0,1]) {
      const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
      browsers.push(browser);
      const p=await browser.newPage({viewport:i?{width:375,height:740}:{width:1220,height:760},isMobile:!!i,hasTouch:!!i});
      pages.push(p);
      p.setDefaultTimeout(16000);
      p.on('pageerror',error=>errors.push(error.message));
      p.on('request',r=>{if(r.url().endsWith('/rooms'))operations[i].push(r.postDataJSON().op)});
      await p.addInitScript(()=>Object.defineProperty(navigator,'share',{value:async data=>{window.message=data}}));
    }
    const [host,guest]=pages;
    const count=(i,op)=>operations[i].filter(x=>x===op).length;
    const crew=p=>p.waitForSelector('#names .row:nth-child(2)');
    const running=p=>p.waitForSelector('body[data-mode=run]');
    await host.goto(base+'#race');
    await host.click('#create');
    await host.click('#sendRoom');
    const {text,url}=await host.evaluate(()=>window.message);
    const code=await host.innerText('#roomCode');
    assert.equal(url,base+'?room='+code+'#room='+code);
    assert(text.includes(code));
    await guest.goto(base+'#race');
    await guest.locator('#code').evaluate((el,message)=>{
      const clipboardData=new DataTransfer();
      clipboardData.setData('text/plain',message);
      el.dispatchEvent(new ClipboardEvent('paste',{clipboardData,cancelable:true}));
    },text+'\n'+url.split('#')[0]);
    assert.equal(await guest.inputValue('#code'),code);
    await guest.tap('#join');
    await Promise.all(pages.map(crew));
    await guest.tap('#ready');
    await host.waitForSelector('[data-mine=false][data-ready=true]');
    await guest.reload();
    await crew(guest);
    assert.equal(await guest.getAttribute('#ready','aria-pressed'),'true');
    // Simulate returning from a chat app to the bare URL in the same tab.
    await host.goto(base);
    await crew(host);
    assert.equal(await host.innerText('#roomCode'),code);
    assert.equal(await host.locator('#names .row').count(),2);
    assert.equal(count(0,'create'),1);
    assert.equal(count(0,'join'),0);
    assert.equal(count(1,'join'),1);
    console.log('PASS pasted share, guest Ready and host ownership survive reload with two seats');
    await guest.context().setOffline(true);
    await guest.waitForSelector('#linkQuality[data-level=retry]');
    await guest.waitForTimeout(5500);
    assert(await guest.isVisible('#seats'));
    assert(await guest.locator('#ready').evaluate(el=>el.inert));
    await guest.context().setOffline(false);
    await guest.waitForSelector('#linkQuality[data-level=good]');
    assert.equal(await guest.getAttribute('#ready','aria-pressed'),'true');
    assert.equal(count(1,'ready'),1);
    console.log('PASS offline and online, Ready preserved without resending');
    await host.click('#ready');
    await host.click('#launch');
    await Promise.all(pages.map(running));
    await guest.waitForFunction(()=>+document.querySelector('#speed').textContent>15);
    await guest.tap('#brake');
    await guest.waitForFunction(()=>document.querySelector('#speed').textContent==='0');
    await guest.waitForTimeout(700);
    await guest.reload();
    await running(guest);
    await guest.waitForTimeout(900);
    assert.equal(await guest.innerText('#speed'),'0');
    assert.equal(count(1,'join'),1);
    assert.equal(count(0,'start'),1);
    await guest.tap('#gas');
    await guest.waitForFunction(()=>+document.querySelector('#speed').textContent>15);
    console.log('PASS braking through a race reload, Go resumes, no duplicate join or start');
    for(const p of pages) {
      await p.click('#pause');
      await p.click('#home');
      await p.waitForSelector('body[data-mode=dock]');
      assert(!p.url().includes('room='));
      assert(await p.evaluate(()=>!sessionStorage.getItem('mekong.race.handoff')));
    }
    assert.deepEqual(errors,[]);
  } finally {
    await Promise.all(browsers.map(b=>b.close()));
  }
}
play().catch(e=>{console.error(e);process.exitCode=1});
