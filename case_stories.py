"""Chinese case studies. References below use the original board numbers."""
from html import escape as e


def image(name, alt, width, height, *, hero=False, folder="field"):
    loading = 'fetchpriority="high"' if hero else 'loading="lazy"'
    return (f'<img src="../assets/{folder}/{name}.webp" alt="{e(alt)}" '
            f'width="{width}" height="{height}" {loading} decoding="async">')


def field_photo(player):
    if player == "guide":
        return f'''<div class="field-trip">
          {image("guide-pencil", "掌机向导的铅笔手稿", 720, 720, hero=True, folder="compare")}
          {image("pato-lake", "在湖边举起手机，取景框里留出水面和对岸的大楼", 872, 896, hero=True)}
        </div>'''
    return image("sensor-rig", "桌面上的舵机、导线和压力模块", 800, 550, hero=True)


def sensor_bench():
    """Display the raw reading, converted force and control threshold together."""
    return """
      <section class="force-bench" id="making" data-topic="模拟传感器读数" aria-label="模拟串口输入">
        <div class="pressure-sample" hidden>
          <label for="raw-pressure">模拟传感器读数</label>
          <div class="reading"><output for="raw-pressure">1023 − 724 = 299</output><strong>未达到门槛</strong></div>
          <input type="range" min="0" max="1023" value="724" id="raw-pressure" aria-describedby="pressure-hint">
          <div class="pressure-steps" role="group" aria-label="对比门槛两侧的力度">
            <button type="button" data-force="299" aria-pressed="true">力度 299</button>
            <button type="button" data-force="300" aria-pressed="false">力度 300</button>
          </div>
          <small id="pressure-hint">传感器读数越小，换算出的力度越大。</small>
        </div>
      </section>"""


