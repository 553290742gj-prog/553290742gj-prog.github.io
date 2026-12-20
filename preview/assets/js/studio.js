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
  const label = (cn,ja) => document.documentElement.lang.startsWith("ja") ? ja : cn;
  const info = document.createElement("span");
  info.className = "sr-only";
  info.setAttribute("role","status");
  scene.append(info);
  // Both keepsakes share one key ring. Split the hit area at the ring,
  // including when touch targets are wider than their artwork.
  for (const side of ["left","right"]) {
    const charm = document.createElement("button");
    charm.type = "button";
    charm.className = "prop-control charm-control";
    charm.dataset.object = "charm-"+side;
    charm.setAttribute("aria-label",side === "left" ?
      label("摇摇左边的挂坠","左のチャームを揺らす") : label("摇摇右边的挂坠","右のチャームを揺らす"));
    charm.style.cssText = "left:88.78%;top:82%;width:2.4%;height:6.5%";
    spots.append(charm);
  }
  const controls = [...spots.querySelectorAll("[data-object]")];
  const groups = [...scene.querySelectorAll(".scene")];
  const chairs = scene.querySelectorAll(".seat-frames");
  const clock = () => performance.now();
  const clamp = (n,low,high) => Math.max(low,Math.min(high,n));
  const root = document.documentElement;
  const currentRoom = () => root.dataset.theme === "dark" ? groups[1] : groups[0];
  const touchOnly = matchMedia("(hover: none)");
  const compact = matchMedia("(max-width:760px), (pointer:coarse) and (max-width:960px) and (max-height:540px)");
  // Share the Tokyo clock with the header. The visitor always controls Work / Play.
  const tokyo = hero.querySelector("#tokyo");
  const seasons = ["winter","spring","summer","autumn"];
  const month = new Intl.DateTimeFormat("en",{month:"numeric",timeZone:"Asia/Tokyo"});
  const calendar = document.createElement("label");
  calendar.className = "room-calendar";
  calendar.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.8-1-4M20 14l-4 .8 1 4M20 10l-4-.8 1-4M4 14l4 .8-1 4"/>
    <path d="M12 9C3-1 21-1 12 9ZM15 11C21-1 27 16 15 11ZM14 14C27 15 11 26 14 14ZM10 14C13 26-3 15 10 14ZM9 11C-3 16 3-1 9 11Z"/>
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/>
    <path d="M5 17Q0 4 21 3Q21 22 7 19M3 21l12-12M10 14h5"/>
  </svg><select aria-label="${label("切换窗外的季节","窓の外の季節を選ぶ")}"></select>`;
  const season = calendar.querySelector("select");
  const names = [label("跟随东京","東京に合わせる"),label("冬 · 飘雪","冬・雪"),label("春 · 樱花","春・桜"),label("夏 · 晴空","夏・晴天"),label("秋 · 落叶","秋・紅葉")];
  ["auto",...seasons].forEach((id,i) => season.add(new Option(names[i],id)));
  try { season.value = sessionStorage.getItem("gj-preview-season") || "auto"; } catch {}
  if (!season.value) season.value = "auto";
  function setSeason() {
    const index = season.value === "auto" ? Math.floor((Number(month.format(new Date()))%12)/3) : seasons.indexOf(season.value);
    scene.dataset.season = seasons[index];
    calendar.querySelectorAll("path").forEach((path,i) => path.style.display = i === index ? "" : "none");
    season.title = names[index+1] + (season.value === "auto" ? " · "+names[0] : "");
  }
  tokyo?.after(calendar);
  season.addEventListener("change",() => {
    try { sessionStorage.setItem("gj-preview-season",season.value); } catch {}
    setSeason();
    setWeather(0);
    info.textContent = season.title;
  },{signal});
  setSeason();
  // Match the wall light to the same local time as the Tokyo clock.
  // Blend over an hour either side of twilight, keeping Work bright at night.
  // The seasonal shift is a palette choice, not an astronomical sunrise time.
  let lightMinute;
  function updateLight() {
    const time = tokyo.dateTime;
    if (!time || time === lightMinute) return;
    lightMinute = time;
    if (season.value === "auto") setSeason();
    const [hour,minute] = time.split(":").map(Number);
    const local = hour + minute/60;
    if (!Number.isFinite(local)) return;
    const monthNumber = Number(month.format(new Date()));
    const shift = Math.cos((monthNumber - 6.5)*Math.PI/6);
    const sunrise = 5.6 - shift, dusk = 17.6 + shift;
    const mix = (start,end) => {
      const t = clamp((local-start)/(end-start),0,1);
      return t*t*(3-2*t);
    };
    const dawn = mix(sunrise-1,sunrise+1);
    const noon = mix(8,12);
    const golden = mix(dusk-3,dusk);
    const blue = mix(dusk,dusk+1.65);
    const ambient = {
      morning:dawn - noon,
      afternoon:noon - golden,
      sunset:golden - blue,
      late:1 - dawn + blue
    };
    for (const [key,weight] of Object.entries(ambient)) {
      scene.style.setProperty("--light-"+key,weight.toFixed(3));
    }
    scene.dataset.light = local < sunrise || local >= dusk+.825 ? "late" :
      local < 10 ? "morning" : local < dusk-1.5 ? "noon" : "sunset";
  }
  if (tokyo) {
    const time = new MutationObserver(updateLight);
    time.observe(tokyo,{attributes:true,attributeFilter:["datetime"]});
    updateLight();
    signal.addEventListener("abort",() => time.disconnect(),{once:true});
  }
  if ((location.hash && location.hash !== "#top") || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
    hero.classList.add("skip-entry");
  }
  let active = null, pointer = null, touched = null, timeout;
  let impulse = null, nearby = null, motion = null;
  let squeezes = 0;
  const releases = new Map();
  let aimX = 0, aimY = 0, tiltX = 0, tiltY = 0;
  let amount = 0, manual = false, frame = 0, last = 0;
  let angle = 0, velocity = 0, seatIndex = 0;
  let turnUntil = 0;
  let separated = false;

  const bell = spots.querySelector('[data-object="bell"]');
  const board = spots.querySelector('[data-object="board"]');
  board.setAttribute("aria-label",label("打开工作室收藏册","スタジオのコレクションを開く"));
  board.setAttribute("aria-haspopup","dialog");
  board.title = board.getAttribute("aria-label");
  const pane = spots.querySelector('[data-object="window"]');
  const sound = document.getElementById("beat");
  const weather = ["clear","rain","snow"];
  let idle, ringCount = 0, lastRing = 0, lastMove = 0;
  function setWeather(index,manualWeather = false) {
    scene.classList.toggle("season-air",!manualWeather);
    scene.dataset.weather = weather[index];
    const names = [label("晴天","晴れ"),label("雨天","雨"),label("雪天","雪")];
    const next = names[(index+1)%names.length];
    pane.setAttribute("aria-label",label("点亮东京塔，切换到"+next,"東京タワーを灯して、"+next+"に切り替える"));
    pane.title = label("切换到"+next,next+"に切り替える");
    if (scene.classList.contains("offstage") || !currentRoom().classList.contains("ready")) return;
    info.textContent = label("窗外 · ","窓の外 · ")+names[index];
  }
  function lateSession(on) {
    ringCount = 0;
    const changed = on !== scene.classList.contains("late-session");
    scene.classList.toggle("late-session",on);
    if (changed && on) document.dispatchEvent(new CustomEvent("gj:earned",{detail:"bell"}));
    if (root.dataset.theme === "dark") bell.setAttribute("aria-pressed",String(on));
    else bell.removeAttribute("aria-pressed");
    bell.setAttribute("aria-label",on ? label("退出深夜工作室","深夜のスタジオを終了") :
      root.dataset.theme === "dark" ? label("摇一摇铃铛，连按三次进入深夜工作室","ベルを3回続けて鳴らすと深夜のスタジオに切り替わります") :
      label("摇一摇桌上的铃铛","机のベルを鳴らす"));
    bell.title = on ? label("再响一下，回到 Play","もう一度鳴らして Play に戻る") : "";
    if (changed) info.textContent = on ?
      label("深夜工作室。再按一次铃铛或 Esc 退出。","深夜のスタジオ。ベルをもう一度鳴らすか Esc で終了します。") :
      label("已退出深夜工作室","深夜のスタジオを終了しました");
  }
  function ring() {
    document.dispatchEvent(new Event("portfolio:chime"));
    if (root.dataset.theme !== "dark") return;
    if (scene.classList.contains("late-session")) return lateSession(false);
    const now = clock();
    ringCount = now - lastRing < 1050 ? ringCount + 1 : 1;
    lastRing = now;
    if (ringCount === 3) lateSession(true);
  }
  let patCount = 0, cuddle, strokeX, cooling;
  function pat() {
    if (reduced.matches || ++patCount % 3) return;
    scene.classList.add("snuggling");
    clearTimeout(cuddle);
    cuddle = setTimeout(() => scene.classList.remove("snuggling"),6400);
  }
  const cat = spots.querySelector('[data-object="cat"]');
  cat.addEventListener("pointermove",e => {
    if (strokeX != null && Math.abs(e.clientX-strokeX) < 20) return;
    if (strokeX != null) pat();
    strokeX = e.clientX;
  },{passive:true,signal});
  cat.addEventListener("pointerleave",() => strokeX = null,{signal});
  function cool() {
    const heat = Math.max(0,1-clock()/150000);
    scene.style.setProperty("--cup-heat",heat);
    scene.classList.toggle("warm-cup",heat>0);
    if (heat) cooling = setTimeout(cool,7500);
  }
  cool();
  function wake(e) {
    if (e?.type === "pointermove" && clock() - lastMove < 280) return;
    lastMove = clock();
    clearTimeout(idle);
    scene.classList.remove("dozing");
    if (!reduced.matches && !document.hidden && !separated && !scene.classList.contains("offstage")) {
      idle = setTimeout(() => scene.classList.add("dozing"),12500);
    }
  }
  // Keep the tiny beat accents on the same 120 BPM bar as the persistent
  // player when returning from a case, changing rooms, or seeking.
  function beat() {
    if (!sound || sound.paused || reduced.matches || document.hidden || scene.classList.contains("offstage")) return;
    const wall = currentRoom().querySelector(".ideas");
    if (!wall?.getAnimations) return;
    const phase = (sound.currentTime%2)*1000;
    for (const a of wall.getAnimations({subtree:true})) {
      if (a.animationName === "beat-glow" || a.animationName === "offbeat-glow") {
        const drift = Math.abs(a.currentTime%2000 - phase);
        if (drift > 65 && drift < 1935) a.currentTime = phase;
      }
    }
  }
  sound?.addEventListener("timeupdate",beat,{signal});
  hero.addEventListener("pointerdown",wake,{signal,passive:true});
  hero.addEventListener("keydown",wake,{signal});
  hero.addEventListener("pointermove",wake,{signal,passive:true});
  setWeather(0);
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
  // Let each piece settle from its current pose even on a rapid sweep.
  function stopReleases() {
    for (const animation of releases.values()) animation.cancel();
    releases.clear();
  }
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
    const animation = part.animate([pose,{}], {duration:310,easing:"cubic-bezier(.19,.85,.29,1.18)"});
    releases.set(part,animation);
    animation.onfinish = () => releases.delete(part);
  }
  function nudge(name) {
    if (reduced.matches || separated) return;
    const part = currentRoom().querySelector(".p-" + name + " .slice");
    if (!part || part === impulse) return;
    releases.get(part)?.cancel();
    releases.delete(part);
    impulse = part;
    part.classList.add("moving");
  }
  function press(name) {
    if (reduced.matches || separated) return;
    if (name === "toast") scene.classList.toggle("nestling",++squeezes % 3 === 1);
    // Repeat taps on a button should repeat the gesture, even without a pointerleave.
    if (impulse?.parentElement.classList.contains("p-" + name)) {
      for (const a of impulse.getAnimations()) {
        if (a.animationName) a.currentTime = 0;
      }
    } else nudge(name);
  }
  scene.addEventListener("animationend", e => {
    if (e.target !== impulse) return;
    impulse.classList.remove("moving");
    impulse = null;
  },{signal});
  function placeLabel(el, roomTop, height) {
    if (!compact.matches && el !== touched) {
      // Keep the whole clickable label below the sticky navigation.
      const top = roomTop + el.offsetTop - el.offsetHeight/2;
      el.classList.toggle("caption-below",top < el.firstElementChild.offsetHeight + 34);
      return;
    }
    el.classList.remove("caption-below");
    if (el !== touched) return;
    // Let the label sit above the room. When the sticky menu would cover it,
    // use the free space just below the room or, in landscape, its far edge.
    const gap = headline.offsetTop - stage.offsetTop - height;
    let end = height * .08;
    if (roomTop + end < 50) {
      if (gap > 0) end = height + Math.min(gap - 4, 48);
      else end = el.offsetTop + roomTop > 78 ? 50 - roomTop : height + 6;
    }
    el.style.setProperty("--touch-gap", (el.offsetTop - el.offsetHeight/2 - end) + "px");
  }
  const headlines = [...headline.querySelectorAll("a")];
  const previews = new Map([[headlines[0],"design"],[headlines[1],"monitor"],[headlines[2],"vinyl"]]);
  function activate(el, touch = false) {
    clearTimeout(timeout);
    if (separated) el = null;
    touched = touch ? el : null;
    scene.classList.toggle("touch-preview", !!touched);
    if (el?.matches(".pin")) {
      el.classList.toggle("touch-label",touch);
      placeLabel(el,stage.getBoundingClientRect().top - nav.offsetHeight,stage.offsetHeight);
    }
    if (el === active) return;
    settle();
    active?.classList.remove("is-on");
    scene.classList.remove("light-off","nestling");
    active = el;
    if (active) {
      active.classList.add("is-on");
      scene.dataset.active = active.dataset.object || previews.get(active);
      if (active === cat) pat();
      if (active === headlines[2]) nudge("poster");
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
    motion = null;
    highlight(null);
    pointer = null;
    activate(null);
    request();
  }
  [...controls,...headlines].forEach(el => {
    el.addEventListener("pointerenter", e => {
      if (e.pointerType === "touch" || (compact.matches && previews.has(el))) return;
      pointer = el;
      activate(el);
    },{signal});
    el.addEventListener("pointerleave", e => {
      if (e.pointerType === "touch") return;
      pointer = null;
      if (active === el) activate(null);
    },{signal});
    el.addEventListener("focus", () => {
      if (el.matches(":focus-visible") && !(compact.matches && previews.has(el))) activate(el);
    },{signal});
    el.addEventListener("blur", () => {
      if (active === el && !touched) activate(pointer);
    },{signal});
    if (previews.has(el)) return;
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
      if (el.matches("[aria-pressed]") && el !== bell) {
        const lit = el.getAttribute("aria-pressed") !== "true";
        el.setAttribute("aria-pressed",String(lit));
        scene.classList.toggle(el.dataset.object + "-lit",lit);
        scene.classList.toggle("light-off",!lit);
      }
      if (el === bell) ring();
      else ringCount = 0;
      if (el.matches(".charm-control")) swingCharms(el.dataset.object);
      if (el === pane) setWeather((weather.indexOf(scene.dataset.weather)+1)%weather.length,true);
      if (["lantern","board","plant","toast","bell"].includes(el.dataset.object)) press(el.dataset.object);
      if (el === board) document.dispatchEvent(new CustomEvent("gj:album",{detail:el}));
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
    if (e.key === "Escape") {
      clearInteraction();
      if (!scene.classList.contains("offstage") && !document.querySelector("dialog[open]")) lateSession(false);
    }
  },{signal});
  document.querySelectorAll("[data-mode]").forEach(el => {
    const prepare = () => {if (!window.portfolio.lite()) assemble(groups[el.dataset.mode === "dark" ? 1 : 0]);};
    el.addEventListener("pointerenter",prepare,{signal});
    el.addEventListener("focus",prepare,{signal});
    el.addEventListener("click",syncMode,{signal});
  });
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
    wake();
    if (split) {
      clearInteraction();
      stopReleases();
    }
  }
  function draw(now) {
    frame = 0;
    const dt = clamp(now-last,1,40);
    last = now;
    const bounds = hero.getBoundingClientRect();
    const position = Math.max(0,-bounds.top / bounds.height);
    if (manual && position >= .65) setManual(false);
    // Measure the room against the sticky navigation, independently of its
    // animated layers. Keep the low table and gamepad usable on short screens.
    const mobile = compact.matches;
    const roomTop = bounds.top + stage.offsetTop - nav.offsetHeight;
    const height = stage.offsetHeight;
    const progress = -roomTop / height - (mobile ? .2 : .61);
    const scroll = reduced.matches ? 0 : clamp(progress/(mobile ? .84 : .46),0,1);
    if (motion) {
      const rect = stage.getBoundingClientRect();
      const x = (motion.clientX-rect.left)/rect.width;
      const y = (motion.clientY-rect.top)/rect.height;
      aimY = (x-.5)*7;
      aimX = (y-.5)*-5;
      if (!mobile && !motion.target.closest(".pin span")) approachObject(x*100,y*100);
      motion = null;
    }
    if (active?.matches(".pin")) placeLabel(active,roomTop,height);
    const target = manual ? Math.max(.78,scroll) : scroll;
    const approach = (value,goal,ms) => {
      if (reduced.matches || position > 1 || Math.abs(goal-value)<.001) return goal;
      request();
      return goal + (value-goal)*Math.exp(-dt/ms);
    };
    const prev = amount;
    amount = approach(amount,target,manual ? 84 : 68);
    const markers = -progress/(mobile ? .17 : .09);
    const opacity = manual ? 0 : Math.min(
      reduced.matches || (!mobile && active) ? 1 : clamp(markers,0,1),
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

  // Use the existing high-resolution cart rendering; the pivots share the
  // brass ring, and the second charm follows the first a beat later.
  function swingCharms(name) {
    const cart = currentRoom().querySelector(".p-cart");
    if (reduced.matches || separated || !cart.closest(".ready")) return;
    if (!cart.querySelector(".fob")) {
      const base = cart.querySelector(".slice");
      for (const side of ["left","right"]) {
        const piece = base.cloneNode(true);
        piece.classList.add("fob","charm-"+side);
        cart.append(piece);
      }
      cart.addEventListener("animationend",e => {
        if (e.animationName === "pendulum" && e.target.classList.contains(cart.dataset.struck)) {
          delete cart.dataset.struck;
        }
      },{signal});
    }
    cart.dataset.struck = name;
    for (const part of cart.querySelectorAll(".fob")) {
      for (const animation of part.getAnimations()) animation.currentTime = 0;
    }
  }
  // The windows, miniatures on the monitor and an extra beam of light
  // belong to the existing planes. No additional image or video requests.
  function studioDetails(group) {
    // Repeat exactly one pane height. Stagger the two planes to keep
    // rain from resembling uniform scan lines on a small screen.
    let drops = "";
    for (let i = 0; i < 31; i++) {
      const x = (i*147+20)%479;
      const y = (i*i*5+i*3)%113;
      drops += "M"+x+" "+y+"v"+(8+i%6)+"M"+x+" "+(128+y)+"v"+(8+i%6);
    }
    group.querySelector(".sky").insertAdjacentHTML("afterbegin",`
      <div class="blue-hour"></div>
      ${group.classList.contains("day") ? '<div class="noon-light"></div><div class="sunlight"></div>' : ""}
      <div class="weather-pane">
        <i><svg viewBox="0 0 480 256" preserveAspectRatio="none"><path d="${drops}"/></svg></i>
        <i><svg viewBox="0 0 480 256" preserveAspectRatio="none"><path d="${drops}"/></svg></i>
      </div>
      <svg class="tower-lights" viewBox="0 0 1120 560" fill="none" stroke-linejoin="round">
        <path d="M325 98V128M322 129Q320 169 290 218M328 129Q332 173 365 232M318 130H332M312 162H338"/>
      </svg>`);
    group.querySelector(".desk .editor").insertAdjacentHTML("beforeend",`
      <svg class="mockup draft" viewBox="0 0 140 76">
        <path fill="#e6e3df" d="M0 0H140V76H0Z"/>
        <path fill="#34303c" d="M0 0H140V10H0Z"/>
        <path fill="white" d="M0 11H18V76H0ZM24 16H78V69H24ZM85 16H115V69H85Z"/>
        <path stroke="#a79c92" stroke-width="2.2" d="M4 19H14M4 25H12M4 30H13M29 59H58M29 64H52M89 23H111M89 28H107"/>
        <path fill="#ffc352" d="M89 33H111V55H89Z"/>
        <circle fill="#ff6632" cx="51" cy="37" r="15"/>
        <path fill="none" stroke="#4074ed" stroke-width="1.6" d="M34 20H68V54H34Z"/>
        <path fill="#ff6632" d="M89 59H111V65H89ZM121 27H134V40H121Z"/>
        <path fill="#222" stroke="white" d="M62 44L78 51L71 54L68 61Z"/>
      </svg>
      <svg class="mockup current-project" viewBox="0 0 140 76">
        <path fill="#f5dfbf" d="M0 0H140V76H0Z"/>
        <g fill="#422821" font-family="Arial,sans-serif" font-size="21" font-weight="bold">
          <text x="10" y="30">Style</text><text x="10" y="49">Draw</text>
        </g>
        <rect x="11" y="56" width="31" height="6" rx="3" fill="#d1653b"/>
        <g transform="rotate(6 98 38)">
          <path fill="#fffcf6" d="M78 8H123V68H78Z"/>
          <path fill="#dc9f5a" d="M81 11H120V57H81Z"/>
          <path fill="#743728" d="M96 20Q100 26 105 20L117 29L112 35L107 32V48H93V32L89 35L84 29Z"/>
        </g>
      </svg>
      <svg class="midnight-editor" viewBox="0 0 140 76">
        <text x="10" y="42" fill="#ffc695" font-family="monospace" font-size="13">studio<tspan fill="#f3f5ff">.play()</tspan></text>
        <path d="M106 31v13" stroke="#fff" stroke-width="2"/>
      </svg>`);
  }
  // Both posters are always available. Assign responsive sources only when
  // this room is requested, then swap the poster for decoded sheets together.
  function details(group) {
    studioDetails(group);
    const pad = group.querySelector(".p-pad .slice");
    for (let i = 0; i < 4; i++) pad.append(document.createElement("i"));
    // Crop the tips from this room's decoded sprite sheet. The overlap stays
    // behind the forehead, keeping the face and contact shadow in one piece.
    if (!CSS.supports("clip-path","polygon(0 0,100% 0,100% 100%)")) return;
    const cat = group.querySelector(".p-cat .slice");
    const sprite = cat.querySelector("img");
    for (const side of ["left-ear","right-ear","face"]) {
      const segment = document.createElement("span");
      segment.className = side;
      segment.append(side === "face" ? sprite : sprite.cloneNode());
      cat.append(segment);
    }
  }
  const loading = new Set(), requested = new Set();
  function offer(group,retry=false) {
    if (group !== currentRoom() || group.classList.contains("ready")) return;
    toggle.hidden = false;
    toggle.dataset.load = retry ? "retry" : "more";
    toggle.disabled = false;
    toggle.removeAttribute("aria-busy");
    toggle.removeAttribute("aria-pressed");
    toggle.querySelector("span").textContent = retry ? label("重载动效","再読込") : label("加载动效","読込む");
  }
  // Deep links into a case list should not fetch hidden room textures.
  const anchor = location.hash.slice(1);
  let hold = "IntersectionObserver" in window && (
    (anchor && !["top","stamps","minute","reel","rhythm"].includes(anchor) && !!document.getElementById(anchor)) ||
    history.state?.portfolioPosition?.y > innerHeight);
  function retryPoster(group){
    const poster = group.querySelector(".scene-poster");
    if (poster.srcset && poster.complete && !poster.naturalWidth) poster.removeAttribute("srcset");
  }
  async function assemble(group) {
    if (signal.aborted || loading.has(group) || group.classList.contains("ready")) return;
    const poster = group.querySelector(".scene-poster[data-poster]");
    if (poster && !poster.hasAttribute("src")) {
      if(poster.dataset.srcset)poster.srcset=poster.dataset.srcset;
      poster.src = poster.dataset.poster;
    }
    if (window.portfolio.lite() && !requested.has(group)) {
      offer(group);
      return;
    }
    loading.add(group);
    if (group === currentRoom() && toggle.dataset.load) {
      toggle.disabled = true;
      toggle.setAttribute("aria-busy","true");
      toggle.querySelector("span").textContent = label("加载中…","読込中…");
    }
    const imgs = [...group.querySelectorAll(".layer img,img.layer")];
    for (const img of imgs) {
      if (!img.dataset.src || img.hasAttribute("src")) continue;
      img.fetchPriority = "low";
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
    }
    const sources = new Map(imgs.map(img => [img.src,img]));
    try {
      await Promise.all([...sources.values()].map(async img => {
        try { await img.decode(); }
        catch (err) {
          // Fall back to the original atlas once if a responsive asset fails.
          // A changed media query may also interrupt decoding a valid image.
          const siblings=imgs.filter(other=>other.src===img.src);
          if (img.complete && !img.naturalWidth && img.srcset) {
            for(const other of siblings)other.removeAttribute("srcset");
            await img.decode();
          } else if (!img.complete) await img.decode();
          else if (!img.naturalWidth)throw err;
        }
      }));
    } catch {
      if (!imgs.every(img => img.complete && img.naturalWidth)) {
        if (!signal.aborted) offer(group,true);
        return;
      }
    } finally {
      loading.delete(group);
    }
    if (signal.aborted) return;
    details(group);
    group.classList.add("ready");
    if (currentRoom() === group) {
      toggle.hidden = false;
      delete toggle.dataset.load;
      toggle.disabled = false;
      toggle.removeAttribute("aria-busy");
      setManual(false);
      beat();
    }
  }
  function syncMode() {
    clearInteraction();
    wake();
    beat();
    if (root.dataset.theme !== "dark" || !scene.classList.contains("late-session")) lateSession(false);
    const room = currentRoom();
    toggle.hidden = !room.classList.contains("ready");
    if (toggle.hidden && manual) setManual(false);
    if (!toggle.hidden && toggle.dataset.load) {
      delete toggle.dataset.load;
      toggle.disabled = false;
      toggle.removeAttribute("aria-busy");
      setManual(false);
    }
    if (!hold) return assemble(room);
  }
  groups.forEach(group => {
    group.addEventListener("error",e=>{
      if(e.target.matches?.(".scene-poster"))retryPoster(group);
    },{signal,capture:true});
    retryPoster(group);
    group.addEventListener("load", () => {
      if (group === currentRoom() && !loading.has(group) && !group.classList.contains("ready") &&
          [...group.querySelectorAll("img")].every(img => img.complete && img.naturalWidth)) assemble(group);
    },{signal,capture:true});
  });
  // The other room already has a poster. Its interactive layers start loading
  // on hover, focus or selection of the mode switch, never on a timer.
  syncMode();
  function setManual(split) {
    manual = split;
    if (split) setSeparated(true);
    toggle.setAttribute("aria-pressed",String(manual));
    toggle.querySelector("span").textContent = manual ? label("还原场景","元に戻す") : label("拆分场景","分解して見る");
    request();
  }
  toggle.addEventListener("click", () => {
    const room = currentRoom();
    if (room.classList.contains("ready")) {setManual(!manual);return}
    requested.add(room);
    const attempt=Date.now();
    for(const img of room.querySelectorAll("img[src]")) {
      if(!img.complete || img.naturalWidth) continue;
      img.removeAttribute("srcset");
      img.src=window.portfolio.retryAsset(img.src,attempt);
    }
    assemble(room);
  },{signal});
  document.addEventListener("gj:data",()=>{
    if(!window.portfolio.lite()&&!hold)assemble(currentRoom());
  },{signal});
  document.addEventListener("click", e => {
    if (manual && e.target.closest('a[href="#top"]') &&
        !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) setManual(false);
  },{signal});
  addEventListener("popstate", () => { if (manual) setManual(false); },{signal});
  // Use the camera percentages so a pointer move never needs to measure
  // individual objects. Only the nearest sprite receives the soft highlight.
  const toastShift = parseFloat(getComputedStyle(scene).getPropertyValue("--toast-shift")) || 0;
  const areas = controls.map(({style,dataset}) => ({
    x:parseFloat(style.left), y:parseFloat(style.top), shift:dataset.object === "toast" ? toastShift : 0,
    w:parseFloat(style.width)/2, h:parseFloat(style.height)/2,
    selector:({lamp:".reading-light",window:".sky-fx",monitor:".desk"})[dataset.object] || ".p-"+dataset.object+" .slice"
  }));
  function highlight(part) {
    if (part === nearby) return;
    nearby?.classList.remove("near");
    nearby = part;
    nearby?.classList.add("near");
  }
  function approachObject(x,y) {
    let nearest, distance = 2.4;
    const dark = root.dataset.theme === "dark";
    for (const area of areas) {
      const dx = Math.max(0,Math.abs(x-area.x-(dark ? area.shift : 0))-area.w);
      const dy = Math.max(0,Math.abs(y-area.y)-area.h)/2;
      const d = Math.hypot(dx,dy);
      if (d < distance) {
        distance = d;
        nearest = area;
      }
    }
    highlight(nearest ? currentRoom().querySelector(nearest.selector) : null);
  }
  stage.addEventListener("pointermove",event => {
    if (reduced.matches || separated || event.pointerType !== "mouse") return;
    motion = event;
    request();
  },{signal,passive:true});
  stage.addEventListener("pointerleave",e => {
    if (e.pointerType === "touch") return;
    motion = null;
    highlight(null);
    aimX = aimY = 0;
    request();
  },{signal});
  reduced.addEventListener("change",() => {
    clearInteraction();
    stopReleases();
    wake();
  },{signal});
  compact.addEventListener("change",clearInteraction,{signal});
  let observer;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(([entry]) => {
      if (signal.aborted) return;
      scene.classList.toggle("offstage",!entry.isIntersecting);
      wake();
      if (entry.isIntersecting) {
        if (hold) { hold=false; assemble(currentRoom()); }
        beat();
      }
      if (!entry.isIntersecting) clearInteraction();
    });
    observer.observe(stage);
  }
  addEventListener("online",()=>{
    const room=currentRoom();
    if(hold||loading.has(room)||room.classList.contains("ready"))return;
    for(const img of room.querySelectorAll("img[src]"))if(img.complete&&!img.naturalWidth)img.src=img.src;
    assemble(room);
  },{signal});
  document.addEventListener("visibilitychange",() => {
    wake();
    if (document.hidden) clearInteraction();
    else { beat(); request(); }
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
    clearTimeout(cuddle);
    clearTimeout(cooling);
    observer?.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    clearTimeout(idle);
    stopReleases();
  },{once:true});
});
