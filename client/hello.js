// Anonymous "I'm here" ping for the owner's stats page (/stats). Once a minute each open game tab
// sends a random browser id (no name, nothing personal), what it is doing and the knight in use.
(()=>{
if(location.protocol=='file:')return
let id;try{id=localStorage.skyVisitor||(localStorage.skyVisitor=Math.random().toString(36).slice(2,12))}catch{id='x'+Math.random().toString(36).slice(2,10)}
const classic=typeof ClassicKits!='undefined'
function doing(){
try{if(classic)return [mode=='play'||mode=='paused'||mode=='book'?(practice?'classic-practice':'classic-waves'):'classic-menu',idx]
if(view=='battle'&&local)return [local.s.survival?'survival':'practice',local.s.p[0]?.i]
if(view=='battle'&&state)return ['online-match',state.p[me]?.i]
if(session||view=='online')return ['room-lobby',-1]
return [view=='gallery'?'gallery':'menu',-1]}catch{return ['menu',-1]}}
let last=''
function ping(){if(document.visibilityState!='visible')return
let [a,k]=doing();last=a,base=typeof home_url=='function'?home_url():location.origin
let q='id='+id+'&a='+a+'&k='+(k??-1)+'&l='+((typeof Lang!='undefined'&&Lang.get())||'en')+'&c='+([...(navigator.getGamepads?.()||[])].some(Boolean)?1:0)
fetch(base+'/hello?'+q,{mode:'no-cors',keepalive:true,cache:'no-store'}).catch(()=>{})}
setTimeout(ping,4000);setInterval(ping,60000);setInterval(()=>{if(document.visibilityState=='visible'&&doing()[0]!=last)ping()},5000);document.addEventListener('visibilitychange',ping)
})()
