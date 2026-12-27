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
  // The two Chinese demos share a single local activity, including used draws.
  // The opening percentages are the rejected X01 input. The live example starts
  // with the project's default 1 / 5 / 20 percent distribution.
  const studio = document.querySelector(".odds [data-consume]")?.closest(".odds");
  if (studio) {
    mountPublisher(studio,document.querySelector(".rule-demo"));
    return;
  }

  function mountPublisher(form,demo) {
    const get = s=>form.querySelector(s);
    const all = s=>[...form.querySelectorAll(s)];
    const fields = all(".odds-line input");
    const submit = get("[data-submit]"), fix=get("[data-fix]"), undo=get("[data-revert]");
    const consume = get("[data-consume]");
    const caps = [...demo.querySelectorAll('input[name="limit"]')];
    const apply = demo.querySelector("[data-apply]");
    const draw = demo.querySelector("[data-draw]");
    const pct = n=>n/100+"%";
    const session=window.portfolio.drawSession();
    const asRates=live=>{
      const values=live.weights.map(v=>Math.round(v*100));
      return values.concat(10000-values.reduce((a,b)=>a+b,0));
    };
    let state=session.read();
    state.view=state.screen;
    const result = get(".odds-result");
    const table = document.createElement("dl");
    for (const title of ["头奖","二等奖","三等奖","未中奖"]) {
      const name = document.createElement("dt");
      name.textContent=title;
      table.append(name,document.createElement("dd"));
    }
    result.append(table);
    const asPoints=session.points;
    function fill(draft){fields.forEach((input,i)=>{input.value=draft[i];});}
    function render(action="edit") {
      state.weights=fields.map(input=>input.value);
      const {values,bad:invalid,sum,ready:valid,equals:same,draft}=session.status(state);
      const candidate=values.concat(10000-sum);
      const blocked=action==="send"&&!valid;
      if(action==="send"&&state.receipt){
        state.receipt=false;state.lost=false;action="retry";
      }else if(action==="send"&&valid&&!same)session.publish(state,draft);
      const live=state.live;
      const saved=same||valid&&action==="send";
      if(!valid||saved)state.view="live";
      else if(action==="edit")state.view="draft";
      state.screen=state.view;
      const preview=state.view==="draft";
      const shown=preview?candidate:asRates(live);
      const allowed=preview?state.cap:live.cap;
      const used=state.usage[state.live.site]||0;
      const left=Math.max(0,allowed-used);
      const totalText=get("[data-sum]");
      form.dataset.state=!valid?"error":saved?"saved":"draft";
      form.dataset.view=state.view;
      totalText.textContent=invalid?"—":pct(sum);
      get(".odds-bar").classList.toggle("over",!invalid && sum>10000);
      fields.forEach((input,i)=>{
        const n=values[i];
        input.setAttribute("aria-invalid",String(n===null));
        const steps=input.closest(".odds-line").querySelectorAll("button");
        steps[0].disabled=n===0;
        steps[1].disabled=n===10000;
        get(".odds-bar").children[i].style.width=(invalid?0:n*100/Math.max(10000,sum))+"%";
      });
      const issue=invalid?"请填 0 至 100 的数字，最多两位小数。":"超过上限 "+(sum-10000)/100+" 个百分点。";
      get("#odds-tip").textContent=!valid?(blocked?"已拦截 · ":"")+issue:
        saved?(action==="undo"?"已撤回，已用次数保留。":action==="send"?"模拟发布成功，玩家端已更新。":"当前配置已生效。"):
        "校验通过 · 未中奖概率 "+pct(10000-sum);
      if(state.receipt)get("#odds-tip").textContent="等待回执，核对 V"+live.version+" 即可。";
      submit.textContent=state.receipt?"重试回执":saved?"已模拟发布 ✓":valid?"确认模拟发布":blocked?"已拦截发布":"尝试发布";
      submit.disabled=saved&&!state.receipt;
      fix.hidden=valid;
      const limit=session.rest(values);
      fix.textContent=invalid?"修改输入":limit===null?"沿用当前版概率":"头奖改为 "+limit+"%";
      undo.hidden=!(saved&&state.previous&&!state.receipt);
      fields.forEach(field=>field.readOnly=state.receipt);
      all("[data-cap],[data-restore]").forEach(el=>el.disabled=state.receipt);
      if(state.receipt)all("[data-step]").forEach(el=>el.disabled=true);
      get(".odds-meta span").textContent="STYLE DRAW / "+state.site+"站 · X01";
      all("[data-cap]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.cap)===state.cap)));
      all("[data-look]").forEach(b=>{
        b.setAttribute("aria-pressed",String(b.dataset.look===state.view));
        b.disabled=b.dataset.look==="draft"&&(!valid||saved);
      });
      get("[data-phase]").textContent=preview?"待发布":"玩家 V"+live.version;
      table.querySelectorAll("dd").forEach((dd,i)=>{
        const v=pct(shown[i]);
        if(dd.textContent!==v){
          dd.textContent=v;
          if(action!=="init" && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
            dd.animate?.([{transform:"translateY(3px)",opacity:.45},{transform:"translateY(0)",opacity:1}],{duration:210});
          }
        }
        dd.classList.toggle("is-diff",preview && shown[i]!==asRates(live)[i]);
      });
      get("[data-balance]").textContent="还可抽 "+left+" 次";
      get("[data-used]").textContent="每人 "+allowed+" 次 · 已用 "+used+" 次";
      consume.disabled=preview||left===0;
      consume.textContent=preview?"预览中":left?"用掉一次":"已用完";
      get("[data-detail]").textContent=state.receipt?"玩家端已更新，重试只确认回执。":preview?"草稿仅供预览，确认后才会生效。":
        !valid?"草稿未通过，玩家端沿用原规则。":
        saved?"第 "+live.version+" 版 · 已同步到玩家端。":"第 "+live.version+" 版 · 切回草稿查看修改。";

      // Chapter 7 edits the cap only. Never publish a probability draft there.
      const pending=state.cap!==live.cap;
      const pendingLeft=Math.max(0,state.cap-used);
      caps.forEach(el=>{el.checked=Number(el.value)===state.cap;});
      apply.disabled=!pending||state.receipt;
      caps.forEach(el=>el.disabled=state.receipt);
      draw.disabled=pending||!pendingLeft;
      draw.textContent=pending?"待确认":pendingLeft?"模拟使用一次":"次数用完了";
      demo.querySelector("[data-state]").textContent=pending?"修改预览":"当前规则";
      demo.querySelector("[data-count]").textContent=(pending?"确认后":"")+"还可抽奖 "+pendingLeft+" 次";
      demo.querySelectorAll(".rule-tickets i").forEach((t,i)=>{
        t.hidden=i>=state.cap;
        t.classList.toggle("spent",i<used);
      });
      demo.querySelector("[data-reset]").disabled=state.receipt||!pending;
      if(action!=="init") session.store(state);
    }
    function use() {
      const key=state.live.site,used=state.usage[key]||0;
      if(used>=state.live.cap)return;
      state.usage[key]=used+1;
      render("use");
    }
    function setLimit(n){if(!state.receipt){state.cap=n;render()}}
    // Let touch and mouse users keep the page still while controls change.
    // Keyboard users should never be left on a hidden or disabled control.
    const keyboard = button => document.activeElement === button && button.matches(":focus-visible");
    form.addEventListener("input",()=>render(),{signal});
    form.addEventListener("submit",e=>{
      e.preventDefault();
      const moveFocus=keyboard(submit);
      render("send");
      if(moveFocus && submit.disabled) (consume.disabled ? get('[data-look="live"]') : consume).focus({preventScroll:true});
    },{signal});
    form.addEventListener("click",e=>{
      const b=e.target.closest("button");
      if(!b||b.disabled||b===submit)return;
      const moveFocus=keyboard(b);
      const data=b.dataset;
      if("step" in data){
        const input=b.parentElement.querySelector("input");
        const n=(asPoints(input.value)||0)+Number(data.step)*100;
        input.value=String(Math.max(0,Math.min(10000,n))/100);
        render();
      } else if(b===fix){
        const values=fields.map(field=>asPoints(field.value)),limit=session.rest(values);
        if(values.includes(null)){
          const invalid=fields[values.indexOf(null)];
          invalid.focus();invalid.select();return;
        }
        if(limit===null)fill(state.live.weights.map(String));
        else fields[0].value=String(limit);
        render();
        if(moveFocus)(submit.disabled?get('[data-look="live"]'):submit).focus({preventScroll:true});
      } else if(b===undo && state.previous){
        session.undo(state);
        fill(state.weights);
        render("undo");
        if(moveFocus)get('[data-look="live"]').focus({preventScroll:true});
      } else if("look" in data){
        state.view=data.look;render("view");
      } else if("cap" in data)setLimit(Number(data.cap));
      else if("restore" in data){
        state=session.initial();fill(state.weights);render("reset");
      } else if(b===consume){
        use();
        if(moveFocus && consume.disabled) (undo.hidden ? get('[data-look="live"]') : undo).focus({preventScroll:true});
      }
    },{signal});
    caps.forEach(el=>el.addEventListener("change",()=>setLimit(+el.value),{signal}));
    apply.addEventListener("click",()=>{
      if(state.receipt||state.cap===state.live.cap)return;
      session.publish(state,{...state.live,cap:state.cap});
      render("apply");
    },{signal});
    draw.addEventListener("click",use,{signal});
    demo.querySelector("[data-reset]").addEventListener("click",()=>{
      if(state.receipt)return;
      state.cap=state.live.cap;
      render("reset");
    },{signal});
    fill(state.weights);
    render("init");
    form.hidden=false;
  }
  // Original Japanese single-rule interaction.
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

// Original test requests with a short explanation of each recorded outcome.
window.portfolio.mount(signal=>{
  const root=document.getElementById("test-log");
  if(!root)return;
  const check=window.portfolio.progress("runs");
  const samples=[...root.querySelectorAll("[data-sample]")];
  const menu=root.querySelector(".sample-menu"),controls=root.querySelector(".sample-controls");
  const groups=[...menu.querySelectorAll("button")];
  const action=root.querySelector("#sample-action");
  const actions={X01:"在工作台修正概率",X02:"在工作台选择站点",M02:"在工作台改次数"};
  const on=(node,key,fn)=>node.addEventListener(key,fn,{signal});
  let n=0;
  function show(next,init=false){
    n=(next+samples.length)%samples.length;
    const item=samples[n];
    if(action){
      const id=item.dataset.sample;
      action.hidden=!actions[id];
      action.dataset.record=id;
      action.dataset.origin="测试记录 "+id;
      action.querySelector("b").textContent=actions[id]||"";
    }
    samples.forEach(s=>s.hidden=s!==item);
    groups.forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.group===item.dataset.outcome)));
    controls.querySelector("span").textContent=String(n+1).padStart(2,"0")+" / "+samples.length;
    if(init)return;
    check.save({item:item.dataset.sample});
    if(!matchMedia("(prefers-reduced-motion:reduce)").matches){
      item.animate?.([{opacity:.4,translate:"0 5px"},{opacity:1,translate:"0 0"}],{duration:240,easing:"ease-out"});
    }
  }
  for(const [i,btn] of groups.entries()){
    on(btn,"click",()=>{
      let idx=samples.findIndex(s=>s.dataset.outcome===btn.dataset.group);
      if(samples[n].dataset.outcome===btn.dataset.group&&samples[n+1]?.dataset.outcome===btn.dataset.group)idx=n+1;
      show(idx);
    });
    on(btn,"keydown",e=>{
      const shift={ArrowLeft:-1,ArrowRight:1,Home:-i,End:groups.length-i-1}[e.key];
      if(shift==null)return;
      e.preventDefault();
      const to=groups[(i+shift+groups.length)%groups.length];to.focus();to.click();
    });
  }
  for(const btn of controls.querySelectorAll("button"))on(btn,"click",()=>show(n+Number(btn.dataset.move)));
  on(controls,"keydown",e=>{
    if(!["ArrowLeft","ArrowRight"].includes(e.key))return;
    e.preventDefault();show(n+(e.key==="ArrowLeft"?-1:1));
  });
  menu.hidden=controls.hidden=false;
  const handed=window.portfolio.takeTrial()?.record;
  const requested=handed||check.saved?.item;
  show(Math.max(0,samples.findIndex(x=>x.dataset.sample===requested)),true);
  if(handed)check.save({item:samples[n].dataset.sample});
})
