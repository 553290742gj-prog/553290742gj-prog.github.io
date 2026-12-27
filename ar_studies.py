"""Chinese AR case-study artwork and entry points. The player lives under ar/."""
from html import escape
from pathlib import Path
import re

PLAYERS = {"ar-soul": "guide", "ar-pressure-quest": "quest"}
ANGLES = {
    'guide': [
        ('wave', '招手', 'Pato 举起圆手套，屏幕上的眉毛轻轻抬起', '举起手套时，屏幕上的眉毛也跟着抬起。'),
        ('camera', '拍照', 'Pato 双手托起相机，朝镜头眨眼', '按快门时，Pato 眨一下眼，天线跟着晃动。'),
        ('letter', '送信', 'Pato 用两只手抱住一封信', '双手把信封托在脸下，露出眼睛和嘴。'),
        ('found', '庆祝', 'Pato 眯起眼睛，举起双手庆祝', 'Pato 先收起手脚，随后跳起来庆祝。'),
    ],
    'quest': [
        ('forest', '森林越栏', '带有三道横杆、苹果和终点旗的森林模型', '小力度也能滚动。到横杆前，达到越障值才会起跳。'),
        ('city', '城市开路', '建筑之间的小车和能向两侧滑动的路障', '车头顶住路障后，保持足够的力度把挡板推开。'),
        ('sea', '海湾航行', '带有交错浮标和红白灯塔的海湾模型', '加力通过浮标间的缺口，也可以开启辅助转向。'),
    ],
}

ICONS = {
    'wave': '<path d="M5 12 4 9a1.7 1.7 0 0 1 3-1l2.2 3-1.7-7a1.5 1.5 0 0 1 2.9-.6l1.8 6.2-.4-7a1.5 1.5 0 0 1 3-.1l.4 6.7.9-4.7a1.5 1.5 0 0 1 2.9.7L18 11l1.2-1.6a1.6 1.6 0 0 1 2.7 1.6l-2.6 5.7C17 22 11.7 22 8.8 18.1Z"/><path d="M2 15a7 7 0 0 0 3.5 5M20.3 2l1 2.5"/>',
    'camera': '<path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4.2"/><path d="M17.9 9.7h.1"/>',
    'letter': '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
    'found': '<path d="M5 20 2 22l5-15 10 10-12 4ZM6 13l5 6m1-11 1-6m3 9 5-4m-2 7 3 1M6 3h.3M19 3h.3"/>',
    'forest': '<path d="M2 20V8m20 12V8M2 11h20v4H2m6-4-2 4m8-4-2 4m8-4-2 4M9 6l3-3 3 3"/>',
    'city': '<path d="m2 14 2-5h16l2 5v5H2Zm2-5 3-5h10l3 5M5 14h3m8 0h3M4 19v2m16-2v2"/>',
    'sea': '<path d="M2 15h20l-4 5H6l-4-5Zm11-13v10h7ZM10 5v7H4Z"/>'
}

CLIP_CONTROL = '''<button type="button" class="ar-clip-control" aria-label="播放招手动作" hidden>
   <svg aria-hidden="true" viewBox="0 0 24 24"><path class="clip-play" d="M8 5 19 12 8 19Z"/><path class="clip-pause" d="M7 5h3v14H7zM14 5h3v14h-3z"/><path class="clip-replay" d="M4 6v5h5M4 11a8 8 0 1 1 2 7" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"/></svg>
  </button>'''


def cover(kind, root):
    base = f"{root}assets/ar/{kind}-home"
    return (
        f'<img src="{base}.webp" srcset="{base}-small.webp 820w, {base}.webp 1600w" '
        'sizes="(max-width:760px) 92vw, (max-width:1580px) 45vw, 736px" alt="" '
        'width="1600" height="900" loading="lazy" decoding="async" fetchpriority="low">'
    )


def plate(kind, alt):
    base = f"../assets/ar/{kind}-case"
    return (
        f'<img src="{base}.webp" srcset="{base}-small.webp 752w, {base}.webp 1280w" '
        f'sizes="(max-width:790px) 92vw, 590px" alt="{escape(alt)}" '
        'width="1280" height="870" decoding="async" fetchpriority="high">'
    )


