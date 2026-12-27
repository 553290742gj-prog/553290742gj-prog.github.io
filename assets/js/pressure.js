// The home sample and the UI workshop use exactly the same stops and force model.
// Values here drive a browser demonstration, not the sensor in the Unity footage.
window.portfolio.pressureGame=function pressureGame({frame,old,from,save,announce,label,mini=false,notify}){
   const get=q=>frame.querySelector(q),all=q=>[...frame.querySelectorAll(q)];
   const reduced=matchMedia("(prefers-reduced-motion:reduce)");
   const abort=new AbortController(),listen=(node,k,fn)=>node.addEventListener(k,fn,{signal:abort.signal});
   const s=old||{index:0,level:299,points:[0,0,0]};
   s.arrivals??=[null,null,null];
   if(from&&Number.isFinite(from.level)){
     // Import a reading without awarding distance or silently completing an obstacle.
     s.level=Math.min(450,Math.max(0,Math.round(from.level)));
     if(from.fromSensor&&from.level>450)announce("换算力度 "+from.level+"，本页滑杆最高 450");
   }
   const targets=["forest","city","sea"];
   const scenes=["森林越栏","城市开路","海湾航行"];
   const desc=["小力度也能滚动。到横杆前，力度达到 300 才能跳过去。","让车头顶住路障，力度达到 300 后继续推。","小船可以慢行。力度达到 300，就能从浮标间转过去。"];
   const minForce=300;
   // Continuous across 299 / 300. 300 is normal speed, 450 is 1.75×.
   const velocity=()=>s.level===0?0:s.level<minForce ? .16+.84*(s.level/minForce)**1.8 : 1+(s.level-minForce)/200;
 const symbol=(d,w=24)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${w}"><path d="${d}"/></svg>`;
 const arrow=symbol("M5 12H19M13 6l6 6-6 6");
 const restart=symbol("M3 4v6h6M4 9a8.5 8.5 0 1 1 0 6");
 const check=symbol("m5 12 4.5 4.5L19 7");
 const effects=new WeakMap();
 const motion=(el,frames=[{opacity:.72,translate:"0 3px"},{opacity:1,translate:"0 0"}],duration=180)=>{
   if(!el?.animate)return;
   effects.get(el)?.cancel();
   if(!reduced.matches)effects.set(el,el.animate(frames,{duration,easing:"cubic-bezier(.2,.8,.2,1)"}));
 };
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
   const thumbId=mini?"u-input":"q-force";
   const trackLabel=i=>'<b>'+scenes[i].slice(0,2)+'</b><span>'+check+'</span>';
   const levels=`<div class="q-levels" role="group" aria-label="选择关卡">${targets.map((id,i)=>`<button type="button" data-level="${i}">${mini?"":`<img src="assets/samples/${id}-ui.webp" alt="" width="80" height="64">`}${trackLabel(i)}</button>`).join("")}</div>`;
   const threshold='<button type="button" class="q-limit'+(mini?' u-threshold':'')+'" data-limit>调到 300</button>';
   frame.innerHTML=`<div class="quest-pad${mini?' u-game mini-race':''}">
     <div class="q-sky" data-stage="0">
       <div class="q-header">${mini?levels:"<div><b></b><span></span></div>"}<button type="button" data-pause></button></div>
       <div class="q-field" role="group" aria-label="关卡预览">
         ${mini?label(2):""}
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
       ${mini?"":'<p class="q-eyebrow">AR PRESSURE QUEST <span>网页优化版</span></p><h2>赛道</h2>'+levels}
       <div class="q-input">${label(mini?1:2)}
         <div class="q-row"><label for="${thumbId}">${badge}模拟力度</label><span class="q-feedback"></span><output for="${thumbId}"></output>${mini?threshold:""}</div>
         <div class="q-dial${mini?' u-meter':''}">
           <button type="button" data-nudge="-1" aria-label="力度减 1">${symbol("M5 12h14")}</button>
           <div class="q-scale"><i aria-hidden="true"></i><input id="${thumbId}" type="range" min="0" max="450" value="299" step="1"><span></span><b aria-hidden="true"></b></div>
           <button type="button" data-nudge="1" aria-label="力度加 1">${symbol("M5 12h14M12 5v14")}</button>
         </div>
         ${mini?"":'<p>0 '+threshold+'<span>450</span></p>'}
       </div>
       <div class="q-controls">${mini?"":label(3)}
         <div class="q-buttons">
           <button type="button" data-drive>${symbol("M5 16l7-7 7 7M5 10l7-7 7 7")}<b>按住推进</b></button>
           <button type="button" data-once><span>走一段</span> ${arrow}</button>
         </div>
         <p class="q-help" role="status"></p>
       </div>
     </div></div>`;
   const pad=get(".quest-pad"),sky=get(".q-sky"),slider=get(".q-scale input"),drive=get("[data-drive]"),step=get("[data-once]");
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
   // Contact at the leading edge, before lift/steering starts. Checkpoints are
   // beyond the obstacles. A single time step must never spend both distances.
   const hits=[
     [452,342,234].map(y=>(.79-(y+24)/688)/.59),
     contacts,
     [.139,.365,.59]
   ];
   const nextObstacle=()=>s.index===1?s.gates.findIndex(v=>v<1):
     stops[s.index].findIndex((v,i)=>i<3&&progress<v);
   function blockedBy(){
     const i=nextObstacle();
     return i>=0&&progress>=hits[s.index][i]?i:-1;
   }
   function needsForce(){return s.level<minForce&&blockedBy()>=0}
   function canMove(){return s.level>0&&!needsForce()}
   let stepStart=0,charge=0;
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
       const i=nextObstacle(),hit=hits[0][i];
       const u=i<0?0:clamp((t-hit)/(stops[0][i]-hit));
       const lift=reduced.matches?0:4*u*(1-u);
       return {x:50,y,lift,turn:reduced.matches?0:Math.sin(t*Math.PI*5)*7+lift*(2*u-1)*16};
     }
     if(s.index===1)return {x:50,y,lift:0,turn:0};
     // Keep the bow and stern parallel to the gap as each buoy row goes by.
     const keys=[0,.245,.316,.465,.544,.694,.767,1],xs=[50,38.5,38.5,61.5,61.5,38.5,38.5,50];
     const i=Math.min(keys.length-2,keys.filter(u=>u<=t).length-1);
     const u=clamp((t-keys[i])/(keys[i+1]-keys[i])),dx=xs[i+1]-xs[i];
     const x=xs[i]+dx*u*u*(3-2*u);
     return {x,y,lift:0,turn:Math.atan2(dx*6*u*(1-u),(keys[i+1]-keys[i])*47)*47};
   }
   function locate(t){
     progress=clamp(t);
     if(progress===1&&s.points[s.index]<1)s.arrivals[s.index]=s.level;
     s.points[s.index]=progress;
     const {x,y,lift,turn}=shape(progress);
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
       shade.style.scale=String(1-.34*lift);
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

   const readyName=["可越栏","可推开","可绕行"];
   const actionName=["起跳中","推开中","转弯中"];
   const clearName=["越过去了","路通了","转过弯了"];
   const edgeName=["横杆","路障","浮标"];
   function sync(){
     const ok=s.level>=minForce,done=progress>=1;
     const which=blockedBy(),blocked=which>=0,waiting=blocked&&!ok;
     const moving=playing&&canMove(),gate=blocked&&s.index===1;
     const n=stops[s.index].filter(v=>v<=progress).length;
     const atStop=n>0&&n<4&&Math.abs(stops[s.index][n-1]-progress)<.00001;
     const landmark=checkpoints[s.index],gap=minForce-s.level;
     const slow=s.level<100?"微速前进":s.level<200?"缓慢前进":"平稳前进";
     const pace=ok?(s.level===300?"正常前进":s.level<400?"加速中":"快速前进"):slow;
     const last=nextObstacle()===-1;
     const free=s.level===0?"等待加力":last?"去终点":ok?"可越障":s.level<200?"可慢行":"可前进";
     const result=atStop?clearName[s.index]:free;
     pad.dataset.motion=playing?(hold?"hold":"step"):"idle";
     pad.dataset.obstacle=blocked?String(which+1):"";
     pad.classList.toggle("at-gate",gate);
     pad.classList.toggle("is-waiting",waiting&&!paused);
     pad.classList.toggle("q-close",waiting&&s.level>=280&&!paused);
     pad.classList.toggle("is-running",moving);
     pad.classList.toggle("is-paused",paused);
     if(!playing)pad.style.removeProperty("--q-run");
     pad.dataset.press=ok?"ok":"low";
     hint.hidden=done;
     hint.textContent=paused?"已暂停":waiting?"还差 "+gap:blocked?
       (moving?actionName[s.index]:readyName[s.index]):moving?pace:!s.level?"等待加力":result;
     all("[data-nudge]").forEach(el=>el.disabled=el.dataset.nudge==="1"?s.level===450:s.level===0);
     const crossed=readout.textContent!==""&&(+readout.textContent>=minForce)!==ok;
     readout.textContent=s.level;
     const speedLabel="速度 "+velocity().toFixed(2)+"×";
     const status=done?"已到终点":paused?"已暂停":waiting?
       (mini?"越障值 300":"越障还差 "+gap):blocked?(moving?"第 "+(which+1)+" "+landmark:readyName[s.index]):
       !s.level?"力度为 0":moving?speedLabel:atStop?"已过 "+n+" "+landmark:
       ok||last?speedLabel:"越障值 300";
     feedback.textContent=status;
     feedback.title=status===speedLabel?"以力度 300 的行进速度为 1 倍":"";
     limit.textContent=ok?"回到 299":"调到 300";
     limit.setAttribute("aria-label",ok?"回到 299，对比越障前的提示":"调到越障值 300");
     if(crossed&&!done&&!paused){
       motion(get(".q-input label svg"),[{rotate:"-9deg",scale:.92},{rotate:"8deg",scale:1.18},{rotate:"0deg",scale:1}],260);
       motion(hint,[{scale:.9},{scale:1.08,offset:.36},{scale:1}],240);
       if(ok){
         motion(get(".q-buttons"),[{translate:"0 2px",opacity:.78},{translate:"0 0",opacity:1}],220);
         motion(get(".q-scale i"),[{opacity:.85,scale:".75"},{opacity:0,scale:"1.75"}],370);
       }
       motion(readout,[{translate:ok?"0 3px":"0 -3px"},{translate:"0 0"}],200);
     }
     slider.setAttribute("aria-valuetext",s.level+"，"+(waiting?"越障还差 "+gap:free));
     get(".q-scale").style.setProperty("--fraction",String(s.level/450));
     const speed=velocity();
     pad.style.setProperty("--pace",Math.round(710/Math.max(.48,speed))+"ms");
     pad.style.setProperty("--wake-length",(40+speed*55)+"%");
     pad.style.setProperty("--wake-opacity",Math.min(.98,.26+.55*speed));
     if(!mini){
       get(".q-header b").textContent="0"+(s.index+1)+"　"+scenes[s.index];
       get(".q-header span").textContent=desc[s.index];
     }
     pause.innerHTML=done?restart+"重来":paused?symbol("m7 4 12 8-12 8Z")+"继续":symbol("M8 5v14M16 5v14")+"暂停";
     win.hidden=!done;
     if(done){
       get(".q-finished span").textContent="已通关\n"+s.points.filter(v=>v>=1).length+" / 3";
       const allDone=s.points.every(v=>v>=1);
       get(".q-finished strong").textContent=allDone?"三关全部通过":["越过 3 道横杆","推开 3 道路障","绕过 3 排浮标"][s.index];
       get(".q-finished small").textContent=s.arrivals[s.index]!=null?"抵达时力度 "+s.arrivals[s.index]:"已抵达终点";
       advance.innerHTML=(allDone?"从头再玩":"下一关")+arrow;
     }
     // Retain capture while the second thumb changes the slider, even at zero.
     step.disabled=done||playing||paused||s.level===0||waiting;
     drive.disabled=done||paused||(!s.level&&!hold)||(playing&&!hold);
     holdLabel.textContent=playing&&hold?(waiting||!s.level?"等待加力":"松手即停"):gate&&ok?"按住推开":"按住推进";
     delete step.dataset.percent;
     sideLabel.textContent=playing&&!hold?"自动推进":waiting?"需加力":gate?"推开路障":n===3?"到终点":"走一段";
     if(gate)showPush(s.gates[which]);
     else hint.style.removeProperty("--gate-progress");
     step.setAttribute("aria-label",waiting?"越障还差 "+gap:gate?"推开第 "+(which+1)+" 道路障并通过":n<3?"走一段，到第 "+(n+1)+" "+landmark+(ok?"后":"前"):"走完最后一段");
     drive.setAttribute("aria-label",hold?"松手即停":gate&&ok?"按住推开路障，松手即停":"按住推进，松手即停");
     help.textContent=done?scenes[s.index]+"已到达终点，"+get(".q-finished small").textContent:paused?"已暂停":
       waiting?"停在第 "+(which+1)+" "+landmark+"前。把力度调到 300"+(hold?"就会继续。":"，再推进。"):
       moving?(hold?"松开停止":"按路段前进"):atStop?"已通过 "+n+" "+landmark+"，路程 "+meter.textContent:status;
     notify?.(s,{done,waiting,which,ok,moving,last,hold,percent:Math.floor(progress*100),name:scenes[s.index],edge:edgeName[s.index]});
     panes.forEach((el,i)=>{
       el.setAttribute("aria-pressed",String(i===s.index));
       el.classList.toggle("is-done",s.points[i]>=1);
       el.setAttribute("aria-label",scenes[i]+(s.points[i]>=1?"，已完成":"，已走 "+Math.floor(s.points[i]*100)+"%"));
     });
   }
   function stop(pauseNow=false){
     cancelAnimationFrame(clock);
     const id=pointer;
     clock=startTime=charge=0;hold=playing=false;pointer=null;
     if(id!=null&&drive.hasPointerCapture?.(id))drive.releasePointerCapture(id);
     paused=pauseNow&&progress<1;
     sync();save();
   }
   function schedule(){
     if(!playing||clock)return;
     if(canMove())clock=requestAnimationFrame(run);
     else if(!hold)stop();
     else{startTime=charge=0;sync();save()}
   }
   function impact(i){
     const pawn=sprite.firstElementChild;
     if(s.index===0){
       motion(pawn,[{scale:"1 1"},{scale:"1.12 .83",offset:.32},{scale:".96 1.06",offset:.7},{scale:"1 1"}],s.level<300?285:180/velocity());
     }else if(s.index===1){
       motion(pawn,[{scale:"1 1"},{scale:"1.06 .90",offset:.2},{scale:".985 1.025",offset:.62},{scale:"1 1"}],265);
       motion(gateLayer.children[i],[{scale:"1 1"},{scale:"1 1.12",offset:.3},{scale:"1 1"}],160);
     }else if(s.level<300){
       motion(pawn,[{rotate:"0deg"},{rotate:"-5deg",offset:.3},{rotate:"4deg",offset:.7},{rotate:"0deg"}],360);
     }
   }
   function run(now){
     clock=0;
     if(!playing)return;
     if(!canMove()){schedule();return}
     const dt=Math.min(Math.max(0,now-(startTime||now)),54);
     startTime=now;
     const i=nextObstacle(),hit=hits[s.index][i];
     const discrete=reduced.matches&&!hold,speed=velocity();
     const next=discrete?destination:Math.min(progress+dt*speed/5800,destination);
     // Render actual contact before consuming force, even on a dropped frame.
     if(i>=0&&progress<hit&&next>=hit){
       locate(hit);charge=0;impact(i);sync();schedule();return;
     }
     if(i>=0&&progress===hit){
       // A held drive can be parked here without polling until input changes.
       if(s.index===1){
         s.gates[i]=Math.min(1,s.gates[i]+dt*speed/(discrete?300:880));
         drawGate(i);
         if(s.gates[i]===1){
           sync();
           motion(hint,[{scale:.91,opacity:.7},{scale:1,opacity:1}],180);
         }
         schedule();return;
       }
       charge+=dt*speed;
       if(!discrete&&charge<(s.index===0?110:60)){schedule();return}
     }
     const crossing=i>=0&&progress>=hit;
     const landing=crossing&&next>=stops[s.index][i];
     locate(next);
     if(landing&&s.index===0)motion(sprite.firstElementChild,[{scale:"1 1"},{scale:"1.12 .87",offset:.2},{scale:"1 1"}],260/speed);
     if(progress>=destination){
       const focusNext=document.activeElement===step||document.activeElement===drive;
       stop();
       if(progress>=1){motion(win);if(focusNext)advance.focus({preventScroll:true})}
     }else{
       if(landing)sync();
       schedule();
     }
   }
   function move(oneStep){
     if(!s.level||progress>=1||paused||playing)return;
     stepStart=progress;
     pad.style.setProperty("--q-run",String(oneStep?0:progress));
     destination=oneStep?stops[s.index].find(x=>x>progress)||1:1;
     playing=true;hold=!oneStep;sync();schedule();
   }
   const plate=photo.parentElement;
   let outgoing;
   function transition(i){
     effects.get(plate)?.cancel();
     outgoing?.remove();
     if(mini||!photo.complete||!photo.naturalWidth||s.index===i||reduced.matches||!plate.animate)return;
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
     if(playing)stop();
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
     if(e.button!==0||playing||drive.disabled)return;
     pointer=e.pointerId;
     drive.setPointerCapture?.(pointer);
     move(false);
   };
   drive.onlostpointercapture=drive.onpointercancel=drive.onpointerup=release;
   drive.oncontextmenu=e=>e.preventDefault();
   drive.onpointerleave=e=>{if(!drive.hasPointerCapture?.(e.pointerId))release(e)};
   drive.onkeydown=e=>{
     if(e.altKey||e.metaKey||e.ctrlKey)return;
     if(hold&&e.key.startsWith("Arrow")){
       e.preventDefault();adjust(s.level+(/Up|Right/.test(e.key)?1:-1));return;
     }
     if(e.key!==" "&&e.key!=="Enter")return;
     e.preventDefault();if(!e.repeat)move(false);
   };
   drive.onkeyup=e=>{if((e.key===" "||e.key==="Enter")&&pointer==null){e.preventDefault();release(e)}};
   drive.onblur=e=>{if(pointer==null)release(e)};
   drive.onclick=e=>{if(e.detail===0&&!playing)move(true)};
   step.onclick=()=>move(true);
   pause.onclick=()=>{
     if(progress===1){s.points[s.index]=0;s.arrivals[s.index]=null;level(s.index)}
     else stop(!paused);
   };
   advance.onclick=()=>{
     if(s.points.every(v=>v===1)){s.points=[0,0,0];s.arrivals.fill(null);s.gates.fill(0);level(0)}
     else for(let i=1;i<=3;i++){const n=(s.index+i)%3;if(s.points[n]<1){level(n);break}}
     (drive.disabled?limit:drive).focus({preventScroll:true});
   };
   all("[data-level]").forEach((el,i)=>el.onclick=()=>level(i));
   slider.value=s.level;
   let dragging=false,second=null;
   function change(){
     // A thumb dragged from below catches 300. Buttons and arrows stay exact.
     if(dragging&&s.level<=300&&+slider.value>=300&&+slider.value<=304)slider.value=300;
     s.level=+slider.value;
     if(playing&&!canMove()){
       cancelAnimationFrame(clock);clock=startTime=charge=0;
     }
     sync();schedule();
   }
   function adjust(value){
     dragging=false;slider.value=value;change();save();
   }
   function dragSecond(e){
     if(e.pointerId!==second)return;
     e.preventDefault();
     const box=slider.getBoundingClientRect(),thumb=parseFloat(getComputedStyle(slider).getPropertyValue("--thumb"));
     if(box.width<=thumb)return;
     slider.value=Math.round(450*clamp((e.clientX-box.left-thumb/2)/(box.width-thumb)));
     change();
   }
   slider.onpointerdown=e=>{
     dragging=true;
     if(e.pointerType==="touch"&&!e.isPrimary&&second===null){
       second=e.pointerId;slider.setPointerCapture(second);dragSecond(e);
     }
   };
   slider.onpointermove=dragSecond;
   slider.onpointerup=slider.onpointercancel=slider.onlostpointercapture=e=>{
     if(e.pointerId===second){second=null;save()}
     dragging=false;
   };
   slider.onblur=slider.onkeydown=()=>{dragging=false};
   slider.oninput=change;
   slider.onchange=save;
   for(const el of all("[data-nudge], [data-limit]")){
     const nudge=()=>adjust(el===limit?(s.level>=minForce?299:300):s.level+Number(el.dataset.nudge));
     el.onclick=nudge;
     // A second touch does not generate a compatibility click on mobile.
     el.onpointerdown=e=>{if(!el.disabled&&e.pointerType==="touch"&&!e.isPrimary){e.preventDefault();nudge()}};
   }
   const suspend=()=>{dragging=false;second=null;if(playing)stop(true)};
   const watcher=window.IntersectionObserver?new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)suspend()}):null;
   watcher?.observe(sky);
   listen(window,"blur",suspend);
   listen(document,"visibilitychange",()=>{if(document.hidden)suspend()});
   level(s.index);
   return {read:()=>s,pause:suspend,
     note:i=>i===2?needsForce()?"还差 "+(minForce-s.level)+"。现在把力度调到 300，再试一次。":"300 是标准速度，也是越障值。力度不够时，角色身旁会提示还差多少。":
       blockedBy()>=0?["苹果先贴到横杆，再压低起跳。","车头先停住。挡板完全推开后，车才会继续走。","小船要有足够的力，才能穿过浮标间的空隙。"][s.index]:"松手就停。「走一段」会在障碍前或通过后停下。",
     dispose:()=>{
       cancelAnimationFrame(clock);
       effects.get(plate)?.cancel();outgoing?.remove();
       watcher?.disconnect();abort.abort();
     }};
};
