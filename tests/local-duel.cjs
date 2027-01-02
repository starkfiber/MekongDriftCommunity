// Two complete stock Village runs, with only keyboard input in a fresh profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
  const p=await b.newPage({viewport:{width:1024,height:576}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('mekong.lang','en'));
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mekong.drift.v2')));
  const wait=mode=>p.waitForSelector('body[data-mode="'+mode+'"]',{timeout:65000});
  const enter=async id=>{
    assert.equal(await p.evaluate(()=>document.activeElement.id),id);
    await p.keyboard.press('Enter');
  };
  await p.goto(url);await p.waitForSelector('#king');
  await p.focus('#king');await enter('king');
  assert.match(await p.innerText('#go'),/Pilot 1/i);
  await p.focus('#go');await enter('go');
  for(const mode of ['pass','done']){
    await wait('run');await wait(mode);
    const s=await save(),title=await p.innerText('#headline');
    const stats=[s.best.village,s.credits,s.xp,s.marks.village,s.circuit.mask];
    console.log(mode,title,stats);
    if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/'+mode+'.jpg'});
    assert.match(title,mode==='pass'?/Pilot 1.*2035/i:/dead heat/i);
    assert.deepEqual(stats,mode==='pass'?[2035,137,130,1,1]:[2035,249,185,1,1]);
    await enter('again');
  }
  await wait('run');await p.keyboard.press('Escape');await wait('pause');
  await p.focus('#home');await enter('home');await wait('dock');
  assert.match(await p.innerText('#go'),/Pilot 1/i);
  await p.reload();await p.waitForSelector('#go');
  assert.equal((await save()).credits,249);
  assert.deepEqual(errors,[]);
  console.log('PASS two pilots, handoff focus, equal scores, one star, rematch start, exit, reload');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
