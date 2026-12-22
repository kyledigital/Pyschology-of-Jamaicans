import {Duel,validShot,validCross} from './duel.js';

export const colours=['Red','Gold','Blue'];
export const numbers=['23','07','12'];
const breaks=['ready','swap','pause','result'];
const actions=['left','right','jump','duck'];

// The same three players move to new positions at each break. A rematch
// starts one place farther round, so everyone gets to open a game.
export function positions(leg,n=1){
  const first=(leg+Math.floor(leg/3))%3,other=(first+2)%3;
  return {first,middle:(first+1)%3,active:n%2?first:other,receiver:n%2?other:first};
}

class ThreeWayRound extends Duel{
  constructor(emit,seat,leg,post,finish){
    super(emit,seat!==positions(leg).middle,post,finish);
    this.trio=true;this.seat=seat;this.leg=leg;
    this.first=positions(leg).first;
  }
  next(){
    this.roles=positions(this.leg,this.no+1);
    this.catching=this.seat===this.roles.receiver;
    super.next();
  }
  packet(m){
    if(m.n!==this.no)return;
    // Both ends see the same pass. Only the dodger starts the reaction
    // clock and reports where they were when the box crossed the line.
    if(this.catching&&this.stage==='aim'){
      if(m.op==='shot'){
        this.target=m.target;this.kind=m.kind;this.power=m.power;
        this.emit('incoming');return;
      }
      if(m.op==='charge'){
        this.charging=m.on;this.power=0;this.emit('notice');return;
      }
    }
    super.packet(m);
  }
}

