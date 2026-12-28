import {Round,lane} from './round.mjs';

// Replay uses the same seed and 120 Hz game clock as the yard, independent of rendering.
const kinds=['body','low','high'];
export class Survival extends Round{
  get survival(){return true}
  reset(){
    super.reset();
    this.wing=0;this.number=0;this.speed=1;this.part=0;this.pumping=false;this.trick=false;
    this.action=null;this.pairs=0;this.reads=0;this.pattern=[];
  }
  random(){
    this.rng=(Math.imul(1664525,this.rng)+1013904223)>>>0;
    return this.rng/4294967296;
  }
  start(seed=Math.floor(Math.random()*4294967296)){
    this.reset();this.seed=this.rng=seed;this.next();
  }
  next(){
    const second=this.part===1;
    if(!second){
      this.number++;
      this.speed=1+Math.floor((this.number-1)/3);
      const slot=(this.number-1)%3;
      // Every set has one surprise after the first three warm-up throws.
      if(slot===0){
        this.fakeSlot=this.speed>=2?Math.floor(this.random()*3):-1;
        this.doubleSlot=this.speed>=3?(this.fakeSlot+1+Math.floor(this.random()*2))%3:-1;
      }
      this.part=slot===this.doubleSlot?1:0;
      this.trick=slot===this.fakeSlot;
      this.firstClean=false;
    }else{
      this.part=2;this.trick=false;
    }
    // At each end a partner joins after warm-up. Doubles always cross the yard.
    this.wing=this.speed===1?0:second?-this.wing:this.random()<.5?-1:1;
    const previous=this.kind;
    const options=kinds.filter(k=>k!==previous);
    const pick=this.number<=3?kinds[this.number-1]:
      second||this.random()<.72?options[Math.floor(this.random()*2)]:kinds[Math.floor(this.random()*3)];
    this.pattern[this.no]=pick;
    this.pumping=this.trick;
    this.readFake=false;this.action=null;
    super.next();
  }
  prepare(){
    this.shooter=(this.number-1)%2;this.side=1-2*this.shooter;
    const pace=Math.pow(.79,this.speed-1);
    this.wind=(this.part===2?.29+.17*pace:.39+.65*pace)+(this.number===1?.32:0);
    this.flight=.40+.20*pace;
    this.recovery=this.part===1?this.flight+.065:.64+.33*pace;
    if(this.pumping){
      this.realKind=this.kind;
      this.kind=kinds.filter(k=>k!==this.realKind)[Math.floor(this.random()*2)];
      this.realWind=this.wind*.78;
      this.wind=.39+.21*pace;
    }
  }
  input(action){
    if(this.action||!['wind','flight'].includes(this.stage))return;
    const spot=this.spot;
    super.input(action);
    if(spot!==this.spot||action==='duck'||action==='jump')this.action=action;
  }
  update(dt){
    if(this.pumping&&this.stage==='wind'&&this.clock+dt>=this.wind){
      // No collision on a pump. Re-aim at the committed lane and give a fresh cue.
      this.readFake=!this.action;this.pumping=false;this.kind=this.realKind;
      this.wing=-this.wing;
      this.wind=this.realWind;this.impact=this.wind+this.flight;this.clock=0;
      this.target=this.spot*lane;this.aimFrom=this.throwers[this.shooter];
      this.aimTo=this.target-.16*this.side;
      this.stepStart=0;this.stepFrom=this.x;this.lift=null;this.crouch=false;
      this.lastMove=-10;this.action=null;this.emit('fake');this.emit('wind');
    }
    // From level two the thrower follows committed steps until the release.
    // Mark the real target consistently in the scene and the server replay.
    if(this.speed>1&&this.stage==='wind'){
      this.target=this.spot*lane;this.aimTo=this.target-.16*this.side;
      if(!this.pumping&&this.clock+dt>=this.wind){
        if(this.action==='left'||this.action==='right')this.action=null;
      }
    }
    super.update(dt);
  }
  bonus(){
    let bonus=this.streak%5===0?100:0;
    if(this.readFake){this.reads++;bonus+=50}
    if(this.part===1)this.firstClean=true;
    if(this.part===2&&this.firstClean){this.pairs++;bonus+=100}
    return bonus;
  }
}
