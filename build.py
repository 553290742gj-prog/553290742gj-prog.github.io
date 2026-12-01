"""Generate the static portfolio site (index + one page per project).

Edit PROJECTS / ABOUT below, then run:  python build.py
Page images live in assets/img/<slug>/pNN-{800,1400,2000}.webp (make_webp.py builds them from the PDF export).
To add a video, set "video" to a Bilibili BV id (embedded) or a URL (shown as a link).
"""
import html
import os

HERE = os.path.dirname(os.path.abspath(__file__))
EMAIL = "553290742@qq.com"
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
DESC = "郭骏的交互设计作品集：用户研究、交互设计、AR / VR 原型，4 个关注交流与康复的项目。"


def head(title, root, desc=DESC, og="og.jpg", path=""):
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#1C1B1A">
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
<script src="{root}assets/js/site.js" defer></script>
</head>
<body>
<nav class="nav"><div class="wrap">
  <a class="logo" href="{root}index.html" aria-label="郭骏 · 首页"><svg viewBox="3 8 92 57" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="8.5"><path d="M47.4 17.6 A24 24 0 1 0 54.6 44.2 V37 H40"/><path d="M90 12 V46 A14 14 0 0 1 62 46 V42"/></g></svg><i></i><b>郭骏</b><span>GUO JUN</span></a>
  <div class="links"><a href="{root}index.html#work">作品</a><a href="{root}index.html#about">关于</a><a href="{root}index.html#contact">联系</a></div>
</div></nav>
"""


FOOT = """<footer><div class="wrap"><span>© 郭骏 GJ</span><span>UI/UX Designer &amp; Product Designer</span></div></footer>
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


def card(p, root=""):
    return f"""    <a class="card" href="{root}projects/{p['slug']}.html" data-reveal style="--d:{(int(p['no'])-1)%2*120}ms">
      <div class="thumb">{img(root + "assets/img/" + p['slug'], "p01", p['name'], "(max-width:820px) 100vw, 560px", 'loading="lazy" style="view-transition-name:cover-' + p['slug'] + '"')}<span class="go">查看项目 →</span></div>
      <div class="bar" style="background:{p['accent']}"></div>
      <div class="no" style="color:{p['accent']}">{p['no']} · {e(p['kind'])}</div>
      <h3>{e(p['name'])}</h3>
      <div class="sub">{e(p['sub'])}</div>
      <div class="tags"><span>{e(p['tags'])}</span><span>{e(p['period'])}</span></div>
    </a>
"""


def build_index():
    rows = lambda items: "\n".join(f'<div><b>{e(a)}</b><span>{e(b)}</span></div>' for a, b in items)
    out = head("郭骏 · 交互设计作品集", "") + f"""
<header class="hero"><div class="wrap">
  <div class="kicker" data-reveal>Portfolio · Selected Works</div>
  <h1 data-split>交互设计作品集</h1>
  <div class="en" data-reveal style="--d:500ms">Interaction &amp; UX Design</div>
  <p class="intro" data-reveal style="--d:650ms">我是郭骏，UI/UX 与交互设计方向。四个项目都关注交流与康复中的弱势群体：从用户研究出发，用交互设计、实体原型与 AR / VR 技术，设计让人敢于参与的体验。</p>
  <div class="meta" data-reveal style="--d:750ms"><span>UX 用户体验设计</span><span>UI 设计规范</span><span>数据分析</span><span>交互框架构建</span></div>
  <div style="margin-top:36px;display:flex;gap:12px;flex-wrap:wrap;--d:850ms" data-reveal>
    <a class="btn solid" href="#work">查看作品 ↓</a>
    <a class="btn" href="{PDF}" download>下载 PDF 作品集</a>
  </div>
</div></header>

<section class="section" id="work"><div class="wrap">
  <div class="sec-title" data-reveal><h2>作品</h2><span>WORKS</span></div>
  <div class="grid">
{''.join(card(p) for p in PROJECTS)}  </div>
</div></section>

<section class="section" id="about" style="padding-top:0"><div class="wrap">
  <div class="sec-title" data-reveal><h2>关于</h2><span>ABOUT</span></div>
  <div class="about">
    <div data-reveal><h4>教育背景</h4><div class="rows">{rows(ABOUT['education'])}</div>
         <h4 style="margin-top:32px">工作经历</h4><div class="rows">{rows(ABOUT['experience'])}</div></div>
    <div data-reveal style="--d:120ms"><h4>专业技能</h4><div class="rows">{rows(ABOUT['skills'])}</div></div>
    <div style="grid-column:1/-1" data-reveal><h4>荣誉经历</h4><div class="rows">{rows(ABOUT['awards'])}</div></div>
  </div>
</div></section>

<section class="contact" id="contact"><div class="wrap">
  <div data-reveal><div class="kicker" style="color:#8D877F">Contact</div><h2>正在寻找 UI/UX · 交互设计实习</h2><p>欢迎通过邮件联系：{EMAIL}</p></div>
  <div style="display:flex;gap:12px;flex-wrap:wrap">
    <a class="btn" href="mailto:{EMAIL}">发送邮件</a>
    <a class="btn" href="{PDF}" download>下载 PDF 作品集</a>
  </div>
</div></section>
""" + FOOT
    with open(os.path.join(HERE, "index.html"), "w", encoding="utf-8") as f:
        f.write(out)


