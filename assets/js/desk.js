// A classroom interface study. The five example rolls live only in this tab.
window.portfolio.mount(signal => {
  const desk = document.getElementById("teacher-desk");
  if (!desk || !desk.querySelector(".sp-app[hidden]")) return;
  const find = selector => desk.querySelector(selector);
  const ui = find(".sp-app");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const progress = window.portfolio.progress("teacher-desk");
  const runs = [
    {part: .285, label:"第一弯"}, {part: 1, label:"到达终点"},
    {part: .676, label:"第二弯"}, {part: .638, label:"第二弯"},
    {part: 1, label:"到达终点"}
  ];
  const routes = [
    {name:"双弯", text:"保留两段原弯道", path:"M52 153H127C198 153 172 66 243 66H330C412 66 369 153 450 153H548",icon:"M3 19H8C16 19 10 5 20 5H28C37 5 31 19 39 19H45"},
    {name:"缓弯", text:"让第二弯更平缓", path:"M52 153H127C198 153 172 66 243 66H263C360 66 380 153 496 153H548",icon:"M3 19H8C16 19 10 5 20 5Q27 5 34 14Q38 19 45 19"},
    {name:"直道", text:"换成直线轨道", path:"M52 153H548",icon:"M3 12H45"}
  ];
  const prev=progress.saved || {};
  let selected = runs[prev.selected] ? prev.selected : 0;
  let last = runs[prev.last] ? prev.last : null;
  let plan = routes[prev.plan] ? prev.plan : 0;
  let draft = routes[prev.draft] ? prev.draft : 0;
  let undo = routes[prev.undo] ? prev.undo : null;
  let mode = prev.mode === "edit" || (prev.mode === "saved" && undo!==null) ? prev.mode : "history";
  const save = () => progress.save({selected,last,plan,draft,undo,mode});
  const announce = msg => {find("[data-say]").textContent = msg;};
  const finished=runs.filter(row=>row.part===1).length;
  find("[data-finished]").textContent=finished+" / "+runs.length;
  find(".sp-rounds").innerHTML=runs.map((row,i)=>`<button type="button" class="sp-take" data-take="${i}" aria-label="第 ${i+1} 次，${row.label}，回放">
    <span>0${i+1}</span><i aria-hidden="true"><i style="width:${row.part*100}%"></i></i><b>${row.label}</b>
  </button>`).join("");
  find(".sp-plans").innerHTML=routes.map((route,i)=>`<button type="button" class="sp-plan" data-plan="${i}">
    <svg viewBox="0 0 48 24" width="42" height="21" aria-hidden="true"><path d="${route.icon}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
    <span><b>${route.name}</b>${route.text}</span><i aria-hidden="true"></i></button>`).join("");

  // One centre line defines the timber pieces, the groove and every ball position.
  const map=find(".sp-map");
  map.innerHTML=`<svg viewBox="0 0 600 241" aria-hidden="true">
    <defs>
      <linearGradient id="sp-beech" x1="0" y1="0" x2=".16" y2="1"><stop stop-color="#fff2cc"/><stop offset="1" stop-color="#ebbc86"/></linearGradient>
      <linearGradient id="sp-wall" x1="0" y1="0" x2="1" y2=".3"><stop stop-color="#ab7047"/><stop offset=".35" stop-color="#d9965a"/><stop offset=".6" stop-color="#ab663d"/><stop offset="1" stop-color="#d69660"/></linearGradient>
      <radialGradient id="sp-marble" cx=".32" cy=".24" r=".76"><stop stop-color="#ffdfae"/><stop offset=".38" stop-color="#ff9143"/><stop offset=".76" stop-color="#ef5c20"/><stop offset="1" stop-color="#ab3719"/></radialGradient>
      <pattern id="sp-grain" width="90" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(-7)"><path fill="none" stroke="#9e572a" opacity=".13" stroke-width="1.2" d="M0 3Q13 1 45 4T90 3M0 12Q38 10 55 13T90 12M12 21Q60 24 74 19M38 28h45"/></pattern>
      <pattern id="sp-flag" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#ffffee"/><path d="M0 0h6v6H0zm6 6h6v6H6z" fill="#174438"/></pattern>
    </defs>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path data-course stroke="#4f482e" stroke-opacity=".12" stroke-width="90" transform="translate(0 19)"/>
      <path data-course stroke="url(#sp-wall)" stroke-width="88" transform="translate(0 13)"/>
      <path data-course stroke="url(#sp-beech)" stroke-width="88"/>
      <path data-course stroke="url(#sp-grain)" stroke-width="88"/>
      <path data-course stroke="#fff3cf" stroke-width="50" transform="translate(0 2)"/>
      <path data-course stroke="#935635" stroke-width="47"/>
      <path data-course stroke="#c48554" stroke-width="43" transform="translate(0 3)"/>
      <path data-course stroke="#edb779" stroke-width="36" transform="translate(0 5)"/>
      <path data-course stroke="#ffeacc" stroke-width="4" stroke-dasharray="3 10"/>
      <path class="sp-trail" stroke="#20664f" stroke-width="5"/>
    </g>
    <g class="sp-joins"></g>
    <g transform="translate(52 153)">
      <circle r="11" fill="#166252"/><circle r="5" fill="#a9e1c3"/>
      <text y="-60">起点</text>
    </g>
    <g transform="translate(548 153)">
      <ellipse rx="14" ry="7" opacity=".23" fill="#5d4728"/>
      <path d="M0 0v-80" stroke="#534833" stroke-width="5" stroke-linecap="round"/>
      <path d="M2-80h32v24H2z" fill="url(#sp-flag)" stroke="#24564a" stroke-width="1.5"/>
      <text y="-94">终点</text>
    </g>
    <g class="sp-marker">
      <ellipse fill="#381a0d" opacity=".26" rx="21" ry="10" cy="6"/>
      <circle r="18" cy="-7" fill="url(#sp-marble)"/>
      <circle cx="-6" cy="-15" r="3" opacity=".8" fill="#fff"/>
      <path d="M-8-45H8L0-33Z" fill="#184e3e"/>
    </g>
  </svg>`;
  const path=find(".sp-trail");
  const marker=find(".sp-marker");
  const playButton=find(".sp-replay");
  let length=0, tick=0;
  function position(fraction){
    const point=path.getPointAtLength(fraction*length);
    marker.setAttribute("transform",`translate(${point.x} ${point.y})`);
    path.style.strokeDasharray=`${fraction*length} ${length+1}`;
  }
  function draw(index){
    const d=routes[index].path;
    map.querySelectorAll("[data-course],.sp-trail").forEach(p=>p.setAttribute("d",d));
    length=path.getTotalLength();
    find(".sp-joins").innerHTML=[.105,.49,.892].map(f=>{
      const pt=path.getPointAtLength(length*f), to=path.getPointAtLength(length*f+1);
      const angle=Math.atan2(to.y-pt.y,to.x-pt.x)*180/Math.PI;
      return `<g transform="translate(${pt.x} ${pt.y}) rotate(${angle})"><path stroke="#9a613c" opacity=".55" stroke-width="2" d="M0-44v20M0 24v20"/><path stroke="#fff6d3" d="M2-44v20M2 24v20"/></g>`;
    }).join("");
  }
  function halt(){
    cancelAnimationFrame(tick);
    tick=0;
    ui.classList.remove("is-running");
  }
  function replay(){
    halt();
    const reviewing = mode==="history";
    const end = reviewing ? runs[selected].part : 1;
    const duration = 700+end*710;
    const start=performance.now();
    const complete=()=>{
      position(end);
      halt();
      announce(reviewing ? "第 "+(selected+1)+" 次回放完成，"+runs[selected].label : "预跑完成，仅展示路线。");
    };
    if(reduced.matches) return complete();
    ui.classList.add("is-running");
    function advance(now){
      const f=Math.max(0,Math.min(1,(now-start)/duration));
      if(f===1) return complete();
      position(end*(f*f*(3-2*f)));
      tick=requestAnimationFrame(advance);
    }
    advance(start);
  }
  function render(){
    halt();
    const reviewing=mode==="history";
    const index=reviewing ? 0 : draft;
    const run=runs[selected];
    const message=reviewing ? "第 "+(selected+1)+" 次 · "+(run.part===1?run.label:"停在"+run.label) : "下轮预览 · "+routes[draft].name;
    find("#sp-status").textContent=message;
    find(".sp-review").hidden=!reviewing;
    find(".sp-settings").hidden=mode!=="edit";
    find(".sp-saved").hidden=mode!=="saved";
    find(".sp-saved h3").textContent="下轮已设为"+routes[plan].name;
    find("[data-saved]").textContent="当前方案 · "+routes[plan].name;
    find("[data-save]").disabled=draft===plan;
    find("[data-save]").textContent=draft===plan?"与当前方案相同":"保存到下一轮";
    find("[data-next]").innerHTML=plan ? "查看下轮方案 <span aria-hidden='true'>→</span>" : "调整下一轮 <span aria-hidden='true'>→</span>";
    find(".sp-replay span").textContent=reviewing?"回放":"预跑";
    find("#sp-maptext").textContent=reviewing ? "橙色小球表示这次的停点。" : [
      "双弯是本组练习的路线。",
      "保留第一弯，第二弯向外展开。",
      "移除两个弯道，起点和终点不变。"
    ][draft];
    desk.querySelectorAll("[data-take]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.take===selected)));
    desk.querySelectorAll("[data-plan]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.plan===draft)));
    desk.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.tab==="history")===reviewing)));
    draw(index);
    position(reviewing?run.part:0);
    return message;
  }
  ui.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b || b.disabled)return;
    const a=b.dataset;
    if(b===playButton)return replay();
    let focus="",note="",play=false;
    if("take" in a){
      if(selected!==+a.take)last=selected;
      selected=+a.take;
      play=true;
    } else if("plan" in a) {
      draft=+a.plan;
    } else if("next" in a || "tab" in a || "edit" in a){
      mode=a.tab||"edit";
      if("next" in a||"edit" in a) focus='[data-plan="'+draft+'"]';
    } else if("save" in a){
      undo=plan;plan=draft;mode="saved";
      note="已将"+routes[plan].name+"保存到下一轮。本组记录保留。";
      focus="[data-edit]";
    } else if("undo" in a && undo!==null) {
      draft=plan=undo;
      undo=null;
      mode="edit";
      note="已撤销，下轮恢复为"+routes[plan].name+"。";
      focus='[data-plan="'+draft+'"]';
    } else return;
    const message=render();
    save();
    announce(note||message);
    if(play)replay();
    if(focus)find(focus).focus({preventScroll:true});
  },{signal});
  signal.addEventListener("abort",halt,{once:true});
  ui.hidden=false;
  render();
});
