"""Generate the static portfolio site (index + one page per project).

Edit PROJECTS / ABOUT below or AI_WORKS in ai_works.py, then run:  python build.py
Page images live in assets/img/<slug>/pNN-{800,1400,2000}.webp (make_webp.py builds them from the PDF export).
To add a video, set "video" to a Bilibili BV id (embedded) or a URL (shown as a link).
"""
import html
import json
import os
from ai_works import AI_WORKS
from game_log import game_log

HERE = os.path.dirname(os.path.abspath(__file__))
EMAIL = "553290742gj@gmail.com"
PDF = "assets/pdf/郭骏-交互设计作品集.pdf"

PROJECTS = [
    {
        "slug": "bread-cafe", "no": "01", "accent": "#4E6352",
        "name": "BREAD CAFE", "sub": "面向成人口吃者的分级 VR 交流练习空间",
        "kind": "VR / UX RESEARCH", "tags": "用户研究 · 交互设计 · Unity",
        "period": "2026.05 — 2026.11", "nature": "个人研究项目（ゼミ课题）",
        "tools": "Figma · Unity URP · Blender",
        "role": "用户研究 · 交互设计 · UI 设计 · Unity 原型开发 · 场景美术 · 试用设计",
        "pis": [
            ("PROBLEM", "想开口，却怕被催促和评价", "成人口吃者常因担心对方的反应而回避点单、打电话等日常交流，练习机会越来越少。"),
            ("INSIGHT", "需要的是“节奏的控制权”", "让人敢于参与的不是更流利的说话，而是可以沉默、可以换方式、可以随时停下的安全感。"),
            ("SOLUTION", "分级 VR 交流练习空间", "从负担最低的「咖啡厅一对一点单」开始，提供语音、文字、图卡、等待、口型示范等支持。"),
        ],
        "video": None,
        "chapters": [(3, "研究与洞察"), (8, "定义与原则"), (12, "原型与设计"), (18, "验证与规划")],
    },
    {
        "slug": "speechplay", "no": "02", "accent": "#3B7A61",
        "name": "SPEECHPLAY UNIVERSE", "sub": "言语障碍儿童口肌检测 Workshop 康复流程体验",
        "kind": "PRODUCT / UX DESIGN", "tags": "产品设计 · 实物原型 · APP",
        "period": "2024.11 — 2025.04", "nature": "个人项目",
        "tools": "Rhino · Arduino · 3D 打印 · Figma",
        "role": "调研与访谈 · 产品与交互设计 · 建模与实物原型 · APP 设计 · 用户测试",
        "pis": [
            ("PROBLEM", "康复慢、配合度低，进度不透明", "儿童觉得训练枯燥；康复师难以快速知晓每个孩子的发音薄弱项；家长不了解康复状态。"),
            ("INSIGHT", "三类用户各缺一样东西", "儿童想要有趣、可互动的康复；家长想看到进度；康复师希望为每个孩子定制方案。"),
            ("SOLUTION", "Workshop 康复流程", "可替换康复探头采集口肌数据，闯关模块把训练变成游戏，配套 APP 记录并分析结果。"),
        ],
        "video": None,
        "chapters": [(3, "研究与洞察"), (10, "设计与迭代"), (15, "方案与测试")],
    },
    {
        "slug": "ar-soul", "no": "03", "accent": "#C2651A",
        "name": "AR-SOUL TREASURE", "sub": "助力隐蔽青年重返社会的 AR 心灵寻宝 App",
        "kind": "APP / AR UX DESIGN", "tags": "AR · APP · IP 设计",
        "period": "2025.02 — 2025.07", "nature": "个人项目",
        "tools": "Unity · Vuforia AR · Rhino · 3D 打印 · Figma",
        "role": "背景研究 · 用户画像与旅程 · 概念设计 · 视觉与 IP 设计 · AR 原型",
        "pis": [
            ("PROBLEM", "隐蔽青年越躲越难回来", "努力受挫、压力无处释放、友善却被欺凌，最终失去自信、害怕社交；传统干预难以触达拒绝求助的人。"),
            ("INSIGHT", "比起辅助，更需要陪伴", "他们沉迷陪伴型产品、不喜欢被强制；内心真正缺的是认可与自信。"),
            ("SOLUTION", "AR 寻宝 + 虚拟向导", "虚拟形象作为倾听者，引导用户从房间出发、完成任务、收集卡片，在弱社交中重拾自信。"),
        ],
        "video": "https://youtu.be/Ur3ApRHRtFk",
        "chapters": [(3, "研究与洞察"), (11, "设计与原型")],
    },
    {
        "slug": "ar-pressure-quest", "no": "04", "accent": "#C45A2A",
        "name": "AR PRESSURE QUEST", "sub": "言语障碍儿童的 AR 口肌康复训练游戏",
        "kind": "AR GAME / UX DESIGN", "tags": "AR 游戏 · 传感器交互 · Unity",
        "period": "2025.08 — 2025.11", "nature": "个人项目",
        "tools": "Unity · Vuforia AR · 薄膜压力传感器",
        "role": "背景与用户分析 · 功能与关卡设计 · UI 设计 · AR 开发",
        "pis": [
            ("PROBLEM", "实体用具难持续、难推广", "玩法固定易厌倦；体积大、成本高、难进家庭；反馈依赖人工，家长只能拿到延迟或简化的数据。"),
            ("INSIGHT", "儿童要“游戏”，康复师要“数据”", "儿童希望训练像游戏而不是治疗；康复师需要实时记录，并把数据直观呈现给家长。"),
            ("SOLUTION", "AR Pressure Quest", "手机识别实体关卡，压力传感器驱动小球 / 小车 / 小船闯关，把口肌训练融入关卡式游戏。"),
        ],
        "video": None,
        "chapters": [(3, "研究与洞察"), (8, "设计与原型")],
    },
]

