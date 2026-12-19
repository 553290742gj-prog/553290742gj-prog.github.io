// Both the public example and the optional task run the same order component.
// Only an explicit start in the isolated task turns on in-memory observation.
window.portfolio.mount(signal => {
  const slip = document.querySelector(".counter .order-note");
  if (!slip) return;
  bind(slip);
  slip.parentNode.querySelector(".order-fallback").hidden = true;
  if(document.getElementById("try-order"))setupOrderTrial(slip,bind,signal);
  function bind(form,trial=null){
    const ja = document.documentElement.lang === "ja";
    const panels = form.querySelectorAll("[data-step]");
    const temp = form.elements.namedItem("temp");
    const text = form.querySelector('input[type="text"]');
    const help = form.querySelector("#order-help,#trial-help");
    const hint = form.querySelector("[data-hint]");
    const prompt = hint.textContent, instruction = help.textContent;
    let step = "edit";
    // Accept familiar requests and polite endings without guessing when the
    // phrase contains a negation, two temperatures or a different drink.
    function temperature(raw) {
      if (ja) {
        const jp = raw.normalize("NFKC").replace(/[\s。，！,.!、？?~～]/g, "");
        const choice = /^(?:すみません|ごめんなさい)?(?:紅茶[はを])?(アイス|あいす|冷たい|つめたい|ホット|ほっと|温かい|暖かい|あたたかい|熱い)(?:紅茶|ティー|ティ|の|方|ほう)?(?:を|で|に)?(?:変えて|変更して|して)?(?:ください|下さい|お願いします|おねがいします|ほしいです|欲しいです|です|もらえますか|いただけますか)?$/.exec(jp);
        if (choice) return /^(?:アイス|あいす|冷たい|つめたい)$/.test(choice[1]) ? "冰" : "热";
      }
      const value = raw.normalize("NFKC").replace(/[\s。，！,.!、？?~～]/g, "")
        .replace(/換/g,"换").replace(/熱/g,"热").replace(/紅/g,"红").replace(/飲/g,"饮")
        .replace(/^(?:您好|你好)?(?:麻烦你?|麻煩你?|请|請|拜托)?(?:帮我|給我|给我)?/, "")
        .replace(/(?:谢谢你?|謝謝你?|多谢)$/, "")
        .replace(/(?:好吗|可以吗|行吗|就好|就行|吧|哦|啦|呀)$/, "");
      const match = ja ? /^(?:我)?(?:想要|想喝|想|要喝|要|喝|来)?(?:换成|换|改成|改为|改)?(?:一?杯)?(?:红茶要)?([冰冷凉热])(?:的)?(?:红茶|茶|饮)?$/.exec(value)
          : /^(?:我)?(?:想要|想喝|想|要喝|要|喝|来)?(?:把)?(?:咖啡(?:要|请)?)?(?:换成|换|改成|改为|改)?(?:一?杯)?([冰冷凉热])(?:的)?(?:咖啡|饮)?$/.exec(value);
      return match ? (match[1] === "热" ? "热" : "冰") : null;
    }
    // Store the selection and panel only. The written order stays private.
    const progress = trial ? null : window.portfolio.progress();
    function remember() {
      progress?.save({step, temp:temp.value});
    }
    const refresh = (changed = false) => {
      hint.textContent = temp.value === "冰" ? (ja ? "アイスに変更しました。注文を確認しましょう。" : "已改成冰咖啡，再确认一下吧。") :
        changed ? (ja ? "今はホットです。「アイス」を選ぶと変更できます。" : "便签上是热咖啡，选「冰饮」就能改成冰咖啡。") : prompt;
      if(trial)hint.textContent=changed?(temp.value==="冰"?"便签上是冰咖啡。":"便签上是热咖啡。"):prompt;
      form.classList.toggle("iced",temp.value === "冰");
    };
    function show(next, restoring = false) {
      if (next === "reset") {
        form.reset();
        refresh();
        next = "edit";
      }
      step = next;
      form.classList.toggle("stamped",step === "done" && !restoring);
      help.textContent = instruction;
      text.removeAttribute("aria-invalid");
      for (const panel of panels) panel.hidden = panel.dataset.step !== step;
      if (next === "done") {
        if(trial)trial.finish(true);
        else progress.earned("cafe");
      }
      if (restoring) return;
      remember();
      const target = step === "write" ? text : form.querySelector("section:not([hidden]) h2");
      target.focus({preventScroll:true});
      if (step === "write") text.select();
    }
    form.addEventListener("click", event => {
      const action = event.target.closest("[data-go]");
      if (action){
        if(trial&&action.dataset.go==="review"){trial.review();return}
        trial?.observe(action.dataset.go);
        show(action.dataset.go);
      }
    }, {signal});
    form.addEventListener("change", event => {
      if (event.target.name === "temp") {
        trial?.observe("choose");
        refresh(true);
        remember();
      }
    }, {signal});
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (step === "write") {
        const choice = temperature(text.value);
        trial?.observe(choice?"written":"unread");
        if (!choice) {
          help.textContent = ja ? "「アイス」か「ホット」を入力してください。" : "这杯咖啡要冰的还是热的？可以只写「冰」或「热」。";
          text.setAttribute("aria-invalid","true");
          text.focus();
          text.select();
          if (help.getBoundingClientRect().top < document.querySelector(".nav").offsetHeight) {
            help.scrollIntoView({block:"center",behavior:"instant"});
          }
          return;
        }
        temp.value = choice;
        text.value = "";
        refresh(true);
        show("edit");
      } else if (step === "edit") {
        trial?.observe(temp.value==="冰"?"confirm":"wrong");
        if (temp.value === "冰") show("done");
        else {
          hint.textContent = ja ? "まだホットです。「アイス」を選んでください。" : "便签上还是热饮。想喝冰的，选「冰饮」就好。";
          if(trial)hint.textContent="现在的订单是热咖啡。请再核对一下。";
          else form.querySelector('[value="冰"]').focus({preventScroll:true});
        }
      }
    }, {signal});
    form.reset();
    const saved = trial ? null : progress.saved ?? history.state?.cafeOrder;
    if (saved && [...panels].some(panel => panel.dataset.step === saved.step)) {
      temp.value = saved.temp === "冰" ? "冰" : "热";
      refresh();
      show(saved.step, true);
    }
    form.hidden = false;
    return ()=>show("reset",true);
  }
});

