"""Make responsive WebP versions of every page image: pNN-800/-1400/-2000.webp.

Source JPGs (2000x1125, rasterised from the PDF portfolio) are kept outside the
site in _src/ so they are not published; run this after re-exporting pages.
"""
import glob
import os
import shutil
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, "assets", "img")
SRC = os.path.join(HERE, "..", "_site_src")
WIDTHS = (800, 1400, 2000)

os.makedirs(SRC, exist_ok=True)
before = after = 0
for jpg in sorted(glob.glob(os.path.join(IMG, "*", "p*.jpg"))):
    slug = os.path.basename(os.path.dirname(jpg))
    keep = os.path.join(SRC, slug, os.path.basename(jpg))
    os.makedirs(os.path.dirname(keep), exist_ok=True)
    shutil.move(jpg, keep)
for jpg in sorted(glob.glob(os.path.join(SRC, "*", "p*.jpg"))):
    slug = os.path.basename(os.path.dirname(jpg))
    stem = os.path.splitext(os.path.basename(jpg))[0]
    im = Image.open(jpg).convert("RGB")
    before += os.path.getsize(jpg)
    for w in WIDTHS:
        out = os.path.join(IMG, slug, f"{stem}-{w}.webp")
        r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(out, "WEBP", quality=80 if w < 2000 else 82, method=6)
        after += os.path.getsize(out) if w == 1400 else 0
print("jpg total %.1f MB -> webp@1400 total %.1f MB" % (before / 1048576, after / 1048576))
