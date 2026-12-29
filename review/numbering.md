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

Run `node scripts/check.mjs` with Node 22.12 or newer. This tests every forward and reverse Psalm mapping, primary labels, every Stasis boundary against the Menaion table, the three parts of LXX 118 (1–72, 73–131, 132–176), the separate appendix and ordered coverage of every stored verse row. The inherited edition has 2,376 rows in the cycle and six in the appendix. Some opening lines are in the title field, so these totals measure stored rows only.

## Decisions before a corrected text is released

1. Restore both parts of the superscriptions of [51](https://ebible.org/eng-Brenton/PSA051.htm), [53](https://ebible.org/eng-Brenton/PSA053.htm) and [59](https://ebible.org/eng-Brenton/PSA059.htm). Each retains only the second part and begins the body at local label 2. The source puts the two header segments at 1 and 2 and begins the body at 3.
2. Restore source verse boundaries wherever opening words were absorbed into a superscription. For example, [116](https://ebible.org/eng-Brenton/PSA116.htm) has two lines of psalmody. The inherited data puts the opening line in the title field and labels the second line 1.
3. Preserve both distinct passages currently labelled 13 in [144](https://ebible.org/eng-Brenton/PSA144.htm). The source numbers these **13a and 14**, with 13 in the preceding row. Correct the whole Psalm together, including its opening line.
4. Prefer source labels as strings after approval. Keep a translation table for old links, bookmarks and progress that accounts for repeated labels and movement of material between fields. Recheck every source row and replace the inherited regression snapshot in the same change.

The current integrity test explicitly preserves the exceptional labels while these proposals await approval. Until then, local verse labels should be treated as reading aids. A Psalm heading in Hebrew numbering does not convert local verse references into Hebrew citations.
