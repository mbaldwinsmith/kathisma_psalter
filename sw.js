const root = new URL('./',self.location.href).href
const prefix = 'kathisma:'+root+':'
const cacheName=prefix+'edition-3'
const paths=['./','index.html','manifest.webmanifest','css/book.css','icons/seal.svg',
 ...['192','512','maskable-512'].map(x=>'icons/icon-'+x+'.png'),
 ...['Regular','Italic','SemiBold'].map(x=>'fonts/EBGaramond-'+x+'.woff2'),
 ...['app','preferences','library','numbering','offline','guide','references','offices'].map(x=>'js/'+x+'.js'),
 'data/structure.json',...Array.from({length:151},(_,i)=>'data/psalms/lxx/'+String(i+1).padStart(3,'0')+'.json')]
const urls=paths.map(path=>new URL(path,root).href)
async function fill(check=false){
 const cache=await caches.open(cacheName)
 const known=new Set(check?(await cache.keys()).map(r=>r.url):[])
 const todo=urls.filter(u=>!known.has(u))
 await Promise.all(Array.from({length:6},async()=>{
   while(todo.length){
     const url=todo.shift()
     const res=await fetch(url,{cache:'reload'})
     if(!res.ok)throw Error(url)
     if(url.endsWith('.json')){
       const data=await res.clone().json()
       if(url.includes('/lxx/')&&!data.verses?.length)throw Error(url)
     }
     await cache.put(url,res)
   }
 }))
}
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
})()))
self.addEventListener('message',e=>{
 if(e.data==='verify')e.waitUntil(fill(true).then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false)))
})
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 url.hash=''
 if(e.request.mode==='navigate')url.search=''
 if(e.request.method!=='GET'||!urls.includes(url.href))return
 e.respondWith(caches.open(cacheName).then(async cache=>{
   const hit=await cache.match(url.href)
   if(hit)return hit
   const response=await fetch(e.request)
   if(response.ok)await cache.put(url.href,response.clone()).catch(()=>{})
   return response
 }))
})
