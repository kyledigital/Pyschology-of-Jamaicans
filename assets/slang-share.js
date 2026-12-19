
/* Share files only after a player reveals/completes a card. No server upload. */
const base='https://learnjamaica.com', W=1080,H=1350;
const ink='#211e19',paper='#f8eed6',gold='#f3c54c',green='#13533e';
const artCache=new Map();
let fonts;
const e=(tag,value,cls)=>{
 const out=document.createElement(tag);if(value!==null&&value!==undefined)out.textContent=value;if(cls)out.className=cls;return out;
};
function fontReady(){
 if(!fonts){
  const files=[
    ['LJCardTitle','barlow-condensed-latin-900-normal.woff2',{weight:'900'}],
    ['LJCardMono','ibm-plex-mono-latin-600-normal.woff2',{weight:'600'}],
    ['LJCardBody','dm-sans-latin-wght-normal.woff2',{weight:'100 1000'}],
    ['LJCardSerif','instrument-serif-latin-400-normal.woff2',{weight:'400'}]
  ];
  fonts=typeof FontFace==='function'&&document.fonts?Promise.allSettled(files.map(async ([name,file,config])=>{
    const ready=await new FontFace(name,'url(/assets/fonts/'+file+')',config).load();document.fonts.add(ready);
  })):Promise.resolve();
 }
 return fonts;
}
function localImage(raw){
 if(!raw)return Promise.resolve(null);
 try {
  const url=new URL(raw,location.origin);
  if(url.origin!==location.origin||!/^https?:$/.test(url.protocol))return Promise.resolve(null);
  if(!artCache.has(url.href))artCache.set(url.href,new Promise(resolve=>{
   const img=new Image();
   const stop=setTimeout(()=>resolve(null),2500);
   img.onload=()=>{clearTimeout(stop);resolve(img);};
   img.onerror=()=>{clearTimeout(stop);resolve(null);};img.src=url.href;
  }));
  return artCache.get(url.href);
 }catch{return Promise.resolve(null);}
}
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function frame(c,x,y,w,h,color,line=2){c.lineWidth=line;c.strokeStyle=color;c.strokeRect(x,y,w,h);}
function line(c,x,y,x2,color=ink){c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y);c.stroke();}
function fit(c,t,x,y,max,px,family,weight='900',color=ink){
 c.textAlign='left';c.fillStyle=color;c.font=weight+' '+px+'px '+family;
 while(c.measureText(t).width>max&&px>20){px-=2;c.font=weight+' '+px+'px '+family;}
 c.fillText(t,x,y,max);
}
function label(c,text,x,y,align='left',color=ink){
 c.font='600 25px LJCardMono, monospace';c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y);c.textAlign='left';
}
function wrap(c,text,x,y,width){
 c.font='740 45px LJCardBody, Arial, sans-serif';c.fillStyle=ink;
 let next='',lines=[];
 for(const part of text.trim().split(/\s+/)){
  const composed=next?next+' '+part:part;
  if(next&&c.measureText(composed).width>width){lines.push(next);next=part;}else next=composed;
 }
 if(next)lines.push(next);
 if(lines.length>3){
  fit(c,text,x,y,width,38,'LJCardBody, Arial, sans-serif','740');return;
 }
 for(const [i,piece] of lines.entries())c.fillText(piece,x,y+i*55);
}
function grain(c){
 let seed=7412;
 for(let i=0;i<4400;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=34+seed/4294967296*1012;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=34+seed/4294967296*1282;
  box(c,x,y,i%6?1:2,i%7?1:2,i%3?'rgba(41,31,13,.08)':'rgba(255,255,238,.32)');
 }
}
function posterArt(c,img,x,y,w,h,kind){
 box(c,x,y,w,h,green);
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 if(img){
  // Preserve the whole artwork rather than crop out part of a scene.
  const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);
  const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
  c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
 }else{
  c.strokeStyle='#76a17d';c.lineWidth=3;
  for(let radius=130;radius<515;radius+=34){c.beginPath();c.arc(x+w/2,y+h/2,radius,0,2*Math.PI);c.stroke();}
  c.translate(x+w/2,y+h/2);c.rotate(-0.09);
  if(kind==='daily'){
   box(c,-206,-200,412,400,gold);frame(c,-195,-189,390,378,ink,5);
   c.textAlign='center';c.fillStyle=ink;c.font='900 138px LJCardTitle, Impact, sans-serif';c.fillText('PLAYED',0,44,370);
   c.fillStyle=green;c.font='600 25px LJCardMono, monospace';c.fillText('ONE CARD TODAY',0,115,355);
  }else{
   box(c,-154,-185,308,370,gold);frame(c,-144,-175,288,350,ink,5);
   c.textAlign='center';c.fillStyle=ink;c.font='900 271px LJCardTitle, Impact, sans-serif';c.fillText('?',0,91,270);
  }
 }
 c.restore();
 frame(c,x,y,w,h,ink,4);
}
async function drawCard({kind,headline,example,art,date}){
 const [img]=await Promise.all([localImage(art),fontReady()]);
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const ctx=c.getContext('2d');if(!ctx)throw new Error('This browser could not draw the card.');
 box(ctx,0,0,W,H,ink);box(ctx,23,23,1034,1304,paper);frame(ctx,37,37,1006,1276);grain(ctx);
 label(ctx,'LEARN JAMAICA',61,100);
 label(ctx,kind==='daily'?'DAILY EDITION':'LANGUAGE CARDS',1019,100,'right',green);
 line(ctx,61,124,1019);
 fit(ctx,headline.toUpperCase(),61,264,958,kind==='daily'?141:178,'LJCardTitle, Impact, sans-serif');
 fit(ctx,kind==='daily'?date:'What does it mean here?',62,321,940,49,'LJCardSerif, Georgia, serif','italic 400',green);
 posterArt(ctx,img,61,357,958,kind==='daily'?658:630,kind);
 if(kind==='daily'){
  fit(ctx,'One question about Jamaica.',62,1104,946,61,'LJCardBody, Arial, sans-serif','800');
  fit(ctx,'Can you do today’s card?',62,1178,941,46,'LJCardSerif, Georgia, serif','italic 400',green);
 }else{
  label(ctx,'THE CLUE',61,1036,'left',green);
  wrap(ctx,'“'+example+'”',61,1104,958);
 }
 line(ctx,61,1227,1019);
 label(ctx,'PLAY AT LEARNJAMAICA.COM',61,1276);
 label(ctx,kind==='daily'?'NO SPOILERS':'TRY THE WORD',1019,1276,'right',green);
 return new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not export PNG')),'image/png'));
}
function createActions({save,send,copy,status,field}){
 let generation=0, result=null, png=null, file=null;
 const clearStatus=()=>{status.textContent='';};
 function reset(){
  generation++; result=null;png=null;file=null;
  save.disabled=true;send.hidden=true;copy.disabled=true;field.hidden=true;field.value='';clearStatus();
 }
 function supportedFile(item){
  if(!item||typeof navigator.share!=='function'||typeof navigator.canShare!=='function')return false;
  try{return navigator.canShare({files:[item]});}catch{return false;}
 }
 async function prepare(info){
  reset();const id=generation;
  result=info;const caption=info.prompt+' '+info.url;
  field.value=caption;copy.disabled=false;
  if(typeof navigator.share==='function'){send.hidden=false;send.textContent='Share challenge link';}
  try{
   const blob=await drawCard(info);
   if(generation!==id||!save.isConnected)return;
   png=blob;save.disabled=false;
   if(typeof File==='function'){
    const item=new File([blob],info.name,{type:'image/png'});
    if(supportedFile(item)){file=item;send.hidden=false;send.textContent='Share card';}
   }
  }catch{
   if(generation===id&&save.isConnected)status.textContent='PNG unavailable. You can still share the challenge link.';
  }
 }
 save.onclick=()=>{
  if(!png||!result)return;
  const href=URL.createObjectURL(png), link=e('a');link.href=href;link.download=result.name;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);
  status.textContent='PNG download started.';
 };
 send.onclick=async()=>{
  if(!result||typeof navigator.share!=='function')return;
  const current=result,id=generation;
  try{
   if(file){
    const payload={files:[file],title:current.title,text:field.value};
    await navigator.share(navigator.canShare(payload)?payload:{files:payload.files});
   }else await navigator.share({title:current.title,text:current.prompt,url:current.url});
   if(generation===id)status.textContent='Share request sent.';
  }catch(error){if(generation===id&&error?.name!=='AbortError')status.textContent='Sharing didn’t open. Download the PNG or copy the caption and link.';}
 };
 copy.onclick=async()=>{
  if(!result)return;
  const id=generation,caption=field.value;
  try{
   await navigator.clipboard.writeText(caption);
   if(generation===id)status.textContent='Caption and link copied.';
  }catch{
   if(generation!==id)return;
   field.hidden=false;field.focus();field.select();status.textContent='Caption and link selected. Copy from the text box.';
  }
 };
 reset();
 return {prepare,reset};
}
function loadCss(){
 if(document.getElementById('lj-game-social-css'))return;
 const css=e('link');css.id='lj-game-social-css';css.rel='stylesheet';css.href='/assets/game-social-card.css?v=1';document.head.append(css);
}
export function bindSlangShare(){
 const get=id=>document.getElementById(id);
 const actions=createActions({save:get('save'),send:get('send'),copy:get('copy-share-caption'),status:get('share-message'),field:get('share-caption')});
 loadCss();
 return {
  reset:actions.reset,
  prepare({slug,word,example,art}){
   const exact=new URL('/slang.html',base);exact.searchParams.set('word',slug);
   actions.prepare({kind:'slang',headline:word,example,art,title:'Slang of the Day',
    prompt:'What does “'+word+'” mean here? “'+example+'” Try the word:',
    url:exact.href,name:'learn-jamaica-slang-'+slug+'.png'});
  }
 };
}
export function mountDailyShare(target,{date,seriesDay}){
 if(!target?.isConnected||!/^\d{4}-\d{2}-\d{2}$/.test(seriesDay))return;
 loadCss();
 target.classList.add('lj-game-social-card','yq-daily-share');
 const h=e('h3','Share today’s card');
 const p=e('p','The image gives nothing away. Invite someone to play.','lj-game-social-note');
 const controls=e('div',null,'yq-row'),save=e('button','Download PNG','yq-button'),send=e('button','Share card','yq-button alt'),copy=e('button','Copy caption and link','yq-button alt');
 for(const b of [save,send,copy])b.type='button';controls.append(save,send,copy);
 const status=e('p','','lj-game-social-status');status.setAttribute('role','status');
 const field=e('textarea',null,'lj-game-social-caption');field.readOnly=true;field.rows=4;field.setAttribute('aria-label','Share caption with challenge link');
 target.append(h,p,controls,status,field);
 const actions=createActions({save,send,copy,status,field});
 actions.prepare({kind:'daily',headline:'Daily Yard Card',title:'Daily Yard Card',date,
  prompt:'I played today’s Daily Yard Card ('+date+'). Give it a go:',
  url:new URL('/alive/yard-quiz-show.html?mode=daily',base).href,name:'learn-jamaica-daily-yard-'+seriesDay+'.png'});
}