ABOUT = {
    "education": [
        ("2026.04 — 至今", "东京造形大学 · 研究生 · 媒体设计"),
        ("2021.09 — 2025.06", "深圳技术大学 · 本科 · 工业设计"),
    ],
    "experience": [("UI 实习生", "深圳新旦智能科技有限责任公司 · iOS 多模态智能体 Web 端界面设计、竞品调研")],
    "skills": [
        ("用户研究", "文献与竞品分析、问卷与访谈、用户画像与旅程、问题树与 HMW、可用性测试设计"),
        ("设计", "Figma、Photoshop、Illustrator、即时设计、XMind"),
        ("Vibe Coding", "用 Claude Code 写交互原型，在浏览器里边试边改，再用实际操作验证流程。"),
        ("三维与开发", "Blender、Rhino、Unity（URP）、Vuforia AR、Arduino、3D 打印"),
    ],
    "awards": [
        ("2025", "全国大学生数字媒体科技作品及创意竞赛 · 广东省二等奖 / 国赛三等奖"),
        ("2025", "第十六届蓝桥杯交互设计（UI）· 省赛一等奖 / 国赛三等奖"),
        ("2023", "中国用户体验大赛 · 全国总决赛一等奖"),
        ("2023", "深圳技术大学“付朗兹杯”创新创业大赛 · 二等奖"),
        ("2022", "深圳技术大学“金点子”创新创业比赛 · 二等奖"),
    ],
}

e = html.escape


SITE = "https://553290742gj-prog.github.io"
DESC = "郭骏的交互设计作品集。东京造形大学媒体设计研究生，用实体产品、AR、VR 和代码探索交流与康复。"


ARROW = '<svg aria-hidden="true" class="arrow" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg>'
LOGO = '<svg aria-hidden="true" class="monogram" viewBox="3 8 92 57"><g fill="none" stroke="currentColor" stroke-width="8.5"><path d="M47.4 17.6 A24 24 0 1 0 54.6 44.2 V37 H40"/><path d="M90 12 V46 A14 14 0 0 1 62 46 V42"/></g></svg>'


def head(title, root, desc=DESC, og="og.jpg", path=""):
    home = root + "index.html" if path else ""
    skip = '' if path else '<a class="skip-studio" href="#work">跳到精选作品 ↓</a>'
    theme_control = '''    <button class="theme" type="button" hidden aria-label="深色模式" aria-pressed="false" title="切换明暗主题">
      <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M12 2.6a9.4 9.4 0 0 0 0 18.8Z" fill="currentColor"/></svg>
    </button>
''' if path else '''    <div class="modes" role="group" aria-label="工作室模式" hidden>
      <button type="button" class="mode" data-mode="light" aria-pressed="true" aria-label="Work 日间工作模式" title="日间工作模式"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1"/></svg>Work</button>
      <button type="button" class="mode" data-mode="dark" aria-pressed="false" aria-label="Play 夜间玩乐模式" title="夜间玩乐模式"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 14.2A9 9 0 0 1 9.8 3.4a9 9 0 1 0 10.8 10.8Z"/></svg>Play</button>
    </div>
'''
    # Load page styles in the background so transitions never need a second player.
    section = "home" if not path else "ai" if path.startswith("ai") else "project"
    styles = "\n".join(
        f'<link rel="stylesheet" data-section="{group}" href="{root}assets/css/{name}.css" '
        f'media="{"all" if section == group else "not all"}">'
        for group, name in (("home","home"), ("home","studio"), ("project","project"), ("ai","ai"))
    )
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>@view-transition {{navigation:auto}}</style>
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#f5f5f3">
<script>
try {{ if (localStorage.getItem("gj-theme")==="dark") document.documentElement.dataset.theme="dark"; }} catch {{}}
</script>
<link rel="icon" href="{root}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{root}assets/icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{root}assets/icons/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="郭骏 · 交互设计作品集">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}/{path}">
<meta property="og:image" content="{SITE}/assets/og/{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}/assets/og/{og}">
<meta itemprop="image" content="{SITE}/assets/og/{og}">
<link rel="stylesheet" href="{root}assets/css/style.css">
{styles}
<script src="{root}assets/js/navigation.js" defer></script>
<script src="{root}assets/js/music.js" defer></script>
<script src="{root}assets/js/site.js" defer></script>
<script src="{root}assets/js/studio.js" defer></script>
<script src="{root}assets/js/after.js" defer></script>
<script src="{root}assets/js/ai.js" defer></script>
<script src="{root}assets/js/interactions.js" defer></script>
</head>
<body id="top" data-section="{section}">
<audio id="beat" src="{root}assets/studio/gj-beat.mp3" loop preload="none"></audio>
<nav class="nav" aria-label="主导航">{skip}<div class="wide">
  <a class="logo" href="{home}#top" aria-label="郭骏 · 首页">{LOGO}</a>
  <div class="links">
{theme_control}    <button class="nav-sound" type="button" data-audio aria-controls="beat" aria-pressed="false" aria-label="播放背景音乐" hidden>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z"/>
        <path class="muted" d="m16.5 9.75 4.5 4.5m0-4.5-4.5 4.5"/>
        <path class="waves" d="M16 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13"/>
      </svg>
    </button>
    <a class="connect" href="{home}#contact" aria-label="联系我 Contact">Contact {ARROW}</a>
    <button class="menu-open" id="open-menu" type="button" aria-label="打开菜单 Menu" aria-haspopup="dialog" aria-controls="menu" aria-expanded="false" hidden>Menu <i></i></button>
    <noscript><a href="{home}#work">作品</a>　<a href="{home}#about">关于</a></noscript>
  </div>
