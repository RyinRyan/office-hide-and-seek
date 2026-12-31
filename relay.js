// Optional encrypted room relay for browsers and networks without WebRTC.
// Only the invitation fragment contains the AES key. The broker sees a random topic.
const endpoints=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']
const nonce=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('')
class Events{
 constructor(){this.events={}}
 on(k,f){this.events[k]=f}
 emit(k,v){this.events[k]?.(v)}
}
class Relay extends Events{
 constructor(join,token){
 super()
 this.join=join;this.links=new Map();this.id=join?nonce(8):'host'
 this.topic='officats/v3/'+room+'/'
 this.token=token||'0'+nonce(32)
 this.key=crypto.subtle.importKey('raw',Uint8Array.from(this.token.slice(1).match(/../g),h=>parseInt(h,16)),'AES-GCM',false,['encrypt','decrypt'])
 this.open(+this.token[0])
 }
 open(n){
 this.token=n+this.token.slice(1)
 let c=this.client=new Paho.Client(endpoints[n],'cat'+nonce(8))
 let failed=()=>{
 if(this.destroyed||this.client!==c)return
 if(!this.join&&!n)this.open(1)
 else this.emit('error',{type:'relay'})
 }
 c.onConnectionLost=()=>{if(!this.destroyed&&c===this.client)this.emit('error',{type:'relay'})}
 c.onMessageArrived=m=>this.receive(m.payloadBytes)
 c.connect({timeout:5,useSSL:true,mqttVersion:4,onFailure:failed,onSuccess:()=>{
 if(this.destroyed){c.disconnect();return}
 c.subscribe(this.topic+this.id,{onFailure:failed,onSuccess:()=>{
 this.emit('open')
 this.timer=setInterval(()=>{
 for(let l of this.links.values()){
 if(Date.now()-l.last>12000)l.close()
 else if(Date.now()-l.sent>1300)l.send(null)
 }
 },2000)
 }})
 }})
 }
 connect(){return this.link('host')}
 link(id){
 let l=new Events()
 this.links.set(id,l);l.last=Date.now();l.sent=0;l.open=true;l.bufferSize=0;l.seq=0;l.read=0
 l.send=data=>{
 l.sent=Date.now();l.bufferSize++
 this.publish({from:this.id,to:id,data,seq:++l.seq}).finally(()=>l.bufferSize--)
 }
 l.close=()=>{if(l.open){l.open=false;this.links.delete(id);l.emit('close')}}
 queueMicrotask(()=>l.emit('open'))
 return l
 }
 async publish(msg){
 let iv=crypto.getRandomValues(new Uint8Array(12))
 let encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},await this.key,new TextEncoder().encode(JSON.stringify(msg)))
 let buf=new Uint8Array(12+encrypted.byteLength);buf.set(iv);buf.set(new Uint8Array(encrypted),12)
 if(this.client.isConnected())this.client.send(this.topic+msg.to,buf,0,false)
 }
 async receive(bytes){
 let m
 try{
 let b=new Uint8Array(bytes)
 let data=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await this.key,b.slice(12))
 m=JSON.parse(new TextDecoder().decode(data))
 }catch{return}
 if(this.destroyed||m.to!==this.id)return
 let l=this.links.get(m.from)
 if(!l){
 if(this.join||!m.data?.nick)return
 l=this.link(m.from);this.emit('connection',l)
 }
 if(l.read>=m.seq)return
 l.read=m.seq;l.last=Date.now()
 if(m.data?.bye)l.close()
 else if(m.data)l.emit('data',m.data)
 }
 destroy(){
 this.destroyed=true;clearInterval(this.timer)
 for(let l of this.links.values())l.send({bye:true})
 setTimeout(()=>{if(this.client.isConnected())this.client.disconnect()},180)
 }
}
