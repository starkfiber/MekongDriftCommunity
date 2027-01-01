import * as T from '../game/vendor/three.module.min.js';

const {sin,cos,abs,min,max,PI,random}=Math;
const paints=[0xf43c26,0x00b8a6,0xffad15,0x276de1,0xdb3899];
const fruit=[0xf4c223,0x87b439,0xfc6e12,0xc64726];
const timber=[0xdfa963,0x9f4f21,0xbc6d38];
const sample=palette=>palette[Math.floor(random()*palette.length)];
const rand=()=>random()*2-1;

// A section of painted planking. One geometry instanced across the two
// broken sides preserves the gunwale and stripe on every airborne panel.
function paintedRail(){
 const v=[],rgb=[],strips=[[0,.25,.39],[.25,.51,1],[.51,.59,2],[.59,.84,1],[.84,.92,3],[.92,1,.25]];
 for(const [y0,y1,tint] of strips){
   const a=y0-.5,b=y1-.5;
   v.push(a*.21,a,-.5,a*.21,a,.5,b*.21,b,-.5, a*.21,a,.5,b*.21,b,.5,b*.21,b,-.5);
   for(let i=0;i<6;i++)rgb.push(...(tint===2?[255,241,199]:tint===3?[255,147,5]:[255*tint,0,0]));
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));g.computeVertexNormals();
 return g;
}

