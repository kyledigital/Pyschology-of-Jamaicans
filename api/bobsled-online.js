const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const ACTIONS=new Set(['join','state','input','leave','board','publish','remove']);
const VALID_FIELDS=new Set(['action','token','raceId','from','controls']);
let physics;
module.exports=async function(req,res){
 const send=(code,data)=>{res.statusCode=code;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','private, no-store');return res.end(JSON.stringify(data));};
 if(req.method!=='POST'){res.setHeader('Allow','POST');return send(405,{error:'Use POST.'});}
 if(Number(req.headers['content-length'])>1024) return send(413,{error:'Request too large.'});
 if(req.headers['sec-fetch-site']==='cross-site') return send(403,{error:'Open the game on Learn Jamaica.'});
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')) return send(415,{error:'Use application/json.'});
 let b=req.body;
 try{
  if(b===undefined){let raw='';for await(const part of req){raw+=part;if(raw.length>1024)return send(413,{error:'Request too large.'});}b=JSON.parse(raw);}
  else if(typeof b==='string'||Buffer.isBuffer(b)) b=JSON.parse(b.toString());
  if(!b||Array.isArray(b)||typeof b!=='object'||JSON.stringify(b).length>1024||Object.keys(b).some(k=>!VALID_FIELDS.has(k)))throw Error();
 }catch{return send(400,{error:'Invalid request.'});}
 const id=v=>typeof v==='string'&&UUID.test(v)?v:null;
 if(!ACTIONS.has(b.action)||(b.token!=null&&!id(b.token)))return send(400,{error:'Invalid request.'});
 if(!['join','board'].includes(b.action)&&!id(b.token))return send(200,{status:b.action==='leave'?'idle':'expired'});
 if(['input','publish','remove'].includes(b.action)&&!id(b.raceId))return send(400,{error:'Race token is missing.'});
 if(b.action==='input'&&(!Number.isInteger(b.from)||b.from<0||b.from>3600||!Array.isArray(b.controls)||!b.controls.length||b.controls.length>60||
  b.controls.some(mask=>!Number.isInteger(mask)||mask<0||mask>7)))return send(400,{error:'Invalid controls.'});
 const url=process.env.PROVERB_SUPABASE_URL, key=process.env.PROVERB_SUPABASE_PUBLIC_KEY, gate=process.env.PROVERB_GATE_KEY;
 if(!url||!key||!gate)return send(503,{error:'Online play is temporarily unavailable. Solo is still open.'});
 const rpc=async (action,extras={})=>{
  const r=await fetch(new URL('/rest/v1/rpc/bobsled_online_v1',url),{method:'POST',
   headers:{'Content-Type':'application/json',apikey:key,'x-proverb-key':gate,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})},
   body:JSON.stringify({p_action:action,p_token:id(b.token),p_race:id(b.raceId),...extras}),
   signal:AbortSignal.timeout(3500)});
  if(!r.ok)throw Error();
  return r.json();
 };
 const deliver=({engine,code,...view})=>send(code||200,view);
 try{
  if(b.action!=='input')return deliver(await rpc(b.action));
  const from=await rpc('load');
  if(from.code||from.status!=='racing')return deliver(from);
  if(b.from>from.nextTick)return send(409,{error:'Resume from the last accepted inputs.'});
  const inputs=b.controls.slice(from.nextTick-b.from);
  if(!inputs.length)return deliver(from);
  const {newRun,stepRace,HZ,MAX_TICKS}=await (physics||(physics=import('../assets/ice/physics.mjs')));
  const state=from.nextTick ? from.engine : newRun();
  if(!state||state.tick!==from.nextTick||state.done)return send(409,{error:'Resume from the last accepted inputs.'});
  if(inputs.length+state.tick>MAX_TICKS)return send(409,{error:'The race has timed out.'});
  const allowed=Math.floor((from.serverTimeMs-from.startsAt+100)*HZ/1000);
  const available=Math.min(allowed-state.tick,inputs.length);
  if(available<=0)return send(409,{error:'Those inputs are ahead of the race clock.'});
  for(let n=0;n<available&&!state.done;n++)stepRace(state,inputs[n]);
  return deliver(await rpc('commit',{p_from:from.nextTick,p_to:state.tick,p_sim:state,p_finish:state.done?Math.round(state.time*1000):null}));
 }catch{return send(503,{error:'Online play is temporarily unavailable. Solo is still open.'});}
};