</div></nav>
<dialog id="menu" aria-label="网站菜单">
  <div class="menu-top"><span class="kicker">Guo Jun · 作品集</span><button type="button" class="menu-close" aria-label="关闭菜单">Close <i></i></button></div>
  <nav aria-label="页面目录">
    <a href="{home}#top">Home <small>首页</small>{ARROW}</a>
    <a href="{home}#work">Selected work <small>精选作品</small>{ARROW}</a>
    <a href="{home}#about">About <small>关于我</small>{ARROW}</a>
    <a href="{home}#after-hours">After hours <small>生活</small>{ARROW}</a>
    <a href="{home}#contact">Contact <small>联系</small>{ARROW}</a>
  </nav>
  <a class="download" href="{root}{PDF}" download>下载作品集 PDF {ARROW}</a>
</dialog>
"""


FOOT = """<footer><div class="wide"><span>© 2026 郭骏 · GUO JUN</span><a href="#top" aria-label="返回顶部">Back to top ↑</a></div></footer>
</body>
</html>
"""


def pages_of(slug):
    """Page stems, e.g. ["p01", "p02", ...]."""
    d = os.path.join(HERE, "assets", "img", slug)
    return sorted(f[:-10] for f in os.listdir(d) if f.endswith("-2000.webp"))


def img(base, stem, alt, sizes, extra=""):
    """Responsive <img>: the browser picks 800 / 1400 / 2000 px by screen width."""
    srcset = ", ".join(f"{base}/{stem}-{w}.webp {w}w" for w in (800, 1400, 2000))
    return (f'<img src="{base}/{stem}-1400.webp" srcset="{srcset}" sizes="{sizes}" alt="{e(alt)}" '
            f'width="2000" height="1125" decoding="async" {extra}>')


def preview(p, root=""):
    """A card only requests a silent clip after deliberate hover."""
    path = f"assets/previews/{p['slug']}.mp4"
    if not os.path.isfile(os.path.join(HERE, path)):
        return ""
    return f' data-preview="{root}{path}"'


def card(p, root=""):
    return f"""    <a class="card {p['slug']}" id="work-{p['slug']}" data-origin="精选作品" href="{root}projects/{p['slug']}.html" data-reveal>
      <div class="thumb"{preview(p, root)}>{img(root + "assets/img/" + p['slug'], "p01", "", "(max-width:760px) 190vw, (max-width:1600px) 95vw, 1500px", 'loading="lazy"')}
        <span class="count">{p['no']} / {len(PROJECTS):02d}</span><span class="go">查看项目 {ARROW}</span>
      </div>
      <div class="no">{e(p['kind'])}</div>
      <h3>{e(p['name'])}<span class="circle">{ARROW}</span></h3>
      <div class="sub">{e(p['sub'])}</div>
    </a>
