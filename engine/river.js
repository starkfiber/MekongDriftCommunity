import {rideHeight} from './rapids.js';
import {wakeTrail} from './wake.js';
import * as T from '../game/vendor/three.module.min.js';

// Both the normal and roughness channels tile exactly. Build once, sample
// with mipmaps so the small capillary waves settle toward the horizon.
function ripples(){
 const bytes=new Uint8Array(256*256*4);
 let seed=35631;
 const wave=(u,v)=>Math.sin(18*u+5*v+.8*Math.sin(8*v))+.7*Math.sin(9*v-5*u+Math.sin(4*u+11*v))+.32*Math.cos(29*u-28*v)+.18*Math.sin(47*v+6*u);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const i=(y*256+x)*4,u=x*Math.PI/128,v=y*Math.PI/128,h=wave(u,v);
   bytes[i]=128+100*(wave(u+.0245,v)-h);bytes[i+1]=128+100*(wave(u,v+.0245)-h);
   bytes[i+2]=128+44*h;
   // A separate fine, non-directional channel breaks up the prop froth.
   seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
   bytes[i+3]=seed&255;
 }
 const t=new T.DataTexture(bytes,256,256);t.wrapS=t.wrapT=T.RepeatWrapping;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
// Linear HDR equirectangular environment. Narrow horizon glow and warm
// cloud undersides blend up into the much cooler high sky.
function daylight(){
 const data=new Uint16Array(512*256*4),half=T.DataUtils.toHalfFloat;
 for(let y=0;y<256;y++)for(let x=0;x<512;x++){
   const lon=(x/512-.5)*2*Math.PI,lat=(y/256-.5)*Math.PI,h=Math.sin(lat);
   const k=1-Math.exp(-3.8*Math.max(0,h));
   const glow=Math.max(0,Math.cos(lon-.356)*Math.cos(lat)*.98+.199*h);
   const halo=.81*glow**14+1.13*glow**112+3.6*glow**900;
   const i=(y*512+x)*4;
   data[i]=half(1.19-1.161*k+halo);
   data[i+1]=half(.67-.506*k+halo*.57);
   data[i+2]=half(.345+.015*k+halo*.2);
   data[i+3]=half(1);
 }
 const t=new T.DataTexture(data,512,256,T.RGBAFormat,T.HalfFloatType);
 t.wrapS=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
const noise=`
float hash21(vec2 p){vec3 s=fract(p.xyx*vec3(.1031,.103,.0973));s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
float grain(vec2 p){
 vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash21(a),hash21(a+vec2(1,0)),f.x),mix(hash21(a+vec2(0,1)),hash21(a+1.),f.x),f.y);
}
uniform vec3 sunlight,waterTint,airTint;
uniform float morning,facing,storm;
vec3 moonlight=normalize(vec3(.078,.225,-1.));
uniform float night,rich;
`;
export function river(renderer,scene,cam,touch=false){
 const skyMap=daylight(),normal=ripples(),mirror=new T.WebGLRenderTarget(512,300),mirrorCam=new T.PerspectiveCamera();
 const surface=new T.WebGLRenderTarget(1,1),postScene=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2);
 // A second multisample resolve for the offscreen colour pass is costly
 // on tile GPUs. Keep multisampling for desktop and cinematic captures.
 surface.samples=2;
 const u={},trail=wakeTrail();
 for(const [key,value] of Object.entries({
   sunlight:new T.Vector3(),waterTint:new T.Color(),airTint:new T.Color(),morning:0,facing:1,storm:0,
   t:0,clock:0,bed:0,confluence:-999,riverFlow:0,rain:0,night:0,bump:normal,env:skyMap,map:mirror.texture,proj:new T.Matrix4(),hull:new T.Vector3(),
   speed:0,slide:0,noise:1,normals:1,rough:1,ao:1,hdr:1,shadow:1,reflect:1,sss:1,shafts:1,blur:0,grade:1,
   wakeX:trail.x,wakeHead:0,rich:0,splash:0,aspect:1,rush:0,frame:surface.texture,
   traders:[new T.Vector4(),new T.Vector4()],flow:[new T.Vector2(),new T.Vector2()],traderCount:0
 }))u[key]={value};
 const sky=new T.Mesh(new T.SphereGeometry(225,36,16),new T.ShaderMaterial({uniforms:u,depthWrite:false,side:T.BackSide,
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray;uniform float t,rain,hdr,noise;uniform sampler2D env;
 ${noise}
 void main(){
  vec3 d=normalize(ray);
  float a=atan(d.x*facing,-d.z*facing),b=asin(clamp(d.y,-1.,1.));
  vec3 c=mix(vec3(.86,.57,.35),vec3(.063,.216,.44),smoothstep(.0,.58,d.y));
  if(hdr>.5)c=texture2D(env,vec2(.5+a*.159155,.5+b*.31831)).rgb;
  if(night>.5){
    vec2 uv=vec2(a,b)*vec2(138.,125.);
    vec2 cell=floor(uv);
    float mag=hash21(cell);
    float stars=smoothstep(.934,1.,mag)*(1.-smoothstep(.055,.25,length(fract(uv)-.5)));
    float dst=length(d-moonlight);
    float disc=1.-smoothstep(.037,.039,dst);
    vec3 sky=mix(vec3(.196,.081,.213),vec3(.009,.014,.065),smoothstep(.01,.4,b));
    sky+=stars*vec3(.85,.89,1.)*smoothstep(.034,.18,b);
    if(hdr>.5)sky+=c*.008*vec3(.5,.58,1.);
    if(noise>.5)sky+=vec3(.063,.029,.086)*pow(grain(vec2(a*1.7+1.4,b*9.+t*.02)),4.);
    sky+=vec3(.28,.44,.77)*exp(-11.*dst);
    float speckle=grain(d.xy*126.)*.16;
    c=mix(sky,vec3(1.,.94,.78)-speckle,disc);
  }else{
    float dst=length(d-sunlight);
    vec2 p=d.xz/(max(d.y,.01)+.085)*vec2(1.4,1.95)+vec2(t*.018,0.);
    float cloud=grain(p)+.5*grain(p*2.35)+.26*grain(p*5.9);
    if(rich>.5)cloud+=.15*grain(p*14.+cloud);
    vec3 clearSky=c;
    if(rain>.04){
      c=vec3(.15,.231,.3)*(.4+cloud*.6)+vec3(.215,.23,.24)*(1.-smoothstep(.0,.53,d.y));
      c+=vec3(.15,.13,.085)*(1.-rain)*(.5+cloud);
      if(storm>.001){
        float veil=smoothstep(.28,1.23,cloud)*(1.-smoothstep(1.24,1.81,cloud));
        c+=vec3(.38,.52,.7)*storm*exp(-3.9*dst)*(.24+veil);
      }
    }
    if(rain<.56){
      vec3 overcast=c;
      c=clearSky;
      float cloudCover=smoothstep(.79,1.32,cloud)*smoothstep(.035,.27,d.y);
      vec3 rim=mix(vec3(1.3,.71,.36),vec3(.56,.54,.59),smoothstep(.04,.63,d.y));
      if(noise>.5)c=mix(c,rim*(1.38-cloud*.36),cloudCover*.81);
      c+=vec3(1.,.56,.18)*exp(-10.5*dst);
      c=mix(c,c*vec3(.66,.94,1.27)+vec3(.048,.15,.19)*(1.-smoothstep(.0,.58,d.y)),morning);
      // Roll off the bright sky before the 8-bit target clips it to white.
      c=c/(1.+.62*c)*1.15;
      c+=vec3(1.,.88,.68)*(1.-smoothstep(.021,.024,dst));
      c=mix(c,overcast,smoothstep(.04,.56,rain));
    }
  }
  // Sky and geometry meet at the same linear fog colour even looking
  // upriver, where the sun is behind the camera.
  c=mix(airTint,c,smoothstep(.015,.153,d.y));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`}));
 // Shade only visible sky pixels after opaque terrain and water.
 sky.renderOrder=100;sky.frustumCulled=false;scene.add(sky);
 const mat=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
 vertexShader:`attribute float gradeZ;uniform float bed;varying float chute,waveRise;uniform float wakeHead,wakeX[25];varying float wakeOffset;
 uniform mat4 proj;uniform float clock,rain,speed;uniform vec3 hull;
 uniform vec4 traders[2];uniform vec2 flow[2];uniform int traderCount;
 varying vec3 wp;varying vec4 mp;varying float bank;varying vec2 slope;
 void main(){
   wp=position;wp.y-=bed;bank=uv.x;chute=gradeZ;
   int metres=int(clamp(wakeHead+wp.z,0.,24.));
   wakeOffset=wp.x-wakeX[metres];
   // Same two travelling swells and periodic cross-wake as the boat ride.
   float d=-wp.z,x=wp.x;
   float u=mod(d+3.,68.)-34.;
   float a=.48*d+.13*x+2.17*clock,b=.88*d-.38*x+3.04*clock,w=.76*u+.27*x+2.5*clock;
   float ca=.07*(1.+.85*rain),cb=.04*(1.+.85*rain),cw=.19*(1.+.32*rain)*exp(-u*u/69.);
   float calm=max(smoothstep(.0,.28,speed),smoothstep(3.3,6.8,distance(wp.xz,hull.xy)));
   float window=(.21+.79*calm)*(1.-smoothstep(35.,90.,distance(cameraPosition,wp)));
   // Dissipate crossing swells underneath the displacement hulls. Keep
   // the player's own suspension in sync in a close pass.
   for(int i=0;i<2;i++){
     if(i>=traderCount)break;
     vec2 q=wp.xz-traders[i].xy;
     vec2 axis=traders[i].zw;
     vec2 local=vec2(dot(q,vec2(axis.y,-axis.x)),dot(q,axis)*.39);
     float footprint=1.-smoothstep(.8,5.,dot(local,local));
     window*=1.-.83*flow[i].x*footprint*smoothstep(1.1,2.9,distance(wp.xz,hull.xy));
   }
   waveRise=(ca*sin(a)+cb*sin(b)+cw*sin(w))*window;wp.y+=waveRise;
   slope=vec2(-.13*ca*cos(a)+.38*cb*cos(b)-.27*cw*cos(w),
      .48*ca*cos(a)+.88*cb*cos(b)+cw*(.76*cos(w)-2.*u/69.*sin(w)))*window;
   slope.y+=chute;
   mp=proj*vec4(wp,1.);
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,
 fragmentShader:`varying float chute,waveRise;varying float wakeOffset;uniform sampler2D bump,map;uniform float t,confluence,riverFlow,rain,noise,normals,rough,ao,shadow,reflectOn,sss,speed,slide;uniform vec3 hull;
 uniform vec4 traders[2];uniform vec2 flow[2];uniform int traderCount;
 varying vec3 wp;varying vec4 mp;varying float bank;varying vec2 slope;
 ${noise}
 void main(){
 vec3 V=normalize(cameraPosition-wp);vec2 p=wp.xz;
 float ed=abs(bank*2.-1.),dist=distance(cameraPosition,wp);
 // Advect ripples with the river. Keep wakes, shadows and the actual
 // displacement surface anchored to the hull and ride suspension.
 vec2 current=p;
 current.y+=riverFlow*(t*1.53-.42*ed*ed*sin(.72*t));
 vec4 A=texture2D(bump,current*vec2(.058,.084)+vec2(.007,.036)*t);
 vec4 B=texture2D(bump,current*vec2(.15,.22)-vec2(.026,.043)*t);
 // The moving normal texture already carries two decorrelated grain
 // channels. Reuse those samples on touch instead of eight extra hashes.
 float n=noise>.5?(${touch?'rich<.5?.65*A.b+.64*B.a:':''}grain(current*.62+t*.28)+.42*grain(current*1.57-t*.31)):.63;
 vec2 bend=((A.rg-.5)*.235+(B.rg-.5)*.115)*normals*(1.+rain*.61)+vec2(.037,-.046)*(n-.63);
 vec2 q=p-hull.xy;
 q=mat2(cos(hull.z),sin(hull.z),-sin(hull.z),cos(hull.z))*q;
 float oc=dot(q*vec2(.87,.32),q*vec2(.87,.32));
 // Side wash, propeller plume and outside wake curvature under drift.
 float wake;
 float line=0.,curl=0.,prop=0.,train=0.,arc=0.;
 wake=0.;
 // Only fragments near the stern can receive prop wash.
 if(q.y>-3.||p.y-hull.y>1.6){
 float downstream=max(0.,q.y);
 // Blend from the swinging stern to the actual curved track.
 float past=smoothstep(1.6,5.5,p.y-hull.y);
 arc=mix(q.x+slide*downstream*.24,wakeOffset,past);
 float run=mix(q.y,p.y-hull.y,past);
 wake=smoothstep(-2.55,.32,run)*(1.-smoothstep(4.,22.,run))*speed;
 // Keep the wash attached to the stern. Spread the loaded side of
 // the V on a slide, then let it settle back into the recorded track.
 float rail=clamp(sign(arc)*slide,-1.,1.)*(1.-past);
 float side=abs(arc)-.72-(.19+.088*speed+.11*rail)*run;
 float face=side+.25*(A.b+n-1.02);
 line=exp(-abs(face)*3.)*(1.+.32*rail);
 curl=exp(-abs(face-.43)*2.3)*sin(10.3*face-t*3.2);
 prop=exp(-abs(arc+.16*(n-.63))*(1.8-.055*clamp(run,0.,18.)))*smoothstep(2.2,4.9,run);
 train=max(0.,sin(face*6.4+.44*run+n))*exp(-abs(face+1.03)*2.7);
 bend+=vec2(sign(arc),-.24)*wake*train*.054;
 bend+=wake*(.09*curl-.13*line)*vec2(sign(arc),-.3);
 }
 // A loaded merchant displaces water along its beam. Its side wash
 // fans out behind the actual crossing direction, even when it backs up.
 float cargoFoam=0.,cargoShade=0.;
 for(int i=0;i<2;i++){
   if(i>=traderCount)break;
   vec2 delta=p-traders[i].xy;
   if(abs(delta.x)>10.||abs(delta.y)>8.)continue;
   vec2 axis=traders[i].zw,beam=vec2(axis.y,-axis.x);
   float x=dot(delta,beam),z=dot(delta,axis);
   float outline=abs(x)+.087*z*z-.87+.14*(A.b+n-1.);
   float weight=flow[i].x;
   float contact=1.-smoothstep(.0,.31,abs(outline));
   cargoShade+=weight*(1.-smoothstep(.0,1.26,outline));
   float velocity=flow[i].y,pace=min(1.,abs(velocity)*.37);
   float behind=-delta.x*sign(velocity);
   float tail=pace*weight*smoothstep(.24,1.65,behind)*(1.-smoothstep(2.,9.,behind));
   float edge=abs(delta.y)-2.32-.33*behind+.24*(B.b+n-1.);
   float crest=1.-smoothstep(0.,.75,abs(edge));
   float train=sin(6.*edge-1.35*t)*(1.-smoothstep(.25,2.15,abs(edge)));
   bend+=.056*weight*contact*beam*sign(x)+tail*(.061*train-.053*crest)*vec2(.33*sign(velocity),sign(delta.y));
   cargoFoam+=weight*contact*(.25+.54*pace)+tail*(.84*crest+.32*max(0.,train));
 }
 float rings=0.;
 if(rain>.29&&dist<27.){
   // Each new surface impact has its own centre, lifetime and diameter.
   vec2 v=p*2.13;float cycle=t*2.52+hash21(floor(v)),age=fract(cycle);
   vec2 cell=floor(v)+floor(cycle)*.037;
   vec2 jitter=vec2(hash21(cell),hash21(cell+5.3));
   vec2 radial=fract(v)-.5-(jitter-.5)*.42;
   float r=length(radial)-.29*age;
   rings=smoothstep(.29,.56,rain)*exp(-abs(r)*49.)*(1.-age)*(.35+.65*jitter.y)*(1.-smoothstep(8.,23.,dist));
   bend+=radial*rings;
 }
 vec3 N=normalize(vec3(bend.x+slope.x,1.,bend.y+slope.y));
 float r=mix(.25,.13+.43*A.b,rough);
 float fresnel=.18+.77*pow(1.-max(0.,dot(N,V)),3.);
 vec3 light=mix(mix(vec3(1.,.67,.254),vec3(.92,.93,.84),morning),vec3(.53,.7,.83),rain);
 vec3 water=mix(waterTint,vec3(.032,.088,.116),rain)*(.62+.43*n+.24*A.b);
 vec3 wash=mix(vec3(.47,.58,.55),vec3(.23,.37,.4),rain);
 if(night>.5){
   water=vec3(.009,.036,.086)*(.76+.49*n);
   wash=vec3(.11,.108,.27);
   light=vec3(.7,.78,1.);
 }
 vec2 uv=mp.xy/mp.w*.5+.5;
 if(reflectOn>.5)wash=texture2D(map,clamp(uv+(bend+.45*slope)*(.21+r*.335),.002,.998)).rgb;
 else{
   // Basic draws no mirror pass. Tint the sky reflection with
   // gold from the horizon and shadow from both riverbanks.
   float rimLight=1.-smoothstep(-.1,.25,reflect(-V,N).y);
   wash=mix(wash,light,.42*rimLight*(1.-rain)*(1.-night));
   wash*=mix(vec3(.95),vec3(.28,.42,.39),smoothstep(.23,.98,ed+.27*(A.a+B.b-1.)));
 }
 vec3 c=mix(water,wash,clamp(fresnel+.17-.22*r,.0,.93));
 c*=1.-ao*smoothstep(.64,1.,ed)*.67;
 c*=1.-shadow*.8*exp(-oc);
 c*=1.-.61*shadow*min(1.,cargoShade);
 vec3 skyLight=mix(sunlight,moonlight,night);
 float shine=max(0.,dot(reflect(-V,N),skyLight));
 float sheen=pow(shine,42.)*.41+pow(shine,mix(780.,280.,r))*1.38;
 // Fine facets catch sunlight in the crests, shaded under the banks.
 float fleck=smoothstep(.62,.87,A.a+.19*B.b)*smoothstep(.875,.99,shine);
 c+=light*(sheen+.72*fleck*(1.-night))*(1.-rain*.96)*(1.-.68*shadow*smoothstep(.61,.97,ed));
 c+=vec3(.045,.101,.071)*smoothstep(.04,.24,waveRise)*(1.-night)*(1.-rain)*fresnel;
 if(storm>.001)c+=vec3(.48,.66,.82)*storm*(.025+sheen*.82);
 c+=sss*vec3(.08,.39,.25)*max(0.,A.b+B.b-1.11+waveRise*.75)*pow(max(0.,dot(-V,skyLight)),3.);
 if(night>.5){
   float span=abs(mod(-wp.z-20.+24.,48.)-24.);
   float twinkle=smoothstep(.7,1.34,n+B.b);
   float lights=exp(-.51*span)*(1.-smoothstep(.41,.82,ed));
   lights+=smoothstep(.33,1.,ed)*.52*pow(.5+.5*sin(.52*p.y+1.17*n),3.);
   // Eleven individual paper lights per 48 m span, as on the festival wire.
   float slot=bank*12.+.16*(n-.63)+.32*bend.x;
   float gap=abs(fract(slot+.5)-.5);
   float red=.5+.5*cos(2.51*floor(slot+.5)+floor((-wp.z+4.)/48.));
   float streak=exp(-gap*6.2-span*.23)*smoothstep(.56,1.3,n+B.b);
   vec3 paper=mix(vec3(1.,.065,.015),vec3(1.,.47,.085),red);
   c+=paper*(.91*streak+.46*twinkle*lights)*(1.-smoothstep(.86,1.,ed));
 }
 float washNoise=smoothstep(.38,1.3,n+.65*B.b);
 // Thin bronze silt line and broken ribbons of froth at the bank.
 float seam=ed+.023*(n+B.b-1.1)+.048*waveRise;
 float shallows=smoothstep(.69,.98,seam);
 c=mix(c,waterTint*vec3(1.35,.84,.53),shallows*(1.-night)*.23);
 float fringe=smoothstep(.893,.942,seam)*(1.-smoothstep(.95,1.,seam));
 float foam=wake*(line*1.19+max(0.,curl)*.51+prop*1.12+.24*exp(-abs(arc)*.63))*washNoise;
 if(chute<-.01){
   float currentForce=smoothstep(.0,.54,-chute);
   float streak=texture2D(bump,p*vec2(.31,.038)+vec2(.03*bend.x,t*.76)).b;
   float surf=texture2D(bump,p*vec2(.58,.17)+vec2(.023*n,t*1.24)).r;
   foam+=currentForce*(.11+1.24*smoothstep(.76,1.45,streak+surf));
   c=mix(c,vec3(.04,.35,.32),.43*currentForce);
 }
 foam+=cargoFoam*washNoise+wake*(.46*train+.38*prop)*washNoise;
 foam+=fringe*smoothstep(.98,1.52,n+B.b)*(.18+.22*rain);
 if(abs(riverFlow)>.5){
   float drift=texture2D(bump,current*vec2(.15,.036)+bend*.026).b;
   foam+=.38*smoothstep(.65,.9,drift)*smoothstep(.66,.94,A.b)*smoothstep(.2,.72,ed);
 }
 if(rich>.5){
   float lace=texture2D(bump,p*.11+bend*.083+vec2(.006,-.14)*t).a;
   foam*=.33+1.2*lace;
   foam+=.23*smoothstep(.88,1.,ed)*smoothstep(1.37,1.8,n+lace+waveRise);
 }else foam*=.45+.92*A.a;
 // Broken thin meniscus at the waterline of the moored boat.
 float rim=abs(q.x)-.58*(1.-.9*pow(clamp(-q.y*.34,.0,1.),2.));
 foam+=.26*(1.-speed)*exp(-abs(rim+.092*(A.b+n-1.))*16.)*(1.-smoothstep(2.5,2.9,abs(q.y)))*washNoise;
 if(confluence>-300.){
   float mingle=1.-smoothstep(45.,155.,abs(-wp.z-confluence));
   float divide=smoothstep(.42,.59,bank+.085*sin(wp.z*.23+t*.28)+.075*(n-.5));
   c=mix(c,c*mix(vec3(.44,1.07,1.16),vec3(1.38,.75,.43),divide),mingle*.85);
 }
 c+=mix(vec3(.74,.91,.88),vec3(.24,.5,.77),night)*foam+vec3(.24,.31,.36)*rings;
 c=mix(c,airTint,smoothstep(24.,125.-rain*63.,dist));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
 u.reflectOn=u.reflect;
 // A fixed forward ribbon across all courses. Only update rows every 48 m.
 const cols=touch?18:24,rows=224;
 const mesh=new T.PlaneGeometry(1,1,cols,rows);
 const position=mesh.attributes.position;
 const gradeZ=new T.BufferAttribute(new Float32Array(position.count),1);
 mesh.setAttribute('gradeZ',gradeZ);
 position.setUsage(T.DynamicDrawUsage);
 const water=new T.Mesh(mesh,mat);water.renderOrder=90;water.frustumCulled=false;scene.add(water);
 let course,windowStart,mirrorTime=-1,lastMirrorShot;
 function waterWindow(start){
   // Extend the ribbon under the upper bank so high-water wave crests
   // still intersect terrain at the sloping edge of each channel.
   const overlap=course.tour&&!course.slalom&&!course.rapids?1.46:.82;
   for(let j=0;j<=rows;j++){
     const d=j+start,center=course.center(d),edge=course.width(d)+(course.marketInsets?.(d)??0)+overlap;
     const elevation=rideHeight(course,d);
     const grade=rideHeight(course,d+.5)-rideHeight(course,d-.5);
     for(let i=0;i<=cols;i++){
       const index=j*(cols+1)+i;
       position.setXYZ(index,center+edge*(i*2/cols-1),elevation,-d);
       gradeZ.setX(index,grade);
     }
   }
   position.needsUpdate=gradeZ.needsUpdate=true;windowStart=start;
 }
 function channel(c){
   course=c;mirrorTime=-1;u.confluence.value=c.river?.id==='mun'?c.sight.d:-999;trail.reset();windowStart=NaN;u.riverFlow.value=c.tour?c.sign:0;
   // Sun and its mirror stay on the same side of the valley on return.
   const region=c.river?.region,face=c.sign||1;
   u.facing.value=face;
   u.sunlight.value.set(.343*face,.199,-.921*face).normalize();
   const high=region==='highlands',urban=region==='city',delta=region==='delta';
   u.morning.value=high?.78:urban?.52:0;
   u.waterTint.value.setRGB(...(delta?[.172,.127,.068]:high?[.029,.158,.159]:urban?[.136,.116,.094]:[.048,.172,.149]));
   u.rain.value=+(c.id==='monsoon');u.night.value=+(c.id==='night'||!!c.festival);
 }
 // Integrate sunward scatter with the scene itself as occlusion. Keep the
 // vanishing point crisp in boosted runs and allow the banks to streak.
 const screenSun={value:new T.Vector3()};
 const post=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...u,screenSun},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 st;uniform sampler2D frame;uniform float grade,blur,shafts,rain,speed,rush,night,aspect,splash;uniform vec3 screenSun;
 void main(){
 vec3 c=texture2D(frame,st).rgb;
 vec2 center=st-vec2(.5,.54);
 float edge=dot(center,center);
 if(blur>.5&&speed>.1&&edge>.042){
   vec2 off=center*((edge-.042)*speed*(.008+rush*.014));
   for(int i=1;i<=4;i++)c+=texture2D(frame,st-off*float(i)).rgb;
   c*=.2;
 }
 if(shafts>.5&&rain<.5&&screenSun.z<1.&&screenSun.z>0.){
   vec2 dir=screenSun.xy-st;float scatter=0.;
   for(int i=1;i<=8;i++){
     vec3 sampleLight=texture2D(frame,st+dir*.067*float(i)).rgb;
     scatter+=smoothstep(.66,1.,sampleLight.r)*sampleLight.g;
   }
   float dst=length(dir*vec2(aspect,1.));
   float clear=1.-smoothstep(.04,.5,rain);
   c+=mix(vec3(1.,.58,.19),vec3(.23,.38,.65),night)*clear*scatter*.018*exp(-3.8*dst);
   if(night<.5&&all(greaterThan(screenSun.xy,vec2(.0)))&&all(lessThan(screenSun.xy,vec2(1.)))){
     // A faint horizontal glint only while the light source is unobstructed.
     float light=smoothstep(.85,.999,texture2D(frame,screenSun.xy).b);
     float sweep=exp(-abs(dir.y)*340.-abs(dir.x)*8.);
     c+=vec3(.7,.36,.14)*clear*light*(sweep*.23+.09*exp(-dst*16.));
   }
 }
 if(grade>.5){
   c*=mix(mix(vec3(1.085,1.01,.93),vec3(.9,1.,1.08),rain),vec3(1.12,1.06,1.16),night);
   // Keep warm reds on the painted hull while cooling the river shadows.
   float l=dot(c,vec3(.2126,.7152,.0722));
   float shade=1.-smoothstep(.03,.43,l);
   vec3 split=mix(vec3(.80,1.01,1.08),vec3(.90,.97,1.12),night);
   c*=mix(vec3(1.),split,shade);
   c=mix(vec3(l),c,1.075);
   c=max(vec3(0.),c*(1.105-.29*edge)-mix(.013,.002,night));
   vec3 brights=max(c-.66,vec3(0.));
   c-=brights*brights/(brights+.38);
 }
 c+=vec3(.12,.155,.17)*splash*smoothstep(.13,.5,edge);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));
 postScene.add(post);
 const glass=wetLens(postScene,u);
 const size=new T.Vector2(),target=new T.Vector3(),dir=new T.Vector3();
 function render(time,fx,boat,speed,p,dt=0,shot=0,live=false,fleet,storm=0,squall=1){
   if(course.id==='monsoon')u.rain.value=.56+.44*squall;
   else if(course.tour&&!course.slalom&&!course.rapids)u.rain.value=Math.min(1,Math.max(0,course.flood||0));
   u.storm.value=storm;u.airTint.value.copy(scene.fog.color);
   const start=Math.floor(-boat.position.z/48)*48-48;
   if(windowStart!==start)waterWindow(start);
   u.bed.value=rideHeight(course,-boat.position.z);
   u.t.value=time;u.speed.value=speed;u.hull.value.set(boat.position.x,boat.position.z,boat.rotation.y);
   const sailing=live||(dt===0&&p?.time>0);
   u.wakeHead.value=trail.sample(boat.position.x,-boat.position.z,sailing&&!p?.wreck);
   u.clock.value=sailing&&p?p.time:time;
   u.slide.value=sailing?T.MathUtils.clamp((p?.slip||0)*1.8+(p?.vel||0)*.025,-1,1):0;
   u.aspect.value=cam.aspect;u.rush.value=p?.boost>0?1:0;
   // Keep only the closest two visible crossing boats. No per-frame
   // allocations, texture passes or draw calls for their water effects.
   let first=52*52,second=first;
   u.traderCount.value=0;
   if(fleet)for(const ship of fleet){
     const speedX=ship.userData.crossSpeed;
     if(!ship.visible||!Number.isFinite(speedX))continue;
     const dx=ship.position.x-boat.position.x,dz=ship.position.z-boat.position.z;
     const r=dx*dx+dz*dz;
     if(r>=second||dz>12)continue;
     const slot=r<first?0:1;
     if(slot===0){
       u.traders.value[1].copy(u.traders.value[0]);
       u.flow.value[1].copy(u.flow.value[0]);
       second=first;first=r;
     }else second=r;
     u.traders.value[slot].set(ship.position.x,ship.position.z,Math.sin(ship.rotation.y),Math.cos(ship.rotation.y));
     u.flow.value[slot].set(1-T.MathUtils.smoothstep(r,32*32,52*52),speedX);
     u.traderCount.value=Math.min(2,u.traderCount.value+1);
   }
   for(const k of ['noise','normals','rough','ao','hdr','shadow','reflect','sss','shafts','blur','grade','rich'])u[k].value=+!!fx[k];
   glass(p,dt,shot,sailing&&fx.wet);
   cam.updateMatrixWorld();renderer.getDrawingBufferSize(size);
   // Reuse the projected texture and its matching matrix between mirror passes.
   const mobile=touch&&!fx.rich;
   if(fx.reflect&&(mirrorTime<0||dt===0||shot!==lastMirrorShot||
      time-mirrorTime>=(mobile?(fx.conserve?1/9:fx.economy?1/12:1/22):fx.conserve?1/16:fx.economy?1/23:!live?1/31:1/32))){
     mirrorTime=time;lastMirrorShot=shot;
     // Bound the reflected pixel budget on tall phones too.
     const w=Math.max(1,Math.min(fx.rich?704:544,Math.round(size.x*(mobile?(fx.conserve?.30:.36):.52)),Math.floor(Math.sqrt((fx.rich?320000:152000)*cam.aspect))));
     mirror.setSize(w,Math.max(1,Math.round(w/cam.aspect)));
     mirrorCam.copy(cam);mirrorCam.layers.disable(1);mirrorCam.position.y*=-1;
     cam.getWorldDirection(dir);dir.y*=-1;mirrorCam.up.set(0,1,0).applyQuaternion(cam.quaternion);mirrorCam.up.y*=-1;
     mirrorCam.lookAt(target.copy(mirrorCam.position).add(dir));mirrorCam.updateMatrixWorld();
     u.proj.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse);
     water.visible=false;sky.position.copy(mirrorCam.position);
     renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam);water.visible=true;
   }
   sky.position.copy(cam.position);const usePost=fx.grade||fx.blur||fx.shafts||(sailing&&fx.wet);
   if(usePost){
     if(u.night.value)screenSun.value.set(.078,.225,-1.);else screenSun.value.copy(u.sunlight.value);
     screenSun.value.multiplyScalar(138).add(cam.position).project(cam);
     screenSun.value.x=.5+.5*screenSun.value.x;screenSun.value.y=.5+.5*screenSun.value.y;
     const samples=mobile||fx.conserve?0:2;
     if(surface.samples!==samples){surface.dispose();surface.samples=samples}
     surface.setSize(size.x,size.y);
   }
   renderer.setRenderTarget(usePost?surface:null);renderer.render(scene,cam);
   if(usePost){renderer.setRenderTarget(null);renderer.render(postScene,flat)}
 }
 function solarArc(noon){
   u.sunlight.value.set(.343*course.sign,.199+.55*noon,-.921*course.sign).normalize();
   const region=course.river.region;
   const base=region==='highlands'?.78:region==='city'?.52:0;
   u.morning.value=base+(.94-base)*noon;
 }
 return {render,channel,daylight:solarArc};
}

// Physical droplets on a cover glass. A single instanced layer refracts the
// resolved scene. Sparse quads keep the optical work local to each bead.
function wetLens(scene,u){
 const cap=148,geometry=new T.PlaneGeometry(2,2);
 const state=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('state',state);
 const material=new T.ShaderMaterial({
   uniforms:u,transparent:true,depthTest:false,depthWrite:false,
   vertexShader:`attribute vec4 state;
   varying vec2 st,q;varying vec4 droplet;
   void main(){
     vec4 clip=instanceMatrix*vec4(position.xy,0.,1.);
     st=clip.xy*.5+.5;q=position.xy;droplet=state;
     gl_Position=clip;
   }`,
   fragmentShader:`uniform sampler2D frame;uniform float aspect,night;
   varying vec2 st,q;varying vec4 droplet;
   void main(){
     float seed=droplet.x;
     vec2 v=q;
     v.x+=.045*sin(seed+v.y*4.)+.12*v.y*droplet.w;
     v.x*=1.+v.y*(.095+.22*droplet.w);
     v.y+=.04*sin(seed*7.+v.x*3.);
     float dist=dot(v,v);
     float coverage=1.-smoothstep(.49,.82,dist);
     if(coverage<.01)discard;
     vec2 offset=v*droplet.z*vec2(1./aspect,1.);
     // Curved surface magnifies the centre and bends light back at the rim.
     vec2 uv=st+offset*(1.8-5.6*dist);
     vec3 refracted=texture2D(frame,uv).rgb*.62+
         .19*(texture2D(frame,uv+.36*offset).rgb+texture2D(frame,uv-.36*offset).rgb);
     float rim=smoothstep(.25,.63,dist);
     float glint=max(0.,1.-16.*dot(v-vec2(-.255,.41),v-vec2(-.255,.41)));
     float caustic=rim*smoothstep(-.23,.63,-v.y+.29*v.x);
     vec3 reflected=mix(vec3(.91,.965,1.),vec3(.5,.74,1.),night);
     vec3 c=refracted*(.91-.49*rim)+reflected*(.045+.64*caustic+glint*glint*.99);
     gl_FragColor=vec4(c,droplet.y*coverage);
     #include <colorspace_fragment>
   }`
 });
 const beads=new T.InstancedMesh(geometry,material,cap);
 beads.frustumCulled=false;beads.renderOrder=2;beads.visible=false;
 beads.instanceMatrix.setUsage(T.DynamicDrawUsage);
 scene.add(beads);
 const spots=Array.from({length:cap},()=>({life:0}));
 const {abs,min,max,random,exp,sin}=Math;
 const matrix=new T.Matrix4();
 let cursor=0,emit=0,splash=0,lastHit=-1,clock=0,cool=0,enabled=false;
 function bead(side,burst,pace,cockpit){
   const a=spots[cursor++%cap];
   const r=random(),big=r**3;
   a.seed=random()*21;
   a.radius=.0027+.011*big+burst*(.004+.014*big);
   a.life=a.max=.46+random()*.68+big*.72+burst*.44;
   a.x=(side||((random()>.5)?1:-1))*(1-random()**1.27);
   a.y=random()*1.98-1;
   if(burst&&random()<.53)a.y=-.95+random()*1.26;
   // Avoid sitting directly on the next gate or on the bow.
   if(abs(a.x)<.34&&abs(a.y)<.4)a.x+=(a.x<0?-1:1)*(.35+random()*.11);
   a.vx=(a.x*.29+.09*sin(a.seed))*(.4+pace);
   a.vy=(.15+.7*burst+random()*(cockpit?.71:.35))*pace;
   a.run=(.12+random()*.31)*big;
 }
 return function update(p,dt,shot,active){
   if(!active||!p){
     enabled=beads.visible=false;u.splash.value=0;return;
   }
   if(!enabled||p.time<clock-.55){
     for(const a of spots)a.life=0;
     clock=splash=cool=emit=cursor=0;lastHit=-1;enabled=true;
   }
   clock=p.time;
   const speed=min(1,p.v/27),rain=u.rain.value,cockpit=shot===1;
   const factor=(cockpit?1.28:shot===3?.68:1)*(u.rich.value?1:.68);
   const slam=min(1,p.ride?.slam||0),wet=min(1,p.ride?.wet||0);
   const sidewash=min(1,abs(p.vel)*.077+abs(p.slip||0));
   const recent=p.impact&&p.impact.time>lastHit&&clock-p.impact.time<.29;
   cool=max(0,cool-dt);
   if(recent||(!cool&&slam>.25)){
     const k=recent?(p.impact.wreck?1:.48+p.impact.force*.52):slam*.79;
     if(recent)lastHit=p.impact.time;
     const side=recent?-p.impact.side:0;
     const count=Math.round((8+43*k)*factor);
     for(let j=0;j<count;j++)bead(j<count*.68?side:0,k,max(.67,speed),cockpit);
     splash=max(splash,k);cool=.29;
   }
   const rate=(rain*(22+speed*30)+speed*speed*(4+11*sidewash+15*wet))*factor;
   emit+=dt*rate;
   while(emit>=1){bead(0,wet*.37,speed,cockpit);emit--}
   const ar=u.aspect.value,fit=Math.min(1.05,ar*1.22);
   splash*=exp(-dt*4.9);u.splash.value=splash;
   beads.count=0;
   for(const a of spots){
     if(a.life<=0)continue;
     a.life-=dt;
     const age=a.max-a.life,e=1-exp(-dt*6.3);
     a.x+=a.vx*dt;a.y+=a.vy*dt;
     a.vx+=(a.run*.06*sin(a.seed+age*7.)-a.vx)*e;
     a.vy+=(-a.run*(.34+age)-a.vy)*e;
     // Clear a sightline from the bow to the next gate even as a bead runs.
     const clear=T.MathUtils.smoothstep(abs(a.x)+.46*abs(a.y-.08),.25,.56);
     const fade=clear*min(1,max(0,a.life*2.8),age*22);
     if(!fade||abs(a.y)>1.28||abs(a.x)>1.24)continue;
     const rad=a.radius*fit*(1.04+.25*fade),stretch=min(1,abs(a.vy)*1.8);
     matrix.makeScale(2*rad/ar,2*rad*(1+.85*stretch),1);
     matrix.setPosition(a.x,a.y,0);
     const i=beads.count++;
     state.setXYZW(i,a.seed,fade*.77,rad,stretch);
     beads.setMatrixAt(i,matrix);
   }
   if(beads.visible=beads.count>0){beads.instanceMatrix.needsUpdate=true;state.needsUpdate=true}
 };
}
