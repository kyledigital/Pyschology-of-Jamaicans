import {yardLink,roomCode} from './yard-link.js';
import {Duel} from './duel.js';
import {Trio,colours,numbers,positions} from './trio.js';

const $=s=>document.querySelector(s);
const display=id=>id.length===12?id.match(/.{4}/g).join(' '):id.slice(0,5)+' '+id.slice(5);
const explain='Six throws each. Tag your friend or dodge the box to earn a point. Swap roles at halftime.';
const three='Two throwers take turns. One dodges in the middle. Rotate every six throws. A tag or a dodge earns one point.';
const invitation=code=>location.origin+location.pathname+'#friend='+code;

// The lobby and scorecard share one view. No nickname, account, public
// scores or saved room information. A new visitor must explicitly join.
export class Friends{
  constructor(ui){
    this.ui=ui;
    this.size=2;
    for(const button of document.querySelectorAll('#room-size button')){
      button.onclick=()=>{
        this.choose(Number(button.dataset.size));
        history.replaceState(history.state,'',location.pathname+location.search+(this.size===3?'#trio':'#friends'));
      };
    }
    $('#create-room').onclick=()=>this.connect('');
    $('#join-form').onsubmit=e=>{
      e.preventDefault();
      const input=$('#join-code'),id=roomCode(input.value);
      if(!id){
        this.note('Enter the 10 or 12 characters from your invite.');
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
  choose(size){
    this.size=size;
    for(const button of document.querySelectorAll('#room-size button')){
      button.setAttribute('aria-pressed',String(Number(button.dataset.size)===size));
    }
    $('#room-note').textContent=size===3?three:explain;
    $('#join-code').placeholder=size===3?'XXXX XXXX XXXX':'XXXXX XXXXX';
    $('#create-room').textContent=size===3?'Create 3-player room':'Create room';
  }
  note(text){$('#room-status').textContent=text}
  lockReady(){$('#room-ready').disabled=true}
  kits(seat,joined){
    const score=$('#trio-score'),match=this.trio,result=this.view==='result';
    const roles=this.view==='pause'?match.roles:positions(this.leg);
    score.hidden=false;
    score.replaceChildren(...colours.map((name,i)=>{
      const tile=document.createElement('div');
      tile.dataset.kit=i;tile.classList.toggle('mine',seat===i);
      const here=!joined||joined.includes(i);
      tile.classList.toggle('vacant',!here);
      const shirt=document.createElement('i'),label=document.createElement('span'),value=document.createElement('strong'),role=document.createElement('small');
      shirt.textContent=numbers[i];label.textContent=name+(seat===i?' · You':'');
      if(joined)role.textContent=here?'Joined':'Waiting';
      else{
        value.textContent=match.totals[i];
        role.textContent=result?(match.totals[i]===match.best?'Top score':'Points'):
          i===roles.middle?'Dodge':i===roles.active?'Throw':'Catch';
      }
      tile.append(shirt,label,value,role);return tile;
    }));
  }
  show(view,title,description,action){
    this.view=view;
    if(view==='entry')window.YardLegends?.clear();
    this.ui.menu();
    const heading=$('#room-title');
    heading.textContent=title;
    $('#room-note').textContent=description;
    $('#room-size').hidden=view!=='entry';
    $('#room-entry').hidden=view!=='entry';
    $('#room-invite').hidden=view!=='invite';
    $('#invite-link').hidden=true;
    const scoreView=['ready','pause','result','swap'].includes(view);
    $('#duel-score').hidden=!!this.trio||!scoreView;
    $('#trio-score').hidden=true;
    if(this.trio&&scoreView)this.kits(this.trio.seat);
    $('#my-total').textContent=this.mine||0;$('#their-total').textContent=this.theirs||0;
    $('#room-ready').hidden=!action;$('#room-ready').disabled=false;
    $('#room-ready').textContent=action||'';
    $('#room-exit').textContent=this.link?'Leave room':'Back to solo';
    this.note('');
    $('#yard-room').scrollTop=0;
    heading.focus({preventScroll:true});
  }
  enter(code='',size=2){
    this.drop();
    this.mine=this.theirs=0;
    $('#join-code').removeAttribute('aria-invalid');
    const id=roomCode(code);
    $('#join-code').value=id?display(id):'';
    this.choose(id?(id.length===12?3:2):size);
    const rules=this.size===3?three:explain;
    this.show('entry',id?'You’re invited!':'Play with friends',id?(this.size===3?'3 players. ':'2 players. ')+rules:rules);
    $('#room-size').hidden=!!id;
    $('#create-room').hidden=!!id;
    $('#join-form label').textContent=id?'Your friend’s room code':'Have a room code?';
    if(code&&!id)this.note('That code looks incomplete. Ask for another invite.');
  }
  async invite(share){window.LearnAnalytics?.share(share?'native':'copy');
    if(this.view!=='invite')return;
    const url=invitation(this.id),link=this.link;
    try{
      if(share)await navigator.share({title:'Dandy Shandy',text:'Think you can dodge my throw? Join my yard!',url});
      else await navigator.clipboard.writeText(url);
      if(link===this.link&&this.view==='invite')this.note(this.size===3?
        (share?'Invite shared.':'Link copied.')+' Both friends use the same link.':
        share?'Waiting for your friend…':'Link copied. Send it to your friend.');
    }catch(e){
      if(e.name==='AbortError'||link!==this.link||this.view!=='invite')return;
      const input=$('#invite-link');input.hidden=false;input.value=url;
      input.focus();input.select();this.note('Copy the link or send the room code.');
    }
  }
  connect(id){
    if(this.view!=='entry')return;
    this.host=!id;this.leg=0;this.pauseNo=0;this.mine=this.theirs=0;this.round=null;
    if(id)this.size=id.length===12?3:2;
    const group=this.size===3;
    this.link=yardLink(id,{
      waiting:(code,count,seat,seats)=>{
        this.id=code;
        if(group){
          if(this.view!=='invite'&&this.view!=='waiting'){
            this.show(this.host?'invite':'waiting',this.host?'Invite two friends':'You’re in!',
              this.host?'Send the same link to both friends. Keep the yard open.':'Stay here while the last player joins.');
          }
          this.kits(seat,seats||[0,seat]);
          this.note(count+' of 3 joined · '+(this.host?'Code lasts 5 minutes':'Waiting for one more'));
          if(!this.host)return;
        }else{
          this.show('invite','Invite a friend','Send the link or share this room code. Keep the yard open while they join.');
          this.note('Waiting for a friend · Code lasts 5 minutes');
        }
        $('#room-code').textContent=display(code);
        $('#share-room').hidden=typeof navigator.share!=='function';
        $('#local-room-note').hidden=!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
      },
      pairing:()=>this.show('connecting','Friend found','Connecting both screens…'),
      open:seat=>{
        if(group){this.trio=new Trio(this,seat);this.trio.intermission()}
        else this.intermission();
      },
      receive:(packet,seat)=>group?this.trio?.receive(packet,seat):this.receive(packet),
      error:message=>this.failed(message)
    },this.size);
    this.show('connecting',id?'Joining the yard':'Opening the yard',id?'Looking for your room…':group?'Making a room for three…':'Making a room for two…');
  }
  drop(){
    this.link?.send({op:'leave'});this.link?.close();this.link=null;
    this.id='';this.round=null;this.trio=null;
  }
  leave(){
    this.drop();this.view='';this.ui.home();
  }
  failed(message){
    const finished=this.view==='result';
    this.drop();
    if(finished){
      this.note(this.size===3?'A player left the yard.':'Your friend left the yard.');$('#room-ready').hidden=true;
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
      window.YardLegends?.finish('duo',this.mine,[Number(!this.throwing),this.history],'room-note');
      this.show('result',title,'Six throws each. '+first+' in the rematch.','Rematch');
    }
    this.note(this.leg===0?'Friend connected · 6 throws each':'');
  }
  ready(){
    if(this.view==='error'){
      history.replaceState(history.state,'',location.pathname+location.search+(this.size===3?'#trio':'#friends'));
      this.enter('',this.size);return;
    }
    if(this.trio)return this.trio.ready();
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
      if(!(this.leg%2)){this.history=[];this.mine=this.theirs=0;window.YardLegends?.begin();window.LearnAnalytics?.start('duo');}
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
    if(this.trio)return this.trio.pause();
    if(this.view!=='play')return;
    this.pauseNo++;this.localReady=this.peerReady=false;
    if(!remote)this.send({op:'pause',pause:this.pauseNo});
    this.show('pause','Time out',remote?'Your friend paused the match. Both tap Resume to keep playing.':'Both players are paused. Tap Resume when you’re ready.','Resume');
  }
  point(won){this.history.push(this.round.playEvidence);if(won)this.mine++;else this.theirs++}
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
