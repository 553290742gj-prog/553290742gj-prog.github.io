export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const shapes={
  focus:'<path d="M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1v-4M6.5 9 12 6l5.5 3v6L12 18l-5.5-3ZM7 9l5 3 5-3m-5 3v5.5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  flipCamera:'<path d="M3 10V7h4l1.5-3h7L17 7h4v3m0 5v4H3v-4m4-2c0-4 5-6 8-3l1 1m-3 0h3V8m1 5c0 4-5 6-8 3l-1-1m3 0H8v3"/>',
  wave:'<path d="M5 14 3.6 9.5a1.4 1.4 0 1 1 2.7-.8L7.5 12 6 5.4c-.4-2 2.5-2.6 3-.8l1.6 5.9-.5-7a1.45 1.45 0 1 1 2.9 0l.6 6.4.6-5a1.5 1.5 0 0 1 3 .5l-.8 8.6 2.4-2.6c1.5-1.7 3.6.4 2.3 2.1L16 20c-4 4-9.5.8-11-6ZM2 16q.5 3.1 3 5m14-18q2 1 2.5 4"/>',
  back:'<path d="m15 5-7 7 7 7"/>',
  home:'<path d="M3 10.3 12 3l9 7.3V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  next:'<path d="m9 5 7 7-7 7"/>',
  swap:'<path d="m4 8 4-4 4 4M8 4v16m4-4 4 4 4-4M16 4v16"/>',
  forward:'<path d="m5 6 6 6-6 6m9-12 6 6-6 6"/>',
  forwardUp:'<path d="m3 16 9-8 9 8"/>',
  adjust:'<path d="M3 7h9m6 0h3M3 17h3m6 0h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>',
  loop:'<path d="M20 12a8 8 0 1 1-3-6.3L20 9m0-6v6h-6"/>',
  turn:'<path d="M4 10c-1.1.6-2 1.6-2 2.8 0 2.7 4.5 4.7 10 4.7s10-2 10-4.7c0-1.2-.9-2.2-2-2.8m-6.5 4.6-3 3 3 3"/><path d="m12 3 4 2v6l-4 2-4-2V5l4-2Z"/>',
  stop:'<path stroke-width="3" d="M8 6v12m8-12v12"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  mail:'<rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m3 7.5 9 6 9-6"/>',
  pin:'<path d="M12 22s8-7.7 8-13a8 8 0 1 0-16 0c0 5.3 8 13 8 13Z"/><circle cx="12" cy="9.5" r="2.75"/>',
  lens:'<path d="M3 7a1 1 0 0 1 1-1h3l2-3h6l2 3h3a1 1 0 0 1 1 1v12H3Z"/><circle cx="12" cy="12" r="4"/><path d="M17.5 8h.5"/>',
  paint:'<path d="m8 14 9-11a2.6 2.6 0 0 1 4 3L11 17M8 14c-4 0-2.4 4.9-5.4 6.4 6 1.3 8.5-.4 8.5-3.4L8 14Z"/>',
  yes:'<path d="m4 12.2 5.3 5.2L20 6.8"/>',
  undo:'<path d="m8 5-5 5 5 5m-4-5h11a5 5 0 0 1 0 10h-3"/>',
  save:'<path d="M12 3v13m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  chest:'<path d="M3 10c0-4 1-6 5-6h8c3 0 5 1 5 5v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9Zm0 1h7m4 0h7m-15 0V8c0-2 .5-3 2-4m10 7V8c0-2-.5-3-2-4M6 16h1m10 0h1"/><rect x="10" y="9" width="4" height="5" rx="1"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  sparkle:'<path d="M11 3c1.5 6.3 2.5 7.2 8 9-5.5 1.8-6.5 2.7-8 9-1.5-6.3-2.5-7.2-8-9 5.5-1.8 6.5-2.7 8-9Zm8-1v5m-2.5-2.5h5"/>',
  play:'<path fill="currentColor" d="M7 5v14l11-7z"/>',
  fullscreen:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>'
};
export const icon=(name,cls='')=>`<svg class="icon ${cls}" width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${shapes[name]||''}</svg>`;
export const action=(id,content,cls='',label='',extra='')=>`<button type="button" data-action="${id}" class="${cls}" ${label?'aria-label="'+label+'"':''} ${extra}>${content}</button>`;
export function safe(fn,fallback=null){try{return fn()}catch{return fallback}}
export const find=(s,parent=document)=>parent.querySelector(s);
export const all=(s,parent=document)=>[...parent.querySelectorAll(s)];
let toast;
export function message(s,delay=2300){
  const tip=find('#toast');tip.textContent=s;tip.classList.toggle('show',!!s);
  clearTimeout(toast);toast=setTimeout(()=>tip.classList.remove('show'),delay);
}
export function bindDrag(el,begin,move,release,options={}){
  let id=null;const opt={signal:options.signal};
  el.addEventListener('pointerdown',e=>{
    if(id!=null||e.button!==0)return;
    if(begin(e)===false)return;
    id=e.pointerId;el.setPointerCapture(id);
    if(options.block)e.preventDefault();
  },opt);
  el.addEventListener('pointermove',e=>{if(id===e.pointerId)move(e)},opt);
  for(const k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,e=>{
    if(id!==e.pointerId)return;
    id=null;release(e,k!=='pointerup');
  },opt);
}
export function xy(e,node){
  const rect=node.getBoundingClientRect();
  return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
}
