"""Generate the static portfolio site (index + one page per project).

Edit PROJECTS / ABOUT below or AI_WORKS in ai_works.py, then run:  python build.py
Use --lang zh or --lang ja to rebuild only one language.
Page images live in assets/img/<slug>/pNN-{800,1400,2000}.webp (make_webp.py builds them from the PDF export).
To add a video, set "video" to a Bilibili BV id (embedded) or a URL (shown as a link).
"""
import argparse
import hashlib
import html
import json
import os
import re
from functools import lru_cache
from pathlib import Path
import ar_studies
import case_stories
from ai_works import AI_WORKS, STYLE_DRAW_TESTS
import loft
import ui_works
from game_log import game_log
from project_notes import render_note
from board_captions import BOARDS

HERE = os.path.dirname(os.path.abspath(__file__))
EMAIL = "553290742gj@gmail.com"
PDF = "assets/pdf/guo-jun-portfolio-zh.pdf"
CV = "assets/pdf/guo-jun-cv.pdf"

PROJECTS = [
    {
        "slug": "bread-cafe", "no": "01", "accent": "#4E6352",
        "cover": ("VR / UX RESEARCH", "VR 点单练习"),
        "contribution": ("访谈与交互设计", "Unity 实机"),
        "summary": "为有口吃困扰的成年人设计的咖啡店。可以暂停、打字，或只改听错的那一项。",
        "evidence": ("点单便签", "在 Unity 初版里，店员听错一次，整单都得重说。我后来分开保存饮品和温度，这样只改冷热就行。真人试用尚未开展。", "实机与试用计划"),
        "try": "核对一杯冰咖啡",
        "name": "BREAD CAFE", "sub": "面向成人口吃者的分级 VR 交流练习空间",
        "kind": "VR / UX RESEARCH", "tags": "用户研究 · 交互设计 · Unity",
        "period": "2026.05 — 2026.11", "nature": "个人研究项目（硕士课题）",
        "tools": "Figma · Unity URP · Blender",
        "role": "从访谈中梳理交流压力，设计点单流程与界面，在 Unity 中搭建场景和桌面原型。",
        "decisions": [
            (7, "访谈洞察", "沉默的时候，也会有压力", "有人担心让店员等太久，有人担心对方没听懂。我把这两种顾虑分别落实到等待和确认环节。"),
            (15, "点单便签", "只改听错的那一项", "我把店员听到的饮品和冷热写在便签上。即使温度听错了，点一下就能改好，已经说清楚的部分会保留。"),
            (16, "暂停与继续", "让练习者决定何时继续", "点「等一下」后，店员会回应「好，准备好再继续」。没有倒计时，想换成文字也可以接着点单。"),
        ],
        "video": None,
        "chapters": [(3, "研究与洞察"), (8, "定义与原则"), (12, "原型与设计"), (18, "验证与规划")],
    },
    {
        "slug": "speechplay", "no": "02", "accent": "#3B7A61",
        "cover": ("PRODUCT / UX DESIGN", "可拼搭的训练轨道"),
        "contribution": ("产品与界面设计", "工作坊实录"),
        "summary": "孩子吹气带动小球，老师可以换掉其中一段弯道，调整下一轮练习的难度。",
        "zh_sub": "儿童口肌训练教具与老师端应用",
        "evidence": ("工作坊观察", "试用时，孩子调整口型后吹动了小球。老师当场能看见球停在哪儿，回顾整组练习时却需要记录。", "看早期记录页"),
        "try": "拼一段木轨",
        "trailer": ("实物演示", "工作坊实录 · 木质轨道与可拆挡板", "工作坊里的轨道拼搭与试跑"),
        "name": "SPEECHPLAY UNIVERSE", "sub": "让老师现场调整难度的儿童口肌训练轨道",
        "kind": "PRODUCT / UX DESIGN", "tags": "产品设计 · 实物原型 · APP",
        "period": "2024.11 — 2025.04", "nature": "个人项目",
        "tools": "Rhino · Arduino · 3D 打印 · Figma",
        "role": "访谈康复师，制作纸板模型与可操作的实物关卡，设计配套应用并组织试用。",
        "feature": ("实物原型与试用", "这条路走不通，就换一条。", "试跑纸板原型时，我发现老师很难临时调整难度。第二版里，我给轨道加了岔路和可拆的障碍，老师可以当场重新拼一条路。", 25, "试用现场，一双手正把橙色障碍装到木质轨道上"),
        "decisions": [
            (14, "关卡迭代", "一个动作，一种玩法", "我分别为唇力、舌力和呼吸设计了三种关卡。先用纸板和小球跑通操作，再把关卡做成能反复拼搭的实物。"),
            (18, "触觉反馈", "什么时候可以松力？", "探头把压力变化转成振动。力度不足时给出轻微提示，达到设定值就停止振动，让孩子能感觉到变化。"),
            (25, "现场试用", "用小球看见一次尝试", "在吹气关卡，孩子调整口型后能把小球吹动。老师一边看球走到了哪里，一边在配套应用中查看记录。"),
        ],
        "video": "https://www.bilibili.com/video/BV1Zj7wzcERc/",
        "chapters": [(3, "研究与洞察"), (10, "设计与迭代"), (15, "方案与测试")],
    },
    {
        "slug": "ar-soul", "no": "03", "accent": "#C2651A",
        "cover": ("MOBILE AR", "和 Pato 拍张照"),
        "contribution": ("AR 体验与角色设计", "早期试拍与新版动作"),
        "summary": "一个人也能去寻宝。跟掌机向导 Pato 合张影，或者给下一位路过的人留封信。",
        "evidence": ("第一项任务", "试拍时，有人担心寻宝太难，也有人不清楚出门后要做什么。我把合影本身算作一次寻宝，拍完就可以结束。", "看后续任务"),
        "try": "和向导拍张合影",
        "trailer": ("新旧对照", "街头实拍是早期版本，00:05 起为新版合影。", "早期街头试拍和改版后的 Pato 合影、回信界面"),
        "name": "AR-SOUL TREASURE", "sub": "助力隐蔽青年重返社会的 AR 心灵寻宝 App",
        "description": "给不习惯社交的年轻人设计一次独自完成的 AR 寻宝",
        "zh_sub": "为不习惯社交的年轻人设计的 AR 寻宝体验",
        "zh": {
            "tools": "Figma · Blender · Unity · AR Foundation · Vuforia",
            "role": "画角色、设计路线和界面，制作实体模型并试拍。后来按原稿重建了 Unity 原型和网页版。",
            "feature": ("角色草图　/　湖边取景", "掌机向导 Pato",
                        "我带着掌机模型去湖边试拍。镜头拉远，湖景拍全了，却看不清 Pato 在招手。短片保留了早期实拍，试玩用的是我后来重做的模型。",
                        1, "Pato 的铅笔稿和湖边取景的实拍画面"),
        },
        "kind": "APP / AR UX DESIGN", "tags": "AR · APP · IP 设计",
        "period": "2025.02 — 2025.07", "nature": "个人项目",
        "tools": "Unity · Vuforia AR · Rhino · 3D 打印 · Figma",
        "role": "梳理从独处到外出的用户旅程，设计虚拟向导、任务和界面，制作 AR 原型。",
        "feature": ("AR 交互原型", "先和向导出去拍张照。", "对不习惯面对面交流的人，出门和认识新朋友可以分开来。我把路上的一次合影设计成寻宝任务，让用户带着熟悉的向导探索附近的街道。", 1, "AR 寻宝界面与黄色掌机造型的虚拟向导"),
        "decisions": [
            (13, "角色设计", "把掌机变成同行的伙伴", "我把掌机屏幕做成向导的脸。它既会在界面里提示任务，也会出现在手机镜头里的真实街景中。"),
            (15, "街头探索", "同一条街，两种任务", "用户可以和向导拍一张照片，也可以接下附近的志愿任务。想和身边的人有多少接触，由自己决定。"),
            (16, "轻量社交", "给路过的人留一封信", "看到别人留下的打卡记录，可以写一封鼓励信。即使两个人在不同时间经过，也能在这里交流。"),
        ],
        "video": "https://youtu.be/Ur3ApRHRtFk",
        "chapters": [(3, "研究与洞察"), (11, "设计与原型")],
    },
    {
        "slug": "ar-pressure-quest", "no": "04", "accent": "#C45A2A",
        "cover": ("AR / SENSOR", "压力感应赛道"),
        "contribution": ("关卡设计与 Unity 开发", "优化版关卡"),
        "summary": "早期实机要接压力传感器。我重做了三条赛道，现在按住屏幕就能试。",
        "try": "用模拟力度闯关",
        "trailer": ("新版关卡", "优化后的三关，含 Unity 选关和网页模拟操作。", "优化后的森林、城市和海湾关卡，网页用长按模拟压力"),
        "zh_sub": "压力传感器与 AR 口肌训练",
        "zh": {
            "tools": "Unity · Vuforia · Arduino · 薄膜压力传感器 · Blender",
            "role": "关卡建模、Unity 开发和传感器联调。新版沿用原工程，调整练习顺序、口型示范和力度反馈。",
            "feature": ("Arduino　/　Unity", "方向键的启动条件",
                        "我把压力传感器接进 Unity，早期实机里力度到 300，方向键才生效。实机录像拍于改版前，12 秒短片和网页试玩展示新版三关。网页里小力度也能前进，300 是默认越障值。",
                        1, "桌面压力测试中的舵机、导线与传感器模块"),
        },
        "name": "AR PRESSURE QUEST", "sub": "用压力传感器控制小球的手机 AR 赛道",
        "kind": "AR GAME / UX DESIGN", "tags": "AR 游戏 · 传感器交互 · Unity",
        "period": "2025.08 — 2025.11", "nature": "个人项目",
        "tools": "Unity · Vuforia AR · 薄膜压力传感器",
        "role": "设计关卡与界面，把压力传感器的输入接入 Unity，开发手机上的 AR 交互。",
        "feature": ("传感器交互", "让小球告诉孩子，力气够了吗？", "我把传感器读数和小球的移动连在一起。孩子看着屏幕上的示范调整口型，达到关卡设定的力度，小球就能越过障碍。", 1, "手机扫描实体关卡后出现的 AR 游戏场景"),
        "decisions": [
            (12, "关卡编排", "由康复师决定先玩哪一关", "三张关卡卡片可以重新排序。康复师按孩子当次的练习需求组合任务，再把手机交给孩子。"),
            (13, "即时反馈", "卡住了，下一步怎么做？", "我把口型示范和压力提示放在闯关画面里。小球停下时，孩子可以一边对照示范，一边观察自己的动作。"),
            (14, "从实体到屏幕", "扫一下，木板变成赛道", "用手机对准木质关卡，屏幕上就会出现对应的 AR 场景。过关后，孩子可以收下一枚动物奖章，再玩下一关。"),
        ],
        "video": None,
        "chapters": [(3, "研究与洞察"), (8, "设计与原型")],
    },
]