"""


def ai_images(p, slide):
    label, caption, images, *layout = slide
    base = "../assets/ai/" + p["slug"] + "/"
    style = layout[0] if layout else "single"
    if style.endswith(".mp4"):
        return (f'<video controls playsinline preload="none" poster="{base}{images}" '
                f'aria-label="{e(caption)}" src="{base}{style}"></video>')
    parts = []
    for i, filename in enumerate(images.split(), 1):
        src = base + filename
        alt = f"{label} · 图 {i}"
        priority = 'fetchpriority="high"' if slide == p['slides'][0] else 'loading="lazy"'
        image = f'<img {priority} decoding="async" src="{src}" alt="{e(alt)}">'
        image = f'<a href="{src}" data-lb title="点击放大">{image}</a>'
        parts.append(image)
    return f'<div class="ai-media {style}">{"".join(parts)}</div>'


def ai_title(p):
    title = e(p["name"])
    if p.get("status"):
        title += f' <small class="status">{e(p["status"])}</small>'
    return title


def rule_demo():
    """A local illustration of the one-to-two change from the team demo."""
    return """<div class="rule-demo">
      <div class="rule-controls">
        <div class="kicker">Style Draw / 规则试玩</div>
        <h2>把一次机会改成两次。</h2>
        <p>先看玩家端的预览，再确认修改。</p>
        <fieldset><legend>每人可抽奖次数</legend>
          <label><input type="radio" name="limit" value="1" checked>1 次</label>
          <label><input type="radio" name="limit" value="2">2 次</label>
        </fieldset>
        <div class="rule-actions"><button type="button" data-apply disabled>确认修改</button><button type="button" data-reset>重置</button></div>
      </div>
      <div class="rule-mobile">
        <div class="kicker">玩家端 · <span data-state>当前规则</span></div>
        <div class="rule-tickets" aria-hidden="true"><i>01</i><i hidden>02</i></div>
        <p data-count aria-live="polite">还可抽奖 1 次</p>
        <button type="button" data-draw>模拟使用一次</button>
      </div>
    </div>"""


def build_ai(i, p):
    controls, frames = [], []
    for j, slide in enumerate(p["slides"]):
        target = f"frame-{j}"
        video = slide[-1].endswith(".mp4")
        icon = "▶ " if video else ""
        frames.append(f'<figure class="ai-frame" id="{target}">{ai_images(p, slide)}'
                      f'<figcaption>{e(slide[1])}</figcaption></figure>')
        controls.append(f'<button type="button" aria-controls="{target}" aria-pressed="{str(j == 0).lower()}">'
                        f'{icon}{e(slide[0])}</button>')
    if p['slug'] == 'style-draw':
        target = f"frame-{len(frames)}"
        controls.append(f'<button type="button" aria-controls="{target}" aria-pressed="false">规则试玩</button>')
        frames.append(f'<figure class="ai-frame" id="{target}">{rule_demo()}'
                      '<figcaption>根据团队演示提炼的交互示例，仅在本页模拟次数变化，不会发布活动。</figcaption></figure>')
    text = "".join(f'<h2>{e(title)}</h2><p>{e(body)}</p>' for title, body in p["process"])
    if "related" in p:
        slug, label = p["related"]
        text += f'<a class="ai-related" id="research" data-origin="雨夜点单" href="../projects/{slug}.html">{e(label)} →</a>'
    previous_link = '<a data-return href="../ai.html"><span>← 返回</span><b>AI 专栏</b></a>'
    if i:
        prev = AI_WORKS[i - 1]
        previous_link = f'<a href="{prev["slug"]}.html"><span>← 上一个</span><b>{e(prev["name"])}</b></a>'
    if i + 1 < len(AI_WORKS):
        nxt = AI_WORKS[i + 1]
        next_link = f'<a class="next" href="{nxt["slug"]}.html"><span>下一个 →</span><b>{e(nxt["name"])}</b></a>'
    else:
        next_link = '<a class="next" href="../ai.html"><span>浏览全部 →</span><b>Creative Lab</b></a>'
    path = f"ai/{p['slug']}.html"
    out = head(p["name"] + " · 郭骏 AI 作品", "../", desc=p["intro"], path=path) + f"""
<main class="wrap ai-case">
  <a class="back" href="../ai.html">← AI 专栏</a>
  <header>
    <div class="kicker">{e(p["kind"])}</div>
    <h1>{ai_title(p)}</h1>
    <p>{e(p["intro"])}</p>
  </header>
  <div class="ai-body">
    <div class="ai-gallery">
      <div class="ai-switch" role="group" aria-label="选择项目画面" hidden>{''.join(controls)}</div>
      <div class="ai-stage pages" aria-live="polite">{''.join(frames)}</div>
    </div>
    <div class="ai-copy">{text}<div class="ai-tools">{e(p['tools'])}</div></div>
  </div>
  <div class="pn">
    {previous_link}
    {next_link}
  </div>
</main>
""" + FOOT
    with open(os.path.join(HERE, path), "w", encoding="utf-8") as f:
        f.write(out)


def build_ai_index():
    cards = []
    for i, p in enumerate(AI_WORKS, 1):
        art = f"assets/ai/{p['slug']}/{p['slides'][0][2]}"
        cards.append(f"""    <a class="card" id="lab-{p['slug']}" data-origin="AI 专栏" href="ai/{p['slug']}.html" data-reveal>
      <div class="thumb"{preview(p)}><img src="{art}" alt="" width="1600" height="900"><span class="go">查看项目 {ARROW}</span></div>
      <div class="no">{i:02d} · {e(p['kind'])}</div>
      <h2><span>{ai_title(p)}</span><span class="circle">{ARROW}</span></h2>
      <div class="sub">{e(p['intro'])}</div>
      <div class="tags"><span>{e(p['tools'])}</span></div>
    </a>""")
    out = head("AI 创作专栏 · 郭骏", "", desc="衣橱风格局、双语面谈室与 BREAD CAFE 雨夜点单。", path="ai.html") + f"""
