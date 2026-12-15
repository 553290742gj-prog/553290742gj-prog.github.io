window.portfolio.mount(signal => {
  function navigation(el, change) {
    // Leave edge gestures, pinch zoom, video controls and vertical scrolling to the browser.
    let start = null;
    el.addEventListener("touchstart", ev => {
      const touch = ev.touches[0];
      start = ev.touches.length === 1 && ev.target.closest(".ai-media") &&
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

  document.querySelectorAll(".ai-gallery").forEach(gallery => {
    const controls = gallery.querySelector(".ai-switch");
    const buttons = [...controls.querySelectorAll("button")];
    const frames = [...gallery.querySelectorAll(".ai-frame")];
    let current = -1;
    function select(index, direction = 0) {
      if (index === current) return;
      if (current !== -1) frames[current].querySelector("video")?.pause();
      current = index;
      frames.forEach((frame,i) => {
        frame.hidden = i !== index;
        buttons[i].setAttribute("aria-pressed", String(i === index));
        frame.classList.toggle("entering", i === index && direction !== 0);
      });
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
      if (bounds.top < top || bounds.bottom > innerHeight) {
        media.scrollIntoView({block:bounds.height > innerHeight - top ? "start" : "nearest"});
      }
    }
    buttons.forEach((btn,i) => {
      btn.addEventListener("click", () => {
        show(i);
        // The player has its final dimensions before playback. Resuming must not scroll.
        frames[i].querySelector("video")?.play().catch(() => {});
        revealMedia();
      },{signal});
      const caption = frames[i].querySelector("figcaption");
      caption.dataset.step = String(i + 1).padStart(2,"0") + " / " + String(frames.length).padStart(2,"0");
    });
    navigation(gallery, by => {
      show(wrap(current + by), by);
      revealMedia();
    });
    gallery.addEventListener("viewer:select", ev => {
      const index = frames.indexOf(ev.target.closest(".ai-frame"));
      if (index >= 0) show(index, 0);
    },{signal});
    gallery.addEventListener("keydown", ev => {
      if (ev.target.closest("video, .rule-demo") || ev.altKey || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      const keys = {ArrowRight:wrap(current+1), ArrowLeft:wrap(current-1), Home:0, End:frames.length-1};
      if (!Object.hasOwn(keys, ev.key)) return;
      ev.preventDefault();
      const index = keys[ev.key];
      show(index, ev.key === "ArrowLeft" ? -1 : ev.key === "ArrowRight" ? 1 : index - current);
      buttons[current].focus({preventScroll:true});
      buttons[current].scrollIntoView({block:"nearest"});
    },{signal});
    controls.hidden = buttons.length < 2;
    // Match the fragment offset to the actual height of the wrapping controls.
    function measure() {
      if (signal.aborted) return;
      const space = controls.offsetHeight + parseFloat(getComputedStyle(controls).marginBottom);
      gallery.style.setProperty("--switch-height", space + "px");
    }
    measure();
    const observer = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
    observer?.observe(controls);
    const frameFromHash = () => frames.findIndex(frame => "#" + frame.id === location.hash);
    const initial = frameFromHash();
    select(Math.max(0, initial));
    if (initial >= 0 && !history.state?.portfolioPosition) {
      gallery.scrollIntoView({block:"start", behavior:"instant"});
    }
    addEventListener("hashchange", () => {
      const index = frameFromHash();
      if (index < 0 || index === current) return; // #top only changes the reading position.
      select(index);
      gallery.scrollIntoView({block:"start"});
    },{signal});
    const pauseVideos = () => gallery.querySelectorAll("video").forEach(video => video.pause());
    addEventListener("pagehide",pauseVideos,{signal});
    signal.addEventListener("abort", () => {
      observer?.disconnect();
      pauseVideos();
    },{once:true});
  });
});

// Local sandbox for the Style Draw rule change. No network or real prizes.
window.portfolio.mount(signal => {
  const demo = document.querySelector(".rule-demo");
  if (!demo) return;
  const options = demo.querySelectorAll('input[name="limit"]');
  const tickets = demo.querySelectorAll(".rule-tickets i");
  const confirm = demo.querySelector("[data-apply]");
  const draw = demo.querySelector("[data-draw]");
  let limit = 1, used = 0;
  function refresh() {
    const preview = Number(demo.querySelector("input:checked").value);
    const pending = preview !== limit;
    const left = Math.max(0, preview - used);
    confirm.disabled = !pending;
    draw.disabled = pending || !left;
    draw.textContent = pending ? "待确认" : left ? "模拟使用一次" : "次数用完了";
    demo.querySelector("[data-state]").textContent = pending ? "修改预览" : "当前规则";
    demo.querySelector("[data-count]").textContent = (pending ? "确认后" : "") + "还可抽奖 " + left + " 次";
    tickets.forEach((ticket,i) => {
      ticket.hidden = i >= preview;
      ticket.classList.toggle("spent", i < used);
    });
  }
  options.forEach(input => input.addEventListener("change", refresh, {signal}));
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
  refresh();
});
