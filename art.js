const $=id=>document.getElementById(id), ctx=$('scene').getContext('2d')
const ink='#292139',gold='#ffd477',cream='#fff1c7',pink='#ff8584',mint='#79e6cb',oak='#bb675a',wood='#874457',blue='#706697'
const coats=['#fff2db','#d8984a','#cb844d','#9999ae','#f57935','#a27057']
function rect(c,x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function cat(c,x,y,i,blink=false){
 const r=(a,b,w,h,k)=>rect(c,x+a,y+b,w,h,k),f=coats[i],eye=ink
 for(let d of [1,0]){
  let box=(a,b,w,h)=>r(a-d,b-d,w+d*2,h+d*2,d?ink:f)
  box(5,4,5,11);box(10,6,3,6);box(22,4,5,11);box(19,6,3,6)
  box(5,9,22,12);box(3,12,26,8);box(7,20,18,3)
  box(6,22,7,4);box(19,22,7,4)
 }
 if(i===0)for(let a of [7,20]){r(a,0,5,11,f);r(a+1,1,3,7,pink)}
 if(i===2)for(let a of [1,25])r(a,6,6,13,'#73402f')
 if(i===5)for(let a=2;a<31;a+=4)r(a,3,3,8,'#64392f')
 if(i===1||i===4)r(5,16,22,5,cream)
 if(i===3)for(let a of [7,23])r(a,6,2,4,pink)
 for(let a of [9,21]){r(a,blink?16:13,2,blink?1:4,eye);r(a-1,23,4,3,cream)}
 for(let a of [12,15,18])r(a,9,2,3,'#54284955')
 r(12,17,8,4,cream);r(15,17,2,2,ink);r(6,17,4,2,pink);r(22,17,4,2,pink)
}
