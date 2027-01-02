// Loopback only. Test in disposable profiles without changing a player's save.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';

function luminance(rgb){
 const [r,g,b]=rgb.match(/\d+/g).slice(0,3).map(n=>{
   const c=n/255;
   return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
 });
 return .2126*r+.7152*g+.0722*b;
}
function checkInk(fg,bg){
 const a=luminance(fg),b=luminance(bg);
 const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 assert(ratio>=4.5,fg+' on '+bg+' = '+ratio);
 return ratio.toFixed(2);
}

async function run(){
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
 for(const lang of ['en','vi','km','lo','th']){
   const page=await b.newPage({viewport:{width:568,height:320},reducedMotion:'reduce'});
   page.setDefaultTimeout(7500);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(code=>localStorage.setItem('mekong.lang',code),lang);
   await page.goto(url);await page.click('#intro-race');
   await page.waitForSelector('#loading',{state:'hidden'});
   const key=k=>page.keyboard.press(k),focus=id=>page.focus('#'+id);
   const active=async id=>assert.equal(await page.evaluate(()=>document.activeElement.id),id);
   const snap=async name=>{
     if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/'+name+'-'+lang+'-568.jpg',quality:90});
   };
   assert.equal(await page.getAttribute('html','data-reduced'),'true');
   await focus('passCourse');await key('Enter');await key('f');
   assert(await page.isHidden('#settings'));
   if(['km','lo','th'].includes(lang))assert.doesNotMatch(await page.innerText('#ticket'),/Copy link|Local preview/);
   await key('Escape');await active('passCourse');
   await focus('garage');await key('Enter');
   await focus('pilotTab');await key('Space');
   if(['km','lo','th'].includes(lang))assert.doesNotMatch(await page.innerText('#custom'),/Drag|spin|Goggles/);
   await key('Escape');await active('garage');
   await focus('explore');await key('Enter');
   await page.locator('#charts').evaluate(e=>e.scrollTop=e.scrollHeight);
   await focus('pageRivers');await key('Enter');
   assert.equal(await page.locator('#charts').evaluate(e=>e.scrollTop),0);
   await key('Escape');await active('explore');
   await key('f');
   const options=await page.evaluate(()=>{
     const style=s=>getComputedStyle(document.querySelector(s));
     const action=style('#presets [aria-pressed=true]');
     return {bg:style('#settings').backgroundColor,fg:style('#presetHint').color,
       gold:action.backgroundImage.match(/rgb\([^)]+\)/g),ink:action.color,ring:action.outlineWidth,
       transitions:action.transitionDuration};
   });
   assert.equal(options.ring,'3px');
   assert.equal(options.transitions,'0s');
   assert.equal(options.gold.length,2);
   const ratios=[checkInk(options.fg,options.bg),...options.gold.map(c=>checkInk(options.ink,c))];
   await snap('focus');
   await focus('closeFx');await key('Shift+Tab');await active('motion');
   await key('Tab');await active('closeFx');await key('f');await active('fx');
   await focus('go');await key('Enter');
   await page.waitForSelector('body[data-mode=run]');
   for(const [id,button] of [['right','Space'],['left','Enter']]){
     await focus(id);
     await page.keyboard.down(button);
     assert(await page.isVisible('#'+id+'.on'));
     await page.keyboard.up(button);
     assert(!await page.isVisible('#'+id+'.on'));
     assert.equal(await page.getAttribute('#brake','aria-pressed'),'false');
   }
   await page.keyboard.down('ArrowLeft');
   assert(await page.isVisible('#left.on'));
   await key('f');
   assert(!await page.isVisible('#left.on'));
   await page.keyboard.up('ArrowLeft');
   await page.keyboard.down('ArrowRight');
   assert(!await page.isVisible('#right.on'));
   await page.keyboard.up('ArrowRight');
   await key('Escape');await active('extras');
   await key('Space');assert.equal(await page.getAttribute('#extras','aria-expanded'),'true');
   const dots=await page.locator('#extras').evaluate(el=>{
     const s=getComputedStyle(el);
     return {ink:s.color,fill:s.backgroundImage.match(/rgb\([^)]+\)/g)};
   });
   assert.deepEqual(dots.fill,options.gold);
   for(const c of dots.fill)checkInk(dots.ink,c);
   await snap('tools');
   await key('Escape');await active('extras');
   assert.equal(await page.getAttribute('#extras','aria-expanded'),'false');
   assert.equal(await page.getAttribute('#brake','aria-pressed'),'false');
   await key('Escape');await active('again');
   await key('f');await key('Escape');
   assert(await page.evaluate(()=>{
     const e=document.activeElement,r=e.getBoundingClientRect();
     return e.tagName==='BUTTON'&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }),'pause focus is exposed');
   await focus('home');await key('Enter');await active('go');
   assert.deepEqual(errors,[]);
   console.log('PASS',lang,'panels, scroll reset, focus, motion, input isolation, contrast',ratios);
   await page.close();
 }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
