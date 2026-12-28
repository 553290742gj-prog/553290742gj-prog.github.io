(function visits(){
  const origin = new URL("../../",document.currentScript.src);
  const key = "gj-stamps-v1";
  const saved = new Set();
  const symbols = {
    cafe:`<g transform="rotate(-8 48 48)"><ellipse cx="48" cy="79" rx="40" ry="9" fill="#e4af65"/><ellipse cx="46" cy="76" rx="39" ry="7" fill="#ffe2ae"/><circle cx="73" cy="50" r="14" fill="none" stroke="#db4e17" stroke-width="8"/><path d="M13 35Q13 75 36 76H50Q71 74 71 35" fill="#f96c25"/><ellipse cx="42" cy="35" rx="29" ry="9" fill="#fff2d0"/><ellipse cx="42" cy="36" rx="24" ry="6" fill="#754430"/><path d="M25 53q3-5 6 0m12 0q3-5 6 0m-16 5q3 4 7 0" stroke="#612721" fill="none" stroke-width="3.4"/><path d="M32 21Q23 15 32 7M50 21Q40 14 49 7" stroke="#f1a039" stroke-width="5" fill="none"/></g>`,
    track:`<g transform="rotate(7 48 48)"><rect x="9" y="11" width="78" height="75" rx="15" fill="#be7639"/><rect x="9" y="8" width="78" height="72" rx="15" fill="#ffcd79"/><path d="M9 62H30C49 61 45 29 69 28H87" stroke="#b0743c" stroke-width="18" fill="none"/><path d="M9 62H30C49 61 45 29 69 28H87" stroke="#fff3ce" stroke-dasharray="2 6" stroke-width="2.5" fill="none"/><circle cx="34" cy="57" r="14" fill="#e64a20"/><circle cx="30" cy="51" r="4" fill="#ffbb72"/><path d="M21 18v21m0-21 17 6-17 6" stroke="#476055" fill="#476055" stroke-width="3"/></g>`,
    photo:`<g transform="rotate(-8 48 48)"><rect x="10" y="7" width="76" height="82" rx="5" fill="#e9d3a4"/><rect x="10" y="5" width="76" height="81" rx="5" fill="#ffefca"/><path fill="#9dd3dc" d="M16 11h64v58H16Z"/><path fill="#cb6033" d="M16 32h64v37H16z"/><path fill="#743e2f" d="M22 40h52v29H22z"/><path d="M16 22H80V34H16Z" fill="#fff2d7"/><path d="M22 22v12m14-12v12m14-12v12m14-12v12m12-12v12" stroke="#fb6b27" stroke-width="7"/><rect x="26" y="36" width="44" height="30" rx="9" fill="#ffc52c"/><rect x="31" y="40" width="34" height="19" rx="6" fill="#20344c"/><path stroke="#f9ffff" stroke-width="4" d="M41 46v5m13-5v5"/><circle cx="48" cy="32" r="5" fill="#ff7730"/><path d="M37 77h22" stroke="#e26b29" stroke-width="3"/></g>`,
    medal:`<path fill="#447f78" d="M15 6h28l21 42H36Z"/><path fill="#76a69e" d="M81 6H53L32 48h28Z"/><path stroke="#fedf91" stroke-width="4" d="M22 9l14 28M74 9 60 37"/><circle cx="48" cy="58" r="33" fill="#ec892f"/><circle cx="48" cy="55" r="32" fill="#ffcb54"/><circle cx="48" cy="55" r="26" fill="#ffb542" stroke="#fff1ac" stroke-width="2"/><path fill="#fff1bf" d="M31 52V38L41 45Q48 43 54 45L65 38V55Q66 72 48 72Q28 72 31 52Z"/><path d="M37 55q3-5 6 0m10 0q3-5 6 0m-14 5q3 4 6 0" stroke="#803b21" fill="none" stroke-width="3"/>`,
    rhythm:`<g transform="rotate(14 48 48)"><circle cx="48" cy="48" r="41" fill="#253043"/><circle cx="48" cy="48" r="34" stroke="#555e69" stroke-width="2" fill="none"/><circle cx="48" cy="48" r="27" stroke="#555e69" stroke-width="2" fill="none"/><circle cx="48" cy="48" r="18" fill="#ff622d"/><circle cx="48" cy="48" r="5" fill="#ffdaa7"/><path d="M18 45A30 30 0 0 1 36 20M60 76Q76 68 78 54" stroke="#eae4d5" opacity=".7" fill="none" stroke-width="4"/></g><path d="M76 4l4 13 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#ffac24"/>`,
    bell:`<g transform="rotate(-11 48 48)"><circle cx="48" cy="79" r="10" fill="#b55723"/><circle cx="48" cy="20" r="10" fill="none" stroke="#d5791b" stroke-width="6"/><path d="M13 72Q21 61 21 45Q22 20 48 20Q74 20 75 45Q75 61 83 72Z" fill="#ffbb35"/><path d="M48 20Q75 26 75 48L81 68H66Q67 35 48 20Z" fill="#e8871a"/><rect x="10" y="67" width="76" height="12" rx="6" fill="#ffce62"/><path d="M32 47Q33 36 42 32" stroke="#fff2b9" stroke-width="6" fill="none"/><path d="M8 42Q6 28 15 18M88 42Q90 28 81 18" stroke="#e46723" stroke-width="4" fill="none"/></g>`
  };
  const ids = Object.keys(symbols);
  const arrow = '<svg aria-hidden="true" class="arrow" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg>';
  // Only stickers earned since the last look at the album need to land.
  const fresh = new Set();
  const icon = id => `<svg aria-hidden="true" viewBox="0 0 96 96" stroke-linecap="round" stroke-linejoin="round">${symbols[id]}</svg>`;
  let persistent=true;
  function read() {
    try {
      const list=JSON.parse(localStorage.getItem(key)||"[]");
      if(Array.isArray(list)) for(const id of ids) if(list.includes(id)) saved.add(id);
    } catch { persistent=false; }
  }
  read();
  function stamp(id){
    if(!ids.includes(id))return false;
    read();
    if(saved.has(id))return false;
    saved.add(id);
    fresh.add(id);
    try {localStorage.setItem(key,JSON.stringify([...saved]))}catch{persistent=false}
    return true;
  }
  function mount(signal){
    const ja = document.documentElement.lang==="ja";
    const text = (zh,jp) => ja?jp:zh;
    const base = new URL(ja?"ja/":"./",origin);
    const ref = file=>new URL(file,base).href;
    const on = (node,event,fn)=>node.addEventListener(event,fn,{signal});
    const layers=window.portfolioDialog;
    const menu=document.getElementById("menu");
    const get = s=>document.querySelector(s);
    const controls=document.createElement("div");
    controls.className="visit-tools";
    controls.innerHTML=`<button type="button" id="menu-minute" aria-haspopup="dialog"><span>60${text(" 秒","秒")}</span>${text("认识我","で自己紹介")}</button>
      <button type="button" id="menu-stamps" aria-haspopup="dialog">${text("工作室收藏册","スタジオ手帳")} <span class="earned-count"></span></button>`;
    menu.querySelector("nav").after(controls);
    if(!ja){
      const option=document.createElement("button");
      option.type="button";option.className="data-choice";
      option.setAttribute("role","switch");option.setAttribute("aria-label","省流浏览");
      option.innerHTML='<span>省流浏览<small>按需加载房间动效，关闭悬停视频</small></span><i aria-hidden="true"></i>';
      menu.append(option);
      const update=()=>option.setAttribute("aria-checked",String(window.portfolio.lite()));
      option.onclick=e=>{e.stopPropagation();window.portfolio.setLite(!window.portfolio.lite())};
      document.addEventListener("gj:data",update,{signal});
      update();
    }
    const info={
      cafe:[text("冰咖啡","アイスティー"),text("在咖啡店改好订单","注文を直して確定"),"projects/bread-cafe.html#overview",
        text("只改冷热就能确认订单。我想让练习者在被听错时，依然可以按自己的节奏把话说完。","温度だけを直して注文を確定できます。聞き違いがあっても、自分のペースで伝えられるようにしました。")],
      track:[text("弯弯轨道","カーブの道"),text("拼好轨道并试跑","コースをつないで試走"),"projects/speechplay.html#playable",
        text("同一块底板，换两段弯轨就能改变路线。带练的老师可以先观察再调整，孩子不用从头再来。","同じ台でも、カーブを組み替えれば別のコースになります。様子を見ながら難易度を変えられます。")],
      photo:[text("街角合影","街角の一枚"),text("找到向导，拍下照片","ガイドを見つけて撮影"),"projects/ar-soul.html#playable",
        text("试拍时有人担心寻宝太难。我把跟 Pato 合影单独算作一项任务，拍完就能结束。","ガイドを撮るだけで今日の探索は完了。外出と交流を別々にして、好奇心だけで最初の一歩を踏み出せるようにしました。")],
      medal:[text("小猫奖章","子猫のメダル"),text("完成任意一条赛道","ボールでゴール"),"projects/ar-pressure-quest.html#playable",
        text("第一版接的是压力传感器，力度到 300 才能动。刚才这版用长按模拟力度，轻轻推也能前进。","ここでは長押しで動かしました。実機ではセンサーの値をボールの動きに置き換え、力を入れた結果が目で分かるようにしました。")],
      rhythm:[text("一个八拍","8ビート"),text("跟着节拍玩一轮","8拍のリズムに挑戦"),"index.html#track-dance"],
      bell:[text("午夜铃声","真夜中のベル"),text("Play 下连敲三次桌铃","Play で卓上のベルを3回"),"index.html#top"]
    };
    const menuAlbum=get("#menu-stamps"), menuMinute=get("#menu-minute");
    const board=get('[data-object="board"]');
    if(board)board.id ||= "pin-board";
    function makeDialog(id){
      const dlg=document.createElement('dialog');
      dlg.id=id;
      dlg.className="gj-sheet";
      dlg.setAttribute("aria-labelledby",id+"-title");
      document.body.append(dlg);
      on(dlg,"click",e=>{
        if(e.target===dlg || e.target.closest(".sheet-x"))layers.close(dlg);
        const link=e.target.closest("a[data-route]");
        if(!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
        // Project links keep their place in history, including the open brief.
        if(link.dataset.route==="project")return;
        e.preventDefault();
        const url=new URL(link.href);
        const action=link.dataset.route;
        layers.close(dlg,()=>{
          const special = action==="rhythm"||action==="bell";
          if(special){
            const activate=()=>{
              if(action==="bell"){
                get('[data-mode="dark"]')?.click();
                const bell=get('[data-object="bell"]');
                bell?.focus({preventScroll:true});
                if(bell && bell.getAttribute("aria-pressed")!=="true"){
                  bell.dataset.nudge=text("连敲三次","ベルを3回");
                  bell.classList.add("suggested-prop");
                  const done=()=>bell.classList.remove("suggested-prop");
                  const hide=setTimeout(done,10000);
                  bell.addEventListener("click",()=>{clearTimeout(hide);done()},{once:true,signal});
                }
              }else{
                const start=get("#open-rhythm");
                start?.scrollIntoView({behavior:"instant",block:"center"});
                start?.click();
              }
            };
            if(get("#work")){
              if(action==="bell"){
                window.scrollTo({top:0,behavior:"instant"});
                window.portfolio.remember(get("#top"),"#top");
              }
              activate();
              return;
            }
            window.addEventListener("portfolio:show",activate,{once:true});
          }
          window.portfolio.go(url.href);
        });
      });
      return dlg;
    }
    const closeHTML=`<button class="sheet-x" type="button" aria-label="${text("关闭","閉じる")}" autofocus>×</button>`;
    const sheet=makeDialog("studio-book"),brief=makeDialog("quick-cv");
    function restoreCount(){
      document.querySelectorAll(".earned-count").forEach(label=>{
        const was=label.textContent;
        label.textContent=saved.size+" / 6";
        if(was && was!==label.textContent && label.getClientRects().length && !matchMedia("(prefers-reduced-motion:reduce)").matches){
          label.animate?.([{scale:"1"},{scale:"1.11",offset:.4},{scale:"1"}],{duration:290,easing:"ease-out"});
        }
      });
    }
    function fillBook(){
      const all=saved.size===ids.length;
      sheet.innerHTML=`<div class="book-paper">
        <div class="sheet-bar"><span>GJ &nbsp; / &nbsp; STUDIO COLLECTION</span>${closeHTML}</div>
        <header><h2 id="studio-book-title">${text("工作室收藏册","スタジオ手帳")}<i>.</i></h2><span class="earned-count">${saved.size} / 6</span></header>
        <p>${all ? text("六枚贴纸集齐了，窗外的天也刚好暗下来。","6枚そろった頃、窓の外はすっかり夕暮れ。") : text("点一枚贴纸，去完成对应的小体验。集齐六枚，会收到一张来自东京的明信片。","シールを選んで体験へ。6枚集めると、東京からのポストカードが届きます。")}</p>
        <div class="book-tiles">${ids.map((id,i)=>`<a class="book-entry${saved.has(id)?" got":""}${fresh.has(id)?" new-stamp":""}" data-route="${id}" href="${ref(info[id][2])}">
          <span class="stamp-index" aria-hidden="true">0${i+1}</span>
          ${icon(id)}<b>${info[id][0]}</b><small>${saved.has(id)?text("已收集","獲得済み")+" ✓":info[id][1]}</small>
        </a>`).join("")}</div>
        ${all?`<button class="post-open" type="button">${text("拆开我的明信片","ポストカードを開く")} ${arrow}</button>`:""}
        <div class="book-foot">${persistent?text("进度保存在这个浏览器里","記録はこのブラウザに保存されます"):text("当前浏览器只支持临时记录","この画面を閉じると記録は失われます")}</div></div>`;
      fresh.clear();
      const show=sheet.querySelector(".post-open");
      if(show)show.onclick=()=>{
        const postcard=new URL("assets/keepsakes/tokyo-dusk.jpg",origin).href;
        sheet.innerHTML=`<div class="book-paper post-view"><div class="sheet-bar"><button class="post-prev" type="button">← ${text("收藏册","手帳")}</button>${closeHTML}</div>
          <img src="${postcard}" width="1632" height="1188" alt="${text("东京黄昏，橘猫和吐司靠在一起。","夕暮れの東京。寄り添う茶トラとトースト。")}">
          <h2 id="studio-book-title">${text("谢谢你来我的工作室。","遊びに来てくれて、ありがとう。")}</h2>
          <a href="${postcard}" class="post-open" download="Tokyo-at-dusk.jpg">${text("保存明信片","ポストカードを保存")} ${arrow}</a></div>`;
        sheet.scrollTop=0;
        const prev=sheet.querySelector(".post-prev");
        prev.onclick=()=>{fillBook();sheet.querySelector(".post-open").focus()};
        prev.focus({preventScroll:true});
      };
    }
    const about=get(".about-side");
    if(about){
      const hero=get("#hero-minute");
      hero.hidden=false;
      hero.onclick=()=>openSheet(brief,hero);
      const short=document.createElement("button");
      short.className="quick-start";short.id="read-minute";short.type="button";
      short.setAttribute("aria-haspopup","dialog");
      short.innerHTML=`<span>60${text(" 秒","秒")}</span>${text("认识我","で自己紹介")} ${arrow}`;
      about.querySelector("h3").after(short);
      short.onclick=()=>openSheet(brief,short);
    }
    function fillBrief(){
      const projects=[
        ["BREAD CAFE","projects/bread-cafe.html#overview",text("访谈时，有人说怕让店员等太久。我在 Unity 里做了间咖啡店，点单中途可以停一停，也能改用文字。","「少し待って」と伝えると、店員が応じます。注文を最初からやり直さず、温度だけ直せる画面を Unity で試作しました。")],
        ["SPEECHPLAY",text("projects/speechplay.html#teacher-desk","projects/speechplay.html#playable"),text("我把纸板粘的赛道换成了带插槽的木轨，老师可以当场改弯道，回头再比较两次的停点。","紙で試した後、カーブを組み替えられる木製コースを作りました。練習を記録するアプリも設計しました。")],
        ["Style Draw",text("ai/style-draw.html#frame-7","ai/style-draw.html#frame-6"),text("我独立设计和开发了活动后台和手机端。跑 14 条测试时，有一条的中奖率加起来有 110%。","運営画面とスマホ版を一人で設計し、Claude Code で実装しました。公開前にルール変更の結果を確認できます。")]
      ];
      const strengths = ["用户研究与交互","软硬件协同","界面设计与开发"];
      const mini = i => ja ? "" : `<img width="108" height="82" src="${ref("assets/samples/"+["cafe","track","draw"][i]+".webp")}" decoding="async" alt="">`;
      const cv = menu.querySelector(".cv-link");
      const downloadIcon = ja ? arrow : '<svg aria-hidden="true" class="arrow brief-down" viewBox="0 0 24 24"><path d="M12 2v15m-7-7 7 7 7-7M3 21h18"/></svg>';
      const portfolio = menu.querySelector(".documents .download:not(.cv-link)");
      brief.innerHTML=`<div class="book-paper${ja?"":" brief-paper"}"><div class="sheet-bar"><span>GUO JUN &nbsp; / &nbsp; 60 SEC.</span>${closeHTML}</div>
      <header><h2 id="quick-cv-title">${text("你好，我是郭骏","はじめまして、郭 駿です")}<i>。</i></h2></header>
      <p>${text("东京造形大学媒体设计硕士在读，正在寻找国内 UI/UX 与交互设计实习。","東京造形大学大学院の修士課程でメディアデザインを学んでいます。Figma、Unity、コードを使い、調査で得た気づきを形にしています。UI/UX・インタラクションデザインのインターンを希望しています。")}${ja?"":`<a class="brief-ui" id="brief-ui" data-route="project" data-origin="个人介绍" href="${ref("ui.html")}">试试 3 个界面 ${arrow}</a>`}</p>
      <div class="brief-list">${projects.map(([title,url,copy],i)=>`<a id="brief-project-${i}" data-route="project" data-origin="${text("个人介绍","自己紹介")}" href="${ref(url)}">${mini(i)}<b>${title}${ja?"":'<small>'+strengths[i]+'</small>'}</b><span>${copy}</span>${arrow}</a>`).join("")}</div>
      <p class="brief-honors">${text("2023 中国用户体验大赛 · 全国总决赛一等奖<br>2025 蓝桥杯交互设计（UI）· 省赛一等奖、国赛三等奖","2023 中国ユーザーエクスペリエンスコンテスト 全国決勝一等賞<br>2025 藍橋杯 UI デザイン部門 省大会一等賞・全国大会三等賞")}</p>
      <div class="brief-links">
        <a class="download" href="${cv.href}" download aria-label="${text("下载一页简历 PDF","略歴 PDF をダウンロード")}">${text("一页简历","略歴")}<span> PDF</span> ${downloadIcon}</a>
        <a class="download" href="${portfolio.href}" download aria-label="${text("下载 16 页作品集 PDF","作品集 PDF をダウンロード、16ページ")}">作品集<span> PDF</span> ${downloadIcon}</a>
        <a href="mailto:553290742gj@gmail.com">553290742gj@gmail.com ${arrow}</a>
      </div></div>`;
    }
    function openSheet(dlg,trigger){
      if(dlg.open || !trigger || signal.aborted)return;
      get("#stamp-flash")?.remove();
      if(dlg===sheet){read();fillBook()}else fillBrief();
      layers.open(dlg,trigger,dlg===sheet?"#stamps":"#minute");
      const savedLayer=history.state?.portfolioLayer;
      dlg.scrollTop=savedLayer?.scrollTop||0;
      if(savedLayer?.focusId){
        const selected=document.getElementById(savedLayer.focusId);
        if(dlg.contains(selected))selected.focus({preventScroll:true});
      }
    }
    for(const [el,dlg] of [[menuAlbum,sheet],[menuMinute,brief]]){
      el.onclick=e=>{
        e.stopPropagation();
        if(menu.open)layers.close(menu,()=>openSheet(dlg,el));
        else openSheet(dlg,el);
      };
      on(dlg,"layer:closed",()=>{if(document.activeElement===document.body)get("#open-menu").focus({preventScroll:true})});
    }
    on(document,"gj:album",e=>openSheet(sheet,e.detail));
    const launch=(hash)=>{
      if(history.state?.portfolioLayer || document.querySelector("dialog[open]"))return;
      const el=hash==="#minute"?menuMinute:hash==="#stamps"?menuAlbum:null;
      if(!el)return;
      history.replaceState(history.state,"",location.pathname+location.search);
      el.click();
    };
    on(window,"hashchange",()=>launch(location.hash));
    if(location.hash==="#minute"||location.hash==="#stamps")requestAnimationFrame(()=>{if(!signal.aborted)launch(location.hash)});
    restoreCount();
    on(window,"pageshow",()=>{read();restoreCount()});
    on(window,"storage",e=>{if(e.key===key){read();restoreCount();if(sheet.open)fillBook()}});
    let timer;
    function dismissFlash(btn){
      if(!btn?.isConnected || btn.classList.contains("leaving"))return;
      clearTimeout(timer);
      btn.classList.add("leaving");
      if(!btn.animate||matchMedia("(prefers-reduced-motion:reduce)").matches){btn.remove();return}
      const fade=btn.animate([{opacity:1,translate:"0 0"},{opacity:0,translate:"0 8px"}],{duration:150,easing:"ease-in",fill:"forwards"});
      fade.finished.then(()=>btn.remove(),()=>btn.remove());
    }
    on(document,"keydown",e=>{
      if(e.key!=="Escape"||e.defaultPrevented||get("dialog[open]"))return;
      const btn=get("#stamp-flash");
      if(!btn)return;
      if(document.activeElement===btn)(get("#see-stamps")||get("#open-menu"))?.focus({preventScroll:true});
      dismissFlash(btn);
    });
    function flash(id){
      const btn=document.createElement("button");
      btn.id="stamp-flash";btn.setAttribute("aria-live","polite");
      btn.setAttribute("aria-haspopup","dialog");
      get("#stamp-flash")?.remove();
      btn.type="button";
      btn.innerHTML=icon(id)+`<span>${saved.size===6?text("集齐了，打开明信片","6枚達成！手帳を開く"):text("收到贴纸 · ","シール獲得 ・ ")+info[id][0]}</span><small class="earned-count">${saved.size} / 6</small>`;
      btn.onclick=()=>openSheet(sheet,menuAlbum);
      document.body.append(btn);
      const arm=delay=>{
        clearTimeout(timer);
        timer=setTimeout(()=>{
          if(document.activeElement!==btn&&(!matchMedia("(hover:hover)").matches||!btn.matches(":hover")))dismissFlash(btn);
        },delay);
      };
      btn.onblur=btn.onmouseleave=()=>arm(900);
      arm(4500);
    }
    function note(id){
      const anchor=get(id==="cafe"?".counter-caption":"#playable");
      if(!anchor || get(".reason-note"))return;
      const box=document.createElement("aside");
      box.className="reason-note";
      box.innerHTML=`${icon(id)}<div><b>${text("为什么这样设计","デザインの意図")}</b><p>${info[id][3]}</p></div><button type="button" id="see-stamps">${text("收藏册","手帳")} <span class="earned-count">${saved.size} / 6</span> ${arrow}</button>`;
      anchor.after(box);
      box.querySelector("button").onclick=e=>openSheet(sheet,e.currentTarget);
    }
    on(document,"gj:earned",e=>{
      // A full-page AR capture may have already safely recorded this sticker.
      const arrival=e.detail?.arrival===true;
      const id=arrival?e.detail.id:e.detail;
      if(!ids.includes(id))return;
      const added=stamp(id);
      if(arrival)fresh.add(id);
      restoreCount();
      if(info[id][3])note(id);
      if(id==="rhythm"){
        const dialog=get("#rhythm");
        let unlock=dialog.querySelector(".beat-sticker");
        if(!unlock){
          unlock=document.createElement("button");
          unlock.type="button";unlock.className="beat-sticker";
          unlock.onclick=()=>layers.close(dialog,()=>openSheet(sheet,menuAlbum));
          dialog.append(unlock);
        }
        unlock.innerHTML=icon(id)+text("查看收藏册","手帳を見る")+" "+saved.size+" / 6 "+arrow;
      }else if(added||arrival)flash(id);
    });
    signal.addEventListener("abort",()=>{clearTimeout(timer);get("#stamp-flash")?.remove()},{once:true});
  }
  window.portfolio.mount(mount);
})();
