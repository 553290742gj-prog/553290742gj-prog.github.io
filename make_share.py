"""Build favicons and per-project share images (assets/icons, assets/og).

The site-wide share image (assets/og/og.jpg) is rendered separately from og.html
with Playwright so it can use the same typography as the site.
"""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ICONS = os.path.join(HERE, "assets", "icons")
OG = os.path.join(HERE, "assets", "og")
SRC = os.path.join(HERE, "..", "_site_src")
os.makedirs(ICONS, exist_ok=True)
os.makedirs(OG, exist_ok=True)

INK, PAPER = (28, 27, 26), (250, 249, 246)
BOLD = r"C:\Windows\Fonts\segoeuib.ttf"


def icon(size, radius_ratio=0.22):
    s = size * 4                                   # supersample for smooth edges
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * radius_ratio), fill=INK)
    font = ImageFont.truetype(BOLD, int(s * 0.46))
    box = d.textbbox((0, 0), "GJ", font=font)
    w, h = box[2] - box[0], box[3] - box[1]
    d.text(((s - w) / 2 - box[0], (s - h) / 2 - box[1]), "GJ", font=font, fill=PAPER)
    return im.resize((size, size), Image.LANCZOS)


icon(32).save(os.path.join(ICONS, "favicon-32.png"))
icon(180, 0).convert("RGB").save(os.path.join(ICONS, "apple-touch-icon.png"))   # iOS rounds corners itself
icon(512).save(os.path.join(ICONS, "icon-512.png"))
with open(os.path.join(ICONS, "favicon.svg"), "w", encoding="utf-8") as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            '<rect width="64" height="64" rx="14" fill="#1C1B1A"/>'
            '<text x="32" y="43" text-anchor="middle" font-family="Segoe UI,Helvetica Neue,Arial,sans-serif" '
            'font-weight="700" font-size="29" letter-spacing="-0.5" fill="#FAF9F6">GJ</text></svg>')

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
