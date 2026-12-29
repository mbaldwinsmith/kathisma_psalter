import {migrateRef} from './references.js'
import {entries} from './offices.js'
const defaults={version:2,fullResponse:false,calendar:null,offices:{},current:{kathisma:1,stasis:1},cycle:1,numbering:'lxx',theme:'auto',fontScale:1,alleluia:true,
 leading:1.56,width:32,showNumbers:true,goal:0,count:0,marks:[],place:null,history:[]}
export const indexOf=({kathisma,stasis})=>(kathisma-1)*3+stasis-1
const range=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
const validRef=s=>typeof s==='string'&&/^(?:[1-9]|[1-9]\d|1[0-4]\d|15[01])\/(?:title|[1-9]\d{0,2}a?)$/.test(s)
export function validate(raw){
 const s={...defaults}
 if(!raw?.current||![1,2].includes(raw.version))throw Error()
 if(raw.version===1){
   raw={...raw,version:2,marks:(raw.marks||[]).map(migrateRef),place:migrateRef(raw.place||null)}
 }
 for(const k of Object.keys(s))if(Object.hasOwn(raw,k))s[k]=raw[k]
 if(!range(s.current.kathisma,1,20)||!range(s.current.stasis,1,3)||
 !range(s.cycle,1,1e7)||!['lxx','masoretic'].includes(s.numbering)||
 !['auto','light','dark'].includes(s.theme)||!Number.isFinite(s.fontScale)||s.fontScale<0.7||s.fontScale>2||
 ![1.35,1.56,1.85].includes(s.leading)||![25,32,39].includes(s.width)||
 !range(s.goal,0,60)||!range(s.count,0,60)||typeof s.alleluia!=='boolean'||typeof s.showNumbers!=='boolean'||
 !Array.isArray(s.marks)||!s.marks.every(validRef)||!Array.isArray(s.history)||
 (s.place!==null&&!validRef(s.place)))throw Error()
 if(typeof s.fullResponse!=='boolean'||!s.offices||Array.isArray(s.offices)||typeof s.offices!=='object')throw Error()
 if(s.calendar!==null&&(!Array.isArray(s.calendar)||s.calendar.length!==2||!range(s.calendar[0],0,2)||!range(s.calendar[1],0,6)))throw Error()
 for(const [id,pos] of Object.entries(s.offices)){
   if(!entries.has(id)||!range(pos.step,0,entries.get(id).steps.length-1)||(pos.place!==null&&!validRef(pos.place)))throw Error()
 }
 s.marks=[...new Set(s.marks)]
 return s
}
const key='psalter:state'
export const pref={...defaults}
const warn=document.querySelector('#warning')
let corrupted=false
try{
 const raw=localStorage.getItem(key)
 if(raw!==null)Object.assign(pref,validate(JSON.parse(raw)))
}catch{
 corrupted=true
 warn.textContent='Saved data unavailable. Reading in memory only. Restore a backup or reset in Settings.'
}
export function save(patch={},replace=false){
 Object.assign(pref,patch)
 if(corrupted&&!replace)return
 try{
   localStorage.setItem(key,JSON.stringify(pref))
   corrupted=false
   warn.textContent=''
 }catch{warn.textContent='Storage unavailable. Changes last for this session only. Export a backup in Settings.'}
}
export function appearance(){
 const root=document.documentElement
 root.dataset.theme=pref.theme
 root.style.setProperty('--scale',pref.fontScale)
 root.style.setProperty('--leading',pref.leading)
 root.style.setProperty('--width',pref.width+'em')
 root.classList.toggle('unnumbered',!pref.showNumbers)
}
