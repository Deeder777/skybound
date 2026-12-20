// Game controller support (Xbox, PlayStation and other "standard" controllers through the browser).
// In fights it feeds the same inputs as keyboard and mouse (keys, held, held2, castKey, taps, yaw, pitch),
// so controller players meet keyboard players in the same rooms. In menus it moves a highlight between buttons.
//   Left stick move (click it to sprint)   Right stick aim (click it for face view)
//   RT attack (tap fast to break free)     LT special
//   RB dash   A jump / rise   B descend   Y awaken (R)
//   LB haste and X rewind (Chronis)        Start pause   D-pad / left stick + A in menus, B to go back
// Classic Survival (Survival.html) uses the same file with its own keys: see classic() below.
const CLASSIC=typeof ClassicKits!='undefined'
const Pad=(()=>{
const Analog={f:0,l:0,sprint:false}
let was=[],sent={x:0,y:0,t:0},lastMove=0,connected=false,assist=true
const dead=(v,d=.16)=>Math.abs(v)<d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d)
const fight=()=>CLASSIC?mode=='play':typeof active=='function'&&active()
const push=()=>{if(typeof flushInput=='function')flushInput()}
addEventListener('gamepadconnected',e=>{connected=true;if(CLASSIC){if(typeof say=='function'&&mode=='play')say('Controller connected')}else if(typeof note=='function')note('Controller connected');document.body.classList.add('pad')})
addEventListener('gamepaddisconnected',()=>{connected=[...navigator.getGamepads()].some(Boolean);if(!connected){document.body.classList.remove('pad');release()}})
function release(){Analog.f=Analog.l=0;Analog.sprint=false;if(CLASSIC){for(let c of [...down_])key(c,false);return}if(typeof held!='undefined'){held=held2=false;keys.Space=keys.KeyC=keys.ShiftLeft=false}}
// ---- menus: move a highlight between the visible buttons with the d-pad or stick
function targets(){let root=CLASSIC?(mode=='book'?$('book'):document.body):popup.innerHTML?popup:document.body
return [...root.querySelectorAll('button,input,select,[onclick]')].filter(e=>{let r=e.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(e).visibility!='hidden'&&!e.closest('#pad')&&!e.disabled})}
function move(dx,dy){let list=targets();if(!list.length)return
let cur=document.activeElement;if(!list.includes(cur)){(list.find(e=>e.matches('button.gold'))||list.find(e=>e.tagName=='BUTTON')||list[0]).focus();return}
let a=cur.getBoundingClientRect(),ax=a.x+a.width/2,ay=a.y+a.height/2,best=null,score=1e9
for(let e of list){if(e==cur)continue;let r=e.getBoundingClientRect(),x=r.x+r.width/2-ax,y=r.y+r.height/2-ay
let along=x*dx+y*dy;if(along<=4)continue;let side=Math.abs(x*dy-y*dx),s=along+side*2.2;if(s<score){score=s;best=e}}
if(best){best.focus();best.scrollIntoView?.({block:'nearest'})}}
function back(){if(CLASSIC){if(mode=='book')return key('Tab',true),key('Tab',false);if(mode=='paused')return key('KeyP',true),key('KeyP',false);return}
let b=[...(popup.innerHTML?popup:document).querySelectorAll('button')].find(e=>/^(Return|Close|Resume|Назад|Закрыть|Продолжить|Orqaga|Yopish|Davom etish)$/i.test(e.textContent.trim()));if(b)b.click();else if(state&&view=='battle'&&typeof pauseMenu=='function'&&!popup.innerHTML)pauseMenu()}
function pressFocused(){let e=document.activeElement;if(!e||e==document.body){move(0,1);return}
if(e.tagName=='SELECT'){e.selectedIndex=(e.selectedIndex+1)%e.options.length;e.dispatchEvent(new Event('change'))}else e.click()}
function nudge(dir){let e=document.activeElement;if(e?.type=='range'){e.value=+e.value+dir*(+e.step||.05)*(e.max-e.min>3?1:2);e.dispatchEvent(new Event('input'));return true}return false}
// ---- light aim help: turn a little toward the enemy nearest the crosshair while you are not steering
function help(d,steer){if(!assist||steer>.05||!state)return;let p=state.p[me],q=typeof rival=='function'&&rival(state);if(!p||!q||!q.hp)return
let a=Duel.angle(p,q),diff=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));if(Math.abs(diff)<.5)yaw+=diff*Math.min(1,d*2.2)}
let last=performance.now()
function frame(now){requestAnimationFrame(frame);let d=Math.min(.05,(now-last)/1000);last=now
let g=[...(navigator.getGamepads?.()||[])].find(x=>x&&x.connected);if(!g){if(connected)release();return}
let b=g.buttons.map(x=>x.pressed||x.value>.35),down=i=>b[i]&&!was[i],up=i=>!b[i]&&was[i]
let lx=dead(g.axes[0]||0),ly=dead(g.axes[1]||0),rx=dead(g.axes[2]||0),ry=dead(g.axes[3]||0)
if(fight()&&CLASSIC){classic(b,down,up,lx,ly,rx,ry,d)}
else if(fight()){if(typeof unlock=='function'&&b.some(Boolean))unlock()
let p=state.p[me],changed=false
Analog.f=-ly;Analog.l=-lx;Analog.sprint=!!b[10]
// aim: curved response so small pushes are precise
let s=+(localStorage.skyPadSpeed||1),cx=Math.sign(rx)*rx*rx,cy=Math.sign(ry)*ry*ry
if(faceView||orbiting){orbitYaw-=cx*3*d*s;orbitPitch=Math.max(-.3,Math.min(1,orbitPitch+cy*2*d*s))}
else{yaw-=cx*3.1*d*s;pitch=Math.max(-.5,Math.min(.91,pitch+cy*1.9*d*s));help(d,Math.abs(rx)+Math.abs(ry))}
if(down(7)){held=true;castKey=0;taps++;changed=true}if(up(7)){held=false;changed=true}
if(down(6)){held2=true;castKey=1;changed=true}if(up(6)){held2=false;changed=true}
if(down(5)){castKey=5;keys.ShiftLeft=true;changed=true}if(up(5)){keys.ShiftLeft=false;changed=true}
if(down(0)||up(0)){keys.Space=!!b[0];changed=true}
if(down(1)||up(1)){keys.KeyC=!!b[1];changed=true}
if(down(3)){castKey=4;changed=true}
if(down(4)){castKey=2;changed=true}
if(down(2)){castKey=p?.i===4?3:1;changed=true}
if(down(11))faceView=!faceView
if(down(9)||down(8)){if(typeof pauseMenu=='function')pauseMenu()}
let moved=Math.hypot(lx-sent.x,ly-sent.y)>.2||(!!(lx||ly)!=!!(sent.x||sent.y))
if(changed||moved||((lx||ly||rx||ry)&&now-sent.t>90)){push();sent={x:lx,y:ly,t:now}}}
else{if(Analog.f||Analog.l||Analog.sprint)release()
// menus and pause
let dx=(b[15]?1:0)-(b[14]?1:0)||(Math.abs(lx)>.55?Math.sign(lx):0),dy=(b[13]?1:0)-(b[12]?1:0)||(Math.abs(ly)>.55?Math.sign(ly):0)
if((dx||dy)&&now-lastMove>(lastMove&&now-lastMove<400?150:260)){if(!(dx&&!dy&&nudge(dx)))move(dx,dy);lastMove=now}if(!dx&&!dy)lastMove=0
if(down(0))pressFocused()
if(down(1))back()
if(down(9)){if(CLASSIC){if(mode=='paused'){key('KeyP',true);key('KeyP',false)}else pressFocused()}else if(popup.innerHTML&&typeof resume=='function'&&state&&view=='battle')resume();else pressFocused()}
if(!CLASSIC&&typeof view!='undefined'&&view=='gallery'&&rx)spin+=rx*3*d}
was=b}
requestAnimationFrame(frame)
// ---- Classic Survival: press its own keys and mouse buttons
const down_=new Set()
function key(code,on){if(on)down_.add(code);else down_.delete(code);dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,key:code}))}
function hold(code,on){if(on!=down_.has(code))key(code,on)}
function mouse(button,on){let e={button,preventDefault(){}};if(on)window.onmousedown?.(e);else window.onmouseup?.(e)}
function classic(b,down,up,lx,ly,rx,ry,d){
hold('KeyW',ly<-.35);hold('KeyS',ly>.35);hold('KeyA',lx<-.35);hold('KeyD',lx>.35)
let s=+(localStorage.skyPadSpeed||1),k=1/.003*d*s
if(rx||ry)window.onmousemove?.({movementX:Math.sign(rx)*rx*rx*3.1*k,movementY:Math.sign(ry)*ry*ry*1.9*k})
if(down(7))mouse(0,true);if(up(7))mouse(0,false)
if(down(6))mouse(2,true);if(up(6))mouse(2,false)
hold('Space',!!b[0]);hold('KeyC',!!b[1]);hold('ShiftLeft',!!b[5]||!!b[10])
if(down(2)){key('KeyE',true)}if(up(2))key('KeyE',false)
if(down(4)){key('KeyQ',true);key('KeyQ',false)}
if(down(3)){key('KeyZ',true);key('KeyZ',false)}
if(down(14))choose(idx-1);if(down(15))choose(idx+1)
if(down(12)){key('Tab',true);key('Tab',false)}
if(down(8)||down(13)){key('KeyF',true);key('KeyF',false)}
if(down(11)){key('KeyV',true);key('KeyV',false)}
if(down(9)){release();key('KeyP',true);key('KeyP',false)}}
// rumble when you are hit, stronger for big hits
function rumble(strong,weak,ms){let g=[...(navigator.getGamepads?.()||[])].find(x=>x&&x.connected);g?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:strong,weakMagnitude:weak}).catch(()=>{})}
return {Analog,rumble,setAssist:v=>assist=v,connected:()=>connected}
})()