def case_sections(slug, anchor, overview, observation, playable, teacher, role, making):
    def refs(*boards):
        links = ""
        for page, label in boards:
            # Retain old shared links while offering just one action for each board.
            key = f"note-{page}"
            target = {"note-12": "inspect-levels", "note-13": "making-source"}.get(key, key) if slug == "ar-pressure-quest" else key
            text = e(label) if target == key else f'<span id="{key}">{e(label)}</span>'
            links += (f'<a class="decision-ref" id="{target}" href="#{anchor(page)}">{text} '
                      f'<small>P{page:02d}</small><span aria-hidden="true">↗</span></a>')
        if slug == "speechplay":
            links += ('<a href="../assets/field/track-plan.webp" target="_blank" rel="noopener" '
                      'aria-label="在新标签页查看轨道尺寸图">轨道尺寸图 <span aria-hidden="true">↗</span></a>')
        return f'<nav class="study-pages" aria-label="查看相关原图">{links}</nav>'

    # A slot marks the position for the existing draggable comparison on each page.
    comparison = '<span data-proof-slot hidden></span>'
    if slug == "bread-cafe":
        story = f'''<section class="study-wait" id="decisions" data-topic="访谈与等待" aria-labelledby="study-title">
      <div>
        <div class="kicker">点了「等一下」之后</div>
        <h2 id="study-title">“好，准备好再继续。”</h2>
        <small>点单试玩里的店员回应</small>
      </div>
      <div>
        <p>访谈里，有人说一停下来就担心店员等得太久。于是我给店员写了这句回应。没有倒计时，便签也留在原处，想打字时可以接着写。</p>
        {refs((7, "访谈整理"), (15, "点单原稿"), (16, "试说与回顾"))}
      </div>
    </section>'''
        sections = [overview, observation, story, comparison, role, making]
    elif slug == "speechplay":
        story = f'''<section class="study-track" id="decisions" data-topic="工作坊与实物" aria-labelledby="study-title">
      <div class="trial-photos">
        <figure>{image("airball", "吹气筒前的小球和弧形挡板", 1050, 786)}<figcaption>试跑时，球沿着木槽转弯。</figcaption></figure>
        <figure>{image("gates", "在带编号的木板上重新插入橙色挡板", 1220, 721)}<figcaption>重新布置下一轮的障碍。</figcaption></figure>
      </div>
      <div class="trial-text"><div>
        <div class="kicker">工作坊实录</div>
        <h2 id="study-title">挡板旁的数字</h2>
      </div><div>
        <p>木板上刻着编号。我想让老师和孩子指着同一格讨论球停在哪里，再决定动哪一块挡板。</p>
        {refs((14, "关卡草图"), (18, "探头结构"), (25, "现场试用"))}
      </div></div>
    </section>'''
        sections = [overview, comparison, story, observation, teacher, making, role]
    elif slug == "ar-soul":
        story = f'''<section class="study-view" id="decisions" data-topic="手机取景与角色动作" aria-labelledby="study-title">
      <div class="view-outline">
        {image("pato-camera", "原版试拍的取景界面，Pato 只占湖面上方的一小块", 512, 1080)}
        {image("first-wave", "新版模型的圆手套越过机身边缘，招手时轮廓分明", 856, 738, folder="ar")}
      </div>
      <div><div class="kicker">左 · 早期实机取景　 /　右 · 新版模型</div>
        <h2 id="study-title">手套要伸出机身</h2>
        <p>我把 Pato 的手套往外挪了一点，挥手时就能露在黄色机身外面。拍照时，相机也放低了一点，免得挡住嘴。</p>
        {refs((13, "角色设计"), (15, "街头合影"), (16, "回信界面"))}
      </div>
    </section>'''
        sections = [overview, observation, comparison, story, playable, role, making]
    else:
        story = f'''<section class="study-signal" id="decisions" data-topic="Unity 实机与输入" aria-labelledby="study-title">
      <figure>
        {image("quest-reading", "森林关卡的原始画面。口型和方向键在右侧，左下角木纹上有一行红色的压力数值", 2400, 1080)}
        <figcaption><span class="sensor-detail" aria-hidden="true">{image("quest-reading", "", 2400, 1080)}</span><span>左下角放大<br>压力值为 0</span></figcaption>
      </figure>
      <div>
        <div class="kicker">早期 Unity 实机录屏　 /　00:47</div>
        <h2 id="study-title">左下角那个 0</h2>
        <p>红字落在偏橙的木纹上，缩到手机上很难看清。我后来把力度提示挪到苹果旁边，加了一块浅色底。还差多少，盯着苹果就能看。</p>
        {refs((12, "关卡排序"), (13, "口型与力度图"), (14, "实体识别"))}
      </div>
    </section>'''
        sections = [overview, story, playable, comparison, role]
    return "\n  ".join(section.strip() for section in sections)


def research(slug):
    if slug == "bread-cafe":
        return ("实机与试用计划", "试说、隐藏数值和点单回顾", """
      <p class="study-note">目前只用模拟角色核对过对话步骤和记录项。下一步是请练习者独立改单，观察他们能否发现错误、改好便签并核对出餐。</p>""")
    if slug == "speechplay":
        return ("老师端原稿与试用", "线框图和早期记录页", f"""
      <div class="early-screen">
        <figure>{image("session-wire", "过程记录的线框图，练习步骤排在照片区域上方", 1184, 740)}<figcaption>线框图 · 先选步骤，再做记录</figcaption></figure>
        <figure>{image("session-screen", "原稿在纸板试跑照片上用白线标记了小球位置", 1184, 740)}<figcaption>早期界面 · 在现场照片上圈出停点</figcaption></figure>
      </div>
      <p class="study-note">早期界面设计里有照片批注。对比连续几次尝试时，需要逐张找标记。我又试着把停点画在同一条轨道上，网页回放用的是示例数据。</p>""")
    if slug == "ar-soul":
        return ("后续任务", "留信与志愿活动", """
      <p class="study-note">原型里有两种可选的后续任务。愿意参与现场活动的人可以接志愿任务，想一个人散步的也能给下一位路过的人写封信。网页试玩保留了拍照、寻宝和送信的流程。</p>""")
    raise KeyError(slug)
