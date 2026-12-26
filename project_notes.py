"""Portfolio field notes. Page numbers refer to each project's original boards."""
from html import escape
from case_stories import research

# Source files and page numbers stay here for future reviews. The published
# summaries distinguish a test plan, a hands-on session, and a code example.
NOTES = {
    "bread-cafe": (
        ("只改冷热，原来的饮品还在吗？", "温度だけ直すと、飲み物はどうなる？"),
        (
            ("改动前", "修正前", "Unity 初版让练习者重新点单。一次听错，连已经说清楚的部分也要再说一遍。", "Unity の初期版では、一か所聞き間違えると、伝わっていた内容まで最初から注文し直す必要がありました。"),
            ("拆开两个选项", "注文を二つに分ける", "我在 Unity 里把饮品和冷热分开存。点「冰」只更新温度，店员再按整张便签复述。", "飲み物と温度を別々に記録し、「アイス」を押すと温度だけが変わるようにしました。店員は修正後の注文を読み上げます。"),
            ("下一步试用", "次の試用で見る点", "我用 15 个模拟角色核对过对话步骤和记录项。真人试用还没开始。计划每次用 5 到 8 分钟，观察练习者能否独立发现错误、修改并核对出餐。", "5〜8分の試用で、聞き違いに自分で気づき、修正し、注文どおりの品が届いたか確認できるかを観察する予定です。"),
        ),
        19, ("试用方案", "試用の計画"),
    ),
    "speechplay": (
        ("纸板试跑后，为什么要把障碍做成可拆的？", "紙の試作から、取り外せる障害物へ"),
        (
            ("纸板试跑", "紙のコースで試す", "用纸板和小球试过唇力、舌力、呼吸三种玩法后，我发现路线一固定，老师就很难临时调整难度。", "唇・舌・息を使う三つの遊びを紙で試作。コースが固定されていると、その場で難易度を変えにくいことに気づきました。"),
            ("更换一段路线", "一部だけ組み替える", "我保留木质底板，给轨道加了岔路和可拆的障碍。老师看到孩子卡在哪里，就能只换那一段。", "木製の土台に分岐と取り外せる障害物を追加しました。子どもがつまずいた区間だけを、その場で組み替えられます。"),
            ("现场观察", "試用での観察", "试用吹气关卡时，孩子调整口型后吹动了小球。老师能同时看见孩子的动作和小球停下的位置。", "息を吹く課題では、子どもが口の形を変えるとボールが動きました。指導者は口の動きとボールの止まる位置を見比べられます。"),
        ),
        25, ("实物试用", "実物での試行"),
    ),
    "ar-soul": (
        ("带着向导出门，下一步做什么？", "ガイドと外に出たら、次は何をする？"),
        (
            ("制作向导", "ガイドの制作", "我用 Blender 做了掌机造型的向导，又做了实体模型，试着把它放进真实街景里拍照。", "Blender で携帯ゲーム機をモチーフにしたガイドを作り、実物の模型も用意しました。街の中で一緒に撮影してみました。"),
            ("街头试拍", "街での試行", "有人想和向导记录更多风景，也有人担心任务太难，或不清楚出门后该做什么。", "もっと一緒に風景を記録したいという声がある一方で、課題が難しそう、外で何をすればいいか分からないという声もありました。"),
            ("让参与者选择", "参加の仕方を選べる", "我把一次合影设为可以独立完成的任务。想继续探索的人可以再收集卡片，或给下一位路过的人留一封信。", "ガイドとの記念撮影だけでも一つのミッションが完了します。続けたい人はカードを集めたり、次に訪れる人へ手紙を残したりできます。"),
        ),
        14, ("试拍记录", "撮影と試用の記録"),
    ),
    "ar-pressure-quest": (
        ("压力读数怎样控制小球？", "センサーの値でボールを動かす仕組み"),
        (
            ("读取压力", "圧力を読み取る", "在电脑联调时，我让 Arduino 通过串口把读数发给 Unity。Unity 用 1023 减去读数，换算成游戏里的力度值。", "PC での動作確認では、Arduino からシリアル通信で Unity に値を送り、1023 から読み取り値を引いてゲーム内の力の値に変換しました。"),
            ("判断能否移动", "移動の判定", "只有当前关卡的角色接收数值。达到门槛后，方向键才会给小球施力。我还给小球设了速度上限。", "動作中のキャラクターだけが値を受け取ります。設定値に達すると方向キーでボールに力が加わります。速度には上限を設けました。"),
            ("核对反馈", "表示を確かめる", "我把口型示范、当前读数和赛道放进同一画面。球没动时，玩家可以先检查力度，再看方向。", "口の形の見本、現在の値、コースを同じ画面に配置しました。ボールが動かないときは、力の強さと進む方向を順に確認できます。"),
        ),
        13, ("传感器反馈", "センサーの反応"),
    ),
}

