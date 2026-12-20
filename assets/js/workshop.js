// Directions and states are local to this history entry. No scoring or remote submission.
window.portfolio.mount(signal=>{
 const main=document.querySelector("main.workshop");
 if(!main)return;
 const get=q=>main.querySelector(q);
 const all=q=>[...main.querySelectorAll(q)];
 const frame=get("#ws-frame"),panel=get("#ws-article"),bar=get("#ws-comments");
 const tabs=all("[data-show]");
 const keys=tabs.map(b=>b.dataset.show);
 const marker=window.portfolio.progress("ui-showcase");
 const remembered={...marker.saved};
 const handoff=window.portfolio.takeTrial();
 const entry=handoff?.tab===keys.indexOf(location.hash.slice(1))?handoff:null;
 // Only carry the fields shared by the small preview and its full prototype.
 // Keep local edits for repeat visits to the same sample and all unrelated tabs.
 const entryId=entry&&[entry.record,[entry.run,entry.last??3].join("-"),String(entry.level)][entry.tab];
 const seeds=remembered.seeds??={};
 let incoming=entry&&seeds[keys[entry.tab]]!==entryId?entry:null;
 if(incoming)seeds[keys[entry.tab]]=entryId;
 const reduced=matchMedia("(prefers-reduced-motion:reduce)");
 const event=(el,ev,fn)=>el.addEventListener(ev,fn,{signal});
 const symbol=(d,w=24)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${w}"><path d="${d}"/></svg>`;
 const arrow=symbol("M5 12H19M13 6l6 6-6 6");
 const next=symbol("m9 6 6 6-6 6");
 const restart=symbol("M3 4v6h6M4 9a8.5 8.5 0 1 1 0 6");
 const check=symbol("m5 12 4.5 4.5L19 7");
 const label=(n,where="")=>`<i class="ws-pin ${where}" data-spot="${n}" aria-hidden="true">${n}</i>`;
 const motion=(el,frames=[{opacity:.55,translate:"0 5px"},{opacity:1,translate:"0 0"}],duration=250)=>{
   if(el && !reduced.matches)el.animate?.(frames,{duration,easing:"cubic-bezier(.2,.8,.2,1)"});
 };
 let selected,control,notes=false,topic=1,alertTimer;
 const title=["双端运营","练习记录","游戏反馈"];
 const config=[
  {name:"Style Draw",type:"运营后台 × 玩家端",url:"ai/style-draw.html#test-log",more:"看 14 条原始测试记录",
   title:"活动还没发布，谁能看到改动？",
   summary:"我把草稿和已发布版本分开。运营改概率时，玩家仍按原规则抽奖。发布后保留旧数值，撤回也不重置已用次数。这个盲盒演示改编自原项目的三条测试需求，发布和抽奖都在本页模拟。",
   notes:["从测试原文提取规则。一个活动指定了两个站点时，先让运营选定一个，避免擅自发布。","同时写出总数和差额。超过 100% 会拦截发布，编辑中的数字仍保留。","玩家只看到已发布的版本。模拟丢失回执后重试，只核对版本号，不再发布一次。"],
   colors:[["墨色","#232522"],["酒红","#8C293A"],["麦穗","#E3B570"],["纸张","#FBF6EB"]],
   tokens:"8 px 间距 · 12 px 圆角",sample:"发布按钮",states:["可发布","校验失败","同步中","已发布"],captions:["草稿已通过校验，等运营确认。","合计 110%，保留草稿并提示差额。","回执还没到，防止重复提交。","保留旧值和撤回入口，方便核对。"]},
  {name:"Speechplay",type:"老师端 × 练习回放",url:"projects/speechplay.html#teacher-desk",more:"试试实物轨道对应的老师端",
   title:"能把两次尝试放在一起看吗？",
   summary:"我用相同的起点和轨道对齐每次尝试。选中一条记录，就能在轨道上定位停点。换轨只影响下一轮，已经完成的五次尝试始终可以回看。这里使用示例记录。",
   notes:["每一列都代表一次尝试。高度对应小球走过的路程，点任意一列都能回放。","实线跟随当前尝试，虚线圈保留对照点。两次都停在弯道时，可以比较具体位置。","先预跑再保存。即使已保存，也能撤销这次换轨，不会改写练习记录。"],
   colors:[["深靛","#272E50"],["鸢尾","#6356BC"],["杏橙","#FF995C"],["雾紫","#F2F0FC"]],
   tokens:"8 px 间距 · 20 px 圆角",sample:"练习记录",states:["待回放","回放中","已暂停","已结束"],captions:["选中第 3 次，先看小球的停点。","进度条显示播放时间，轨道显示路程。","保留时间和位置，再按一下就能继续。","时间走完了，小球停在全程的 67.6%。"]},
  {name:"AR Pressure Quest",type:"游戏界面 × 力度反馈",url:"projects/ar-pressure-quest.html#playable",more:"打开三维关卡",
   title:"孩子盯着赛道，也能看懂提示。",
   summary:"我把力度门槛、前进反馈和下一步提示排在角色附近。三种关卡共用一套操作，松手可以休息。这里沿用原型的 300 门槛，把传感器输入做成可操作的网页模拟。",
   notes:["进度按路段计算。切换关卡时保留每条赛道的当前位置。","达到 300 才允许前进。读数、刻线和文字同步变化，不依赖颜色判断。","按住或点按都可以体验。松开停在原地，暂停和切到其他页面也会停止推进。"],
   colors:[["松针","#175E48"],["薄荷","#91D8B7"],["日光","#FFCE66"],["暖白","#FFFCF2"]],
   tokens:"8 px 间距 · 24 px 圆角",sample:"推进控制",states:["未达标","推进中","已暂停","已到达"],captions:["还差 1，告诉玩家再加一点就能出发。","达到 300，角色开始移动。","记住停下的位置，等玩家继续。","到达终点，邀请玩家进入下一关。"]}
 ];
 const header=(el,s)=>el.textContent=s;
 function announce(s){
   const area=get(".ws-announce");clearTimeout(alertTimer);area.textContent=s;
   alertTimer=setTimeout(()=>area.textContent="",2600);
 }
 function save(){
   if(!control||signal.aborted)return;
   remembered[keys[selected]]=control.read();
   marker.save(remembered);
 }
 const annotations=[["需求","校验","玩家端"],["记录","停点","换轨"],["路段","力度","推进"]];
 let focusRequest;
 function inspect(which,follow=false){
   cancelAnimationFrame(focusRequest);
   topic=which;notes=!!which;
   get("[data-notes]").setAttribute("aria-pressed",String(notes));
   get("[data-notes] span").textContent=notes?"收起标注":"设计标注";
   bar.hidden=!notes;
   frame.dataset.topic=String(topic);
   control?.reveal?.(topic);
   if(!notes)return;
   const desc=control?.note?.(topic)||config[selected].notes[topic-1];
   const copy=get("#ws-comments p");
   if(copy.textContent!==desc)copy.textContent=desc;
   all(".ws-dots button").forEach((el,i)=>{
     el.setAttribute("aria-pressed",String(i+1===topic));
     el.setAttribute("aria-label",annotations[selected][i]+"标注");
     el.querySelector("span").textContent=annotations[selected][i];
   });
   if(!follow)return;
   // Show the target along with the explanation, even if a short screen has to scroll.
   focusRequest=requestAnimationFrame(()=>{
     const pin=get('[data-spot="'+topic+'"]');
     if(!pin||!pin.getClientRects().length||signal.aborted)return;
     const box=pin.getBoundingClientRect(),top=document.querySelector(".nav")?.getBoundingClientRect().bottom||0;
     const above=top+bar.offsetHeight+22;
     const y=box.top>innerHeight-94?box.top-innerHeight+104:box.top<above?box.top-above:0;
     if(y)window.scrollBy({top:y,behavior:reduced.matches?"instant":"smooth"});
   });
 }
 function tokens(info){
   header(get(".ws-tokens span"),info.tokens);
   const palette=get(".ws-palette");
   palette.innerHTML=info.colors.map(([name,color])=>`<button type="button" aria-label="复制${name}色值 ${color}" title="复制色值 ${color}"><i style="--sample:${color}"></i><span>${name}</span><code>${color}</code></button>`).join("")+
     '<span class="sr-only" role="status"></span>';
   all(".ws-palette button").forEach((b,n)=>b.onclick=async()=>{
     const code=b.querySelector("code"),[name,color]=info.colors[n];
     clearTimeout(b.resetColor);
     try{
       await navigator.clipboard.writeText(color);
       if(!b.isConnected||signal.aborted)return;
       code.textContent="已复制";
       palette.lastChild.textContent=name+" "+color+" 已复制";
       b.resetColor=setTimeout(()=>{code.textContent=color},1550);
     }catch{
       code.textContent=color;
       const range=document.createRange(),selection=getSelection();
       range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);
       palette.lastChild.textContent="色值已选中，可手动复制";
     }
     motion(b.querySelector("i"));
   });
   const sample=get(".ws-component");
   sample.innerHTML=`<div class="ws-options" role="group" aria-label="${info.sample}">${info.states.map((s,i)=>`<button type="button" aria-pressed="false">${s}</button>`).join("")}</div><div class="ws-example"><div class="ws-snapshot" aria-hidden="true"><div class="ws-readout"><span></span><div><i></i></div></div><div class="ws-piece"></div></div><p role="status"></p><button type="button" data-explain>看标注 ${symbol("M12 20V5M5 12l7-7 7 7")}</button></div>`;
   const buttons=all(".ws-options button");
   const explain=get("[data-explain]");
   explain.onclick=()=>{
     const target=Number(explain.dataset.explain);
     inspect(target);
     const anchor=get(".ws-mast");
     anchor.scrollIntoView({block:"start",behavior:reduced.matches?"instant":"smooth"});
     get(".ws-dots button:nth-child("+target+")").focus({preventScroll:true});
     const arrive=()=>{
       if(!signal.aborted&&notes&&topic===target&&explain.isConnected)inspect(target,true);
     };
     if(reduced.matches||scrollY<2)arrive();
     else if("onscrollend" in window)window.addEventListener("scrollend",arrive,{signal,once:true});
     else setTimeout(arrive,700);
   };
   const display=n=>{
     explain.dataset.explain=[[2,2,3,3],[1,2,2,3],[2,3,3,1]][selected][n];
     sample.dataset.variant=n;
     buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===n)));
     header(get(".ws-example p"),info.captions[n]);
     const face=get(".ws-piece");
     const labels=[["确认发布","超出上限","等待回执","第 2 版"],["回放第 3 次","暂停","继续回放","停在第二弯"],["还差 1","推进中","继续前进","已到达"]];
     const values=[["概率合计　100%","概率合计　110%","草稿　→　玩家端","玩家端　V2"],["停点　67.6%","0.5 / 1.6 s","1.0 / 1.6 s","1.6 / 1.6 s"],["力度　299 / 300","力度　300 / 300","路程　36%","路程　100%"]];
     const ratios=[[100,100,70,100],[67.6,31.25,62.5,100],[66.44,66.67,36,100]];
     get(".ws-readout span").textContent=values[selected][n];
     get(".ws-readout i").style.width=ratios[selected][n]+"%";
     const alert=symbol("M12 8v5m0 3h.01M12 3 2 21h20Z"),run=symbol("M7 5v14l11-7z");
     const pause=symbol("M8 5v14M16 5v14"),forward=symbol("M5 16l7-7 7 7M5 10l7-7 7 7");
     const icons=[[arrow,alert,restart,check],[run,pause,run,check],[alert,forward,pause,check]];
     face.innerHTML=icons[selected][n]+labels[selected][n];
     motion(face);
   };
   buttons.forEach((b,i)=>b.onclick=()=>display(i));
   display(0);
 }
 function open(i,write=false,reset=false){
   if(selected===i&&!reset)return;
   if(control){save();control.dispose?.();control=null}
   if(write && selected!==undefined && selected!==i){
     const prev=tabs[selected].getBoundingClientRect(),to=tabs[i].getBoundingClientRect();
     tabs[i].style.setProperty("--switch-offset",prev.x-to.x+"px");
     tabs[i].style.setProperty("--switch-scale",prev.width/Math.max(to.width,1));
   }
   selected=i;
   if(reset){delete remembered[keys[i]];notes=false}
   const info=config[i];
   main.dataset.product=panel.dataset.product=keys[i];
   panel.setAttribute("aria-labelledby",tabs[i].id);
   get(".ws-fallback").hidden=true;panel.hidden=false;
   tabs.forEach((b,n)=>{b.tabIndex=n===i?0:-1;b.setAttribute("aria-selected",String(n===i))});
   header(get(".ws-name b"),info.name);
   header(get(".ws-name span"),info.type);
   header(get(".ws-reflection h2"),info.title);
   header(get(".ws-intent"),info.summary);
   get("#ws-project").href=info.url;
   get("#ws-project").dataset.origin="UI · "+title[i];
   delete get("#ws-project").dataset.record;
   get("#ws-project").innerHTML=info.more+arrow;
   get("#ws-go").innerHTML="下一个 · "+title[(i+1)%tabs.length]+arrow;
   frame.innerHTML="";
   control=(i===0?draw:i===1?teacher:game)(remembered[keys[i]],incoming);
   incoming=null;
   inspect(notes?(control.topic?.()||1):0);
   tokens(info);save();
   if(write) {
     try{history.replaceState(history.state,"","#"+keys[i])}catch{}
     motion(frame);
   }
   if(reset)announce("已恢复初始状态");
 }
 tabs.forEach((b,i)=>{
   b.onclick=()=>open(i,true);
   b.onkeydown=e=>{
     const to={Home:0,End:2,ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3}[e.key];
     if(to===undefined||e.ctrlKey||e.metaKey||e.altKey)return;
     e.preventDefault();tabs[to].focus({preventScroll:true});open(to,true);
   };
 });
 get(".ws-dots").innerHTML=[1,2,3].map(n=>`<button type="button" aria-label="第 ${n} 条设计标注">${n}<span></span></button>`).join("");
 all(".ws-dots button").forEach((b,i)=>b.onclick=()=>inspect(i+1,true));
 get("[data-notes]").onclick=()=>inspect(notes?0:control?.topic?.()||1,true);
 event(main,"keydown",e=>{
   if(e.key==="Escape"&&notes){inspect(0);get("[data-notes]").focus({preventScroll:true})}
 });
 get("#ws-comments>button").onclick=()=>{inspect(0);get("[data-notes]").focus()};
 get("[data-start-over]").onclick=()=>open(selected,false,true);
 get("#ws-go").onclick=()=>{
   const i=(selected+1)%3;
   open(i,true);tabs[i].focus({preventScroll:true});main.scrollIntoView({behavior:reduced.matches?"instant":"smooth"});
 };
 get("[data-copy-link]").onclick=async()=>{
   const u=new URL(location.href);u.hash=keys[selected];u.search="";
   try{await navigator.clipboard.writeText(u.href);announce("已复制这个界面的链接")}
   catch{
     if(signal.aborted)return;
     const fallback=get(".ws-announce");clearTimeout(alertTimer);
     fallback.innerHTML='<input aria-label="手动复制界面链接" readonly><button type="button">完成</button>';
     const field=fallback.querySelector("input");field.value=u.href;field.focus();field.select();
     fallback.querySelector("button").onclick=()=>{fallback.textContent="";get("[data-copy-link]").focus()}
   }
 };
 function match(){return Math.max(0,keys.indexOf(location.hash.slice(1)))}
 event(window,"hashchange",()=>{if(keys.includes(location.hash.slice(1)))open(match())});
 event(document,"visibilitychange",()=>{if(document.hidden)control?.pause?.()});
 event(window,"pagehide",()=>control?.pause?.());
 signal.addEventListener("abort",()=>{control?.dispose?.();clearTimeout(alertTimer);cancelAnimationFrame(focusRequest)},{once:true});
 open(match());


 function draw(old,from){
   const initial=()=>({mode:0,site:"德国",cap:1,weights:["60","30","20"],pane:"edit",screen:"live",version:1,
    live:{site:"德国",weights:[5,15,25],cap:1,version:1},previous:null,receipt:false});
   const s=old||initial();
   const defaultText=["头奖 60%，二等奖 30%，三等奖 20%。","加拿大和法国各做一场活动，玩法相同。","抽奖机会从 1 次改成 2 次，保留已用次数。"];
   const rewards=["围巾","短靴","托特包"];
   const issues=["概率超限","站点冲突","改次数"];
   const codes=["X01","X02","M02"];
   function chooseSample(n){
     s.mode=n;
     s.site=n===1?"":"德国";
     s.weights=n===0?["60","30","20"]:["5","15","25"];
     s.cap=n===2?2:1;
     s.screen=n===2?"draft":"live";
     s.settings=n!==0;
   }
   const sample=codes.indexOf(from?.record);
   if(sample!==-1&&!s.receipt){
     chooseSample(sample);
     s.pane="edit";
   }
   frame.innerHTML=`<div class="atelier">
    <div class="sd-cover"><img class="sd-illustration" data-src="cover" src="assets/samples/sd-cover.webp" alt="风吹起围巾的秋日穿搭插画" width="680" height="544" fetchpriority="high">
           <div class="sd-title"><small>OFF DUTY <i></i> N° 01</small><strong>Style<br><em>Draw.</em></strong><span>衣橱风格局</span></div>
          </div>
    <div class="sd-panels" role="group" aria-label="切换操作界面">
      <button type="button" data-pane="edit">编辑草稿</button>
      <button type="button" data-pane="phone">玩家当前版 <span data-live-id></span></button>
    </div>
    <div class="sd-screen">
      <div class="sd-header">
        <div class="sd-lockup"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" stroke="none" d="M2 2h17L2 19zm0 22L24 2h6v6L8 30H2zm11 6 17-17v17z"/></svg>Style Draw</div>
        <span>活动发布</span>
        <div class="sd-mark"><i></i>本地模拟</div>
      </div>
      <div class="sd-interior">
        <section class="sd-seed">
          ${label(1)}
          <div class="sd-line-title"><h2>需求示例</h2><div class="sd-scenarios" role="group" aria-label="需求示例">${issues.map((name,i)=>`<button type="button" data-issue="${i}">${name}</button>`).join("")}</div></div>
          <div class="sd-utterance">
            <p></p><button type="button" data-seed>生成草稿 ${arrow}</button>
          </div>
        </section>
        <button type="button" class="sd-summary" aria-controls="sd-rules" aria-expanded="false"><span>活动规则</span><b></b>${symbol("m6 9 6 6 6-6")}</button>
        <div class="sd-settings" id="sd-rules">
         <div class="sd-site">
          <label for="site-pick">活动站点</label>
          <div><select id="site-pick"><option value="">选择一个站点</option><option>德国</option><option>加拿大</option><option>法国</option></select>${symbol("m6 9 6 6 6-6")}</div>
         </div>
         <div class="sd-chances" role="group" aria-label="每人可抽次数">
           <span>每人可抽</span><div>${[1,2,3].map(n=>`<button type="button" data-total="${n}">${n} 次</button>`).join("")}</div>
         </div>
        </div>
        <div class="sd-pool">
          ${label(2)}
          <div class="sd-line-title"><h2>奖池配置</h2><p>概率合计 <b data-tally></b></p></div>
          <div class="sd-meter" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="sd-items">
            ${["scarf","boots","tote"].map((src,i)=>`<div class="sd-item">
              <img src="assets/samples/sd-${src}.webp" width="48" height="48" alt="">
              <label for="weight-${i}"><i></i>${["头奖","二等奖","三等奖"][i]} <span>${rewards[i]}</span></label>
              <div class="sd-arrows">
                <button type="button" data-amount="-5" aria-label="${rewards[i]}减少 5 个百分点">${symbol("M6 12h12")}</button>
                <div><input id="weight-${i}" type="text" inputmode="decimal" autocomplete="off" maxlength="6" aria-describedby="sd-message" aria-label="${rewards[i]}中奖率，百分比">%</div>
                <button type="button" data-amount="5" aria-label="${rewards[i]}增加 5 个百分点">${symbol("M6 12h12M12 6v12")}</button>
              </div>
            </div>`).join("")}
          </div>
        </div>
        <div id="sd-message" role="status" aria-atomic="true"></div>
        <div class="sd-action"><button type="button" data-correct></button><button type="button" data-publish></button></div>
        <button type="button" class="sd-flip" data-compare><span></span>${arrow}</button>
      </div>
    </div>
    <div class="sd-side">
      <div class="sd-switch" role="group" aria-label="对照玩家看到的版本">
        <button type="button" data-display="live">玩家当前版</button>
        <button type="button" data-display="draft">草稿预览</button>
      </div>
      <div class="sd-device">
        ${label(3)}
        <div class="sd-skin">
          <div class="sd-ticket">
            <div class="sd-issue"><span data-place></span><b data-published></b></div>
            <h3>本期盲盒</h3>
            <div class="sd-catalog">${rewards.map((name,i)=>`<div><img src="assets/samples/sd-${["scarf","boots","tote"][i]}.webp" width="56" height="56" alt="${name}"><span>${name}</span><div class="sd-rate"><del></del><strong></strong><small></small></div></div>`).join("")}</div>
            <div class="sd-punch"><span data-used-count></span><b data-left></b></div>
            <div class="sd-diff" hidden></div>
            <button type="button" data-use></button>
            <p data-answer role="status"></p>
          </div>
        </div>
      </div>
      <div class="sd-connection">
       <button type="button" data-net role="switch" aria-checked="false"><i></i>模拟回执丢失</button>
       <span data-receipt></span>
      </div>
      <div class="sd-mobile-actions"><button type="button" data-revoke hidden>${restart}撤回发布</button>
        <button type="button" class="sd-flip" data-edit>返回草稿 ${arrow}</button></div>
    </div>
   </div>`;
   const inputs=all(".sd-arrows input"),pick=get("#site-pick"),publish=get("[data-publish]"),fix=get("[data-correct]");
   const chance=get("[data-use]"),message=get("#sd-message"),answer=get("[data-answer]");
   const net=get("[data-net]"), meter=get(".sd-meter"), device=get(".sd-device");
   const title=()=>{get(".sd-utterance p").textContent=defaultText[s.mode]};
   const pair=get(".atelier"),flip=get("[data-compare]"),mobile=matchMedia("(max-width:819px)");
   const summary=get(".sd-summary"),revoke=get("[data-revoke]");
   summary.onclick=()=>{s.settings=!s.settings;rules();save()};
   function rules(){
     summary.setAttribute("aria-expanded",String(!!s.settings));
     get(".sd-summary b").textContent=(s.site?s.site+"站":"待选站点")+" · 每人 "+s.cap+" 次";
     summary.classList.toggle("sd-unset",!s.site);
   }
   function updateLayout(){render("layout")}
   function pane(name,jump=false,temporary=false){
     pair.dataset.pane=name;
     if(!temporary)s.pane=name;
     all(".sd-panels button").forEach(el=>select(el,el.dataset.pane===name));
     if(jump&&mobile.matches){
       const current=get("button[data-pane="+name+"]");
       current.focus({preventScroll:true});
       const rect=pair.getBoundingClientRect();
       if(rect.top<70||rect.bottom>innerHeight)pair.scrollIntoView({block:"start",behavior:reduced.matches?"instant":"smooth"});
       motion(get(name==="edit"?".sd-screen":".sd-side"));
     }
     if(jump){
       save();
       if(notes)inspect(name==="phone"?3:1,true);
     }
   }
   all(".sd-panels button").forEach(el=>el.onclick=()=>pane(el.dataset.pane,true));
   get("[data-edit]").onclick=()=>pane("edit",true);
   flip.onclick=()=>pane("phone",true);
   const parse=raw=>{
     const t=raw.normalize("NFKC").trim().replace(/%$/,"");
     if(!/^(?:\d{1,3}(?:\.\d{1,2})?|\.\d{1,2})$/.test(t)||+t>100)return null;
     return Math.round(+t*100);
   };
   const select=(el,pressed)=>el.setAttribute("aria-pressed",String(pressed));
   function request(n,generate=false){
     if(s.receipt){message.textContent="先重试接收上一版的回执。";return}
     chooseSample(n);
     inputs.forEach((el,i)=>el.value=s.weights[i]);
     answer.textContent="";
     render(generate?"generate":"sample");
     if(notes&&topic===1)inspect(1);
     motion(get(".sd-pool"));motion(get(".sd-settings"));
   }
   function render(action="change"){
     title();rules();
     get("#ws-project").dataset.record=codes[s.mode];
     const values=s.weights.map(parse),bad=values.includes(null);
     const sum=values.reduce((total,n)=>total+(n||0),0);
     const over=sum>10000, ready=Boolean(s.site)&&!bad&&!over;
     const draft={site:s.site,weights:values.map(n=>n/100),cap:s.cap};
     const equals=ready&&s.site===s.live.site&&s.cap===s.live.cap&&draft.weights.every((n,i)=>n===s.live.weights[i]);
     const receipt=s.receipt;
     const delta=Math.round((sum-10000))/100;
     const isPublished=equals&&!receipt;
     pair.dataset.state=receipt?"pending":isPublished?"sent":ready?"valid":"blocked";
     get("[data-live-id]").textContent="V"+s.live.version;
     get("[data-pane=phone]").setAttribute("aria-label","玩家当前版，第 "+s.live.version+" 版");
     all("[data-issue]").forEach((el,i)=>select(el,i===s.mode));
     all("[data-total]").forEach((el,i)=>select(el,i+1===s.cap));
     pick.value=s.site;pick.setAttribute("aria-invalid",String(!s.site));
     meter.dataset.error=String(bad||over);
     get("[data-tally]").textContent=bad?"—":sum/100+"%";
     get("[data-tally]").classList.toggle("sd-excess",bad||over);
     inputs.forEach((el,i)=>{
       el.setAttribute("aria-invalid",String(values[i]===null));
       meter.children[i].style.width=(bad?0:values[i]*100/Math.max(sum,10000))+"%";
       const [sub,add]=el.closest(".sd-arrows").querySelectorAll("button");
       sub.disabled=values[i]===0||receipt;add.disabled=values[i]===10000||receipt;
       el.readOnly=receipt;
     });
     for(const el of all("[data-total], [data-issue], [data-seed], #site-pick"))el.disabled=receipt;
     if(!ready||equals||receipt)s.screen="live";
     else if(action==="change")s.screen="draft";
     all("[data-display]").forEach(el=>{
       select(el,el.dataset.display===s.screen);
       el.disabled=el.dataset.display==="draft"&&(!ready||equals||receipt);
     });
     let info=!s.site?"一份活动只能选一个站点。":bad?"请输入 0 到 100 的数字，最多两位小数。":over?"超出 "+delta+" 个百分点，暂不能发布。":equals?"与玩家端一致。":delta?"校验通过，未中奖概率 "+(-delta)+"%。":"合计 100%，可以发布。";
     if(action==="generate")info="已生成草稿。"+info;
     if(action==="blocked")info="已拦截。"+info;
     if(action==="published")info="已发布第 "+s.live.version+" 版，玩家端已同步。";
     if(receipt)info="回执未送达。重试只核对版本，不重复发布。";
     if(action==="retry")info="已确认第 "+s.live.version+" 版，只发布了 1 次。";
     if(action==="undo")info="已恢复上一版，已用次数不变。";
     message.dataset.kind=receipt?"retry":ready?"valid":"error";
     message.innerHTML=(ready&&!receipt?check:symbol("M12 8v5m0 3h.01M12 3 2 21h20Z"))+"<span>"+info+"</span>";
     const undo=!!s.previous&&isPublished;
     fix.hidden=receipt||ready&&!undo;
     fix.textContent=undo?"撤回发布":!s.site?"选加拿大站":over&&!bad&&values[1]+values[2]<=10000?"头奖改为 "+(10000-values[1]-values[2])/100+"%":"恢复有效概率";
     publish.innerHTML=receipt?"重试回执 "+restart:isPublished?"当前版本 "+check:ready?"确认发布 "+arrow:"尝试发布 "+arrow;
     publish.disabled=isPublished;
     // On a phone the single switch always leads to the actual player version.
     // Show pending values as a comparison, never as an already-published prize.
     const preview=s.screen==="draft"&&!mobile.matches;
     const compare=ready&&!equals&&!receipt;
     const current=preview?draft:s.live;
     const before=preview?s.live:isPublished?s.previous:null;
     const pending=mobile.matches&&compare;
     revoke.hidden=!undo;
     get("[data-place]").textContent=current.site+"站";
     const artwork=get(".sd-illustration"),file={"德国":"cover","法国":"street","加拿大":"night"}[current.site]||"cover";
     if(artwork.dataset.src!==file){
       artwork.dataset.src=file;
       artwork.src=`assets/samples/sd-${file}.webp`;
       artwork.alt=current.site+"站穿搭插画";
       get(".sd-title small").innerHTML=({"加拿大":"CITY LIGHTS <i></i> N° 02","法国":"CITY WALK <i></i> N° 03"})[current.site]||"OFF DUTY <i></i> N° 01";
       motion(artwork,[{opacity:.35},{opacity:1}],350);
     }
     const countChanged=preview&&s.live.cap!==current.cap;
     get("[data-left]").classList.toggle("sd-altered",countChanged);
     get("[data-place]").classList.toggle("sd-altered",preview&&s.live.site!==current.site);
     get("[data-compare] span").textContent=compare?"对照草稿与玩家当前版":receipt?"检查玩家端是否已更新":"查看玩家端第 "+s.live.version+" 版";
     get("[data-published]").textContent=preview?"未发布":"第 "+s.live.version+" 版";
     all(".sd-catalog strong").forEach((el,i)=>{
       const t=current.weights[i]+"%";
       if(el.textContent!==t){el.textContent=t;motion(el)}
       const old=el.previousElementSibling,waiting=el.nextElementSibling;
       const changed=!!before&&before.weights[i]!==current.weights[i];
       old.hidden=!changed;
       old.textContent=changed?before.weights[i]+"%":"";
       if(changed)old.setAttribute("aria-label",(preview?"玩家当前版":"上一版")+old.textContent);
       const planned=pending&&draft.weights[i]!==current.weights[i];
       waiting.hidden=!planned;
       waiting.textContent=planned?"草稿 "+draft.weights[i]+"%":"";
       el.classList.toggle("sd-altered",changed);
       el.setAttribute("aria-label",(preview?"草稿":"当前")+t);
     });
     const used=s.usage?.[current.site]??0;
     const left=Math.max(0,current.cap-used);
     get("[data-left]").textContent="还可抽 "+left+" 次";
     get("[data-used-count]").textContent="已用 "+used+" 次";
     chance.textContent=preview?"预览中":left?"模拟抽一次":"机会已用完";
     chance.disabled=preview||left===0;
     device.dataset.view=preview?"draft":"live";
     const deltaLines=[];
     if(before||pending){
       const a=pending?current:before,b=pending?draft:current;
       if(a.site!==b.site)deltaLines.push(a.site+"站 → "+b.site+"站");
       if(a.cap!==b.cap)deltaLines.push("每人 "+a.cap+" 次 → "+b.cap+" 次");
     }
     const diff=get(".sd-diff");
     diff.hidden=!deltaLines.length;
     diff.textContent=(pending||preview?"草稿 · ":"本次发布 · ")+deltaLines.join("，");
     device.dataset.difference=pending?"draft":before&&!preview?"published":"none";
     const changes=preview?[s.live.site!==current.site?"站点":"",countChanged?"次数":"",s.live.weights.some((w,i)=>w!==current.weights[i])?"概率":""].filter(Boolean).join("、"):"";
     answer.textContent=preview?changes+"已改 · 玩家暂不可见":action==="use"?"已记 1 次，修改上限不会清零":"每人 "+current.cap+" 次 · 不实际发奖";
     if(action!=="use"&&!preview){
       if(pending)answer.textContent="新规则尚未发布，抽奖仍按当前版本。";
       else if(before&&before.weights.some((v,i)=>v!==current.weights[i]))answer.textContent="划线数字是上一版的概率。";
     }
     net.setAttribute("aria-checked",String(Boolean(s.lost)));
     net.disabled=receipt;
     get("[data-receipt]").textContent=receipt?"等待回执":"已确认 V"+s.live.version;
     if(action!=="init")save();
     return {ready,draft,undo};
   }
   function send(){
     if(s.receipt){s.receipt=false;s.lost=false;render("retry");return}
     const {ready,draft}=render("check");
     if(!ready){
       render("blocked");
       motion(message,[{transform:"translateX(-4px)"},{transform:"translateX(3px)"},{transform:"translateX(0)"}]);
       return;
     }
     if(publish.disabled)return;
     s.previous=s.live;s.live={...draft,version:++s.version};
     s.receipt=!!s.lost;
     render("published");
     motion(get("[data-pane=phone]"));
     motion(device);
     motion(get("[data-published]"),[{transform:"scale(.92)",opacity:.3},{transform:"scale(1.08)",opacity:1},{transform:"scale(1)"}],380);
     if(!mobile.matches)motion(get(".sd-ticket"),[{translate:"0 6px",opacity:.65},{translate:"0 0",opacity:1}],360);
   }
   all("[data-issue]").forEach((el,i)=>el.onclick=()=>request(i));
   get("[data-seed]").onclick=()=>{
     request(s.mode,true);
     const el=get("[data-seed]");
     el.innerHTML="已填入 "+check;
     clearTimeout(el.ack);
     el.ack=setTimeout(()=>el.innerHTML="生成草稿 "+arrow,1250);
   };
   all("[data-total]").forEach(el=>el.onclick=()=>{s.cap=+el.dataset.total;render()});
   pick.onchange=()=>{s.site=pick.value;render()};
   inputs.forEach((el,i)=>{
     const commit=()=>{s.weights[i]=el.value;render()};
     el.oninput=commit;
     el.onkeydown=e=>{
       if(e.key==="Enter"&&!e.isComposing){e.preventDefault();el.blur();return}
       if(["ArrowUp","ArrowDown"].includes(e.key)&&!s.receipt){
         e.preventDefault();el.value=Math.max(0,Math.min(10000,(parse(el.value)??0)+(e.key==="ArrowUp"?100:-100)))/100;commit();
       }
     };
     el.closest(".sd-arrows").querySelectorAll("button").forEach(b=>b.onclick=()=>{
       el.value=String(Math.max(0,Math.min(10000,(parse(el.value)||0)+(+b.dataset.amount*100)))/100);commit();
     });
     el.value=s.weights[i];
   });
   fix.onclick=()=>{
     const key=fix.matches(":focus-visible");
     const {undo}=render("check");
     if(undo){
       s.live=s.previous;s.cap=s.live.cap;s.site=s.live.site;
       s.weights=s.live.weights.map(String);s.previous=null;
     }else if(!s.site)s.site="加拿大";
     else{
       const values=s.weights.map(parse);
       if(!values.includes(null)&&values[1]+values[2]<=10000)s.weights[0]=String((10000-values[1]-values[2])/100);
       else s.weights=["5","15","25"];
     }
     inputs.forEach((el,i)=>el.value=s.weights[i]);
     render(undo?"undo":"change");
     if(key&&fix.hidden)(publish.disabled?get('[data-display="live"]'):publish).focus({preventScroll:true});
   };
   publish.onclick=()=>{
     const key=publish.matches(":focus-visible");
     send();
     if(key&&publish.disabled)(fix.hidden?get('[data-display="live"]'):fix).focus({preventScroll:true});
   };
   all("[data-display]").forEach(el=>el.onclick=()=>{s.screen=el.dataset.display;render("view");motion(device)});
   chance.onclick=()=>{
     const used=(s.usage||={});
     if(chance.disabled||(used[s.live.site]??0)>=s.live.cap)return;
     used[s.live.site]=(used[s.live.site]||0)+1;
     render("use");
     motion(get(".sd-punch"));
   };
   net.onclick=()=>{s.lost=!s.lost;render("wire")};
   revoke.onclick=()=>{
     const key=revoke.matches(":focus-visible");
     fix.click();announce("已撤回发布，已用次数不变");
     if(key)get("[data-edit]").focus({preventScroll:true});
   };
   mobile.addEventListener("change",updateLayout);
   pane(s.pane||"edit");render("init");
   return {
     read:()=>s,
     topic:()=>s.pane==="phone"?3:1,
     note:i=>i===1?["用原记录的三档概率生成草稿。60%、30% 和 20% 加起来超过 100%，运营要先改好才能发布。","一条需求同时指向两个站点，先请运营选定一个，再发布对应的规则。","把次数从 1 改到 2。玩家如果已经抽过 1 次，发布后还能再抽 1 次。"][s.mode]:null,
     reveal:i=>pane(i?(i===3?"phone":"edit"):s.pane,false,true),
     dispose(){mobile.removeEventListener("change",updateLayout);clearTimeout(get("[data-seed]").ack)}
   };
 }



 function teacher(old,from){
   const s=old||{run:2,prior:3,compare:true,plan:0,previous:null,draft:0,edit:false};
   const trials=[.285,1,.676,.638,1];
   if(from&&trials[from.run]){
     s.run=from.run;
     s.prior=trials[from.last]?from.last:3;
     s.compare=true;s.edit=false;s.ratio=1;
   }
   const status=["第一弯","终点","第二弯","第二弯","终点"];
   const types=["双弯","缓弯","直道"];
   const paths=[
     "M54 182H133C205 182 181 63 253 63H382C460 63 430 182 510 182H574",
     "M54 182H133C205 182 181 63 253 63H291C405 63 423 182 537 182H574",
     "M54 182H574"
   ];
   const graphics=[
     "M1 20H9Q15 20 15 13T22 5H30Q37 5 37 13T45 20H50",
     "M1 20H9Q15 20 15 13T22 5H24C33 5 37 20 46 20H50",
     "M1 13H50"
   ];
   const playIcon=symbol("M7 5v14l12-7Z");
   const pauseIcon=symbol("M8 5v14M16 5v14");
   const flag=symbol("M5 21V4c4-4 9 4 14 0v10c-5 4-10-4-14 0");
   const loc=i=>trials[i]===1?"到达终点":"停在"+status[i];
   const trackHUD=`<svg viewBox="0 0 628 265" class="t-map" aria-label="双弯练习轨迹" role="img">
     <defs>
       <linearGradient id="rail-light" x2="0" y2="1"><stop stop-color="#ffe2b6"/><stop offset="1" stop-color="#f0b979"/></linearGradient>
       <linearGradient id="rail-wall" x2="0" y2="1"><stop stop-color="#a6633e"/><stop offset="1" stop-color="#be7447"/></linearGradient>
       <radialGradient id="t-orb" cx=".3" cy=".28" r=".72"><stop stop-color="#ffe49f"/><stop offset=".35" stop-color="#ff9b3e"/><stop offset="1" stop-color="#eb5118"/></radialGradient>
       <path id="t-route" d="${paths[0]}"/>
       <pattern id="t-grain" width="104" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
        <path d="M0 5Q30 1 65 5T104 5M0 16Q25 22 72 16T104 16" fill="none" stroke="#b27439" stroke-width="1" opacity=".18"/>
       </pattern>
       <pattern id="t-check" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="white"/><path fill="#352e54" d="M0 0h6v6H0zM6 6h6v6H6z"/></pattern>
     </defs>
     <g fill="none" stroke-linecap="round" stroke-linejoin="round">
       <use href="#t-route" stroke="#221844" stroke-opacity=".08" stroke-width="96" y="20"/>
       <use href="#t-route" stroke="url(#rail-wall)" stroke-width="88" y="14"/>
       <use href="#t-route" stroke="#fff0c8" stroke-width="89" y="-1"/>
       <use href="#t-route" stroke="url(#rail-light)" stroke-width="88"/>
       <use href="#t-route" stroke="url(#t-grain)" stroke-width="86"/>
       <use href="#t-route" stroke="#fff1c4" stroke-width="47" y="3"/>
       <use href="#t-route" stroke="#975432" stroke-width="46"/>
       <use href="#t-route" stroke="#c77f47" stroke-width="44" y="2"/>
       <use href="#t-route" stroke="#ecc182" stroke-width="40" y="4"/>
       <use href="#t-route" stroke="#ffedd0" stroke-width="5" stroke-dasharray="1 14" y="3"/>
       <use href="#t-route" stroke="#6955bf" stroke-width="5" y="3" class="t-trace"/>
     </g>
     <circle cx="54" cy="185" r="9" fill="#5649a9" stroke="#fff" stroke-width="3"/>
     <path d="M574 185v-80" fill="none" stroke="#342a4c" stroke-width="4" stroke-linecap="round"/>
     <path d="M576 105h38v24h-38z" fill="url(#t-check)" stroke="#352e54" stroke-width="1.5"/>
     <g class="t-orb"><ellipse cy="11" rx="18" ry="9" fill="#633312" opacity=".28"/><circle r="18" fill="url(#t-orb)"/></g>
     <g class="t-ghost" fill="none"><circle r="22" stroke="#fff" stroke-width="4"/><circle r="22" stroke="#282444" stroke-width="3" stroke-dasharray="6 5"/></g>
    </svg>`;
   frame.innerHTML=`<div class="teacher-pad">
    <header class="t-head"><b><svg viewBox="0 0 36 28" aria-hidden="true"><path d="M4 14V11A5 5 0 0 1 14 11V17A5 5 0 0 0 24 17V11A5 5 0 0 1 34 11V14" stroke="#6356bc" stroke-width="5"/><circle cx="4" cy="20.5" r="3.1" fill="#ff995c" stroke="none"/></svg>Speechplay</b>
      <span>老师端</span><span class="t-data">吹气练习　/　示例记录</span>
    </header>
    <div class="t-grid">
     <div class="t-stage">
       <div class="t-caption"><div><h2 role="status"></h2><p class="t-distance"></p></div>
         <button type="button" data-compare role="switch"><i></i>对照</button>
         <button type="button" data-program="0">回到记录</button>
       </div>
       <div class="t-surface">${label(2)}<div class="t-path">${trackHUD}</div>
         <div class="t-legend"><span></span><span></span></div>
       </div>
       <div class="t-player">
         <button type="button" data-play></button>
         <input aria-label="拖动回放进度" min="0" max="1000" step="1" type="range" value="1000">
         <output aria-live="off"></output><button type="button" data-rate aria-label="切换回放速度">1×</button>
       </div>
       <p class="t-bar-text"></p>
     </div>
     <div class="t-editor">
      <section class="t-history">
       ${label(1)}
       <div class="t-line"><h3>本组记录</h3><span class="t-metrics">${flag}5 次中有 2 次到达终点</span></div>
       <div class="t-chart" role="group" aria-label="选择回放记录">
        ${trials.map((v,i)=>`<button type="button" data-run="${i}" aria-label="第 ${i+1} 次，${loc(i)}"><span style="--val:${v*100}%"><i></i></span><b>0${i+1}</b></button>`).join("")}
       </div>
       <div class="t-insight"></div>
      </section>
      <section class="t-plan">${label(3)}
       <div class="t-line"><h3>下一轮怎么走？</h3><span class="t-current"></span></div>
       <div class="t-choices" role="group" aria-label="下一轮路线">${types.map((t,i)=>`<button type="button" data-rail="${i}"><svg viewBox="0 0 52 26" aria-hidden="true"><path d="${graphics[i]}"/></svg><span>${t}<small>${["沿用原来两段弯道","只放缓第二个弯","换成平直路线"][i]}</small></span><i></i></button>`).join("")}</div>
      </section>
      <div class="t-actions"><div class="t-saved" role="status"></div><button type="button" data-plan-action></button><button type="button" data-undo>撤销上次保存</button></div>
     </div>
    </div>
   </div>`;

   const stage=get(".t-grid"),active=get(".t-trace"),ball=get(".t-orb"),ghost=get(".t-ghost");
   const shape=get("#t-route"),slider=get(".t-player input"),pace=get("[data-rate]");
   const play=get("[data-play]"),action=get("[data-plan-action]"),undo=get("[data-undo]");
   const compare=get("[data-compare]");
   let handle=0,ratio=s.edit?0:1,speed=s.speed||1,length,playing=false;
   function showPace(){
     pace.textContent=speed+"×";
     pace.setAttribute("aria-label","切换回放速度，当前 "+speed+" 倍");
   }
   showPace();
   function locate(v){
     ratio=Math.max(0,Math.min(1,v));
     const to=length*ratio*(s.edit?1:trials[s.run]);
     const pt=shape.getPointAtLength(to);
     ball.setAttribute("transform",`translate(${pt.x} ${pt.y-2})`);
     active.setAttribute("stroke-dasharray",`${to} ${length}`);
     slider.value=Math.round(ratio*1000);
     slider.style.setProperty("--percent",slider.value/10+"%");
     const total=2.3*(s.edit?1:trials[s.run]);
     get(".t-player output").value=(ratio*total).toFixed(1)+" / "+total.toFixed(1)+" s";
     slider.setAttribute("aria-valuetext",(ratio*total).toFixed(1)+" 秒，共 "+total.toFixed(1)+" 秒");
   }
   function refresh(){
     play.innerHTML=(playing?pauseIcon:playIcon)+(playing?"暂停":ratio!==0&&ratio<1?"继续":s.edit?"预跑":"回放");
     play.classList.toggle("t-playing",playing);
   }
   function stop(){
     cancelAnimationFrame(handle);playing=false;refresh();
   }
   function start(restart=false){
     stop();
     if(reduced.matches){locate(1);refresh();return}
     if(restart||ratio===1)locate(0);
     playing=true;refresh();
     let last=performance.now();
     function draw(t){
       const dt=Math.min(74,Math.max(0,t-last));last=t;
       const duration=2300*(s.edit?1:trials[s.run]);
       locate(ratio+speed*dt/duration);
       if(ratio>=1){stop();save();return}
       handle=requestAnimationFrame(draw);
     }
     handle=requestAnimationFrame(draw);
   }
   function render(apply=false,seek){
     stop();
     const index=s.edit?s.draft:0;
     stage.dataset.mode=s.edit?"plan":"history";
     get("[data-program]").hidden=!s.edit;
     all("[data-run]").forEach((b,i)=>{
       b.setAttribute("aria-pressed",String(!s.edit&&i===s.run));
       b.classList.toggle("t-is-prior",s.compare&&i===s.prior&&s.run!==i);
     });
     shape.setAttribute("d",paths[index]);
     length=shape.getTotalLength();
     get(".t-map").setAttribute("aria-label",types[index]+"轨道"+(s.edit?"，预览下一轮":"，第 "+(s.run+1)+" 次"+loc(s.run)));
     get(".t-caption h2").textContent=s.edit?"下轮预跑 · "+types[index]:"第 "+(s.run+1)+" 次 · "+loc(s.run);
     get(".t-distance").textContent=s.edit?"预跑不会改变练习记录":"路程 "+Math.round(1000*trials[s.run])/10+"%";
     get(".t-insight").textContent=s.edit?"点任意一条记录，可以回看小球的停点。":s.run===0?"第 1 次停在第一弯，试试直道。":trials[s.run]===1?"已跑完全程。点另一条记录，比较停点。":"第 3、4 次都停在第二弯，可以试试缓弯。";
     compare.hidden=s.edit;
     compare.setAttribute("aria-checked",String(s.compare));
     const pair=s.compare&&!s.edit;
     const point=shape.getPointAtLength(length*trials[s.prior]);
     ghost.setAttribute("transform",`translate(${point.x} ${point.y-2})`);
     ghost.style.display=pair?"":"none";
     get(".t-legend span").textContent=s.edit?"预跑路线":"第 "+(s.run+1)+" 次 · "+Math.round(1000*trials[s.run])/10+"%";
     get(".t-legend span+span").textContent="第 "+(s.prior+1)+" 次 · "+Math.round(1000*trials[s.prior])/10+"%";
     get(".t-legend span+span").hidden=!pair;
     get(".t-surface").dataset.compare=String(pair);
     get(".t-bar-text").textContent=s.edit?["原始双弯路线，预跑只展示路径。","第一弯不变，第二弯延长，转向更平缓。","把连续两个弯道换成一条直线。"][s.draft]:
       pair?difference():
         "选择另一条记录，查看小球停在什么地方。";
     all("[data-rail]").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===s.draft)));
     get(".t-current").textContent="当前 · "+types[s.plan];
     action.disabled=s.edit&&s.plan===s.draft;
     action.innerHTML=(s.edit?(action.disabled?"已在使用":"保存到下一轮"):"预跑"+types[suggest()])+(action.disabled?check:arrow);
     undo.hidden=s.previous===null;
     get(".t-saved").textContent=apply?"下轮已设为"+types[s.plan]+"，本组记录已保留。":"";
     locate(seek??(s.edit?0:1));refresh();
   }
   function difference(){
     const delta=Math.round((trials[s.run]-trials[s.prior])*1000)/10;
     if(!delta)return "两次都到达终点，停点重合。";
     return "第 "+(s.run+1)+" 次比第 "+(s.prior+1)+" 次"+(delta>0?"多":"少")+"走了全程的 "+Math.abs(delta)+"%。";
   }
   function suggest(){
     if(s.draft!==s.plan)return s.draft;
     const best=s.run===0?2:1;
     return s.plan===best?0:best;
   }
   const historyMode=()=>{s.edit=false;render();motion(stage);save()};
   get("[data-program]").onclick=historyMode;
   all("[data-run]").forEach((b,i)=>b.onclick=()=>{
     if(s.run!==i){s.prior=s.run;s.run=i}
     s.edit=false;render();start(true);save();
   });
   const trial=i=>{
     s.edit=true;s.draft=i;render();start(true);save();
     motion(get(".t-map"),[{opacity:.6,scale:".98"},{opacity:1,scale:"1"}]);
   };
   all("[data-rail]").forEach((b,i)=>b.onclick=()=>trial(i));
   play.onclick=()=>{if(playing)stop();else start();save()};
   pace.onclick=()=>{speed=speed===1?.5:speed===.5?1.5:1;showPace();save()};
   slider.oninput=()=>{stop();locate(slider.valueAsNumber/1000);refresh()};
   slider.onchange=save;
   compare.onclick=()=>{
     const resume=playing;
     s.compare=!s.compare;
     render(false,ratio);
     if(resume)start();
     save();
   };
   action.onclick=()=>{
     if(!s.edit){trial(suggest());return}
     if(s.draft===s.plan)return;
     s.previous=s.plan;s.plan=s.draft;s.edit=false;
     render(true);motion(get(".t-saved"));save();
   };
   undo.onclick=()=>{
     if(s.previous===null)return;
     const move=undo.matches(":focus-visible");
     s.plan=s.previous;s.draft=s.plan;s.previous=null;s.edit=false;
     render();get(".t-saved").textContent="已撤销，恢复为"+types[s.plan]+"。";
     if(move)action.focus({preventScroll:true});save();
   };
   render(false,s.ratio);
   return {read:()=>({...s,ratio,speed}),dispose:stop,pause:stop,topic:()=>s.edit?3:1};
 }

 function game(old,from){
   const s=old||{index:0,level:299,points:[0,0,0]};
   if(from&&Number.isFinite(from.level)){
     s.index=0;s.level=from.level;
     s.points[0]=from.level>=300?.36:0;
   }
   const targets=["forest","city","sea"];
   const scenes=["森林越栏","城市开路","海湾航行"];
   const desc=["苹果遇到横杆时会自动跃起。","小车穿过三道街口。","小船会沿着浮标间的水道转弯。"];
   const characters=[
    `<svg viewBox="0 0 64 64"><defs><radialGradient id="q-fruit" cx=".25" cy=".23" r=".78"><stop stop-color="#ff9276"/><stop offset=".45" stop-color="#ff4827"/><stop offset="1" stop-color="#ae190e"/></radialGradient></defs>
       <path fill="url(#q-fruit)" d="M6 35C5 19 16 12 26 16Q32 18 37 15C51 11 60 20 58 36Q54 63 35 59L28 59C16 63 7 45 6 35Z"/>
       <ellipse fill="#b52314" cx="31" cy="20" rx="7" ry="3"/>
       <path d="M32 20Q30 11 35 4" stroke="#633917" stroke-width="3.7" fill="none" stroke-linecap="round"/>
       <path fill="#448327" d="M32 15Q34 1 51 3Q50 17 32 15"/><ellipse cx="18" cy="26" rx="6" ry="3" fill="white" opacity=".48" transform="rotate(-50 18 26)"/></svg>`,
    `<svg viewBox="0 0 64 64"><rect x="9" y="8" width="46" height="46" rx="8" fill="#262930"/>
      <rect x="12" y="3" width="40" height="60" rx="12" fill="#a03814"/><rect x="12" y="1" width="40" height="57" rx="12" fill="#fa6c30"/>
      <path d="M16 14Q32 8 48 14L50 46Q32 51 14 46Z" fill="#233b4c"/>
      <path d="M17 15Q30 10 47 15L44 22H21Z" fill="#80c1de"/>
      <rect x="19" y="21" width="26" height="20" rx="4" fill="#fff3c5"/>
      <path d="M18 54h6m16 0h6" stroke="#8d1b12" stroke-width="5"/><path d="M17 7h7m16 0h7" stroke="#fff5c9" stroke-width="4"/></svg>`,
    `<svg viewBox="0 0 64 64"><path d="M32 1Q5 19 15 61H49Q59 19 32 1Z" fill="#1566a1"/>
      <path d="M32 2Q9 17 17 56H47Q55 17 32 2Z" fill="#f6f6e8"/><path d="M32 7Q19 19 20 28L44 28Q41 16 32 7" fill="#ff845a"/>
      <rect x="21" y="27" width="22" height="22" rx="4" fill="#153556"/><path d="M21 30H43V35H21Z" fill="#60b5dd"/>
      <path d="M23 38H41V45H23Z" fill="#ffb975"/><rect x="27" y="54" width="10" height="9" rx="2" fill="#1c3751"/></svg>`
   ];
   const badge=`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11 1 3 11h6l-1 8 9-12h-7z"/></svg>`;
   frame.innerHTML=`<div class="quest-pad">
     <div class="q-sky" data-stage="0">
       <div class="q-header"><div><b></b><span></span></div><button type="button" data-pause></button></div>
       <div class="q-field" role="group" aria-label="关卡预览">
         <div class="q-plate"><img width="860" height="688" alt=""><div class="q-shade"></div><div class="q-pawn" aria-hidden="true"></div><span class="q-signal" aria-hidden="true"></span></div>
         <div class="q-finished" hidden><span></span><strong></strong><button type="button" data-next-stage></button></div>
       </div>
       <div class="q-route">${label(1)}
        <span class="q-home">${symbol("M6 19V5m0 0h13l-3 4 3 4H6")}</span>
        <div class="q-distance"><i></i><i></i><i></i><b></b></div>
        <strong>0%</strong>
       </div>
     </div>
     <div class="q-side">
       <p class="q-eyebrow">AR PRESSURE QUEST <span>网页模拟</span></p>
       <h2>选一条赛道</h2>
       <div class="q-levels" role="group" aria-label="关卡">${targets.map((id,i)=>`<button type="button" data-level="${i}"><img src="assets/samples/${id}-ui.webp" alt="" width="80" height="64"><b>${scenes[i].slice(0,2)}</b><span>${check}</span></button>`).join("")}</div>
       <div class="q-input">${label(2)}
         <div><label for="q-force">${badge}模拟力度</label><output for="q-force"></output></div>
         <div class="q-dial">
           <button type="button" data-nudge="-1" aria-label="力度减 1">${symbol("M5 12h14")}</button>
           <div class="q-scale"><input id="q-force" type="range" min="0" max="450" value="299" step="1"><span></span></div>
           <button type="button" data-nudge="1" aria-label="力度加 1">${symbol("M5 12h14M12 5v14")}</button>
         </div>
         <p>0 <button type="button" data-limit>门槛 300</button><span>450</span></p>
       </div>
       <div class="q-controls">${label(3)}
         <div class="q-buttons">
           <button type="button" data-boost>${badge}调到 300</button>
           <button type="button" data-drive>${symbol("M5 16l7-7 7 7M5 10l7-7 7 7")}<b>按住推进</b></button>
           <button type="button" data-once>走一段 ${arrow}</button>
         </div>
         <p class="q-help" role="status"></p>
       </div>
     </div></div>`;
   const pad=get(".quest-pad"),sky=get(".q-sky"),slider=get("#q-force"),drive=get("[data-drive]"),step=get("[data-once]");
   const pause=get("[data-pause]"),win=get(".q-finished"),advance=get("[data-next-stage]");
   const sprite=get(".q-pawn"),shade=get(".q-shade"),photo=get(".q-plate>img"),bar=get(".q-distance b");
   const meter=get(".q-route strong"),help=get(".q-help"),hint=get(".q-signal"),boost=get("[data-boost]");
   const stops=[[.36,.63,.9,1],[.28,.54,.8,1],[.287,.517,.75,1]];
   const ticks=all(".q-distance i");
   let clock=0,progress=0,paused=false,playing=false,destination=1,hold=false,pointer=null,startTime=0;
   const clamp=x=>Math.max(0,Math.min(1,x));
   function shape(t){
     const y=79-t*59;
     if(s.index===0){
       const phase=Math.min(...[.247,.52,.79].map(c=>Math.abs(c-t)))/.104;
       return {x:50,y,lift:Math.max(0,1-phase*phase),turn:Math.sin(t*Math.PI*5)*9};
     }
     if(s.index===1)return {x:50+1.8*Math.sin(t*Math.PI*4),y,lift:0,turn:10*Math.cos(Math.PI*4*t)};
     // Ease through the centers of the open lanes on alternating sides of the buoys.
     const keys=[.0,.287,.517,.75,1],xs=[50,37,62,37,50];
     const i=Math.min(3,keys.filter(u=>u<=t).length-1);
     const u=clamp((t-keys[i])/(keys[i+1]-keys[i])),dx=xs[i+1]-xs[i];
     const x=xs[i]+dx*u*u*(3-2*u);
     return {x,y,lift:0,turn:Math.atan2(dx*6*u*(1-u),(keys[i+1]-keys[i])*47)*57};
   }
   function locate(t){
     progress=clamp(t);
     s.points[s.index]=progress;
     const {x,y,lift,turn}=shape(progress);
     shade.style.left=sprite.style.left=x+"%";
     hint.style.left=(x+(x>52?-8:8))+"%";
     hint.style.top=(y-lift*7)+"%";
     hint.classList.toggle("on-left",x>52);
     shade.style.top=y+1.7+"%";shade.style.opacity=String(.42-.25*lift);
     sprite.style.top=(y-lift*7)+"%";
     sprite.style.transform=`translate(-50%,-50%) rotate(${turn}deg) scale(${1+.29*lift})`;
     const percent=Math.floor(progress*100);
     bar.style.width=(progress*100)+"%";
     meter.textContent=percent+"%";
     for(const [i,dot]of ticks.entries())dot.classList.toggle("lit",progress>=stops[s.index][i]);
   }

   function sync(){
     const ok=s.level>=300,done=progress>=1;
     pad.dataset.press=ok?"ok":"low";
     hint.hidden=done;
     hint.textContent=paused?"已暂停":!ok?"还差 "+(300-s.level):playing?"前进中":progress>0?"继续":"达标！";
     all("[data-nudge]").forEach(el=>el.disabled=el.dataset.nudge==="1"?s.level===450:s.level===0);
     pad.classList.toggle("is-running",playing);
     pad.classList.toggle("is-paused",paused);
     get(".q-input output").textContent=s.level+(ok?" · 达标":" · 还差 "+(300-s.level));
     slider.setAttribute("aria-valuetext",s.level+"，"+(ok?"已达到门槛":"还差 "+(300-s.level)));
     get(".q-scale").style.setProperty("--value",s.level/4.5+"%");
     get(".q-header b").textContent="0"+(s.index+1)+"　"+scenes[s.index];
     get(".q-header span").textContent=done?"已到达终点":paused?"暂停中，进度已保留":!ok?"未达门槛，停在原地":playing?"正在前进":desc[s.index];
     pause.innerHTML=done?restart+"重来":paused?symbol("m7 4 12 8-12 8Z")+"继续":symbol("M8 5v14M16 5v14")+"暂停";
     win.hidden=!done;
     if(done){
       get(".q-finished span").textContent="STAGE 0"+(s.index+1)+"   /   03";
       const allDone=s.points.every(v=>v>=1);
       get(".q-finished strong").textContent=allDone?"三关全部到达":"抵达终点";
       advance.innerHTML=(allDone?"从头再玩":"下一关")+arrow;
     }
     boost.hidden=ok||done||paused;
     drive.hidden=!boost.hidden;
     step.disabled=done||playing||paused||!ok;
     drive.disabled=done||paused||!ok;
     get("[data-drive] b").textContent=done?"已到达":paused?"已暂停":!ok?"还差 "+(300-s.level):playing?"推进中":"按住推进";
     help.textContent=done?"已到达终点。可以换关，也可以重新挑战。":paused?"点「继续」回到赛道。":!ok?"力度达到 300 就能出发。试试加一点。":playing?hold?"松开停在当前位置。":"正在走完这一段。":"松开即停，也可以点按「走一段」。";
     all("[data-level]").forEach((el,i)=>{
       el.setAttribute("aria-pressed",String(i===s.index));
       el.classList.toggle("is-done",s.points[i]>=1);
       el.setAttribute("aria-label",scenes[i]+(s.points[i]>=1?"，已完成":"，已走 "+Math.floor(s.points[i]*100)+"%"));
     });
   }
   function stop(pauseNow=false){
     cancelAnimationFrame(clock);
     startTime=0;hold=playing=false;pointer=null;
     paused=pauseNow&&progress<1;
     sync();save();
   }
   function run(now){
     if(!playing)return;
     if(!startTime)startTime=now;
     const distance=Math.min(now-startTime,54)*(1+.003*(s.level-300))/5800;
     startTime=now;locate(Math.min(progress+distance,destination));
     if(progress>=destination){
       stop();
       if(progress>=1){motion(win);announce(scenes[s.index]+"已到达终点")}
     }else clock=requestAnimationFrame(run);
   }
   function move(oneStep){
     if(s.level<300||progress>=1||paused||playing)return;
     destination=oneStep?stops[s.index].find(x=>x>progress+.002)||1:1;
     if(oneStep&&reduced.matches){locate(destination);stop();if(progress===1)advance.focus({preventScroll:true});return}
     playing=true;hold=!oneStep;sync();
     clock=requestAnimationFrame(run);
   }
   function level(i){
     cancelAnimationFrame(clock);
     s.index=i;sky.dataset.stage=i;pad.dataset.stage=i;
     ticks.forEach((dot,j)=>dot.style.left=stops[i][j]*100+"%");
     photo.src=`assets/samples/${targets[i]}-ui.webp`;
     photo.alt=scenes[i]+"的赛道";
     sprite.innerHTML=characters[i];
     locate(s.points[i]);stop();motion(get(".q-plate"));
   }
   function release(e){
     if(hold&&(e.pointerId===undefined||e.pointerId===pointer))stop();
   }
   drive.onpointerdown=e=>{
     if(e.button!==0||!e.isPrimary||playing||drive.disabled)return;
     pointer=e.pointerId;
     drive.setPointerCapture?.(pointer);
     move(false);
   };
   drive.onlostpointercapture=drive.onpointercancel=drive.onpointerup=release;
   drive.oncontextmenu=e=>e.preventDefault();
   drive.onpointerleave=e=>{if(!drive.hasPointerCapture?.(e.pointerId))release(e)};
   drive.onkeydown=e=>{
     if(e.key!==" "&&e.key!=="Enter")return;
     e.preventDefault();if(!e.repeat)move(false);
   };
   drive.onkeyup=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();release(e)}};
   drive.onblur=release;
   drive.onclick=e=>{if(e.detail===0&&!playing)move(true)};
   step.onclick=()=>move(true);
   pause.onclick=()=>{
     if(progress===1){s.points[s.index]=0;level(s.index)}
     else stop(!paused);
   };
   advance.onclick=()=>{
     if(s.points.every(v=>v===1)){s.points=[0,0,0];level(0)}
     else for(let i=1;i<=3;i++){const n=(s.index+i)%3;if(s.points[n]<1){level(n);break}}
     drive.focus({preventScroll:true});
   };
   all("[data-level]").forEach((el,i)=>el.onclick=()=>level(i));
   slider.value=s.level;
   slider.oninput=()=>{
     s.level=+slider.value;
     if(playing&&s.level<300)stop();else sync();
   };
   slider.onchange=save;
   const adjust=value=>{
     const moveFocus=boost.matches(":focus-visible");
     const wasLow=s.level<300;
     slider.value=value;slider.oninput();save();motion(get(".q-input output"));
     if(wasLow&&s.level>=300)motion(hint);
     if(moveFocus)drive.focus({preventScroll:true});
   };
   all("[data-nudge]").forEach(el=>el.onclick=()=>adjust(s.level+Number(el.dataset.nudge)));
   boost.onclick=get("[data-limit]").onclick=()=>adjust(300);
   const suspend=()=>{if(playing)stop(true)};
   const watcher=window.IntersectionObserver?new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)suspend()}):null;
   watcher?.observe(sky);
   window.addEventListener("blur",suspend);
   level(s.index);
   return {read:()=>s,pause:suspend,dispose:()=>{
     cancelAnimationFrame(clock);
     watcher?.disconnect();window.removeEventListener("blur",suspend);
   }};
 }

});
