<div align="center">
<img src="icons/seal.svg" width="112" alt="">

# Kathisma Psalter

*The Contemplative Edition*

Twenty Kathismata · Sixty Staseis · One Psalter

![Offline reader](https://img.shields.io/badge/PWA-offline-842c25)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-906421)
![Licence](https://img.shields.io/badge/code-MIT-38251e)
</div>

A quiet English Psalter for private prayer. Begin with a single Stasis. Return to the verse where you paused, or put the controls away and read by the light of the page.

**Review branch · Contemplative Edition**  
All 151 Psalms have been checked against the digital Brenton text. The reading cycle covers 150 Psalms. Psalm 151 stands apart as an appendix.

[Independent reviews and screenshots](review/assessment.md) · [Textual collation](review/text.md) · [Office tables and prayers](review/liturgy.md) · [Numbering and bookmarks](review/numbering.md)

<p align="center">
<img src="review/home-412.png" width="31%" alt="Parchment home screen">
<img src="review/reader-412.png" width="31%" alt="Psalm 1 in the reader">
<img src="review/search-412.png" width="31%" alt="Phrase search across the Psalter">
</p>

## Reading and returning

- **Continue** reopens your current Stasis. Complete it to advance. Browsing another reading leaves your place intact unless you explicitly move it.
- **Quiet** hides the controls. Tap the page or press Escape to return. Reading tools offer type size, line spacing, column width, numbering and colour. Fullscreen and screen wake lock appear on supported devices.
- **Psalms** searches the entire text. Try `Miserere`, `have mercy`, `LXX 50` or `MT 51`. The primary Psalm number is a preference. Verse links retain the local labels described in the guide.
- **Bookmarks** are private to the browser. Tap an italic heading or verse to save it or copy its link. The two local 13s in Psalm 144 have distinct addresses.
- **Settings** offers continuous reading, daily rhythms of one or three Staseis and a custom count. You can export or restore a JSON backup. Keep a copy before clearing site data.
- **Office tables** offer a weekly pattern and two Great Lent patterns, including the fifth week. Choose a civil day and service. Each office remembers its own place, independently of your cycle.
- **Fuller home responses** can be enabled in Settings. The short form remains the default. The guide links to opening and closing prayers.
- **Psalm 151** is available separately in the appendix. It never moves the cycle forward.

## Reading offline

Visit on HTTPS or localhost. Wait for **Available offline · 151 Psalms** before disconnecting. Installation uses a versioned cache for the reader, local typefaces, structure and all 151 Psalm files. External reference links need a connection. Browsers may evict website data, so check readiness again before travelling.

## Local development

Serve this directory using `python3 -m http.server 8123` and open [localhost](http://localhost:8123/). No build step, package manager or runtime CDN is needed. For GitHub Pages, serve the repository root. Keep all asset paths relative and change the cache edition in `sw.js` whenever deploying revised assets.

| Check | Command |
|---|---|
| All Psalm mappings, Stasis boundaries and row coverage | `node scripts/check.mjs` with Node 22.12+ |
| Compare current text against the frozen Brenton collation | `python3 scripts/audit_text.py` |
| Fail on text, heading or verse discrepancies | `python3 scripts/audit_text.py --strict` |
| Reader journeys and server outage, four viewports | `python3 scripts/reader_test.py` with Playwright Python and WebKit |
| Regenerate browser captures | `python3 scripts/reader_test.py /tmp/psalter-captures` |

The reader starts in `js/app.js`. Text lookup and search live in `js/library.js`, reading state in `js/preferences.js`, and offline verification in `js/offline.js`. The historical importer writes only to staging. Its output needs editorial review. Review the [audit](review/text.md) before any new import.

## Sources and licences

The reader follows [Sir Lancelot Brenton’s English Septuagint](https://ebible.org/eng-Brenton/PSA001.htm), a public-domain translation. Superscriptions, verse labels and the closing notice of Psalm 71 follow the digital edition. The reader links to the source for translators’ notes. See [liturgical sources](review/liturgy.md) for the scope of the private prayer options.

Code · MIT. Self-hosted EB Garamond · SIL Open Font Licence 1.1.
