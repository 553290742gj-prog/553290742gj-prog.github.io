// Same coordinates and thresholds as P_Run.cs. Input units are simulated.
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
    const active=raw>=target, power=clamp((raw-target)/(1023-target),0,1);
    this.boost=active;this.blocked=false;
    this.signal=move(this.signal,raw,dt*3160);
    this.tilt=move(this.tilt,steer,dt*5.3);
    this.visualSpeed=move(this.visualSpeed,active?.368+.16*power:0,dt*(active?1.63:2.9));
    let dz=active?this.visualSpeed*dt:0;
    if(active||this.ratio>0)this.elapsed+=dt;
    if(this.level===0){
      if(active)this.x=clamp(this.x+steer*dt*.815,-.48,.48);
      this.z-=dz;this.jump=0;this.passed=0;
      for(let i=0;i<3;i++){
        const offset=(this.z-rails[i])/.375;
        this.jump=Math.max(this.jump,(.254+.058*i)*(1-offset*offset));
        if(this.z<rails[i]-.145)this.passed++;
      }
      this.rotation+=dz/.179;
    }else if(this.level===1){
      this.z-=dz;
      for(let i=0;i<3;i++){
        const bump=gates[i]+.394;
        if(this.open[i]>=1||this.z>bump)continue;
        this.z=bump;this.blocked=true;
        if(active)this.open[i]=Math.min(1,this.open[i]+dt*(1+power*.44));
        if(this.open[i]>=1){this.passed=i+1;this.blocked=false}
        break;
      }
    }else{
      if(active){
        if(assist&&Math.abs(steer)<.05)this.x=move(this.x,this.side*.738,dt*1.51);
        else this.x=clamp(this.x+steer*dt*1.23,-.998,.998);
      }
      if(this.passed<3&&this.z-dz<buoys[this.passed]+.538&&this.z>buoys[this.passed]-.315){
        const s=this.side;
        if(this.entered>this.passed)this.x=s*Math.max(.553,s*this.x);
        else if(this.x*s<.55){this.blocked=true;this.z=buoys[this.passed]+.538;dz=0}
        else this.entered=this.passed+1;
      }
      this.z-=dz;
      if(this.passed<3&&this.z<buoys[this.passed]-.315)this.passed++;
    }
    this.z=Math.max(-1.807,this.z);
  }
}
