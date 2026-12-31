function enterFull(){
 if(!document.fullscreenElement&&document.fullscreenEnabled)
 document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():enterFull()
document.addEventListener('fullscreenchange',()=>{
 $('full').textContent=document.fullscreenElement?'退出全屏':'⛶ 全屏'
})
$('leave').onclick=()=>home()
window.addEventListener('resize',()=>{if(!live())paint(view?.phase==='end'?view:null)})
document.addEventListener('click',e=>{
 if(['practice','escape','create','join'].includes(e.target.id)||e.target.textContent==='开始游戏')enterFull()
},true)
home()
