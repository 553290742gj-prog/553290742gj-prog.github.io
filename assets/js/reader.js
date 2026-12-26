// A page-level directory for both the interactive case and its source material.
window.portfolio.mount(() => {
  const book = document.querySelector(".case-book");
  if (!book) return;
  const t = document.documentElement.lang === "ja" ? (_,jp) => jp : zh => zh;
  const dialogs = window.portfolioDialog;
  const opener = document.createElement("button");
  opener.type = "button";
  opener.id = "show-contents";
  opener.setAttribute("aria-haspopup","dialog");
  opener.setAttribute("aria-expanded","false");
  opener.setAttribute("aria-controls","contents");
  opener.setAttribute("aria-label",t("项目目录","プロジェクトの目次"));
  opener.title = opener.getAttribute("aria-label");
  opener.innerHTML = `<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg><span>${t("目录","目次")}</span>`;
  document.querySelector(".links").prepend(opener);

  const list = document.createElement("dialog");
  list.id = "contents";
  list.className = "gj-sheet";
  list.setAttribute("aria-labelledby","contents-title");
  const slides = [...book.querySelectorAll("[data-lb]")];
  const topics = [...document.querySelectorAll("#overview, #playable, #teacher-desk, #role, #iteration, #decisions, #making, #process")];
  const label = {
    overview:document.querySelector(".counter") ? t("试着把热咖啡改成冰的","飲み物の温度を変更する") : t("项目概览","概要"),
    playable:t("交互试玩","ブラウザで体験"),
    "teacher-desk":"老师端 · 记录与调关卡",
    role:t("我的工作与工具","担当と使用ツール"),
    iteration:document.querySelector("[data-compare-entry]")?.dataset.compareEntry||t("前后对比","試作の比較"),
    decisions:document.querySelector("#decisions")?.dataset.topic||t("设计记录","三つの設計判断"),
    making:document.querySelector("#making")?.dataset.topic||document.querySelector("#making summary span")?.textContent||t("开发与验证","開発と検証"),
    process:t("完整设计过程","制作プロセス")
  };
  list.innerHTML = `<div class="contents-head">
    <h2 id="contents-title"></h2><button class="sheet-x" aria-label="${t("关闭目录","目次を閉じる")}" type="button">×</button>
    <div role="group" aria-label="${opener.title}">
      <button type="button" aria-controls="contents-case">${t("项目重点","ポイント")}</button>
      <button type="button" aria-controls="contents-pages">${t("原始展板","制作資料")} <small>${slides.length}</small></button>
    </div></div>
    <nav id="contents-case" aria-label="${t("项目重点","ポイント")}"></nav>
    <nav id="contents-pages" aria-label="${t("原始展板","制作資料")}" hidden></nav>`;
  list.querySelector("h2").textContent = document.querySelector("main h1").textContent;
  document.body.append(list);
  const pair = document.querySelector(".project-pair");
  if (pair) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "切换作品";
    button.setAttribute("aria-controls","contents-work");
    list.querySelector('[role="group"]').append(button);
    const works = document.createElement("nav");
    works.id = "contents-work";
    works.hidden = true;
    works.setAttribute("aria-label","切换作品");
    const cases = [
      ["bread-cafe","BREAD CAFE","改单练习"],
      ["speechplay","SPEECHPLAY UNIVERSE","轨道与应用"],
      ["ar-soul","AR-SOUL TREASURE","户外寻宝"],
      ["ar-pressure-quest","AR PRESSURE QUEST","压力赛道"]
    ];
    cases.forEach(([key,name,note],index) => {
      const link = document.createElement("a");
      link.href = key+".html";
      link.innerHTML = '<small>0' + (index+1) + '</small><span>' + name + '</span><em>' + note + '</em>';
      if (link.pathname === location.pathname) {
        link.setAttribute("aria-current","page");
        link.href = "#overview";
      }
      works.append(link);
    });
    list.append(works);
  }
  const panels = [...list.querySelectorAll("nav")];
  const buttons = [...list.querySelectorAll("[aria-controls]")];
  [topics,slides].forEach((group,n) => {
    const panel = panels[n];
    group.forEach((target,i) => {
      const link = document.createElement("a");
      link.href = "#" + target.id;
      link.innerHTML = '<small aria-hidden="true">' + String(i+1).padStart(2,"0") + '</small><span></span><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>';
      link.querySelector("span").textContent = n ? target.querySelector(".board-caption strong").textContent : label[target.id];
      panel.append(link);
    });
  });
  buttons.forEach((button,n) => { button.onclick = () => show(n); });

  function show(n) {
    buttons.forEach((button,i) => {
      button.setAttribute("aria-pressed",String(i===n));
      panels[i].hidden = i!==n;
    });
    const current = panels[n].querySelector("[aria-current]");
    panels[n].scrollTop = current ? current.offsetTop - (panels[n].clientHeight - current.offsetHeight) / 2 : 0;
  }

  opener.onclick = () => {
    const line = Math.max(150, innerHeight*.36);
    const inBook = book.open && slides[0].getBoundingClientRect().top <= line;
    const targets = inBook ? slides : topics;
    const selected = targets.filter(el => el.getBoundingClientRect().top <= line).pop() || targets[0];
    list.querySelector('[aria-current="location"]')?.removeAttribute("aria-current");
    panels[Number(inBook)].querySelector('a[href="#'+selected.id+'"]').setAttribute("aria-current","location");
    dialogs.open(list,opener);
    opener.setAttribute("aria-expanded","true");
    show(Number(inBook));
  };
  list.onclose = () => opener.setAttribute("aria-expanded","false");
  list.addEventListener("click",event => {
    const link = event.target.closest("a[href]");
    if (link) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      // Restore the source position before expanding the requested chapter.
      dialogs.close(list, () => {
        const source = history.state?.portfolioSource;
        if (link.pathname === location.pathname || !source) {
          window.portfolio.go(link.href);
          return;
        }
        // Keep the original card or intro sheet as the return destination.
        window.portfolio.go(link.href, {portfolioSource:source.sheetDepth ?
          {...source,sheetDepth:source.sheetDepth+1} : source});
      });
      return;
    }
    // A shorter tab can move the centered dialog past the click point.
    if (event.target.closest("[aria-controls]")) return;
    const rect = list.getBoundingClientRect();
    if (event.target.closest(".sheet-x") || event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialogs.close(list);
  });
});
