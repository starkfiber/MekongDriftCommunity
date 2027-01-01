const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:780}});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,230))});
 await p.goto('http://127.0.0.1:8698/mekongdrift');
 await p.waitForSelector('#voyageProof',{timeout:8000});
 await p.waitForFunction(()=>document.querySelector('#voyageProof').textContent.includes('treng  '),null,{timeout:120000});
 await p.screenshot({path:'.local/evidence/regatta/treng.jpg'});
 await p.waitForSelector('#voyageProof[data-status=done]',{timeout:360000});
 const rows=JSON.parse(await p.getAttribute('#voyageProof','data-result'));
 console.log(rows);assert.deepEqual(errors,[]);
 assert.deepEqual(rows.map(r=>r.id),['hau','bassac','cham','treng','islands','mun']);
 assert(rows.every(r=>r.metres===r.length&&r.steps>0));
 await p.screenshot({path:'.local/evidence/regatta/desktop.jpg'});
 }finally{await b.close()}
})();
