let room=null,loaded=0,demoHold=.83,demoEnd=3,ws,session,state,local,me=0,wait=0,prevPhase='',yaw=0,pitch=.16,keys={},held=false,castKey,seq=0,ping=0,seen=0,prior=null,queue=[],events=[],lastCall=0,lastPing=0,fps=0,frames=0,frameAt=0,animTime=0,combo=0,lastHit=-1,injury=-1,practicePick=-1,retry,initialized=false
// Public game address. A copy opened from START_GAME.bat uses it too, so its rooms are joinable from anywhere
const ONLINE='https://skybound-51en.onrender.com'
function home_url(){return ONLINE&&(location.protocol=='file:'||/^(127\.0\.0\.1|localhost)$/.test(location.hostname))?ONLINE:location.origin}
function send(m){if(ws?.readyState==1)ws.send(JSON.stringify(m))}
function quit(){
clearTimeout(retry);document.exitPointerLock?.();if(ws){send({action:'leave'});ws.onclose=ws.onmessage=null;ws.close()}
ws=session=room=local=state=prior=example=null;events=[];queue=[];prevPhase='';me=0;keys={};held=false;castKey=null;hud.innerHTML=popup.innerHTML='';hud.className='';SFX.clear()}
function online(kind,code){
unlock()
if(location.protocol=='file:'&&!ONLINE){note('Online play is not set up');return}
let name=username();localStorage.knightName=name;popup.innerHTML='';view='online';wait=performance.now();sound(2)
panel.innerHTML=card('<small>Twenty Sigils　 /　 Online</small><h2>'+(kind?'Connecting':'Finding a rival')+'</h2><p id=waiting>Connecting to server…</p>'+back())
connect({action:['quick','create','join'][kind],code:code?.toUpperCase().trim(),name})}
function connect(first){
let w=ws=new WebSocket(home_url().replace(/^http/,'ws'))
w.onopen=()=>send(first)
w.onmessage=e=>{
let m=JSON.parse(e.data)
if(m.error){note(m.error);if(first.action=='resume'&&m.error=='Session expired')home();else if(!state&&m.error!='Opponent left')home();return}
if(m.notice){note(m.notice);return}
if(m.pong){ping=Date.now()-m.pong;return}
if(m.room){if(first.action=='resume')note('Reconnected');me=m.id;session={code:m.room,token:m.token};sound(m.players.length+me,1);let asked=room?.again[me];room=m;lobby(m);refreshPick();if(m.again[me]&&!asked)note('Rematch requested');return}
if(m.s){prior=state;state=m.s;seen=performance.now();events.push(...m.events);if(view!='battle')enter()}
}
w.onclose=()=>{if(w!==ws)return
if(session){note('Reconnecting…');retry=setTimeout(()=>connect({action:'resume',...session}),900)}
else{home();note('Connection closed')}}}
function enter(){view='battle';panel.innerHTML=popup.innerHTML='';prevPhase='';example=null;awake=false;zoom=7.65;pitch=.084;shown=null;fresh=true;SFX.clear()}
function practice(level,pick){unlock();me=0;practicePick=pick;local=Duel.game([username(),['','Novice','Adept','Elite','Master'][level]],level,pick);state=local.s;enter()}
function survive(pick,from=1){unlock();me=0;practicePick=pick;local=Duel.game([username()],0,pick,{survival:true,from});state=local.s;enter()}
function rematch(){if(local?.s.survival)survive(practicePick,(local.s.first||0)+1);else if(local)practice(local.s.bot,practicePick);else send({action:'again'})}
// Survival's crosshair: cast the camera ray onto the ground and softly lock a foe inside the same narrow cone
let held2=false,taps=0,faceView=false,orbiting=false,orbitYaw=0,orbitPitch=0,lookMix=0,lookDist=3.1
const aimFrom=V(),aimDir=V(0,0,1)
let aim=V(),locked=false,focus=V(),camLen=7.65,camYaw=0,camPitch=.084,fresh=true,shown=null,show=null
function target(p,q){
// the crosshair ray meets the ground, or for a shot into the sky, the arena's edge at that height
let o=aimFrom,v=aimDir.clone(),r=2,sky=false;for(;r<46;r+=.24){if(o.y+v.y*r<.15)break;if(Math.hypot(o.x+v.x*r,o.z+v.z*r)>19.4&&v.y>0){sky=true;break}}
aim.copy(o).addScaledVector(v,r);aimHigh=sky&&aim.y>1.6?aim.y:undefined;Duel.bound(aim);locked=false
if(q.hp){let w=V(q.x,q.y+1.42,q.z).sub(o),along=w.dot(v);if(along>.1&&w.addScaledVector(v,-along).length()/along<.125+(q.big?1.7/along:0))locked=true}
if(locked&&![3,7,8].includes(p.i)&&!p.storm){aim.set(q.x,0,q.z);aimHigh=undefined}}
let aimHigh
// the enemy nearest the crosshair; with one rival, always that rival
function rival(s,p=s.p[me]){let best,low=1e9;for(let o of s.p)if(o.team!=p.team){let a=Duel.angle(p,o),v=(o.hp?0:100)+Math.abs(Math.atan2(sin(yaw-a),cos(yaw-a)))+Duel.dist(p,o)*.01;if(v<low){low=v;best=o}}return best}
function controls(p,q){
let tp=typeof Pad!="undefined"&&Pad.Analog||{f:0,l:0},f=Math.max(-1,Math.min(1,+!!keys.KeyW-!!keys.KeyS+tp.f)),l=Math.max(-1,Math.min(1,+!!keys.KeyA-!!keys.KeyD+tp.l));target(p,show?.[q.id]||q)
let m={action:'input',x:f*sin(yaw)+l*cos(yaw),z:f*cos(yaw)-l*sin(yaw),yaw,ax:+aim.x.toFixed(3),az:+aim.z.toFixed(3),ay:aimHigh&&+aimHigh.toFixed(2),sel:locked&&!p.puppet,cast:castKey,hold:held,hold2:held2,taps,sprint:!!(keys.ShiftLeft||keys.ShiftRight||tp.sprint),walk:!!keys.KeyX,up:!!keys.Space,down:!!keys.KeyC,seq:++seq}
castKey=null
if(local)local.input(0,m)
else{send(m);queue.push({...m,at:performance.now()});if(queue.length>60)queue.shift()}}
// Esc while the mouse is captured only releases it, so losing the capture during a duel opens this menu. Practice really pauses
function pauseMenu(){if(!state||view!='battle'||state.phase=='result')return;keys={};held=held2=orbiting=false;flushInput();document.exitPointerLock?.()
popup.innerHTML=card('<small>'+(local?'Practice':'Online match')+'</small><h2>Paused</h2>'+(local?'':'<p>The match keeps going for the other players.</p>')+btn('Resume','resume()','gold')+btn('Settings','settings()')+btn('Leave match','home()'))}
function resume(){popup.innerHTML='';if(state&&!['result','draft'].includes(state.phase))renderer.domElement.requestPointerLock()?.catch(()=>{})}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!popup.innerHTML&&state&&view=='battle'&&['reveal','count','fight','win'].includes(state.phase))pauseMenu()})
function active(){return state?.phase=='fight'&&!popup.innerHTML}
function flushInput(){
if(!local&&active()){controls(state.p[me],rival(state));lastCall=performance.now()}}
window.onkeydown=e=>{
if(!state)return
if(e.code=='Escape'){if(popup.innerHTML)resume();else pauseMenu();return}
if(e.code=='Tab'||e.code=='Space')e.preventDefault()
if(state.phase=='draft'&&!popup.innerHTML&&!e.repeat){let j=['Digit1','Digit2','Digit3'].indexOf(e.code);if(j>=0)takePower(j);else if(e.code=='KeyR')rerollPowers();return}
if(!active())return
keys[e.code]=true;if(e.repeat)return
if(e.code=='KeyV'){faceView=!faceView;return}
let k={KeyQ:2,KeyE:state.p[me].i===4?3:1,KeyR:4,ShiftLeft:5,ShiftRight:5}[e.code];if(k!=null)castKey=k;if(k===1)held2=true;flushInput()}
onkeyup=e=>{keys[e.code]=false;if(e.code=='KeyE')held2=false;flushInput()};onblur=()=>{keys={};held=held2=orbiting=false;drag=false;flushInput()}
oncontextmenu=e=>e.preventDefault()
onmousedown=e=>{
unlock()
if(e.target.closest('button,input,.card,nav'))return
if(view=='gallery'){drag=true;return}
if(!state||popup.innerHTML||['result','draft'].includes(state.phase))return
if(!document.pointerLockElement)renderer.domElement.requestPointerLock()?.catch(()=>{})
if(e.button==1){e.preventDefault();orbiting=true;return}
if(active()){if(e.button==0){held=true;castKey=0;taps++}else if(e.button==2){held2=true;castKey=1}flushInput()}}
onmousemove=e=>{
if(drag){spin+=e.movementX*.012;return}
if(!state||popup.innerHTML||state.phase=='result')return
if(orbiting){orbitYaw-=Math.max(-260,Math.min(260,e.movementX))*.005;orbitPitch=Math.max(-.3,Math.min(1,orbitPitch+Math.max(-135,Math.min(135,e.movementY))*.004));return}
yaw-=Math.max(-260,Math.min(260,e.movementX))*.003;pitch=Math.max(-.5,Math.min(.91,pitch+Math.max(-135,Math.min(135,e.movementY))*.003))}
onmouseup=e=>{if(e.button==0){held=drag=false;flushInput()}else if(e.button==2){held2=false;flushInput()}else if(e.button==1)orbiting=false}
onwheel=e=>{if(state){if(lookMix>.5)lookDist=Math.max(1.6,Math.min(6,lookDist+Math.sign(e.deltaY)*.35));else if(active())zoom=Math.max(4.4,Math.min(11.7,zoom+Math.sign(e.deltaY)*.65))}else if(view=='gallery')zoom=Math.max(1,Math.min(6,zoom+Math.sign(e.deltaY)*.25))}
function projected(q,h=2.8){let v=V(q.x,q.y+h,q.z).project(cam);return {left:50+v.x*50+'%',top:50-v.y*50+'%',display:v.z>1?'none':'block'}}
function handle(e,t){
if(!Number.isFinite(e.x+e.z))return
if(e.type=='beast'){SFX.beast(e);return}
if(e.type=='closed'){if(e.id==me&&state?.p[e.id]?.i===7)note('Portals closed');return}
SFX.event(e,me,id=>{let h=state&&body(state.p[id])||example&&model(example.s.p[id].i);return h?h.tip():V(e.x,1.3,e.z)},id=>(show||state?.p||example.s.p)[id])
if(e.type=='cast'&&e.k===4&&state){let n=document.createElement('div');n.className='ultname';n.style.setProperty('--c',R[e.i].color);n.innerHTML='<small>'+state.names[e.id]+'</small>'+R[e.i].moves[4];hud.append(n);setTimeout(()=>n.remove(),2200)}
if(e.type=='hit'&&state&&e.n>0){
let n=document.createElement('div'),big=e.n>=60;n.className='float'+(big?' big':'')+(e.crit?' crit':'');n.textContent=e.n+(e.crit?'!':'');n.style.color=e.id==me?'#ff6672':SFX.palette[e.i];Object.assign(n.style,projected(e,(e.big?3.6:2.1)+Math.random()*.3));n.style.marginLeft=(Math.random()*50-25)+'px';hud.append(n);setTimeout(()=>n.remove(),900)
if(e.id==me){injury=t;if(typeof Pad!='undefined')Pad.rumble(Math.min(1,e.n/120),.5,big?260:120)}else if(e.from==null||e.from==me){combo=t-lastHit<1.65?combo+1:1;lastHit=t}}}
const p_yaw=o=>o.yaw
const BUFFS={null:'Null field',fly:'Flight',armor:'Tide armor',fast:'Haste',volt:'Overdrive',gate:'Portals',fate:'Fate weave',copies:'Clones',stun:'Frozen',awake:'Awakened',free:'Unbound'}
let lastStep=-1,cinema=0,orbit=0,wonAt=0,partyTimer=0
const damp=(a,b,s,d)=>a+(b-a)*(1-Math.exp(-s*d)),ease=x=>(x=Math.max(0,Math.min(1,x)))*x*(3-2*x)
function blocked(q,s,r){if(q.y<3.1)for(let b of s.blocks)if(b.hp&&Math.hypot(q.x-b.x,q.z-b.z)<1.1+r)return true;let l=Math.hypot(q.x,q.z);if(l>21.2&&q.y<8.2&&map!=1){let a=Math.atan2(q.x,q.z)/(tau/20)-.5,k=(Math.round(a)+.5)*tau/20;if(Math.hypot(q.x-sin(k)*23,q.z-cos(k)*23)<1.05+r)return true}return false}
// Survival's shoulder camera
function follow(s,render,a,b,p,d){
let {shake,kick,kickClock}=SFX.camera(),motion=SFX.opts.motion
if(fresh){camYaw=yaw;camPitch=pitch;camLen=zoom;focus.set(a.x-1.31*cos(yaw),a.y+1.88,a.z+1.31*sin(yaw));fresh=false}
camYaw=damp(camYaw,yaw,32,d);camPitch=damp(camPitch,pitch,28,d)
let back=V(-sin(camYaw)*cos(camPitch),sin(camPitch),-cos(camYaw)*cos(camPitch)),point=V(a.x-1.31*cos(camYaw),a.y+1.88,a.z+1.31*sin(camYaw))
if(blocked(point,s,.18))point.set(a.x,a.y+1.88,a.z)
focus.lerp(point,1-Math.exp(-d*22));if(focus.distanceTo(point)>2.6)focus.copy(point)
let far=zoom;for(let r=.36;r<=zoom;r+=.18){let q=focus.clone().addScaledVector(back,r);if(q.y<.36||blocked(q,s,.22)){far=Math.max(.38,r-.24);break}}
camLen=Math.min(far,damp(camLen,far,7,d))
cam.position.copy(focus).addScaledVector(back,camLen+shake*.24*motion);let look=focus.clone()
if(kickClock)cam.position.addScaledVector(kick,motion*sin(kickClock*32)*kickClock/.29)
let fov=54+motion*((p.charge||0)*4+(p.pending?.k===1?-1.6:0))+Math.min(1,Math.hypot(a.dx,a.dz)/12)*6+shake*5*motion
cam.lookAt(look);cam.updateMatrixWorld();aimFrom.copy(cam.position);cam.getWorldDirection(aimDir)
// V or the middle button swings the view round to the knight's face. Aiming keeps using the shoulder camera.
let want=(orbiting||faceView)&&s.phase!='win';lookMix=damp(lookMix,want?1:0,want?9:11,d);if(!orbiting&&!faceView){orbitYaw=damp(orbitYaw,0,7,d);orbitPitch=damp(orbitPitch,0,7,d)}
if(lookMix>.004){let turn=camYaw+Math.PI+(faceView?Math.PI+.35:0)*lookMix+orbitYaw,tilt=.06+orbitPitch,c=V(a.x,a.y+1.5,a.z),e=V(sin(turn)*cos(tilt),sin(tilt),cos(turn)*cos(tilt)),r=lookDist;for(let k=.5;k<=lookDist;k+=.2){let q=c.clone().addScaledVector(e,k);if(q.y<.25||blocked(q,s,.2)){r=Math.max(.9,k-.25);break}}
let m=ease(lookMix*1.6);cam.position.lerp(c.clone().addScaledVector(e,r),m);look.lerp(c,m);fov+=(44-fov)*m}
// awakening: a short low orbit around the transforming knight, then back behind the shoulder
let u=p.buff.awake||0,since=10-u,w=u&&since<.95?ease(since/.2)*(1-ease((since-.55)/.4)):0;cinema=w
if(w>0){let g=camYaw+Math.PI*(1-w)+w*(.62-since*.55),dist=2.5+1.5*ease((since-.45)/.3),c=V(a.x+sin(g)*dist,a.y+.7+since*.5,a.z+cos(g)*dist);cam.position.lerp(c,Math.min(1,w*2.5));look.lerp(V(a.x,a.y+1.4,a.z),Math.min(1,w*2));fov+=(46-fov)*w}
let party=s.phase=='draft'?3.4:s.phase=='win'?3-s.left:s.phase=='result'&&!s.survival?(performance.now()-wonAt)/1000:-1
if(party>=0&&s.winner>=0){let h=render.p.find(o=>o.team==s.winner&&o.hp)||render.p.find(o=>o.team==s.winner),k=ease(party/.7),g=h.yaw+.45-.9*ease(party/3);cam.position.lerp(V(h.x+sin(g)*3.6,h.y+1.35,h.z+cos(g)*3.6),k);look.lerp(V(h.x,h.y+1.25,h.z),k);fov+=(42-fov)*k;fresh=s.phase=='win'&&s.left<.05||fresh}
let slain=s.phase=='win'&&s.left>3&&render.p.find(o=>o.dragon)
if(slain){let k=ease((5-s.left)/.5),g=Duel.angle(slain,a)+.35;cam.position.lerp(V(slain.x+sin(g)*11.5,4.2,slain.z+cos(g)*11.5),k);look.lerp(V(slain.x,1.7,slain.z),k)}
cam.lookAt(look);cam.fov=w||party>=0?fov:damp(cam.fov,fov,7,d);cam.updateProjectionMatrix()}
function battle(s,t,d,now){
let p=s.p[me],q=rival(s),phase=s.phase,step=phase=='reveal'&&s.left>3?Math.floor(14*Math.sqrt((5-s.left)/2)): -1
let key=s.round+phase+step+(phase=='count'?Math.ceil(s.left):'')
if(key!=prevPhase){
prevPhase=key
if(phase=='reveal'){
combo=0;lastHit=-10;injury=-10;panel.innerHTML=popup.innerHTML='';hud.className='';hud.innerHTML=reel(s,step);yaw=me?Math.PI:0;pitch=.084;held=held2=false;castKey=null;queue=[];SFX.clear();fresh=true;shown=null
sound(step<0?p.i:step%R.length,step<0?4:1,0,step<0?.6:.2)
}else if(phase=='draft'){keys={};held=held2=orbiting=false;document.exitPointerLock?.();hud.innerHTML='';draft(s);panel.classList.add('settling');setTimeout(()=>panel.classList.remove('settling'),450);sound(9,4)}
else if(phase=='result'){document.exitPointerLock?.();popup.innerHTML='';hud.innerHTML=''
// the winner dances for three seconds before the score card comes up
let show=()=>{if(view!='battle'||state?.phase!='result')return;result(state);panel.classList.add('settling');setTimeout(()=>panel.classList.remove('settling'),1400)}
clearTimeout(partyTimer);wonAt=performance.now();if(!s.survival&&s.winner>=0){SFX.party();partyTimer=setTimeout(show,3000)}else show()
sound(s.winner==p.team?4:3,4)}
else{bars(s);if(phase=='win'&&s.winner>=0)setTimeout(()=>state?.phase=='win'&&SFX.party(),Math.max(0,s.left-3)*1000);sound(phase=='win'?s.winner==p.team?1:3:phase=='count'?4:5,phase=='win'?4:1)}
}
if(phase=='fight'&&(local||now-lastCall>30||castKey!=null)){controls(p,q);lastCall=now}
let render={...s,p:s.p.map(a=>({...a}))},a=render.p[me],b=render.p[q.id],late=local?debt:Math.min(.1,(now-seen)/1000)
if(phase=='fight'){
if(local){for(let o of render.p)if(!o.buff.stun&&!o.leap){o.x+=o.dx*debt;o.z+=o.dz*debt}}
else{
// the rival is interpolated between snapshots, your own knight is predicted with the server's movement code
if(prior?.round==s.round)for(let o of render.p){let i=o.id,old=prior.p[i],f=Math.min(1,(now-seen)/50);if(Duel.dist(old,o)<2.4)for(let k of ['x','y','z'])o[k]=old[k]+(o[k]-old[k])*f;let w=Math.atan2(sin(p_yaw(o)-old.yaw),cos(p_yaw(o)-old.yaw));o.yaw=old.yaw+w*f}
if(!p.leap&&!(p.held>0)&&!p.buff.stun&&p.hp&&queue.length){
let start=now-Math.min(300,now-seen+ping),m={...s.p[me],buff:{...s.p[me].buff}},j=0
for(let T0=start;T0<now;T0+=1000/60){while(j+1<queue.length&&queue[j+1].at<=T0)j++;m=Duel.predict(m,queue[j],s.blocks,1)}
if(shown&&Duel.dist(shown,m)<3){let k=1-Math.exp(-d*16);shown.x+=m.dx*d;shown.z+=m.dz*d;shown.x+=(m.x-shown.x)*k;shown.z+=(m.z-shown.z)*k;shown.y+=(m.y-shown.y)*(1-Math.exp(-d*26))}else shown={x:m.x,y:m.y,z:m.z}
a.x=shown.x;a.y=shown.y;a.z=shown.z;a.dx=m.dx;a.dz=m.dz}else shown=null
a.yaw=yaw}
if(local)a.yaw=yaw}
show=render.p
if(phase=='reveal'){
let N=render.p.length,order=lineup(s);for(let o of render.p){let j=order.indexOf(o.id);if(s.p[1].dragon){o.x=o.dragon?1.7:j?-3.4+j*.9:-1.5;o.yaw=Math.PI+(o.dragon?.32:-.25);o.z=o.dragon?6:j?3.5:-.6;o.y=0;o.dx=o.dz=0;continue}if(N==2){o.x=j?-1.25:1.25;o.yaw=(j?.5:-.5)+Math.PI}else{o.x=((N-1)/2-j)*1.45;o.yaw=Math.PI-o.x*.16}o.z=0;o.y=0;o.dx=o.dz=0}
let k=Math.min(1,(5-s.left)/5),z0=s.left>3?3.9:3.6-.5*k
cam.fov=40;cam.updateProjectionMatrix();cam.position.set(.5*sin(t*.5),1.35+.15*k,-z0-s.left*.16-(N>2?N*.75:0));cam.lookAt(0,1.12,0);if(s.p[1].dragon){cam.position.set(-.6+.35*sin(t*.5),1.15,-6.6-s.left*.22);cam.lookAt(.35,2.35,2)}fresh=true
}else follow(s,render,a,b,p,d)
cam.updateMatrixWorld();SFX.setYaw(camYaw+Math.PI)
drawGame(render,t,d,phase=='reveal',late,me)
let hero=models[p.i];if(hero&&phase!='reveal')hero.root.visible&&=camLen>1.5||cinema>0||lookMix>.3
for(let e of events.splice(0))handle(e,t)
if(['result','reveal','draft'].includes(phase))return
{let v=Math.hypot(a.dx,a.dz);if(v>2&&!a.y&&!p.buff.fly&&t-lastStep>2.1/Math.max(5,v)+.06){SFX.cue({i:0},s.map==1?'grass':'stone',V(a.x,0,a.z),.11);lastStep=t}}
for(let o of s.p){
$('h'+o.id).style.width=o.hp/(o.max||1000)*100+'%';$('m'+o.id).style.width=o.mp+'%'
$('b'+o.id).textContent=o.hp+(o.dragon?' HP　':' HP　'+Math.floor(o.mp)+' MP　')+'◆'.repeat(s.score[o.team])+' '+Object.keys(o.buff).filter(k=>BUFFS[k]).map(k=>BUFFS[k]+' '+Math.ceil(o.buff[k])).join(' · ')
}
$('timer').textContent=s.survival?s.kills+s.p.filter(o=>o.team&&!o.hp).length+' defeated':s.left<0?'Sudden death':phase=='fight'?Math.ceil(s.left):'120';if($('foes'))$('foes').textContent='　 '+(s.foes??s.p.length-1)+' left'
hud.classList.toggle('danger',p.hp<240);hud.querySelector('.cross').classList.toggle('lock',locked&&!p.storm&&!p.puppet)
let grab=hud.querySelector('.struggle'),by=phase=='fight'&&p.by;grab.hidden=!by;if(by){grab.querySelector('span').textContent={time:'Break out of stopped time',wind:'Tear free of the cyclone',thread:'Snap the threads'}[by];$('grip').style.width=Math.min(100,(p.grip||0)*100)+'%'}
let look=hud.querySelector('.looking'),down=phase=='fight'&&!p.hp&&s.p.length>2;look.hidden=!down&&(lookMix<.5||!faceView);look.textContent=down?'Knocked out · watching until the round ends':'Face view · V to return · wheel to zoom'
let own=JSON.stringify(s.perk||0);if(hud.dataset.own!=own||s.survival&&!hud.querySelector('.owned')){hud.dataset.own=own;hud.querySelector('.owned')?.remove();if(s.perk&&Object.keys(s.perk).length)hud.insertAdjacentHTML('beforeend','<div class=owned>'+ownedPowers(s.perk)+'</div>')}
hud.classList.toggle('drake',!!s.p[1].dragon)
let mid=hud.querySelector('.middle');mid.classList.toggle('won',phase=='win');mid.textContent=s.pause|| (phase=='count'?Math.ceil(s.left):phase=='win'?s.survival?'Wave '+s.wave+' cleared':s.winner<0?'Draw':wins(s,s.winner):s.left>(s.survival?9998.3:119.3)?'FIGHT':'')
for(let tag of hud.querySelectorAll('.tag')){let id=+tag.dataset.id,k=s.p[id],many=s.p.length>2;Object.assign(tag.style,projected(render.p[id],k.big?5.6:2.8));if(cinema>.05||phase=='win'||many&&!k.hp)tag.style.display='none';tag.textContent=s.names[id]+(many?' · '+k.hp:'')+(k.by&&k.grip>.1?' · breaking free '+Math.round((k.grip||0)*100)+'%':'');tag.classList.toggle('ally',k.team==p.team);tag.classList.toggle('aim',many&&id==q.id)}hud.querySelector('.cross').style.opacity=cinema>.05||lookMix>.3||phase!='fight'?0:1;let chain=hud.querySelector('.combo');chain.hidden=!(combo>1&&t-lastHit<1.6);chain.innerHTML='<b>'+combo+'</b> hits'
let arrow=hud.querySelector('.alert');arrow.hidden=t-injury>.6;arrow.style.transform='translate(-50%,-50%) rotate('+(yaw-Duel.angle(p,q))+'rad)'
let ult=p.buff.awake
$('ult').style.width=(ult?ult*10:p.u)+'%';$('charge').textContent=ult?'Awakened · '+ult.toFixed(1)+'s':p.charge?'Lance · '+Math.round(100*p.charge)+'%':R[p.i].moves[4]+'　'+Math.floor(p.u)+'%'
let stopped=s.p.some(o=>o.team!=p.team&&o.buff.stun&&o.stunBy==me)
for(let k of Duel.slots(p.i)){
let o=$('cd'+k),cd=k===1&&p.i===4&&stopped?0:p.cd[k],cfg=Duel.kit[p.i][k];o.textContent=cd?cd.toFixed(1):p.mp<cfg[2]&&!(k===1&&p.i===4&&stopped)?'MP':k==4&&p.u<100?Math.floor(p.u)+'%':''
o.style.background='conic-gradient(#07081aec '+(cd?360*cd/cfg[3]:360)+'deg,#0a071333 0)'}
$('perf').textContent=fps+' FPS　'+(local?'Offline':ping+' ms')
$('matchinfo').hidden=!keys.Tab
if(keys.Tab)$('matchinfo').innerHTML=Duel.maps[s.map]+'<br>'+s.names.join(' vs ')+'<br>'+Duel.slots(p.i).map(k=>label(p.i,k)+'　 '+R[p.i].moves[k]).join('<br>')
}
let debt=0,previous=performance.now(),slow=0
function frame(now){
requestAnimationFrame(frame)
let d=Math.min(.1,(now-previous)/1000);previous=now;animTime+=d;let t=animTime
frames++;if(now-frameAt>1000){fps=Math.round(frames*1000/(now-frameAt))
// step resolution down only after several slow seconds, never in the background
if(state?.phase=='fight'&&fps<34&&document.visibilityState=='visible'){if(++slow>=3&&autoScale>.6){autoScale-=.15;slow=0;renderer.setPixelRatio(renderer.getPixelRatio()*.85);renderer.setSize(innerWidth,innerHeight);Heroes.shared.screen.value.set(renderer.domElement.width,renderer.domElement.height)}}else slow=0
frameAt=now;frames=0}
if(ws&&now-lastPing>1800){send({ping:Date.now()});lastPing=now}
if($('waiting'))$('waiting').textContent=(ws?.readyState==1?'Elapsed　':now-wait>4000?'Waking the server, this can take a minute　':'Connecting　')+Math.floor((now-wait)/1000)+'s'
music(t,state?.phase=='fight',state?.p[me].hp<220)
if(local&&popup.innerHTML&&view=='battle')debt=0;else if(local||example){let g=local||example;debt+=d;while(debt>=1/60){if(example&&g.s.elapsed>demoHold)g.input(0,{hold:false,yaw:spin,range:3.4});g.tick();debt-=1/60}events.push(...g.events.splice(0))}
let use=state?state.p.filter(p=>!p.dragon).map(p=>p.i):example?example.s.p.map(p=>p.i):[chosen]
for(let i=0;i<R.length;i++)if(models[i]&&!use.includes(i)&&models[i].root.parent){models[i].root.removeFromParent();models[i].reset()}
if(!state?.p.some(p=>p.dragon))hideDragon()
if(state){if(use.every(i=>model(i))){hud.classList.remove('loading');if(state.phase=='reveal'&&state.left<2.9&&warmRound!=state.round+use.join()){warmRound=state.round+use.join();SFX.warm(use.map(model))}battle(state,t,d,now)}else{hud.classList.add('loading');build(state.map);environment(t)}}
else{
let m=model(chosen)
if(example&&m&&model(example.s.p[1].i)){
let s=example.s;s.map=3;show=null;drawGame(s,t,d,false,0,0)
for(let e of events.splice(0))handle(e,t);if(s.elapsed>demoEnd){example=null;SFX.clear()}
}else{
build(stageMap);environment(t);arenaRing.visible=false
if(m){if(!m.root.parent){scene.add(m.root);m.reset()}m.root.visible=true;m.root.position.set(0,0,0);m.root.rotation.y=spin;if(awake&&!awakeAt)awakeAt=t;if(!awake)awakeAt=0;m.pose(t,{hp:1000,buff:{awake:awake?Math.max(4,10-(t-awakeAt)):0},dx:0,dz:0})}
SFX.frame(d,{shots:[],zones:[],p:[],phase:'menu'},[idleP,idleP],[m,m],0,0)}
let S=m?Heroes.SIZE[chosen]:1.17,k=Math.min(1,Math.max(0,(zoom-1)/2.6)),h=(1.62*(1-k)+.98*k)*S,side=-zoom*.26*Math.min(1.5,cam.aspect/1.6)
let gy=example?2.6:0;cam.fov=40;cam.updateProjectionMatrix();cam.position.set(side*.9,h+.2+.12*gy,zoom+1.1+gy);cam.lookAt(side,h,0)
}
SFX.display(d,!state);window.framesDrawn=(window.framesDrawn||0)+1}
const idleP={id:0,i:0,x:0,y:0,z:0,yaw:0,buff:{},gates:[],dx:0,dz:0}
let warmRound='',autoScale=1,awakeAt=0,stageMap=3
resize();home()
Heroes.load(chosen).then(()=>Heroes.loadAll((n,i)=>{loaded=n;let o=$('loading');if(o)o.style.width=n*10+'%'})).catch(e=>note(e.message))
let inviteCode=new URLSearchParams(location.search).get('room');if(inviteCode)joinDialog(inviteCode)
initialized=true;requestAnimationFrame(frame)
