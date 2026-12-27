"""Chinese UI portfolio sections. The standalone page and home samples use separate JS bundles."""

PRELOAD = """
// Start this screen's artwork alongside its CSS on a direct visit.
if (!history.state?.portfolioDemos && location.hash!=="#track") {
  const picture=document.createElement("link");
  picture.rel="preload";
  picture.as="image";
  picture.href="assets/samples/"+(location.hash==="#quest"?"forest-ui":"sd-cover")+".webp";
  document.head.append(picture);
}"""

HOME = """    <section id="ui" class="ui-notes" aria-labelledby="ui-heading" tabindex="-1" hidden>
      <template id="ui-race-files">
        <link rel="stylesheet" href="assets/css/pressure.css">
        <script src="assets/js/pressure.js" defer></script>
      </template>
      <div class="ui-head">
        <h3 id="ui-heading">UI Works <span>界面设计</span></h3>
        <div class="ui-tabs" role="tablist" aria-label="界面作品">
          <button type="button" id="ui-tab-0" role="tab" aria-controls="ui-panel" aria-selected="true">运营后台<small>概率校验</small></button>
          <button type="button" id="ui-tab-1" role="tab" aria-controls="ui-panel" aria-selected="false" tabindex="-1">老师端<small>对照停点</small></button>
          <button type="button" id="ui-tab-2" role="tab" aria-controls="ui-panel" aria-selected="false" tabindex="-1">游戏反馈<small>299 → 300</small></button>
        </div>
      </div>
      <div id="ui-panel" class="ui-panel" role="tabpanel" aria-labelledby="ui-tab-0">
        <div class="ui-board" id="ui-board" data-examples="__TEST_SUMMARIES__"></div>
        <div class="ui-caption">
          <div class="ui-lead">
            <p id="ui-series"></p>
            <h4 id="ui-question"></h4>
            <p class="ui-intent" id="ui-intent"></p>
            <div id="ui-rules" hidden><div role="group" aria-label="设计标注"></div><p aria-live="polite"></p></div>
          </div>
          <div class="ui-notes-tools">
            <a id="ui-full" data-origin="界面细节" href="ui.html#draw"><span>进入完整界面</span><svg class="arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg></a>
            <button type="button" id="ui-mark" aria-controls="ui-rules" aria-expanded="false">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 2v20M17 2v20M2 7h20M2 17h20"/></svg>
              <span>设计标注</span>
            </button>
          </div>
          <a id="ui-more" data-origin="界面细节" href="ai/style-draw.html#test-log"><span>查看测试原文</span><svg class="arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg></a>
        </div>
      </div>
    </section>
"""

PAGE = """
<main class="wide workshop" id="main" tabindex="-1">
  <header class="ws-mast">
    <div>
      <a class="back" href="index.html#ui">← 首页界面选集</a>
      <h1>UI Works <span>界面设计</span></h1>
    </div>
    <div class="ws-chooser" role="tablist" aria-label="界面设计项目">
      <button id="ws-draw" type="button" data-show="draw" aria-selected="true" role="tab" aria-controls="ws-article">运营后台<small>概率校验</small></button>
      <button id="ws-track" type="button" data-show="track" aria-selected="false" role="tab" aria-controls="ws-article" tabindex="-1">老师端<small>对照停点</small></button>
      <button id="ws-quest" type="button" data-show="quest" aria-selected="false" role="tab" aria-controls="ws-article" tabindex="-1">游戏反馈<small>299 → 300</small></button>
    </div>
    <div class="ws-tools">
          <button type="button" data-notes aria-pressed="false" aria-controls="ws-comments"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v18M17 3v18M3 7h18M3 17h18"/></svg><span>设计标注</span></button>
          <button type="button" data-start-over aria-label="重置当前界面" title="重置当前界面"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M5 9a8 8 0 1 1-.2 6"/></svg><span>重置</span></button>
          <button type="button" data-copy-link aria-label="复制当前界面链接" title="复制当前界面链接"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 14 4-4M9 7l2-2a5.66 5.66 0 0 1 8 8l-2 2m-2 2-2 2a5.66 5.66 0 0 1-8-8l2-2"/></svg></button>
        </div>
  </header>
  <div id="ws-article" role="tabpanel" aria-labelledby="ws-draw" hidden>
    <div class="ws-board">
      <div class="ws-announce" role="status"></div>
      <div id="ws-comments" hidden>
        <div class="ws-dots" role="group" aria-label="查看设计标注"></div>
        <p aria-live="polite"></p>
        <button type="button" aria-label="关闭设计标注"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </div>
      <div id="ws-frame"></div>
    </div>
    <div class="ws-reflection">
      <article><p class="ws-name kicker"><b></b><span></span></p><h2></h2><p class="ws-intent"></p>
        <a id="ws-project" data-origin="UI 专栏" href="ai/style-draw.html"></a>
      </article>
      <div class="ws-evidence"></div>
    </div>
    <div class="ws-bottom"><a href="index.html#work">查看精选作品</a><a id="ws-signals" href="index.html#details">潮汐港 · 集合还是避开？</a><button type="button" id="ws-go"></button></div>
  </div>
  <div class="ws-fallback">
    <p>界面原型需要 JavaScript，也可以直接查看项目记录。</p>
    <a href="ai/style-draw.html">01　衣橱风格局 · 运营与玩家端 ↗</a>
    <a href="projects/speechplay.html">02　SPEECHPLAY · 老师端 ↗</a>
    <a href="projects/ar-pressure-quest.html">03　AR 闯关 · 游戏反馈 ↗</a>
  </div>
</main>
"""

