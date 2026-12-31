const skills=[
 ['疾跑',9,'提速 2.5 秒，直线甩开追兵'],
 ['隐身',13,'隐去身形 3 秒，仍可被扫描'],
 ['分身',11,'沿前进方向放出诱饵，持续 4 秒'],
 ['护盾',14,'免疫抓捕 2 秒'],
 ['闪步',8,'向前闪移 115 像素，无法穿墙'],
 ['冰霜',12,'让附近 200 像素内的追兵减速 3 秒']
]
const hunter=[['扫描',10,'3 秒内透视 355 像素范围'],['定位',12,'标记最近目标的当前位置 4 秒'],['加速',8,'冲刺 2 秒']]
const smokeSkill=['烟幕',14,'遮挡视线 4 秒，可被扫描']
const active=()=>state&&['hide','seek'].includes(state.phase)
const live=()=>view&&['hide','seek'].includes(view.phase)
const hiders=()=>state.players.filter(a=>a.id!==state.seeker&&!a.found)
const pursuer=()=>state.players.find(a=>a.id===state.seeker)
const abilities=(a,id)=>a.id===id?hunter:[skills[a.skin],smokeSkill]
const spawn=[[600,420],[66,164],[1140,155],[175,605],[1120,685],[400,720]]
const keys=new Set()
let pointer=null,lastSignal='',lastSent=0,lastFrame=performance.now(),lastUpdate=0,signature=''
function resetInput(){keys.clear();pointer=null;lastSignal='';signature='';$('actions').replaceChildren()}
function start(){
 let s=state
 if(s.players.length<2)return
 note.textContent=''
 s.seeker=solo?(evade?1:0):s.players[s.round%s.players.length].id
 s.round++;s.phase='hide';s.end=Date.now()+8000;s.smoke=[];s.decoys=[];s.pin=null
 let k=0
 for(let a of s.players){
 let [x,y]=spawn[a.id===s.seeker?0:++k]
 Object.assign(a,{x,y,dx:1,dy:0,ix:0,iy:0,found:false,cd:[0,0,0],moving:false,scan:0,fast:0,slow:0,shield:0,invisible:0,brain:0,goal:null})
 }
 sync()
}
function finish(){
 for(let a of hiders())a.score+=2
 state.phase='end';state.smoke=[];state.decoys=[];state.pin=null
}
function move(a,dx,dy,d){
 if(free(a.x+dx*d,a.y))a.x+=dx*d
 if(free(a.x,a.y+dy*d))a.y+=dy*d
}
function control(id,m){
 if(!active())return
 let a=state.players.find(a=>a.id===id)
 if(!a||a.found||state.phase==='hide'&&id===state.seeker)return
 if(Number.isFinite(m.x)&&Number.isFinite(m.y)){
 let n=Math.max(1,Math.hypot(m.x,m.y))
 a.ix=m.x/n;a.iy=m.y/n
 if(a.ix||a.iy){a.dx=a.ix;a.dy=a.iy}
 }
 if(Number.isInteger(m.skill))use(a,m.skill)
}
function use(a,i){
 let spec=abilities(a,state.seeker)[i]
 if(!spec||a.cd[i]>0)return
 a.cd[i]=spec[1]
 if(a.id===state.seeker){
 if(i===0)a.scan=3
 if(i===1){
 let p=[...hiders(),...state.decoys].sort((x,y)=>dist(a,x)-dist(a,y))[0]
 if(p)state.pin={x:p.x,y:p.y,ttl:4}
 }
 if(i===2)a.fast=2
 }else if(i===1)state.smoke.push({x:a.x,y:a.y,ttl:4})
 else switch(a.skin){
 case 0:a.fast=2.5;break
 case 1:a.invisible=3;break
 case 2:state.decoys.push({x:a.x,y:a.y,dx:a.dx,dy:a.dy,skin:a.skin,name:a.name,moving:true,ttl:4});break
 case 3:a.shield=2;break
 case 4:for(let j=0;j<23;j++)move(a,a.dx,a.dy,5);break
 case 5:if(dist(a,pursuer())<=200)pursuer().slow=3;break
 }
}
function visible(a,b){
 if(a===b||a.found||state.phase==='end')return true
 if(state.phase==='hide'&&a.id===state.seeker)return false
 if(a.scan>0&&dist(a,b)<355)return true
 if(b.invisible>0||dist(a,b)>385||!clearLine(a,b))return false
 return !state.smoke.some(s=>{
 let x=b.x-a.x,y=b.y-a.y,t=Math.max(0,Math.min(1,((s.x-a.x)*x+(s.y-a.y)*y)/(x*x+y*y||1)))
 return Math.hypot(s.x-a.x-x*t,s.y-a.y-y*t)<92
 })
}
// Navigate on a clearance grid and skip waypoints along unobstructed paths.
const nodes=[],byCell=new Map()
for(let y=40;y<=800;y+=20)for(let x=40;x<=1160;x+=20)if(free(x,y,17)){
 let n={x,y,edges:[]};nodes.push(n);byCell.set(x+y*2000,n)
}
for(let n of nodes)for(let d of [-20,20,-40000,40000]){
 let b=byCell.get(n.x+n.y*2000+d)
 if(b)n.edges.push(b)
}
function nearest(p){
 let best=null,min=Infinity
 for(let n of nodes){let d=(n.x-p.x)**2+(n.y-p.y)**2;if(d<min){min=d;best=n}}
 return best
}
function route(a,b){
 if(clearLine(a,b,15))return b
 let src=nearest(a),dst=nearest(b),q=[dst],path=new Map([[dst,null]])
 for(let i=0;i<q.length&&!path.has(src);i++)for(let n of q[i].edges)if(!path.has(n)){path.set(n,q[i]);q.push(n)}
 let p=src
 while(path.get(p)&&clearLine(a,path.get(p),15))p=path.get(p)
 return p
}
function bot(a){
 let h=pursuer(),hunt=h===a
 if(hunt&&state.phase==='hide')return
 let d=dist(a,h)
 if(hunt){
 let target=[...hiders(),...state.decoys].filter(p=>visible(a,p)).sort((x,y)=>dist(x,a)-dist(y,a))[0]
 if(target){
 a.goal={x:target.x,y:target.y}
 if(dist(a,target)>110)use(a,2)
 }else{
 use(a,0);use(a,1)
 if(state.pin)a.goal=state.pin
 if(!a.goal||dist(a,a.goal)<30)a.goal=nodes[rnd(nodes.length)]
 }
 }else{
 if(d<160&&state.phase==='seek'){use(a,0);if(d<105)use(a,1)}
 if(!a.goal||dist(a,a.goal)<35||d<225){
 let opts=nodes.filter(p=>dist(a,p)>110&&dist(a,p)<270&&clearLine(a,p,16))
 a.goal=opts.sort((x,y)=>dist(y,h)-dist(x,h))[0]||nodes[rnd(nodes.length)]
 }
 }
 let p=route(a,a.goal),n=dist(a,p)||1
 a.dx=a.ix=(p.x-a.x)/n;a.dy=a.iy=(p.y-a.y)/n
}
function simulate(dt){
 let s=state,h=pursuer()
 if(Date.now()>=s.end){
 if(s.phase==='seek'){finish();sync();return}
 s.phase='seek';s.end=Date.now()+60000
 }
 for(let key of ['smoke','decoys'])s[key]=s[key].filter(v=>(v.ttl-=dt)>0)
 if(s.pin&&(s.pin.ttl-=dt)<=0)s.pin=null
 for(let v of s.decoys)move(v,v.dx,v.dy,186*dt)
 for(let a of s.players){
 if(a.found||a===h&&s.phase==='hide')continue
 for(let k of ['fast','slow','invisible','shield','scan'])a[k]=Math.max(0,a[k]-dt)
 a.cd=a.cd.map(n=>Math.max(0,n-dt))
 if(solo&&a.id&&(a.brain-=dt)<=0){bot(a);a.brain=.18}
 let speed=(a===h?218:184)*(a.fast?1.55:1)*(a.slow?.48:1)*(solo&&a.id?.88:1)
 a.moving=!!(a.ix||a.iy)
 move(a,a.ix,a.iy,speed*dt)
 }
 if(s.phase==='seek'){
 for(let a of hiders())if(!a.shield&&dist(a,h)<44&&clearLine(a,h)){
 a.found=true;h.score++;beep(230)
 }
 s.decoys=s.decoys.filter(v=>dist(v,h)>44)
 if(!hiders().length||solo&&evade&&s.players[0].found){finish();sync()}
 }
}
function sync(){
 function snapshot(id){
 let s=state,self=s.players.find(a=>a.id===id),lobby=s.phase==='lobby'
 return {me:id,phase:s.phase,round:s.round,seeker:s.seeker,remaining:s.end-Date.now(),
 players:s.players.map(a=>{
 let {id,name,skin,score,found,x,y,dx,dy,cd,fast,slow,shield,scan,invisible,moving}=a
 let info={id,name,skin,score,found}
 if(lobby||!visible(self,a)||found&&s.phase!=='end')return info
 return {...info,x,y,dx,dy,cd,fast,slow,shield,scan,invisible,moving}
 }),smoke:lobby?[]:s.smoke.map(v=>({...v})),decoys:lobby?[]:s.decoys.filter(v=>visible(self,v)).map(v=>({...v})),pin:id===s.seeker&&!lobby?s.pin:null}
 }
 for(let [id,l] of links)if(l.open&&l.bufferSize<4)l.send(snapshot(id))
 render(snapshot(0))
}
