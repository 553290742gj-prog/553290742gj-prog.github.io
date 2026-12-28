// The wall vinyl, playlist and rhythm exercise all use local assets.
window.portfolio.mount(signal => {
  const tokyo = document.querySelector("#tokyo");
  if (!tokyo) return;
  const ja = document.documentElement.lang === "ja";
  const copyLabel = ja ? "メールアドレスをコピー" : "复制邮箱地址";
  const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit" });
  function tick() {
    tokyo.textContent = tokyo.dateTime = clock.format(new Date());
  }
  tick();
  const timer = setInterval(tick, 10000);
  signal.addEventListener("abort", () => clearInterval(timer));

  // Keep the mailto link available even when clipboard access is blocked.
  const email = document.querySelector("#contact .email");
  const address = email.textContent.trim();
  const actions = document.createElement("div");
  actions.className = "email-actions";
  actions.innerHTML = `
    <button type="button" class="email-copy" aria-label="${copyLabel}" title="${copyLabel}">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <g><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/></g>
        <path d="m4 12 5 5L20 6"/>
      </svg><span>${ja ? "コピー" : "复制邮箱"}</span>
    </button>
    <span role="status" class="email-result"></span>`;
  email.before(actions);
  actions.prepend(email);
  const copy = actions.querySelector("button");
  const result = actions.querySelector(".email-result");
  let clearResult;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address);
      if (signal.aborted) return;
      copy.classList.add("copied");
      result.textContent = ja ? "コピーしました" : "邮箱已复制";
    } catch {
      if (signal.aborted) return;
      copy.classList.remove("copied");
      const selection = window.getSelection();
      selection.setBaseAndExtent(email.firstChild,0,email.firstChild,address.length);
      result.textContent = ja ? "選択したメールアドレスをコピーしてください" : "已选中邮箱，请手动复制";
    }
    clearTimeout(clearResult);
    clearResult = setTimeout(() => {
      result.textContent = "";
      copy.classList.remove("copied");
    },2600);
  },{signal});
  signal.addEventListener("abort", () => clearTimeout(clearResult));

  // Plain disclosure elements keep the stories available without scripts.
  const tracks = [...document.querySelectorAll(".track")];
  const covers = [...document.querySelectorAll("[data-cover]")];
  const collection = document.querySelector(".collection");
  const album = collection.querySelector(".album");
  const disc = album.querySelector(".disc");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const list = collection.querySelector(".tracks");
  const back = document.createElement("a");
  back.id = back.className = "track-back";
  back.href = "#top";
  back.textContent = ja ? "↑ スタジオに戻る" : "↑ 回到工作室";
  back.hidden = true;
  list.append(back);

  const layers = window.portfolioDialog;
  const log = document.querySelector("#game-log");
  const viewLog = document.querySelector(".log-open");
  // Keep the archive at the same scroll position when returning from an example.
  const logTabs = [...log.querySelectorAll(".log-switch [role=tab]")];
  const logPage = tab => document.getElementById(tab.getAttribute("aria-controls"));
  function logSelect(tab,keyboard=false) {
    for (const item of logTabs) {
      const active = item === tab;
      item.setAttribute("aria-selected",String(active));
      item.tabIndex=active?0:-1;
      logPage(item).hidden=!active;
    }
    const layer=history.state?.portfolioLayer;
    if (log.open && layer?.id===log.id && layer.tab!==tab.id) {
      try { history.replaceState({...history.state,portfolioLayer:{...layer,tab:tab.id,focusId:null,scrollTop:0}},""); } catch {}
    }
    if (keyboard) tab.focus({preventScroll:true});
    log.scrollTop=0;
  }
  for (const [i,tab] of logTabs.entries()){
    tab.addEventListener("click",()=>logSelect(tab),{signal});
    tab.addEventListener("keydown",e=>{
      const target={ArrowLeft:(i+logTabs.length-1)%logTabs.length, ArrowRight:(i+1)%logTabs.length,Home:0,End:logTabs.length-1}[e.key];
      if (!Number.isInteger(target))return;
      e.preventDefault();logSelect(logTabs[target],true);
    },{signal});
  }
  if (logTabs.length && location.hash==="#game-log") {
    const read=new URLSearchParams(location.search).get("read");
    if (read==="games" || read==="diary") logSelect(logTabs[read==="games" ? 2 : 1]);
  }

  for(const entry of log.querySelectorAll("#log-diary details")) {
    entry.addEventListener("toggle",()=>{
      if(!entry.open || !log.open || !entry.offsetHeight) return;
      const edge=log.getBoundingClientRect().bottom-18;
      const rect=entry.getBoundingClientRect();
      const top=log.querySelector(".log-top").getBoundingClientRect().bottom+8;
      const by=Math.min(rect.bottom-edge,rect.top-top);
      if(by>2)log.scrollBy({top:by,behavior:reduced.matches?"instant":"smooth"});
    },{signal});
  }

  const plainClick = e => !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  function showLog(trigger) {
    if (log.open) return;
    const saved=history.state?.portfolioLayer;
    const focus=saved?.id===log.id && saved.focusId && document.getElementById(saved.focusId);
    const panel=focus && log.contains(focus) && focus.closest("[role=tabpanel]");
    const tab=logTabs.find(item=>panel ? item.getAttribute("aria-controls")===panel.id : item.id===saved?.tab);
    if(tab) logSelect(tab);
    layers.open(log, trigger, viewLog.hash);
    const restore=()=>{
      if(!log.open||signal.aborted)return;
      if(focus && log.contains(focus)) focus.focus({preventScroll:true});
      log.scrollTop=saved?.id===log.id ? saved.scrollTop||0 : 0;
    };
    restore();
    // A hash traversal may focus the dialog itself after popstate returns.
    if(focus) requestAnimationFrame(()=>{
      if(document.activeElement===log||document.activeElement===focus||document.activeElement===log.querySelector(".log-close"))restore();
    });
  }
  document.querySelectorAll('a[href="#game-log"]').forEach(link => {
    link.addEventListener("click", e => {
      if (!plainClick(e)) return;
      e.preventDefault();
      showLog(link);
    });
  });
  log.querySelector(".log-close").onclick = () => layers.close(log);
  log.addEventListener("click", e => {
    if (e.target === log) layers.close(log);
  });

  // Slide the vinyl under its sleeve and back without resetting the music's rotation.
  let sleeve = covers[0], exchange;
  function changeSleeve(next, animate) {
    const swap = animate && next !== sleeve && !reduced.matches && disc.animate && !album.classList.contains("out-of-view");
    const from = swap && getComputedStyle(disc).translate;
    exchange?.cancel();
    album.classList.toggle("swapping",!!swap);
    if (swap) {
      exchange = disc.animate([
        {translate:from,easing:"cubic-bezier(.35,0,.23,1)"},
        {translate:"-40%",offset:.35},
        {translate:"-40%",offset:.55,easing:"cubic-bezier(.22,.82,.23,1)"},
        {translate:"0%"}
      ],650);
    }
    sleeve = next;
    covers.forEach(img => {
      img.classList.toggle("active",img === next);
      img.classList.toggle("inactive",img !== next);
    });
  }
  reduced.addEventListener("change", () => exchange?.cancel(), {signal});
  signal.addEventListener("abort", () => exchange?.cancel());
  function display(track, animate = false) {
    // Anchor navigation needs final geometry, even midway through a disclosure.
    list.classList.toggle("switching",animate);
    tracks.forEach(item => { if (item !== track) item.open = false; });
    track.open = true;
    changeSleeve(covers.find(img => track.id === "track-" + img.dataset.cover),animate);
  }
  function land(track, instant) {
    // On a short screen, give up sleeve space before clipping the story or its actions.
    const inset = document.querySelector(".nav").offsetHeight + 18;
    const available = innerHeight - inset - 20;
    const sleeve = collection.getBoundingClientRect();
    const rows = list.getBoundingClientRect();
    const story = track.getBoundingClientRect();
    const top = story.bottom - sleeve.top <= available ? sleeve.top :
      story.bottom - rows.top <= available ? rows.top : story.top;
    scrollTo({top:scrollY + top - inset, behavior:instant ? "instant" : "auto"});
  }
  function followTrack(initial = false) {
    const layer = history.state?.portfolioLayer;
    if (layer && !initial) return;
    // Rebuild the underlying disclosure on reload, leaving the modal to navigation.js.
    const wantsLog = !layer && location.hash === viewLog.hash;
    const gaming = wantsLog || layer?.trigger === viewLog.id;
    const hash = gaming ? "#track-play" : location.hash;
    const track = tracks.find(item => hash === "#" + item.id);
    back.hidden = !track || !history.state?.fromStudio;
    if (!track) return;
    display(track);
    if (!layer && !history.state?.portfolioPosition) land(track, initial || wantsLog);
    if (wantsLog) {
      // A shared archive link has no opener. Give it the Gaming story as a home.
      try { history.replaceState(history.state, "", hash); } catch {}
      showLog(viewLog);
    }
  }
  tracks.forEach(track => {
    track.querySelector("summary").addEventListener("click", ev => {
      if (track.open) {
        list.classList.add("switching");
        return;
      }
      ev.preventDefault();
      display(track,true);
      if (location.hash.startsWith("#track-")) {
        try { history.replaceState(history.state, "", "#" + track.id); } catch {}
      }
    });
  });
  // The studio and the stories are several screens apart. Crossfade between
  // them without rushing past all four projects. Keep ordinary scrolling local.
  function visit(hash, fromStudio) {
    try { history.pushState({fromStudio}, "", hash); }
    catch { location.hash = hash; return; }
    const arrive = () => {
      if (signal.aborted || location.hash !== hash) return;
      if (hash === "#top") {
        back.hidden = true;
        scrollTo({top:0,behavior:"instant"});
        document.querySelector(".logo").focus({preventScroll:true});
      } else {
        followTrack(true);
        document.querySelector(".track[open] summary")?.focus({preventScroll:true});
      }
    };
    if (document.startViewTransition && !reduced.matches) {
      const change = document.startViewTransition(arrive);
      change.ready.catch(() => {});
    } else arrive();
  }
  back.addEventListener("click", ev => {
    if (!plainClick(ev)) return;
    ev.preventDefault();
    visit("#top",false);
  });
  document.querySelectorAll('a[href^="#track-"]').forEach(a => {
    a.addEventListener("click", ev => {
      if (!plainClick(ev)) return;
      ev.preventDefault();
      visit(a.hash,!!a.closest(".hero"));
    });
  });
  addEventListener("hashchange",() => followTrack(),{signal});

  const sound = document.querySelector("#beat");
  if ("IntersectionObserver" in window) {
    const watch = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) target.classList.toggle("out-of-view",!isIntersecting);
    });
    watch.observe(album);
    signal.addEventListener("abort", () => watch.disconnect());

    // Stagger only rows entering together, not the entire off-screen résumé.
    if (!reduced.matches && !document.documentElement.classList.contains("resuming")) {
      const reveal = new IntersectionObserver(entries => {
        let i = 0;
        for (const {target,isIntersecting} of entries) {
          if (!isIntersecting) continue;
          target.style.setProperty("--row-delay",Math.min(3,i++)*50+"ms");
          target.classList.add("entered");
          reveal.unobserve(target);
        }
      });
      document.querySelectorAll(".bio .rows > div").forEach(row => reveal.observe(row));
      signal.addEventListener("abort", () => reveal.disconnect());
    }
  }

  // Four count-in clicks + eight beats. Grade by audio time, independent of repaint rate.
  const dialog = document.querySelector("#rhythm");
  const start = document.querySelector(".try-beat");
  const hit = dialog.querySelector(".beat-hit");
  const feedback = dialog.querySelector(".beat-feedback");
  const openingLine = feedback.textContent, startLabel = hit.textContent;
  const dots = [...dialog.querySelectorAll(".beat-row i")];
  const Audio = window.AudioContext || window.webkitAudioContext;
  start.hidden = !Audio || !dialog.showModal;
  followTrack(true); // Measure only after the audio controls have their final height.
  if (start.hidden) return;
  let ctx, origin, frame = 0, resumeSong = false, running = false, current = -1;
  const scores = new Set();
  // At 120 BPM, ±0.32 of one beat is ±160 ms. Light the same window we grade.
  const tolerance = .32;
  function beatAt(phase) {
    const beat = Math.round(phase);
    return beat >= 0 && beat < dots.length && Math.abs(phase - beat) < tolerance ? beat : -1;
  }
  function reset() {
    cancelAnimationFrame(frame);
    running = false;
    origin = null;
    current = -1;
    scores.clear();
    dots.forEach(dot => dot.className = "");
    feedback.textContent = openingLine;
    hit.textContent = startLabel;
  }
  function count() {
    const elapsed = (ctx.currentTime - origin) * 2;
    const phase = elapsed - 4;
    const now = phase < -tolerance ? Math.floor(elapsed) : 4;
    const active = beatAt(phase);
    dots.forEach((dot,i) => {
      dot.classList.toggle("current",i === active);
      dot.classList.toggle("miss",phase >= i + tolerance && !scores.has(i));
    });
    if (elapsed > 11.75) {
      running = false;
      feedback.textContent = ja
        ? `8拍中${scores.size}拍成功。` + (scores.size === 8 ? "ぴったり！一緒に踊りましょう。" : "もう一度、ビートに乗ってみましょう。")
        : "踩中 " + scores.size + " / 8 拍。" + (scores.size === 8 ? "漂亮，和我一起跳吧！" : "再来一轮，试着跟住鼓点。");
      hit.textContent = ja ? "もう一度" : "再玩一次";
      document.dispatchEvent(new CustomEvent("gj:earned", {detail:"rhythm"}));
      return;
    }
    if (now >= 0 && now !== current) {
      current = now;
      hit.textContent = now < 4 ? String(4 - now) : ja ? "タップ！" : "拍！";
      if (now === 4) feedback.textContent = ja ? "次はあなたの番。ビートに合わせて8回押してください。" : "轮到你了。跟着鼓点，连拍八下。";
    }
    frame = requestAnimationFrame(count);
  }
  async function begin() {
    reset();
    running = true;
    try {
      if (!ctx || ctx.state === "closed") ctx = new Audio();
      if (ctx.state !== "running") await ctx.resume();
      if (!dialog.open || !running) return;
      origin = ctx.currentTime + .14;
      for (let i=0; i<12; i++) {
        const t=origin + i*.5, osc=ctx.createOscillator(), gain=ctx.createGain();
        osc.type="sine";
        osc.frequency.setValueAtTime(i<4 ? 660 : (i%4===0 ? 375 : 270),t);
        osc.frequency.exponentialRampToValueAtTime(i<4 ? 390 : 88,t+.09);
        gain.gain.setValueAtTime(.001,t);
        gain.gain.exponentialRampToValueAtTime(.20,t+.005);
        gain.gain.exponentialRampToValueAtTime(.001,t+.135);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t+.14);
      }
      count();
    } catch {
      reset();
      feedback.textContent = ja ? "ビートを再生できませんでした。もう一度スタートを押してください。" : "浏览器无法播放节拍，点开始重试。";
    }
  }
  function tap() {
    if (!running) { begin(); return; }
    if (origin === null) return;
    const beat = beatAt((ctx.currentTime-origin)*2 - 4);
    if (beat !== -1 && !scores.has(beat)) {
      scores.add(beat);
      dots[beat].classList.add("hit");
    }
  }
  start.onclick = () => {
    resumeSong = !sound.paused;
    sound.pause();
    reset();
    layers.open(dialog,start);
    hit.focus({preventScroll:true});
  };
  hit.onpointerdown = e => { if (e.isPrimary && e.button === 0) tap(); };
  hit.onclick = e => { if (!e.detail) tap(); };
  dialog.addEventListener("keydown", e => {
    if (e.code === "Space" && e.target === hit) {
      e.preventDefault();
      if (!e.repeat) tap();
    }
  });
  dialog.querySelector(".beat-close").onclick = () => layers.close(dialog);
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      layers.close(dialog);
    }
  });
  function stopRhythm() {
    reset();
    if (ctx && ctx.state !== "closed") ctx.close();
    ctx = null;
    if (resumeSong && !document.hidden) window.portfolio.music.play();
    resumeSong = false;
  }
  dialog.addEventListener("close", stopRhythm);
  signal.addEventListener("abort", stopRhythm);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && dialog.open) layers.close(dialog);
  },{signal});
});