ABOUT = {
    "education": [
        ("2026.04 — 至今", "东京造形大学 · 媒体设计 · 硕士在读"),
        ("2021.09 — 2025.06", "深圳技术大学 · 本科 · 工业设计"),
    ],
    "experience": [("UI 实习生", "深圳新旦智能科技有限责任公司 · 参与竞品调研，完成多模态智能体的 Web 端界面设计和组件迭代。")],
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
DESC = "郭骏的交互设计作品集。东京造形大学媒体设计硕士在读，用实体产品、AR、VR 和代码探索交流与康复。"


ARROW = '<svg aria-hidden="true" class="arrow" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg>'
LOGO = '<svg aria-hidden="true" class="monogram" viewBox="3 8 92 57"><g fill="none" stroke="currentColor" stroke-width="8.5"><path d="M47.4 17.6 A24 24 0 1 0 54.6 44.2 V37 H40"/><path d="M90 12 V46 A14 14 0 0 1 62 46 V42"/></g></svg>'


def page_assets(root, section, *, ja_source=False, teacher=False):
    """The player and common shell persist. Navigation loads missing modules on demand."""
    def sheet(name, group="", *, suffix=False):
        link = f'<link rel="stylesheet"'
        if group and not suffix:
            link += f' data-section="{group}"'
        link += f' href="{root}assets/css/{name}.css"'
        if group:
            if suffix:
                link += f' data-section="{group}"'
            link += f' media="{"all" if section == group else "not all"}"'
        return link + ">"

    # Keep the original Japanese source layout for the translation catalog.
    home = ja_source or section == "home"
    project = ja_source or section == "project"
    ai = ja_source or section == "ai"
    styles = [sheet("style")]
    modules = ["navigation", "music", "extras", "site", "visit"]
    if not ja_source and section in ("home", "workshop"):
        styles.append(sheet("chance"))
        if section == "workshop":
            styles.append(sheet("pressure"))
    if home:
        styles.extend([sheet("home", "home"), sheet("studio", "home")])
    if project:
        styles.append(sheet("project", "project"))
    if ai:
        styles.append(sheet("ai", "ai"))
    if project:
        styles.append(sheet("playables", "project", suffix=True))
    if section == "workshop":
        styles.append(sheet("workshop", "workshop"))
        modules.extend(["pressure","workshop"])
    styles.append(sheet("extras"))
    if ja_source:
        styles.append(sheet("ja"))
    styles.append(sheet("visit"))
    if project:
        styles.extend([sheet("notes"), sheet("compare", "project", suffix=True)])
        modules.extend(["notes", "case"])
    if home:
        modules.extend(["studio", "after"])
    if ai:
        modules.append("ai")
    modules.append("interactions")
    if project:
        modules.extend(["playables", "compare", "reader"])
    if home:
        modules.append("reel")
    if not ja_source:
        if home:
            styles.append(sheet("signals", "home"))
            modules.append("signals")
            styles.append(sheet("interface", "home"))
            modules.append("interface")
        if teacher:
            styles.append(sheet("desk", "project"))
            modules.append("desk")
        styles.append(sheet("editorial"))
        if home:
            styles.append(sheet("loft", "home"))
    # Let the room finish before the optional samples compete for bandwidth.
    # Keep defer order intact for deep links and in-page transitions.
    later = {"reel", "signals", "interface"} if home and not ja_source else set()
    scripts = []
    for name in modules:
        priority = ' fetchpriority="low"' if name in later else ''
        scripts.append(f'<script src="{root}assets/js/{name}.js" defer{priority}></script>')
    return "\n".join(styles + scripts)


def head(title, root, desc=DESC, path="", *, ja_source=False, share_desc=None):
    og = (path or "index.html").removesuffix(".html").replace("/", "-") + ".jpg"
    if og == "projects-bread-cafe.jpg":
        og = "projects-bread-cafe-counter.jpg"
    social_image = f"{SITE}/assets/share/zh/{og}"
    if not ja_source and path in {"", "ai/style-draw.html", "ui.html"}:
        name = {"": "works", "ai/style-draw.html": "style-draw", "ui.html": "ui"}[path]
        share = f"assets/share/zh/{name}.jpg"
        social_image = f"{SITE}/{share}?v={asset_version(share)}"
    player = not ja_source and path in {f"projects/{slug}.html" for slug in ar_studies.PLAYERS}
    if player:
        share = f"assets/ar/{Path(path).stem}.jpg"
        social_image = f"{SITE}/{share}?v={asset_version(share)}"
    extra_style = ""
    if player:
        extra_style = f'\n<link rel="stylesheet" href="{root}assets/css/ar.css">'
    studio_hint = ""
    if not ja_source and not path:
        # Use the same candidate list and sizes as the first visible room layer.
        studio_hint = (f'<link rel="preload" as="image" fetchpriority="high" '
                       f'imagesrcset="{loft.FOLDER}window-840.webp 840w, {loft.FOLDER}window-1200.webp 1200w" '
                       f'imagesizes="{loft.SIZES}">\n')
    home = root + "index.html" if path else ""
    skip = ('<a class="skip-studio" href="#main">跳到正文 ↓</a>' if path else
            '<a class="skip-studio" href="#work">跳到精选作品 ↓</a>')
    translated = "index.html" if path == "ui.html" else path
    ui_menu = "" if ja_source else f'\n    <a href="{root}ui.html">UI Works <small>界面设计</small>{ARROW}</a>'
    alternate = f'href="{root}ja/{translated or "index.html"}" lang="ja" hreflang="ja"'
    theme_control = '''    <button class="theme" type="button" hidden aria-label="深色模式" aria-pressed="false" title="切换明暗主题">
      <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M12 2.6a9.4 9.4 0 0 0 0 18.8Z" fill="currentColor"/></svg>
    </button>
''' if path else '''    <div class="modes" role="group" aria-label="工作室模式" hidden>
      <button type="button" class="mode" data-mode="light" aria-pressed="true" aria-label="Work 日间工作模式" title="日间工作模式"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1"/></svg>Work</button>
      <button type="button" class="mode" data-mode="dark" aria-pressed="false" aria-label="Play 夜间玩乐模式" title="夜间玩乐模式"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 14.2A9 9 0 0 1 9.8 3.4a9 9 0 1 0 10.8 10.8Z"/></svg>Play</button>
    </div>
'''
    transition = "<style>@view-transition {navigation:auto}</style>"
    before_theme = ""
    if path == "projects/bread-cafe.html" and not ja_source:
        transition = '''<style>
@view-transition {navigation:auto}
/* Keep the guided solution off screen until a shared task opens. */
html[data-direct-trial] body>main,html[data-direct-trial] body>footer{visibility:hidden}
html[data-direct-trial] body::before{content:"正在打开点单任务…";position:fixed;inset:0;display:grid;place-items:center;background:var(--paper,#f5f5f3);color:var(--ink,#171717);font-size:15px;z-index:101}
</style>'''
        before_theme = '''if(location.hash==="#try" && window.HTMLDialogElement){
  document.documentElement.setAttribute("data-direct-trial","");
  document.addEventListener("DOMContentLoaded",()=>document.documentElement.removeAttribute("data-direct-trial"),{once:true});
}
'''
    section = ("home" if not path else "workshop" if path == "ui.html" else
               "ai" if path.startswith("ai") else "project")
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{transition}
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#f5f5f3">
<script>
{before_theme}try {{ if (localStorage.getItem("gj-theme")==="dark") document.documentElement.dataset.theme="dark"; }} catch {{}}{ui_works.PRELOAD if section == "workshop" else ""}
</script>
<link rel="icon" href="{root}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{root}assets/icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{root}assets/icons/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="zh_CN">
<link rel="alternate" hreflang="zh-CN" href="{SITE}/{path}">
<link rel="alternate" hreflang="ja" href="{SITE}/ja/{translated}">
<meta property="og:site_name" content="郭骏 · 交互设计作品集">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(share_desc or desc)}">
<meta property="og:url" content="{SITE}/{path}">
<meta property="og:image" content="{social_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{social_image}">
<meta itemprop="image" content="{social_image}">
{studio_hint}{page_assets(root, section, ja_source=ja_source, teacher=path == 'projects/speechplay.html')}{extra_style}
</head>
<body id="top" data-section="{section}">
<audio id="beat" src="{root}assets/studio/gj-beat.mp3" loop preload="none"></audio>
<nav class="nav" aria-label="主导航">{skip}<div class="wide">
  <div class="identity">
    <a class="logo" href="{home}#top" aria-label="郭骏 · 首页">{LOGO}</a>
    <a class="nav-lang" {alternate}>日本語</a>
  </div>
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
  <div class="menu-top"><span class="kicker">Guo Jun · 作品集</span><a class="language-link" {alternate}>日本語</a><button type="button" class="menu-close" aria-label="关闭菜单">Close <i></i></button></div>
  <nav aria-label="页面目录">
    <a href="{home}#top">Home <small>首页</small>{ARROW}</a>
    <a href="{home}#work">Selected work <small>精选作品</small>{ARROW}</a>{ui_menu}
    <a href="{home}#about">About <small>关于我</small>{ARROW}</a>
    <a href="{home}#after-hours">After hours <small>生活</small>{ARROW}</a>
    <a href="{home}#contact">Contact <small>联系</small>{ARROW}</a>
  </nav>
  <div class="documents"><a class="download cv-link" href="{root}{CV}" download>一页简历 PDF {ARROW}</a>
  <a class="download" href="{root}{PDF}" download>下载作品集 PDF {ARROW}</a></div>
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


def preview(p, root="", *, ja_source=False):
    """Clips are requested only after a deliberate hover or tap."""
    slug = p["slug"]
    work = "cover" in p
    if not ja_source:
        if work and slug in ar_studies.PLAYERS:
            slug += "-loop"
        elif work and slug != "bread-cafe":
            slug += "-story"
        elif slug == "cafe":
            slug = "bread-cafe-serve-story"
        elif slug == "style-draw":
            slug = "dual"
    path = f"assets/previews/{slug}.mp4"
    if not os.path.isfile(os.path.join(HERE, path)):
        return ""
    attrs = f' data-preview="{root}{path}"'
    if work and not ja_source:
        seconds = 18 if slug == "bread-cafe" else 12
        return attrs + f' data-loop data-duration="00:{seconds}"'
    return attrs + (" data-loop" if slug == "bread-cafe" else "")


