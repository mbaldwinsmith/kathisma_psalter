"""Read-only check against the 29 December 2026 eBible collation.

Run from any directory with Python 3. Use --strict to fail on known exceptions.
Each reference digest covers the whole reading, including superscription,
without verse labels, navigation or notes. Title length counts Unicode
characters after whitespace normalization. See review/text.md for limitations.
"""
import argparse
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def normalize(text):
    return " ".join(text.split())


def digest(text):
    return hashlib.sha256(normalize(text).encode("utf-8")).hexdigest()


def audit():
    ledger = (ROOT / "review/brenton.tsv").read_text(encoding="utf-8").splitlines()
    assert len(ledger) == 152
    flags = {"different wording or notes": [], "opening in title": [],
             "irregular local labels": [], "notes in reading": []}
    total = 0
    for n, row in enumerate(ledger[1:], 1):
        number, fingerprint, title_length = row.split("\t")
        book = json.loads((ROOT / f"data/psalms/lxx/{n:03d}.json").read_text(encoding="utf-8"))
        assert int(number) == book["lxx"] == n
        verses = book["verses"]
        total += len(verses)
        assert verses and all(v["t"].strip() for v in verses), n
        heading = normalize(book["title"] or "")
        text = " ".join([heading] + [v["t"] for v in verses])
        if digest(text) != fingerprint:
            flags["different wording or notes"].append(n)
        if title_length != "-" and len(heading) > int(title_length):
            flags["opening in title"].append(n)
        if [v["n"] for v in verses] != list(range(1, len(verses) + 1)):
            flags["irregular local labels"].append(n)
        if re.search(r"[✡*]\d+:\d+", text):
            flags["notes in reading"].append(n)
    print(f"151 Psalms · {total} local verse records")
    for label, values in flags.items():
        print(f"{label} ({len(values)})", *values)
    return any(flags.values())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--strict", action="store_true")
    args = parser.parse_args()
    raise SystemExit(1 if audit() and args.strict else 0)
