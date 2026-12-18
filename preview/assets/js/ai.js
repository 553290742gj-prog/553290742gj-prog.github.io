window.portfolio.mount(signal => {
  const ja = document.documentElement.lang === "ja";
  if (!document.querySelector(".ai-gallery")) return;
  // Store progress in this visit only. A new tab or a shared link starts fresh.
  const checkpoint = window.portfolio.progress();
  const progress = {...(checkpoint.saved ?? history.state?.portfolioAI)};
  function remember(changes) {
    Object.assign(progress, changes);
    checkpoint.save(progress);
  }

  function navigation(el, change) {
    // Leave edge gestures, pinch zoom, video controls and vertical scrolling to the browser.
    let start = null;
    el.addEventListener("touchstart", ev => {
      const touch = ev.touches[0];
      start = ev.touches.length === 1 && ev.target.closest(".ai-media:not(.phone-strip)") &&
        touch.clientX > 20 && touch.clientX < innerWidth - 20 ? touch : null;
    }, {signal,passive:true});
    el.addEventListener("touchmove", ev => {
      if (!start || ev.touches.length !== 1) return;
      const dx = Math.abs(ev.touches[0].clientX - start.clientX);
      const dy = Math.abs(ev.touches[0].clientY - start.clientY);
      if (dy > 10 && dy > dx) start = null;
      // Cancel horizontal momentum before release so the next tap opens the new image.
      else if (ev.cancelable && dx > 10 && dx > dy * 1.6) ev.preventDefault();
    }, {signal,passive:false});
    el.addEventListener("touchcancel", () => { start = null; }, {signal,passive:true});
    el.addEventListener("touchend", ev => {
      if (!start) return;
      const dx = ev.changedTouches[0].clientX - start.clientX;
      const dy = ev.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (ev.cancelable) ev.preventDefault(); // Cancel this tap, never the next one.
        change(dx < 0 ? 1 : -1);
      }
    }, {signal,passive:false});
  }

  // Keep the original viewer links. On phones, let the browser pan and snap inside this set.
  function phoneStrip(media) {
    const links = [...media.querySelectorAll("a[data-lb]")];
    const mobile = matchMedia("(max-width:820px), (pointer:coarse) and (max-width:960px) and (max-height:500px)");
    const bar = document.createElement("div");
    bar.className = "phone-controls";
    bar.innerHTML = `
      <button type="button" aria-label="${ja ? "前のスマホ画面" : "上一张手机截图"}">‹</button>
      <button type="button" aria-haspopup="dialog">${ja ? "画面" : "组内截图"} <span></span>${ja ? "拡大する" : "点按放大"}</button>
      <button type="button" aria-label="${ja ? "次のスマホ画面" : "下一张手机截图"}">›</button>`;
    media.after(bar);
    const [prev,zoom,next] = bar.children;
    const count = bar.querySelector("span");
    const last = links.length - 1;
    let current = Math.min(progress.shot ?? 0, last), width = 0;
    function mark(index) {
      if (current !== index) remember({shot:index});
      current = index;
      count.textContent = `${index+1} / ${links.length}`;
      prev.setAttribute("aria-disabled",String(index === 0));
      next.setAttribute("aria-disabled",String(index === last));
      links.forEach((link,i) => link.tabIndex = mobile.matches && i !== index ? -1 : 0);
    }
    function go(index, behavior = "auto") {
      if (index < 0 || index > last) return;
      media.scrollTo({left:index * media.clientWidth, behavior});
    }
    // A rotation can clamp scrollLeft to the last slide before the new
    // snap points are available. Keep the selected screenshot across it.
    function align() {
      width = media.clientWidth;
      go(mobile.matches ? current : 0,"instant");
    }
    function sync() {
      media.classList.toggle("phone-strip",mobile.matches);
      bar.hidden = !mobile.matches;
      mark(current);
      align();
    }
    sync();
    mobile.addEventListener("change",sync,{signal});
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(() => {
        if (width !== media.clientWidth) align();
      });
      observer.observe(media);
      signal.addEventListener("abort", () => observer.disconnect());
    } else addEventListener("resize",align,{signal});
    media.addEventListener("scroll", () => {
      if (!mobile.matches || !width || media.clientWidth !== width) return;
      const index = Math.max(0,Math.min(last,Math.round(media.scrollLeft / width)));
      if (current !== index) mark(index);
    },{signal,passive:true});
    media.addEventListener("viewer:select", ev => {
      mark(links.indexOf(ev.target));
      go(current,"instant");
    },{signal});
    prev.addEventListener("click", () => go(current-1), {signal});
    next.addEventListener("click", () => go(current+1), {signal});
    zoom.addEventListener("click", () => links[current].click(), {signal});
    media.closest(".ai-frame").addEventListener("keydown", ev => {
      if (!mobile.matches || ev.altKey || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      const keys = {ArrowRight:current+1, ArrowLeft:current-1, Home:0, End:last};
      if (!Object.hasOwn(keys,ev.key)) return;
      ev.preventDefault();
      const index = keys[ev.key];
      go(index,"instant");
      if (media.contains(ev.target)) links[index]?.focus({preventScroll:true});
    },{signal});
  }

  document.querySelectorAll(".ai-gallery").forEach(gallery => {
    gallery.querySelectorAll(".ai-media.phones").forEach(phoneStrip);
    const controls = gallery.querySelector(".ai-switch");
    const buttons = [...controls.querySelectorAll("button")];
    const frames = [...gallery.querySelectorAll(".ai-frame")];
    const shortcuts = gallery.closest(".ai-case").querySelector(".ai-shortcuts");
    // Separate chapter navigation from the video scrubber and phone screenshot strip.
    const pager = document.createElement("div");
    pager.className = "ai-pager";
    pager.setAttribute("role","group");
    pager.setAttribute("aria-label",ja ? "場面を切り替える" : "切换项目章节");
    pager.innerHTML = `
      <button type="button"><span aria-hidden="true">←</span> ${ja ? "前へ" : "上一节"}</button>
      <span></span>
      <button type="button">${ja ? "次へ" : "下一节"} <span aria-hidden="true">→</span></button>`;
    const [previous,step,next] = pager.children;
    if (frames.length > 1) gallery.append(pager);
    let current = -1, scrollFrame;
    function edges(){
      scrollFrame = 0;
      controls.classList.toggle("more-left",controls.scrollLeft > 2);
      controls.classList.toggle("more-right",controls.scrollWidth - controls.clientWidth - controls.scrollLeft > 2);
    }
    function revealTab(animate) {
      if (current < 0 || controls.hidden) return;
      const tab = buttons[current].getBoundingClientRect(), box = controls.getBoundingClientRect();
      const inset = 24;
      if (tab.left < box.left+inset || tab.right > box.right-inset) {
        const smooth = animate && !matchMedia("(prefers-reduced-motion: reduce)").matches;
        controls.scrollBy({left:tab.left+tab.width/2-box.left-box.width/2,behavior:smooth?"smooth":"instant"});
      }
      edges();
    }
    controls.addEventListener("focusin",event => {
      if (!event.target.matches(":focus-visible")) return;
      const tab = event.target.getBoundingClientRect(), box = controls.getBoundingClientRect();
      if (tab.left < box.left + 20 || tab.right > box.right - 20) {
        controls.scrollBy({left:tab.left+tab.width/2-box.left-box.width/2,behavior:"instant"});
      }
    },{signal});
    controls.addEventListener("scroll",()=>{
      if(!scrollFrame)scrollFrame=requestAnimationFrame(edges);
    },{passive:true,signal});
    function prepareClip(video) {
      // A copied chapter link opens a clear still, without a native loading
      // spinner or a request for video bytes. A deliberate tap starts playback.
      const start = document.createElement("button");
      start.type = "button";
      start.setAttribute("aria-label",(ja ? "再生 " : "播放 ") + video.getAttribute("aria-label"));
      start.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';
      const key = video.dataset.clipKey;
    if (key) {
      const length = { activity:31, voice:28, quiz:29, window:21 }[key];
      const time = document.createElement("span");
      time.className = "clip-time";
      time.textContent = (video.muted ? "无声" : "有声") + " · 00:" + length;
      start.append(time);
      // WebKit can ignore a default track when the source is assigned on demand.
      const cc = video.querySelector("track[default]");
      if (cc) video.addEventListener("loadedmetadata", () => {
        if (cc.track) cc.track.mode = "showing";
      }, {once:true,signal});
    }
    video.controls = false;
      video.poster = video.dataset.poster;
      video.src = video.dataset.src;
      video.hidden = false;
      video.after(start);
      function showControls() {
        const moveFocus = document.activeElement === start;
        video.controls = true;
        start.remove();
        if (moveFocus) video.focus({preventScroll:true});
      }
      video.addEventListener("play",showControls,{once:true,signal});
      start.addEventListener("click",() => video.play().catch(showControls),{signal});
    }
    function select(index, direction = 0) {
      if (index === current) return;
      if (current !== -1) frames[current].querySelector("video")?.pause();
      current = index;
      // Keep all links available to the image viewer. Load only the selected
      // frame, including when entering via a deep link or the Back button.
      for (const img of frames[index].querySelectorAll("a[data-lb] img[hidden]")) {
        img.src = img.closest("a").href;
        img.hidden = false;
      }
      const video = frames[index].querySelector("video[hidden]");
      if (video) prepareClip(video);
      frames.forEach((frame,i) => {
        frame.hidden = i !== index;
        buttons[i].setAttribute("aria-pressed", String(i === index));
        frame.classList.toggle("entering", i === index && direction !== 0);
      });
      revealTab(Boolean(direction));
      previous.setAttribute("aria-controls", frames[wrap(index-1)].id);
      next.setAttribute("aria-controls", frames[wrap(index+1)].id);
      step.textContent = frames[index].querySelector("figcaption").dataset.step;
      if (direction) frames[index].style.setProperty("--travel", direction < 0 ? "-9px" : "9px");
    }
    const wrap = i => (i + frames.length) % frames.length;
    function show(index, direction = index - current) {
      select(index, direction);
      // A copied link should reopen this view, without filling the Back stack.
      try { history.replaceState(history.state, "", "#" + frames[index].id); } catch {}
    }
    function revealMedia() {
      const media = frames[current].firstElementChild;
      const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const bounds = media.getBoundingClientRect();
      if (pager.offsetHeight && (bounds.top < top || pager.getBoundingClientRect().bottom > innerHeight)) {
        frames[current].scrollIntoView({block:"start"});
      } else if (bounds.top < top || bounds.bottom > innerHeight) {
        media.scrollIntoView({block:bounds.height > innerHeight - top ? "start" : "nearest"});
      }
    }
    function activate(i, shortcut = false) {
      show(i);
      // Start playback in the same gesture that opened the video.
      frames[i].querySelector("video")?.play().catch(() => {});
      if (shortcut && frames[i].getBoundingClientRect().bottom > innerHeight) {
        frames[i].scrollIntoView({block:"start"});
      } else revealMedia();
    }
    buttons.forEach((btn,i) => {
      btn.addEventListener("click", () => activate(i), {signal});
      const caption = frames[i].querySelector("figcaption");
      caption.dataset.step = String(i + 1).padStart(2,"0") + " / " + String(frames.length).padStart(2,"0");
    });
    for (const link of gallery.closest(".ai-case").querySelectorAll('a[href^="#frame-"]')) {
      const i = frames.findIndex(f => "#"+f.id === link.hash);
      if (i < 0) continue;
      link.addEventListener("click",event => {
        if(event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); activate(i,true);
        buttons[i].focus({preventScroll:true});
      },{signal});
    }
    if (shortcuts) {
      for (const button of shortcuts.querySelectorAll("button")) {
        const i = frames.findIndex(frame => frame.id === button.getAttribute("aria-controls"));
        button.addEventListener("click", () => {
          activate(i, true);
          frames[i].querySelector("video, input:checked, .odds [data-step]")?.focus({preventScroll:true});
        }, {signal});
      }
      shortcuts.hidden = false;
    }
    function turn(by) {
      show(wrap(current + by), by);
      revealMedia();
    }
    navigation(gallery, turn);
    previous.addEventListener("click", () => turn(-1), {signal});
    next.addEventListener("click", () => turn(1), {signal});
    gallery.addEventListener("viewer:select", ev => {
      const index = frames.indexOf(ev.target.closest(".ai-frame"));
      if (index >= 0) show(index, 0);
    },{signal});
    gallery.addEventListener("keydown", ev => {
      if (ev.defaultPrevented || ev.target.closest("video, .rule-demo, .odds") || ev.altKey || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      const keys = {ArrowRight:wrap(current+1), ArrowLeft:wrap(current-1), Home:0, End:frames.length-1};
      if (!Object.hasOwn(keys, ev.key)) return;
      ev.preventDefault();
      const index = keys[ev.key];
      show(index, ev.key === "ArrowLeft" ? -1 : ev.key === "ArrowRight" ? 1 : index - current);
      buttons[current].focus({preventScroll:true});
      if (matchMedia("(min-width:821px) and (pointer:fine)").matches) {
        frames[current].scrollIntoView({block:"start"});
      } else buttons[current].scrollIntoView({block:"nearest"});
    },{signal});
    controls.hidden = buttons.length < 2;
    // Keep the active chapter visible after rotation and text resizing.
    function measure() {
      if (signal.aborted) return;
      const space = controls.offsetHeight + parseFloat(getComputedStyle(controls).marginBottom);
      gallery.style.setProperty("--switch-height", space + "px");
      revealTab(false);
    }
    measure();
    const observer = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
    observer?.observe(controls);
    // Reframe the phone strip after the available height changes.
    matchMedia("(orientation:landscape)").addEventListener("change", () => {
      const rect = frames[current].querySelector(".phone-strip")?.getBoundingClientRect();
      if (rect && rect.top < innerHeight && rect.bottom > 0 && !document.querySelector("dialog[open]")) {
        frames[current].scrollIntoView({block:"start",behavior:"instant"});
      }
    },{signal});
    const frameFromHash = () => frames.findIndex(frame => "#" + frame.id === location.hash);
    const initial = frameFromHash();
    select(Math.max(0, initial));
    if (initial >= 0 && !history.state?.portfolioPosition) {
      frames[current].scrollIntoView({block:"start",behavior:"instant"});
    }
    addEventListener("hashchange", () => {
      const index = frameFromHash();
      if (index < 0 || index === current) return; // #top only changes the reading position.
      select(index);
      frames[current].scrollIntoView({block:"start"});
    },{signal});
    const pauseVideos = () => gallery.querySelectorAll("video").forEach(video => video.pause());
    addEventListener("pagehide",pauseVideos,{signal});
    signal.addEventListener("abort", () => {
      observer?.disconnect();
      cancelAnimationFrame(scrollFrame);
      pauseVideos();
    },{once:true});
  });
  // Local sandbox for the Style Draw rule change. No network or real prizes.
      // Replay X01 with the same total-probability ceiling as the draw server.
    // The public sandbox never touches a live activity or sends input anywhere.
    (function initOdds(odds) {
      if (!odds) return;
      const get = selector => odds.querySelector(selector);
      const inputs = [...odds.querySelectorAll("input")];
      const original = ["60","30","20"];
      const submit = get("[data-submit]"), repair = get("[data-fix]");
      const result = get(".odds-result");
      let live = progress.odds?.live || null;
      const labels = ["头奖","二等奖","三等奖","未中奖"];

      // Hundredths of a percent keep decimal drafts such as 33.33 + 33.33 + 33.34 exact.
      function toPoints(str) {
        const s = str.normalize("NFKC").trim().replace(/%$/,"");
        if (!/^(?:\d{1,3}(?:\.\d{1,2})?|\.\d{1,2})$/.test(s)) return null;
        const points = Math.round(Number(s)*100);
        return points <= 10000 ? points : null;
      }
      const pct = n => n/100 + "%";
      function display(values) {
        if (!values) {
          if (result.querySelector("h3")) return;
          result.innerHTML = '<div class="odds-empty"><svg width="55" height="43" viewBox="0 0 55 43" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><g transform="rotate(-10 27 22)"><path d="M5 7h45v9a5.5 5.5 0 0 0 0 11v9H5v-9a5.5 5.5 0 0 0 0-11z"/><path d="M36 7v29" stroke-dasharray="3 3"/><path d="m21 14 2 5 5 .5-4 3.5 1 5-4-2.5-5 2.5 1-5-4-3.5 5-.5Z"/></g></svg><h3>尚未发布</h3></div>';
          return;
        }
        if (!result.querySelector("dl")) {
          const dl = document.createElement("dl");
          for (const name of labels) {
            const dt = document.createElement("dt");
            dt.textContent = name;
            dl.append(dt,document.createElement("dd"));
          }
          result.replaceChildren(dl);
        }
        result.querySelectorAll("dd").forEach((el,i) => el.textContent = pct(values[i]));
      }
      function renderDraft(action = "edit") {
        const draft = inputs.map(el => el.value);
        const values = draft.map(toPoints);
        const invalid = values.includes(null);
        const total = values.reduce((s,n) => s+(n||0),0);
        const ok = !invalid && total <= 10000;
        const full = values.concat(10000-total);
        const unchanged = ok && live && values.every((n,i) => n === live[i]);
        const rejected = action === "send" && !ok;
        if (action === "send" && ok) live = full;
        const current = unchanged || (ok && action === "send");
        const state = !ok ? "error" : current ? "saved" : "draft";
        odds.dataset.state = state;
        get("[data-sum]").textContent = invalid ? "—" : pct(total);
        get(".odds-bar").classList.toggle("over", !invalid && total>10000);
        inputs.forEach((el,i) => {
          const val = values[i];
          el.setAttribute("aria-invalid",String(val===null));
          const steps = el.closest(".odds-line").querySelectorAll("button");
          steps[0].disabled = val===0;
          steps[1].disabled = val===10000;
          get(".odds-bar").children[i].style.width = (invalid ? 0 : val / Math.max(total,10000) * 100) + "%";
        });
        const reason = invalid ? "请填 0 至 100 的数字，最多两位小数。" :
          "超出上限 " + (total-10000)/100 + " 个百分点，请调低。";
        get(".odds-status").textContent = !ok ? (rejected ? "已拦截 · " : "") + reason :
          current ? "模拟发布成功，玩家端已更新。" :
          "校验通过 · 未中奖概率 " + pct(10000-total) + "。";
        submit.textContent = current ? "已模拟发布 ✓" : ok ? "确认模拟发布" : rejected ? "发布已拦截" : "尝试发布";
        submit.disabled = !!current;
        repair.hidden = ok;
        const initial = !invalid && values[0]===6000 && values[1]===3000 && values[2]===2000;
        repair.textContent = initial ? "头奖改为 5%" : "试用 5 / 30 / 20";
        get("[data-phase]").textContent = current ? "已发布" : ok ? "草稿预览" : live ? "原规则" : "待校验";
        display(ok ? full : live);
        get("[data-detail]").textContent = current ? "新规则已生效，仅限本次模拟。" :
          ok ? (live ? "确认发布后才会替换原规则。" : "这是预览，玩家还看不到。") :
          live ? "草稿未通过，玩家仍使用原规则。" : "校验通过后，这里会显示中奖率。";
        if (action !== "init") remember({odds:{draft,live}});
      }
      function fill(draft, action) {
        inputs.forEach((el,i) => { el.value=draft[i]; });
        renderDraft(action);
      }
      odds.addEventListener("input", () => renderDraft(), {signal});
      odds.addEventListener("click", event => {
        const button = event.target.closest("button[data-step]");
        if (!button) return;
        const input = button.parentElement.querySelector("input");
        const next = (toPoints(input.value) || 0) + Number(button.dataset.step)*100;
        input.value = String(Math.max(0,Math.min(10000,next))/100);
        renderDraft();
      }, {signal});
      get("[data-restore]").onclick = () => { live=null; fill(original); };
      repair.onclick = () => { fill(["5","30","20"]); submit.focus({preventScroll:true}); };
      odds.addEventListener("submit", event => { event.preventDefault(); renderDraft("send"); },{signal});
      fill(progress.odds?.draft || original,"init");
      odds.hidden = false;
    })(document.querySelector(".odds"));
  const demo = document.querySelector(".rule-demo");
  if (!demo) return;
  const options = demo.querySelectorAll('input[name="limit"]');
  const tickets = demo.querySelectorAll(".rule-tickets i");
  const confirm = demo.querySelector("[data-apply]");
  const draw = demo.querySelector("[data-draw]");
  const saved = progress.rules;
  let limit = saved?.limit ?? 1, used = saved?.used ?? 0;
  if (saved) options[saved.preview-1].checked = true;
  function refresh(save = true) {
    const preview = Number(demo.querySelector("input:checked").value);
    if (save) remember({rules:{limit, used, preview}});
    const pending = preview !== limit;
    const left = Math.max(0, preview - used);
    confirm.disabled = !pending;
    draw.disabled = pending || !left;
    draw.textContent = ja ? (pending ? "確定待ち" : left ? "1回引いてみる" : "抽選終了")
      : (pending ? "待确认" : left ? "模拟使用一次" : "次数用完了");
    demo.querySelector("[data-state]").textContent = ja ? (pending ? "変更案" : "現在のルール") : (pending ? "修改预览" : "当前规则");
    demo.querySelector("[data-count]").textContent = ja
      ? (pending ? "確定後に" : "") + (left ? `あと${left}回引けます` : "残り0回")
      : (pending ? "确认后" : "") + "还可抽奖 " + left + " 次";
    tickets.forEach((ticket,i) => {
      ticket.hidden = i >= preview;
      ticket.classList.toggle("spent", i < used);
    });
  }
  options.forEach(input => input.addEventListener("change", () => refresh(), {signal}));
  confirm.addEventListener("click", () => {
    limit = Number(demo.querySelector("input:checked").value);
    refresh();
  },{signal});
  draw.addEventListener("click", () => { used++; refresh(); },{signal});
  demo.querySelector("[data-reset]").addEventListener("click", () => {
    limit = 1; used = 0;
    options[0].checked = true;
    refresh();
  },{signal});
  refresh(false);
});
