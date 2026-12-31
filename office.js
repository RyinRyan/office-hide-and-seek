// Shared floor plan for drawing, collision, path finding and sight lines.
const floor=document.createElement('canvas'),g=floor.getContext('2d')
floor.width=1200;floor.height=840
const walls=[],objects=[]
function area(x,y,w,h,color,r=0){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill()
}
function lift(x,y,w,h,k,r=5,z=9){
 g.shadowColor='#1b1a2990';g.shadowBlur=12;g.shadowOffsetY=9
 area(x,y,w,h,'#393342',r);g.shadowColor='transparent'
 area(x,y-z,w,h,k,r);area(x+2,y-z,w-4,2,'#ffffff75',1)
}
function wall(...v){walls.push(v)}
function item(type,x,y,w,h){objects.push([x,y,w,h,type])}
function furnish([x,y,w,h,type]){
 g.save();g.translate(x,y)
 if(type==='plant'){
 lift(1,1,w-2,h-2,'#e6b997',18)
 g.translate(w/2,h/2-9)
 for(let j=0;j<13;j++){
 g.rotate(2.4);g.fillStyle=['#276657','#328169','#59a26b','#9fca71'][j%4]
 g.beginPath();g.ellipse(0,11-j*.4,6,18-j*.6,.4,0,7);g.fill()
 }
 }else if(type==='desk'||type==='table'){
 lift(0,0,w,h,'#e5b789',6)
 for(let j=0;j<h-10;j+=7)area(2,j-5,w-4,1,'#b073543b')
 if(type==='desk'){
 for(let a=0;a<w-50;a+=86){
 lift(a+19,7,49,15,'#303745',3,7);area(a+22,5,43,8,'#76cada',2)
 area(a+24,21,33,12,'#434056',2);area(a+27,24,27,5,'#8c8fa2')
 area(a+63,23,6,9,cream,3)
 lift(a+27,h-8,34,13,'#535673',6,6)
 }
 }else{
 for(let i=12;i<w-20;i+=48)for(let j of [-3,h-15])lift(i,j,34,18,'#425872',7)
 area(44,20,30,20,cream);area(48,25,21,2,blue);area(48,30,15,2,blue)
 area(102,16,24,22,'#a2abb9',2);area(102,13,24,5,ink)
 }
 }else if(type==='sofa'){
 lift(0,0,w,h,'#245464',9)
 for(let n=0;n<3;n++)lift(9+n*(w-18)/3,10,(w-18)/3-2,h-15,'#49888f',6,6)
 lift(0,0,w,13,'#58999b',6)
 lift(14,14,25,23,'#efad64');lift(w-42,15,24,22,'#eacfae')
 }else{
 lift(0,0,w,h,'#786258')
 for(let a=3;a<w-26;a+=32){
 lift(a,3,28,h-6,'#bd865b',2)
 area(a+9,1,9,h-8,'#f5c186');area(a+15,h-22,11,8,cream)
 }
 }
 g.restore()
}
function build(){
 area(0,0,1200,840,'#444053')
 for(let y=12;y<828;y+=24)for(let x=12-(y%48?0:60);x<1188;x+=120)
 area(x,y,119,23,['#b88469','#be896e','#c39074','#b98266'][(x+y*7)%7&3])
 for(let [x,y,w,h,color] of [[14,14,365,291,'#607380'],[821,14,365,291,'#9c6358'],[14,535,365,291,'#657477'],[821,535,365,291,'#776782'],[457,234,286,372,'#8d5654']]){
 area(x,y,w,h,color,5)
 for(let j=0;j<h;j+=5)area(x,y+j,w,1,'#ffffff0b')
 g.strokeStyle='#fff3b743';g.lineWidth=2;g.strokeRect(x+9,y+9,w-18,h-18)
 }
 for(let x=30;x<1180;x+=142){
 let light=g.createLinearGradient(0,0,0,350)
 light.addColorStop(0,'#ffebad73');light.addColorStop(1,'#ffb57600')
 g.fillStyle=light;g.beginPath();g.moveTo(x,0);g.lineTo(x+126,0);g.lineTo(x+290,350);g.lineTo(x+164,350);g.fill()
 }
 for(let x of [0,820]){
 for(let y of [0,530]){
 let side=x?820:364,top=y?530:294
 wall(side,y?680:0,16,160);wall(x?982:0,top,218,16)
 wall(side,y?530:244,16,66);wall(x?820:300,top,80,16)
 }
 }
 wall(0,0,1200,16);wall(0,824,1200,16);wall(0,0,16,840);wall(1184,0,16,840)
 wall(457,232,286,16);wall(457,592,286,16)
 wall(457,245,16,114);wall(727,481,16,114)
 item('desk',70,79,172,53);item('desk',132,199,172,53)
 item('sofa',923,64,174,58);item('table',927,184,158,63)
 item('table',105,650,180,80)
 item('desk',880,597,172,53);item('desk',956,720,172,53)
 item('desk',535,310,172,53);item('sofa',500,485,150,58)
 for(let [x,y] of [[93,394],[340,391],[761,394],[1040,394],[38,564],[1086,569]])item('box',x,y,98,56)
 for(let [x,y] of [[294,56],[40,227],[846,45],[1118,226],[45,755],[312,563],[857,750],[676,530],[474,395],[1141,360],[530,155],[630,648]])item('plant',x,y,38,38)
 objects.forEach(furnish)
 for(let [x,y,w,h] of walls){
 lift(x,y,w,h,'#313145',2,8)
 area(x+2,y-6,w-4,h-5,'#57546a')
 }
 for(let x=30;x<1100;x+=142){
 g.shadowBlur=18;g.shadowColor='#ffdf97';area(x,3,124,8,'#ffe3a8',2);g.shadowColor='transparent'
 }
 let shade=g.createRadialGradient(600,410,240,600,410,755)
 shade.addColorStop(0,'#ffca7408');shade.addColorStop(1,'#24184074');area(0,0,1200,840,shade)
}
build()
const blocks=[...walls,...objects],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function free(x,y,r=15){
 return x>=16+r&&y>=16+r&&x<=1184-r&&y<=824-r&&!blocks.some(([a,b,w,h])=>x>a-r&&x<a+w+r&&y>b-r&&y<b+h+r)
}
function clearLine(a,b,r=0){
 let dx=b.x-a.x||.00001,dy=b.y-a.y||.00001
 for(let [x,y,w,h] of blocks){
 let l=(x-r-a.x)/dx,u=(x+w+r-a.x)/dx,t=(y-r-a.y)/dy,v=(y+h+r-a.y)/dy
 if(Math.max(0,Math.min(l,u),Math.min(t,v))<Math.min(1,Math.max(l,u),Math.max(t,v)))return false
 }
 return true
}
function ring(x,y,r,col,fill){
 ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.strokeStyle=col;ctx.lineWidth=3
 if(fill){ctx.fillStyle=fill;ctx.fill()}ctx.stroke()
}
function label(x,y,str,color){
 ctx.font='bold 18px Microsoft YaHei';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#17152c';ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y)
}

