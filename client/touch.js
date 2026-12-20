// Touch controls for phones and tablets. They feed the same inputs as keyboard and mouse
// (keys, held, held2, castKey, taps, yaw, pitch in play.js), so a phone player and a PC player
// meet in the same rooms on the same server with nothing special on either side.
const TouchPad=(()=>{
const on=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window&&navigator.maxTouchPoints>0
if(!on)return {on:false}
document.body.classList.add('touch')
// lighter graphics by default on phones; Settings can still raise it
try{if(localStorage.skyQuality==null)localStorage.skyQuality=1}catch{}
const pad=document.createElement('div');pad.id='pad';pad.dataset.nolang=''
pad.innerHTML=`<div class=stick><i></i></div><button class=pause aria-label=Pause>❚❚</button>
<div class=btns>
<button data-k=attack class=big aria-label=Attack><b>⚔</b><s>Attack</s></button>
<button data-k=special aria-label=Special><b>✦</b><s>Special</s></button>
<button data-k=ult aria-label=Awaken><b>★</b><s>R</s></button>
<button data-k=jump aria-label=Jump><b>⤒</b><s>Jump</s></button>
<button data-k=dash aria-label=Dash><b>»</b><s>Dash</s></button>
<button data-k=down class=small aria-label=Descend><b>⤓</b></button>
<button data-k=haste class=small aria-label=Haste><b>Q</b></button>
<button data-k=rewind class=small aria-label=Rewind><b>E</b></button>
<button data-k=face class=small aria-label="Face view"><b>V</b></button>
</div>`
document.body.append(pad)
const stick=pad.querySelector('.stick'),knob=stick.querySelector('i')
let move=null,looks=new Map(),buttons=new Map()
const R=55
const fight=()=>typeof active=='function'&&active()
const push=()=>{if(typeof flushInput=='function')flushInput()}
function full(){let d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{})}
function setMove(dx,dy){let l=Math.hypot(dx,dy),k=l>R?R/l:1;knob.style.transform=`translate(${dx*k}px,${dy*k}px)`
pad.f=-dy/R*k;pad.l=-dx/R*k;if(l<8)pad.f=pad.l=0;pad.sprint=l>R*1.25;push()}
pad.f=pad.l=0;pad.sprint=false
function press(k,down){if(!fight()&&down)return
let p=state?.p?.[me]
switch(k){
case 'attack':held=down;if(down){castKey=0;taps++}break
case 'special':held2=down;if(down)castKey=1;break
case 'ult':if(down)castKey=4;break
case 'jump':keys.Space=down;break
case 'down':keys.KeyC=down;break
case 'dash':keys.ShiftLeft=down;if(down)castKey=5;break
case 'haste':if(down)castKey=2;break
case 'rewind':if(down)castKey=3;break
case 'face':if(down)faceView=!faceView;break}
push()}
pad.addEventListener('touchstart',e=>{e.preventDefault();full();if(typeof unlock=='function')unlock()
for(let t of e.changedTouches){let b=t.target.closest('button')
if(b){if(b.classList.contains('pause')){if(typeof pauseMenu=='function')pauseMenu();continue}
buttons.set(t.identifier,b.dataset.k);b.classList.add('on');press(b.dataset.k,true);continue}
if(t.clientX<innerWidth*.42&&!move){move={id:t.identifier,x:t.clientX,y:t.clientY};stick.style.left=t.clientX+'px';stick.style.top=t.clientY+'px';stick.classList.add('on');setMove(0,0)}
else looks.set(t.identifier,{x:t.clientX,y:t.clientY})}},{passive:false})
pad.addEventListener('touchmove',e=>{e.preventDefault()
for(let t of e.changedTouches){
if(move&&t.identifier==move.id){setMove(t.clientX-move.x,t.clientY-move.y);continue}
let l=looks.get(t.identifier);if(!l)continue
let dx=t.clientX-l.x,dy=t.clientY-l.y;l.x=t.clientX;l.y=t.clientY;if(!state||popup.innerHTML)continue
let s=TouchPad.speed()
if(faceView||orbiting){orbitYaw-=dx*.009*s;orbitPitch=Math.max(-.3,Math.min(1,orbitPitch+dy*.007*s))}
else{yaw-=dx*.0058*s;pitch=Math.max(-.5,Math.min(.91,pitch+dy*.0048*s))}}},{passive:false})
function end(e){for(let t of e.changedTouches){
if(move&&t.identifier==move.id){move=null;stick.classList.remove('on');setMove(0,0);knob.style.transform=''}
looks.delete(t.identifier)
let k=buttons.get(t.identifier);if(k){buttons.delete(t.identifier);pad.querySelector(`[data-k=${k}]`)?.classList.remove('on');press(k,false)}}}
pad.addEventListener('touchend',end);pad.addEventListener('touchcancel',end)
// gallery: spin the knight with a finger
let last=null
addEventListener('touchstart',e=>{if(typeof view!='undefined'&&view=='gallery'&&!e.target.closest('button,input,select,.card,nav'))last=e.touches[0].clientX},{passive:true})
addEventListener('touchmove',e=>{if(last!=null&&view=='gallery'){spin+=(e.touches[0].clientX-last)*.012;last=e.touches[0].clientX}},{passive:true})
addEventListener('touchend',()=>last=null)
// show the pad only during a fight; per-knight buttons only for the knights that use them
function tick(){let show=typeof view!='undefined'&&view=='battle'&&state&&state.phase!='result'&&!popup.innerHTML
pad.classList.toggle('show',!!show)
let i=state?.p?.[me]?.i;pad.classList.toggle('chronis',i===4);pad.classList.toggle('flier',!!state?.p?.[me]?.fly||i===1)
if(!show&&(held||held2||move)){held=held2=false;keys={};move=null;stick.classList.remove('on');setMove(0,0)}
requestAnimationFrame(tick)}
tick()
return {on:true,pad,speed:()=>+(localStorage.skyTouchSpeed||1)}
})()