<main class="lab"><div class="wrap">
  <a class="back" href="index.html#ai">← 返回作品集</a>
  <div class="sec-title"><h1 lang="en">Creative Lab<sup>({len(cards):02d})</sup></h1><span>AI 创作专栏</span></div>
  <div class="grid">{''.join(cards)}</div>
</div></main>
""" + FOOT
    with open(os.path.join(HERE, "ai.html"), "w", encoding="utf-8") as f:
        f.write(out)


# An album sleeve and one short note for each side of life outside the studio.
TRACKS = [
    ("music", "J-pop", "藤井风", "耳机里常放着藤井风。写代码时听的是旋律，起身跳舞时，同一首歌里最先听到的就变成了鼓点。"),
    ("dance", "Dance", "K-pop / Hip-hop", "跳 K-pop 时喜欢跟着编舞抠细节，跳 Hip-hop 时更享受踩着拍子自由发挥。做动效时，我也会琢磨哪里该停半拍。"),
    ("play", "Gaming", "3A / MOBA / 建造", "《英雄联盟》从 S3 玩到现在。打完团，我也会去《艾尔登法环》探路，或是回《幻兽帕鲁》盖基地。"),
    ("life", "Everyday", "猫和面包", "喜欢橙色、猫和面包。工作室里有只橘猫抱枕，茶几上放着面包，连我的 VR 练习空间也叫 BREAD CAFE。"),
]


def after_hours():
    covers, notes = [], []
    for i, (key, name, subtitle, note) in enumerate(TRACKS):
        covers.append(f'<img data-cover="{key}" src="assets/sleeves/{key}.svg" alt="" loading="lazy" width="600" height="600">')
        archive = (f'<a class="log-open" id="open-log" href="#game-log" aria-haspopup="dialog" aria-controls="game-log">'
                   f'查看我的游戏存档 {ARROW}</a>') if key == "play" else ""
        notes.append(f'''        <details class="track" id="track-{key}" name="sides"{" open" if i == 0 else ""}>
          <summary><small>0{i+1}</small><strong>{e(name)}</strong><span>{e(subtitle)}</span></summary>
          <p>{e(note)}{archive}</p>
        </details>''')
    return f'''  <section id="after-hours" class="wide section off" aria-labelledby="after-title">
    <div class="index-label">04 / 工作之外</div>
    <h2 id="after-title">After hours<i>.</i></h2>
    <div class="collection">
      <div class="player">
        <div class="album" aria-hidden="true"><div class="disc"><b>GJ</b></div>{''.join(covers)}</div>
        <button class="listen" data-audio type="button" aria-pressed="false" hidden>
          <span class="listen-icon"></span><span class="listen-label">播放本站原创节拍</span>
          <span class="bpm">120 BPM</span>
        </button>
      </div>
      <div class="tracks">
{chr(10).join(notes)}
        <button class="try-beat" id="open-rhythm" type="button" hidden>跟着节拍，试试一个八拍 {ARROW}</button>
      </div>
    </div>
{game_log()}
    <dialog id="rhythm" aria-labelledby="rhythm-title">
      <button class="beat-close" type="button" aria-label="关闭节拍挑战">×</button>
      <span class="kicker">Guo Jun / 120 BPM</span>
      <h3 id="rhythm-title">来个八拍<i>.</i></h3>
      <p class="beat-feedback" aria-live="polite">先听四拍，再跟着圆点按空格或点橙色按钮。</p>
      <div class="beat-row" aria-hidden="true">{"<i></i>"*8}</div>
      <button class="beat-hit" type="button">开始</button>
    </dialog>
  </section>'''


def build_index():
    def rows(items):
        return "\n".join(f'<div><b>{e(a)}</b><span>{e(b)}</span></div>' for a, b in items)

    # Coordinates use the 1120 x 560 room camera. Sprites share the furniture sheet per theme.
    with open(os.path.join(HERE, "assets/studio/layout.json"), encoding="utf8") as f:
        layout = json.load(f)

    def rect(x, y, w, h):
        return f"left:{x/11.2:.5f}%;top:{y/5.6:.5f}%;width:{w/11.2:.5f}%;height:{h/5.6:.5f}%"

    def room(prefix):
        priority = "low" if prefix else "auto"

        def image(name, style="", cls=""):
            path = f"assets/studio/{prefix}{name}"
            return (f'<img class="{cls}" style="{style}" data-src="{path}-1120.webp" '
                    f'data-srcset="{path}-1120.webp 1120w, {path}-2240.webp 2240w" '
                    'sizes="(max-width:760px) 101vw, (max-height:800px) and (pointer:fine) min(83vw,116svh), '
                    '(max-aspect-ratio:13/10) 89vw, min(81vw,120svh,1320px)" '
                    f'fetchpriority="{priority}" alt="" draggable="false">')

        def piece(key, effect=""):
            if key == "seat":
                x,y,w,h = layout["chair"]
                sprite = image("swivel", cls="seat-frames")
            else:
                x,y,w,h,u,v = layout["tiles"][key]
                width = layout["size"][0]
                sprite = image("furniture", f"left:{-100*u/w:.5f}%;top:{-100*v/h:.5f}%;width:{100*width/w:.5f}%")
            return (f'<div class="part p-{key}" style="{rect(x,y,w,h)}">'
                    f'<div class="slice">{sprite}</div>{effect}</div>')

        def plane(key, content):
            return f'<div class="layer {key}">{content}</div>'

        skyline = '''<svg class="sky-fx" viewBox="0 0 1120 560">
          <path class="tower-glint" d="M325 78Q326 96 341 98Q326 100 325 118Q323 100 309 98Q323 96 325 78"/>
          <path class="comet" d="M-80 14L0 0-12 5Z"/>
          <circle class="halo" cx="469" cy="162" r="20"/>
        </svg>'''
        editor = '''<div class="editor">
          <svg viewBox="0 0 140 76" fill="none" stroke-width="4" stroke-linecap="round">
            <circle fill="#ff8050" cx="11" cy="10" r="3"/><circle fill="#ffcb78" cx="21" cy="10" r="3"/>
            <circle fill="#94dbbc" cx="31" cy="10" r="3"/>
            <path stroke="#ff9667" d="M14 25h18m8 0h36"/><path stroke="#fff1d6" d="M24 37h22m9 0h35"/>
            <path stroke="#a6ebd1" d="M24 49h11m8 0h23m8 0h36"/><path stroke="#ff9667" d="M14 61h8"/>
            <path class="caret" stroke="#fff" d="M31 57v8"/>
          </svg>
        </div>'''
        steam = '''<svg class="steam" viewBox="0 0 40 44" fill="none">
          <path d="M10 40C-1 26 24 24 11 7"/><path d="M20 41C11 25 32 21 20 3"/>
          <path d="M29 42C21 31 42 19 30 12"/>
        </svg>'''
        vinyl = '<div class="groove"></div><div class="waveform"><b></b><b></b><b></b><b></b><b></b></div>'
        poster = (f'<img class="scene-poster" src="assets/studio/{prefix}preview.webp" '
                  'alt="" width="1120" height="560" fetchpriority="high">')
        return "\n".join([
            poster, image("empty", cls="layer empty"), image("room", cls="layer room"),
            plane("sky", skyline),
            plane("ideas", piece("board") + piece("vinyl",vinyl) + piece("poster")),
            plane("lounge", piece("couch") + piece("lantern") + piece("toast") + piece("cat") +
                  piece("pastry") + piece("mug",steam)),
            plane("desk", piece("bench") + '<div class="reading-light"></div>' + editor +
                  piece("bell") + piece("vr") + piece("seat")),
            plane("garden", piece("plant") + piece("cart") + piece("pad"))
        ])

    # Camera-space targets follow each object's resting position, not its reactions.
    def target(name, label, bounds, link="", mode=""):
        tag = "a" if link else "button"
        attr = f'href="{link}"' if link else 'type="button"'
        if link:
            attr += f' id="room-{name}" data-origin="工作室"'
        if name == "pad":
            attr += ' aria-haspopup="dialog" aria-controls="game-log"'
        if name in ("lantern", "lamp"):
            attr += ' aria-pressed="false"'
        kind = f"pin {mode}-pin" if link else "prop-control"
        caption = f'<span>{e(label)}</span>' if link else ""
        # Center each target so touch screens can enlarge it without moving the pin.
        x, y, w, h = bounds
        return (f'<{tag} class="{kind}" data-object="{name}" style="{rect(x+w/2, y+h/2, w, h)}" '
                f'{attr} aria-label="{e(label)}">{caption}</{tag}>')

    hotspots = [
        target("window", "点亮东京塔", (283, 92, 222, 144)),
        target("lantern", "摇一摇落地灯", (220, 152, 78, 104)),
        target("toast", "摸摸小面包抱枕", (281, 275, 84, 80)),
        target("pastry", "面包 · BREAD CAFE", (212, 352, 116, 62), "projects/bread-cafe.html", "day"),
        target("cat", "橘猫 · 生活", (381, 260, 104, 97), "#track-life", "night"),
        target("board", "摇一摇灵感板", (604, 76, 162, 115)),
        target("lamp", "点亮台灯", (583, 192, 85, 105)),
        target("bell", "摇一摇桌上的铃铛", (630, 275, 44, 48)),
        target("monitor", "电脑 · 试玩交互原型", (670, 192, 155, 98), "ai/style-draw.html#frame-6", "day"),
        target("seat", "转动工作椅", (622, 336, 120, 134)),
        target("vinyl", "黑胶 · 我的音乐", (790, 73, 108, 108), "#track-music", "night"),
        target("poster", "海报 · 跳舞", (916, 77, 136, 108), "#track-dance", "night"),
        target("plant", "轻摇绿植", (904, 185, 173, 189)),
        target("vr", "VR 头显 · 精选作品", (821, 271, 85, 72), "#work", "day"),
        target("pad", "手柄 · 游戏存档", (874, 372, 105, 72), "#game-log", "night")
    ]

    out = head("郭骏 · 交互设计作品集", "") + f"""
