(function () {
  const layers = window.portfolioDialog;
  window.portfolio.mount(signal => {
    const trigger = document.getElementById("open-reel");
    if (!trigger || !layers || !window.HTMLDialogElement) return;
    const jp = document.documentElement.lang === "ja";
    const t = (zh,ja) => jp ? ja : zh;
    const title = t("作品短片","作品映像");
    const chapters = [
      [2,"BREAD CAFE","projects/bread-cafe.html#overview",t("先练一句，再点一杯咖啡","ひと呼吸おいて、アイスティーに変更")],
      [12,"SPEECHPLAY","projects/speechplay.html#playable",t("拼两段弯道，让球滚到终点","カーブをつないでゴールへ")],
      [20,"AR-SOUL TREASURE","projects/ar-soul.html#playable",t("跟着 Pato 散步，拍一张合影","ガイドと散歩して記念の一枚を撮る")],
      [28,"AR PRESSURE QUEST","projects/ar-pressure-quest.html#playable",t("按住推进，越过三道横杆","長押しで力をためて柵を越える")],
      [36,"Style Draw","ai/style-draw.html#frame-6",t("修改抽奖次数，先看用户会看到什么","抽選回数を変えたら、参加者の画面を確認")]
    ];
    const clock = n => "00:" + String(n).padStart(2,"0");
    const arrow = '<svg aria-hidden="true" class="arrow" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg>';
    const dialog = document.createElement("dialog");
    dialog.id = "reel-dialog";
    dialog.className = "gj-sheet";
    dialog.setAttribute("aria-labelledby","reel-title");
    trigger.setAttribute("aria-haspopup","dialog");
    trigger.setAttribute("aria-controls",dialog.id);
    document.body.append(dialog);
    let video, start, items, timeline, transport, mute, full, errorBox, pending, expected, seekCheck, corrections;
    function updateTime() {
      const now = pending ?? expected ?? video.currentTime;
      const current = Math.min(48, Math.floor(now));
      timeline.value = now;
      timeline.style.setProperty("--played", (100 * now / 48) + "%");
      timeline.setAttribute("aria-valuetext",clock(current));
      dialog.querySelector(".reel-elapsed").textContent = clock(current);
      items.forEach((button,i) => {
        if (now >= chapters[i][0] && now < (chapters[i+1]?.[0] ?? 44)) {
          button.setAttribute("aria-current","time");
        } else button.removeAttribute("aria-current");
      });
    }
    function sync() {
      const paused = video.paused || video.ended;
      transport.setAttribute("aria-label",paused ? t("播放","再生") : t("暂停","一時停止"));
      transport.classList.toggle("on",!paused);
      mute.setAttribute("aria-label",video.muted ? t("取消静音","ミュート解除") : t("静音","ミュート"));
      mute.classList.toggle("on",video.muted);
      const loading = !video.error && (video.seeking || pending != null || (!paused && video.readyState < 3));
      dialog.querySelector(".reel-screen").classList.toggle("loading",loading);
      updateTime();
    }
    function applySeek() {
      if (pending == null || video.readyState < 2 || video.error || signal.aborted) return;
      expected = pending;
      pending = null;
      video.currentTime = expected;
    }
    function seek(time) {
      clearTimeout(seekCheck);
      expected = null;
      corrections = 0;
      pending = time;
      applySeek();
      sync();
    }
    function settleSeek() {
      if (signal.aborted || video.error || video.seeking || pending != null) return;
      // A newly decoded video in WebKit can report seeked on its first
      // frame. Keep the intended time until the decoder settles.
      if (expected > .5 && video.currentTime < .1 && corrections++ < 2) {
        video.currentTime = expected;
        return;
      }
      expected = null;
      if (start.hidden) video.removeAttribute("poster");
      sync();
      saveTime();
    }
    function showPlayer() {
      // Some engines still make range requests with preload="none".
      // A QR link or shared URL needs just the poster until someone plays.
      if (!video.hasAttribute("src")) video.src = trigger.href;
      start.hidden = true;
    }
    function play(time) {
      const moveFocus = document.activeElement === start || errorBox.contains(document.activeElement);
      if (video.error) {
        time ??= pending ?? expected ?? (video.currentTime || history.state?.portfolioLayer?.reelTime);
        errorBox.hidden = true;
        video.load();
      }
      showPlayer();
      if (moveFocus) transport.focus({preventScroll:true});
      if (time != null) seek(time);
      video.play().catch(() => {
        // A pause or a new seek can interrupt play() while buffering.
        if (!signal.aborted) sync();
      });
    }
    function toggle() {
      if (video.error || video.paused) play(video.ended ? 0 : undefined);
      else video.pause();
    }
    // Refresh restores only this history entry. A shared URL always starts at zero.
    function saveTime() {
      const layer = history.state?.portfolioLayer;
      if (!dialog.open || layer?.id !== dialog.id || !video.readyState || video.error || video.seeking || pending != null || expected != null || signal.aborted) return;
      const reelTime = video.ended ? 0 : video.currentTime;
      if (layer.reelTime === reelTime && layer.reelMuted === video.muted) return;
      try {
        history.replaceState({...history.state, portfolioLayer:{...layer, reelTime, reelMuted:video.muted}},"");
      } catch {}
    }
    function bindPlayer() {
      timeline = dialog.querySelector("input");
      transport = dialog.querySelector(".reel-play");
      mute = dialog.querySelector(".reel-mute");
      full = dialog.querySelector(".reel-full");
      transport.onclick = toggle;
      video.onclick = () => { if (!video.controls) toggle(); };
      mute.onclick = () => { video.muted = !video.muted; };
      timeline.oninput = () => {
        showPlayer();
        seek(+timeline.value);
        if (!video.readyState && video.preload !== "auto") video.preload = "auto";
      };
      const standard = document.fullscreenEnabled && video.requestFullscreen;
      if (!standard && !video.webkitEnterFullscreen) full.hidden = true;
      full.onclick = async () => {
        if (!start.hidden) play();
        try {
          if (standard) await video.requestFullscreen();
          else video.webkitEnterFullscreen();
        } catch {
          // Keep native media controls usable if embedded browsers block fullscreen.
          video.controls = true;
        }
      };
      video.addEventListener("fullscreenchange",() => {
        video.controls = document.fullscreenElement === video;
        if (!video.controls && dialog.open) full.focus({preventScroll:true});
      });
      for (const type of ["loadeddata","canplay"]) video.addEventListener(type,applySeek);
      video.addEventListener("seeked",() => {
        if (pending != null) return applySeek();
        clearTimeout(seekCheck);
        if (expected == null) settleSeek();
        else seekCheck = setTimeout(settleSeek,70);
      });
      for (const type of ["play","pause","ended","volumechange","waiting","playing","canplay","seeking","seeked"]) {
        video.addEventListener(type,sync);
      }
      video.addEventListener("timeupdate",() => {
        updateTime();
        const last = history.state?.portfolioLayer?.reelTime ?? 0;
        if (!video.paused && !video.seeking && Math.abs(video.currentTime - last) >= 3) saveTime();
      });
      for (const type of ["pause","volumechange","ended"]) video.addEventListener(type,saveTime);
      window.addEventListener("pagehide",saveTime,{signal});
      video.addEventListener("error",() => {
        if (!video.error || signal.aborted) return;
        const inPlayer = dialog.querySelector(".reel-player").contains(document.activeElement);
        errorBox.hidden = false;
        start.hidden = true;
        sync();
        if (dialog.open && inPlayer) errorBox.querySelector("button").focus({preventScroll:true});
      });
      sync();
    }
    function render() {
      dialog.innerHTML = `
        <div class="reel-inner">
          <div class="sheet-bar">
            <h2 id="reel-title">${title}<span> / 00:48</span></h2>
            <a class="reel-save" download>${t("下载短片","ダウンロード")} <span>MP4</span> ↓</a>
            <button type="button" class="sheet-x" aria-label="${t("关闭","閉じる")}" autofocus>×</button>
          </div>
          <div class="reel-layout">
            <div class="reel-player">
              <div class="reel-screen">
                <video width="1280" height="960" playsinline preload="none" aria-label="${title}" aria-describedby="reel-chapters"></video>
                <button class="reel-start" type="button" aria-label="${t("播放作品短片","映像を再生")}">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.8v14.4L19 12z"/></svg>
                </button>
                <div class="reel-error" hidden>
                  <p role="status">${t("短片暂时无法播放","動画を再生できません")}</p>
                  <button type="button">${t("重新加载","再読み込み")}</button>
                </div>
              </div>
              <div class="reel-tools">
                <button type="button" class="reel-play">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l13-8z" fill="currentColor" stroke="none"/><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>
                </button>
                <input type="range" min="0" max="48" value="0" step="0.1" aria-label="${t("播放进度","再生位置")}">
                <span class="reel-elapsed" aria-hidden="true">00:00</span>
                <button type="button" class="reel-mute">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="3,9 7,9 12,5 12,19 7,15 3,15"/><path d="M15.5 8.5q3 3.5 0 7M18.7 5.6q5.7 6.4 0 12.8"/><path d="M16 10l5 5m0-5-5 5"/></svg>
                </button>
                <button type="button" class="reel-full" aria-label="${t("全屏播放","全画面表示")}">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>
                </button>
              </div>
            </div>
            <div class="reel-index">
              <div class="reel-guide"><span>${t("选段播放","チャプター")}</span><span>${t("试玩","体験")}</span></div>
              <ol id="reel-chapters">${chapters.map(([at,name,url,caption],i)=>`
                <li>
                  <button type="button" class="reel-seek">
                    <span class="sr-only">${t("从这里播放","ここから再生")}</span>
                    <span class="reel-time">${clock(at)}</span>
                    <span class="reel-caption"><b>${name}</b><span>${caption}</span></span>
                  </button>
                  <a id="reel-project-${i}" href="${url}" data-origin="${title}" aria-label="${t("试玩 ","体験 ")}${name}">${arrow}</a>
                </li>`).join("")}
              </ol>
            </div>
          </div>
        </div>`;
      video = dialog.querySelector("video");
      start = dialog.querySelector(".reel-start");
      const save = dialog.querySelector(".reel-save");
      save.href = trigger.href;
      video.poster = new URL(trigger.dataset.poster, document.baseURI).href;
      errorBox = dialog.querySelector(".reel-error");
      start.onclick = errorBox.querySelector("button").onclick = () => play();
      items = [...dialog.querySelectorAll(".reel-seek")];
      items.forEach((button,i) => button.onclick = () => play(chapters[i][0]));
      bindPlayer();
    }
    trigger.addEventListener("click",event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (dialog.open || signal.aborted) return;
      if (!video) render();
      const saved = history.state?.portfolioLayer;
      layers.open(dialog,trigger,"#reel");
      if (saved?.reelMuted != null) video.muted = saved.reelMuted;
      if (!dialog.open) return;
      dialog.scrollTop = saved?.scrollTop || 0;
      const focus = document.getElementById(saved?.focusId);
      if (dialog.contains(focus)) focus.focus({preventScroll:true});
      if (event.isTrusted && !saved) {
        play(video.ended ? 0 : undefined);
      } else if (saved?.reelTime > 0) {
        // Back from a demo restores a paused frame, without taking over the music.
        showPlayer();
        video.preload = "auto";
        seek(saved.reelTime);
      }
    },{signal});
    dialog.addEventListener("click",event => {
      if (event.target === dialog || event.target.closest(".sheet-x")) layers.close(dialog);
      if (event.target.closest("a[data-origin]") && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) video.pause();
    });
    dialog.addEventListener("layer:closed",() => video.pause());
    signal.addEventListener("abort",() => {
      clearTimeout(seekCheck);
      video?.pause();
      dialog.remove();
    });
    // Printed QR codes and copied links start silently, with an explicit play action.
    function launch() {
      if (signal.aborted || location.hash !== "#reel" || history.state?.portfolioLayer || document.querySelector("dialog[open]")) return;
      history.replaceState(history.state,"","#work");
      document.getElementById("work").scrollIntoView({behavior:"instant"});
      trigger.click();
    }
    window.addEventListener("hashchange",launch,{signal});
    if (location.hash === "#reel") requestAnimationFrame(launch);
  });
})();
