"""One shared camera for the working studio, its touch controls and its responsive sheets."""
import json
from pathlib import Path

FOLDER = "assets/studio/zh/toy/"
W, H = 1774, 887
SIZES = ("(max-width:440px) 84vw, (max-width:760px) 101vw, "
         "(max-height:800px) and (pointer:fine) min(83vw,116svh), "
         "(max-aspect-ratio:13/10) 89vw, min(81vw,120svh,1320px)")


def rect(x, y, w, h):
    return (f"left:{x*100/W:.5f}%;top:{y*100/H:.5f}%;"
            f"width:{w*100/W:.5f}%;height:{h*100/H:.5f}%")


def room(prefix, editor, steam, vinyl, monogram):
    with (Path(__file__).parent / FOLDER / 'layout.json').open(encoding='utf8') as f:
        layout = json.load(f)
    atlas_w, atlas_h = layout["size"]
    mode = FOLDER + prefix

    def image(name, style="", cls=""):
        url = mode + name
        urls = ", ".join(f"{url}-{n}.webp {n}w" for n in [840, 1200, 1774])
        return (f'<img class="{cls}" style="{style}" data-src="{url}-1200.webp" '
                f'data-srcset="{urls}" sizes="{SIZES}" fetchpriority="low" alt="" draggable="false">')

    def tile(key):
        x, y, w, h, u, v = layout["tiles"][key]
        # Both axes are explicit. A one-pixel rounding on the resized atlas
        # must not move a small object into the neighboring cell.
        uv = (f"left:{-100*u/w:.5f}%;top:{-100*v/h:.5f}%;"
              f"width:{100*atlas_w/w:.5f}%;height:{100*atlas_h/h:.5f}%")
        return image("linen", uv)

    def piece(key, effect=""):
        if key in ("charm-left", "charm-right"):
            # The two models have their own transparent cells. Both use the
            # same full 56 × 84 camera crop and rotate about the rail rivet.
            col = int(key == "charm-right")
            row = int(bool(prefix))
            uv = f"left:{-100*col}%;top:{-100*row}%;width:200%;height:200%"
            return (f'<div class="part p-{key}" style="{rect(1587 if col else 1540,690,56,84)}">'
                    f'<div class="slice"><img class="keepsake" style="{uv}" '
                    f'data-src="{FOLDER}keepsakes.webp" fetchpriority="low" alt="" '
                    f'draggable="false"></div></div>')
        x, y, w, h = layout["tiles"][key][:4]
        # The plush pair sits together on the reupholstered sofa, in both modes.
        x, y = {"toast": (483, 444), "cat": (594, 435)}.get(key, (x, y))
        sprite = tile(key)
        if key == "seat":
            sprite += image("swivel", cls="seat-frames")
        if key == "board":
            for print_key in ("track-plan", "gates", "sensor-rig"):
                sprite += (f'<div class="pinned pinned-{print_key}"><div>'
                           f'{tile(print_key)}</div></div>')
        return (f'<div class="part p-{key}" style="{rect(x,y,w,h)}">'
                f'<div class="slice">{sprite}</div>{effect}</div>')

    def plane(key, content):
        return f'<div class="layer {key}">{content}</div>'

    sky = """<canvas class="window-view" aria-hidden="true"></canvas>
    <svg class="sky-fx" viewBox="0 0 1774 887">
      <path class="tower-glint" d="M522 114Q524 128 536 130Q524 132 522 147Q521 132 508 130Q521 128 522 114"/>
      <path class="comet" d="M-76 10L0 0-10 4Z"/><circle class="halo" cx="522" cy="252" r="70"/>
    </svg>"""
    blinds = ('<div class="venetian"><div class="cord"></div>' +
              ''.join(f'<b style="--row:{i}"></b>' for i in range(11)) + '</div>')
    # The desk and display share one ball path. One matrix projects board
    # coordinates onto the physical desk; the second rotates the route for the screen.
    ball = "ball-" + (prefix or "day")
    desk_detail = f"""<div class="reading-light"></div>
      <svg class="track-run" viewBox="0 0 1774 887" focusable="false">
        <defs><radialGradient id="{ball}" cx=".29" cy=".23" r=".8">
          <stop stop-color="#fff"/><stop offset=".48" stop-color="#ffefcf"/><stop offset="1" stop-color="#bd8a60"/>
        </radialGradient></defs>
        <g transform="matrix(.973 .0736 -.231 .3104 1006.83 501.58)">
          <g class="track-ball"><g transform="matrix(.973 -.231 .724 3.05 0 0)">
            <ellipse cx=".5" cy="4" rx="5.6" ry="1.9" fill="#552215" opacity=".4"/>
            <circle r="4.6" fill="url(#{ball})"/>
          </g></g>
        </g>
      </svg>
      <div class="probe-lamp"></div>"""
    if not prefix:
        # The mini console mirrors the three X01 prize values and the same
        # fixed 100% boundary as the editable version on the UI page.
        desk_detail += """<div class="screen-sign">
          <svg viewBox="0 0 172 94" focusable="false">
            <rect width="172" height="94" fill="#faf4e9"/>
            <path d="M0 0h172v19H0z" fill="#722b38"/>
            <path d="M7 4h6l-6 6zm0 8 8-8h3v2l-8 8H7zm6 2 5-5v5z" fill="#ffe9cd"/>
            <text x="23" y="13.5" font-family="Georgia,serif" font-weight="bold" font-size="10" fill="#fff8e5">Style Draw</text>
            <g fill="#efb699"><circle cx="151" cy="10" r="2"/><circle cx="159" cy="10" r="2"/></g>
            <g transform="translate(8 28)">
              <g fill="#e7ddd1"><rect width="91" height="8"/><rect y="15" width="91" height="8"/><rect y="30" width="91" height="8"/></g>
              <path fill="#882e43" d="M0 0h55v8H0z"/><path fill="#c86a43" d="M0 15h27v8H0z"/><path fill="#ecab47" d="M0 30h18v8H0z"/>
              <path fill="#882e43" d="M0 48h49v6H0z"/><path fill="#c86a43" d="M49 48h24v6H49z"/><path fill="#ecab47" d="M73 48h8v6h-8z"/><path fill="#cc3121" d="M81 48h8v6h-8z"/><path stroke="#46251e" stroke-width="1.8" d="M81 44v14"/>
            </g>
            <rect x="108" y="26" width="56" height="60" rx="4" fill="#f3dace"/>
            <text x="136" y="52" text-anchor="middle" fill="#832639" font-family="Arial,sans-serif" font-weight="700" font-size="17">110%</text>
            <path d="M116 61h40" stroke="#c38c82"/><rect x="118" y="68" width="36" height="9" rx="2" fill="#913646"/>
          </svg></div>"""
    desk_detail += """<div class="track-display">
      <svg viewBox="0 0 172 94" focusable="false">
        <g transform="matrix(0 .93 -1.61 0 86 47)">
          <path d="M-40 42V-42H40V42" stroke="#fedda4" stroke-width="2.2" fill="none"/>
          <path d="M-40 24H-6M-2 4H40M-40-17H-2M12-17H40" stroke="#ff762f" stroke-width="4" stroke-linecap="round"/>
          <path d="M0 35Q13 26 12 20T-10 12T-5-8T5-18L6-34" stroke="#ffe5be" stroke-width="1.35" stroke-dasharray="2.1 3.5" fill="none" opacity=".62"/>
          <g class="track-ball"><g transform="scale(1 .58)">
            <circle r="9.5" fill="#ffae58" opacity=".26"/>
            <circle r="5.6" fill="#fff9eb"/>
          </g></g>
        </g>
      </svg>
    </div>
    <div class="monitor-probe">
      <svg viewBox="0 0 172 94" focusable="false">
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(-90 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(-78.75 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(-67.5 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(-56.25 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(-45 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(-33.75 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(-22.5 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(-11.25 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(0 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(11.25 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(22.5 86 56)"/>
        <path d="M86 4.5v9" stroke="#ffedc6" stroke-width="2.3" transform="rotate(33.75 86 56)"/>
        <path d="M86 4.5v9" stroke="#ff7831" stroke-width="3.35" transform="rotate(45 86 56)"/>
        <path d="M86 4.5v9" stroke="#ff7831" stroke-width="3.35" transform="rotate(56.25 86 56)"/>
        <path d="M86 4.5v9" stroke="#ff7831" stroke-width="3.35" transform="rotate(67.5 86 56)"/>
        <path d="M86 4.5v9" stroke="#ff7831" stroke-width="3.35" transform="rotate(78.75 86 56)"/>
        <path d="M86 4.5v9" stroke="#ff7831" stroke-width="3.35" transform="rotate(90 86 56)"/>
        <g class="probe-arm">
          <path d="M81 53L83 24Q86 18 89 24L91 53Z" fill="#ffe6b8"/>
          <circle cx="86" cy="53" r="9" fill="#ff702f"/>
          <circle cx="86" cy="53" r="3.2" fill="#211c1b"/>
        </g>
      </svg>
    </div>"""
    prefix_src, prefix_set = ("data-poster", "data-srcset") if prefix else ("src", "srcset")
    cover = mode + "window"
    still = (f'<img class="scene-poster" {prefix_src}="{cover}-1200.webp" '
             f'{prefix_set}="{cover}-840.webp 840w, {cover}-1200.webp 1200w" '
             f'sizes="{SIZES}" alt="" width="{W}" height="{H}" fetchpriority="high" draggable="false">')

    return "\n".join([
        still, image("empty", cls="layer empty"), plane("room", piece("floor")),
        plane("sky", sky + blinds),
        plane("ideas", piece("board") + piece("vinyl", vinyl) + piece("poster")),
        plane("lounge", piece("couch") + piece("lantern") + piece("toast") + piece("cat")
              + piece("pastry") + piece("mug", steam)),
        plane("desk", piece("bench") + desk_detail + editor + piece("bell") + piece("vr") + piece("seat")),
        plane("garden", piece("plant") + piece("cart") + piece("pad")
              + piece("charm-left") + piece("charm-right"))
    ])


