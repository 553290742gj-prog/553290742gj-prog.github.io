// Original P_Run.cs coordinates. The web version gates obstacles, not movement.
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const move=(a,b,d)=>a+clamp(b-a,-d,d);
const rails=[1.013,0,-1],gates=[.88,-.095,-.98],buoys=[.86,0,-.86];
export class Course{
  constructor(level){
    this.level=level;
    this.x=0;this.z=1.755;this.elapsed=0;
    this.signal=0;this.visualSpeed=0;this.rotation=0;this.tilt=0;this.jump=0;
    this.passed=0;this.entered=0;
    this.open=[0,0,0];this.boost=false;this.blocked=false;
  }
  get ratio(){return clamp((1.755-this.z)/3.562,0,1)}
  get done(){return this.z<=-1.80699}
  get side(){return this.passed>=3?0:this.passed%2===0?-1:1}
  step(dt,raw,target,steer,assist){
    if(this.done||dt<=0)return;
    // Cap long frames and split near a gate to avoid tunneling on slow mobiles.
    dt=Math.min(.12,dt);
    while(dt>1/60&&!this.done){this.advance(1/60,raw,target,steer,assist);dt-=1/60}
    if(!this.done)this.advance(dt,raw,target,steer,assist);
  }
  advance(dt,raw,target,steer,assist){
    const active=raw>0,ready=raw>=target;
    // 300→450 matches the small controller. Preserve the remaining headroom
    // of the 10-bit input and a visitor's custom threshold.
    const band=Math.min(150,(1023-target)/2);
    const pace=!active?0:!ready ? .16+.84*(raw/target)**1.8 :
      1+.75*Math.min(1,(raw-target)/band)+.25*Math.max(0,(raw-target-band)/(1023-target-band));
    this.boost=active;this.blocked=false;
    this.signal=move(this.signal,raw,dt*3160);
    this.tilt=move(this.tilt,steer,dt*5.3);
    this.visualSpeed=move(this.visualSpeed,.368*pace,dt*(active?2.9:3.6));
    const dz=active?this.visualSpeed*dt:0;
    if(active||this.ratio>0)this.elapsed+=dt;
    const i=this.passed;
    if(this.level===0){
      if(active)this.x=clamp(this.x+steer*dt*.815,-.48,.48);
      const before=this.z,contact=rails[i]+.375;
      if(i<3&&this.z-dz<=contact){
        if(this.z>contact)this.z=contact;
        else if(ready)this.z-=dz;
        this.blocked=!ready;
      }else this.z-=dz;
      this.jump=0;
      if(i<3){
        const offset=(this.z-rails[i])/.375;
        this.jump=Math.max(0,(.254+.058*i)*(1-offset*offset));
        if(this.z<=rails[i]-.375)this.passed++;
      }
      this.rotation+=(before-this.z)/.179;
    }else if(this.level===1){
      const bump=gates[i]+.394;
      if(i<3&&this.z-dz<=bump){
        this.blocked=true;
        // First touch the gate, then push, then drive. Never share the
        // impact step with the opening step, even on a slow device.
        if(this.z>bump)this.z=bump;
        else if(ready)this.open[i]=Math.min(1,this.open[i]+dt*pace/.88);
        if(this.open[i]>=1){this.passed++;this.blocked=false}
      }else this.z-=dz;
    }else{
      if(active){
        if(assist&&Math.abs(steer)<.05)this.x=move(this.x,this.side*.738,dt*1.51);
        else this.x=clamp(this.x+steer*dt*1.23,-.998,.998);
      }
      const entry=buoys[i]+.538;
      if(i<3&&this.z-dz<=entry){
        const s=this.side;
        if(this.entered>i)this.x=s*Math.max(.553,s*this.x);
        this.blocked=!ready||this.x*s<.55;
        if(this.z>entry)this.z=entry;
        else if(!this.blocked){this.entered=i+1;this.z-=dz}
        if(this.z<=buoys[i]-.315)this.passed++;
      }else this.z-=dz;
    }
    if(this.blocked)this.visualSpeed=0;
    this.z=Math.max(-1.807,this.z);
  }
}
