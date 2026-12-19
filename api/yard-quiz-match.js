const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const ACTIONS=new Set(['join','state','pick','leave']);
const VALID_FIELDS=new Set(['action','token','match','index','option']);
module.exports=async function(req,res){
 const send=(code,data)=>{res.statusCode=code;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','private, no-store');return res.end(JSON.stringify(data));};
 if(req.method!=='POST'){res.setHeader('Allow','POST');return send(405,{error:'Use POST.'});}
 if(Number(req.headers['content-length'])>600) return send(413,{error:'Request too large.'});
 if(req.headers['sec-fetch-site']==='cross-site') return send(403,{error:'Open the game on Learn Jamaica.'});
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')) return send(415,{error:'Use application/json.'});
 let b=req.body;
 try{
  if(b===undefined){let raw='';for await(const part of req){raw+=part;if(raw.length>600)return send(413,{error:'Request too large.'});}b=JSON.parse(raw);}
  else if(typeof b==='string'||Buffer.isBuffer(b)) b=JSON.parse(b.toString());
  if(!b||Array.isArray(b)||typeof b!=='object'||JSON.stringify(b).length>600||Object.keys(b).some(k=>!VALID_FIELDS.has(k)))throw Error();
 }catch{return send(400,{error:'Invalid request.'});}
 const id=v=>typeof v==='string'&&UUID.test(v)?v:null;
 if(!ACTIONS.has(b.action)||(b.token!=null&&!id(b.token)))return send(400,{error:'Invalid request.'});
 if(b.action!=='join'&&!id(b.token))return send(200,{status:b.action==='leave'?'idle':'expired'});
 if(b.action==='pick'&&(!id(b.match)||!Number.isInteger(b.index)||b.index<0||b.index>4||
  (b.option!=null&&(!Number.isInteger(b.option)||b.option<0||b.option>3))))return send(400,{error:'Invalid answer.'});
 const url=process.env.PROVERB_SUPABASE_URL, key=process.env.PROVERB_SUPABASE_PUBLIC_KEY, gate=process.env.PROVERB_GATE_KEY;
 if(!url||!key||!gate)return send(503,{error:'Online play is temporarily unavailable. Solo is still open.'});
 try{
  const rpc=await fetch(new URL('/rest/v1/rpc/yard_quiz_match_v1',url),{method:'POST',
   headers:{'Content-Type':'application/json',apikey:key,'x-proverb-key':gate,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})},
   body:JSON.stringify({p_action:b.action,p_token:id(b.token),p_match:id(b.match),p_index:b.action==='pick'?b.index:null,p_option:b.action==='pick'?b.option??null:null}),
   signal:AbortSignal.timeout(4500)});
  if(!rpc.ok)return send(503,{error:'Online play is temporarily unavailable. Solo is still open.'});
  const data=await rpc.json();
  const {code,...publicData}=data;
  return send(code||200,publicData);
 }catch{return send(503,{error:'Online play is temporarily unavailable. Solo is still open.'});}
};
