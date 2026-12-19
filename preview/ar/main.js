import {Room,clip} from './viewer.js?v=c175405c8e';
import {icon,find,message} from './ui.js?v=c175405c8e';
import {pocket} from './pocket.js?v=c175405c8e';
const url=new URL(location.href);
const quest=url.searchParams.get('play')==='quest';
const embedded=window.parent!==window;
const host=document.getElementById('stage'),app=document.getElementById('app');
const exit=find('#exit'),name=quest?'AR PRESSURE QUEST':'AR-SOUL TREASURE';
const pass=pocket(quest,embedded,exit,url);
const room=new Room();
document.body.className=(quest?'quest':'guide')+(embedded?' embed':'');
document.title=name+' · 郭骏';
app.setAttribute('aria-label',quest?'压力闯关':'AR-SOUL 寻宝');
if(quest){
  document.querySelector('meta[name=theme-color]').content='#fffcf6';
}
exit.innerHTML=icon('back')+'<span>返回作品</span>';
if(embedded)exit.remove();
function fit(){
  const root=document.documentElement;
  // A previous, wider stage can inflate innerWidth while a phone rotates.
  const screenW=root.clientWidth,screenH=root.clientHeight;
  const full=screenW>=760&&screenH>=650&&!embedded;
  const safe=s=>parseFloat(getComputedStyle(root).getPropertyValue('--safe-'+s))||0;
  const pad=full?34:0;
  const compactExit=!full&&!embedded?37:0;
  document.body.style.setProperty('--return-h',compactExit+'px');
  const w=Math.max(220,screenW-safe('l')-safe('r')-pad*2);
  const writing=app.dataset.page==='letter-page'&&document.body.classList.contains('writing');
  const viewH=writing?Math.min(screenH,window.visualViewport?.height||screenH):screenH;
  const available=viewH-safe('b')-safe('t')-pad*2-compactExit;
  const spread=!quest&&w>=482&&w/Math.max(1,available)>1.24&&available<=585;
  const h=Math.max(spread&&writing?108:260,available);
  const typing=writing&&(spread?h<282:h/Math.min(w/390,1)<690);
  document.body.classList.toggle('spread',spread);
  document.body.style.setProperty('--input-top',(window.visualViewport?.offsetTop||0)+safe('t')+compactExit+Math.max(0,available)*.5+'px');
  document.body.classList.toggle('short-keyboard',typing);
  // Preserve the original landscape board while using a dedicated portrait
  // composition for touch controls when the device is upright.
  const portrait=quest&&w/h<1.20;
  const width=spread?(typing?658:clip(Math.round(336*w/h),706,882)):quest&&!portrait?960:390;
  const minH=spread?(typing?132:334):typing?383:quest&&!portrait?522:726;
  const maxH=spread?(typing?226:500):quest&&!portrait?605:866;
  const cover=clip(h*width/w,minH,maxH);
  let scale=Math.min(w/width,h/cover,quest&&!portrait?1.92:full?1.38:2.1);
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
window.visualViewport?.addEventListener('scroll',()=>{if(document.body.classList.contains('writing'))fit()});
for(const event of ['focusin','focusout']){
  app.addEventListener(event,e=>{if(e.target.id==='reply-text')requestAnimationFrame(fit)});
}
new ResizeObserver(fit).observe(document.documentElement);
new ResizeObserver(()=>room.resize()).observe(host);
let cleanup=null;
const context={
  app,room,embedded,initial:url.searchParams.get('scene'),selectScene:pass.select,earned:pass.award,
  async openAR(pose='',resume=false){
    if(quest)this.selectScene(this.item.file);
    else if(pose)this.selectScene(pose);
    const snapshot=app.firstElementChild;
    try{
      const {Reality}=await import('./reality.js?v=c175405c8e');
      if(app.firstElementChild!==snapshot||room.disposed)return;
      new Reality(game,quest,pose,resume).start();
    }catch{
      if(!app.firstElementChild){
        if(quest&&game.lineup?.length)game.preview();
        else game.frame(pose);
      }
      message('实景模式加载失败，普通模式仍可试玩。');
    }
  },
  render(where,content,after){
    cleanup?.();room.detach();message('');
    app.dataset.page=where;
    if(document.body.classList.contains('short-keyboard'))fit();
    app.innerHTML='<div class="view '+where+'">'+content+'</div>';
    if(document.getElementById('entry')){
      window.dispatchEvent(new Event('ar:mounted'));
      if(embedded)window.parent.postMessage({source:'guojun-ar',key:'ready'},location.origin);
    }
    app.focus({preventScroll:true});
    const control=new AbortController();
    cleanup=()=>control.abort();after?.(control.signal);
  }
};
const game=quest?new (await import('./quest.js?v=c175405c8e')).Quest(context):new (await import('./explore.js?v=c175405c8e')).Guide(context);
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
