// Exercise old browser saves without sending a finish to a race server.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
async function check(){
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
   const page=await browser.newPage({viewport:{width:320,height:568}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base);await page.click('#intro-race');
   await page.waitForSelector('#rank');
   for(const [lang,marks,expected] of [
     ['en',[0],/3 to next/],['en',[7],/4 to next/],['en',[7,7,1],/5 to next/],
     ['en',[7,7,7,3],/1 to next/],['en',[7,7,7,7],/River ace/],
     ['vi',[7]],['km',[7]],['lo',[7]],['th',[7]]
   ]){
     await page.evaluate(({lang,marks})=>{
       const ids=['village','market','monsoon','night'];
       const entries=marks.map((m,i)=>[ids[i],m]);
       localStorage.setItem('mekong.lang',lang);
       localStorage.setItem('mekong.drift.v2',JSON.stringify({
         index:0,build:{hull:0,engine:0,livery:1},credits:0,
         best:Object.fromEntries(entries),marks:Object.fromEntries(entries)
       }));
     },{lang,marks});
     await page.reload();await page.click('#intro-race');
     await page.click('#rank');
     assert(await page.isVisible('#courseGoals'));
     assert(await page.isHidden('#circuit'));
     await page.click('#showCircuit');
     await page.waitForSelector('#circuitRoutes button');
     assert.equal(await page.locator('#circuitRoutes .stamped').count(),marks.length);
     if(expected)assert.match(await page.innerText('#licence'),expected);
     assert.equal(await page.locator('#circuit, #circuitRoutes button').evaluateAll(els=>
       els.every(el=>el.scrollWidth<=el.clientWidth+1)),true,lang);
     if(lang!=='en')assert.doesNotMatch(await page.innerText('#circuit'),/River circuit|Finish all four/);
     if(marks.length===4&&lang==='en')assert.match(await page.innerText('#circuitPrize'),/Next finish/);
     await page.waitForFunction(()=>document.querySelector('#target').textContent.length>0);
     assert(await page.isHidden('#week'));
     const original=await page.evaluate(()=>localStorage.getItem('mekong.drift.v2'));
     for(const id of ['showCircuit','showBoards','showGoals']){
       await page.click('#'+id);
       const section=await page.getAttribute('#'+id,'aria-controls');
       await page.waitForFunction(id=>document.activeElement.id===id,section);
       assert.equal(await page.getAttribute('#'+id,'aria-current'),'location');
       assert.equal(await page.locator('#'+section).evaluate(el=>{
         const page=el.parentElement.getBoundingClientRect(),r=el.getBoundingClientRect();
         return r.top<page.bottom&&r.bottom>page.top;
       }),true);
     }
     assert.equal(await page.evaluate(()=>localStorage.getItem('mekong.drift.v2')),original);
     console.log('PASS',lang,marks,'card fits, local boards only');
   }
   // Simulated response only, no network or official championship entry.
   await page.route('**/rooms',r=>r.fulfill({json:{ok:true,board:[],best:[],weekly:[{alias:'Pilot',points:999}]}}));
   await page.reload();await page.click('#intro-race');
   await page.click('#rank');
   await page.click('#showBoards');
   await page.click('#week',{timeout:5000});
   assert.match(await page.innerText('#ladder'),/999/);
   assert.deepEqual(errors,[]);
   console.log('PASS weekly tab responds to a cup-capable test fixture');
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
