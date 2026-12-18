#!/usr/bin/env python3
"""Flatten to RGB and fail unless every screenshot in each folder has the exact pixel size its store slot needs.

    check_sizes.py DIR=WIDTHxHEIGHT[,WIDTHxHEIGHT] [DIR=...]

Example: check_sizes.py out/ios-6.9=1320x2868 out/ios-6.5=1284x2778,1242x2688 out/play-phone=1080x1920
"""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

EXPECTED_SCREENS = 6


def main() -> int:
    bad = 0
    for arg in sys.argv[1:]:
        folder, sizes = arg.split("=", 1)
        allowed = {tuple(int(n) for n in s.split("x")) for s in sizes.split(",")}
        shots = sorted(Path(folder).glob("*.png"))
        if len(shots) != EXPECTED_SCREENS:
            print(f"::error::{folder}: {len(shots)} screenshots, expected {EXPECTED_SCREENS}")
            bad += 1
        for p in shots:
            with Image.open(p) as im:
                im.load()
                if im.mode != "RGB":
                    # App Store Connect refuses screenshots with an alpha channel.
                    im = im.convert("RGB")
                    im.save(p, "PNG", optimize=True)
                ok = im.size in allowed
                print(f"{'ok ' if ok else 'BAD'} {p} {im.size[0]}x{im.size[1]} {im.mode}")
                bad += 0 if ok else 1
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
