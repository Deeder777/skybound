// One script per attack, replayed in Survival.html and in the Arena simulation.
// [name, school, distance, seconds, [[time, action]...]]  L/l press and release left, R/r press and release right, E rewind, Q haste
const S=[]
const add=(...a)=>S.push(a)
for(let d of [3,5,6.5,12]){
for(let i of [0,1,3,4,5,6,7,8,9])add(`primary held`,i,d,3,[[0,'L'],[2.6,'l']])
add('lance tapped',2,d,2,[[0,'L'],[.05,'l'],[.8,'L'],[.85,'l']])
add('lance half charge',2,d,2,[[0,'L'],[.5,'l']])
add('lance full charge',2,d,3,[[0,'L'],[1.4,'l']])
add('stasis then shatter',4,d,4,[[0,'R'],[.1,'r'],[1,'R'],[1.1,'r']])
add('cyclone held 2s',1,d,4,[[0,'R'],[2,'r']])
add('cyclone held too long',1,d,5,[[0,'R'],[4.5,'r']])
add('puppet drag and fling',8,d,3,[[0,'R'],[1,'r']])
add('puppet held too long',8,d,5,[[0,'R'],[4.5,'r']])
for(let i of [0,3,7,9])add('special then primary',i,d,2.5,[[0,'R'],[.1,'r'],[1,'L'],[1.1,'l']])
add('firefall',5,d,4,[[0,'R']])
add('tide armour lance',2,d,3,[[0,'R'],[.6,'L'],[1.8,'l']])
add('overdrive bolts',6,d,3,[[0,'R'],[.5,'L'],[2.6,'l']])
add('hasted clock hand',4,d,4,[[0,'Q'],[.1,'L'],[2.8,'l']])}
add('flight duration',1,6,8,[[0,'R'],[.1,'r']]);add('fate duration',8,6,10,[[0,'R'],[.1,'r']]);add('null duration',0,15,6,[[0,'R']]);add('armour duration',2,6,9,[[0,'R']]);add('overdrive duration',6,6,8,[[0,'R']]);add('clones duration',9,15,9,[[0,'R']]);add('haste duration',4,15,6,[[0,'Q']])
add('gate lifetime',7,9,8,[[0,'R'],[.1,'r']]);add('rewind cost',4,15,2,[[0,'E']])
module.exports=S
