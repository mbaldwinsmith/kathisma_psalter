const status=document.querySelector('#offline'), retry=document.querySelector('#retry')
function fail(){
 status.textContent='Offline copy incomplete. Connect to prepare all 151 Psalms.'
 retry.hidden=false
}
async function prepare(){
 if(!navigator.serviceWorker){status.textContent='Offline storage unavailable in this browser.';return}
 retry.hidden=true
 status.textContent='Preparing offline reading…'
 try{
   const reg=await navigator.serviceWorker.register('./sw.js')
   if(!reg.active && reg.installing)reg.installing.addEventListener('statechange',e=>{
     if(e.target.state==='redundant'&&!reg.active)fail()
   })
   const ready=await navigator.serviceWorker.ready
   if(ready.active.scriptURL!==new URL('./sw.js',location.href).href)return fail()
   const channel=new MessageChannel()
   const timer=setTimeout(fail,60000)
   channel.port1.onmessage=e=>{
     clearTimeout(timer)
     if(!e.data)return fail()
     status.textContent='Available offline · 151 Psalms'
     retry.hidden=true
   }
   ready.active.postMessage('verify',[channel.port2])
 }catch{fail()}
}
retry.onclick=prepare
prepare()
