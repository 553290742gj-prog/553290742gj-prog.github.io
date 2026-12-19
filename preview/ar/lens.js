// Projection and local camera sampling for both prototypes. Keep the WebGL
// canvas and the same animated scene used by the regular game on iOS.
import * as T from './three.module.min.js';
import {clip} from './viewer.js?v=46c93f32f7';
import {Surface} from './surface.js?v=46c93f32f7';

export function cover(ctx,video,w,h,mirror){
  const vw=video.videoWidth,vh=video.videoHeight;
  if(vw<2||vh<2||video.readyState<2)return false;
  const k=Math.max(w/vw,h/vh),sw=w/k,sh=h/k;
  ctx.save();
  if(mirror){ctx.translate(w,0);ctx.scale(-1,1)}
  ctx.drawImage(video,(vw-sw)*.5,(vh-sh)*.5,sw,sh,0,0,w,h);
  ctx.restore();
  return true;
}

function contact(board){
  // Elliptical foot shadow for Pato, rounded square for the wooden base.
  const art=document.createElement('canvas');art.width=art.height=256;
  const ctx=art.getContext('2d');
  for(let j=1;j<=22;j++){
    const t=j/22;
    ctx.fillStyle=board?'rgba(20,19,13,.022)':'rgba(18,17,13,.021)';
    ctx.beginPath();
    if(board){
      const d=9+t*24,r=22-14*t;
      ctx.moveTo(d+r,d);ctx.arcTo(256-d,d,256-d,256-d,r);
      ctx.arcTo(256-d,256-d,d,256-d,r);ctx.arcTo(d,256-d,d,d,r);ctx.arcTo(d,d,256-d,d,r);
      ctx.closePath();
    }else ctx.ellipse(128,128,127*(1-.64*t),121*(1-.8*t),0,0,Math.PI*2);
    ctx.fill();
  }
  const tex=new T.CanvasTexture(art);tex.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(board?5.95:3.38,board?5.95:2.12),
    new T.MeshBasicMaterial({transparent:true,map:tex,depthWrite:false,toneMapped:false}));
  mesh.rotation.x=-Math.PI/2;
  mesh.position.set(board?.032:0,board?-.514:-1.57,board?.064:.05);
  mesh.renderOrder=-1;
  return mesh;
}
export class Lens{
  constructor(room,video,board){
    this.room=room;this.video=video;this.board=board;
    this.camera=new T.PerspectiveCamera();
    this.shadow=contact(board);
    this.sample=document.createElement('canvas');
    this.ctx=this.sample.getContext('2d',{willReadFrequently:true,alpha:false});
    this.standby=true;this.yaw=0;this.zoom=1;this.mirror=false;this.last=0;
    room.scene.add(this.shadow);room.projection=this;
    this.reset();
  }
  get wide(){return this.room.host.clientWidth>this.room.host.clientHeight*1.14}
  reset(){
    this.tracker=null;this.zoom=1;this.yaw=0;this.last=0;
    const board=this.board,wide=this.wide;
    this.pos={x:wide?(this.standby?.286:board?.5:.484):.5,y:this.standby?(board?(wide?.55:.359):(wide?.77:.472)):(board?(wide?.495:.414):(wide?.735:.61)),scale:1,roll:0,tilt:0};
    this.room.angle=board?0:-.12;
  }
  size(){
    const {host}=this.room,w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return false;
    const k=Math.min(216/Math.min(w,h),404/Math.max(w,h));
    const x=4*Math.round(k*w/4),y=4*Math.round(k*h/4);
    if(this.sample.width!==x||this.sample.height!==y){
      this.sample.width=x;this.sample.height=y;
      if(this.tracker)this.tracker=null;
    }
    this.w=w;this.h=h;return true;
  }
  luma(){
    const {width:w,height:h}=this.sample;
    if(!cover(this.ctx,this.video,w,h,this.mirror))return null;
    const data=this.ctx.getImageData(0,0,w,h).data;
    const y=new Uint8Array(w*h);
    for(let i=0,j=0;i<y.length;i++,j+=4)y[i]=(77*data[j]+150*data[j+1]+29*data[j+2])>>>8;
    return y;
  }
  plant(){
    this.tracker=null;
    if(!this.size()||this.mirror)return false;
    const {width:w,height:h}=this.sample,p=this.pos;
    let gray;
    try{gray=this.luma()}catch{return false}
    const tracker=new Surface(w,h);
    if(!gray||!tracker.plant(gray,p.x*w,p.y*h))return false;
    this.base={...p};this.tracker=tracker;this.last=0;
    return true;
  }
  tick(time){
    if(!this.tracker||time-this.last<60)return '';
    this.last=time;
    try{
      if(!this.size())return '';
      // Mobile browser bars can change the crop without a device rotation.
      if(!this.tracker)return this.plant()?'':'lost';
      const gray=this.luma();
      if(!gray)return '';
      const estimate=this.tracker.track(gray);
      if(estimate){
        const {width,height}=this.sample;
        this.pos={x:estimate.x/width,y:estimate.y/height,
          scale:estimate.scale*this.base.scale,roll:estimate.roll+this.base.roll,
          tilt:estimate.tilt+this.base.tilt};
        const {x,y}=this.pos;
        if(x>.12&&x<.88&&y>.15&&y<.89)return '';
      }else if(this.tracker.failures<6)return '';
    }catch{ /* keep manual placement usable on restricted WebViews */ }
    this.tracker=null;return 'lost';
  }
  span(w,h){
    const {board,wide,standby:passive}=this;
    return passive?(wide?Math.min(w*.43,h*.67):Math.min(w*.71,h*.385)):
       board?(wide?Math.min(w*.48,h*.78):Math.min(w*.767,(h-372)*.776)):
             (wide?Math.min(w*.54,h*.68):Math.min(w*.64,h*.48));
  }
  place(x=this.pos.x,y=this.pos.y){
    // Leave the course, guide and controls clear of each other on the first
    // tap. After placement the user can frame the shot anywhere by dragging.
    const {host}=this.room,w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    const size=this.span(w,h),wide=this.wide;
    const fit=(a,v,b)=>a<=b?clip(v,a,b):(a+b)/2;
    const left=this.board?(wide?208:9):(wide?151:10);
    const right=this.board?left:(wide?98:10);
    const half=size*(this.board?.52:.576);
    const top=this.board?(wide?13:161)+size*.57:(wide?18:133)+size*.9;
    const bottom=this.board?(wide?61:281)+size*.43:(wide?78:198)+size*.045;
    this.pos.x=fit(left+half,x*w,w-right-half)/w;
    this.pos.y=fit(top,y*h,h-bottom)/h;
  }
  project(){
    const {room,board,camera:c,pos,wide}=this,w=room.host.clientWidth,h=room.host.clientHeight;
    if(!w||!h)return;
    const f=Math.max(w,h)*1.08,passive=this.standby;
    const span=this.span(w,h);
    const width=span*clip(pos.scale*this.zoom,.42,2.12);
    const elev=board?clip((passive?.72:1.02)+pos.tilt*.92,.46,1.34):clip(.195+pos.tilt*.58,.04,.66);
    const distance=f*(board?4.83:4.02)/width+(board?2.4*Math.cos(elev):.6);
    const ground=board?-.505:-1.57,yaw=board?(passive?.24:this.yaw):0;
    c.fov=2*Math.atan(.5*h/f)*180/Math.PI;c.aspect=w/h;c.near=.06;c.far=200;
    c.position.set(Math.sin(yaw)*distance*Math.cos(elev),ground+distance*Math.sin(elev),Math.cos(yaw)*distance*Math.cos(elev));
    c.up.set(0,1,0);c.lookAt(0,ground,0);c.rotateZ(pos.roll);
    c.updateProjectionMatrix();
    c.projectionMatrix.elements[8]=1-2*pos.x;
    c.projectionMatrix.elements[9]=2*pos.y-1;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    room.renderer.render(room.scene,c);
  }
  release(){
    const {room,shadow}=this;
    this.tracker=null;
    if(room.projection===this)room.projection=null;
    shadow.removeFromParent();shadow.geometry.dispose();shadow.material.map.dispose();shadow.material.dispose();
    this.sample.width=this.sample.height=1;
  }
}
