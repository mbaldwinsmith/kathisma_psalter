import {lxxToMasoretic} from './numbering.js'
export const keys = Array.from({length:151}, (_,i)=>i+1)
export const roman = n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'][n]
export const esc = s=> String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export async function json(path){
 const response=await fetch(path)
 if(!response.ok) throw Error(path)
 return response.json()
}
const pool = new Map()
export function psalm(n){
 if(!keys.includes(n)) throw Error('Unknown Psalm')
 if(!pool.has(n)) pool.set(n,json(`./data/psalms/lxx/${String(n).padStart(3,'0')}.json`).then(p=>{
   const seen=new Set()
   for(const v of p.verses){
     const repeat=seen.has(v.n)
     v.key=String(v.n)+(repeat?'-2':'')
     seen.add(v.n)
     v.label=String(v.n)+(p.verses.filter(x=>x.n===v.n).length>1?(repeat?'·ii':'·i'):'')
   }
   return p
 }).catch(e=>{pool.delete(n);throw e}))
 return pool.get(n)
}
export function numbers(n,mode){
 const m=lxxToMasoretic(n)
 if(!m)return [151,'LXX only · Appendix']
 if(m===String(n))return [n,'LXX & MT']
 return mode==='lxx'?[n,`LXX · MT ${m}`]:[m,`MT · LXX ${n}`]
}
export const normal=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
export function match(p,query,mode){
 const q=normal(query), n=p.lxx, label=numbers(n,mode)
 const ref=q.match(/^(?:(lxx|mt) )?(?:ps(?:alm)? ?)?(\d+)$/)
 if(ref){
   const m=+ref[2], [lo,hi=lo]=(lxxToMasoretic(n)||'').replace(/ .*/,'').split('–').map(Number)
   const yes=n===m && ref[1]!=='mt', alt=m>0&&m>=lo&&m<=hi&&ref[1]!=='lxx'
   if(!yes&&!alt)return
   return {label,rank:(mode==='lxx'?yes:alt)?0:1}
 }
 if(!q || (q==='miserere'&&n===50) || normal(p.title||'').includes(q))return {label,rank:0}
 const v=p.verses.find(v=>normal(v.t).includes(q))
 if(v)return {label,v,rank:0}
}