// The task is opt-in. There is intentionally no background submission, recording,
// storage, or participant ID. Closing the sheet discards the current observation.
function setupOrderTrial(slip,bind,signal){
  const on=(n,t,fn)=>n.addEventListener(t,fn,{signal});
  const evidence=document.querySelector("[data-field-replay]");
  const shots=[...evidence.querySelectorAll(".field-shots a")];
  const buttons=[...evidence.querySelectorAll(".field-choices button")];
  const notes=[...evidence.querySelectorAll(".field-caption p")];
  const load=(i)=>{
    shots.forEach((a,n)=>{
      a.hidden=i!==n;notes[n].hidden=i!==n;
      buttons[n].setAttribute("aria-pressed",String(i===n));
    });
    const img=shots[i].querySelector("img");
    if(!img.hasAttribute("src"))img.src=shots[i].href;
  };
  buttons.forEach((b,i)=>{
    on(b,"click",()=>load(i));
    on(b,"keydown",e=>{
      const offset={ArrowLeft:-1,ArrowRight:1,Home:-i,End:buttons.length-1-i}[e.key];
      if(offset==null)return;
      e.preventDefault();
      const n=(i+buttons.length+offset)%buttons.length;
      load(n);buttons[n].focus();
    });
  });
  if(!window.HTMLDialogElement||!window.portfolioDialog)return;
  const trigger=document.getElementById("try-order");
  const host=trigger.closest("details");
  const modal=document.createElement("dialog");
  modal.id="order-trial";
  modal.setAttribute("aria-label","BREAD CAFE 点单任务");
  modal.innerHTML=`<div class="trial-shell">
    <div class="trial-head"><b>BREAD CAFE　/　网页试用</b><button type="button" data-trial="close" aria-label="关闭任务并清除这次记录"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 4l12 12M4 16 16 4"/></svg></button></div>
    <section class="trial-intro" data-panel="intro">
      <h2 tabindex="-1" autofocus>去柜台点杯咖啡<i>.</i></h2>
      <p>按自己的习惯操作，不限时间。无需开口，不使用麦克风。</p>
      <p>开始后，本页会临时记录操作次数和用时，供你自己回顾。输入的文字仅用来更新便签，不写入记录。网站不会接收试用记录。</p>
      <p>可以随时退出，关闭窗口后记录就会清空。</p>
      <div class="trial-bottom"><button type="button" class="trial-main" data-trial="start">我愿意，开始体验 <span aria-hidden="true">→</span></button>
        <button type="button" class="trial-text-link" data-trial="leave">暂不体验</button></div>
    </section>
    <div data-panel="activity" hidden>
      <div class="trial-pad"></div>
      <button type="button" class="trial-text-link" data-trial="stop">结束并回顾</button>
    </div>
    <section class="trial-result" data-panel="summary" hidden>
      <h2 tabindex="-1"></h2><p class="trial-note"></p>
      <dl></dl>
      <fieldset class="trial-rating"><legend>你觉得哪一步最费劲？<span>选填</span></legend>
        ${["核对订单","修改订单","确认订单","都很顺利"].map((s,i)=>`<button type="button" data-rating="${i}" aria-pressed="false">${s}</button>`).join("")}
      </fieldset>
      <p class="trial-foot">这份记录只在这里显示。用时供回顾，没有快慢评分。</p>
      <div class="trial-bottom"><button type="button" data-trial="copy" class="trial-main">复制本次记录</button>
        <button type="button" data-trial="save" class="trial-text-link">下载记录</button>
        <button type="button" data-trial="reset" class="trial-text-link">再试一次</button></div>
      <div class="trial-status" role="status" aria-live="polite"></div>
      <textarea readonly hidden rows="5" aria-label="可手动复制的记录"></textarea>
    </section>
  </div>`;
  document.body.append(modal);
  trigger.closest(".trial-invite").hidden=false;
  const copyTask=document.getElementById("copy-task");
  const taskUrl=copyTask.nextElementSibling;
  let copied;
  on(copyTask,"click",async()=>{
    // A shared task carries neither a visitor's state nor the guided answer.
    const link=new URL(location.pathname,location.origin);
    link.hash="try";
    clearTimeout(copied);
    try{
      await navigator.clipboard.writeText(link.href);
      if(signal.aborted)return;
      taskUrl.hidden=true;
      copyTask.textContent="链接已复制";
      copied=setTimeout(()=>copyTask.textContent="复制任务链接",2500);
    }catch{
      if(signal.aborted)return;
      copyTask.textContent="请手动复制";
      taskUrl.value=link.href;taskUrl.hidden=false;taskUrl.focus();taskUrl.select();
    }
  });
  const get=q=>modal.querySelector(q);
  const lab=n=>get('[data-trial="'+n+'"]');
  const shell=get(".trial-shell"),summary=get(".trial-result"),desk=get(".trial-pad");
  const status=get(".trial-status"),manual=get("textarea");
  const ratings=[...modal.querySelectorAll("[data-rating]")];
  const layers=window.portfolioDialog;
  const form=slip.cloneNode(true);
  // This copy never modifies the example's stamp, saved selection or written draft.
  desk.append(form);
  form.querySelector("#see-barista")?.remove();
  form.removeAttribute("data-serve");form.removeAttribute("data-serve-poster");form.removeAttribute("data-caption");
  form.setAttribute("aria-label","核对店员的便签");
  form.querySelector("#order-text").id="trial-text";
  form.querySelector("#order-help").id="trial-help";
  form.querySelector("label[for]").htmlFor="trial-text";
  const input=form.querySelector("#trial-text");
  input.setAttribute("aria-describedby","trial-help");
  input.autocomplete="off";input.spellcheck=false;
  input.value="";input.placeholder="写下你想要的温度";
  const intro=form.querySelector('[data-step="edit"] h2');
  intro.textContent="你想要一杯冰咖啡。";
  const hint=form.querySelector("[data-hint]");
  hint.textContent="请核对店员写下的订单。";
  form.querySelector("#trial-help").textContent="写下你希望店员记住的温度。";
  const reviewButton=form.querySelector('[data-go="reset"]');
  reviewButton.className="order-action";
  reviewButton.textContent="查看这次操作";
  reviewButton.dataset.go="review";
  let run=null,rows=[],difficulty="",serial=0;
  const names={choose:"选择冷热",wait:"等一下",write:"改用文字",confirm:"确认订单",wrong:"确认订单"};
  const clock=()=>performance.now();
  function panel(k){
    for(const pane of shell.querySelectorAll("[data-panel]"))pane.hidden=pane.dataset.panel!==k;
    modal.scrollTop=0;
    const focus=k==="activity"?intro:get('[data-panel="'+k+'"] h2');
    if(modal.open)focus.focus({preventScroll:true});
  }
  function observe(key){
    if(!run||run.ended)return;
    if(!run.first&&names[key])run.first=names[key];
    if(key==="choose"||key==="written")run.last=key==="choose"?"点选冷热":"输入文字";
    run[key]=(run[key]||0)+1;
  }
  function finish(ok){
    if(!run||run.ended)return;
    const until=clock();
    run.ended=true;run.ok=ok;
    run.seconds=Math.max(0,Math.round((until-run.start-run.background-(run.hidden==null?0:until-run.hidden))/100)/10);
    input.value="";
    if(ok)lab("stop").hidden=true;
  }
  function review(){
    if(!run)return;
    finish(false);
    summary.querySelector("h2").textContent=run.ok?"一杯冰咖啡，已确认。":"这次就到这里。";
    get(".trial-note").textContent=run.ok?(run.last==="输入文字"?"你用文字改好了温度，饮品和数量都保留了。":"你点选了冰饮，饮品和数量都保留了。"):"订单还没有确认。可以回顾刚才的操作，或重新试一次。";
    rows=[
      ["第一步",run.first||"尚未操作"],
      ["前台用时",run.seconds.toFixed(1)+" 秒"],
      ["确认时仍是热饮",(run.wrong||0)+" 次"],
      ["等一下",(run.wait||0)+" 次"],
      ["改用文字",(run.write||0)+" 次"],
      ["文字未能识别",(run.unread||0)+" 次"]
    ];
    get("dl").innerHTML=rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    panel("summary");
  }
  const report=()=>[
    "BREAD CAFE · 网页点单任务（一次操作记录）",
    "确认冰咖啡　"+(run.ok?"已完成":"未完成"),
    "最后一次修改　"+(run.last||"尚未修改"),
    ...rows.map(a=>a.join("　")),
    "主观反馈 · 最费劲的步骤　"+(difficulty||"未选"),
    "前台用时包含点「等一下」的时间，不包括切到后台的时间。"
  ].join("\n");
  function clear(){
    serial++;run=null;rows=[];difficulty="";
    reset();input.value="";
    summary.querySelector("h2").textContent="";
    get(".trial-note").textContent="";
    get("dl").replaceChildren();
    lab("stop").hidden=false;
    status.textContent="";manual.hidden=true;manual.value="";
    ratings.forEach(x=>x.setAttribute("aria-pressed","false"));
    panel("intro");
  }
  const reset=bind(form,{observe,finish,review});
  on(lab("start"),"click",()=>{
    reset();
    hint.textContent="请核对店员写下的订单。";
    run={start:clock(),background:0,hidden:null,first:""};
    panel("activity");
  });
  on(lab("stop"),"click",review);
  on(lab("reset"),"click",clear);
  on(document,"visibilitychange",()=>{
    if(!run||run.ended)return;
    if(document.hidden&&run.hidden==null)run.hidden=clock();
    else if(!document.hidden&&run.hidden!=null){run.background+=clock()-run.hidden;run.hidden=null}
  });
  ratings.forEach(btn=>on(btn,"click",()=>{
    difficulty=difficulty===btn.textContent?"":btn.textContent;
    ratings.forEach(x=>x.setAttribute("aria-pressed",String(x.textContent===difficulty)));
    status.textContent="";manual.hidden=true;manual.value="";
  }));
  on(lab("copy"),"click",async()=>{
    const id=serial,t=report();
    try{
      await navigator.clipboard.writeText(t);
      if(run&&id===serial&&t===report())status.textContent="已复制这次记录。";
    }catch{
      if(!run||id!==serial)return;
      manual.value=report();manual.hidden=false;manual.focus();manual.select();
      status.textContent="已选中，可以手动复制。";
    }
  });
  on(lab("save"),"click",()=>{
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob(["\ufeff",report()],{type:"text/plain;charset=utf-8"}));
    a.download="Bread-Cafe-网页试用.txt";a.hidden=true;
    shell.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    status.textContent="已生成这一次的记录。";
  });
  for(const id of ["leave","close"])on(lab(id),"click",()=>layers.close(modal));
  on(modal,"layer:closed",clear);
  on(modal,"close",()=>{if(!modal.open)clear()});
  function startTask(e){
    if(!modal.open){clear();layers.open(modal,e.currentTarget,"#try")}
  }
  on(trigger,"click",startTask);
  const shortcut=document.getElementById("trial-shortcut");
  if(shortcut){
    shortcut.hidden=false;
    on(shortcut,"click",startTask);
  }
  const shared=()=>{
    if(location.hash!=="#try"||signal.aborted||document.querySelector("dialog[open]"))return;
    host.open=true;
    if(!history.state?.portfolioLayer){
      history.replaceState(history.state,"","#making");
      host.scrollIntoView({behavior:"instant"});
    }
    trigger.click();
  };
  on(window,"hashchange",shared);
  on(window,"pagehide",()=>{if(modal.open)clear()});
  on(signal,"abort",()=>{clearTimeout(copied);clear();modal.remove()});
  if(location.hash==="#try")shared();
}