# Enlarged 60–70% portion of the path. Stops 04 and 03 are 63.8 and 67.6.
# Both the small preview and full player use the same scale and sample records.
DETAIL = """
<template id="track-detail">
  <svg aria-hidden="true" viewBox="0 0 628 265">
    <g class="stop-inset" fill="none" pointer-events="none">
      <path d="M401 95 329 150M431 121 397 150" stroke="#437264" stroke-width="1.8" stroke-dasharray="4 4"/>
      <rect x="204" y="150" width="216" height="94" rx="12" fill="#fffefa" stroke="#82a59a" stroke-width="1.8"/>
      <path d="M220 200H404" stroke="#edd0a2" stroke-width="14" stroke-linecap="round"/>
      <path d="M220 200H404" stroke="#ae7935" stroke-dasharray="1.65 16.75" stroke-width="6"/>
      <path d="M290 187V174H360V187" stroke="#185d4c" stroke-width="2.5"/>
      <rect x="288" y="158" width="74" height="29" fill="#fffefa"/>
      <g font-family="Arial,sans-serif" font-size="23" font-weight="bold" text-anchor="middle" fill="#164f44">
        <text x="325" y="181">3.8%</text>
        <text x="290" y="233" font-size="21">04</text><text x="360" y="233" font-size="21">03</text>
      </g>
      <circle cx="290" cy="200" r="10" stroke-width="3" stroke-dasharray="5 3"/>
      <circle cx="360" cy="200" r="10" stroke-width="3" stroke-dasharray="5 3"/>
    </g>
  </svg>
</template>"""
HOME += DETAIL
PAGE += DETAIL

ICONS = {
    "bread-cafe": '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M7 9h32l-3 29H10zM38 13h2a7 7 0 0 1 0 14h-2M3 42h39" fill="#f1c8a2"/><path d="M16 17a7 7 0 0 0 13 0M17 5V2m9 3V2"/></svg>',
    "speechplay": '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path stroke="#a87955" stroke-width="13" d="M7 34h6q7 0 7-9v-5q0-9 8-9h13"/><path stroke="#f7cf96" stroke-width="9" d="M7 33h6q7 0 7-9v-5q0-9 8-9h13"/><circle cx="21" cy="16" r="5" stroke="#d65c22" fill="#ff9640"/></svg>',
    "ar-soul": '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><rect x="5" y="11" width="38" height="28" rx="7" fill="#fdca55"/><rect x="11" y="15" width="26" height="17" rx="5" fill="#25423c"/><path stroke="#f2fff8" d="M18 23q1-4 3 0m6 0q1-4 3 0"/><path d="M14 35h6m11 0h.1m4 0h.1M24 10V5m-2 0h4"/></svg>',
    "ar-pressure-quest": '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M6 32a18 18 0 1 1 36 0M12 30a13 13 0 0 1 24 0M24 11v4M9 19l3 2m27-2-3 2"/><path stroke-width="4" stroke="#df662e" d="M24 30l9-13"/><circle cx="24" cy="30" r="3" fill="#e9a13a"/><path d="M15 39h18"/></svg>',
}

ACTIONS = {
    "bread-cafe": '<button class="evidence-ui" id="trial-shortcut" type="button" aria-haspopup="dialog" hidden>试一次无提示任务 <span aria-hidden="true">↗</span></button>',
    "ar-pressure-quest": '<a class="case-link" href="../ui.html#quest" data-origin="联调记录" id="to-quest-studio">试试力度反馈 <span aria-hidden="true">↗</span></a>',
}


def observation(slug, title, note, more):
    """Keep editorial copy editable next to its project in build.py."""
    return f"""
  <aside class="case-finding" data-note="{slug}" aria-label="{title}">
    <div class="evidence-heading">{ICONS[slug]}<b>{title}</b></div>
    <p>{note}</p>
    <div class="evidence-actions"><a class="case-evidence" href="#making">{more} <span aria-hidden="true">↓</span></a>{ACTIONS.get(slug,"")}</div>
  </aside>"""
