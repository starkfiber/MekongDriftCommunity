// Check parameter automation without requiring an audio device.
import assert from 'node:assert/strict';
import {motorSound} from '../engine/sound.js';
const sources=[],gains=[];
const param=()=>({
 value:0,
 setTargetAtTime(v){assert(Number.isFinite(v));this.value=v},
 setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}
});
const node=()=>({connect(destination){return destination}});
class Context{
 sampleRate=8000;
 currentTime=0;
 resume(){return Promise.resolve()}
 createDynamicsCompressor(){return {...node(),threshold:param(),ratio:param(),attack:param(),release:param()}}
 createGain(){const g={...node(),gain:param()};gains.push(g.gain);return g}
 createBiquadFilter(){return {...node(),frequency:param(),Q:param()}}
 createBuffer(_,size){return {getChannelData:()=>new Float32Array(size)}}
 createBufferSource(){
   const s={...node(),playbackRate:param(),start(){}};
   sources.push(s);
   return s;
 }
}
globalThis.window={AudioContext:Context};
globalThis.document={hidden:false};
try{
 const audio=motorSound(),p={time:3,build:{engine:0},v:24,vel:0,passed:0,exits:0};
 assert(audio.toggle());
 const engine=sources.at(-1),master=gains[0],wash=gains[1];
 function frame(input,mode='run'){
   p.input=input;
   p.time+=.02;
   audio.update(p,mode,'village',p.time);
   return engine.playbackRate.value;
 }
 const go=frame(0),water=wash.value,slow=frame(3),stop=frame(9);
 assert(stop<slow&&slow<go&&wash.value>water);
 const before=sources.length;
 p.exits++;
 frame(0);frame(0);
 assert.equal(sources.length,before+1);
 frame(0,'pause');assert.equal(master.value,0);
 audio.toggle();frame(0);assert.equal(master.value,0);
 console.log('PASS motor load, wash, one exit cue, pause and mute',go,slow,stop);
}finally{
 delete globalThis.window;
 delete globalThis.document;
}
