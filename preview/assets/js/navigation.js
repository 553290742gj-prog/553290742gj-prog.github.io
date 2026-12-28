// Navigation for a static site. Keep sharable URLs independent of the visitor's route.
(() => {
  const html = document.documentElement;
  const root = new URL("../../",document.currentScript.src);
  const initializers = [];
  let page = new AbortController();
  let current = location.href.split("#")[0];
  let pending, source;
  // A manual choice overrides the browser hint. Keep all explicit actions,
  // including high-res boards and videos, available in either mode.
  const connection = navigator.connection;
  let chosen = null;
  try { chosen = localStorage.getItem("gj-preview-lite"); } catch {}
  const lite = () => chosen === null
    ? !!(connection?.saveData || /^(?:slow-)?2g$/.test(connection?.effectiveType) ||
          (connection?.effectiveType==="3g" && connection.rtt>=300) ||
          (connection?.downlink>0 && connection.downlink<=2 && connection.rtt>=150))
    : chosen === "1";
  function announceMode() {
    html.classList.toggle("light-data", lite());
    document.dispatchEvent(new Event("gj:data"));
  }
  function setLite(on) {
    chosen = on ? "1" : "0";
    try { localStorage.setItem("gj-preview-lite",chosen); } catch {}
    announceMode();
  }
  connection?.addEventListener?.("change",()=>{ if (chosen === null) announceMode(); });
  addEventListener("storage",e=>{
    if (e.key === "gj-preview-lite") { chosen=e.newValue; announceMode(); }
  });
  announceMode();
  window.portfolio = {
    lite, setLite,
    // WebKit can reuse a failed image response. Give only explicit retries a
    // fresh URL and allow sprites from a single atlas to share one request.
    retryAsset(src, stamp = Date.now()) {
      const url = new URL(src,document.baseURI);
      url.searchParams.set("retry",stamp);
      return url.href;
    },
    mount(setup) {
      initializers.push(setup);
      // A newly requested script registers first, then mounts on the incoming DOM.
      if (!document.currentScript?.hasAttribute("data-preparing")) setup(page.signal);
    },
    // UI samples in the index and workshop share one directional gesture.
    // Ignore browser edge swipes, selected text, controls and in-product drag areas.
    swipeTabs(surface, exclude, change, signal) {
      let start;
      const on = (type, fn) => surface.addEventListener(type, fn, {signal, passive:true});
      on("pointerdown", e => {
        start = null;
        if (!e.isPrimary || e.pointerType !== "touch" || e.clientX < 28 || e.clientX > innerWidth - 28 ||
            e.target.closest("button, a, label, select, input, textarea, [contenteditable=true], " + exclude)) return;
        start = {x:e.clientX, y:e.clientY, id:e.pointerId};
      });
      on("pointercancel", () => { start = null; });
      on("pointerup", e => {
        const a = start;
        start = null;
        if (!a || e.pointerId !== a.id) return;
        const dx = e.clientX - a.x, dy = e.clientY - a.y;
        if (Math.abs(dx) < 54 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed && surface.contains(selection.anchorNode)) return;
        change(dx < 0 ? 1 : -1);
      });
    },
    go, remember, progress, languageState, takeTrial, drawSession,
    // Reuse the same URL cache (including in-flight requests) as the full page.
    prepareRace() {
      const bundle = byId("ui-race-files");
      return prepareView(bundle.content,root,"home",document.querySelector('head link[rel=stylesheet][data-section], head link[href*="assets/css/extras.css"]'));
    },
    // The home preview reads the last completed transaction, not an old history entry.
    workshopSnapshot: () => demos["ui.html#ui-showcase"] || {}
  };
  // Keep the shell's styles, icons and player independent of the active directory.
  for (const link of document.head.querySelectorAll("link[href]")) link.href = link.href;
  // During Back/Forward the old DOM can remain visible after the URL changes.
  // Resolve responsive images against the page they belong to, including the
  // room layers that are decoded only when the mode changes.
  function resolveImages(scope, base) {
    for (const node of scope.querySelectorAll("img, picture source")) {
      for (const attr of ["srcset", "data-srcset", "src", "data-src", "data-poster"]) {
        const value = node.getAttribute(attr);
        if (!value || !/^(?:\.\.\/)*assets\//.test(value)) continue;
        node.setAttribute(attr, value.replace(/(^|,\s*)((?:\.\.\/)*assets\/[^,\s]+)/g,
          (_, separator, file) => separator + new URL(file, base).href));
      }
    }
  }
  resolveImages(document, location.href);
  const byId = id => document.getElementById(id);
  const isPlain = e => e.button === 0 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
  const path = url => url.split("#")[0];
  const pagePath = href => new URL(href,root).pathname.replace(/\/index\.html$/, "/");
  const entry = () => window.navigation?.currentEntry;
  const prefersStill = matchMedia("(prefers-reduced-motion: reduce)");
  // Keep native anchor easing for clicks, never animate reload or history restoration.
  addEventListener("pageshow", () => requestAnimationFrame(() => html.classList.add("smooth")));
  addEventListener("pagehide", () => {
    cancelVisit();
    html.classList.remove("smooth");
  });
  // Match just the chosen, visible cover on either side of a transition.
  function shareCover(otherPage) {
    if (document.querySelector("dialog[open]")) return;
    const card = [...document.querySelectorAll(".card")].find(a => pagePath(a.href) === pagePath(otherPage));
    // A shared cover is meaningful only on a card ↔ detail transition.
    if (!card && !/\/(?:index\.html|ai\.html)?$/.test(new URL(otherPage).pathname)) return;
    const cover = card?.querySelector(".thumb") ||
      document.querySelector(".p-cover, #frame-0:not([hidden]) .ai-media");
    if (!cover) return;
    const box = cover.getBoundingClientRect();
    if (!box.width || box.bottom <= document.querySelector(".nav").offsetHeight || box.top >= innerHeight) return;
    // Retain the original crop while the card is captured. Reframing it to
    // 100% here used to move the clerk and the hand before the click settled.
    const story=cover.matches(".prototype-cover,.ar-cover");
    const slip=card?.querySelector(".cafe-slip")||cover.closest(".counter")?.querySelector(".order-note");
    const visible=slip?.getBoundingClientRect();
    const paper=visible?.height>0&&visible.bottom>document.querySelector(".nav").offsetHeight&&visible.top<innerHeight-18;
    const className=story?"sharing-print":"sharing";
    cover.style.viewTransitionName = "artwork";
    cover.classList.add(className);
    if(paper)slip.style.viewTransitionName="order-slip";
    return {
      image: cover.querySelector("img"),
      release() {
        cover.style.removeProperty("view-transition-name");
        if(paper)slip.style.removeProperty("view-transition-name");
        cover.classList.remove(className);
      }
    };
  }
  // Fetch the one selected cover in parallel with its page's stylesheet.
  // Fragment visits go directly to the demo, and need no extra image.
  function warmCover(content,url) {
    if (lite()) return;
    // The UI workshop has no single cover. Warm only the selected artwork.
    if (url.pathname===root.pathname+"ui.html") {
      const photo=url.hash==="#track" ? "" : url.hash==="#quest" ? "forest-ui" : "sd-cover";
      if (photo) {
        const img=new Image();
        img.decoding="async";
        img.src=new URL("assets/samples/"+photo+".webp",root).href;
      }
      return;
    }
    if (url.hash) return;
    const dest = content.querySelector(".p-cover img");
    if (!dest || !dest.getAttribute("src") || dest.closest("picture")) return;
    const image = new Image();
    image.decoding = "async";
    image.fetchPriority = "high";
    if (dest.sizes) image.sizes = dest.sizes;
    if (dest.srcset) image.srcset = dest.srcset;
    image.src = dest.src;
  }
  function patch(data, href = location.href) {
    try { history.replaceState({...history.state, ...data}, "", href); } catch {}
  }

  // One visit, one checkpoint per demo. A reload gets a small snapshot from
  // history.state, while Back / Forward use the most recent in-memory progress
  // (including resets). Direct visits and shared URLs always start clean.
  const demos = {...history.state?.portfolioDemos};
  const snapshot = () => Object.keys(demos).length ? {portfolioDemos:demos} : {};
  let initialized = false;
  document.addEventListener("DOMContentLoaded", () => { initialized = true; }, {once:true});
  // A one-use entry is separate from each screen's editable, persistent checkpoint.
  // Returning via Back, a reload, or switching tabs must not reapply the original sample.
  function takeTrial() {
    const trial = history.state?.portfolioTrial;
    if (trial) patch({portfolioTrial:null});
    return trial;
  }
  // X01 is one local activity. The compact editor, index and full workspace
  // read through the same visit checkpoint; no probability data goes in URLs.
  function drawSession() {
    const journal=progress("ui-showcase","ui.html");
    const player=n=>({version:1,previous:null,lastChange:null,usage:n===2?{"新加坡":1}:{},
      live:{site:["德国","加拿大","新加坡"][n],weights:[5,15,25],cap:n===0?3:1,version:1}});
    const initial=()=>({mode:0,site:"德国",cap:3,weights:["60","30","20"],pane:"edit",screen:"live",receipt:false,...player(0)});
    const points=raw=>{
      const t=raw.normalize("NFKC").trim().replace(/%$/,"");
      if(!/^(?:\d{1,3}(?:\.\d{1,2})?|\.\d{1,2})$/.test(t)||+t>100)return null;
      return Math.round(+t*100);
    };
    const rest=values=>values.includes(null)||values[1]+values[2]>10000?null:(10000-values[1]-values[2])/100;
    function status(s){
      const values=s.weights.map(points),bad=values.includes(null);
      const sum=values.reduce((total,n)=>total+(n||0),0);
      const over=sum>10000,ready=!!s.site&&!bad&&!over;
      const draft={site:s.site,weights:values.map(n=>n/100),cap:s.cap};
      const equals=ready&&s.site===s.live.site&&s.cap===s.live.cap&&draft.weights.every((n,i)=>n===s.live.weights[i]);
      const phase=s.receipt?"pending":equals?"sent":ready?"valid":"blocked";
      const brief={raw:[...s.weights],weights:values.map(v=>v==null?null:v/100),
        amount:bad?null:sum/100,phase,version:s.live.version,cap:s.cap,site:s.site,
        playerSite:s.live.site,playerCap:s.live.cap,player:[...s.live.weights],before:equals?s.lastChange?.weights:null};
      return {values,bad,sum,over,ready,draft,equals,brief};
    }
    function publish(s,draft){
      s.previous=s.lastChange=s.live;
      s.live={...draft,version:++s.version};
      s.receipt=!!s.lost;
    }
    function undo(s){
      s.lastChange=s.live;
      s.live={...s.previous,version:++s.version};
      s.cap=s.live.cap;s.site=s.live.site;s.weights=s.live.weights.map(String);s.previous=null;
    }
    // A different active scenario may own the workspace while the case page
    // edits X01. Keep its player, open receipt and draft completely separate.
    function read(){
      const active=journal.saved?.draw;
      if(!active)return initial();
      if(active.mode===0)return {...active,weights:[...active.weights],usage:{...active.usage}};
      const b=active.briefs?.X01,p=active.players?.[0];
      return {...initial(),...p,usage:{...p?.usage},...(b?{site:b.site,cap:b.cap,weights:[...b.raw]}:{})};
    }
    function store(s){
      const book=journal.saved||{},active=book.draw||initial();
      const {version,previous,lastChange,usage,live}=s;
      const brief=status(s).brief;
      if(active.mode===0)Object.assign(active,s,{pane:"edit",lost:!!s.lost});
      else (active.players??={})[0]={version,previous,lastChange,usage,live};
      (active.briefs??={}).X01=brief;
      book.draw=active;
      const rev=book.revisions??={};
      rev.draw=(rev.draw||0)+1;
      journal.save(book);
      return brief;
    }
    return {initial,player,points,rest,status,publish,undo,read,store};
  }
  function progress(widget = "", ownerPath) {
    const pathKey = ownerPath ?? location.pathname.slice(root.pathname.length).replace(/^ja\//, "");
    const id = (pathKey === "index.html" ? "" : pathKey) + (widget ? "#" + widget : "");
    const owner = page.signal;
    return {
      get saved() { return demos[id]; },
      save(value) {
        if (owner.aborted || current !== path(location.href)) return;
        demos[id] = value;
        patch(snapshot());
      },
      earned(name) {
        const notify = () => {
          if (!owner.aborted) document.dispatchEvent(new CustomEvent("gj:earned", {detail:name}));
        };
        // Wait for every mount hook when restoring a completed activity.
        if (initialized) queueMicrotask(notify);
        else document.addEventListener("DOMContentLoaded",notify,{once:true,signal:owner});
      }
    };
  }
  // These controls illustrate the same prototype in both languages.
  // Keep values on this visit only, leaving copied URLs free of UI state.
  function languageState(link) {
    if (!link.matches("a[hreflang]") || !byId("process")) return {};
    const {proofPosition, makingNote, portfolioBook} = history.state || {};
    return {proofPosition,makingNote,portfolioBook};
  }
  function remember(el, hash) {
    const pos = {y:scrollY, id:el?.id, width:innerWidth, height:innerHeight};
    // Mobile browser chrome, late-loading images and a case with saved progress
    // can shift the entire document. Keep the selected work under the same eye line.
    if (el?.id && el.matches(".card,.prototype,#draw-log,#lab-link,#ui-more,#ws-signals,#room-monitor,#ui-full,#ui-direct,#sample-action,#ws-project,#ws-go,#to-track-studio,#to-quest-studio,#to-draw-studio,#sd-gallery,#next-iteration,#lane-play,.ar-quick,.ar-study,.ar-launch a,#see-stamps")) {
      const box = el.getBoundingClientRect();
      if (box.width && box.bottom > 0 && box.top < innerHeight) pos.top = Math.round(box.top);
    }
    patch({portfolioPosition:pos},hash);
    return pos;
  }
  function restore(pos) {
    if (!pos) return;
    const el = byId(pos.id);
    if (el && Number.isFinite(pos.top) && el.getClientRects().length) {
      const box = el.getBoundingClientRect();
      let top = pos.top;
      const inset = document.querySelector(".nav")?.getBoundingClientRect().bottom || 0;
      if (top + box.height < inset+18 || top > innerHeight-32 || Math.abs(pos.width-innerWidth)>64) {
        top = Math.max(inset+12,(innerHeight+inset-box.height)/2);
      }
      scrollTo({top:Math.max(0,scrollY+box.top-top),behavior:"instant"});
    } else if (el && !el.closest(".nav") && (pos.width !== innerWidth || pos.height !== innerHeight)) {
      el.scrollIntoView({behavior:"instant", block:"center"});
    } else {
      scrollTo({top:pos.y, behavior:"instant"});
    }
    el?.focus({preventScroll:true});
  }

  addEventListener("hashchange", event => {
    if (path(event.oldURL) !== path(event.newURL)) {
      // The corresponding popstate mounts the destination with its own fragment.
      event.stopImmediatePropagation();
      return;
    }
    // A sheet has its own source, including when the project shares its URL.
    if (!pending && source && !history.state?.portfolioLayer && !history.state?.portfolioSource) {
      patch({portfolioSource:source});
    }
  });

  // A normal link remains usable in new tabs and without the Navigation API.
  function configureBack(traversing) {
    source = history.state?.portfolioSource;
    html.classList.toggle("resuming", Boolean(traversing || history.state?.portfolioPosition || location.hash));
    // The page is recreated on Back. Give both project links stable focus targets.
    for (const link of document.querySelectorAll(".pn a")) {
      link.id ||= link.classList.contains("next") ? "project-next" : "project-prev";
    }
    const back = document.querySelector("main .back");
    if (!back) return;
    const toc = document.querySelector(".toc");
    if (toc) {
      const shortcut = back.cloneNode(true);
      shortcut.className = "toc-return";
      toc.append(shortcut);
    }
    if (!source || new URL(source.url).origin !== location.origin) return;
    // The published home page is reachable both as / and as /index.html.
    if (pagePath(back.href) !== pagePath(source.url) || source.label === "工作室" || source.label === "スタジオ") {
      const list = back.cloneNode(true);
      list.classList.replace("back","all-cases");
      list.textContent = list.textContent.replace("← ","");
      back.after(list);
    }
    document.querySelectorAll(".back, .toc-return, [data-return]").forEach(link => {
      link.href = source.url;
      const label = link.querySelector("b");
      if (label) label.textContent = source.label;
      else link.textContent = html.lang === "ja" ? "← " + source.label + "に戻る" : "← 回到" + source.label;
      link.onclick = e => {
        if (!isPlain(e)) return;
        e.preventDefault();
        remember(link);
        const known = window.navigation?.entries().find(item =>
          item.key === source.key && item.url === source.url && item.index < entry().index);
        if (known) {
          window.navigation.traverseTo(known.key).committed.catch(() => go(link.href));
        } else if (source.sheetDepth) {
          // On browsers without the Navigation API use the existing sheet
          // entry. Pushing another #minute would make Close loop back here.
          history.go(-source.sheetDepth);
        } else {
          go(source.url, {portfolioPosition:source.pos, portfolioSource:source.parent});
        }
      };
    });
  }
  configureBack(performance.getEntriesByType("navigation")[0]?.type === "back_forward");

  // Keep short local scrolls native. Crossing several screens uses a single
  // cut with a soft fade instead of scrolling every intervening page into view.
  function jumpFar(url, requested = false) {
    const target = byId(url.hash.slice(1));
    if (!target || !target.matches("#top,#work,#ui,#about,#after-hours,#contact,#details,#overview,#playable,#teacher-desk,#role,#iteration,#decisions,#making,#process,.case-book [data-lb]")) return false;
    const inset = parseFloat(getComputedStyle(html).scrollPaddingTop) || 0;
    const details = target.closest("details");
    const hidden = details && !details.open;
    const far = hidden || Math.abs(target.getBoundingClientRect().top - inset) >= innerHeight * 1.25;
    // Re-clicking the current fragment can trigger popstate with the old
    // scroll offset. It is a jump within this entry, not a Back operation.
    const same = location.href === url.href;
    if (!requested && !far && !same) return false;
    const move = () => {
      const state = {...history.state};
      delete state.portfolioPosition;
      if (!active && state.portfolioLayer?.id === "game-log") delete state.portfolioLayer;
      if (same) history.replaceState(state,"",url.href);
      else history.pushState(state,"",url.href);
      if (details) details.open = true;
      const behavior = far || prefersStill.matches ? "instant" : "auto";
      if (target.id === "top") scrollTo({top:0,behavior});
      else target.scrollIntoView({behavior,block:"start"});
      const focus = target.id === "top" ? document.querySelector(".logo") : target;
      if (focus.tabIndex < 0 && !focus.hasAttribute("tabindex")) focus.tabIndex = -1;
      focus.focus({preventScroll:true});
    };
    if (far && document.startViewTransition && !prefersStill.matches) {
      const change = document.startViewTransition(move);
      change.ready.catch(() => {});
    } else move();
    return true;
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || !isPlain(e) || a.target || a.hasAttribute("download")) return;
    if (internal(a) && current === path(location.href)) cancelVisit();
    if (a.closest("dialog")) return;
    if (a.hash && path(a.href) === path(location.href) && !history.state?.portfolioLayer) {
      remember(a);
      if (a.classList.contains("skip-studio") && html.classList.contains("smooth")) {
        html.classList.remove("smooth");
        requestAnimationFrame(() => html.classList.add("smooth"));
      }
    }
  }, true);
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || !isPlain(e) || a.target || a.hasAttribute("download") || !internal(a)) return;
    const sheet = a.closest("#quick-cv[open], #reel-dialog[open], #pin-notes[open]") && history.state?.portfolioLayer;
    if (!sheet && path(a.href) === path(location.href)) {
      if (!a.classList.contains("skip-studio") && !a.closest("dialog") && jumpFar(new URL(a.href))) e.preventDefault();
      return;
    }
    e.preventDefault();
    // Preserve the page scroll target outside the dialog and the focused
    // project inside it separately. Closing the sheet would pop its history entry.
    // The project switcher is closed when the room is remounted. Restore
    // keyboard focus to its monitor, not to a hidden item in the popover.
    const trigger = a.id === "screen-visit" ? byId("room-monitor") : a;
    const pos = sheet ? history.state.portfolioPosition : remember(trigger);
    if (sheet) {
      const dialog = byId(sheet.id);
      const reelTime = dialog.querySelector("video")?.currentTime || sheet.reelTime;
      patch({portfolioLayer:{...sheet, focusId:a.id, scrollTop:dialog.scrollTop, reelTime}});
    }
    const state = languageState(a);
    if (a.id === "next-iteration" && source?.pos?.id === a.id && pagePath(a.href) === pagePath(source.url)) {
      // The two related prototypes link both ways. Do not grow an endless
      // chain of "back to the other project" links between these two cases.
      const previous = window.navigation?.entries().find(item =>
        item.key === source.key && item.url === source.url && item.index < entry().index);
      const linked = source;
      const back = () => go(linked.url, {portfolioSource:linked.parent,portfolioPosition:linked.pos});
      if (previous) window.navigation.traverseTo(previous.key).committed.catch(back);
      else back();
      return;
    }
    // Resume the example shown by the link, without changing pasted URLs or unrelated demos.
    if (a.id === "ui-full" && !a.dataset.record && demos["#ui"]) {
      state.portfolioTrial = {...demos["#ui"], resume:a.hasAttribute("data-resume"), player:a.hasAttribute("data-player")};
    }
    if (a.id === "to-track-studio") {
      const desk = demos["projects/speechplay.html#teacher-desk"];
      if (desk) state.portfolioTrial = {
        tab:1, run:desk.selected, last:desk.last, plan:desk.plan, undo:desk.undo
      };
    }
    if (a.id === "to-quest-studio" && history.state?.makingNote?.adjusted) {
      const level = 1023 - Number(history.state.makingNote.value);
      if (Number.isFinite(level)) state.portfolioTrial = {tab:2, level, fromSensor:true};
    }
    if (a.dataset.record && a.hash === "#test-log") state.portfolioTrial = {record:a.dataset.record};
    if (a.id === "sample-action" && a.dataset.record) state.portfolioTrial = {tab:0,record:a.dataset.record,resume:true};
    if (a.id === "to-draw-studio" || a.id === "ui-direct" ||
        (a.hash === "#draw" && (a.id === "room-monitor" || a.id === "screen-visit"))) {
      state.portfolioTrial = {tab:0,record:"X01",resume:true};
    }
    if (a.dataset.origin) {
      state.portfolioSource = {url:location.href, pos, label:a.dataset.origin,
        key:entry()?.key, parent:source};
      if (sheet) state.portfolioSource.sheetDepth = 1;
    } else if (source && a.closest(".pn") && !a.hasAttribute("data-return") &&
               new URL(".",a.href).href === new URL(".",location.href).href) {
      // Previous / next projects keep the original card, even after several jumps.
      state.portfolioSource = source.sheetDepth ?
        {...source, sheetDepth:source.sheetDepth+1} : source;
    }
    go(a.href,state);
  });

  function internal(url) {
    if (!/^https?:$/.test(url.protocol) || url.origin !== root.origin ||
        !url.pathname.startsWith(root.pathname)) return false;
    return /^(?:ja\/)?(?:(?:index|ai|ui|(?:projects|ai)\/[\w-]+)\.html)?$/.test(url.pathname.slice(root.pathname.length));
  }

  // A slow response must not replace a menu or a different destination chosen later.
  let notice;
  function clearNotice() {
    notice?.remove();
    notice = null;
  }
  function cancelVisit() {
    pending?.abort();
    pending = null;
    clearNotice();
  }
  function routingMessage(retry) {
    clearNotice();
    const jp = html.lang === "ja";
    notice = document.createElement("div");
    const place = document.querySelector("dialog[open]") || document.body;
    if (!retry) {
      notice.className = "route-wait";
      notice.setAttribute("role","status");
      notice.innerHTML = '<span class="sr-only">' + (jp ? "読み込み中" : "正在加载") + '</span>';
    } else {
      const origin = document.activeElement;
      notice.className = "route-error";
      notice.innerHTML = `<span role="status">${jp ? "ページを読み込めませんでした" : "页面没能加载"}</span>
        <button type="button">${jp ? "再試行" : "重试"}</button>
        <button type="button" aria-label="${jp ? "閉じる" : "关闭提示"}">×</button>`;
      const [again, close] = notice.querySelectorAll("button");
      const dismiss = () => {
        clearNotice();
        if (origin?.isConnected) origin.focus({preventScroll:true});
      };
      close.onclick = dismiss;
      again.onclick = () => { dismiss(); retry(); };
    }
    place.append(notice);
  }

  // Entries ship only their own assets. A visit reuses the music player and
  // shared modules. Parallel clicks share in-flight downloads, never DOM state.
  const localFiles = new Map();
  for (const node of document.querySelectorAll("head script[src],head link[rel=stylesheet]")) {
    localFiles.set(new URL(node.src || node.href).pathname, Promise.resolve(node));
  }
  const allowed = new Set(["studio","after","reel","notes","case","playables","compare","reader","desk","ai","signals","pressure","interface","workshop"]);
  function prepareView(content, destination, section, styleAnchor = null) {
    const tasks = [];
    const styles = [...content.querySelectorAll("link[rel=stylesheet]")];
    const here = url => new URL(url, destination);
    const sheets = [...document.head.querySelectorAll("link[rel=stylesheet]")];
    function insert(key, node, before) {
      const task = new Promise((resolve,reject) => {
        const timeout = setTimeout(() => fail("Timed out"),10000);
        const clean = () => { clearTimeout(timeout); node.onerror = node.onload = null; };
        function fail(reason) {
          clean();
          node.remove();
          localFiles.delete(key);
          reject(new Error(reason + " " + key));
        }
        node.onerror = () => fail("Failed to load");
        node.onload = () => { clean(); resolve(node); };
        document.head.insertBefore(node,before || null);
      });
      localFiles.set(key,task);
      return task;
    }
    styles.forEach((link,index) => {
      if (link.dataset.section && link.dataset.section !== section) return;
      const file = here(link.getAttribute("href"));
      if (file.origin !== root.origin || !file.pathname.startsWith(root.pathname+"assets/css/")) return;
      const key = file.pathname;
      if (localFiles.has(key)) return tasks.push(localFiles.get(key));
      const next = styles.slice(index+1).map(item=>here(item.getAttribute("href")).pathname);
      const before = sheets.find(s=>next.includes(new URL(s.href).pathname)) || styleAnchor;
      const clone = document.createElement("link");
      clone.rel="stylesheet";
      clone.href=file.href;
      if (link.dataset.section) {
        clone.dataset.section = section;
        clone.media = "not all";
      }
      tasks.push(insert(key,clone,before));
    });
    for (const item of content.querySelectorAll("script[defer][src]")) {
      const file = here(item.getAttribute("src"));
      const key = file.pathname;
      const module = key.split("/").pop().replace(/\.js$/,"");
      if (file.origin!==root.origin || !allowed.has(module) || key!==root.pathname+"assets/js/"+module+".js") continue;
      if (localFiles.has(key)) { tasks.push(localFiles.get(key)); continue; }
      // Import only locally authored modules. Never execute inline page scripts.
      const script=document.createElement("script");
      script.async=false;
      script.src=file.href;
      script.dataset.preparing="";
      tasks.push(insert(key,script));
    }
    return Promise.all(tasks);
  }
  // Both languages remain usable as standalone HTML pages.
  async function go(href, state = {}, traversing = false) {
    cancelVisit();
    const url = new URL(href,location.href);
    const local = path(url.href) === current && !traversing && !state.portfolioSource?.sheetDepth;
    if (local && jumpFar(url,true)) return;
    if (!internal(url) || local) {
      location.assign(url.href);
      return;
    }
    const request = pending = new AbortController();
    const before = current;
    const returning = !!source && pagePath(source.url) === pagePath(url.href) && (traversing || !!state.portfolioPosition);
    const delay = setTimeout(() => {
      if (pending === request) routingMessage();
    },200);
    let received = false, timedOut = false;
    const deadline = setTimeout(() => {
      if (pending === request) {timedOut = true; request.abort();}
    },12000);
    try {
      const response = await fetch(url, {signal:request.signal,mode:"same-origin"});
      if (!response.ok) throw new Error("Page unavailable");
      const template = document.createElement("template");
      template.innerHTML = await response.text();
      clearTimeout(deadline);
      received = true;
      if (request.signal.aborted) return;
      const content = template.content;
      // In a template, noscript fallback posters can become active on insertion.
      content.querySelectorAll("noscript").forEach(node => node.remove());
      resolveImages(content, url.href);
      const section = content.querySelector('link[data-section][media="all"]')?.dataset.section;
      const nav = content.querySelector("nav.nav");
      if (!section || !nav || !content.querySelector("main")) throw new Error("Not a portfolio page");
      warmCover(content,url);
      await prepareView(content,url.href,section);
      if (request.signal.aborted) return;
      const styles = [...document.querySelectorAll("link[data-section]")];
      // A fast tap can beat the browser's low-priority stylesheet downloads.
      // Keep the current view usable until the destination can be measured.
      const missing = styles.filter(link => link.dataset.section === section && !link.sheet);
      if (missing.length) await new Promise((resolve,reject) => {
        const watch = new AbortController();
        const stop = () => { clearTimeout(timer); watch.abort(); };
        const finish = () => { stop(); resolve(); };
        const fail = () => { stop(); reject(new Error("Stylesheet unavailable")); };
        const timer = setTimeout(fail,5000);
        const opts = {signal:watch.signal};
        request.signal.addEventListener("abort",finish,opts);
        for (const link of missing) {
          link.addEventListener("load",() => { if (missing.every(l => l.sheet)) finish(); },opts);
          link.addEventListener("error",fail,opts);
        }
      });
      if (request.signal.aborted) return;
      const replace = () => {
        if (request.signal.aborted) return;
        clearNotice();
        pending = null;
        if (!traversing) history.pushState({...state, ...snapshot()},"",url.href);
        current = path(location.href);
        page.abort();
        page = new AbortController();
        active = null;
        html.lang = url.pathname.slice(root.pathname.length).startsWith("ja/") ? "ja" : "zh-CN";
        html.classList.remove("smooth");
        document.body.dataset.section = section;
        for (const link of styles) {
          // Toggling the link attribute can briefly discard the parsed CSS in
          // WebKit, shifting anchors after scrollIntoView has already run.
          const next = link.dataset.section === section ? "all" : "not all";
          const media = link.sheet?.media;
          if (media && media.mediaText !== next) media.mediaText = next;
          else if (!media && link.media !== next) link.media = next;
        }
        document.title = content.querySelector("title").textContent;
        for (const tag of document.head.querySelectorAll('link[hreflang],link[rel="canonical"]')) {
          const query = tag.hreflang ? 'link[hreflang="'+tag.hreflang+'"]' : 'link[rel="canonical"]';
          const link = content.querySelector(query);
          if (link) tag.href = link.getAttribute("href");
        }
        for (const tag of document.head.querySelectorAll('meta[name="description"],meta[property],meta[name^="twitter:"],meta[itemprop]')) {
          const attr = tag.hasAttribute("property") ? "property" : tag.hasAttribute("name") ? "name" : "itemprop";
          const incoming = content.querySelector('meta['+attr+'="'+tag.getAttribute(attr)+'"]');
          if (incoming) tag.content = incoming.content;
        }
        const player = byId("beat");
        while (player.nextSibling) player.nextSibling.remove();
        while (content.firstChild !== nav) content.firstChild.remove();
        document.body.append(content);
        configureBack(traversing);
        scrollTo({top:0,behavior:"instant"});
        for (const setup of initializers) setup(page.signal);
        const anchor = byId(location.hash.slice(1));
        if (history.state?.portfolioPosition || history.state?.portfolioLayer) {
          resume({type:traversing ? "popstate" : "visit"});
        } else {
          if (anchor && !anchor.matches(".track,.ai-frame,dialog")) {
            anchor.scrollIntoView({block:"start",behavior:"instant"});
          }
          const target = anchor || document.querySelector("main");
          if (!target.hasAttribute("tabindex") && target.tabIndex < 0) target.tabIndex = -1;
          target.focus({preventScroll:true});
        }
        window.dispatchEvent(new Event("portfolio:show"));
        requestAnimationFrame(() => html.classList.add("smooth"));
      };
      // WebKit can lose the page during a view-transition snapshot of a
      // modal backdrop. Sheets already animate their entrance and exit.
      const crossingSheet = state?.portfolioLayer || document.querySelector("dialog[open]");
      // A transition snapshot can swallow the first press or drag on a visible
      // control. Fade the live prototype instead, including on the way back.
      const studioVisit = section === "workshop" || document.body.dataset.section === "workshop";
      if (!document.startViewTransition || prefersStill.matches || crossingSheet || studioVisit) {
        replace();
        if ((crossingSheet || studioVisit) && !state?.portfolioLayer && !prefersStill.matches) {
          const node = document.querySelector("main");
          node?.animate?.([{opacity:.67,translate:(returning?"-6px":"6px")+" 0"},{opacity:1,translate:"0 0"}],
            {duration:185,easing:"ease-out"});
        }
      } else {
        // A short directional transition keeps keyboard focus and scroll positions
        // stable. Keep the cafe's small receipt separate from the background.
        const oldCover = !url.hash || state.portfolioPosition ? shareCover(url.href) : null;
        html.dataset.travel = returning ? "back" : "forward";
        let newCover;
        const transition = document.startViewTransition(async () => {
          replace();
          if (request.signal.aborted || !oldCover) return;
          newCover = shareCover(before);
          // Avoid capturing a blank cover, without stalling on a slow image.
          const image = newCover?.image;
          if (image?.decode && !image.complete) {
            await Promise.race([image.decode().catch(() => {}), new Promise(done => setTimeout(done,120))]);
          }
        });
        transition.ready.catch(() => {});
        html._view = transition;
        const cleanup = () => {
          oldCover?.release(); newCover?.release();
          if (html._view === transition) {
            delete html.dataset.travel;
            delete html._view;
          }
        };
        transition.finished.then(cleanup,cleanup);
        await transition.updateCallbackDone;
      }
    } catch (error) {
      // A failed fetch leaves the visitor's work intact. If history has
      // already moved or the page format changed, let the browser load it.
      if (request.signal.aborted && (!timedOut || pending !== request)) return;
      delete html.dataset.travel;
      clearNotice();
      if (traversing || current === path(url.href)) location.reload();
      else if (received) location.assign(url.href);
      else routingMessage(() => go(url.href,state));
    } finally {
      clearTimeout(delay);
      clearTimeout(deadline);
      if (pending === request) pending = null;
    }
  }

  // A dialog gets exactly one history entry. Image changes and game actions stay inside it.
  let active = null;
  function open(dialog, trigger, hash = location.href) {
    if (dialog.open || active) return;
    if (current === path(location.href)) cancelVisit();
    const saved = history.state?.portfolioLayer;
    const pos = saved ? history.state.portfolioPosition : remember(trigger);
    const layer = {id:dialog.id, trigger:trigger.id};
    active = {dialog, trigger, pos};
    if (!saved) {
      try { history.pushState({...history.state, portfolioLayer:layer}, "", hash); } catch {}
    }
    dialog.showModal();
  }
  function dismiss(record, returnFocus) {
    const {dialog, trigger, pos} = record;
    active = null;
    dialog.close();
    dialog.classList.remove("is-closing");
    if (returnFocus) {
      restore(pos);
      trigger.focus({preventScroll:true});
    }
    dialog.dispatchEvent(new Event("layer:closed"));
    if (returnFocus) record.follow?.();
  }
  function finish() {
    const record = active;
    if (!record || record.exiting) return;
    record.exiting = true;
    const {dialog, trigger, pos} = record;
    const done = () => {
      if (record !== active) return;
      if (history.state?.portfolioLayer?.id === dialog.id) {
        // Forward was pressed during the close animation.
        dialog.classList.remove("is-closing");
        active = {dialog,trigger,pos};
        return;
      }
      dismiss(record, true);
    };
    // Fragment focus restoration runs immediately after popstate, so let it finish first.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return requestAnimationFrame(done);
    dialog.classList.add("is-closing");
    const exit = dialog.getAnimations().find(a => a.animationName === "dialog-out");
    if (exit) exit.finished.then(done,done);
    else requestAnimationFrame(done);
  }
  function close(dialog, follow) {
    if (active?.dialog !== dialog || active.closing || active.exiting) return;
    active.closing = true;
    active.follow = follow;
    if (history.state?.portfolioLayer) history.back();
    else finish();
  }
  // Keep the archive in history when following a link to the map on this page.
  function followLink(dialog, link) {
    if (active?.dialog !== dialog || active.closing || active.exiting) return;
    const layer = history.state?.portfolioLayer;
    if (layer?.id === dialog.id) {
      patch({portfolioLayer:{...layer,focusId:link.id,scrollTop:dialog.scrollTop}});
    }
    dismiss(active, false);
    go(link.href);
  }
  window.portfolioDialog = {open,close,followLink};
  document.addEventListener("cancel", e => {
    if (active?.dialog !== e.target) return;
    e.preventDefault();
    close(active.dialog);
  }, true);
  function resume(event) {
    const layer = history.state?.portfolioLayer;
    const pos = history.state?.portfolioPosition;
    if (active || layer || pos) {
      html.classList.remove("smooth");
      requestAnimationFrame(() => html.classList.add("smooth"));
    }
    // A pasted fragment arrives before the outgoing sheet can finish animating.
    // Release it now so the new link's hashchange can open the intended sheet.
    // A normal Back has a saved position and keeps its exit animation and focus.
    if (active && event.type === "popstate" &&
        (layer ? layer.id !== active.dialog.id : !pos && location.hash)) {
      dismiss(active, false);
    }
    if (active && !layer) return finish();
    if (active) return;
    if (pos) {
      restore(pos);
      // The browser can apply its own scroll offset after popstate, especially
      // when Back interrupted an in-progress scroll to a story.
      if (!layer && event.type === "popstate") {
        const url = location.href;
        requestAnimationFrame(() => {
          if (location.href === url && !active) restore(pos);
        });
      }
    }
    if (layer) byId(layer.trigger)?.click();
  }
  addEventListener("pageshow", resume);
  addEventListener("popstate", event => {
    cancelVisit();
    // Browser-created fragment entries start without state. Keep the latest
    // checkpoints on them, too, so reloading #playable or a slide is safe.
    if (Object.keys(demos).length) patch(snapshot());
    // A project can also be opened from its own menu. Rebuild its
    // return link if we cross that boundary without changing pathname.
    const viaSheet = [event.state?.portfolioLayer?.id, active?.dialog.id].some(
      id => id === "quick-cv" || id === "reel-dialog" || id === "pin-notes");
    const next = event.state?.portfolioSource;
    if (path(location.href) !== current || (viaSheet && (next?.key !== source?.key || next?.url !== source?.url))) {
      // Stop browser history from easing toward the destination's saved scroll
      // position while the old (often much shorter) document is still visible.
      html.classList.remove("smooth");
      event.stopImmediatePropagation();
      go(location.href, event.state, true);
    } else resume(event);
  });
})();
