import {roman} from './library.js'
export const patterns=[{"title":"A common weekly pattern","days":[["Sunday",[["Matins",[2,3]]]],["Monday",[["Matins",[4,5]],["Vespers",[6]]]],["Tuesday",[["Matins",[7,8]],["Vespers",[9]]]],["Wednesday",[["Matins",[10,11]],["Vespers",[12]]]],["Thursday",[["Matins",[13,14]],["Vespers",[15]]]],["Friday",[["Matins",[19,20]],["Vespers",[18]]]],["Saturday",[["Matins",[16,17]],["Vespers",[1]]]]]},{"title":"Great Lent · Weeks 1–4 and 6","days":[["Sunday",[["Matins",[2,3]]]],["Monday",[["Matins",[4,5,6]],["Third Hour",[7]],["Sixth Hour",[8]],["Ninth Hour",[9]],["Vespers",[18]]]],["Tuesday",[["Matins",[10,11,12]],["First Hour",[13]],["Third Hour",[14]],["Sixth Hour",[15]],["Ninth Hour",[16]],["Vespers",[18]]]],["Wednesday",[["Matins",[19,20,1]],["First Hour",[2]],["Third Hour",[3]],["Sixth Hour",[4]],["Ninth Hour",[5]],["Vespers",[18]]]],["Thursday",[["Matins",[6,7,8]],["First Hour",[9]],["Third Hour",[10]],["Sixth Hour",[11]],["Ninth Hour",[12]],["Vespers",[18]]]],["Friday",[["Matins",[13,14,15]],["Third Hour",[19]],["Sixth Hour",[20]],["Vespers",[18]]]],["Saturday",[["Matins",[16,17]],["Vespers",[1]]]]]},{"title":"Great Lent · Week 5","days":[["Sunday",[["Matins",[2,3]]]],["Monday",[["Matins",[4,5,6]],["Third Hour",[7]],["Sixth Hour",[8]],["Ninth Hour",[9]],["Vespers",[10]]]],["Tuesday",[["Matins",[11,12,13]],["First Hour",[14]],["Third Hour",[15]],["Sixth Hour",[16]],["Ninth Hour",[18]],["Vespers",[19]]]],["Wednesday",[["Matins",[20,1,2]],["First Hour",[3]],["Third Hour",[4]],["Sixth Hour",[5]],["Ninth Hour",[6]],["Vespers",[7]]]],["Thursday",[["Matins",[8]],["Third Hour",[9]],["Sixth Hour",[10]],["Ninth Hour",[11]],["Vespers",[12]]]],["Friday",[["Matins",[13,14,15]],["Third Hour",[19]],["Sixth Hour",[20]],["Vespers",[18]]]],["Saturday",[["Matins",[16,17]],["Vespers",[1]]]]]}]
export const entries=new Map()
patterns.forEach(({days},p)=>days.forEach(([day,offices],d)=>{
 offices.forEach(([title,readings],i)=>{
   const id=[p,d,i].join('-')
   const steps=readings.flatMap(k=>[0,1,2].map(j=>3*(k-1)+j))
   entries.set(id,{title,day,steps,id,pattern:patterns[p].title})
 })
}))
export function selector(pref){
 const [p,d]=pref.calendar||[0,new Date().getDay()]
 const options=(list,val)=>list.map((text,i)=>`<option value="${i}" ${val===i?'selected':''}>${text}</option>`).join('')
 const [day,offices]=patterns[p].days[d]
 return `<p class="intro">Choose a civil day and a pattern. Your place in each service is kept separately from your personal cycle.</p>
 <label>Pattern<select id="pattern">${options(patterns.map(x=>x.title),p)}</select></label>
 <label>Day<select id="day">${options(patterns[p].days.map(x=>x[0]),d)}</select></label>
 <section aria-live="polite"><h2>${day}</h2>${offices.map(([name,readings],i)=>{
   const id=[p,d,i].join('-'), pos=pref.offices[id]?.step||0
   return `<a class="row" href="#/office/${id}">${name}<span>${readings.length===1?'Kathisma':'Kathismata'} ${readings.map(roman).join(', ')} · ${pos||pref.offices[id]?.place?'Resume at '+roman(readings[Math.floor(pos/3)])+'.'+(pos%3+1):'Begin'}</span></a>`
 }).join('')}</section>
 <p>Saturday Vespers begins the Lord’s Day. Only offices with appointed Kathismata appear here. These tables omit fixed Psalms, Holy Week, Bright Week and exceptions for feasts, vigils and the Annunciation. Follow your local church’s directions.</p>
 <p><a href="https://www.saintjonah.org/rub/kathismata.htm">St Jonah’s full tables ↗</a> · <a href="#/guide">Guide to prayer</a></p>`
}
export function officeActions(office,step){
 const options=office.steps.map((idx,i)=>`<option value="${i}" ${step===i?'selected':''}>Kathisma ${roman(Math.floor(idx/3)+1)} · Stasis ${idx%3+1}</option>`).join('')
 return `<button class="primary" id="office-next">${step===office.steps.length-1?'Finish office reading':'Complete Stasis'}</button>
 <label>Office reading<select id="office-step">${options}</select></label>
 <div class="links"><a href="#/offices">Office tables</a><a href="#/continue">Personal cycle</a></div>`
}
export function response(s,pref){
 const glory='Glory to the Father, and to the Son, and to the Holy Spirit, both now and ever, and unto the ages of ages. Amen.'
 const paragraphs=[glory]
 if(pref.fullResponse){
   paragraphs.push(...Array(3).fill('Alleluia, alleluia, alleluia. Glory to Thee, O God.'))
   if(s.stasis===3)paragraphs.push('O our God and our Hope, glory to Thee!')
   else paragraphs.push('Lord, have mercy. Lord, have mercy. Lord, have mercy.',glory)
 }else if(pref.alleluia)paragraphs.push('Alleluia. Alleluia. Alleluia.')
 return paragraphs.map(line=>`<p>${line}</p>`).join('')
}
