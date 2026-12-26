(function caseComparison(){
  const media = new URL("../compare/",document.currentScript.src);
  const asset = name => new URL(name+".webp",media).href;
  window.portfolio.mount(signal => {
    const proof = document.querySelector(".project-proof");
    if (!proof || proof.querySelector(".cmp-board")) return;
    const name = location.pathname.split("/").pop().split(".")[0];
    const ja = document.documentElement.lang === "ja";
    const t = (zh,jp) => ja ? jp : zh;
    const original = proof.querySelector(".proof-pic img");
    const rows = {
      "bread-cafe": ja ? [asset("cafe-early"),asset(ja ? "cafe-ja" : "cafe-zh"),t("早期界面","初期版"),t("单项修改","個別に修正")] : [asset("coffee-hot-zh"),asset("coffee-iced-zh"),"热咖啡","冰咖啡"],
      "speechplay":[(original.dataset.proofSrc || original.src).replace("-800.webp","-2000.webp"),asset("track-wood"),t("纸板模型","紙の模型"),t("木质实物","木製模型")],
      "ar-soul":[asset("guide-pencil"),asset("guide-color"),t("向导手稿","下描き"),t("上色稿","完成版")],
      "ar-pressure-quest":[asset("pressure-board"),asset("pressure-stage"),t("木板渲染","木製模型のCG"),t("早期实机","AR 実機映像")]
    };
    const data = rows[name];
    if (!data) return;
    const [before,after,first,last] = data;
    // Keep the divider between the drink and temperature fields.
    const midpoint = !ja && name === "bread-cafe" ? 61 : name === "speechplay" ? 35 : 50;
    const heading = proof.querySelector("h2");
    heading.id = "compare-title";
    proof.setAttribute("aria-labelledby",heading.id);
    const refs = document.createElement("div");
    refs.className = "cmp-ref";
    refs.append(...proof.querySelectorAll(".proof-pic"));
    heading.parentNode.append(refs);
    const board = document.createElement("div");
    board.className = "cmp-board";
    proof.dataset.pair = name;
    // The native range is the pointer, touch and keyboard target. Its track
    // spans the entire image, and the two captions reveal each full frame.
    board.innerHTML = `<div class="cmp-frame">
      <div class="cmp-pane cmp-b"><img alt="${last}" decoding="async" data-compare-src="${after}"></div>
      <div class="cmp-pane cmp-a"><img alt="${first}" decoding="async" data-compare-src="${before}"></div>
      <div class="cmp-line" aria-hidden="true"></div>
      <i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="m8 7-5 5 5 5m8-10 5 5-5 5"/></svg></i>
      <input type="range" min="0" max="100" value="50" step="1" aria-label="${t("左右拖动对比","左右にドラッグして比較")} · ${first} / ${last}">
    </div>
    <div class="cmp-select">
      <button type="button" data-cut="100"><span>A</span>${first}</button>
      <button type="button" data-cut="50">${t("拖动对比","左右で比較")}</button>
      <button type="button" data-cut="0">${last}<span>B</span></button>
    </div>`;
    const frame=board.querySelector(".cmp-frame");
    const status=document.createElement("div");
    status.className="cmp-status";
    status.setAttribute("role","status");
    const retry=document.createElement("button");
    retry.type="button";
    retry.textContent=t("重新加载","再読み込み");
    frame.append(status);
    proof.append(board);
    const range = board.querySelector("input");
    function update(n) {
      range.value = n;
      board.style.setProperty("--portion",n+"%");
      range.setAttribute("aria-valuetext",`${first} ${n}% · ${last} ${100-n}%`);
      for (const b of board.querySelectorAll("button")) {
        const cut = +b.dataset.cut;
        b.setAttribute("aria-pressed",String(cut === 50 ? n>0 && n<100 : n===cut));
      }
    }
    range.oninput = () => update(+range.value);
    function remember(){
      try {history.replaceState({...history.state,proofPosition:+range.value},"");} catch {}
    }
    range.onchange = remember;
    board.querySelectorAll("button").forEach(b=>b.onclick=()=>{update(+b.dataset.cut===50 ? midpoint : +b.dataset.cut);remember();});
    update(history.state?.proofPosition ?? midpoint);
    // Start on an explicit jump, even if layout or an intensive 3D scene
    // delays the next intersection callback. Never show a half-loaded pair.
    const pair=[...frame.querySelectorAll("img")];
    const loading=t("正在加载对比图…","比較画像を読み込み中…");
    status.textContent=loading;
    let started=false, observer;
    const check=()=>{
      if (signal.aborted || !pair.every(img=>img.hasAttribute("src") && img.complete)) return;
      const ready=pair.every(img=>img.naturalWidth);
      frame.removeAttribute("aria-busy");
      if (ready) {
        if (retry===document.activeElement) range.focus({preventScroll:true});
        status.hidden=true;
      } else {
        retry.removeAttribute("aria-disabled");
        status.replaceChildren(t("对比图加载失败","画像を読み込めませんでした"), retry);
      }
    };
    const loadPair=()=>{
      if (started || signal.aborted || board.hidden) return;
      started=true;
      observer?.disconnect();
      frame.setAttribute("aria-busy","true");
      if(retry.isConnected){
        retry.setAttribute("aria-disabled","true");
        status.firstChild.textContent=loading;
      }
      pair.forEach(img=>{
        if(img.naturalWidth) return;
        img.onerror=img.onload=check;
        const src=img.dataset.compareSrc;
        img.src=retry.isConnected ? window.portfolio.retryAsset(src) : src;
      });
    };
    retry.onclick=()=>{
      if (retry.hasAttribute("aria-disabled")) return;
      started=false;
      loadPair();
    };
    if ("IntersectionObserver" in window && !ja) {
      observer=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting))loadPair();
      },{rootMargin:"180px 0px"});
      observer.observe(board);
      const entry=document.querySelector("[data-compare-entry]");
      entry?.addEventListener("click",loadPair,{capture:true,signal});
      addEventListener("beforeprint",loadPair,{signal});
      board.addEventListener("focusin",loadPair,{once:true,signal});
      board.addEventListener("pointerdown",loadPair,{once:true,passive:true,signal});
      signal.addEventListener("abort",()=>observer.disconnect(),{once:true});
    } else loadPair();
    if(!ja&&(name==="speechplay"||name==="ar-pressure-quest")){
      journey(signal,proof,name,board,heading,refs,loadPair);
    }
    if (location.hash==="#iteration"&&!board.hidden)loadPair();
    addKey(signal, name, t, ja);
  });

  // These two cases are successive iterations. Reuse their existing comparison
  // at the appropriate stage instead of putting a second gallery on the page.
  function journey(signal,root,name,comparison,title,refs,loadPair){
    const physical=name==="speechplay",start=physical?1:3;
    const on=(e,k,f)=>e.addEventListener(k,f,{signal});
    const point=window.portfolio.progress("evolution");
    const source=new URL("../field/",media);
    const frame=(name,alt,cls="")=>`<img class="${cls}" data-file="${name}" alt="${alt}" width="960" height="540" decoding="async">`;
    const parts=[
      ["纸板","纸板上的试跑","我用纸板、吸管和小球试了三种动作。球会卡在转角，挡板的角度也得反复调。","纸板原型 · 试跑记录",
       `<div class="lane-paper">${frame("wm1-collage","纸板关卡的转动挡板、模块连接和小球位置")}${frame("wm1-process","试跑时小球停在挡板前","paper-a")}${frame("wm1-process","吹气穿过纸板轨道","paper-b")}</div>`],
      ["木质轨道","转轴和可拆挡板","拖动分隔线，看看纸板上的转轴在实物里做成了什么样。","木质关卡 · 设计渲染",
       frame("device","三块木质关卡嵌在同一块长底板上，旁边放着可替换的配件")],
      ["传感器","探头与读数","原始值 724 对应力度 299，723 对应 300。这里模拟原工程的判定逻辑。","探头结构 · 联调逻辑模拟",
       `<div class="lane-sensor">${frame("t1-diagram","探头由吹气筒、挡板、底盖和可替换插头组成")}
       <div class="lane-lab"><div role="group" aria-label="模拟联调力度"><button type="button" data-signal="299" aria-pressed="true">299</button><button type="button" data-signal="300" aria-pressed="false">300</button></div>
       <output aria-live="polite">1023 − 724 = 299</output><span class="lane-state">未达门槛</span></div></div>`],
      ["Unity AR","木板与森林关卡","早期实机用 Vuforia 识别木板，挡板上叠着树桩。重做森林关时，我把树桩换成了三道横杆。","早期 Unity 实机录屏",
       frame("pressure-stage","Unity 的 AR 原型中，木板上叠着森林关卡和力度显示")],
      ["手机实景","在桌面上放置赛道","优化后的赛道可以直接放在桌面上。网页版用长按模拟压力，松手就停。","新版网页 · 模拟取景",
       `<div class="lane-live">${frame("forest","森林赛道和三道横杆的模型渲染图")}${frame("live-forest","手机网页实景中的森林赛道、口型示范和模拟压力条")}</div>`]
    ];
    // The AR case has its own adjustable raw-input test in the development notes.
    if(!physical)parts[2]=["传感器","吹气筒里的挡板","橙色挡板装在吹气筒内。筒身两端分别是可替换的插头和封闭的底盖。","探头零件 · 结构示意",
      frame("t1-diagram","吹气筒、挡板、底盖和可替换插头的装配关系","lane-exploded")];
    const text=title.parentNode;
    root.classList.add("evolution");
    text.classList.add("lane-intro");
    const header=text.querySelector(".kicker");
    const copy=text.querySelector("p");
    copy.setAttribute("aria-live","polite");
    const steps=document.createElement("nav");
    steps.className="lane-steps";
    steps.setAttribute("aria-label","从实体关卡到手机实景的五步迭代");
    steps.innerHTML=parts.map((entry,i)=>`<button type="button" aria-pressed="false" id="evolution-${i+1}"><small>0${i+1}</small>${entry[0]}</button>`).join("");
    const wrapper=document.createElement("div");wrapper.className="lane-scene";
    const figure=document.createElement("figure");figure.hidden=true;
    root.prepend(steps);root.append(wrapper);wrapper.append(comparison,figure);
    const go=document.createElement("a");
    go.id="next-iteration";go.className="lane-next";
    go.href=physical?"ar-pressure-quest.html#iteration":"speechplay.html#iteration";
    go.dataset.origin=physical?"SPEECHPLAY":"AR 闯关";
    go.innerHTML=(physical?"继续看 AR PRESSURE QUEST":"回看 SPEECHPLAY 的实物原型")+' <span aria-hidden="true">↗</span>';
    text.append(go);
    const options=[...steps.children];
    let active=-1,raw=299;
    function simulate(value){
      raw=Number(value);
      const up=raw>=300;
      figure.querySelector(".lane-lab").classList.toggle("enabled",up);
      for(const n of figure.querySelectorAll("button"))n.setAttribute("aria-pressed",String(+n.dataset.signal===raw));
      figure.querySelector("output").textContent="1023 − "+(1023-raw)+" = "+raw;
      figure.querySelector(".lane-state").textContent=up?"允许移动":"未达门槛";
    }
    function display(i,init=false){
      if(active===i||!parts[i])return;
      active=i;root.dataset.moment=String(i+1);
      const [label,head,story,caption,art]=parts[i];
      header.textContent="原型演进　/　0"+(i+1)+" · "+label;
      title.textContent=head;copy.textContent=story;
      options.forEach((n,j)=>n.setAttribute("aria-pressed",String(i===j)));
      comparison.hidden=i!==start;refs.hidden=i!==start;
      figure.hidden=i===start;
      if(i===start){
        figure.replaceChildren();
        if(!init)loadPair();
      }
      else{
        figure.innerHTML=`<div class="lane-window">${art}</div><figcaption>${caption}</figcaption>`;
        if(i===4){
          const play=document.createElement("a");
          play.id="lane-play";
          play.href=physical?"ar-pressure-quest.html#playable":"#playable";
          if(physical)play.dataset.origin="SPEECHPLAY";
          play.innerHTML='试玩赛道 <svg aria-hidden="true" viewBox="0 0 20 20" class="arrow"><path d="M4 16 16 4M4 4h12v12"/></svg>';
          figure.querySelector("figcaption").append(play);
        }
        figure.querySelectorAll("img").forEach(img=>{
          const label=img.dataset.file;
          img.src=label==="pressure-stage"?asset(label):label==="forest"?new URL("../ar/forest.webp",media).href:new URL(label+".webp",source).href;
          img.onerror=()=>{if(img.isConnected){figure.classList.add("lane-error");figure.querySelector("figcaption").firstChild.nodeValue="图片暂时未载入，文字与下方原稿仍可阅读。"}};
        });
        figure.classList.remove("lane-error");
        if(i===2&&physical)simulate(raw);
      }
      if(!init){
        point.save({step:i,raw});
        if(!matchMedia("(prefers-reduced-motion:reduce)").matches){
          [title,copy,wrapper].forEach(el=>el.animate?.([{opacity:.52,translate:"0 4px"},{opacity:1,translate:"0 0"}],{duration:250,easing:"cubic-bezier(.17,.75,.2,1)"}));
        }
      }
    }
    on(figure,"click",e=>{
      const n=e.target.closest("[data-signal]");
      if(!n)return;
      simulate(n.dataset.signal);point.save({step:active,raw});
    });
    for(const [i,btn]of options.entries()){
      on(btn,"click",()=>display(i));
      on(btn,"keydown",e=>{
        const key={ArrowLeft:-1,ArrowRight:1,Home:-i,End:parts.length-i-1}[e.key];
        if(key==null)return;
        e.preventDefault();
        const j=(i+key+parts.length)%parts.length;
        display(j);options[j].focus({preventScroll:true});
      });
    }
    if(point.saved?.raw===300)raw=300;
    display(Number.isInteger(point.saved?.step)&&parts[point.saved.step]?point.saved.step:start,true);
  }

  // Each pair points to actual content on the corresponding 16:9 original
  // board. The cues move with its existing zoom, pinch and pan transforms.
  function addKey(signal, name, t, ja) {
    const viewer = document.querySelector("#viewer");
    if (!viewer) return;
    const guide = {
      "bread-cafe": {
        7:[[11,34,"左列列出四种交流顾虑。","左の列に会話の不安を四つ整理。"],[71,34,"右列对应每种顾虑的界面回应。","右の列はそれぞれに対応する画面の工夫。"]],
        15:ja ? [[24,63,"点饮品或冷热，只改听错的那项。","飲み物と温度は別々に修正できます。"],[76,61,"指菜单上的图，也可以完成选择。","メニューの絵を指しても選べます。"]] : [[21.5,55.5,"先记下咖啡，再选冷热。","コーヒーをメモに残してから温度を選びます。"],[67.5,58,"点温度旁的铅笔，保留已经选好的饮品。","温度の横の鉛筆を押せば、飲み物はそのままです。"]],
        16:ja ? [[20,40,"先看口型，准备好再继续。","口の動きを見て、自分のペースで再開。"],[73,50,"回顾刚才的停顿，从这里再试。","待ってもらった場面からやり直せます。"]] : [[13.5,39,"可以慢放口型，准备好再试说。","口の動きをゆっくり見てから練習できます。"],[69.5,47.5,"取杯后可以留在店里，也可以换个练习。","受け取った後は店に残ることも、別の練習を選ぶこともできます。"]]
      },
      speechplay: {
        13:[[27,52,"纸板和小球先验证关卡能否跑通。","紙のコースとボールで動きを確かめます。"],[59,40,"试跑时分别观察唇力、舌力和呼吸。","唇・舌・息に合わせ、三つの動きを試作。"]],
        14:[[15,37,"对照三种动作，测试纸板装置。","上段で唇・舌・息の仕組みを検証。"],[63,69,"实测过程暴露出难度调整的需求。","下段は試作機を使い、難易度を見直す様子。"]],
        18:[[22,23,"替换探头，让一个底座支持多种动作。","先端を替えて、複数の動きに対応。"],[69,65,"达到设定值，探头停止振动。","設定値に届くと、先端の振動が止まります。"]],
        25:[[16,34,"移动障碍，重新安排小球路线。","障害物を移動してコースを変更。"],[61,77,"老师可在应用里查看这次尝试。","指導者はアプリで今回の記録を確認。"]]
      },
      "ar-soul":{
        13:[[12,27,"掌机的屏幕变成了向导的脸。","携帯ゲーム機の画面をガイドの顔に。"],[69,65,"线框图展示了任务的基本流程。","画面の構成と操作の流れを示すワイヤー。"]],
        14:[[34,16,"向导参与了户外试拍。","屋外でガイドと一緒に撮影をテスト。"],[56,19,"从角色手稿继续到建模与 AR 测试。","スケッチから立体化、AR の実装へ。"]],
        15:[[15,60,"先独自出门，和虚拟向导拍照。","一人で出かけ、ガイドと記念撮影。"],[68,59,"想再多接触一点，可选志愿任务。","地域の活動に参加する選択肢もあります。"]],
        16:[[28,61,"给路过的人留下一封鼓励信。","通りかかった人に励ましの手紙を残す。"],[77,47,"收集任务卡，再合成自己的宝物。","集めたカードを組み合わせて宝物に。"]]
      },
      "ar-pressure-quest":{
        12:[[23,57,"按需要排列三张关卡卡片。","三つのステージを好きな順に並べます。"],[70,47,"到达终点后出现动物奖章。","ゴールすると動物のメダルが現れます。"]],
        13:[[21,53,"赛道上同时显示任务和口型。","コースと同じ画面に目標と口の動きを表示。"],[71,55,"三行图示对应动作、力度和小球反馈。","口の形、力の強さ、ボールの反応を対比。"]],
        14:[[19,66,"先选关，再扫描木质关卡。","順番を決めて木のボードをスキャン。"],[80,46,"过关领取奖章，继续下一关。","メダルを受け取って、次のステージへ。"]]
      }
    }[name];
    const picture = viewer.querySelector(".lb-stage img");
    const pages = [...document.querySelectorAll(".pages a[data-lb]")];
    // Match by page position, since a chapter may use #chN instead of #pN.
    const getNotes = () => guide[pages.findIndex(a=>a.href===picture.src)+1];
    const key = document.createElement("aside");
    key.className = "cmp-notes";
    key.hidden = true;
    const sides=viewer.querySelector(".lb-parts");
    key.innerHTML = `<button type="button" aria-controls="cmp-notes-panel" aria-expanded="false">${t("图注","解説")}</button>
      <div id="cmp-notes-panel" hidden aria-live="polite"></div>`;
    viewer.append(key);
    const button = key.querySelector("button");
    const panel = key.lastElementChild;
    button.setAttribute("aria-label",t("查看中文图注","日本語の解説"));
    const dots = [1,2].map(n=>{
      const dot=document.createElement("span");
      dot.className="cmp-point";
      dot.textContent=n;
      dot.setAttribute("aria-hidden","true");
      dot.hidden=true;
      viewer.querySelector(".lb-stage").append(dot);
      return dot;
    });
    let lines,explicit,request;
    function position(){
      if(!lines||panel.hidden||!viewer.open) return;
      const rect=picture.getBoundingClientRect();
      lines.forEach(([x,y],i)=>{
        const dx=rect.left+x*rect.width/100;
        const dy=rect.top+y*rect.height/100;
        dots[i].style.transform=`translate(${dx}px,${dy}px) translate(-50%,-50%)`;
      });
    }
    function follow(){
      request=0;
      position();
      if(!panel.hidden && viewer.open && picture.getAnimations().length) request=requestAnimationFrame(follow);
    }
    function schedule(){
      if(!request && !panel.hidden && viewer.open) request=requestAnimationFrame(follow);
    }
    function toggle(open){
      panel.hidden=!open;
      button.setAttribute("aria-expanded",String(open));
      dots.forEach(el=>el.hidden=!open);
      if(open) {position();schedule();}
    }
    function refresh(){
      lines=getNotes();
      key.hidden=!viewer.open || !lines;
      if(key.hidden) {toggle(false);return;}
      const split = matchMedia("(max-width:760px) and (orientation:portrait)").matches && sides;
      panel.replaceChildren(...lines.map(([x,,zh,jp],i)=>{
        const item=document.createElement(split ? "button" : "p");
        item.textContent=(i+1)+"   "+t(zh,jp);
        if(split) {
          item.type="button";
          item.dataset.jump=x<50 ? "left" : "right";
          item.onclick=()=>sides.querySelector('[data-side="'+item.dataset.jump+'"]').click();
        }
        return item;
      }));
      const fitted=innerWidth<540 && innerHeight-1.125*innerWidth>385;
      toggle(explicit ?? (ja && fitted));
    }
    button.onclick=()=>{explicit=panel.hidden;toggle(explicit);};
    const changes=new MutationObserver(records=>{
      if(records.some(r=>r.attributeName!=="style")) refresh();
      else schedule();
    });
    changes.observe(picture,{attributes:true,attributeFilter:["src","style"]});
    changes.observe(viewer,{attributes:true,attributeFilter:["open"]});
    picture.addEventListener("load",schedule,{signal});
    viewer.addEventListener("layer:closed",()=>{explicit=undefined;},{signal});
    addEventListener("resize",refresh,{signal});
    signal.addEventListener("abort",()=>{
      changes.disconnect();
      cancelAnimationFrame(request);
    },{once:true});
  }
})();
