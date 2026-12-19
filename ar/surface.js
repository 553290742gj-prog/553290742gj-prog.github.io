// A small, on-device, monocular surface tracker for the camera play mode.
// A reference patch and its corner tracks stay in memory only for this placement.
// Relative pose, not metric depth. A blank surface is explicitly manual placement.
const limit=(x,a,b)=>Math.min(b,Math.max(a,x));
const copyPose=p=>({x:p.x,y:p.y,scale:p.scale,roll:p.roll,tilt:p.tilt});
function pyramid(luma,w,h){
  const levels=[{luma,w,h}];
  for(let k=1;k<3;k++){
    const prev=levels[k-1],src=prev.luma,stride=prev.w;
    w>>=1;h>>=1;
    const dst=new Uint8Array(w*h);
    for(let y=0,i=0;y<h;y++){
      let j=y*stride*2;
      for(let x=0;x<w;x++,j+=2){
        dst[i++]=(src[j]+src[j+1]+src[j+stride]+src[j+stride+1]+2)>>2;
      }
    }
    levels.push({luma:dst,w,h});
  }
  return levels;
}
// One well-conditioned corner per cell keeps foreground hands or a single line
// from accounting for all the matches. Ignore smooth and near-black regions.
function landmarks({luma,w,h},pose,radius){
  const points=[],side=Math.min(w,h),s=Math.max(10,Math.round(radius/4));
  const x0=Math.max(14,Math.round(pose.x-radius)),x1=Math.min(w-14,pose.x+radius);
  const y0=Math.max(14,Math.round(pose.y-radius*.83)),y1=Math.min(h-14,pose.y+radius*.83);
  for(let y=y0;y<y1;y+=s)for(let x=x0;x<x1;x+=s){
    let best=0,u,v;
    const yh=Math.min(y+s,y1),xh=Math.min(x+s,x1);
    for(let cy=y;cy<yh;cy+=2)for(let cx=x;cx<xh;cx+=2){
      let xx=0,xy=0,yy=0;
      for(let i=cy-2;i<=cy+2;i++)for(let t=0,k=i*w+cx-2;t<5;t++,k++){
        const dx=luma[k+1]-luma[k-1],dy=luma[k+w]-luma[k-w];
        xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;
      }
      const score=(xx*yy-xy*xy)/(xx+yy+1);
      if(score>best){best=score;u=cx;v=cy}
    }
    if(best>1050&&points.every(p=>(p.x-u)**2+(p.y-v)**2>36))
      points.push({x:u,y:v,score:best});
  }
  return points.sort((a,b)=>b.score-a.score).slice(0,46);
}
function sample(data,x,y,w){
  const a=Math.floor(x),b=Math.floor(y),i=b*w+a,fx=x-a,fy=y-b;
  const t=data[i]+fx*(data[i+1]-data[i]);
  return t+fy*(data[i+w]+fx*(data[i+w+1]-data[i+w])-t);
}
function template(lvl,pt,k){
  const {luma:data,w,h}=lvl,scale=1<<k;
  const u=(pt.x+.5)/scale-.5,v=(pt.y+.5)/scale-.5;
  if(u<5||v<5||u>=w-5||v>=h-5)return null;
  const a=new Float32Array(49*3);
  let sx=0,sy=0,mean=0;
  for(let y=v-3,i=0;y<=v+3;y++)for(let x=u-3;x<=u+3;x++){
    const m=sample(data,x,y,w);
    const dx=(sample(data,x+1,y,w)-sample(data,x-1,y,w))*.5;
    const dy=(sample(data,x,y+1,w)-sample(data,x,y-1,w))*.5;
    a[i++]=m;a[i++]=dx;a[i++]=dy;
    mean+=m;sx+=dx;sy+=dy;
  }
  let xx=0,xy=0,yy=0,variance=0;
  for(let i=0;i<a.length;i+=3){
    const m=a[i]-=mean/49,x=a[i+1]-=sx/49,y=a[i+2]-=sy/49;
    variance+=m*m;xx+=x*x;xy+=x*y;yy+=y*y;
  }
  const det=xx*yy-xy*xy;
  return det<18000?null:{a,xx:yy/det,xy:-xy/det,yy:xx/det,variance};
}
// Inverse compositional Lucas-Kanade, coarse to fine. Subtract the patch mean
// to tolerate exposure changes while the phone moves. Reject weak final patches.
function match(pt,levels,u,v){
  const px=u,py=v;
  let score=0;
  for(let k=2;k>=0;k--){
    const kernel=pt.kernels[k];
    if(!kernel){if(k===0)return null;continue}
    const {luma:d,w,h}=levels[k],s=1<<k;
    const {a,xx,xy,yy,variance}=kernel;
    let x=(u+.5)/s-.5,y=(v+.5)/s-.5;
    for(let step=0;step<7;step++){
      if(x<4||y<4||x>=w-4||y>=h-4){if(k===0)return null;break}
      let gx=0,gy=0,ss=0,mean=0,corr=0;
      for(let row=-3,i=0;row<=3;row++){
        const by=y+row,iy=by|0,fy=by-iy;
        let at=iy*w+(x|0)-3;const fx=x-(x|0);
        for(let col=0;col<7;col++,at++){
          const t=d[at]+fx*(d[at+1]-d[at]);
          const m=t+fy*(d[at+w]+fx*(d[at+w+1]-d[at+w])-t);
          const ref=a[i++],delta=ref-m;
          gx+=a[i++]*delta;gy+=a[i++]*delta;
          if(k===0){ss+=m*m;mean+=m;corr+=ref*m}
        }
      }
      if(!k)score=corr/Math.sqrt(Math.max(1,variance*(ss-mean*mean/49)));
      const dx=limit(xx*gx+xy*gy,-2,2),dy=limit(xy*gx+yy*gy,-2,2);
      x+=dx;y+=dy;
      if(dx*dx+dy*dy<.012)break;
    }
    u=(x+.5)*s-.5;v=(y+.5)*s-.5;
  }
  if(!Number.isFinite(u+v+score)||score<.72||Math.hypot(u-px,v-py)>39)return null;
  return {x:pt.x,y:pt.y,u,v,score};
}
const inside=(p,a,b,tx,ty,err)=>(a*p.x-b*p.y+tx-p.u)**2+(b*p.x+a*p.y+ty-p.v)**2<err;
// Vote on position, scale and in-plane rotation before refining the affine
// plane. A reflection, implausible scale step, or clustered features fail closed.
function fit(ps,origin,min){
  if(ps.length<min)return null;
  let count=0,best;
  const tolerance=10.24;
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
    const p=ps[i],q=ps[j],dx=q.x-p.x,dy=q.y-p.y,d=dx*dx+dy*dy;
    if(d<240)continue;
    const du=q.u-p.u,dv=q.v-p.v;
    const a=(du*dx+dv*dy)/d,b=(dv*dx-du*dy)/d;
    if(a*a+b*b<.47||a*a+b*b>2.1)continue;
    const tx=p.u-a*p.x+b*p.y,ty=p.v-a*p.y-b*p.x;
    let n=0;
    for(const r of ps)if(inside(r,a,b,tx,ty,tolerance))n++;
    if(n>count){count=n;best={a,b,tx,ty}}
    if(n===ps.length)break;
  }
  if(count<min||count<ps.length*.54)return null;
  const {a,b,tx,ty}=best;
  const good=ps.filter(r=>inside(r,a,b,tx,ty,tolerance));
  let x=0,y=0,u=0,v=0;
  for(const p of good){x+=p.x;y+=p.y;u+=p.u;v+=p.v}
  x/=count;y/=count;u/=count;v/=count;
  let xx=0,xy=0,yy=0,xu=0,xv=0,yu=0,yv=0;
  for(const p of good){
    const dx=p.x-x,dy=p.y-y,du=p.u-u,dv=p.v-v;
    xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;
    xu+=dx*du;xv+=dx*dv;yu+=dy*du;yv+=dy*dv;
  }
  const det=xx*yy-xy*xy;
  if(det<.04*(xx+yy)**2||xx+yy<225*count)return null;
  const A=(xu*yy-yu*xy)/det,B=(yu*xx-xu*xy)/det;
  const C=(xv*yy-yv*xy)/det,D=(yv*xx-xv*xy)/det;
  const sx=Math.hypot(A,C),sy=Math.hypot(B,D);
  if(A*D-B*C<.47||Math.max(sx/sy,sy/sx)>1.29)return null;
  const x0=origin.x-x,y0=origin.y-y;
  return {x:u+A*x0+B*y0,y:v+C*x0+D*y0,scale:origin.scale*sx,
    roll:origin.roll+Math.atan2(C-B,A+D),tilt:origin.tilt+Math.log(sy/sx),count,A,B,C,D};
}
export class Surface {
  constructor(w,h){
    this.w=w;this.h=h;this.failures=0;
    this.radius=Math.min(w,h)*.36;
  }
  plant(frame,x,y){
    const p={x,y,scale:1,roll:0,tilt:0};
    this.points=[];this.view=copyPose(p);this.failures=0;
    return this.capture(pyramid(frame,this.w,this.h),p);
  }
  capture(levels,origin){
    const points=landmarks(levels[0],origin,this.radius);
    for(const p of points)p.kernels=levels.map((l,k)=>template(l,p,k));
    const good=points.filter(p=>p.kernels[0]);
    if(good.length<9)return false;
    this.points=good;this.origin=copyPose(origin);
    this.last={...this.origin,A:1,B:0,C:0,D:1};
    return true;
  }
  track(frame){
    if(!this.points.length)return null;
    const images=pyramid(frame,this.w,this.h),o=this.origin,p=this.last;
    const pairs=[];
    for(const point of this.points){
      const dx=point.x-o.x,dy=point.y-o.y;
      const m=match(point,images,p.x+p.A*dx+p.B*dy,p.y+p.C*dx+p.D*dy);
      if(m)pairs.push(m);
    }
    const pose=fit(pairs,o,Math.max(7,Math.ceil(this.points.length*.29)));
    if(!pose||Math.hypot(pose.x-p.x,pose.y-p.y)>38||Math.abs(pose.roll-p.roll)>.22||
       Math.abs(Math.log(pose.scale/p.scale))>.22||pose.scale<.52||pose.scale>1.85){
      this.failures++;return null;
    }
    this.last=pose;this.failures=0;
    const smooth=this.view;
    const k=limit(Math.hypot(pose.x-smooth.x,pose.y-smooth.y)*.16,.37,.92);
    for(const key of ['x','y','scale','roll','tilt'])smooth[key]+=(pose[key]-smooth[key])*k;
    if(Math.abs(pose.roll-o.roll)>.12||Math.abs(Math.log(pose.scale/o.scale))>.13||
       Math.hypot(pose.x-o.x,pose.y-o.y)>this.radius*.44||pose.count<this.points.length*.43){
      this.capture(images,pose);
    }
    return smooth;
  }
}
