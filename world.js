// World axes: simulation (x,y,z) maps to Three.js (x,z,y).
const T=THREE,world=new T.Scene(),camera=new T.PerspectiveCamera(76,1200/840,1,2400)
let gpu
try{gpu=new T.WebGLRenderer({antialias:true});gpu.setSize(1200,840)}catch{}
world.background=new T.Color('#ffd4a1');world.fog=new T.FogExp2('#ffcfb0',.00112)
world.add(new T.HemisphereLight(0xe7eeff,0xffd5cc,1.58))
const sun=new T.DirectionalLight(0xffdfa4,3.3)
sun.position.set(400,700,-600);world.add(sun)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,9),mat=new T.MeshStandardMaterial({map:decorate(T,world,gpu,sun),roughness:.72})
const parts=[],unit=new T.Object3D()
function box(x,y,z,w,h,d,k){parts.push([x,y,z,w,h,d,k])}
function batch(shadow=true){
 let mesh=new T.InstancedMesh(cube,mat,parts.length)
 parts.forEach(([x,y,z,w,h,d,k],i)=>{
 unit.position.set(x,z,y);unit.scale.set(w,d,h);unit.updateMatrix()
 mesh.setMatrixAt(i,unit.matrix);mesh.setColorAt(i,new T.Color(k))
 })
 mesh.castShadow=shadow;mesh.receiveShadow=true;world.add(mesh);parts.length=0
}
const dark='#343045',timber='#c48455',sea='#347079',ivory='#ffe9ca'
box(W/2,H/2,322,W,H,4,'#85716a')
for(let x=45;x<W;x+=88)box(x,H/2,311,4,H,18,dark)
for(let x=70;x<W;x+=176)for(let y=65;y<H;y+=210){
 box(x,y,300,105,31,6,dark);box(x,y,296,100,26,4,'#fffad9')
}
batch(false)
for(let [x,y,w,h] of walls){
 let X=x+w/2,Y=y+h/2,vertical=w<h
 if(w===W){
 for(let j=0;j<W;j+=100){
 box(j,Y,160,5,16,320,dark)
 box(j+50,Y,100,100,8,6,dark)
 box(j+50,Y,15,100,16,30,dark)
 }
 continue
 }
 let accent=y>=824?'#2c614f':x>1200?'#38536c':vertical?'#285a62':'#9c4738'
 box(X,Y,160,w,h,320,'#f0d3af')
 box(X,Y,32,w+1,h+1,64,accent)
 box(X,Y,68,w+2,h+2,6,timber)
 box(X,Y,6,w+2,h+2,12,dark)
 box(X,Y,274,w+2,h+2,92,accent)
 for(let i=0;i<2;i++)box(x+(vertical?8:i*w),y+(vertical?i*h:8),160,18,18,320,dark)
 if(Math.max(w,h)>135){
 box(X,Y,126,vertical?21:86,vertical?86:21,69,dark)
 box(X,Y,126,vertical?22:79,vertical?79:22,62,'#e99468')
 box(X,Y,114,vertical?23:79,vertical?79:23,38,sea)
 box(X,Y,142,vertical?24:22,vertical?22:24,20,'#ffdb80')
 }
}
batch()
for(let i=-5;i<26;i++)for(let y of [-220,H+220]){
 let h=60+(i*i*37)%220
 box(i*99,y,h/2-30,90,88,h,'#736286')
 for(let j=0;j<h-40;j+=25)for(let k=-30;k<40;k+=19)box(i*99+k,y,j,10,90,13,j%3?'#ffd585':'#ac86a0')
}
batch(false)
for(let [x,y,w,h,type] of objects){
 let X=x+w/2,Y=y+h/2
 if(type==='plant'||type==='planter'){
 box(X,Y,19,w-5,h-5,38,'#986546');box(X,Y,38,w,h,8,'#e5b27b')
 box(X,Y,42,w-5,h-5,2,'#4b392c')
 }else if(type==='cabinet'){
 box(X,Y,72,w,h,144,'#1e383f')
 for(let i of [-1,1]){
 box(X+i*19,Y+h/2,73,36,3,137,'#37716d')
 for(let j=0;j<5;j++)box(X+i*19,Y+h/2+2,110+j*4,26,2,2,dark)
 box(X+i*6,Y+h/2+4,65,3,5,20,'#ffc978')
 box(X+i*19,Y+h/2+2,92,20,2,9,ivory)
 }
 box(X,Y,144,w+2,h+3,3,timber)
 }else if(type==='shelf'){
 box(X,Y,51,w,h-8,102,'#433336')
 for(let i=0;i<3;i++){
 box(X,Y,33*i+2,w,h,4,timber)
 for(let j=6;j<w-4;j+=8){
 let z=20+(i*11+j*3)%9
 box(x+j,Y,33*i+4+z/2,7,h-2,z,['#a8583d','#396c67','#c39954','#47546f','#906553'][(i+j)%5])
 box(x+j,Y,33*i+11,6,h,2,ivory)
 }
 }
 box(X,Y,101,w,h,3,timber)
 }else if(type==='bridge'){
 box(X,Y,140,w,h,10,timber)
 for(let i of [-1,1])box(X,Y+i*h/2,139,w,3,16,'#ffc76a')
 }else if(type==='duct'){
 box(X,Y,183,w,h,274,'#355264')
 for(let i=0;i<7;i++)box(X,Y,57+i*6,w-8,h+2,3,dark)
 box(X,Y,48,w,h+3,3,gold)
 }else if(type==='box'){
 for(let a=0;a<2;a++){
 box(x+24+a*49,Y,25,47,55,50,'#d29358')
 box(x+24+a*49,Y,25,10,56,51,'#f8c37b')
 box(x+12+a*49,Y,18,12,57,11,ivory)
 }
 }else if(type==='sofa'){
 box(X,Y,17,w,h,33,sea);box(X,y+6,37,w,13,50,sea)
 for(let i=0;i<3;i++)box(x+(i+.5)*w/3,Y+5,37,w/3-2,h-12,15,'#56a09d')
 for(let i of [-1,1])box(X+i*(w/2-9),Y,41,16,h,22,sea)
 box(x+38,y+18,57,28,12,26,'#ffac42')
 }else{
 box(X,Y,58,w,h,8,timber);box(X,Y,53,w-3,h-3,5,dark)
 for(let i of [-1,1])for(let j of [-1,1])box(X+i*(w/2-7),Y+j*(h/2-7),26,7,7,52,dark)
 if(type==='desk')for(let a of [X-42,X+42]){
 box(a,y+10,75,7,6,25,dark)
 box(a,y+11,91,55,5,32,dark)
 box(a,y+14,91,51,2,28,'#327687')
 for(let j=0;j<4;j++)box(a-8,y+16,84+j*5,16+j*3,1,2,j%2?mint:gold)
 box(a,y+34,64,39,14,3,dark);box(a+31,y+30,69,9,9,14,ivory)
 }else for(let a of [-1,1])box(X+a*34,Y,64,28,23,3,ivory)
 }
}
batch()
const materials=new Map(),pointy=new T.ConeGeometry(1,2,6)
const shadow=new T.MeshBasicMaterial({color:0x221c2b,transparent:true,opacity:.32})
function blob(group,k,x,y,z,w,h,d){
 if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color:k,roughness:k===dark?.23:.86}))
 let m=new T.Mesh(ball,materials.get(k));m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m
}
function animal(i){
 let group=new T.Group(),k=coats[i],ear=i===2?'#63382a':k
 blob(group,k,0,16,-3,13,14,15);blob(group,cream,0,15,7,9,11,6)
 blob(group,k,0,34,1,17,15,15)
 for(let j of [-1,1]){
 let e=blob(group,ear,j*(i===2?16:10),i===2?32:46,0,i===0?4:6,i===0?15:i===2?12:7,5)
 e.rotation.z=-j*.18
 if(i===3||i===4){e.geometry=pointy;e.scale.set(7,10,6)}
 if(i===3)for(let line of [-1,1])blob(group,dark,j*13,29+line*2,14,8,.38,.38).rotation.z=j*line*.14
 if(i===0)blob(group,pink,j*10,48,4,2,10,2)
 blob(group,dark,j*7,35,14,2.5,3.5,2)
 blob(group,'white',j*7,36,16,1,1,1)
 let arm=blob(group,k,j*11,17,6,5,8,6);arm.userData.swing=j
 let leg=blob(group,k,j*7,5,2,6,5,8);leg.userData.swing=-j*2
 }
 blob(group,cream,0,29,14,8,5,5);blob(group,dark,0,31,19,3,2,2)
 blob(group,i===0?cream:k,0,16,-17,6,6,i===0?6:14)
 if(i===3)for(let j of [-5,0,5])blob(group,dark,j,44,10,1.8,5,2)
 if(i===5)for(let j=0;j<10;j++)blob(group,'#51392b',Math.sin(j*2)*13,43+Math.cos(j*2)*5,-8,4,9,5)
 let shade=new T.Mesh(ball,shadow);shade.scale.set(16,.3,14);shade.position.y=.45;group.add(shade)
 world.add(group);return group
}
const pool=[],clouds=[]
function label(x,y,str,color,size=23){
 ctx.font='bold '+size+'px Microsoft YaHei';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#1d1935dd';ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y)
}
function interpolate(a,t){
 return a.from?{...a,x:a.from.x+(a.x-a.from.x)*t,y:a.from.y+(a.y-a.from.y)*t,z:a.from.z+(a.z-a.from.z)*t}:a
}
let lastStep=0
function paint(v){
 const scale=Math.min(devicePixelRatio,1920/innerWidth,1200/innerHeight)
 let w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale)
 if(board.width!==w||board.height!==h){
 board.width=w;board.height=h;gpu?.setSize(w,h)
 }
 let zoom=Math.min(w/1200,h/840),wide=w/zoom,tall=h/zoom,left=600-wide/2,top=420-tall/2
 ctx.setTransform(zoom,0,0,zoom,-left*zoom,-top*zoom)
 ctx.clearRect(left,top,wide,tall)
 camera.aspect=w/h
 camera.fov=v?76:71
 if(!v&&innerWidth>760)camera.setViewOffset(w,h,Math.min(w*.18,200*scale),0,w,h)
 else camera.clearViewOffset()
 camera.updateProjectionMatrix()
 if(!gpu){label(600,420,'请在开启硬件加速的 Chrome 或 Edge 中打开游戏',gold);return}
 let now=performance.now(),t=v?Math.min(1,(now-v.received)/48):1
 let self=v?.players.find(a=>a.id===me)
 let spec=self?.found&&v.phase!=='end'
 let eye=v?interpolate(spec?v.players.find(a=>a.id===v.seeker):self,t):{x:833,y:152,z:0}
 let angle=v?yaw:0,tilt=v?pitch:-.09
 if(self?.locker>=0&&!spec){angle=Math.PI/2;tilt=-.05}
 let bob=eye.moving?Math.sin(now/63)*1.5:0
 camera.position.set(eye.x,(eye.crouch?23:49)+(eye.z||0)+bob,eye.y)
 camera.rotation.set(tilt,-angle-Math.PI/2,0,'YXZ')
 camera.updateMatrixWorld()
 let demo=[{x:943,y:150,skin:0},{x:923,y:188,skin:2},{x:944,y:103,skin:3,z:45}]
 let actors=(v?[...v.players,...v.decoys]:demo).filter(a=>a!==eye&&(!v||a.id!==eye.id)&&a.x!=null&&!a.found).map(a=>interpolate(a,t))
 pool.forEach(m=>m.visible=false)
 for(let a of actors){
 let m=pool.find(m=>!m.visible&&m.skin===a.skin)
 if(!m){m=animal(a.skin);m.skin=a.skin;pool.push(m)}
 m.visible=true;m.scale.y=a.crouch?.56:1;m.position.set(a.x,(a.z||0)+(a.moving?Math.abs(Math.sin(now/60))*4:0),a.y)
 let stride=a.moving?Math.sin(now/82):0
 for(let limb of m.children){
 let sign=limb.userData.swing
 if(!sign)continue
 let leg=Math.abs(sign)===2
 limb.rotation.x=sign*stride*.25
 limb.position.z=(leg?2:6)+stride*sign*3
 limb.position.y=leg?5+Math.max(0,sign*stride)*2:17
 }
 m.rotation.y=a.moving?Math.atan2(a.dx,a.dy):Math.atan2(eye.x-a.x,eye.y-a.y)
 }
 clouds.forEach(m=>m.visible=false)
 let j=0,haze=false
 for(let s of v?.smoke||[]){
 if(dist(eye,s)<90)haze=true
 for(let i=0;i<12;i++){
 let m=clouds[j]??=blob(world,'#b5ac6a',0,0,0,45,45,45)
 m.position.set(s.x+Math.cos(i*2+now/1700)*48,32+i*5,s.y+Math.sin(i*2+now/1700)*48)
 m.visible=true;j++
 }
 }
 gpu.render(world,camera);ctx.drawImage(gpu.domElement,left,top,wide,tall)
 let edge=ctx.createRadialGradient(600,400,260,600,420,Math.hypot(wide,tall)*.51)
 edge.addColorStop(0,'#27193400');edge.addColorStop(1,'#120f2975')
 ctx.fillStyle=edge;ctx.fillRect(left,top,wide,tall)
 if(!v)return
 if(v.phase==='hide'&&me===v.seeker){
 ctx.fillStyle='#151229ee';ctx.fillRect(left,top,wide,tall)
 label(600,395,'等待小动物藏好',cream,36);label(600,465,Math.ceil(v.remaining/1000)+' 秒后出发',gold,30);return
 }
 if(guideOpen){guide(eye,angle);return}
 if(self.locker>=0&&v.phase!=='end'){
 ctx.fillStyle='#10171bf9';ctx.fillRect(left,top,wide,360-top);ctx.fillRect(left,482,wide,358-top)
 for(let i=0;i<4;i++)ctx.fillRect(left,375+i*32,wide,15)
 label(600,658,'柜中藏身 · F 离开',gold,30);return
 }
 let area=eye.y>=824?(eye.x<1200?'空中花园':'阅览室'):eye.x>=1200?'档案库':eye.x>820&&eye.y<300?'休息室':'共享工区'
 label(left+128,top+49,'26F  /  '+area,cream,24)
 let nearbyLow=objects.some(o=>low(o[4])&&overlap(eye.x,eye.y,52,o))
 let action=self.search?'已搜查':nearby(eye)>=0?(self.id===v.seeker?'F 搜查柜子':'F 藏进柜子'):eye.crouch?(under(eye)?'低姿穿行':'C 起身'):eye.z>80?'高处 · 走到边缘落下':nearbyLow?'C 蹲下穿行':''
 if(action)label(600,672,action,gold,28)
 if(haze){ctx.fillStyle='#958856ed';ctx.fillRect(left,top,wide,tall);label(600,246,'臭气弥漫！快离开这里',gold)}
 const project=(p,h)=>new T.Vector3(p.x,h,p.y).project(camera)
 for(let a of actors){
 let p=project(a,66+(a.z||0))
 if(p.z<1&&p.z>0&&(!haze||self.scan))label(600+p.x*wide/2,420-p.y*tall/2,a.name,a.id===v.seeker?pink:mint)
 }
 function direction(angle,txt,y,col){
 let delta=angle-(v?yaw:0),dir=Math.atan2(Math.sin(delta),Math.cos(delta))
 label(600+Math.max(-425,Math.min(425,dir*370)),y,(dir<-.2?'◀ ':'')+txt+(dir>.2?' ▶':''),col,25)
 }
 for(let p of v.trail){
 let a=project(p,9)
 if(a.z<1&&a.z>0){ctx.fillStyle=mint;ctx.beginPath();ctx.arc(600+a.x*wide/2,420-a.y*tall/2,4+p.ttl,0,7);ctx.fill()}
 }
 if(v.hearing){
 direction(v.hearing.angle,v.hearing.near?'脚步 · 很近':'脚步声',128,gold)
 if(now-lastStep>(v.hearing.near?270:560)){beep(105);lastStep=now}
 }
 if(v.pin)direction(Math.atan2(v.pin.y-eye.y,v.pin.x-eye.x),'气息定位 · '+Math.round(dist(v.pin,eye)/50)+' m',77,pink)
 if(self.scan)for(let a of actors)direction(Math.atan2(a.y-eye.y,a.x-eye.x),'发现目标',180,mint)
 if(self.nose&&v.trail.length){
 let p=v.trail[v.trail.length-1]
 direction(Math.atan2(p.y-eye.y,p.x-eye.x),'新鲜气味',224,mint)
 }
 if(self.nose)label(600,625,'嗅探中 · 跟随薄荷色气味轨迹',mint)
 label(600,420,'+',cream,28)
 for(let i of [-1,1]){
 ctx.save();ctx.translate(600+wide*.37*i,430+tall/2+bob*7*i);ctx.rotate(i*.55)
 let paw=ctx.createRadialGradient(-22,-74,8,0,0,125)
 paw.addColorStop(0,cream);paw.addColorStop(.48,coats[eye.skin]);paw.addColorStop(1,'#5a3640')
 ctx.fillStyle=paw;ctx.strokeStyle='#33182755';ctx.lineWidth=3
 ctx.beginPath();ctx.roundRect(-66,-102,132,229,60);ctx.fill();ctx.stroke()
 for(let k of [-1,1]){ctx.beginPath();ctx.moveTo(k*22,-94);ctx.lineTo(k*22,-63);ctx.stroke()}
 ctx.restore()
 }
}
