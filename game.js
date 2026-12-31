const panel=$('panel'),note=$('note'),tip=$('tip'),names=['兔子','黄鼠狼','猎犬','狸花猫','狐狸','刺猬']

const rnd=n=>Math.floor(Math.random()*n)
let skin=0,nick='',room='',peer,hostLink,timeout,state,view,me=0,solo=false,enabled=true,audio,evade=false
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
let [,invite,token]=location.hash.match(/^#(\d{6})(?:-([01][0-9a-f]{64}))?$/)||[]
function home(msg=''){
 document.exitPointerLock?.();clearTimeout(timeout);let old=peer;peer=null;old?.destroy();links.clear()
 state=view=hostLink=null;me=0;solo=false;room=''
 $('stage').textContent='余晖大厦 · 26F';$('timer').textContent='● 下班前 5 分钟'
 tip.textContent='WASD 移动 · M 导览 · C 蹲下 · F 搜柜 / 藏身 · 点击锁定鼠标，Esc 释放'
 panel.innerHTML='<h2>选择你的角色</h2><div class="choose"><button id="prev" aria-label="上一只">‹</button>'+portrait+'<button id="next" aria-label="下一只">›</button></div><div class="center" id="spec"></div><label>摸鱼代号<input id="nick" maxlength="10"></label><button class="gold" id="create">创建房间</button><button id="join">加入房间</button><button id="backup">直连建房 · 六位房间号</button><div class="duo"><button class="mint" id="practice">练习追捕</button><button id="escape">练习逃跑</button></div><small class="center">2–6 人联机 · 实时追逃 · 68 秒</small>'
 function change(v){skin=(skin+v+6)%6;$("spec").textContent=names[skin]+' · '+skills[skin][0]+'　'+skills[skin][2];avatar(panel.querySelector('canvas'),skin);$('nick').placeholder=names[skin]+'部长'}
 change(0);$('nick').value=nick
 $('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1)
 function save(){nick=$('nick').value.trim()||$('nick').placeholder;beep()}
 $('create').onclick=()=>{save();connect(null,true)}
 $('backup').onclick=()=>{save();connect()}
 $('join').onclick=()=>{save();joinForm()}
 $('practice').onclick=()=>{save();solo=true;evade=false;init();start()}
 $("escape").onclick=()=>{save();solo=true;evade=true;init();start()}
 note.textContent=msg
 resetInput();paint(null)
}
function joinForm(){
 panel.innerHTML='<h2>加入房间</h2><input id="code" placeholder="粘贴邀请链接或直连房间号" maxlength="512"><button id="go" class="gold">进房间</button><button id="back">返回</button>'
 $('code').value=invite||'';$('code').focus();$('back').onclick=()=>home()
 $('go').onclick=()=>{let v=$('code').value.trim();let match=v.split('#').pop().match(/^(\d{6})(?:-([01][0-9a-f]{64}))?$/);if(!match){note.textContent='请粘贴完整邀请链接或直连房间号';return} ;[,invite,token]=match;connect(invite)}
 $('code').onkeydown=e=>{if(e.key==='Enter')$('go').click()}
}
function player(name,skin,id){return {name,skin,id,score:0,found:false}}
function init(){
 state={players:[player(nick,skin,0)],phase:'lobby',round:0,seeker:0,}
 if(solo)for(let i=1;i<=(evade?1:3);i++){let k=(skin+i)%6;state.players.push(player(names[k],k,i))}
 else sync()
}
function connect(code,backup=false){
 const relayKey=code&&invite===code?token:null
 backup=backup||!!relayKey
 if(!code&&invite){history.replaceState(null,'',location.pathname+location.search);invite=token=null}
 room=code||String(100000+rnd(900000))
 panel.innerHTML='<h2>正在连接…</h2><p>请保持页面打开</p><button id="cancel">取消</button>'
 $('cancel').onclick=()=>home();note.textContent=''
 const id='officats26-v5-'+room
 if(!backup&&!window.Peer)return home('联机组件加载失败，请刷新')
 let p
 try{p=peer=backup?new Relay(!!code,relayKey):new Peer(code?undefined:id)}
 catch{return home('浏览器不支持当前联机方式，请使用 Chrome 或 Edge。')}
 const fail=msg=>{
 if(peer!==p)return
 if(!code&&!state&&backup){
 clearTimeout(timeout);peer=null;p.destroy();connect()
 note.textContent='两条加密线路不可用，正在尝试直连…';return
 }
 home(msg)
 }
 timeout=setTimeout(()=>fail('连接超时，请确认邀请链接仍有效，或切换建房方式。'),18000)
 p.on('error',e=>{
 if(p!==peer)return
 if(state&&e.type==='webrtc')return
 fail(({ 'peer-unavailable':'没找到房间，请核对房间号','unavailable-id':'房间号冲突，请重新创建' ,'relay':'加密线路中断，请打开完整链接重新加入','browser-incompatible':'浏览器不支持直连，请使用「创建房间」','network':'信令服务无法访问，请使用「创建房间」','socket-error':'信令连接失败，请使用「创建房间」','webrtc':'浏览器直连失败，请使用「创建房间」'})[e.type]||('联机错误 '+e.type+'，请重新创建房间'))
 })
 p.on('disconnected',()=>{if(peer===p&&!p.destroyed)p.reconnect?.()})
 p.on('open',()=>{
 if(peer!==p)return
 if(!code){clearTimeout(timeout);init();return}
 const l=hostLink=p.connect(id,{reliable:true})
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