def prototype_cover(slug, root):
    # Show the actual hand and the Unity clerk. The slip and route are set in
    # live type so the photos can be reused without rasterising any captions.
    if slug == "bread-cafe":
        path, w, h = "previews/bread-cafe-serve-story", 1280, 720
        alt = "Unity 实机里的店员正在递咖啡。点单便签上只把热改成了冰。"
        caption = """<span class="cover-line" aria-hidden="true">
          <small>01 <i></i> VR / UX RESEARCH</small>
          <b>VR 点单练习</b>
          <span class="cafe-slip">
            <span class="slip-brand"><svg viewBox="0 0 32 32"><path d="M6 27V15C-1 7 9 3 16 3s17 4 10 12v12q0 2-2 2H8q-2 0-2-2Z"/><path d="M10 16q2-3 4 0m4 0q2-3 4 0m-8 4q2 3 4 0"/></svg>Bread Café</span>
            <span class="slip-line">咖啡 × 1 <del>热</del><svg viewBox="0 0 22 16"><path d="M1 10Q11 7 20 8m-7-6 7 6-7 6"/></svg><em>冰<svg viewBox="0 0 44 39"><path d="M36 5C2-4-7 30 16 35C36 40 54 12 28 4Q18 2 10 7"/></svg></em></span>
          </span>
        </span>"""
    else:
        path, w, h = "field/gates", 1220, 721
        alt = "工作坊实拍，两只手正在把橙色挡板插进木轨的槽里。"
        caption = """<span class="cover-line" aria-hidden="true">
          <small>02 <i></i> PRODUCT / UX</small>
          <b>可拼搭的<br>训练轨道</b>
          <svg class="track-print" viewBox="0 0 164 66" fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M3 15H161M3 57H161M30 15V8m54 7V8m54 7V8M30 11h108" stroke-width=".8" opacity=".65"/>
            <path d="M30 15V42M84 30V57M138 15V42" stroke="#ce521d" stroke-width="5"/>
            <path d="M10 33Q13 49 30 49C57 49 55 22 84 22S110 49 138 49Q152 49 157 32" stroke-dasharray="3.2 3.2" stroke-linecap="round"/>
            <path d="m151 35 7-6 1 9"/><circle cx="10" cy="33" r="6" fill="#ea702a" stroke="none"/>
          </svg>
        </span>"""
    sample = "cafe" if slug == "bread-cafe" else "track"
    photo = (f'<picture><source data-small media="(scripting: enabled)" srcset="{root}assets/samples/{sample}.webp">'
             f'<img src="{root}assets/{path}.webp" width="{w}" height="{h}" '
             f'alt="{e(alt)}" loading="lazy" fetchpriority="low"></picture>')
    return photo, caption


def card(p, root="", *, ja_source=False):
    slug = p["slug"]
    art = root + "assets/img/" + slug
    player = None if ja_source else ar_studies.PLAYERS.get(slug)
    prototype = not ja_source and slug in ("bread-cafe", "speechplay")
    if prototype:
        cover, caption = prototype_cover(slug, root)
    elif player:
        cover = ar_studies.cover(player, root)
        cover = (f'<picture><source media="(max-width:960px)" srcset="{root}assets/ar/{player}-home-small.webp 820w" '
                 f'sizes="(max-width:760px) 92vw, 45vw">{cover}</picture>')
    elif slug == "bread-cafe":
        if ja_source:
            cover = (f'<img src="{root}assets/previews/bread-cafe.webp" alt="" width="1440" '
                     'height="810" loading="lazy" decoding="async">')
        else:
            shot = root + "assets/ai/cafe/hall-live"
            sources = f"{shot}-768.webp 768w, {shot}-1120.webp 1120w"
            cover = (f'<picture><source media="(max-width:480px)" srcset="{sources}" sizes="90vw">'
                     f'<img src="{shot}.webp" srcset="{sources}, {shot}.webp 1600w" '
                     'sizes="(max-width:760px) 90vw, (min-width:1680px) 840px, 50vw" '
                     'alt="" width="1600" height="900" loading="lazy" decoding="async"></picture>')
    else:
        attrs = 'loading="lazy"'
        if ja_source or slug != "speechplay":
            attrs += ' fetchpriority="low"'
        board = img(art, "p01", "", "(max-width:1600px) 95vw, 1500px", attrs)
        cover = (f'<picture><source media="(max-width:760px)" srcset="{art}/p01-800.webp 800w, '
                 f'{art}/p01-1400.webp 1400w" sizes="180vw">{board}</picture>')
    if player:
        # Give the preload scanner an immediate low-bandwidth choice. With
        # scripting disabled the regular responsive sources still apply.
        small = f'<source data-small media="(scripting: enabled)" srcset="{root}assets/samples/pre-{slug}.webp">'
        cover = cover.replace("<picture>", "<picture>" + small, 1)
    if ja_source:
        caption = f'<span class="count">{p["no"]} / {len(PROJECTS):02d}</span>'
        role, summary = e(p["kind"]), e(p["sub"])
    else:
        if not prototype:
            kind, title = p["cover"]
            caption = (f'<span class="cover-line" aria-hidden="true"><small>{p["no"]} <i></i> {e(kind)}</small>'
                       f'<b>{e(title)}</b></span>')
        part, stage = p["contribution"]
        role = f'<span>{e(part)}</span><span class="work-proof">{e(stage)}</span>'
        summary = e(p["summary"])
    return f"""    <a class="card {slug}" id="work-{slug}" data-origin="精选作品" href="{root}projects/{slug}.html" data-reveal>
      <div class="thumb{' ar-cover' if player else ' prototype-cover' if prototype else ''}"{preview(p, root, ja_source=ja_source)}>{cover}
        {caption}<span class="go">查看项目 {ARROW}</span>
      </div>
      <div class="no">{role}</div>
      <h3>{e(p['name'])}<span class="circle">{ARROW}</span></h3>
      <div class="sub">{summary}</div>
    </a>
"""


def ai_images(p, slide, *, ja_source=False):
    """Only the selected frame owns live media URLs. Keep a static gallery without JS."""
    label, caption, images, *layout = slide
    base = "../assets/ai/" + p["slug"] + "/"
    style = layout[0] if layout else "single"
    if style == "receipts":
        base = "../assets/field/"
    if style.endswith(".mp4"):
        w, h = {"quiz.mp4": (750, 1624), "voice.mp4": (896, 960)}.get(style, (1280, 720))
        options = track = ""
        if not ja_source:
            key = style.split(".")[0].removesuffix("-solo")
            muted = "muted " if key in ("quiz", "window") else ""
            default = "" if key == "quiz" else " default"
            options = f'data-clip-key="{key}" {muted}'
            track = (f'<track src="../assets/previews/{key}.zh.vtt" kind="captions" '
                     f'srclang="zh" label="中文"{default}>')
        player = (f'<video {options}controls playsinline preload="none" width="{w}" height="{h}" '
                  f'aria-label="{e(caption)}"')
        return (f'<div class="ai-clip" style="--ratio:{w}/{h}">'
                f'{player} hidden data-poster="{base}{images}" data-src="{base}{style}">{track}</video>'
                f'<noscript>{player} poster="{base}{images}" src="{base}{style}">{track}</video></noscript></div>')
    parts = []
    for i, filename in enumerate(images.split(), 1):
        src = base + filename
        alt = p.get("alt", {}).get(filename, f"{label} · 图 {i}")
        image = (f'<img hidden decoding="async" alt="{e(alt)}">'
                 f'<noscript><img src="{src}" loading="lazy" alt="{e(alt)}"></noscript>')
        image = f'<a href="{src}" data-lb title="点击放大">{image}</a>'
        parts.append(image)
    return f'<div class="ai-media {style}">{"".join(parts)}</div>'


def ai_title(p):
    title = e(p["name"])
    if p.get("status"):
        title += f' <small class="status">{e(p["status"])}</small>'
    return title


def rule_demo(*, ja_source=False):
    """Local illustration of a change to the draw limit."""
    hint = "先看玩家端的预览，再确认修改。" if ja_source else "先用掉一次，再改上限。留意玩家还剩几次。"
    extra = '' if ja_source else '\n          <label><input type="radio" name="limit" value="3">3 次</label>'
    parcel = '' if ja_source else '\n        <img class="sd-parcel" src="../assets/ai/style-draw/parcel-cut.webp" loading="lazy" alt="" width="700" height="366">'
    ticket = '' if ja_source else '<i hidden>03</i>'
    return f"""<div class="rule-demo">
      <div class="rule-controls">
        <div class="kicker">Style Draw / 规则试玩</div>
        <h2>把一次机会改成两次。</h2>
        <p>{hint}</p>
        <fieldset><legend>每人可抽奖次数</legend>
          <label><input type="radio" name="limit" value="1" checked>1 次</label>
          <label><input type="radio" name="limit" value="2">2 次</label>{extra}
        </fieldset>
        <div class="rule-actions"><button type="button" data-apply disabled>确认修改</button><button type="button" data-reset>{'重置' if ja_source else '取消修改'}</button></div>
      </div>
      <div class="rule-mobile">
        <div class="kicker">玩家端 · <span data-state>当前规则</span></div>{parcel}
        <div class="rule-tickets" aria-hidden="true"><i>01</i><i hidden>02</i>{ticket}</div>
        <p data-count role="status" aria-atomic="true">还可抽奖 1 次</p>
        <button type="button" data-draw>模拟使用一次</button>
      </div>
    </div>"""


def odds_demo(target, limit):
    """Replay the X01 validation case locally. The player sees only confirmed rules."""
    rows = "\n".join(
        f"""      <div class="odds-line">
        <label for="tier-{i}">{name}</label>
        <div>
          <button type="button" data-step="-5" aria-label="{name}减少 5 个百分点">−</button>
          <span><input id="tier-{i}" value="{rate}" inputmode="decimal" maxlength="18" aria-describedby="odds-tip" aria-label="{name}中奖率，百分比">%</span>
          <button type="button" data-step="5" aria-label="{name}增加 5 个百分点">+</button>
        </div>
      </div>"""
        for i, (name, rate) in enumerate((("头奖", 60), ("二等奖", 30), ("三等奖", 20)))
    )
    return f"""<figure class="ai-frame" id="{target}">
  <form class="odds" aria-label="运营端与玩家端联动，校验并模拟发布" novalidate autocomplete="off" hidden>
    <div class="odds-editor">
      <div class="odds-meta"><span>STYLE DRAW <i>/</i> 运营端</span><button type="button" data-restore>重置</button></div>
      <h2>这份草稿，能发布吗？</h2>
      <div class="odds-total"><span>中奖率合计</span><strong data-sum>110%</strong></div>
      <div class="odds-bar" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="odds-fields">
{rows}
      </div>
      <div class="sd-times" role="group" aria-label="每人可抽奖次数">
        <span>每人可抽</span>
        <div><button type="button" data-cap="1">1 次</button><button type="button" data-cap="2">2 次</button><button type="button" data-cap="3">3 次</button></div>
      </div>
      <div class="odds-status" id="odds-tip" role="status" aria-atomic="true"></div>
      <div class="odds-actions">
        <button type="submit" data-submit>模拟发布</button>
        <button type="button" data-fix>头奖改为 50%</button>
        <button type="button" data-revert hidden>撤回发布</button>
      </div>
    </div>
    <div class="odds-player">
      <div class="sd-tabs" role="group" aria-label="对照玩家端与草稿">
        <button type="button" data-look="live" aria-pressed="true">玩家端</button>
        <button type="button" data-look="draft" aria-pressed="false" disabled>草稿预览</button>
      </div>
      <div class="odds-slip">
        <div class="sd-brand">
          <img src="../assets/ai/style-draw/commute.webp" alt="" width="480" height="640" loading="lazy">
          <div><div class="odds-label">Style <em>Draw</em></div><p>衣橱风格局 · 盲盒</p></div>
          <span data-phase>原规则</span>
        </div>
        <div class="odds-result"></div>
        <div class="sd-wallet">
          <div><b data-balance></b><span data-used></span></div>
          <button type="button" data-consume>试用一次</button>
        </div>
      </div>
      <p data-detail></p>
    </div>
  </form>
  <noscript>真实测试中，三档中奖率分别为 60%、30% 和 20%，合计 110%。服务端拒绝了这份配置。</noscript>
  <figcaption>与 UI 工作台共用 X01 草稿和玩家记录。<br class="odds-break"><a href="#{limit}">再试试修改抽奖次数 →</a></figcaption>
</figure>"""


