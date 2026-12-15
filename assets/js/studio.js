// Hit boxes stay in camera space. Only the objects behind them move.
window.portfolio.mount(signal => {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const nav = document.querySelector(".nav");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = hero.querySelector(".studio");
  const stage = hero.querySelector(".stage");
  const toggle = hero.querySelector(".explode");
  const headline = hero.querySelector(".headline");
  const spots = scene.querySelector(".spots");
  const controls = [...spots.querySelectorAll("[data-object]")];
  const groups = [...scene.querySelectorAll(".scene")];
  const chairs = scene.querySelectorAll(".seat-frames");
  const clock = () => performance.now();
  const clamp = (n,low,high) => Math.max(low,Math.min(high,n));
  const root = document.documentElement;
  const currentRoom = () => root.dataset.theme === "dark" ? groups[1] : groups[0];
  const touchOnly = matchMedia("(hover: none)");
  const compact = matchMedia("(max-width:760px), (pointer:coarse) and (max-width:960px) and (max-height:540px)");
  if ((location.hash && location.hash !== "#top") || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
    hero.classList.add("skip-entry");
  }
  let active = null, pointer = null, touched = null, timeout;
  let impulse = null, release = null;
  let aimX = 0, aimY = 0, tiltX = 0, tiltY = 0;
  let amount = 0, manual = false, frame = 0, last = 0;
  let angle = 0, velocity = 0, seatIndex = 0;
  let turnUntil = 0;
  let separated = false;
  // x, y, rotation, scale offset, and a small offset in the separation sequence.
  const layers = [
    [".empty,.room,.sky",0,-3,-2,-.13,0],
    [".ideas",8,-22,10,.11,.03],
    [".lounge",-13,8,-8,.08,.09],
    [".desk",8,12,7,.10,.06],
    [".garden",15,-6,14,.06,0]
  ].map(([selector,...v]) => [scene.querySelectorAll(selector),...v]);

  function request() {
    if (!signal.aborted && !frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  // End the previous gesture at its current pose. A quick sweep over the desk
  // should leave at most one object settling behind the pointer.
  function settle() {
    turnUntil = 0;
    if (!impulse) return;
    const part = impulse;
    impulse = null;
    if (separated || reduced.matches || !part.animate) {
      part.classList.remove("moving");
      return;
    }
    const style = getComputedStyle(part);
    const pose = part.closest(".p-cat,.p-pad")
      ? {rotate:style.rotate,translate:style.translate,scale:style.scale}
      : {transform:style.transform};
    part.classList.remove("moving");
    release?.cancel();
    release = part.animate([pose,{}], {duration:155,easing:"ease-out"});
  }
  function nudge(name) {
    if (reduced.matches || separated) return;
    const part = currentRoom().querySelector(".p-" + name + " .slice");
    if (!part || part === impulse) return;
    if (release?.effect?.target === part) release.cancel();
    impulse = part;
    part.classList.add("moving");
  }
  scene.addEventListener("animationend", e => {
    if (e.target !== impulse) return;
    impulse.classList.remove("moving");
    impulse = null;
  },{signal});
  function placeLabel(roomTop, height) {
    // Let the label sit above the room. When the sticky menu would cover it,
    // use the free space just below the room or, in landscape, its far edge.
    const gap = headline.offsetTop - stage.offsetTop - height;
    let end = height * .08;
    if (roomTop + end < 50) {
      if (gap > 0) end = height + Math.min(gap - 4, 48);
      else end = touched.offsetTop + roomTop > 78 ? 50 - roomTop : height + 6;
    }
    touched.style.setProperty("--touch-gap", (touched.offsetTop - touched.offsetHeight/2 - end) + "px");
  }
  function activate(el, touch = false) {
    clearTimeout(timeout);
    if (separated) el = null;
    touched = touch ? el : null;
    scene.classList.toggle("touch-preview", !!touched);
    if (el?.matches("a")) {
      el.classList.toggle("touch-label",touch);
      if (touch && compact.matches) placeLabel(stage.getBoundingClientRect().top - nav.offsetHeight,stage.offsetHeight);
    }
    if (el === active) return;
    settle();
    active?.classList.remove("is-on");
    scene.classList.remove("light-off");
    active = el;
    if (active) {
      active.classList.add("is-on");
      scene.dataset.active = active.dataset.object;
      if (scene.dataset.active === "seat") turnUntil = clock() + 360;
      if (["cat","pad","plant","board","lantern","poster"].includes(scene.dataset.active)) {
        nudge(scene.dataset.active);
      }
    } else {
      delete scene.dataset.active;
    }
    request();
  }
  function clearInteraction() {
    aimX = aimY = 0;
    pointer = null;
    activate(null);
    request();
  }
  controls.forEach(el => {
    el.addEventListener("pointerenter", e => {
      if (e.pointerType === "touch") return;
      pointer = el;
      activate(el);
    },{signal});
    el.addEventListener("pointerleave", e => {
      if (e.pointerType === "touch") return;
      pointer = null;
      if (active === el) activate(null);
    },{signal});
    el.addEventListener("focus", () => {
      if (el.matches(":focus-visible")) activate(el);
    },{signal});
    el.addEventListener("blur", () => {
      if (active === el && !touched) activate(pointer);
    },{signal});
    el.addEventListener("click", e => {
      const tap = e.pointerType === "touch" ||
          (e.detail && !e.pointerType && touchOnly.matches);
      if (el.matches("a")) {
        // Both lighting modes use the same touch rule. The label stays part of
        // the real link, so a second tap, a mouse click or Enter navigates normally.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (tap && touched !== el) {
          e.preventDefault();
          e.stopImmediatePropagation();
          activate(el,true);
        } else {
          clearInteraction();
        }
        return;
      }
      if (tap) {
        activate(el,true);
        timeout = setTimeout(() => activate(null),1450);
      }
      if (el.dataset.object === "seat") {
        turnUntil = clock() + 650;
        request();
      }
      if (el.matches("[aria-pressed]")) {
        const lit = el.getAttribute("aria-pressed") !== "true";
        el.setAttribute("aria-pressed",String(lit));
        scene.classList.toggle(el.dataset.object + "-lit",lit);
        scene.classList.toggle("light-off",!lit);
      }
      if (["lantern","board","plant"].includes(el.dataset.object)) nudge(el.dataset.object);
      if (!reduced.matches && el.dataset.object === "window") {
        scene.getAnimations({subtree:true}).forEach(a => {
          if (a.animationName?.startsWith("window-")) a.currentTime = 0;
        });
      }
    },{signal});
  });
  document.addEventListener("pointerdown", e => {
    if (touched && !touched.contains(e.target)) clearInteraction();
  }, {signal,passive:true});
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") clearInteraction();
  },{signal});
  document.querySelectorAll("[data-mode]").forEach(el => el.addEventListener("click",syncMode,{signal}));
  addEventListener("blur",clearInteraction,{signal});

  // A damped turn moves the seat through 25 real camera poses, reversing from its
  // current angle when the pointer changes direction. No background animation loop.
  function swivel(dt, now) {
    const target = reduced.matches || separated ? 0 :
      (scene.dataset.active === "seat" || now < turnUntil ? 22 : 0);
    if (target === angle && !velocity) {
      if (target && now < turnUntil && scene.dataset.active !== "seat") request();
      return;
    }
    if (reduced.matches || separated) {
      angle = velocity = 0;
    } else {
      for (let remaining = dt; remaining > 0; remaining -= 8) {
        const step = Math.min(remaining,8) / 1000;
        velocity += ((target - angle)*110 - 15*velocity)*step;
        angle += velocity * step;
      }
      if (Math.abs(target-angle)<.05 && Math.abs(velocity)<1) {
        angle = target;
        velocity = 0;
      } else request();
    }
    const index = clamp(Math.round(angle),0,24);
    if (seatIndex !== index) {
      seatIndex = index;
      for (const img of chairs)
        img.style.transform = "translate(" + (index%5*-20) + "%," + (Math.floor(index/5)*-20) + "%)";
    }
  }
  function setSeparated(split) {
    if (separated === split) return;
    separated = split;
    spots.toggleAttribute("inert",split);
    if (split) clearInteraction();
  }
  function draw(now) {
    frame = 0;
    const dt = clamp(now-last,1,40);
    last = now;
    const bounds = hero.getBoundingClientRect();
    const position = Math.max(0,-bounds.top / bounds.height);
    if (manual && position >= .65) setManual(false);
    // Measure the unscaled camera, not the moving layers. On phones the room
    // can still be completely visible long after the introduction has scrolled.
    const mobile = compact.matches;
    const roomTop = mobile ? bounds.top + stage.offsetTop - nav.offsetHeight : 0;
    const height = mobile ? stage.offsetHeight : 1;
    const covered = -roomTop / height;
    const scroll = reduced.matches ? 0 : mobile ? clamp((covered-.2)/.84,0,1) : clamp((position-.15)/.5,0,1);
    if (mobile && touched?.matches("a")) placeLabel(roomTop,height);
    const target = manual ? Math.max(.78,scroll) : scroll;
    const approach = (value,goal,ms) => {
      if (reduced.matches || position > 1 || Math.abs(goal-value)<.001) return goal;
      request();
      return goal + (value-goal)*Math.exp(-dt/ms);
    };
    const prev = amount;
    amount = approach(amount,target,manual ? 84 : 68);
    const markers = mobile ? (.2-covered)/.17 : (.15-position)/.11;
    const opacity = manual ? 0 : Math.min(
      reduced.matches ? 1 : clamp(markers,0,1),
      clamp(1-amount/.16,0,1)
    );
    setSeparated(manual || amount > .035 || opacity < .12);
    spots.style.opacity = opacity.toFixed(3);
    swivel(dt,now);
    tiltX = approach(tiltX,aimX,aimX ? 82 : 155);
    tiltY = approach(tiltY,aimY,aimY ? 82 : 155);
    const tilt = "rotateX(" + tiltX.toFixed(3) + "deg) rotateY(" + tiltY.toFixed(3) + "deg)";
    for (const group of groups) group.style.transform = tilt;
    if (!amount && !prev && !stage.style.scale) return;
    const fade = clamp((1-scroll)/.38,0,1);
    for (const [els,x,y,a,s,offset] of layers) {
      const t = Math.max(0,(amount-offset)/(1-offset));
      const transform = "translate3d(" + (x*t*(mobile ? .61 : 1)) + "%," + (y*t) +
        "%,0) rotate(" + (a*t) + "deg) scale(" + (1+s*t) + ")";
      for (const el of els) {
        el.style.transform = amount ? transform : "";
        el.style.opacity = amount ? fade * (el.classList.contains("room") ? Math.max(0,1-amount*20) : 1) : "";
      }
    }
    stage.style.scale = amount ? 1-amount*(mobile ? .18 : .09) : "";
    headline.style.transform = scroll ? "translateY(" + (-scroll*34) + "px)" : "";
  }

  // Decode the selected room first, one image per sheet. Its controls need
  // not wait for the alternate theme on a slow connection.
  const loading = new Set();
  async function assemble(group) {
    if (signal.aborted || loading.has(group) || group.classList.contains("ready")) return;
    loading.add(group);
    const imgs = [...group.querySelectorAll(".layer img,img.layer")];
    const sources = new Map(imgs.map(img => [img.src,img]));
    try {
      await Promise.all([...sources.values()].map(img => img.decode()));
    } catch {
      if (!imgs.every(img => img.complete && img.naturalWidth)) return;
    } finally {
      loading.delete(group);
    }
    if (signal.aborted) return;
    group.classList.add("ready");
    if (currentRoom() === group) toggle.hidden = false;
  }
  function syncMode() {
    clearInteraction();
    const room = currentRoom();
    toggle.hidden = !room.classList.contains("ready");
    if (toggle.hidden && manual) setManual(false);
    return assemble(room);
  }
  groups.forEach(group => {
    group.addEventListener("load", () => {
      if (group === currentRoom() && !loading.has(group) && !group.classList.contains("ready") &&
          [...group.querySelectorAll("img")].every(img => img.complete && img.naturalWidth)) assemble(group);
    },{signal,capture:true});
  });
  let cancelAlternate;
  syncMode().then(() => {
    if (signal.aborted) return;
    const prepareAlternate = () => assemble(groups.find(group => group !== currentRoom()));
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(prepareAlternate,{timeout:1400});
      cancelAlternate = () => cancelIdleCallback(id);
    } else {
      const id = setTimeout(prepareAlternate,340);
      cancelAlternate = () => clearTimeout(id);
    }
  });
  function setManual(split) {
    manual = split;
    if (split) setSeparated(true);
    toggle.setAttribute("aria-pressed",String(manual));
    toggle.querySelector("span").textContent = manual ? "还原场景" : "拆分场景";
    request();
  }
  toggle.addEventListener("click", () => setManual(!manual),{signal});
  document.addEventListener("click", e => {
    if (manual && e.target.closest('a[href="#top"]') &&
        !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) setManual(false);
  },{signal});
  addEventListener("popstate", () => { if (manual) setManual(false); },{signal});
  stage.addEventListener("pointermove",event => {
    if (reduced.matches || separated || event.pointerType !== "mouse") return;
    const rect = stage.getBoundingClientRect();
    aimY = ((event.clientX-rect.left)/rect.width-.5)*7;
    aimX = ((event.clientY-rect.top)/rect.height-.5)*-5;
    request();
  },{signal,passive:true});
  stage.addEventListener("pointerleave",e => {
    if (e.pointerType === "touch") return;
    aimX = aimY = 0;
    request();
  },{signal});
  reduced.addEventListener("change",() => {
    clearInteraction();
    release?.cancel();
  },{signal});
  let observer;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(([entry]) => {
      if (signal.aborted) return;
      scene.classList.toggle("offstage",!entry.isIntersecting);
      if (!entry.isIntersecting) clearInteraction();
    });
    observer.observe(stage);
  }
  document.addEventListener("visibilitychange",() => {
    if (document.hidden) clearInteraction();
    else request();
  },{signal});
  addEventListener("scroll",() => {
    if (scrollY < hero.offsetHeight + 200 || (!reduced.matches && amount < 1)) request();
  },{signal,passive:true});
  addEventListener("resize",request,{signal});
  function showRoom() {
    if (location.hash === "#top" && scrollY > 0 && scrollY < 24) scrollTo({top:0,behavior:"instant"});
    if (manual) setManual(false);
    syncMode();
  }
  addEventListener("pageshow",showRoom,{signal});
  addEventListener("portfolio:show",showRoom,{signal});
  signal.addEventListener("abort", () => {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    cancelAlternate?.();
    release?.cancel();
  },{once:true});
});
