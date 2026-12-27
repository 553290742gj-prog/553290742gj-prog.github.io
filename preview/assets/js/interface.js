// Three working details, drawn from the same test log, teacher desk and Unity threshold.
window.portfolio.mount(signal=>{
  const host=document.getElementById("ui");
  if(!host || !host.querySelector("#ui-board"))return;
  const find=q=>host.querySelector(q);
  const tabs=[...host.querySelectorAll('[role="tab"]')];
  const board=find("#ui-board"), panel=find("#ui-panel");
  const mark=find("#ui-mark"), rules=find("#ui-rules"), link=find("#ui-more");
  const checkpoint=window.portfolio.progress("ui");
  const model={tab:0, inspect:false, group:4, index:0, run:3, last:2, level:299, corrected:false, ...checkpoint.saved};
  const save=()=>checkpoint.save({...model});
  const historyUI=window.portfolio.workshopSnapshot();
  // A return visit may resume an in-progress task. A deliberate edit here starts
  // a fresh trial; switching between the three tabs never clears an experiment.
  const edits=model.edits??={};
  const revision=key=>historyUI.revisions?.[key]||0;
  const edited=key=>edits[key]===revision(key);
  const markEdit=key=>{edits[key]=revision(key)};
  const review={...historyUI.draw?.briefs};
  function localOdds(){
    const draw=window.portfolio.drawSession(),s=draw.read();
    if(s.receipt)return;
    s.weights=[model.corrected?"50":"60","30","20"];
    s.screen=model.corrected?"draft":"live";
    review.X01=draw.store(s);
    document.dispatchEvent(new Event("gj:draw-change"));
  }
  let resumeTrack=edited("track")?null:historyUI.track;
  let resumeRace=edited("quest")?null:historyUI.quest;
  if(resumeRace)model.level=resumeRace.level;
  if(resumeTrack&&!resumeTrack.edit){
    model.run=resumeTrack.run;
    model.last=resumeTrack.compare?resumeTrack.prior:null;
    model.seek=resumeTrack.ratio;
  }
  const full=find("#ui-full");
  const taskDone=on=>host.toggleAttribute("data-explored",Boolean(on));
  const quiet=matchMedia("(prefers-reduced-motion:reduce)");
  const bits=[
    ["Style Draw","中奖率合计 110%，能发吗？","把头奖从 60% 调到 50%，留意右端的红色斜线。","查阅测试记录","ai/style-draw.html#test-log",
      [["记录","我保留了 14 条测试需求的原始编号。试试切到断网，再点重试，筛选条件会保留。"],["校验","玩家端不会收到超额的奖池。右端的斜线标出超出 100% 的部分。"]]],
    ["Speechplay","两次都停在第二弯，差多远？","虚线圈标出第 3 次停点，橙球停在第 4 次的位置。","看木轨实物","projects/speechplay.html#decisions",
      [["轨迹","以前要在两张照片上分别圈停点。现在橙球跟着回放走，虚线圈留在对照位置。"],["记录","同一组的五次示例记录按时间排。选中一条就能对照上一次，不必翻页。"]]],
    ["AR Pressure Quest","还差 1，苹果会动吗？","点一下加号。力度到 300，苹果会自动越过第一道杆。","看接线和早期实机","projects/ar-pressure-quest.html#overview",
      [["门槛","刻线固定在 300，差值随输入变化。"],["反馈","看着苹果时，很容易错过角落里的数字。我把差值移到了苹果旁边。"]]]
  ];
  const sheets=[[["G07","穿搭测试的第一版"],["G01","四档奖品的年末转盘"],["G02","连续签到七天"],["G03","每天两次刮刮卡"],["G04","三人拼团开奖"],["G05","一场活动抽五次"],["G06","先集齐三位好友"],["G08","每天一个盲盒"]],[["M02","活动进行中，把一次改成两次"],["M01","只追加头奖库存"]],[["M03","同一转盘，换一个站点"],["M04","从澳大利亚到爱尔兰"]],[["X02","一个活动同时指定了两个站点"]],[["X01","德国站双 12 转盘"]]];
  const names=["新建","修改","复用","追问","拦截"];
  const icon=(d,box=24)=>`<svg aria-hidden="true" viewBox="0 0 ${box} ${box}"><path d="${d}"/></svg>`;
  const pin=n=>`<i class="u-pin" data-tip="${n}" role="button" tabindex="0" aria-controls="ui-rules">${n}</i>`;
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal});
  let stop=()=>{};
  let chosenTip=1;
  function annotate(){
    mark.setAttribute("aria-expanded",String(model.inspect));
    mark.querySelector("span").textContent=model.inspect?"收起标注":"设计标注";
    rules.hidden=!model.inspect;
    panel.classList.toggle("is-marked",model.inspect);
    board.classList.toggle("u-pinned",model.inspect);
    if(!model.inspect)return;
    const point=bits[model.tab][5][chosenTip-1];
    let tip=point[1];
    if(model.tab===0&&chosenTip===2){
      if(model.record!=="X01"||find(".u-calculation").hidden)tip="这里保留了原始需求。切到「拦截」，能看见合计 110% 的错误。";
      else if(find(".u-calculation").dataset.phase==="sent")tip="玩家端已经更新。划掉的是测试记录中的原始概率。";
      else if(find(".u-calculation").dataset.phase==="pending")tip="发布已经生效。没有收到回执时，只重试版本核对。";
      else if(find(".u-calculation").hasAttribute("data-invalid")||find(".chance-scale")?.hasAttribute("data-invalid"))tip="输入还不完整，保留草稿，不计算合计。";
      else if(find(".u-calculation").dataset.phase==="valid")tip="现在可以发布，但玩家端还没有变。点进工作台再核对一次。";
    }
    rules.querySelector("p").textContent=tip;
    for(const el of panel.querySelectorAll("[data-tip]")){
      el.setAttribute("aria-pressed",String(+el.dataset.tip===chosenTip));
    }
  }
  function setupTips(item){
    const topics=rules.querySelector('[role="group"]');
    topics.replaceChildren();
    chosenTip=model.tab===1?1:2;
    item[5].forEach(([title],i)=>{
      const n=i+1;
      const pin=board.querySelector('[data-tip="'+n+'"]');
      const b=document.createElement("button");
      b.type="button";b.dataset.tip=n;
      b.innerHTML=`<i>${n}</i>${title}`;
      topics.append(b);
      pin.setAttribute("aria-label","查看标注 "+n+" "+title);
      pin.onclick=b.onclick=e=>{
        e.stopPropagation();chosenTip=n;annotate();
      };
      pin.onkeydown=e=>{
        if(e.key===" "||e.key==="Enter"){e.preventDefault();pin.click()}
      };
    });
    const state=find(".u-state");
    if(state)find(".u-app-title").after(state);
  }
  function select(n){
    stop();stop=()=>{};
    model.tab=n;
    const item=bits[n];
    if(host.getClientRects().length&&!quiet.matches){
      const last=tabs.find(b=>b.getAttribute("aria-selected")==="true")?.getBoundingClientRect();
      if(last){
        const to=tabs[n].getBoundingClientRect();
        host.style.setProperty("--ui-start",(last.x-to.x)+"px");
      }
    }
    host.dataset.design=["console","phone","level"][n];
    for(const [i,b] of tabs.entries()){
      b.tabIndex=i===n?0:-1;
      b.setAttribute("aria-selected",String(i===n));
    }
    panel.setAttribute("aria-labelledby",tabs[n].id);
    find("#ui-series").textContent=item[0];
    find("#ui-question").textContent=item[1];
    find("#ui-intent").textContent=item[2];
    link.querySelector("span").textContent=item[3];
    link.href=item[4];
    delete link.dataset.record;
    taskDone(false);
    full.removeAttribute("data-resume");
    full.removeAttribute("data-player");
    delete full.dataset.record;
    full.href="ui.html#"+["draw","track","quest"][n];
    full.dataset.origin=link.dataset.origin="首页 · "+tabs[n].firstChild.textContent;
    full.querySelector("span").textContent=["打开双端工作台","继续回放与换轨","进入完整赛道"][n];
    [consoleUI,teacherUI,levelUI][n]();
    setupTips(item);
    annotate();
  }
  function consoleUI(){
    const items=["scarf","boots","tote"];
    board.innerHTML=`<div class="u-console">
      <div class="u-app-title"><strong><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" stroke="none" d="M2 2h17L2 19zm0 22L24 2h6v6L8 30H2zm11 6 17-17v17z"/></svg>Style Draw</strong><span class="u-top-end">14 条测试记录</span></div>
      <div class="u-categories" role="group" aria-label="按处理结果筛选">
        ${pin(1)}
        ${names.map((type,i)=>`<button type="button" data-filter="${i}">${type}<b>${sheets[i].length}</b></button>`).join("")}
      </div>
      <div class="u-item"><div role="status"><b></b><span></span></div>
        <small class="u-position"></small><button type="button" class="u-next" aria-label="下一条记录">${icon("M4 12h15m-6-6 6 6-6 6")}</button>
      </div>
      <div class="u-proof">${pin(2)}<div class="u-calculation">
        <div class="u-odds">${["头奖","二等奖","三等奖"].map((name,i)=>`<div><img alt="" loading="lazy" decoding="async" src="assets/samples/sd-${items[i]}.webp" width="54" height="54"><span>${name}</span><div><b></b><del hidden></del></div></div>`).join("")}</div>
        <div class="chance-scale" aria-hidden="true"><div class="chance-fill"><i></i><i></i><i></i></div><i class="chance-extra"></i><span class="chance-limit">100%</span></div>
        <div class="u-answer">
          <p role="status" aria-atomic="true">合计 <strong></strong><span></span></p>
          <button type="button" data-adjust></button>
        </div>
      </div>
      <blockquote></blockquote></div>
      <div class="u-state"><span>模拟加载</span><div role="group" aria-label="模拟加载结果"><button type="button">正常</button><button type="button">空状态</button><button type="button">断网</button></div></div>
    </div>`;
    const filters=[...board.querySelectorAll("[data-filter]")];
    const states=[...board.querySelectorAll(".u-state button")];
    const next=find(".u-next"),record=find(".u-item");
    const examples=JSON.parse(board.dataset.examples);
    const adjust=find("[data-adjust]");
    function showOdds(){
      const snap=review.X01,values=snap?.weights||[model.corrected?50:60,30,20];
      const total=snap?snap.amount:model.corrected?100:110;
      const over=total===null?0:Math.round((total-100)*100)/100;
      const phase=snap?.phase||(model.corrected?"valid":"blocked");
      const original=values.every((n,i)=>n===[60,30,20][i]);
      const fixed=phase!=="blocked"&&phase!=="pending";
      const calc=find(".u-calculation");
      calc.dataset.fixed=String(fixed);
      calc.dataset.phase=phase;
      calc.querySelectorAll(".u-odds b").forEach((b,i)=>{
        b.textContent=values[i]===null?"—":values[i]+"%";
        const old=b.nextElementSibling,prior=[60,30,20][i];
        old.hidden=values[i]===prior||values[i]===null;
        old.textContent=prior+"%";
        old.setAttribute("aria-label","需求原值 "+prior+"%");
      });
      calc.querySelectorAll(".chance-fill i").forEach((b,i)=>b.style.width=(values[i]||0)+"%");
      const scale=calc.querySelector(".chance-scale");
      scale.style.setProperty("--excess",Math.max(0,over)+"%");
      scale.toggleAttribute("data-large",over>20);
      scale.toggleAttribute("data-over",over>0);
      scale.toggleAttribute("data-tiny",over>0&&over<1);
      scale.toggleAttribute("data-invalid",total===null);
      calc.querySelector("strong").textContent=total===null?"—":total+"%";
      const reports={sent:"已同步至玩家端 V"+snap?.version,pending:"V"+snap?.version+" · 等待回执",valid:"草稿通过，未发布",
        blocked:total===null?"有一项需要修改":"超出 "+over+" 个百分点"};
      calc.querySelector("p span").textContent=reports[phase];
      adjust.hidden=phase==="pending";
      adjust.textContent=original?"头奖改为 50%":snap?"重试原需求":"还原为 60%";
      adjust.setAttribute("aria-label",original?"将头奖概率改为 50%":"重新试验原始的 110% 需求");
      adjust.dataset.reset=String(!original);
      taskDone(!original||phase==="pending");
    }
    let mode=0,busy=0;
    const update=()=>{
      filters.forEach((b,i)=>b.setAttribute("aria-pressed",String(model.group===i)));
      states.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===mode)));
      const list=sheets[model.group];
      const [id,title]=list[model.index];
      model.record=id;
      const snap=review[id];
      const sent=snap?.phase==="sent",pending=snap?.phase==="pending";
      const label=sent?"查看玩家端 V"+snap.version:pending?"核对发布回执":
        ({X01:snap?.phase==="valid"||(!snap&&model.corrected)?"继续核对草稿":"打开双端工作台",X02:"处理站点冲突",M02:"调整抽奖次数"})[id];
      full.toggleAttribute("data-resume",!!snap);
      full.toggleAttribute("data-player",sent);
      taskDone(id!=="X01"||mode);
      // Only three of the requests have a dedicated interactive example.
      // For all other entries, lead with the matching original test.
      const action=label?full:link,source=label?link:full;
      source.href="ai/style-draw.html#test-log";
      source.dataset.record=id;
      source.querySelector("span").textContent="查看 "+id+" 原文";
      delete action.dataset.record;
      action.href="ui.html#draw";
      action.querySelector("span").textContent=label||"打开双端工作台";
      const loading=!!busy;
      record.querySelector("b").textContent=loading?"···":mode===1?"0 条":mode===2?"离线":id;
      record.querySelector("span").textContent=loading?"正在恢复记录…":mode===1?"没有匹配的记录":mode===2?"加载失败，已保留筛选":title;
      record.dataset.state=loading?"loading":mode===1?"empty":mode===2?"error":"ok";
      const count=record.querySelector(".u-position");
      count.hidden=!!mode||list.length===1;
      count.textContent=(model.index+1)+" / "+list.length;
      next.hidden=!mode && list.length===1;
      next.disabled=loading;
      next.innerHTML=mode?(mode===1?"重选":"重试"):icon("M4 12h15m-6-6 6 6-6 6");
      next.setAttribute("aria-label",mode?(mode===1?"重新选择记录":"重试加载"):"下一条"+names[model.group]+"记录");
      const blocked=id==="X01"&&!mode&&!loading;
      find(".u-calculation").hidden=!blocked;
      if(blocked)showOdds();
      const excerpt=find(".u-proof blockquote");
      excerpt.hidden=blocked;
      excerpt.textContent=loading?"":mode===1?"换一组筛选条件。":mode===2?"重新连接后可继续查看。":examples[id];
      const copy=mode===2?["重试后还在刚才那条","我保留了筛选结果和记录编号。恢复连接后会回到 "+id+"。"]:
        mode===1?["没有记录时，筛选仍能用","可以换一类，也可以点「重选」回到 "+id+"。"]:
        ({
          X01:model.corrected?["头奖改成了 50%，先核对再发布","草稿已通过。打开工作台，看看玩家手里的版本会在什么时候更新。"]:
            [bits[0][1],"试着把头奖降到 50%，另外两档保持原样。"],
          X02:["加拿大和法国，要发哪一站？","一个转盘只能发到一个站点。我让运营先选一站，再去配另一场。"],
          M01:["只加 30 份头奖，别的都不动","把这次改动和原来的 G01 对照，其他奖项和活动时间都保留。"],
          M02:["多给一次机会，已经抽过的怎么算？","有人已经抽过 1 次。把上限调到 2 次，再看看他还能抽几次。"],
          M03:["换到沙特站，哪些设置要跟着变？","这个转盘沿用原来的时间和次数，只换站点和币种。"],
          M04:["从悉尼到都柏林，时间也要改","活动要按当地时间开始。币种换成欧元，每人仍然能抽 5 次。"]
        })[id]||["运营写下的 8 种活动","点箭头换一条需求，打开原文可以对照生成结果。"];
      let [heading,hint]=copy;
      if(!mode&&!loading){
        if(sent){
          heading="玩家端已更新到 V"+snap.version;
          hint="这版已同步到"+snap.site+"站。打开工作台，核对玩家手中的版本或回滚。";
        }else if(pending){
          heading="已发布，还没收到回执";
          hint="去工作台核对 V"+snap.version+"。重试只会查版本，不会重复发布。";
        }else if(id==="X01"){
          if(snap?.phase==="valid"||!snap&&model.corrected){
            heading="草稿通过了，玩家看得到吗？";
            hint="玩家还在用 V"+(snap?.version||1)+"。去工作台看一次发布前后的变化。";
          }else if(snap&&(snap.amount!==110||snap.weights[0]!==60)){
            heading=snap.amount===null?"还有一项没填完":"合计 "+snap.amount+"%，还不能发布";
            hint="工作台保留了刚才的草稿，可以继续修改。";
          }else [heading,hint]=[bits[0][1],bits[0][2]];
        }else if(id==="X02"&&snap?.site){
          heading="这次发到"+snap.site+"站";hint="站点已经选好，去核对玩家手里的版本。";
        }
      }
      find("#ui-question").textContent=heading;
      find("#ui-intent").textContent=hint;
      if(model.inspect)annotate();
    };
    const stateTo=i=>{clearTimeout(busy);busy=0;mode=i;update()};
    adjust.onclick=()=>{
      model.corrected=adjust.dataset.reset!=="true";
      localOdds();
      model.redo=true;
      model.revision=(model.revision||0)+1;
      update();save();
      if(!quiet.matches)find(".u-odds b").animate?.([{color:"#902a40",translate:"0 2px"},{color:"inherit",translate:"0 0"}],{duration:280});
    };
    filters.forEach((b,i)=>b.onclick=()=>{
      model.index=0;model.group=i;stateTo(0);save();
    });
    states.forEach((b,i)=>b.onclick=()=>stateTo(i));
    next.onclick=()=>{
      if(mode===2){
        busy=setTimeout(()=>{busy=0;mode=0;update();if(next.hidden)filters[model.group].focus({preventScroll:true})},620);
      }else if(mode===1){
        stateTo(0);filters[model.group].focus({preventScroll:true});return;
      }else model.index=(model.index+1)%sheets[model.group].length;
      update();save();
    };
    stop=()=>clearTimeout(busy);
    update();
  }
  function teacherUI(){
    full.toggleAttribute("data-resume",!!resumeTrack);
    const routeNames=["双弯","缓弯","直道"];
    const routeLabel=()=>{
      full.querySelector("span").textContent=resumeTrack?.edit?"继续预跑"+routeNames[resumeTrack.draft]:
        resumeTrack?.plan?"下轮已选"+routeNames[resumeTrack.plan]+" · 回放":"继续回放与换轨";
    };
    routeLabel();
    const sample=[[.285,"第一弯"],[1,"终点"],[.676,"第二弯"],[.638,"第二弯"],[1,"终点"]];
    board.innerHTML=`<div class="u-mentor">
      <div class="u-app-title"><strong><svg viewBox="0 0 36 28" aria-hidden="true"><path d="M4 14V11A5 5 0 0 1 14 11V17A5 5 0 0 0 24 17V11A5 5 0 0 1 34 11V14" stroke="#106557" stroke-width="5"/><circle cx="4" cy="20.5" r="3.1" fill="#ff995c" stroke="none"/></svg>Speechplay</strong><span class="u-top-end">老师端 · 示例记录</span></div>
      <div class="u-run-info"><b role="status"></b><button type="button">${icon("M6 5v14l13-7z")}回放</button></div>
      <div class="u-rail">${pin(1)}
        <svg viewBox="0 0 320 136" aria-hidden="true"><defs>
          <pattern id="u-grain" width="73" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(-7)"><path d="M-1 3Q22 6 48 2T81 6M2 11Q30 14 68 9" fill="none" stroke="#ac692f" stroke-width=".7" opacity=".23"/></pattern>
          <path id="u-track" d="M23 98H59C105 98 90 33 135 33H187C232 33 216 98 264 98H298"/>
          <radialGradient id="u-metal" cx=".3" cy=".23" r=".78"><stop stop-color="#ffe5ab"/><stop offset=".45" stop-color="#ff9147"/><stop offset="1" stop-color="#dd4e18"/></radialGradient>
        </defs>
        <g fill="none" stroke-linecap="round"><use href="#u-track" stroke="#cfab80" stroke-width="40" y="6"/><use href="#u-track" stroke="#ffe4b4" stroke-width="40"/>
          <use href="#u-track" stroke="url(#u-grain)" stroke-width="39"/>
          <use href="#u-track" stroke="#fff0c7" stroke-width="24" y="1"/><use href="#u-track" stroke="#af7643" stroke-width="22"/>
          <use href="#u-track" stroke="#ecc184" stroke-width="20" y="2"/><use href="#u-track" stroke="white" stroke-dasharray="1 6" stroke-width="2"/>
          <use href="#u-track" class="u-line" stroke="#116659" stroke-width="3.5"/>
        </g>
        <path d="M298 98V60" stroke="#272e50" stroke-width="3"/><path d="M299 60h16l-4 6 4 7h-16z" fill="#116659"/>
        <circle cx="23" cy="98" r="5" fill="#116659" stroke="white" stroke-width="2"/>
        <circle class="u-last" fill="none" r="11.5" stroke-width="2" stroke-dasharray="3 2" stroke="#272e50"/>
        <g class="u-ball"><ellipse cy="7" rx="11" ry="7" fill="#ad6536" opacity=".36"/><circle r="11.5" fill="url(#u-metal)"/></g>
        </svg>
      </div>
      <div class="u-takes" role="group" aria-label="回看哪一次">${pin(2)}
        ${sample.map(([fraction,name],i)=>`<button type="button" aria-label="第 ${i+1} 次，${name}，路程 ${Math.round(fraction*1000)/10}%"><em>0${i+1}</em><i style="--stop:${fraction*100}%"></i><span>${Math.round(fraction*1000)/10}%</span></button>`).join("")}
      </div>
      <p class="u-legend" role="status"><span>本次</span><span>对照停点</span><b>5 次中有 2 次到达终点</b></p>
    </div>`;
    const path=find("#u-track"), length=path.getTotalLength(),line=find(".u-line");
    const zoom=document.querySelector("#track-detail").content.querySelector(".stop-inset").cloneNode(true);
    zoom.setAttribute("transform","scale(.51 .5)");
    path.ownerSVGElement.append(zoom);
    const choices=[...board.querySelectorAll(".u-takes button:not(.u-pin)")];
    const point=t=>path.getPointAtLength(t*length);
    const reference=find(".u-last");
    const place=t=>{
      const v=point(t);
      find(".u-ball").setAttribute("transform",`translate(${v.x},${v.y})`);
      line.setAttribute("stroke-dasharray",`${t*length} ${length}`);
      if(Number.isInteger(model.last)&&model.last!==model.run){
        const marker=point(sample[model.last][0]*Math.min(1,position*1.23));
        reference.setAttribute("cx",marker.x);reference.setAttribute("cy",marker.y);
        zoom.style.opacity=position>=.995||!frame?"1":"0";
      }
    };
    const replayButton=find(".u-run-info button");
    let frame=0,position=model.seek??1;
    function pause(){
      cancelAnimationFrame(frame);frame=0;zoom.style.opacity="1";
      replayButton.innerHTML=icon("M6 5v14l13-7z")+(position<1?"继续":"回放");
    }
    function playFrom(progress){
      const fraction=sample[model.run][0];
      position=progress;
      const duration=600+fraction*1120,start=performance.now()-duration*progress;
      replayButton.innerHTML=icon("M7 5h3v14H7zM14 5h3v14h-3z")+"暂停";
      const step=t=>{
        position=Math.max(0,Math.min(1,(t-start)/duration));
        place(fraction*position);
        if(position<1)frame=requestAnimationFrame(step);
        else {pause();model.seek=1;save()}
      };
      frame=requestAnimationFrame(step);
    }
    function paint(replay){
      position=replay?1:model.seek??1;
      pause();
      const [part,title]=sample[model.run];
      choices.forEach((b,i)=>{
        b.setAttribute("aria-pressed",String(i===model.run));
        b.classList.toggle("u-previous",i===model.last);
      });
      find(".u-run-info b").textContent=`第 ${model.run+1} 次 · ${title==="终点"?"到达终点":"停在"+title}`;
      const hasPrior=Number.isInteger(model.last)&&model.last!==model.run;
      const compared=find(".u-legend span+span");
      const last=point(sample[model.last??0][0]),ring=find(".u-last");
      ring.style.display=hasPrior?"":"none";
      compared.hidden=!hasPrior;
      find(".u-legend span").textContent="第 "+(model.run+1)+" 次";
      if(hasPrior){
        const diff=Math.round((part-sample[model.last][0])*1000)/10;
        // Records 02 and 05 end at the same flag. Leave a ring around the ball.
        ring.setAttribute("r",diff?"11.5":"15");
        compared.textContent="第 "+(model.last+1)+" 次";
        find(".u-legend b").textContent=diff?(diff>0?"多":"少")+"走全程的 "+Math.abs(diff)+"%":"两次都到达终点";
        find("#ui-intent").textContent=diff?
          "虚线圈是第 "+(model.last+1)+" 次的停点。打开完整回放，可以固定它，再和其他几次比。":
          "两次都到了终点，虚线圈和小球重合了。选第 3 次，看看还差多远。";
      }
      ring.setAttribute("cx",last.x);ring.setAttribute("cy",last.y);
      const close=hasPrior&&[2,3].includes(model.run)&&[2,3].includes(model.last);
      zoom.style.display=close?"":"none";
      if(close){
        zoom.querySelectorAll("circle").forEach((circle,n)=>{
          const active=model.run===3-n;
          circle.setAttribute("fill",active?"#ef7725":"#fff");
          circle.setAttribute("stroke",active?"#ef7725":"#263751");
          circle.setAttribute("stroke-dasharray",active?"none":"5 3");
        });
      }
      taskDone(hasPrior);
      if(hasPrior){
        const twins=(model.run===2&&model.last===3)||(model.run===3&&model.last===2);
        const delta=Math.round(Math.abs(part-sample[model.last][0])*1000)/10;
        find("#ui-question").textContent=twins?"同一个弯，差了全程的 3.8%":model.run===2?"这次停在第二弯":delta?"第 "+(model.last+1)+" 次和第 "+(model.run+1)+" 次，差在哪？":"两次都到终点了";
        if(twins)find("#ui-intent").textContent="橙球是这一次，虚线圈是上一次。固定一条记录，还能和其他几次比。";
        else if(model.run===2)find("#ui-intent").textContent="接着点第 4 次，看看小球离刚才的虚线圈有多远。";
      }
      if(!replay||quiet.matches)return place(part*position);
      playFrom(0);
    }
    const chooseLocalRun=()=>{
      markEdit("track");
      resumeTrack=null;model.trackRev=(model.trackRev||0)+1;
      full.removeAttribute("data-resume");routeLabel();
    };
    choices.forEach((b,i)=>b.onclick=()=>{
      chooseLocalRun();
      if(i!==model.run){model.last=model.run;model.run=i}
      model.seek=1;save();paint(true);
    });
    const hold=()=>{if(frame){pause();model.seek=position;save()}};
    replayButton.onclick=()=>{
      chooseLocalRun();
      if(frame)return hold();
      // Even with automatic motion disabled an explicit replay should work.
      playFrom(position===1?0:position);
    };
    const suspend=()=>{if(document.hidden)hold()};
    document.addEventListener("visibilitychange",suspend);
    stop=()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",suspend)};
    const demo=!model.sawPair&&!model.trackRev&&!resumeTrack&&!model.inspect&&!window.portfolio.lite()&&!quiet.matches&&!document.hidden;
    model.sawPair=true;
    paint(demo);
  }

  function levelUI(){
    board.innerHTML=`<div class="u-game">
      <div class="u-field"><div class="u-field-head"><strong>01　森林越栏</strong><span>启动值 300</span></div>
        <div class="u-course">${pin(2)}<img alt="森林越栏的第一道横杆" width="360" height="278" src="assets/ar/first-forest.webp?v=4622b3d205" decoding="async"><i class="u-shadow"></i><i class="u-apple"></i><span class="u-bubble" aria-hidden="true"></span></div>
      </div>
      <div class="u-gauge">
        <p><label for="u-input">力度</label><output for="u-input"></output><span class="sr-only" role="status"></span><button type="button" class="u-threshold"></button></p>
        <div class="u-meter">${pin(1)}
          <button type="button" aria-label="力度减 1">${icon("M5 12h14")}</button>
          <div><input id="u-input" type="range" min="0" max="450" step="1"><i aria-hidden="true"></i></div>
          <button type="button" aria-label="力度加 1">${icon("M5 12h14M12 5v14")}</button>
        </div>
      </div></div>`;
    const input=find("#u-input"), game=find(".u-game"), jump=find(".u-threshold");
    const [minus,plus]=board.querySelectorAll(".u-meter button:not(.u-pin)");
    const courseNames=["森林越栏","城市开路","海湾航行"];
    const fieldHeading=find(".u-field-head strong");
    const set=(n,initial=false)=>{
      if(!initial){markEdit("quest");resumeRace=null;model.raceRev=(model.raceRev||0)+1}
      full.toggleAttribute("data-resume",!!resumeRace);
      model.level=Math.min(450,Math.max(0,n));
      const ok=model.level>=300;
      game.classList.toggle("u-clear",ok);
      game.classList.toggle("u-near",!ok&&model.level>=280);
      let button=ok?"从第一道杆后继续":"进入完整赛道";
      const previous=resumeRace?Math.floor(resumeRace.points[resumeRace.index]*100):0;
      if(resumeRace){
        const course=["森林","城市","海湾"][resumeRace.index];
        button=previous===100?"查看"+course+"终点":"继续"+course+"赛道"+(previous?" · "+previous+"%":"");
      }
      const continuing=resumeRace&&(resumeRace.index!==0||previous!==(ok?36:0));
      fieldHeading.textContent=continuing?"森林越栏 · 试力度":"01　森林越栏";
      taskDone(ok||previous>0||continuing);
      full.querySelector("span").textContent=button;
      input.value=String(model.level);
      input.style.setProperty("--level",model.level/4.5+"%");
      const status=ok?"已越过第一道杆":"还差 "+(300-model.level);
      find(".u-gauge [role=status]").textContent=status;
      find(".u-field-head span").textContent=ok?"已过 1 / 3 道杆":"启动值 300";
      find(".u-bubble").textContent=ok?"已越栏":status;
      input.setAttribute("aria-valuetext",model.level+"，"+status);
      find("output").value=model.level;
      plus.disabled=model.level===450;minus.disabled=model.level===0;
      jump.textContent=ok?"回到 299":"调到 300";
      find("#ui-question").textContent=ok?"越过第一道杆了":model.level===299?bits[2][1]:"离启动还差 "+(300-model.level);
      find("#ui-intent").textContent=ok?"这里自动示范一次。进赛道后按住推进，松手就停。":
        model.level===299?bits[2][2]:"还差 "+(300-model.level)+" 才能启动。点「调到 300」试试。";
      if(continuing){
        const {index,gates}=resumeRace;
        const gate=index===1?gates?.findIndex(v=>v>0&&v<1):-1;
        find("#ui-question").textContent=courseNames[index]+(previous===100?"，已到终点":previous?"，上次走了 "+previous+"%":"，刚到起点");
        find("#ui-intent").textContent=(gate>=0?"第 "+(gate+1)+" 道路障还没完全推开。":"可以回到上次的位置。")+"在这里调力度，就从森林开始。";
      }
    };
    jump.onclick=()=>{set(model.level<300?300:299);save()};
    plus.onclick=()=>{set(model.level+1);save()};
    minus.onclick=()=>{set(model.level-1);save()};
    input.oninput=()=>set(input.valueAsNumber);
    input.onchange=save;
    set(model.level,true);
  }
  tabs.forEach((button,n)=>{
    button.onclick=()=>{if(model.tab!==n){select(n);save()}};
    button.onkeydown=e=>{
      const to={ArrowLeft:(n+2)%3,ArrowRight:(n+1)%3,Home:0,End:2}[e.key];
      if(to===undefined||e.altKey||e.metaKey||e.ctrlKey)return;
      e.preventDefault();tabs[to].focus({preventScroll:true});tabs[to].click();
    };
  });
  window.portfolio.swipeTabs?.(board,".u-meter",dir=>{
    tabs[(model.tab+dir+tabs.length)%tabs.length].click();
  },signal);
  mark.onclick=()=>{
    model.inspect=!model.inspect;annotate();save();
    if(model.inspect){
      const y=rules.getBoundingClientRect().top;
      const top=document.querySelector(".nav")?.offsetHeight||0;
      if(y<top||y>innerHeight-35)panel.scrollIntoView({block:"nearest",behavior:quiet.matches?"instant":"smooth"});
    }
  };
  listen(host,"keydown",e=>{
    if(e.key!=="Escape"||!model.inspect)return;
    model.inspect=false;annotate();save();mark.focus({preventScroll:true});
  });
  signal.addEventListener("abort",()=>stop(),{once:true});
  select(model.tab);
  save();
  host.hidden=false;
  if(location.hash==="#ui" && !history.state?.portfolioPosition)host.scrollIntoView({behavior:"instant"});
});
