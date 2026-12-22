const stats=require('./stats.cjs'),http=require('http'),fs=require('fs'),crypto=require('crypto'),{WebSocketServer}=require('ws'),D=require('./shared/rules')
const MIME={js:'text/javascript; charset=utf-8',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',glb:'model/gltf-binary',webp:'image/webp',jpg:'image/jpeg'},zlib=require('zlib'),cache=new Map()
const server=http.createServer((req,res)=>{
let file=req.url.split('?')[0].slice(1)||'index.html'
if(file=='favicon.ico')return res.writeHead(204).end()
// anonymous presence pings and the owner's stats page (see stats.cjs)
if(file=='hello'){stats.hello(new URL(req.url,'http://x').searchParams);return res.writeHead(204,{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}).end()}
if(file=='stats'||file=='stats.json'){let q=new URL(req.url,'http://x').searchParams;if(!stats.allowed(q))return res.writeHead(404).end()
let s=stats.summary(rooms,wss.clients.size);return file=='stats'?res.writeHead(200,{'Content-Type':MIME.html,'Cache-Control':'no-store','X-Robots-Tag':'noindex'}).end(stats.html(s,D.roster)):res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(s,null,1))}
if((file=='index.html'||file=='Survival.html')&&/Mozilla/.test(req.headers['user-agent']||''))stats.page() // Render's health check is not a browser
if(!/^(index\.html|Survival\.html|(client|shared)\/[a-zA-Z]+\.(css|js)|assets\/(portraits\/)?[a-z]+\.(glb|webp|jpg))$/.test(file))return res.writeHead(404).end()
let type=file.split('.').pop(),zip=/gzip/.test(req.headers['accept-encoding']||'')&&!['webp','jpg'].includes(type)
fs.stat(__dirname+'/'+file,(err,st)=>{if(err)return res.writeHead(404).end()
let tag='"'+st.size.toString(36)+'-'+Math.floor(st.mtimeMs).toString(36)+'"',key=file+zip
if(req.headers['if-none-match']===tag)return res.writeHead(304).end()
let reply=body=>res.writeHead(200,{'Content-Type':MIME[type],'Content-Length':body.length,ETag:tag,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff',...(zip?{'Content-Encoding':'gzip',Vary:'Accept-Encoding'}:{})}).end(body)
let hit=cache.get(key);if(hit?.tag===tag)return reply(hit.body)
let done=body=>{cache.set(key,{tag,body});reply(body)}
if(zip&&fs.existsSync(__dirname+'/'+file+'.gz'))return fs.readFile(__dirname+'/'+file+'.gz',(e,z)=>e?res.writeHead(500).end():done(z)) // made by npm run build
fs.readFile(__dirname+'/'+file,(err,data)=>{if(err)return res.writeHead(404).end()
zip?zlib.gzip(data,{level:6},(e,z)=>e?res.writeHead(500).end():done(z)):done(data)})})})
// Room modes: seats and how teams are formed. Empty seats in team and free-for-all rooms are played by the AI
const MODES={'1v1':2,'2v2':4,ffa3:3,ffa4:4},BOTS=['Aria','Bram','Cyra','Dax']
const wss=new WebSocketServer({server,maxPayload:2048}),rooms=new Map(),queue=new Set(),token=()=>crypto.randomBytes(20).toString('hex')
function send(w,msg){if(w?.readyState==1&&w.bufferedAmount<200000)w.send(JSON.stringify(msg))}
function notify(r){r.members.forEach((p,id)=>send(p.w,{room:r.code,id,token:p.token,players:r.members.map(m=>[m.name,m.ready,!!m.w]),again:r.members.map(m=>m.again),picks:r.members.map(m=>m.pick),teams:r.members.map(m=>m.team),mode:r.mode,size:MODES[r.mode],level:r.level,open:!!r.open,playing:!!r.g}))}
function add(w,r){queue.delete(w);w.r=r;let side=[0,1].map(k=>r.members.filter(m=>m.team==k).length);w.p={w,name:w.username,token:token(),ready:false,again:false,pick:-1,team:side[1]<side[0]?1:0};r.members.push(w.p);notify(r)}
function create(w){let code;do code=crypto.randomBytes(3).toString('hex').toUpperCase();while(rooms.has(code))
let r={code,members:[],mode:'1v1',level:2};rooms.set(code,r);add(w,r);return r}
function start(r){
let h=r.members,n=MODES[r.mode],names=h.map(p=>p.name),teams=r.mode=='2v2'?h.map(p=>p.team):names.map((_,i)=>i),ai=h.map(()=>0)
for(let k=h.length;k<n;k++){names.push(BOTS[k]+' (AI)');ai.push(r.level);teams.push(r.mode=='2v2'?(teams.filter(t=>t==0).length<2?0:1):k)}
stats.match(r.mode);r.g=D.game(names,0,[...h.map(p=>p.pick),...names.slice(h.length).map(()=>-1)],{teams,ai});r.members.forEach(p=>p.again=false);r.until=0;notify(r)}
function drop(r,p){r.members.splice(r.members.indexOf(p),1);if(!r.members.length)rooms.delete(r.code);else notify(r)}
function leave(w,explicit=false){
queue.delete(w);let r=w.r,p=w.p;if(!r||p.w!==w)return
w.r=null;p.w=null;p.until=Date.now()+(explicit?0:r.g?20000:90000)
if(!r.g){p.ready=false;if(explicit)drop(r,p);else notify(r)}
else if(r.g.s.phase!='result'&&!p.bot)r.g.s.pause=p.name+' disconnected'
}
wss.on('connection',w=>{
w.live=Date.now();w.count=0;w.on('error',()=>w.terminate())
w.on('pong',()=>w.live=Date.now())
w.on('message',data=>{
if(++w.count>180)return
let m;try{m=JSON.parse(data)}catch{return}if(!m||typeof m!='object')return
let r=w.r,p=w.p,err=error=>send(w,{error})
if(m.ping)return send(w,{pong:m.ping})
if(m.action=='leave'){leave(w,true);return}
if(r){
if(m.action=='ready'&&!r.g){p.ready=!p.ready;notify(r);if((r.mode=='1v1'?r.members.length==2:r.members.length>0)&&r.members.every(a=>a.ready&&a.w))start(r)}
// the host sets the mode and the AI level; anyone in a 2v2 room can change side while not ready
let setup=!r.g||r.g.s.phase=='result'
if(m.action=='mode'&&r.open&&setup&&p===r.members[0]&&MODES[m.mode]>=r.members.length){r.mode=m.mode;r.members.forEach(a=>{a.ready=false;a.again=false});notify(r)}
if(m.action=='level'&&r.open&&setup&&p===r.members[0]&&[1,2,3,4].includes(m.level)){r.level=m.level;notify(r)}
if(m.action=='team'&&r.mode=='2v2'&&setup&&!p.ready&&!p.again&&r.members.filter(a=>a.team==1-p.team).length<2){p.team=1-p.team;notify(r)}
// Private rooms: choose a character in the lobby or between matches. Each one can be taken once
if(m.action=='pick'&&r.open&&Number.isInteger(m.pick)&&m.pick>=-1&&m.pick<D.roster.length&&(r.g?r.g.s.phase=='result'&&!p.again:!p.ready)){
if(m.pick>=0&&r.members.some(a=>a!==p&&a.pick==m.pick))send(w,{notice:'Your rival already has that character'});else{p.pick=m.pick;notify(r)}}
if(m.action=='again'&&r.g?.s.phase=='result'){if(r.mode=='1v1'&&r.members.some(a=>!a.w))return err('Opponent left');p.again=true;notify(r);if(r.members.every(a=>a.again||!a.w)){r.members=r.members.filter(a=>a.w);start(r)}}
if(m.action=='input'&&r.g&&!r.g.s.pause)r.g.input(r.members.indexOf(p),{...m,lag:Math.round((w.rtt||0)*.03)})
return}
w.username=String(m.name||'Guest').replace(/[^a-z0-9 _-]/gi,'').trim().slice(0,16)||'Guest'
if(m.action=='resume'){let room=rooms.get(m.code),user=room?.members.find(a=>a.token===m.token)
if(!user||user.until<Date.now())return err('Session expired')
if(user.w)user.w.terminate();if(user.bot)return err('Session expired');user.w=w;user.until=null;w.r=room;w.p=user;if(room.g&&room.members.every(a=>a.w))room.g.s.pause='';notify(room);return}
if(rooms.size>=300&&m.action!='join')return err('Server is full, try again soon')
if(m.action=='create'){let room=create(w);room.open=true;notify(room)}
if(m.action=='join'){let room=rooms.get(m.code);if(!room)return err('Invalid code');if(room.g)return err('This room is already playing');if(room.members.length>=MODES[room.mode])return err('Room full');add(w,room)}
if(m.action=='quick'){queue.delete(w);let other=queue.values().next().value;if(other){let room=create(other);add(w,room);start(room)}else{queue.add(w);send(w,{waiting:true})}}
})
w.on('close',()=>leave(w))
w.on('pong',()=>w.rtt=Date.now()-w.sent)
})
let tick=0,last=performance.now(),debt=0
const interval=setInterval(()=>{
let now=performance.now();debt+=Math.min(200,now-last);last=now
while(debt>=1000/60){
debt-=1000/60;tick++
if(tick%60==0)for(let w of wss.clients){w.count=0;if(Date.now()-w.live>12000)w.terminate();else if(tick%120==0&&w.readyState==1){w.sent=Date.now();w.ping()}}
for(let r of rooms.values()){
if(!r.g){for(let a of [...r.members])if(!a.w&&Date.now()>=a.until)drop(r,a);continue}
let {s,events}=r.g
if(s.phase!='result'){
let gone=r.members.findIndex(a=>!a.w&&!a.bot&&Date.now()>=a.until)
// 1v1: the one who left forfeits. Larger matches go on with the AI in that seat
if(gone>=0&&r.mode=='1v1'){s.pause='';r.g.end(1-gone,true)}
else{if(gone>=0){r.members[gone].bot=true;s.ai[gone]=r.level;s.names[gone]+=' (AI)';if(r.members.every(a=>a.w||a.bot))s.pause=''}r.g.tick()}
}else{
r.until||=Date.now()+180000
if(r.members.every(p=>!p.w)||r.until<Date.now()){rooms.delete(r.code);for(let a of r.members)if(a.w)a.w.r=null;continue}}
if(tick%3==0){let msg={s,events:events.splice(0)};for(let a of r.members)send(a.w,msg)}
}
}
},8)
if(require.main===module)server.listen(process.env.PORT||8080,()=>console.log('Skybound listening on port',server.address().port))
module.exports={server,stop(){clearInterval(interval);for(let w of wss.clients)w.terminate();wss.close();server.close()}}

setInterval(()=>stats.log(rooms,wss.clients.size),36e5).unref()