def sample_log(limit):
    """Show the original validation inputs and their individual outcomes."""
    labels = {"generated": "新建", "modified": "修改", "reused": "复用",
              "clarification_required": "追问", "blocked": "拦截"}
    total = len(STYLE_DRAW_TESTS)
    current = STYLE_DRAW_TESTS[0][1]
    groups = []
    for key, label in labels.items():
        n = sum(t[1] == key for t in STYLE_DRAW_TESTS)
        selected = str(key == current).lower()
        groups.append(f'<button type="button" data-group="{key}" aria-pressed="{selected}">'
                      f'{label}<span>{n}</span></button>')
    menu = "".join(groups)
    cards = []
    for index, (code, kind, title, request, result) in enumerate(STYLE_DRAW_TESTS):
        hidden = " hidden" if index else ""
        cards.append(f'''      <article data-sample="{code}" data-outcome="{kind}"{hidden}>
        <div class="sample-line"><span>{code}　/　{labels[kind]}</span><code lang="en">{kind}</code></div>
        <h3>{e(title)}</h3>
        <blockquote>{e(request)}</blockquote>
        <p>{e(result)}</p>
      </article>''')
    rows = "\n".join(cards)
    return f'''<section class="sample-log" id="test-log" aria-labelledby="test-title">
    <div class="sample-about">
      <div class="kicker">STYLE DRAW　/　测试记录</div>
      <h2 id="test-title">{total} 条运营需求</h2>
      <p>12 条生成或更新了配置。剩下两条，一条需要确认站点，一条被拦截。</p>
      <div class="sample-menu" role="group" aria-label="按处理结果查看需求" hidden>{menu}</div>
      <div class="sample-jumps">
        <a id="sample-action" href="../ui.html#draw" data-origin="测试记录" hidden><b></b><svg viewBox="0 0 24 24" aria-hidden="true" class="arrow"><path d="M5 19 19 5M5 5h14v14"/></svg></a>
      </div>
    </div>
    <div class="sample-records">
      <div class="sample-page" aria-live="polite" aria-atomic="true">
{rows}
      </div>
      <div class="sample-controls" hidden>
        <button type="button" data-move="-1" aria-label="上一条测试记录"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12H3m7-7-7 7 7 7"/></svg></button>
        <span>01 / {total:02d}</span>
        <button type="button" data-move="1" aria-label="下一条测试记录"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></button>
      </div>
    </div>
  </section>
  <section class="draw-history" aria-labelledby="draw-history-title">
    <div>
      <div class="kicker">M02 · 新加坡站 / 测试快照</div>
      <h2 id="draw-history-title">追加一次机会</h2>
      <p>活动已经抽了 150 次，运营临时上调了每人的基础次数。我对照了修改前后的统计快照，之前的抽奖和发奖记录都在。</p>
      <a href="#{limit}" class="try-odds">模拟修改次数 ↑</a>
    </div>
    <table>
      <caption class="sr-only">同一活动的两份测试快照</caption>
      <thead><tr><th scope="col">记录项</th><th scope="col">修改前</th><th scope="col">修改后</th></tr></thead>
      <tbody>
        <tr><th scope="row">每人基础次数</th><td>1</td><td><strong>2</strong></td></tr>
        <tr><th scope="row">累计抽奖</th><td>150</td><td>150</td></tr>
        <tr><th scope="row">已发优惠券</th><td>4</td><td>4</td></tr>
        <tr><th scope="row">已发免邮券</th><td>49</td><td>49</td></tr>
      </tbody>
    </table>
  </section>'''


def build_ai(i, p, *, ja_source=False):
    if not ja_source:
        p = {**p, **p.get("zh", {})}
    controls, frames = [], []
    shortcuts = ''
    for j, slide in enumerate(p["slides"]):
        target = f"frame-{j}"
        video = slide[-1].endswith(".mp4")
        icon = "▶ " if video else ""
        frames.append(f'<figure class="ai-frame" id="{target}">{ai_images(p, slide, ja_source=ja_source)}'
                      f'<figcaption>{e(slide[1])}</figcaption></figure>')
        controls.append(f'<button type="button" aria-controls="{target}" aria-pressed="{str(j == 0).lower()}">'
                        f'{icon}{e(slide[0])}</button>')
    if p['slug'] == 'style-draw':
        target = f"frame-{len(frames)}"
        odds = f"frame-{len(frames)+1}"
        walkthrough = next(j for j, slide in enumerate(p["slides"]) if slide[-1] == "activity-solo.mp4")
        shortcuts = f"""
    <div class="ai-shortcuts" hidden>
      <button type="button" aria-controls="frame-{walkthrough}">
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3 17 10 5 17Z"/></svg>看 31 秒演示
      </button>
      <button type="button" aria-controls="{target if ja_source else odds}">
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 6h3m4 0h9M2 14h9m4 0h3"/><circle cx="7" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg>{"亲手改一次规则" if ja_source else "本页模拟发布"}
      </button>
    </div>"""
        label = "规则试玩" if ja_source else "改次数"
        controls.append(f'<button type="button" aria-controls="{target}" aria-pressed="false">{label}</button>')
        caption = ("这里可以模拟修改抽奖次数，不会发布真实活动。" if ja_source else
                   f'次数与下一节共用，仅在本地模拟。<a class="try-odds" href="#{odds}">本页模拟发布 →</a>')
        frames.append(f'<figure class="ai-frame" id="{target}">{rule_demo(ja_source=ja_source)}'
                      f'<figcaption>{caption}</figcaption></figure>')
        if not ja_source:
            controls.append(f'<button type="button" aria-controls="{odds}" aria-pressed="false">双端发布</button>')
            frames.append("\n" + odds_demo(odds, target) + "\n")
    sections = [f'<h2>{e(title)}</h2><p>{e(body)}</p>' for title, body in p["process"]]
    tools = e(p['tools'])
    samples = ""
    work_link = ""
    if p["slug"] == "style-draw" and not ja_source:
        work_link = '<a id="to-draw-studio" data-origin="Style Draw" href="../ui.html#draw">打开完整工作台 <svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></a>'
        sections[1] += (
            '<a class="draw-receipt" id="sd-gallery" href="#frame-2">对照两张校验截图 ↑</a>'
            '<details class="test-excerpt"><summary>原测试与网页模拟的区别</summary>'
            '<p>X01 原需求是每人 3 次，中奖率合计 110%。这里和 UI 工作台共用同一份草稿，切换页面也会保留已用次数。仅在本地模拟。</p></details>'
            f'<a class="try-odds" href="#test-log">查看 {len(STYLE_DRAW_TESTS)} 条测试记录 ↓</a>')
        tools += "<br>穿搭插画用 Figma AI 试画，风格卡由我编排。"
        samples = "\n  " + sample_log(target)
    text = "".join(sections)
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
    out = head(p["name"] + " · 郭骏 AI 作品", "../", desc=p["intro"], path=path, ja_source=ja_source) + f"""
<main class="wrap ai-case" id="main" tabindex="-1">
  <a class="back" href="../ai.html">← AI 专栏</a>
  <header>
    <div class="kicker{' sd-owner' if work_link else ''}">{e(p["kind"])}{(" · " + e(p["role"])) if p.get("role") else ""}{work_link}</div>
    <h1>{ai_title(p)}</h1>
    <p>{e(p["intro"])}</p>{shortcuts}
  </header>
  <div class="ai-body">
    <div class="ai-gallery">
      <div class="ai-switch" role="group" aria-label="选择项目画面" hidden>{''.join(controls)}</div>
      <div class="ai-stage pages" aria-live="polite">{''.join(frames)}</div>
    </div>
    <div class="ai-copy" id="story">{text}<div class="ai-tools">{tools}</div></div>
  </div>{samples}
  <div class="pn">
    {previous_link}
    {next_link}
  </div>
</main>
""" + FOOT
    return out


def build_ai_index(*, ja_source=False):
    cards = []
    for i, p in enumerate(AI_WORKS, 1):
        slides = p["slides"] if ja_source else p.get("zh", {}).get("slides", p["slides"])
        kind = p.get("role", p["kind"]) if not ja_source else p["kind"]
        intro = p["intro"] if ja_source else p.get("zh", {}).get("summary", p["intro"])
        cover = slides[0][2] if ja_source else p.get("zh", {}).get("cover", slides[0][2])
        art = f"assets/ai/{p['slug']}/{cover}"
        cards.append(f"""    <a class="card" id="lab-{p['slug']}" data-origin="AI 专栏" href="ai/{p['slug']}.html" data-reveal>
      <div class="thumb"{preview(p, ja_source=ja_source)}><img src="{art}" alt="" width="1600" height="900"><span class="go">查看项目 {ARROW}</span></div>
      <div class="no">{i:02d} · {e(kind)}</div>
      <h2><span>{ai_title(p)}</span><span class="circle">{ARROW}</span></h2>
      <div class="sub">{e(intro)}</div>
      <div class="tags"><span>{e(p['tools'])}</span></div>
    </a>""")
    out = head("AI 创作专栏 · 郭骏", "", desc="衣橱风格局、双语面谈室与 BREAD CAFE 雨夜点单。", path="ai.html", ja_source=ja_source) + f"""
<main class="lab" id="main" tabindex="-1"><div class="wrap">
  <a class="back" href="index.html#ai">← 返回作品集</a>
  <div class="sec-title"><h1 lang="en">Creative Lab<sup>({len(cards):02d})</sup></h1><span>AI 创作专栏</span></div>
  <div class="grid">{''.join(cards)}</div>
</div></main>
""" + FOOT
    return out


