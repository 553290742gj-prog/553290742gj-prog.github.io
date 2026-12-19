import {Room,clip} from './viewer.js?v=bb77717bc6';
import {icon,find,message} from './ui.js?v=bb77717bc6';
import {Guide} from './explore.js?v=bb77717bc6';
import {Quest} from './quest.js?v=bb77717bc6';
const url=new URL(location.href);
const quest=url.searchParams.get('play')==='quest';
const embedded=window.parent!==window;
const host=document.getElementById('stage'),app=document.getElementById('app');
const exit=find('#exit'),name=quest?'AR PRESSURE QUEST':'AR-SOUL TREASURE';
const room=new Room();
document.body.className=(quest?'quest':'guide')+(embedded?' embed':'');
document.title=name+' · 郭骏';
app.setAttribute('aria-label',quest?'压力闯关':'AR-SOUL 寻宝');
if(quest){
  document.querySelector('meta[name=theme-color]').content='#fffcf6';
  exit.href='../projects/ar-pressure-quest.html#playable';
}
exit.innerHTML=icon('back')+'<span>返回作品</span>';
if(embedded)exit.remove();
function fit(){
  const root=document.documentElement;
  const full=innerWidth>=760&&innerHeight>=650&&!embedded;
  const safe=s=>parseFloat(getComputedStyle(root).getPropertyValue('--safe-'+s))||0;
  const pad=full?34:0;
  const compactExit=!full&&!embedded?37:0;
  document.body.style.setProperty('--return-h',compactExit+'px');
  const w=Math.max(220,innerWidth-safe('l')-safe('r')-pad*2);
  const h=Math.max(260,(window.visualViewport?.height||innerHeight)-safe('b')-safe('t')-pad*2-compactExit);
  const typing=app.dataset.page==='letter-page'&&document.body.classList.contains('writing')&&h/Math.min(w/390,1)<690;
  document.body.classList.toggle('short-keyboard',typing);
  // Preserve the original landscape board while using a dedicated portrait
  // composition for touch controls when the device is upright.
  const portrait=quest&&w/h<1.20;
  const wide=w/h>1.22;
  const width=quest&&!portrait?960:390;
  const minH=typing?383:quest&&!portrait?522:726;
  const maxH=quest&&!portrait?605:866;
  const cover=clip(h*width/w,minH,maxH);
  let scale=Math.min(w/width,h/cover,quest&&!portrait?1.92:full?1.38:2.1);
  if(!quest&&wide&&h<480&&!typing)scale=Math.max(scale,.67);
  host.style.width=width*scale+'px';host.style.height=cover*scale+'px';
  app.style.setProperty('--height',cover+'px');
  app.style.setProperty('--factor',scale);
  app.style.width=width+'px';app.style.height=cover+'px';
  app.style.transform='scale('+scale+')';
  document.body.classList.toggle('portrait',portrait);
  document.body.classList.toggle('framed',full||w-width*scale>32);
  document.body.classList.toggle('narrow',cover<770);
  document.body.classList.toggle('scrollable',h<cover*scale-2);
}
fit();addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);
for(const event of ['focusin','focusout']){
  app.addEventListener(event,e=>{if(e.target.id==='reply-text')requestAnimationFrame(fit)});
}
new ResizeObserver(()=>room.resize()).observe(host);
let cleanup=null;
const context={
  app,room,embedded,
  earned(){if(embedded)window.parent.postMessage({source:'guojun-ar',key:'earned',stamp:quest?'medal':'photo'},location.origin)},
  render(where,content,after){
    cleanup?.();room.detach();message('');
    app.dataset.page=where;
    if(document.body.classList.contains('short-keyboard'))fit();
    app.innerHTML='<div class="view '+where+'">'+content+'</div>';
    app.focus({preventScroll:true});
    const control=new AbortController();
    cleanup=()=>control.abort();after?.(control.signal);
  }
};
const game=quest?new Quest(context):new Guide(context);
app.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]');
  if(button&&!button.disabled)game.action(button.dataset.action,e);
});
app.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()});
addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(game.back?.()===false&&embedded)window.parent.postMessage({source:'guojun-ar',key:'close'},location.origin);
    return;
  }
  game.key?.(e,true);
});
addEventListener('keyup',e=>game.key?.(e,false));
addEventListener('blur',()=>game.blur?.());
addEventListener('pagehide',()=>{game.blur?.();game.hide?.();room.stop()});
addEventListener('pageshow',()=>{if(room.host.isConnected)room.animate()});
addEventListener('message',e=>{
  if(!embedded||e.origin!==location.origin||e.source!==window.parent||e.data?.source!=='guojun-site')return;
  if(e.data.key==='close'){game.hide?.();room.destroy()}
});
game.start(url.searchParams.get('start'));
if(embedded)window.parent.postMessage({source:'guojun-ar',key:'ready'},location.origin);
