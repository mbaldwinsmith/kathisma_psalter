# Psalm numbers and verse references

## Verified correspondences

The [Orthodox Church in America](https://www.oca.org/liturgics/outlines/septuagint-numbering-psalms) and [Festal Menaion, Appendix 1](https://festalmenaion.com/a1-psalter.html) agree on the following boundaries. The mapping concerns Psalm headings. Changing the primary number leaves the same English reading in place.

| Septuagint | Hebrew numbering |
|---|---|
| 1–8 | Same |
| 9 | 9 and 10 together |
| 10–112 | Add one |
| 113 | 114 and 115 together |
| 114 | First part of 116, vv. 1–9 |
| 115 | Second part of 116, vv. 10–19 |
| 116–145 | Add one |
| 146 | First part of 147, vv. 1–11 |
| 147 | Second part of 147, vv. 12–20 |
| 148–150 | Same |
| [151](https://ebible.org/eng-Brenton/PSA151.htm) | Appendix only, no Hebrew Psalter counterpart in this numbering system |

## Reproduce

Run `node scripts/check.mjs` with Node 22.12 or newer. This tests every forward and reverse Psalm mapping, primary labels, every Stasis boundary against the Menaion table, the three parts of LXX 118 (1–72, 73–131, 132–176), the separate appendix and ordered coverage of every stored verse row. There are 2,461 verse records in the cycle and seven in the appendix. Numbered superscriptions are shown separately from these records.

## Passage references

New direct links use `#/brenton/{LXX Psalm}/{verse or title}`. Even with MT headings, verse numbers continue to follow the cited Brenton source. A heading can share its label with an opening line. In four Psalms the superscription spans labels 1 and 2, so the first line of prayer starts at 3.

[Legacy mapping](../js/references.js) converts old `#/psalm/{Psalm}/{row}` addresses, bookmarks, backup files and saved places. The migration is applied once when reading version 1. Current backups use version 2.

| Old address | Brenton address | Reason |
|---|---|---|
| 22/title | 22/1 | Opening had been absorbed into the heading |
| 50/1 | 50/3 | Two-part heading |
| 71/title | 71/20 | Closing notice previously at the top |
| 115/4 | 115/4a | Lettered source label |
| 144/13 | 144/13a | First of two old 13 records |
| 144/13-2 | 144/14 | Second old 13 record |

The regression test checks all 2,531 earlier addresses for unique targets. In the 84 merged headings the old combined bookmark points to the restored opening line. A separate heading bookmark is now available.