def controls(target, monitor):
    return [
        '<div tabindex="0" role="slider" class="blind-grip" aria-label="百叶窗，下拉展开，轻点收放" '
        'aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="73" '
        'aria-valuetext="打开 73%"></div>',
        target("window", "点亮东京塔，切换天气", (465, 215, 315, 157)),
        target("lantern", "摇一摇落地灯", (364, 287, 115, 121)),
        target("toast", "摸摸小面包抱枕", (479, 438, 117, 124)),
        target("pastry", "面包 · BREAD CAFE", (351, 590, 177, 78), "projects/bread-cafe.html", "day"),
        target("cat", "橘猫 · 生活", (598, 431, 141, 130), "#track-life", "night"),
        target("board", "翻看灵感板上的手稿和实拍", (970, 128, 259, 186)),
        target("lamp", "点亮台灯", (934, 314, 136, 93)),
        target("bell", "摇一摇桌上的铃铛", (1011, 425, 74, 66)),
        target("monitor", monitor[0], (1070, 310, 248, 141), monitor[1], "day"),
        target("track", "木轨 · 看试跑记录", (944, 483, 129, 64),
               "projects/speechplay.html#decisions", "detail"),
        target("sensor", "按住试力度 · AR 闯关", (1277, 477, 64, 75),
               "projects/ar-pressure-quest.html#playable", "detail"),
        target("seat", "转动工作椅", (1008, 547, 188, 193)),
        target("vinyl", "黑胶 · 我的音乐", (1268, 125, 164, 158), "#track-music", "night"),
        target("poster", "海报 · 跳舞", (1460, 128, 219, 166), "#track-dance", "night"),
        target("plant", "轻摇绿植", (1460, 292, 255, 287)),
        target("vr", "VR 头显 · 精选作品", (1340, 420, 127, 110), "#work", "day"),
        target("pad", "手柄 · 游戏存档", (1439, 598, 143, 100), "#game-log", "night")
    ]


