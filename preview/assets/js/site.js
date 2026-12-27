// Common navigation, transitions, chapter tracking and image viewer.
window.portfolio.mount(signal => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const html = document.documentElement;
  const ja = html.lang === "ja";
  html.classList.add("js");

  const theme = document.querySelector(".theme");
  const menu = document.querySelector("#menu");
  const openMenu = document.querySelector(".menu-open");
  const modes = document.querySelector(".modes");
  const switches = [...document.querySelectorAll(".modes [data-mode]")];
  (theme || modes).hidden = openMenu.hidden = false;
  function syncTheme() {
    const dark = html.dataset.theme === "dark";
    theme?.setAttribute("aria-pressed", String(dark));
    switches.forEach(el => el.setAttribute("aria-pressed",String(el.dataset.mode === (dark ? "dark" : "light"))));
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(html).getPropertyValue("--paper").trim();
  }
  function changeMode(mode) {
    html.dataset.theme = mode;
    try { localStorage.setItem("gj-preview-theme", html.dataset.theme); } catch {}
    syncTheme();
  }
  theme?.addEventListener("click", () => changeMode(html.dataset.theme === "dark" ? "light" : "dark"));
  switches.forEach(el => el.addEventListener("click", () => changeMode(el.dataset.mode)));
  syncTheme();
  addEventListener("pageshow", () => {
    try { html.dataset.theme = localStorage.getItem("gj-preview-theme") || "light"; } catch {}
    syncTheme();
  }, {signal});
  const dialogs = window.portfolioDialog;
  // A language switch follows the visible content, even after a manual
  // scroll. Use stable fragments rather than copying an offset between scripts.
  function readingAnchor() {
    if (scrollY < 60) return "";
    const inset = parseFloat(getComputedStyle(html).scrollPaddingTop) || 0;
    const line = (innerHeight + inset) / 2;
    const selected = document.getElementById(location.hash.slice(1));
    if (selected?.matches("main [id]:not(dialog)") && selected.getClientRects().length) {
      const rect = selected.getBoundingClientRect();
      const margin = parseFloat(getComputedStyle(selected).scrollMarginTop) || 0;
      if (Math.abs(rect.top - inset - margin) < 24) return selected.id;
    }
    const near = (selector, y = line) => [...document.querySelectorAll(selector)].find(el => {
      const rect = el.getBoundingClientRect();
      return rect.height && rect.top <= y && rect.bottom >= y;
    });
    if (book?.open) {
      const page = near(".case-book .pages a");
      if (page) return page.id;
    }
    const targets = "#playable, #teacher-desk, #details, #ui, #overview, #making[open], #iteration, #decisions, #role, #process, .ai-frame:not([hidden]), .ai-copy, .card, .bio > div";
    const detail = near(targets) || near(targets,line - 32) || near(targets,line + 32);
    if (detail) return detail.id;
    const section = near("main > section");
    if (section?.id === "after-hours") return section.querySelector(".track[open]")?.id || section.id;
    return section?.id || near("main [id]:target, #contact",innerHeight * .65)?.id || "";
  }
  function translatedAnchor() {
    if (document.querySelector("main.workshop")) return "work";
    const selected = document.getElementById(location.hash.slice(1));
    const anchor = readingAnchor() || (selected?.matches(".ai-frame:not([hidden])") ? selected.id : "");
    if (!ja && anchor === "teacher-desk") return "playable";
    if (!ja && ["details","ui","ui-full","ui-more","ui-direct"].includes(anchor)) return "work";
    return !ja && anchor === "frame-7" && document.querySelector("#frame-7 .odds") ? "frame-6" : anchor;
  }
  const direct = document.querySelector(".nav-lang");
  for (const type of ["pointerdown","focus","click"]) {
    direct.addEventListener(type, () => { direct.hash = translatedAnchor(); });
  }
  openMenu.onclick = () => {
    const translation = menu.querySelector(".language-link");
    translation.hash = translatedAnchor();
    const sections = [...document.querySelectorAll("main > section, #work > #ui, #work > #details")].filter(el=>el.getClientRects().length);
    const current = sections.reverse().find(el=>el.getBoundingClientRect().top <= innerHeight * .48);
    const hash = sections.length ? "#" + (current?.id || "top") : "";
    for (const link of menu.querySelectorAll("nav a")) {
      const studio = /\/ui\.html$/.test(link.pathname);
      const inUI = !!document.querySelector("main.workshop") || hash === "#ui";
      const here = inUI ? studio : !!hash && (hash === "#details" ? link.hash === "#work" : link.hash === hash);
      if (here) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    }
    openMenu.setAttribute("aria-expanded","true");
    dialogs.open(menu,openMenu);
  };
  menu.addEventListener("close", () => openMenu.setAttribute("aria-expanded","false"));
  menu.addEventListener("click", event => {
    const bounds = menu.getBoundingClientRect();
    const link = event.target.closest("a");
    if (link && !link.hasAttribute("download")) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialogs.close(menu, () => window.portfolio.go(link.href, window.portfolio.languageState(link)));
    } else if (link || event.target.closest("button") || event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialogs.close(menu);
  });

  // Keep reading copy immediately available. Only the project media enter on scroll.
  const reveal = document.querySelectorAll(ja ? "[data-reveal]" : ".card[data-reveal],.pages a[data-reveal]");
  if (!ja) document.querySelectorAll("[data-reveal]:not(.card,.pages a)").forEach(el => el.classList.add("in"));
  if (reduce || html.classList.contains("resuming") || !("IntersectionObserver" in window)) {
    reveal.forEach(el => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    }, {rootMargin: ja ? "0px 0px 42px 0px" : "0px 0px 96px 0px"});
    reveal.forEach(el => io.observe(el));
    signal.addEventListener("abort", () => io.disconnect());
  }

  const bar = document.querySelector(".progress span");
  const book = document.querySelector(".case-book");
  const shots = [...document.querySelectorAll(".pages a[data-lb]")];
  const directory = book?.querySelector(".toc .t");
  const summary = book?.querySelector("summary");
  // A small screen can fit a dozen sheets within native lazy-loading's
  // lookahead. Keep their dimensions but fetch only adjacent boards.
  const deferred = new Map();
  const covers = document.querySelectorAll("#work picture source[data-small]");
  if (!("IntersectionObserver" in window)) covers.forEach(placeholder=>placeholder.remove());
  // If a resized cover fails, try the source once. Keep the project title
  // and the link usable even when neither file can be reached.
  for (const img of document.querySelectorAll(".card .thumb img")) {
    const frame = img.closest(".thumb");
    let tried = false;
    const retry = () => {
      const picture = img.closest("picture");
      if(picture?.querySelector("[data-small]")){
        picture.querySelector("[data-small]").remove();deferred.delete(img);return;
      }
      if (!tried && (img.srcset || picture?.querySelector("source[srcset]"))) {
        tried = true;
        deferred.delete(img);
        picture?.querySelectorAll("source").forEach(node=>node.removeAttribute("srcset"));
        img.removeAttribute("srcset");
        img.src = img.src;
      } else frame.classList.add("has-media-error");
    };
    img.addEventListener("load",()=>frame.classList.remove("has-media-error"),{signal});
    img.addEventListener("error",retry,{signal});
    if (img.complete && img.currentSrc && !img.naturalWidth) retry();
    window.addEventListener("online",()=>{
      if (frame.classList.contains("has-media-error")) img.src = window.portfolio.retryAsset(img.src);
    },{signal});
  }
  if ((covers.length || (book && matchMedia("(max-width:960px)").matches)) && "IntersectionObserver" in window) {
    const pending = "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='16'%20height='9'/%3E 1x";
    // During Back/Forward the address can change while the previous page
    // is still mounted. Ignore its observer until the destination takes over.
    const owner = location.pathname;
    const load = image => {
      if (signal.aborted || location.pathname !== owner || !deferred.has(image)) return;
      const spacer = image.closest("picture")?.querySelector("source[data-small]");
      if (spacer) spacer.remove();
      else image.srcset = deferred.get(image);
      deferred.delete(image);
      observer.unobserve(image);
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) load(entry.target);
    // The shorter mobile mast now brings the second card closer. Keep its
    // small placeholder until scroll approaches, without deferring the first.
    }, {rootMargin:covers.length&&matchMedia("(max-width:760px)").matches?"110px 0px":"220px 0px"});
    // Preserve the original source selection across rotation and resizing.
    // A temporary first source delays only offscreen images. Without JS the
    // browser still has real image URLs and native lazy loading.
    for (const source of covers) {
      const image = source.parentElement.querySelector("img");
      deferred.set(image,image.srcset);
      observer.observe(image);
      const card=image.closest(".card");
      for(const name of ["focus","pointerenter"]){
        card?.addEventListener(name,()=>load(image),{signal,once:true});
      }
    }
    for (const shot of shots) {
      const image = shot.querySelector("img");
      if (!image.srcset || image.naturalWidth) continue;
      deferred.set(image,image.srcset);
      image.srcset = pending;
      // At phone widths an 800px preview already covers two device pixels
      // per CSS pixel. Tapping it still opens the original 2000px sheet.
      if (devicePixelRatio > 2) {
        const cap = Math.floor(800 / devicePixelRatio);
        image.sizes = `(max-width:420px) ${cap}px, ` + image.sizes;
      }
      observer.observe(image);
    }
    addEventListener("beforeprint", () => deferred.forEach((_,image)=>load(image)), {signal});
    signal.addEventListener("abort", () => observer.disconnect(), {once:true});
  }
  // Expand before positioning a deep link, including a return from a different
  // project. A collapsed gallery must not report all chapters at scrollY = 0.
  if (book) {
    const containsPage = hash => !history.state?.portfolioLayer &&
      /^#(?:p|ch)\d+$/.test(hash) && book.contains(document.getElementById(hash.slice(1)));
    if (history.state?.portfolioBook || containsPage(location.hash)) book.open = true;
    book.addEventListener("toggle", () => {
      try { history.replaceState({...history.state, portfolioBook:book.open}, ""); } catch {}
      if (!book.open && containsPage(location.hash)) window.portfolio.remember(book.querySelector("summary"), "#process");
      updateReading();
    }, {signal});
    document.querySelector("main").addEventListener("click", event => {
      const a = event.target.closest('a[href^="#"]');
      if (a && !a.matches(".decision-ref") && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && containsPage(a.hash)) {
        book.open = true;
      }
    }, {signal});
    addEventListener("hashchange", () => {
      if (containsPage(location.hash)) book.open = true;
    }, {signal});
  }
  const links = [...document.querySelectorAll(".toc a:not(.toc-return)")];
  const sections = links.map(link => document.querySelector(link.hash));
  let active = -1, readingPage = 0;
  function updateReading() {
    html.classList.toggle("scrolled", scrollY > 104);
    if (!bar) return;
    // Keep the overview's finish line independent of the optional slide deck.
    const end = summary.getBoundingClientRect().bottom;
    const max = Math.max(1,scrollY + end - innerHeight * .72);
    let ratio = Math.min(1, Math.max(0,scrollY/max));
    const readingSlides = book.open && end < Math.max(100,innerHeight*.3);
    bar.classList.toggle("in-book", ja ? book.open && end < 80 : readingSlides);
    let next = 0;
    const line = Math.max(160,innerHeight*.35);
    if (book.open && shots.length > 1) {
      // Explanations wrap differently across languages and viewport sizes.
      let lo = 0, hi = shots.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (shots[mid].getBoundingClientRect().top <= line) lo = mid + 1;
        else hi = mid;
      }
      const n = Math.max(1,lo);
      if (n !== readingPage) {
        readingPage = n;
        directory.textContent = (ja ? "資料 · " : "图册 · ") + n + " / " + shots.length;
      }
    }
    if (!ja) {
      if (readingSlides) ratio = readingPage / shots.length;
      const percent = Math.round(100 * ratio);
      const value = readingSlides ? "图册第 " + readingPage + " 页，共 " + shots.length + " 页" : "项目重点 " + percent + "%";
      const meter = bar.parentElement;
      if (meter.getAttribute("aria-valuetext") !== value) {
        meter.setAttribute("aria-valuenow",String(percent));
        meter.setAttribute("aria-valuetext",value);
        const opener = document.getElementById("show-contents");
        if (opener) {
          opener.setAttribute("aria-label","项目目录 · " + value);
          if (readingSlides) opener.dataset.page = readingPage + "/" + shots.length;
          else delete opener.dataset.page;
        }
      }
    }
    bar.style.transform = "scaleX(" + ratio + ")";
    sections.forEach((el,i) => {
      if ((!i || book?.open) && el.getBoundingClientRect().top <= line) next=i;
    });
    if (active === next) return;
    active = next;
    links.forEach((link,i) => {
      link.classList.toggle("on",i === active);
      if (i === active) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    });
  }
  // Replace only the settled chapter. Transient headings during a smooth
  // jump should neither change the destination nor fill the browser history.
  function shareSection() {
    if (!book?.open || document.querySelector("dialog[open]") || signal.aborted) return;
    const target = location.hash === "#process" ? book.querySelector("summary") : document.getElementById(location.hash.slice(1));
    if (target?.matches(".pages a, #video, #playable, #teacher-desk, #minute, #stamps, #iteration, #role, #making, #decisions, summary") && target.getBoundingClientRect().bottom > 0 &&
        target.getBoundingClientRect().top < innerHeight) return;
    const inArticle = sections[0].getBoundingClientRect().top <= Math.max(160,innerHeight*.35);
    const hash = inArticle ? links[active]?.hash : "#top";
    if (hash && hash !== location.hash && (inArticle || location.hash)) {
      window.portfolio.remember(null,hash);
    }
  }
  let readingFrame, readingTimer;
  addEventListener("scroll",() => {
    if (links.length) {
      clearTimeout(readingTimer);
      readingTimer = setTimeout(shareSection,180);
    }
    if (!readingFrame) readingFrame = requestAnimationFrame(() => {
      readingFrame = 0;
      updateReading();
    });
  },{passive:true,signal});
  addEventListener("resize",updateReading,{signal});
  if (bar) document.querySelector("#making")?.addEventListener("toggle",updateReading,{signal});
  addEventListener("pageshow",updateReading,{signal});
  addEventListener("portfolio:show",updateReading,{signal});
  signal.addEventListener("abort",() => {
    cancelAnimationFrame(readingFrame);
    clearTimeout(readingTimer);
  });
  updateReading();
  /* ---------- lightbox for portfolio pages ---------- */
  if (shots.length) {
    const lb = document.createElement("dialog");
    lb.className = "lb"; lb.id = "viewer"; lb.setAttribute("aria-label",ja ? "作品画像" : "项目图片");
    lb.innerHTML = `
      <button class="lb-x" aria-label="${ja ? "閉じる" : "关闭"}">×</button>
      <div class="lb-parts" role="group" aria-label="${ja ? "表示範囲" : "分区阅读"}" hidden>
        <button type="button" data-side="all">${ja ? "全体" : "整页"}</button>
        <button type="button" data-side="left">${ja ? "左側" : "左侧"}</button>
        <button type="button" data-side="right">${ja ? "右側" : "右侧"}</button>
      </div>
      <button class="lb-prev" aria-label="${ja ? "前のページ" : "上一页"}">‹</button>
      <div class="lb-stage"><img alt="" draggable="false"></div>
      <div class="lb-cap"><span class="n" aria-live="polite"></span><span class="lb-label"></span><span class="hint"></span></div>
      <button class="lb-next" aria-label="${ja ? "次のページ" : "下一页"}">›</button>`;
    document.body.appendChild(lb);
    const stage = lb.querySelector(".lb-stage"), img = stage.querySelector("img");
    const num = lb.querySelector(".lb-cap .n"), hint = lb.querySelector(".lb-cap .hint");
    const touch = matchMedia("(pointer: coarse)").matches;
    const defaultHint = ja
      ? (touch ? "ダブルタップで拡大 · 左右で移動 · 下で閉じる" : "ダブルクリックかホイールで拡大 · ← → 移動 · Esc 閉じる")
      : (touch ? "双击放大 · 左右翻页 · 下滑关闭" : "双击或滚轮放大 · ← → 翻页 · Esc 关闭");
    hint.textContent = defaultHint;
    const parts = lb.querySelector(".lb-parts");
    const portrait = matchMedia("(max-width:760px) and (orientation:portrait)");
    const canRead = () => !!book && portrait.matches;
    let side = "all";
    function setSide(value) {
      side = value;
      lb.classList.toggle("reading", value === "left" || value === "right");
      for (const button of parts.children) {
        button.setAttribute("aria-pressed", String(button.dataset.side === value));
      }
      hint.textContent = lb.classList.contains("reading") ? (ja ? "左右にドラッグ · 下へスワイプで閉じる" : "左右拖动查看 · 下滑关闭") : defaultHint;
    }
    const landscape = matchMedia("(pointer:coarse) and (max-width:960px) and (orientation:landscape)");
    let idleTimer, tapTimer, lastTap;
    function controls(visible) {
      clearTimeout(idleTimer);
      lb.classList.toggle("idle", !visible);
      if (visible && landscape.matches) {
        idleTimer = setTimeout(() => lb.classList.add("idle"), 2800);
      }
    }
    function cancelTimers() {
      clearTimeout(idleTimer);
      clearTimeout(tapTimer);
      lastTap = null;
    }
    signal.addEventListener("abort", cancelTimers);

    /* zoom state: scale s, offset (tx, ty) in screen px, origin at image centre */
    let s = 1, tx = 0, ty = 0;
    const MAX = 4;
    const clamp = () => {
      const w = img.offsetWidth, h = img.offsetHeight;
      const mx = Math.max(0, (w * s - innerWidth) / 2 + 24);
      const my = Math.max(0, (h * s - innerHeight) / 2 + 24);
      if (s <= 1.001) { s = 1; tx = ty = 0; return; }
      tx = Math.min(mx, Math.max(-mx, tx));
      ty = Math.min(my, Math.max(-my, ty));
    };
    const apply = (anim) => {
      clamp();
      if (s === 1 && side !== "all") setSide("all");
      if (s > 1 && !lb.classList.contains("zoomed") && lb.contains(document.activeElement) && !parts.contains(document.activeElement)) {
        lb.querySelector(".lb-x").focus({preventScroll:true});
      }
      img.style.transition = anim && !reduce ? "transform .3s cubic-bezier(.22,.61,.36,1)" : "none";
      img.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
      lb.classList.toggle("zoomed", s > 1);
    };
    /* zoom to scale ns keeping the screen point (cx, cy) fixed */
    const zoomAt = (ns, cx, cy, anim) => {
      if (side !== "") setSide("");
      ns = Math.min(MAX, Math.max(1, ns));
      const r = img.getBoundingClientRect();
      const ox = r.left + r.width / 2, oy = r.top + r.height / 2;   // current centre
      const k = ns / s;
      tx += (cx - ox) * (1 - k);
      ty += (cy - oy) * (1 - k);
      s = ns;
      apply(anim);
    };
    function read(value, animate = true) {
      setSide(value);
      s = side === "all" ? 1 : Math.max(1,Math.min(2, (lb.clientHeight-132) / img.offsetHeight));
      tx = (side === "left" ? 1 : -1) * (s-1) * img.offsetWidth / 2;
      ty = 0;
      apply(animate);
    }
    const reset = () => read("all",false);
    parts.addEventListener("click", event => {
      const button = event.target.closest("[data-side]");
      if (button) read(button.dataset.side);
    });
    addEventListener("resize", () => {
      if (!lb.open) return;
      parts.hidden = !canRead();
      cancelTimers();
      read(canRead() && side ? side : "all",false);
      controls(true);
    }, {signal});

    let cur = 0, initial = 0, reference = null;
    // Chapters use stable, generated anchors. Remember the precise image
    // separately for this visitor and keep copied links valid in a fresh tab.
    function chapterHash(index) {
      if (!links.length) return;
      while (index > 0 && !shots[index].classList.contains("chap")) index--;
      return "#" + shots[index].id;
    }

    const desktop = matchMedia("(min-width:961px) and (pointer:fine)");
    let strip;
    function markThumbnail() {
      if (strip) strip.hidden = !!reference;
      if (reference) return;
      if (!desktop.matches || shots.length < 2) return;
      // Reuse already decoded slides. Never request the full-resolution
      // lightbox asset for a thumbnail, or build the strip before opening.
      if (!strip) {
        strip = document.createElement("div");
        strip.className = "lb-thumbs";
        strip.setAttribute("role","group");
        strip.setAttribute("aria-label",ja ? "画像を選ぶ" : "选择图片");
        shots.forEach((shot,i) => {
          const source = shot.querySelector("img");
          const button = document.createElement("button");
          const what = shot.querySelector(".board-caption strong")?.textContent || source.alt;
          button.title = (i + 1) + " / " + what;
          button.setAttribute("aria-label",button.title);
          const preview = new Image();
          preview.alt = "";
          preview.loading = "lazy";
          preview.fetchPriority = "low";
          preview.src = deferred.get(source)?.split(" ")[0] || (source.complete && source.currentSrc) ||
            source.srcset.split(" ")[0] || source.src || shot.href;
          button.append(preview);
          button.onclick = () => show(i);
          strip.append(button);
        });
        lb.append(strip);
      }
      const selected = strip.children[cur];
      const old = strip.querySelector("[aria-current]");
      if (old) old.removeAttribute("aria-current");
      selected.setAttribute("aria-current","true");
      for (const item of strip.children) item.tabIndex = item === selected ? 0 : -1;
      if (strip.contains(document.activeElement)) selected.focus({preventScroll:true});
    }
    desktop.addEventListener("change", () => {
      if (lb.open) markThumbnail();
    }, {signal});
    const show = (i) => {
      const previous = cur;
      cancelTimers();
      controls(true);
      cur = (i + shots.length) % shots.length;
      parts.hidden = !canRead();
      reset();
      const caption = shots[cur].querySelector(".board-caption");
      img.alt = caption ? caption.querySelector(".board-guide").textContent : shots[cur].querySelector("img").alt;
      lb.querySelector(".lb-label").textContent = caption?.querySelector("strong").textContent || "";
      img.src = shots[cur].getAttribute("href");
      num.textContent = `${ja ? "画像" : "图片"} ${cur + 1} / ${shots.length}`;
      markThumbnail();
      if (lb.open && links.length && history.state?.portfolioLayer) {
        const layer = {...history.state.portfolioLayer, trigger:reference?.id || shots[cur].id, image:shots[cur].id};
        try { history.replaceState({...history.state,portfolioLayer:layer},"","#"+shots[cur].id); } catch {}
      }
      if (lb.open && !reduce) {
        stage.getAnimations().forEach(a => a.cancel());
        stage.animate([{opacity:.55,translate:i < previous ? "-10px" : "10px"},{opacity:1,translate:"0px"}],
                      {duration:180, easing:"ease-out"});
      }
    };
    const close = () => dialogs.close(lb);
    function openShot(trigger, i) {
      // A reference is a peek at a single slide. Its return target stays in
      // the article even when the reader turns pages inside the viewer.
      reference = trigger.matches(".decision-ref") ? trigger : null;
      const saved = history.state?.portfolioLayer;
      const remembered = shots.findIndex(shot => shot.id === saved?.image);
      initial = saved ? shots.findIndex(shot => shot.id === history.state?.portfolioPosition?.id) : i;
      show(remembered < 0 ? i : remembered);
      lb.classList.add("on");
      dialogs.open(lb,trigger,book ? "#" + shots[cur].id : undefined);
      if (reference && canRead()) {
        // Use the known slide aspect ratio before the full-size image arrives.
        read("left",false);
      }
    }
    if (book) {
      img.width = 2000;
      img.height = 1125;
      book.closest("main").querySelectorAll(".decision-ref").forEach(a => {
        const i = shots.indexOf(document.getElementById(a.hash.slice(1)));
        if (i < 0) return;
        a.setAttribute("aria-haspopup","dialog");
        a.addEventListener("click", ev => {
          if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
          ev.preventDefault();
          openShot(a,i);
        });
      });
    }
    shots.forEach((a,i) => {
      if (!a.id) a.id = "shot-" + i;
      a.setAttribute("aria-haspopup","dialog");
      a.addEventListener("click", ev => {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
        openShot(a,i);
      });
    });
    lb.addEventListener("layer:closed", () => {
      cancelTimers();
      pts.clear();
      last = pinch = swipe = null;
      releaseDrag(false);
      lb.classList.remove("on");
      reset();
      if (reference || initial === cur) return;
      const shot = shots[cur];
      shot.dispatchEvent(new Event("viewer:select",{bubbles:true}));
      shot.classList.add("in");
      shot.focus({preventScroll:true});
      shot.scrollIntoView({block:links.length ? "start" : "nearest",behavior:"instant"});
      updateReading();
      if (links.length) window.portfolio.remember(shot, chapterHash(cur));
    });
    lb.querySelector(".lb-x").onclick = close;
    lb.querySelector(".lb-prev").onclick = (e) => { e.stopPropagation(); show(cur - 1); };
    lb.querySelector(".lb-next").onclick = (e) => { e.stopPropagation(); show(cur + 1); };
    /* pointer capture retargets clicks to the stage, so test the point against the image */
    const onImage = (e) => {
      const r = img.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    };
    stage.addEventListener("click", (e) => {
      // Some touch browsers send an untyped click after the pointerup gesture.
      if (moved || s !== 1 || onImage(e) || e.pointerType === "touch" || (touch && !e.pointerType)) return;
      clearTimeout(tapTimer);
      tapTimer = setTimeout(close, 260);           // let a double-click cancel it
    });
    addEventListener("keydown", (e) => {
      if (!lb.open || lb.classList.contains("is-closing") || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Tab") { cancelTimers(); lb.classList.remove("idle"); }
      if (e.key === "Escape") { e.preventDefault(); s > 1 ? reset() : close(); }
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        show(e.key === "Home" ? 0 : shots.length - 1);
      }
      if (e.key === "+" || e.key === "=") zoomAt(s * 1.5, innerWidth / 2, innerHeight / 2, true);
      if (e.key === "-") zoomAt(s / 1.5, innerWidth / 2, innerHeight / 2, true);
    },{signal});

    /* desktop: double-click toggles, wheel zooms around the cursor */
    let touchZoomAt = 0;   // some browsers also fire dblclick after a touch double-tap
    stage.addEventListener("dblclick", (e) => {
      clearTimeout(tapTimer);
      if (Date.now() - touchZoomAt < 600) return;
      if (s > 1) { s = 1; tx = ty = 0; apply(true); }
      else if (onImage(e)) zoomAt(2.5, e.clientX, e.clientY, true);
    });
    stage.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoomAt(s * Math.exp(-e.deltaY * 0.0022), e.clientX, e.clientY, false);
    }, { passive: false });

    /* pointer drag to pan (mouse + single finger), pinch with two fingers */
    const pts = new Map();
    let last = null, pinch = null, swipe = null, moved = false;
    function releaseDrag(animate) {
      stage.style.transition = animate && !reduce ? "translate .25s var(--ease),opacity .2s" : "none";
      stage.style.translate = "";
      stage.style.opacity = "";
    }
    // All gestures inside the full-screen stage are handled here. Stop kinetic
    // scrolling from consuming a tap on Close or Next immediately after a swipe.
    stage.addEventListener("touchmove", e => {
      if (e.cancelable) e.preventDefault();
    }, {passive:false});
    stage.addEventListener("pointerdown", (e) => {
      if (pts.size >= 2 || e.button !== 0) return;
      releaseDrag(false);
      stage.getAnimations().forEach(a => a.cancel());
      clearTimeout(tapTimer);
      stage.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = pts.size === 2;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.max(1,Math.hypot(a.x - b.x, a.y - b.y)), s0: s, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
        swipe = null;
      } else {
        last = { x: e.clientX, y: e.clientY };
        swipe = s === 1 || lb.classList.contains("reading")
          ? {x:e.clientX,y:e.clientY,axis:"",time:performance.now()} : null;
      }
    });
    stage.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        // Keep the detail under the fingers as their midpoint moves.
        const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        tx += cx - pinch.cx; ty += cy - pinch.cy;
        zoomAt(pinch.s0 * d / pinch.d, pinch.cx, pinch.cy, false);
        pinch.cx = cx; pinch.cy = cy;
      } else if (last) {
        if (swipe) {
          const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
          if (!swipe.axis && Math.hypot(dx,dy) < 8) return;
          swipe.axis ||= Math.abs(dy) > Math.abs(dx)*1.15 ? "y" : s === 1 ? "x" : "pan";
          moved = true;
          if (swipe.axis === "y") {
            const amount = dy < 0 ? dy*.13 : dy*.78;
            stage.style.translate = "0 " + amount + "px";
            stage.style.opacity = String(1 - Math.min(.55,Math.max(0,dy) / innerHeight));
            return;
          }
          if (swipe.axis === "x") {
            stage.style.translate = dx*.72 + "px 0";
            return;
          }
        }
        if (s <= 1) return;
        if (!moved && e.pointerType === "touch" && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 6) return;
        tx += e.clientX - last.x; ty += e.clientY - last.y;
        last = { x: e.clientX, y: e.clientY };
        apply(false);
        moved = true;
      }
    });
    const up = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size === 1 && pinch) {
        last = [...pts.values()][0];
        moved = true;
      }
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) {
        if (swipe?.axis) {
          const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
          const fast = performance.now()-swipe.time < 240;
          if (swipe.axis === "y" && dy > (fast ? 62 : Math.min(132,innerHeight*.15))) {
            last = swipe = lastTap = null;
            close();
            return;
          }
          if (swipe.axis === "x" && Math.abs(dx) > (fast ? 40 : Math.min(105,innerWidth*.18))) {
            releaseDrag(false);
            show(cur + (dx < 0 ? 1 : -1));
          } else {
            releaseDrag(true);
            if (swipe.axis === "pan") read(tx > 0 ? "left" : "right");
          }
        }
        /* Keep a tap near its original point distinct from a swipe or two separate taps. */
        if (moved) {
          lastTap = null;
          if (landscape.matches && !lb.classList.contains("idle")) controls(true);
        }
        if (e.pointerType === "touch" && !moved) {
          const now = Date.now();
          const x = e.clientX, y = e.clientY;
          if (lastTap && now - lastTap.time < 300 && Math.hypot(x - lastTap.x, y - lastTap.y) < 36) {
            touchZoomAt = now;
            lastTap = null;
            if (s > 1) zoomAt(1, x, y, true);
            else if (onImage(e)) zoomAt(Math.min(3, Math.max(2, lb.clientHeight / img.offsetHeight)), x, y, true);
            controls(true);
          } else {
            lastTap = {time:now,x,y};
            if (landscape.matches) {
              clearTimeout(idleTimer);
              tapTimer = setTimeout(() => controls(lb.classList.contains("idle")), 300);
            } else if (s === 1 && !onImage(e)) tapTimer = setTimeout(close, 320);
          }
        }
        last = swipe = null;
      }
    };
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", () => {
      pts.clear();
      last = pinch = swipe = null;
      releaseDrag(true);
      lastTap = null;
      clearTimeout(tapTimer);
    });
  }
});
