const PAGE='https://learnjamaica.com/alive/bobsled.html';
const ART='/assets/ice/bobsled-finish.webp';

const MIN=2000,MAX=99900;
const elapsed=cs=>(cs/100).toFixed(2)+' s';
export function readChallenge(search=location.search){
 const value=new URLSearchParams(search).get('challenge');
 const valid=typeof value==='string'&&/^b[12]-[1-9][0-9]{3,4}$/.test(value);
 const cs=valid?Number(value.slice(3)):0;
 return cs>=MIN&&cs<=MAX?{cs,fixed:value.startsWith('b2-')}:null;
}
export function challengeSummary(target, finish){
 if(!target)return '';
 if(finish===target)return 'You matched the shared target.';
 return finish<target?'You beat the shared target by '+elapsed(target-finish)+'.':'You were '+elapsed(finish-target)+' off the shared target.';
}
export function setupChallenge(){
 const target=readChallenge(),box=document.getElementById('ice-challenge');
 if(!box||!target)return null;
 const start=document.getElementById('start');
 box.hidden=false;
 box.querySelector('strong').textContent='Time to beat: '+elapsed(target.cs);
 box.querySelector('p').textContent=target.fixed?'Same fixed-step rules as a live race. You race alone and your result stays off the leaderboard. The target comes from the shared link.':'Same solo track. This is a personal target from the shared link, not a leaderboard time.';
 box.querySelector('button').onclick=()=>{
  const url=new URL(location.href);
  url.searchParams.delete('challenge');
  history.replaceState(history.state,'',url);
  box.hidden=true;
  start.textContent='Start push';
  start.focus({preventScroll:true});
 };
 return ()=>box.hidden?null:target;
}
function node(name,text,cls){
 const el=document.createElement(name);
 if(text)el.textContent=text;
 if(cls)el.className=cls;
 return el;
}
function platformLinks(caption, challenge){
 const x=new URL('https://twitter.com/intent/tweet');
 x.searchParams.set('text',caption);
 x.searchParams.set('url',challenge);
 const whatsapp=new URL('https://wa.me/');
 whatsapp.searchParams.set('text',caption+' '+challenge);
 const facebook=new URL('https://www.facebook.com/sharer/sharer.php');
 facebook.searchParams.set('u',challenge);
 const group=node('div',null,'ice-social-links');
 group.setAttribute('aria-label','Share the challenge link');
 group.setAttribute('role','group');
 for(const [label,dest] of [['WhatsApp',whatsapp],['Facebook',facebook],['X',x]]){
  const link=node('a',label);
  link.href=dest.href;link.target='_blank';link.rel='noopener noreferrer';
  link.setAttribute('aria-label','Share challenge link on '+label+' (opens in a new tab)');
  link.onclick=()=>window.LearnAnalytics?.share('social',null,challenge.includes('?challenge='));group.append(link);
 }
 return group;
}
function loadArt(){
 return new Promise(resolve=>{
  const img=new Image(), timeout=setTimeout(()=>resolve(null),950);
  img.onload=()=>{clearTimeout(timeout);resolve(img);};
  img.onerror=()=>{clearTimeout(timeout);resolve(null);};
  img.src=ART;
 });
}
function bg(ctx,img){
 const w=1080,h=1350;
 ctx.fillStyle='#081f29';ctx.fillRect(0,0,w,h);
 if(img?.naturalWidth){
  const ratio=Math.max((w-96)/img.naturalWidth,630/img.naturalHeight);
  const iw=img.naturalWidth*ratio,ih=img.naturalHeight*ratio;
  ctx.save();ctx.beginPath();ctx.rect(48,316,w-96,630);ctx.clip();
  ctx.drawImage(img,(w-iw)/2,316+(630-ih)/2,iw,ih);
  ctx.restore();
 }else{
  ctx.fillStyle='#164450';ctx.fillRect(48,316,w-96,630);
  ctx.fillStyle='#dcf2e3';ctx.beginPath();ctx.moveTo(48,655);ctx.lineTo(295,387);ctx.lineTo(480,581);ctx.lineTo(682,360);ctx.lineTo(1032,666);ctx.lineTo(1032,946);ctx.lineTo(48,946);ctx.fill();
  ctx.strokeStyle='#254e59';ctx.lineWidth=130;ctx.beginPath();ctx.moveTo(20,941);ctx.bezierCurveTo(978,954,927,700,560,645);ctx.bezierCurveTo(199,596,496,534,818,497);ctx.stroke();
  ctx.strokeStyle='#f5c440';ctx.lineWidth=7;ctx.stroke();
 }
 ctx.strokeStyle='#77dbc5';ctx.lineWidth=2;ctx.strokeRect(48,316,984,630);
 ctx.fillStyle='#f5c440';ctx.fillRect(48,62,984,11);
 ctx.fillStyle='#77dbc5';ctx.fillRect(48,1263,984,3);
}
async function drawCard(cs,online,fixed,targetable){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
 const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 try{await Promise.race([document.fonts.load('900 84px ANHead'),new Promise(r=>setTimeout(r,300))]);}catch{}
 bg(ctx,await loadArt());
 ctx.textBaseline='alphabetic';
 ctx.fillStyle='#77dbc5';ctx.font='bold 30px system-ui';ctx.fillText('LEARN JAMAICA  /  ISLAND ARCADE',56,128);
 ctx.fillStyle='#f8f1d7';ctx.font='900 108px ANHead, Impact, sans-serif';ctx.fillText('JAMAICA BOBSLED',52,259,976);
 ctx.fillStyle='#77dbc5';ctx.font='bold 29px system-ui';
 ctx.fillText(online?'WORLDWIDE RACE · VERIFIED':fixed?'FIXED-RULE CHALLENGE · PERSONAL':'SOLO RUN · PERSONAL TIME',56,1009);
 ctx.fillStyle='#f5c440';ctx.font='900 140px ANHead, Impact, sans-serif';ctx.fillText(elapsed(cs),52,1156,970);
 ctx.fillStyle='#f8f1d7';ctx.font='bold 28px system-ui';
 ctx.fillText(targetable?'BEAT MY TIME · PLAY THE SAME TRACK':online?'RACE LIVE · LEARNJAMAICA.COM':'PLAY THE SAME TRACK AT LEARNJAMAICA.COM',57,1222,970);
 ctx.fillStyle='#77dbc5';ctx.font='bold 25px system-ui';ctx.fillText('LEARNJAMAICA.COM  /  JAMAICA BOBSLED',56,1312,970);
 return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
}
export function mountResult(container,{ms,online=false,fixed=online}){
 if(!container||!Number.isSafeInteger(ms)||ms<=0)return;
 const cs=Math.round(ms/10), targetable=cs>=MIN&&cs<=MAX;
 const url=targetable?PAGE+'?challenge='+(fixed?'b2':'b1')+'-'+cs:PAGE;
 const caption=online?'I finished a verified online Jamaica Bobsled race in '+elapsed(cs)+'. Can you beat my time on a solo replay with the same rules?':
  'I finished Jamaica Bobsled in '+elapsed(cs)+'. '+(targetable?'Can you beat my '+(fixed?'fixed-rule':'solo')+' time?':'Try the same track.');
 const old=container.querySelector('details.ice-share');
 if(old&&old.dataset.result===String(ms)&&old.dataset.mode===String(online)+String(fixed))return;
 old?.remove();
 const details=node('details',null,'ice-share');
 details.dataset.result=String(ms);details.dataset.mode=String(online)+String(fixed);
 const heading=node('summary',targetable?'Share & challenge a friend':'Share this run');
 const copy=node('button',targetable?'Copy challenge link':'Copy game link','ice-secondary');
 const save=node('button','Download PNG','ice-secondary');
 const share=node('button','Share result');
 for(const button of [copy,save,share])button.type='button';
 save.disabled=true;
 share.hidden=typeof navigator.share!=='function';
 const group=node('div',null,'ice-share-actions');group.append(share,copy,save);
 const note=node('p',targetable?(fixed?'Friends replay with the same timed rules, on their own. Shared targets aren’t verified and never post to the leaderboard.':'Friends race solo on the same track. Shared targets are personal times, not leaderboard records.'):online?'Your verified time is on the card. Sharing does not post it to the leaderboard.':'This time can be shared as a card, but is outside the range for challenge links.');
 const art=node('img',null,'ice-share-art');art.alt='Illustration of a Jamaican bobsled rounding an ice-track bend';art.hidden=true;
 const status=node('p',null,'ice-share-status');status.setAttribute('role','status');
 const fallback=node('input');fallback.type='url';fallback.readOnly=true;fallback.value=url;fallback.hidden=true;fallback.setAttribute('aria-label','Link to copy');
 details.append(heading,art,note,group,platformLinks(caption,url),node('p','For Instagram, download the card image and add it to a post or Story.','ice-social-help'),fallback,status);container.prepend(details);
 let file,started=false;
 async function prepare(){
  if(started)return;
  started=true;
  art.onload=()=>{art.hidden=false;};
  art.src=ART;
  try{
   const blob=await drawCard(cs,online,fixed,targetable);
   if(!blob)throw new Error('No image');
   file=new File([blob],'learn-jamaica-bobsled-'+(online?'online':'solo')+'.png',{type:'image/png'});
   save.disabled=false;
  }catch{status.textContent='Could not make the PNG. The link still works.';}
 }
 details.addEventListener('toggle',()=>{if(details.open)void prepare();});
 copy.onclick=async()=>{window.LearnAnalytics?.share('copy',null,targetable);
  try{await navigator.clipboard.writeText(url);status.textContent=targetable?'Challenge link copied.':'Game link copied.';}
  catch{fallback.hidden=false;fallback.select();fallback.focus();status.textContent='Copy this link to share it.';}
 };
 save.onclick=()=>{
  if(!file)return;
  const object=URL.createObjectURL(file);
  const a=node('a');a.href=object;a.download=file.name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(object),1200);
 };
 share.onclick=async()=>{window.LearnAnalytics?.share('native',null,targetable);
  try{
   const data={title:'Jamaica Bobsled',text:caption,url};
   // Prefer the downloadable card when the operating system can share a file and link together.
   if(file&&navigator.canShare?.({...data,files:[file]}))data.files=[file];
   await navigator.share(data);
  }catch(err){
   if(err?.name!=='AbortError')status.textContent='Could not open the share menu. Try copying the link or downloading the card.';
  }
 };
}
