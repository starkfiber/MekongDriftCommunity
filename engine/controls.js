// Use one captured pointer per thumb. The latest contact wins, and lifting it
// returns to the other thumb. Context menus remain available in text fields.
export function helm(canvas,state,rotate,wake,onChange){
 const left=document.querySelector('#left'),right=document.querySelector('#right');
 const contacts=new Map(),keys=new Map();
 let last=0,shown=0;
 const racing=()=>state()==='run'||state()==='count';
 const side=key=>({ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1})[key];
 function input(){
   let best=-1,out=0;
   for(const {stamp,dir} of contacts.values())if(stamp>best){best=stamp;out=dir}
   for(const {stamp,dir} of keys.values())if(stamp>best){best=stamp;out=dir}
   return out;
 }
 function draw(){
   const d=input();if(d!==shown){shown=d;onChange(d)}left.classList.toggle('on',d<0);right.classList.toggle('on',d>0);
 }
 function clear(){keys.clear();contacts.clear();draw()}
 const block=e=>{if(racing()&&!e.target.closest('input,textarea,aside'))e.preventDefault()};
 for(const type of ['contextmenu','selectstart','dragstart'])document.addEventListener(type,block,{capture:true});
 for(const el of [canvas,left,right]){
   el.addEventListener('pointerdown',e=>{
     if(e.button!==0||(!racing()&&state()!=='shop'))return;
     if(e.cancelable)e.preventDefault();
     wake();
     const dir=el===left?-1:el===right?1:e.clientX<canvas.clientWidth/2?-1:1;
     contacts.set(e.pointerId,{stamp:++last,dir,x:e.clientX,home:dir,
       slide:el!==canvas&&e.pointerType==='touch'});
     try{el.setPointerCapture(e.pointerId)}catch{}
     draw();
   });
   el.addEventListener('pointermove',e=>{
     const c=contacts.get(e.pointerId);if(!c)return;
     if(state()==='shop'){rotate((e.clientX-c.x)*.013);c.x=e.clientX;return}
     // Hold the outside edge for its normal turn. Slide inwards to
     // countersteer with the same thumb, keeping the other on the brake.
     if(c.slide){
       const inward=(c.x-e.clientX)*c.home;
       const dir=inward>=30?-c.home:inward<=12?c.home:c.dir;
       if(dir!==c.dir){c.dir=dir;c.stamp=++last;draw()}
       return;
     }
     if(el!==canvas)return;
     const dx=e.clientX-canvas.clientWidth/2;
     if(Math.abs(dx)>12&&Math.sign(dx)!==c.dir){c.dir=-c.dir;c.stamp=++last;draw()}
   });
   el.addEventListener('lostpointercapture',e=>{contacts.delete(e.pointerId);draw()});
   for(const type of ['touchstart','touchmove'])el.addEventListener(type,block,{passive:false});
 }
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{contacts.delete(e.pointerId);draw()},{capture:true});
 window.addEventListener('blur',clear);
 window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
    if(!racing()||e.target.closest('input,textarea,select,dialog,aside,[contenteditable=true]'))return;
    const activate=e.code==='Space'||e.code==='Enter';
    const dir=activate?(e.target===left?-1:e.target===right?1:0):side(e.code);
    if(!dir)return;
    e.preventDefault();
    if(!e.repeat){keys.set(e.code,{stamp:++last,dir});draw()}
 });
 window.addEventListener('keyup',e=>{keys.delete(e.code);draw()});
 return {input,clear};
}
