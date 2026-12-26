// Bilingual portfolio enhancements. Mount before the shared image viewer.
(function enhancements(){
  const clips = new URL("../previews/",document.currentScript.src);
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="16" height="16" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
  const play = '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3.2 2.5q0-1 1-.5l9 5.4q.9.6 0 1.2l-9 5.4q-1 .5-1-.5Z"/></svg>';
  window.portfolio.mount(signal => {
    const ja = document.documentElement.lang === "ja";
    const t = (zh,jp) => ja ? jp : zh;
    if (document.querySelector("#work")) {
      addMarkerTest(t);
      addPreviews(signal,t);
    }
    const overview = document.querySelector("#overview");
    if (!overview) return;
    const slug = location.pathname.split("/").pop().split(".")[0];
    const projects = {
      "bread-cafe":[t("Unity 里的两张便签","ホットからアイスへ"),t("拖动分隔线，右边的冷热选项会变，左边那杯咖啡一直留在单上。","仕切りを動かして、注文メモの「温度」を見比べてみてください。鉛筆を押してアイスに変えても、飲み物はコーヒーのままです。"),
        [15,413,128,308,t("核对订单","注文の確認")],[16,46,128,308,t("口型练习","口の練習")]],
      speechplay:[t("从纸板到木质轨道","紙の模型から木製コースへ"),t("纸板试跑暴露出固定路线的局限。换成木质底板和可拆障碍后，老师可以边观察小球，边调整下一轮的路线。","紙の模型では難易度がほぼ固定でした。木製の台と取り外せる障害物なら、ボールの動きを見ながら次のコースを組み直せます。"),
        [13,48,164,237,t("纸板试跑","紙の試作")],[25,44,92,212,t("实物试用","実物での試行")]],
      "ar-soul":[t("Pato 的表情稿","スケッチから手紙を届けるガイドへ"),t("铅笔稿里，Pato 的眉毛比眼睛大得多。上色时我保留了这个比例，换成黑底屏幕和浅蓝色的眉眼。","携帯ゲーム機の画面を顔に見立てたスケッチです。手を挙げるしぐさと封筒の吹き出しを残し、街並みの中でも見つけやすい黄色に仕上げました。"),
        [13,0,65,204,t("向导设计","ガイドのデザイン")],[15,17,189,314,t("街头合影","街で撮影")]],
      "ar-pressure-quest":[t("从木质关卡到 AR 赛道","木のコースを AR のステージに"),t("我把木质关卡上的挡板换成了赛道上的树桩。压力传感器接入 Unity 后，小球越过哪一道障碍，成了看得见的反馈。","木のコースにある仕切りを、AR の画面では丸太に置き換えました。圧力センサーを Unity に接続し、ボールがどこまで進んだかで力の変化を示します。"),
        [13,83,155,302,t("关卡反馈","プレイ中の表示")],[14,298,162,187,t("实物识别","ボードの認識")]]
    };
    if (ja) projects["bread-cafe"] = [t("从重新选择到只改一项","選び直しから、一項目の修正へ"),t("早期原型里，店员听错了就得重新选择。我把饮品和冷热拆成两项，确认前可以只改听错的那一项。两张图都来自 Unity 桌面原型。","初期版では聞き違いがあると、注文を選び直す必要がありました。新版では飲み物と温度を分け、違うところだけを直せます。どちらも Unity の PC 版です。"),
        [15,62,129,302,t("当场核对","その場で確認")],[16,430,129,302,t("回顾等待","待ち時間の振り返り")]];
    const project = projects[slug];
    if (!project) return;
    const pics = [...document.querySelectorAll(".pages a[data-lb]")];
    // Coordinates identify details on the original 800 × 450 boards. Full-size
    // images stay in the shared, keyboard-accessible viewer.
    const waitForProof = !ja && "IntersectionObserver" in window;
    function crop([number,x,y,width,label]) {
      const ref = pics[number-1];
      const src = ref.getAttribute("href").replace("-2000.webp","-800.webp");
      return `<a class="decision-ref proof-pic" id="proof-${number}" href="#${ref.id}">
        <span><img width="800" height="450" alt="" loading="lazy" decoding="async" ${waitForProof?"data-proof-src":"src"}="${src}"
        style="--cx:${(x+width/2)/8}%;--cy:${(y+width/3.2)/4.5}%;width:${80000/width}%;left:${-100*x/width}%;top:${-160*y/width}%"></span>
        <strong>${label}<small>P${String(number).padStart(2,"0")} ${arrow}</small></strong>
      </a>`;
    }
    const [title,copy,before,after] = project;
    const section = document.createElement("section");
    section.className = "project-proof";
    section.id = "iteration";
    section.innerHTML = `<div><div class="kicker">${t("原型记录","制作の記録")} &nbsp;/&nbsp; IN PRACTICE</div><h2>${title}</h2><p>${copy}</p></div>${crop(before)}${crop(after)}`;
    document.querySelector("[data-proof-slot], .pis").before(section);
    // These thumbnails belong to the comparison, not the opening screen.
    // Native image lazy-loading alone can fetch them several screens too early.
    if (waitForProof) {
      const images = [...section.querySelectorAll("img[data-proof-src]")];
      const near = new IntersectionObserver(items=>{
        if(items.some(item=>item.isIntersecting))showThumbnails();
      },{rootMargin:"380px 0px"});
      const showThumbnails = ()=>{
        near.disconnect();
        if(signal.aborted)return;
        images.forEach(image=>{
          if(!image.hasAttribute("src"))image.src=image.dataset.proofSrc;
        });
      };
      near.observe(section);
      section.addEventListener("focusin",showThumbnails,{once:true,signal});
      addEventListener("beforeprint",showThumbnails,{once:true,signal});
      signal.addEventListener("abort",()=>near.disconnect(),{once:true});
    }
    const comparison = document.querySelector("[data-compare-entry]");
    if (comparison) {
      comparison.href = "#iteration";
      comparison.querySelector("span").textContent = comparison.dataset.compareEntry;
    }
    addProjectTrailer(t,signal);
    if (slug === "bread-cafe") {
      addCafeFilm(t,signal);
    } else {
      const next = document.createElement("a");
      next.href = "#playable";
      next.className = "play-now";
      next.innerHTML = (slug==="speechplay" && overview.querySelector("#try-teacher") ? "拼搭轨道" : t("在本页试玩","この場で体験")) + ' <span aria-hidden="true">↓</span>';
      const link=overview.querySelector(".case-link");
      link.before(next);
      if (slug === "ar-soul" && overview.querySelector(".field-trip")) {
        next.innerHTML = '试试新版 Pato <span aria-hidden="true">↓</span>';
      } else if (link.id === "to-quest-studio") {
        next.innerHTML = '试玩新版关卡 <span aria-hidden="true">↓</span>';
      } else if (slug === "ar-pressure-quest") {
        link.id = "inspect-levels";
        link.classList.add("decision-ref");
        link.href = "#p12";
        link.innerHTML = t("查看关卡设计","ステージ設計を見る") + arrow;
      }
    }
  });

  function addProjectTrailer(t,signal) {
    const link = document.querySelector(".cafe-trailer");
    const dialogs = window.portfolioDialog;
    if (!link || !dialogs || !window.HTMLDialogElement) return;
    const dialog = document.createElement("dialog");
    dialog.id = "cafe-trailer";
    dialog.setAttribute("aria-labelledby","trailer-title");
    link.setAttribute("aria-haspopup","dialog");
    link.setAttribute("aria-controls",dialog.id);
    dialog.innerHTML = `<header><h2 id="trailer-title">BREAD CAFE <span>/ 00:18</span></h2>
      <button class="film-close" type="button" aria-label="${t("关闭","閉じる")}" autofocus>×</button></header>
      <div class="cafe-screen">
        <video width="1920" height="1080" playsinline preload="none" aria-label="${t("在 Unity 咖啡厅练习口型、点咖啡和取杯","Unityのカフェで口の動きを練習し、注文してコーヒーを受け取る")}"></video>
        <button type="button" class="cafe-start" aria-label="${t("播放实机预览","実機映像を再生")}">${play}</button>
      </div>
      <div class="trailer-note"><span role="status">${t("Unity 实机 · 中文原声","Unity 実機映像 · 中国語音声")}</span>
        <a download>${t("下载视频","ダウンロード")} ↓</a></div>`;
    document.body.append(dialog);
    const video = dialog.querySelector("video");
    const start = dialog.querySelector(".cafe-start");
    const hint = dialog.querySelector('[role="status"]');
    if (link.dataset.clipTitle) {
      dialog.querySelector("h2").firstChild.data = link.dataset.clipTitle + " ";
      dialog.querySelector("h2 span").textContent = "/ " + link.dataset.time;
      start.setAttribute("aria-label","播放" + link.dataset.clipTitle + "预览");
      if (link.dataset.clipNote) {
        hint.textContent = link.dataset.clipNote;
        video.setAttribute("aria-label",link.dataset.clipAlt);
        video.width = 1280; video.height = 720;
        video.muted = true;
      }
    }
    const caption = hint.textContent;
    const url = link.href;
    dialog.querySelector("[download]").href = url;

    let loadingTimer;
    function buffering() {
      if (!link.dataset.clipTitle) return;
      clearTimeout(loadingTimer);
      loadingTimer = setTimeout(() => {
        if (dialog.open && !video.error && !video.paused && video.readyState < 3)
          hint.textContent = "视频加载中…";
      },650);
    }
    function restoreNote() {
      clearTimeout(loadingTimer);
      if (!video.error) hint.textContent = caption;
    }
    video.addEventListener("waiting",buffering,{signal});
    video.addEventListener("playing",restoreNote,{signal});
    video.addEventListener("pause",restoreNote,{signal});
    signal.addEventListener("abort",() => clearTimeout(loadingTimer),{once:true});

    // Keep the HD file off the network until the viewer chooses to play it.
    function watch() {
      if (!video.hasAttribute("src")) {
        for (const lang of ["zh","ja"]) {
          if (!link.dataset[lang]) continue;
          const track = document.createElement("track");
          track.kind = "subtitles";
          track.srclang = lang;
          track.label = lang === "zh" ? "中文" : "日本語";
          track.src = link.dataset[lang];
          track.default = lang === t("zh","ja");
          video.append(track);
        }
        // Some browsers initially disable both tracks despite the default flag.
        // Set the page language once, then respect the viewer's own CC choice.
        video.addEventListener("loadedmetadata",() => {
          for (const track of video.textTracks) {
            track.mode = track.language === t("zh","ja") ? "showing" : "disabled";
          }
        },{once:true});
        video.src = url;
      } else if (video.error) {
        video.load();
      }
      hint.textContent = caption;
      hint.parentElement.classList.remove("failed");
      video.controls = true;
      start.hidden = true;
      video.play().catch(() => {
        if (!signal.aborted && !video.error && video.paused) start.hidden = false;
      });
    }
    start.onclick = watch;
    video.onplay = () => { start.hidden = true; buffering(); };
    video.onerror = () => {
      if (signal.aborted) return;
      clearTimeout(loadingTimer);
      hint.textContent = t("加载失败，点击重试","読み込みに失敗しました。もう一度再生してください");
      hint.parentElement.classList.add("failed");
      video.controls = false;
      start.hidden = false;
    };
    link.addEventListener("click",event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (dialog.open) return;
      video.poster = link.dataset.poster;
      dialogs.open(dialog,link,"#video");
      if (!dialog.open) return;
      if (event.isTrusted) watch();
      else start.hidden = false;
    },{signal});
    dialog.onclick = event => {
      if (event.target === dialog || event.target.closest(".film-close")) dialogs.close(dialog);
    };
    dialog.onclose = () => {
      video.pause();
      if (video.readyState) video.currentTime = 0;
      video.controls = false;
    };
    signal.addEventListener("abort",() => {video.pause();dialog.remove();},{once:true});

    // A shared link opens the poster quietly and closes back to the order slip.
    function openShared() {
      if (signal.aborted || location.hash !== "#video" || history.state?.portfolioLayer || document.querySelector("dialog[open]")) return;
      history.replaceState(history.state,"","#overview");
      document.getElementById("overview").scrollIntoView({behavior:"instant"});
      link.click();
    }
    window.addEventListener("hashchange",openShared,{signal});
    if (location.hash === "#video") requestAnimationFrame(openShared);
  }

  function addCafeFilm(t,signal) {
    const reset = document.querySelector('.order-note [data-go="reset"]');
    const button = document.createElement("button");
    button.type = "button";
    button.id = "see-barista";
    button.className = "order-action";
    button.setAttribute("aria-haspopup","dialog");
    button.innerHTML = play + t("看店员出餐 · 9 秒","受け取りまでを見る · 15秒");
    reset.classList.replace("order-action","order-replay");
    reset.before(button);
    const layer = document.createElement("dialog");
    layer.id = "cafe-playback";
    layer.setAttribute("aria-labelledby","film-name");
    layer.innerHTML = `<div><header><h2 id="film-name">${t("制作与递杯","ドリンクを受け取る")}</h2><button class="film-close" type="button" aria-label="${t("关闭","閉じる")}">×</button></header>
      <video controls muted playsinline preload="none" aria-label="${t("店员磨豆、制作咖啡，把杯子放上托盘","店員が飲み物を作り、カウンターで受け取る場面")}"></video>
      <p>${t("Unity 实录 · 这里用热咖啡订单展示店员的递杯动作。","Unity PC 版の録画。受け取り動作の例で、飲み物はウェブ体験と異なります。")}</p></div>`;
    document.body.append(layer);
    const player = layer.querySelector("video");
    const slip = reset.closest("form");
    function prepareServing(){
      if (player.hasAttribute("src")) return;
      if (slip.dataset.serve) {
        player.poster = slip.dataset.servePoster;
        const track = document.createElement("track");
        track.kind = "captions"; track.srclang = "zh"; track.label = "中文";
        track.src = slip.dataset.caption; track.default = true;
        player.append(track);
        player.addEventListener("loadedmetadata",() => {
          if (track.track) track.track.mode = "showing";
        },{once:true,signal});
      }
      player.src = slip.dataset.serve || new URL("barista.mp4",clips).href;
    }
    player.addEventListener("error",()=>{
      const a = document.createElement("a");
      a.textContent=t("暂时无法播放，打开实机画面","再生できません。実機画面を見る");
      a.href = document.getElementById("unity-order").href;
      layer.querySelector("p").replaceChildren(a);
    });
    button.onclick = () => {
      window.portfolioDialog.open(layer,button);
      prepareServing();
      player.currentTime = 0;
      player.play().catch(()=>{});
    };
    layer.onclick = e => {
      if(e.target === layer || e.target.closest(".film-close")) window.portfolioDialog.close(layer);
    };
    layer.onclose = () => player.pause();
    signal.addEventListener("abort",()=>{player.pause();layer.remove()},{once:true});
  }

  function addPreviews(signal,t) {
    // Both tap and pointer previews create their video lazily. Use the existing
    // credit line, so a version cue never covers the shot or its stop button.
    const work = document.getElementById("work");
    for (const [slug, cuts] of [
      ["ar-soul", [[0,"新版 Pato"],[70 / 30,"早期街头试拍"],[5,"新版合影"],[9,"新版回信界面"]]],
      ["ar-pressure-quest", [[0,"优化版关卡"],[2,"新版 Unity 选关"],[4,"优化版关卡 · 网页模拟"]]]
    ]) {
      const thumb = work.querySelector("#work-" + slug + " .ar-cover");
      const credit = thumb?.parentElement.querySelector(".work-proof");
      if (!credit) continue;
      const initial = credit.textContent;
      const cue = ({target}) => {
        if (target.tagName !== "VIDEO") return;
        let label = initial;
        if (!target.paused && !target.ended) {
          for (const [time,text] of cuts) if (target.currentTime >= time) label = text;
        }
        if (label !== credit.textContent) credit.textContent = label;
      };
      for (const event of ["playing","timeupdate","seeked","pause","ended","error"]) {
        thumb.addEventListener(event, cue, {capture:true,signal});
      }
    }
    // WebKit can pause at frame zero when a native loop wraps. An explicit
    // stop, leaving the card or hiding the page clears the previewing state.
    work.addEventListener("seeked",event => {
      const clip = event.target;
      if (clip.loop && clip.paused && clip.currentTime < .1 && !document.hidden &&
          clip.matches(".thumb.previewing[data-loop] video")) clip.play().catch(()=>{});
    },{capture:true,signal});
    const explicitPreview = matchMedia("(hover:none), (pointer:coarse), (prefers-reduced-motion:reduce)");
    if (!explicitPreview.matches || !("IntersectionObserver" in window)) return;
    let current;
    for (const thumb of document.querySelectorAll('#work .thumb[data-preview]')) {
      const card = thumb.closest("a");
      // The adjacent button is a separate tap target. The rest of the card
      // always opens the project on the first touch.
      const wrap = document.createElement("div");
      wrap.className = "touch-card";
      card.before(wrap);
      wrap.append(card);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "clip-toggle";
      wrap.append(button);
      const start = play + t("预览","プレビュー") + (thumb.dataset.duration ? " <small>" + thumb.dataset.duration + "</small>" : "");
      const name = card.querySelector("h3").textContent.trim();
      button.innerHTML = start;
      const label = active => button.setAttribute("aria-label", name + " " + (active ? t("结束预览","プレビューを終了") : t("播放预览","プレビューを再生")));
      label(false);
      let movie;
      function stop(){
        if (current === stop) current = null;
        movie?.pause();
        thumb.classList.remove("previewing");
        button.innerHTML = start;
        label(false);
      }
      button.onclick = () => {
        if (current === stop) return stop();
        current?.();
        current = stop;
        if (!movie) {
          movie = document.createElement("video");
          movie.playsInline = movie.muted = true;
          movie.loop = thumb.hasAttribute("data-loop") && !matchMedia("(prefers-reduced-motion:reduce)").matches;
          movie.setAttribute("aria-hidden","true");
          movie.onplaying = () => {if (!movie.paused && current === stop) thumb.classList.add("previewing");};
          movie.onended = stop;
          movie.src = thumb.dataset.preview;
          thumb.append(movie);
        }
        button.textContent = t("停止","停止");
        label(true);
        movie.currentTime = 0;
        movie.play().catch(()=>{
          if (current !== stop) return;
          stop();
          button.textContent = t("重试","再試行");
        });
      };
      const observer = new IntersectionObserver(([entry])=>{if (!entry.isIntersecting && current === stop) stop()});
      observer.observe(thumb);
      signal.addEventListener("abort",()=>{observer.disconnect();stop()},{once:true});
    }
    document.addEventListener("visibilitychange",()=>{if(document.hidden) current?.()},{signal});
  }

  function addMarkerTest(t) {
    const end = document.querySelector("#game-log .log-end");
    if(!end) return;
    const practice=end.querySelector("#log-details");
    const lead=end.querySelector("p");
    lead.textContent=t("队友想和你会合。地图上哪一个标记是「来这里」？","仲間が合流を呼びかけています。「ここに来て」の合図はどちらでしょう？");
    const point = `<svg viewBox="-34 -34 68 68" aria-hidden="true"><circle r="20" fill="currentColor" stroke="#fff" stroke-width="2"/>
       <g stroke="white" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"><circle r="4" fill="white"/>
       <path class="signal-in" d="m-14-5 5 5-5 5"/><path class="signal-in" d="m14-5-5 5 5 5"/></g><circle class="signal-ring" r="26" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
    const stop = practice ? `<svg viewBox="-34 -34 68 68" aria-hidden="true"><g class="signal-halt" stroke="white" stroke-width="2" fill="currentColor" stroke-linejoin="round"><path d="M0-24 25 20H-25Z"/><path d="M0-9v12m0 7v.5" stroke-width="4" stroke-linecap="round"/></g></svg>` : `<svg viewBox="-34 -34 68 68" aria-hidden="true"><g class="signal-halt"><path d="M-9-21H9L21-9V9L9 21H-9L-21 9V-9Z" stroke="#fff" stroke-width="2" fill="currentColor"/>
       <path d="M-7-7 7 7m0-14L-7 7" stroke="white" stroke-width="4" stroke-linecap="round"/></g></svg>`;
    const game=document.createElement("div");
    game.className="signals";
    game.innerHTML=`<div class="signal-map">
      <svg class="signal-town" viewBox="0 0 540 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <pattern id="field-grid" width="27" height="27" patternUnits="userSpaceOnUse"><path d="M27 0H0V27" stroke="#e6eee1" stroke-opacity=".13" fill="none"/></pattern>
          <pattern id="town" width="96" height="72" patternUnits="userSpaceOnUse">
           <g fill="#4e6662"><rect width="62" height="23" rx="3"/><rect y="30" width="37" height="32" rx="3"/><rect x="45" y="30" width="41" height="32" rx="3"/><rect x="68" width="18" height="23" rx="3"/></g>
          </pattern>
        </defs>
        <path fill="#34534d" d="M0 0H540V180H0Z"/><path fill="#496955" d="M0 170Q40 40 190 140L240 180H0M355 0Q357 38 463 52L540 40V0"/>
        <path fill="url(#town)" transform="rotate(-18 112 72)" d="M-30-72H180V120H-30Z"/>
        <path fill="url(#town)" transform="rotate(15 404 150)" d="M318 69H610V233H318Z"/>
        <path fill="none" stroke="#71999e" stroke-width="58" d="M180-20C148 90 398 32 323 203"/>
        <path fill="none" stroke="#316173" stroke-width="51" d="M180-20C148 90 398 32 323 203"/>
        <g stroke="#aba990" stroke-width="9" fill="none"><path d="M-10 161 164 111L307 96 430 40 550 68M98-20 155 111 183 198M365-8 374 65 342 186"/></g>
        <path d="M-10 161 164 111 307 96 430 40 550 68" fill="none" stroke="#fff5ce" stroke-dasharray="5 5" stroke-width="1.5"/>
        <path d="M0 0H540V180H0Z" fill="url(#field-grid)"/>
      </svg><button type="button"></button><button type="button"></button>
      </div><div class="signal-caption"><p aria-live="polite"></p><button type="button">${t("再来一次","もう一度")}</button></div>`;
    end.append(game);
    if(practice)end.append(practice);
    const buttons=[...game.querySelectorAll(".signal-map button")], feedback=game.querySelector("p"), retry=game.querySelector(".signal-caption button");
    let correct=0;
    function setup(){
      game.classList.remove("solved");
      feedback.textContent=t("看形状和节奏，选一个标记。","形と動きから一つ選んでください。");
      retry.hidden=true;
      buttons.forEach((b,i)=>{
        const join=i===correct;
        b.className=join ? "join" : "halt";
        b.setAttribute("aria-label",(i?"B · ":"A · ")+(join?t("向内收拢的圆形","中心に集まる丸印"):t("向外扩开的三角形","短く点滅する八角形")));
        b.innerHTML=(join?point:stop)+`<span>${i?"B":"A"}</span>`;
        b.onclick=()=>{
          game.classList.add("solved");
          buttons.forEach((pin,j)=>{
            const note=j===correct?t("来这里","集合"):t("别过去","進入禁止");
            pin.querySelector("span").textContent=note;
            pin.setAttribute("aria-label",note);
          });
          feedback.textContent=(join?t("猜对了。","正解。"):t("这个是提醒你停下。","こちらは「止まって」の合図。"))+t("圆环向内收，表示集合。三角向外扩，提醒队友避开这里。","丸印は内側へ動いて集合を促し、八角形と短く点滅するバツは停止を促します。色がなくても見分けられます。");
          retry.hidden=false;
        };
      });
    }
    retry.onclick=()=>{correct=1-correct;setup();buttons[0].focus({preventScroll:true})};
    setup();
  }
})();
