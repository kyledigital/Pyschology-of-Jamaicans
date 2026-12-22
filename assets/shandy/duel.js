import {ThrowRound} from './throw.js';
import {Round,lane} from './round.js';
import {clamp,mix,smooth} from './model.js';

export const perHalf=6;
export const heights=['low','body','high'];
const inRange=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
export const validShot=m=>heights.includes(m.kind)&&inRange(m.target,-1.12,1.12)&&inRange(m.power,0,1);
export const validCross=m=>inRange(m.x,-lane,lane)&&inRange(m.jump,0,1)&&inRange(m.duck,0,1);
// Friendly play. The thrower commits a trajectory. The receiver starts their
// own reaction window, then echoes the launch, moves and crossing in order.
// A slow connection can delay the replay, never shorten the dodge window.
export class Duel extends ThrowRound{
  constructor(emit,throwing,send,finish){
    super(emit);
    this.duel=true;this.throwing=throwing;this.finish=finish;
    this.post=(op,fields={})=>send({op,n:this.no,...fields});
  }
  start(){this.next()}
  next(){
    this.peerDone=false;this.crossing=null;this.locked=!!this.catching;
    this.lift=null;this.crouch=false;this.jump=this.duck=0;this.lastMove=-10;
    this.kind='body';this.charging=false;
    super.next();
  }
  hold(){
    if(!this.throwing||this.locked||!super.hold())return false;
    this.post('charge',{on:true});return true;
  }
  cancel(){
    if(!this.throwing||this.catching||!this.charging)return;
    super.cancel();this.post('charge',{on:false});
  }
  aim(x){if(this.throwing&&!this.locked)super.aim(x)}
  height(kind){
    if(this.throwing&&!this.locked&&this.stage==='aim'&&heights.includes(kind)){
      this.kind=kind;this.emit('height');
    }
  }
  input(action){
    if(this.throwing){super.input(action);return}
    this.move(action,true);
  }
  move(action,local){
    if(!['aim','wind','flight'].includes(this.stage))return;
    if(action==='left'||action==='right'){
      const dest=this.spot+(action==='left'?-1:1)*this.side;
      if(Math.abs(dest)>1){if(local)this.emit('edge');return}
      this.stepFrom=this.x;this.spot=dest;this.stepT=0;this.lastMove=this.clock;
      this.emit('step');
    }else if((action==='jump'||action==='duck')&&this.stage!=='aim'){
      Round.prototype.input.call(this,action);
    }else return;
    if(local)this.post('move',{action});
  }
  toss(){
    if(!this.throwing||this.locked||!this.charging||this.stage!=='aim')return;
    this.charging=false;this.locked=true;
    this.post('shot',{target:this.target,power:this.power,kind:this.kind});
    this.emit('toss');
  }
  launch(){
    this.charging=false;this.locked=true;this.stage='wind';this.clock=0;
    this.wind=mix(.31,.19,this.power);this.flight=mix(.50,.345,this.power);
    this.impact=this.wind+this.flight;this.lastMove=-10;
    if(!this.throwing)this.emit('wind');
  }
  packet(m){
    if(m.n!==this.no||this.stage==='finished')return;
    const ready=this.stage==='aim';
    if(!this.throwing&&ready){
      if(m.op==='charge'&&typeof m.on==='boolean'){
        this.charging=m.on;this.power=0;this.emit('notice');
      }else if(m.op==='shot'&&validShot(m)){
        this.target=m.target;this.power=m.power;this.kind=m.kind;
        this.launch();this.post('go');
      }
    }else if(this.throwing){
      if(m.op==='go'&&ready&&this.locked)this.launch();
      if(m.op==='move'&&!this.crossing)this.move(m.action,false);
      if(m.op==='cross'&&!this.crossing&&['wind','flight'].includes(this.stage)&&validCross(m))this.crossing=m;
    }
    if(m.op==='caught'&&['wind','flight','past','settle','waiting'].includes(this.stage)){
      this.peerDone=true;this.continueTurn();
    }
  }
  footwork(dt){
    const before=this.x,t=this.clock,air=this.lift===null?-10:t-this.lift;
    this.stepT=clamp(this.stepT+dt/.264);
    this.x=mix(this.stepFrom,this.spot*lane,smooth(this.stepT));
    this.velocity=(this.x-before)/dt;
    if(air>=0&&air<dt)this.emit('jump');
    if(air>=.69&&air<.69+dt)this.emit('land');
    const u=clamp(air/.69);this.jump=2.72*u*(1-u);
    const down=this.crouch&&t-this.impact<.17?1:this.lift!==null&&air<0?.42:0;
    this.duck+=(down-this.duck)*(1-Math.exp(-dt*19));
  }
  resolve(){
    if(this.throwing&&!this.crossing){this.clock=this.impact;return}
    if(!this.throwing)this.post('cross',{x:this.x,duck:this.duck,jump:this.jump});
    const player=this.throwing?this.crossing:this;
    // The same five in-game measurements reach all players. The leaderboard
    // recomputes tags from them without room codes or player identities.
    this.playEvidence=[this.kind,this.target,player.x,player.duck,player.jump];
    const step=Math.abs(player.x-this.target)>.42;
    const under=this.kind==='high'&&player.duck>.73,over=this.kind==='low'&&player.jump>.377;
    const tagged=!step&&!under&&!over;
    this.stage='past';this.gained=tagged?0:1;this.hit=tagged?1:0;
    this.reaction=tagged?-.78:1;this.skill=!step&&!tagged;
    if(tagged)this.tags++;else this.dodged++;
    this.emit(tagged?'tagged':'escaped');
  }
  update(dt){
    if(this.stage!=='waiting')super.update(dt);
  }
  completeTurn(){
    this.stage='waiting';this.post('caught');this.continueTurn();
  }
  continueTurn(){
    if(!this.peerDone||this.stage!=='waiting')return;
    if(this.no===perHalf){this.stage='finished';this.finish()}
    else this.next();
  }
}
