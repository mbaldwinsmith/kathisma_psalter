import {migrateRef} from './references.js'
import {selector,entries,officeActions,response} from './offices.js'
import {esc,keys,psalm,match,json,roman,numbers} from './library.js'
import {pref,save,indexOf,appearance,validate} from './preferences.js'
import {guide} from './guide.js'
import './offline.js'

const $=s=>document.querySelector(s)
const main=$('main'), dialog=$('dialog')
const current=()=>indexOf(pref.current)
const label=n=>numbers(n,pref.numbering)
const name=s=>`Kathisma ${roman(s.kathisma)} · Stasis ${s.stasis}`
const route=s=>`#/read/${s.kathisma}/${s.stasis}`
const present=()=>staseis[current()]
const link=(path,title,cls='')=>`<a class="${cls}" href="#/${path}">${title}</a>`
const flourish='<div class="flourish" aria-hidden="true">✦</div>'
const seal='<img class="seal" src="./icons/seal.svg" alt="">'
const hero=(tag,h)=>`<p class="kicker">${tag}</p><h1>${h}</h1>${flourish}`
const refName=(n,v)=>`Psalm ${label(n)[0]} · ${label(n)[1]} · ${v==='title'?'Heading':'v. '+v}`
const source=n=>'https://ebible.org/eng-Brenton/PSA'+String(n).padStart(3,'0')+'.htm'
let staseis, active, office, version=0, quiet=false, wake, toastTimer, lastSearch='', hintShown=false, scrollTimer
history.scrollRestoration='manual'
appearance()
function toast(s){
 clearTimeout(toastTimer)
 $('#notice').textContent=s
 toastTimer=setTimeout(()=>$('#notice').textContent='',3200)
}
function modal(title,html){
 dialog.innerHTML=`<h2 id="dialogTitle">${title}</h2>${html}<button id="close">Close</button>`
 $('#close').onclick=()=>dialog.close()
 dialog.showModal()
}
function nav(reader){
 $('nav').innerHTML=reader?
 `${link('','Home')}<button id="quiet">Quiet</button><button id="tools">Reading tools</button>`:
 [['','Home'],['plan','Kathismata'],['psalms','Psalms'],['marks','Bookmarks'],['settings','Settings']].map(([path,text])=>link(path,text)).join('')
 for(const a of document.querySelectorAll('nav a'))if(a.hash===(location.hash||'#/'))a.setAttribute('aria-current','page')
}
function home(){
 const s=present()
 const intro=`${seal}<p class="kicker">The Contemplative Edition</p><h1>Kathisma Psalter</h1>${flourish}`
 const place=pref.place?.split('/')
 return `<section class="home">${intro}
 <a class="card" href="#/continue">
 <span class="kicker">${pref.place||current()||pref.history.length?'Continue reading':'Begin reading'}</span>
 <strong>${name(s)}</strong><span>${place?refName(+place[0],place[1]):range(s)}</span>
 <span class="arrow" aria-hidden="true">→</span></a>
 <p class="hint">${pace()}</p>
 <div class="links">${link('psalms','Find a Psalm')}${link('offices','Office tables')}${link('guide','A guide to prayer')}</div>
 <p class="hint">${link('psalm/151','Psalm 151 · Appendix')}</p></section>`
}
function pace(){
 const n=pref.goal
 return `Cycle ${pref.cycle} · ${n?pref.count>=n?'Your reading is complete for today':pref.count+' of '+n+(n===1?' Stasis today':' Staseis today'):'At your own pace'}`
}
function range(s){
 const a=s.psalms[0], b=s.psalms.at(-1)
 return `Psalm${a===b?'':'s'} ${a===b?label(a.lxx)[0]:String(label(a.lxx)[0]).split('–')[0]}${a===b?'':'–'+String(label(b.lxx)[0]).split('–').at(-1)}${a.fromVerse?' · vv. '+a.fromVerse+'–'+a.toVerse:''} · ${pref.numbering==='lxx'?'LXX':'MT'}`
}
function plan(){
 return hero('Twenty sections · Three Staseis each','Kathismata')+
 `<p class="intro">Open a Stasis to browse, or ${link('continue','resume your place')}. Only completing your current Stasis moves your place.</p>`+
 staseis.filter(s=>s.stasis===1).map(s=>`<details ${s.kathisma===pref.current.kathisma?'open':''}><summary>Kathisma ${roman(s.kathisma)}${s.kathisma===pref.current.kathisma?' · Your place':''}</summary>${staseis.slice(s.index-1,s.index+2).map(x=>`<a class="row" href="${route(x)}">Stasis ${x.stasis}${x.index===current()+1?' · Current':''}<small>${range(x)}</small></a>`).join('')}</details>`).join('')+
 link('psalm/151','Appendix · Psalm 151','row')
}
async function search(){
 const input=$('#query'), results=$('#results'), count=$('#count')
 input.value=lastSearch
 let list=[]
 function draw(){
   lastSearch=input.value
   const hits=list.map(p=>({p,...match(p,lastSearch,pref.numbering)})).filter(x=>x.label).sort((a,b)=>a.rank-b.rank||a.p.lxx-b.p.lxx)
   count.textContent=hits.length?hits.length+' '+(hits.length===1?'Psalm':'Psalms')+' found':'No matches. Try a shorter phrase or a Psalm number.'
   results.innerHTML=hits.map(({p,label:[primary,other],v})=>{
     const opening=p.verses[0].t
     const sample=v?.t||p.title||opening
     const more=!v&&p.title&&/\d|miserere/i.test(lastSearch)?'<span>'+esc(opening)+'</span>':''
     return link((v?'brenton/':'psalm/')+p.lxx+(v?'/'+v.key:''),`Psalm ${primary} <small>${other}</small><span>${esc(sample.slice(0,135))}${sample.length>135?'…':''}</span>${more}`,'row')
   }).join('')
 }
 const queue=keys.slice()
 await Promise.all(Array.from({length:6},async()=>{while(queue.length&&input.isConnected)list.push(await psalm(queue.shift()))}))
 if(!input.isConnected)return
 input.oninput=draw
 draw()
}
async function bookmarks(){
 const rows=await Promise.all(pref.marks.map(async ref=>{
   const [n,k]=ref.split('/'),p=await psalm(+n)
   const line=k==='title'?p.title:p.verses.find(v=>v.key===k)?.t
   return `<div class="saved">${link('brenton/'+ref,refName(+n,k)+'<span>'+esc(line||'Open Psalm')+'</span>','row')}<button data-remove="${ref}" aria-label="Remove bookmark for ${refName(+n,k)}">Remove</button></div>`
 }))
 return hero('Your saved passages','Bookmarks')+(rows.join('')||`<p class="intro">Tap a verse or its italic heading, then choose “Bookmark”. Return here to read it again.</p>${link('psalms','Find a Psalm','primary')}`)
}
function line(n,k,t,num,titleLabel){
 const ref=n+'/'+k
 return `<button aria-haspopup="dialog" aria-describedby="verse-help" class="passage ${num?'verse':'superscription'}" id="p${n}-${k}" data-ref="${ref}" aria-pressed="${pref.marks.includes(ref)}">${num?`<span class="num">${num}</span>`:`<span class="title-label">Superscription · ${titleLabel}</span>`}<span class="words">${esc(t)}</span></button>`
}
async function block({lxx:n,fromVerse:a,toVerse:b},heading){
 const p=await psalm(n),[primary,alt]=label(n)
 const vv=p.verses.filter(v=>!a||v.n>=a&&v.n<=b)
 return `<section class="psalm">
 <${heading}>Psalm ${primary}</${heading}>
 <p class="kicker">${alt}${a?' · vv. '+a+'–'+b:''}</p>
 ${a>1?'<p class="rubric">Continued from the previous Stasis</p>':''}
 ${p.title&&!(a>1)?line(n,'title',p.title,null,p.titleLabels.join('–')):''}
 <div class="lines ${a>1?'':'opening'}">${vv.map(v=>line(n,v.key,v.t,v.label)).join('')}</div>
 ${b&&b<176?`<p class="rubric">Psalm ${primary} continues in the next Stasis</p>`:''}
 </section>`
}
async function reader(s,n,office){
 const standalone=!s, here=!office&&s&&s.index===current()+1
 const heading=standalone?(n===151?'Appendix':'Independent reading'):name(s)
 const parts=await Promise.all((s?.psalms||[{lxx:n}]).map(x=>block(x,s?'h2':'h1')))
 const next=s?staseis[s.index%60]:null,prev=s?staseis[(s.index+58)%60]:null
 return `<button class="skip" id="actions">Skip to reading actions</button><article><span hidden id="verse-help">Open bookmark and copy link options</span><div class="chapter">
 ${s?`<h1>${heading}</h1>`:`<p class="kicker">${heading}</p>`}
 ${flourish}
 ${office?`<p class="hint">${link('offices',office.pattern+' · '+office.day+' · '+office.title)} · Separate from your cycle</p>`:s&&!here?'<p class="hint">Browsing · '+link('continue','Return to your place')+'</p>':''}
 </div>${parts.join(flourish)}
 ${s?.glory?`<div class="glory">${flourish}${response(s,pref)}</div>`:''}
 ${n===151?'<p class="intro">Psalm 151 belongs to the Septuagint appendix, outside the sixty Staseis.</p>':''}
 </article><section class="end" tabindex="-1" aria-label="Reading actions">
 ${office?officeActions(office,pref.offices[office.id]?.step||0):` ${here?`<button class="primary" id="complete">Complete Stasis${s.index===60?' & finish cycle':''}</button><p class="hint">Next · ${name(next)}</p>`:link('continue','Return to your place','primary')}
 <div class="links">${s?`<a href="${route(prev)}">Previous Stasis</a><a href="${route(next)}">Next Stasis</a>`:((n>1?link('psalm/'+(n-1),'Previous Psalm'):'')+(n<151?link('psalm/'+(n+1),'Next Psalm'):''))}</div>
 ${s&&!here?'<button id="move">Set my place here</button>':''}
`}
 <details class="sources"><summary>Brenton sources</summary>${(s?.psalms||[{lxx:n}]).map(x=>`<a class="row" href="${source(x.lxx)}">Psalm ${label(x.lxx)[0]} · ${label(x.lxx)[1]} ↗</a>`).join('')}</details>
 <p class="hint">Verse labels follow Brenton. ${link('guide','About the text')}</p></section>`
}
function controls(){
 const select=(key,title,opts)=>`<label>${title}<select data-pref="${key}">${opts.map(([v,t])=>`<option value="${v}" ${pref[key]===v?'selected':''}>${t}</option>`).join('')}</select></label>`
 const check=(key,t)=>`<label>${t}<input data-pref="${key}" type="checkbox" ${pref[key]?'checked':''}></label>`
 return select('theme','Theme',[['auto','System'],['light','Parchment'],['dark','Midnight']])+
 select('numbering','Psalm numbering',[['lxx','Septuagint (LXX)'],['masoretic','Masoretic (MT)']])+
 `<label>Type size <output>${Math.round(pref.fontScale*100)}%</output><input data-pref="fontScale" type="range" min="0.8" max="2" step=".05" value="${pref.fontScale}"></label>`+
 select('leading','Line spacing',[[1.35,'Close'],[1.56,'Regular'],[1.85,'Open']])+
 select('width','Column width',[[25,'Narrow'],[32,'Regular'],[39,'Wide']])+
 check('showNumbers','Verse numbers')+check('fullResponse','Fuller home responses')+
 `<div id="short-option" ${pref.fullResponse?'hidden':''}>${check('alleluia','Alleluia in short form')}</div>`
}
function settings(){
 return hero('Personal preferences','Settings')+controls()+`<h2>Rule of prayer</h2>
 <p>${link('offices','Weekly and Lenten office tables')}</p>
 <label>Daily pace<select id="pace">
 ${[[0,'Continuous'],[1,'One Stasis · 60 days'],[3,'Three Staseis · 20 days'],[-1,'Custom']].map(([n,t])=>`<option value="${n}" ${(n<0?![0,1,3].includes(pref.goal):pref.goal===n)?'selected':''}>${t}</option>`).join('')}</select></label>
 <label id="custom" ${[0,1,3].includes(pref.goal)?'hidden':''}>Staseis per day<input type="number" min="1" max="60" value="${pref.goal||2}"></label>
 <p>Three Staseis make a Kathisma. Your day begins at local midnight. Read at your own pace, with no catch-up after time away.</p>
 <h2>Your data</h2><p>Your reading place, bookmarks and preferences stay in this browser. Keep a backup if you change devices.</p>
 <button id="export">Export backup</button> <button id="import">Restore backup</button><input type="file" accept=".json" hidden id="file">
 <p><button id="reset">Reset reading plan</button></p>${link('guide','A guide to prayer and the text','row')}`
}
async function restore(file){
 if(!file)return
 try{
   if(file.size>2e6)throw Error()
   const backup=JSON.parse(await file.text())
   if(backup.version!==1&&!Object.keys(pref).every(key=>Object.hasOwn(backup,key)))throw Error()
   const data=validate(backup)
   for(const ref of [...data.marks,data.place,...Object.values(data.offices).map(pos=>pos.place)].filter(Boolean)){
     const [n,k]=ref.split('/'),p=await psalm(+n)
     if(!(k==='title'?p.title:p.verses.some(v=>v.key===k)))throw Error()
   }
   function checkPosition(index,ref){
     if(!ref)return
     const [n,k]=ref.split('/')
     if(!staseis[index].psalms.some(x=>x.lxx===+n&&(!x.fromVerse||
        (k==='title'?x.fromVerse===1:+k>=x.fromVerse&&+k<=x.toVerse))))throw Error()
   }
   checkPosition(indexOf(data.current),data.place)
   for(const [id,pos] of Object.entries(data.offices)){
     checkPosition(entries.get(id).steps[pos.step],pos.place)
   }
   if(confirm('Replace your place, bookmarks and settings with this backup?')){
     save(data,true);appearance();render();toast('Backup restored')
   }
 }catch{toast('Cannot restore this file. Check the backup and connection.')}
}
function bindSettings(){
 $('#pace').onchange=e=>{
   const n=+e.target.value
   $('#custom').hidden=n!==-1
   save({goal:n===-1?+$('#custom input').value:n})
 }
 $('#custom input').onchange=e=>{
   if(e.target.value&&e.target.validity.valid)save({goal:+e.target.value})
   else e.target.value=pref.goal
 }
 $('#export').onclick=()=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(pref)],{type:'application/json'}))
   a.download='kathisma-backup.json';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 $('#import').onclick=()=>$('#file').click()
 $('#file').onchange=e=>{restore(e.target.files[0]);e.target.value=''}
 $('#reset').onclick=()=>{
   if(confirm('Return to Kathisma I, cycle 1? Your bookmarks and preferences will remain.')){
     save({current:{kathisma:1,stasis:1},cycle:1,count:0,history:[],place:null},true)
     location.hash='#/'
   }
 }
}
document.addEventListener('input',e=>{
 const el=e.target,key=el.dataset.pref
 if(!key)return
 const value=el.type==='checkbox'?el.checked:typeof pref[key]==='number'?+el.value:el.value
 save({[key]:value});appearance()
 if(key==='fullResponse')$('#short-option').hidden=value
 if(key==='fontScale')$('output').textContent=Math.round(value*100)+'%'
})
function mark(el){
 const ref=el.dataset.ref,[n,k]=ref.split('/'),marked=pref.marks.includes(ref)
 modal(refName(+n,k),`<button id="mark">${marked?'Remove bookmark':'Bookmark'}</button><button id="copy">Copy link</button>`)
 $('#mark').onclick=()=>{
   save({marks:marked?pref.marks.filter(x=>x!==ref):[ref,...pref.marks]})
   el.setAttribute('aria-pressed',String(!marked))
   dialog.close();toast(marked?'Bookmark removed':'Bookmark saved')
 }
 $('#copy').onclick=async()=>{
   const url=new URL('#/brenton/'+ref,location.href).href
   try{await navigator.clipboard.writeText(url);dialog.close();toast('Link copied')}
   catch{prompt('Copy this passage link',url)}
 }
}
async function toggleWake(on){
 if(wake){await wake.release();wake=null}
 if(on)try{
   wake=await navigator.wakeLock.request('screen')
   wake.onrelease=()=>{wake=null}
 }catch{toast('Screen wake lock unavailable')}
}
function tools(){
 const id=visible()?.id
 const before=JSON.stringify(pref)
 modal('Reading tools',controls()+
 `<p>Tap any verse or italic heading to bookmark it or copy a link. Verse labels follow Brenton.</p>
 ${'wakeLock' in navigator?`<button id="wake">${wake?'Allow screen sleep':'Keep screen awake'}</button>`:''}
 ${document.fullscreenEnabled?`<button id="full">${document.fullscreenElement?'Exit fullscreen':'Fullscreen'}</button>`:''}
 <div class="links">${link('psalms','Find a Psalm')}${link('settings','All settings')}${link('guide','About the text')}</div>`)
 if($('#wake'))$('#wake').onclick=()=>{toggleWake(!wake);dialog.close()}
 if($('#full'))$('#full').onclick=async()=>{
   dialog.close()
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Fullscreen unavailable')}
 }
 const hash=location.hash
 dialog.addEventListener('close',()=>{
   if(location.hash===hash&&before!==JSON.stringify(pref))render(id)
 },{once:true})
}
function setQuiet(on){
 quiet=on
 document.body.classList.toggle('quiet',on)
 if(on){
   main.focus({preventScroll:true})
   if(!hintShown){hintShown=true;toast('Tap or press Escape to return')}
 }else {toast('');$('#quiet')?.focus({preventScroll:true})}
}
document.addEventListener('keydown',e=>{if(quiet&&e.key==='Escape')setQuiet(false)})
document.addEventListener('click',e=>{
 if(quiet){e.preventDefault();setQuiet(false);return}
 const el=e.target.closest('[data-ref]')
 if(el)mark(el)
 const ref=e.target.dataset.remove
 if(ref&&confirm('Remove this bookmark?')){
   save({marks:pref.marks.filter(x=>x!==ref)})
   render()
 }
})
function visible(){
 const top=$('header').getBoundingClientRect().bottom
 const rows=[...document.querySelectorAll('.passage')]
 return rows.find(x=>x.getBoundingClientRect().bottom>Math.max(top,0)+16)||rows.at(-1)
}
function saveOffice(step,place=null){
 save({offices:{...pref.offices,[office.id]:{step,place}}})
}
function remember(){
 if(!active||(!office&&active!==present())||dialog.open)return
 const el=visible()
 const ref=scrollY<5?null:el?.dataset.ref
 if(office){
   const pos=pref.offices[office.id]
   if(ref!==undefined&&ref!==pos?.place)saveOffice(pos?.step||0,ref)
   return
 }
 if(ref!==undefined&&pref.place!==ref)save({place:ref})
}
addEventListener('scroll',()=>{
 clearTimeout(scrollTimer)
 if(active)scrollTimer=setTimeout(remember,100)
})
addEventListener('pagehide',remember)
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()})
function today(){return new Date().toDateString()}
function countToday(){return pref.history.filter(e=>typeof e?.atISO==='string'&&new Date(e.atISO).toDateString()===today()).length}
function bindReader(s){
 $('#actions').onclick=()=>{
   if(quiet)setQuiet(false)
   $('.end').focus()
   $('.end').scrollIntoView({block:'center'})
 }
 $('#quiet').onclick=e=>{e.stopPropagation();setQuiet(true)}
 $('#tools').onclick=tools
 if(office){
   $('#office-step').onchange=e=>{saveOffice(+e.target.value);render()}
   $('#office-next').onclick=()=>{
     const next=(pref.offices[office.id]?.step||0)+1
     active=null
     if(next>=office.steps.length){
       saveOffice(0)
       location.hash='#/offices'
       toast('Office reading complete')
     }else{saveOffice(next);render()}
   }
 }
 if($('#move'))$('#move').onclick=()=>{
   if(confirm('Replace your saved reading place with the beginning of this Stasis?')){
     active=null;save({current:{kathisma:s.kathisma,stasis:s.stasis},place:null});render()
   }
 }
 if($('#complete'))$('#complete').onclick=e=>{
   if(s!==present())return
   e.target.disabled=true
   active=null
   const {kathisma,stasis}=staseis[s.index%60]
   const history=[{kathisma:s.kathisma,stasis:s.stasis,atISO:new Date().toISOString()},...pref.history].slice(0,100)
   save({current:{kathisma,stasis},history,place:null,cycle:pref.cycle+Number(s.index===60),count:Math.min(60,countToday()+1)})
   if(s.index===60||pref.count===pref.goal){
     location.hash=s.index===60?'#/cycle':'#/pause'
   }else location.hash=route(present())
 }
}
function goTo(id){
 const el=document.getElementById(id)
 if(!el){toast('Passage unavailable. Showing the beginning.');return}
 scrollBy(0,el.getBoundingClientRect().top-Math.max(0,$('header').getBoundingClientRect().bottom)-4)
 el.focus({preventScroll:true})
 el.classList.add('target')
}
async function render(anchor){
 const ticket=++version
 clearTimeout(scrollTimer)
 active=null
 if(dialog.open)dialog.close()
 if(quiet)setQuiet(false)
 try{
   staseis??=(await json('./data/structure.json')).staseis
   if(ticket!==version)return
   pref.count=Math.min(60,countToday())
   const path=location.hash.slice(2),[page,a,b]=path.split('/')
   if(page==='continue'){
     history.replaceState(null,'',route(present()))
     return render()
   }
   if(page==='psalm151'){history.replaceState(null,'','#/psalm/151');return render()}
   if(page==='psalm'&&b&&keys.includes(+a)&&/^(title|[1-9]\d{0,2}(?:-2)?)$/.test(b)){
     history.replaceState(null,'','#/brenton/'+migrateRef(a+'/'+b))
     return render()
   }
   const entry=page==='office'?entries.get(a):null
   const s=entry?staseis[entry.steps[pref.offices[a]?.step||0]]:page==='read'?staseis.find(x=>x.kathisma===+a&&x.stasis===+b):null
   const n=['psalm','brenton'].includes(page)&&keys.includes(+a)?+a:null
   let html
   if(s||n)html=await reader(s,n,entry)
   else if(page==='offices')html=hero('Weekly and Lenten readings','Office tables')+selector(pref)
   else if(!page)html=home()
   else if(page==='settings')html=settings()
   else if(page==='guide')html=guide
   else if(page==='plan')html=plan()
   else if(page==='marks')html=await bookmarks()
   else if(page==='psalms')html=hero('Search the Psalter','Psalms')+
    `<label for="query">Number, title or phrase</label><input type="search" id="query" placeholder="50, MT 51, or have mercy">
    <p class="hint">A number searches both systems. Add LXX or MT to choose one. ${link('guide','Why two numbers?')}</p><p id="count" role="status">Opening index…</p><div id="results"></div>`
   else if(['cycle','pause'].includes(page))html=`<section class="home">${seal}${hero(page==='cycle'?'A new cycle awaits':'Your place is saved',page==='cycle'?'Psalter complete':'A moment of rest')}${link('continue','Continue reading','primary')}${link('','Return home','row')}</section>`
   else html=hero('Unknown page','Reading unavailable')+link('','Return home','primary')
   if(ticket!==version)return
   if(!s&&!n&&wake)toggleWake(false)
   office=entry
   nav(s||n)
   main.className=s||n?'reader':''
   main.innerHTML=html
   document.title=$('h1').textContent+(page?' · Kathisma Psalter':'')
   scrollTo(0,0)
   main.focus({preventScroll:true})
   if(page==='settings')bindSettings()
   if(page==='offices'){
     const update=e=>{
       save({calendar:[+$('#pattern').value,+$('#day').value]})
       render().then(()=>$('#'+e.target.id)?.focus({preventScroll:true}))
     }
     $('#pattern').onchange=$('#day').onchange=update
   }
   if(page==='psalms')await search()
   if(s||n){
     bindReader(s)
     await document.fonts.ready
     if(ticket!==version)return
     const ref=entry?pref.offices[a]?.place:s===present()?pref.place:null
     const id=anchor||(n&&b?'p'+n+'-'+b:ref?'p'+ref.replace('/','-'):null)
     if(id)goTo(id)
     active=s
   }
 }catch(err){
   if(ticket!==version)return
   console.error(err)
   nav(false)
   main.innerHTML=hero('Connection interrupted','Unable to open reading')+'<p>Reconnect and try again. Your saved place has not moved.</p><button id="reload">Try again</button>'
   $('#reload').onclick=()=>render()
 }
}
$('.skip').onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()}
addEventListener('hashchange',()=>{remember();render()})
render()
