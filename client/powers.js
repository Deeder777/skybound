// Survival power cards: how each one looks. What they do is in shared/rules.js (POWERS and the pk() checks).
const POWER_ICON={ // 32 x 32 line drawings
might:'M8 24 22 10M19 7l6 6M22 4l6 6-4 4-6-6zM6 20l6 6M5 27l3-3',vigor:'M16 27C6 20 4 14 6.500 9.500 9 6 14 6.500 16 11c2-4.500 7-5 9.500-1.500C28 14 26 20 16 27zM16 13v8M12 17h8',
leech:'M16 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15zM12 19a4 4 0 0 0 4 4',haste:'M16 6a10 10 0 1 0 10 10M16 10v6l4 3M22 4l5 4-5 4',
swift:'M5 21h14l7 3v2H5zM7 21V9h6v5l6 7M20 9h7M22 13h5',twin:'M6 26 17 6M13 28 26 8M17 6l1 6M17 6l-5 3M26 8l0 6M26 8l-6 2',
trail:'M16 28c-6 0-9-4-9-8 0-5 5-7 5-13 4 2 6 5 6 8 1-1 2-2 2-4 3 3 5 6 5 9 0 4-3 8-9 8zM16 28c-3 0-4-2-4-4 0-3 4-4 4-7 2 2 4 4 4 7 0 2-1 4-4 4z',
dash:'M4 10h12M2 16h12M6 22h10M17 6l9 10-9 10',thorns:'M16 3v6M16 23v6M3 16h6M23 16h6M7 7l4 4M21 21l4 4M25 7l-4 4M11 21l-4 4M16 12a4 4 0 1 0 .1 0',
frost:'M16 3v26M5 9.500l22 13M27 9.500l-22 13M12 5l4 4 4-4M12 27l4-4 4 4',ember:'M7 25c4-1 5-5 9-9M10 28c6 0 12-6 13-12M23 16l3-9-9 3M20 13l6-6M5 20l3 1M9 14l2 3',
phoenix:'M16 28V14M16 14C12 5 6 5 3 8c4 0 5 3 5 6s4 5 8 4M16 14c4-9 10-9 13-6-4 0-5 3-5 6s-4 5-8 4M12 28l4-4 4 4',sigil:'M16 3l12 7v12l-12 7-12-7V10zM16 9l3 5 5 2-5 2-3 5-3-5-5-2 5-2z',
clarity:'M16 5c7 0 12 6 13 11-1 5-6 11-13 11S4 21 3 16C4 11 9 5 16 5zM16 11a5 5 0 1 0 .1 0',fury:'M16 3l3 9 10-1-8 6 4 10-9-6-9 6 4-10-8-6 10 1z',
harvest:'M9 29 21 7M21 7C16 2 8 3 4 9c6-2 12-1 15 3',slayer:'M16 3v18M12 21h8M16 21v8M8 9l8-6 8 6M7 13c0 4 4 6 9 6s9-2 9-6',storm:'M18 3 7 18h8l-2 11 12-16h-8z'}
const powerIcon=k=>'<svg viewBox="0 0 32 32" aria-hidden=true><path d="'+POWER_ICON[k]+'"/></svg>'
// the draft: three cards, rerolls and what you already own
function draft(s){let own=s.perk||{}
panel.innerHTML='<div class=draft><small>Wave '+s.wave+' cleared</small><h2>Choose a power</h2><div class=powers>'+s.cards.map((k,j)=>{let c=Duel.POWERS[k],n=own[k]||0;return '<button class="powercard r'+c.rank+'" onclick="takePower('+j+')"><small>'+['Common','Rare','Legendary'][c.rank]+'</small><i>'+powerIcon(k)+'</i><b>'+c.name+'</b><p>'+c.text+'</p><span class=pips>'+(c.max>1?Array.from({length:c.max},(_,q)=>'<u class="'+(q<n?'on':q==n?'next':'')+'"></u>').join(''):'')+'</span><kbd>'+(j+1)+'</kbd></button>'}).join('')+'</div>'+(s.rerolls?'<button class=reroll onclick="rerollPowers()"><span>New cards</span>　R · '+s.rerolls+'</button>':'')+(Object.keys(own).length?'<div class=owned>'+ownedPowers(own)+'</div>':'')+'</div>'}
const ownedPowers=o=>Object.keys(o).map(k=>'<span class="own r'+Duel.POWERS[k].rank+'" title="'+Duel.POWERS[k].name+'">'+powerIcon(k)+(o[k]>1?'<sub>'+o[k]+'</sub>':'')+'</span>').join('')
function takePower(j){if(state?.phase!='draft'||!local)return;let k=state.cards[j];if(!k)return;SFX.cue({i:9},'full',V(0,1,0),.8);local.choose(j);panel.innerHTML='';renderer.domElement.requestPointerLock?.()?.catch?.(()=>{})}
function rerollPowers(){if(state?.phase=='draft'&&local?.reroll()){draft(state);sound(5,1)}}
