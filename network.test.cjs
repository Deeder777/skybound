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
a.send('input',{hp:0,damage:9999,x:5000,cast:4,score:[3,0]})
await sleep(250);let next=b.last().s
assert.deepEqual(next.p,s.p);assert.deepEqual(next.score,[0,0])
a.send('leave');await wait(()=>b.last()?.s?.phase=='result');assert.equal(b.last().s.winner,1)
console.log('Lobby reconnect passed')
console.log('Invalid/full rooms, readiness, countdown lock, forged health, forfeit passed')
}finally{stop()}})
