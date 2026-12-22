// Same hand-off as the Arcade's direct games. The peer service introduces
// browsers only on request. Play uses a single ordered data channel, no media.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const token=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%32]).join('');
const label='dandy-1';
export const roomCode=input=>{
  const code=input.trim().toUpperCase().replace(/[ -]/g,'');
  return code.length===10&&Array.from(code).every(c=>alphabet.includes(c))?code:'';
};
export function yardLink(code,{waiting,pairing,open,receive,error}){
  const host=!code,id=code||token(10),room='lj-shandy-'+id;
  const me=host?room:'shandy-guest-'+token(18);
  let pc,socket,channel,expiry,keep,watch,last,done=false,paired=false;
  let remote=host?'':room,sid=host?'':token(20),queue=Promise.resolve();
  const ice=[];
  function close(){
    if(done)return;
    done=true;clearInterval(keep);clearTimeout(expiry);clearInterval(watch);
    channel?.close();socket?.close();pc?.close();
  }
  function fail(message){if(!done){close();error(message)}}
  const dropped=()=>fail('Your friend left or the connection dropped.');
  function timeout(ms,message){
    clearTimeout(expiry);expiry=setTimeout(()=>fail(message),ms);
  }
  function send(data){
    if(done||!paired)return;
    if(channel.readyState!=='open'||channel.bufferedAmount>65536){dropped();return}
    try{channel.send(JSON.stringify(data))}catch{dropped()}
  }
  function attach(dc){
    if(done||channel||dc.label!==label){dc.close();return}
    channel=dc;
    dc.onopen=()=>{
      if(done)return;
      paired=true;clearInterval(keep);clearTimeout(expiry);socket.close();
      last=performance.now();
      watch=setInterval(()=>{
        if(performance.now()-last>26000)dropped();
        else send({op:'ping'});
      },3000);
      send({op:'hello'});open();
    };
    dc.onclose=dc.onerror=dropped;
    dc.onmessage=e=>{
      if(done||typeof e.data!=='string'||e.data.length>512)return;
      let packet;try{packet=JSON.parse(e.data)}catch{return}
      if(!packet||typeof packet.op!=='string')return;
      last=performance.now();
      if(packet.op==='leave')return dropped();
      if(packet.op!=='ping'&&packet.op!=='hello')receive(packet);
    };
  }
  function signal(type,data){
    if(!done&&socket.readyState===1&&remote)
      socket.send(JSON.stringify({type,dst:remote,payload:{type:'data',connectionId:sid,...data}}));
  }
  const unavailable='Room unavailable. Check the code or ask for a new invite.';
  const failed='These devices couldn’t connect directly. Try another network or play solo.';
  async function route({type,src,payload}){
    if(done||paired)return;
    if(type==='OPEN'){
      if(host){waiting(id);timeout(300000,'That room expired. Create a new invite to play.');return}
      attach(pc.createDataChannel(label));
      const offer=await pc.createOffer();
      if(done)return;
      await pc.setLocalDescription(offer);
      signal('OFFER',{sdp:offer,label,reliable:true,serialization:'raw'});return;
    }
    if(['EXPIRE','ERROR','ID-TAKEN','INVALID-KEY'].includes(type))return fail(unavailable);
    if(type==='OFFER'&&host&&!remote&&payload?.label===label&&
       /^shandy-guest-[A-Z2-9]{18}$/.test(src)&&/^[A-Z2-9]{20}$/.test(payload.connectionId)){
      remote=src;sid=payload.connectionId;pairing();timeout(24000,failed);
    }
    if(!remote||src!==remote||payload?.connectionId!==sid)return;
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
        await pc.setLocalDescription(answer);signal('ANSWER',{sdp:answer});
      }
    }
  }
  queueMicrotask(()=>{
    if(done)return;
    if(!window.RTCPeerConnection)return fail('Try a browser with WebRTC to play with a friend.');
    try{
      pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
      pc.ondatachannel=e=>host?attach(e.channel):e.channel.close();
      pc.onicecandidate=e=>{if(e.candidate)signal('CANDIDATE',{candidate:e.candidate.toJSON()})};
      pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')fail(failed)};
      socket=new WebSocket('wss://0.peerjs.com/peerjs?key=peerjs&id='+me+'&token='+token(27));
      timeout(22000,host?'Couldn’t reach the room service. Try again.':failed);
      socket.onopen=()=>{
        if(!done)keep=setInterval(()=>{if(socket.readyState===1)socket.send('{"type":"HEARTBEAT"}')},4500);
      };
      socket.onclose=()=>{if(!paired)fail('The room service is offline. Try again or play solo.')};
      socket.onmessage=e=>{
        if(done||paired||typeof e.data!=='string'||e.data.length>49152)return;
        queue=queue.then(()=>route(JSON.parse(e.data))).catch(()=>fail(failed));
      };
    }catch{fail('Couldn’t open a room. Try again or play solo.')}
  });
  return {send,close};
}
