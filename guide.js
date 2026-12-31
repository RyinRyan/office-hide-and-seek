let guideOpen=false
window.addEventListener('keydown',e=>{
 if(e.code==='KeyM'&&live()&&!e.repeat&&!e.ctrlKey&&!e.metaKey)guideOpen=!guideOpen
})
function guide(eye,angle){
 ctx.save()
 ctx.fillStyle='#101728ee';ctx.beginPath();ctx.roundRect(61,35,1078,770,28);ctx.fill()
 ctx.translate(100,76);ctx.scale(.5,.5)
 ctx.fillStyle='#53483f';ctx.fillRect(0,0,W,H)
 for(let [x,y,w,h,type] of blocks){
 ctx.fillStyle=({duct:'#fd9661',bridge:'#ffd564',cabinet:'#52eec2',plant:'#678658',planter:'#678658',shelf:'#bb8366'})[type]||(type?'#a99384':'#e9dece')
 ctx.fillRect(x,y,w,h)
 }
 ctx.restore()
 for(let [x,y,t] of [[392,300,'共享工区'],[890,279,'档案库'],[440,596,'空中花园'],[903,633,'阅览室'],[596,158,'休息室']])label(x,y,t,cream,24)
 label(600,775,'绿色 · 藏身柜　 橙色 · 矮门　 金色 · 高架连桥　　 M 关闭',cream)
 ctx.save();ctx.translate(100+eye.x/2,76+eye.y/2);ctx.rotate(angle)
 ctx.fillStyle='#fcdd55';ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(23,0);ctx.lineTo(-15,-15);ctx.lineTo(-7,0);ctx.lineTo(-15,15);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()
}
