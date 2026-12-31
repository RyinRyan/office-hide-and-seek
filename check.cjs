// Run with node check.cjs. No network or DOM required.
const assert=require('node:assert/strict'),fs=require('node:fs')
const note={},noop=()=>{},brush=new Proxy({},{get:()=>()=>({addColorStop:noop})})
const document={createElement:()=>({getContext:()=>brush})},cream='',ink='',mint='',blue=''
const rnd=n=>Math.floor(n/2),links=new Map(),beep=noop,render=noop
let solo=false,evade=false,state={players:[{id:0,score:0},{id:1,score:0}],round:0}
eval(['office.js','chase.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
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
console.log('OK: spawn, collision, sight, skills, bot pursuit, scoring')
`)
