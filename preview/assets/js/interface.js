// Three working details, drawn from the same test log, teacher desk and Unity threshold.
window.portfolio.mount(signal=>{
  const host=document.getElementById("ui");
  if(!host || !host.querySelector("#ui-board"))return;
  const find=q=>host.querySelector(q);
  const tabs=[...host.querySelectorAll('[role="tab"]')];
  const board=find("#ui-board"), panel=find("#ui-panel");
  const mark=find("#ui-mark"), rules=find("#ui-rules"), link=find("#ui-more");
  const checkpoint=window.portfolio.progress("ui");
  const model={tab:0, inspect:false, group:4, index:0, run:2, level:299, ...checkpoint.saved};
  const save=()=>checkpoint.save({...model});
  const quiet=matchMedia("(prefers-reduced-motion:reduce)");
  const bits=[
    ["01 / Style Draw","哪两条需求需要停下来？","我把 14 条测试按处理结果分组。点「追问」或「拦截」，可以看到哪条要请运营确认，哪条可以直接退回。","查看测试原文","ai/style-draw.html#test-log",
      [["图例","颜色旁保留名称和数量，点整行就能筛选。"],["记录","每次显示一条需求摘要。断网后先保留筛选，重试时回到原来那条。"]]],
    ["02 / Speechplay","小球总停在同一个弯？","我把五次尝试画在同一条轨道上。选第 3 次和第 4 次，两个停点靠得很近。老师可以只换掉这一段。","试试给下轮换轨","projects/speechplay.html#teacher-desk",
      [["轨迹","同一张底图保留上一次的停点，便于比较两次尝试。"],["回放","底部五个按钮都能单手点击。减少动态效果时直接显示终点。"]]],
    ["03 / AR Pressure Quest","差 1，能越过去吗？","我把 Unity 原型的门槛设为 300。拖动力度条，或把 299 加到 300，看看苹果和提示如何一起变化。","试完整关卡","projects/ar-pressure-quest.html#playable",
      [["门槛","轨道上的刻线固定在 300。力度和进度分开，差值跟着苹果走。"],["反馈","越过门槛后，苹果跨过第一道横杆。文字同步更新，静音也能看懂。"]]]
  ];
  const sheets=[[["G07","穿搭测试的第一版"],["G01","四档奖品的年末转盘"],["G02","连续签到七天"],["G03","每天两次刮刮卡"],["G04","三人拼团开奖"],["G05","一场活动抽五次"],["G06","先集齐三位好友"],["G08","每天一个盲盒"]],[["M02","活动进行中，把一次改成两次"],["M01","只追加头奖库存"]],[["M03","同一转盘，换一个站点"],["M04","从澳大利亚到爱尔兰"]],[["X02","一个活动同时指定了两个站点"]],[["X01","中奖率加起来有 110%"]]];
  const names=["新建","修改","复用","追问","拦截"];
  const icon=(d,box=24)=>`<svg aria-hidden="true" viewBox="0 0 ${box} ${box}"><path d="${d}"/></svg>`;
  const pin=n=>`<i class="u-pin" aria-hidden="true">${n}</i>`;
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal});
  let stop=()=>{};
  function annotate(){
    mark.setAttribute("aria-expanded",String(model.inspect));
    mark.querySelector("span").textContent=model.inspect?"收起标注":"设计标注";
    rules.hidden=!model.inspect;
    board.classList.toggle("u-pinned",model.inspect);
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
    const full=find("#ui-full");
    delete full.dataset.record;
    full.href="ui.html#"+["draw","track","quest"][n];
    full.dataset.origin=link.dataset.origin="首页 · "+tabs[n].textContent;
    full.querySelector("span").textContent=["打开双端工作台","继续回放与换轨","进入完整赛道"][n];
    rules.innerHTML=item[5].map(([title,desc],i)=>`<div><dt><i>${i+1}</i>${title}</dt><dd>${desc}</dd></div>`).join("");
    [consoleUI,teacherUI,levelUI][n]();
    annotate();
  }
  function consoleUI(){
    board.innerHTML=`<div class="u-console">
      <div class="u-app-title"><strong><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" stroke="none" d="M2 2h17L2 19zm0 22L24 2h6v6L8 30H2zm11 6 17-17v17z"/></svg>Style Draw</strong><span>运营后台</span><span class="u-top-end">测试记录</span></div>
      <div class="u-graph">
        <div class="u-wheel" aria-hidden="true">
          <svg viewBox="0 0 160 160">${sheets.map((items,i)=>{
            const first=sheets.slice(0,i).reduce((n,r)=>n+r.length,0);
            return `<circle class="u-g${i}" cx="80" cy="80" r="66" fill="none" stroke="var(--g)" stroke-width="18" pathLength="140" stroke-dasharray="${items.length*10-1.1} 140" stroke-dashoffset="${-first*10}"/>`
          }).join("")}</svg>
          <div><b>14</b><span>条需求</span></div>
        </div>
        <div class="u-categories" role="group" aria-label="按处理结果筛选">
          ${pin(1)}
          ${names.map((type,i)=>`<button type="button" class="u-g${i}" data-filter="${i}"><i></i>${type}<b>${sheets[i].length}</b>${icon("m9 6 6 6-6 6")}</button>`).join("")}
        </div>
      </div>
      <div class="u-item">${pin(2)}<div role="status"><b></b><span></span></div>
        <small class="u-position"></small><button type="button" class="u-next" aria-label="下一条记录">${icon("M4 12h15m-6-6 6 6-6 6")}</button>
      </div>
      <div class="u-state"><span>组件状态</span><div role="group" aria-label="模拟加载结果"><button type="button">正常</button><button type="button">空状态</button><button type="button">断网</button></div></div>
    </div>`;
    const filters=[...board.querySelectorAll("[data-filter]")];
    const states=[...board.querySelectorAll(".u-state button")];
    const next=find(".u-next"),record=find(".u-item");
    let mode=0,busy=0;
    const update=()=>{
      filters.forEach((b,i)=>b.setAttribute("aria-pressed",String(model.group===i)));
      states.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===mode)));
      const list=sheets[model.group];
      const [id,title]=list[model.index];
      model.record=id;
      const full=find("#ui-full");
      const label=({X01:"修正中奖率",X02:"处理站点冲突",M02:"调整抽奖次数"})[id];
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
      find(".u-wheel").dataset.group=String(model.group);
      pointAt(null);
    };
    // The legend is the accessible control. Each arc is an additional hit
    // area for that same action, including touch and high-precision pointers.
    const sectors=[...board.querySelectorAll(".u-wheel circle")];
    const center=find(".u-wheel>div");
    function pointAt(i){
      const n=i??model.group;
      center.querySelector("b").textContent=sheets[n].length;
      center.querySelector("span").textContent=names[n]+" / 共 14 条";
      filters.forEach((b,n)=>b.classList.toggle("u-hover",i===n));
      sectors.forEach((node,n)=>node.classList.toggle("u-hover",i===n));
    }
    sectors.forEach((arc,i)=>{
      arc.onclick=()=>filters[i].click();
      for(const node of [arc,filters[i]]){
        node.onpointerenter=e=>{if(e.pointerType==="mouse")pointAt(i)};
        node.onpointerleave=()=>pointAt(null);
        node.onfocus=()=>{if(node.matches(":focus-visible"))pointAt(i)};
        node.onblur=()=>pointAt(null);
      }
    });
    const stateTo=i=>{clearTimeout(busy);busy=0;mode=i;update()};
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
    const sample=[[.285,"第一弯"],[1,"终点"],[.676,"第二弯"],[.638,"第二弯"],[1,"终点"]];
    board.innerHTML=`<div class="u-mentor">
      <div class="u-app-title"><strong><svg viewBox="0 0 36 28" aria-hidden="true"><path d="M4 14V11A5 5 0 0 1 14 11V17A5 5 0 0 0 24 17V11A5 5 0 0 1 34 11V14" stroke="#6356bc" stroke-width="5"/><circle cx="4" cy="20.5" r="3.1" fill="#ff995c" stroke="none"/></svg>Speechplay</strong><span class="u-top-end">老师端 · 示例记录</span></div>
      <div class="u-run-info"><b role="status"></b><button type="button">${icon("M6 5v14l13-7z")}回放</button></div>
      <div class="u-rail">${pin(1)}
        <svg viewBox="0 0 320 136" aria-hidden="true"><defs>
          <path id="u-track" d="M23 98H59C105 98 90 33 135 33H187C232 33 216 98 264 98H298"/>
          <radialGradient id="u-metal" cx=".3" cy=".23" r=".78"><stop stop-color="#ffe5ab"/><stop offset=".45" stop-color="#ff9147"/><stop offset="1" stop-color="#dd4e18"/></radialGradient>
        </defs>
        <g fill="none" stroke-linecap="round"><use href="#u-track" stroke="#cfab80" stroke-width="40" y="6"/><use href="#u-track" stroke="#ffe4b4" stroke-width="40"/>
          <use href="#u-track" stroke="#fff0c7" stroke-width="24" y="1"/><use href="#u-track" stroke="#af7643" stroke-width="22"/>
          <use href="#u-track" stroke="#ecc184" stroke-width="20" y="2"/><use href="#u-track" stroke="white" stroke-dasharray="1 6" stroke-width="2"/>
          <use href="#u-track" class="u-line" stroke="#574aaf" stroke-width="3.5"/>
        </g>
        <path d="M298 98V60" stroke="#272e50" stroke-width="3"/><path d="M299 60h16l-4 6 4 7h-16z" fill="#6356bc"/>
        <circle cx="23" cy="98" r="5" fill="#574aaf" stroke="white" stroke-width="2"/>
        <circle class="u-last" fill="none" r="11.5" stroke-width="2" stroke-dasharray="3 2" stroke="#272e50"/>
        <g class="u-ball"><ellipse cy="7" rx="11" ry="7" fill="#ad6536" opacity=".36"/><circle r="11.5" fill="url(#u-metal)"/></g>
        </svg>
      </div>
      <div class="u-takes" role="group" aria-label="回看哪一次">${pin(2)}
        ${sample.map(([fraction,name],i)=>`<button type="button" aria-label="第 ${i+1} 次，到达${name}"><i style="--stop:${fraction*100}%"></i>0${i+1}</button>`).join("")}
      </div>
      <p class="u-legend"><span>本次</span><span>对照停点</span><b>5 次中有 2 次到达终点</b></p>
    </div>`;
    const path=find("#u-track"), length=path.getTotalLength(),line=find(".u-line");
    const choices=[...board.querySelectorAll(".u-takes button")];
    const point=t=>path.getPointAtLength(t*length);
    const place=t=>{
      const v=point(t);
      find(".u-ball").setAttribute("transform",`translate(${v.x},${v.y})`);
      line.setAttribute("stroke-dasharray",`${t*length} ${length}`);
    };
    let frame=0;
    function paint(replay){
      cancelAnimationFrame(frame);
      const [part,title]=sample[model.run];
      choices.forEach((b,i)=>{
        b.setAttribute("aria-pressed",String(i===model.run));
        b.classList.toggle("u-previous",i===(model.last??3));
      });
      find(".u-run-info b").textContent=`第 ${model.run+1} 次 · ${title==="终点"?"到达终点":"停在"+title}`;
      const last=point(sample[model.last??3][0]);
      find(".u-last").setAttribute("cx",last.x);find(".u-last").setAttribute("cy",last.y);
      if(!replay||quiet.matches)return place(part);
      const start=performance.now();
      const step=t=>{
        const u=Math.max(0,Math.min(1,(t-start)/(450+part*800)));
        place(part*(1-Math.cos(u*Math.PI))/2);
        if(u<1)frame=requestAnimationFrame(step);
      };
      step(start);
    }
    choices.forEach((b,i)=>b.onclick=()=>{
      if(i!==model.run){model.last=model.run;model.run=i;save()}
      paint(true);
    });
    find(".u-run-info button").onclick=()=>paint(true);
    stop=()=>cancelAnimationFrame(frame);
    paint(false);
  }

  function levelUI(){
    board.innerHTML=`<div class="u-game">
      <div class="u-field"><div class="u-field-head"><strong>01　森林越栏</strong><span>模拟读数</span></div>
        <div class="u-course">${pin(2)}<img alt="森林越栏的第一道横杆" width="360" height="278" src="assets/ar/first-forest.webp?v=4622b3d205" decoding="async"><i class="u-shadow"></i><i class="u-apple"></i><span class="u-bubble" aria-hidden="true"></span></div>
      </div>
      <div class="u-gauge">
        <p><label for="u-input">力度</label><output for="u-input"></output><strong role="status"></strong></p>
        <div class="u-meter">${pin(1)}
          <button type="button" aria-label="力度减 1">${icon("M5 12h14")}</button>
          <div><input id="u-input" type="range" min="0" max="400" step="1"><i aria-hidden="true"></i></div>
          <button type="button" aria-label="力度加 1">${icon("M5 12h14M12 5v14")}</button>
        </div>
        <button type="button" class="u-threshold"></button>
      </div></div>`;
    const input=find("#u-input"), game=find(".u-game"), jump=find(".u-threshold");
    const [minus,plus]=board.querySelectorAll(".u-meter button");
    const set=n=>{
      model.level=Math.min(400,Math.max(0,n));
      const ok=model.level>=300;
      game.classList.toggle("u-clear",ok);
      input.value=String(model.level);
      input.style.setProperty("--level",model.level/4+"%");
      const status=ok?"已越过第一道杆":"还差 "+(300-model.level);
      find(".u-gauge strong").textContent=ok?status:"门槛 300";
      find(".u-bubble").textContent=ok?"达标！":status;
      input.setAttribute("aria-valuetext",model.level+"，"+status);
      find("output").value=model.level;
      plus.disabled=model.level===400;minus.disabled=model.level===0;
      jump.textContent=ok?"回到 299":"调到 300";
    };
    jump.onclick=()=>{set(model.level<300?300:299);save()};
    plus.onclick=()=>{set(model.level+1);save()};
    minus.onclick=()=>{set(model.level-1);save()};
    input.oninput=()=>set(input.valueAsNumber);
    input.onchange=save;
    set(model.level);
  }
  tabs.forEach((button,n)=>{
    button.onclick=()=>{if(model.tab!==n){select(n);save()}};
    button.onkeydown=e=>{
      const to={ArrowLeft:(n+2)%3,ArrowRight:(n+1)%3,Home:0,End:2}[e.key];
      if(to===undefined||e.altKey||e.metaKey||e.ctrlKey)return;
      e.preventDefault();tabs[to].focus({preventScroll:true});tabs[to].click();
    };
  });
  // Avoid the browser's edge gestures, sliders, and vertical reading.
  let down;
  listen(board,"pointerdown",e=>{
    down=null;
    if(!e.isPrimary||e.pointerType!=="touch"||e.clientX<28||e.clientX>innerWidth-28||
      e.target.closest("button,input,select,.u-wheel,.u-meter"))return;
    down={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId};
  });
  listen(board,"pointercancel",()=>{down=null});
  listen(board,"pointerup",e=>{
    const a=down;down=null;
    if(!a||a.id!==e.pointerId||e.timeStamp-a.t>700||!model)return;
    const dx=e.clientX-a.x,dy=e.clientY-a.y;
    if(Math.abs(dx)<54||Math.abs(dx)<Math.abs(dy)*1.8)return;
    tabs[(model.tab+(dx<0?1:2))%3].click();
  });
  mark.onclick=()=>{
    model.inspect=!model.inspect;annotate();save();
    if(model.inspect && matchMedia("(max-width:860px)").matches &&
       rules.getBoundingClientRect().bottom>innerHeight-8){
      rules.scrollIntoView({block:"nearest",behavior:quiet.matches?"instant":"smooth"});
    }
  };
  signal.addEventListener("abort",()=>stop(),{once:true});
  select(model.tab);
  save();
  host.hidden=false;
  if(location.hash==="#ui" && !history.state?.portfolioPosition)host.scrollIntoView({behavior:"instant"});
});
