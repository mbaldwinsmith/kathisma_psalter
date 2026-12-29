// Run with Node 22.12+ from any directory. No dependencies or network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lxxToMasoretic, masoreticToLxx, psalmLabel } from '../js/numbering.js';

const read = path => JSON.parse(readFileSync(new URL('../data/' + path, import.meta.url)));
const { staseis, appendix } = read('structure.json');
const range = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => start + i);

// Independent correspondence from the Orthodox Church in America. See review/numbering.md.
const mt = [null, ...range(1, 8), '9–10', ...range(11, 113), '114–115',
  '116 (first part)', '116 (second part)', ...range(117, 146),
  '147 (first part)', '147 (second part)', 148, 149, 150, null];
const greek = [null, ...range(1, 9), 9, ...range(10, 113), 113,
  '114–115', ...range(116, 145), '146–147', 148, 149, 150, null];
for (let n = 1; n <= 151; n++) {
  const hebrew = n === 151 ? null : String(mt[n]);
  assert.equal(lxxToMasoretic(n), hebrew, 'LXX ' + n);
  assert.equal(masoreticToLxx(n), n === 151 ? null : String(greek[n]), 'MT ' + n);
  assert.equal(psalmLabel(n, 'lxx').primary, String(n));
  if (hebrew) assert.equal(psalmLabel(n, 'masoretic').primary, hebrew);
}
console.log('Psalm mappings pass in both directions, including joins, splits and the appendix.');

// Expected source verses, excluding numbered superscriptions.
const sizes = [0, 6, 12, 8, 8, 12, 10, 17, 9, 38, 7, 8, 5, 7, 5, 11, 15, 50, 14, 9, 13, 31, 6, 10, 22, 12, 14, 9, 11, 12, 24, 11, 22, 22, 28, 12, 40, 22, 13, 17, 13, 11, 5, 26, 17, 11, 9, 14, 20, 23, 19, 9, 6, 7, 23, 13, 11, 11, 17, 12, 8, 12, 11, 10, 13, 20, 7, 35, 36, 5, 24, 20, 28, 23, 10, 12, 20, 72, 13, 19, 16, 8, 18, 12, 13, 17, 7, 18, 52, 17, 16, 15, 5, 23, 11, 13, 12, 9, 9, 5, 8, 28, 22, 35, 45, 48, 43, 13, 31, 7, 10, 10, 9, 26, 9, 10, 2, 29, 176, 7, 8, 9, 4, 8, 5, 6, 5, 6, 8, 8, 3, 18, 3, 3, 21, 26, 9, 8, 24, 13, 10, 7, 12, 15, 22, 10, 11, 9, 14, 9, 6, 7];
const rows = [null];
const cycle = [];
for (let n = 1; n <= 151; n++) {
  const psalm = read('psalms/lxx/' + String(n).padStart(3,'0') + '.json');
  assert.equal(psalm.lxx, n);
  assert.equal(psalm.verses.length, sizes[n], 'Row count for LXX ' + n);
  rows[n] = psalm.verses.map((v, i) => {
    const first = [1,2].includes(n)||psalm.titleLabels.length===0 ? 1 :
        [50,51,53,59].includes(n)?3 : psalm.verses[0].n==='1'?1:2;
    const wanted=n===115&&i===4?'4a':n===144&&i===13?'13a':String(first+i-Number(n===144&&i>13));
    assert.equal(v.n, wanted, 'Label at LXX ' + n + ' row ' + (i+1));
    assert.ok(typeof v.t === 'string' && v.t.trim(), 'Empty LXX ' + n + ' row ' + (i+1));
    const id = n + '/' + (i+1);
    if (n !== 151) cycle.push(id);
    return { id, number: parseInt(v.n,10) };
  });
}

// Last Psalm of each Stasis from Festal Menaion, Appendix 1(b).
const ends = [
  3,6,8, 10,13,16, 17,20,23, 26,29,31, 33,35,36,
  39,42,45, 48,50,54, 57,60,63, 66,67,69, 71,73,76,
  77,80,84, 87,88,90, 93,96,100, 102,103,104, 105,106,108,
  111,114,117, 118,118,118, 123,128,133, 136,139,142, 144,147,150
];
assert.equal(staseis.length, 60);
assert.deepEqual(appendix.map(p => p.lxx), [151]);
const visited = [];
for (const [i, s] of staseis.entries()) {
  assert.deepEqual([s.index, s.kathisma, s.stasis, s.glory], [i + 1, Math.floor(i/3) + 1, i%3 + 1, true]);
  if (s.kathisma === 17) {
    const [fromVerse, toVerse] = [[1,72],[73,131],[132,176]][i%3];
    assert.deepEqual(s.psalms, [{lxx:118, fromVerse, toVerse}]);
  } else {
    assert.deepEqual(s.psalms, range((ends[i-1] || 0)+1, ends[i]).map(lxx => ({lxx})));
  }
  for (const {lxx, fromVerse = 1, toVerse = Infinity} of s.psalms) {
    for (const {id, number} of rows[lxx]) {
      if (number >= fromVerse && number <= toVerse) visited.push(id);
    }
  }
}
assert.deepEqual(visited, cycle);
console.log('20 Kathismata, 60 Staseis, ' + visited.length + ' distinct stored rows in order, plus ' + rows[151].length + ' appendix rows.');

import {migrateRef} from '../js/references.js';
import {patterns, response} from '../js/offices.js';
const oldRefs = new Set();
for(let n=1;n<=151;n++){
  const p=read('psalms/lxx/'+String(n).padStart(3,'0')+'.json');
  const source=new Set(p.verses.map(v=>v.n));
  if(p.title)source.add('title');
  // The legacy first row often lived in the heading. Psalm 71 lacked verse 1.
  const formerlyShared=p.title && p.verses[0].n==='1' && n!==118;
  const oldCount=p.verses.length-Number(formerlyShared)-Number(n===71);
  const oldKeys=range(1,oldCount).map(i=>n===144&&i===14?'13-2':
    String(i+Number([51,53,59].includes(n))-Number(n===144&&i>14)));
  if(p.title)oldKeys.unshift('title');
  for(const key of oldKeys){
    const ref=migrateRef(n+'/'+key);
    assert.ok(source.has(ref.split('/')[1]),ref);
    assert.ok(!oldRefs.has(ref),ref);
    oldRefs.add(ref);
  }
}
assert.equal(oldRefs.size,2531);
for(const [old,corrected] of Object.entries({'71/title':'71/20','22/title':'22/1','50/1':'50/3','115/4':'115/4a','144/13':'144/13a','144/13-2':'144/14'})){
  assert.equal(migrateRef(old),corrected);
}
assert.deepEqual(patterns.map(p=>p.days.flatMap(([,offices])=>offices.flatMap(([,ids])=>ids)).length),[20,42,39]);
for(const stasis of [1,2,3]){
  const full=response({stasis},{fullResponse:true});
  assert.equal(full.match(/Alleluia,/g).length,3);
  assert.equal(full.includes('our Hope'),stasis===3);
  assert.equal(full.includes('Lord, have mercy'),stasis!==3);
}
console.log('2,531 legacy addresses resolve uniquely. Office counts and response endings passed.');
