import * as T from '../game/vendor/three.module.min.js';

// Fictional catches, local to this cast. The host owns rewards and saves.
export function fishing({scene,boat,region,t,round,rare,onCatch,side=1}){
 const colours={vn:0xffb03b,kh:0xe7885b,la:0x79dbc8,th:0xbc9bff};
 const names={
   vn:t('Delta goldfin','Cá vây vàng'),
   kh:t('Copperback','Cá lưng đồng'),
   la:t('Jade darter','Cá ngọc bích'),
   th:t('Violet runner','Cá vây tím')
 };
 const root=new T.Group(),float=new T.Group(),fish=new T.Group();
 const resources=new Set();
 const keep=o=>{resources.add(o);return o};
 const sphere=keep(new T.SphereGeometry(1,14,9));
 const fin=keep(new T.ConeGeometry(1,1,4));
 const detail=keep(new T.MeshStandardMaterial({color:rare?0xffdb33:colours[region],roughness:.35,metalness:.3}));
 const pearl=keep(new T.MeshBasicMaterial({color:0xfff5c8}));
 const red=keep(new T.MeshBasicMaterial({color:0xff4023}));
 const dark=keep(new T.MeshBasicMaterial({color:0x112932}));
 function part(parent,shape,material,x,y,z,a,b,c){
   const mesh=new T.Mesh(shape,material);
   mesh.position.set(x,y,z);mesh.scale.set(a,b,c);
   parent.add(mesh);return mesh;
 }
 part(float,sphere,pearl,0,0,0,.119,.186,.119);
 part(float,sphere,red,0,.094,0,.128,.14,.128);
 part(float,sphere,dark,0,.246,0,.022,.184,.022);
 part(float,sphere,pearl,0,.427,0,.046,.085,.046);

 part(fish,sphere,detail,0,0,0,.52,.21,.122);
 part(fish,sphere,pearl,0,-.109,0,.41,.111,.098);
 part(fish,fin,detail,-.06,.19,0,.16,.21,.046);
 const tail=part(fish,fin,detail,.57,0,0,.24,.33,.049);
 tail.rotation.z=Math.PI/2;
 for(const z of [-1,1]){
   part(fish,sphere,dark,-.347,.047,.089*z,.035,.035,.02);
   part(fish,fin,detail,.01,-.05,.13*z,.11,.21,.04).rotation.z=1;
 }
 if(rare)fish.scale.setScalar(1.28);
 root.add(float,fish);
 const ring=keep(new T.RingGeometry(.946,1,40));
 const rings=[0,1,2].map(()=>{
   const mat=keep(new T.MeshBasicMaterial({color:0xe9fff7,transparent:true,depthWrite:false,side:T.DoubleSide}));
   const mesh=part(root,ring,mat,0,0,0,1,1,1);
   mesh.rotation.x=-Math.PI*.5;
   return mesh;
 });
 const lineGeometry=keep(new T.BufferGeometry());
 const linePoints=new T.BufferAttribute(new Float32Array(13*3),3).setUsage(T.DynamicDrawUsage);
 lineGeometry.setAttribute('position',linePoints);
 const line=new T.Line(lineGeometry,keep(new T.LineBasicMaterial({color:0xfff5cc,transparent:true,opacity:.84})));
 line.frustumCulled=false;root.add(line);
 const heading=new T.Euler(0,boat.rotation.y,0);
 const rail=new T.Vector3(side*.68,.69,-.56).applyEuler(heading);
 const spot=new T.Vector3(side*2.62,0,-4.9).applyEuler(heading);
 const reduced=document.documentElement.dataset.reduced==="true";
 const biteAt=2+Math.random()*2,windowLength=2.4;
 let time=0,phase='ready',hookedAt=0;
 const panel=document.createElement('div');
 panel.id='angling';
 panel.style.cssText='position:fixed;left:50%;bottom:max(12px,env(safe-area-inset-bottom),4vh);transform:translateX(-50%);width:min(92vw,362px);padding:12px 14px 14px;background:#03282ef5;color:#fff7db;border:1px solid #e9ffde55;border-radius:22px;box-shadow:0 7px 28px #021c2388;z-index:50;pointer-events:auto;text-align:center';
 panel.innerHTML=`<div role="status" aria-live="polite"></div>
 <div style="height:4px;overflow:hidden;border-radius:4px;background:#235054;margin:9px 1px 12px"><div style="height:100%;background:#79efcf;transform-origin:left"></div></div>
 <div style="display:grid;grid-template-columns:2fr 3fr;gap:10px">
 <button type="button" id="fishCancel" style="height:46px;padding:0 5px"></button>
 <button type="button" id="fishReel" disabled style="height:46px;padding:0 5px;color:#082729;background:#ffca56;opacity:.55"></button></div>`;
 if(round){const counter=document.createElement("strong");counter.textContent=round;panel.append(counter)}
 const label=panel.firstElementChild,bar=panel.children[1].firstElementChild;
 const cancel=panel.querySelector('#fishCancel'),reel=panel.querySelector('#fishReel');
 cancel.textContent=t('Cancel','Hủy');
 reel.textContent=t('Reel in','Kéo cần');
 label.textContent=t('Watch the float…','Để ý phao…');
 cancel.onclick=()=>finish(null,true);
 reel.onclick=()=>{
   if(phase!=='bite')return;
   phase='hooked';hookedAt=time;
   label.textContent=names[region];
   reel.disabled=true;
   reel.textContent=t('Caught!','Câu được rồi!');
   cancel.disabled=true;
 };
 function dispose(){
   if(phase==='closed')return;
   phase='closed';panel.remove();root.removeFromParent();
   for(const item of resources)item.dispose();
 }
 function finish(result,cancelled=false){
   if(phase==='closed')return;
   dispose();onCatch(result,cancelled,result?Math.round(900-540*(hookedAt-biteAt)/windowLength)+(rare?250:0):0);
 }
 function cast(){
   if(phase!=='ready')return;
   phase='wait';scene.add(root);document.body.append(panel);update(0);
 }
 function update(dt){
   if(phase==='closed'||phase==='ready')return;
   time+=Math.min(.1,Math.max(0,dt));
   if(phase==='wait'&&time>=biteAt){
     phase='bite';reel.disabled=false;reel.style.opacity='1';
     label.textContent=t('A bite! Reel now!','Cá cắn câu! Kéo ngay!');
     bar.style.background='#ffca56';
   }
   const bite=phase==='bite',hooked=phase==='hooked';
   const pull=hooked?(time-hookedAt)/1.1:0;
   if(pull>=1)return finish(names[region]);
   if(bite&&time>=biteAt+windowLength)return finish(null);
   const progress=hooked?pull:bite?1-(time-biteAt)/windowLength:time/biteAt;
   bar.style.transform='scaleX('+progress+')';
   root.position.copy(boat.position);
   const out=reduced?1:Math.min(1,time/.57);
   const f=out*(1-pull*.79);
   const jump=Math.sin(Math.PI*pull);
   float.position.lerpVectors(rail,spot,f);
   float.position.y+=.16+Math.sin(Math.PI*out)*1.45+.047*Math.sin(time*4)
      +(hooked?.47+jump*(reduced?.27:1.26):bite?-.24*Math.abs(Math.sin(time*13)):0);
   float.rotation.z=bite?.49*Math.sin(time*17):.08*Math.sin(time*4);
   fish.visible=hooked;
   if(hooked){
     fish.position.copy(float.position);
     fish.position.y-=.4;
     fish.rotation.set(.22*Math.sin(time*21),heading.y,-.7+.22*Math.sin(time*17));
     tail.rotation.y=.52*Math.sin(time*27);
   }
   for(let i=0;i<rings.length;i++){
     const r=(time*.64+i/3)%1,ring=rings[i];
     ring.position.copy(spot);ring.position.y=.1+.038*Math.sin(time*4+i);
     ring.scale.setScalar(.14+r*(bite?1.05:.78));
     ring.material.opacity=out<1?0:(1-r)*(bite?.95:.55)*(1-pull);
   }
   for(let i=0;i<linePoints.count;i++){
     const u=i/(linePoints.count-1);
     linePoints.setXYZ(i,rail.x+(float.position.x-rail.x)*u,
       rail.y+(float.position.y+.29-rail.y)*u-.53*u*(1-u)*(1-pull),
       rail.z+(float.position.z-rail.z)*u);
   }
   linePoints.needsUpdate=true;
 }
 return {cast,update,dispose};
}
