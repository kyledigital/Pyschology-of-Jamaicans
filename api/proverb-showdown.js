const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
module.exports=async function(req,res){
 const send=(code,data)=>{res.statusCode=code;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');return res.end(JSON.stringify(data));};
 if(req.method!=='POST'){res.setHeader('Allow','POST');return send(405,{error:'Use POST.'});}
 if(Number(req.headers['content-length'])>600) return send(413,{error:'Request too large.'});
 if(req.headers['sec-fetch-site']==='cross-site') return send(403,{error:'Open the game on Learn Jamaica.'});
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')) return send(415,{error:'Use application/json.'});
 let b=req.body;
 try{
  if(b===undefined){let raw='';for await(const part of req){raw+=part;if(raw.length>600)return send(413,{error:'Request too large.'});}b=JSON.parse(raw);}
  else if(typeof b==='string') b=JSON.parse(b);
  else if(Buffer.isBuffer(b)) b=JSON.parse(b.toString());
  if(!b||Array.isArray(b)||typeof b!=='object'||JSON.stringify(b).length>600) throw Error();
 }catch{return send(400,{error:'Invalid request.'});}
 const id=x=>typeof x==='string'&&UUID.test(x)?x:null;
 if(!['join','state','pick','leave'].includes(b.action)|| (b.token!=null&&!id(b.token)))return send(400,{error:'Invalid request.'});
 if(b.action!=='join'&&!id(b.token))return send(200,{status:'expired'});
 if(b.action==='pick'&&(!id(b.match)||!Number.isInteger(b.index)||!Number.isInteger(b.option)||b.index<0||b.index>4||b.option<0||b.option>2))
  return send(400,{error:'Invalid answer.'});
 const url=process.env.PROVERB_SUPABASE_URL, service=process.env.PROVERB_SUPABASE_SECRET_KEY, gate=process.env.PROVERB_GATE_KEY, key=service||process.env.PROVERB_SUPABASE_PUBLIC_KEY;
 if(!url||!key||(!service&&!gate))return send(503,{error:'Online play is temporarily unavailable. Solo play is still open.'});
 try{
  const rpc=await fetch(new URL(service?'/rest/v1/rpc/proverb_showdown_v1':'/rest/v1/rpc/proverb_showdown_gateway',url),{method:'POST',
   headers:{'Content-Type':'application/json',apikey:key,...(!service?{'x-proverb-key':gate}:{}),...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})},
   body:JSON.stringify({p_action:b.action,p_token:id(b.token),p_match:id(b.match),p_index:b.action==='pick'?b.index:null,p_option:b.action==='pick'?b.option:null}),
   signal:AbortSignal.timeout(4500)});
  if(!rpc.ok)return send(503,{error:'Online play is temporarily unavailable. Solo play is still open.'});
  const data=await rpc.json();
  const {code,...publicData}=data;
  return send(code||200,publicData);
 }catch{return send(503,{error:'Online play is temporarily unavailable. Solo play is still open.'});}
};
