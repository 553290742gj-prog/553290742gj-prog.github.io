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
 let wantPlayer=entry?.tab===0&&entry.player;
 const entryId=entry&&[entry.record==="X01"?[entry.record,entry.revision||0].join("/"):entry.record,[entry.run,entry.last,entry.plan,entry.undo,entry.seek,entry.trackRev].join("/"),
   (entry.fromSensor?"sensor:":"forest:")+entry.level+"/"+(entry.raceRev||0)][entry.tab];
 const seeds=remembered.seeds??={};
 let incoming=entry&&(!entry.resume||!remembered[keys[entry.tab]])&&seeds[keys[entry.tab]]!==entryId?entry:null;
 if(entry?.tab===0&&(remembered.draw?.mode!==["X01","X02","M02"].indexOf(entry.record)||(!entry.resume&&entry.redo)))incoming=entry;
 if(incoming)seeds[keys[entry.tab]]=entryId;
 const reduced=matchMedia("(prefers-reduced-motion:reduce)");
 const event=(el,ev,fn)=>el.addEventListener(ev,fn,{signal});
 const symbol=(d,w=24)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${w}"><path d="${d}"/></svg>`;
 const arrow=symbol("M5 12H19M13 6l6 6-6 6");
 const next=symbol("m9 6 6 6-6 6");
 const restart=symbol("M3 4v6h6M4 9a8.5 8.5 0 1 1 0 6");
 const check=symbol("m5 12 4.5 4.5L19 7");
 const label=n=>`<button type="button" class="ws-pin" data-spot="${n}" aria-controls="ws-comments">${n}</button>`;
 const effects=new WeakMap();
 const motion=(el,frames=[{opacity:.72,translate:"0 3px"},{opacity:1,translate:"0 0"}],duration=180)=>{
   if(!el?.animate)return;
   effects.get(el)?.cancel();
   if(!reduced.matches)effects.set(el,el.animate(frames,{duration,easing:"cubic-bezier(.2,.8,.2,1)"}));
 };
 let selected,control,notes=false,topic=1,alertTimer;
 const title=["运营后台","老师端","游戏反馈"];
 const config=[
  {name:"Style Draw",type:"活动发布",url:"ai/style-draw.html#test-log",more:"查看 14 条测试原文",
   title:"发布前，先对照玩家手里的版本",
   summary:"X01 的中奖率加起来有 110%，原项目在生成配置前就拦下了它。我把这三个数留在草稿里，让你能改完再和玩家端对照。三条需求都取自测试记录。这里用同一组示例奖品，每场的版本和抽奖次数分开记。",
   notes:[
    [1,"需求","切换需求时保留各自的草稿。点「还原」才会重新填入原始数值。"],
    [2,"校验","每档概率最多保留两位小数。合计超过 100% 时，保留原值并标出超出的部分。"],
    [3,"玩家端","预览不消耗次数。回执丢失后重试，只核对版本号。"]
   ]},
  {name:"Speechplay",type:"吹气练习",url:"projects/speechplay.html#making",more:"查看老师端线框图和早期界面",
   title:"把两次停点放在同一条轨道上",
   summary:"早期的记录页要在照片上圈出停点，比较时还得来回翻。现在可以固定其中一次，沿着同一条木轨回看其他几次。第 3、4 次都停在第二弯，实际差了全程的 3.8%。这里用的是示例数据。",
   notes:[
    [1,"对照","固定虚线圈，再选另一条记录对照。"],
    [2,"停点","选第 3、4 次，放大看第二弯的停点。"],
    [3,"换轨","换轨在下轮生效，这五次记录会保留。"]
   ]},
  {name:"AR Pressure Quest",type:"新版关卡",url:"projects/ar-pressure-quest.html#decisions",more:"放大看早期实机读数",
   title:"差 1，也得让玩家看得见",
   summary:"早期实机里，口型示范和压力值分在屏幕两角。我把提示挪到角色旁边。力度从 299 调到 300，原先的「还差 1」就会变成「达标」。",
   notes:[
    [2,"读数","差值跟着角色走，眼睛可以留在赛道上。"],
    [3,"推进","长按可以随时停，点「走一段」自动停。"]
   ]}
 ];
 const header=(el,s)=>el.textContent=s;
 function announce(s){
   const area=get(".ws-announce");clearTimeout(alertTimer);area.textContent=s;
   alertTimer=setTimeout(()=>area.textContent="",1800);
 }
 function clearNotice(){
   const area=get(".ws-announce");
   if(!area.textContent||area.querySelector("input"))return;
   clearTimeout(alertTimer);
   area.textContent="";
 }
 event(frame,"pointerdown",clearNotice);
 event(frame,"keydown",clearNotice);
 function save(){
   if(!control||signal.aborted)return;
   const key=keys[selected],state=control.read();
   remembered[key]=state;
   // A new workshop checkpoint supersedes a local edit on the matching
   // home sample only. Other activities never consume an X01 trial.
   if(key!=="draw"||state.mode===0){
     const revisions=remembered.revisions??={};
     revisions[key]=(revisions[key]||0)+1;
   }
   marker.save(remembered);
 }
 let focusRequest;
 // Dock the notes in each product's own header. Covering the track with
 // a popover would hide the very movement or comparison we're explaining.
 const board=get(".ws-board");
 // Draw the connector in the existing gutters, never across a form field.
 const guide=document.createElement("div");
 guide.className="ws-guide";guide.hidden=true;guide.setAttribute("aria-hidden","true");
 guide.innerHTML='<svg width="100%" height="100%"><path/></svg><i></i>';
 board.append(guide);
 const leader=guide.querySelector("path"),box=guide.querySelector("i");
 const pickTargets=[
   {1:".sd-utterance",2:".sd-meter",3:".sd-catalog"},
   {1:".t-chart",2:".t-path",3:".t-choices"},
   {2:".q-dial",3:".q-buttons"}
 ];
 function pinGuide(host,pin){
   const item=get('.ws-dots [aria-pressed="true"]');
   const anchor=get(pickTargets[selected][topic]);
   if(!anchor?.getClientRects().length||!item){guide.hidden=true;return}
   const r=anchor.getBoundingClientRect(),p=pin.getBoundingClientRect();
   const a=item.getBoundingClientRect(),tool=bar.getBoundingClientRect();
   const x=p.left-host.left+p.width/2,y=p.top-host.top+p.height/2;
   const sx=a.left-host.left+a.width/2,sy=tool.bottom-host.top;
   const column=selected===1&&topic!==2&&!matchMedia("(max-width:819px)").matches;
   const lane=column?get(".t-grid").firstElementChild.getBoundingClientRect().right-host.left+3:
     Math.max(5,Math.min(x-16,(selected===0&&topic===3||selected===2)?r.left-host.left-12:host.width*.013));
   const bend=Math.max(0,Math.min(5,(y-sy)/3));
   const direction=Math.sign(lane-sx);
   const segment="M"+sx+" "+sy+"v3 H"+(lane-direction*bend)+" Q"+lane+" "+(sy+3)+" "+lane+" "+(sy+3+bend)+
     " V"+(y-bend)+" Q"+lane+" "+y+" "+(lane+bend)+" "+y+" H"+x;
   if(leader.getAttribute("d")!==segment)leader.setAttribute("d",segment);
   // Only frame the relevant reading, not the whole form. When the odds
   // overflow, the annotation contracts to the hatched extension of the bar.
   let mark=r;
   if(selected===0&&topic===2&&anchor.hasAttribute("data-over"))mark=anchor.querySelector(".chance-extra").getBoundingClientRect();
   if(selected===1&&topic===2){
     const lens=get(".t-map .stop-inset");
     if(lens?.getBoundingClientRect().width)mark=lens.getBoundingClientRect();
   }
   const inset=selected===1&&topic===2?2:4;
   const left=Math.max(3,mark.left-host.left-inset);
   const width=Math.min(host.width-left-4,Math.max(6,mark.width)+inset*2);
   box.style.cssText="left:"+left+"px;top:"+(mark.top-host.top-inset)+"px;width:"+width+"px;height:"+(mark.height+2*inset)+"px";
   const key=selected+"/"+topic;
   if(guide.hidden||guide.dataset.key!==key)motion(box,[{opacity:0},{opacity:1}],190);
   guide.dataset.key=key;guide.hidden=false;
 }
 function alignNote(follow=false){
   if(!notes||signal.aborted||!bar.isConnected)return;
   const pin=get('[data-spot="'+topic+'"]');
   const slim=matchMedia("(max-width:819px)").matches;
   const slot=get([slim?".sd-panels":".sd-header",".t-head",slim?".q-levels":".q-eyebrow"][selected]);
   if(!slot||!pin?.getClientRects().length)return;
   const host=board.getBoundingClientRect(),area=slot.getBoundingClientRect();
   const width=selected===0&&!slim?Math.round(get(".sd-screen").getBoundingClientRect().width):
     selected===2&&!slim?Math.round(get(".q-side").getBoundingClientRect().width-20):host.width-2;
   bar.style.width=width+"px";
   const tx=selected===2&&!slim?host.width-width-11:1;
   const ty=selected===2?
     (slim?area.top-host.top+(area.height-bar.offsetHeight)/2:
       Math.max(1,get(".q-levels").getBoundingClientRect().top-host.top-bar.offsetHeight-6)):
     Math.max(1,area.top-host.top+(area.height-bar.offsetHeight)/2);
   bar.style.left=Math.round(tx)+"px";
   bar.style.top=Math.round(ty)+"px";
   pinGuide(host,pin);
   if(!follow)return;
   const edge=(document.querySelector(".nav")?.getBoundingClientRect().bottom||0)+5;
   const rect=pin.getBoundingClientRect();
   const start=Math.min(host.top+ty,rect.top-4),end=Math.max(host.top+ty+bar.offsetHeight+8,rect.bottom+40);
   const y=end>innerHeight?Math.min(end-innerHeight,Math.max(0,start-edge)):start<edge?start-edge:0;
   if(y)window.scrollBy({top:y,behavior:reduced.matches?"instant":"smooth"});
 }
 function scheduleNote(follow=false){
   cancelAnimationFrame(focusRequest);
   if(notes)focusRequest=requestAnimationFrame(()=>alignNote(follow));
 }
 const measure=window.ResizeObserver?new ResizeObserver(()=>{if(notes)alignNote()}):null;
 measure?.observe(frame);measure?.observe(bar);
 event(window,"resize",()=>scheduleNote());
 function inspect(which,follow=false){
   cancelAnimationFrame(focusRequest);
   if(which)clearNotice();
   topic=which;notes=!!which;
   get("[data-notes]").setAttribute("aria-pressed",String(notes));
   get("[data-notes] span").textContent=notes?"收起标注":"设计标注";
   bar.hidden=!notes;
   if(!notes)guide.hidden=true;
   frame.dataset.topic=String(topic);
   control?.reveal?.(topic);
   get(".sd-meter")?.setAttribute("aria-expanded",String(topic===2));
   if(!notes){
     for(const area of all("[data-noted]"))area.removeAttribute("data-noted");
     return;
   }
   const desc=control?.note?.(topic)||config[selected].notes.find(n=>n[0]===topic)?.[2]||"";
   const copy=get("#ws-comments p");
   copy.setAttribute("aria-live","polite");
   if(copy.textContent!==desc)copy.textContent=desc;
   for(const el of all(".ws-dots button"))el.setAttribute("aria-pressed",String(+el.dataset.topic===topic));
   for(const pin of all(".ws-pin")){
     const on=+pin.dataset.spot===topic;
     pin.setAttribute("aria-pressed",String(on));
     pin.parentElement.toggleAttribute("data-noted",on);
   }
   scheduleNote(follow);
 }
 function showEvidence(i){
   const aside=get(".ws-evidence");
   if(i===0){
     // Read the same state as the editor. No second, independent sample configuration.
     aside.innerHTML=`<table class="sd-ledger">
       <caption><b data-log-title>发布前核对</b> <span data-log-version></span></caption>
       <thead><tr><th scope="col">设置项</th><th scope="col">玩家当前版</th><th scope="col">编辑中的草稿</th></tr></thead>
       <tbody>${["活动站点","每人机会","中奖率合计"].map(t=>`<tr><th scope="row">${t}</th><td></td><td></td></tr>`).join("")}</tbody>
     </table>`;
     return;
   }
   const art=i===1?["compare/track-wood","可拼接的实物木轨","可替换的木轨"]:["field/quest-debug","早期 Unity 实机录屏，球在左下角，口型示范在右上角","改版前的森林关 · Unity 实机录屏"];
   aside.innerHTML=`<figure><img alt="${art[1]}" src="assets/${art[0]}.webp" loading="lazy" decoding="async"><figcaption>${art[2]}</figcaption></figure>`;
 }
 function makeAnnotations(info){
   const row=get(".ws-dots");
   row.innerHTML=info.notes.map(([id,name],n)=>`<button type="button" data-topic="${id}" aria-label="${name}标注">${n+1}<span>${name}</span></button>`).join("");
   for(const b of row.children)b.onclick=()=>inspect(+b.dataset.topic,true);
   info.notes.forEach(([id],n)=>{
     const pin=get('[data-spot="'+id+'"]');
     if(pin){
       pin.textContent=n+1;
       pin.setAttribute("aria-label","查看标注 "+(n+1)+" "+info.notes[n][1]);
       pin.onclick=()=>inspect(id,true);
     }
   });
 }
 function open(i,write=false,reset=false){
   if(selected===i&&!reset)return;
   clearTimeout(alertTimer);
   get(".ws-announce").replaceChildren();
   if(control){save();control.dispose?.();control=null}
   if(write && selected!==undefined && selected!==i){
     const prev=tabs[selected].getBoundingClientRect(),to=tabs[i].getBoundingClientRect();
     tabs[i].style.setProperty("--switch-offset",prev.x-to.x+"px");
     tabs[i].style.setProperty("--switch-scale",prev.width/Math.max(to.width,1));
   }
   selected=i;
   if(reset){delete remembered[keys[i]];delete seeds[keys[i]];notes=false}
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
   showEvidence(i);
   control=(i===0?draw:i===1?teacher:game)(remembered[keys[i]],incoming);
   incoming=null;
   makeAnnotations(info);
   inspect(notes?(control.topic?.()||info.notes[0][0]):0);
   save();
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
 window.portfolio.swipeTabs?.(frame,".t-map,.t-player,.q-dial,.sd-settings,.sd-arrows",dir=>{
   if(get("input:focus,select:focus"))return;
   const index=(selected+dir+tabs.length)%tabs.length;
   open(index,true);
   motion(frame,[{opacity:.75,translate:(12*dir)+"px 0"},{opacity:1,translate:"0 0"}],200);
   if(tabs[index].getBoundingClientRect().top<(document.querySelector(".nav")?.offsetHeight||0)){
     main.scrollIntoView({block:"start",behavior:reduced.matches?"instant":"smooth"});
   }
 },signal);
 get("[data-notes]").onclick=()=>inspect(notes?0:control?.topic?.()||config[selected].notes[0][0],true);
 event(main,"keydown",e=>{
   if(e.key==="Escape"&&notes){inspect(0);get("[data-notes]").focus({preventScroll:true})}
 });
 get("#ws-comments>button").onclick=()=>{inspect(0);get("[data-notes]").focus({preventScroll:true})};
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
 signal.addEventListener("abort",()=>{control?.dispose?.();measure?.disconnect();clearTimeout(alertTimer);cancelAnimationFrame(focusRequest)},{once:true});
 open(match());


 function draw(old,from){
   // Each source request has its own example player, version history and rollback.
   const session=window.portfolio.drawSession(),samplePlayer=session.player;
   const s=old||session.initial();
   const defaultText=["头奖 60%，二等奖 30%，三等奖 20%。","加拿大、法国同配置，每人 3 次。","每人从 1 次改为 2 次，保留已用次数。"];
   const rewards=["围巾","短靴","托特包"];
   const issues=["概率超限","站点冲突","次数变更"];
   const codes=["X01","X02","M02"];
   function chooseSample(n,resume=false){
     if(n!==s.mode){
       const {version,previous,lastChange,usage,live}=s;
       const cache=(s.players||={});
       cache[s.mode]={version,previous,lastChange,usage,live};
       Object.assign(s,cache[n]||samplePlayer(n));
     }
     s.mode=n;
     s.site=["德国","","新加坡"][n];
     s.weights=n===0?["60","30","20"]:["5","15","25"];
     s.cap=n===2?2:3;
     s.screen=n===2?"draft":"live";
     s.settings=n!==0;
     const prior=resume&&s.briefs?.[codes[n]];
     if(prior){
       s.site=prior.site;s.cap=prior.cap;s.weights=[...prior.raw];
       s.screen=prior.phase==="valid"?"draft":"live";
     }
   }
   const sample=codes.indexOf(from?.record);
   if(sample!==-1&&!s.receipt){
     chooseSample(sample);
     const reviewing=from.resume&&s.briefs?.[codes[sample]];
     if(reviewing) {
       s.weights=[...reviewing.raw];s.cap=reviewing.cap;s.site=reviewing.site;
       s.screen=reviewing.phase==="valid"?"draft":"live";
     }else if(sample===0&&from.corrected){
       s.weights[0]="50";s.screen="draft";
     }
     s.pane="edit";
   }
   if(wantPlayer){
     if(!s.receipt){s.pane="phone";s.screen="live"}
     wantPlayer=false;
   }else if(entry?.tab===0&&s.receipt)s.pane="edit";
   if(s.receipt&&sample!==-1&&s.mode!==sample)announce("请先在 "+codes[s.mode]+" 核对回执，再切换需求");
   frame.innerHTML=`<div class="atelier">
    <div class="sd-panels" role="group" aria-label="切换操作界面">
      <button type="button" data-pane="edit">编辑草稿</button>
      <button type="button" data-pane="phone">玩家当前版 <span data-live-id></span></button>
    </div>
    <div class="sd-screen">
      <div class="sd-header">
        <div class="sd-lockup"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" stroke="none" d="M2 2h17L2 19zm0 22L24 2h6v6L8 30H2zm11 6 17-17v17z"/></svg>Style Draw</div>
        <span>活动配置</span>
        <div class="sd-mark">本地模拟</div>
      </div>
      <div class="sd-interior">
        <section class="sd-seed">
          ${label(1)}
          <div class="sd-line-title"><h2>需求摘录</h2><div class="sd-scenarios" role="group" aria-label="测试需求">${issues.map((name,i)=>`<button type="button" data-issue="${i}"><small>${codes[i]}</small>${name}</button>`).join("")}</div></div>
          <div class="sd-utterance">
            <div><span data-origin-id></span><p></p></div><button type="button" data-seed aria-label="重新填入所选需求的初始值">${restart} 还原</button>
          </div>
        </section>
        <button type="button" class="sd-summary" aria-controls="sd-rules" aria-expanded="false"><span>活动规则</span><b></b>${symbol("m6 9 6 6 6-6")}</button>
        <div class="sd-settings" id="sd-rules">
         <div class="sd-site">
          <label for="site-pick">活动站点</label>
          <div><select id="site-pick"></select>${symbol("m6 9 6 6 6-6")}</div>
         </div>
         <div class="sd-chances" role="group" aria-label="每人可抽次数">
           <span>每人可抽</span><div>${[1,2,3].map(n=>`<button type="button" data-total="${n}">${n} 次</button>`).join("")}</div>
         </div>
        </div>
        <div class="sd-pool">
          ${label(2)}
          <div class="sd-line-title"><h2>奖池草稿 <small data-phase></small></h2><p>概率合计 <b data-tally></b></p></div>
          <div class="sd-meter chance-scale" tabindex="0" role="button" aria-controls="ws-comments" aria-expanded="false" title="查看概率校验的设计标注"><div class="chance-fill"><i></i><i></i><i></i></div><i class="chance-extra"></i><span class="chance-limit">100%</span></div>
          <div class="sd-labels" aria-hidden="true"><span>奖品</span><span>玩家 <b data-current-version></b></span><span>草稿概率</span></div>
          <div class="sd-items">
            ${["scarf","boots","tote"].map((src,i)=>`<div class="sd-item">
              <img src="assets/samples/sd-${src}.webp" width="48" height="48" alt="">
              <label for="weight-${i}"><i></i>${["头奖","二等奖","三等奖"][i]} <span>${rewards[i]}</span></label>
              <span class="sd-live-rate"></span>
              <div class="sd-arrows">
                <button type="button" data-amount="-5" aria-label="${rewards[i]}减少 5 个百分点">${symbol("M6 12h12")}</button>
                <div><input id="weight-${i}" type="text" inputmode="decimal" autocomplete="off" maxlength="6" aria-describedby="sd-message" aria-label="${rewards[i]}中奖率，百分比">%</div>
                <button type="button" data-amount="5" aria-label="${rewards[i]}增加 5 个百分点">${symbol("M6 12h12M12 6v12")}</button>
              </div>
            </div>`).join("")}
          </div>
        </div>
        <div id="sd-message" role="status" aria-atomic="true"></div>
        <div class="sd-action"><button type="button" data-correct></button><span class="sd-release" hidden></span><button type="button" data-publish aria-describedby="sd-message"></button></div>
        <button type="button" class="sd-flip" data-compare><span></span>${arrow}</button>
      </div>
    </div>
    <div class="sd-side">
      <div class="sd-switch" role="group" aria-label="对照玩家看到的版本">
        <button type="button" data-display="live">玩家当前版</button>
        <button type="button" data-display="draft">草稿预览</button>
      </div>
      <div class="sd-device">
        <div class="sd-cover"><img class="sd-illustration" data-src="cover" src="assets/samples/sd-cover.webp" alt="风吹起围巾的秋日穿搭插画" width="680" height="544" fetchpriority="high">
          <div class="sd-title"><small>OFF DUTY <i></i> N° 01</small><strong>Style <em>Draw.</em></strong><span>衣橱风格局</span></div>
        </div>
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
      <div class="sd-mobile-actions"><button type="button" data-revoke hidden>${restart}回滚</button>
        <button type="button" class="sd-flip" data-edit>返回草稿 ${arrow}</button></div>
    </div>
   </div>`;
   const inputs=all(".sd-arrows input"),pick=get("#site-pick"),publish=get("[data-publish]"),fix=get("[data-correct]");
   const chance=get("[data-use]"),message=get("#sd-message"),answer=get("[data-answer]");
   const net=get("[data-net]"), meter=get(".sd-meter"), device=get(".sd-device");
   const title=()=>{
     get(".sd-utterance p").textContent=defaultText[s.mode];
     get("[data-origin-id]").textContent=codes[s.mode]+" · "+["德国站 · 合计 110%","两个站点","新加坡站"][s.mode];
   };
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
   const parse=session.points;
   const select=(el,pressed)=>el.setAttribute("aria-pressed",String(pressed));
   function request(n,generate=false){
     if(s.receipt){message.textContent="先重试接收上一版的回执。";return}
     chooseSample(n,!generate);
     inputs.forEach((el,i)=>el.value=s.weights[i]);
     answer.textContent="";
     render(generate?"generate":"sample");
     if(notes&&topic===1)inspect(1);
     motion(get(".sd-pool"));
   }
   function render(action="change"){
     title();rules();
     get("#ws-project").dataset.record=codes[s.mode];
     const {values,bad,sum,over,ready,draft,equals,brief}=session.status(s);
     const receipt=s.receipt,delta=(sum-10000)/100;
     const isPublished=brief.phase==="sent";
     pair.dataset.state=brief.phase;
     (s.briefs||={})[codes[s.mode]]=brief;
     const total=vs=>Math.round(vs.reduce((t,v)=>t+v,0)*100)/100+"%";
     // Once the draft goes live, preserve the actual before/after instead of two equal columns.
     const version="V"+s.live.version;
     const history=equals&&(s.lastChange||s.previous);
     const leftSide=history||s.live,rightSide=history?s.live:draft;
     const ledger=[[leftSide.site,rightSide.site||"待选"],[leftSide.cap+" 次",rightSide.cap+" 次"],
       [total(leftSide.weights),bad?"输入有误":total(rightSide.weights)]];
     const phase=receipt?"待核对":equals?"已同步":ready?"待发布":"未通过";
     get("[data-phase]").textContent=phase;
     get("[data-current-version]").textContent=version;
     get("[data-log-title]").textContent=history?"最近一次变更":"发布前核对";
     get("[data-log-version]").textContent=receipt?"回执待核对":phase;
     const heads=all(".sd-ledger thead th");
     heads[1].textContent=history?"变更前 V"+history.version:"玩家 "+version;
     heads[2].textContent=history?"当前 "+version:"编辑中的草稿";
     all(".sd-ledger tbody tr").forEach((row,n)=>{
       const [v,d]=ledger[n];
       row.children[1].textContent=v;
       row.children[2].textContent=d;
       row.classList.toggle("changed",v!==d);
     });
     all(".sd-live-rate").forEach((el,i)=>{
       el.textContent=s.live.weights[i]+"%";
       el.setAttribute("aria-label",rewards[i]+"当前概率 "+el.textContent);
       const changed=values[i]!==Math.round(s.live.weights[i]*100);
       el.parentElement.classList.toggle("is-edited",changed);
       if ((action==="published"||action==="undo")&&history?.weights?.[i]!==s.live.weights[i]) {
         motion(el,[{backgroundColor:"#c3ead2",color:"#17553c"},{backgroundColor:"transparent"}],720);
       }
     });
     get("[data-live-id]").textContent="V"+s.live.version;
     get("button[data-pane=phone]").setAttribute("aria-label","玩家当前版，第 "+s.live.version+" 版");
     all("[data-issue]").forEach((el,i)=>select(el,i===s.mode));
     all("[data-total]").forEach((el,i)=>select(el,i+1===s.cap));
     if(pick.dataset.mode!==String(s.mode)){
       // The conflicting request names exactly two sites.
       const sites=s.mode===1?["","加拿大","法国"]:["德国","加拿大","法国","新加坡"];
       pick.replaceChildren(...sites.map(site=>new Option(site||"请选择",site)));
       pick.dataset.mode=String(s.mode);
     }
     pick.value=s.site;pick.setAttribute("aria-invalid",String(!s.site));
     const cleared=meter.hasAttribute("data-over")&&!over&&!bad&&action==="change";
     meter.toggleAttribute("data-invalid",bad);
     meter.toggleAttribute("data-large",!bad&&delta>20);
     meter.toggleAttribute("data-tiny",!bad&&over&&delta<1);
     meter.toggleAttribute("data-over",!bad&&over);
     meter.style.setProperty("--excess",bad?"0%":Math.max(0,delta)+"%");
     get("[data-tally]").textContent=bad?"—":sum/100+"%";
     meter.setAttribute("aria-label",(bad?"输入有误":"合计 "+sum/100+"%")+"，查看概率校验标注");
     get("[data-tally]").classList.toggle("sd-excess",bad||over);
     if(cleared)motion(get(".chance-limit"),[{color:"#ad2038",fontWeight:700},{color:"#14684d",fontWeight:700,translate:"0 2px"},{color:"#645e5a",translate:"0 0"}],370);
     inputs.forEach((el,i)=>{
       el.setAttribute("aria-invalid",String(values[i]===null));
       meter.firstElementChild.children[i].style.width=(bad?0:values[i]/100)+"%";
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
     const invalid=values.indexOf(null);
     let info=!s.site?"有两个站点，请先选一个。":
       bad?["头奖","二等奖","三等奖"][invalid]+"请填 0 到 100，最多两位小数。":
       over?"超出 "+delta+" 个百分点，暂不能发布。":
       equals?"草稿与玩家端 "+version+" 一致。":
       (delta?"未中奖概率 "+(-delta)+"%。":"草稿合计 100%。")+"玩家仍用 "+version+"。";
     if(ready&&!equals&&draft.weights.every((v,i)=>v===s.live.weights[i])){
       const spent=s.usage?.[s.site]||0;
       if(s.mode===1)info="只发布到"+s.site+"站，每人 "+s.cap+" 次。";
       else if(s.site===s.live.site&&s.cap!==s.live.cap)info="已抽 "+spent+" 次，发布后还剩 "+Math.max(0,s.cap-spent)+" 次。";
     }
     if(action==="generate")info="已还原。"+info;
     if(action==="published")info="已发布，玩家端已更新至 "+version+"。";
     if(receipt)info="回执未送达。重试只核对版本，不重复发布。";
     if(action==="retry")info="已确认第 "+s.live.version+" 版，只发布了 1 次。";
     if(action==="undo")info="已恢复上一版规则，记为 V"+s.live.version+"。已用次数不变。";
     message.dataset.kind=receipt?"retry":ready?"valid":"error";
     if(message.textContent!==info){
       message.innerHTML=(ready&&!receipt?check:symbol("M12 8v5m0 3h.01M12 3 2 21h20Z"))+"<span>"+info+"</span>";
     }
     const undo=!!s.previous&&isPublished;
     fix.hidden=receipt||ready&&!undo;
     const release=get(".sd-release");
     release.hidden=!fix.hidden||isPublished;
     release.textContent=receipt?"核对 "+version:"发布为 V"+(s.version+1);
     release.title=receipt?"本次重试不会再次发布":"发布前，玩家使用 "+version;
     fix.textContent=undo?"回滚至 V"+s.previous.version:!s.site?"选加拿大站":bad?"修改"+["头奖","二等奖","三等奖"][values.indexOf(null)]+"概率":
       over&&session.rest(values)!==null?"头奖改为 "+session.rest(values)+"%":"沿用当前版概率";
     publish.innerHTML=receipt?"重试回执 "+restart:isPublished?"当前 "+version+" "+check:ready?"确认发布 "+arrow:"确认发布";
     publish.disabled=isPublished||!ready;
     // On a phone the single switch always leads to the actual player version.
     // Show pending values as a comparison, never as an already-published prize.
     const preview=s.screen==="draft"&&!mobile.matches;
     const compare=ready&&!equals&&!receipt;
     const current=preview?draft:s.live;
     const before=preview?s.live:isPublished?s.previous:null;
     const pending=mobile.matches&&compare;
     revoke.hidden=!undo;
     get("[data-place]").textContent=current.site+"站";
     const artwork=get(".sd-illustration"),file={"德国":"cover","法国":"street","加拿大":"night","新加坡":"cover"}[current.site]||"cover";
     artwork.alt=current.site+"站穿搭插画";
     if(artwork.dataset.src!==file){
       artwork.dataset.src=file;
       artwork.src=`assets/samples/sd-${file}.webp`;
       get(".sd-title small").innerHTML=({"加拿大":"CITY LIGHTS <i></i> N° 02","法国":"CITY WALK <i></i> N° 03"})[current.site]||"OFF DUTY <i></i> N° 01";
       motion(artwork,[{opacity:.65},{opacity:1}]);
     }
     const countChanged=preview&&s.live.cap!==current.cap;
     get("[data-left]").classList.toggle("sd-altered",countChanged);
     get("[data-place]").classList.toggle("sd-altered",preview&&s.live.site!==current.site);
     get("[data-compare] span").textContent=compare?"对照草稿与玩家当前版":receipt?"检查玩家端是否已更新":"查看玩家端第 "+s.live.version+" 版";
     get("[data-published]").textContent=preview?"未发布":"第 "+s.live.version+" 版";
     all(".sd-catalog strong").forEach((el,i)=>{
       const t=current.weights[i]+"%";
       if(el.textContent!==t)el.textContent=t;
       const old=el.previousElementSibling,waiting=el.nextElementSibling;
       const changed=!!before&&before.weights[i]!==current.weights[i];
       old.hidden=!changed;
       old.textContent=changed?before.weights[i]+"%":"";
       if(changed)old.setAttribute("aria-label",(preview?"玩家当前版":"上一版")+old.textContent);
       const planned=pending&&draft.weights[i]!==current.weights[i];
       waiting.hidden=!planned;
       waiting.textContent=planned?"草稿 "+draft.weights[i]+"%":"";
       el.classList.toggle("sd-altered",changed);
       if(changed&&(action==="published"||action==="undo"))motion(el,[
         {color:"#762437"},{color:"#15704d",scale:1.12,offset:.34},{color:"#762437",scale:1}
       ],530+50*i);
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
     answer.textContent=preview?changes+"已改 · 仅预览":action==="use"?"本次消耗 1 次机会":"本地演示，不实际发奖";
     if(action!=="use"&&!preview){
       if(pending)answer.textContent="按当前版抽奖";
       else if(before&&before.weights.some((v,i)=>v!==current.weights[i]))answer.textContent="划线数字为上一版概率";
     }
     net.setAttribute("aria-checked",String(Boolean(s.lost)));
     net.disabled=receipt;
     get("[data-receipt]").textContent=receipt?"等待回执":"已确认 V"+s.live.version;
     if(action!=="init"){
       save();
       if(notes&&topic)inspect(topic);
     }
     return {ready,draft,undo};
   }
   meter.onclick=()=>inspect(topic===2?0:2,true);
   meter.onkeydown=e=>{
     if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)meter.click()}
   };
   function send(){
     if(s.receipt){s.receipt=false;s.lost=false;render("retry");return}
     const {ready,draft}=render("check");
     if(!ready||publish.disabled)return;
     session.publish(s,draft);
     render("published");
     motion(get(mobile.matches?"button[data-pane=phone]":"[data-published]"));
   }
   all("[data-issue]").forEach((el,i)=>el.onclick=()=>request(i));
   get("[data-seed]").onclick=()=>{
     request(s.mode,true);
     const el=get("[data-seed]");
      el.innerHTML=check+" 已还原";
      clearTimeout(el.ack);
      el.ack=setTimeout(()=>el.innerHTML=restart+" 还原",1250);
   };
   all("[data-total]").forEach(el=>el.onclick=()=>{s.cap=+el.dataset.total;render()});
   pick.onchange=()=>{s.site=pick.value;render()};
   inputs.forEach((el,i)=>{
     const commit=()=>{
       // Normalize pasted percentages without rewriting an unfinished decimal.
       const typed=el.value,normal=typed.normalize("NFKC").trim().replace(/%$/,"");
       if(typed!==normal&&parse(typed)!==null)el.value=normal;
       s.weights[i]=el.value;render();
     };
     el.oninput=e=>{if(!e.isComposing)commit()};
     el.oncompositionend=commit;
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
       session.undo(s);
     }else if(!s.site)s.site="加拿大";
     else{
       const values=s.weights.map(parse),limit=session.rest(values);
       if(values.includes(null)){
         const invalid=inputs[values.indexOf(null)];
         invalid.focus();invalid.select();
         return;
       }
       if(limit!==null)s.weights[0]=String(limit);
       else s.weights=s.live.weights.map(String);
     }
     inputs.forEach((el,i)=>el.value=s.weights[i]);
     render(undo?"undo":"change");
     if(!undo)motion(get("[data-tally]"),[{translate:"0 3px",opacity:.56},{translate:"0 0",opacity:1}],240);
     if(key&&fix.hidden)(publish.disabled?(mobile.matches?flip:get('[data-display="live"]')):publish).focus({preventScroll:true});
   };
   publish.onclick=()=>{
     const key=publish.matches(":focus-visible");
     send();
     if(key && publish.disabled)(fix.hidden?(mobile.matches?flip:get('[data-display="live"]')):fix).focus({preventScroll:true});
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
     fix.click();announce("已回滚到上一版规则，已用次数不变");
     if(key)get("[data-edit]").focus({preventScroll:true});
   };
   mobile.addEventListener("change",updateLayout);
   pane(s.pane||"edit");render("init");
   return {
     read:()=>s,
     topic:()=>s.pane==="phone"?3:s.briefs?.[codes[s.mode]]?.amount>100?2:1,
     note:i=>{
       const b=s.briefs[codes[s.mode]];
       if(i===1)return [
         "保留 X01 的 110%，方便对照原始需求。",
         "需求提了两站，每次发布只选一站。",
         "已用次数会随新上限一起保留。"
       ][s.mode];
       if(i===2)return b.phase==="pending"?"重试只查回执，不再发布 V"+b.version+"。":
         b.phase==="sent"?"已同步。再改草稿不影响 V"+b.version+"。":
         b.amount===null?"保留错误输入，合计暂时留空。":
         b.amount>100?"斜纹标出多出的 "+Math.round((b.amount-100)*100)/100+" 个百分点，去掉颜色也能看清。":
         !b.site?"奖池通过了，还需要选一个站点。":
         b.amount<100?"未分配的部分是未中奖概率。":"斜纹消失了。发布前，玩家看到的仍是 V"+b.version+"。";
       if(i===3)return b.phase==="pending"?"已更新到 V"+b.version+"，还在等回执。":
         b.phase==="sent"?"V"+b.version+" 已生效。抽奖次数按活动分开。":
         "玩家仍在用 V"+b.version+"。预览草稿不扣次数。";
     },
     reveal:i=>pane(i?(i===3?"phone":"edit"):s.pane,false,true),
     dispose(){mobile.removeEventListener("change",updateLayout);clearTimeout(get("[data-seed]").ack)}
   };
 }



 function teacher(old,from){
   const s=old||{run:3,prior:2,compare:true,plan:0,previous:null,draft:0,edit:false};
   const firstPair=!old&&(!from||(!from.trackRev&&from.last===2&&from.run===3));
   const trials=[.285,1,.676,.638,1];
   if(from&&trials[from.run]){
     s.locked=false;s.optedOut=false;
     s.run=from.run;
     s.prior=trials[from.last]?from.last:(from.run+1)%trials.length;
     s.compare=Number.isInteger(from.last)&&from.last!==s.run;s.edit=false;
     s.ratio=Number.isFinite(from.seek)?Math.min(1,Math.max(0,from.seek)):1;
   }
   if(Number.isInteger(from?.plan)&&from.plan>=0&&from.plan<3){
     s.plan=s.draft=from.plan;
     s.previous=Number.isInteger(from.undo)?from.undo:null;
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
     <g class="t-wood" fill="none" stroke-linecap="round" stroke-linejoin="round">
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
       <use href="#t-route" stroke="#116659" stroke-width="5" y="3" class="t-trace"/>
       <use href="#t-route" stroke="#fce9b9" stroke-width="9" y="3" class="t-gap-base"/>
       <use href="#t-route" stroke="#a04116" stroke-width="5" y="3" class="t-gap"/>
     </g>
     <circle cx="54" cy="185" r="9" fill="#116659" stroke="#fff" stroke-width="3"/>
     <path d="M574 185v-80" fill="none" stroke="#342a4c" stroke-width="4" stroke-linecap="round"/>
     <path d="M576 105h38v24h-38z" fill="url(#t-check)" stroke="#352e54" stroke-width="1.5"/>
     <g class="t-peer" style="display:none"><circle r="12" stroke="#fff" stroke-width="4" fill="#263952"/><circle r="4" fill="#fff"/></g>
     <circle class="t-end" r="7" fill="#d74d14" stroke="white" stroke-width="3"/>
     <g class="t-orb"><circle class="t-grip" r="23" fill="none" stroke="#206052" stroke-width="3"/><ellipse cy="11" rx="18" ry="9" fill="#633312" opacity=".28"/><circle r="18" fill="url(#t-orb)"/></g>
     <g class="t-ghost" fill="none"><circle r="22" stroke="#fff" stroke-width="4"/><circle r="22" stroke="#282444" stroke-width="3" stroke-dasharray="6 5"/></g>
    </svg>`;
   frame.innerHTML=`<div class="teacher-pad">
    <header class="t-head"><b><svg viewBox="0 0 36 28" aria-hidden="true"><path d="M4 14V11A5 5 0 0 1 14 11V17A5 5 0 0 0 24 17V11A5 5 0 0 1 34 11V14" stroke="#116659" stroke-width="5"/><circle cx="4" cy="20.5" r="3.1" fill="#ff995c" stroke="none"/></svg>Speechplay</b>
      <span>老师端 / 训练记录</span><span class="t-data">示例数据</span>
      <button type="button" data-archive aria-expanded="false" aria-controls="t-original">${symbol("M5 3h14v18H5zM8 7h8M8 11h8M8 15h4")}<span>看早期记录页</span></button>
    </header>
    <div class="t-grid">
     <div class="t-stage-wrap">
      <figure id="t-original" hidden>
        <img data-source="assets/field/session-screen.webp" width="1184" height="740" alt="早期老师端原稿。纸板赛道的照片上有一个手画的白圈，标出当时小球停下的位置。">
        <figcaption>早期原稿 · 在试跑照片上逐个圈出停点</figcaption>
      </figure>
      <div class="t-stage">
       <div class="t-caption"><div><h2 role="status"></h2><p class="t-distance"></p></div>
         <button type="button" data-compare role="switch"><i></i>对照停点</button>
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
       <p class="t-bar-text" aria-live="polite"></p>
      </div>
     </div>
     <div class="t-editor">
      <section class="t-history">
       <div class="t-line">${label(1)}<h3>本组记录</h3>
         <button data-fix-run type="button" aria-pressed="false" hidden>${symbol("M9 3h6M10 3v5l-5 6v1h14v-1l-5-6V3M12 15v6")}<span></span></button>
         <span class="t-metrics">${flag}2 / 5 到达终点</span></div>
       <div class="t-chart" role="group" aria-label="选择回放记录">
        ${trials.map((v,i)=>`<button type="button" data-run="${i}" aria-label="第 ${i+1} 次，${loc(i)}，路程 ${Math.round(v*1000)/10}%"><b>0${i+1}</b><span style="--val:${v*100}%"><i></i></span><em>${Math.round(v*1000)/10}%</em><small>${status[i]}</small></button>`).join("")}
       </div>
      </section>
      <section class="t-plan">${label(3)}
       <div class="t-line"><h3>下轮轨道</h3><span class="t-current"></span></div>
       <div class="t-choices" role="group" aria-label="下一轮路线">${types.map((t,i)=>`<button type="button" data-rail="${i}"><svg viewBox="0 0 52 26" aria-hidden="true"><path d="${graphics[i]}"/></svg><span>${t}<small>${["沿用原来两段弯道","只放缓第二个弯","换成平直路线"][i]}</small></span><i></i></button>`).join("")}</div>
      </section>
      <div class="t-actions"><div class="t-saved" role="status"></div><button type="button" data-plan-action></button><button type="button" data-undo>撤销上次保存</button></div>
     </div>
    </div>
   </div>`;

   const stage=get(".t-grid"),active=get(".t-trace"),ball=get(".t-orb"),ghost=get(".t-ghost");
   const shape=get("#t-route"),slider=get(".t-player input"),pace=get("[data-rate]");
   const play=get("[data-play]"),action=get("[data-plan-action]"),undo=get("[data-undo]");
   const compare=get("[data-compare]"),lock=get("[data-fix-run]"),chart=get(".t-chart");
   const archive=get("[data-archive]"),original=get("#t-original"),currentStage=get(".t-stage");
   // The photo is the original field note, not a reconstruction of the five sample runs.
   function showOriginal(show){
     if(show===!original.hidden)return;
     if(show){
       cancelDrag();stop();save();
       const img=original.querySelector("img");
       if(!img.hasAttribute("src"))img.src=img.dataset.source;
     }
     original.hidden=!show;
     currentStage.inert=show;
     archive.setAttribute("aria-expanded",String(show));
     archive.querySelector("span").textContent=show?"回到轨道":"看早期记录页";
     motion(show?original:currentStage);
   }
   archive.onclick=()=>{
     if(notes)inspect(0);
     showOriginal(original.hidden);
   };
   get(".teacher-pad").onkeydown=e=>{
     if(e.key==="Escape"&&!original.hidden){showOriginal(false);archive.focus({preventScroll:true})}
   };
   let handle=0,ratio=s.edit?0:1,speed=s.speed||1,length,playing=false,drag=null;
   const map=get(".t-map"),endMarker=get(".t-end");
   const gap=get(".t-gap"),under=get(".t-gap-base");
   const inset=document.querySelector("#track-detail").content.querySelector(".stop-inset").cloneNode(true);
   map.append(inset);
   const other=get(".t-peer");
   let showPeer=false,closePair=false;
   function revealInset(show){
     const visible=show&&closePair;
     if(visible===(inset.style.display!=="none"))return;
     inset.style.display=visible?"":"none";
     if(notes)scheduleNote();
     if(visible){motion(inset,[{opacity:0,translate:"0 -6px",scale:".95"},{opacity:1,translate:"0 0",scale:"1"}],310);
       const anim=effects.get(inset);if(anim)anim.onfinish=()=>{if(notes&&inset.isConnected)scheduleNote()};}
   }
   function plotStops(pair){
     const close=pair&&[2,3].includes(s.run)&&[2,3].includes(s.prior);
     closePair=close;revealInset(close&&!playing);
     showPeer=pair&&trials[s.prior]!==trials[s.run];
     if(!close)return;
     inset.querySelectorAll("circle").forEach((circle,i)=>{
       const on=s.run===3-i;
       circle.setAttribute("fill",on?"#ef7725":"#fff");
       circle.setAttribute("stroke",on?"#ef7725":"#263751");
       circle.setAttribute("stroke-dasharray",on?"none":"5 3");
     });
     inset.style.transformOrigin="center";
   }
   // Lift the outgoing removable piece. The next path immediately becomes
   // the active hit target, even if the teacher changes rails again mid-move.
   let lift;
   function swapInsert(index){
     const d=paths[index],old=shape.getAttribute("d");
     lift?.cancel();lift=null;
     get(".t-removed")?.remove();
     shape.setAttribute("d",d);
     if(!old||old===d||reduced.matches||!map.animate)return;
     const wood=get(".t-wood"),insert=wood.cloneNode(true);
     insert.setAttribute("class","t-removed");
     const section=document.createElementNS("http://www.w3.org/2000/svg","path");
     section.id="t-former";section.setAttribute("d",old);section.setAttribute("stroke","none");insert.prepend(section);
     insert.querySelectorAll("use").forEach((use,i)=>{
       if(i>7)use.remove();else use.setAttribute("href","#t-former");
     });
     map.insertBefore(insert,wood.nextSibling);
     const start=index===2||old===paths[2]?13:46;
     insert.style.clipPath="inset(0 8% 0 "+start+"%)";
     lift=insert.animate([{opacity:1,translate:"0 0"},{opacity:0,translate:"0 -23px"}],{duration:235,easing:"ease-in",fill:"forwards"});
     lift.onfinish=()=>insert.remove();
     motion(wood,[{opacity:.36,translate:"0 -11px"},{opacity:1,translate:"0 0"}],315);
   }
   // Only compare recorded positions, independently of the playback head.
   function paintSpan(pair){
     const here=trials[s.run],prior=trials[s.prior];
     const end=shape.getPointAtLength(length*(s.edit?1:here));
     endMarker.setAttribute("cx",end.x);endMarker.setAttribute("cy",end.y+3);
     const start=length*Math.min(here,prior),span=length*Math.abs(here-prior);
     const visible=pair&&span>.1;
     gap.style.display=under.style.display=visible?"":"none";
     if(!visible)return;
     under.setAttribute("stroke-dasharray",`0 ${start} ${span} ${length}`);
     const count=Math.max(1,Math.round(span/15)),pitch=span/count;
     const dashes=Array.from({length:count},()=>[pitch*.42,pitch*.58]).flat();
     gap.setAttribute("stroke-dasharray",[0,start,...dashes,0,length].join(" "));
   }
   function showPace(){
     pace.textContent=speed+"×";
     pace.setAttribute("aria-label","切换回放速度，当前 "+speed+" 倍");
   }
   showPace();
   function locate(v){
     ratio=Math.max(0,Math.min(1,v));
     const to=length*ratio*(s.edit?1:trials[s.run]);
     const pt=shape.getPointAtLength(to);
     // Slightly stagger the reference in comparison mode. Stop positions always
     // use the recorded fractions; manual scrubbing still follows the orange ball.
     const peerRatio=closePair?Math.min(1,ratio*1.23):ratio;
     const moving=showPeer&&ratio>.005&&peerRatio<.995;
     const tracing=playing&&closePair&&ratio<.995;
     if(closePair)revealInset(!tracing);
     ghost.style.visibility=tracing&&peerRatio<.995?"hidden":"";
     gap.style.visibility=under.style.visibility=tracing?"hidden":"";
     other.style.display=moving?"":"none";
     if(moving){
       const peer=shape.getPointAtLength(peerRatio*length*trials[s.prior]);
       // At the start, two journeys often occupy the same few pixels. Use a
       // ring at the actual reference position until both marks can be seen.
       const near=Math.hypot(pt.x-peer.x,pt.y-peer.y)<30;
       if(near!==other.hasAttribute("data-overlap")){
         other.toggleAttribute("data-overlap",near);
         for(const dot of other.children)dot.setAttribute("r",near?(dot===other.firstElementChild?25:22):(dot===other.firstElementChild?12:4));
       }
       other.setAttribute("transform","translate("+peer.x+" "+(peer.y-2)+")");
     }
     ball.setAttribute("transform",`translate(${pt.x} ${pt.y-2})`);
     endMarker.style.display=ratio>.995?"none":"";
     active.setAttribute("stroke-dasharray",`${to} ${length}`);
     slider.value=Math.round(ratio*1000);
     slider.style.setProperty("--percent",slider.value/10+"%");
     const total=2.3*(s.edit?1:trials[s.run]);
     get(".t-player output").value=(ratio*total).toFixed(1)+" / "+total.toFixed(1)+" s";
     slider.setAttribute("aria-valuetext",(ratio*total).toFixed(1)+" 秒，共 "+total.toFixed(1)+" 秒，走完全程的 "+Math.round(to/length*1000)/10+"%");
   }
   function refresh(){
     play.innerHTML=(playing?pauseIcon:playIcon)+(playing?"暂停":ratio!==0&&ratio<1?"继续":s.edit?"预跑":"回放");
     play.classList.toggle("t-playing",playing);
   }
   function stop(){
     cancelAnimationFrame(handle);playing=false;refresh();
     if(closePair){revealInset(true);ghost.style.visibility=gap.style.visibility=under.style.visibility=""}
   }
   function start(restart=false){
     stop();
     // Suppress autoplay on selection, but honour a deliberate press on Replay.
     if(restart&&reduced.matches){locate(1);refresh();return}
     if(restart||ratio===1)locate(0);
     playing=true;refresh();locate(ratio);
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
     cancelDrag();
     stop();
     showOriginal(false);
     const index=s.edit?s.draft:0;
     stage.dataset.mode=s.edit?"plan":"history";
     get("[data-program]").hidden=!s.edit;
     all("[data-run]").forEach((b,i)=>{
       b.setAttribute("aria-pressed",String(!s.edit&&i===s.run));
       b.classList.toggle("t-is-prior",!s.edit&&s.compare&&i===s.prior&&s.run!==i);
       const fixed=s.locked&&!s.edit&&i===s.prior;
       b.classList.toggle("t-fixed",Boolean(fixed));
       b.setAttribute("aria-label","第 "+(i+1)+" 次，"+loc(i)+"，路程 "+Math.round(trials[i]*1000)/10+"%"+(fixed?"，固定对照":""));
     });
     swapInsert(index);
     length=shape.getTotalLength();
     get(".t-map").setAttribute("aria-label",types[index]+"轨道"+(s.edit?"，预览下一轮":"，第 "+(s.run+1)+" 次"+loc(s.run)));
     get(".t-caption h2").textContent=s.edit?"下轮预跑 · "+types[index]:"第 "+(s.run+1)+" 次 · "+loc(s.run);
     get(".t-distance").textContent=s.edit?"预跑不会改变练习记录":"路程 "+Math.round(1000*trials[s.run])/10+"%";
     compare.hidden=s.edit;
     compare.setAttribute("aria-checked",String(s.compare));
     const pair=s.compare&&!s.edit&&s.prior!==s.run;
     lock.hidden=!s.compare||s.edit;
     lock.setAttribute("aria-pressed",String(!!s.locked));
     lock.querySelector("span").textContent=(s.locked?"已固定":"固定")+"第 "+(s.prior+1)+" 次";
     lock.setAttribute("aria-label",(s.locked?"取消固定":"固定")+"第 "+(s.prior+1)+" 次作为对照");
     chart.toggleAttribute("data-fixed",!!s.locked&&!s.edit);
     chart.style.setProperty("--fixed-stop",Math.round(trials[s.prior]*1000)/10+"%");
     paintSpan(pair);plotStops(pair);
     const point=shape.getPointAtLength(length*trials[s.prior]);
     const coincident=pair&&trials[s.run]===trials[s.prior];
     for(const circle of ghost.children)circle.setAttribute("r",coincident?"26":"22");
     ghost.setAttribute("transform",`translate(${point.x} ${point.y-2})`);
     ghost.style.display=pair?"":"none";
     get(".t-legend span").textContent=s.edit?"预跑路线":"第 "+(s.run+1)+" 次 · "+Math.round(1000*trials[s.run])/10+"%";
     get(".t-legend span+span").textContent="第 "+(s.prior+1)+" 次 · "+Math.round(1000*trials[s.prior])/10+"%";
     get(".t-legend span+span").hidden=!pair;
     get(".t-surface").dataset.compare=String(pair);
     get(".t-bar-text").textContent=s.edit?["原始双弯路线，预跑只展示路径。","第一弯不变，第二弯延长，转向更平缓。","把连续两个弯道换成一条直线。"][s.draft]:
       pair?difference():s.locked?"已固定第 "+(s.prior+1)+" 次。再选一条记录对照。":
         s.optedOut?"在轨道上拖动小球，回看这一次的过程。":"选第 3、4 次，比较第二弯的两个停点。";
     all("[data-rail]").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===s.draft)));
     get(".t-current").textContent="当前 · "+types[s.plan];
     action.disabled=s.edit&&s.plan===s.draft;
     action.innerHTML=(s.edit?(action.disabled?"已在使用":"保存到下一轮"):"预跑"+types[s.plan])+(action.disabled?check:arrow);
     undo.hidden=s.previous===null;
     get(".t-saved").textContent=apply?"下轮已设为"+types[s.plan]+"，本组记录已保留。":"";
     locate(seek??(s.edit?0:1));refresh();
     if(notes&&topic&&control)inspect(topic);
   }
   function difference(){
     const delta=Math.round((trials[s.run]-trials[s.prior])*1000)/10;
     if(!delta)return "两次都到达终点，停点重合。";
     return "第 "+(s.run+1)+" 次比第 "+(s.prior+1)+" 次"+(delta>0?"多":"少")+"走了全程的 "+Math.abs(delta)+"%。";
   }
   // Every track runs left to right. Resolve x along the real SVG curve so
   // both the time readout and the handle agree on bends and straight rails.
   function seekMap(e){
     const matrix=map.getScreenCTM();
     if(!matrix)return;
     const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()).x;
     const finish=length*(s.edit?1:trials[s.run]);
     let lo=0,hi=finish;
     for(let i=0;i<13;i++){
       const mid=(lo+hi)/2;
       if(shape.getPointAtLength(mid).x<x)lo=mid;else hi=mid;
     }
     const progress=(lo+hi)/(2*finish);
     locate(progress<.002?0:progress>.998?1:progress);
     refresh();
   }
   function cancelDrag(){
     const id=drag?.id;
     drag=null;map.classList.remove("t-scrubbing");
     if(id!=null&&map.hasPointerCapture?.(id))map.releasePointerCapture(id);
   }
   map.onpointerdown=e=>{
     if(e.button!==0||!e.isPrimary||drag)return;
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,moving:e.pointerType!=="touch"};
     map.setPointerCapture?.(e.pointerId);
     if(drag.moving){stop();map.classList.add("t-scrubbing");seekMap(e)}
   };
   map.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     if(!drag.moving){
       if(Math.abs(e.clientX-drag.x)<5||Math.abs(e.clientX-drag.x)<Math.abs(e.clientY-drag.y))return;
       drag.moving=true;stop();map.classList.add("t-scrubbing");
     }
     seekMap(e);
   };
   map.onpointerup=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     if(!drag.moving&&Math.abs(e.clientY-drag.y)>6){cancelDrag();return}
     stop();seekMap(e);cancelDrag();save();
   };
   map.onlostpointercapture=map.onpointercancel=e=>{
     if(drag?.id===e.pointerId){cancelDrag();save()}
   };
   const historyMode=()=>{s.edit=false;render();motion(stage);save()};
   get("[data-program]").onclick=historyMode;
   all("[data-run]").forEach((b,i)=>b.onclick=()=>{
     if(s.run!==i){
       s.lastRun=s.run;
       if(!s.locked)s.prior=s.run;
       s.run=i;
       if(!s.optedOut)s.compare=true;
     }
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
   function changeComparison(toggleLock){
     const resume=playing;
     if(toggleLock)s.locked=!s.locked;
     else {s.compare=!s.compare;s.optedOut=!s.compare;s.locked=false}
     if(!s.locked&&s.prior===s.run)s.prior=s.lastRun??(s.run+1)%trials.length;
     render(false,ratio);
     if(resume)start();
     save();
   }
   compare.onclick=()=>changeComparison(false);
   lock.onclick=()=>changeComparison(true);
   action.onclick=()=>{
     if(!s.edit){trial(s.plan);return}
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
   if(firstPair&&!reduced.matches&&!window.portfolio.lite()&&!document.hidden)start(true);
   return {read:()=>({...s,ratio,speed}),dispose(){cancelDrag();stop();lift?.cancel()},pause(){cancelDrag();stop();save()},
     note:i=>{
       if(i===1&&s.locked&&!s.edit)return "已固定第 "+(s.prior+1)+" 次，换记录时虚线圈不动。";
       if(i===3&&s.edit)return "只预跑新轨道，保存后下轮才会用。";
       if(i!==2)return null;
       if(s.edit)return "切回记录，就能看原轨道的停点。";
       if(!s.compare||s.prior===s.run)return null;
       if(trials[s.prior]===trials[s.run])return "两次都到终点，放大虚线圈包住橙球。";
       if(closePair)return "把第二弯摊成直线，两个停点相差全程的 3.8%。";
       return "拖动回放，深色小点跟着对照记录走。";
     },
     reveal:i=>{if(i)showOriginal(false)},topic:()=>s.edit?3:2};
 }

 function game(old,from){
   const s=old||{index:0,level:299,points:[0,0,0]};
   s.arrivals??=[null,null,null];
   if(from&&Number.isFinite(from.level)){
     s.level=Math.min(450,Math.max(0,from.level));
     // The sensor calculator measures force only. It does not move the character.
     if(from.fromSensor){
       if(from.level>450)announce("换算力度 "+from.level+"，本页滑杆最高 450");
     }else{
       s.index=0;s.points[0]=from.level>=300?.36:0;s.arrivals[0]=null;
     }
   }
   const targets=["forest","city","sea"];
   const scenes=["森林越栏","城市开路","海湾航行"];
   const desc=["苹果遇到横杆时会自动跃起。","撞到路障后，继续按住把它推开。","小船会沿着浮标间的水道转弯。"];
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
         <div class="q-plate"><img width="860" height="688" alt=""><div class="q-shade"></div><div class="q-gates" aria-hidden="true" hidden></div><div class="q-pawn" aria-hidden="true"></div><span class="q-signal" aria-hidden="true"></span></div>
         <div class="q-finished" hidden><span></span><strong></strong><small></small><button type="button" data-next-stage></button></div>
       </div>
       <div class="q-route">
        <span class="q-home">${symbol("M6 19V5m0 0h13l-3 4 3 4H6")}</span>
        <div class="q-distance" role="progressbar" aria-label="当前关卡路程" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i><i></i><i></i><b></b></div>
        <strong>0%</strong>
       </div>
     </div>
     <div class="q-side">
       <p class="q-eyebrow">AR PRESSURE QUEST <span>网页模拟</span></p>
       <h2>赛道</h2>
       <div class="q-levels" role="group" aria-label="关卡">${targets.map((id,i)=>`<button type="button" data-level="${i}"><img src="assets/samples/${id}-ui.webp" alt="" width="80" height="64"><b>${scenes[i].slice(0,2)}</b><span>${check}</span></button>`).join("")}</div>
       <div class="q-input">${label(2)}
         <div><label for="q-force">${badge}模拟力度</label><span class="q-feedback"></span><output for="q-force"></output></div>
         <div class="q-dial">
           <button type="button" data-nudge="-1" aria-label="力度减 1">${symbol("M5 12h14")}</button>
           <div class="q-scale"><i aria-hidden="true"></i><input id="q-force" type="range" min="0" max="450" value="299" step="1"><span></span></div>
           <button type="button" data-nudge="1" aria-label="力度加 1">${symbol("M5 12h14M12 5v14")}</button>
         </div>
         <p>0 <button type="button" data-limit>调到 300</button><span>450</span></p>
       </div>
       <div class="q-controls">${label(3)}
         <div class="q-buttons">
           <button type="button" data-drive>${symbol("M5 16l7-7 7 7M5 10l7-7 7 7")}<b>按住推进</b></button>
           <button type="button" data-once><span>走一段</span> ${arrow}</button>
         </div>
         <p class="q-help" role="status"></p>
       </div>
     </div></div>`;
   const pad=get(".quest-pad"),sky=get(".q-sky"),slider=get("#q-force"),drive=get("[data-drive]"),step=get("[data-once]");
   const pause=get("[data-pause]"),win=get(".q-finished"),advance=get("[data-next-stage]");
   const sprite=get(".q-pawn"),shade=get(".q-shade"),photo=get(".q-plate>img"),bar=get(".q-distance b");
   const meter=get(".q-route strong"),help=get(".q-help"),hint=get(".q-signal");
   // Same three sliding pairs and projection as ar/course.js and ar/viewer.js.
   // Centre the bumper on the near face, not on the centre of the barrier.
   const rows=[.88,-.095,-.98].map(z=>.5+(z*.78935-.119*.61394)/5.12);
   const bumper=.082*1.25*31/64,halfGate=.0248;
   const contacts=rows.map(y=>(.79-y-halfGate-bumper)/.59);
   const gateLayer=get(".q-gates");
   const stops=[[.36,.63,.9,1],[.39,.63,.87,1],[.287,.517,.75,1]];
   // Keep the precise split if a visitor lets go, leaves the page or changes tabs.
   // The earlier version stored distance without a collision history.
   if(!Array.isArray(s.gates)||s.gates.length!==contacts.length){
     s.gates=[0,0,0];
     s.points[1]=0;
   }
   function mountGates(){
     if(gateLayer.childElementCount)return;
     for(const y of rows){
       const row=document.createElement("div");
       row.className="q-barrier";
       row.style.top=y*100+"%";
       for(const half of ["L","R"]){
         const leaf=document.createElement("i"),art=new Image();
         art.alt="";
         art.onload=()=>leaf.classList.add("ready");
         art.src="ar/media/gate-"+half+".webp";
         leaf.append(art);
         row.append(leaf);
       }
       gateLayer.append(row);
     }
   }
   function drawGate(i){
     const row=gateLayer.children[i],v=s.gates[i];
     // The hinge takes the initial load before the leaves start to open.
     const t=Math.max(0,(v-.095)/.905);
     const eased=reduced.matches?Number(v>=1):t*t*(3-2*t);
     row.style.setProperty("--flex",reduced.matches?"0deg":Math.sin(Math.PI*Math.min(1,v*1.4))*4+"deg");
     row.style.setProperty("--travel",eased);
     row.style.setProperty("--split",eased*85.5+"%");
     row.dataset.state=v===1?"open":v>0?"opening":"closed";
     if(playing&&i===blockedBy())showPush(v);
   }
   const nextGate=()=>s.index===1?s.gates.findIndex(v=>v<1):-1;
   function blockedBy(){
     const i=nextGate();
     return i>=0&&progress>=contacts[i]?i:-1;
   }
   const limit=get("[data-limit]"),readout=get(".q-input output"),feedback=get(".q-feedback");
   const ticks=all(".q-distance i"),route=get(".q-distance");
   const checkpoints=["道横杆","道路障","排浮标"];
   const panes=all("[data-level]");
   const sideLabel=get("[data-once] span"),holdLabel=get("[data-drive] b");
   let clock=0,progress=0,paused=false,playing=false,destination=1,hold=false,pointer=null,startTime=0;
   const clamp=x=>Math.max(0,Math.min(1,x));
   function showPush(v){
     // The bar under the car message measures separation, not distance.
     hint.style.setProperty("--gate-progress",String(v));
     const amount=Math.floor(v*100);
     if(playing&&!hold&&amount!==Number(step.dataset.percent)){
       step.dataset.percent=amount;
       sideLabel.textContent="开路 "+amount+"%";
     }
   }
   function shape(t){
     const y=79-t*59;
     if(s.index===0){
       const phase=(t-(t<.384?.247:t<.655?.52:.79))/.104;
       const lift=Math.max(0,1-phase*phase);
       const landing=phase>1&&phase<1.26?Math.sin((phase-1)*Math.PI/.26):0;
       return {x:50,y,lift,landing,turn:Math.sin(t*Math.PI*5)*8+phase*lift*9};
     }
     if(s.index===1)return {x:50,y,lift:0,turn:0};
     // Ease through the centers of the open lanes on alternating sides of the buoys.
     const keys=[.0,.287,.517,.75,1],xs=[50,37,62,37,50];
     const i=Math.min(3,keys.filter(u=>u<=t).length-1);
     const u=clamp((t-keys[i])/(keys[i+1]-keys[i])),dx=xs[i+1]-xs[i];
     const x=xs[i]+dx*u*u*(3-2*u);
     return {x,y,lift:0,turn:Math.atan2(dx*6*u*(1-u),(keys[i+1]-keys[i])*47)*57};
   }
   function locate(t){
     progress=clamp(t);
     if(progress===1&&s.points[s.index]<1)s.arrivals[s.index]=s.level;
     s.points[s.index]=progress;
     const {x,y,lift,turn,landing=0}=shape(progress);
     shade.style.left=sprite.style.left=x+"%";
     // Only change sides at the outer buoys, not on every tiny steering correction.
     const left=x>57||(x>45&&hint.classList.contains("on-left"));
     hint.style.left=(x+(left?-8:8))+"%";
     hint.style.top=(y-lift*7)+"%";
     hint.classList.toggle("on-left",left);
     shade.style.top=y+1.7+"%";shade.style.opacity=String(.42-.25*lift);
     sprite.style.top=(y-lift*7)+"%";
     sprite.style.transform=`translate(-50%,-50%) rotate(${turn}deg) scale(${1+.29*lift})`;
     if(s.index===0&&!reduced.matches){
       sprite.firstElementChild.style.transform=`scale(${1+landing*.105},${1-landing*.12})`;
       shade.style.scale=String(1-.34*lift+.08*landing);
     }
     const percent=Math.floor(progress*100);
     bar.style.width=(progress*100)+"%";
     if(route.getAttribute("aria-valuenow")!==String(percent)){
       meter.textContent=percent+"%";
       route.setAttribute("aria-valuenow",String(percent));
     }
     if(playing){
       const start=hold?0:stepStart;
       const fraction=clamp((progress-start)/Math.max(.0001,destination-start));
       pad.style.setProperty("--q-run",String(fraction));
     }
     for(const [i,dot]of ticks.entries()){
       const passed=progress>=stops[s.index][i];
       if(passed&&playing&&!dot.classList.contains("lit")){
         motion(dot,[{scale:1},{scale:1.45,offset:.36},{scale:1}],280);
       }
       dot.classList.toggle("lit",passed);
     }
   }

   function sync(){
     const ok=s.level>=300,done=progress>=1;
     const which=blockedBy(),blocked=which!==-1;
     pad.classList.toggle("at-gate",blocked);
     const n=stops[s.index].filter(v=>v<=progress).length;
     const atStop=n>0&&n<4&&Math.abs(stops[s.index][n-1]-progress)<.001;
     const landmark=checkpoints[s.index];
     const result=atStop?["越过去了","路通了","转过弯了"][s.index]:progress>0?"继续":"达标！";
     pad.dataset.motion=playing?(hold?"hold":"step"):"idle";
     pad.classList.toggle("q-close",!ok&&s.level>=280&&!paused&&!done);
     if(!playing)pad.style.removeProperty("--q-run");
     pad.dataset.press=ok?"ok":"low";
     if(notes&&control&&selected===2)inspect(topic);
     hint.hidden=done;
     hint.textContent=paused?"已暂停":!ok?"还差 "+(300-s.level):blocked?(playing?"推开中":"继续推"):playing?"前进中":result;
     all("[data-nudge]").forEach(el=>el.disabled=el.dataset.nudge==="1"?s.level===450:s.level===0);
     pad.classList.toggle("is-running",playing);
     pad.classList.toggle("is-paused",paused);
     const crossed=readout.textContent!==""&&(+readout.textContent>=300)!==ok;
     readout.textContent=s.level;
     feedback.textContent=done?"已到终点":paused?"已暂停":!ok?"启动值 300":
       blocked?(playing?"第 "+(which+1)+" 道路障":"路障未开"):playing?(hold?"松开即停":"按段前进"):atStop?"已过 "+n+" "+landmark:"可以前进";
     limit.textContent=ok?"回到 299":"调到 300";
     limit.setAttribute("aria-label",ok?"回到 299，对比启动前的提示":"调到启动值 300");
     if(crossed&&!done&&!paused){
       motion(get(".q-input label svg"),[{rotate:"-9deg",scale:.92},{rotate:"8deg",scale:1.18},{rotate:"0deg",scale:1}],260);
       motion(hint,[{scale:.9},{scale:1.08,offset:.36},{scale:1}],240);
       if(ok){
         motion(get(".q-buttons"),[{translate:"0 2px",opacity:.78},{translate:"0 0",opacity:1}],220);
         motion(get(".q-scale i"),[{opacity:.85,scale:".75"},{opacity:0,scale:"1.75"}],370);
       }
       motion(readout,[{translate:ok?"0 3px":"0 -3px"},{translate:"0 0"}],200);
     }
     slider.setAttribute("aria-valuetext",s.level+"，"+(ok?"已达到门槛":"还差 "+(300-s.level)));
     get(".q-scale").style.setProperty("--fraction",String(s.level/450));
     pad.style.setProperty("--pace",Math.round(710/(1+.003*Math.max(0,s.level-300)))+"ms");
     get(".q-header b").textContent="0"+(s.index+1)+"　"+scenes[s.index];
     get(".q-header span").textContent=desc[s.index];
     pause.innerHTML=done?restart+"重来":paused?symbol("m7 4 12 8-12 8Z")+"继续":symbol("M8 5v14M16 5v14")+"暂停";
     win.hidden=!done;
     if(done){
       get(".q-finished span").textContent="已通关\n"+s.points.filter(v=>v>=1).length+" / 3";
       const allDone=s.points.every(v=>v>=1);
       get(".q-finished strong").textContent=allDone?"三关全部通过":["越过 3 道横杆","推开 3 道路障","绕过 3 排浮标"][s.index];
       get(".q-finished small").textContent=s.arrivals[s.index]!=null?"抵达时力度 "+s.arrivals[s.index]:"已抵达终点";
       advance.innerHTML=(allDone?"从头再玩":"下一关")+arrow;
     }
     step.disabled=done||playing||paused||!ok;
     drive.disabled=done||paused||!ok||(playing&&!hold);
     holdLabel.textContent=playing&&hold?"松手即停":blocked?"按住推开":"按住推进";
     delete step.dataset.percent;
     sideLabel.textContent=playing&&!hold?"自动推进":blocked?"推开路障":n===3?"到终点":"走一段";
     if(blocked)showPush(s.gates[which]);
     else hint.style.removeProperty("--gate-progress");
     step.setAttribute("aria-label",blocked?"推开第 "+(which+1)+" 道路障并通过":n<3?"走一段，经过第 "+(n+1)+" "+landmark:"走完最后一段");
     drive.setAttribute("aria-label",playing&&hold?"松手即停":blocked?"按住推开路障，松手即停":"按住推进，松手即停");
     help.textContent=done?scenes[s.index]+"已到达终点，"+get(".q-finished small").textContent:paused?"已暂停":!ok?"力度不足，还差 "+(300-s.level):blocked?"第 "+(which+1)+" 道路障"+(playing?"正在打开，车已停下":"未打开，按住推开或点推开路障"):playing?hold?"松开停止":"按路段前进":atStop?"已通过 "+n+" "+landmark+"，路程 "+meter.textContent:"可以前进";
     panes.forEach((el,i)=>{
       el.setAttribute("aria-pressed",String(i===s.index));
       el.classList.toggle("is-done",s.points[i]>=1);
       el.setAttribute("aria-label",scenes[i]+(s.points[i]>=1?"，已完成":"，已走 "+Math.floor(s.points[i]*100)+"%"));
     });
   }
   function stop(pauseNow=false){
     cancelAnimationFrame(clock);
     if(pointer!=null&&drive.hasPointerCapture?.(pointer))drive.releasePointerCapture(pointer);
     startTime=0;hold=playing=false;pointer=null;
     paused=pauseNow&&progress<1;
     sync();save();
   }
   function run(now){
     if(!playing)return;
     if(!startTime)startTime=now;
     const dt=Math.min(Math.max(0,now-startTime),54);
     startTime=now;
     const gate=nextGate();
     const discrete=reduced.matches&&!hold;
     const distance=dt*(1+.003*(s.level-300))/5800;
     const next=discrete?destination:Math.min(progress+distance,destination);
     // A hard stop on contact for both input paths, even if a frame spans the line.
     // Only an active push can part the two halves. Never spend a frame on both
     // car travel and barrier travel or let a high force buy a shortcut.
     if(gate>=0&&next>=contacts[gate]){
       if(progress<contacts[gate]){
         locate(contacts[gate]);
         sync();
         // Compress at the front axle, never move the bumper past a gate.
         motion(sprite.firstElementChild,[{scale:"1 1"},{scale:"1.06 .90",offset:.2},{scale:".985 1.025",offset:.62},{scale:"1 1"}],265);
         motion(gateLayer.children[gate],[{scale:"1 1"},{scale:"1 1.12",offset:.3},{scale:"1 1"}],160);
       }else{
         const rate=1+.0021*(s.level-300);
         s.gates[gate]=Math.min(1,s.gates[gate]+dt*rate/(discrete?340:880));
         drawGate(gate);
         if(s.gates[gate]===1){
           sync();
           motion(hint,[{scale:.91,opacity:.7},{scale:1,opacity:1}],180);
         }
       }
       clock=requestAnimationFrame(run);
       return;
     }
     locate(next);
     if(progress>=destination){
       stop();
       if(progress>=1){motion(win);if(document.activeElement===step)advance.focus({preventScroll:true})}
     }else clock=requestAnimationFrame(run);
   }
   let stepStart=0;
   function move(oneStep){
     if(s.level<300||progress>=1||paused||playing)return;
     stepStart=progress;
     pad.style.setProperty("--q-run",String(oneStep?0:progress));
     destination=oneStep?stops[s.index].find(x=>x>progress)||1:1;
     if(oneStep&&reduced.matches&&nextGate()===-1){locate(destination);stop();if(progress===1)advance.focus({preventScroll:true});return}
     playing=true;hold=!oneStep;sync();
     clock=requestAnimationFrame(run);
   }
   const plate=photo.parentElement;
   let outgoing;
   function transition(i){
     effects.get(plate)?.cancel();
     outgoing?.remove();
     if(!photo.complete||!photo.naturalWidth||s.index===i||reduced.matches||!plate.animate)return;
     const dir=i>s.index?1:-1;
     const old=photo.cloneNode(false);
     old.className="q-departure";old.setAttribute("aria-hidden","true");old.alt="";
     old.style.cssText="left:"+plate.offsetLeft+"px;top:"+plate.offsetTop+"px;width:"+plate.offsetWidth+"px;height:"+plate.offsetHeight+"px";
     plate.after(old);outgoing=old;
     old.animate([{translate:"0 0",opacity:.98},{translate:(-dir*33)+"% 0",opacity:0}],{duration:220,easing:"ease-out",fill:"forwards"}).onfinish=()=>old.remove();
     motion(plate,[{translate:dir*40+"% 0",opacity:0},{opacity:1,offset:.56},{translate:"0 0",opacity:1}],340);
   }
   function level(i){
     cancelAnimationFrame(clock);
     transition(i);
     s.index=i;sky.dataset.stage=i;pad.dataset.stage=i;
     gateLayer.hidden=i!==1;
     if(i===1){
       if(!s.points[1])s.gates.fill(0);
       mountGates();
       rows.forEach((_,index)=>drawGate(index));
     }
     hint.classList.remove("on-left");
     route.setAttribute("aria-label",scenes[i]+"的路程");
     ticks.forEach((dot,j)=>dot.style.left=stops[i][j]*100+"%");
     photo.src=`assets/samples/${targets[i]}-ui.webp`;
     photo.alt=i===1?"城市开路，三道路障需要用车头逐一推开":scenes[i]+"的赛道";
     sprite.innerHTML=characters[i];
     shade.style.removeProperty("scale");
     locate(s.points[i]);stop();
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
     if((e.key!==" "&&e.key!=="Enter")||e.altKey||e.metaKey||e.ctrlKey)return;
     e.preventDefault();if(!e.repeat)move(false);
   };
   drive.onkeyup=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();release(e)}};
   drive.onblur=release;
   drive.onclick=e=>{if(e.detail===0&&!playing)move(true)};
   step.onclick=()=>move(true);
   pause.onclick=()=>{
     if(progress===1){s.points[s.index]=0;s.arrivals[s.index]=null;level(s.index)}
     else stop(!paused);
   };
   advance.onclick=()=>{
     if(s.points.every(v=>v===1)){s.points=[0,0,0];s.arrivals.fill(null);level(0)}
     else for(let i=1;i<=3;i++){const n=(s.index+i)%3;if(s.points[n]<1){level(n);break}}
     (drive.disabled?limit:drive).focus({preventScroll:true});
   };
   all("[data-level]").forEach((el,i)=>el.onclick=()=>level(i));
   slider.value=s.level;
   // Only a drag from below has a soft detent. A step still means exactly one.
   let dragging=false;
   slider.onpointerdown=()=>{dragging=true};
   slider.onpointerup=slider.onpointercancel=slider.onlostpointercapture=slider.onblur=slider.onkeydown=()=>{dragging=false};
   slider.oninput=()=>{
     if(dragging&&s.level<=300&&+slider.value>=300&&+slider.value<=304)slider.value=300;
     s.level=+slider.value;
     if(playing&&s.level<300)stop();else sync();
   };
   slider.onchange=save;
   const adjust=value=>{
     dragging=false;slider.value=value;slider.oninput();save();
   };
   all("[data-nudge]").forEach(el=>el.onclick=()=>adjust(s.level+Number(el.dataset.nudge)));
   limit.onclick=()=>adjust(s.level>=300?299:300);
   const suspend=()=>{dragging=false;if(playing)stop(true)};
   const watcher=window.IntersectionObserver?new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)suspend()}):null;
   watcher?.observe(sky);
   window.addEventListener("blur",suspend);
   level(s.index);
   return {read:()=>s,pause:suspend,
     note:i=>i===2?s.level<300?"还差 "+(300-s.level)+"。数字跟着角色走，眼睛可以留在路面上。":"达到 300 就能推进。低于 300 会立即停下。":
       blockedBy()>=0?"车先停在路障前。继续推，等两边让开再走。":"松手就停。短按「走一段」，停在下一处。",
     dispose:()=>{
     cancelAnimationFrame(clock);
     effects.get(plate)?.cancel();outgoing?.remove();
     watcher?.disconnect();window.removeEventListener("blur",suspend);
   }};
 }

});
