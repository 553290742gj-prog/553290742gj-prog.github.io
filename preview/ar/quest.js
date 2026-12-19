import {asset,clip} from './viewer.js?v=e0de89101c';
import {icon,repeat,action as b,find,all,safe,message,bindDrag,xy} from './ui.js?v=e0de89101c';
import {Course} from './course.js?v=e0de89101c';
const levels=[
 {file:'forest',name:'森林越栏',kind:'唇力',what:'苹果',how:'翻过三道横杆',tips:'按住推进，苹果会自动跃过横杆。松开就会停下，可以分几次通过。',medal:'小猫'},
 {file:'city',name:'城市开路',kind:'舌力',what:'小车',how:'推开三处路障',tips:'小车停在路障前时继续按住，两侧的挡板会沿轨道慢慢打开。',medal:'小狗'},
 {file:'sea',name:'海湾航行',kind:'呼吸',what:'小船',how:'左右绕开浮标',tips:'按住推进的同时左右转向。从左边的空隙穿过去，再驶向右边。',medal:'小鸟'}
];
const image=(name,i,alt='')=>`<img draggable="false" src="${asset(name+'-'+i+'.webp')}" alt="${alt}">`;
const no=i=>'0'+(i+1);
const step=(id,t,more='',ex='')=>b(id,t,'step '+more,'',ex);
const back=()=>b('back',icon('back'),'q-back dim','返回');
const setting=()=>b('settings',icon('adjust')+'输入设置','q-settings dim');
function stageHeader(title,description,extra=''){
  return `<header class="q-head">${back()}<div><h2>${title}</h2><p>${description}</p></div>${extra}</header>`;
}
const style=(i,a)=>'style="--i:'+i+';--a:'+a+'deg"';
export class Quest {
  constructor(ctx){
    Object.assign(this,ctx);
    this.lineup=[0,1,2];this.i=0;this.threshold=300;this.sensitivity=954;
    this.assist=false;this.toggle=false;this.coast=false;
    this.times=[];this.race=null;this.previous=null;this.ready=false;
    this.gamepad=new Set();this.steer=0;this.pointer=0;this.keyPower=0;this.power=0;
    this.lastMouse=null;
    this.prefill();
  }
  get page(){return this.app.dataset.page}
  get level(){return this.lineup[this.i]}
  get item(){return levels[this.level]}
  get stage(){return no(this.i)+' / 0'+this.lineup.length}
  prefill(){
    const pref=safe(()=>JSON.parse(localStorage.getItem('gj.quest.controls.v2')));
    if(pref){
      this.assist=!!pref.assist;this.toggle=!!pref.toggle;
      if(Number.isFinite(pref.threshold))this.threshold=clip(Math.round(pref.threshold),50,900);
      if(Number.isFinite(pref.sensitivity))this.sensitivity=clip(Math.round(pref.sensitivity),0,1023);
    }
  }
  persist(){
    const {assist,toggle,threshold,sensitivity}=this;
    safe(()=>localStorage.setItem('gj.quest.controls.v2',JSON.stringify({assist,toggle,threshold,sensitivity})));
  }
  start(key){
    const l=levels.findIndex(x=>x.file===key);
    if(l!==-1){this.lineup=[l,(l+1)%3,(l+2)%3];this.begin()}
    else if(key==='order')this.choose();
    else if(key==='settings')this.settings();
    else this.home();
  }
  home(){
    this.resetKeys();this.race=null;this.app.removeAttribute('data-board');
    this.render('quest-home',`<div class="quest-top"><img class="speech-logo" src="${asset('playmark.webp')}" alt="SPEECHPLAY UNIVERSE">${setting()}</div>
      <div class="wood-stack" aria-hidden="true">${repeat(3,i=>`<span ${style(i,[-5,0,5][i])}>${image('course',i)}</span>`)}</div>
      <div class="q-intro"><p class="q-kicker"><i></i>AR 互动练习</p>
        <h1>压力闯关</h1>
        <h3>一块木板，三种玩法。</h3>
        <p class="q-summary">控制力度，让苹果越栏、小车开路，<br>再把小船送到终点。</p>
      </div>
      <div class="q-entry">${step('order','选择关卡'+icon('next'))+b('quick','快速体验','milk')}</div>
      <p class="q-disclaimer">网页模拟　/　使用屏幕按键，无需木板和传感器</p>`);
  }
  choose(){
    this.app.removeAttribute('data-board');this.resetKeys();this.race=null;
    this.render('plan',stageHeader('选择练习顺序','依次点选安排关卡，再点一次就能移除。',b('reset-list','','milk small-step'))+
      `<div class="wood-cards">${levels.map((c,i)=>b('level-'+i,`<span class="board-shot">${image('course',i)}</span>
        <span class="seq"></span><span class="wood-title"><strong>${c.name}<i>${c.kind}</i></strong><span>${c.how}</span></span>`,'wood-card milk',c.name)).join('')}</div>
      <div class="queue"><div><p>本轮顺序</p><div class="queue-names" aria-live="polite"></div></div>${step('confirm','完成选择'+icon('next'))}</div>`,()=>this.showOrder());
  }
  showOrder(){
    all('.wood-card').forEach((card,j)=>{
      const number=this.lineup.indexOf(j);
      card.setAttribute('aria-pressed',String(number!==-1));
      find('.seq',card).textContent=number===-1?'':number+1;
      card.setAttribute('aria-label',levels[j].name+(number<0?'，点按选中':'，第 '+(number+1)+' 关，点按移除'));
    });
    find('[data-action=confirm]').disabled=!this.lineup.length;
    find('[data-action=reset-list]').textContent=this.lineup.length?'清空选择':'默认顺序';
    find('.queue-names').innerHTML=this.lineup.length?this.lineup.map(j=>'<span class="kind-'+j+'">'+levels[j].kind+'</span>').join(icon('next')):'请至少选择一关';
  }
  settings(){
    this.previous=this.page;this.resetKeys();
    this.render('settings',`<section class="controls-panel milk">
      ${stageHeader('输入设置','调整模拟信号，看看推进门槛如何影响操作。')}
      <label for="threshold">启动阈值 <output id="threshold-label"></output></label>
      <input min="50" max="900" step="1" id="threshold" type="range" value="${this.threshold}">
      <label for="pressure">按到底的模拟读数 <output id="pressure-label"></output></label>
      <div class="range-wrap"><input min="0" max="1023" step="1" id="pressure" type="range" value="${this.sensitivity}"><i class="range-stop"></i></div>
      <div class="gate-demo"><span role="status" id="sense-result"></span>${b('threshold-pair','试试 299 / 300','sample')}</div>
      <div class="options-list">${b('assist','海湾辅助转向<span></span>','toggle')+b('tap','点按一次持续推进<span></span>','toggle')}</div>
      <div class="settings-end">${b('defaults','恢复默认','milk')+step('back','完成')}</div>
      <small>模拟数值只用于演示交互逻辑。</small></section>`,signal=>{
      const update=()=>{
        this.sensitivity=Number(find('#pressure').value);this.threshold=Number(find('#threshold').value);this.displaySettings();
      };
      all('input').forEach(i=>i.addEventListener('input',update,{signal}));
      this.displaySettings();
    });
  }
  displaySettings(){
    this.persist();
    const pass=this.sensitivity>=this.threshold;
    find('#threshold-label').textContent=this.threshold;
    find('#pressure-label').textContent=this.sensitivity;
    find('#pressure').value=this.sensitivity;find('#threshold').value=this.threshold;
    find('.range-stop').style.left=this.threshold/1023*100+'%';
    find('#sense-result').textContent=pass?'达到阈值，可以推进':'低于阈值，原地等待';
    find('#sense-result').classList.toggle('pass',pass);
    for(const elt of all('.controls-panel input'))elt.style.setProperty('--fill',100*(elt.value-elt.min)/(elt.max-elt.min)+'%');
    this.showToggles();
  }
  showToggles(){
    const a=find('[data-action=assist]'),t=find('[data-action=tap]');
    if(a){a.setAttribute('aria-pressed',String(this.assist));find('span',a).textContent=this.assist?'开':'关'}
    if(t){t.setAttribute('aria-pressed',String(this.toggle));find('span',t).textContent=this.toggle?'开':'关'}
  }
  begin(i=0){
    this.resetKeys();this.i=i;if(!i)this.times=[];
    this.app.dataset.board=this.item.file;
    this.race=new Course(this.level);this.preview();
  }
  preview(){
    const c=this.item;this.app.dataset.board=c.file;
    this.render('alignment',`<div class="q-row">${back()}<span class="theme dim">${this.stage}　${c.kind}关卡</span></div>
      <div class="board-preview"></div>
      <div class="orbit-hint dim rotate-only">${icon('turn')} 拖动查看立体赛道</div>
      <section class="instructions milk"><h2>${c.name}</h2>
        <div class="wood-proof">${image('stage',this.level,c.kind+'关卡实体木板')}<small>实体木板</small></div>
        <div class="how"><h3>${c.how}</h3><p>${c.tips}</p></div>
        <div class="q-actions">${b('settings',icon('adjust')+'输入设置','milk')+step('race','开始闯关'+icon('next'))}</div>
      </section>`,()=>this.room.put(find('.board-preview'),c.file,{controls:true,run:this.race,angle:.245,side:-.105}));
  }
  play(resume=false){
    if(!resume)this.race=new Course(this.level);
    this.ready=false;this.resetKeys();
    const c=this.item;
    this.render('playing',`<div class="board-game"></div>
      <section class="hud dim">
        <small>${this.stage}　${c.kind}练习</small><strong>${c.name}</strong>
        <span class="passes">已通过　0 / 3</span><span class="progress"><i></i></span>
      </section>
      <figure class="move-demo dim"><video playsinline muted autoplay loop disablepictureinpicture src="${asset('mouth-'+this.level+'.mp4')}" aria-label="${c.kind}动作示意"></video><figcaption>动作示意</figcaption></figure>
      ${b('pause',icon('stop')+' <span>暂停</span>','pause-button dim','暂停闯关')}
      <div class="signal dim"><span class="sim-title">模拟信号</span><b class="value">0 <small>/ 1023</small></b><div class="gauge" aria-hidden="true"><i></i><span style="left:${this.threshold/10.23}%"></span></div><small class="threshold">启动阈值　${this.threshold}</small></div>
      <div class="stick">
        ${this.level===2?b('assist','辅助转向 <span></span>','toggle dim'):''}
        ${this.level===1?'<span class="rail-status dim">碰到路障时<br>保持输入</span>':b('left',icon('back'),'pad dim','向左移动')+b('right',icon('next'),'pad dim','向右移动')}
      </div>
      ${b('push',`<strong>${this.toggle?'点击推进':'按住推进'}</strong><span>${this.toggle?'再点一下松开':this.level===2?'按住可左右滑动':matchMedia('(pointer: coarse)').matches?'松手即可停下':'或按住空格键'}</span>`,'power step',this.toggle?'点击推进，再点松开':matchMedia('(pointer: coarse)').matches?'按住推进，松手停下':'按住推进，也支持长按空格键')}
      <div class="game-help dim" role="status">准备赛道…</div>`,async signal=>{
        const use=(el,fn)=>el.addEventListener('click',fn,{signal});
        let start=0;
        this.widgets={progress:find('.progress i'),passes:find('.passes'),meter:find('.gauge i'),value:find('.value'),push:find('[data-action=push]'),help:find('.game-help'),left:find('[data-action=left]'),right:find('[data-action=right]')};
        const w=this.widgets;
        this.showToggles();
        const button=w.push;
        bindDrag(button,e=>{
          start=e.clientX;this.steer=0;
          if(!this.toggle)this.pointer=1;
        },e=>{
          if(this.toggle||this.level!==2)return;
          const dx=e.clientX-start;
          this.steer=Math.abs(dx)>16?Math.sign(dx):0;
        },()=>{this.pointer=this.steer=0},{signal});
        use(button,e=>{
          if(this.toggle||!e.detail){
            this.coast=!this.coast;
            button.setAttribute('aria-pressed',String(this.coast));
          }
        });
        const hold=(node,k)=>{
          if(!node)return;
          bindDrag(node,()=>{this.gamepad.add(k)},()=>{},()=>{this.gamepad.delete(k)},{signal});
          use(node,e=>{if(!e.detail){
            this.gamepad.add(k);setTimeout(()=>this.gamepad.delete(k),260);
          }});
        };
        hold(w.left,'left');hold(w.right,'right');
        await this.room.put(find('.board-game'),c.file,{run:this.race,side:this.level===2?.224:0,update:dt=>this.frame(dt),pause:()=>this.blur()});
        if(!signal.aborted){this.ready=true;this.frame(0)}
      });
  }
  frame(dt){
    if(this.page!=='playing'||!this.ready)return;
    const r=this.race,w=this.widgets,pad=this.gamepad;
    const boost=!!(this.keyPower||this.coast||this.pointer);
    const steer=pad.has('left')||pad.has('ArrowLeft')||pad.has('KeyA')?-1:
      pad.has('right')||pad.has('ArrowRight')||pad.has('KeyD')?1:this.steer;
    this.power=boost?Math.min(1,this.power+dt*4.2):Math.max(0,this.power-dt*9);
    const raw=boost?Math.round(this.power*this.sensitivity):0;
    r.step(dt,raw,this.threshold,steer,this.assist);
    const show=(node,text)=>{if(node.textContent!==text)node.textContent=text};
    if(w.value.firstChild.nodeValue!==raw+' ')w.value.firstChild.nodeValue=raw+' ';
    show(w.passes,'已通过　'+r.passed+' / 3');
    w.progress.style.transform='scaleX('+r.ratio+')';
    w.meter.style.transform='scaleX('+r.signal/1023+')';
    w.push.classList.toggle('lit',boost);
    w.meter.closest('.signal').classList.toggle('enough',raw>=this.threshold);
    const clearing=this.level===1&&r.blocked,turn=this.level===2&&r.blocked&&!this.assist;
    const status=clearing?'保持输入':turn?(r.side<0?'向左转':'向右转'):'推进中';
    show(w.push.firstChild,this.coast?'点击停止':r.boost?status:this.toggle?'点击推进':'按住推进');
    if(w.left){w.left.classList.toggle('hint',turn&&r.side<0);w.right.classList.toggle('hint',turn&&r.side>0)}
    if(w.left){w.left.classList.toggle('on',steer<0);w.right.classList.toggle('on',steer>0)}
    let s=this.toggle?'点击推进，再点一次停下':'按住推进，松开就会停下';
    if(boost)s=this.item.how;
    if(clearing)s=r.boost?'保持输入，挡板正在打开':'继续推进，让挡板打开';
    if(this.level===2&&r.passed<3&&!this.assist){
      const side=r.side<0?'左':'右';
      s=r.blocked?'前方有浮标，向'+side+'转再通过':'下一处缺口在'+side+'边';
      if(!r.boost&&r.blocked)s=this.toggle?'点推进，再按'+side+'键':'按住推进，同时往'+side+'滑';
    }
    if(this.sensitivity<this.threshold)s='信号低于阈值，暂停后可调整输入';
    show(w.help,s);w.help.classList.toggle('warn',turn||clearing||this.sensitivity<this.threshold);
    if(r.done){this.times[this.i]=r.elapsed;this.win()}
  }
  resetKeys(){this.keyPower=this.steer=this.pointer=this.power=0;this.gamepad.clear();this.coast=false}
  key(e,on){
    if(this.page!=='playing'||e.metaKey||e.altKey||e.ctrlKey)return;
    const k=e.code;
    if(!['ArrowLeft','ArrowRight','ArrowUp','KeyW','KeyA','KeyD','Space'].includes(k))return;
    if(k==='Space'&&on&&e.target.matches('button:focus-visible:not(.power)'))return;
    e.preventDefault();
    if(on)this.gamepad.add(k);else this.gamepad.delete(k);
    if(['ArrowUp','KeyW','Space'].includes(k)){
      if(this.toggle&&k==='Space'){if(on&&!e.repeat)this.coast=!this.coast}
      else this.keyPower=on?1:0;
    }
  }
  blur(){
    this.resetKeys();
    if(this.page==='playing')this.pause();
  }
  hide(){this.blur()}
  pause(){
    this.resetKeys();
    this.render('paused',`<section class="pause-menu milk">
      <small>${this.item.name}　/　${this.race.passed} 处已通过</small>
      <h2>已暂停</h2><p>已经保留当前位置。</p>
      ${step('resume',icon('play')+'继续闯关')}
      ${b('restart','重新开始本关','milk')+b('settings','输入设置','milk')+b('order','返回选关','text-btn')}
      </section>`);
  }
  win(){
    this.earned();this.resetKeys();
    const c=this.item;
    this.render('winner',`<div class="board-preview"></div>
      <section class="finish-note milk"><p>${this.stage}　${c.name}</p><h2>顺利到达终点</h2>
      ${image('badge',this.level,c.medal+'奖章')}
      <strong>3 / 3　 ·　用时 ${this.race.elapsed.toFixed(1)} 秒</strong>
      <div class="q-actions">${step('next',this.i+1===this.lineup.length?'查看本轮记录':'前往下一关')+b('restart','再玩一次','milk')}</div>
      </section>`,()=>this.room.put(find('.board-preview'),c.file,{angle:-.28,controls:true,run:this.race,side:-.17}));
  }
  recap(){
    this.render('recap',stageHeader('本轮记录','已完成 '+this.lineup.length+' 个关卡　·　仅记录本次体验')+
      `<div class="badges">${this.lineup.map((j,k)=>`<div class="milk earned-medal">${image('badge',j,levels[j].medal+'奖章')}<div><b>${levels[j].name}</b><p>${levels[j].kind}　/　${this.times[k].toFixed(1)} 秒</p></div></div>`).join('')}</div><div class="q-actions">${b('home','返回首页','milk')+step('order','重新安排顺序')}</div>`);
  }
  back(){
    switch(this.page){
      case 'quest-home':return false;
      case 'playing':this.pause();break;
      case 'paused':this.play(true);break;
      case 'settings':
        if(this.previous==='paused')this.pause();
        else if(this.previous==='alignment')this.preview();
        else this.home();
        break;
      case 'alignment':this.choose();break;
      default:this.home();
    }
  }
  action(id){
    const [name,k]=id.split('-');
    switch(name){
      case 'home':this.home();break;
      case 'back':this.back();break;
      case 'quick':this.lineup=[0,1,2];this.begin();break;
      case 'order':this.choose();break;
      case 'settings':this.settings();break;
      case 'reset':this.lineup=this.lineup.length?[]:[0,1,2];this.showOrder();break;
      case 'level':{
        const number=Number(k),where=this.lineup.indexOf(number);
        if(where<0)this.lineup.push(number);else this.lineup.splice(where,1);
        this.showOrder();break;
      }
      case 'confirm':if(this.lineup.length)this.begin();break;
      case 'race':case 'restart':this.play();break;
      case 'next':if(this.i+1<this.lineup.length)this.begin(this.i+1);else this.recap();break;
      case 'pause':this.pause();break;
      case 'resume':this.play(true);break;
      case 'assist':this.assist=!this.assist;this.persist();this.showToggles();break;
      case 'tap':this.toggle=!this.toggle;this.persist();this.showToggles();break;
      case 'threshold':this.sensitivity=this.threshold===300&&this.sensitivity===299?300:299;this.threshold=300;this.displaySettings();break;
      case 'defaults':this.threshold=300;this.sensitivity=954;this.assist=this.toggle=false;this.displaySettings();break;
    }
  }
}
