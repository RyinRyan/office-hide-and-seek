const panel=$('panel'),note=$('note'),tip=$('tip'),names=['橘子','奶盖','芋泥','煤球','拿铁','桃桃']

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
avatar($('logo'),0)
const portrait='<canvas width="32" height="28"></canvas>'
let invite=location.hash.slice(1).match(/^\d{6}$/)?.[0]
function home(msg=''){
 clearTimeout(timeout);let old=peer;peer=null;old?.destroy();links.clear()
 state=view=hostLink=null;me=0;solo=false;room=''
 $('stage').textContent='余晖大厦';$('timer').textContent='● 下班前 5 分钟'
 tip.textContent='WASD / 方向键移动，也能按住地图引导奔跑。靠近目标自动抓捕。'
 panel.innerHTML='<h2>选择你的角色</h2><div class="choose"><button id="prev" aria-label="上一只">‹</button>'+portrait+'<button id="next" aria-label="下一只">›</button></div><div class="center" id="spec"></div><label>摸鱼代号<input id="nick" maxlength="10"></label><button class="gold" id="create">创建房间</button><button id="join">加入房间</button><hr><div class="duo"><button class="mint" id="practice">练习追捕</button><button id="escape">练习逃跑</button></div><small class="center">2–6 人联机 · 实时追逃 · 68 秒</small>'
 function change(v){skin=(skin+v+6)%6;$("spec").textContent=names[skin]+' · '+skills[skin][0]+' / 烟幕';avatar(panel.querySelector('canvas'),skin);$('nick').placeholder=names[skin]+'部长'}
 change(0);$('nick').value=nick
 $('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1)
 function save(){nick=$('nick').value.trim()||$('nick').placeholder;beep()}
 $('create').onclick=()=>{save();connect()}
 $('join').onclick=()=>{save();joinForm()}
 $('practice').onclick=()=>{save();solo=true;evade=false;init();start()}
 $("escape").onclick=()=>{save();solo=true;evade=true;init();start()}
 note.textContent=msg
 resetInput();paint(null)
}
function joinForm(){
 panel.innerHTML='<h2>加入房间</h2><input id="code" placeholder="6 位房间号" maxlength="6" inputmode="numeric"><button id="go" class="gold">进房间</button><button id="back">返回</button>'
 $('code').value=invite||'';$('code').focus();$('back').onclick=()=>home()
 $('go').onclick=()=>{let v=$('code').value.trim();if(/^\d{6}$/.test(v))connect(v);else note.textContent='请输入 6 位数字'}
 $('code').onkeydown=e=>{if(e.key==='Enter')$('go').click()}
}
function player(name,skin,id){return {name,skin,id,score:0,found:false}}
function init(){
 state={players:[player(nick,skin,0)],phase:'lobby',round:0,seeker:0,}
 if(solo)for(let i=1;i<=(evade?1:3);i++){let k=(skin+i)%6;state.players.push(player(names[k],k,i))}
 else sync()
}
function connect(code){
 if(invite){history.replaceState(null,'',location.pathname+location.search);invite=null}
 room=code||String(100000+rnd(900000))
 panel.innerHTML='<h2>正在连接…</h2><p>请保持页面打开</p><button id="cancel">取消</button>'
 $('cancel').onclick=()=>home();note.textContent=''
 const id='officats26-v2-'+room
 if(!window.Peer)return home('联机组件加载失败，请刷新')
 const p=peer=new Peer(code?undefined:id)
 const fail=msg=>{if(peer===p)home(msg)}
 timeout=setTimeout(()=>fail('连接超时，请换个网络再试，或先单人练习。'),18000)
 p.on('error',e=>{
 if(p!==peer)return
 if(state&&e.type==='webrtc')return
 fail(({ 'peer-unavailable':'没找到房间，请核对房间号','unavailable-id':'房间号冲突，请重新创建' })[e.type]||'联机连接失败，请检查网络后重试')
 })
 p.on('disconnected',()=>{if(peer===p&&!p.destroyed)p.reconnect()})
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
