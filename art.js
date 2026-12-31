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
