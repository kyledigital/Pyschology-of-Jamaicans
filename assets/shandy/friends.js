import {yardLink,roomCode} from './yard-link.js';
import {Duel,perHalf} from './duel.js';

const $=s=>document.querySelector(s);
const display=id=>id.slice(0,5)+' '+id.slice(5);
const explain='Six throws each. Tag your friend or dodge the box to earn a point. Swap roles at halftime.';
const invitation=code=>location.origin+location.pathname+'#friend='+code;

// The lobby and scorecard share one view. No nickname, account, public
// scores or saved room information. A new visitor must explicitly join.
export class Friends{
  constructor(ui){
    this.ui=ui;
    $('#create-room').onclick=()=>this.connect('');
    $('#join-form').onsubmit=e=>{
      e.preventDefault();
      const input=$('#join-code'),id=roomCode(input.value);
      if(!id){
        this.note('Enter all 10 letters and numbers from the invite.');
        input.setAttribute('aria-invalid','true');input.focus();return;
      }
      this.connect(id);
    };
    $('#join-code').oninput=e=>{e.target.removeAttribute('aria-invalid');this.note('')};
    $('#room-ready').onclick=()=>this.ready();
    $('#room-exit').onclick=()=>this.leave();
    $('#copy-room').onclick=()=>this.invite(false);
    $('#share-room').onclick=()=>this.invite(true);
    window.addEventListener('pagehide',()=>{if(this.link)this.leave()});
  }
  note(text){$('#room-status').textContent=text}
  show(view,title,description,action){
    this.view=view;
    this.ui.menu();
    const heading=$('#room-title');
    heading.textContent=title;
    $('#room-note').textContent=description;
    $('#room-entry').hidden=view!=='entry';
    $('#room-invite').hidden=view!=='invite';
    $('#invite-link').hidden=true;
    $('#duel-score').hidden=!['ready','pause','result','swap'].includes(view);
    $('#my-total').textContent=this.mine||0;$('#their-total').textContent=this.theirs||0;
    $('#room-ready').hidden=!action;$('#room-ready').disabled=false;
    $('#room-ready').textContent=action||'';
    $('#room-exit').textContent=this.link?'Leave room':'Back to solo';
    this.note('');
    $('#yard-room').scrollTop=0;
    heading.focus({preventScroll:true});
  }
  enter(code=''){
    this.drop();
    this.mine=this.theirs=0;
    $('#join-code').removeAttribute('aria-invalid');
    const id=roomCode(code);
    $('#join-code').value=id?display(id):'';
    this.show('entry',id?'You’re invited!':'Play a friend',id?'Tap Join room to play. '+explain:explain);
    $('#create-room').hidden=!!id;
    $('#join-form label').textContent=id?'Your friend’s room code':'Have a room code?';
    if(code&&!id)this.note('That code looks incomplete. Ask for another invite.');
  }
  async invite(share){
    if(this.view!=='invite')return;
    const url=invitation(this.id),link=this.link;
    try{
      if(share)await navigator.share({title:'Dandy Shandy',text:'Think you can dodge my throw? Join my yard!',url});
      else await navigator.clipboard.writeText(url);
      if(link===this.link&&this.view==='invite')this.note(share?'Waiting for your friend…':'Link copied. Send it to your friend.');
    }catch(e){
      if(e.name==='AbortError'||link!==this.link||this.view!=='invite')return;
      const input=$('#invite-link');input.hidden=false;input.value=url;
      input.focus();input.select();this.note('Copy the link or send the room code.');
    }
  }
  connect(id){
    if(this.view!=='entry')return;
    this.host=!id;this.leg=0;this.pauseNo=0;this.mine=this.theirs=0;this.round=null;
    this.link=yardLink(id,{
      waiting:code=>{
        this.id=code;
        this.show('invite','Invite a friend','Send the link or share this room code. Keep the yard open while they join.');
        $('#room-code').textContent=display(code);
        $('#share-room').hidden=typeof navigator.share!=='function';
        this.note('Waiting for a friend · Code lasts 5 minutes');
        $('#local-room-note').hidden=!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
      },
      pairing:()=>this.show('connecting','Friend found','Connecting both screens…'),
      open:()=>this.intermission(),
      receive:packet=>this.receive(packet),
      error:message=>this.failed(message)
    });
    this.show('connecting',id?'Joining the yard':'Opening the yard',id?'Looking for your friend…':'Making a room for two…');
  }
  drop(){
    this.link?.send({op:'leave'});this.link?.close();this.link=null;
    this.id='';this.round=null;
  }
  leave(){
    this.drop();this.view='';this.ui.home();
  }
  failed(message){
    const finished=this.view==='result';
    this.drop();
    if(finished){
      this.note('Your friend left the yard.');$('#room-ready').hidden=true;
      $('#room-exit').textContent='Back to solo';
    }else this.show('error','Match offline',message,'Try again');
  }
  get throwing(){
    // Alternate first thrower on rematches.
    return this.host===([0,3].includes(this.leg%4));
  }
  intermission(){
    this.localReady=this.peerReady=false;
    const first=this.throwing?'You throw first':'You dodge first';
    const tip=this.throwing?'Pick a height. Slide on Throw to aim, hold for speed and lift.':'Swipe or tap to step aside. Jump a low throw or duck a high one.';
    if(this.leg===0)this.show('ready',first,tip,'Ready');
    else if(this.leg%2)this.show('swap','Swap roles!',(this.throwing?'Your turn to throw. ':'Your turn to dodge. ')+tip,'Ready for round 2');
    else{
      const title=this.mine===this.theirs?'Draw game!':this.mine>this.theirs?'You win!':'Friend wins!';
      this.show('result',title,'Six throws each. '+first+' in the rematch.','Rematch');
    }
    this.note(this.leg===0?'Friend connected · 6 throws each':'');
  }
  ready(){
    if(this.view==='error'){this.enter();return}
    if(this.localReady||!this.link||!['ready','swap','result','pause'].includes(this.view))return;
    this.ui.listen();
    this.localReady=true;$('#room-ready').disabled=true;
    this.note('Ready! Waiting for your friend…');
    this.send({op:'ready',pause:this.pauseNo});
    this.tryPlay();
  }
  tryPlay(){
    if(!this.link||!this.localReady||!this.peerReady||this.view==='play')return;
    const resume=this.view==='pause';
    this.view='play';
    if(!resume){
      if(!(this.leg%2))this.mine=this.theirs=0;
      this.round=new Duel(this.ui.event,this.throwing,p=>this.send(p),()=>{
        this.leg++;this.pauseNo=0;
        this.ui.finish(this.mine>=this.theirs);
        this.intermission();
      });
    }
    this.ui.play(this.round,resume);
    if(document.hidden)this.pause();
  }
  pause(remote=false){
    if(this.view!=='play')return;
    this.pauseNo++;this.localReady=this.peerReady=false;
    if(!remote)this.send({op:'pause',pause:this.pauseNo});
    this.show('pause','Time out',remote?'Your friend paused the match. Both tap Resume to keep playing.':'Both players are paused. Tap Resume when you’re ready.','Resume');
  }
  point(won){if(won)this.mine++;else this.theirs++}
  send(data){this.link?.send({...data,leg:this.leg})}
  receive(packet){
    if(packet.leg!==this.leg)return;
    if(packet.op==='ready'){
      if(packet.pause!==this.pauseNo||!['ready','swap','result','pause'].includes(this.view))return;
      this.peerReady=true;this.note(this.view==='result'?'Your friend wants a rematch.':'Your friend is ready.');
      this.tryPlay();
    }else if(packet.op==='pause'){
      if(packet.pause===this.pauseNo+1)this.pause(true);
    }else if(this.view==='play'||this.view==='pause'){
      this.round.packet(packet);
    }
  }
}
