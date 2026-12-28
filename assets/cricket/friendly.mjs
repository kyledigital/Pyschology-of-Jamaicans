import {plan,hz} from './innings.mjs';

export const styles=['Medium','Spin','Quick'];
const integer=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
const formatCode=/^[A-HJ-NP-Z2-9]{10}$/;
export function roomCode(text){
 const code=typeof text==='string'?text.replace(/[\s-]/g,'').toUpperCase():'';
 return formatCode.test(code)?code:'';
}

// Both devices run the same physics. Only send a bowler's choice and the
// batter's timed gesture, never an asserted score or a wall-clock deadline.
// Ordered WebRTC packets carry the fixture and ball number to reject repeats.
export class Friendly{
 constructor(seat,send,change){
  this.seat=seat;this.send=send;this.change=change;
  this.game=0;this.turn=0;this.phase='lobby';this.reset();
 }
 reset(){
  this.totals=[0,0];this.outs=[0,0];this.balls=[];this.stock=[2,2,2];
  this.localReady=this.remoteReady=this.localHold=this.remoteHold=false;
 }
 get batter(){return (this.game+(this.turn<6?1:0))%2}
 get batting(){return this.batter===this.seat}
 get paused(){return this.localHold||this.remoteHold}
 get winner(){
  const delta=this.totals[0]-this.totals[1]||this.outs[1]-this.outs[0];
  return !delta?null:delta>0?0:1;
 }
 post(op,data={}){this.send({op,game:this.game,turn:this.turn,...data})}
 ready(local=true){
  if(!['lobby','swap','final'].includes(this.phase))return;
  const key=local?'localReady':'remoteReady';
  if(this[key])return;
  this[key]=true;
  if(local)this.post('ready');
  if(!this.localReady||!this.remoteReady)return this.change('ready');
  if(this.phase==='final'){this.game++;this.turn=0;this.reset()}
  this.localReady=this.remoteReady=false;
  this.stock=[2,2,2];this.next();
 }
 next(){
  this.delivery=this.run=null;
  this.resolved=this.localDone=this.remoteDone=false;
  this.phase='aim';this.change('aim');
 }
 hold(value,local=true){
  if(!['aim','flight','pending'].includes(this.phase)||typeof value!=='boolean')return;
  const key=local?'localHold':'remoteHold';
  if(this[key]===value)return;
  this[key]=value;
  if(local)this.post('hold',{value});
  this.change('hold');
 }
 bowl(kind,aim,local=true){
  if(this.phase!=='aim'||this.batting===local||local&&this.paused||
     !integer(kind,0,2)||!this.stock[kind]||!integer(aim,-100,100))return;
  this.stock[kind]--;
  this.delivery={kind,aim};
  this.run=plan(this.turn,null,null,this.delivery);
  this.phase=local?'pending':'flight';
  if(local)this.post('ball',this.delivery);
  else this.post('ack');
  this.change(local?'pending':'flight');
 }
 shot(value,local=true){
  if(this.phase!=='flight'||this.batting!==local||this.resolved||local&&this.paused)return;
  if(value!==null){
   if(!Array.isArray(value)||value.length!==3||!integer(value[0],0,Math.ceil(hz*this.run.finish))||
    !integer(value[1],-100,100)||!integer(value[2],0,100))return;
   this.run=plan(this.turn,value,null,this.delivery);
  }
  this.resolved=true;
  if(local)this.post('shot',{value});
  this.change('shot');
 }
 done(local=true){
  if(this.phase!=='flight'||!this.resolved||this[local?'localDone':'remoteDone'])return;
  if(local){
   this.localDone=true;
   this.totals[this.batter]+=this.run.runs;
   this.outs[this.batter]+=Number(this.run.out);
   this.balls.push(this.run.out?'W':this.run.runs);
   this.post('done');
  }else this.remoteDone=true;
  this.proceed();
 }
 proceed(){
  if(this.paused||!this.remoteDone||!this.localDone||this.phase!=='flight')return;
  this.turn++;
  if(this.turn%6===0){
   this.phase=this.turn===6?'swap':'final';this.change(this.phase);
  }else this.next();
 }
 packet(p){
  if(!p||typeof p!=='object'||p.game!==this.game||p.turn!==this.turn)return;
  switch(p.op){
   case 'ready':return this.ready(false);
   case 'ball':return this.bowl(p.kind,p.aim,false);
   case 'ack':
    if(this.phase==='pending'){this.phase='flight';this.change('flight')}
    break;
   case 'shot':return this.shot(p.value,false);
   case 'done':return this.done(false);
   case 'hold':this.hold(p.value,false);this.proceed();break;
  }
 }
}
