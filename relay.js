// Local WebRTC only. Signaling is exchanged as two URL fragments.
class Events{
 constructor(){this.events={}}
 on(k,f){this.events[k]=f}
 emit(k,v){this.events[k]?.(v)}
}
function readLink(url){
 const match=url.split('#').pop().match(/^(join|ok)\.([0-9a-f]{24})\.([a-zA-Z0-9_-]{10,16000})$/)
 if(!match)return null
 try{
 const sdp=atob(match[3].replaceAll('-','+').replaceAll('_','/'))
 if(!sdp.startsWith('v=0')||!sdp.includes('m=application')||/m=(audio|video)/.test(sdp))return null
 return {id:match[2],type:match[1]==='join'?'offer':'answer',sdp}
 }catch{return null}
}
async function makeLink(pc,id,description){
 await pc.setLocalDescription(description)
 if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
 pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')resolve()}
 setTimeout(resolve,3200)
 })
 let {type,sdp}=pc.localDescription
 if(!sdp.includes('a=candidate:'))throw Error('no local candidates')
 let data=btoa(sdp).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 return location.href.split('#')[0]+'#'+(type==='offer'?'join':'ok')+'.'+id+'.'+data
}
async function copyLink(url,msg){
 try{await navigator.clipboard.writeText(url);note.textContent=msg}
 catch{
 note.textContent='请复制下面的完整链接'
 let input=document.createElement('input');input.readOnly=true;input.value=url
 note.append(input);input.onclick=()=>input.select();input.select()
 }
}
class Room extends Events{
 constructor(offer){
 super();this.offer=offer;this.peers=new Map()
 this.bus=new BroadcastChannel('office-join-v7')
 this.bus.onmessage=e=>this.accept(e.data)
 queueMicrotask(()=>this.emit('open'))
 }
 async invite(){
 let id=crypto.randomUUID().replaceAll('-','').slice(0,24)
 let pc=this.session(id)
 this.bind(pc,pc.createDataChannel('chase'),new Events())
 try{
 const url=await makeLink(pc,id,await pc.createOffer())
 if(!this.destroyed)await copyLink(url,'已复制，发给一位同事。收到确认链接后在这个浏览器打开。')
 }catch{pc.close();this.peers.delete(id);note.textContent='未获取到本机连接地址，请检查浏览器是否允许 WebRTC。'}
 }
 async accept(url){
 if(typeof url!=='string')return
 let reply=readLink(url)
 let pc=this.peers.get(reply?.id)
 if(!pc||reply.type!=='answer'||pc.signalingState!=='have-local-offer')return
 try{
 await pc.setRemoteDescription(reply)
 this.bus.postMessage({ok:reply.id})
 note.textContent='正在连接同事…'
 }catch{note.textContent='确认链接无效，请重新邀请。'}
 }
 connect(){
 const l=new Events(),pc=this.session(this.offer.id)
 pc.ondatachannel=e=>this.bind(pc,e.channel,l)
 pc.setRemoteDescription(this.offer).then(()=>pc.createAnswer()).then(desc=>makeLink(pc,this.offer.id,desc)).then(url=>{
 if(this.destroyed)return
 panel.innerHTML='<h2>最后一步</h2><p>把确认链接发回房主，请房主在建房的浏览器里打开。保留本页，连接后自动进房。</p><button class="gold" id="reply">复制确认链接</button><button id="cancel">取消</button>'
 $('cancel').onclick=()=>home()
 $('reply').onclick=()=>copyLink(url,'已复制，请发给房主。')
 }).catch(()=>this.emit('error'))
 return l
 }
 session(id){
 const pc=new RTCPeerConnection({iceServers:[]})
 this.peers.set(id,pc)
 pc.onconnectionstatechange=()=>{
 if(this.destroyed)return
 if(pc.connectionState==='connected')note.textContent=''
 if(pc.connectionState==='failed'){
 this.peers.delete(id);pc.close()
 if(this.offer)this.emit('error')
 else note.textContent='未能直连，请确认两台电脑在同一可互访的网络。'
 }
 }
 let timer=setTimeout(()=>{
 if(pc.connectionState!=='connected'){this.peers.delete(id);pc.close()}
 },180000)
 pc.oniceconnectionstatechange=()=>{if(pc.iceConnectionState==='connected'||pc.iceConnectionState==='completed')clearTimeout(timer)}
 return pc
 }
 bind(pc,ch,l){
 l.bufferSize=0
 l.send=v=>{if(ch.readyState==='open'&&ch.bufferedAmount<65536)ch.send(JSON.stringify(v))}
 l.close=()=>{ch.close();pc.close()}
 ch.onopen=()=>{
 l.open=true
 if(!this.offer)this.emit('connection',l)
 l.emit('open')
 }
 ch.onmessage=e=>{let packet;try{packet=JSON.parse(e.data)}catch{return}l.emit('data',packet)}
 ch.onclose=()=>{l.open=false;l.emit('close');pc.close();for(let [id,p] of this.peers)if(p===pc)this.peers.delete(id)}
 ch.onerror=()=>l.emit('error')
 }
 destroy(){
 this.destroyed=true;this.bus.close()
 for(let pc of this.peers.values())pc.close()
 this.peers.clear()
 }
}