def video_block(v):
    if not v:
        return ""
    if v.startswith("BV"):
        src = f"https://player.bilibili.com/player.html?bvid={v}&autoplay=0&high_quality=1"
        return f'<div class="video"><div class="frame"><iframe src="{src}" allowfullscreen loading="lazy"></iframe></div></div>'
    return f'<div class="video"><a class="link" href="{e(v)}" target="_blank" rel="noopener"><span>▶ 观看演示视频</span><span style="color:var(--muted);font-size:13px">{e(v)}</span></a></div>'


def build_project(i, p):
    imgs = pages_of(p["slug"])
    prev_p = PROJECTS[i - 1] if i > 0 else None
    next_p = PROJECTS[i + 1] if i < len(PROJECTS) - 1 else None
    pis = "\n".join(
        f'<div class="{"a" if k == 2 else ""}" data-reveal style="--d:{k * 110}ms"><div class="k">{a}</div><h3>{e(b)}</h3><p>{e(c)}</p></div>'
        for k, (a, b, c) in enumerate(p["pis"])
    )
    chapters = dict(p.get("chapters", []))
    gallery = "\n".join(
        f'<a href="../assets/img/{p["slug"]}/{f}-2000.webp" data-lb'
        + (f' id="ch{n}" class="chap"' if n in chapters else "")
        + ">" + img("../assets/img/" + p["slug"], f, f"{p['name']} 第 {n} 页", "(max-width:1100px) 100vw, 880px", 'loading="lazy"') + "</a>"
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
<div class="progress" style="--accent:{p['accent']}"><span></span></div>
<main class="p-hero" style="--accent:{p['accent']}"><div class="wrap">
  <a class="back" href="../index.html#work">← 全部作品</a>
  <div class="kicker" style="margin-top:28px;color:{p['accent']}" data-reveal>{p['no']} · {e(p['kind'])}</div>
  <h1 data-split>{e(p['name'])}</h1>
  <div class="sub" data-reveal style="--d:300ms">{e(p['sub'])}</div>
  <div class="facts" data-reveal style="--d:420ms">
    <div><b>周期</b>{e(p['period'])}</div>
    <div><b>性质</b>{e(p['nature'])}</div>
    <div><b>工具</b>{e(p['tools'])}</div>
    <div><b>我负责</b>{e(p['role'])}</div>
  </div>
  <div class="p-cover">{img("../assets/img/" + p['slug'], imgs[0], p['name'] + " 封面", "(max-width:1180px) 100vw, 1116px", 'fetchpriority="high" style="view-transition-name:cover-' + p['slug'] + '"')}</div>
  <div class="pis" id="overview">{pis}</div>
  <div id="video" data-reveal>{video_block(p['video'])}</div>
  <div class="cs">
    <nav class="toc"><div class="t">目录 · CONTENTS</div>{toc}</nav>
    <div class="pages"><div class="label">项目详情 · 共 {len(imgs) - 1} 页 · 点击放大，可用 ← → 翻页</div>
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
    for i, p in enumerate(PROJECTS):
        build_project(i, p)
    print("built index + %d project pages" % len(PROJECTS))
