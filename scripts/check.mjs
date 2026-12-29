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

// Regression snapshot of the existing edition. Counts refer to JSON rows, not source verses.
// Updating the snapshot requires review of import discrepancies and bookmark migration.
const sizes = [0,
  6,12,8,8,12,10,17,9,38,6, 8,5,6,4,10,14,50,14,9,13,
  31,5,9,21,11,13,8,10,12,24, 10,21,22,27,12,39,22,13,17,13,
  11,4,26,17,11,9,14,20,22,19, 9,6,7,23,13,11,11,17,12,8,
  12,11,10,13,19,7,35,36,5,23, 18,27,22,10,12,20,71,12,19,16,
  7,18,12,13,16,6,18,52,16,15, 15,4,22,10,12,11,8,8,4,7,
  28,21,34,44,47,42,13,30,6,9, 9,8,25,8,9,1,28,176,6,7,
  8,3,7,4,5,4,5,7,7,2, 17,2,2,20,25,8,7,23,13,9,
  7,11,14,21,9,10,8,13,8,5, 6
];
const rows = [null];
const cycle = [];
for (let n = 1; n <= 151; n++) {
  const psalm = read('psalms/lxx/' + String(n).padStart(3,'0') + '.json');
  assert.equal(psalm.lxx, n);
  assert.equal(psalm.verses.length, sizes[n], 'Row count for LXX ' + n);
  rows[n] = psalm.verses.map((v, i) => {
    const shifted = [51, 53, 59].includes(n);
    const repeated = n === 144 && i >= 13;
    assert.equal(v.n, i + 1 + Number(shifted) - Number(repeated), 'Label at LXX ' + n + ' row ' + (i+1));
    assert.ok(typeof v.t === 'string' && v.t.trim(), 'Empty LXX ' + n + ' row ' + (i+1));
    const id = n + '/' + (i+1);
    if (n !== 151) cycle.push(id);
    return { id, number: v.n };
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
console.warn('Editorial review pending. LXX 51, 53 and 59 begin at 2. LXX 144 has two local labels of 13. See review/numbering.md.');
