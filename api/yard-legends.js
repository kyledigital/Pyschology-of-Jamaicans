// Only this server talks to Postgres. Never send an admin credential to a game.
const {createHmac,randomBytes,timingSafeEqual}=require('node:crypto');
const {boards,games,displayName}=require('../assets/legends/boards');
const judge=require('../server/legends/judge');
const limit=48000;
const ident=s=>typeof s==='string'&&/^[a-f0-9]{48}$/.test(s);
async function storage(args){
 const base=process.env.PROVERB_SUPABASE_URL,key=process.env.PROVERB_SUPABASE_PUBLIC_KEY,gate=process.env.PROVERB_GATE_KEY;
 if(!base||!key||gate?.length!==64)throw Error('unconfigured');
 const rpc=await fetch(new URL('/rest/v1/rpc/yard_legends_v1',base),{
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
  if(req.headers['sec-fetch-site']==='cross-site')return reject(403,'Open the Arcade to play.');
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
  if(action==='start'&&exact('game')&&typeof game==='string'&&Object.hasOwn(games,game)){
   const id=Date.now()+'.'+randomBytes(16).toString('hex');
   return reply(200,{ticket:id+'.'+mac('start:'+game+':'+id)});
  }
  if(!['board','post','remove'].includes(action)||!exact('key','player',...(action==='post'?['ticket','name','proof']:[]))||
     typeof key!=='string'||!Object.hasOwn(boards,key)||(!(action==='board'&&player==null)&&!ident(player)))return reject(400,'Invalid round.');
  const b=boards[key],args={p_action:action,p_board:key,p_player:player?mac('player:'+key+':'+player):null,p_tag:null,p_merit:null,p_nonce:null,p_bucket:null};
  if(action==='post'){
   if(!displayName(name))return reject(422,'Try another name with 3 to 32 letters.');
   if(typeof ticket!=='string'||!/^\d{13}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(ticket))return reject(400,'Start a new round to post.');
   const [time,nonce,sig]=ticket.split('.'),age=(Date.now()-Number(time))/1000;
   if(age<0||age>7200||!timingSafeEqual(Buffer.from(sig),Buffer.from(mac('start:'+b.id+':'+time+'.'+nonce))))return reject(403,'Round expired. Play again to enter.');
   let value;
   try{value=await judge(b,proof,age)}catch{return reject(422,'Couldn’t check this round. Play again for a new entry.')}
   if(!Number.isSafeInteger(value)||value<=0||value>10000000)return reject(422,'Finish with a positive result to enter.');
   args.p_tag=displayName(name);args.p_merit=b.low?-value:value;args.p_nonce=nonce;
   args.p_bucket=mac('rate:'+Math.floor(Date.now()/86400000)+':'+(req.headers['x-real-ip']||req.socket?.remoteAddress||'local'));
  }
  try{
   const data=await db(args);
   if(data.error==='used')return reject(409,'That round has already been posted.');
   if(data.error==='slow')return reject(429,'Take a minute, then try again.');
   if(!data.all||!data.weekly)throw Error();
   return reply(200,{...data,preview});
  }catch{return reject(503,'Scoreboard unavailable. Please try again.')}
 };
}
// Derive a separate key for this cabinet from the existing server-only Arcade gate.
const gate=process.env.PROVERB_GATE_KEY;
module.exports=service(storage,gate?.length===64?createHmac('sha256',gate).update('learn-jamaica/legends/v1').digest('hex'):null);
module.exports.service=service;
