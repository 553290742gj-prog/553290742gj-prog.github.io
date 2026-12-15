// The wall vinyl, playlist and rhythm exercise all use local assets.
window.portfolio.mount(signal => {
  const tokyo = document.querySelector("#tokyo");
  if (!tokyo) return;
  const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit" });
  function tick() {
    tokyo.textContent = tokyo.dateTime = clock.format(new Date());
  }
  tick();
  const timer = setInterval(tick, 10000);
  signal.addEventListener("abort", () => clearInterval(timer));

  // Plain disclosure elements keep the stories available without scripts.
  const tracks = [...document.querySelectorAll(".track")];
  const covers = [...document.querySelectorAll("[data-cover]")];
  const collection = document.querySelector(".collection");
  const list = collection.querySelector(".tracks");
  const back = document.createElement("a");
  back.id = back.className = "track-back";
  back.href = "#top";
  back.textContent = "↑ 回到工作室";
  back.hidden = true;
  list.append(back);

  const layers = window.portfolioDialog;
  const log = document.querySelector("#game-log");
  const viewLog = document.querySelector(".log-open");
  const plainClick = e => !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  function showLog(trigger) {
    if (log.open) return;
    layers.open(log, trigger, viewLog.hash);
    log.scrollTop = 0;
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

  function display(track, animate = false) {
    // Anchor navigation needs final geometry, even midway through a disclosure.
    list.classList.toggle("switching",animate);
    tracks.forEach(item => { if (item !== track) item.open = false; });
    track.open = true;
    covers.forEach(img => {
      const selected = track.id === "track-" + img.dataset.cover;
      img.classList.toggle("active",selected);
      img.classList.toggle("inactive",!selected);
    });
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
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
    watch.observe(collection.querySelector(".album"));
    watch.observe(document.querySelector(".sound"));
    signal.addEventListener("abort", () => watch.disconnect());
  }

  // Four count-in clicks + eight beats. Grade by audio time, independent of repaint rate.
  const dialog = document.querySelector("#rhythm");
  const start = document.querySelector(".try-beat");
  const hit = dialog.querySelector(".beat-hit");
  const feedback = dialog.querySelector(".beat-feedback");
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
    feedback.textContent = "先听四拍，再跟着圆点按空格或点橙色按钮。";
    hit.textContent = "开始";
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
      feedback.textContent = "踩中 " + scores.size + " / 8 拍。" +
        (scores.size === 8 ? "漂亮，和我一起跳吧！" : "再来一轮，试着跟住鼓点。");
      hit.textContent = "再玩一次";
      return;
    }
    if (now >= 0 && now !== current) {
      current = now;
      hit.textContent = now < 4 ? String(4 - now) : "拍！";
      if (now === 4) feedback.textContent = "轮到你了。跟着鼓点，连拍八下。";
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
      feedback.textContent = "浏览器无法播放节拍，点开始重试。";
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
