#!/usr/bin/env python3
"""Compose the Google Play feature graphic (1024x500) from the app icon and the listing line.

    feature_graphic.py OUT.png

Generated, not drawn: the mark is apps/mobile/assets/icon.png (itself drawn by
scripts/draw-brand-assets.py) and the words are the Play short description's opening line.
"""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ICON = HERE.parent.parent / "assets" / "icon.png"
CANVAS = (0xFD, 0xF7, 0xF4)
ROSE = (0xB4, 0x2D, 0x55)
INK = (0x2A, 0x1F, 0x24)
INK_2 = (0x6B, 0x5A, 0x60)

FONTS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
]


def font(size: int, bold: bool) -> ImageFont.ImageFont:
    for path in FONTS:
        if ("Bold" in path) == bold:
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                continue
    return ImageFont.load_default()


def main() -> None:
    out = Path(sys.argv[1])
    img = Image.new("RGB", (1024, 500), CANVAS)
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, 1024, 10), fill=ROSE)
    icon = Image.open(ICON).convert("RGB").resize((260, 260), Image.LANCZOS)
    mask = Image.new("L", icon.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 259, 259), radius=58, fill=255)
    img.paste(icon, (70, 120), mask)
    d.text((380, 150), "Lovera", font=font(84, True), fill=INK)
    d.text((382, 262), "A matchmaker, not a feed.", font=font(36, False), fill=ROSE)
    d.text((382, 316), "Verified people. A few introductions a week.", font=font(26, False), fill=INK_2)
    d.text((382, 352), "Chat only when you both say yes.", font=font(26, False), fill=INK_2)
    img.save(out, "PNG", optimize=True)
    print(out, img.size)


if __name__ == "__main__":
    main()
