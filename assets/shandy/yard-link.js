// The room service only introduces browsers. Game messages use ordered
// data channels. In a trio, the host has one connection to each friend.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const token=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%32]).join('');
export const roomCode=input=>{
  const code=input.trim().toUpperCase().replace(/[ -]/g,'');
  return [10,12].includes(code.length)&&Array.from(code).every(c=>alphabet.includes(c))?code:'';
};
// An optional protocol keeps other games on their own rendezvous IDs and channels.
export function yardLink(code,{waiting,pairing,open,receive,error},size=2,protocol){
  const host=!code,trio=size===3,id=code||protocol?.createId?.()||token(trio?12:10);
  const namespace=protocol?.namespace||'shandy',room='lj-'+namespace+'-'+id;
  const label=protocol?.label||(trio?'dandy-3':'dandy-1'),me=host?room:namespace+'-guest-'+token(18);
  const guestID=protocol?.guestID||/^shandy-guest-[A-Z2-9]{18}$/;
  const limit=protocol?.bytes||512,encoder=protocol?.bytes?new TextEncoder():null;
  const tooLong=s=>s.length>limit||(encoder&&encoder.encode(s).length>limit);
  const peers=new Map();
  let socket,expiry,keep,watch,done=false,started=false,seat=host?0:null,queue=Promise.resolve();
  const unavailable='Room unavailable. Check the code or ask for a new invite.';
  const failed='These devices couldn’t connect directly. Try another network or play solo.';
  const lost=trio?'A player left or lost connection. Create a new room for all three.':'Your friend left or the connection dropped.';
  function remove(peer){
    peers.delete(peer.remote);
    clearTimeout(peer.timer);peer.channel?.close();peer.pc.close();
  }
  function close(){
    if(done)return;
    done=true;clearInterval(keep);clearTimeout(expiry);clearInterval(watch);
    socket?.close();
    for(const peer of peers.values())remove(peer);
  }
  function fail(message){if(!done){close();error(message)}}
  function timeout(ms,message){
    clearTimeout(expiry);expiry=setTimeout(()=>fail(message),ms);
  }
  function lostPeer(peer,message=lost){
    if(done||peers.get(peer.remote)!==peer)return;
    // An abandoned seat must not cost the other two their lobby.
    if(host&&trio&&!started){remove(peer);updateLobby();return}
    fail(message);
  }
  function write(peer,data){
    const dc=peer.channel;
    if(done||!peer.ready)return;
    if(dc.readyState!=='open'||dc.bufferedAmount>65536)return lostPeer(peer);
    try{
      const wire=JSON.stringify(data);
      if(encoder&&tooLong(wire))return;
      dc.send(wire)
    }catch{lostPeer(peer)}
  }
  function send(data,except){
    if(done||!started)return;
    for(const peer of peers.values())if(peer.seat!==except)write(peer,data);
  }
  function start(){
    if(done||started)return;
    started=true;clearTimeout(expiry);clearInterval(keep);socket.close();
    open(seat);
  }
  function updateLobby(){
    const connected=[...peers.values()].filter(p=>p.ready);
    const count=connected.length+1;
    if(count===size){
      if(trio)for(const p of connected)write(p,{op:'seated',seat:p.seat,count});
      if(peers.size===size-1)start();
    }else{
      waiting(id,count,0,[0,...connected.map(p=>p.seat)]);
      for(const p of connected)write(p,{op:'seated',seat:p.seat,count});
    }
  }
  function attach(peer,dc){
    if(done||peer.channel||dc.label!==label||!peers.has(peer.remote)){dc.close();return}
    peer.channel=dc;
    dc.onopen=()=>{
      if(done||peers.get(peer.remote)!==peer)return;
      clearTimeout(peer.timer);
      peer.ready=true;peer.last=performance.now();
      write(peer,{op:'hello'});
      if(!host&&trio){
        // Keep this friend connected while the second invite is being opened.
        clearInterval(keep);socket.close();timeout(300000,unavailable);
      }else if(host)updateLobby();
      else start();
    };
    dc.onclose=dc.onerror=()=>lostPeer(peer);
    dc.onmessage=e=>{
      if(done||peers.get(peer.remote)!==peer||typeof e.data!=='string'||tooLong(e.data))return;
      let packet;try{packet=JSON.parse(e.data)}catch{return}
      if(!packet||typeof packet.op!=='string')return;
      peer.last=performance.now();
      if(packet.op==='leave')return lostPeer(peer);
      if(!started&&trio&&!host&&packet.op==='seated'&&[1,2].includes(packet.seat)){
        seat=packet.seat;
        if(packet.count===3)start();
        else waiting(id,2,seat);
        return;
      }
      if(started&&packet.op!=='ping'&&packet.op!=='hello')receive(packet,peer.seat);
    };
  }
  function signal(peer,type,data){
    if(!done&&socket.readyState===1)
      socket.send(JSON.stringify({type,dst:peer.remote,payload:{type:'data',connectionId:peer.sid,...data}}));
  }
  function create(remote,sid,slot){
    const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
    const peer={remote,sid,seat:slot,pc,ice:[],ready:false};
    peers.set(remote,peer);
    peer.timer=setTimeout(()=>lostPeer(peer,failed),24000);
    pc.ondatachannel=e=>host?attach(peer,e.channel):e.channel.close();
    pc.onicecandidate=e=>{if(e.candidate)signal(peer,'CANDIDATE',{candidate:e.candidate.toJSON()})};
    pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')lostPeer(peer,failed)};
    return peer;
  }
  async function route({type,src,payload}){
    if(done||started)return;
    if(type==='OPEN'){
      if(host){waiting(id,1,0);timeout(300000,'That room expired. Create a new invite to play.');return}
      const p=create(room,token(20),0);
      attach(p,p.pc.createDataChannel(label));
      const offer=await p.pc.createOffer();
      if(done)return;
      await p.pc.setLocalDescription(offer);
      signal(p,'OFFER',{sdp:offer,label,reliable:true,serialization:'raw'});return;
    }
    if(['EXPIRE','ERROR','ID-TAKEN','INVALID-KEY'].includes(type)){
      if(host&&trio&&type==='EXPIRE')return;
      return fail(unavailable);
    }
    if(type==='OFFER'&&host&&!peers.has(src)&&peers.size<size-1&&payload?.label===label&&
       guestID.test(src)&&/^[A-Z2-9]{20}$/.test(payload.connectionId)){
      const slot=[...peers.values()].some(p=>p.seat===1)?2:1;
      create(src,payload.connectionId,slot);
      if(!trio){pairing();timeout(24000,failed)}
    }
    const p=peers.get(src);
    if(!p||p.ready||payload?.connectionId!==p.sid)return;
    const {pc,ice}=p;
    try{
      if(type==='CANDIDATE'){
        if(pc.remoteDescription)await pc.addIceCandidate(payload.candidate);
        else if(ice.length<60)ice.push(payload.candidate);
      }else if(type===(host?'OFFER':'ANSWER')&&!pc.remoteDescription){
        await pc.setRemoteDescription(payload.sdp);
        if(done)return;
        for(const candidate of ice)await pc.addIceCandidate(candidate);
        if(host){
          const answer=await pc.createAnswer();
          if(done)return;
          await pc.setLocalDescription(answer);signal(p,'ANSWER',{sdp:answer});
        }
      }
    }catch{lostPeer(p,failed)}
  }
  queueMicrotask(()=>{
    if(done)return;
    if(!window.RTCPeerConnection)return fail('Try a browser with WebRTC to play with a friend.');
    try{
      socket=new WebSocket('wss://0.peerjs.com/peerjs?key=peerjs&id='+me+'&token='+token(27));
      timeout(22000,host?'Couldn’t reach the room service. Try again.':failed);
      watch=setInterval(()=>{
        for(const p of peers.values())if(p.ready){
          if(performance.now()-p.last>26000)lostPeer(p);
          else write(p,{op:'ping'});
        }
      },3000);
      socket.onopen=()=>{
        if(!done)keep=setInterval(()=>{if(socket.readyState===1)socket.send('{"type":"HEARTBEAT"}')},4500);
      };
      socket.onclose=()=>{
        if(!started&&(host||!peers.get(room)?.ready))fail('The room service is offline. Try again or play solo.');
      };
      socket.onmessage=e=>{
        if(done||started||typeof e.data!=='string'||e.data.length>49152)return;
        queue=queue.then(()=>route(JSON.parse(e.data))).catch(()=>fail(failed));
      };
    }catch{fail('Couldn’t open a room. Try again or play solo.')}
  });
  return {send,close};
}
