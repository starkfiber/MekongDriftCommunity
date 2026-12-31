import assert from 'node:assert/strict';
import {invitationURL,readInvitation,withoutRoom} from '../engine/invitations.js';
import {createRoomService} from '../engine/rooms.mjs';

const page='https://example.com/mekongdrift';
const link=invitationURL(page+'?ignored=1#course=night','ABC234');
assert.equal(link,page+'?room=ABC234#room=ABC234');
for(const value of [link,link.split('#')[0],page+'#room=abc234',page+'?room=abc234&utm_source=chat']){
 assert.equal(readInvitation(value),'ABC234');
}
for(const value of ['?room=','#room=O12345','?room=ABC234#room=ABC235','#room=garbage','?room=%3Ctest%3E']){
 assert.equal(readInvitation(page+value),'');
}
assert.equal(readInvitation(page+'#river=hau/3'),null);
assert.equal(withoutRoom(link),'/mekongdrift');
assert.equal(withoutRoom(page+'?lang=vi&room=ABC234#room=ABC234'),'/mekongdrift?lang=vi');
assert.throws(()=>invitationURL(page,'ABC234&token=private'));

// Two unrelated client addresses share the same private room. The driver
// on the guest connection still has to opt in before the host can start.
let now=1000;
const race=createRoomService(()=>now);
const build={hull:0,engine:0,livery:0};
const host={client:'192.0.2.15'},guest={client:'198.51.100.17'};
const a=race({op:'create',course:0,build},host);
const code=readInvitation(invitationURL(page,a.code));
const b=race({op:'join',code,build},guest);
assert.equal(b.players.length,2);
assert.equal(b.players.some(p=>p.ready),false);
const action=(seat,op,client)=>race({op,code,token:seat.token,ready:true},client);
assert(action(a,'ready',host).ok);
assert.equal(action(a,'start',host).status,409);
assert(action(b,'ready',guest).ok);
assert.equal(action(a,'start',host).phase,'countdown');
now+=4200;
assert.equal(race({op:'poll',code,token:b.token,input:0,seq:1},guest).phase,'racing');
console.log('PASS invite round-trip, code isolation and private race with distinct client addresses');

import {pastedRoom} from '../engine/invitations.js';
import {forgetSeat,parkSeat,takeSeat,pendingRoom} from '../engine/seat.js';
assert.equal(pastedRoom('Join room ABC234.\n'+link+'.'),'ABC234');
assert.equal(pastedRoom('Vào phòng abc234.'),'ABC234');
assert.equal(pastedRoom('Room ABC235. '+link),'');
assert.equal(pastedRoom('room ABC234. '+page+'?room=ABC234#room=ABC235'),'');
assert.equal(pastedRoom('https://example.com/#course=market'),'');
assert.equal(pastedRoom('  ab\u200bc234 '),'ABC234');
const slots=new Map();
Object.defineProperty(globalThis,'sessionStorage',{value:{
 setItem:(k,v)=>slots.set(k,v),getItem:k=>slots.get(k),removeItem:k=>slots.delete(k)
}});
const seat={code:a.code,token:a.token};
assert.equal(parkSeat(seat,{phase:'lobby',public:true},Date.now()),false);
assert.equal(parkSeat(seat,{phase:'results'},Date.now()),false);
assert.equal(parkSeat(seat,{phase:'racing'},Date.now()-16000),false);
assert(parkSeat(seat,{phase:'lobby'},Date.now()-16000));
assert.equal(pendingRoom(),a.code);
assert.equal(takeSeat('different'),null);
assert.equal(pendingRoom(),null);
assert(parkSeat(seat,{phase:'racing'},Date.now()));
assert.deepEqual(takeSeat(a.code),seat);
assert.equal(takeSeat(a.code),null);
forgetSeat();
assert.equal(slots.size,0);
console.log('PASS chat paste, conflicting invites, expiring one-use seat and release');

import {raceMessage} from '../engine/invitations.js';
for(const language of ['en','vi','km','lo','th']){
 const message=raceMessage(language,'Village Sprint','RACE23');
 assert.equal(pastedRoom(message),'RACE23');
 assert.equal(pastedRoom(message+'\n'+link),'');
}
assert.equal(pastedRoom('abc-234'),'ABC234');
assert.equal(pastedRoom('abc 234'),'ABC234');
assert.equal(pastedRoom('abc 2345'),'');
console.log('PASS five invitation languages and grouped codes');

// Simulate a Join that reached the room but whose response was lost.
// Restoring the same seat cannot depend on IP address or driver identity.
const privateRoom=race({op:'create',course:1,build},host);
const proof='z'.repeat(32);
const join={op:'join',build,code:privateRoom.code,joinProof:proof};
const recover={op:'recover',code:privateRoom.code,joinProof:proof};
assert.equal(race(recover).status,404);
assert.equal(race({...recover,joinProof:undefined}).status,400);
assert.equal(race({...join,joinProof:'short'}).status,400);
const first=race(join,guest);
const back=race(recover,{client:'203.0.113.7'});
assert.equal(back.you,first.you);
assert(back.token===first.token);
assert(race(join).token===first.token);
assert.equal(back.players.length,2);
assert(!JSON.stringify(back).includes(proof));
assert.equal(race({...recover,joinProof:'a'.repeat(32)}).status,404);
const other=race({op:'create',course:1,build});
assert.equal(race({...recover,code:other.code}).status,404);
const roomState=race({op:'poll',code:privateRoom.code,token:privateRoom.token});
assert(!JSON.stringify(roomState).includes(first.token));
assert(!JSON.stringify(roomState).includes(proof));
assert.equal(roomState.players.length,2);
assert(race({op:'ready',code:back.code,token:back.token,ready:true}).ok);
assert.equal(race(recover).status,404);
assert.equal(race(join).status,404);
assert.equal(race({op:'poll',code:privateRoom.code,token:privateRoom.token}).players.length,2);
assert.equal(race({op:'recover',code:race({op:'match',course:1,build}).code,joinProof:proof}).status,404);
now+=61000;
assert(!race(recover).ok);
console.log('PASS lost Join, duplicate retry, proof isolation, acknowledgement and expiry');
