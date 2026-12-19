// An AR visit returns only a known scene and its sticker. Never persist camera frames.
const guides=['wave','camera','letter','found'];
const boards=['forest','city','sea'];
const stickers=['cafe','track','photo','medal','rhythm','bell'];
export function pocket(quest,embedded,exit,url){
  const allowed=quest?boards:guides;
  const stamp=quest?'medal':'photo';
  const root=new URL('../',url);
  const route=new URL('projects/'+(quest?'ar-pressure-quest':'ar-soul')+'.html',root);
  route.hash='playable';
  const token='gj-ar-return:'+route.pathname;
  const key=root.pathname.split('/').includes('preview')?'gj-preview-stamps-v1':'gj-stamps-v1';
  let scene='',earned=false,arrival=false;
  let inTab=false;
  if(!embedded){
    try{
      const from=new URL(document.referrer);
      inTab=from.origin===root.origin&&from.pathname===route.pathname&&history.length>1;
    }catch{}
    exit.addEventListener('click',e=>{
      if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(inTab&&canReturn())history.back();
      else location.replace(exit.href);
    });
  }
  function canReturn(){
    try{return sessionStorage.getItem(token)!==null}catch{return false}
  }
  function record(){
    if(embedded)return;
    // The optional deep link preserves the selected scene if storage is disabled.
    try{
      sessionStorage.setItem(token,JSON.stringify({scene,earned,arrival,at:Date.now()}));
      route.search='';
    }catch{if(scene)route.searchParams.set('look',scene)}
    exit.href=route.href;
  }
  function select(value){
    if(!allowed.includes(value)||scene===value)return;
    scene=value;
    if(embedded)parent.postMessage({source:'guojun-ar',key:'scene',scene},location.origin);
    else record();
  }
  function award(){
    if(embedded){
      parent.postMessage({source:'guojun-ar',key:'earned',stamp},location.origin);
      return;
    }
    if(earned)return;
    earned=true;
    try{
      const found=JSON.parse(localStorage.getItem(key)||'[]');
      const keep=stickers.filter(id=>Array.isArray(found)&&found.includes(id));
      if(!keep.includes(stamp)){
        localStorage.setItem(key,JSON.stringify([...keep,stamp]));
        arrival=true;
      }
    }catch{/* The one-tab handoff can still show a session sticker. */}
    record();
  }
  const start=(url.searchParams.get('start')||'').replace(/^ar-/,'');
  if(allowed.includes(start))select(start);
  else record();
  return {select,award};
}
