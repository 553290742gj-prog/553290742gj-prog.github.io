// Hit boxes stay in camera space. Only the objects behind them move.
window.portfolio.mount(signal => {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const nav = document.querySelector(".nav");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = hero.querySelector(".studio");
  const loft = scene.classList.contains("loft");
  const stage = hero.querySelector(".stage");
  const toggle = hero.querySelector(".explode");
  const headline = hero.querySelector(".headline");
  const spots = scene.querySelector(".spots");
  const label = (cn,ja) => document.documentElement.lang.startsWith("ja") ? ja : cn;
  const info = document.createElement("span");
  info.className = "sr-only";
  info.setAttribute("role","status");
  scene.append(info);
  // Split input at the midpoint between the two keepsakes,
  // including when touch targets are wider than their artwork.
  for (const side of ["left","right"]) {
    const charm = document.createElement("button");
    charm.type = "button";
    charm.className = "prop-control charm-control";
    charm.dataset.object = "charm-"+side;
    charm.setAttribute("aria-label",side === "left" ?
      label("摇摇左边的挂坠","左のチャームを揺らす") : label("摇摇右边的挂坠","右のチャームを揺らす"));
    charm.style.cssText = loft ? "left:89.73%;top:83.25%;width:2.92%;height:7.8%" :
      "left:88.78%;top:82%;width:2.4%;height:6.5%";
    spots.append(charm);
  }
  const controls = [...spots.querySelectorAll("[data-object]")];
  const groups = [...scene.querySelectorAll(".scene")];
  const chairs = scene.querySelectorAll(".seat-frames");
  const clock = () => performance.now();
  const clamp = (n,low,high) => Math.max(low,Math.min(high,n));
  const root = document.documentElement;
  const currentRoom = () => root.dataset.theme === "dark" ? groups[1] : groups[0];
  // Use the same controls on rotation so state and keyboard order follow the layout.
  const quick = document.getElementById("ui-direct");
  if (loft && quick) {
    const narrow = matchMedia("(max-width:760px) and (orientation:portrait), (max-width:560px) and (min-height:510px)");
    const top = hero.querySelector(".hero-top"), actions = hero.querySelector(".hero-bottom");
    const work = actions.querySelector('a[href="#work"]'), labelRow = quick.parentElement;
    let compactActions;
    const placeActions = () => {
      if (compactActions === narrow.matches) return;
      compactActions = narrow.matches;
      const previous = document.activeElement;
      top.append(toggle);
      actions.append(quick);
      if(narrow.matches)labelRow.prepend(work);
      else actions.append(work);
      if ([toggle,quick,work].includes(previous)) previous.focus({preventScroll:true});
    };
    placeActions();
    narrow.addEventListener("change",placeActions,{signal});
    // WebKit may dispatch the change event after a frame with desktop styles.
    if (window.ResizeObserver) {
      const layout = new ResizeObserver(placeActions);
      layout.observe(hero);
      signal.addEventListener("abort",()=>layout.disconnect(),{once:true});
    }
  }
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
  const names = [label("跟随东京","東京に合わせる"),label("冬 · 飘雪","冬・雪"),label("春 · 樱花","春・桜"),label("夏 · 晴空与花火","夏・晴天"),label("秋 · 红叶","秋・紅葉")];
  ["auto",...seasons].forEach((id,i) => season.add(new Option(names[i],id)));
  try { season.value = sessionStorage.getItem("gj-preview-season") || "auto"; } catch {}
  if (!season.value) season.value = "auto";
  function setSeason() {
    const index = season.value === "auto" ? Math.floor((Number(month.format(new Date()))%12)/3) : seasons.indexOf(season.value);
    if (scene.dataset.season !== seasons[index]) scene.dataset.season = seasons[index];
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
  if (!loft) board.setAttribute("aria-label",label("打开工作室收藏册","スタジオのコレクションを開く"));
  board.setAttribute("aria-haspopup","dialog");
  board.title = board.getAttribute("aria-label");
  const pane = spots.querySelector('[data-object="window"]');
  const sound = document.getElementById("beat");
  const probe = spots.querySelector('[data-object="sensor"]');
  if (probe) probe.setAttribute("aria-description","按住试试压力变化，或按住空格键。回车键打开试玩。");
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
    const wall = loft ? currentRoom() : currentRoom().querySelector(".ideas");
    if (!wall?.getAnimations) return;
    const phase = (sound.currentTime%2)*1000;
    for (const a of wall.getAnimations({subtree:true})) {
      const record=loft&&a.animationName==="spin"&&a.effect?.target?.closest(".p-vinyl");
      if (record||["beat-glow","offbeat-glow","loft-nod","probe-eq"].includes(a.animationName)) {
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
    if(el===monitorLink){
      screenMenu.classList.toggle("under",roomTop+height*.35<63);
      return;
    }
    // Desk controls change the monitor directly above them, including on narrow screens.
    if (el !== touched && (!compact.matches || el.classList.contains("detail-pin"))) {
      // Keep the whole clickable label below the sticky navigation.
      const top = roomTop + el.offsetTop - el.offsetHeight/2;
      el.classList.toggle("caption-below",el.classList.contains("detail-pin") || top < el.firstElementChild.offsetHeight + 34);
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
  // The new print board uses the same history stack as the book and the reel.
  // All three originals stay out of the page's critical image requests.
  function wireBoard() {
    const paper = document.getElementById("pin-notes");
    const buttons = [...paper.querySelectorAll(".pin-pages button")];
    const pages = [...paper.querySelectorAll("figure")];
    const layers = window.portfolioDialog;
    board.id ||= "pin-board";
    board.setAttribute("aria-controls",paper.id);
    function show(index,save=true) {
      buttons.forEach((btn,i)=>btn.setAttribute("aria-pressed",String(index === i)));
      pages.forEach((el,i) => el.hidden = i !== index);
      const image = pages[index].querySelector("img");
      if (!image.getAttribute("src")) image.src = image.dataset.src;
      if (save && history.state?.portfolioLayer?.id === paper.id) {
        try { history.replaceState({...history.state, pinPrint:index},""); } catch {}
      }
    }
    buttons.forEach((btn,i)=>{
      btn.addEventListener("click",()=>show(i),{signal});
      btn.addEventListener("keydown",e=>{
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const next = (i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
        buttons[next].focus({preventScroll:true});
        show(next);
      },{signal});
    });
    paper.addEventListener("click",e=>{
      if (e.target === paper || e.target.closest(".sheet-x")) layers.close(paper);
      if (e.target.closest(".pin-stamps")) layers.close(paper,()=>{
        document.dispatchEvent(new CustomEvent("gj:album",{detail:board}));
      });
    },{signal});
    function openSharedBoard(){
      if (signal.aborted || location.hash !== "#sketches" || history.state?.portfolioLayer ||
          document.querySelector("dialog[open]")) return;
      history.replaceState(history.state,"",location.pathname + location.search);
      board.click();
    }
    addEventListener("hashchange",openSharedBoard,{signal});
    if (location.hash === "#sketches") requestAnimationFrame(openSharedBoard);
    return () => {
      if (history.state?.portfolioLayer?.id === "studio-book") {
        document.dispatchEvent(new CustomEvent("gj:album",{detail:board}));
        return;
      }
      if (paper.open) return;
      layers.open(paper,board,"#sketches");
      const saved = history.state?.pinPrint;
      show(buttons[saved] ? saved : 0);
      const layer = history.state?.portfolioLayer;
      paper.scrollTop = layer?.scrollTop || 0;
      const focus = layer?.focusId && document.getElementById(layer.focusId);
      if (focus && paper.contains(focus)) focus.focus({preventScroll:true});
    };
  }
  function wireBlind(){
    const grip = spots.querySelector(".blind-grip");
    let open = Number(grip.getAttribute("aria-valuenow")), drag;
    function move(value) {
      open = clamp(Math.round(value),0,100);
      scene.style.setProperty("--drop",(29.95 - open * .25).toFixed(2)+"%");
      scene.style.setProperty("--pull",(4.6 + open * .075).toFixed(2)+"%");
      scene.style.setProperty("--leak",(open/175).toFixed(3));
      grip.setAttribute("aria-valuenow",open);
      grip.setAttribute("aria-valuetext",open === 100 ? "已收起" : open === 0 ? "已放下" : "打开 " + open + "%");
      grip.title = open > 30 ? "上下拖动百叶窗，轻点放下" : "上下拖动百叶窗，轻点收起";
    }
    const toggle = ()=>move(open > 30 ? 0 : 100);
    grip.addEventListener("pointerdown",e=>{
      if (e.button || !e.isPrimary || separated) return;
      clearInteraction();
      const distance = Math.max(44,stage.offsetHeight * .23);
      drag = {id:e.pointerId, y:e.clientY, start:open, distance, changed:false};
      grip.setPointerCapture(e.pointerId);
      scene.classList.add("adjusting");
    },{signal});
    grip.addEventListener("pointermove",e=>{
      if (drag?.id !== e.pointerId) return;
      const delta = e.clientY - drag.y;
      if (!drag.changed && Math.abs(delta) < 3) return;
      drag.changed = true;
      move(drag.start - delta / drag.distance * 100);
    },{signal});
    function release(e){
      if (!drag || (e?.pointerId != null && e.pointerId !== drag.id)) return;
      const tap = e?.type === "pointerup" && !drag.changed;
      const id = drag.id;
      drag=null;
      if (grip.hasPointerCapture(id)) grip.releasePointerCapture(id);
      scene.classList.remove("adjusting");
      if (tap) toggle();
    }
    for (const type of ["pointerup","pointercancel","lostpointercapture"])
      grip.addEventListener(type,release,{signal});
    addEventListener("blur",release,{signal});
    grip.addEventListener("click",e=>{if (!e.detail) toggle()},{signal});
    grip.addEventListener("keydown",e=>{
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!e.repeat) toggle();
        return;
      }
      const next = {ArrowUp:open+5,ArrowRight:open+5,ArrowDown:open-5,ArrowLeft:open-5,
        Home:0,End:100,PageUp:open+20,PageDown:open-20}[e.key];
      if (next == null) return;
      e.preventDefault();
      move(next);
    },{signal});
    move(open);
    return release;
  }
  // A held press fills the indicator. A tap is still a normal link. This is a
  // timer-based sketch of the input, not a request for hardware permissions.
  function wireProbe(){
    const sensor = spots.querySelector('[data-object="sensor"]');
    let down = 0, hide = 0, tap = null;
    const stop = ()=>{
      clearTimeout(down);
      clearTimeout(hide);
      scene.classList.remove("sampling","pushing");
    };
    function start(){
      if (separated) return;
      stop();
      tap = clock();
      scene.classList.add("sampling");
      scene.classList.add("pushing");
      down = setTimeout(()=>{
        if (!scene.classList.contains("pushing")) return;
        info.textContent="压力示意已满，轻点打开 AR 闯关。";
      },650);
    }
    function release(){
      if (tap == null) return;
      tap = null;
      clearTimeout(down);
      scene.classList.remove("pushing");
      hide = setTimeout(stop,480);
    }
    let held = false;
    sensor.addEventListener("pointerdown",e=>{
      if (!e.isPrimary || e.button) return;
      held = false;
      start();
    },{signal});
    sensor.addEventListener("contextmenu",e=>{if(tap!=null)e.preventDefault()},{signal});
    sensor.addEventListener("pointerup",()=>{
      if (tap!=null && clock()-tap>450) held=true;
      release();
    },{signal});
    sensor.addEventListener("pointercancel",release,{signal});
    sensor.addEventListener("pointerleave",e=>{if(e.pointerType!=="touch")release()},{signal});
    sensor.addEventListener("click",e=>{
      if (!held || !e.detail) return;
      held=false;
      e.preventDefault();
      e.stopImmediatePropagation();
      activate(sensor,e.pointerType === "touch" || touchOnly.matches);
    },{capture:true,signal});
    sensor.addEventListener("keydown",e=>{
      if(e.code!=="Space")return;
      e.preventDefault();
      if(!e.repeat)start();
    },{signal});
    sensor.addEventListener("keyup",e=>{if(e.code==="Space")release()},{signal});
    sensor.addEventListener("blur",release,{signal});
    addEventListener("blur",release,{signal});
    signal.addEventListener("abort",stop,{once:true});
    return ()=>{held=false;tap=null;stop()};
  }
  const openBoard = loft ? wireBoard() : null;
  const settleBlind = loft ? wireBlind() : null;
  const resetProbe = loft ? wireProbe() : null;
  // Keep the display's project, artwork and destination together, including after Back.
  const monitorLink = loft && spots.querySelector("#room-monitor");
  const screenMenu = monitorLink ? wireMonitor() : null;
  function wireMonitor() {
    const views = [
      ["Style Draw","运营后台","ui.html#draw"],
      ["Speechplay","老师端","ui.html#track"],
      ["压力赛道","游戏反馈","ui.html#quest","ar/quest-home-small.webp?v=7c78713fa4"],
      ["Bread Cafe","点单练习","projects/bread-cafe.html","samples/cafe.webp"],
      ["Pato","城市寻宝","projects/ar-soul.html","ar/guide-home-small.webp?v=27a07e258f"]
    ];
    const saved = window.portfolio.progress("studio-display");
    let index = views[saved.saved] ? saved.saved : 0;
    const menu=document.createElement("div");
    menu.className="display-switch";menu.id="studio-projects";
    monitorLink.classList.add("night-pin");
    monitorLink.tabIndex=0;
    monitorLink.setAttribute("aria-controls",menu.id);
    monitorLink.setAttribute("aria-expanded","false");
    monitorLink.setAttribute("aria-keyshortcuts","ArrowLeft ArrowRight");
    menu.setAttribute("role","group");
    menu.setAttribute("aria-label","切换电脑里的项目");
    const direction=d=>`<button type="button" aria-label="${d<0?"上一个":"下一个"}项目" data-screen-turn="${d}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6"/></svg></button>`;
    menu.innerHTML=direction(-1)+`<a id="screen-visit" tabindex="0" data-origin="工作室" href="ui.html#draw"><b></b><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg></a>`+direction(1);
    monitorLink.after(menu);
    const anchor=menu.querySelector("a");
    const screens=[scene.querySelector(".day .screen-sign")];
    const initial=screens[0].firstElementChild.cloneNode(true);
    const night=document.createElement("div");
    night.className="screen-sign";
    groups[1].querySelector(".desk").append(night);
    screens.push(night);
    function chart(tile){
      const art=initial.cloneNode(true);
      tile.append(art);
      const sample=window.portfolio.workshopSnapshot().draw?.briefs?.X01;
      const values=sample?.weights||[60,30,20],total=sample?sample.amount:110;
      const group=art.querySelector('g[transform]');
      const bars=group.querySelectorAll('path');
      // Use the editable percentages in the small display as well. The chart
      // has 81 units before the limit and a short lane for the overflow.
      let x=0;
      values.forEach((v,i)=>{
        const n=v||0,w=Math.min(81-x,n*.81);
        bars[i].setAttribute("d","M0 "+i*15+"h"+n*.91+"v8H0Z");
        bars[i].classList.add("screen-bar");
        bars[i].style.setProperty("--wait",60*i+"ms");
        bars[3+i].setAttribute("d","M"+x+" 48h"+w+"v6h-"+w+"Z");x+=w;
      });
      bars[6].setAttribute("d","M81 48h"+Math.min(10,Math.max(0,((total||0)-100)*.81))+"v6H81Z");
      const value=art.querySelector('text[text-anchor="middle"]');
      value.textContent=total==null?"—":total+"%";
      value.setAttribute("font-size",value.textContent.length>5?"12":"17");
      if(total!=null&&total<=100){
        value.setAttribute("fill","#105643");
        art.querySelector('rect[x="108"]').setAttribute("fill","#d8ecda");
        art.querySelector('rect[x="118"]').setAttribute("fill","#237864");
      }
    }
    function paint(dir=0){
      const [name,action,href,file]=views[index];
      const nameplate=name+" · "+action;
      anchor.querySelector("b").textContent=name;
      monitorLink.firstElementChild.textContent=nameplate;
      for(const link of [monitorLink,anchor]){
        link.href=href;
        link.setAttribute("aria-label",nameplate+"，打开项目，左右方向键换屏");
      }
      const tile=document.createElement("div");
      tile.className="screen-slide";
      tile.dataset.demo=["odds","rail","road","order","camera"][index];
      if(index===0)chart(tile);
      else if(index===1)tile.innerHTML=`<svg viewBox="0 0 172 94" focusable="false">
        <rect width="172" height="94" fill="#e3f0e9"/><path fill="#0a5c51" d="M0 0h172v19H0z"/>
        <text fill="white" font-family="Arial,sans-serif" font-size="11" x="9" y="13.3" font-weight="bold">Speechplay</text>
        <g fill="none" stroke-linecap="round"><path d="M20 68H37C55 68 48 39 66 39H105C124 39 116 68 136 68H152" stroke="#c9864a" stroke-width="23"/>
          <path d="M20 66H37C55 66 48 37 66 37H105C124 37 116 66 136 66H152" stroke="#ffdfa6" stroke-width="22"/>
          <path d="M20 66H37C55 66 48 37 66 37H105C124 37 116 66 136 66H152" stroke="#ae753c" stroke-width="3"/>
          <path class="screen-track" pathLength="1" d="M20 66H37C55 66 48 37 66 37H105" stroke="#0c655c" stroke-width="3.6"/></g>
        <circle class="screen-ball" cx="105" cy="37" r="7" fill="#e87527" stroke="white" stroke-width="1.5"/>
        <path fill="#0c655c" d="M148 65V38H162L159 44 162 50H150V65Z"/></svg>`;
      else{
        const image=new Image();
        image.alt="";image.decoding="async";
        image.dataset.file=file;
        tile.append(image);
        const caption=document.createElement("strong");
        caption.textContent=name;tile.append(caption);
        const mark=document.createElement("i");
        mark.className="screen-cue";
        if(index===3)mark.innerHTML='<b></b><b></b><b></b>';
        tile.append(mark);
      }
      for(const screen of screens){
        const slide=tile.cloneNode(true),thumb=slide.querySelector("img");
        if(thumb){
          slide.classList.add("loading");
          thumb.onload=()=>slide.classList.remove("loading");
          thumb.onerror=()=>thumb.remove();
          thumb.src="assets/"+thumb.dataset.file;
        }
        screen.replaceChildren(slide);
        if(dir&&!reduced.matches)slide.animate?.([{transform:"translateX("+dir*12+"%)",opacity:.47},{transform:"none",opacity:1}],{duration:210,easing:"ease-out"});
      }
      if(dir){saved.save(index); info.textContent="电脑屏幕，"+nameplate+"，第 "+(index+1)+" 个，共 "+views.length+" 个项目。"}
    }
    paint();
    document.addEventListener("gj:draw-change",()=>{if(index===0)paint()},{signal});
    function turn(d){
      index=(index+d+views.length)%views.length;
      paint(d);
    }
    const listen=(el,type,fn,capture=false)=>el.addEventListener(type,fn,{signal,capture});
    for(const btn of menu.querySelectorAll("button"))listen(btn,"click",()=>turn(+btn.dataset.screenTurn));
    for(const area of [monitorLink,menu])listen(area,"keydown",e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
        e.preventDefault();activate(monitorLink);turn(e.key==="ArrowLeft"?-1:1);
      }
      if(e.key==="Escape"){e.preventDefault();monitorLink.focus({preventScroll:true})}
    });
    listen(menu,"pointerenter",e=>{
      if(e.pointerType==="touch")return;
      cancelHover();pointer=monitorLink;activate(monitorLink);
    });
    listen(menu,"pointerleave",e=>{
      if(e.pointerType==="touch"||touched)return;
      cancelHover();
      if(monitorLink.contains(e.relatedTarget)){pointer=monitorLink;return}
      pointer=null;
      hoverTimer=setTimeout(()=>{if(!pointer&&!touched&&!menu.querySelector(":focus-visible"))activate(null)},140);
    });
    listen(menu,"focusin",()=>{cancelHover();activate(monitorLink,touched===monitorLink)});
    listen(menu,"focusout",e=>{
      if(!menu.contains(e.relatedTarget)&&e.relatedTarget!==monitorLink&&!touched&&!pointer)activate(null);
    });
    let start=null,ignoreClick=false;
    listen(monitorLink,"pointerdown",e=>{
      if(!e.isPrimary||e.button!==0)return;
      start={x:e.clientX,y:e.clientY,id:e.pointerId};ignoreClick=false;
      if(e.pointerType!=="mouse")monitorLink.setPointerCapture?.(e.pointerId);
    });
    listen(monitorLink,"pointercancel",()=>start=null);
    listen(monitorLink,"pointerup",e=>{
      if(start?.id!==e.pointerId)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      start=null;
      if(Math.abs(dx)<18||Math.abs(dx)<1.35*Math.abs(dy))return;
      activate(monitorLink,e.pointerType!=="mouse");turn(dx<0?1:-1);ignoreClick=true;
    });
    listen(monitorLink,"click",e=>{
      if(!ignoreClick||!e.detail)return;
      ignoreClick=false;finger=null;e.preventDefault();e.stopImmediatePropagation();
    },true);
    return menu;
  }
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
    if (screenMenu) {
      scene.toggleAttribute("data-picking",el===monitorLink);
      monitorLink.setAttribute("aria-expanded",String(el===monitorLink));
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
      if (scene.dataset.active === "seat") {
        if (loft) prepareTurn(currentRoom());
        turnUntil = clock() + 360;
      }
      if (["cat","pad","plant","board","lantern","poster"].includes(scene.dataset.active)) {
        nudge(scene.dataset.active);
      }
    } else {
      delete scene.dataset.active;
    }
    request();
  }
  function clearInteraction() {
    cancelHover();
    aimX = aimY = 0;
    motion = null;
    highlight(null);
    pointer = null;
    activate(null);
    request();
  }
  // On iOS a real finger can produce a synthetic mouse click after touchend.
  // Keep the press source on this object only. Enter and actual mouse clicks
  // still follow the link immediately, including on hybrid hardware.
  // Crossing a group of miniatures shouldn't open every label on the way.
  let finger = null, hoverTimer;
  const cancelHover = () => clearTimeout(hoverTimer);
  signal.addEventListener("abort",cancelHover,{once:true});
  spots.addEventListener("pointerdown",e=>{
    cancelHover();
    finger = e.pointerType === "touch" ? e.target.closest("[data-object]") : null;
  },{signal,passive:true,capture:true});
  spots.addEventListener("pointercancel",()=>{finger=null},{signal,passive:true});
  [...controls,...previews.keys()].forEach(el => {
    el.addEventListener("pointerenter", e => {
      if (e.pointerType === "touch" || (compact.matches && previews.has(el))) return;
      cancelHover();
      pointer = el;
      if (loft && el.matches(".pin") && !reduced.matches) {
        hoverTimer = setTimeout(() => {
          if (pointer === el && !separated && !signal.aborted) activate(el);
        },active ? 50 : 85);
      } else activate(el);
    },{signal});
    el.addEventListener("pointerleave", e => {
      if (e.pointerType === "touch") return;
      cancelHover();
      // The monitor and its floating controls share one hover area, even without motion.
      const display = el === monitorLink;
      if (display && screenMenu.contains(e.relatedTarget)) {pointer = el;return}
      pointer = null;
      if (active && !touched && !active.matches(":focus-visible")) {
        if (display || (loft && el.matches(".pin") && !reduced.matches)) {
          hoverTimer = setTimeout(() => {if (!pointer && !touched) activate(null)},display ? 140 : 65);
        } else activate(null);
      }
    },{signal});
    el.addEventListener("focus", () => {
      if (el.matches(":focus-visible") && !(compact.matches && previews.has(el))) {
        cancelHover();activate(el);
      }
    },{signal});
    el.addEventListener("blur", e => {
      if (active === el && !touched && !(el===monitorLink&&screenMenu.contains(e.relatedTarget))) activate(pointer);
    },{signal});
    if (previews.has(el)) return;
    el.addEventListener("click", e => {
      const tap = e.pointerType === "touch" || (e.detail && finger === el) ||
          (e.detail && !e.pointerType && touchOnly.matches);
      finger = null;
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
      if (el === board) {
        if (openBoard) openBoard();
        else document.dispatchEvent(new CustomEvent("gj:album",{detail:el}));
      }
      if (!reduced.matches && el.dataset.object === "window") {
        scene.getAnimations({subtree:true}).forEach(a => {
          if (a.animationName?.startsWith("window-")) a.currentTime = 0;
        });
      }
    },{signal});
  });
  document.addEventListener("pointerdown", e => {
    if (touched && !touched.contains(e.target)&&!screenMenu?.contains(e.target)) clearInteraction();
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

  // Frame zero is already in the main sheet. Fetch the other poses on intent.
  // A slow or failed request must not hold back the rest of the studio.
  async function prepareTurn(group) {
    if (reduced.matches || !group.classList.contains("ready") ||
        group.classList.contains("turn-ready") || group.dataset.turnLoading ||
        clock() < Number(group.dataset.turnRetry || 0)) return;
    const img = group.querySelector(".seat-frames");
    group.dataset.turnLoading = "1";
    try {
      img.fetchPriority = "high";
      if (group.dataset.turnRetry) img.removeAttribute("srcset");
      else img.srcset = img.dataset.srcset;
      img.src = group.dataset.turnRetry ? window.portfolio.retryAsset(img.dataset.src,Date.now()) : img.dataset.src;
      await img.decode();
      if (signal.aborted) return;
      delete group.dataset.turnRetry;
      group.classList.add("turn-ready");
      request();
    } catch {
      group.dataset.turnRetry = clock()+1200;
    } finally {
      delete group.dataset.turnLoading;
    }
  }
  // A damped turn moves the seat through 25 real camera poses, reversing from its
  // current angle when the pointer changes direction. No background animation loop.
  function swivel(dt, now) {
    const target = reduced.matches || separated || (loft && !currentRoom().classList.contains("turn-ready")) ? 0 :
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
      settleBlind?.();
      resetProbe?.();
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
      if (!mobile && !motion.target.closest(".pin span,.display-switch")) approachObject(x*100,y*100);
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

  // Each keepsake pivots from the ring. The second charm follows the first.
  function swingCharms(name) {
    const cart = currentRoom().querySelector(".p-cart");
    if (reduced.matches || separated || !cart.closest(".ready")) return;
    if (loft) {
      for (const side of ["left","right"]) {
        const slice = currentRoom().querySelector(".p-charm-"+side+" .slice");
        const hit = name === "charm-"+side;
        const amplitude = (hit ? 14 : 6) * (name === "charm-left" ? 1 : -1);
        const start = getComputedStyle(slice).transform;
        slice.getAnimations().forEach(a=>a.cancel());
        // Leave enough time for the first arc, then damp about the fixed ring.
        const offsets = [0,.225,.456,.64,.8,.918,1];
        const frames = [start,...[1,-.37,.19,-.09,.038,0].map(angle=>"rotate("+(angle * amplitude)+"deg)")];
        slice.animate(frames.map((transform,i)=>({transform,offset:offsets[i],easing:"cubic-bezier(.36,0,.64,1)"})),
          {duration:hit ? 1050 : 900,delay:hit ? 0 : 95,fill:"backwards"});
      }
      return;
    }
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
  function installScreen(group) {
    // A non-uniform field on two depth planes. Each plane repeats at exactly
    // one pane height, so no sprite jumps at the end of a fall cycle.
    group.querySelectorAll(".weather-pane i").forEach((layer,level)=>{
      let dots = "";
      for(let i=0;i<(level ? 37 : 21);i++) {
        const x = (47*i*i + 157*i + level*83 + 22) % 677;
        const y = (109*i + 41*i*i + level*97 + 17) % 315 + 3;
        const r = (level ? .74 : 1.5) + ((i*7)%13)/12;
        dots += '<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(1)+'" opacity="'+(.45+((i*5)%7)/12).toFixed(2)+'"/>';
      }
      layer.insertAdjacentHTML("beforeend",'<svg class="powder" viewBox="0 0 680 644" preserveAspectRatio="none">'+dots+'<g transform="translate(0 322)">'+dots+'</g></svg>');
    });
    const lights = group.querySelector(".tower-lights");
    lights.setAttribute("viewBox","0 0 1774 887");
    const tip = group.classList.contains("night") ? 104 : 130;
    lights.firstElementChild.setAttribute("d","M522 "+tip+"V247M515 186H529M502 251H543M509 266Q504 319 467 367M535 266Q544 325 578 369M500 294H545M484 338H558M489 327Q521 298 558 327");
    if (tip !== 130) group.querySelector(".tower-glint").setAttribute("transform","translate(0 -26)");
    const monitor = group.querySelector(".editor");
    if (!group.classList.contains("night")) return;
    // The tiny cat belongs to the night screen and follows the site's own loop.
    const bars = [7,12,9,16,10,21,15,6,9,17,8,12,9,6];
    const levels = (values,x)=>values.map((v,i)=>'<rect x="'+(x + i * 4)+
      '" y="'+(63-v)+'" width="2" height="'+v+'" style="--i:'+i+'"/>').join("");
    monitor.insertAdjacentHTML("beforebegin",`
      <div class="monitor-art">
        <svg viewBox="0 0 160 94" shape-rendering="crispEdges" fill="#ff8943">
          <g class="eq" opacity=".87">${levels(bars,3)}${levels([...bars].reverse(),103)}</g>
          <g class="loft-kitty" transform="translate(0 0)">
            <path d="M62 58V40H65V28H69V31H73V35H87V31H91V28H95V40H98V58H94V62H66V58Z"/>
            <path fill="#bd4619" d="M66 32H69V36H66ZM91 32H94V36H91ZM74 35H77V41H74ZM79 35H82V43H79ZM84 35H87V41H84ZM62 50H68V53H62ZM92 50H98V53H92Z"/>
            <path fill="#ffdfaa" d="M71 52H75V50H85V52H89V59H85V62H75V59H71Z"/>
            <path fill="#3a1f1b" d="M69 48H72V45H75V48H78V50H75V48H72V50H69ZM82 48H85V45H88V48H91V50H88V48H85V50H82ZM78 52H82V55H78Z"/>
          </g>
          <path fill="#fff0be" opacity=".65" d="M60 67H100V68H60Z"/>
        </svg>
      </div>`);
  }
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
    if (loft) group.querySelector(".sky").prepend(group.querySelector(".window-view"));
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
    if (loft) installScreen(group);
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
  // The poster has links and a working pinboard. Avoid offering invisible
  // animations as keyboard controls until the visitor opts into the layers.
  const movingOnly = loft ? [...spots.querySelectorAll(".blind-grip,button.prop-control")].filter(el=>el!==board) : [];
  function staticRoom(isStatic) {
    for (const el of movingOnly) el.hidden = isStatic;
  }
  function offer(group,retry=false) {
    if (group !== currentRoom() || group.classList.contains("ready")) return;
    staticRoom(true);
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
  // Do not expose an undecoded plane. If a response is late, only the
  // visitor's current selection may become visible. Matching CSS uses a
  // single fade over an opaque lower scene, including on rapid reversals.
  let lastSwap = -Infinity;
  function present(group) {
    if (!loft || signal.aborted || group !== currentRoom()) return;
    const poster = group.querySelector(".scene-poster");
    if (group.classList.contains("ready") || (poster.complete && poster.naturalWidth)) {
      const view = group === groups[1] ? "night" : "day";
      if (scene.dataset.view === view) return;
      // A reversed transition can leave WebKit painting a completed layer for
      // another frame. Cut to the requested scene if the first fade is in flight.
      const now = clock();
      scene.toggleAttribute("data-immediate", now - lastSwap < 430);
      lastSwap = now;
      scene.dataset.view = view;
    }
  }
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
    // The switchable monitor thumbnails are independent of the room atlases.
    // A missing or replaced thumbnail must not cancel Work ⇄ Play.
    const imgs = [...group.querySelectorAll(".layer img,img.layer")].filter(img=>!loft || !img.matches(".seat-frames,.screen-slide img"));
    for (const img of imgs) {
      if (!img.dataset.src || img.hasAttribute("src")) continue;
      img.fetchPriority = "low";
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
    }
    // Each sprite has its own <img> element. Sharing one URL does not imply
    // that every element has finished decoding on Safari.
    const sources = loft ? imgs : new Map(imgs.map(img => [img.src,img]));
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
    present(group);
    if (currentRoom() === group) {
      staticRoom(false);
      if (loft && scene.dataset.active === "seat") prepareTurn(group);
      toggle.hidden = false;
      delete toggle.dataset.load;
      toggle.disabled = false;
      toggle.removeAttribute("aria-busy");
      setManual(false);
      beat();
    }
  }
  function syncMode() {
    settleBlind?.();
    resetProbe?.();
    clearInteraction();
    highlight(null);
    stopReleases();
    wake();
    beat();
    if (root.dataset.theme !== "dark" || !scene.classList.contains("late-session")) lateSession(false);
    const room = currentRoom();
    present(room);
    toggle.hidden = !room.classList.contains("ready");
    staticRoom(toggle.hidden && window.portfolio.lite());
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
    group.addEventListener("load", e => {
      if (e.target.matches?.(".scene-poster")) present(group);
      if (group === currentRoom() && !loading.has(group) && !group.classList.contains("ready") &&
          [...group.querySelectorAll("img:not(.screen-slide img)")].every(img => img.complete && img.naturalWidth)) assemble(group);
    },{signal,capture:true});
  });
  // Keep the first frame on screen if the stored Play preference needs assets.
  if (loft) {
    scene.dataset.view = "day";
    const observer = new MutationObserver(() => {
      if (!signal.aborted && scene.dataset.view !== (currentRoom() === groups[1] ? "night" : "day")) syncMode();
    });
    observer.observe(root,{attributes:true,attributeFilter:["data-theme"]});
    signal.addEventListener("abort",() => observer.disconnect(),{once:true});
  }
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
    // Each charm button starts at the split, rather than its visual centre.
    x:parseFloat(style.left)+(dataset.object==="charm-left"?-1:dataset.object==="charm-right"?1:0)*parseFloat(style.width)/2,
    y:parseFloat(style.top), shift:dataset.object === "toast" ? toastShift : 0,
    w:parseFloat(style.width)/2, h:parseFloat(style.height)/2,
    selector:({lamp:".reading-light",window:".sky-fx",monitor:".desk",track:".track-run",sensor:".probe-lamp"})[dataset.object] || ".p-"+dataset.object+" .slice"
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
    if (loft && nearest?.selector === ".p-seat .slice") prepareTurn(currentRoom());
  }
  stage.addEventListener("pointermove",event => {
    if (reduced.matches || separated || scene.classList.contains("adjusting") || event.pointerType !== "mouse") return;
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

// Outside the studio, in the 1774 × 887 camera coordinate system. A pane
// is drawn once per change. The existing CSS weather runs in front of it.
window.portfolio.mount(signal => {
  const studio = document.querySelector(".studio.loft");
  if (!studio) return;
  const prints = studio.querySelectorAll(".window-view");
  const arc = Math.PI*2;
  function paint(canvas, season, night) {
    if (canvas.dataset.print === season) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Devices with a small viewport only need a camera-sized backing surface.
    const scale = innerWidth < 700 ? 1 : 1.5;
    canvas.width = 744*scale;
    canvas.height = 340*scale;
    ctx.setTransform(scale,0,0,scale,-184*scale,-52*scale);
    const rect = (x,y,w,h,color) => {
      ctx.fillStyle=color;
      ctx.fillRect(x,y,w,h);
    };
    const oval = (x,y,rx,ry,color,r=0) => {
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,r,0,arc);
      ctx.fill();
    };
    const line = (points,color,weight) => {
      ctx.lineCap="round";
      ctx.lineJoin="round";
      ctx.lineWidth=weight;
      ctx.strokeStyle=color;
      ctx.stroke(new Path2D(points));
    };
    const glow = (x,y,r,color) => {
      const g = ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);
      g.addColorStop(1,color.slice(0,7)+"00");
      rect(x-r,y-r,r*2,r*2,g);
    };
    // Deterministic silhouettes line up in both modes, including after Back.
    let seed = 811;
    const rand = () => (seed = seed*16807%2147483647)/2147483647;
    const pick = a => a[Math.floor(rand()*a.length)];
    ctx.save();
    const panes = new Path2D("M193 58L419 65V364L241 358V145L193 144Z M443 66L671 74V373L443 366Z M695 75L920 84V383L877 381 883 360 907 340 902 328 914 320 897 304 911 289 891 272 887 253 844 250 839 277 815 274 809 301 818 311 804 325 815 342 842 361 838 380 695 376Z");
    ctx.clip(panes);
    const palettes={
      spring:night?["#643e9880","#ee83a530","#ce617738"]:["#debbdc80","#ffe2dbb8","#edbdc828"],
      summer:night?["#03194b78","#00548018","#10255212"]:["#048deaff","#29baff55","#7ce0ea20"],
      autumn:night?["#3520576e","#96365e47","#ff803429"]:["#ed8a3f9c","#ffc370ac","#ed835d42"],
      winter:night?["#364f968f","#6fa1d332","#92b7e734"]:["#93b7e083","#daf4ff3b","#e6f7ff4f"]
    };
    const sky = ctx.createLinearGradient(0,52,0,377);
    const colors = palettes[season];
    [0,.62,1].forEach((p,i)=>sky.addColorStop(p,colors[i]));
    rect(184,52,744,340,sky);
    if (night) {
      for(let n=0;n<72;n++){
        const x=198+rand()*720, y=80+rand()*205, s=.37+rand()*1;
        oval(x,y,s,s,"#ecf1ffab");
      }
      glow(522,253,78,"#ff730f35");
    }
    function leaf(x,y,size,color,angle) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.scale(size,size);
      ctx.fillStyle=color;
      ctx.fill(new Path2D("M0 0Q-7 -1 -11 -7L-6 -6 -10 -13 -4 -10 -5 -16 -2 -14 0 -25 3 -13 7 -18 6 -10 13 -14 8 -7 12 -6Q7 -1 0 0"));
      ctx.restore();
    }
    function blossom(x,y,r,color) {
      const a=rand()*arc;
      for(let i=0;i<5;i++){
        const p=a+arc*i/5;
        oval(x+Math.cos(p)*r*.52,y+Math.sin(p)*r*.52,r*.58,r*.405,color,p);
      }
      oval(x,y,r*.22,r*.22,"#f9bb72");
    }
    function tree(flora) {
      const spring=flora==="sakura";
      const bark=night?"#281d38":"#724433";
      const petals = spring?(night?["#ab5885","#d580a6","#ffc7cd","#f2a9bd","#fbe2d7"]:["#d77c87","#ed98a6","#fdbac8","#fff0ed","#ffe1e1"]):
        (night?["#a62927","#e33c21","#f68220","#ffb049","#d74519"]:["#d3491e","#ef6821","#ff9724","#ffc144","#e75020"]);
      const bloom=(x,y,s)=>{
        for(let i=0;i<39;i++) {
          const a=rand()*arc,d=Math.sqrt(rand());
          const px=x+Math.cos(a)*s*d, py=y+Math.sin(a)*s*d*.69;
          const luminance=Math.min(1,Math.max(0, (y-py)/s+.35+rand()*.32));
          const color=petals[Math.floor(luminance*3.99)];
          if(spring)blossom(px,py,3+7*rand(),color);
          else leaf(px,py,.34+rand()*.56,color,a*.52-.65);
        }
      };
      // Two trees on different sides of the street. Gaps above the buildings
      // keep the observatory and the blinds cord easy to read on a phone.
      line("M193 320Q243 255 283 235T373 179M259 246Q285 194 266 135",bark,10);
      line("M238 260Q315 256 378 209M286 228 328 193 331 153M268 182 313 138M320 245 373 252 398 242",bark,4);
      line("M932 150Q870 159 846 187T730 229M840 188 793 167 721 176",bark,7);
      line("M894 163 870 208 834 227M862 168 842 134M809 212 772 190M801 207 756 249",bark,3);
      for(const a of [[253,205,46],[293,163,48],[322,180,38],[361,185,35],[380,167,38],[323,222,29],[364,232,23],[388,243,17],[247,248,32],[750,169,36],[798,165,37],[896,149,50],[848,177,45],[797,209,28],[754,219,23],[860,213,20],[828,227,19]]){
        bloom(...a);
      }
      for(let i=0;i<23;i++) {
        const x=rand()*680+218,y=rand()*148+196;
        if(x>476&&x<577)continue;
        if(spring)oval(x,y,1.7,4,pick(petals),rand()*arc);
        else leaf(x,y,.23+rand()*.25,pick(petals),rand()*arc);
      }
    }
    if(season==="spring"||season==="autumn") {
      if(night){
        const moon=season==="spring"?17:28;
        glow(631,215,80,season==="spring"?"#ffb2cb72":"#ffad6577");
        oval(631,215,moon,moon,season==="spring"?"#ffebed":"#ffcd79");
      } else glow(754,259,124,season==="spring"?"#ffefdcad":"#ff822277");
      tree(season==="spring"?"sakura":"maple");
    } else if(season==="summer") {
      if(night) {
        function fireworks(cx,cy,r,main,accent) {
          glow(cx,cy,r*1.5,main+"4b");
          for(let n=0;n<33;n++){
            const a=arc*n/33, dx=Math.cos(a),dy=Math.sin(a);
            const c=pick([main,main,accent,"#fffcc9"]);
            const l=r*(.78+rand()*.23);
            for(let k=3;k<10;k++){
              const t=k/10,x=cx+dx*l*t,y=cy+dy*l*t+11*t*t;
              ctx.globalAlpha=t*.93;
              oval(x,y,.5+t,.5+t,c);
            }
            ctx.globalAlpha=1;
            oval(cx+dx*l,cy+dy*l+11,1.7,1.7,c);
          }
        }
        fireworks(326,205,69,"#ff9e4d","#dc5679");
        fireworks(766,217,58,"#75edfd","#ebeb52");
        fireworks(626,174,39,"#ff8f9a","#e6acec");
      } else {
        function cloud(x,y,s) {
          const cl=ctx.createLinearGradient(0,y-s*.74,0,y+s*.15);
          cl.addColorStop(0,"#fffef9");cl.addColorStop(.72,"#edf9ffec");cl.addColorStop(1,"#d1effcd9");
          for(let i=0;i<80;i++) {
            const dx=rand()*2-1;
            const h=1-dx*dx;
            const r=(.033+rand()*.16)*s;
            oval(x+dx*s,y-h*s*rand()*.5,r*1.5,r,cl);
          }
          oval(x,y,s*1.21,s*.13,cl);
        }
        cloud(285,221,99);cloud(395,232,42);cloud(614,207,44);cloud(879,225,84);
        glow(754,257,86,"#fffaa1b0");
        // A pair of swifts over the rooftops.
        line("M351 263q10 -6 19 1 6 -11 14 -12M577 246q7 -5 13 2 5 -6 12 -7","#245073",2.8);
      }
    } else {
      // Snow on the roofline and the layered eaves of fir trees outside.
      for(const [x,y,w] of [[242,257,22],[292,281,33],[350,284,29],[573,302,26],[647,287,22],[697,287,29],[760,310,30]]){
        line("M"+x+" "+y+"h"+w,night?"#b8d2f0":"#fbffff",4);
      }
      const fir=(x,y,s)=>{
        ctx.save();ctx.translate(x,y);ctx.scale(s,s);
        for(let i=0;i<7;i++) {
          const w=53-6*i,top=-18*i;
          ctx.fillStyle=night?"#23385b":"#567775";
          ctx.fill(new Path2D("M0 "+(top-55)+"l"+w+" 53q-"+w+" 11 -"+(w*2)+" 0Z"));
          for(let z=0;z<20;z++){
            const dx=rand()*2-1;
            const dy=Math.abs(dx)*19;
            oval(dx*w*.92,top-25+dy,w*.21,4+rand()*3,night?"#b1cbee":"#f5ffff",dx*.5);
          }
        }
        ctx.restore();
      };
      fir(272,375,1.12);fir(375,383,.76);fir(715,386,.63);fir(939,385,1.31);
      if(night) {
        glow(737,216,72,"#b3daffa3");oval(737,216,21,21,"#f2f6ff");
      } else glow(752,256,93,"#fff6d384");
      for(let i=0;i<62;i++) {
        const x=218+rand()*691,y=151+rand()*213,r=rand()*1.75+.8;
        oval(x,y,r,r,"#fffefaed");
      }
    }
    ctx.restore();
    if(canvas.dataset.print && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
      canvas.getAnimations().forEach(a=>a.cancel());
      canvas.animate([{opacity:.52},{opacity:1}],{duration:420,easing:"ease-out"});
    }
    canvas.dataset.print=season;
  }

  function sync() {
    const season=studio.dataset.season;
    if (!season || !studio.dataset.view || studio.classList.contains("offstage")) return;
    for(const canvas of prints) {
      const night=!!canvas.closest(".night");
      if ((studio.dataset.view==="night")===night) paint(canvas,season,night);
    }
  }
  sync();
  const changes = new MutationObserver(sync);
  changes.observe(studio,{attributes:true,attributeFilter:["data-season","data-view","class"]});
  signal.addEventListener("abort",()=>changes.disconnect(),{once:true});
});
