// Unranked, direct-play transport. Only control changes are exchanged.
// The host orders them into 30 Hz steps. Both machines run the same simulation.
import {match} from './match.js';
const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%alphabet.length]).join('');
export function directMatch(game){
 let host,seq=0,pc,sock,keep,expiry,other,channel,tick,watch,connected=false,ready=false,remote=false,choice,opponent,sim,last,ended=false;
 const wire={readyState:1,send,close},moves=[[],[]];
 const publish=m=>{if(wire.readyState===1)wire.onmessage?.({data:JSON.stringify(m)})};
 const status=text=>{document.getElementById('status').textContent=text};
 queueMicrotask(()=>wire.onopen?.());
 function close(){
  if(!wire.readyState)return;
  wire.readyState=0;seq++;clearTimeout(expiry);clearInterval(keep);clearInterval(tick);clearInterval(watch);
  channel?.close();sock?.close();pc?.close()
 }
 function failure(message){if(!ended)publish({op:'error',message});close()}
 function send(data){
  const m=JSON.parse(data);
  if(m.op==='hello')publish({op:'hello',name:'Private · Unranked',board:[]});
  if((m.op==='host'||m.op==='join')&&!pc){
   host=m.op==='host';choice=m.choice;
   if(!window.RTCPeerConnection)return failure('This browser doesn’t support direct play.');
   launch(host?random(9):m.code)
  }
  if(m.op==='ready'){ready=true;post({op:'ready'});start()}
  if(m.op==='input'&&sim){
   if(host)push(0,m.mask);else post({op:'input',mask:m.mask})
  }
 }
 function post(m){if(channel?.readyState==='open')channel.send(JSON.stringify(m))}
 function push(i,n){if(Number.isInteger(n)&&n>=0&&n<=63&&moves[i].length<16)moves[i].push(n)}
 function advance(packet){
  if(!sim||ended)return;
  for(const [i,list] of packet.entries())for(const mask of list)sim.controls(i,mask);
  const state=sim.advance(1/30);
  if(state.result){
   ended=true;clearInterval(tick);
   if(!host)post({op:'done'});
   publish({op:'end',state,note:'Friendly · Rankings unchanged',board:[]})
  }else publish({op:'frame',state})
 }
 function start(){
  if(!ready||!remote||sim||opponent===undefined)return;
  sim=match(game,host?[choice,opponent]:[opponent,choice]);
  publish({op:'start',state:sim.state});
  if(host)tick=setInterval(()=>{
   const packet=moves.map(a=>a.splice(0));
   post({op:'step',packet});advance(packet)
  },1000/30)
 }
 function accept(dc,round){
  if(channel||dc.label!=='league-v1'){dc.close();return}
  channel=dc;
  dc.onopen=()=>{
   if(round!==seq)return;
   connected=true;clearInterval(keep);clearTimeout(expiry);sock.close();last=performance.now();
   watch=setInterval(()=>{
    if(performance.now()-last>16000)failure('Your rival lost connection.');
    else post({op:'ping'})
   },2500);
   post({op:'choice',choice});
  };
  dc.onclose=()=>{if(seq===round)failure('Your rival left the room.')};
  dc.onmessage=e=>{
   if(seq!==round||typeof e.data!=='string'||e.data.length>512)return;
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(!m||typeof m.op!=='string')return;
   last=performance.now();
   if(m.op==='choice'&&opponent===undefined&&Number.isInteger(m.choice)&&m.choice>=0&&m.choice<(game==='ride'?5:4)){
    opponent=m.choice;
    publish({op:'pair',side:host?0:1,players:[{name:'Host',choice:host?choice:opponent},{name:'Guest',choice:host?opponent:choice}],ranked:false});
   }
   if(m.op==='ready'){remote=true;start()}
   if(host&&m.op==='input')push(1,m.mask);
   if(!host&&m.op==='step'&&Array.isArray(m.packet)&&m.packet.length===2&&m.packet.every(a=>Array.isArray(a)&&a.length<=16))advance(m.packet)
  }
 }
 function launch(id){
  const round=seq,room='isle-'+game+'-'+id,me=host?room:'guest-'+random(18),sid=random(20);
  status(host?'Opening a room…':'Finding your friend…');
  pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  const backlog=[];
  // PeerServer exchanges only the handshake. No account, chat, camera or audio streams.
  sock=new WebSocket('wss://0.peerjs.com/peerjs?key=peerjs&id='+me+'&token='+random(27));
  function send(type,data){
   if(seq===round&&sock?.readyState===1)sock.send(JSON.stringify({type,dst:other,payload:{type:'data',connectionId:sid,...data}}))
  }
  const timeout=ms=>{clearTimeout(expiry);expiry=setTimeout(()=>{if(seq===round&&!connected)failure(host&&!other?'Room expired. Make another code.':'Could not connect directly. Try another network.')},ms)};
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
      publish({op:'waiting',code:id,ranked:false});timeout(300000);
     }else{
      other=room;accept(pc.createDataChannel('league-v1'),round);
      const offer=await pc.createOffer();if(seq!==round)return;await pc.setLocalDescription(offer);
      send('OFFER',{sdp:offer,label:'league-v1',reliable:true,serialization:'raw'})
     }
     return
    }
    if(['EXPIRE','ERROR','ID-TAKEN','INVALID-KEY'].includes(type)){failure('Room unavailable. Check the code or create a new room.');return}
    if(type==='OFFER'&&host&&!other&&payload?.label==='league-v1'&&/^guest-[A-Z2-9]{18}$/.test(src)){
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
 return wire;
}