<main>
  <header class="hero">
    <div class="wide">
      <div class="hero-top">
        <div class="location">Interaction Designer<br><span>Tokyo, JP</span> <time id="tokyo"></time></div>
        <h1><span class="sr-only">郭骏 · 交互设计作品集。</span>我是郭骏，交互设计师<i>。</i><br>喜欢把灵感做成能玩的原型<i>。</i></h1>
      </div>
      <div class="stage">
        <div class="studio" role="group" aria-label="我的东京工作室，点房间里的物件探索">
          <div class="scene day" aria-hidden="true">{room("")}</div>
          <div class="scene night" aria-hidden="true">{room("night-")}</div>
          <div class="spots">{''.join(hotspots)}</div>
        </div>
      </div>
      <div class="headline" lang="en"><a href="#work">I design<i>.</i></a> <a id="code" data-origin="工作室" href="ai.html">I code<i>.</i></a> <a href="#track-dance">I dance<i>.</i></a></div>
      <div class="hero-bottom">
        <span class="index-label">01 / 郭骏 · Portfolio 2026</span>
        <button class="sound" type="button" data-audio aria-label="播放本站原创节拍" aria-pressed="false" hidden><span class="equalizer" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></span><span class="sound-state">Sound off</span></button>
        <div class="beat-status" role="status" hidden>
          <span class="beat-track" aria-hidden="true"></span>
          <span class="beat-title">Sound off</span>
        </div>
        <button class="explode" type="button" aria-pressed="false" hidden>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5"/></svg>
          <span>拆分场景</span>
        </button>
        <a href="#work" aria-label="向下浏览作品">Scroll to explore <span>↓</span></a>
      </div>
    </div>
  </header>

  <section class="section wide" id="work" aria-labelledby="work-title" tabindex="-1">
    <div class="heading" data-reveal>
      <div><div class="index-label">02 / 精选作品</div>
        <h2 id="work-title">Selected work<sup>({len(PROJECTS):02d})</sup></h2>
      </div>
      <p>让每个人，都能按自己的节奏表达。<br>我用实体产品、AR 和 VR，探索交流与康复中的设计。</p>
    </div>
    <div class="grid">
{''.join(card(p) for p in PROJECTS)}    </div>
    <div id="ai">
      <a id="lab-link" data-origin="作品集" href="ai.html"><span class="kicker">Creative Lab</span> AI 创作专栏 <span class="total">({len(AI_WORKS):02d})</span> {ARROW}</a>
    </div>
  </section>
  <section class="section wide" id="about" aria-labelledby="about-title">
    <div class="about-side">
      <div class="index-label">03 / 关于我</div>
      <h2 id="about-title">About<i>.</i></h2>
      <h3>郭骏 <span>Guo Jun</span></h3>
      <p>从深圳到东京，从工业设计到媒体设计。我是个喜欢跟人打交道的 ESFP，也喜欢把访谈里听到的细节写进原型。</p>
      <p>比如，在虚拟咖啡店里，想说话的人可以开口，还没准备好的人也能让店员再等一会儿。</p>
      <a class="prototype" id="prototype" data-origin="关于我" href="ai/style-draw.html#frame-1">看一次 Vibe Coding 实践 {ARROW}</a>
      <a class="download" href="{PDF}" download>下载作品集 PDF {ARROW}</a>
    </div>
    <div class="bio">
      <div data-reveal><h3>教育背景</h3><div class="rows">{rows(ABOUT['education'])}</div></div>
      <div data-reveal><h3>工作经历</h3><div class="rows">{rows(ABOUT['experience'])}</div></div>
      <div data-reveal><h3>专业技能</h3><div class="rows">{rows(ABOUT['skills'])}</div></div>
      <div data-reveal><h3>荣誉经历</h3><div class="rows">{rows(ABOUT['awards'])}</div></div>
    </div>
  </section>
{after_hours()}
  <section id="contact" class="contact" aria-labelledby="contact-title">
    <div class="wide">
      <div class="index-label">05 / 联系我</div>
      <h2 id="contact-title" data-reveal>Let’s talk<i>.</i></h2>
      <p>正在寻找 UI/UX 与交互设计实习，欢迎联系我。</p>
      <a class="email" href="mailto:{EMAIL}">{EMAIL} {ARROW}</a>
      <a class="download" href="{PDF}" download>下载作品集 PDF {ARROW}</a>
    </div>
  </section>
