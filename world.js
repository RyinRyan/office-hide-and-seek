// World axes: simulation (x,y,z) maps to Three.js (x,z,y).
const T=THREE,world=new T.Scene(),camera=new T.PerspectiveCamera(76,1200/840,1,2400)
let gpu
try{gpu=new T.WebGLRenderer({antialias:true});gpu.setSize(960,672)}catch{}
world.background=new T.Color('#ffd4a1');world.fog=new T.FogExp2('#ffcfb0',.00112)
world.add(new T.HemisphereLight(0xfff6ed,0xb1a6ce,1.96))
const sun=new T.DirectionalLight(0xffdfb0,2.05)
sun.position.set(400,700,-600);world.add(sun)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,9),mat=new T.MeshLambertMaterial()
const parts=[],unit=new T.Object3D()
function box(x,y,z,w,h,d,k){parts.push([x,y,z,w,h,d,k])}
function batch(){
 let mesh=new T.InstancedMesh(cube,mat,parts.length)
 parts.forEach(([x,y,z,w,h,d,k],i)=>{
 unit.position.set(x,z,y);unit.scale.set(w,d,h);unit.updateMatrix()
 mesh.setMatrixAt(i,unit.matrix);mesh.setColorAt(i,new T.Color(k))
 })
 world.add(mesh);parts.length=0
}
const dark='#343045',timber='#c48455',sea='#347079',ivory='#ffe9ca'
for(let y=0;y<840;y+=24)for(let x=y%48?0:60;x<=1260;x+=120)
 box(x,y+12,-2,119.3,23.6,4,['#b87b51','#cb905f','#bd865e','#d99867'][(x/60+y/24)%4])