function paint(v){
 ctx.drawImage(floor,0,0)
 const demo=[{x:298,y:162,skin:0},{x:640,y:421,skin:3},{x:899,y:693,skin:1},{x:202,y:588,skin:4}]
 let self=v?.players.find(a=>a.id===me),time=performance.now()
 if(v&&self&&!self.found&&v.phase!=='end'){
 const halo=ctx.createRadialGradient(self.x,self.y,96,self.x,self.y,390)
 halo.addColorStop(0,'#15112b00');halo.addColorStop(1,'#11102b9c')
 ctx.fillStyle=halo;ctx.fillRect(0,0,1200,840)
 if(self.scan>0)ring(self.x,self.y,355,mint,'#67ffdc1c')
 }
 for(let s of v?.smoke||[]){
 ring(s.x,s.y,92,'#d3d6ff75','#8283aadb')
 for(let i=0;i<10;i++)ring(s.x+Math.sin(i*4+time/900)*51,s.y+Math.cos(i*4+time/900)*51,34,'transparent','#bdc3df88')
 }
 if(v?.pin){ring(v.pin.x,v.pin.y,26+Math.sin(time/110)*6,pink);label(v.pin.x,v.pin.y-38,'最后位置',cream)}
 for(let a of v?[...v.players,...v.decoys]:demo){
 if(a.x==null||a.found&&v.phase!=='end')continue
 let mine=v&&a.id===me,hunt=v&&a.id===v.seeker,color=hunt?'#ff7474':mint
 let t=Math.min(1,(time-v?.received)/60)
 let x=a.from?a.from.x+(a.x-a.from.x)*t:a.x,y=a.from?a.from.y+(a.y-a.from.y)*t:a.y
 ctx.save();ctx.translate(Math.round(x),Math.round(y))
 if(a.fast>0)for(let j=1;j<=4;j++)ring(-a.dx*j*9,-a.dy*j*9,15-j,'transparent','#ffe28666')
 if(a.shield>0)ring(0,0,33,mint,'#7ce7ff55')
 if(a.invisible>0)ctx.globalAlpha=.58
 if(v)ring(0,0,23,mine?gold:color,'#20143866')
 ctx.scale(2,2)
 if(a.moving)ctx.translate(0,-Math.abs(Math.sin(time/85))*3)
 cat(ctx,-16,-18,a.skin,Math.floor(time/170)%23===0)
 ctx.restore()
 if(v)label(x,y-44,(mine?'▼ 我 · ':'')+(hunt?'追捕':a.name),mine?gold:color)
 }
 if(v?.phase==='hide'&&self.id===v.seeker){
 ctx.fillStyle='#161329ea';ctx.fillRect(0,0,1200,840);label(600,412,'躲藏方正在撤离，倒计时结束后开始追捕',gold)
 }
}
