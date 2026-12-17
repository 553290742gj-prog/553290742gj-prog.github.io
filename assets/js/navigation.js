// Navigation for a static site. Keep sharable URLs independent of the visitor's route.
(() => {
  const html = document.documentElement;
  const root = new URL("../../",document.currentScript.src);
  const initializers = [];
  let page = new AbortController();
  let current = location.href.split("#")[0];
  let pending, source;
  window.portfolio = {
    mount(setup) {
      initializers.push(setup);
      setup(page.signal);
    },
    go, remember, progress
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
  const entry = () => window.navigation?.currentEntry;
  const prefersStill = matchMedia("(prefers-reduced-motion: reduce)");
  // Keep native anchor easing for clicks, never animate reload or history restoration.
  addEventListener("pageshow", () => requestAnimationFrame(() => html.classList.add("smooth")));
  addEventListener("pagehide", () => html.classList.remove("smooth"));
  // Match just the chosen, visible cover on either side of a transition.
  function shareCover(otherPage) {
    const card = [...document.querySelectorAll(".card")].find(a => path(a.href) === path(otherPage));
    // A shared cover is meaningful only on a card ↔ detail transition.
    if (!card && !/\/(?:index\.html|ai\.html)?$/.test(new URL(otherPage).pathname)) return;
    const cover = card?.querySelector(".thumb") ||
      document.querySelector(".p-cover, #frame-0:not([hidden]) .ai-media");
    if (!cover) return;
    const box = cover.getBoundingClientRect();
    if (box.bottom <= document.querySelector(".nav").offsetHeight || box.top >= innerHeight) return;
    cover.style.viewTransitionName = "artwork";
    cover.classList.add("sharing");
    return {
      image: cover.querySelector("img"),
      release() {
        cover.style.removeProperty("view-transition-name");
        cover.classList.remove("sharing");
      }
    };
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
  function progress() {
    const id = location.pathname.slice(root.pathname.length).replace(/^ja\//, "");
    const owner = page.signal;
    return {
      saved:demos[id],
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
  function remember(el, hash) {
    const pos = {y:scrollY, id:el?.id, width:innerWidth, height:innerHeight};
    patch({portfolioPosition:pos},hash);
    return pos;
  }
  function restore(pos) {
    if (!pos) return;
    const el = byId(pos.id);
    if (el && (pos.width !== innerWidth || pos.height !== innerHeight)) {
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
    const pagePath = href => new URL(href).pathname.replace(/\/index\.html$/, "/");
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
  function jumpFar(url) {
    const target = byId(url.hash.slice(1));
    if (!target || !target.matches("#top,#work,#about,#after-hours,#contact,#overview,.case-book .chap")) return false;
    const inset = parseFloat(getComputedStyle(html).scrollPaddingTop) || 0;
    if (Math.abs(target.getBoundingClientRect().top - inset) < innerHeight * 1.25) return false;
    const move = () => {
      const state = {...history.state};
      delete state.portfolioPosition;
      if (location.href !== url.href) history.pushState(state,"",url.href);
      if (target.id === "top") scrollTo({top:0,behavior:"instant"});
      else target.scrollIntoView({behavior:"instant",block:"start"});
      const focus = target.id === "top" ? document.querySelector(".logo") : target;
      if (focus.tabIndex < 0 && !focus.hasAttribute("tabindex")) focus.tabIndex = -1;
      focus.focus({preventScroll:true});
    };
    if (document.startViewTransition && !prefersStill.matches) {
      const change = document.startViewTransition(move);
      change.ready.catch(() => {});
    } else move();
    return true;
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || !isPlain(e) || a.closest("dialog") || a.target || a.hasAttribute("download")) return;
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
    const sheet = a.closest("#quick-cv[open]") && history.state?.portfolioLayer;
    if (!sheet && path(a.href) === path(location.href)) {
      if (!a.classList.contains("skip-studio") && !a.closest("dialog") && jumpFar(new URL(a.href))) e.preventDefault();
      return;
    }
    e.preventDefault();
    // Preserve the page scroll target outside the dialog and the focused
    // project inside it separately. Closing before navigation would pop #minute.
    const pos = sheet ? history.state.portfolioPosition : remember(a);
    if (sheet) {
      patch({portfolioLayer:{...sheet, focusId:a.id, scrollTop:byId(sheet.id).scrollTop}});
    }
    const state = {};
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
    return /^(?:ja\/)?(?:(?:index|ai|(?:projects|ai)\/[\w-]+)\.html)?$/.test(url.pathname.slice(root.pathname.length));
  }

  // Both languages use standalone HTML pages. Pull only the next page's
  // markup into an inert template. No fetched scripts run and audio never detaches.
  async function go(href, state = {}, traversing = false) {
    const url = new URL(href,location.href);
    const local = path(url.href) === current && !traversing && !state.portfolioSource?.sheetDepth;
    if (local && jumpFar(url)) return;
    if (!internal(url) || local) {
      location.assign(url.href);
      return;
    }
    pending?.abort();
    const request = pending = new AbortController();
    const before = current;
    try {
      const response = await fetch(url, {signal:request.signal,mode:"same-origin"});
      if (!response.ok) throw new Error("Page unavailable");
      const template = document.createElement("template");
      template.innerHTML = await response.text();
      const content = template.content;
      // In a template, noscript fallback posters can become active on insertion.
      content.querySelectorAll("noscript").forEach(node => node.remove());
      resolveImages(content, url.href);
      const section = content.querySelector('link[data-section][media="all"]')?.dataset.section;
      const nav = content.querySelector("nav.nav");
      if (!section || !nav || !content.querySelector("main")) throw new Error("Not a portfolio page");
      if (request.signal.aborted) return;
      const replace = () => {
        if (request.signal.aborted) return;
        if (!traversing) history.pushState({...state, ...snapshot()},"",url.href);
        current = path(location.href);
        page.abort();
        page = new AbortController();
        active = null;
        html.lang = url.pathname.slice(root.pathname.length).startsWith("ja/") ? "ja" : "zh-CN";
        html.classList.remove("smooth");
        document.body.dataset.section = section;
        for (const link of document.querySelectorAll("link[data-section]")) {
          link.media = link.dataset.section === section ? "all" : "not all";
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
      if (!document.startViewTransition || prefersStill.matches) {
        replace();
      } else {
        const oldCover = shareCover(url.href);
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
        const cleanup = () => { oldCover?.release(); newCover?.release(); };
        transition.finished.then(cleanup,cleanup);
        await transition.updateCallbackDone;
      }
    } catch (error) {
      // Leave the original static URLs usable on a network failure or version mismatch.
      if (!request.signal.aborted) {
        if (traversing || current === path(url.href)) location.reload();
        else location.assign(url.href);
      }
    } finally {
      if (pending === request) pending = null;
    }
  }

  // A dialog gets exactly one history entry. Image changes and game actions stay inside it.
  let active = null;
  function open(dialog, trigger, hash = location.href) {
    if (dialog.open || active) return;
    const saved = history.state?.portfolioLayer;
    const pos = saved ? history.state.portfolioPosition : remember(trigger);
    const layer = {id:dialog.id, trigger:trigger.id};
    active = {dialog, trigger, pos};
    if (!saved) {
      try { history.pushState({...history.state, portfolioLayer:layer}, "", hash); } catch {}
    }
    dialog.showModal();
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
      active = null;
      dialog.close();
      dialog.classList.remove("is-closing");
      restore(pos);
      trigger.focus({preventScroll:true});
      dialog.dispatchEvent(new Event("layer:closed"));
      record.follow?.();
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
  window.portfolioDialog = {open,close};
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
    pending?.abort();
    // Browser-created fragment entries start without state. Keep the latest
    // checkpoints on them, too, so reloading #playable or a slide is safe.
    if (Object.keys(demos).length) patch(snapshot());
    // A project can also be opened from its own menu. Rebuild its
    // return link if we cross that boundary without changing pathname.
    const viaBrief = event.state?.portfolioLayer?.id === "quick-cv" || active?.dialog.id === "quick-cv";
    const next = event.state?.portfolioSource;
    if (path(location.href) !== current || (viaBrief && (next?.key !== source?.key || next?.url !== source?.url))) {
      // Stop browser history from easing toward the destination's saved scroll
      // position while the old (often much shorter) document is still visible.
      html.classList.remove("smooth");
      event.stopImmediatePropagation();
      go(location.href, event.state, true);
    } else resume(event);
  });
})();
