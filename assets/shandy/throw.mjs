import {Round,lane,throws} from './round.mjs';
import {clamp,mix,smooth} from './math.mjs';

// In Throw the player takes over at each catch. The runner has an independent
// footwork clock. It never reads the aim or changes its mind after a release.
export class ThrowRound extends Round{
  reset(){
    super.reset();
    this.throwing=true;
    this.side=-1;this.shooter=1;this.throwers=[-1.04,0];
    this.tags=0;this.target=0;this.precise=false;this.gained=0;
    this.charging=false;this.power=0;this.impact=1;
    this.direction=1;this.stride=0;this.wait=0;this.lean=0;
  }
  start(){this.reset();this.next()}
  next(){
    this.no++;
    this.shooter=this.no%2;this.side=1-2*this.shooter;
    this.receiveFrom=this.throwers[1-this.shooter];
    this.stage='aim';this.clock=0;this.power=0;this.target=0;
    this.wait=this.no===1?2.5:.32;
    this.emit('aim');
  }
  aim(x){
    if(this.stage==='aim')this.target=Math.max(-1.12,Math.min(1.12,x));
  }
  input(action){
    if(this.stage!=='aim'||!['left','right'].includes(action))return;
    const sign=action==='left'?this.side:-this.side;
    this.aim(lane*Math.max(-1,Math.min(1,Math.round(this.target/lane)+sign)));
  }
  hold(){
    if(this.stage!=='aim'||this.charging)return false;
    this.charging=true;this.emit('load');return true;
  }
  cancel(){
    if(!this.charging)return;
    this.charging=false;this.power=0;this.emit('aim');
  }
  toss(){
    if(!this.charging||this.stage!=='aim')return;
    this.charging=false;this.clock=0;this.stage='wind';
    this.wind=mix(.20,.115,this.power);
    this.flight=mix(.45,.292,this.power);
    this.impact=this.wind+this.flight;
    this.emit('toss');
  }
  footwork(dt){
    const before=this.x;
    this.lean=0;
    if(this.stepT===1){
      this.wait-=dt;
      if(this.stage!=='past' && this.stage!=='settle'){
        const toward=this.spot!==0?-this.spot:this.stride%6===4?-this.direction:this.direction;
        // A small weight shift telegraphs which way the runner is about to step.
        this.lean=toward*smooth(1-this.wait/.24);
        if(this.wait<=0){
          this.direction=toward;this.spot+=toward;
          this.stepFrom=this.x;this.stepT=0;this.stride++;
          this.emit('step');
        }
      }
    }
    if(this.stepT<1){
      const pace=(this.no-1)/(throws-1);
      this.stepT=clamp(this.stepT+dt/mix(.50,.315,pace));
      this.lean=this.direction*(1-smooth(this.stepT*2.5));
      this.x=mix(this.stepFrom,this.spot*lane,smooth(this.stepT));
      if(this.stepT===1)this.wait=mix(.91,.39,pace)+(this.spot===0?-.12:.08);
    }
    this.velocity=(this.x-before)/dt;
  }
  resolve(){
    const gap=Math.abs(this.target-this.x);
    this.stage='past';
    this.precise=gap<=.165;
    if(gap<=.42){
      this.tags++;this.streak++;this.longest=Math.max(this.longest,this.streak);
      this.gained=100+(this.precise?25:0)+Math.min(5,this.streak-1)*10;
      this.points+=this.gained;this.hit=1;this.reaction=1;
      this.emit('tag');
    }else{
      this.streak=0;this.gained=0;this.reaction=-.6;
      this.emit('miss');
    }
  }
  completeTurn(){
    if(this.no===throws){this.stage='finished';this.emit('finish')}
    else this.next();
  }
  update(dt){
    if(this.stage==='idle'||this.stage==='finished')return;
    this.clock+=dt;
    this.hit=Math.max(0,this.hit-dt*2.5);
    this.reaction*=Math.exp(-dt*2.6);
    this.footwork(dt);
    if(this.stage==='aim'){
      if(this.charging)this.power=clamp(this.power+dt/.57);
      return;
    }
    const elapsed=this.clock-this.wind,receiver=1-this.shooter;
    if(this.stage==='wind'&&elapsed>=0){
      this.stage='flight';this.emit('release');
    }
    if(this.stage==='flight'||this.stage==='past'){
      this.throwers[receiver]=mix(this.receiveFrom,this.receiveTo,smooth(elapsed/(this.flight*1.85)));
      if(this.stage==='flight'&&this.clock>=this.impact)this.resolve();
      if(elapsed>=2*this.flight){this.stage='settle';this.emit('catch')}
    }
    if(this.stage==='settle'){
      // Step in with the carton before changing ends so the new sightline is steady.
      const step=smooth((elapsed-2*this.flight)/.62);
      this.throwers[receiver]=mix(this.receiveTo,0,step);
      this.throwers[this.shooter]=mix(0,this.side*1.04,step);
      if(step===1)this.completeTurn();
    }
  }
}
