// Public discovery and connection setup only. No nicknames or game messages here.
const brokers=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']
const prefix='officats/lobby8/'
const roomId=()=>crypto.randomUUID().replaceAll('-','')
function roomName(id){
 return ['橘子','松果','薄荷','栗子','芝麻','椰子'][parseInt(id.slice(0,2),16)%6]+' '+(1000+parseInt(id.slice(2,8),16)%9000)
}
class Events{
 constructor(){this.events={}}
 on(k,f){this.events[k]=f}
 emit(k,v){this.events[k]?.(v)}
}
class Room extends Events{
 constructor(join){
 super()
 this.join=join;this.id=roomId();this.peers=new Map();this.clients=[];this.rooms=new Map()
 this.open(0)
 if(join)this.open(1)
 }
 open(n){
 const c=this.clients[n]=new Paho.Client(brokers[n],'cat'+this.id.slice(0,17))
 const fail=()=>{
 if(this.destroyed||this.target||this.clients[n]!==c)return
 this.clients[n]=null
 if(!this.join&&!n){this.open(1);return}
 if(!this.clients.some(Boolean)){
 if(this.peers.size)note.textContent='大厅暂时离线，已连接的玩家仍可继续。'
 else this.emit('error','暂时无法访问房间大厅，请稍后重试。')
 }
 }
 c.onConnectionLost=fail
 c.onMessageArrived=m=>{
 if(this.destroyed||m.retained||m.payloadBytes.length>16000)return
 try{this.receive(c,m.destinationName,JSON.parse(m.payloadString)).catch(()=>{})}catch{}
 }
 c.connect({timeout:5,useSSL:true,mqttVersion:4,onFailure:fail,onSuccess:()=>{
 if(this.destroyed||this.clients[n]!==c){c.disconnect();return}
 const ready=()=>{
 if(this.destroyed||this.target)return
 if(!this.join){this.emit('open');return}
 if(!this.timer){
 this.emit('list',[])
 this.timer=setInterval(()=>this.discover(),2500)
 }
 this.discover()
 }
 c.subscribe(prefix+this.id,{timeout:5,onFailure:fail,onSuccess:()=>{
 if(this.join)ready()
 else c.subscribe(prefix+'find',{timeout:5,onFailure:fail,onSuccess:ready})
 }})
 }})
 }
 send(c,to,data){
 if(!this.destroyed&&c?.isConnected())c.send(prefix+to,JSON.stringify({...data,from:this.id}),0,false)
 }
 discover(){
 if(this.target||this.destroyed)return
 for(let c of this.clients)this.send(c,'find',{kind:'find'})
 for(let [id,r] of this.rooms)if(Date.now()-r.seen>6500)this.rooms.delete(id)
 this.emit('list',[...this.rooms.values()])
 }
 select(id){
 const room=this.rooms.get(id)
 if(this.target||!room)return
 clearInterval(this.timer);this.target=id;this.active=room.client
 this.emit('open')
 }
 connect(){
 this.guest=new Events()
 this.send(this.active,this.target,{kind:'join'})
 return this.guest
 }
 async receive(c,address,m){
 if(!m||!/^[0-9a-f]{32}$/.test(m.from)||m.from===this.id)return
 let id=m.from
 if(!this.join&&m.kind==='find'&&address===prefix+'find'){
 if(state&&!active()&&state.players.length<6)this.send(c,id,{kind:'room',count:state.players.length})
 return
 }
 if(address!==prefix+this.id)return
 if(this.join&&!this.target&&m.kind==='room'&&Number.isInteger(m.count)&&m.count>0&&m.count<6){
 this.rooms.set(id,{id,name:roomName(id),client:c,count:m.count,seen:Date.now()})
 this.emit('list',[...this.rooms.values()]);return
 }
 if(!this.join&&m.kind==='join'&&!this.peers.has(id)){
 if(!state||active()||this.peers.size>=5){this.send(c,id,{kind:'busy'});return}
 const pc=this.session(id)
 this.bind(pc,pc.createDataChannel('game'),new Events())
 await this.describe(pc,c,id,await pc.createOffer())
 return
 }
 if(this.join&&this.target===id&&m.kind==='busy'){this.emit('error','房间已满或已经开局。');return}
 if(typeof m.sdp!=='string'||!m.sdp.includes('m=application')||/m=(audio|video)/.test(m.sdp))return
 if(this.join&&this.target===id&&m.type==='offer'&&!this.peers.size){
 let pc=this.session(id)
 pc.ondatachannel=e=>this.bind(pc,e.channel,this.guest)
 await pc.setRemoteDescription(m)
 await this.describe(pc,c,id,await pc.createAnswer())
 }else if(!this.join&&m.type==='answer'){
 let pc=this.peers.get(id)
 if(pc?.signalingState==='have-local-offer')await pc.setRemoteDescription(m)
 }
 }
 async describe(pc,c,id,desc){
 await pc.setLocalDescription(desc)
 if(pc.iceGatheringState!=='complete')await new Promise(done=>{
 pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()}
 setTimeout(done,2800)
 })
 if(pc.localDescription&&!this.destroyed)this.send(c,id,pc.localDescription.toJSON())
 }
 session(id){
 const pc=new RTCPeerConnection({iceServers:[]})
 this.peers.set(id,pc)
 pc.onconnectionstatechange=()=>{
 if(this.destroyed)return
 if(pc.connectionState==='connected')note.textContent=''
 if(pc.connectionState==='failed'){
 this.peers.delete(id);pc.close()
 if(this.join)this.emit('error')
 else note.textContent='未能直连，请确认两台电脑在同一可互访的网络。'
 }
 }
 let timer=setTimeout(()=>{
 if(pc.connectionState!=='connected'){this.peers.delete(id);pc.close()}
 },16000)
 pc.oniceconnectionstatechange=()=>{if(pc.iceConnectionState==='connected'||pc.iceConnectionState==='completed')clearTimeout(timer)}
 return pc
 }
 bind(pc,ch,l){
 l.bufferSize=0
 l.send=v=>{if(ch.readyState==='open'&&ch.bufferedAmount<65536)ch.send(JSON.stringify(v))}
 l.close=()=>{ch.close();pc.close()}
 ch.onopen=()=>{
 l.open=true
 if(!this.join)this.emit('connection',l)
 else for(let c of this.clients)if(c?.isConnected())c.disconnect()
 l.emit('open')
 }
 ch.onmessage=e=>{let packet;try{packet=JSON.parse(e.data)}catch{return}l.emit('data',packet)}
 ch.onclose=()=>{l.open=false;l.emit('close');pc.close();for(let [id,p] of this.peers)if(p===pc)this.peers.delete(id)}
 ch.onerror=()=>l.emit('error')
 }
 destroy(){
 this.destroyed=true;clearInterval(this.timer);for(let c of this.clients)if(c?.isConnected())c.disconnect()
 for(let pc of this.peers.values())pc.close()
 this.peers.clear()
 }
}
