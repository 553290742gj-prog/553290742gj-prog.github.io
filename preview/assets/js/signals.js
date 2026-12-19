// Tideport is a self-contained HUD study. No connection or remote messages.
window.portfolio.mount(signal=>{
  const root=document.getElementById("details");
  if (!root?.classList.contains("harbor")) return;
  const find=s=>root.querySelector(s);
  const map=find(".harbor-map"), img=find("img");
  const pins=[...root.querySelectorAll("[data-landmark]")];
  const badge=find(".sig-ping"), grayscale=find(".sig-gray");
  const description=find(".sig-feedback");
  const card=find(".sig-location");
  const sender=find(".sig-send"), disconnect=find(".sig-offline");
  const still=matchMedia("(prefers-reduced-motion: reduce)");
  const icons=[
    '<path d="m3 13 17-9 17 9v22H3zM3 14h34M10 35V20h20v15M10 25h20M10 30h20"/>',
    '<path d="M2 22h36M4 12v19m32-19v19M2 16h36M10 16v6m10-6v6m10-6v6M3 35q4-4 8 0t8 0 8 0 8 0M11 29q9-12 18 0"/>',
    '<path d="M14 13V8l6-4 6 4v5M12 14h16M11 35l5-21h8l5 21M8 35h24M15 20h10m-12 7h14M20 9v2M3 7l6 3m28-3-6 3"/>'
  ];
  const progress=window.portfolio.progress("harbor");
  const saved=progress.saved;
  let point=pins[saved?.point]?saved.point:1;
  let kind=saved?.kind==="alarm"?"alarm":"rally";
  let mono=!!saved?.mono, offline=false, status="ready", timer;
  const title=()=>pins[point].getAttribute("aria-label");
  const action=()=>kind==="rally"?"集合":"危险";
  const checkpoint=()=>progress.save({point,kind,mono});
  const logJump=document.getElementById("log-details");
  if(logJump) logJump.addEventListener("click",e=>{
    if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button)return;
    e.preventDefault();
    const url=logJump.href;
    window.portfolioDialog.close(document.getElementById("game-log"),()=>{
      if(!signal.aborted)window.portfolio.go(url);
    });
  },{signal});

  // Geometry is in the same coordinate space as the 1586 x 992 artwork.
  const wave=()=>{
    if(still.matches || signal.aborted)return;
    const ring=badge.querySelector(kind==="rally"?".sig-rally .sig-wave":".sig-alarm .sig-wave");
    ring.getAnimations().forEach(a=>a.cancel());
    ring.animate?.([
      {transform:"scale(.7)",opacity:.04},
      {transform:"scale(.94)",opacity:1,offset:.27},
      {transform:"scale(1.44)",opacity:0}
    ],{duration:kind==="rally"?1080:775,iterations:2,easing:"ease-in-out",direction:kind==="rally"?"reverse":"normal"});
  };
  const hint=()=>{
    if(status==="sending")return "正在发送到"+title()+"…";
    if(status==="failed")return "模拟断线，已保留"+title()+"的标记。点击重试。";
    if(status==="sent")return "模拟回执 · "+(kind==="alarm"?"收到，绕开"+title()+"。":"收到，到"+title()+"集合。");
    if(offline)return "下一次发送将模拟断线，重试时自动恢复。";
    return "网页模拟 · 点地图标记或左右切换地点。";
  };
  function feedback(){
    root.dataset.feedback=status;
    sender.setAttribute("aria-busy",String(status==="sending"));
    sender.setAttribute("aria-disabled",String(status==="sending"));
    disconnect.setAttribute("aria-disabled",String(status==="sending"));
    disconnect.setAttribute("aria-checked",String(offline));
    sender.querySelector("span").textContent=status==="sending"?"发送中":status==="failed"?"重新发送":status==="sent"?"已收到 · 再发一次":"发送"+action()+"信号";
    description.textContent=hint();
  }
  function paint(direction=0){
    root.dataset.type=kind;
    map.classList.toggle("is-mono",mono);
    grayscale.setAttribute("aria-pressed",String(mono));
    grayscale.querySelector("span").textContent=mono?"恢复彩色":"黑白预览";
    pins.forEach((el,i)=>el.setAttribute("aria-pressed",String(i===point)));
    root.querySelectorAll("[data-sig]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.sig===kind)));
    const selected=pins[point];
    badge.style.left=selected.style.left;
    badge.style.top=selected.style.top;
    badge.querySelector(".sig-tag").textContent=kind==="rally"?"来这里":"别过去";
    card.innerHTML=`<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${icons[point]}</svg>
      <div><small>0${point+1} &nbsp;/&nbsp; 03 &nbsp; · &nbsp; ${action()}信号</small><strong>${title()}</strong></div>`;
    if(direction && !still.matches){
      card.getAnimations().forEach(a=>a.cancel());
      card.animate?.([{opacity:.14,transform:"translateX("+direction*18+"px)"},{opacity:1,transform:"translateX(0)"}],
        {duration:290,easing:"cubic-bezier(.16,.7,.3,1)"});
    }
    feedback();
  }
  function move(index,direction=0){
    clearTimeout(timer);
    const next=(index+pins.length)%pins.length;
    status="ready";
    const shift=next===point?0:direction||Math.sign(next-point);
    point=next;
    paint(shift);
    wave();
    checkpoint();
    description.textContent=offline?hint():title()+" · "+(kind==="rally"?"圆环向内收，提示集合。":"三角向外扩，提示避开。");
  }
  function send(){
    if(status==="sending")return;
    const fail=offline;
    status="sending";
    feedback();
    wave();
    timer=setTimeout(()=>{
      status=fail?"failed":"sent";
      offline=false;
      feedback();
      if(!fail)wave();
    },650);
  }
  root.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b||b.getAttribute("aria-disabled")==="true")return;
    if (b===sender) return send();
    if (b===disconnect){
      offline=!offline;status="ready";feedback();
    }else if (b===grayscale){
      mono=!mono;paint();wave();checkpoint();
    }else if(b.dataset.landmark!=null)move(+b.dataset.landmark);
    else if(b.dataset.shift)move(point+Number(b.dataset.shift),Number(b.dataset.shift));
    else if(b.dataset.sig){
      kind=b.dataset.sig;move(point);
    }
  },{signal});
  map.addEventListener("keydown",e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!["ArrowLeft","ArrowRight"].includes(e.key))return;
    e.preventDefault();
    const shift=e.key==="ArrowRight"?1:-1;
    move(point+shift,shift);
    if(e.target.hasAttribute("data-landmark"))pins[point].focus({preventScroll:true});
  },{signal});
  let press;
  map.addEventListener("pointerdown",e=>{
    if(e.button||!e.isPrimary||e.target.closest("button"))return;
    press={id:e.pointerId,x:e.clientX,y:e.clientY};
    map.setPointerCapture(e.pointerId);
  },{signal});
  map.addEventListener("pointerup",e=>{
    if(!press||press.id!==e.pointerId)return;
    const x=e.clientX-press.x,y=e.clientY-press.y;
    press=null;
    if(Math.abs(x)>Math.max(33,Math.abs(y)*1.5)) {
      const dir=x<0?1:-1;
      move(point+dir,dir);
    }
  },{signal});
  map.addEventListener("lostpointercapture",()=>{press=null;},{signal});
  root.hidden=false;
  let preload, entered;
  function load(){
    preload?.disconnect();
    if(img.hasAttribute("src"))return;
    const show=()=>map.classList.add("has-art");
    img.addEventListener("load",show,{once:true,signal});
    img.srcset=img.dataset.srcset;img.src=img.dataset.src;
    if(img.complete && img.naturalWidth)show();
  }
  if("IntersectionObserver" in window){
    preload=new IntersectionObserver(events=>{
      if(events.some(e=>e.isIntersecting))load();
    },{rootMargin:"540px 0px"});
    entered=new IntersectionObserver(events=>{
      if(events.some(e=>e.isIntersecting)){wave();entered.disconnect();}
    },{threshold:.35});
    preload.observe(map);entered.observe(map);
  } else load();
  if(location.hash==="#details")load();
  signal.addEventListener("abort",()=>{
    clearTimeout(timer);preload?.disconnect();entered?.disconnect();
  },{once:true});
  paint();
});
