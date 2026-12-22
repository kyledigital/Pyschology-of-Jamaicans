(()=>{
'use strict';
const {format,href}=LegendsDirectory,mem=new Map();
function player(key,create=false){
 const slot='lj-arcade-owner-v1/'+key;
 let value=mem.get(key);
 if(!value)try{value=localStorage.getItem(slot)}catch{}
 if(value&&/^[a-f0-9]{48}$/.test(value))return value;
 if(!create)return null;
 value=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
 try{localStorage.setItem(slot,value)}catch{}
 mem.set(key,value);return value;
}
let signed=false;
async function call(action,key,fields={}){
 const data=action==='start'?{action,game:key}:action==='save'?{action,key,...fields}:{action,key,player:signed?null:player(key,action==='post'),...fields};
 const control=new AbortController(),timer=setTimeout(()=>control.abort(),9500);
 try{
  const res=await fetch('/api/yard-legends',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:control.signal,credentials:'same-origin',cache:'no-store',referrerPolicy:'no-referrer'});
  const json=await res.json();
  if(!res.ok){const err=new Error(json.error);err.publicMessage=json.error;err.status=res.status;throw err}
  if(action==='start'?!json.ticket:action==='save'?!json.saved:!json.weekly||!json.all)throw Error('unavailable');
  signed=!!(json.nickname||json.sync||json.saved);return json;
 }finally{clearTimeout(timer)}
}
function hall(b,period='weekly'){
 return '/alive/yard-legends.html?game='+encodeURIComponent(b.key)+(period==='all'?'&period=all':'');
}
function make(tag,cls,text){
 const el=document.createElement(tag);el.className=cls;
 if(text!=null)el.textContent=text;
 return el;
}
function rows(host,b,table,full=false){
 const {own,entries}=table,total=table.total??entries.length;
 host.replaceChildren();
 if(!entries.length){
  const empty=make('div','yl-empty');
  empty.append(make('b','','The first spot is open.'),make('span','','Play a round and leave your name.'));
  host.append(empty);return;
 }
 const number=n=>n.toLocaleString('en-US'),size=10;
 const ol=make('ol','yl-list'),pages=Math.ceil(entries.length/size);
 const mine=own&&own.rank<=entries.length?Math.floor((own.rank-1)/size):-1;
 let jump,prev,next,select;
 if(own){
  const panel=make('div','yl-place');
  const stamp=make('div','yl-stamp');
  stamp.append(make('span','','Your rank'),make('b','','#'+number(own.rank)),make('span','','of '+number(total)));
  const detail=make('div','yl-detail');
  detail.append(make('strong','',own.name),make('b','',format(b,own.value)));
  panel.append(stamp,detail);
  const target=own.ahead??entries[own.rank-2]?.value;
  let message=own.rank===1?'Top of the yard!':own.rank>100?'Outside the Top 100':'';
  if(own.rank>1&&target!=null){
   const position='#'+number(own.rank-1);
   message=target===own.value?'Tied with '+position+' · Earlier entry leads':
    (b.low?'Go below ':'Beat ')+format(b,target)+' to pass '+position;
  }
  if(message)detail.append(make('span','',message));
  if(mine>0){
   jump=make('button','yl-jump');jump.type='button';
   jump.onclick=()=>show(page===mine?0:mine);panel.append(jump);
  }
  host.append(panel);
 }else{
  const fullBoard=entries.length===100;
  const mark=entries[fullBoard?99:0];
  const label=fullBoard?'Top 100 cutoff':b.unit==='cs'?'Time to beat':b.low?'Fewest '+b.unit:'Score to beat';
  host.append(make('p','yl-target',label+' · '+format(b,mark.value)));
 }
 let page=0;
 if(pages>1){
  const pager=make('div','yl-pages');
  prev=make('button','', 'Prev');next=make('button','', 'Next');
  prev.type=next.type='button';prev.setAttribute('aria-label','Previous 10 places');next.setAttribute('aria-label','Next 10 places');
  select=make('select','');select.setAttribute('aria-label','Show leaderboard positions');
  for(let i=0;i<pages;i++){
   select.add(new Option((i*size+1)+'–'+Math.min(entries.length,(i+1)*size)+' of '+entries.length,i));
  }
  prev.onclick=()=>show(page-1);next.onclick=()=>show(page+1);
  select.onchange=()=>show(+select.value);
  pager.append(prev,select,next);host.append(pager);
 }
 if(full){
  const labels=make('div','columns');
  labels.append(make('span','','No.'),make('span','','Player'),make('span','',b.low?'Best':'Score'));
  host.append(labels);
 }
 host.append(ol);
 function show(n){
  page=Math.min(pages-1,Math.max(0,n));
  if(select){
   select.value=String(page);prev.disabled=page===0;next.disabled=page===pages-1;
   if((prev.disabled&&prev.matches(':focus'))||(next.disabled&&next.matches(':focus')))select.focus({preventScroll:true});
  }
  if(jump)jump.textContent=page===mine?'Top 10':'My row';
  const first=page*size;
  ol.start=first+1;
  ol.setAttribute('aria-label','Places '+(first+1)+' to '+Math.min(first+size,entries.length));
  ol.replaceChildren();
  entries.slice(first,first+size).forEach((r,i)=>{
   const rank=first+i+1;
   const li=make('li',r.you?'mine':'');
   li.dataset.rank=rank;
   const who=make('strong','',r.name);
   if(r.you)who.append(make('small','','YOU'));
   li.append(make('span','position',String(rank).padStart(2,'0')),who,make('b','',format(b,r.value)));ol.append(li);
  });
 }
 show(0);
}
function challenge(b,record){
 const link=new URL(href(b),location.origin);
 link.searchParams.set('utm_source','whatsapp');
 link.searchParams.set('utm_medium','social');
 link.searchParams.set('utm_campaign','challenge');
 const url=link.href;
 const text=(record?record.name+' put up '+format(b,record.value)+' in ':'Come play ')+b.name+' ('+b.label+'). Can you beat it?';
 return 'https://wa.me/?text='+encodeURIComponent(text+' '+url);
}
async function card(b,record){
 const c=document.createElement('canvas');c.width=1080;c.height=1350;
 const g=c.getContext('2d');
 const text=(t,y,font,ink='#fff1cd',max=940)=>{
  g.fillStyle=ink;g.font=font;g.textAlign='center';g.fillText(t,540,y,max);
 };
 g.fillStyle='#221633';g.fillRect(0,0,c.width,c.height);
 const cover=new Image();cover.src=b.art;
 try{
  await cover.decode();
  const scale=Math.max(1080/cover.naturalWidth,660/cover.naturalHeight);
  const w=cover.naturalWidth*scale,h=cover.naturalHeight*scale;
  g.drawImage(cover,(1080-w)/2,(660-h)/2,w,h);
 }catch{}
 g.fillStyle='#221633';g.fillRect(0,660,1080,700);
 g.fillStyle='#ffcc44';g.fillRect(0,0,1080,110);g.fillRect(0,644,1080,16);
 text('★  YARD LEGENDS   /   LEARN JAMAICA  ★',71,'bold 43px monospace','#221633');
 text(b.name.toUpperCase(),780,'900 101px ANHead, sans-serif');
 text(b.label,847,'bold 42px ANInk, sans-serif','#77ead3');
 text(record.name,964,'bold 75px ANInk, sans-serif');
 text(format(b,record.value),1102,'900 145px ANHead, sans-serif','#ffcc44');
 text('Think yuh can top that?',1214,'bold 54px ANInk,sans-serif');
 text('LEARNJAMAICA.COM  /  ISLAND ARCADE',1302,'bold 38px monospace','#77ead3');
 const blob=await new Promise((resolve,reject)=>c.toBlob(v=>v?resolve(v):reject(Error())));
 const link=make('a','');link.download='yard-legends-'+b.id+'.png';link.href=URL.createObjectURL(blob);
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000);
}
window.LegendsUI={call,hall,make,rows,challenge,card,player};
})();
