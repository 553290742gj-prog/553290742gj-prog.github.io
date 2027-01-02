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
  // A direct trial link needs a real, laid-out chapter underneath the dialog.
  const chapterInk=q('#ink');
  function startLinkedInk(){
    if(location.hash!=='#ink-trial'||!dialog.showModal)return;
    const here=location.pathname+location.search;
    if(!history.state?.ink){
      history.replaceState({fromTrial:true},'',here+'#ink');
      chapterInk.scrollIntoView({block:'start',behavior:'instant'});
      history.pushState({ink:true},'',here+'#ink-trial');
    }
    showInk();
  }
  addEventListener('popstate',()=>{
    if(location.hash==='#ink-trial'&&history.state?.ink){showInk();return}
    nativeClose();
    if(location.hash==='#ink'&&history.state?.fromTrial){
      // WebKit may restore the original document's zero offset after popstate.
      requestAnimationFrame(()=>{
        if(!dialog.open&&location.hash==='#ink')chapterInk.scrollIntoView({block:'start',behavior:'instant'});
      });
    }
  });
  // Scripted branches show the actual order rules. No microphone and no API calls.
  const rows=[
    ['“热的，不，冰的。”','热咖啡　→　冰咖啡 · 待确认','咖啡还在便签上。看一下温度，没问题再确认。','确认冰咖啡',3,'改回热的',4],
    ['“我想等一下。”','热咖啡 · 已暂停','这杯热咖啡先记着。想好了再继续，也可以直接选。','我准备好了',5,'直接选温度',6],
    ['“改成冰的。”','热咖啡 · 连接中断','刚才那句还没处理完，热咖啡也没下单。可以直接选温度，或把这句话再发一次。','用本机继续',6,'重试理解',7],
    ['“对，冰咖啡。”','冰咖啡 · 已确认','店员收到了这张便签，开始做冰咖啡。','再试一次',0,'试试断线',2],
    ['“还是热的吧。”','热咖啡 · 待确认','便签上是热咖啡。要换成冰的，下面就能改。','确认热咖啡',8,'改成冰的',0],
    ['“我准备好了。”','热咖啡 · 待确认','还是刚才那杯热咖啡。你可以接着改，也可以确认下单。','确认热咖啡',8,'改成冰的',0],
    ['选择温度','咖啡 · 本机菜单','直接选热的或冰的。选好后，还能再看一眼便签。','冰饮',7,'热饮',4],
    ['“改成冰的。”','冰咖啡 · 待确认','温度已经改成冰的。就算上一句的回复现在才到，便签也不会变回去。','确认冰咖啡',3,'改回热的',4],
    ['“对，热咖啡。”','热咖啡 · 已确认','店员收到了这张便签，开始做热咖啡。','再试一次',0,'试试暂停',1]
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
  const filmNote=q('#shotnote'),stillNote=filmNote.textContent;
  const annotations=[
    '在绿色收银机前按 E 接单。想先看看店里，也可以慢慢逛，这一单没有倒计时。',
    '按住鼠标左键倒奶，松手就停。记住雪人松饼的做法后，每杯拿铁倒多少奶，还是自己定。',
    '草莓帽子戴歪了，按 Z 扶正。换到巧克力笔，同一个键只撤回最后一笔。',
    '第一次洒在帽尖，第二次落在盘边。按 M 保存做法，连中间停了多久，小包也能记住。',
    '按 P 拍照，订单和小包的动作都会暂停。看中了这个角度，按 M 存下机位。',
    '第一次按 E 放下托盘，现在还能转盘子、调镜头。再按一次才结账，库存减一份。'
  ];
  function chapter(at=movie.currentTime){
    // A seek may snap to the closest video frame a few ms before the cue.
    const ts=at+0.016;
    const slot=cut.filter(x=>+x.dataset.from<=ts).pop();
    const note=movie.hidden||!slot?stillNote:annotations[cut.indexOf(slot)];
    if(note&&filmNote.textContent!==note)filmNote.textContent=note;
    for(const c of cut){if(c===slot&&!movie.hidden)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')}
  }
  let jump=null;
  function syncChapter(event){
    if(movie.hidden)return;
    if(jump){
      // WebKit can report the pre-seek clock until the next video tick.
      const t=jump.time,delta=movie.currentTime-t;
      if(performance.now()-jump.start<650){
        if(event.type==='pause'&&(delta<-.1||delta>1.1)&&!movie.seeking&&!jump.retried){
          jump.retried=true;movie.currentTime=t;
        }
        if(movie.seeking||delta<-.1||delta>1.1||event.type==='playing'||event.type==='seeking')return;
        if(!jump.retried&&delta<.015&&!movie.paused)return;
      }
      jump=null;
    }
    chapter();
  }
  function watch(t){
    jump={time:t,start:performance.now(),retried:false};
    shot.hidden=play.hidden=true;movie.hidden=false;
    views.forEach(b=>b.setAttribute('aria-pressed','false'));
    movie.currentTime=t;caption.textContent='35 秒 · UE5 无声实机';
    movie.play().catch(e=>{if(e.name!=='AbortError'&&!movie.hidden)caption.textContent='可直接使用画面中的播放键。'});chapter(t);
    if(innerWidth<=900&&movie.getBoundingClientRect().top<q('.bar').offsetHeight)movie.scrollIntoView({block:'center'});
  }
  play.onclick=()=>{watch(0);movie.focus({preventScroll:true})};
  cut.forEach(c=>c.onclick=()=>watch(+c.dataset.from));
  for(const event of ['seeking','seeked','timeupdate','pause','playing','ended']){
    movie.addEventListener(event,syncChapter);
  }
  for(const event of ['pointerdown','keydown','emptied'])movie.addEventListener(event,()=>{jump=null});
  movie.addEventListener('error',()=>{
    const a=document.createElement('a');a.textContent='打开 35 秒原片';a.href='games/work/window-35.mp4';
    caption.replaceChildren(a);
  });
  views.forEach(b=>b.onclick=()=>{
     views.forEach(x=>x.setAttribute('aria-pressed',x===b));
     const raw=b.dataset.view==='raw';jump=null;movie.pause();movie.hidden=true;chapter();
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
   const tips=['先点「走一段」，停下后把 299 调到 300。','先碰到路障，再用 300 或更高的力度推开它。','把力度调到 300，看小船从哪边绕过浮标。'];
   const say=['苹果停住了。点一下滑条下的「调到 300」，再走一段。','车头抵住了路障。把力度调到 300，按住推进，等挡板打开。','小船停在浮标前了。调到 300 再走一段，看船头往哪边转。'];
   if(ctl){ctl.dispose();ctl=null}
   const onupdate=(s,v)=>{
     const beside=['横杆','路障','浮标'][s.index];
     const paused=!v.moving&&frame.querySelector('.quest-pad.is-paused');
     const pushing=s.index===1&&v.which>=0&&s.gates[v.which]>0&&s.gates[v.which]<1;
     const initial=s.index===0&&!s.points[0]&&s.level===299;
     const text=v.done?'到达终点。换条赛道，或重来一次。':
       paused?'已暂停。点「继续」再推进。':
       !s.level?'力度为 0，先调高一点再走。':
       v.waiting?'停在'+beside+'前，还差 '+(300-s.level)+'。调到 300 再试。':
       pushing?'挡板还没完全打开，按住推进。':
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
     else if(pushing)help('挡板还没推开，车头还在原地。');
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
    startRace(true);
    const target=sections.find(s=>'#'+s.id===location.hash);
    if(target)target.scrollIntoView({block:'start'});
    else startLinkedInk();
    request();
  });
  addEventListener('pagehide',()=>{movie.pause();ctl?.pause()});
  return {get race(){return ctl?.read()}};
})();
