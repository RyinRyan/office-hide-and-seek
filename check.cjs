// Run with node check.cjs. No network or DOM required.
const assert=require('node:assert/strict'),fs=require('node:fs')
const note={},noop=()=>{},brush=new Proxy({},{get:()=>()=>({addColorStop:noop})})
const document={createElement:()=>({getContext:()=>brush})},cream='',ink='',mint='',blue=''
const rnd=n=>Math.floor(n/2),links=new Map(),beep=noop,render=noop
let solo=false,evade=false,state={players:[{id:0,score:0},{id:1,score:0}],round:0}
eval(['office.js','chase.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
for(let o of objects)for(let b of blocks)if(o!==b){
 assert(!(o[0]<b[0]+b[2]&&b[0]<o[0]+o[2]&&o[1]<b[1]+b[3]&&b[1]<o[1]+o[3]),'overlap '+o+' / '+b)
}
for(let [x,y,w,h] of cabinets)assert(free(x+w/2,y+h+22),'blocked cabinet '+x)
for(let [x,y] of spawn)assert(free(x,y))
start()
let [h,a]=state.players
state.phase='seek'
Object.assign(h,{x:350,y:95});Object.assign(a,{x:394,y:95})
assert(!visible(h,a))
use(h,3);assert(visible(h,a))
assert(!clearLine(h,a))
assert(!free(370,95))
for(let i=0;i<6;i++){
 Object.assign(a,{x:600,y:420,skin:i,cd:[0,0,0]})
 Object.assign(h,{x:565,y:420})
 use(a,0);assert([a.fast,state.smoke.length,a.nose,a.vz,state.decoys.length,a.shield][i])
 assert(a.cd[0]>0)
}
use(a,1);assert.equal(state.smoke.length,1)
Object.assign(a,{x:600,y:420});simulate(.01);assert(!a.found)
a.shield=0;simulate(.01);assert(a.found);assert.equal(state.phase,'end')
start();state.phase='seek'
Object.assign(h,{x:600,y:420,skin:2})
Object.assign(a,{x:70,y:164,skin:3,iy:-1})
use(a,0);use(h,0)
for(let j=0;j<44;j++)simulate(.016)
a.iy=0
for(let j=0;j<30;j++)simulate(.016)
assert.equal(a.z,62)
assert(state.trail.some(p=>p.id===a.id))
a.iy=1
for(let j=0;j<65;j++)simulate(.016)
assert.equal(a.z,0)
a.score=0
solo=true;evade=true;start();state.phase='seek'
for(let i=0;i<1500&&active();i++)simulate(.016)
assert.equal(state.phase,'end','AI should reach a stationary player')
evade=false;start();state.phase='seek';state.end=0;simulate(.01)
assert.equal(state.phase,'end');assert.equal(a.score,3)
solo=false;start()
let runner=hiders()[0],hunterPlayer=pursuer()
Object.assign(runner,{x:151,y:161,skin:3})
control(runner.id,{skill:4,x:0,y:-1})
for(let n=0;n<50;n++)simulate(.016)
assert(under(runner));assert.equal(runner.z,0)
control(runner.id,{skill:4});assert(runner.crouch)
for(let n=0;n<40;n++)simulate(.016)
assert(!under(runner));assert(runner.y<65)
control(runner.id,{skill:4,x:0,y:0})
Object.assign(runner,{x:305,y:115})
control(runner.id,{skill:5});assert(runner.locker>=0)
state.phase='seek'
Object.assign(hunterPlayer,{x:306,y:115})
simulate(.016);assert(!runner.found);assert(!visible(hunterPlayer,runner))
control(hunterPlayer.id,{skill:5});assert(runner.found)
start();runner=hiders()[0]
Object.assign(runner,{x:1260,y:130,skin:3})
for(let [x,y,z] of [[1260,68,50],[1354,68,102],[1440,68,145]]){
 control(runner.id,{skill:0,x:Math.abs(x-runner.x)>2?1:0,y:Math.abs(y-runner.y)>2?-1:0})
 for(let i=0;i<140;i++){
 if(dist(runner,{x,y})<2)runner.ix=runner.iy=0
 simulate(.016)
 }
 assert.equal(runner.z,z)
}
runner.ix=1;for(let i=0;i<65;i++)simulate(.016)
assert(runner.x>1550&&runner.z===145)
console.log('OK: tables, cabinets, cat climb, bridge, geometry, spawn, collision, sight, skills, bot pursuit, scoring')
`)
