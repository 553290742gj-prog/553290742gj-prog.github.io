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
      <figure><img alt=""><figcaption></figcaption></figure>
      <button class="lb-next" aria-label="下一页">›</button>`;
    document.body.appendChild(lb);
    const img = lb.querySelector("img"), cap = lb.querySelector("figcaption");
    let cur = 0;
    const show = (i) => {
      cur = (i + shots.length) % shots.length;
      img.src = shots[cur].getAttribute("href");
      cap.textContent = `${cur + 1} / ${shots.length}`;
    };
    const open = (i) => { show(i); lb.classList.add("on"); document.body.style.overflow = "hidden"; };
    const close = () => { lb.classList.remove("on"); document.body.style.overflow = ""; };
    shots.forEach((a, i) => a.addEventListener("click", (ev) => { ev.preventDefault(); open(i); }));
    lb.querySelector(".lb-x").onclick = close;
    lb.querySelector(".lb-prev").onclick = (e) => { e.stopPropagation(); show(cur - 1); };
    lb.querySelector(".lb-next").onclick = (e) => { e.stopPropagation(); show(cur + 1); };
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    addEventListener("keydown", (e) => {
      if (!lb.classList.contains("on")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
    let x0 = null;
    lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }
})();
