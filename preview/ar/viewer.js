// Geometry authored in Blender. The packed format keeps per-corner sRGB colors,
// split normals and animation pivots without shipping the editor source.
import * as T from './three.module.min.js';
export const clip=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=t=>t*t*(3-2*t);
const {sin,cos,min,max}=Math;
const LUT=Array.from({length:256},(_,i)=>T.ColorManagement.toWorkingColorSpace(new T.Color(i/255,i/255,i/255),T.SRGBColorSpace).r);
const cache=new Map();
const base=new URL('./media/',import.meta.url);
export function asset(name){return new URL(name,base).href+"?v=c175405c8e"}
// Portable soft studio for a handheld toy. Coordinates are in view space so
// the broad windows move across the lacquer when a visitor turns Pato.
// No environment downloads, shadow maps, post effects or baked dark creases.
function toy(surface){
 return new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,
  defines:{SURFACE:surface},
  vertexShader:`
    varying vec3 vBase, vNormal, localPoint;
    void main(){
      vNormal=normalMatrix*normal;
      localPoint=position;
      vBase=color;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec3 vBase, vNormal, localPoint;
    float diffuse(vec3 n,vec3 l) {
      float k=clamp(dot(n,l)*.61+.39,0.,1.);
      return k*k*(1.9-.9*k);
    }
    float windowShape(vec3 n,vec3 c,vec2 radii,float feather) {
      vec3 x=normalize(cross(vec3(0.,1.,0.),c));
      vec2 st=abs(vec2(dot(n,x),dot(n,cross(c,x))))/radii;
      float d=dot(st,st)*.47+.53*(st.x*st.x*st.x*st.x+st.y*st.y*st.y*st.y);
      return max(0.,dot(c,n))*(1.-smoothstep(.0,1.+feather,d));
    }
    float drop(vec2 q,vec2 b,float r,float blur) {
      vec2 a=abs(q)-b+r;
      float d=min(max(a.x,a.y),0.)+length(max(a,vec2(0.)))-r;
      return 1.-smoothstep(-blur*.55,blur,d);
    }
    void main(){
      vec3 n=normalize(vNormal);
      if(!gl_FrontFacing)n=-n;
      vec3 p=localPoint;
      float edge=1.-clamp(n.z,0.,1.);
      vec3 k=normalize(vec3(-.49,.76,.65));
      vec3 key=normalize(k+vec3(0.,0.,1.));
      vec3 r=normalize(vec3(.78,.64,-.49));
      float rim=diffuse(n,r);
      float keyLight=diffuse(n,k);
      float ice=diffuse(n,normalize(vec3(.8,.17,.75)));
      float bounce=diffuse(n,normalize(vec3(-.06,-1.,.09)));
      vec3 boxB=normalize(vec3(.54,.09,.81));
      vec3 back=normalize(vec3(.79,.56,.32));
      float snow=windowShape(n,key,vec2(.16,.207),3.72);
      float strip=windowShape(n,boxB,vec2(.093,.27),4.5);
      float outside=windowShape(n,back,vec2(.12,.259),2.8);
      vec3 c;
    #if SURFACE==1
      // Soft display with a cool glint only on the rolled edge.
      vec3 refl=normalize(vec3(-.43,.43,.84));
      float band=smoothstep(.36,.92,p.y-p.x*.46);
      c=vBase*(.96+.23*n.y)+vec3(.012,.018,.034)*band;
      c+=vec3(.24,.36,.58)*(.09*snow+.064*strip+.26*edge*edge+.10*outside);
      c+=vec3(.009,.017,.029)*pow(max(dot(n,refl),0.),6.);
    #else
      // Warm peach bounce under the yellow ABS, neutral bounce under the hands.
      vec3 light=vec3(.414,.386,.451)+vec3(.544,.526,.532)*keyLight+vec3(.234,.228,.225)*rim
                   +vec3(.138,.15,.158)*ice+vec3(.309,.093,.058)*bounce;
      c=vBase*light;
      #if SURFACE==0
        c*=mix(vec3(.971,.804,.71),vec3(1.047,1.008,1.0),smoothstep(-1.16,.77,p.y));
      #endif
      float ao=1.;
    #if SURFACE==0
      if(p.z>.33){
        float face=drop(p.xy-vec2(.009,.144),vec2(1.084,.695),.291,.056);
        float dial=1.-smoothstep(.16,.239,distance(p.xy,vec2(.673,-.757)));
        float buttons=1.-smoothstep(.083,.139,min(distance(p.xy,vec2(-.77,-.677)),distance(p.xy,vec2(-.495,-.801))));
        ao-=(1.-smoothstep(.479,.505,p.z))*(.27*face+.18*dial+.214*buttons);
      }
    #elif SURFACE==3
      float collar=1.-smoothstep(.021,.268,-p.y);
      ao-=.143*collar;
    #elif SURFACE==4
      float join=1.-smoothstep(.015,.325,length(p));
      ao-=join*.224;
      c*=vec3(.78,.826,.88);
    #endif
      c*=ao;
      float g=pow(max(0.,dot(n,key)),25.);
      float rimglow=rim*(.14+.73*edge);
    #if SURFACE==2 || SURFACE==3 || SURFACE==4
      c+=vec3(.069*g+.042*snow+.021*strip+.098*outside+.119*rimglow+.024*edge);
    #else
      c+=vec3(.071*g+.14*snow+.061*strip+.304*outside+.128*rimglow+.023*edge);
    #endif
      c+=vec3(.077,.075,.069)*edge*edge*(1.-smoothstep(-.12,.19,n.x));
    #endif
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
 });
}
function decode(bytes,tag,shader){
  const d=new DataView(bytes), group=new T.Group(), meshes={},home={};
  let i=0;
  const uint=()=>{const n=d.getUint32(i,true);i+=4;return n};
  const read=()=>{const n=d.getFloat32(i,true);i+=4;return n};
  const text=count=>{const str=new TextDecoder().decode(new Uint8Array(bytes,i,count));i+=count;return str.split('\0')[0]};
  if(text(4)!=='GJM1')throw Error('Unrecognized scene asset');
  let count=uint();
  if(count>64)throw Error('Too many parts');
  for(let p=0;p<count;p++){
    const name=text(28),origin=new T.Vector3(read(),read(),read()),n=uint(),ix=uint();
    if(!n||n>65535||ix%3||ix>1000000||i+n*18+ix*2>bytes.byteLength||Object.hasOwn(meshes,name))throw Error('Invalid mesh');
    const positions=new Float32Array(3*n),normals=new Int8Array(3*n),rgb=new Float32Array(3*n);
    for(let j=0;j<n*3;j+=3){
      positions[j]=read();positions[j+1]=read();positions[j+2]=read();
      normals[j]=d.getInt8(i++);normals[j+1]=d.getInt8(i++);normals[j+2]=d.getInt8(i++);
      rgb[j]=LUT[d.getUint8(i++)];rgb[j+1]=LUT[d.getUint8(i++)];rgb[j+2]=LUT[d.getUint8(i++)];
    }
    const indices=new Uint16Array(ix);
    for(let q=0;q<ix;q++){indices[q]=d.getUint16(i,true);i+=2;if(indices[q]>=n)throw Error('Out of range')}
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(positions,3));
    geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
    geo.setAttribute('color',new T.BufferAttribute(rgb,3));
    geo.setIndex(new T.BufferAttribute(indices,1));
    geo.computeBoundingSphere();
    const isPato=tag==='pato2',lit=/^(Eye|Wink|Smile|Beam|Display)/.test(name)&&isPato;
    const mat=lit?shader.led:isPato?(name==='ScreenGlass'?shader.glass:/^Boot/.test(name)?shader.shoe:/^(Hold|Sleeve)/.test(name)?shader.arm:/^(Glove|Brow|Letter)/.test(name)?shader.puff:shader.enamel):shader.wood;
    const obj=new T.Mesh(geo,mat);
    obj.name=name;obj.castShadow=!isPato&&name!=='Contact'&&name!=='ScreenGlass';
    obj.receiveShadow=!isPato&&name!=='ScreenGlass'&&name!=='Contact';
    obj.position.copy(origin);
    if(isPato&&/^(Wink|Letter|CameraProp|Hold|Beam)/.test(name))obj.visible=false;
    meshes[name]=obj;home[name]=origin;group.add(obj);
  }
  if(i!==bytes.byteLength)throw Error('Unexpected data length');
  group.name=tag;
  return {group,meshes,home};
}
// The same four Blender actions drive the desktop app and this page. Static
// channels store just one sample. The last frame interpolates back to frame 0.
function decodeClips(bytes,{group,meshes}){
  const d=new DataView(bytes),codec=new TextDecoder(),clips={};
  let i=0;
  const byte=()=>d.getUint8(i++);
  const word=()=>{const n=d.getInt16(i,true);i+=2;return n};
  const str=len=>{const s=codec.decode(new Uint8Array(bytes,i,len));i+=len;return s.split('\0')[0]};
  const keys=['wave','camera','letter','found'];
  if(str(4)!=='GJA1'||byte()!==keys.length)throw Error('Unrecognized motion');
  const rate=byte(),frames=byte();
  if(rate!==24||frames!==96||byte()!==0)throw Error('Invalid motion');
  const v=()=>new T.Vector3(word()*.0001,word()*.0001,word()*.0001);
  const q=()=>new T.Quaternion(word(),word(),word(),word()).normalize();
  for(const k of keys){
    const parts=[],shown=new Set(),count=byte();
    for(let j=0;j<count;j++){
      const name=str(17),mask=byte();
      const obj=name==='Pato'?group:Object.hasOwn(meshes,name)?meshes[name]:null;
      if(!obj||shown.has(obj)||mask>7)throw Error('Unknown motion target');
      shown.add(obj);
      const values=(bit,read)=>Array.from({length:mask&bit?frames:1},read);
      parts.push({obj,mask,p:values(1,v),r:values(2,q),s:values(4,v)});
    }
    if(!shown.has(group)||!shown.has(meshes.Console))throw Error('Incomplete motion');
    clips[k]={parts,shown};
  }
  if(i!==bytes.byteLength)throw Error('Trailing motion data');
  return {rate,frames,clips,active:null,turn:new T.Quaternion(),angles:new T.Euler()};
}
function gesture(state,t,mode,rx,ry,still,sway){
  const {group,actions:animation}=state;
  const {rate,frames,clips,turn,angles}=animation;
  const clip=clips[mode]||clips.wave,changed=clip!==animation.active;
  if(changed){
    animation.active=clip;
    for(const piece of group.children)piece.visible=clip.shown.has(piece);
  }
  const key=(still?(mode==='found'?1:1.45):t)*rate%frames;
  const a=Math.floor(key),b=(a+1)%frames,weight=key-a;
  for(const {obj,p,r,s,mask} of clip.parts){
    if(!changed&&!mask&&obj!==group)continue;
    if(mask&1)obj.position.lerpVectors(p[a],p[b],weight);else obj.position.copy(p[0]);
    if(mask&2)obj.quaternion.slerpQuaternions(r[a],r[b],weight);else obj.quaternion.copy(r[0]);
    if(mask&4)obj.scale.lerpVectors(s[a],s[b],weight);else obj.scale.copy(s[0]);
  }
  const lift=still?0:sway;
  turn.setFromEuler(angles.set(rx,ry,lift*.067,'YXZ'));
  group.quaternion.premultiply(turn);
  group.position.applyQuaternion(turn).y+=.08*lift;
}
function renderCourse(state,t,run){
  const {meshes:m,home:o}=state;
  if(!run)return;
  const {x,z,level,tilt,jump,rotation,open,boost,blocked}=run;
  const actor=m.Player;
  let y=o.Player.y+jump;
  if(level===0)actor.rotation.set(-rotation,-tilt*.1,0);
  if(level===1){
    for(let n=0;n<3;n++)for(const k of ['R','L']){
      let key='Block'+n+k;m[key].position.x=o[key].x+(k==='R'?1:-1)*.6*smooth(open[n]);
    }
    actor.rotation.x=blocked&&boost?.052+.014*cos(43*t):0;
    if(boost)y+=.003*sin(52*t);
  }
  if(level===2){
    y+=.024+.017*sin(t*3.5);
    for(let j=0;j<3;j++)for(let k=0;k<4;k++){
      const key='Float'+j+k;
      m[key].position.y=o[key].y+.016+.015*sin(t*3.4+j+k*.94);
    }
    actor.rotation.set(.043*sin(t*3.49),-tilt*.29,.044*sin(t*2.71)-tilt*.118);
  }
  actor.position.set(x,y,z);
  m.Contact.position.set(x,.024,z);m.Contact.scale.setScalar(1-.69*jump);
}
const poseArt={camera:'pose-CameraProp',wave:'pose-Wave',letter:'pose-Letter',found:'pose-Found'};
const noop=()=>{};
const faces=['forest','city','sea'];
// Keep the uncompressed scene as a fallback for engines without native gzip streams.
const binarySizes={"pato2":[848222,387316],"gestures":[48690,22685],"memento":[195632,83969],"city":[411392,114065],"forest":[473552,151700],"sea":[367316,101800]};
const pending=new Map();
async function receive(name){
  const packed=typeof DecompressionStream==='function'&&typeof ReadableStream==='function';
  const scope=new AbortController();
  let timer=0;
  const wait=()=>{clearTimeout(timer);timer=setTimeout(()=>scope.abort(),14000)};
  wait();
  try{
    let compressed=packed;
    let response=await fetch(asset(name+(compressed?'.pack':'.bytes')),{signal:scope.signal});
    if(compressed&&response.status===404){
      compressed=false;
      response=await fetch(asset(name+'.bytes'),{signal:scope.signal});
    }
    if(!response.ok)throw Error('HTTP '+response.status);
    const total=Number(response.headers.get('content-length'))||binarySizes[name][+compressed];
    const reader=response.body?.getReader?.();
    let body;
    if(reader){
      const chunks=[];
      let got=0;
      for(;;){
        const {value,done}=await reader.read();
        if(done)break;
        wait();chunks.push(value);got+=value.byteLength;
        pending.set(name,Math.min(.99,got/total));
        if(got>binarySizes[name][0]+4096){scope.abort();throw Error('Invalid model length')}
      }
      body=new Blob(chunks);
    }else body=await response.blob();
    const bytes=compressed?await new Response(body.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():await body.arrayBuffer();
    if(bytes.byteLength!==binarySizes[name][0])throw Error('Incomplete model');
    pending.set(name,1);
    return bytes;
  }finally{clearTimeout(timer)}
}
function fetchOnce(name){
  if(!cache.has(name)){
    pending.set(name,0);
    const p=receive(name);
    cache.set(name,p);p.catch(()=>cache.delete(name));
  }
  return cache.get(name);
}
function loadFallback(el,tag,pose){
  const stage=faces.includes(tag),src=stage?tag+'-bare':tag==='memento'?tag:poseArt[pose]||poseArt.wave;
  const img=document.createElement('img');
  img.alt='';img.src=asset(src+'.webp');img.className='scene-still';
  el.replaceChildren(img);
  if(stage){
    el.classList.add('flat-stage');
    if(tag==='city')for(let i=0;i<6;i++){
      const gate=document.createElement('img');gate.alt='';gate.className='gate part';
      gate.src=asset('gate-'+(i%2?'R':'L')+'.webp');el.append(gate);
    }
    const player=document.createElement('img');player.alt='';player.src=asset(tag+'-actor.webp');player.className='actor part';
    el.append(player);
  }
  return img.decode().catch(noop);
}
function flatPlay(el,run) {
  const v=(node,x,y,z)=>{
    node.style.left=50+x/6.4*100+'%';
    node.style.top=50+(z*.78935-y*.61394)/5.12*100+'%';
  };
  const actor=el.querySelector('.actor');if(!actor)return;
  v(actor,run.x,[.186,.023,.068][run.level]+run.jump,run.z);
  if(run.level===1)el.querySelectorAll('.gate').forEach((node,i)=>{
    const j=Math.floor(i*.5);v(node,(i%2?1:-1)*(.35+.6*smooth(run.open[j])),.119,[.88,-.095,-.98][j]);
  });
}
export class Room {
  constructor(){
    this.host=document.createElement('div');this.host.className='scene-viewport';
    this.canvas=document.createElement('canvas');this.host.append(this.canvas);
    this.canvas.setAttribute('aria-hidden','true');
    this.media=matchMedia('(prefers-reduced-motion: reduce)');
    this.states=new Map();this.serial=0;this.t=0;this.angle=0;this.elevation=0;
    this.pointer=null;this.sway=0;this.zoom=1;
    this.update=noop;this.onPause=noop;this.onError=noop;
    this.fallback=false;this.current=null;this.disposed=false;
    this.observer=new ResizeObserver(()=>this.resize());
    this.observer.observe(this.host);
    this.bind();
    this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.drop()});
    try{this.setup()}catch(e){this.fallback=true;this.fault='graphics'}
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){this.onPause();this.stop()}
      else if(this.host.isConnected)this.animate();
    });
    this.draw=this.draw.bind(this);
    this.preference=()=>{if(this.host.isConnected){this.render();this.animate()}};
    this.media.addEventListener?.('change',this.preference);
  }
  setup(){
    const context=this.canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});
    if(!context)throw Error('WebGL2 not available');
    const driver=new T.WebGLRenderer({canvas:this.canvas,context,alpha:true,antialias:true,preserveDrawingBuffer:true});
    const small=!!navigator.deviceMemory&&navigator.deviceMemory<4;
    driver.outputColorSpace=T.SRGBColorSpace;
    driver.setClearColor(0,0);
    driver.shadowMap.enabled=!small;
    driver.shadowMap.type=T.PCFShadowMap;
    const scene=new T.Scene(), camera=new T.OrthographicCamera(-3,3,3,-3,.08,52);
    this.renderer=driver;this.scene=scene;this.camera=camera;
    // On WebKit, resizing a live WebGL buffer can leave the composited
    // layer blank even while readback still works. Reuse a bounded buffer
    // and render only the top-left viewport needed by the current slot.
    if(navigator.vendor==='Apple Computer, Inc.'){
      const side=Math.min(screen.width,screen.height)*clip(devicePixelRatio||1,1.5,2.35);
      this.surface=clip(Math.round(side),640,1120);
      this.host.style.overflow='hidden';
      // Allocate before inserting the canvas. Some WebKit compositors keep
      // the original empty layer if the backing surface changes after mount.
      driver.setSize(this.surface,this.surface,false);
    }
    const ambient=new T.HemisphereLight(0xfff8f4,0xfad0bf,1.68);
    const sun=new T.DirectionalLight(0xfff8ed,2.52);
    sun.position.set(-4.2,7.2,3.5);sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{near:.08,far:21,left:-3.99,right:3.99,top:3.99,bottom:-3.99});
    sun.shadow.normalBias=.014;sun.shadow.bias=-.0003;sun.shadow.radius=2;
    const back=new T.DirectionalLight(0xfff7e9,2.01);
    back.position.set(3,5,-6);
    const fill=new T.DirectionalLight(0xe7ecff,1.06);
    fill.position.set(3.7,1.95,5.45);
    scene.add(ambient,sun,back,fill);
    this.lights={ambient,sun,back,fill};
    const sheet=(r,m=0)=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:m,side:T.DoubleSide});
    const enamel=toy(0),glass=toy(1),puff=toy(2),shoe=toy(3),arm=toy(4),wood=sheet(.63);
    const led=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    this.shader={enamel,glass,puff,shoe,arm,wood,led};
  }
  bind(){
    const h=this.host;
    h.addEventListener('pointerdown',e=>{
      if(!this.controls||this.pointer!=null||e.button!==0||this.fallback)return;
      this.pointer=e.pointerId;this.lastX=e.clientX;this.lastY=e.clientY;
      h.setPointerCapture(e.pointerId);h.classList.add('turning');this.sway=.69;
    });
    h.addEventListener('pointermove',e=>{
      if(this.pointer!==e.pointerId)return;
      const s=4.61/max(this.host.offsetWidth,180);
      this.angle+=(e.clientX-this.lastX)*s;
      this.elevation=clip(this.elevation+(e.clientY-this.lastY)*s,-.51,.53);
      this.lastX=e.clientX;this.lastY=e.clientY;
      if(this.media.matches)this.render();
    });
    const release=e=>{if(e.pointerId===this.pointer){this.pointer=null;h.classList.remove('turning')}};
    for(const key of ['pointerup','pointercancel','lostpointercapture'])h.addEventListener(key,release);
    h.addEventListener('keydown',e=>{
      if(!this.controls||!e.key.startsWith('Arrow'))return;
      e.preventDefault();e.stopPropagation();
      this.angle+=e.key==='ArrowLeft'?-.29:e.key==='ArrowRight'?.29:0;
      this.elevation=clip(this.elevation+(e.key==='ArrowUp'?-.16:e.key==='ArrowDown'?.16:0),-.52,.52);
      if(this.media.matches)this.render();
    });
    h.addEventListener('dblclick',()=>{if(this.controls)this.reset()});
  }
  reset(angle=0){this.angle=angle;this.elevation=0;this.zoom=1;if(this.current&&this.media.matches)this.render()}
  get fraction(){
    if(!this.tag)return 0;
    const files=this.tag==='pato2'?['pato2','gestures']:[this.tag];
    const size=n=>binarySizes[n]?.[0]||1;
    return files.reduce((t,n)=>t+(pending.get(n)||0)*size(n),0)/files.reduce((t,n)=>t+size(n),0);
  }
  async put(slot,tag,{pose='wave',controls=false,run=null,update=noop,pause=noop,angle=0,side=0}={}){
    this.stop();
    const id=++this.serial;
    this.current=null;this.slot=slot;this.tag=tag;this.pose=pose;this.run=run;
    this.onPause=pause;this.update=update;this.controls=controls;
    this.host.dataset.state='loading';
    this.host.classList.remove('flat-stage','turning');this.pointer=null;
    this.host.classList.toggle('can-turn',controls&&!this.fallback);
    this.host.tabIndex=controls&&!this.fallback?0:-1;
    this.host.setAttribute('role','img');
    this.host.setAttribute('aria-label',(tag==='pato2'?'向导 Pato':tag==='memento'?'公园画架':'立体木板赛道')+(controls&&!this.fallback?'，可拖动或用方向键旋转':''));
    this.isBoard=faces.includes(tag);this.reset();this.angle=angle;this.elevation=side;
    this.sway=0;this.t=this.media.matches?1.45:0;
    slot.replaceChildren(this.host);
    if(!this.fallback){
      this.host.replaceChildren(this.canvas);
      this.renderer.clear();
      try{
        let state=this.states.get(tag);
        if(!state){
          const [data,actions]=await Promise.all([fetchOnce(tag),tag==='pato2'?fetchOnce('gestures'):null]);
          if(id!==this.serial)return;
          state=decode(data,tag,this.shader);
          if(actions)state.actions=decodeClips(actions,state);
          this.states.set(tag,state);
        }
        for(let obj of this.states.values())if(obj.group.parent)this.scene.remove(obj.group);
        this.current=state;
        this.scene.add(state.group);
        this.resize();
       }catch(err){
        if(id!==this.serial)return;
        this.onError(err);this.fallback=true;this.fault='transfer';
        cache.delete(tag);pending.delete(tag);
        if(tag==='pato2'){cache.delete('gestures');pending.delete('gestures')}
      }
    }
    if(this.fallback){
      const still=this.asStill();
      if(this.fault!=='transfer')await still;
    }
    if(id!==this.serial)return;
    if(this.fallback||this.fitted!==id)this.render();
    this.host.dataset.state=this.fallback?'still':'ready';
    this.animate();
  }
  async asStill(){
    this.host.classList.remove('can-turn');this.host.tabIndex=-1;
    this.host.setAttribute('aria-label',this.host.getAttribute('aria-label').split('，')[0]);
    this.slot.closest('main')?.classList.add('fallback');
    await loadFallback(this.host,this.tag,this.pose);
  }
  async drop(){
    this.fallback=true;this.fault='graphics';this.onPause();await this.asStill();this.host.dataset.state='still';
  }
  async changePose(pose){
    this.pose=pose;this.t=this.media.matches?1.45:0;this.sway=this.media.matches?0:.93;
    if(this.fallback)await this.asStill();else this.render();
  }
  resize(){
    const w=this.host.clientWidth,h=this.host.clientHeight;
    if(this.fallback||!w||!h||!this.camera||!this.current)return;
    const viewScale=parseFloat(getComputedStyle(this.host).getPropertyValue('--factor'))||1;
    const density=clip((window.devicePixelRatio||1)*viewScale,1.35,2.4);
    const edge=this.surface,k=min(density,(edge||1400)/max(w,h));
    const width=Math.round(w*k),height=Math.round(h*k);
    // The host and its container can resize in the same frame. Fit once per
    // buffer size, while always drawing a fresh composition after navigation.
    if(this.fitted===this.serial&&this.frameWidth===width&&this.frameHeight===height)return;
    if(edge){
      if(this.canvas.width!==edge)this.renderer.setSize(edge,edge,false);
      this.renderer.setViewport(0,edge-height,width,height);
      this.renderer.setScissor(0,edge-height,width,height);
      this.renderer.setScissorTest(true);
      this.canvas.style.width=edge/width*100+'%';
      this.canvas.style.height=edge/height*100+'%';
    }else if(this.canvas.width!==width||this.canvas.height!==height){
      this.renderer.setSize(width,height,false);
    }
    this.frameWidth=width;this.frameHeight=height;
    this.aspect=width/height;
    this.render();this.fitted=this.serial;
  }
  render(){
    if(this.fallback){if(this.run)flatPlay(this.host,this.run);return}
    const c=this.camera, state=this.current, a=this.aspect||1;
    if(!state||!c)return;
    if(this.isBoard){
      let elev=clip(.91+this.elevation,.4,1.36);
      let radius=(Math.abs(cos(this.angle))+Math.abs(sin(this.angle)))*2.43;
      let width=max(2*radius+.69,2*a*(radius*sin(elev)+.56*cos(elev)+.19));
      c.right=width*.5;c.top=c.right/a;
      c.position.set(11*sin(this.angle)*cos(elev),11*sin(elev),11*cos(this.angle)*cos(elev));
      c.lookAt(0,.077,0);
      renderCourse(state,this.media.matches?0:this.t,this.run);
    }else{
      const souvenir=this.tag==='memento';
      c.right=(souvenir?max(1.59,a*1.75):max(2.48,a*1.95))/this.zoom;c.top=c.right/a;
      c.position.set(0,souvenir?2:1.08,12);c.lookAt(0,souvenir?0:.125,0);
      if(souvenir){
        state.group.rotation.set(this.elevation,this.angle+.095*sin(this.t),0);
        const steps=['Stem','Calendula','Letter'];
        steps.forEach((name,j)=>state.meshes[name].scale.setScalar(max(.005,smooth(clip((this.t-j*.19)*2.9,0,1)))));
      }else gesture(state,this.t,this.pose,this.elevation,this.angle,this.media.matches,this.sway);
    }
    c.left=-c.right;c.bottom=-c.top;c.updateProjectionMatrix();
    this.renderer.shadowMap.enabled=this.tag!=='pato2'&&!(navigator.deviceMemory&&navigator.deviceMemory<4);
    if(this.projection)this.projection.project();else this.renderer.render(this.scene,c);
  }
  draw(time){
    this.raf=0;
    if(document.hidden||!this.host.isConnected||this.disposed)return;
    const delta=clip((time-this.last)/1e3,0,.065);
    const wait=this.media.matches&&!this.run&&this.pointer==null?75:this.run?15:29;
    if(time-this.last>=wait){
      this.last=time;
      if(!this.media.matches)this.t+=delta;
      this.sway*=Math.exp(-delta*5.4);
      this.update(delta);
      this.render();
    }
    if(!this.raf&&this.host.isConnected&&this.moving)this.raf=requestAnimationFrame(this.draw);
  }
  get moving(){return this.update!==noop||(!this.media.matches&&!this.fallback)}
  animate(){this.stop();this.last=performance.now();if(this.moving)this.raf=requestAnimationFrame(this.draw)}
  stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0}
  detach(){this.serial++;this.stop();this.host.remove();this.onPause=noop;this.update=noop;this.run=null}
  destroy(){
    this.detach();this.media.removeEventListener?.('change',this.preference);this.disposed=true;this.observer.disconnect();
    for(const {group} of this.states.values())group.traverse(m=>m.geometry?.dispose());
    for(const mat of Object.values(this.shader||{}))mat.dispose();
    this.renderer?.dispose();
  }
  get image(){return this.fallback?this.host.querySelector('img'):this.canvas}
}
