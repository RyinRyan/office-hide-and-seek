const panel=$('panel'),note=$('note'),tip=$('tip'),names=['兔子','黄鼠狼','猎犬','狸花猫','狐狸','刺猬']

const rnd=n=>Math.floor(Math.random()*n)
let skin=0,nick='',peer,hostLink,timeout,state,view,me=0,solo=false,enabled=true,audio,evade=false
const links=new Map()
$('help').onclick=()=>document.querySelector('dialog').showModal()
function beep(freq=550){
 if(!enabled||!window.AudioContext)return
 audio??=new AudioContext()
 let o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=freq;o.type='triangle';g.gain.value=.12
 g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.15)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.16)
}
$('sound').onclick=()=>{$('sound').textContent=(enabled=!enabled)?'♪ 音效开':'♪ 音效关';beep()}
function avatar(el,i){let c=el.getContext('2d');c.clearRect(0,0,32,28);cat(c,0,0,i)}
avatar($('logo'),3)
const portrait='<canvas width="32" height="28"></canvas>'

function home(msg=''){
 document.body.classList.remove("playing");document.exitPointerLock?.();clearTimeout(timeout);let old=peer;peer=null;old?.destroy();links.clear()
 state=view=hostLink=null;me=0;solo=false
 $('stage').textContent='余晖大厦 · 26F';$('timer').textContent='● 下班前 5 分钟'
 tip.textContent='WASD 移动 · M 导览 · C 蹲下 · F 搜柜 / 藏身 · 点击锁定鼠标，Esc 释放'
 panel.innerHTML='<h2>选择你的角色</h2><div class="choose"><button id="prev" aria-label="上一只">‹</button>'+portrait+'<button id="next" aria-label="下一只">›</button></div><div class="center" id="spec"></div><label>摸鱼代号<input id="nick" maxlength="10"></label><button class="gold" id="create">创建房间</button><button id="join">加入房间</button><div class="duo"><button class="mint" id="practice">练习追捕</button><button id="escape">练习逃跑</button></div><small class="center">2–6 人联机 · 实时追逃 · 68 秒</small>'
 function change(v){skin=(skin+v+6)%6;$("spec").textContent=names[skin]+' · '+skills[skin][0]+'　'+skills[skin][2];avatar(panel.querySelector('canvas'),skin);$('nick').placeholder=names[skin]+'部长'}
 change(0);$('nick').value=nick
 $('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1)
 function save(){nick=$('nick').value.trim()||$('nick').placeholder;beep()}
 $('create').onclick=()=>{save();connect()}
 $('join').onclick=()=>{save();connect(true)}
 $('practice').onclick=()=>{save();solo=true;evade=false;init();start()}
 $("escape").onclick=()=>{save();solo=true;evade=true;init();start()}
 note.textContent=msg
 resetInput();paint(null)
}
function player(name,skin,id){return {name,skin,id,score:0,found:false}}
function init(){
 state={players:[player(nick,skin,0)],phase:'lobby',round:0,seeker:0,}
 if(solo)for(let i=1;i<=(evade?1:3);i++){let k=(skin+i)%6;state.players.push(player(names[k],k,i))}
 else sync()
}
function connect(code){


 panel.innerHTML='<h2>正在连接…</h2><button id="cancel">取消</button>'
 $('cancel').onclick=()=>home();note.textContent=''
 if(!window.RTCPeerConnection)return home('当前浏览器不支持直接联机，请用 Chrome 或 Edge。')
 const p=peer=new Room(code)
 const fail=msg=>{if(peer===p)home(msg)}
 p.on('error',msg=>fail(msg||'未能建立直连，请确认两台电脑在同一可互访的网络。'))
 let previous=''
 p.on('list',rooms=>{
 if(peer!==p||p.target)return
 const sig=JSON.stringify(rooms.map(r=>[r.id,r.count]))
 if(previous===sig)return
 previous=sig
 panel.innerHTML='<h2>选择房间</h2>'
 if(!rooms.length)panel.insertAdjacentHTML('beforeend','<p>正在寻找房间… 等同事建房后会自动显示。</p>')
 for(let r of rooms){
 let b=document.createElement('button')
 b.className='mint';b.textContent=r.name+'　'+r.count+'/6 人'
 b.onclick=()=>p.select(r.id);panel.append(b)
 }
 let cancel=document.createElement('button');cancel.textContent='返回';cancel.onclick=()=>home();panel.append(cancel)
 })
 p.on('open',()=>{
 if(peer!==p)return
 if(!code){clearTimeout(timeout);init();return}
 panel.innerHTML='<h2>正在进入 '+roomName(p.target)+'…</h2><button id="cancel">取消</button>'
 $('cancel').onclick=()=>home()
 timeout=setTimeout(()=>fail('未能连上房主，房间可能已关闭或网络限制了电脑互访。'),16000)
 const l=hostLink=p.connect()
 l.on('open',()=>l.send({nick,skin}))
 l.on('data',v=>{
 if(peer!==p)return
 if(v?.error)return fail(v.error)
 clearTimeout(timeout);me=v.me;render(v)
 })
 l.on('close',()=>fail('房主已离开或连接中断'))
 l.on('error',()=>fail('连接中断，请重新加入'))
 })
 let serial=0
 p.on('connection',l=>{
 if(code||peer!==p||!state){l.close();return}
 let uid=++serial
 l.on('data',m=>{
 if(p!==peer)return
 if(links.has(uid)){if(m?.round===state.round)control(uid,m);return}
 if(!m||typeof m.nick!=='string'||!Number.isInteger(m.skin)||!coats[m.skin])return
 if(state.players.length>=6||['hide','seek'].includes(state.phase)){
 l.send({error:'房间已满或正在游戏，请稍后再来'});setTimeout(()=>l.close(),500);return
 }
 if(state.phase==='end'){state.phase='lobby';state.players.forEach(a=>{a.found=false})}
 links.set(uid,l)
 let k=m.skin

 let name=m.nick===names[m.skin]+'部长'?names[k]+'部长':m.nick.slice(0,10)
 if(state.players.some(p=>p.name===name))name+="#"+uid; state.players.push(player(name,k,uid));sync()
 })
 function leave(){
 if(peer!==p||!links.delete(uid))return
 state.players=state.players.filter(a=>a.id!==uid)
 if(['hide','seek'].includes(state.phase)){
 state.phase='lobby';state.players.forEach(a=>{a.found=false})
 note.textContent='有人掉线，本局取消，请重新开始。'
 }
 sync()
 }
 l.on('close',leave);l.on('error',leave)
 })
}
