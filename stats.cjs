// Owner's stats: who is playing right now and what happened since the server last started.
// Kept in memory only (the free server forgets it when it sleeps or redeploys); a summary line is
// also written to the log every hour, so Render's logs keep a rough history.
// The page is /stats?key=<STATS_KEY>. Without STATS_KEY set on the server the page does not exist.
const crypto=require('crypto')
const ACT=['menu','gallery','practice','survival','room-lobby','online-match','classic-menu','classic-practice','classic-waves']
const NAMES={menu:'Main menu',gallery:'Character gallery',practice:'Practice vs AI',survival:'Survival Mode','room-lobby':'Private room lobby','online-match':'Online match','classic-menu':'Classic Survival menu','classic-practice':'Classic practice grounds','classic-waves':'Classic Survival waves'}
const started=Date.now(),seen=new Map(),days=new Map(),knights=new Map(),langs=new Map(),modes=new Map()
let pings=0,peak={n:0,at:started},matches=0,loads=0
const day=t=>new Date(t+5*3600e3).toISOString().slice(0,10)  // Tashkent date
const bump=(m,k,n=1)=>m.set(k,(m.get(k)||0)+n)
function hello(q){
let id=String(q.get('id')||'').replace(/[^a-z0-9]/gi,'').slice(0,16);if(!id)return
let a=ACT.includes(q.get('a'))?q.get('a'):'menu',k=+q.get('k'),now=Date.now(),old=seen.get(id)
seen.set(id,{a,k:Number.isInteger(k)&&k>=0&&k<20?k:-1,at:now,first:old?.first||now,pad:q.get('c')=='1',lang:['en','ru','uz'].includes(q.get('l'))?q.get('l'):'en'})
if(!old){let d=day(now);if(!days.has(d))days.set(d,new Set());days.get(d).add(id);bump(langs,seen.get(id).lang)}
else days.get(day(now))?.add(id)||days.set(day(now),new Set([id]))
if(seen.get(id).k>=0&&!['menu','gallery','room-lobby','classic-menu'].includes(a))bump(knights,seen.get(id).k,1)
pings++;let n=online().length;if(n>peak.n)peak={n,at:now}
if(seen.size>20000)for(let [i,v] of seen)if(now-v.at>36e5)seen.delete(i)}
const online=()=>{let now=Date.now();return [...seen.values()].filter(v=>now-v.at<130000)}
function match(mode){matches++;bump(modes,mode)}
function page(){loads++}
function summary(rooms,sockets){let on=online(),by={};for(let v of on)by[v.a]=(by[v.a]||0)+1
let games=[...rooms.values()].filter(r=>r.g&&r.g.s.phase!='result')
return {now:new Date().toISOString(),upSince:new Date(started).toISOString(),online:on.length,doing:by,controllers:on.filter(v=>v.pad).length,
connections:sockets,rooms:rooms.size,matchesNow:games.length,matchesNowByMode:games.reduce((o,r)=>(o[r.mode]=(o[r.mode]||0)+1,o),{}),
visitorsSinceStart:seen.size,visitorsByDay:[...days].map(([d,s])=>[d,s.size]),peak:{players:peak.n,at:new Date(peak.at).toISOString()},
pageLoads:loads,onlineMatchesStarted:matches,matchesByMode:Object.fromEntries(modes),languages:Object.fromEntries(langs),
knightMinutes:[...knights].sort((a,b)=>b[1]-a[1]).map(([k,n])=>[k,Math.round(n)])}}
function allowed(q){let want=process.env.STATS_KEY,got=String(q.get('key')||'');if(!want||got.length!=want.length)return false
return crypto.timingSafeEqual(Buffer.from(got),Buffer.from(want))}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
function html(s,roster){
const row=(a,b)=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`,ago=t=>{let m=Math.round((Date.now()-Date.parse(t))/60000);return m<60?m+' min ago':Math.round(m/60)+' h ago'}
const tash=t=>new Date(Date.parse(t)+5*3600e3).toISOString().slice(0,16).replace('T',' ')
return `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta http-equiv=refresh content=15><title>Skybound stats</title>
<style>body{font:15px/1.5 system-ui,sans-serif;background:#0b1320;color:#f3ead7;margin:0;padding:24px;max-width:900px}h1{font:600 24px Georgia;color:#ffd27a;margin:0 0 4px}small{color:#a99c86}
.big{display:flex;gap:14px;flex-wrap:wrap;margin:18px 0}.big div{background:#15203a;border:1px solid #3a4766;border-radius:10px;padding:12px 18px;min-width:130px}.big b{display:block;font-size:30px;color:#ffd27a}
h2{font:600 16px system-ui;color:#ffd27a;margin:22px 0 6px}table{border-collapse:collapse;width:100%;max-width:520px}td{padding:4px 10px;border-bottom:1px solid #27324d}td:last-child{text-align:right}</style>
<h1>Skybound stats</h1><small>Updates every 15 s · server awake since ${tash(s.upSince)} (Tashkent time) · counts reset when the server sleeps or restarts</small>
<div class=big><div><b>${s.online}</b>playing now</div><div><b>${s.matchesNow}</b>online matches now</div><div><b>${s.rooms}</b>open rooms</div><div><b>${s.visitorsSinceStart}</b>visitors since start</div><div><b>${s.peak.players}</b>peak at once</div></div>
<h2>What people are doing now</h2><table>${Object.keys(s.doing).length?Object.entries(s.doing).sort((a,b)=>b[1]-a[1]).map(([a,n])=>row(NAMES[a]||a,n)).join(''):row('Nobody right now','0')}${row('Using a controller',s.controllers)}</table>
<h2>Since the server started</h2><table>${row('Different visitors',s.visitorsSinceStart)}${row('Game page loads',s.pageLoads)}${row('Online matches started',s.onlineMatchesStarted)}${Object.entries(s.matchesByMode).map(([m,n])=>row('  '+m+' matches',n)).join('')}${row('Busiest moment',s.peak.players+' players, '+ago(s.peak.at))}</table>
<h2>Visitors per day</h2><table>${s.visitorsByDay.map(([d,n])=>row(d,n)).join('')||row('No visits yet','0')}</table>
<h2>Most played knights</h2><table>${s.knightMinutes.slice(0,10).map(([k,n])=>row(roster[k]?.name||k,Math.max(1,Math.round(n))+' min')).join('')||row('No games yet','')}</table>
<h2>Languages</h2><table>${Object.entries(s.languages).map(([l,n])=>row({en:'English',ru:'Russian',uz:'Uzbek'}[l],n)).join('')||row('No visits yet','0')}</table>
<p><small>Raw numbers: <a style="color:#9ff4ff" href="/stats.json?key=${esc(process.env.STATS_KEY)}">stats.json</a></small></p>`}
function log(rooms,sockets){let s=summary(rooms,sockets);console.log(`stats: ${s.online} playing now, ${s.matchesNow} online matches, ${s.visitorsSinceStart} visitors and ${s.onlineMatchesStarted} online matches since start, peak ${s.peak.players}`)}
module.exports={hello,match,page,summary,allowed,html,log}
