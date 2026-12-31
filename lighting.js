// Bake contact shadows and plank grain once, outside the animation loop.
function decorate(T,world,gpu,sun){
 let seed=772
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function texture(w,h,draw){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'))
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
 }
 sun.position.set(1450,1050,-620);sun.target.position.set(1000,0,660);world.add(sun.target)
 if(gpu){
 gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap
 gpu.shadowMap.autoUpdate=false;gpu.shadowMap.needsUpdate=true
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-1250,right:1250,top:960,bottom:-960,near:20,far:3250})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00028;sun.shadow.normalBias=.55
 }
 let map=texture(W*2,H*2,c=>{
 c.scale(2,2);c.fillStyle='#47332c';c.fillRect(0,0,W,H)
 for(let y=0;y<H;y+=22){
 for(let x=-random()*145;x<W;x+=145){
 let base=125+random()*46
 c.fillStyle='rgb('+base+','+base*.675+','+base*.46+')';c.fillRect(x,y,144.7,21.65)
 for(let j=0;j<83;j++){
 c.fillStyle=j%2?'#2b160e24':'#ffe4ae24'
 c.fillRect(x+random()*110,y+random()*21,random()*34,.25+random()*.55)
 }
 c.fillStyle='#ffe5b452';c.fillRect(x,y+.25,144,.55)
 }
 }
 for(let [x,y,w,h,k] of [[460,238,276,360,'#793f48'],[1200,16,784,808,'#435565'],[16,840,1176,464,'#52685e'],[829,25,350,264,'#43636a'],[30,552,320,251,'#445363']]){
 c.fillStyle=k;c.fillRect(x,y,w,h)
 c.strokeStyle='#d5ad6d';c.lineWidth=1.6
 for(let i of [8,12])c.strokeRect(x+i,y+i,w-2*i,h-2*i)
 for(let i=0;i<50000;i++){
 c.fillStyle=i%2?'#fff2bf19':'#1a1c3166';c.fillRect(x+random()*w,y+random()*h,1.1,.75)
 }
 }
 for(let [x,y,w,h,type] of blocks){
 if(type==='bridge'||type==='duct')continue
 c.shadowColor='#190f21';c.shadowBlur=38;c.fillStyle='#21132487';c.fillRect(x,y,w,h)
 c.shadowBlur=12;c.fillRect(x+3,y+4,w-6,h-8);c.shadowBlur=0
 }
 for(let x=22;x<W;x+=100){
 let ray=c.createLinearGradient(x,0,x,475);ray.addColorStop(0,'#ffe8b491');ray.addColorStop(1,'#ffb17400')
 c.fillStyle=ray;c.beginPath();c.moveTo(x,0);c.lineTo(x+89,0);c.lineTo(x-79,475);c.lineTo(x-168,475);c.fill()
 }
 })
 let ground=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshStandardMaterial({map,roughness:.63}))
 ground.rotation.x=-Math.PI/2;ground.position.set(W/2,0,H/2);ground.receiveShadow=true;world.add(ground)
 let sky=texture(2048,1024,c=>{
 let grad=c.createLinearGradient(0,0,0,1024)
 ;['#36345c','#846cb4','#f39a82','#ffe6a1'].forEach((color,i)=>grad.addColorStop(i/3,color))
 c.fillStyle=grad;c.fillRect(0,0,2048,1024)
 for(let i=0;i<140;i++){c.fillStyle='#fff8d623';c.fillRect(random()*2048,random()*980,150*random(),4+random()*7)}
 c.shadowColor='#ffb54d';c.shadowBlur=85;c.fillStyle='#fffad9';c.beginPath();c.arc(1010,790,78,0,7);c.fill()
 })
 for(let y of [-520,H+520]){
 let m=new T.Mesh(new T.PlaneGeometry(4800,1250),new T.MeshBasicMaterial({map:sky,side:T.DoubleSide,fog:false}))
 m.position.set(W/2,570,y);world.add(m)
 }
 // Suspended wayfinding signs and illuminated ceiling panels.
 for(let [x,y,title,sub] of [[600,227,'共享工区','01   WORKSPACE'],[1595,815,'档案库','02   ARCHIVES'],[623,834,'空中花园','03   SKY GARDEN'],[1637,1018,'阅览室','04   LIBRARY'],[945,296,'休息室','05   LOUNGE']]){
 let sign=texture(512,160,c=>{
 c.fillStyle='#12333b';c.fillRect(0,0,512,160);c.strokeStyle='#ffce75';c.lineWidth=6;c.strokeRect(5,5,502,150)
 c.textAlign='center';c.fillStyle='#ffdf93';c.font='bold 32px monospace';c.fillText(sub,256,132)
 c.font='bold 60px Microsoft YaHei';c.fillStyle='#fff6dc';c.fillText(title,256,81)
 })
 for(let side of [-1,1]){
 let m=new T.Mesh(new T.PlaneGeometry(134,42),new T.MeshBasicMaterial({map:sign}))
 m.position.set(x,155,y+side*23);m.rotation.y=side<0?Math.PI:0;world.add(m)
 }
 }
 let leaves=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({roughness:.65}),1200)
 let tr=new T.Object3D(),i=0
 for(let [x,y,w,h,type] of objects)if(type==='plant'||type==='planter'){
 let large=type==='planter'
 for(let j=0;j<(large?56:22);j++){
 let angle=j*2.4,spread=(large?36:13)*random()
 tr.position.set(x+w/2+Math.cos(angle)*spread,47+random()*(large?84:46),y+h/2+Math.sin(angle)*spread)
 tr.scale.set(large?10:6,large?29:16,3);tr.rotation.set(random()*1.7,angle,random()*1.2)
 tr.updateMatrix();leaves.setMatrixAt(i,tr.matrix);leaves.setColorAt(i++,new T.Color(['#2b6650','#559246','#7fbf5c','#3b7860'][j%4]))
 }
 }
 leaves.count=i;leaves.castShadow=true;leaves.receiveShadow=true;world.add(leaves)
 const grain=texture(256,256,c=>{
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
 let v=217+random()*38;c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(i,j,1,1)
 }
 })
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 return grain
}
