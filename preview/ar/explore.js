import {asset,clip} from './viewer.js?v=c175405c8e';
import {icon,repeat,action as b,find,all,safe,message,bindDrag,xy} from './ui.js?v=c175405c8e';
const chapters=[
  {place:'林间小径',subject:'合影',event:'和向导合影',why:'和 Pato 一起，把树影拍进照片。',card:'舒适区',icon:'lens',phrase:'把出发的这一刻留在照片里。',invite:'试着转一转我，找好角度就按快门。也可以换成你眼前的风景。'},
  {place:'湖畔公园',subject:'涂鸦',event:'为公园添一笔',why:'画一画湖面上的倒影。',card:'成长领域',icon:'paint',phrase:'这片湖，多了一笔你的颜色。',invite:'在水面上画点什么吧。可以用手指画，也可以盖一朵花。'},
  {place:'桥下长廊',subject:'回信',event:'给陌生人回信',why:'读一封陌生人的信，回一句话。',card:'闪光点',icon:'mail',phrase:'你写下的鼓励，也值得送给自己。',invite:'信箱里有一封写给路人的信。你可以挑一句话，也可以自己写。'}
];
const colors=['#ffcf15','#ffffff','#ff5431','#53f7bd'];
const attitudes=['wave','camera','letter','found'],gestures=['招手','拍照','送信','庆祝'];
const examples=['一个人出门也需要勇气，辛苦了。','我有时也这样，坐一会儿就很好。','下次，带上画笔一起去吧。'];
const storage='gj.soul.cards.2';
const fallback='手机暂不支持相机，已保留校园实景。';
const walk=i=>asset('walk-'+i+'.jpg');
const placeHeading=(small,title)=>`<header class="section-title"><p>${small}</p><h2>${title}</h2></header>`;
const roundBack=(name='back',dark=false,which='back')=>b(which,icon(name),'round '+(dark?'dim':'frost'),which==='home'?'回到寻宝首页':'返回');
const uiHead=(extra='',dark=false,which='back')=>`<div class="gu-head">${roundBack(which==='home'?'home':'back',dark,which)}${extra}</div>`;
const big=(id,text,cls='')=>b(id,text,'gu-primary '+cls);
const petal=n=>repeat(n,j=>`<ellipse ry="10.1" rx="4.1" cy="-10" transform="rotate(${j*360/n})"/>`);
function plant(i){
  return `<svg viewBox="0 0 72 62" width="72" height="62" fill="none" stroke="currentColor" stroke-width=".86" aria-hidden="true">
    <g transform="translate(41 23) rotate(${i*27})">${petal([7,5,9][i])}<circle r="4.6" fill="#ffeaba"/><circle r="2"/></g>
    <path d="M42 27q-2 16-13 30m6-12C24 43 21 37 21 30q13 2 14 15Zm-2 6c13 0 19-6 22-12q-17-2-22 12Z"/>
    <path d="M29 56Q13 51 11 36q12 8 18 20Zm2 2q24-13 30-6-19 7-30 6Z"/></svg>`;
}
function ticket(i,earned,large=false){
  const pic=asset((earned?'ticket-':'pass-')+i+'.webp');
  return `<span class="ticket ${earned?'lit':'blind'} ${large?'large':''}"><img src="${pic}" alt="" draggable="false"></span>`;
}
function smallMark(){
  return `<img class="gu-logo" alt="" src="${asset('pato-wordmark.webp')}">`;
}
function compose(ctx,img,w,h,cover=true){
  const iw=img.videoWidth||img.naturalWidth||img.width,ih=img.videoHeight||img.naturalHeight||img.height;
  const factor=(cover?Math.max:Math.min)(w/iw,h/ih);
  ctx.drawImage(img,(w-iw*factor)/2,(h-ih*factor)/2,iw*factor,ih*factor);
}
export class Guide {
  constructor(ctx){Object.assign(this,ctx);this.flags=Number(safe(()=>localStorage.getItem(storage)))&7;
    this.index=this.flags===7?0:this.next(2);this.saved=new Map();this.stream=null;this.pending=0;this.ink=[];this.pose=Math.max(0,attitudes.indexOf(ctx.initial));
    this.reply='';this.panel=null;this.zoom=1;this.liveUrl='';this.moving=false;
    this.campusPose='camera';
  }
  get page(){return this.app.dataset.page}
  get chapter(){return chapters[this.index]}
  got(i){return !!(this.flags&1<<i)}
  get count(){return chapters.filter((c,i)=>this.got(i)).length}
  next(j){for(let k=1;k<=3;k++)if(!this.got((j+k)%3))return (j+k)%3;return (j+1)%3}
  start(key){
    if(key==='ar'||key?.startsWith('ar-')){this.openAR(key.slice(3));return}
    if(key==='pato'||attitudes.includes(key)){this.pose=Math.max(0,attitudes.indexOf(key));this.studio()}
    else if(['photo','draw','mail'].includes(key)){
      this.index=['photo','draw','mail'].indexOf(key);this.route();
    }else this.home();
  }
  scene(where,html,after){
    this.stopCamera();this.moving=false;
    this.render(where,html,after);
  }
  model(selector,pose='wave',options={}){
    return this.room.put(find(selector),'pato2',{pose,angle:-.17,...options});
  }
  home(){
    this.index%=3;this.zoom=1;this.reply='';this.travel=0;
    this.scene('guide-home',`<header class="guide-mast"><img class="skypath" src="${asset('route-sun.webp')}" alt="">
      <h1 aria-label="AR-SOUL TREASURE">${smallMark()}</h1>
      ${b('studio','<span class="hero-pato"></span><span class="spin-me">'+icon('turn')+' Pato</span>','hero-guide','查看向导 Pato 的 3D 模型')}
      </header>
      <div class="zone-tabs" role="group" aria-label="选择区域">
        ${repeat(3,i=>b('zone-'+i,icon(chapters[i].icon)+chapters[i].subject,'',chapters[i].place+'，'+chapters[i].subject))}
      </div>
      <div class="destinations">
        <div class="carousel"></div>${b('flip-0',icon('back'),'flipper left','上一个地点')}${b('flip-1',icon('next'),'flipper right','下一个地点')}<div class="pegs" aria-hidden="true"><i></i><i></i><i></i></div>
      </div>
      <section class="collection">
        <div class="progress-title"><h2>寻宝手记</h2><span>已收集 <b>${this.count}</b> / 3</span></div>
        <div class="ticket-line">${repeat(3,i=>b('card-'+i,ticket(i,this.got(i))+'<span class="tk-name">'+chapters[i].card+'</span>','pocket',chapters[i].card+(this.got(i)?'，查看卡片':'，查看任务')))}</div>
      </section>
      <div class="gu-foot">
        ${b('map',icon('map'),'map-button frost','查看探索地图')}
        ${b('reality',icon('focus')+'<span>AR 合影</span>','to-live','和 Pato 实景合影')}
        ${b(this.count===3?'treasure':'go',`<span class="gu-knob">${icon('chest')}</span><span class="explore-label">${this.count===3?'合成纪念品':this.count?'继续探索':'开始探索'}</span>${icon('forward')}`,'go-trip')}
      </div>`,signal=>{
      this.model('.hero-pato');this.showPlaces();
      let sx=0,dx=0;
      const stack=find('.destinations');
      bindDrag(stack,e=>{if(e.target.closest(".flipper"))return false;sx=e.clientX;dx=0;stack.classList.add('active')},e=>{
        dx=e.clientX-sx;stack.style.setProperty('--dx',clip(dx,-85,85)+'px');
      },(e,cancel)=>{
        stack.classList.remove('active');stack.style.removeProperty('--dx');
        if(!cancel&&Math.abs(dx)>32){this.suppress=performance.now()+160;this.pick(this.index+(dx>0?2:1))}
        else if(!cancel&&Math.abs(dx)<12&&e.target===stack){
          const [,y]=xy(e,stack);
          if(y>1-19/stack.offsetHeight)return;
          this.suppress=performance.now()+100;
          this.route();
        }
      },{signal});
      const knob=find('.go-trip');
      let start=0,progress=0;
      bindDrag(knob,e=>{start=e.clientX;progress=0},e=>{
        progress=clip((e.clientX-start)/knob.getBoundingClientRect().width,0,.79);
        knob.style.setProperty('--slide',progress*100+'%');
      },(e,abort)=>{
        knob.style.removeProperty('--slide');
        if(!abort&&progress>.48){this.suppress=performance.now()+150;this.count===3?this.treasure():this.route()}
        else if(progress>.08||abort)this.suppress=performance.now()+150;
      },{signal});
    });
  }
  showPlaces(){
    const current=this.index;
    all('.zone-tabs button').forEach((node,i)=>node.setAttribute('aria-pressed',String(i===current)));
    all('.pegs i').forEach((p,i)=>p.classList.toggle('selected',i===current));
    let wrap=find('.carousel');
    if(!wrap.children.length){
      wrap.innerHTML=repeat(3,i=>b('select-'+i,`<img alt="" src="${walk(i)}" draggable="false">
        <span class="place-type">${icon(this.got(i)?'yes':'pin')}${this.got(i)?'已收集':'0'+(i+1)+' / 03'}</span>
        <span class="finder" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span class="place-copy">
          <strong>${chapters[i].place}</strong>
          <span class="standfirst">${chapters[i].why}</span>
          <span class="to-place">${icon('next')}</span>
        </span>`,'destination',chapters[i].place));
    }
    [...wrap.children].forEach((node,i)=>{node.dataset.slot=(i-current+3)%3;node.inert=i!==current;node.setAttribute('aria-label',(i===current?'进入':'选择')+chapters[i].place)});
  }
  pick(i){this.index=(i+3)%3;this.showPlaces();this.room.sway=.89}
  studio(){
    this.selectScene(attitudes[this.pose]);
    this.scene('studio',uiHead('<span class="chip frost"><span id="pose-no">0'+(this.pose+1)+'</span> / 04</span>')+
      `<header class="host-name"><h2>Pato</h2><span>寻宝向导</span></header>
        <div class="island">
          <svg viewBox="0 0 332 66" class="orbit" fill="none" aria-hidden="true">
            <ellipse cx="166" cy="33" rx="148" ry="26" stroke="currentColor" stroke-width=".84"/>
            <ellipse cx="166" cy="33" rx="128" ry="21" stroke="currentColor" stroke-width=".67" stroke-dasharray="1 6"/>
            <path d="m157 54 8 5-8 4M175 2l-8 5 8 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
          <div class="turntable"></div>
        </div>
        <p class="note"><span class="rotate-only">${icon('turn')} 左右拖动，看看另一面</span><span class="fallback-only">点选动作，看看 Pato 的不同表情</span></p>
        <div class="gestures" role="group" aria-label="向导动作">${gestures.map((x,i)=>b('pose-'+i,'<img alt="" draggable="false" src="'+asset('pose-'+['Wave','CameraProp','Letter','Found'][i]+'.webp')+'"><span>'+x+'</span>','','',`aria-pressed="${i===this.pose}"`)).join('')}</div>
        ${big('home','回到寻宝手记')}`,()=>this.model('.turntable',attitudes[this.pose],{controls:true}));
  }
  map(){
    this.scene('map-page',uiHead()+placeHeading('AR-SOUL TREASURE','探索地图')+
      `<p class="note">选一处校园实景出发，无需开启定位。</p>
      <div class="map-stops">${chapters.map((item,i)=>b('visit-'+i,`<img alt="" src="${walk(i)}"><span><small>0${i+1}　${this.got(i)?'已收集':'待探索'}</small><strong>${item.place}</strong><span>${item.event}</span></span>${icon('next')}`,'map-stop frost')).join('')}</div>
      ${this.count===3?big('gallery','我的纪念品'):big('home','回到寻宝手记')}`);
  }
  route(arrived=false){
    this.travel=arrived?1:0;
    const c=this.chapter;
    this.scene('walk'+(arrived?' arrived':''),`<div class="walk-photo" style="background-image:url(${walk(this.index)})"></div>
      ${uiHead(`<div class="route-tag dim">${icon('pin')} <span><strong>${c.place}　/　0${this.index+1}</strong><small>${arrived?'已到达':'路线演示'}</small></span></div>`,true,'home')}
      ${b('advance',`<span class="orb">${icon(c.icon)}</span><span class="dim">${c.event}</span>`,'event-orb',c.event)}
      ${arrived?'':`<div class="route-arrows">${repeat(3,()=>icon('forwardUp'))}</div>`}
      <div class="talk dim"><div class="little-guide"></div>
        <div class="who"><b>向导 Pato</b><small>0${this.index+1} / 03</small></div>
        <p>${arrived?c.invite:c.why}</p>
        ${big('advance',(arrived?['打开取景框','开始画画','拆开来信'][this.index]:'前往'+c.place)+icon('next'))}
      </div>`,()=>this.model('.little-guide',this.index===2?'letter':'wave',{angle:.23}));
  }
  advance(){
    if(!this.travel){this.route(true);return}
    if(this.index===2)this.mail();
    else this.frame();
  }
  frame(pose='camera'){
    this.campusPose=attitudes.includes(pose)?pose:'camera';
    this.arPhoto=false;
    const draw=this.index===1;
    this.ink=[];this.pen=0;this.zoom=1;this.framePhoto=null;this.snapPending=false;
    this.scene('lens-view'+(draw?' doodle':''),`
      <div id="exposure">
        <img class="bg-photo" alt="" src="${walk(this.index)}" />
        <video id="real" playsinline muted autoplay hidden></video>
        <div class="take-pato"></div>
        ${draw?'':'<i class="focus-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></i>'}
        ${draw?'<canvas width="1170" height="2300" id="paint" tabindex="0" role="img" aria-label="在这里画画，也可以点下方的花朵图章"></canvas>':''}
      </div>
      ${uiHead(draw?'':b('device',icon('lens')+'<span>用我的相机</span>','dim chip'),true)}
      <div class="draw-label dim">${draw?'用手指画，或盖一朵花':'校园实景 · 拖动 Pato 转身'}</div>
      <div class="shutter-tools">
        ${draw?`<div class="palette dim">${colors.map((color,i)=>b('pen-'+i,'<i style="background:'+color+'"></i>','swatch',['黄色','白色','朱红色','薄荷绿'][i],`aria-pressed="${i===0}"`)).join('')}<i class="hairline"></i>${b('stamp',plant(0),'stamp','添加一朵花')}</div>`:''}
        <div class="shutter-row">
          ${draw?b('undo',icon('undo'),'round dim','撤销上一步'):b('zoom','1×','round dim','切换取景大小')}
          ${b('take',draw?icon('yes'):'','shutter',draw?'完成涂鸦':'拍照')}
          ${draw?b('clear','清空','chip dim'):b('reset',icon('loop'),'round dim','重置向导')}
        </div>
      </div>`,signal=>{
      this.loaded=this.model('.take-pato',draw?'wave':this.campusPose,{controls:!draw,angle:draw?.21:-.19});
      if(draw)this.enablePen(signal);
      if(!draw&&this.room.fallback)find('.draw-label').textContent='校园实景照片 · 点快门和向导合影';
    });
  }
  async camera(){
    if(this.stream||this.requesting){this.stopCamera();return}
    if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext)return message(fallback);
    const device=find('[data-action=device] span'),live=find('#real');
    if(!device||!live)return;
    const generation=++this.pending;this.requesting=true;
    device.textContent='取消开启';
    try{
      const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1440}},audio:false});
      if(generation!==this.pending||!live.isConnected){media.getTracks().forEach(t=>t.stop());return}
      this.stream=media;live.srcObject=media;
      media.getVideoTracks()[0].addEventListener('ended',()=>{if(this.stream===media)this.stopCamera()},{once:true});
      await live.play();
      if(generation!==this.pending||!live.isConnected)return;
      live.hidden=false;device.textContent='用校园照片';
      find('.draw-label').textContent='相机叠加 · 照片只留在本机';
    }catch(e){
      if(generation===this.pending){
        this.stopCamera();message(e.name==='NotAllowedError'?'未允许相机，仍可用校园照片合影。':fallback);
      }
    }finally{if(generation===this.pending)this.requesting=false}
  }
  stopCamera(){
    this.pending++;this.requesting=false;
    if(this.stream){const media=this.stream;this.stream=null;media.getTracks().forEach(t=>t.stop())}
    const live=find('#real');
    if(live){
      live.pause();live.srcObject=null;live.hidden=true;
      const b=find('[data-action=device] span');
      if(b){b.textContent='用我的相机';find('.draw-label').textContent=this.room.fallback?'校园实景照片':'校园实景 · 拖动 Pato 转身'}
    }
  }
  hide(){this.live?.hide();this.stopCamera()}
  blur(){if(this.live?.mode==='placed')this.live.hide();if(this.stream)this.stopCamera()}
  enablePen(signal){
    const pen=find('#paint');let stroke;
    const resize=()=>{
      const w=pen.clientWidth,h=pen.clientHeight;
      if(!w||!h||!pen.isConnected)return;
      if(pen.width===w*3&&pen.height===h*3)return;
      pen.width=w*3;pen.height=h*3;this.redraw();
    };
    const layout=new ResizeObserver(resize);layout.observe(pen);
    signal.addEventListener('abort',()=>layout.disconnect());resize();
    const add=e=>{
      if(!stroke)return;
      const [x,y]=xy(e,pen);const p=stroke[stroke.length-1];
      if(x<0||y<0||x>1||y>1||p&&Math.hypot(p[0]-x,p[1]-y)<.002||stroke.length>=1200)return;
      stroke.push([x,y]);this.redraw();
    };
    bindDrag(pen,e=>{
      stroke=[];this.ink.push({color:colors[this.pen],stroke,ratio:pen.width/pen.height});
      if(this.ink.length>45)this.ink.shift();
      add(e);
    },e=>{for(const point of e.getCoalescedEvents?.()||[])add(point);add(e)},()=>{stroke=null},{signal,block:true});
  }
  stamp(){
    const n=this.ink.length%4, [x,y]=[[.67,.39],[.38,.28],[.53,.56],[.18,.37]][n];
    this.ink.push({color:colors[this.pen],flower:[x,y]});if(this.ink.length>45)this.ink.shift();this.redraw();
  }
  redraw(){
    const c=find('#paint');if(!c)return;
    const ctx=c.getContext('2d'),w=c.width,h=c.height,short=Math.min(w,h);
    ctx.clearRect(0,0,w,h);ctx.lineWidth=short*.0082;ctx.lineCap='round';ctx.lineJoin='round';
    for(const {stroke,flower,ratio,color} of this.ink){
      ctx.strokeStyle=color;ctx.beginPath();
      if(flower){
        for(let i=0;i<=144;i++){
          const t=i*Math.PI/72,r=short*.069*(1+.41*Math.cos(t*6));
          ctx.lineTo(flower[0]*w+Math.sin(t)*r,flower[1]*h+Math.cos(t)*r);
        }
      }else if(stroke?.length){
        // Preserve the shape and its anchor if the device rotates mid-sketch.
        const a=ratio||w/h, k=Math.min(w/a,h);
        const x=stroke[0][0]*(w-a*k),y=stroke[0][1]*(h-k);
        for(const [u,v] of stroke)ctx.lineTo(x+u*a*k,y+v*k);
        if(stroke.length===1)ctx.lineTo(stroke[0][0]*w+.03,stroke[0][1]*h);
      }
      ctx.stroke();
    }
  }
  async shoot(){
    const draw=this.index===1;
    if(this.snapPending)return;
    if(draw&&!this.ink.length){message('先画一笔，或添一朵花。');return}
    const exposure=find('#exposure'),video=find('#real'),source=find('.bg-photo');
    if(!exposure)return;
    try{
      this.snapPending=true;
      await Promise.all([this.loaded,source.decode()]);
      if(!exposure.isConnected)return;
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      const a=exposure.getBoundingClientRect(),box=this.room.host.getBoundingClientRect(),width=a.width>a.height?1920:1080,fit=width/a.width;
      canvas.width=width;canvas.height=Math.round(a.height*fit);
      if(width>canvas.height)canvas.className='wide-card';
      ctx.imageSmoothingQuality='high';
      const usingLive=this.stream&&video.videoWidth&&!video.hidden;
      ctx.save();
      if(!usingLive&&'filter' in ctx)ctx.filter=getComputedStyle(source).filter;
      compose(ctx,usingLive?video:source,canvas.width,canvas.height);ctx.restore();
      this.room.render();
      ctx.save();ctx.translate((box.x-a.x)*fit,(box.y-a.y)*fit);
      if(this.room.fallback)compose(ctx,this.room.image,box.width*fit,box.height*fit,false);
      else ctx.drawImage(this.room.image,0,0,this.room.frameWidth,this.room.frameHeight,0,0,box.width*fit,box.height*fit);
      ctx.restore();
      if(draw){this.redraw();ctx.drawImage(find('#paint'),0,0,canvas.width,canvas.height);}
      this.stopCamera();
      this.framePhoto=canvas;
      this.review();
    }catch(e){message('画面暂未就绪，请稍后再试。')}
    finally{this.snapPending=false}
  }
  review(){
    if(this.index===0)this.earned();
    this.scene('review',uiHead('<b>打卡手记</b>')+
      `<figure class="postcard"><div class="polaroid"></div>
        <figcaption>${this.arPhoto?'和 Pato 的合影':this.chapter.place}<small>AR-SOUL &nbsp; / &nbsp; 0${this.index+1}</small></figcaption>
      </figure><div class="retakes">${b('again',this.index===0?'再拍一张':'重新画','frost')+b('save',icon('save')+'保存到本机','frost')}</div>
      ${big('earn','收下这张卡片'+icon('next'))}`,()=>{
        const card=find('.postcard'),photo=this.framePhoto;
        card.style.setProperty('--photo-ratio',photo.width/photo.height);
        card.classList.toggle('wide-shot',photo.width>photo.height);
        find('.polaroid').append(photo);
        this.localPhoto=null;
        if(this.arPhoto&&navigator.canShare&&navigator.share)photo.toBlob(blob=>{
          if(!blob||this.framePhoto!==photo||!card.isConnected)return;
          const file=new File([blob],'AR-SOUL-Pato.jpg',{type:'image/jpeg'});
          if(safe(()=>navigator.canShare({files:[file]}))){
            this.localPhoto=file;
            find('[data-action=save]').innerHTML=icon('save')+'保存或分享';
          }
        },'image/jpeg',.94);
      });
  }
  save(canvas=this.framePhoto){
    if(!canvas)return;
    if(this.arPhoto&&this.localPhoto&&canvas===this.framePhoto){
      navigator.share({files:[this.localPhoto]}).catch(err=>{
        if(err?.name==='AbortError')return;
        this.localPhoto=null;this.save(canvas);
      });
      return;
    }
    const name='AR-SOUL-'+(this.arPhoto?'Pato':this.chapter.place)+'.jpg';
    canvas.toBlob(blob=>{
      if(!blob){message('保存失败，请再试一次。');return}
      const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),45000);
    },'image/jpeg',.94);
  }
  mail(){
    this.scene('letter-page',`<div class="mail-route" aria-hidden="true"></div>
      ${uiHead('<span class="chip dim">桥下长廊　/　03</span>',true)}
      <section class="note-paper"><div class="mail-pato"></div>
        <div class="letter-head"><b>一封来信</b><span>给经过这里的你</span><svg class="postmark" viewBox="0 0 100 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="31" cy="32" r="27"/><circle cx="31" cy="32" r="22"/><path d="m18 24 13 10 13-10M18 24h26v17H18Z"/><path d="M50 20q9-6 23 0t24 0M54 27q8-6 19 0t25 0M54 34q9-6 19 0t25 0M52 41q9-6 21 0t25 0"/></g></svg></div>
        <p>今天一个人走到了桥下。原本想和画画的人打个招呼，最后还是坐在旁边看了一会儿。下次想再试试。</p>
        <label for="reply-text">写一句回信，或选一句</label>
        <textarea rows="2" maxlength="62" id="reply-text" placeholder="写下你想说的话…" spellcheck="false"></textarea>
        <div class="answers">${examples.map((x,i)=>b('answer-'+i,icon('yes')+'<span>'+x+'</span>')).join('')}</div>
        ${big('earn','封好回信'+icon('mail'))}
        <small>情景来信 · 回信仅保留在本次体验中</small>
      </section>`,signal=>{
        this.model('.mail-pato','letter',{angle:.13});
        const input=find('#reply-text');
        input.value=this.reply;this.updateReply();
        input.addEventListener('input',()=>{this.reply=input.value;this.updateReply()},{signal});
        // Keep focus until click. Cancelling a touch pointerdown suppresses
        // the click in WebKit, so only cancel the mouse focus change.
        find('[data-action=earn]').addEventListener('mousedown',e=>{
          if(document.activeElement===input&&e.button===0)e.preventDefault();
        },{signal});
        input.addEventListener('focus',()=>document.body.classList.add('writing'),{signal});
        input.addEventListener('blur',()=>document.body.classList.remove('writing'),{signal});
        signal.addEventListener('abort',()=>document.body.classList.remove('writing'));
      });
  }
  updateReply(){
    all('.answers button').forEach((a,j)=>a.setAttribute('aria-pressed',String(examples[j]===this.reply)));
    find('[data-action=earn]').disabled=!this.reply.trim();
  }
  earn(){
    if(this.index===2&&!this.reply.trim())return;
    if(this.index<2&&!this.framePhoto)return;
    this.saved.set(this.index,this.index<2?this.framePhoto:this.reply.trim());
    this.flags|=1<<this.index;
    safe(()=>localStorage.setItem(storage,this.flags));
    this.reward(true);
  }
  reward(fresh=false){
    const c=this.chapter,again=this.saved.get(this.index);
    const isMail=this.index===2;
    this.scene('reward',uiHead('',false,'home')+placeHeading('寻宝手记　/　0'+(this.index+1),(fresh?'收到了':'我的')+c.card+'卡片')+
      `<img class="reward-sky" src="${asset('joy.webp')}" alt=""><div class="card-gift">${ticket(this.index,true,true)}</div><div class="happy-pato"></div>
      <div class="gift-copy"><strong>${c.phrase}</strong><div class="memento-actions">
      ${again?b('recall',isMail?'看看我的回信':'查看我的照片','frost chip'):''}
      ${b('visit-'+this.index,'再去一次','frost chip')}</div><small>已收集　${this.count} / 3</small></div>
      ${big('advance-card',this.count===3?'合成纪念品':'选择下一个区域'+icon('next'))}`,()=>this.model('.happy-pato','found'));
  }
  recall(){
    const asset=this.saved.get(this.index);
    if(!asset)return;
    this.scene('recall',uiHead()+
      placeHeading('寻宝手记    /    0'+(this.index+1),this.chapter.place)+
      `<div class="recall-body"></div>${typeof asset==='string'?'':b('save',icon('save')+'保存到本机','chip frost')}${big('return-card','回到卡片')}`,()=>{
        const el=find('.recall-body');
        if(typeof asset==='string'){el.textContent=asset;el.classList.add('text')}
        else {this.framePhoto=asset;el.append(asset)}
      });
  }
  treasure(){
    this.scene('treasure',uiHead('',false,'home')+placeHeading('寻宝完成　/　03','集齐了三张卡片')+
      `<div class="card-fan">${repeat(3,i=>ticket(i,true,true))}</div>
      <div class="trio-pato"></div><p>舒适区 · 成长领域 · 闪光点</p>
      ${big('gallery',icon('chest')+'打开我的纪念品')}`,()=>this.model('.trio-pato','found'));
  }
  gallery(){
    this.scene('gallery',uiHead('',false,'home')+placeHeading('AR-SOUL　/　03','公园里的小画架')+
      `<div class="artwork"></div><p>树下的光、湖边的花，还有一封信。<br><span class="rotate-only">左右拖动，看看另一面。</span></p>
      <div class="album">${chapters.map((c,i)=>b('card-'+i,icon(c.icon)+c.subject,'chip frost')).join('')}</div>
      ${big('home','回到寻宝手记')}`,()=>this.room.put(find('.artwork'),'memento',{angle:-.22,controls:true}));
  }
  key(e,active){
    if(!active||this.page!=='guide-home')return;
    const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
    if(dir!==0){e.preventDefault();this.pick(this.index+dir)}
  }
  back(){
    if(this.page==='guide-home')return false;
    if(this.page==='live-pato'){this.home();return}
    if(this.page==='review'){this.action('again');return}
    if(this.page==='recall'){this.reward();return}
    if(this.page.startsWith('lens-view')||this.page==='letter-page'){this.route(true);return}
    this.home();
  }
  action(id,e){
    if(performance.now()<this.suppress&&e.detail)return;
    const [cmd,k]=id.split('-'),i=Number(k);
    switch(cmd){
      case 'home':this.home();break;
      case 'back':this.back();break;
      case 'studio':this.studio();break;
      case 'pose':this.pose=i;this.selectScene(attitudes[i]);find('#pose-no').textContent='0'+(i+1);this.room.changePose(attitudes[i]);all('.gestures button').forEach((node,n)=>node.setAttribute('aria-pressed',String(i===n)));break;
      case 'map':this.map();break;
      case 'go':this.route();break;
      case 'zone':this.pick(i);break;
      case 'flip':this.pick(this.index+(i?1:2));break;
      case 'select':if(i===this.index)this.route();else this.pick(i);break;
      case 'visit':this.index=i;this.route();break;
      case 'card':this.index=i;if(this.got(i))this.reward();else this.route();break;
      case 'advance':if(k==='card'){if(this.count===3)this.treasure();else{this.index=this.next(this.index);this.home()}}else this.advance();break;
      case 'answer':this.reply=examples[i];find('#reply-text').value=this.reply;this.updateReply();break;
      case 'take':this.shoot();break;
      case 'pen':this.pen=i;all('.swatch').forEach((x,n)=>x.setAttribute('aria-pressed',String(n===i)));break;
      case 'stamp':this.stamp();break;
      case 'undo':this.ink.pop();this.redraw();break;
      case 'clear':this.ink.length=0;this.redraw();break;
      case 'zoom':this.zoom=this.zoom===1?1.35:1;find('[data-action=zoom]').textContent=this.zoom===1?'1×':'1.35×';find('.take-pato').style.transform='scale('+this.zoom+')';break;
      case 'reset':this.zoom=1;this.room.reset(-.19);find('.take-pato').style.transform='';find('[data-action=zoom]').textContent='1×';break;
      case 'reality':this.openAR(attitudes[this.pose]);break;
      case 'again':if(this.arPhoto)this.openAR(this.arPhoto);else this.frame(this.campusPose);break;
      case 'save':this.save();break;
      case 'device':this.camera();break;
      case 'earn':this.earn();break;
      case 'recall':this.recall();break;
      case 'return':this.reward();break;
      case 'treasure':this.treasure();break;
      case 'gallery':this.gallery();break;
    }
  }
}