# An album sleeve and one short note for each side of life outside the studio.
TRACKS = [
    ("music", "J-pop", "藤井风", "耳机里常放着藤井风。写代码时听的是旋律，起身跳舞时，同一首歌里最先听到的就变成了鼓点。"),
    ("dance", "Dance", "K-pop / Hip-hop", "跳 K-pop 时喜欢跟着编舞抠细节，跳 Hip-hop 时更享受踩着拍子自由发挥。做动效时，我也会琢磨哪里该停半拍。"),
    ("play", "Gaming", "3A / MOBA / 建造", "《英雄联盟》从 S3 玩到现在。打完团，我也会去《艾尔登法环》探路，或是回《幻兽帕鲁》盖基地。"),
    ("life", "Everyday", "猫和面包", "喜欢橙色、猫和面包。工作室里有只橘猫抱枕，茶几上放着面包，连我的 VR 练习空间也叫 BREAD CAFE。"),
]


def harbor_demo():
    """Interactive marker study shown after the four main projects."""
    return """    <section id="details" class="harbor" aria-labelledby="harbor-title" tabindex="-1" hidden>
      <div class="harbor-copy">
        <p class="kicker">游戏界面 &nbsp;/&nbsp; 潮汐港</p>
        <h3 id="harbor-title">队友标了个点，去吗？</h3>
        <p>圆环往里收，叫我过去集合。三角往外扩，提醒我绕开。试着切到「黑白预览」，看看还能不能一眼分清。</p>
      </div>
      <div class="harbor-map" role="group" aria-label="潮汐港，选择地图上的位置或左右滑动切换">
        <div class="harbor-art">
          <img width="1586" height="992" alt="海湾里的仓库、木桥与灯塔" decoding="async" data-src="assets/playables/harbor-wide.webp" data-srcset="assets/playables/harbor-small.webp 768w, assets/playables/harbor-wide.webp 1586w" sizes="(max-width:800px) 91vw, (min-width:1680px) 910px, 54vw">
        </div>
        <div class="harbor-top">
          <div><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 15 3-3 3 3 3-3 3 3 3-3 3 3M3 20l3-3 3 3 3-3 3 3 3-3 3 3M6 9a6 6 0 0 1 12 0"/></svg>潮汐港 <span>/ &nbsp; TIDEPORT</span></div>
          <button type="button" class="sig-gray" aria-pressed="false" aria-label="切换黑白预览"><svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16"><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M10 2.5a7.5 7.5 0 0 1 0 15Z" fill="currentColor"/></svg><span>黑白预览</span></button>
        </div>
        <div class="sig-pins" role="group" aria-label="标记位置">
          <button type="button" data-landmark="0" aria-pressed="false" aria-label="西侧仓库" style="left:20%;top:42%"></button>
          <button type="button" data-landmark="1" aria-pressed="true" aria-label="中央栈桥" style="left:50%;top:45%"></button>
          <button type="button" data-landmark="2" aria-pressed="false" aria-label="东岸灯塔" style="left:84.5%;top:33%"></button>
        </div>
        <div class="sig-ping" aria-hidden="true">
          <svg class="sig-rally" viewBox="0 0 100 100" fill="none" stroke="currentColor">
            <circle class="sig-wave" cx="50" cy="50" r="34" stroke-width="2.5"/>
            <circle cx="50" cy="50" r="17" stroke-width="3.4" fill="#102d31" fill-opacity=".86"/>
            <circle cx="50" cy="50" r="7" fill="currentColor"/>
            <path d="m45 21 5 5 5-5M45 79l5-5 5 5M21 45l5 5-5 5M79 45l-5 5 5 5" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <svg class="sig-alarm" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round">
            <path class="sig-wave" d="M50 12 89 79H11Z" stroke-width="2.5"/>
            <path d="M50 24 76 69H24Z" stroke-width="4" fill="#4d231b" fill-opacity=".94"/>
            <path d="M50 41v10m0 8v.5" stroke="white" stroke-width="5" stroke-linecap="round"/>
          </svg>
          <span class="sig-tag">来这里</span>
        </div>
        <div class="sig-deck">
          <div class="sig-location" aria-hidden="true"></div>
          <div class="sig-arrows">
            <button type="button" data-shift="-1" aria-label="上一个地点"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4 6 10l6 6"/></svg></button>
            <button type="button" data-shift="1" aria-label="下一个地点"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m8 4 6 6-6 6"/></svg></button>
          </div>
        </div>
      </div>
      <div class="sig-controls">
        <div class="sig-select" role="group" aria-label="信号类型">
          <button type="button" data-sig="rally" aria-pressed="true">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>来这里
          </button>
          <button type="button" data-sig="alarm" aria-pressed="false">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 23 21H1Z"/><path d="M12 9v4m0 3.5v.25"/></svg>别过去
          </button>
        </div>
        <div class="sig-actions">
          <button type="button" class="sig-send"><span>发送集合信号</span><i aria-hidden="true"></i></button>
          <button type="button" class="sig-offline" role="switch" aria-checked="false" aria-describedby="sig-feedback"><i aria-hidden="true"></i>模拟断线</button>
        </div>
        <p class="sig-feedback" id="sig-feedback" role="status" aria-atomic="true">网页模拟 · 选择地图上的点，或左右切换地点。</p>
      </div>
    </section>
"""


def after_hours(*, ja_source=False):
    covers, notes = [], []
    personal = {
        "music": "藤井风的歌里，我很喜欢《花》。",
        "dance": "跳 K-pop 会跟着编舞抠动作。Hip-hop 我更喜欢即兴跳。",
        "play": "《英雄联盟》从 S3 玩到现在。单机游戏里，《艾尔登法环》本体和 DLC 我都打通了。",
        "life": "喜欢橙色、猫和面包。沙发上那片吐司和橘猫是一对抱枕。",
    }
    for i, (key, name, subtitle, note) in enumerate(TRACKS):
        if not ja_source:
            note = personal[key]
        covers.append(f'<img data-cover="{key}" src="assets/sleeves/{key}.svg" alt="" loading="lazy" width="600" height="600">')
        archive = (f'<a class="log-open" id="open-log" href="#game-log" aria-haspopup="dialog" aria-controls="game-log">'
                   f'查看我的游戏存档 {ARROW}</a>') if key == "play" else ""
        notes.append(f'''        <details class="track" id="track-{key}" name="sides"{" open" if i == 0 else ""}>
          <summary><small>0{i+1}</small><strong>{e(name)}</strong><span>{e(subtitle)}</span></summary>
          <p>{e(note)}{archive}</p>
        </details>''')
    return f'''  <section id="after-hours" class="wide section off" aria-labelledby="after-title">
    <div class="index-label">{'04 / ' if ja_source else ''}工作之外</div>
    <h2 id="after-title">After hours{'<i>.</i>' if ja_source else ''}</h2>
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
{game_log(ja_source=ja_source)}
    <dialog id="rhythm" aria-labelledby="rhythm-title">
      <button class="beat-close" type="button" aria-label="关闭节拍挑战">×</button>
      <span class="kicker">Guo Jun / 120 BPM</span>
      <h3 id="rhythm-title">来个八拍<i>.</i></h3>
      <p class="beat-feedback" aria-live="polite">先听四拍，再跟着圆点按空格或点橙色按钮。</p>
      <div class="beat-row" aria-hidden="true">{"<i></i>"*8}</div>
      <button class="beat-hit" type="button">开始</button>
    </dialog>
  </section>'''


