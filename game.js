const panel=$('panel'),note=$('note'),tip=$('tip'),names=['橘子','奶盖','芋泥','煤球','拿铁','桃桃']
const places='工位 书架 绿植 贩卖机 沙发 饮料柜 打印机 纸箱 文件柜 发财树 电脑 卡座'.split(' ')
const rnd=n=>Math.floor(Math.random()*n)
let skin=0,nick='',room='',peer,hostLink,timeout,state,view,me=0,solo=false,enabled=true,audio,hover=-1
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
const buttons=places.map((name,i)=>{
 let b=document.createElement('button')
 b.ariaLabel=(3-Math.floor(i/4))+'F '+name
 b.onclick=()=>pick(i)
 $('grid').append(b);return b
})
const portrait='<canvas width="32" height="28"></canvas>'
let invite=location.hash.slice(1).match(/^\d{6}$/)?.[0]
function home(msg=''){
 clearTimeout(timeout);let old=peer;peer=null;old?.destroy();links.clear()
 state=view=hostLink=null;me=0;solo=false;room=''
 $('stage').textContent='余晖大厦';$('timer').textContent='● 下班前 5 分钟'
 tip.textContent='点点办公室里的家具，看看谁在摸鱼？'
 panel.innerHTML='<h2>选择你的猫咪</h2><div class="choose"><button id="prev" aria-label="上一只">‹</button>'+portrait+'<button id="next" aria-label="下一只">›</button></div><label>摸鱼代号<input id="nick" maxlength="10"></label><button class="gold" id="create">创建房间</button><button id="join">加入房间</button><hr><button class="mint" id="practice">单人练习</button><small class="center">2–6 人联机 · 每局不到 1 分钟</small>'
 function change(v){skin=(skin+v+6)%6;avatar(panel.querySelector('canvas'),skin);$('nick').placeholder=names[skin]+'部长'}
 change(0);$('nick').value=nick
 $('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1)
 function save(){nick=$('nick').value.trim()||$('nick').placeholder;beep()}
 $('create').onclick=()=>{save();connect()}
 $('join').onclick=()=>{save();joinForm()}
 $('practice').onclick=()=>{save();solo=true;init();start()}
 note.textContent=msg
 buttons.forEach(b=>b.disabled=false)
 draw([{},{},{cats:[1]},null,null,null,null,{cats:[0]},null,null,{cats:[3]}])
}
function joinForm(){
 panel.innerHTML='<h2>加入房间</h2><input id="code" placeholder="6 位房间号" maxlength="6" inputmode="numeric"><button id="go" class="gold">进房间</button><button id="back">返回</button>'
 $('code').value=invite||'';$('code').focus();$('back').onclick=()=>home()
 $('go').onclick=()=>{let v=$('code').value.trim();if(/^\d{6}$/.test(v))connect(v);else note.textContent='请输入 6 位数字'}
 $('code').onkeydown=e=>{if(e.key==='Enter')$('go').click()}
}
function player(name,skin,id){return {name,skin,id,score:0,pos:-1,found:false}}
function init(){
 state={players:[player(nick,skin,0)],phase:'lobby',round:0,seeker:0,opened:{},left:5}
 if(solo)for(let i=1;i<=3;i++){let k=(skin+i)%6;state.players.push(player(names[k],k,i))}
 else sync()
}
function connect(code){
 if(invite){history.replaceState(null,'',location.pathname+location.search);invite=null}
 room=code||String(100000+rnd(900000))
 panel.innerHTML='<h2>正在连接…</h2><p>请保持页面打开</p><button id="cancel">取消</button>'
 $('cancel').onclick=()=>home();note.textContent=''
 const id='officats26-v1-'+room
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
 if(links.has(uid)){if(m?.round===state.round)act(uid,m.i);return}
 if(!m||typeof m.nick!=='string'||!Number.isInteger(m.skin)||!coats[m.skin])return
 if(state.players.length>=6||['hide','seek'].includes(state.phase)){
 l.send({error:'房间已满或正在游戏，请稍后再来'});setTimeout(()=>l.close(),500);return
 }
 if(state.phase==='end'){state.phase='lobby';state.opened={};state.players.forEach(a=>{a.pos=-1;a.found=false})}
 links.set(uid,l)
 let k=m.skin
 while(state.players.some(a=>a.skin===k))k=(k+1)%6
 const name=m.nick===names[m.skin]+'部长'?names[k]+'部长':m.nick.slice(0,10)
 state.players.push(player(name,k,uid));sync()
 })
 function leave(){
 if(peer!==p||!links.delete(uid))return
 state.players=state.players.filter(a=>a.id!==uid)
 if(['hide','seek'].includes(state.phase)){
 state.phase='lobby';state.opened={};state.players.forEach(a=>{a.found=false;a.pos=-1})
 note.textContent='有人掉线，本局取消，请重新开始。'
 }
 sync()
 }
 l.on('close',leave);l.on('error',leave)
 })
}
function sync(){
 function snapshot(id){
 let s=state
 return {...s,me:id,remaining:s.end-Date.now(),players:s.players.map(a=>({...a,ready:a.pos>=0,pos:a.id===id||a.found||s.phase==='end'?a.pos:-1}))}
 }
 for(let [id,l] of links)if(l.open)l.send(snapshot(id))
 render(snapshot(0))
}
function hiders(){return state.players.filter(a=>a.id!==state.seeker)}
function start(){
 let s=state
 if(s.players.length<2)return
 note.textContent=''
 s.seeker=solo?0:s.players[s.round%s.players.length].id
 s.round++;s.phase='hide';s.left=5;s.opened={};s.end=Date.now()+15000
 s.players.forEach(a=>{a.pos=-1;a.found=false})
 if(solo)seek()
 sync()
}
function seek(){
 let free=places.map((_,i)=>i)
 for(let a of hiders())if(a.pos<0)a.pos=free.splice(rnd(free.length),1)[0]
 state.phase='seek';state.end=Date.now()+35000
}
function finish(){
 state.phase='end'
 let finder=state.players.find(a=>a.id===state.seeker)
 for(let a of hiders())if(a.found)finder.score++;else a.score+=2
}
function act(id,i){
 let s=state,a=s.players.find(v=>v.id===id)
 if(!a||!Number.isInteger(i)||!places[i]||Date.now()>=s.end)return
 if(s.phase==='hide'&&id!==s.seeker&&a.pos<0){
 a.pos=i;if(hiders().every(v=>v.pos>=0))seek()
 }else if(s.phase==='seek'&&id===s.seeker&&!s.opened[i]){
 let d=99
 for(let v of hiders())if(!v.found){
 d=Math.min(d,Math.abs(v.pos%4-i%4)+Math.abs((v.pos>>2)-(i>>2)))
 if(v.pos===i)v.found=true
 }
 s.opened[i]={open:true,d};s.left--
 if(!s.left||hiders().every(v=>v.found))finish()
 }else return
 sync()
}
function pick(i){
 beep(350+i*40)
 if(!view){
 hover=i;let spots=[];spots[i]={cats:[rnd(6)]};draw(spots,i)
 tip.textContent='在'+places[i]+'里抓到一只摸鱼猫！开局试试你的眼力。';return
 }
 if(state)act(0,i);else hostLink?.send({round:view.round,i})
}
function render(v){
 let before=view?.phase
 view=v;v.until=Date.now()+v.remaining
 if(before!==v.phase)beep(v.phase==='end'?850:490)
 let {phase,players,seeker,opened,left}=v,self=players.find(a=>a.id===me)
 let mine=seeker===me,hide=phase==='hide',seekNow=phase==='seek',end=phase==='end',lobby=phase==='lobby'
 let caught=players.filter(a=>a.found).length,win=caught===players.length-1
 let title=lobby?'等待同事加入':end?(win?'找猫方获胜！':'躲藏方获胜！'):hide?'藏好了吗？':'找猫时间'
 $('stage').textContent=lobby?'余晖大厦':'第 '+v.round+' 局 · '+title
 $('timer').textContent=lobby?'● 等待开局':end?'找到 '+caught+' / '+(players.length-1):''
 tip.textContent=lobby?'把房间链接发给同事，凑齐两人就能开始。':end?'所有猫咪已现身！'+(solo?'再来挑战一次吧。':'下一局换人找猫。'):hide?(mine?'请闭眼，等其他猫咪藏好…':self.ready?'已锁定藏身处，别出声！':'点击一件家具躲起来，选好后不能换哦。'):mine?'点击家具找猫，数字表示离最近的猫还有几格。':self.found?'你被逮到了！一起围观吧。':'嘘，千万别动…'
 let spots=Array.from({length:12},(_,i)=>({...opened[i],cats:[]}))
 for(let a of players)if(a.pos>=0)spots[a.pos].cats.push(a.skin)
 draw(spots,self.pos)
 buttons.forEach((b,i)=>b.disabled=!(hide&&!mine&&!self.ready||seekNow&&mine&&!opened[i]))
 panel.innerHTML='<h2>'+(lobby||end?title:mine?'你来找猫':'你来躲藏')+'</h2>'
 function add(tag,t,cls=''){let el=document.createElement(tag);el.textContent=t;el.className=cls;panel.append(el);return el}
 if(!solo){
 add('p','房间号 '+room+'　·　'+players.length+'/6 人')
 if(lobby||end)add('button','复制邀请链接','mint').onclick=async()=>{
 let url=location.href.split('#')[0]+'#'+room
 try{await navigator.clipboard.writeText(url);note.textContent='邀请链接已复制'}catch{note.textContent=url}
 }
 }
 if(seekNow)add('b','剩余 '+left+' 次　·　已找到 '+caught+' 只','center')
 for(let a of players){
 let row=add('div','','row');row.innerHTML=portrait+'<b></b><small></small>'
 avatar(row.firstChild,a.skin);row.children[1].textContent=a.name+(a.id===me?' (你)':'')
 row.lastChild.textContent=(lobby?(a.id===0?'房主':'在线'):a.id===seeker?'找猫':a.found?'被抓':end?'逃脱':a.ready?'藏好':'躲藏中')+' · '+a.score+'分'
 }
 if(lobby||end){
 if(!me)add('button',end?'再来一局':'开始游戏','gold').onclick=start
 else add('p','等待房主开始游戏…')
 if(!me&&players.length<2)panel.lastChild.disabled=true
 }
 add('button',solo?'结束练习':me?'退出房间':'解散房间').onclick=()=>home()
 tick()
}
function tick(){
 if(!['hide','seek'].includes(view?.phase))return
 $('timer').textContent='◷ '+Math.max(0,Math.ceil((view.until-Date.now())/1000))+' 秒'
 if(state&&Date.now()>=state.end){if(state.phase==='hide')seek();else finish();sync()}
}
setInterval(tick,200)
home()
if(invite){
 $('join').textContent='加入房间 '+invite
 $('create').before($('join'));$('join').className='gold';$('create').className=''
 $('join').onclick=()=>{nick=$('nick').value.trim()||$('nick').placeholder;connect(invite)}
}

