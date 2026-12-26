// Desktop enhancements share the existing page lifecycle and never replace the system cursor.
window.portfolio.mount(signal => {
  const fine = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
  const decorative = document.documentElement.lang === "ja";
  let effects;
  function refresh() {
    effects?.abort();
    if (!fine.matches) return;
    effects = new AbortController();
    if (decorative) followPointer(effects.signal);
    document.querySelectorAll(".card").forEach(card => enhanceCard(card, effects.signal));
  }
  fine.addEventListener("change",refresh,{signal});
  signal.addEventListener("abort",() => effects?.abort());
  refresh();

  function followPointer(signal) {
    const dot = document.createElement("i");
    dot.className = "pointer-dot";
    dot.setAttribute("aria-hidden","true");
    document.body.append(dot);
    let frame = 0, x, y;
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      dot.classList.remove("visible");
    };
    document.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || e.buttons ||
          !e.target.closest(".card,.headline a,.spots [data-object],.track summary,.prototype,.email,.toc a,.ai-switch button")) {
        hide();
        return;
      }
      x = e.clientX + 12;
      y = e.clientY + 16;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        // Start beside the cursor instead of travelling from the previous target.
        dot.style.transitionProperty = dot.classList.contains("visible") ? "" : "opacity,scale";
        dot.style.translate = x + "px " + y + "px";
        dot.classList.add("visible");
      });
    },{signal,passive:true});
    document.addEventListener("pointerleave",hide,{signal});
    document.addEventListener("pointerdown",hide,{signal});
    addEventListener("scroll",hide,{signal,passive:true});
    addEventListener("blur",hide,{signal});
    signal.addEventListener("abort",() => { cancelAnimationFrame(frame); dot.remove(); });
  }

  function enhanceCard(card, signal) {
    const cover = card.querySelector(".thumb");
    if (!cover || (!decorative && (!cover.dataset.preview || card.closest(".touch-card")))) return;
    let timer, video, frame = 0;
    function stop() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
      cover.style.removeProperty("--tilt-x");
      cover.style.removeProperty("--tilt-y");
      cover.classList.remove("previewing");
      video?.pause();
    }
    function preview() {
      if (document.hidden || !card.matches(":hover") || window.portfolio.lite() ||
          (!decorative && (card.closest(".touch-card") || document.querySelector("dialog[open]")))) return;
      if (!video) {
        video = document.createElement("video");
        video.muted = true;
        video.loop = cover.hasAttribute("data-loop");
        video.playsInline = true;
        video.setAttribute("aria-hidden","true");
        video.addEventListener("ended",stop,{signal});
        video.addEventListener("error",stop,{signal});
        video.addEventListener("playing",() => {
          if (!video.paused && card.matches(":hover")) cover.classList.add("previewing");
        },{signal});
        video.src = cover.dataset.preview;
        cover.append(video);
      } else video.currentTime = 0;
      video.play().catch(() => cover.classList.remove("previewing"));
    }
    if (cover.dataset.preview) {
      document.addEventListener("gj:data",()=>{if(window.portfolio.lite()) stop()},{signal});
      card.addEventListener("pointerenter",e => {
        if (e.pointerType === "mouse") timer = setTimeout(preview,450);
      },{signal});
      document.addEventListener("visibilitychange",stop,{signal});
      addEventListener("blur",stop,{signal});
    }
    if (decorative) card.addEventListener("pointermove",e => {
      if (frame || e.pointerType !== "mouse") return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = card.getBoundingClientRect();
        cover.style.setProperty("--tilt-x", (1.4 - 2.8*(e.clientY-box.y)/box.height).toFixed(2) + "deg");
        cover.style.setProperty("--tilt-y", (3.2*(e.clientX-box.x)/box.width - 1.6).toFixed(2) + "deg");
      });
    },{signal,passive:true});
    for (const event of ["pointerleave","pointerdown","pointercancel"]) card.addEventListener(event,stop,{signal});
    signal.addEventListener("abort",() => { stop(); video?.remove(); });
  }
});
