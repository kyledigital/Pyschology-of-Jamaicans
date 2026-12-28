// The game clock is separate from rendering. Each windup fixes a target before
// any player input. The other thrower moves to intercept the straight pass.
import {clamp,mix,smooth} from './math.mjs';

export const throws=12, lane=.98;
export const cues={
  body:['Straight at you','Step aside'],
  high:['High box','Duck'],
  low:['Low box','Jump']
};
export class Round{
  constructor(emit){
    this.emit=emit;this.reset();
  }
  reset(){
    this.no=0;this.points=0;this.dodged=0;this.streak=0;this.longest=0;this.close=0;this.skill=false;
    this.lives=3;this.x=0;this.spot=0;this.velocity=0;this.stepStart=-1;this.stepFrom=0;this.stepT=1;
    this.throwers=[-.35,.12];this.clock=0;this.reaction=0;this.hit=0;
    this.side=1;this.shooter=0;this.stage='idle';this.duck=0;this.jump=0;this.lift=null;this.crouch=false;
    this.kind='body';
  }
  start(){
    this.reset();this.pattern=['body','low','high'];
    for(let j=0;j<3;j++){
      const block=['body','low','high'];
      for(let k=2;k>0;k--){
        const r=Math.floor(Math.random()*(k+1));[block[k],block[r]]=[block[r],block[k]];
      }
      if(this.pattern.at(-1)===block[0])block.reverse();
      this.pattern.push(...block);
    }
    this.next();
  }
  next(){
    const idx=this.no++;
    this.kind=this.pattern[idx];this.shooter=idx%2;this.side=1-2*this.shooter;
    this.wind=1.16-.047*idx+(idx===0?.34:0);this.flight=.63-.016*idx;
    this.prepare?.();
    this.target=this.spot*lane;this.aimFrom=this.throwers[this.shooter];
    this.aimTo=this.target+(.24*Math.sin(this.no*4.92)-.15)*this.side;
    this.receiveFrom=this.receiveTo=this.throwers[1-this.shooter];
    this.impact=this.wind+this.flight;
    this.stepStart=-1;this.stepFrom=this.x;this.clock=0;this.stage='wind';this.lastMove=-10;this.lift=null;this.crouch=false;
    this.emit('wind');
  }
  input(action){
    if(!['wind','flight'].includes(this.stage))return;
    if(action==='left'||action==='right'){
      const dir=(action==='left'?-1:1)*this.side;
      const dest=this.spot+dir;
      if(Math.abs(dest)>1){this.emit('edge');return}
      this.stepFrom=this.x;this.stepStart=this.clock;
      this.spot=dest;this.lastMove=this.clock;this.emit('step');
    }else if(action==='jump'){
      if(this.lift!==null)return;
      this.crouch=false;
      // Pressing early loads a spring. Takeoff is timed to the approaching carton.
      this.lift=Math.max(this.clock,this.impact-.345);
      this.lastMove=this.clock;this.emit('load');
    }else if(action==='duck'){
      if(this.lift!==null&&this.clock>=this.lift)return;
      this.lift=null;this.crouch=true;this.lastMove=this.clock;this.emit('duck');
    }
  }
  update(dt){
    if(this.stage==='idle'||this.stage==='finished')return;
    this.clock+=dt;
    this.hit=Math.max(0,this.hit-dt*2.4);
    this.reaction*=Math.exp(-2.6*dt);
    const t=this.clock,after=t-this.impact;
    const prevX=this.x;
    this.stepT=clamp((t-this.stepStart)/.264);
    this.x=mix(this.stepFrom,this.spot*lane,smooth(this.stepT));
    this.velocity=(this.x-prevX)/dt;
    const takeoff=this.lift===null?-10:t-this.lift;
    if(takeoff>=0&&takeoff<dt)this.emit('jump');
    if(takeoff>=.69&&takeoff<.69+dt)this.emit('land');
    const u=clamp(takeoff/.69);
    this.jump=2.72*u*(1-u);
    const down=this.crouch&&after<.17?1:this.lift!==null&&takeoff<0?.42:0;
    this.duck+= (down-this.duck)*(1-Math.exp(-dt*19));
    if(this.stage==='settle'){
      if(after>(this.recovery??1.10)){
        if(!this.lives||(!this.survival&&this.no===throws)){this.stage='finished';this.emit('finish')}
        else this.next();
      }
      return;
    }
    this.throwers[this.shooter]=mix(this.aimFrom,this.aimTo,smooth(t/(.66*this.wind)));
    if(this.stage==='wind'&&t>=this.wind){
      this.stage='flight';this.emit('release');
    }
    if(this.stage==='flight'||this.stage==='past'){
      this.throwers[1-this.shooter]=mix(this.receiveFrom,this.receiveTo,smooth((t-this.wind)/(this.flight*1.76)));
      if(after>=0&&this.stage==='flight')this.resolve();
      if(this.stage==='past'&&after>=this.flight){
        this.stage='settle';if(this.part!==1)this.side*=-1;this.emit('catch');
      }
    }
  }
  resolve(){
    // Sample where the box crosses the dodger's plane, not at the end of its arc.
    this.stage='past';
    const gap=Math.abs(this.x-this.target),step=gap>.42;
    const skill=(this.kind==='high'&&this.duck>.73)||(this.kind==='low'&&this.jump>.377);
    this.skill=skill&&!step;
    const success=step||skill;
    this.reaction=success?1:-.78;
    this.near=success&&((gap>.42&&gap<.77)||this.impact-this.lastMove<.21);
    if(!success){
      this.streak=0;this.lives--;this.hit=1;this.gained=0;
    }else{
      this.streak++;this.dodged++;if(this.near)this.close++;
      this.longest=Math.max(this.streak,this.longest);
      this.gained=100+(skill&&!step?50:0)+(this.near?25:0)+Math.min(5,this.streak-1)*10;
      this.gained+=this.bonus?.()??0;
      this.points+=this.gained;
    }
    this.emit(success?'clear':'hit');
  }
}
