const $=id=>document.getElementById(id), ctx=$('scene').getContext('2d')
const ink='#292139',gold='#ffd477',cream='#fff1c7',pink='#ff8584',mint='#79e6cb',oak='#bb675a',wood='#874457',blue='#706697'
const coats=['#ffa449','#ede3ce','#8795bd','#594867','#d68e71','#ffc2ca']
function rect(c,x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function cat(c,x,y,i,blink=false){
 const r=(a,b,w,h,k)=>rect(c,x+a,y+b,w,h,k),f=coats[i],eye=i===3?gold:ink
 for(let d of [1,0]){
  let box=(a,b,w,h)=>r(a-d,b-d,w+d*2,h+d*2,d?ink:f)
  box(5,4,5,11);box(10,6,3,6);box(22,4,5,11);box(19,6,3,6)
  box(5,9,22,12);box(3,12,26,8);box(7,20,18,3)
  box(6,22,7,4);box(19,22,7,4)
 }
 for(let a of [7,23])r(a,6,2,4,pink)
 for(let a of [9,21]){r(a,blink?16:13,2,blink?1:4,eye);r(a-1,23,4,3,cream)}
 for(let a of [12,15,18])r(a,9,2,3,'#54284955')
 r(12,17,8,4,cream);r(15,17,2,2,ink);r(6,17,4,2,pink);r(22,17,4,2,pink)
}
const R=(...a)=>rect(ctx,...a)
function box(x,y,w,h,k){R(x-2,y-2,w+4,h+4,ink);R(x,y,w,h,k);R(x,y,w,2,'#ffffff46');R(x,y+h-3,w,3,'#28193839')}
function gradient(y,h,...colors){
 const g=ctx.createLinearGradient(0,y,0,y+h)
 colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
}
function plant(x,y,s){
 box(x-9,y-15,18,15,oak);box(x-11,y-17,22,5,'#f49a68')
 for(let j=-2;j<=2;j++){
 let a=x+j*6,b=y-s+Math.abs(j)*7
 R(a,b,3,y-18-b,'#29525d');box(a-4,b,11,13,'#378a7e');R(a-3,b,7,6,'#82d380')
 }
}
function desk(){
 R(19,56,6,16,ink);R(84,56,6,16,ink);box(16,51,78,6,oak)
 box(41,44,9,6,blue);box(25,24,41,22,'#44365d');R(28,26,35,17,'#68cfd5')
 for(let j=0;j<4;j++)R(32,29+j*3,10+j%3*5,1,cream)
 box(74,41,8,8,cream);R(82,43,4,4,cream);R(42,49,20,2,cream)
}
function furniture(i){
 switch(i){
 case 0:case 10:desk();break
 case 1:case 8:
 box(24,11,64,60,wood)
 for(let j=0;j<3;j++){
 R(27,15+j*18,58,15,ink)
 for(let a=0;a<8;a++){let h=8+(a*7+j*3)%8;box(29+a*7,30+j*18-h,5,h,[oak,gold,blue,mint,pink][(a+j+i)%5]);R(29+a*7,26+j*18,5,1,cream)}
 }break
 case 2:case 9:plant(55,71,61);plant(81,72,39);break
 case 3:case 5:
 box(30,11,52,60,i===3?'#d45961':'#55829d');box(34,16,31,36,'#493659')
 for(let j=0;j<3;j++)for(let a=0;a<4;a++)box(37+a*7,20+j*11,4,7,[mint,pink,gold,cream][(a+j)%4])
 R(70,21,8,12,mint);R(71,39,6,3,gold);box(41,58,30,7,ink);break
 case 4:case 11:
 let k=i===4?'#db6a71':'#489999'
 box(18,35,76,28,k);box(19,52,74,16,k)
 for(let x of [14,85]){box(x,46,13,23,k);R(x+4,69,5,4,ink)}
 box(30,40,16,13,gold);box(68,41,13,12,cream);break
 case 6:
 box(28,40,55,30,'#aaa1c0');box(35,24,41,17,cream);box(24,32,62,14,blue)
 R(31,36,16,6,mint);R(72,36,5,4,pink);R(35,51,40,8,ink);R(39,53,32,10,cream);break
 case 7:
 for(let [a,b] of [[19,48],[54,47],[37,23]]){box(a,b,34,23,'#dc915a');R(a+13,b,7,10,gold);R(a+22,b+14,8,5,cream)}
 }
}
function draw(spots,active){
 R(0,0,480,336,gradient(0,82,'#7563b8','#ec869f','#ffbb79',gold))
 for(let j=0;j<55;j++)R(j*137%480,j*j*13%56,1,2,cream)
 for(let j=0;j<9;j++)R(j*71%480,18+j*13%39,20+j*3,2,'#ffceac88')
 for(let j=-20;j<=20;j++){let w=Math.floor(Math.sqrt(409-j*j));R(352-w,40+j,w*2,1,cream)}
 for(let j=0;j<30;j++){
 let x=j*17,y=34+j*37%31
 R(x,y,16,70-y,'#714570');R(x+4,y-4,8,5,'#714570')
 for(let a=0;a<6;a++)R(x+3+a%2*6,y+3+Math.floor(a/2)*7,3,3,a%3?gold:oak)
 }
 R(0,68,480,268,ink);R(8,65,464,4,pink)
 box(24,30,121,32,'#473057');R(29,34,111,2,pink)
 ctx.font='bold 17px monospace';ctx.fillStyle=gold;ctx.fillText('OFFICE  404',30,55)
 for(let j=0;j<12;j++){
 let x=16+j%4*112,y=70+Math.floor(j/4)*86
 ctx.save();ctx.translate(x,y)
 R(0,3,112,70,gradient(3,70,'#60416a','#bf746d'))
 for(let a=0;a<4;a++){R(2+a*28,4,1,68,'#34274250')}
 if([0,2,4,9,10,11].includes(j)){
 box(15,12,82,43,gradient(12,43,'#966cc5','#ffa176'))
 for(let a=0;a<9;a++){let b=34+(a*9+j)%17;R(16+a*9,b,9,55-b,'#664676');R(19+a*9,b+2,3,2,gold)}
 R(54,12,4,43,ink);R(15,30,82,3,ink)
 }
 R(0,65,112,14,'#bd7062');R(0,77,112,3,'#ee9674');R(0,81,112,2,'#643652')
 R(10,71,92,4,'#572c4b88')
 R(35,3,42,3,cream);R(32,6,48,3,'#ffdd8744')
 let s=spots[j]
 if(s?.open)ctx.globalAlpha=.32
 furniture(j);ctx.globalAlpha=1
 if(s?.cats?.length)s.cats.forEach((v,n)=>cat(ctx,40+(n-(s.cats.length-1)/2)*18,44-n%2*21,v))
 else if(s?.open){box(41,30,30,22,ink);ctx.fillStyle=gold;ctx.fillText(s.d+'格',42,47,28)}
 if(active===j){ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.strokeRect(2,3,108,75)}
 ctx.restore()
 }
 for(let j=0;j<3;j++){R(0,75+j*86,14,18,wood);ctx.fillStyle=cream;ctx.font='bold 10px monospace';ctx.fillText((3-j)+'F',1,88+j*86)}
}
