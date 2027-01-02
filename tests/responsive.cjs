// Run against the local game on port 8696. CAPTURE is an optional screenshot directory.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const sizes=[[320,568],[375,740],[390,844],[568,320],[667,375],[844,390],[768,1024],[820,600],[980,520],[1024,576],[1280,720],[1440,900],[1920,1080],[2560,1080]];
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const faults=[];
try{
for(const touch of [false,true]){
 const p=await b.newPage({viewport:{width:1280,height:720},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'});
 p.setDefaultTimeout(12000);
 p.on('pageerror',e=>faults.push(e.message));
 await p.goto('http://127.0.0.1:8696/mekongdrift');await p.click('#intro-race');
 await p.waitForSelector('#loading',{state:'hidden'});
 async function check(stage,ids){
  for(const [width,height] of sizes.filter(([w])=>touch?w<=844:w>=768)){
   await p.setViewportSize({width,height});await p.waitForTimeout(250);
   const problems=await p.evaluate(ids=>{
    const issues=[];
    for(const id of ids){
     const el=document.querySelector('#'+id),r=el.getBoundingClientRect();
     if(!r.width||!r.height){issues.push(id+' hidden');continue}
     if(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1)issues.push(id+' clipped');
     if(!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(id+' blocked');
     if(el.scrollWidth>el.clientWidth+2)issues.push(id+' text');
    }
    if(ids.includes('pause')){
     const left=getComputedStyle(document.querySelector('#left svg')).transform;
     const right=getComputedStyle(document.querySelector('#right svg')).transform;
     if(new DOMMatrix(left).a>=0||new DOMMatrix(right).a<=0)issues.push('arrow direction');
    }
    return issues;
   },ids);
   console.log(width,height,touch?'touch':'mouse',stage,problems.join(',')||'OK');
   if(problems.length)faults.push([width,height,stage,problems]);
   if(process.env.CAPTURE&&(problems.length||[390,568,980,1280,1920].includes(width)))
     await p.screenshot({path:process.env.CAPTURE+'/'+stage+width+'.jpg'});
  }
 }
 await check('dock',['online','explore','garage','go','learn','king','solo']);
 await p.click('#online');await check('entry',['code','join','quick','anyCourse','exitRoom','watch','create']);
 await p.click('#create');await p.waitForSelector('#ready');
 await check('room',['ready','exitRoom','invite']);
 await p.click('#exitRoom');await p.click('#go');
 await p.waitForSelector('body[data-mode=run]');
 await check('drive',['pause','right','left','brake','gas','camera']);
 await p.close();
}
assert.deepEqual(faults,[]);
}finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
