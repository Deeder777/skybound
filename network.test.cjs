const {server,stop}=require('./server'),assert=require('node:assert/strict')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function wait(condition){for(let n=0;n<200;n++){if(condition())return;await sleep(25)}throw Error('Message timeout')}
async function connect(){
let ws=new WebSocket('ws://127.0.0.1:'+server.address().port),out=[]
ws.onmessage=e=>out.push(JSON.parse(e.data))
await wait(()=>ws.readyState==1)
return {send:(action,opts={})=>ws.send(JSON.stringify({action,...opts})),last:()=>out.at(-1),ws}}
server.listen(0,'127.0.0.1',async()=>{
try{
let [a,b,c]=await Promise.all([connect(),connect(),connect()])
a.send('create');await wait(()=>a.last()?.room);let code=a.last().room
b.send('join',{code});await wait(()=>b.last()?.room)
c.send('join',{code:'!' });await wait(()=>c.last()?.error=='Invalid code')
c.send('join',{code});await wait(()=>c.last()?.error=='Room full')
a.send('ready');await wait(()=>a.last().players[0][1]);a.send('ready');await wait(()=>!a.last().players[0][1])
a.send('ready');b.send('ready')
await wait(()=>b.last()?.s)
let s=b.last().s
// A lobby survives a dropped connection, and the code stays joinable
let d=await connect(),e=await connect(),f=await connect();d.send('create',{name:'Host'});await wait(()=>d.last()?.room)
let lobby=d.last();d.ws.close();await sleep(80)
e.send('join',{code:lobby.room});await wait(()=>e.last()?.players?.length==2);assert.equal(e.last().players[0][2],false)
f.send('resume',{code:lobby.room,token:lobby.token});await wait(()=>e.last().players[0][2])
f.send('ready');e.send('ready');await wait(()=>f.last()?.s)
// Character choice in private rooms
let g=await connect(),h=await connect();g.send('create',{name:'A'});await wait(()=>g.last()?.open);let pr=g.last().room
h.send('join',{code:pr});await wait(()=>h.last()?.players?.length==2);assert.deepEqual(h.last().picks,[-1,-1])
g.send('pick',{pick:3});await wait(()=>h.last().picks?.[0]==3)
h.send('pick',{pick:3});await wait(()=>h.last().notice);h.send('pick',{pick:99});h.send('pick',{pick:15});await wait(()=>g.last().picks?.[1]==15);h.send('pick',{pick:8});await wait(()=>g.last().picks?.[1]==8)
g.send('ready');await wait(()=>h.last().players?.[0][1]);g.send('pick',{pick:1});await sleep(80);assert.equal(h.last().picks[0],3)
h.send('ready');await wait(()=>g.last()?.s);assert.deepEqual(g.last().s.p.map(p=>p.i),[3,8])
g.send('pick',{pick:1});h.ws.send(JSON.stringify({action:'leave'}));await wait(()=>g.last()?.s?.phase=='result')
// Team and free-for-all rooms: the host sets the mode, AI fills empty seats, a leaver's seat goes to the AI
{let h=await connect(),j=await connect(),k=await connect();h.send('create',{name:'Host'});await wait(()=>h.last()?.open);let rc=h.last().room
j.send('join',{code:rc,name:'Mate'});await wait(()=>h.last()?.players?.length==2)
j.send('mode',{mode:'ffa4'});await sleep(80);assert.equal(h.last().mode,'1v1')
h.send('mode',{mode:'2v2'});await wait(()=>j.last().mode=='2v2');assert.deepEqual(j.last().teams,[0,1])
j.send('team');await wait(()=>h.last().teams?.[1]==0);h.send('level',{level:4});await wait(()=>j.last().level==4)
h.send('ready');j.send('ready');await wait(()=>h.last()?.s);let st=h.last().s
assert.equal(st.p.length,4);assert.deepEqual(st.teams,[0,0,1,1]);assert.deepEqual(st.ai,[0,0,4,4])
k.send('join',{code:rc});await wait(()=>k.last()?.error);assert.match(k.last().error,/already playing/)
j.send('leave');await wait(()=>h.last()?.s?.ai?.[1]==4);assert.ok(!h.last().s.pause)
let solo=await connect();solo.send('create',{name:'Solo'});await wait(()=>solo.last()?.open);solo.send('mode',{mode:'ffa3'});await wait(()=>solo.last().mode=='ffa3');solo.send('ready');await wait(()=>solo.last()?.s);assert.equal(solo.last().s.p.length,3)
console.log('Team rooms, AI seats and AI takeover passed')}
let q1=await connect(),q2=await connect();q1.send('quick');q2.send('quick');await wait(()=>q1.last()?.s&&q2.last()?.s)
assert.deepEqual(q1.last().s.pick,[-1,-1])
a.send('input',{hp:0,damage:9999,x:5000,cast:4,score:[3,0]})
await sleep(250);let next=b.last().s
assert.deepEqual(next.p,s.p);assert.deepEqual(next.score,[0,0])
a.send('leave');await wait(()=>b.last()?.s?.phase=='result');assert.equal(b.last().s.winner,1)
console.log('Character choice passed')
console.log('Lobby reconnect passed')
console.log('Invalid/full rooms, readiness, countdown lock, forged health, forfeit passed')
}finally{stop()}})
