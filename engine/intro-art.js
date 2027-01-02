// The wake and reflected light follow each hull's waterline, even on rotation.
export function riverArt(canvas){
 const c=canvas.getContext('2d',{alpha:false}),boats=new Image();
 const plates=new Map();
 let staticReady=false;
 boats.onload=()=>{staticReady=false};
 let scene,from,start=0,time=0,last=0,w,h,region;
 boats.src='/engine/intro-boats.webp';
 function visit(id){
   region=id;
   if(!plates.has(id)){
     const img=new Image();
     img.src='/engine/intro-'+id+'.webp';
     plates.set(id,img);
   }
   const next=plates.get(id);
   next.decode().then(()=>{
     if(region===id){staticReady=false;from=scene;scene=next;start=time}
   }).catch(()=>{if(region===id)scene=next});
 }
 const {sin,cos,PI}=Math;
 // A reusable cloud of ballistic droplets. Fine foam starts at the keel.
 const foam=document.createElement('canvas');
 foam.width=600;foam.height=240;
 const f=foam.getContext('2d');
 let seed=473;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<23000;i++){
   const u=rand(),v=rand()**2;
   f.fillStyle='rgba(255,238,203,'+(.08+rand()*.55)+')';
   f.beginPath();f.ellipse(u*600,204-u*70-v*128*sin(u*PI)+rand()*35,rand()*2+.25,rand()+.15,-.3,0,2*PI);f.fill();
 }
 // Feather the particle cloud so the edges disappear into the water.
 const fade=f.createLinearGradient(0,0,600,0);
 for(const [at,value] of [[0,0],[.07,.68],[.56,1],[.76,.93],[1,0]])
   fade.addColorStop(at,'rgba(255,255,255,'+value+')');
 f.globalCompositeOperation='destination-in';f.fillStyle=fade;f.fillRect(0,0,600,240);
 function river(img){
   if(!img?.naturalWidth)return;
   const tall=w/h<.87;
   const H=tall?h*.79:h,W=Math.max(w,H*img.width/img.height);
   const sy=img.height/H,sx=img.width/W,x=(W-w)*.56*sx;
   c.drawImage(img,x,0,w*sx,img.height,0,0,w,H);
   for(let y=Math.floor(H*.49);y<H;y+=3){
     const depth=y/H-.49;
     const shift=depth*(10*sin(y*.2+time*3)+8*cos(y*.11-time*4));
     c.drawImage(img,x+12+shift,y*sy,w*sx-24,3.2*sy,0,y,w,3.2);
   }
 }
 function boat(X,Y,size,other){
   const row=other?471:0;
   const angle=.014*sin(time*3.4+row)+.007*cos(time*6);
   c.save();c.translate(X,Y);c.scale(size,size);
   c.rotate(angle);
   const shadow=c.createRadialGradient(0,0,0,0,0,1);
   shadow.addColorStop(0,'#090c0ee0');shadow.addColorStop(1,'#090c0e00');
   c.save();c.translate(.51,-.047);c.rotate(-.138);c.scale(.47,.07);
   c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
   // Split the reflection into small moving wave facets.
   if(boats.naturalWidth){
     c.save();c.globalAlpha=.31;
     for(let i=0;i<40;i++){
       c.drawImage(boats,148,row+225-i*5,1364,6,.014*sin(i*4+time*6),i*.004-.028,1,.005);
     }
     c.restore();
   }
   c.globalCompositeOperation='screen';
   c.drawImage(foam,.68,-.39,.68,.32);
   c.drawImage(foam,.71,-.43-.025*sin(time*3),.58,.38);
   c.globalCompositeOperation='source-over';
   if(boats.naturalWidth)c.drawImage(boats,148,row,1364,469,0,-.344,1,.344);
   c.globalCompositeOperation='screen';
   c.globalAlpha=.73;
   c.drawImage(foam,.145,-.149,.89,.155);
   c.drawImage(foam,.18,-.145,.95,.16);
   c.drawImage(foam,.25,-.215+.016*cos(time*5),.96,.217);
   for(let i=0;i<630;i++){
     const a=(time*(1.1+.4*sin(i))+i*.618034)%1;
     const stern=i%3===0,u=.5+.5*sin(i*771);
     const x=(stern?.76:.17)+u*(stern?.15:.62)+a*(.08+.19*cos(i));
     const y=-(stern?.09:u*.087)-a*(stern?.84:.22)*(.5+.5*cos(i*48))+.27*a*a;
     const r=.0004+.00135*(.5+.5*cos(i*23));
     c.fillStyle="#fff2db";c.globalAlpha=1-a;
     c.fillRect(x,y,r*1.8,r);
   }
   c.restore();
 }
 function draw(now,still){
   const scale=Math.min(1.6,devicePixelRatio,1740/innerWidth,1640/innerHeight);
   if(w!==innerWidth||h!==innerHeight){
     w=innerWidth;h=innerHeight;canvas.width=w*scale;canvas.height=h*scale;c.setTransform(scale,0,0,scale,0,0);last=0;
   }
   if(still&&staticReady&&last)return;
   if(now-last<32 && !still)return;
   staticReady=still;
   if(!still)time+=Math.min(.05,(now-last)/1000);
   last=now;
   c.fillStyle='#091615';c.fillRect(0,0,w,h);
   const mix=still?1:Math.min(1,(time-start)/.55);
   if(from&&mix<1){river(from);c.globalAlpha=mix}
   river(scene);c.globalAlpha=1;
   const tall=w/h<.87;
   const size=Math.min(w*(tall?.94:.65),h*(tall?.62:1.29));
   const x=w*(tall?.51:.676)-size*.5+size*.015*sin(time*1.2);
   const y=h*(tall?.535:.765)+size*(.005*sin(time*3)+.003*cos(time*5));
   const chase=size*(.41+.025*sin(time*.9));
   boat(x+size*(.21+.052*cos(time*.8)),y-size*.26+size*.006*cos(time*4),chase,true);
   boat(x,y,size,false);
 }
 return {visit,draw};
}