LABELS = {
    "开发与验证": "制作と検証",
    "模拟传感器读数": "センサーの値を試す",
    "拖动滑块，看看换算后的力度是否达到 300。这是原型代码里的示例值。": "スライダーを動かして、変換後の値が 300 に届くか試せます。300 は試作コードの初期値です。",
    "允许移动": "移動できる",
    "未达到门槛": "設定値未満",
    "查看原稿": "原稿を見る",
}
for title, steps, page, caption in NOTES.values():
    LABELS[title[0]] = title[1]
    LABELS[caption[0]] = caption[1]
    for zh, ja, body, jp in steps:
        LABELS[zh], LABELS[body] = ja, jp


CAFE_REPLAY = """
      <div class="field-replay" data-field-replay>
        <div class="field-shots">
          <a href="../assets/field/counter-02-sound.webp" target="_blank" rel="noopener" aria-label="在新标签页看逐字练习原图">
            <img src="../assets/field/counter-02-sound.webp" loading="lazy" decoding="async" width="1600" height="900" alt="Unity 柜台左侧显示口型示范，例句里正在练的字加了下划线">
          </a>
          <a hidden href="../assets/field/counter-03-hidden.webp" target="_blank" rel="noopener" aria-label="在新标签页看隐藏匹配度原图">
            <img loading="lazy" decoding="async" width="1600" height="900" alt="Unity 试说面板仍显示转写内容，匹配度一行已经收起">
          </a>
          <a hidden href="../assets/field/counter-06-reflection.webp" target="_blank" rel="noopener" aria-label="在新标签页看点单回顾原图">
            <img loading="lazy" decoding="async" width="1600" height="900" alt="Unity 练习完成后的回顾页，可回看订单或继续练习">
          </a>
        </div>
        <div class="field-scenes">
          <div class="kicker">Unity 实机 · 柜台练习</div>
          <h3>店员听不到试说</h3>
          <div class="field-choices" role="group" aria-label="切换实机画面">
            <button type="button" aria-pressed="true">练一个字</button><button type="button" aria-pressed="false">隐藏数值</button><button type="button" aria-pressed="false">点单回顾</button>
          </div>
          <div class="field-caption" aria-live="polite">
            <p>转写和例句差一个字时，点这个字，跟着口型再试一次。</p>
            <p hidden>匹配度只比较两段文字，不能评价发音。点一下就能收起数值。</p>
            <p hidden>取杯后可以核对订单，自己决定是否继续练习。</p>
          </div>
          <small>实机演示使用预设的转写结果，数值只用于展示操作过程。</small>
        </div>
      </div>
      <div class="trial-invite" hidden>
        <div><h3>自己试一次</h3><p>隐藏操作提示，结束后查看本次记录。</p></div>
        <div class="trial-actions">
          <button type="button" id="try-order" aria-haspopup="dialog">试做任务 <svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></button>
          <button type="button" id="copy-task" aria-live="polite">复制任务链接</button>
          <input type="url" readonly aria-label="独立任务链接" hidden>
        </div>
      </div>"""


def render_note(slug, anchor, arrow, *, ja_source=False):
    if slug not in NOTES:
        return ""
    title, steps, page, caption = NOTES[slug]
    section, heading, replay = "开发与验证", title[0], ""
    if ja_source:
        columns = "".join(
            f'<li><h3><span>{i+1:02d}</span>{escape(label)}</h3><p>{escape(body)}</p></li>'
            for i, (label, _, body, _) in enumerate(steps))
        content = f"<ol>{columns}</ol>"
    else:
        section, heading, content = research(slug)
        content = content.strip()
        if slug == "bread-cafe":
            replay = CAFE_REPLAY
    pressure = ""
    if ja_source and slug == "ar-pressure-quest":
        hint = "拖动滑块，看看换算后的力度是否达到 300。这是原型代码里的示例值。"
        pressure = f"""
      <div class="pressure-sample" hidden>
        <label for="raw-pressure">模拟传感器读数</label>
        <input type="range" min="0" max="1023" value="723" id="raw-pressure" aria-describedby="pressure-hint">
        <div class="reading"><output for="raw-pressure">1023 − 723 = 300</output><strong>允许移动</strong></div>
        <small id="pressure-hint">{hint}</small>
      </div>"""
    return f"""<details class="field-note" id="making">
    <summary><span>{escape(section)}</span><strong>{escape(heading)}</strong><i aria-hidden="true"></i></summary>
    <div class="note-body">
      {content}{pressure}{replay}
      <a class="decision-ref" id="making-source" href="#{anchor(page)}"><span>查看原稿</span><b>{escape(caption[0])}</b> P{page:02d} {arrow}</a>
    </div>
  </details>"""
