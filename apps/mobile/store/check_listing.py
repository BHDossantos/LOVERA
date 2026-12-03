#!/usr/bin/env python3
"""Check the store listing against both stores' limits, and write Google Play's fastlane files.

    python3 store/check_listing.py            # check only; exits 1 on any problem
    python3 store/check_listing.py --write    # also regenerate fastlane/metadata/android/en-US

Limits are counted in characters, which is how both consoles count them. The banned-phrase list
holds the brand rules (no "adult community" positioning) and the words that make a listing read
like an advert rather than a person.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LISTING = json.loads((HERE / "listing.json").read_text())
PLAY_DIR = HERE / "fastlane" / "metadata" / "android" / "en-US"
REVIEW_NOTES = HERE / "review-notes.txt"

LIMITS = {
    "ios.title": 30,
    "ios.subtitle": 30,
    "ios.promoText": 170,
    "ios.keywords": 100,
    "ios.releaseNotes": 4000,
    "description": 4000,
    "play.title": 30,
    "play.shortDescription": 80,
    "play.releaseNotes": 500,
}
BANNED = [
    "adult community", "unlock", "elevate", "game-changer", "game changer", "seamless", "leverage",
    "delve", "revolutionary", "cutting-edge", "best-in-class", "hookup", "hook up", "casual sex",
]


def get(path: str) -> str:
    node = LISTING
    for part in path.split("."):
        node = node[part]
    return node


def main() -> int:
    problems: list[str] = []
    rows = []
    for key, limit in LIMITS.items():
        value = get(key)
        rows.append((key, len(value), limit))
        if len(value) > limit:
            problems.append(f"{key} is {len(value)} characters, limit {limit}")
    kw = get("ios.keywords")
    if ", " in kw or kw != kw.strip():
        problems.append("ios.keywords must be comma-separated with no spaces after commas")
    words = kw.split(",")
    if len(set(words)) != len(words):
        problems.append("ios.keywords repeats a keyword")
    title_words = set(re.findall(r"[a-z]+", (get("ios.title") + " " + get("ios.subtitle")).lower()))
    dupes = [w for w in words if w in title_words]
    if dupes:
        problems.append(f"ios.keywords repeats words already in the title or subtitle: {dupes}")
    texts = {k: get(k) for k in LIMITS}
    if REVIEW_NOTES.exists():
        texts["review-notes.txt"] = REVIEW_NOTES.read_text()
        if len(texts["review-notes.txt"]) > 4000:
            problems.append(f"review-notes.txt is {len(texts['review-notes.txt'])} characters, App Review notes allow 4000")
    for key, text in texts.items():
        for phrase in BANNED:
            if phrase in text.lower():
                problems.append(f'{key} contains "{phrase}"')
    for key, n, limit in rows:
        print(f"{key:24} {n:5} / {limit}")

    if "--write" in sys.argv:
        (PLAY_DIR / "changelogs").mkdir(parents=True, exist_ok=True)
        (PLAY_DIR / "title.txt").write_text(get("play.title") + "\n")
        (PLAY_DIR / "short_description.txt").write_text(get("play.shortDescription") + "\n")
        (PLAY_DIR / "full_description.txt").write_text(get("description") + "\n")
        (PLAY_DIR / "changelogs" / "default.txt").write_text(get("play.releaseNotes") + "\n")
        (PLAY_DIR / "video.txt").write_text("")
        print(f"wrote {PLAY_DIR.relative_to(HERE.parent)}")
    else:
        for name, key in (("title.txt", "play.title"), ("short_description.txt", "play.shortDescription"), ("full_description.txt", "description")):
            f = PLAY_DIR / name
            if not f.exists() or f.read_text().rstrip("\n") != get(key):
                problems.append(f"{f.relative_to(HERE.parent)} is out of date; run with --write")

    for p in problems:
        print(f"PROBLEM: {p}")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