</main>
""" + FOOT
    with open(os.path.join(HERE, "index.html"), "w", encoding="utf-8") as f:
        f.write(out)

def video_block(v):
    if not v:
        return ""
    if v.startswith("BV"):
        src = f"https://player.bilibili.com/player.html?bvid={v}&autoplay=0&high_quality=1"
        return f'<div class="video" id="video" data-reveal><div class="frame"><iframe title="项目演示视频" src="{src}" allowfullscreen loading="lazy"></iframe></div></div>'
    return f'<div class="video" id="video" data-reveal><a class="link" href="{e(v)}" target="_blank" rel="noopener"><span>▶ 观看演示视频</span><span class="url">{e(v)}</span></a></div>'


def build_project(i, p):
    imgs = pages_of(p["slug"])
    prev_p = PROJECTS[i - 1] if i > 0 else None
    next_p = PROJECTS[i + 1] if i < len(PROJECTS) - 1 else None
    pis = "\n".join(
        f'<div class="{"a" if k == 2 else ""}" data-reveal style="--d:{k * 45}ms"><div class="k">{a}</div><h3>{e(b)}</h3><p>{e(c)}</p></div>'
        for k, (a, b, c) in enumerate(p["pis"])
    )
    chapters = dict(p.get("chapters", []))
    gallery = "\n".join(
        f'<a href="../assets/img/{p["slug"]}/{f}-2000.webp" data-lb data-reveal'
        + (f' id="ch{n}" class="chap"' if n in chapters else "")
        + ">" + img("../assets/img/" + p["slug"], f, f"{p['name']} 第 {n} 页", "(max-width:960px) 94vw, (max-width:1360px) 72vw, 1000px", 'loading="lazy"') + "</a>"
        for n, f in enumerate(imgs[1:], 2)
    )
    toc = '<a href="#overview"><i>00</i>项目概览</a>'
    if p["video"]:
        toc += '<a href="#video"><i>▶</i>演示视频</a>'
    toc += "".join(f'<a href="#ch{n}"><i>{k:02d}</i>{e(name)}</a>' for k, (n, name) in enumerate(p.get("chapters", []), 1))
    pn = ""
    pn += f'<a href="{prev_p["slug"]}.html"><span>← 上一个</span><b>{e(prev_p["name"])}</b></a>' if prev_p else '<span></span>'
    pn += f'<a class="next" href="{next_p["slug"]}.html"><span>下一个 →</span><b>{e(next_p["name"])}</b></a>' if next_p else '<a class="next" href="../index.html#work"><span>返回 →</span><b>全部作品</b></a>'
    out = head(f"{p['name']} · 郭骏作品集", "../", desc=f"{p['name']}：{p['sub']}。{p['pis'][2][2]}", og=f"og-{p['slug']}.jpg", path=f"projects/{p['slug']}.html") + f"""