def build_index(*, ja_source=False):
    skills = ABOUT['skills']
    if ja_source:
        work_intro = '让每个人，都能按自己的节奏表达。<br>我用实体产品、AR 和 VR，探索交流与康复中的设计。'
        why = '比如，在虚拟咖啡店里，想说话的人可以开口，还没准备好的人也能让店员再等一会儿。'
        contact = '我在东京，正在寻找 UI/UX 与交互设计实习。<span class="internship-info">到岗时间、实习周期和工作语言，欢迎来信沟通。</span>'
        example_href, example_label = "ai/style-draw.html#frame-1", "看一次 Vibe Coding 实践"
        monitor = ("电脑 · 试玩交互原型", "ai/style-draw.html#frame-6")
        ui_link = ""
    else:
        work_intro = '我做过能换弯道的木轨，也在 Unity 里开了间咖啡店。'
        monitor = ("电脑 · 试试改中奖率", "ui.html#draw")
        ui_link = '\n          <a id="ui-direct" class="ui-jump" data-origin="工作室" href="ui.html#draw" aria-label="试玩 3 个 UI 原型，从修正 110% 的中奖率开始"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M3 9h18M9 9v11"/></svg>试玩 3 个 UI 原型<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></a>'
        why = '第一条赛道是用纸板粘的。想少一个弯，就得撕开胶带重粘。做木轨时，我给挡板留了插槽，老师可以当场换位置。后来做 AR 赛道，我又接上了压力传感器。'
        skills = [(name, 'Claude Code · 前后端联调、规则校验与回归测试' if name == "Vibe Coding" else text)
                  for name, text in skills]
        practice = {
            "用户研究": '访谈时，有人担心让店员等太久。BREAD CAFE 里按下「等一下」后，没有倒计时。想打字的话，可以接着点「改用文字」。',
            "设计": 'SPEECHPLAY 最早要在照片上圈出球停在哪儿。我把两次停点放回同一条木轨上，老师不用再来回翻照片。',
            "Vibe Coding": 'Style Draw 的运营后台和手机端都是我独立做的。我把需求逐条跑了一遍，其中一条的中奖率加起来有 110%。',
            "三维与开发": '压力传感器的读数越小，实际力度越大。我在 Unity 里做了换算，力度到 300，方向键才生效。'
        }
        contact = '我正在找国内的 UI/UX 与交互设计实习，欢迎来信。'
        example_href, example_label = "projects/ar-pressure-quest.html#playable", "试试这条赛道的 AR 版"

    about_heading = ('<div class="index-label">03 / 关于我</div>\n      <h2 id="about-title">About<i>.</i></h2>'
                     if ja_source else '<h2 id="about-title">关于我</h2>')
    contact_heading = ('<div class="index-label">05 / 联系我</div>\n      <h2 id="contact-title" data-reveal>Let’s talk<i>.</i></h2>'
                     if ja_source else '<h2 id="contact-title" data-reveal>联系我</h2>')

    def rows(items):
        result = []
        for name, text in items:
            extra = ""
            if not ja_source and name == "Vibe Coding":
                extra = ('<a class="skill-example" id="draw-log" data-origin="专业技能" '
                         f'href="ai/style-draw.html#test-log">Style Draw · {len(STYLE_DRAW_TESTS)} 条测试记录 {ARROW}</a>')
            if not ja_source and items is ABOUT["experience"]:
                company = text.split(" · ", 1)[0]
                result.append(f'<div><b>UI 设计实习生</b><span><strong>{e(company)}</strong>'
                              '我协助产品经理做竞品调研，用 Figma 设计多模态智能体的 Web 界面，再按使用流程调整组件。</span></div>')
            elif not ja_source and items is skills:
                result.append(f'<div><b>{e(name)}</b><span>{e(practice[name])}<small>{e(text)}</small>{extra}</span></div>')
            else:
                result.append(f'<div><b>{e(name)}</b><span>{e(text)}{extra}</span></div>')
        return "\n".join(result)

    # Keep the original camera for the Japanese release.
    if ja_source:
        with open(os.path.join(HERE, "assets/studio/layout.json"), encoding="utf8") as f:
            layout = json.load(f)

    def rect(x, y, w, h):
        if not ja_source:
            return loft.rect(x, y, w, h)
        return f"left:{x/11.2:.5f}%;top:{y/5.6:.5f}%;width:{w/11.2:.5f}%;height:{h/5.6:.5f}%"

    def room(prefix):
        priority = "low" if prefix else "auto"
        def image(name, style="", cls=""):
            path = f"assets/studio/{prefix}{name}"
            return (f'<img class="{cls}" style="{style}" data-src="{path}-1120.webp" '
                    f'data-srcset="{path}-1120.webp 1120w, {path}-2240.webp 2240w" '
                    'sizes="(max-width:440px) 84vw, (max-width:760px) 101vw, (max-height:800px) and (pointer:fine) min(83vw,116svh), '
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
        if not ja_source:
            return loft.room(prefix, editor, steam, vinyl, LOGO)
        cover = f"assets/studio/{prefix}preview"
        poster = (f'<img class="scene-poster" {"data-poster" if prefix else "src"}="{cover}.webp" '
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

    hotspots = loft.controls(target, monitor) if not ja_source else [
        target("window", "点亮东京塔", (283, 92, 222, 144)),
        target("lantern", "摇一摇落地灯", (220, 152, 78, 104)),
        target("toast", "摸摸小面包抱枕", (281, 275, 84, 80)),
        target("pastry", "面包 · BREAD CAFE", (212, 352, 116, 62), "projects/bread-cafe.html", "day"),
        target("cat", "橘猫 · 生活", (381, 260, 104, 97), "#track-life", "night"),
        target("board", "摇一摇灵感板", (604, 76, 162, 115)),
        target("lamp", "点亮台灯", (583, 192, 85, 105)),
        target("bell", "摇一摇桌上的铃铛", (630, 275, 44, 48)),
        target("monitor", monitor[0], (670, 192, 155, 98), monitor[1], "day"),
        target("seat", "转动工作椅", (622, 336, 120, 134)),
        target("vinyl", "黑胶 · 我的音乐", (790, 73, 108, 108), "#track-music", "night"),
        target("poster", "海报 · 跳舞", (916, 77, 136, 108), "#track-dance", "night"),
        target("plant", "轻摇绿植", (904, 185, 173, 189)),
        target("vr", "VR 头显 · 精选作品", (821, 271, 85, 72), "#work", "day"),
        target("pad", "手柄 · 游戏存档", (874, 372, 105, 72), "#game-log", "night")
    ]

    legacy_sound = '''        <button class="beat-status" type="button" data-audio aria-controls="beat" aria-label="播放本站原创节拍" aria-pressed="false" hidden>
          <span class="beat-track" aria-hidden="true"></span>
          <span class="beat-title">Sound off</span>
        </button>''' if ja_source else ""
    intro = ('我是郭骏，交互设计师<i>。</i><br>喜欢把灵感做成能玩的原型<i>。</i>'
             if ja_source else '')
    code_link = ('href="ai.html"' if ja_source else
                 'href="ai/style-draw.html#test-log" data-record="X01" aria-label="I code · 查看 Style Draw 的 14 条测试记录"')
    out = head("郭骏 · 交互设计作品集", "", ja_source=ja_source) + f"""
<main>
  <header class="hero">
    <div class="wide">
      <div class="hero-top">
        <div class="location">Interaction Designer<br><span>Tokyo, JP</span> <time id="tokyo"></time></div>
        <h1{'' if ja_source else ' class="sr-only"'}><span class="sr-only">郭骏 · 交互设计作品集。</span>{intro}</h1>
      </div>
      <div class="stage">
        <div class="studio{'' if ja_source else ' loft'}" role="group" aria-label="我的东京工作室，点房间里的物件探索">
          <div class="scene day" aria-hidden="true">{room("")}</div>
          <div class="scene night" aria-hidden="true">{room("night-")}</div>
          <div class="spots">{''.join(hotspots)}</div>
        </div>
      </div>
      <div class="headline" lang="en"><a href="#work">I design<i>.</i></a> <a id="code" data-origin="工作室" {code_link}>I code<i>.</i></a> <a href="#track-dance">I dance<i>.</i></a></div>
      <div class="hero-bottom">
        <button class="hero-minute" id="hero-minute" type="button" aria-controls="quick-cv" aria-haspopup="dialog" hidden>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.4"/><path d="M12 6v6l4 2.5"/></svg>
          {'60 秒认识我' if ja_source else '认识郭骏 · 60 秒'}
        </button>
{legacy_sound}
        <button class="explode" type="button" aria-pressed="false" hidden>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5"/></svg>
          <span>拆分场景</span>
        </button>
        <a href="#work">精选作品 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7"/></svg></a>
      </div>
    </div>
  </header>{'' if ja_source else loft.board()}

  <section class="section wide" id="work" aria-labelledby="work-title" tabindex="-1">
    <div class="heading" data-reveal>
      <div>
        <div class="index-label work-label"><span>{'02 / ' if ja_source else ''}精选作品</span>
          <a id="open-reel" href="assets/reel/work-zh.mp4" data-poster="assets/reel/poster.webp">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 7.7v8.6l6.5-4.3z"/></svg>
            作品短片 <span>00:48</span>
          </a>{ui_link}
        </div>
        <h2 id="work-title">Selected work{f'<sup>({len(PROJECTS):02d})</sup>' if ja_source else ''}</h2>
      </div>
      <p>{work_intro}</p>
    </div>
    <div class="grid">
{''.join(card(p, ja_source=ja_source) for p in PROJECTS)}    </div>
{"" if ja_source else ui_works.HOME.replace("__TEST_SUMMARIES__", e(json.dumps({r[0]:r[3] for r in STYLE_DRAW_TESTS}, ensure_ascii=False))) + harbor_demo()}    <div id="ai">
      <a id="lab-link" data-origin="作品集" href="ai.html"><span class="kicker">Creative Lab</span> AI 创作专栏 <span class="total">({len(AI_WORKS):02d})</span> {ARROW}</a>
    </div>
  </section>
  <section class="section wide" id="about" aria-labelledby="about-title">
    <div class="about-side">
      {about_heading}
      <h3>郭骏 <span>Guo Jun</span></h3>
      <p>{'从深圳到东京，从工业设计到媒体设计。我是个喜欢跟人打交道的 ESFP，也喜欢把访谈里听到的细节写进原型。' if ja_source else '我在深圳学过工业设计，现在在东京造形大学读媒体设计硕士。ESFP，爱跳舞，游戏玩得很杂。'}</p>
      <p>{why}</p>
      <a class="prototype" id="prototype" data-origin="关于我" href="{example_href}">{example_label} {ARROW}</a>
      <div class="documents"><a class="download cv-link" href="{CV}" download>一页简历 PDF {ARROW}</a>
      <a class="download" href="{PDF}" download>下载作品集 PDF {ARROW}</a></div>
    </div>
    <div class="bio">
      <div data-reveal id="education"><h3>教育背景</h3><div class="rows">{rows(ABOUT['education'])}</div></div>
      <div data-reveal id="experience"><h3>工作经历</h3><div class="rows">{rows(ABOUT['experience'])}</div></div>
      <div data-reveal id="skills"><h3>专业技能</h3><div class="rows">{rows(skills)}</div></div>
      <div data-reveal id="awards"><h3>荣誉经历</h3><div class="rows">{rows(ABOUT['awards'])}</div></div>
    </div>
  </section>
{after_hours(ja_source=ja_source)}
  <section id="contact" class="contact" aria-labelledby="contact-title">
    <div class="wide">
      {contact_heading}
      <p>{contact}</p>
      <a class="email" href="mailto:{EMAIL}">{EMAIL} {ARROW}</a>
      <div class="documents"><a class="download cv-link" href="{CV}" download>一页简历 PDF {ARROW}</a>
      <a class="download" href="{PDF}" download>下载作品集 PDF {ARROW}</a></div>
    </div>
  </section>
</main>
""" + FOOT
    return out

def video_block(v, *, ja_source=False, field_test=False):
    if not v:
        return ""
    if v.startswith("BV"):
        src = f"https://player.bilibili.com/player.html?bvid={v}&autoplay=0&high_quality=1"
        return f'<div class="video" id="video" data-reveal><div class="frame"><iframe title="项目演示视频" src="{src}" allowfullscreen loading="lazy"></iframe></div></div>'
    if ja_source:
        key = "video"
        label = "去 B 站看实物演示" if "bilibili.com/" in v else "观看演示视频"
    else:
        key = "full-video"
        label = "完整演示 · B 站" if "bilibili.com/" in v else "完整演示 · YouTube"
        if field_test:
            label = "早期试拍 · YouTube"
    return f'<a class="case-link" id="{key}" href="{e(v)}" target="_blank" rel="noopener">{label} {ARROW}</a>'


def order_demo(*, ja_source=False):
    serving = "" if ja_source else (
        ' data-serve-poster="../assets/previews/bread-cafe-serve-story.webp"'
        ' data-serve="../assets/previews/bread-cafe-serve-story.mp4"'
        ' data-caption="../assets/previews/bread-cafe-serve-story.zh.vtt"'
    )
    drink = "红茶" if ja_source else "咖啡"
    hint = "店员记成了热饮，试着只改一下温度。" if ja_source else "店员记成了热咖啡，试着只改温度。"
    return f"""<form class="order-note"{serving} aria-label="点单便签互动示例" hidden autocomplete="off">
      <div class="receipt-head">
        <svg aria-hidden="true" viewBox="0 0 32 32"><path d="M6 27V15C-1 7 9 3 16 3s17 4 10 12v12q0 2-2 2H8q-2 0-2-2Z"/><path d="M10 16q2-3 4 0m4 0q2-3 4 0m-8 4q2 2 4 0"/></svg>
        <b>Bread Café</b><span>ORDER &nbsp;#01</span>
      </div>
      <div class="note-content">
        <section data-step="edit">
          <h2 tabindex="-1">你点了一杯冰{drink}。</h2>
          <p data-hint aria-live="polite">{hint}</p>
          <fieldset class="temperatures">
            <legend class="sr-only">{drink}的温度</legend>
            <span aria-hidden="true"><svg class="tea-icon" viewBox="0 0 32 32">
              <g class="tea-hot"><path d="M4 13h20v5a10 10 0 0 1-20 0ZM24 15h1a4 4 0 0 1 0 8h-2"/><path d="M10 9q2-2 0-4t1-4m6 8q2-2 0-4t1-4"/></g>
              <g class="tea-cold"><path d="M6 9h20l-2 20H8Zm-1 0h22M18 9l2-6h6"/><path d="m10 14 5-1 1 5-5 1Zm7 5 5 1-1 5-5-1Z"/></g>
            </svg>{drink} <small>× 1</small></span>
            <label><input type="radio" name="temp" value="热" checked>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h14v4a7 7 0 0 1-14 0Zm14 1h1a3 3 0 0 1 0 6h-2M7 7c2-2-2-3 0-5m6 5c2-2-2-3 0-5"/></svg>热饮</label>
            <label><input type="radio" name="temp" value="冰">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20m-3-18 3 3 3-3M9 20l3-3 3 3M3 7l18 10M3 17 21 7M3 10l4-1-1-4m12 0-1 4 4 1M3 14l4 1-1 4m12 0-1-4 4-1"/></svg>冰饮</label>
          </fieldset>
          <button class="order-action" type="submit">确认点单 <span aria-hidden="true">→</span></button>
          <div class="order-options">
            <button type="button" data-go="wait"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M6 4v12M14 4v12"/></svg>等一下</button>
            <button type="button" data-go="write"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M3 13 13 3l4 4L7 17H3ZM11 5l4 4m-4 8h6"/></svg>改用文字</button>
          </div>
        </section>
        <section data-step="wait" hidden>
          <h2 tabindex="-1">好，准备好再继续。</h2>
          <p>便签帮你留着，想好了再告诉我。</p>
          <svg viewBox="0 0 100 70" class="order-cup" aria-hidden="true"><path d="M24 30h44c0 38-44 38-44 0Zm44 4h5a7 7 0 0 1 0 14h-9M17 61h64"/><path d="M39 22c6-7-6-9 0-16m13 16c6-7-6-9 0-16"/></svg>
          <button class="order-action" type="button" data-go="edit">接着点单</button>
          <button type="button" data-go="write">改用文字</button>
        </section>
        <section data-step="write" hidden>
          <h2><label for="order-text">想喝冰的还是热的？</label></h2>
          <p id="order-help" aria-live="polite">写下你想要的温度，比如「麻烦换成冰的」。</p>
          <input id="order-text" type="text" maxlength="24" placeholder="例如，冰{drink}" aria-describedby="order-help" enterkeyhint="done">
          <button class="order-action" type="submit">更新便签 <span aria-hidden="true">→</span></button>
          <button type="button" data-go="edit">返回选项</button>
        </section>
        <section data-step="done" hidden>
          <h2 tabindex="-1">好的，一杯冰{drink}。</h2>
          <p>只改了温度，不用把整句话再说一遍。</p>
          <div class="order-result">冰{drink} × 1 <b>已确认</b></div>
          <button class="order-action" type="button" data-go="reset">再试一次</button>
        </section>
      </div>
    </form>"""


PLAY_ICON = '<svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="currentColor"><path d="M3 2.5q0-1.2 1.2-.6l9.2 5.3q1.2.8 0 1.6l-9.2 5.3q-1.2.6-1.2-.6Z"/></svg>'


def project_trailer(p):
    label, note, alt = p["trailer"]
    clip = f'../assets/previews/{p["slug"]}-story'
    link = (f'\n    <a id="video" class="cafe-trailer" data-time="00:12" data-clip-title="{e(p["name"])}" '
            f'data-clip-note="{e(note)}" data-clip-alt="{e(alt)}" href="{clip}.mp4" '
            f'data-poster="{clip}.webp" data-zh="{clip}.zh.vtt">{PLAY_ICON}{e(label)} <span>00:12</span></a>\n    ')
    player = ar_studies.PLAYERS.get(p["slug"])
    return ar_studies.shortcut(player, link) if player else link


def teacher_desk():
    """Replay sample rolls and adjust the next route for the Chinese case study."""
    return """
  <section class="sp-design" id="teacher-desk" aria-labelledby="sp-title" tabindex="-1">
    <div class="sp-intro">
      <div><div class="kicker">老师端 · 网页重构</div><h2 id="sp-title">记录与换轨</h2></div>
      <p>选一次记录回放，或预跑下一轮的路线。以下为网页模拟，使用示例数据。</p>
    </div>
    <div class="sp-app" hidden>
      <div class="sp-toolbar">
        <div class="sp-brand">
          <svg width="31" height="31" viewBox="0 0 32 32" aria-hidden="true"><rect height="32" width="32" rx="10" fill="#185946"/><path d="M8 24h11a5 5 0 0 0 0-10h-6a3 3 0 0 1 0-6h4" fill="none" stroke="#dbf7bf" stroke-width="3.4" stroke-linecap="round"/><circle cx="23.5" cy="8" r="3" fill="#ffad65"/></svg><span>Speechplay</span>
        </div>
        <div class="sp-modes" role="group" aria-label="老师端视图">
          <button type="button" data-tab="history" aria-pressed="true">练习记录</button>
          <button type="button" data-tab="edit" aria-pressed="false">下轮设置</button>
        </div>
        <span class="sp-badge">演示数据</span>
      </div>
      <div class="sp-body">
        <div class="sp-main">
          <div class="sp-maphead"><div><small>吹气练习 &nbsp; / &nbsp; 轨道 01</small><h3 id="sp-status">第 1 次 · 停在第一弯</h3></div>
            <button type="button" class="sp-replay" aria-describedby="sp-status">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.6q0-1.3 1.3-.6l8.1 5.2q1.3.8 0 1.6L5.3 14q-1.3.7-1.3-.6z"/></svg>
              <span>回放</span>
            </button>
          </div>
          <div class="sp-map" role="img" aria-labelledby="sp-status" aria-describedby="sp-maptext"></div>
          <p id="sp-maptext">橙色小球表示这次的停点。</p>
        </div>
        <div class="sp-panel">
          <div class="sp-review">
            <div class="sp-stats"><h3>本组记录</h3><span>到达终点 <strong data-finished></strong></span></div>
            <div class="sp-rounds" role="group" aria-label="选择一次回放"></div>
            <button type="button" class="sp-action" data-next>调整下一轮 <span aria-hidden="true">→</span></button>
          </div>
          <div class="sp-settings" hidden>
            <div class="sp-stats"><h3>选择路线</h3><span data-saved>已选双弯</span></div>
            <div class="sp-plans" role="group" aria-label="下轮路线"></div>
            <button type="button" class="sp-action" data-save>保存到下一轮</button>
          </div>
          <div class="sp-saved" hidden>
            <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><circle fill="#d4f0c6" cx="23" cy="23" r="23"/><path stroke="#155642" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" d="m13 24 6 6 14-14"/></svg>
            <h3></h3><p>本组记录已保留。可以预跑新路线，或继续修改。</p>
            <div><button type="button" class="sp-action" data-edit>继续调整</button><button type="button" data-undo>撤销</button></div>
          </div>
          <span class="sr-only" role="status" aria-atomic="true" data-say></span>
        </div>
      </div>
    </div>
    <div class="sp-evolution">
      <div><b>设计过程</b>
        <a class="decision-ref" id="sp-wire" href="#p23">线框图 <small>P23</small> ↗</a>
        <a class="decision-ref" id="sp-ui" href="#p22">初版界面 <small>P22</small> ↗</a>
      </div>
      <a href="../ui.html#track" data-origin="老师端" id="to-track-studio">对比两次停点 <span aria-hidden="true">↗</span></a>
    </div>
  </section>"""


def case_feature(p, *, ja_source=False, bench=""):
    slug = p["slug"]
    base = "../assets/img/" + slug
    if slug == "bread-cafe":
        drink = "红茶" if ja_source else "咖啡"
        caption = "网页交互示例" if ja_source else "网页试玩"
        attributes = '' if ja_source else ' data-clip-title="BREAD CAFE" data-time="00:18"'
        return f"""<div class="counter" id="overview">
    <div class="p-cover">{img(base + '/counter', 'barista', 'BREAD CAFE 咖啡店柜台和店员', '(max-width:600px) 118vw, (max-width:1100px) 760px, 880px', 'fetchpriority="high"')}</div>
    <a id="video" class="cafe-trailer"{attributes} href="../assets/previews/bread-cafe-hd.mp4"
       data-poster="../assets/previews/bread-cafe.webp" data-zh="../assets/previews/bread-cafe.zh.vtt" data-ja="../assets/previews/bread-cafe.ja.vtt">
      {PLAY_ICON}
      实机预览 <span>00:18</span>
    </a>
    <div class="order-fallback"><h2>只改听错的温度。</h2><p>店员把冰{drink}听成了热的。在点单便签上改一下温度，就不用再说一遍。</p></div>
    {order_demo(ja_source=ja_source)}
  </div>
  <div class="counter-caption"><span>点单便签 · {caption}</span>
    <a class="case-link" id="unity-order" data-origin="点单便签" href="../ai/cafe.html#frame-0">查看雨夜点单流程 {ARROW}</a>
  </div>"""
    player = None if ja_source else ar_studies.PLAYERS.get(slug)
    kind, title, body, page, alt = p["feature"]
    overline = f'<div class="kicker">{e(kind)}</div>'
    if slug == "speechplay" and not ja_source:
        overline = (f'<div class="sp-overline">{overline}<a id="full-video" href="{e(p["video"])}" '
                    f'target="_blank" rel="noopener">B 站完整版 {ARROW}</a></div>')
        title = "能拆下来的挡板"
        body = "胶带一粘，老师想少设一道弯就得拆开重做。改用木板后，我在底板上留了插槽，挡板可以随时挪。"
        link = '<a class="case-link" id="try-teacher" href="#teacher-desk">试用老师端 <span aria-hidden="true">↓</span></a>'
    elif bench:
        link = ui_works.ACTIONS[slug]
    elif p["video"]:
        link = video_block(p["video"], ja_source=ja_source, field_test=player == "guide")
    else:
        link = '<a href="#ch8" class="case-link">查看关卡设计 <span aria-hidden="true">↓</span></a>'
    if player:
        picture = case_stories.field_photo(player)
    elif slug == "speechplay" and not ja_source:
        picture = ('<img class="workshop-photo" src="../assets/previews/speechplay-story.webp" '
                   'alt="工作坊实录，孩子在木质轨道上移动障碍，橙色小球停在起点" '
                   'width="1280" height="720" decoding="async" fetchpriority="high">')
    else:
        sizes = "(max-width:790px) 335vw, 170vw" if slug == "speechplay" else "(max-width:790px) 185vw, 1120px"
        picture = img(base, f"p{page:02d}", alt, sizes, 'fetchpriority="high"')
    return f"""<section class="case-feature {slug}" id="overview" aria-label="{e(kind)}">
    <div class="p-cover{' ar-plate' if player else ''}">{picture}{"" if ja_source else project_trailer(p)}</div>
    <div class="feature-copy">
      {overline}
      <h2>{e(title)}</h2>
      <p>{e(body)}</p>{bench}
      {link}
    </div>
  </section>"""


def project_pair(i):
    def link(delta):
        project = PROJECTS[(i + delta) % len(PROJECTS)]
        css = 'class="next" ' if delta == 1 else ''
        label = "下一个项目 →" if delta == 1 else "← 上一个项目"
        return (f'<a {css}href="{project["slug"]}.html"><span>{label}</span>'
                f'<b>{e(project["name"])}</b><small>{e(project["try"])}</small></a>')

    return f'<nav class="pn project-pair" data-reveal aria-label="切换作品">{link(-1)}{link(1)}</nav>'


def build_project(i, p, *, ja_source=False):
    player = None if ja_source else ar_studies.PLAYERS.get(p["slug"])
    subtitle = p["sub"] if ja_source else p.get("zh_sub", p["sub"])
    if player:
        # Keep the original interaction studies as the Japanese catalogue source.
        p = {**p, **p["zh"]}
    intro = p["sub"] if ja_source else p.get("description", subtitle)
    desc = f"{p['name']} · {intro}。{p['role']}"
    share_desc = f"{p['name']} · {subtitle}。{p['role']}" if player else None
    imgs = pages_of(p["slug"])
    chapters = dict(p.get("chapters", []))
    def anchor(n):
        return f"ch{n}" if n in chapters else f"p{n}"
    def original_decisions():
        # The Japanese catalogue references the legacy layout and page labels.
        return "\n".join(
            f'<div data-reveal style="--d:{k * 45}ms"><div class="k">{k + 1:02d} / {e(label)}</div>'
            f'<h3>{e(title)}</h3><p>{e(copy)}</p>'
            f'<a class="decision-ref" id="note-{n}" href="#{anchor(n)}" aria-label="查看{e(label)}原图，第 {n} 页">查看原图 · P{n:02d}'
            f'<svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="8" cy="8" r="5.8"/><path d="m12.5 12.5 5 5M5 8h6M8 5v6"/></svg></a></div>'
            for k, (n, label, title, copy) in enumerate(p["decisions"])
        )
    captions = BOARDS.get(p["slug"])
    if captions and len(captions) != len(imgs):
        raise ValueError(f'Check the page captions for {p["slug"]}: {len(captions)} for {len(imgs)} pages')

    def plate(n, frame):
        title, _, note, _ = captions[n-1] if captions else ("", "", "", "")
        base = "../assets/img/" + p["slug"]
        if p["slug"] == "bread-cafe" and n in (1, 2, 13, 14, 15, 16, 17):
            # Separate the current Unity captures from the original boards used in preview.
            base += "/counter"
        image = img(base, frame, f"{p['name']} 第 {n} 页",
                    "(max-width:960px) 94vw, (max-width:1360px) 72vw, 1000px", 'loading="lazy"')
        chapter = ' class="chap"' if n in chapters else ""
        return (f'<a id="{anchor(n)}" href="{base}/{frame}-2000.webp" data-lb data-reveal{chapter}>'
                f'{image}<span class="board-caption"><span aria-hidden="true">{n:02d}</span>'
                f'<strong>{e(title)}</strong><span class="board-guide">{e(note)}</span>'
                '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.2"/>'
                '<path d="M10 6.5v7m-3.5-3.5h7m1.6 5.1L21 21"/></svg></span></a>')

    gallery = "\n".join(plate(n, frame) for n, frame in enumerate(imgs, 1))
    toc = '<a href="#overview"><i>00</i>项目概览</a>'
    toc += "".join(f'<a href="#ch{n}"><i>{k:02d}</i>{e(name)}</a>' for k, (n, name) in enumerate(p.get("chapters", []), 1))
    back = '<a class="back" href="../index.html#work">← 全部作品</a>'
    if ja_source:
        case_path = back
        prev_p = PROJECTS[i - 1] if i > 0 else None
        next_p = PROJECTS[i + 1] if i < len(PROJECTS) - 1 else None
        pn = ""
        pn += f'<a href="{prev_p["slug"]}.html"><span>← 上一个</span><b>{e(prev_p["name"])}</b></a>' if prev_p else '<span></span>'
        pn += f'<a class="next" href="{next_p["slug"]}.html"><span>下一个 →</span><b>{e(next_p["name"])}</b></a>' if next_p else '<a class="next" href="../index.html#work"><span>返回 →</span><b>全部作品</b></a>'
        pair = f'<div class="pn" data-reveal>{pn}</div>'
        progress = evidence = ''
    else:
        compare_label = {
            "bread-cafe": "改单前后", "speechplay": "轨道原型",
            "ar-soul": "表情手稿", "ar-pressure-quest": "木板与 AR",
        }[p["slug"]]
        case_path = f'''<div class="case-path">
    <div>{back}</div>
    <nav aria-label="快速查看项目">
      <a href="#role">我的工作</a>
      <a href="#decisions" data-compare-entry="{compare_label}"><span>设计决策</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14m-5-5 5 5 5-5"/></svg></a>
    </nav>
  </div>'''
        pair = project_pair(i)
        progress = (' role="progressbar" aria-label="阅读进度" aria-valuemin="0"'
                    ' aria-valuemax="100" aria-valuenow="0"')
        evidence = ""
        if "evidence" in p:
            title, status, more = p["evidence"]
            evidence = ui_works.observation(p["slug"], e(title), e(status), e(more))
    bench = case_stories.sensor_bench() if not ja_source and p["slug"] == "ar-pressure-quest" else ""
    overview = case_feature(p, ja_source=ja_source, bench=bench)
    role = f"""<div class="facts" id="role" data-reveal style="--d:80ms">
    <div><b>{'原作周期' if player else '周期'}</b>{e(p['period'])}</div>
    <div><b>性质</b>{e(p['nature'])}</div>
    <div><b>工具</b>{e(p['tools'])}</div>
    <div><b>我负责</b>{e(p['role'])}</div>
  </div>"""
    note = "" if bench else render_note(p["slug"], anchor, ARROW, ja_source=ja_source)
    if ja_source:
        body = f"""{overview}
  {role}
  <section class="pis" id="decisions"><h2 class="sr-only">设计决策</h2>{original_decisions()}</section>
  {note}"""
    else:
        body = case_stories.case_sections(
            p["slug"], anchor, overview, evidence, ar_studies.playable(player) if player else "",
            teacher_desk() if p["slug"] == "speechplay" else "", role, note)

    contribution = ""
    if not ja_source:
        lead = {
            "bread-cafe": "有人在访谈里提到，怕让店员等太久。我在 Unity 里做了点单原型，把「等一下」放在了点单便签上。",
            "speechplay": "我访谈了康复师，做了纸板和木轨两版教具，设计了老师用的记录界面，也组织了试用。",
            "ar-soul": "我画了掌机向导 Pato，设计了寻宝路线和手机界面。第一项任务很短，和它拍张合影就算完成。",
            "ar-pressure-quest": "我用 Unity 搭了三条赛道。重做森林关时，我把力度提示从屏幕角落挪到了苹果旁边。",
        }[p["slug"]]
        contribution = f'\n  <p class="case-lead" data-reveal>{e(lead)}</p>'
    out = head(f"{p['name']} · 郭骏作品集", "../", desc=desc, path=f"projects/{p['slug']}.html",
               ja_source=ja_source, share_desc=share_desc) + f"""
<div class="progress"{progress}><span></span></div>
<main class="p-hero" id="main" tabindex="-1"><div class="wrap">
  {case_path}
  <div class="kicker" data-reveal>{p['no']} · {e(p['kind'])}</div>
  <h1 data-reveal>{e(p['name'])}</h1>
  <div class="sub" data-reveal style="--d:40ms">{e(subtitle)}</div>{contribution}
  {body}
  <details class="case-book" id="process">
    <summary id="process-toggle"><strong>完整设计过程</strong><span>{len(imgs)} 页 · {len(chapters)} 个章节</span><i aria-hidden="true"></i></summary>
  <div class="cs">
    <nav class="toc" aria-label="项目目录"><div class="t">目录 · CONTENTS</div>{toc}</nav>
    <div class="pages"><div class="label">点开展板看原图，左右翻页</div>
{gallery}
    </div>
  </div>
  </details>
  {pair}
</div></main>
""" + FOOT
    return out


def render_pages(*, ja_source=False):
    """Render shared layouts in memory so each language can be built independently."""
    pages = {
        "index.html": build_index(ja_source=ja_source),
        "ai.html": build_ai_index(ja_source=ja_source),
    }
    for i, p in enumerate(AI_WORKS):
        pages[f'ai/{p["slug"]}.html'] = build_ai(i, p, ja_source=ja_source)
    for i, p in enumerate(PROJECTS):
        pages[f'projects/{p["slug"]}.html'] = build_project(i, p, ja_source=ja_source)
    if not ja_source:
        pages["ui.html"] = head("UI Works · 郭骏的界面设计", "", path="ui.html",
                                desc="体验三套界面。校验一次活动、回放一次练习，或用模拟力度完成一次闯关。") + ui_works.PAGE + FOOT
    return pages


# Stable URLs for boards and gallery images; version the payloads that can change in place.
VERSIONED = re.compile(
    r'(?<![\w./-])(?:\.\./)*(?P<path>assets/(?:[\w./-]+\.(?:css|js|pdf|mp4|vtt)|'
    r'studio/zh/(?:loft|toy)/[\w-]+\.webp|'
    r'studio/(?:zh/)?(?:night-)?(?:preview(?:-840)?|furniture-\d+|(?:swivel|room|empty)-(?:840|1008))\.webp|'
    r'samples/pre-[\w-]+\.webp|field/[\w-]+\.webp|sleeves/life\.svg|reel/poster\.webp|'
    r'previews/(?:bread-cafe|[\w-]+-story)\.webp|ai/style-draw/(?:portfolio|publish|double)\.webp|'
    r'ar/[\w-]+\.webp|playables/harbor-(?:small|wide)\.webp|ai/cafe/hall-live-(?:768|1120)\.webp|'
    r'ai/style-draw/(?:parcel-cut|commute)\.webp|ai/teacher/writing\.webp))(?=["\s,])'
)


def asset_version(path):
    data = (Path(HERE) / path).read_bytes()
    if path.endswith((".css", ".js", ".vtt", ".svg")):
        data = data.replace(b"\r\n", b"\n")
    return hashlib.sha256(data).hexdigest()[:10]


def write_pages(pages, folder=""):
    root = Path(HERE)
    version = lru_cache(None)(asset_version)

    def stamp(m):
        return f'{m[0]}?v={version(m["path"])}'

    rendered = {name: VERSIONED.sub(stamp, page) for name, page in pages.items()}
    for name, page in rendered.items():
        dest = root / folder / name
        if dest.exists() and dest.read_text(encoding="utf-8") == page:
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open("w", encoding="utf-8", newline="\n") as output:
            output.write(page)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build portfolio pages")
    parser.add_argument("--lang", choices=("zh", "ja", "both"), default="both")
    args = parser.parse_args()
    if args.lang in ("zh", "both"):
        pages = render_pages()
        write_pages(pages)
        print(f"built {len(pages)} Chinese portfolio pages")
    if args.lang in ("ja", "both"):
        import generate_ja
        generate_ja.build(render_pages(ja_source=True))
