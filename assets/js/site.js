// Site interactions: title split, scroll reveal, reading progress, TOC highlight, lightbox.
// No dependencies. Respects prefers-reduced-motion.
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* ---------- hero title: letters rise in one by one ---------- */
  document.querySelectorAll("[data-split]").forEach((el) => {
    const lines = el.innerHTML.split(/<br\s*\/?>/i);
    let i = 0;
    el.innerHTML = lines
      .map((line) =>
        [...line.replace(/&amp;/g, "&")]
          .map((ch) => `<span class="ch" style="--i:${i++}">${ch === " " ? "&nbsp;" : ch.replace("&", "&amp;")}</span>`)
          .join("")
      )
      .join("<br>");
    requestAnimationFrame(() => el.classList.add("in"));
  });

  /* ---------- reveal on scroll ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- reading progress (project pages) ---------- */
  const bar = document.querySelector(".progress span");
  if (bar) {
    const update = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  }

  /* ---------- table of contents: highlight current section ---------- */
  const tocLinks = [...document.querySelectorAll(".toc a")];
  if (tocLinks.length && "IntersectionObserver" in window) {
    const targets = tocLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const setActive = (id) => tocLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + id));
    const spy = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-35% 0px -60% 0px" }
    );
    targets.forEach((t) => spy.observe(t));
  }

  /* ---------- lightbox for portfolio pages ---------- */
  const shots = [...document.querySelectorAll(".pages a[data-lb]")];
  if (shots.length) {
    const lb = document.createElement("div");
    lb.className = "lb";
    lb.innerHTML = `
      <button class="lb-x" aria-label="关闭">×</button>
      <button class="lb-prev" aria-label="上一页">‹</button>
      <div class="lb-stage"><img alt="" draggable="false"></div>
      <div class="lb-cap"><span class="n"></span><span class="hint"></span></div>
      <button class="lb-next" aria-label="下一页">›</button>`;
    document.body.appendChild(lb);
    const stage = lb.querySelector(".lb-stage"), img = stage.querySelector("img");
    const num = lb.querySelector(".lb-cap .n"), hint = lb.querySelector(".lb-cap .hint");
    const touch = matchMedia("(pointer: coarse)").matches;
    hint.textContent = touch ? "双击或双指放大 · 左右滑动翻页" : "双击或滚轮放大 · ← → 翻页 · Esc 关闭";

    /* zoom state: scale s, offset (tx, ty) in screen px, origin at image centre */
    let s = 1, tx = 0, ty = 0;
    const MAX = 4;
    const clamp = () => {
      const r = img.getBoundingClientRect();
      const w = r.width / s, h = r.height / s;            // unscaled size
      const mx = Math.max(0, (w * s - innerWidth) / 2 + 24);
      const my = Math.max(0, (h * s - innerHeight) / 2 + 24);
      if (s <= 1.001) { s = 1; tx = ty = 0; return; }
      tx = Math.min(mx, Math.max(-mx, tx));
      ty = Math.min(my, Math.max(-my, ty));
    };
    const apply = (anim) => {
      clamp();
      img.style.transition = anim ? "transform .3s cubic-bezier(.22,.61,.36,1)" : "none";
      img.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
      lb.classList.toggle("zoomed", s > 1);
    };
    /* zoom to scale ns keeping the screen point (cx, cy) fixed */
    const zoomAt = (ns, cx, cy, anim) => {
      ns = Math.min(MAX, Math.max(1, ns));
      const r = img.getBoundingClientRect();
      const ox = r.left + r.width / 2, oy = r.top + r.height / 2;   // current centre
      const k = ns / s;
      tx += (cx - ox) * (1 - k);
      ty += (cy - oy) * (1 - k);
      s = ns;
      apply(anim);
    };
    const reset = () => { s = 1; tx = ty = 0; apply(false); };

    let cur = 0;
    const show = (i) => {
      cur = (i + shots.length) % shots.length;
      reset();
      img.src = shots[cur].getAttribute("href");
      num.textContent = `${cur + 1} / ${shots.length}`;
    };
    const open = (i) => { show(i); lb.classList.add("on"); document.body.style.overflow = "hidden"; };
    const close = () => { lb.classList.remove("on"); document.body.style.overflow = ""; reset(); };
    shots.forEach((a, i) => a.addEventListener("click", (ev) => { ev.preventDefault(); open(i); }));
    lb.querySelector(".lb-x").onclick = close;
    lb.querySelector(".lb-prev").onclick = (e) => { e.stopPropagation(); show(cur - 1); };
    lb.querySelector(".lb-next").onclick = (e) => { e.stopPropagation(); show(cur + 1); };
    /* pointer capture retargets clicks to the stage, so test the point against the image */
    const onImage = (e) => {
      const r = img.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    };
    let tapClose = null;
    stage.addEventListener("click", (e) => {
      if (s !== 1 || onImage(e) || e.pointerType === "touch") return;
      clearTimeout(tapClose);
      tapClose = setTimeout(close, 260);           // let a double-click cancel it
    });
    addEventListener("keydown", (e) => {
      if (!lb.classList.contains("on")) return;
      if (e.key === "Escape") s > 1 ? reset() : close();
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "+" || e.key === "=") zoomAt(s * 1.5, innerWidth / 2, innerHeight / 2, true);
      if (e.key === "-") zoomAt(s / 1.5, innerWidth / 2, innerHeight / 2, true);
    });

    /* desktop: double-click toggles, wheel zooms around the cursor */
    let touchZoomAt = 0;   // some browsers also fire dblclick after a touch double-tap
    stage.addEventListener("dblclick", (e) => {
      clearTimeout(tapClose);
      if (Date.now() - touchZoomAt < 600) return;
      if (s > 1) { s = 1; tx = ty = 0; apply(true); }
      else if (onImage(e)) zoomAt(2.5, e.clientX, e.clientY, true);
    });
    stage.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoomAt(s * Math.exp(-e.deltaY * 0.0022), e.clientX, e.clientY, false);
    }, { passive: false });

    /* pointer drag to pan (mouse + single finger), pinch with two fingers */
    const pts = new Map();
    let last = null, pinch = null, swipeX = null, moved = false, lastTap = 0;
    stage.addEventListener("pointerdown", (e) => {
      stage.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = false;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s0: s, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
        swipeX = null;
      } else {
        last = { x: e.clientX, y: e.clientY };
        swipeX = s === 1 ? e.clientX : null;
      }
    });
    stage.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt(pinch.s0 * d / pinch.d, pinch.cx, pinch.cy, false);
        moved = true;
      } else if (last && s > 1) {
        tx += e.clientX - last.x; ty += e.clientY - last.y;
        last = { x: e.clientX, y: e.clientY };
        apply(false);
        moved = true;
      } else if (last && Math.abs(e.clientX - last.x) > 8) {
        moved = true;
      }
    });
    const up = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) {
        if (swipeX !== null && s === 1) {
          const dx = e.clientX - swipeX;
          if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
        }
        /* double-tap on touch screens */
        if (e.pointerType === "touch" && !moved) {
          const now = Date.now();
          if (now - lastTap < 300) {
            clearTimeout(tapClose);
            touchZoomAt = now;
            if (s > 1) { s = 1; tx = ty = 0; apply(true); } else zoomAt(2.5, e.clientX, e.clientY, true);
            lastTap = 0;
          } else {
            lastTap = now;
            /* single tap outside the image closes, after the double-tap window */
            if (s === 1 && !onImage(e)) { clearTimeout(tapClose); tapClose = setTimeout(close, 320); }
          }
        }
        last = null; swipeX = null;
      }
    };
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
  }
})();
