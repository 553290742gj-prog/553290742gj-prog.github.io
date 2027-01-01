'use strict';
const GJ=(()=>{
  const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const abort=new AbortController();
  const notify=(box,t)=>{if(box.textContent!==t)box.textContent=t};
  window.portfolio={
    mount:fn=>fn(abort.signal),
    progress(key){
       const k="gj.preview.game.1."+key;let saved;
       try{saved=JSON.parse(sessionStorage.getItem(k))}catch{}
       return {saved,save:v=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch{}}};
    }
  };
  // The existing study and the new game page share the original interaction modules.
  const nav=q('.spine nav'),links=all('.spine nav a'),sections=links.map(a=>q(a.hash));
  let pending=false;
  function section(){
    pending=false;
    const line=q('.bar').getBoundingClientRect().bottom+Math.min(145,innerHeight*.22);
    let num=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=line)num=i});
    if(Math.ceil(innerHeight+scrollY)>=document.documentElement.scrollHeight-2)num=sections.length-1;
    const a=links[num];if(a.hasAttribute('aria-current'))return;
    links.forEach(x=>x.removeAttribute('aria-current'));a.setAttribute('aria-current','location');
    const x=a.getBoundingClientRect(),r=nav.getBoundingClientRect();
    if(x.left<r.left||x.right>r.right)nav.scrollLeft+=x.left+x.width/2-r.left-r.width/2;
  }
  const request=()=>{if(!pending){pending=true;requestAnimationFrame(section)}};
  addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
  addEventListener('hashchange',request);
  addEventListener('pageshow',request);
  const meter=q('#artboard #meter');
  all('[data-layout]').forEach(btn=>btn.onclick=()=>{
    all('[data-layout]').forEach(x=>x.setAttribute('aria-pressed',x===btn));
    meter.setAttribute('transform',btn.dataset.layout==='a'?'translate(346 137)':'translate(505 46)');
  });
  const dialog=q('#ink-modal'),inLink=q('#try-ink');
  function nativeClose(){
    if(!dialog.open)return;
    dialog.close();
    dialog.querySelector('iframe')?.remove();
    inLink.focus({preventScroll:true});
  }
  function dismiss(){
    const rewind=dialog.open&&history.state?.ink&&location.hash==='#ink-trial';
    nativeClose();
    if(rewind)history.back();
  }
  function esc(e){if(e.key==='Escape'){e.preventDefault();dismiss()}}
  function showInk(){
    if(dialog.open)return;
    // Mount with the final address so WebKit has no about:blank frame to go back to.
    const f=document.createElement('iframe');
    f.title='墨量提示双任务对照';
    f.addEventListener('load',()=>{
      const doc=f.contentDocument;
      if(!doc||!dialog.open)return;
      const back=doc.querySelector('.home');if(back)back.hidden=true;
      doc.addEventListener('keydown',esc);
    });
    f.src=inLink.href;
    dialog.append(f);
    dialog.showModal();
    q('#close-ink').focus({preventScroll:true});
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
  q('#close-ink').onclick=dismiss;
  inLink.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button||!dialog.showModal)return;
    e.preventDefault();history.pushState({ink:true},'',location.pathname+location.search+'#ink-trial');showInk();
  };
  addEventListener('popstate',()=>{if(location.hash==='#ink-trial'&&history.state?.ink)showInk();else nativeClose()});
  if(location.hash==='#ink-trial'){
    history.replaceState(null,'',location.pathname+location.search+'#ink');
    history.pushState({ink:true},'',location.pathname+location.search+'#ink-trial');
    showInk();
  }
  // Scripted branches show the actual order rules. No microphone and no API calls.
  const rows=[
    ['“热的，不，冰的。”','热咖啡　→　冰咖啡 · 待确认','前面已经选了咖啡。这一句里，玩家只改了温度，我保留了饮品。','确认冰咖啡',3,'改回热的',4],
    ['“我想等一下。”','热咖啡 · 已暂停','留住说到一半的内容。等玩家主动回来，再从上次停下的地方接着问。','我准备好了',5,'换成打字',6],
    ['“改成冰的。”','热咖啡 · 连接中断','假设店员没有收到回复。先保留原单和这句修改，玩家可以重试，也能继续用本机菜单。','用本机继续',6,'重试理解',7],
    ['“对，冰咖啡。”','冰咖啡 · 已确认','玩家明确确认后，店员才开始制作。这次点单只改了温度。','再试一次',0,'试试断线',2],
    ['“还是热的吧。”','热咖啡 · 待确认','撤回了刚才的温度修改，不必重新选饮品。','确认热咖啡',8,'改成冰的',0],
    ['“我准备好了。”','热咖啡 · 待确认','停顿不会替玩家提交订单，麦克风也不会自行打开。','确认热咖啡',8,'改成冰的',0],
    ['选择温度','咖啡 · 本机菜单','这里直接选择冷热，不需要重说。选完还能核对一次。','冰饮',7,'热饮',4],
    ['“改成冰的。”','冰咖啡 · 待确认','这次改动已经写到便签上。上一条请求即使迟到，也不会把这张单改回去。','确认冰咖啡',3,'改回热的',4],
    ['“对，热咖啡。”','热咖啡 · 已确认','便签交给店员。本次操作只在这张网页里演示。','再试一次',0,'试试暂停',1]
  ];
  const screens=[['voice','核对便签'],['hold','等玩家准备好'],['fallback','连接中断后保留订单']];
  const opts=all('[data-scene]');let selected=0;
  function renderOrder(i,focus=false){
    if(i<=2){
     selected=i;const [name,desc]=screens[i];q('#npcshot').src='games/work/'+name+'.webp';q('#npcshot').alt='Unity 调试画面，'+desc;
     q('#npc-cap').textContent='Unity 调试画面 · '+desc;
    }
    opts.forEach((b,k)=>b.setAttribute('aria-pressed',k===selected));
    const a=rows[i];['.speech','.lineitem','.explain'].forEach((sel,k)=>q('#orderstate '+sel).textContent=a[k]);
    q('#actions').replaceChildren(...[3,5].map(j=>{
      const b=document.createElement('button');b.type='button';b.textContent=a[j];
      b.onclick=e=>renderOrder(a[j+1],e.detail===0);
      return b;
    }));
    if(focus)q('#actions button').focus({preventScroll:true});
  }
  opts.forEach((o,i)=>o.onclick=()=>renderOrder(i));renderOrder(0);
  const movie=q('#movie'),shot=q('#shot'),play=q('#watch'),caption=q('#shotcap'),cut=all('[data-from]'),views=all('[data-view]');
  function chapter(){
    const slot=cut.filter(x=>+x.dataset.from<=movie.currentTime).pop();
    for(const c of cut){if(c===slot&&!movie.hidden)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')}
  }
  function watch(t){
    shot.hidden=play.hidden=true;movie.hidden=false;
    views.forEach(b=>b.setAttribute('aria-pressed','false'));
    movie.currentTime=t;caption.textContent='35 秒 · UE5 无声实机';
    movie.play().catch(e=>{if(e.name!=='AbortError'&&!movie.hidden)caption.textContent='可直接使用画面中的播放键。'});chapter();
    if(innerWidth<=900&&movie.getBoundingClientRect().top<q('.bar').offsetHeight)movie.scrollIntoView({block:'center'});
  }
  play.onclick=()=>{watch(0);movie.focus({preventScroll:true})};
  cut.forEach(c=>c.onclick=()=>watch(+c.dataset.from));movie.ontimeupdate=chapter;
  movie.addEventListener('error',()=>{
    const a=document.createElement('a');a.textContent='打开 35 秒原片';a.href='games/work/window-35.mp4';
    caption.replaceChildren(a);
  });
  views.forEach(b=>b.onclick=()=>{
     views.forEach(x=>x.setAttribute('aria-pressed',x===b));
     const raw=b.dataset.view==='raw';movie.pause();movie.hidden=true;chapter();
     shot.src='games/work/'+(raw?'serve':'xiaobao')+'.webp';shot.hidden=play.hidden=false;
     shot.alt='吧台后的店长小包和雪人松饼，'+(raw?'实机原图':'精修展示图');
     caption.textContent=raw?'UE5 游戏内摄影':'小包 · AI 辅助精修';
  });
  if(window.IntersectionObserver)new IntersectionObserver(([e])=>{if(!e.isIntersecting&&!movie.paused&&!document.fullscreenElement&&!movie.webkitDisplayingFullscreen)movie.pause()}).observe(q('.winmedia'));
  let ctl=null;
  function startRace(restore){
   if(!window.portfolio.pressureGame)return;
   const progress=window.portfolio.progress("course"),old=restore?progress.saved:null;
   const frame=q('#ws-frame'),feedback=q('#race-note');
   const help=s=>notify(feedback,s);
   const cue=q('#race-cue');
   const tips=['先用 299 走一段，到横杆前调到 300 再试。','先碰到路障，再用 300 或更高的力度推开它。','看小船怎么转弯，从浮标的缺口穿过去。'];
   const say=['苹果会在横杆前停下。把力度调到 300，再走一段。','车头要先抵住路障。达到 300 后继续推，挡板完全打开才能通过。','小船要穿过浮标间的缺口。力度越大，航行速度越快。'];
   if(ctl){ctl.dispose();ctl=null}
   const onupdate=(s,v)=>{
     const beside=['横杆','路障','浮标'][s.index];
     const paused=!v.moving&&frame.querySelector('.quest-pad.is-paused');
     const initial=s.index===0&&!s.points[0]&&s.level===299;
     const text=v.done?'到达终点。换条赛道，或重来一次。':
       paused?'已暂停。点「继续」再推进。':
       !s.level?'力度为 0，先调高一点再走。':
       v.waiting?beside+'前还差 '+(300-s.level)+'。调到 300 再推进。':
       v.last?'障碍都过了，轻轻推到终点。':
       initial?tips[0]:s.index===0?'轻压就能走，越栏需要至少 300。':tips[s.index];
     if(cue.textContent!==text){
        cue.replaceChildren(...text.split(/(299|300)/).map(t=>{
           if(!/^(299|300)$/.test(t))return t;
           const b=document.createElement('b');b.textContent=t;return b;
        }));
     }
     if(v.done)help(s.points.every(n=>n>=1)?'三关完成，可以回到任意一关重试。':'这关已到终点，试试另两关。');
     else if(paused)help('已暂停，进度保留在 '+v.percent+'%。');
     else if(!s.level)help('力度为 0，调高力度就能继续。');
     else if(v.waiting)help(say[s.index]);
     else if(v.moving)help(['苹果向前滚动。','观察车头和挡板之间的距离。','小船沿着浮标间的路线前进。'][s.index]);
     else if(v.which>=0)help(['继续推进，让苹果越过横杆。','继续顶住路障，推开后车才能走。','继续推进，小船会转向缺口。'][s.index]);
     else if(s.points[s.index]>0)help('已走 '+v.percent+'%。按住连续前进，也可以再走一段。');
     else help('网页模拟力度 · '+['越过横杆','推开路障','穿过浮标'][s.index]+'。下方可对照早期实机。');
   };
   ctl=window.portfolio.pressureGame({frame,old,from:null,save:()=>{if(ctl)progress.save(ctl.read())},label:()=>'',announce:help,notify:onupdate});
   q('#restart').hidden=false;progress.save(ctl.read());
  }
  q('#restart').onclick=()=>{
    startRace(false);
    if(q('.race').getBoundingClientRect().top<0)q('.race').scrollIntoView({block:'center'});
  };
  document.addEventListener('DOMContentLoaded',()=>{
    startRace(true);const target=sections.find(s=>'#'+s.id===location.hash);
    if(target)target.scrollIntoView({block:'start'});
    request();
  });
  addEventListener('pagehide',()=>{movie.pause();ctl?.pause()});
  return {get race(){return ctl?.read()}};
})();
