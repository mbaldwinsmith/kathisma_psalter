# Textual collation · Contemplative Edition

29 December 2026 · Corrections A–D approved and implemented on the review branch

The corrected files cover Psalms 1–151, with 149 superscriptions and 2,468 body records including the closing notice at Psalm 71:20. The [first reference ledger](brenton.tsv) checks the words in reading order. The [second ledger](source-rows.tsv) also checks where each source verse begins and ends, its label and the exact division between heading and opening line. Neither includes footnote text.

Run `python3 scripts/audit_text.py --strict` and `node scripts/check.mjs` from the repository root. The latter tests every legacy address, including both passages formerly labelled 13. See [numbering](numbering.md). The original ledger recorded no shared-title length for Psalm 71 because the inherited opening was missing. Its superscription is checked against the explicit source heading in the audit.

The independent scholar compared every rendered passage with the digital eBible snapshots. This collation does not establish a critical Greek text or verify a particular printed edition.

## Original findings and approved scope

The following findings describe the [pre-correction files](https://github.com/mbaldwinsmith/kathisma_psalter/tree/63a2663f663fd551e1612235fda879f7434666d5/data/psalms/lxx). All four groups were resolved together.

- **Psalm 7** — The local fourth verse says that the earlier deed was evil. The [source, verse 5](https://ebible.org/eng-Brenton/PSA007.htm), says it was good. This changes the sense of the prayer.
- **Psalm 71** — The [source](https://ebible.org/eng-Brenton/PSA071.htm) dedicates the Psalm to Solomon and opens with a petition for justice. Both are missing locally. The closing notice about David’s hymns appears at the top instead, followed by a translator’s footnote.

## Changes

| Proposal | Approved action |
|---|---|
| A · Restore source readings | Collate and align wording, names, pauses, punctuation and headings in **1–8 and 50**. Restore the missing opening of **71** and put the closing notice back at the end. Restore both parts of the superscriptions in **51, 53 and 59**. |
| B · Retain source qualifications | Restore the omitted parenthetical or bracketed wording, including its delimiters, at [44:6](https://ebible.org/eng-Brenton/PSA044.htm), [67:5](https://ebible.org/eng-Brenton/PSA067.htm), [118:60](https://ebible.org/eng-Brenton/PSA118.htm) and [146:8](https://ebible.org/eng-Brenton/PSA146.htm). These references use eBible’s labels. Restore punctuation in **48, 98, 100 and 141**. |
| C · Separate apparatus | Remove accidentally appended cross-references or notes from the prayer text in **21, 35, 39, 40, 52, 71, 96, 103, 109, 111, 115, 116, 117 and 139**. Keep access to the source notes through the edition link. |
| D · Separate the opening lines | Move the opening prayer from the title into the verse sequence in **84 Psalms**, retaining the actual superscription. Restore the ability to bookmark the opening line as a verse. Keep all existing links and saved places resolvable through a migration table. |

For D, [Psalm 22](https://ebible.org/eng-Brenton/PSA022.htm) is an easy test. The shepherd imagery belongs in the prayer itself. For [Psalm 144](https://ebible.org/eng-Brenton/PSA144.htm), check source labels 13, 13a and 14 separately. Both local records labelled 13 must survive. See the [numbering review](numbering.md) before implementing verse labels. The three divisions of Psalm 118 should survive any change.

## Baseline comparison

The baseline is [5b98a3e](https://github.com/mbaldwinsmith/kathisma_psalter/tree/5b98a3eaa20abbdf01a67193510f342fc5b54916). I compared every local Psalm, including the appendix, to the corresponding eBible page, from PSA001.htm through [PSA151.htm](https://ebible.org/eng-Brenton/PSA151.htm). I excluded navigation, footnotes, note markers and verse labels. I joined titles and body in reading order, collapsed whitespace, retained punctuation and compared the resulting strings. The local corpus contains 2,382 verse records and 149 populated titles.

- **117** matched on this reading-order test. **34** differed. A match can still conceal a misplaced opening or a numbering defect.
- I separately compared the source line break after a heading with the local title when the source shares its first label between heading and prayer. **84** titles include the opening prayer. Psalm 71 is counted separately.
- **Four** local sequences have irregular numerical labels. Psalms 51, 53 and 59 start at 2. Psalm 144 repeats 13.
- **108 distinct Psalms** triggered at least one of the checks. The categories overlap. The comparison is to the digital edition only. It cannot certify a printed facsimile or the underlying Greek.