def selector(kind, index, shot):
    tag, name, alt, note = shot
    clip = f' data-film="../assets/ar/pato-{tag}.mp4"' if kind == "guide" else ""
    return (
        f'<button type="button" aria-pressed="{str(index == 0).lower()}" data-angle="{tag}" '
        f'data-image="../assets/ar/{tag}.webp"{clip} data-description="{escape(alt)}" '
        f'data-note="{escape(note)}"><svg aria-hidden="true" viewBox="0 0 24 24">{ICONS[tag]}</svg>'
        f'{escape(name)}</button>'
    )


AR_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><path d="M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1v-4M6.5 9 12 6l5.5 3v6L12 18l-5.5-3ZM7 9l5 3 5-3m-5 3v5.5"/></svg>'


def entry(kind):
    shell = (Path(__file__).parent / "ar/index.html").read_text(encoding="utf-8")
    version = re.search(r'\./main\.js\?v=([0-9a-f]+)', shell)[1]
    return f"../ar/?play={kind}&amp;v={version}"


def shortcut(kind, trailer):
    label = "实景合影" if kind == "guide" else "实景闯关"
    url = entry(kind) + "&amp;start=ar-" + ANGLES[kind][0][0]
    return (f'\n    <div class="ar-shortcuts">{trailer.strip()}\n'
            f'      <a class="ar-quick" id="ar-quick" data-ar-quick href="{url}">'
            f'{AR_ICON}<span>{label}</span></a></div>\n    ')


def playable(kind):
    url = entry(kind)
    if kind == "guide":
        mode, heading = "动作", "Pato 的四个动作"
        intro = "这是街头试拍后重做的模型。选好动作，转到侧面看 Pato 怎么拿相机、抱信封。"
        caption = "在校园照片里寻宝，或用手机把 Pato 放到身边。合影保存在本机。"
        cta, detail, live_title = "开始寻宝", "转动模型", "实景合影"
        topic, width, height = "新版向导", 856, 738
        controls = "    " + CLIP_CONTROL
    else:
        mode, heading = "关卡", "越栏、开路、绕浮标"
        intro = "早期实机要接传感器。这里用长按模拟力度，可以一直按，也可以走一段、停一下。"
        caption = "网页版默认用 300 越障，可在输入设置里调整。网页不读取真实压力。"
        cta, detail, live_title = "选择关卡", "试玩这一关", "实景闯关"
        topic, width, height = "优化版关卡", 736, 564
        controls = ""
    shots = ANGLES[kind]
    actions = "".join(selector(kind, i, shot) for i, shot in enumerate(shots))
    tag, name, alt, note = shots[0]
    return f'''<section id="playable" class="ar-project" data-prototype="{kind}" aria-labelledby="ar-title">
  <div class="ar-about">
    <div class="kicker">网页试玩 &nbsp; / &nbsp; {topic}</div>
    <h2 id="ar-title">{heading}</h2>
    <p>{intro}</p>
    <div class="ar-parts" role="group" aria-label="选择{mode}">{actions}</div>
    <p class="ar-explanation" aria-live="polite">{escape(note)}</p>
    <div class="ar-launch"><a data-ar-main id="ar-start" href="{url}" aria-haspopup="dialog">{cta} <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10h16M11 3l7 7-7 7"/></svg></a><a id="ar-live" data-ar-live href="{url}&amp;start=ar-{tag}" aria-label="{live_title}，{name}">{AR_ICON}<span>{live_title}</span></a></div>
  </div>
  <figure class="ar-motion">
    <div class="ar-stage">
    <a data-ar-model id="ar-focus" class="ar-study" aria-label="{detail}，{name}" href="{url}&amp;start={tag}" aria-haspopup="dialog">
      <span class="ar-counter">01 / 0{len(shots)}</span>
      <img src="../assets/ar/{tag}.webp" alt="{escape(alt)}" width="{width}" height="{height}" decoding="async" loading="lazy">
      <strong><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M14 7c7 1.5 6 7-4 7S-2 9 6 7M7 3h6v6H7zM13 11l-3 3 3 3"/></svg>{detail}</strong>
    </a>
{controls}
    </div>
    <figcaption class="ar-record"><span>手机 AR</span>{caption}</figcaption>
  </figure>
</section>'''
