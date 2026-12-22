(()=>{
'use strict';
const $=id=>document.getElementById(id),{boards,format,href}=LegendsDirectory,{make,player,hall}=LegendsUI;
const guests=()=>Object.fromEntries(Object.keys(boards).map(k=>[k,player(k)]).filter(pair=>pair[1]));
function view(which){
 for(const id of ['guest','issued','member'])$(id).hidden=id!==which;
 $('play').textContent=which==='guest'?'Play as guest':'Go to Arcade';
 $('intro').textContent='Take your best scores, ranks and badges with you.';
 $('secret').textContent='';
 $('notice').textContent='';
}
function link(label,url){const a=make('a','',label);a.href=url;return a}
let current;
async function clearDevice(){
 try{
  const reg=await navigator.serviceWorker.getRegistration('/alive/player.html');
  if(!reg?.active?.scriptURL.endsWith('/alive/crown-sw.js'))return;
  const sub=await reg.pushManager.getSubscription();
  await sub?.unsubscribe();
  for(const n of await reg.getNotifications())n.close();
 }catch{}
}
function crowns(data){
 current=data;
 const enabled=data.alerts,phone=$('phone'),alerts=$('alerts'),delivery=$('delivery');
 alerts.textContent=enabled?'Turn off all alerts':'Turn on alerts';
 alerts.setAttribute('aria-pressed',enabled);
 $('testPush').hidden=!enabled||!data.subscribed;
 phone.hidden=true;
 delivery.textContent='Optional. Alerts stay in your pass until you improve your record or switch alerts off.';
 if(enabled){
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  delivery.textContent='Your inbox is on. ';
  if(data.subscribed){
   phone.hidden=false;
   phone.textContent='Stop phone alerts here';
   delivery.textContent+=window.Notification?.permission==='granted'?'Phone alerts are on for this sign-in.':'Notifications are blocked. Check browser settings.';
  }else if(ios&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)
   delivery.textContent+='On iPhone, use Safari’s Share menu, Add to Home Screen, then open Arcade Pass there and sign in.';
  else if(!('PushManager' in window&&'Notification' in window&&'serviceWorker' in navigator))
   delivery.textContent+='This browser does not support phone alerts.';
  else if(!data.pushKey)delivery.textContent+='Phone delivery is unavailable on this server.';
  else if(Notification.permission==='denied')delivery.textContent+='Allow notifications in browser settings to enable phone alerts.';
  else{
   phone.hidden=false;
   phone.textContent='Enable phone alerts';
   delivery.textContent+='Optional phone alerts show the game on your lock screen. Your browser subscription is tied to this sign-in. Sign out to stop delivery here.';
  }
 }
 $('inbox').replaceChildren();
 $('read').hidden=!data.inbox.some(item=>item.unread);
 if(enabled&&!data.inbox.length)$('inbox').append(make('p','',data.records.some(r=>r.ranks?.all)?'No challenges waiting.':'Finish a ranked round and select Post my score to defend it.'));
 for(const item of data.inbox){
  if(!Object.hasOwn(boards,item.key))continue;
  const b=boards[item.key],row=make('article',item.unread?'new':'');
  row.append(make('small','',(item.unread?'NEW · ':'')+new Date(item.time).toLocaleString()),
    make('strong','',b.name+' · '+b.label),
    make('p','','Someone beat your '+format(b,item.held)+' with '+format(b,item.beaten)+'.'),
    link('Win it back',href(b)),link('See rankings',hall(b,'all')));
  $('inbox').append(row);
 }
}
$('alerts').onclick=()=>act('alerts',{enabled:!current.alerts});
$('read').onclick=()=>act('read',{events:current.inbox.filter(i=>i.unread).map(i=>i.id)});
$('testPush').onclick=async()=>{
 const button=$('testPush');
 button.disabled=true;
 $('message').textContent='Sending to this device…';
 try{
  await api('testPush');
  $('message').textContent='Sent to your push service. Check this device’s notifications.';
 }catch(e){$('message').textContent=e.reason||'Could not send. Check permissions and try again.'}
 finally{button.disabled=false}
};
$('phone').onclick=async()=>{
 if(current.subscribed){
  await act('unsubscribe');
  if(!current?.subscribed)await clearDevice();
  return;
 }
 $('phone').disabled=true;
 try{
  if(await Notification.requestPermission()!=='granted')throw Error();
  const reg=await navigator.serviceWorker.register('/alive/crown-sw.js',{scope:'/alive/player.html'});
  await navigator.serviceWorker.ready;
  const old=await reg.pushManager.getSubscription();
  if(old?.options.applicationServerKey){
   const encoded=btoa(String.fromCharCode(...new Uint8Array(old.options.applicationServerKey))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
   if(encoded!==current.pushKey)await old.unsubscribe();
  }
  const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:current.pushKey});
  await act('subscribe',{subscription:sub.toJSON()});
 }catch{$('message').textContent='Phone alerts couldn’t start. Check browser permissions. Your inbox still works.'}
 finally{$('phone').disabled=false}
};

function profile(data){
 view(data.guest?'guest':'member');
 $('message').textContent='';
 if(data.guest){current=null;$('inbox').replaceChildren();return}
 crowns(data);
 if(location.hash==='#crown'&&!window.crownSeen){window.crownSeen=true;$('crown').scrollIntoView()}
 const records=data.records.filter(r=>Object.hasOwn(boards,r.key));
 const rounds=records.reduce((s,r)=>s+r.rounds,0);
 $('intro').textContent=data.name+' · '+rounds+' scored round'+(rounds===1?'':'s');
 $('scores').replaceChildren();
 if(!records.length)$('scores').append('Earn your first badge with a positive score. ',link('Play Dandy Shandy',boards['dandy-shandy.dodge'].path));
 for(const r of records){
  const b=boards[r.key],row=make('article',''),pic=make('img',''),info=make('div','');
  pic.src=b.art;pic.alt='';
  info.append(make('strong','',b.name+' · '+b.label),make('div','','Best '+format(b,r.best)+' · '+r.rounds+' scored'));
  if(!r.ranks)info.append(make('div','','Private · Post after a round to rank'));
  for(const [period,label] of [['weekly','This week'],['all','All time']]){
   const rank=r.ranks?.[period];
   if(rank)info.append(link(label+' #'+rank.rank+' · '+format(b,rank.value),hall(b,period)));
  }
  info.append(link('Play again',href(b)));
  row.append(pic,info);$('scores').append(row);
 }
 const games=new Set(records.map(r=>boards[r.key].id)).size;
 const awards=[
  ['First up','Score in one mode',rounds,1],
  ['Run it back','Score five times',rounds,5],
  ['New heights','Beat a synced best',+records.some(r=>r.improved),1],
  ['All-rounder','Score in three games',games,3],
  ['Yard switch','Play both solo Dandy roles',records.filter(r=>/^dandy-shandy\.(dodge|throw)$/.test(r.key)).length,2],
  ['Full yard','Score in a Dandy trio',+records.some(r=>r.key==='dandy-shandy.trio'),1]];
 $('heading').textContent='Achievements · '+awards.filter(([, ,n,m])=>n>=m).length+' / '+awards.length;
 $('badges').replaceChildren();
 awards.forEach(([name,label,n,m],i)=>{
  const earned=n>=m,row=make('article',earned?'earned':'locked'),info=make('div','');
  info.append(make('strong','',name),label+' · '+(earned?'Earned':n+'/'+m));
  row.append(make('b','',earned?'★':'0'+(i+1)),info);$('badges').append(row);
 });
 $('transfer').hidden=!Object.keys(guests()).length;
}
async function api(action,fields={}){
 const res=await fetch('/api/yard-legends',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify({action,...fields}),signal:AbortSignal.timeout(14000)});
 const json=await res.json();
 if(!res.ok)throw Object.assign(Error(),{reason:json.error});
 return json;
}
async function act(action,fields={}){
 const buttons=document.querySelectorAll('main button');
 if($('create').querySelector('button').disabled)return;
 buttons.forEach(b=>b.disabled=true);
 try{
  const result=await api(action,fields);
  if(['logout','delete'].includes(action)||(action==='alerts'&&!fields.enabled))await clearDevice();
  $('key').value='';$('nick').value='';
  if(result.code){
   view('issued');$('secret').textContent=result.code;
   $('copy').textContent='Copy code';$('copy').focus();
  }else{
   if(action==='import')for(const k in fields.guests)try{localStorage.removeItem('lj-arcade-owner-v1/'+k)}catch{}
   profile(action==='profile'?result:await api('profile'));
   if(action==='import')$('notice').textContent=result.imported+' guest records moved.';
   if(action==='delete'||action==='logout')$('notice').textContent=action==='delete'?'Pass deleted.':'Signed out.';
  }
  if(['delete','logout','rotate','create','login','done'].includes(action)&&location.hash!=='#crown')window.scrollTo(0,0);
 }catch(e){
  $('notice').textContent=e.reason||'Can’t connect. Try again or return to the Arcade.';
  $('notice').scrollIntoView({block:'center'});
 }finally{buttons.forEach(b=>b.disabled=false)}
}
$('create').onsubmit=e=>{e.preventDefault();act('create',{name:$('nick').value})};
$('login').onsubmit=e=>{e.preventDefault();act('login',{code:$('key').value})};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('secret').textContent);$('copy').textContent='Copied'}catch{$('copy').textContent='Select code to copy'}};
$('done').onclick=()=>act('profile');
$('logout').onclick=()=>act('logout');
$('rotate').onclick=()=>{if(confirm('Replace your code and sign out other devices?'))act('rotate')};
$('delete').onclick=()=>{if(confirm('Permanently delete this pass, its achievements and its scores?'))act('delete')};
$('import').onclick=()=>{if(confirm('Are all the guest posts on this browser yours? Move them to this pass?'))act('import',{guests:guests()})};
addEventListener('pagehide',()=>{view(null);$('key').value=''});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
act('profile');
})();