export function createEffects(scene){
 const pose=new T.Object3D(),colour=new T.Color(),root=new T.Group();
 root.name='MekongDrift · wake and salvage';scene.add(root);
 function pool(g,m,n){
   const mesh=new T.InstancedMesh(g,m,n);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
   mesh.count=0;root.add(mesh);return mesh;
 }
 const chip=new T.MeshLambertMaterial();
 const plank=pool(new T.BoxGeometry(),chip,76);
 const oranges=pool(new T.IcosahedronGeometry(1,0),chip,22);
 const paint={value:new T.Color()};
 const railMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 railMat.onBeforeCompile=s=>{
   s.uniforms.boatPaint=paint;
   s.vertexShader='uniform vec3 boatPaint;\n'+s.vertexShader.replace('#include <color_vertex>',`
     #include <color_vertex>
     if(vColor.g<.01)vColor.rgb=boatPaint*vColor.r;
   `);
 };
 const rails=pool(paintedRail(),railMat,12);
 // Velocity-aligned droplets and backlit mist share one small quad pool.
 // Their soft silhouette replaces the facets on the original spray.
 const plumeCap=570,quad=new T.PlaneGeometry(2,2);
 const drag=new T.InstancedBufferAttribute(new Float32Array(plumeCap*4),4).setUsage(T.DynamicDrawUsage);
 quad.setAttribute('drag',drag);
 const spray=pool(quad,new T.ShaderMaterial({
   depthWrite:false,transparent:true,uniforms:{colour:{value:new T.Color()}},
   vertexShader:`attribute vec4 drag;varying vec2 q;varying float strength,haze;
   void main(){
     vec4 p=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
     vec3 v=mat3(modelViewMatrix)*drag.xyz;
     vec2 axis=normalize(v.xy+vec2(.0001));
     float r=instanceMatrix[0].x;
     haze=instanceMatrix[1].y;
     float stretch=1.+min(2.,.21*length(v.xy))*(1.-haze);
     p.xy+=(position.y*axis*stretch+position.x*vec2(axis.y,-axis.x))*r;
     q=position.xy;strength=drag.w;
     gl_Position=projectionMatrix*p;
   }`,
   fragmentShader:`varying vec2 q;varying float strength,haze;uniform vec3 colour;
   void main(){
     float r=dot(q,q);
     float core=1.-smoothstep(.07,.96,r);
     float alpha=core*mix(.81,.29*core,haze)*strength;
     gl_FragColor=vec4(colour*(1.18-.45*r),alpha);
     #include <colorspace_fragment>
   }`
 }),plumeCap);
 const ripples=pool(new T.RingGeometry(.81,1,22),new T.MeshBasicMaterial({transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide}),14);
 const parts=Array.from({length:112},()=>({}));
 const plume=Array.from({length:plumeCap},()=>({life:0}));
 const rainGeo=new T.BufferGeometry(),drops=new Float32Array(1100*6);
 rainGeo.setAttribute('position',new T.BufferAttribute(drops,3).setUsage(T.DynamicDrawUsage));
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xd2ecff,transparent:true,opacity:.44,depthWrite:false}));
 for(const fx of [rain,spray,ripples])fx.layers.set(1);
 rain.frustumCulled=false;root.add(rain);
 function instance(mesh,x,y,z,w,h,l,rx,ry,rz,c){
   pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz,'YXZ');
   pose.scale.set(w,h,l);pose.updateMatrix();
   if(c!==undefined)mesh.setColorAt(mesh.count,colour.setHex(c));
   mesh.setMatrixAt(mesh.count++,pose.matrix);
 }
 let owner,impact,number=0,cursor=0,emit=0,epoch=0;
 function droplet(x,y,z,vx,vy,vz,scale,life,haze=false){
   const a=plume[cursor++%plume.length];
   a.x=x;a.y=y;a.z=z;a.vx=vx;a.vy=vy;a.vz=vz;a.scale=scale;
   a.haze=haze;
   a.life=a.duration=life;
 }
 function burst(p,racer,fx){
   const {side,force,kind,wreck,x=p.x,d=p.d}=impact;
   const yaw=racer.rotation.y,sy=sin(yaw),cy=cos(yaw);
   const col=paints[p.build.livery]||paints[0];paint.value.setHex(col);
   number=0;
   // Local side/longitudinal impulses follow the hull. The forward momentum
   // persists briefly, then drag dominates as fragments settle on the water.
   function piece(mesh,x0,y,z0,w,h,l,rx,ry,rz,tint,speed,up,offset=0){
     const a=parts[number++],ahead=1.5+speed*(.4+.6*Math.abs(z0))+.7*rand();
     a.x=x+cy*x0+sy*z0;a.y=y;a.z=-d-sy*x0+cy*z0;
     a.mesh=mesh;a.tint=tint;a.w=w;a.h=h;a.l=l;
     a.vx=side*(.5+force)+cy*speed*x0-sy*ahead+offset;
     a.vz=-sy*speed*x0-cy*ahead;a.vy=up;
     a.rx=rx;a.ry=yaw+ry;a.rz=rz;
     a.spin=rand()*6;a.twist=rand()*5;a.life=(wreck?1.85:1.35)+random()*.58;
   }
   if(wreck){
     for(let j=0;j<6;j++){
       const z=(j-2.5)*.91;
       for(const s of [-1,1]){
         const beam=.72*(1-.78*(max(0,-z)/2.7)**2);
         piece(rails,s*beam,.29+max(0,-z-1)*.16,z,1,.62,.95,0,s*(j===0?.38:.04),s*.08,undefined,1.4+random(),2.3+random()*3);
         piece(plank,s*beam,.53,z,.064,.076,.91,0,0,0,0xe9b763,2.9,2+random()*2);
         piece(plank,s*beam*.82,.3,z,.056,.54,.051,0,0,-s*.39,sample(timber),1.6,2+random()*3);
       }
       piece(plank,0,.18,z,1.2,.11,.68,0,0,0,sample(timber),1.25,1.45+random());
     }
     piece(plank,0,.75,2.02,.72,.54,.68,0,0,0,0x253c48,1.65,1);
     piece(plank,0,1.1,2,.81,.14,.73,0,0,0,col,1.4,3.2);
     piece(plank,0,.46,3.43,.071,.075,2.74,.32,0,0,0x899599,.4,1.4);
   }
   const chips=kind==='traffic'?15:10;
   for(let j=0;j<chips;j++){
     piece(plank,-side*(.72+random()*.15),.47,-1+rand(),.04+.06*random(),.04,.14+random()*.48,rand(),rand(),rand(),j%4?sample(timber):col,1.1+random(),2+random()*4,2.4*rand());
   }
   if(kind==='traffic')for(let j=0;j<18;j++){
     const r=.09+random()*.095;
     piece(oranges,-side*(.88+random()),.85+random()*.39,-1.84+rand(),r,r*1.08,r,0,0,0,sample(fruit),.4+random()*2,2+random()*5,4.6*rand());
   }
   if(fx.particles)for(let i=0;i<(wreck?194:85);i++){
     const angle=random()*PI*2,r=(1+force*1.55)*(1.5+random());
     const a=wreck?rand()*.77:-side*.84,b=wreck?rand()*2.25:rand()-.8;
     droplet(x+cy*a+sy*b,.15,-d-sy*a+cy*b,cos(angle)*r,2+random()*(wreck?7:5),sin(angle)*r-2,.022+random()*.053,.62+random()*.63);
   }
 }
 function debris(age,fx){
   for(let i=0;i<number;i++){
     const a=parts[i];if(age>=a.life)continue;
     const travelled=(1-Math.exp(-1.73*age))*.58,fall=a.y+(a.vy-5.4*age)*age;
     const floating=fall<.06,rock=floating?.06*sin(age*8+i):0;
     const x=a.x+travelled*a.vx,z=a.z+travelled*a.vz;
     const scale=min(1,(a.life-age)*3);
     const y=floating?.054+rock:fall;
     const roll=a.rz+a.spin*travelled;
     instance(a.mesh,x,y,z,a.w*scale,a.h*scale,a.l*scale,
       floating?rock:a.rx+a.twist*travelled,a.ry+travelled*a.spin,floating?(a.mesh===rails?1.57:0)+rock:roll,a.tint);
     if(floating&&fx.particles&&i%4===0&&ripples.count<14){
       const size=.27+.74*age;
       instance(ripples,x,.05,z,size,size,1,-PI/2,0,0);
     }
   }
 }
 function wake(dt,p,racer,fx,course){
   if(p.v<1||p.wreck||!dt)return;
   const speed=min(1,p.v/(course.precision?31:24)),yaw=racer.rotation.y,sy=sin(yaw),cy=cos(yaw);
   const slide=min(1,(p.skid||0)*.55+abs(p.slip||0)*3+abs(p.vel)*.045);
   const slam=min(1,p.ride?.slam||0),chop=min(1,p.ride?.chop||0);
   // The steering tail swings the prop plume independently of the hull.
   const angle=yaw+(racer.userData.tail?.rotation.y||0),tx=sin(angle),tz=cos(angle);
   emit+=dt*speed*(fx.rich?1:fx.wet?.82:.55)*(485+slide*260+chop*92+slam*640);
   while(emit>=1){
     emit--;
     const side=random()>.5?1:-1,prop=random()<.27;
     const bow=!prop&&random()<.22+.55*slam,haze=random()<.29;
     const a=side*(prop?.17*random():.53+random()*.27);
     const b=prop?2.23:bow?-1.25+random():random()*2.3;
     const x=racer.position.x+cy*a+sy*b+(prop?tx*2.57:0);
     const z=racer.position.z-sy*a+cy*b+(prop?tz*2.57:0);
     // Carry more spray out over the loaded rail without extra emitters.
     const load=side*p.vel>0?slide*(1+.38*(p.skid||0)):slide*.42;
     const out=side*(1.2+random()*3.4+2*load+slam*3)*speed;
     const thrust=(prop?5.6+random()*6:1.6+random()*3.4)*speed;
     const height=(prop?1.3+random()*3.35:.95+random()*(2.8+load*2.8+slam*3.9+chop*.55))*speed;
     // Start just above the local waterline, including at a crest.
     const waterline=.09+(p.ride?.lift||0);
     const radial=.016+random()*.046;
     droplet(x,waterline,z,cy*out+(prop?tx:sy)*thrust+p.vel*.13,height,
       -sy*out+(prop?tz:cy)*thrust-(prop?.06:.24)*p.v,radial*(haze?3.4:1),
       .38+random()*.34,haze);
   }
 }
 function update(dt,time,p,racer,fx,course,squall=1){
   if(owner!==course||p.time+.4<epoch||p.time===0&&epoch>0){
     owner=course;number=emit=cursor=0;impact=null;
     for(const a of plume)a.life=0;
   }
   epoch=p.time;
   for(const mesh of [rails,plank,oranges,spray,ripples])mesh.count=0;
   // Repeated snapshots of the same hit must never spawn an extra burst.
   if(p.impact&&impact?.time!==p.impact.time){
     impact=p.impact;
     if(p.time-impact.time<2.5)burst(p,racer,fx);
   }
   if(impact){
     const age=max(0,p.time-impact.time);
     debris(age,fx);
     if(fx.particles&&age<1.5)for(let i=0;i<3&&ripples.count<14;i++){
       const t=age-i*.14;if(t<=0||t>=1.14)continue;
       const r=(.45+2.9*t)*(.8+impact.force*.45);
       instance(ripples,impact.x+impact.side*.46,.085,-impact.d,r,r*.68,1,-PI/2,0,0);
     }
   }
   rain.visible=fx.particles&&(course.id==='monsoon'||course.flood>.25);
   if(rain.visible){
     // Fall in world time and stretch projected streaks along the apparent
     // wind. Every droplet keeps a continuous position as boat speed varies.
     const x=racer.position.x-17,z=racer.position.z-23,speed=min(1,p.v/26);
     const count=Math.floor(((fx.rich?822:520)+speed*(fx.rich?278:185))*(.18+.82*squall));
     rain.material.opacity=(.24+.18*speed)*(.52+.48*squall);
     rainGeo.setDrawRange(0,count*2);
     for(let i=0;i<count*6;i+=6){
       const shutter=.016+speed*.008+.006*((i*1.374)%1);
       // Wrap a world-space cloud around the camera. Only its boundary
       // follows the racer, so the hull actually travels through the rain.
       const dx=i*31.709+time*4+3*Math.sin(time*.68)-x,dz=-i*17.745-time*1.47-z;
       drops[i]=x+dx-34*Math.floor(dx/34);
       drops[i+1]=15-(time*24+i*19.162)%15;
       drops[i+2]=z+dz-38*Math.floor(dz/38);
       drops[i+3]=drops[i]+(4+2.04*Math.cos(time*.68)-p.vel*.57)*shutter;
       drops[i+4]=drops[i+1]-24*shutter;
       drops[i+5]=drops[i+2]+(p.v-1.47)*shutter;
     }
     rainGeo.attributes.position.needsUpdate=true;
   }
   if(fx.particles)wake(dt,p,racer,fx,course);
   for(const a of plume){
     if(a.life<=0)continue;
     a.life-=dt;a.x+=a.vx*dt;a.z+=a.vz*dt;a.y+=a.vy*dt;a.vy-=12*dt;
     if(a.y<-.08&&a.vy<0){a.y=.023;a.vy=0;a.vx*=.88;a.vz*=.88;a.life=min(.18,a.life)}
     if(!fx.particles||a.life<=0)continue;
     const age=1-a.life/a.duration,k=a.scale*(a.haze?.77+age*1.54:1);
     const i=spray.count++;
     drag.setXYZW(i,a.vx,a.vy,a.vz,min(1,age*9,(1-age)*2.25));
     pose.matrix.makeScale(k,a.haze?1:0,1);pose.matrix.setPosition(a.x,a.y,a.z);
     spray.setMatrixAt(i,pose.matrix);
   }
   if(spray.count)drag.needsUpdate=true;
   spray.material.uniforms.colour.value.setHex(course.id==='night'?0x91c3f6:course.id==='monsoon'?0xbadbea:0xffeed3);
   for(const mesh of [rails,plank,oranges,spray,ripples]){
     if(!(mesh.visible=mesh.count>0))continue;
     mesh.instanceMatrix.needsUpdate=true;
     if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
   }
 }
 return {update,dispose(){
   scene.remove(root);
   for(const mesh of [rails,plank,oranges,spray,ripples]){mesh.dispose();mesh.geometry.dispose()}
   for(const m of [railMat,chip,spray.material,ripples.material,rain.material])m.dispose();
   rainGeo.dispose();
 }};
}
