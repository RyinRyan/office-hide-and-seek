function signal(skill){
 if(!live())return
 let a=view.players.find(a=>a.id===me)
 if(a.found||view.phase==='hide'&&me===view.seeker)return
 let f=+keys.has('w')-keys.has('s'),r=+keys.has('d')-keys.has('a')
 let x=f*Math.cos(yaw)-r*Math.sin(yaw),y=f*Math.sin(yaw)+r*Math.cos(yaw)
 const sig=x+','+y,time=performance.now()
 if(skill==null&&sig===lastSignal&&time-lastSent<240)return
 lastSignal=sig;lastSent=time
 let msg={x,y,skill,round:view.round}
 if(state)control(me,msg);else if(hostLink?.open)hostLink.send(msg)
 if(skill!=null&&!a.cd[skill])beep(770)
}
const keymap={ArrowUp:'w',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'s',KeyW:'w',KeyS:'s',KeyA:'a',KeyD:'d'}
window.addEventListener('keydown',e=>{
 if(!live()||e.ctrlKey||e.metaKey||document.querySelector('dialog').open)return
 let k=keymap[e.code],i=['KeyQ','KeyE','Space','KeyR','KeyC','KeyF'].indexOf(e.code)
 if(!k&&i<0)return
 e.preventDefault()
 if(e.repeat)return
 if(k){keys.add(k);pointer=null;signal()}else signal(i)
})
window.addEventListener('keyup',e=>{keys.delete(keymap[e.code]);signal()})
function stopMoving(){keys.clear();pointer=null;signal()}
window.addEventListener('blur',stopMoving)
const board=$('scene')
let yaw=0,pitch=-.08
board.onpointerdown=e=>{if(live()){pointer=[e.clientX,e.clientY];board.setPointerCapture(e.pointerId)}}
board.onclick=()=>{if(live()&&!document.pointerLockElement)board.requestPointerLock?.()?.catch(()=>{})}
document.addEventListener('mousemove',e=>{
 if(!live()||!pointer&&document.pointerLockElement!==board)return
 yaw+=e.movementX*.0045;pitch=Math.max(-1.1,Math.min(1.1,pitch-e.movementY*.004))
})
board.onlostpointercapture=()=>pointer=null
function render(v){
 if(v.round!==view?.round||view?.phase==='lobby'){
 let a=v.players.find(a=>a.id===me)
 yaw=a.x>800?Math.PI:0;pitch=-.08;keys.clear();guideOpen=false
 }
 if(v.phase==='end'||v.phase==='lobby')document.exitPointerLock?.()
 v.received=performance.now();v.until=Date.now()+v.remaining
 if(view?.round===v.round)for(let a of v.players){
 let b=view.players.find(b=>b.id===a.id)
 if(b?.x!=null&&a.x!=null&&dist(a,b)<85)a.from={x:b.x,y:b.y,z:b.z}
 }
 if(view?.phase!==v.phase){beep(490);lastSignal=''}
 view=v
 let {phase,players,seeker}=v,self=players.find(a=>a.id===me)
 let mine=seeker===me,hide=phase==='hide',end=phase==='end',lobby=phase==='lobby'
 let caught=players.filter(a=>a.found).length,win=caught===players.length-1
 let title=lobby?'等待同事加入':end?(win?'追捕方获胜！':'躲藏方获胜！'):hide?'躲藏方先跑':'追逐中'
 let sig=JSON.stringify([phase,v.round,players.map(a=>[a.id,a.found])])
 if(signature===sig)return
 signature=sig
 $('stage').textContent=lobby?'余晖大厦 · 26F':'第 '+v.round+' 局 · '+title
 $('timer').textContent=lobby?'● 等待开局':end?'抓到 '+caught+' / '+(players.length-1):''
 tip.textContent=lobby?'把房间链接发给同事，凑齐两人就能开始。':end?(solo?'再来挑战一次吧。':'下一局换人追捕。'):hide&&mine?'等待躲藏方先跑，倒计时结束就出发！':self.found?'被抓啦，正在观战。':'M 导览 · WASD 移动 · 鼠标转身 · '+(mine?'贴近自动抓捕':'绕开视线，撑到下班')
 panel.innerHTML='<h2>'+(lobby||end?title:self.found?'自由观战':mine?'你是追捕者':'你是躲藏者')+'</h2>'
 function add(tag,t,cls=''){let el=document.createElement(tag);el.textContent=t;el.className=cls;panel.append(el);return el}
 if(!solo){
 add('p',(peer.token?'加密联机 · 仅链接邀请':'房间号 '+room)+'　·　'+players.length+'/6 人')
 if(lobby||end)add('button','复制邀请链接','mint').onclick=async()=>{
 let url=location.href.split('#')[0]+'#'+room+(peer.token?'-'+peer.token:'')
 try{await navigator.clipboard.writeText(url);note.textContent='邀请链接已复制'}catch{note.textContent=url}
 }
 }
 $('actions').replaceChildren()
 if(live()&&!self.found){
 add('b','C 蹲下 / 起身　 F '+(mine?'搜柜':'进出柜子'),'center')
 add('small',mine?'扫描时靠近高处目标可抓捕':'蹲下钻桌底或穿矮门，柜门前按 F 藏身')
 abilities(self,seeker).forEach(([name,cd,desc],i)=>{
 let key=['Q','E','空格','R'][i]
 let b=document.createElement('button');b.onclick=()=>signal(i);b.title=desc;b.dataset.label=key+' '+name
 $('actions').append(b);add('small',key+' · '+name+'　'+desc)
 })
 add('hr','')
 }
 for(let a of players){
 let row=add('div','','row');row.innerHTML=portrait+'<b></b><small></small>'
 avatar(row.firstChild,a.skin);row.children[1].textContent=a.name+(a.id===me?' (你)':'')
 row.lastChild.textContent=(lobby?(a.id===0?'房主':'在线'):a.id===seeker?'追捕':a.found?'被抓':end?'逃脱':'逃跑')+' · '+a.score+'分'
 }
 if(lobby||end){
 if(!me)add('button',end?'再来一局':'开始游戏','gold').onclick=start
 else add('p','等待房主开始游戏…')
 if(!me&&players.length<2)panel.lastChild.disabled=true
 }
 add('button',solo?'结束练习':me?'退出房间':'解散房间').onclick=()=>home()
 if(lobby)paint(null);else if(end)paint(v)
}
function frame(time){
 let dt=Math.min(.09,(time-lastFrame)/1000);lastFrame=time
 if(live()){
 yaw+=(+keys.has("right")-keys.has("left"))*dt*2.5
 if(time-lastSent>(peer?.token?85:40))signal()
 if(active()){
 while(dt>0&&active()){simulate(Math.min(.016,dt));dt-=.016}
 if(time-lastUpdate>=(peer?.token?100:45)){sync();lastUpdate=time}
 }
 if(live()){
 let a=view.players.find(a=>a.id===me)
 $('timer').textContent=(a.nose?'嗅探 ':a.invisible?'隐身 ':a.fast?'疾跑 ':a.shield?'护盾 ':a.scan?'扫描 ':'◷ ')+Math.max(0,Math.ceil((view.until-Date.now())/1000))+' 秒'
 Array.from($('actions').children).forEach((b,i)=>{
 let cd=Math.ceil(a.cd[i])
 b.disabled=!!cd||view.phase==='hide'&&me===view.seeker
 let str=b.dataset.label+(cd?' '+cd+'s':'')
 if(b.textContent!==str)b.textContent=str
 })
 paint(view)
 }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