box(600,420,-6,1200,840,8,dark)
box(600,420,223,1200,840,6,'#eedacb')
for(let x=70;x<1200;x+=155)for(let y=65;y<840;y+=180){
 box(x,y,218,83,25,4,dark);box(x,y,215,80,23,3,'#fffad9')
}
for(let [x,y,w,h] of walls){
 let X=x+w/2,Y=y+h/2,vertical=w<h
 if(w===1200){
 for(let j=0;j<1200;j+=100){
 box(j,Y,110,7,16,220,dark)
 box(j+50,Y,100,100,8,6,dark)
 box(j+50,Y,15,100,16,30,dark)
 }
 continue
 }
 let accent=vertical?'#538c90':'#bd6853'
 box(X,Y,110,w,h,220,'#f0d3af')
 box(X,Y,32,w+1,h+1,64,accent)
 box(X,Y,68,w+2,h+2,6,timber)
 box(X,Y,6,w+2,h+2,12,dark)
 box(X,Y,204,w+2,h+2,32,accent)
 for(let i=0;i<2;i++)box(x+(vertical?8:i*w),y+(vertical?i*h:8),110,18,18,220,dark)
 if(Math.max(w,h)>135){
 box(X,Y,126,vertical?21:86,vertical?86:21,69,dark)
 box(X,Y,126,vertical?22:79,vertical?79:22,62,'#e99468')
 box(X,Y,114,vertical?23:79,vertical?79:23,38,sea)
 box(X,Y,142,vertical?24:22,vertical?22:24,20,'#ffdb80')
 }
}
for(let i=-5;i<20;i++)for(let y of [-220,1060]){
 let h=60+(i*i*37)%220
 box(i*99,y,h/2-30,90,88,h,'#736286')
 for(let j=0;j<h-40;j+=25)for(let k=-30;k<40;k+=19)box(i*99+k,y,j,10,90,13,j%3?'#ffd585':'#ac86a0')
}
for(let [x,y,w,h,type] of objects){
 let X=x+w/2,Y=y+h/2
 box(X,Y,1,w+6,h+6,1,'#805443')
 if(type==='plant'){
 box(X,Y,19,32,32,38,'#b9553b');box(X,Y,37,38,38,10,'#faab6a')
 for(let i=0;i<12;i++)box(X+Math.cos(i*2)*15,Y+Math.sin(i*2)*15,53+i*4,15,15,24,['#40804d','#80ab55','#2c6d53'][i%3])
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
 if(!materials.has(k))materials.set(k,new T.MeshLambertMaterial({color:k}))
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
 blob(group,k,j*11,17,6,5,8,6)
 blob(group,k,j*7,5,2,6,5,8)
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
 ctx.clearRect(0,0,1200,840)
 if(!gpu){label(600,420,'请在开启硬件加速的 Chrome 或 Edge 中打开游戏',gold);return}
 let now=performance.now(),t=v?Math.min(1,(now-v.received)/(peer?.token?100:48)):1
 let self=v?.players.find(a=>a.id===me)
 let spec=self?.found&&v.phase!=='end'
 let eye=v?interpolate(spec?v.players.find(a=>a.id===v.seeker):self,t):{x:833,y:152,z:0}
 let angle=v?yaw:0,tilt=v?pitch:-.09
 let bob=eye.moving?Math.sin(now/63)*1.5:0
 camera.position.set(eye.x,49+(eye.z||0)+bob,eye.y)
 camera.rotation.set(tilt,-angle-Math.PI/2,0,'YXZ')
 camera.updateMatrixWorld()
 let demo=[{x:943,y:150,skin:0},{x:923,y:188,skin:2},{x:944,y:103,skin:3,z:45}]
 let actors=(v?[...v.players,...v.decoys]:demo).filter(a=>a!==eye&&(!v||a.id!==eye.id)&&a.x!=null&&!a.found).map(a=>interpolate(a,t))
 pool.forEach(m=>m.visible=false)
 for(let a of actors){
 let m=pool.find(m=>!m.visible&&m.skin===a.skin)
 if(!m){m=animal(a.skin);m.skin=a.skin;pool.push(m)}
 m.visible=true;m.position.set(a.x,(a.z||0)+(a.moving?Math.abs(Math.sin(now/60))*4:0),a.y)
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
 gpu.render(world,camera);ctx.drawImage(gpu.domElement,0,0,1200,840)
 if(!v)return
 if(v.phase==='hide'&&me===v.seeker){
 ctx.fillStyle='#151229ee';ctx.fillRect(0,0,1200,840)
 label(600,395,'等待小动物藏好',cream,36);label(600,465,Math.ceil(v.remaining/1000)+' 秒后出发',gold,30);return
 }
 if(haze){ctx.fillStyle='#958856ed';ctx.fillRect(0,0,1200,840);label(600,246,'臭气弥漫！快离开这里',gold)}
 const project=(p,h)=>new T.Vector3(p.x,h,p.y).project(camera)
 for(let a of actors){
 let p=project(a,66+(a.z||0))
 if(p.z<1&&p.z>0&&(!haze||self.scan))label(600+p.x*600,420-p.y*420,a.name,a.id===v.seeker?pink:mint)
 }
 function direction(angle,txt,y,col){
 let delta=angle-(v?yaw:0),dir=Math.atan2(Math.sin(delta),Math.cos(delta))
 label(600+Math.max(-425,Math.min(425,dir*370)),y,(dir<-.2?'◀ ':'')+txt+(dir>.2?' ▶':''),col,25)
 }
 for(let p of v.trail){
 let a=project(p,9)
 if(a.z<1&&a.z>0){ctx.fillStyle=mint;ctx.beginPath();ctx.arc(600+a.x*600,420-a.y*420,4+p.ttl,0,7);ctx.fill()}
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
 if(self.nose)label(600,705,'嗅探中 · 跟随薄荷色气味轨迹',mint)
 label(600,420,'+',cream,28)
 for(let i of [-1,1]){
 ctx.save();ctx.translate(600+390*i,850+bob*6);ctx.rotate(i*.55)
 ctx.fillStyle=coats[eye.skin];ctx.strokeStyle=dark;ctx.lineWidth=5
 ctx.beginPath();ctx.roundRect(-66,-102,132,229,60);ctx.fill();ctx.stroke()
 for(let k of [-1,1]){ctx.beginPath();ctx.moveTo(k*22,-94);ctx.lineTo(k*22,-63);ctx.stroke()}
 ctx.restore()
 }
}
