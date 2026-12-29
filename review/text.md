# Which text should the Psalter use?

**29 December 2026 · Editorial decisions for Mark · No Scripture changed**

I recommend aligning the existing Brenton-based text with the [eBible Brenton Septuagint](https://ebible.org/eng-Brenton/PSA001.htm). Two findings warrant particular attention before publication.

- **Psalm 7** — The local fourth verse says that the earlier deed was evil. The [source, verse 5](https://ebible.org/eng-Brenton/PSA007.htm), says it was good. This changes the sense of the prayer.
- **Psalm 71** — The [source](https://ebible.org/eng-Brenton/PSA071.htm) dedicates the Psalm to Solomon and opens with a petition for justice. Both are missing locally. The closing notice about David’s hymns appears at the top instead, followed by a translator’s footnote.

## Decisions

| Proposal | What approval would permit |
|---|---|
| A · Restore source readings | Collate and align wording, names, pauses, punctuation and headings in **1–8 and 50**. Restore the missing opening of **71** and put the closing notice back at the end. Restore both parts of the superscriptions in **51, 53 and 59**. |
| B · Retain source qualifications | Restore the omitted parenthetical or bracketed wording, including its delimiters, at [44:6](https://ebible.org/eng-Brenton/PSA044.htm), [67:5](https://ebible.org/eng-Brenton/PSA067.htm), [118:60](https://ebible.org/eng-Brenton/PSA118.htm) and [146:8](https://ebible.org/eng-Brenton/PSA146.htm). These references use eBible’s labels. Restore punctuation in **48, 98, 100 and 141**. |
| C · Separate apparatus | Remove accidentally appended cross-references or notes from the prayer text in **21, 35, 39, 40, 52, 71, 96, 103, 109, 111, 115, 116, 117 and 139**. Keep access to the source notes through the edition link. |
| D · Separate the opening lines | Move the opening prayer from the title into the verse sequence in **84 Psalms**, retaining the actual superscription. Restore the ability to bookmark the opening line as a verse. Keep all existing links and saved places resolvable through a migration table. |

For D, [Psalm 22](https://ebible.org/eng-Brenton/PSA022.htm) is an easy test. The shepherd imagery belongs in the prayer itself. For [Psalm 144](https://ebible.org/eng-Brenton/PSA144.htm), check source labels 13, 13a and 14 separately. Both local records labelled 13 must survive. See the [numbering review](numbering.md) before implementing verse labels. The three divisions of Psalm 118 should survive any change.

## What the comparison established

The baseline is [5b98a3e](https://github.com/mbaldwinsmith/kathisma_psalter/tree/5b98a3eaa20abbdf01a67193510f342fc5b54916). I compared every local Psalm, including the appendix, to the corresponding eBible page, from PSA001.htm through [PSA151.htm](https://ebible.org/eng-Brenton/PSA151.htm). I excluded navigation, footnotes, note markers and verse labels. I joined titles and body in reading order, collapsed whitespace, retained punctuation and compared the resulting strings. The local corpus contains 2,382 verse records and 149 populated titles.

- **117** matched on this reading-order test. **34** differed. A match can still conceal a misplaced opening or a numbering defect.
- I separately compared the source line break after a heading with the local title when the source shares its first label between heading and prayer. **84** titles include the opening prayer. Psalm 71 is counted separately.
- **Four** local sequences have irregular numerical labels. Psalms 51, 53 and 59 start at 2. Psalm 144 repeats 13.
- **108 distinct Psalms** triggered at least one of the checks. The categories overlap. The comparison is to the digital edition only. It cannot certify a printed facsimile or the underlying Greek.

## Repeat the audit

Run `python3 scripts/audit_text.py` for the full lists. Add `--strict` to return failure while discrepancies remain. The [reference ledger](brenton.tsv) stores one SHA-256 digest of normalized UTF-8 source text per Psalm, plus the expected heading length where the source shares its first label. It enables an offline repeat comparison. It cannot detect a subsequent change on eBible. Recheck the cited pages before changing the reference ledger.

The current import script can overwrite a multi-part title and strip legitimate parenthetical material. Before a fresh import, use a separate staging directory, preserve source verse labels including suffixes, distinguish heading, paragraph and colophon, and isolate notes by markup. Check changes verse by verse before migrating any bookmarks. Keep the approved editorial decisions with that revision.