// The host appoints seats using channel identity, never a seat claimed by
// a guest. Only the host can advance the box or start, pause or resume play.
export class Trio{
  constructor(room,seat){
    this.room=room;this.seat=seat;this.totals=[0,0,0];
    this.readySeats=new Set();this.caught=new Set();this.phase='aim';
  }
  get round(){return this.room.round}
  get roles(){return positions(this.room.leg,this.round?.no||1)}
  get best(){return Math.max(...this.totals)}
  score(tagged){
    const {active,middle}=this.roles;
    const winner=tagged?active:middle;
    this.history.push(this.round.playEvidence);this.totals[winner]++;
    return winner;
  }
  intermission(){
    const r=this.room,index=r.leg%3,roles=positions(r.leg);
    this.readySeats.clear();this.localReady=false;
    const middle=this.seat===roles.middle,first=this.seat===roles.active;
    const title=middle?'In the middle!':first?'You throw first':'You throw second';
    const tip=middle?'Swipe or tap to dodge. Jump low throws and duck high ones.':
      (first?'':'Catch automatically, then throw back. ')+'Slide on Throw to aim. Hold for speed and lift.';
    if(!r.leg||index){
      r.show(index?'swap':'ready',title,tip,index?'Ready for round '+(index+1):'Ready');
      r.note('Round '+(index+1)+' of 3 · '+colours[roles.middle]+' dodges six throws');
      return;
    }
    const winners=colours.filter((_,i)=>this.totals[i]===this.best);
    const mine=this.totals[this.seat]===this.best;
    const headline=winners.length===3?'Three-way tie!':winners.length>1?(mine?'Joint first!':'Tie for first!'):mine?'You win!':winners[0]+' wins!';
    window.YardLegends?.finish('trio',this.totals[this.seat],[this.seat,(r.leg/3-1)%3,this.history],'room-note');
    r.show('result',headline,'18 throws, three turns in the middle. '+colours[roles.first]+' throws first in the rematch.','Rematch');
  }
  ready(){
    const r=this.room;
    if(this.localReady||!r.link||!breaks.includes(r.view))return;
    r.ui.listen();this.localReady=true;r.lockReady();
    this.request({op:'ready',pause:r.pauseNo});
  }
  pause(){
    if(this.room.view==='play')this.request({op:'pause',pause:this.room.pauseNo});
  }
  request(data){
    const m={...data,leg:this.room.leg};
    if(this.seat===0)this.route(m,0);
    else this.room.link?.send(m);
  }
  receive(m,from){
    if(m.leg!==this.room.leg)return;
    if(this.seat===0)this.route(m,from);
    else if(from===0)this.apply(m);
  }
  broadcast(data,except){
    const m={...data,leg:this.room.leg};
    // Send to guests before local delivery. A local dodger can immediately
    // acknowledge a shot and the catcher must receive those in order.
    this.room.link?.send(m,except);
    if(except!==0&&this.room.link)this.apply(m);
  }
  route(m,from){
    const r=this.room;
    if(m.op==='ready'&&breaks.includes(r.view)&&m.pause===r.pauseNo){
      if(this.readySeats.has(from))return;
      this.readySeats.add(from);
      if(this.readySeats.size<3){
        this.broadcast({op:'readyCount',count:this.readySeats.size});return;
      }
      this.readySeats.clear();
      this.broadcast({op:'start'});
      this.advanceIfCaught();
      return;
    }
    if(m.op==='pause'&&r.view==='play'&&m.pause===r.pauseNo){
      this.readySeats.clear();this.broadcast({op:'pause',by:from});return;
    }
    // Let in-flight messages finish the handshake during a pause. Do not
    // turn the camera or unlock another throw until all three resume.
    if(!['play','pause'].includes(r.view)||!this.round||m.n!==this.round.no)return;
    const {active,middle}=this.roles;
    const relay=fields=>this.broadcast({op:m.op,n:m.n,...fields},from);
    if(m.op==='caught'&&this.phase==='cross'){
      this.caught.add(from);this.advanceIfCaught();return;
    }
    if(from===active&&this.phase==='aim'){
      if(m.op==='charge'&&typeof m.on==='boolean')relay({on:m.on});
      if(m.op==='shot'&&validShot(m)){
        this.phase='shot';relay({kind:m.kind,target:m.target,power:m.power});
      }
    }else if(from===middle){
      if(m.op==='move'&&actions.includes(m.action)&&this.phase!=='cross')relay({action:m.action});
      if(m.op==='go'&&this.phase==='shot'){this.phase='go';relay({})}
      if(m.op==='cross'&&this.phase==='go'&&validCross(m)){
        this.phase='cross';relay({x:m.x,jump:m.jump,duck:m.duck});
      }
    }
  }
  advanceIfCaught(){
    if(this.room.view!=='play'||this.caught.size!==3)return;
    this.caught.clear();this.phase='aim';
    this.broadcast({op:'advance',n:this.round.no});
  }
  apply(m){
    const r=this.room;
    if(m.op==='readyCount'){
      if(breaks.includes(r.view))r.note(m.count+' of 3 ready'+(this.localReady?' · Waiting for friends…':''));
      return;
    }
    if(m.op==='start'){
      if(!breaks.includes(r.view)||!this.localReady)return;
      const resume=r.view==='pause';
      r.view='play';
      if(!resume){
        if(r.leg%3===0){this.history=[];this.totals.fill(0);window.YardLegends?.begin();window.LearnAnalytics?.start('trio');}
        r.round=new ThreeWayRound(r.ui.event,this.seat,r.leg,p=>this.request(p),()=>{
          r.leg++;r.pauseNo=0;
          r.ui.finish(this.totals[this.seat]===this.best);
          this.intermission();
        });
      }
      r.ui.play(r.round,resume);
      if(document.hidden)this.pause();
      return;
    }
    if(m.op==='pause'&&r.view==='play'){
      r.pauseNo++;this.localReady=false;
      r.show('pause','Time out',(m.by===this.seat?'You':colours[m.by])+' paused the game. All three tap Resume to keep playing.','Resume');
      return;
    }
    if(!['play','pause'].includes(r.view)||!this.round)return;
    if(m.op==='advance')this.round.packet({op:'caught',n:m.n});
    else if(['charge','move','shot','go','cross'].includes(m.op))this.round.packet(m);
  }
}
