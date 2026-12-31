home()
if(invite){
 $('join').textContent='加入房间 '+invite
 $('create').before($('join'));$('join').className='gold';$('create').className=''
 $('join').onclick=()=>{nick=$('nick').value.trim()||$('nick').placeholder;connect(invite)}
}
