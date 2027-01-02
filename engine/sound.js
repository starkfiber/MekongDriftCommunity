// All sound is synthesized locally after a deliberate user gesture.
// A four-stroke firing pattern, resonant exhaust, propeller wash and impacts.
export function motorSound(){
 let ctx,master,engine,intake,wash,hiss,rain,air,tone,rumble,noise;
 let enabled=false,lastHit=-1,lastPickup=-1,gate=0,boost=false,lastTime=0,landing=-1;
 function start(){
  const Context=window.AudioContext||window.webkitAudioContext;
  ctx=new Context({latencyHint:'interactive'});
  const compressor=ctx.createDynamicsCompressor();
  compressor.threshold.value=-15;compressor.ratio.value=5;compressor.attack.value=.003;compressor.release.value=.21;
  master=ctx.createGain();master.gain.value=0;master.connect(compressor).connect(ctx.destination);
  function gain(target){const g=ctx.createGain();g.gain.value=0;g.connect(target);return g}
  function band(type,hz,q,dest=master){
   const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;f.connect(dest);return f;
  }
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const n=noise.getChannelData(0);
  for(let j=0;j<n.length;j++)n[j]=(Math.random()+Math.random()-1);
  function flow(freq,q){
   const g=gain(master),src=ctx.createBufferSource();
   src.buffer=noise;src.loop=true;src.connect(band('bandpass',freq,q,g));src.start(0,Math.random()*1.9);return g.gain;
  }
  wash=flow(490,.65);hiss=flow(3100,.54);rain=flow(1640,.28);air=flow(180,.8);
  // Store a slightly uneven cycle with eight combustion pulses. Play rate is
  // modulated by throttle and load. No pure saw wave at cruising speed.
  const cycle=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.25),ctx.sampleRate);
  const a=cycle.getChannelData(0);
  for(let j=0;j<a.length;j++){
   const phase=8*j/a.length,k=Math.floor(phase),u=phase-k;
   const strike=Math.sin(Math.PI*u*2)*.59+Math.sin(Math.PI*u*4)*.24+
    Math.sin(Math.PI*u*8)*.29+Math.sin(Math.PI*u*14)*.12+Math.sin(Math.PI*u*24)*.046;
   a[j]=strike*(1-.65*u)*[1,.71,.92,.83,.95,.76,.89,.82][k]+n[j]*.13*Math.exp(-u*6);
  }
  engine=ctx.createBufferSource();engine.buffer=cycle;engine.loop=true;
  rumble=gain(master);tone=band('lowpass',520,.48,rumble);engine.connect(tone);
  intake=gain(master);engine.connect(band('bandpass',385,1.25,intake));engine.start();
 }
 function burst(f,q,level,duration,delay=0){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
  source.buffer=noise;filter.type='bandpass';filter.frequency.value=f;filter.Q.value=q;
  const t=ctx.currentTime+delay;
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(level,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  source.connect(filter).connect(g).connect(master);source.start(t,Math.random()*.9,duration);
 }
 // A metal strike and a short rising turbine sweep, independent of the gate cue.
 function pickup(pack){
   const t=ctx.currentTime;
   function ping(start,end,amp,length){
     const o=ctx.createOscillator(),g=ctx.createGain();
     o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+length);
     g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+length);
     o.connect(g).connect(master);o.start(t);o.stop(t+length);
   }
   if(pack){ping(255,1220,.135,.35);burst(2140,.52,.23,.39,.045)}
   else {ping(1550,1510,.085,.19);ping(3490,3460,.026,.094);burst(4200,1.2,.063,.074)}
 }
 function impact(force,broken){
  burst(140,.85,.95*force+.32,.36);burst(930,1.1,.66*force,.164);
  burst(2500,.44,.31*force,.62,.04);
  if(broken){burst(215,.9,.9,.75,.16);burst(1880,.73,.32,.7,.3);burst(440,2,.8,.52,.37)}
 }
 function ease(param,value,time=.08){param.setTargetAtTime(value,ctx.currentTime,time)}
 let lastStorm=-20,exits=0;
 function update(p,mode,weather,t,storm=0,squall=1){
   if(!ctx)return;
   const live=mode==='run'||mode==='count',on=enabled&&!document.hidden&&mode!=='pause'&&mode!=='done';
   ease(master.gain,on?.64:0,.035);
   if(p.time<lastTime){lastHit=-1;lastPickup=-1;landing=-1;gate=0;boost=false}lastTime=p.time;
   if(live&&p.pickup&&p.pickup.time>lastPickup){
     lastPickup=p.pickup.time;
     if(on&&p.time-lastPickup<.25)pickup(p.pickup.kind==='boost');
   }
   const cleared=live&&p.exits>exits;
   exits=p.exits||0;
   if(!on)return;
   if(cleared)burst(1840,.74,.14,.21);
   if(live&&storm>.73&&t-lastStorm>6){
     lastStorm=t;burst(128,.56,.43,1.06,.61);burst(79,.72,.39,1.04,.93);
   }
   // The motor unloads before the hull loses speed. Water and wind
   // follow actual motion even when the throttle is closed.
   const speed=live?Math.min(1,p.v/35):0;
   const brake=live&&p.input>=5,coast=live&&!brake&&p.input>=2;
   const throttle=p.wreck?0:!live?.38:brake?.31:coast?.6:1;
   const load=Math.min(1,Math.abs(p.vel)*.07);
   const hit=live&&!p.wreck?p.ride?.slam||0:0;
   if(hit>.36&&p.time-landing>.31){
     landing=p.time;
     burst(106,.87,.56*hit,.29);burst(590,.54,.34*hit,.41,.015);burst(2740,.38,.19*hit,.49,.038)
   }
   const f=.72+.072*hit+speed*(1.7+1.1*throttle)+p.build.engine*.05+.21*load+(p.boost?.31:0);
   ease(engine.playbackRate,f*(1+.016*Math.sin(t*21)+.008*Math.sin(t*39)),.046);
   ease(tone.frequency,350+speed*680+load*430);
   ease(rumble.gain,throttle*(.23+.074*speed));
   ease(intake.gain,throttle*(.095+.19*speed+.046*load));
   ease(wash,.022+(brake?.26:.16)*speed+.13*load);ease(hiss,.012+.066*speed+.086*load);
   ease(air,speed*.127);ease(rain,weather==='monsoon'?(.065+.116*speed)*(.26+.74*squall):0);
   if(live&&p.impact&&p.impact.time>lastHit&&p.time-p.impact.time<.3){
      lastHit=p.impact.time;impact(p.impact.force,p.impact.wreck)
   }
   if(live&&p.passed>gate){burst(1220,2,.11,.105);burst(430,.8,.15,.12,.042)}
   if(live&&!boost&&p.boost)burst(472,.39,.48,.54);
   gate=p.passed;boost=!!p.boost;
 }
 return {
  toggle(){if(!ctx)start();enabled=!enabled;if(enabled)ctx.resume().catch(()=>{});return enabled},
  wake(){if(enabled&&ctx.state!=='running')ctx.resume().catch(()=>{})},
  silence(){if(ctx)ease(master.gain,0,.008)},
  update
 };
}
