"""Build favicons and per-project share images (assets/icons, assets/og).

The site-wide share image (assets/og/og.jpg) is rendered separately from og.html
with Playwright so it can use the same typography as the site.
"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ICONS = os.path.join(HERE, "assets", "icons")
OG = os.path.join(HERE, "assets", "og")
SRC = os.path.join(HERE, "..", "_site_src")
os.makedirs(ICONS, exist_ok=True)
os.makedirs(OG, exist_ok=True)

# icons come from the logo kit (portfolio/logo, exported by export.cjs)
import shutil
LOGO = os.path.join(HERE, "..", "logo")
for src, dst in [("gj-icon.svg", "favicon.svg"), ("favicon-32.png", "favicon-32.png"),
                 ("apple-touch-icon.png", "apple-touch-icon.png"), ("gj-icon-512.png", "icon-512.png")]:
    shutil.copyfile(os.path.join(LOGO, src), os.path.join(ICONS, dst))
# per-project share images: the project cover, cropped to 1200x630
for slug in sorted(os.listdir(SRC)):
    p01 = os.path.join(SRC, slug, "p01.jpg")
    if not os.path.exists(p01):
        continue
    im = Image.open(p01).convert("RGB").resize((1200, 675), Image.LANCZOS)
    top = (675 - 630) // 2
    im.crop((0, top, 1200, top + 630)).save(os.path.join(OG, f"og-{slug}.jpg"), quality=86, optimize=True)
    print("og-" + slug)
print("icons done")
