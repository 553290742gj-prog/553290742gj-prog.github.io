"""Gaming insert for the 'After hours' record sleeve."""
from html import escape

# Keep the paired hours together and show lower bounds as supplied.
PLAYTIME = [
    ("Apex 英雄", "竞技射击", 1120, False),
    ("暗区突围＋三角洲行动", "撤离射击", 800, True),
    ("怪物猎人系列", "合作狩猎", 200, True),
    ("艾尔登法环", "开放世界 RPG", 200, False),
    ("幻兽帕鲁", "生存建造", 180, False),
    ("碧蓝幻想 Relink", "动作 RPG", 123, False),
]
MILESTONES = [
    ("trophy", "黑神话：悟空", "本体通关，白金全成就"),
    ("flag", "艾尔登法环", "本体和 DLC 全部通关"),
    ("home", "幻兽帕鲁", "和帕鲁相伴 180 小时"),
    ("clock", "英雄联盟", "从 S3 赛季玩到现在"),
]
ICONS = {
    "trophy": "M6 3h12v5a6 6 0 0 1-12 0zM6 5H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5m-5 2v4m-5 3h10l-1-3H8z",
    "flag": "M5 22V3m0 1c6-5 9 5 16 0v10c-7 5-10-5-16 0",
    "home": "M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9",
    "clock": "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6v6l4 2",
}

# A pixel-art companion to the monitor in the Play edition of the room.
CAT = """<svg class="log-cat" viewBox="0 0 55 28" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="currentColor" d="M0 25h55v1H0zM3 21h7v1H3zm39-2h5v1h-5z" opacity=".32"/>
    <g class="cat-tail">
      <path fill="#ff792f" d="M18 18h-7v-2H9v-2H7v-4H5V6h4v2h2v5h2v2h5z"/>
      <path fill="#bb3b12" d="M7 10h4v2H7zm4 5h2v2h-2z"/>
    </g>
    <path fill="#ff792f" d="M13 23v-6h2v-4h3V7h2V4h2v2h2v2h7V6h2V4h2v3h2v10h-2v2h-2v5h-5v-2h-5v2h-9v-1z"/>
    <path fill="#c94316" d="M24 8h2v3h-2zm4 0h2v3h-2zm-12 7h3v2h-3zm-2 4h4v2h-4z"/>
    <path fill="#fff2ce" d="M22 16h4v-2h4v2h4v3h-2v5h-3v-3h-6v-2h-1zm-6 6h5v2h-5z"/>
    <path fill="#241919" d="M22 12h2v3h-2zm10 0h2v3h-2zm-5 3h2v2h-2z"/>
    <path class="log-heart" fill="#ff5932" d="M42 3h3v1h1V3h3v1h1v3h-1v1h-1v1h-1v1h-1v1h-1v-1h-1V9h-1V8h-1V7h-1V4h1z"/>
  </svg>"""


def game_log(*, ja_source=False):
    peak = max(hours for _, _, hours, _ in PLAYTIME)
    bars, badges = [], []
    for i, (name, genre, hours, plus) in enumerate(PLAYTIME):
        value = f"{hours:,}" + ("+" if plus else "")
        bars.append(f'''<div style="--length:{hours / peak:.4%};--order:{i}">
              <dt>{escape(name)} <span>{escape(genre)}</span></dt><dd>{value} <small>h</small></dd>
            </div>''')
    for icon, name, note in MILESTONES:
        badges.append(f'''<div>
              <dt><svg viewBox="0 0 24 24" aria-hidden="true"><path d="{ICONS[icon]}"/></svg>{escape(name)}</dt>
              <dd>{escape(note)}</dd>
            </div>''')
    marker_note = ('<p>队友在地图上标了一个点。只靠图形和动效，怎样让人一眼分清「来这里」和「别过去」？我在自学 Unity 游戏开发和 UI 原型设计，喜欢琢磨这样的小问题。</p>' if ja_source else
                   '<p>队友在地图上标了一个点，怎么分清是叫我过去，还是提醒我绕开？我画了两种信号，把它们放在同一张港口地图上。<a href="#details" id="log-details">去潮汐港试着发信号 <span aria-hidden="true">↗</span></a></p>')
    return f'''    <dialog id="game-log" aria-labelledby="game-log-title">
      <div class="log-paper">
        <header class="log-head">
          <div>
            <div class="kicker">Side B &nbsp;/&nbsp; 03 &nbsp; Gaming</div>
            <h3 id="game-log-title">游戏存档<i>.</i></h3>
          </div>
          {CAT}
          <button type="button" class="log-close" aria-label="关闭游戏存档" autofocus>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5"/></svg>
          </button>
        </header>
        <div class="log-columns">
          <section aria-labelledby="hours-title">
            <h4 id="hours-title">游戏时长</h4>
            <dl class="playtime">{''.join(bars)}</dl>
          </section>
          <section aria-labelledby="milestones-title">
            <h4 id="milestones-title">我的里程碑</h4>
            <dl class="milestones">{''.join(badges)}</dl>
          </section>
        </div>
        <p class="log-genres"><b>还玩过</b><span>策略、模拟、卡牌、休闲、非对称对抗和互动叙事游戏</span></p>
        <div class="log-end">
          <h4>一个标记，两种意思<i>.</i></h4>
          {marker_note}
        </div>
      </div>
    </dialog>'''
