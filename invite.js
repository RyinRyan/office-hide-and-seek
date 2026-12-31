home()
window.addEventListener('hashchange',()=>{
 const link=readLink(location.href)
 if(link?.type==='answer'&&peer&&!peer.offer){
 peer.accept(location.href)
 history.replaceState(null,'',location.pathname+location.search)
 }else if(link&&!peer&&!solo)location.reload()
})
if(invite?.type==='answer'){
 panel.innerHTML='<h2>确认加入</h2><p id="result">正在通知原房间…</p>'
 let bus=new BroadcastChannel('office-join-v7')
 let fallback=setTimeout(()=>{$('result').textContent='请把此链接粘贴到原房间的确认框中。'},2000)
 bus.onmessage=e=>{if(e.data?.ok===invite.id){clearTimeout(fallback);$('result').textContent='已通知房主，请回到原来的游戏标签页。';bus.close()}}
 bus.postMessage(location.href)
}else if(invite){
 $('join').textContent='加入同事的房间'
 $('create').before($('join'));$('join').className='gold';$('create').className=''
 $('join').onclick=()=>{nick=$('nick').value.trim()||$('nick').placeholder;connect(invite)}
}