def board():
    # Fetch a full-size original only when that print is opened.
    specimens = (
        ("track-plan", "尺寸图", "SPEECHPLAY", "吹气筒、挡风板，以及三种轨道的尺寸图",
         "先在纸上画了三条路线。左边看小球停在哪一格，中间和右边试着让它转弯。", "speechplay"),
        ("gates", "换挡板", "SPEECHPLAY", "把橙色挡板重新插进带编号的木板",
         "把橙色挡板往旁边挪一格，小球就得拐弯。工作室桌上的木轨按这块实物做了个缩小版。", "speechplay"),
        ("sensor-rig", "接线", "AR 闯关", "桌上正在调试的舵机、压力模块和跳线",
         "手里捏着的是舵机。我把桌上压力模块的读数接进 Unity，试着让小球在力度够大时才动起来。", "ar-pressure-quest")
    )
    buttons, drawings = [], []
    for i, (key, title, name, alt, copy, slug) in enumerate(specimens):
        buttons.append(f'<button type="button" aria-pressed="{str(i==0).lower()}" '
                       f'aria-controls="pin-drawing-{i}" data-page="{i}">{title}</button>')
        drawings.append(f"""<figure id="pin-drawing-{i}"{'' if i==0 else ' hidden'}>
          <a class="pin-print" href="assets/field/{key}.webp" aria-label="在新标签页打开{title}原图" target="_blank" rel="noopener">
            <img data-src="assets/field/{key}.webp" alt="{alt}" decoding="async">
            <span>看原图 <b aria-hidden="true">↗</b></span>
          </a>
          <figcaption><p>{copy}</p>
            <a href="projects/{slug}.html#decisions" id="pin-source-{i}" data-origin="灵感板">{name} <b aria-hidden="true">↗</b></a>
          </figcaption>
        </figure>""")
    return f"""<dialog class="gj-sheet" id="pin-notes" aria-labelledby="pin-heading">
      <div class="pin-paper">
        <div class="sheet-bar"><h2 id="pin-heading">灵感板<i>。</i></h2>
          <button type="button" class="sheet-x" aria-label="收起灵感板">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>
          </button>
        </div>
        <div role="group" aria-label="切换图纸和实拍" class="pin-pages">{''.join(buttons)}</div>
        <div class="print-stack" aria-live="polite">{''.join(drawings)}</div>
        <button class="pin-stamps" type="button">工作室收藏册 <b aria-hidden="true">→</b></button>
      </div>
    </dialog>"""