<div class="progress"><span></span></div>
<main class="p-hero"><div class="wrap">
  <a class="back" href="../index.html#work">← 全部作品</a>
  <div class="kicker" data-reveal>{p['no']} · {e(p['kind'])}</div>
  <h1 data-reveal>{e(p['name'])}</h1>
  <div class="sub" data-reveal style="--d:40ms">{e(p['sub'])}</div>
  <div class="facts" data-reveal style="--d:80ms">
    <div><b>周期</b>{e(p['period'])}</div>
    <div><b>性质</b>{e(p['nature'])}</div>
    <div><b>工具</b>{e(p['tools'])}</div>
    <div><b>我负责</b>{e(p['role'])}</div>
  </div>
  <div class="p-cover">{img("../assets/img/" + p['slug'], imgs[0], p['name'] + " 封面", "(max-width:1360px) 92vw, 1230px", 'fetchpriority="high"')}</div>
  <div class="pis" id="overview">{pis}</div>
{video_block(p["video"])}
  <div class="cs">
    <nav class="toc" aria-label="项目目录"><div class="t">目录 · CONTENTS</div>{toc}</nav>
    <div class="pages"><div class="label">项目详情 · 共 {len(imgs) - 1} 页 · 点击放大后可左右翻页</div>
{gallery}
    </div>
  </div>
  <div class="pn" data-reveal>{pn}</div>
</div></main>
""" + FOOT
    with open(os.path.join(HERE, "projects", f"{p['slug']}.html"), "w", encoding="utf-8") as f:
        f.write(out)


if __name__ == "__main__":
    os.makedirs(os.path.join(HERE, "projects"), exist_ok=True)
    build_index()
    os.makedirs(os.path.join(HERE, "ai"), exist_ok=True)
    build_ai_index()
    for i, p in enumerate(AI_WORKS):
        build_ai(i, p)
    for i, p in enumerate(PROJECTS):
        build_project(i, p)
    print(f"built {len(PROJECTS)} original projects + {len(AI_WORKS)} AI projects")
