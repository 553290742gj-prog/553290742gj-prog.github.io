import {clip} from './viewer.js?v=c175405c8e';
import {icon,message} from './ui.js?v=c175405c8e';
import {Lens,cover} from './lens.js?v=c175405c8e';
const poses=['wave','camera','letter','found'],labels=['招手','拍照','送信','庆祝'];
const call=(id,text,cls='',aria='')=>`<button type="button" data-live="${id}" class="${cls}" ${aria?'aria-label="'+aria+'"':''}>${text}</button>`;
const targetIcon=icon('focus');
function interfaceFor(board,title){
  return `<video class="live-feed" playsinline muted autoplay disablepictureinpicture aria-hidden="true"></video>
  <div class="live-fade"></div>
  <div class="live-touch" aria-hidden="true"></div>
  <div class="live-tools">
    ${call('exit',icon('back'),'live-icon','离开实景模式')}
    <span class="live-tag">${targetIcon}${board?'实景闯关':'实景合影'}</span>
    ${!board?call('flip',icon('flipCamera'),'live-icon','切换前后镜头'):''}
  </div>
  <section class="live-intro">
    <small>${board?'AR PRESSURE QUEST　/　'+title:'AR-SOUL TREASURE　/　PATO'}</small>
    <h2>${board?'把赛道放到桌上':'和 Pato 拍张合影'}</h2>
    <p class="live-explain" role="status">${board?'对准桌面，轻点放下赛道。照常按住推进，松手停下。':'对准桌面，轻点放下 Pato。可以转动它、换动作，也可以切到前置镜头。'}</p>
    <button class="live-link" type="button" data-live="copy" hidden>复制实景链接</button>
    <input class="live-url" aria-label="实景链接" type="url" readonly hidden>
    <div class="live-recovery" hidden>
      ${call('retry','重新加载模型','live-again')}
      <a target="_top" href="../projects/${board?'ar-pressure-quest':'ar-soul'}.html#video">看 12 秒演示 ↗</a>
    </div>
    <p class="live-privacy">${icon('lock')} 只使用相机，画面不上传</p>
    ${call('enable',icon('lens')+'<span>打开相机</span>','live-go')}
    ${call('normal',board?'直接试玩，不用相机':'用校园照片合影','live-plain')}
  </section>
  <div class="live-aim" aria-hidden="true"><i></i><i></i><i></i><i></i><b>＋</b></div>
  <div class="live-place">
    <p role="status"></p>
    <small>放好后，单指拖动，双指缩放和旋转</small>
    ${call('place',targetIcon+'<span>放在这里</span>','live-go')}
    ${call('normal',board?'回到普通关卡':'改用校园照片','live-plain')}
  </div>
  <div class="live-anchor">
    ${call('align',targetIcon+'<span>重新放置</span>','live-replace')}
    <span class="live-track" role="status"></span>
  </div>
  ${board?'':`<div class="live-photo">
    <div class="live-poses" role="group" aria-label="Pato 的动作">${poses.map((v,i)=>call(v,labels[i])).join('')}</div>
    <div class="live-shutter">${call('size','1×','live-icon','调整大小')+call('take','<i></i>','live-snap','拍下合影')+call('reset',icon('loop'),'live-icon','重置角度和大小')}</div>
  </div>`}`;
}
export class Reality{
  constructor(game,board,pose,resume){
    this.game=game;this.room=game.room;this.board=board;this.resume=resume;
    this.epoch=0;this.mode='welcome';this.pose=Math.max(0,poses.indexOf(pose));
    this.front=!board&&!!game.preferFront;this.pointers=new Map();
  }
  start(){
    const g=this.game;
    if(this.board){g.play(this.resume,this);return}
    g.pose=this.pose;g.selectScene(poses[this.pose]);
    g.index=0;g.arPhoto=false;
    g.scene('live-pato','<div class="live-model"></div>',async signal=>{
      this.mount(signal);
      await g.model('.live-model',poses[this.pose],{angle:-.12,update:()=>this.tick(),pause:()=>this.hide()});
      if(!signal.aborted)this.ready();
    });
  }
  mount(signal){
    this.signal=signal;
    const g=this.game;
    g.live=this;
    const root=this.root=g.app.firstElementChild;
    root.classList.add('reality');
    root.dataset.live='welcome';
    root.insertAdjacentHTML('beforeend',interfaceFor(this.board,this.board?g.item.name:''));
    this.video=root.querySelector('.live-feed');
    this.video.muted=true;this.video.defaultMuted=true;this.video.playsInline=true;
    this.enable=root.querySelector('[data-live=enable]');
    this.enable.disabled=true;
    this.recover=root.querySelector('.live-recovery');
    this.stageNote=this.enable.querySelector('span');
    this.enable.classList.add('is-preparing');
    const loading=this.board?'载入赛道':'载入 Pato';
    const progress=()=>{
      const ratio=Math.floor((this.room.fraction||0)*100);
      this.enable.style.setProperty('--loaded',ratio+'%');
      this.stageNote.textContent=ratio===100?'准备画面…':loading+(ratio?' · '+ratio+'%':'…');
    };
    progress();this.pulse=setInterval(progress,120);
    this.wait=setTimeout(()=>{
      this.desc.textContent='模型还在加载。也可以先试普通模式，或看下方演示。';
      this.recover.hidden=false;
    },6500);
    this.desc=root.querySelector('.live-explain');
    this.defaultDesc=this.desc.textContent;
    this.placeHint=root.querySelector('.live-place p');
    this.trackHint=root.querySelector('.live-track');
    this.copy=root.querySelector('.live-link');
    this.address=root.querySelector('.live-url');
    const touch=root.querySelector('.live-touch');
    const on=(node,k,fn)=>node.addEventListener(k,fn,{signal});
    on(root,'click',e=>{
      const b=e.target.closest('[data-live]');
      if(b?.tagName==='BUTTON'&&!b.disabled)this.command(b.dataset.live);
    });
    this.listen(touch,on);
    // Context loss can happen while the permission prompt is still open.
    // Revoke this request, including its late stream, before showing the fallback.
    on(this.room.canvas,'webglcontextlost',()=>{
      this.doneLoading();this.recover.hidden=false;
      this.recover.querySelector('button').textContent='重新加载';
      this.welcome('实时 3D 已中断，相机已关闭。可先用普通模式，或重新加载本页。',true);
      this.enable.hidden=true;
    });
    on(document,'visibilitychange',()=>{if(document.hidden)this.hide()});
    on(window,'pagehide',()=>this.hide());
    on(this.video,'resize',()=>{
      if(this.mode==='placed'&&this.video.videoWidth)this.align('取景变化了，请重新放置');
    });
    const orientation=()=>{
      if(this.mode==='placed'||this.mode==='aim'){this.align('已切换方向，请重新放置');return}
      if(this.lens&&!this.room.fallback){
        this.lens.reset();this.room.resize();this.room.render();
      }
    };
    on(window,'orientationchange',()=>requestAnimationFrame(()=>{if(!signal.aborted)orientation()}));
    const obs=new ResizeObserver(()=>{
      const wide=root.clientWidth>root.clientHeight*1.14;
      if(wide!==this.wide){this.wide=wide;orientation()}
    });
    this.wide=root.clientWidth>root.clientHeight*1.14;obs.observe(root);
    signal.addEventListener('abort',()=>{
      this.doneLoading();obs.disconnect();this.release();this.lens?.release();this.lens=null;
      if(g.live===this)g.live=null;
    },{once:true});
  }
  doneLoading(){
    clearInterval(this.pulse);clearTimeout(this.wait);
    this.root.querySelector('.arrival')?.remove();
    this.enable.classList.remove('is-preparing');
    this.stageNote.textContent='打开相机';
  }
  ready(){
    this.doneLoading();
    this.desc.textContent=this.defaultDesc;this.recover.hidden=true;
    if(this.room.fallback||!this.room.scene){
      const transfer=this.room.fault==='transfer';
      this.desc.textContent=transfer?(navigator.onLine?'模型没有载入。可以重试，或先体验普通模式。':'网络已断开。连接后重试，或先用已载入的画面。'):
        '这个浏览器暂时无法显示实时 3D。可用 Safari 或 Chrome 打开，也可以试普通模式。';
      this.enable.hidden=true;this.copy.hidden=transfer;
      this.recover.hidden=false;
      this.recover.querySelector('button').textContent=transfer?'重试加载模型':'重新加载';
      return;
    }
    this.lens=new Lens(this.room,this.video,this.board);
    this.room.render();this.enable.disabled=false;
    if(!this.board)this.choose(this.pose);
    if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
      this.desc.textContent='当前浏览器无法开启相机。请用 Safari 或 Chrome 打开此页，也可以先用普通模式。';
      this.enable.hidden=true;this.copy.hidden=false;
    }
  }
  state(mode){
    this.mode=mode;this.root.dataset.live=mode;
    this.pointers.clear();
    const active=mode==='placed',g=this.game;
    if(this.board){
      g.ready=active;g.resetKeys();
      if(active&&!this.started){
        this.started=true;g.attachCue(this.signal);
      }
      if(active)g.frame(0);
    }
    if(this.lens){
      this.lens.standby=mode==='welcome'||mode==='pending';
      this.lens.shadow.visible=mode!=='aim';
    }
  }
  command(name){
    const g=this.game;
    if(name==='retry'){
      if(this.room.fault==='transfer'){
        this.room.fallback=false;this.room.fault='';
        g.app.classList.remove('fallback');
        g.openAR(this.board?'':poses[this.pose],this.board);
      }else location.reload();
      return;
    }
    if(name==='copy'){this.copyURL();return}
    if(name==='normal'){
      if(this.enable.disabled&&!this.room.fallback){
        // Don't make the quick alternative wait for the same network request.
        this.room.fallback=true;this.room.fault='transfer';
      }
      if(this.board)g.play(true);else g.frame(poses[this.pose]);
    }else if(name==='exit'){
      if(this.board&&this.started)g.pause();else if(this.board)g.preview();else g.home();
    }else if(name==='enable'){
      if(this.mode==='pending')this.welcome();else this.request();
    }else if(name==='flip'){
      if(this.mode==='pending')return;
      this.front=!this.front;this.request();
    }else if(name==='place')this.place();
    else if(name==='align')this.align();
    else if(name==='take')this.take();
    else if(name==='size')this.zoom(this.lens.zoom>1.15?.76:this.lens.zoom<.95?1:1.35);
    else if(name==='reset'){
      this.room.angle=-.12;this.zoom(1);
    }else if(poses.includes(name))this.choose(poses.indexOf(name));
  }
  async copyURL(){
    const u=new URL(location.href);
    u.searchParams.set('play',this.board?'quest':'guide');
    u.searchParams.set('start','ar-'+(this.board?this.game.item.file:poses[this.pose]));
    u.hash='';
    try{
      await navigator.clipboard.writeText(u.href);
      if(!this.signal.aborted)message('已复制链接，可粘贴到 Safari 或 Chrome');
    }catch{
      if(this.signal.aborted)return;
      this.address.value=u.href;this.address.hidden=false;
      this.address.focus();this.address.select();
    }
  }
  release(){
    this.epoch++;clearTimeout(this.timer);
    if(this.stream)for(const track of this.stream.getTracks())track.stop();
    this.stream=null;
    if(this.video){this.video.pause();this.video.srcObject=null}
    if(this.lens)this.lens.tracker=null;
  }
  hide(){
    if(this.signal.aborted||this.mode==='welcome')return;
    this.welcome('离开页面后相机已关闭。重新打开即可继续。');
  }
  welcome(msg='',allowCopy=false){
    this.copy.hidden=!allowCopy;this.address.hidden=true;
    this.release();this.state('welcome');
    if(this.lens&&!this.room.fallback){this.lens.reset();this.room.render()}
    this.enable.querySelector('span').textContent=msg?'重新打开相机':'打开相机';
    this.desc.textContent=msg||this.defaultDesc;
    this.root.querySelector('button[data-live=normal]').textContent=this.board&&this.started?'普通模式继续本关':this.board?'直接试玩，不用相机':'用校园照片合影';
  }
  async request(){
    this.release();
    if(this.signal.aborted||!this.lens||this.room.fallback)return;
    this.state('pending');this.lens.reset();this.room.render();
    this.copy.hidden=this.address.hidden=true;
    this.enable.querySelector('span').textContent='取消开启';
    this.desc.textContent='请允许使用相机。可以随时关闭，或切换到普通模式。';
    const id=this.epoch,valid=()=>id===this.epoch&&!this.signal.aborted;
    this.timer=setTimeout(()=>{if(valid())this.welcome('相机没有响应，请检查浏览器权限或换用普通模式。',true)},22000);
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{
        facingMode:{ideal:this.front?'user':'environment'},
        width:{ideal:1280},height:{ideal:960},frameRate:{ideal:30,max:30}}});
      if(!valid()||document.hidden){
        stream.getTracks().forEach(t=>t.stop());
        if(valid())this.hide();
        return;
      }
      this.stream=stream;
      const track=stream.getVideoTracks()[0];
      track.addEventListener('ended',()=>{if(valid())this.welcome('相机已关闭，可重新开启。')},{once:true});
      const direction=track.getSettings?.().facingMode;
      if(direction&&this.front!==(direction==='user'))message('当前设备只有这个镜头可用');
      if(direction)this.front=direction==='user';
      if(!this.board)this.game.preferFront=this.front;
      this.lens.mirror=this.front;
      this.root.classList.toggle('mirrored',this.front);
      const v=this.video;
      v.srcObject=stream;
      await v.play();
      if(!valid())return;
      if(v.readyState<2||!v.videoWidth||!v.videoHeight){
        await new Promise(resolve=>{
          const done=()=>{clearTimeout(timer);v.removeEventListener('loadeddata',done);resolve()};
          const timer=setTimeout(done,2500);
          v.addEventListener('loadeddata',done,{once:true});
        });
      }
      if(!valid())return;
      if(!v.videoWidth||!v.videoHeight||v.readyState<2)throw Error('frame');
      clearTimeout(this.timer);
      this.align();
    }catch(err){
      if(!valid())return;
      const why=err.name==='NotAllowedError'?'没有获得相机权限。可以在浏览器的网站设置里允许相机，或先用普通模式。':
        err.name==='NotFoundError'?'没有检测到可用的摄像头。可以直接用普通模式试玩。':
        '相机未能启动。请关闭占用相机的应用，或在 Safari、Chrome 中打开。';
      this.front=!!this.game.preferFront;this.welcome(why,true);
    }
  }
  align(note=''){
    this.state('aim');this.lens.reset();this.lens.place();
    this.root.style.setProperty('--anchor-y',this.lens.pos.y*100+'%');
    this.placeHint.textContent=note||(this.front?'轻点画面，选择 Pato 的位置':'对准有纹理的桌面，轻点放置');
    this.room.render();
  }
  place(x,y){
    if(this.mode!=='aim'||!this.stream)return;
    this.lens.place(x,y);
    this.state('placed');this.link();
    this.room.render();
  }
  link(){
    const steady=this.lens.plant();
    this.root.dataset.follow=steady?'tracked':'fixed';
    this.trackHint.textContent=steady?'纹理跟踪中':this.front?'自拍 · 可拖动':'固定在画面 · 可拖动';
    if(!this.board)this.zoom(this.lens.zoom);
  }
  tick(){
    if(this.mode!=='placed'||this.pointers.size||!this.lens)return;
    const result=this.lens.tick(performance.now());
    if(result==='lost'){
      const p=this.lens.pos;
      p.x=clip(p.x,.24,.76);p.y=clip(p.y,.31,this.board?.51:.78);
      this.root.dataset.follow='fixed';
      this.trackHint.textContent='跟踪中断 · 已固定';
    }
  }
  zoom(z){
    this.lens.zoom=clip(z,.56,1.65);
    if(!this.board)this.root.querySelector('[data-live=size]').textContent=Number(this.lens.zoom.toFixed(2))+'×';
    this.room.render();
  }
  choose(index){
    this.pose=index;
    this.game.pose=index;this.game.selectScene(poses[index]);
    const buttons=this.root.querySelectorAll('.live-poses button');
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    this.room.changePose(poses[index]);
  }
  listen(touch,on){
    const map=this.pointers;
    let group=null;
    const metrics=()=>{
      const [a,b]=Array.from(map.values());
      return {span:Math.hypot(a.x-b.x,a.y-b.y),angle:Math.atan2(b.y-a.y,b.x-a.x),x:(a.x+b.x)*.5,y:(a.y+b.y)*.5};
    };
    on(touch,'pointerdown',e=>{
      if(!['aim','placed'].includes(this.mode)||e.button!==0||map.size>=2)return;
      const x=e.clientX,y=e.clientY;
      touch.setPointerCapture(e.pointerId);
      map.set(e.pointerId,{x,y,startX:x,startY:y,moved:false});
      if(map.size===2&&this.mode==='placed'){
        const m=metrics();
        group={...m,yaw:this.board?this.lens.yaw:this.room.angle,
          scale:this.lens.zoom,base:{...this.lens.pos}};
        for(const p of map.values())p.moved=true;
      }
    });
    on(touch,'pointermove',e=>{
      const t=map.get(e.pointerId);
      if(!t)return;
      const dx=e.clientX-t.x,dy=e.clientY-t.y;
      t.x=e.clientX;t.y=e.clientY;
      if(Math.hypot(t.startX-t.x,t.startY-t.y)>4)t.moved=true;
      if(!t.moved||this.mode!=='placed')return;
      const rect=touch.getBoundingClientRect(),p=this.lens.pos;
      const move=(x,y)=>{p.x=clip(x,.12,.88);p.y=clip(y,.22,this.board?.58:.86)};
      if(map.size===2&&group){
        const m=metrics();
        move(group.base.x+(m.x-group.x)/rect.width,group.base.y+(m.y-group.y)/rect.height);
        const rotation=group.yaw+Math.atan2(Math.sin(m.angle-group.angle),Math.cos(m.angle-group.angle));
        if(this.board)this.lens.yaw=clip(rotation,-.93,.93);else this.room.angle=rotation;
        this.zoom(group.scale*m.span/Math.max(1,group.span));
      }else{
        move(p.x+dx/rect.width,p.y+dy/rect.height);this.room.render();
      }
    });
    const finish=e=>{
      const t=map.get(e.pointerId);
      if(!t)return;
      map.delete(e.pointerId);
      if(map.size)return;
      group=null;
      if(e.type==='pointerup'&&!t.moved){
        const r=touch.getBoundingClientRect();
        if(this.mode==='aim'){this.place((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);return}
        if(!this.board){
          this.room.angle+=Math.PI/6;this.room.sway=.88;
          this.room.render();
        }
      }else if(this.mode==='placed')this.link();
    };
    for(const k of ['pointerup','pointercancel','lostpointercapture'])on(touch,k,finish);
    on(touch,'wheel',e=>{
      if(this.mode!=='placed')return;
      e.preventDefault();this.zoom(this.lens.zoom*(e.deltaY>0?.95:1.053));
    });
  }
  take(){
    if(this.board||this.mode!=='placed'||!this.stream)return;
    try{
      const room=this.room,photo=document.createElement('canvas'),w=this.root.clientWidth,h=this.root.clientHeight;
      const scale=Math.min(2048/Math.max(w,h),1080/Math.min(w,h));
      photo.width=Math.round(w*scale);photo.height=Math.round(h*scale);
      if(w>h)photo.className='wide-card';
      const ctx=photo.getContext('2d');
      ctx.imageSmoothingQuality='high';
      if(!cover(ctx,this.video,photo.width,photo.height,this.front))throw Error('Waiting for frame');
      room.render();
      ctx.drawImage(room.image,0,0,room.frameWidth,room.frameHeight,0,0,photo.width,photo.height);
      this.game.framePhoto=photo;this.game.arPhoto=poses[this.pose];this.game.review();
    }catch{message('取景还没准备好，请再拍一次。')}
  }
}
