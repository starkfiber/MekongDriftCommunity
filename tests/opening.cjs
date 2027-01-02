const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base='http://127.0.0.1:'+Number(process.env.PORT||8696)+'/mekongdrift';
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
 for(const [width,height,lang] of [[1280,720,'en'],[390,844,'en'],[844,390,'vi'],[320,568,'km'],[568,320,'th'],[768,1024,'lo']]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<900,isMobile:width<900,reducedMotion:lang==='km'?'reduce':'no-preference'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(6500);
 await p.addInitScript(l=>{
   localStorage.setItem('mekong.lang',l);
   window.tracks=[];
   const AudioElement=Audio;
   window.Audio=class extends AudioElement{constructor(src){super(src);window.tracks.push(this)}};
 },lang);
 await p.goto(base);
 const hit=id=>width<900?p.tap(id):p.click(id);
 await p.waitForSelector('#intro-race');
 const faults=await p.evaluate(()=>{
  const bs=[...document.querySelectorAll('#opening button')];
  return bs.filter((b,i)=>{
   const r=b.getBoundingClientRect();
   return r.width<44||r.height<43.9||r.left<0||r.right>innerWidth+1||r.bottom>innerHeight||b.scrollWidth>b.clientWidth+2||bs.slice(i+1).some(x=>{
    const t=x.getBoundingClientRect();return Math.min(r.right,t.right)-Math.max(r.left,t.left)>1&&Math.min(r.bottom,t.bottom)-Math.max(r.top,t.top)>1
   });
  }).map(b=>[b.id||b.outerHTML.slice(0,60),b.clientWidth,b.scrollWidth]);
 });
 console.log(width,lang,'layout',faults);
 assert.deepEqual(faults,[]);
 for(const id of ['vn','kh','la','th']){
   await hit('[data-region='+id+']');
   await p.waitForFunction(id=>window.tracks.some(t=>t.currentSrc.endsWith('/'+id+'.mp3')&&!t.paused&&t.currentTime>0),id);
   assert.equal(await p.evaluate(()=>window.tracks.filter(t=>!t.paused).length),1);
   await hit('#intro-map');await p.waitForSelector('#atlas[open]');
   const n=await p.evaluate(()=>[...document.querySelectorAll('#rivers button')].findIndex(b=>b.getAttribute('aria-pressed')==='true'));
   assert.equal(n,{vn:0,kh:18,la:21,th:22}[id]);
   await hit('#closeChart');
 }
 await hit('#introMusic');
 await hit('[data-region=vn]');
 assert(await p.evaluate(()=>window.tracks.every(t=>t.paused)));
 await hit('[data-tool=fx]');await hit('#closeFx');
 assert(await p.evaluate(()=>document.activeElement.dataset.tool==='fx'));
 await hit('[data-tool=rank]');await hit('#closeLog');
 await hit('[data-tool=lang]');await p.keyboard.press('Escape');
 await hit('#intro-tool');await hit('#back');
 await hit('#intro-world');await hit('#exitRoom');
 await hit('#intro-race');await hit('#introBack');
 assert(await p.isVisible('#opening'));
 await hit('#intro-map');await hit('#sail');await p.waitForSelector('#anchorBoat');
 assert(await p.isHidden('#opening'));
 assert.deepEqual(errors,[]);
 console.log('PASS',width,'music, navigation, language, free roam, garage, multiplayer');
 await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
