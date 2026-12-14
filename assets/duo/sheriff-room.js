import {$,write} from './game.js';
export const deals=['Bragging rights','Winner picks the next tune','Loser does the dishes','Winner gets the last patty','Winner picks movie night','Loser takes out the bins'];
const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%alphabet.length]).join('');
const valid=v=>/^[A-Z2-9]{10}$/.test(v);
const number=()=>crypto.getRandomValues(new Uint32Array(1))[0];
export function rooms(ui,events){
 const win=$('lobby'),mode=$('mode'),code=$('code'),go=$('connect'),copy=$('copy');
 deals.forEach((text,i)=>$('stakes').add(new Option('Settle it · '+text,i)));
 const hash=location.hash.slice(1).toUpperCase();
 if(valid(hash)){code.value=hash;mode.value='guest'}
 let host,channel,sock,pc,other,opening,connected=false,gameSeed,config,keep,expiry,tick,last=0,seq=0,ack=false,ready=false,playing=false;
 const status=s=>write('status',s);
 function emit(msg){if(channel?.readyState==='open')channel.send(JSON.stringify(msg))}
 function cleanup(){
  seq++;clearTimeout(expiry);clearInterval(keep);clearInterval(tick);connected=false;playing=false;opening=false;
  if(channel){channel.onclose=null;channel.close()}
  sock?.close();pc?.close();pc=sock=other=channel=null;
  document.body.classList.remove('online')
 }
 function failure(msg){
  const match=playing;cleanup();
  if(match){events.lost(msg);return}
  if(win.open){
   status(msg);go.disabled=false;go.hidden=false;copy.hidden=true;
   write('connect',host?'Create new room':'Try again');code.readOnly=host
  }
 }
 function begin(){
  if(!connected||!ack||!ready||playing)return;
  playing=true;win.close();$('choose').value=String(config.pace);$('stakes').value=String(config.stake);
  document.body.classList.add('online');
  $('start').click()
 }
 function accept(dc,round){
  if(channel||dc.label!=='copper-v1'){dc.close();return}
  channel=dc;
  dc.onopen=()=>{
   if(round!==seq)return;
   clearTimeout(expiry);connected=true;ack=ready=false;
   // Once a direct data channel exists, the signalling socket can be retired.
   clearInterval(keep);sock.close();
   last=performance.now();
   tick=setInterval(()=>{
    if(performance.now()-last>25000){failure('Connection lost. Create a fresh room and play again.');return}
    emit({op:'ping'})
   },3200);
   if(host){
    config={pace:ui.choice,stake:Number($('stakes').value)};
    gameSeed=number();emit({op:'case',...config,seed:gameSeed});found()
   }else status('Connected. Waiting for the case…')
  };
  function found(){
   write('deal',deals[config.stake]+' · '+$('choose').options[config.pace].text);
   status('Opponent connected. Both players must agree to the stakes to start.');
   copy.hidden=true;go.hidden=false;go.disabled=false;write('connect','Agree & play')
  }
  dc.onclose=()=>{if(seq===round)failure('Your opponent left the room.')};
  dc.onmessage=e=>{
   if(seq!==round||typeof e.data!=='string'||e.data.length>600)return;
   let p;try{p=JSON.parse(e.data)}catch{return}
   if(!p||typeof p.op!=='string')return;
   last=performance.now();
   if(p.op==='ping')return;
   if(p.op==='case'&&!host&&!playing&&!config&&Number.isInteger(p.seed)&&Number.isInteger(p.stake)&&deals[p.stake]&&[0,1,2].includes(p.pace)){
    config=p;gameSeed=p.seed;found();return
   }
   if(!config||p.seed!==gameSeed)return;
   if(p.op==='ready'&&!playing){ack=true;if(!ready)status('Your opponent is ready. Agree to play this match.');begin();return}
   if(playing)events.receive(p)
  }
 }
 function launch(){
  if(!window.RTCPeerConnection||!window.WebSocket){status('This browser does not support online rooms. Try another browser.');return}
  const id=host?random(10):code.value.trim().toUpperCase();
  if(!valid(id)){status('Enter the 10 characters from your friend’s invite.');return}
  cleanup();const round=seq;
  opening=true;config=null;code.value=id;code.readOnly=true;go.disabled=true;
  const room='copper-bay-'+id,me=host?room:'guest-'+random(18),sid=random(20);
  status(host?'Opening a room…':'Finding your friend…');
  pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  const backlog=[];
  // PeerServer exchanges only the handshake. No account, chat, camera or audio streams.
  sock=new WebSocket('wss://0.peerjs.com/peerjs?key=peerjs&id='+me+'&token='+random(27));
  function send(type,data){
   if(seq===round&&sock?.readyState===1)sock.send(JSON.stringify({type,dst:other,payload:{type:'data',connectionId:sid,...data}}))
  }
  const timeout=ms=>{clearTimeout(expiry);expiry=setTimeout(()=>{if(seq===round&&!connected)failure(host&&!other?'Room expired. Make another code.':'Could not connect directly. Try a different network or same-screen play.')},ms)};
  timeout(15000);
  sock.onclose=()=>{if(round===seq&&!connected)failure('The room service is unreachable. Try again when online.')};
  sock.onopen=()=>{if(seq===round)keep=setInterval(()=>{if(seq===round&&sock.readyState===1)sock.send('{"type":"HEARTBEAT"}')},4500)};
  pc.ondatachannel=e=>{if(round===seq&&host)accept(e.channel,round)};
  pc.onicecandidate=e=>{if(e.candidate&&seq===round)send('CANDIDATE',{candidate:e.candidate.toJSON()})};
  pc.onconnectionstatechange=()=>{if(seq===round&&pc.connectionState==='failed')failure('The direct connection failed. Try another network.')};
  sock.onmessage=async e=>{
   if(round!==seq||connected)return;
   try{
    const {type,src,payload}=JSON.parse(e.data);
    if(type==='OPEN'){
     if(host){
      go.hidden=true;copy.hidden=false;status('Invite a friend with this room code. Keep this tab open.');timeout(300000);
     }else{
      other=room;accept(pc.createDataChannel('copper-v1'),round);
      const offer=await pc.createOffer();if(seq!==round)return;await pc.setLocalDescription(offer);
      send('OFFER',{sdp:offer,label:'copper-v1',reliable:true,serialization:'raw'})
     }
     return
    }
    if(['EXPIRE','ERROR','ID-TAKEN','INVALID-KEY'].includes(type)){failure('Room unavailable. Check the code or create a new room.');return}
    if(type==='OFFER'&&host&&!other&&payload?.label==='copper-v1'&&/^guest-[A-Z2-9]{18}$/.test(src)){
     other=src;timeout(21000);status('Pairing the two screens…')
    }
    if(!other||other!==src)return;
    if(type==='CANDIDATE'){
     if(!pc.remoteDescription)backlog.push(payload.candidate);else await pc.addIceCandidate(payload.candidate);
    }else if(type===(host?'OFFER':'ANSWER')&&!pc.remoteDescription){
     await pc.setRemoteDescription(payload.sdp);if(seq!==round)return;
     for(const c of backlog)await pc.addIceCandidate(c);
     if(!host)return;
     const answer=await pc.createAnswer();if(seq!==round)return;await pc.setLocalDescription(answer);
     send('ANSWER',{sdp:answer})
    }
   }catch{if(seq===round&&!connected)failure('Pairing failed. Create a new room to retry.')}
  }
 }
 function cancel(){cleanup();win.close()}
 $('closeRoom').onclick=cancel;win.oncancel=cancel;
 go.onclick=()=>{
  if(connected){ready=true;emit({op:'ready',seed:gameSeed});go.disabled=true;status('Waiting for your friend to agree…');begin()}
  else if(!opening)launch()
 };
 copy.onclick=async()=>{
  const local=location.protocol==='file:'||['127.0.0.1','localhost'].includes(location.hostname);
  const text=local?code.value:location.origin+location.pathname+'#'+code.value;
  try{await navigator.clipboard.writeText(text);status(local?'Code copied. Your friend needs the same build to join.':'Invite copied. Send the link privately.')}
  catch{code.select();status('Copy the selected room code and send it to your friend.')}
 };
 $('start').addEventListener('click',e=>{
  if(playing||!['host','guest'].includes(mode.value))return;
  e.stopImmediatePropagation();host=mode.value==='host';go.hidden=false;go.disabled=false;copy.hidden=true;
  code.value=host?'':valid(hash)?hash:'';code.readOnly=host;
  write('roomTitle',host?'Host a match':'Join a match');
  write('deal',host?deals[Number($('stakes').value)]:'');
  write('copy',location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)?'Copy code':'Copy invite');
  write('connect',host?'Open room':'Join room');
  status(host?'Make a one-use code. Your friend has five minutes to join.':'Enter the room code from a friend.');
  win.showModal();if(!host)code.focus()
 },true);
 $('again').addEventListener('click',cleanup,true);
 addEventListener('pagehide',cleanup);
 return {get on(){return playing&&connected},get seed(){return gameSeed},close:cleanup,
  send(data){emit({...data,seed:gameSeed})}}
}
