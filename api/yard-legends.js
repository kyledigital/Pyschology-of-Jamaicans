const push=require('../server/legends/push');
// Only this server talks to Postgres. Never send an admin credential to a game.
const {createHmac,randomBytes,timingSafeEqual}=require('node:crypto');
const {boards,games,displayName}=require('../assets/legends/boards');
const judge=require('../server/legends/judge');
const limit=48000;
const ident=s=>typeof s==='string'&&/^[a-f0-9]{48}$/.test(s);
async function storage(args){
 const base=process.env.PROVERB_SUPABASE_URL,key=process.env.PROVERB_SUPABASE_PUBLIC_KEY,gate=process.env.PROVERB_GATE_KEY;
 if(!base||!key||gate?.length!==64)throw Error('unconfigured');
 const rpc=await fetch(new URL('/rest/v1/rpc/'+(args.payload?'yard_pass_v1':'yard_legends_v1'),base),{
  method:'POST',headers:{'Content-Type':'application/json',apikey:key,'x-proverb-key':gate,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})},
  body:JSON.stringify(args),signal:AbortSignal.timeout(6500)
 });
 if(!rpc.ok)throw Error('storage');
 return rpc.json();
}
function service(db,secret,preview=false){
 return async(req,res)=>{
  const reply=(code,data)=>{
   res.statusCode=code;res.setHeader('Content-Type','application/json');
   res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');
   return res.end(JSON.stringify(data));
  };
  const reject=(status,error)=>reply(status,{error});
  if(req.method!=='POST')return reject(405,'Use POST.');
  if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return reject(403,'Open the Arcade to play.');
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return reject(415,'Use JSON.');
  if(!secret||secret.length<32)return reject(503,'Scores offline. You can still play.');
  if(+req.headers['content-length']>limit)return reject(413,'Round too long to post.');
  const mac=v=>createHmac('sha256',secret).update(v).digest('hex');
  let body=req.body;
  try{
   if(body===undefined){body='';for await(const part of req){body+=part;if(body.length>limit)throw Error()}}
   if(typeof body==='string'||Buffer.isBuffer(body))body=JSON.parse(body.toString());
   if(!body||typeof body!=='object'||Array.isArray(body)||JSON.stringify(body).length>limit)throw Error();
  }catch{return reject(400,'Invalid request.')}
  const {action,game,key,player,ticket,proof,name}=body;
  const exact=(...fields)=>Object.keys(body).every(k=>k==='action'||fields.includes(k));
  const cookie=preview?'lj_review_pass':'__Host-lj-pass';
  const token=(req.headers.cookie||'').split(/;\s*/).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1);
  const session=ident(token)?mac('session:'+token):null;
  const setSession=s=>res.setHeader('Set-Cookie',cookie+'='+s+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(s?2592000:0)+(preview?'':'; Secure'));
  const rate=kind=>mac(kind+':'+Math.floor(Date.now()/86400000)+':'+(req.headers['x-real-ip']||req.socket?.remoteAddress||'local'));
  const auth=async fields=>db({payload:{action,session,...fields}});
  if(['create','login','logout','rotate','profile','import','delete','count','testPush','alerts','read','subscribe','unsubscribe'].includes(action)){
   const issue=['create','login','rotate'].includes(action);
   if(!exact(...({alerts:['enabled'],read:['events'],subscribe:['subscription'],create:['name'],login:['code'],import:['guests']}[action]||[])))return reject(400,'Invalid request.');
   if(!session&&action==='count')return reply(200,{count:0});
   if(!session&&!issue&&action==='profile')return reply(200,{guest:true,preview});
   if(!session&&!['create','login','logout'].includes(action))return reject(401,'Sign in again.');
   if(session&&['create','login'].includes(action))return reject(409,'Sign out before switching players.');
   const extra={};
   if(action==='alerts'){
    if(typeof body.enabled!=='boolean')return reject(400,'Choose on or off.');
    extra.enabled=body.enabled;
   }
   if(action==='subscribe'){
    if(!push.config())return reject(503,'Phone delivery is not configured.');
    if(!push.valid(body.subscription))return reject(400,'Unsupported push provider.');
    const {endpoint,keys:{auth,p256dh}}=body.subscription;
    extra.subscription={endpoint,keys:{auth,p256dh}};
   }
   if(action==='read'){
    if(!Array.isArray(body.events)||body.events.length>100||body.events.some(x=>typeof x!=='string'||!/^[a-f0-9-]{36}$/.test(x)))return reject(400,'Invalid alert.');
    extra.events=body.events;
   }
   let pass,raw;
   if(issue){
    if(action==='create'){
     extra.name=displayName(name);
     if(!extra.name)return reject(422,'Choose a different nickname with 3 to 32 letters.');
    }
    if(action==='login'){
     pass=typeof body.code==='string'?body.code.replace(/[ -]/g,'').toLowerCase():'';
     if(!/^[a-f0-9]{32}$/.test(pass))return reject(422,'Check your private code and try again.');
    }else pass=randomBytes(16).toString('hex');
    extra.hash=mac('pass:'+pass);
    if(action!=='rotate'){
     raw=randomBytes(24).toString('hex');extra.session=mac('session:'+raw);
     extra.nonce='access:'+extra.session;extra.bucket=rate('access');
    }
   }
   if(action==='import'){
    if(!body.guests||typeof body.guests!=='object'||Array.isArray(body.guests))return reject(400,'No guest results.');
    extra.guests={};
    for(const [k,v] of Object.entries(body.guests)){
     if(!Object.hasOwn(boards,k)||!ident(v))return reject(400,'Invalid guest record.');
     extra.guests[k]=mac('player:'+k+':'+v);
    }
   }
   try{
    const result=await auth(extra);
    if(result.error==='slow')return reject(429,'Please wait a minute before trying again.');
    if(result.error==='code')return reject(401,'Check your private code and try again.');
    if(result.error==='expired'){setSession('');return action==='profile'?reply(200,{guest:true,preview}):reject(401,'Sign in again.')}
    if(result.error==='inuse')return reject(409,'Sign out of the other pass before enabling this device.');
    if(result.error)throw Error();
    if(action==='testPush'){
     try{
      if(!push.valid(result.subscription)||!push.config())return reject(400,'Enable phone alerts here first.');
      await require('web-push').sendNotification(result.subscription,'{"test":true}',{vapidDetails:push.config(),TTL:90,timeout:4000});
      return reply(200,{ok:true});
     }catch(e){
      if([404,410].includes(e.statusCode))await auth({action:'unsubscribe'});
      return reject(502,'Could not deliver. Refresh and reconnect phone alerts on this device.');
     }
    }
    if(action==='profile')result.pushKey=push.config()?.publicKey;
    if(raw)setSession(raw);
    if(['delete','logout'].includes(action))setSession('');
    if(issue&&action!=='login')result.code=pass.toUpperCase().match(/.{4}/g).join('-');
    return reply(200,{...result,preview});
   }catch{return reject(503,'Player accounts are offline. You can still play as a guest.')}
  }
  const scope=session?':'+session:'';
  if(action==='start'&&exact('game')&&typeof game==='string'&&Object.hasOwn(games,game)){
   const id=Date.now()+'.'+randomBytes(16).toString('hex');
   return reply(200,{sync:!!session,ticket:id+'.'+mac('start:'+game+':'+id+scope)});
  }
  if(!['board','post','remove','save'].includes(action)||(action==='save'&&!session)||!exact('key','player',...(action==='post'?['ticket','name','proof']:action==='save'?['ticket','proof']:[]))||
     typeof key!=='string'||!Object.hasOwn(boards,key)||(!session&&!(action==='board'&&player==null)&&!ident(player)))return reject(400,'Invalid round.');
  const b=boards[key],args={p_action:action,p_board:key,p_player:!session&&player?mac('player:'+key+':'+player):null,p_tag:null,p_merit:null,p_nonce:null,p_bucket:null};
  if(action==='post'||action==='save'){
   if(action==='post'&&!displayName(name))return reject(422,'Try another name with 3 to 32 letters.');
   if(typeof ticket!=='string'||!/^\d{13}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(ticket))return reject(400,'Start a new round to post.');
   const [time,nonce,sig]=ticket.split('.'),age=(Date.now()-Number(time))/1000;
   if(age<0||age>7200||!timingSafeEqual(Buffer.from(sig),Buffer.from(mac('start:'+b.id+':'+time+'.'+nonce+scope))))return reject(403,'Round expired. Play again to enter.');
   let value;
   try{value=await judge(b,proof,age)}catch{return reject(422,'Couldn’t check this round. Play again for a new entry.')}
   if(!Number.isSafeInteger(value)||value<=0||value>10000000)return reject(422,'Finish with a positive result to enter.');
   args.p_tag=displayName(name);args.p_merit=b.low?-value:value;args.p_nonce=nonce;
   args.p_bucket=rate('rate');
  }
  try{
   const data=session?await auth({board:key,tag:args.p_tag,merit:args.p_merit,
     nonce:action==='save'?'save:'+args.p_nonce:args.p_nonce,bucket:action==='save'?rate('save'):args.p_bucket}):await db(args);
   if(data.error==='expired'){setSession('');return reject(401,'Sign in again and retry.')}
   if(data.saved)return reply(200,{saved:true});
   if(data.error==='used')return reject(409,'That round has already been posted.');
   if(data.error==='slow')return reject(429,'Take a minute, then try again.');
   if(!data.all||!data.weekly)throw Error();
   if(action==='post'&&data.newAll)await push.drain(db).catch(()=>{});
   return reply(200,{...data,preview});
  }catch{return reject(503,'Scoreboard unavailable. Please try again.')}
 };
}
// Derive a separate key for this cabinet from the existing server-only Arcade gate.
const gate=process.env.PROVERB_GATE_KEY;
module.exports=service(storage,gate?.length===64?createHmac('sha256',gate).update('learn-jamaica/legends/v1').digest('hex'):null);
module.exports.service=service;
