"""Chinese AR case-study artwork and entry points. The player lives under ar/."""
from html import escape
from pathlib import Path
import re

PLAYERS = {"ar-soul": "guide", "ar-pressure-quest": "quest"}
ANGLES = {
    'guide': [
        ('wave', '招手', 'Pato 举起圆手套，屏幕上的眉毛轻轻抬起', '掌机缩到屏幕一角时，手指细节很难辨认。我把招手的幅度放大，让人先看见它在叫自己。'),
        ('camera', '拍照', 'Pato 双手托起相机，朝镜头眨眼', '到了合影地点，Pato 会举起相机、眨一只眼。动作先告诉人下一步能做什么，文字留在画面边上。'),
        ('letter', '送信', 'Pato 用两只手抱住一封信', '信封放在脸的下方，留出眼睛和嘴。路过的人可以先读一读，再决定要不要回信。'),
        ('found', '庆祝', 'Pato 眯起眼睛，举起双手庆祝', '合影、涂鸦和回信都能各自结束。完成一次，Pato 就会开心地举起手，手记里也多一张卡片。'),
    ],
    'quest': [
        ('forest', '森林越栏', '带有三道横杆、苹果和终点旗的森林模型', '力度达标，苹果就往前滚，遇到横杆会自动跳起。松手能停在原地，下次从刚才的位置继续。'),
        ('city', '城市开路', '建筑之间的小车和能向两侧滑动的路障', '小车碰到挡板会先停下来。继续保持输入，挡板才会向两边打开，玩家能看见自己的动作正在起效。'),
        ('sea', '海湾航行', '带有交错浮标和红白灯塔的海湾模型', '缺口在左右两侧交替出现。想专注于力度时，可以打开辅助转向，让小船自己对准缺口。'),
    ],
}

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


def playable(kind):
    # Version the entry URL with the same revision as the player modules.
    shell = (Path(__file__).parent / "ar/index.html").read_text(encoding="utf-8")
    version = re.search(r'src="\./main\.js\?v=([0-9a-f]+)"', shell)[1]
    url = f"../ar/?play={kind}&amp;v={version}"
    if kind == "guide":
        mode, heading = "动作", "Pato 抬起手，是想做什么？"
        intro = "我保留了原稿里的黄色机身和表情屏，重新做了外壳、可弯折的手臂和四组动作。"
        caption = "校园实景来自原型试拍。网页模拟路线，合影可以选用自己的相机。"
        hint, cta, detail = "照片可下载到本机，回信不发送。", "开始寻宝", "转动模型"
        topic, record, width, height = "角色设计", "实景合成", 856, 702
    else:
        mode, heading = "关卡", "同一个输入，三种反馈。"
        intro = "我按木板上的路线重做了三条赛道。先看角色遇到障碍时怎么动，再试试自己排一轮关卡。"
        caption = "网页用按键模拟压力输入，关卡数值只用于这次互动演示。"
        hint, cta, detail = "无需木板或传感器。", "选择关卡", "试玩这一关"
        topic, record, width, height = "关卡设计", "模拟输入", 736, 564
    shots = ANGLES[kind]
    actions = "".join(
        f'<button type="button" aria-pressed="{str(i == 0).lower()}" data-angle="{tag}" '
        f'data-image="../assets/ar/{tag}.webp" data-description="{escape(alt)}" '
        f'data-note="{escape(note)}">{escape(name)}</button>'
        for i, (tag, name, alt, note) in enumerate(shots)
    )
    tag, name, alt, note = shots[0]
    return f'''<section id="playable" class="ar-project" data-prototype="{kind}" aria-labelledby="ar-title">
  <div class="ar-about">
    <div class="kicker">网页试玩 &nbsp; / &nbsp; {topic}</div>
    <h2 id="ar-title">{heading}</h2>
    <p>{intro}</p>
    <div class="ar-parts" role="group" aria-label="选择{mode}">{actions}</div>
    <p class="ar-explanation" aria-live="polite">{escape(note)}</p>
    <div class="ar-launch"><a data-ar-main id="ar-start" href="{url}" aria-haspopup="dialog">{cta} <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10h16M11 3l7 7-7 7"/></svg></a><small>{hint}</small></div>
  </div>
  <figure class="ar-motion">
    <a data-ar-model id="ar-focus" class="ar-study" aria-label="{detail}，{name}" href="{url}&amp;start={tag}" aria-haspopup="dialog">
      <span class="ar-counter">01 / 0{len(shots)}</span>
      <img src="../assets/ar/{tag}.webp" alt="{escape(alt)}" width="{width}" height="{height}" decoding="async" loading="lazy">
      <strong><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M14 7c7 1.5 6 7-4 7S-2 9 6 7M7 3h6v6H7zM13 11l-3 3 3 3"/></svg>{detail}</strong>
    </a>
    <figcaption class="ar-record"><span>{record}</span>{caption}</figcaption>
  </figure>
</section>'''
