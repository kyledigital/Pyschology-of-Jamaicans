(() => {
 'use strict';
 const W=1080,H=1350, ink='#201c17',cream='#fff4d9',paper='#f4e4bf',gold='#f3c344';
 const levels=[
  {floor:0,title:'Yard Explorer',slug:'explorer',art:'/assets/images/yard/yard0.jpg',caption:'MAP IN HAND',back:'#ead8aa',accent:'#f3c344',deep:'#145440',description:'More good stories to find.', verdict:'Good start.'},
  {floor:.4,title:'Yard Regular',slug:'regular',art:'/alive/assets/stops/9.webp',caption:'ROUND DI CORNER',back:'#f0cf9c',accent:'#f49957',deep:'#2b553e',description:'You know your way around.', verdict:'Nice round.'},
  {floor:.6,title:'Culture Sharp',slug:'culture-sharp',art:'/assets/images/yard/miss-lou.jpg',caption:'SHARP PON DI CARDS',back:'#dfe1b8',accent:'#9fc9a5',deep:'#154838',description:'You know your culture.', verdict:'Well played.'},
  {floor:.8,title:'Yard Ace',slug:'yard-ace',art:'/assets/images/yard/dominoes.jpg',caption:'TOP OF DI TABLE',back:'#f2d27e',accent:'#ffce51',deep:'#104c37',description:'That was a strong round.', verdict:'Strong finish.'}
 ];
 const cast={
  explorer:{art:'/assets/yard-quiz/cast/hiker.webp',caption:'TAKE THE SCENIC ROUTE',label:'The Blue Mountains Hiker'},
  regular:{art:'/assets/yard-quiz/cast/regular.webp',caption:'SAME ORDER, PLEASE',label:'The Cookshop Regular'},
  'culture-sharp':{art:'/assets/yard-quiz/cast/host.webp',caption:'LIVE ON AIR',label:'The Radio Storyteller'},
  'yard-ace':{art:'/assets/yard-quiz/cast/domino.webp',caption:'LAST TILE ON THE TABLE',label:'The Domino General'}
 };

 const heroesSource='https://jis.gov.jm/information/heroes/';
 const pmSource='https://opm.gov.jm/1-devon-rd/past-prime-ministers/';
 const figure=(id,label,path,source,caption)=>({id,label,art:path,source,figure:true,caption});
 const legacy=[
  {id:'explorer',label:'Island trail',art:'/assets/images/yard/yard0.jpg',caption:'MAP IN HAND'},
  {id:'regular',label:'Parish street',art:'/alive/assets/stops/9.webp',caption:'ROUND DI CORNER'},
  {id:'culture-sharp',label:'Theatre stage',art:'/assets/images/jamaican-arts.svg',caption:'LIGHTS UP'},
  {id:'yard-ace',label:'Domino table',art:'/assets/images/yard/dominoes.jpg',caption:'TOP OF DI TABLE'}
 ];
 const sets={
  characters:{label:'Characters',options:Object.entries(cast).map(([id,item])=>({id,...item}))},
  classic:{label:'Classic',options:legacy},
  music:{label:'Music Legends',real:true,options:[
   figure('tiger','Tiger','/assets/images/yard/tiger.jpg','https://www.washingtonpost.com/archive/lifestyle/1993/07/09/tigers-sharper-dancehall-claws/57f69020-d118-4920-ab36-c9aabb80f31c/','Jamaican dancehall artist'),
   figure('bob-marley','Bob Marley','/assets/images/yard/bob.jpg','https://www.bobmarley.com/history/','Jamaican reggae artist'),
   figure('dennis-brown','Dennis Brown','/assets/yard-quiz/icons/dennis-brown.webp','https://www.vprecords.com/artist/dennis-brown/','Jamaican reggae artist'),
   figure('marcia-griffiths','Marcia Griffiths','/assets/images/yard/marcia-griffiths.jpg','https://marciagriffiths.com/bio/','Jamaican reggae artist'),
   figure('peter-tosh','Peter Tosh','/assets/images/yard/peter.jpg','https://petertosh.com/history','Jamaican reggae artist'),
   figure('jimmy-cliff','Jimmy Cliff','/assets/images/yard/jimmy-cliff.jpg','https://www.jimmycliff.com/bio/','Jamaican reggae artist')
  ]},
  culture:{label:'Culture & Sport',real:true,options:[
   figure('miss-lou','Miss Lou','/assets/images/yard/miss-lou.jpg','https://nlj.gov.jm/exhibition/misslou/','Louise Bennett-Coverley, Jamaican poet and folklorist'),
   figure('usain-bolt','Usain Bolt','/assets/images/yard/bolt.jpg','https://www.worldathletics.org/en/athletes/usain-bolt-14201847','Jamaican track and field athlete'),
   figure('shelly-ann-fraser-pryce','Shelly-Ann Fraser-Pryce','/assets/images/yard/shelly.jpg','https://www.worldathletics.org/en/athletes/shelly-ann-fraser-pryce-14285680','Jamaican track and field athlete')
  ]},
  heroes:{label:'National Heroes',real:true,options:[
   figure('nanny','Nanny of the Maroons','/assets/roots/heroes/nanny.webp',heroesSource,'Jamaican National Hero'),
   figure('garvey','Marcus Garvey','/assets/roots/heroes/garvey.webp',heroesSource,'Jamaican National Hero'),
   figure('sharpe','Samuel Sharpe','/assets/roots/heroes/sharpe.webp',heroesSource,'Jamaican National Hero'),
   figure('bogle','Paul Bogle','/assets/roots/heroes/bogle.webp',heroesSource,'Jamaican National Hero'),
   figure('gordon','George William Gordon','/assets/roots/heroes/gordon.webp',heroesSource,'Jamaican National Hero'),
   figure('bustamante','Sir Alexander Bustamante','/assets/roots/heroes/bustamante.webp',heroesSource,'Jamaican National Hero'),
   figure('norman-manley','Norman Manley','/assets/roots/heroes/manley.webp',heroesSource,'Jamaican National Hero')
  ]},
  leaders:{label:'Former Prime Ministers',real:true,options:[
   figure('portia-simpson-miller','Portia Simpson-Miller','/assets/yard-quiz/icons/portia.webp',pmSource,'Former Prime Minister of Jamaica'),
   figure('michael-manley','Michael Manley','/assets/yard-quiz/icons/michael-manley.webp',pmSource,'Former Prime Minister of Jamaica'),
   figure('edward-seaga','Edward Seaga','/assets/yard-quiz/icons/edward-seaga.webp',pmSource,'Former Prime Minister of Jamaica'),
   figure('bustamante','Sir Alexander Bustamante','/assets/roots/heroes/bustamante.webp',pmSource,'Former Prime Minister of Jamaica')
  ]}
 };
 
 const modes=new Map([['solo','Solo'],['pass & play','Pass & Play'],['pass and play','Pass & Play'],['pass-and-play','Pass & Play'],['challenge','Challenge'],['challenge link','Challenge'],['live online','Live Online'],['online','Live Online'],['weekly ranked','Weekly Ranked'],['ranked','Weekly Ranked']]);
 const imgCache=new Map();let fontPromise;
 const text=(tag,value,className)=>{
  const e=document.createElement(tag);if(value!=null)e.textContent=value;if(className)e.className=className;return e;
 };
 function fontReady(){
  if(!fontPromise){
   const fonts=[
    ['LJDisplay','barlow-condensed-latin-900-normal.woff2',{weight:'900'}],
    ['LJMono','ibm-plex-mono-latin-600-normal.woff2',{weight:'600'}],
    ['LJBody','dm-sans-latin-wght-normal.woff2',{weight:'100 1000'}],
    ['LJSerif','instrument-serif-latin-400-normal.woff2',{weight:'400'}]
   ];
   fontPromise=Promise.allSettled(fonts.map(async ([name,file,style])=>{
    const font=await new FontFace(name,'url(/assets/fonts/'+file+')',style).load();document.fonts.add(font);
   }));
  }
  return fontPromise;
 }
 function art(url){
  if(!imgCache.has(url))imgCache.set(url,new Promise(resolve=>{
   const im=new Image();
   im.onload=()=>resolve(im); im.onerror=()=>resolve(null); im.src=url;
  }));
  return imgCache.get(url);
 }
 function stamp(ctx,label,x,y,colour=ink,align='left'){
  ctx.font='600 25px LJMono, monospace';ctx.textAlign=align;ctx.fillStyle=colour;ctx.fillText(label,x,y);ctx.textAlign='left';
 }
 function rule(ctx,x1,y,x2,colour=ink,width=2){ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke();}
 function fit(ctx,value,x,y,width,size,family,weight='900',color=ink){
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+family;while(size>25&&ctx.measureText(value).width>width){size-=2;ctx.font=weight+' '+size+'px '+family;}
  ctx.fillText(value,x,y);
 }
 function border(ctx,x,y,w,h,colour,line=2){ctx.strokeStyle=colour;ctx.lineWidth=line;ctx.strokeRect(x,y,w,h);}
 function fill(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
 function fullArt(ctx,image,x,y,w,h){
  const ratio=Math.min(w/image.naturalWidth,h/image.naturalHeight);
  const dw=image.naturalWidth*ratio,dh=image.naturalHeight*ratio;
  ctx.drawImage(image,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
 }
 function printSpeckles(ctx,x,y,w,h){
  let v=173;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  for(let i=0;i<6500;i++){
   v=(Math.imul(v,1664525)+1013904223)>>>0;const xx=x+w*v/4294967296;
   v=(Math.imul(v,1664525)+1013904223)>>>0;const yy=y+h*v/4294967296;
   ctx.fillStyle=i%3?'rgba(35,27,14,.065)':'rgba(255,247,222,.3)';ctx.fillRect(xx,yy,i%7?1:2,i%5?1:2);
  }
  ctx.restore();
 }
 function illustratedFallback(ctx,x,y,w,h,tier){
  fill(ctx,x,y,w,h,tier.deep);
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(-.12);
  for(const shift of [-95,95,0]){ctx.save();ctx.translate(shift,0);ctx.rotate(shift/400);fill(ctx,-91,-127,182,254,shift?cream:tier.accent);border(ctx,-86,-122,172,244,ink,5);ctx.restore();}
  ctx.textAlign='center';ctx.fillStyle=tier.deep;ctx.font='900 135px LJDisplay, Impact, sans-serif';ctx.fillText('?',0,47);ctx.restore();
 }
 async function draw(canvas,info){
  const [img]=await Promise.all([art(info.artwork.art),fontReady()]);
  if(!img&&info.artwork.figure)throw Error('Portrait unavailable');
  const c=canvas.getContext('2d'); if(!c)throw Error('The browser could not draw the card.');
  const {tier,artwork,score,total,game,mode}=info; const l=64,r=1016;
  c.textBaseline='alphabetic';
  fill(c,0,0,W,H,ink);fill(c,25,25,1030,1300,tier.back);border(c,38,38,1004,1274,ink,2);printSpeckles(c,39,39,1003,1272);
  stamp(c,'LEARN JAMAICA',l,97);stamp(c,'ISLAND ARCADE',r,97,ink,'right');rule(c,l,120,r);
  fit(c,tier.title.toUpperCase(),l-1,258,952,140,'LJDisplay, Impact, sans-serif');
  fit(c,game,l,309,730,43,'LJSerif, Georgia, serif','italic 400',tier.deep);
  stamp(c,'SCORE CARD',r,306,ink,'right');
  const artBox={x:l,y:337,w:665,h:665};
  const panel={x:748,y:337,w:r-748,h:665};
  fill(c,artBox.x,artBox.y,artBox.w,artBox.h,ink);
  fill(c,l+9,346,647,647,tier.deep);
  if(img)fullArt(c,img,l+9,346,647,647);else illustratedFallback(c,l+9,346,647,647,tier);
  border(c,l+9,346,647,647,tier.accent,2);
  fill(c,panel.x,panel.y,panel.w,panel.h,tier.deep);
  border(c,panel.x+9,panel.y+9,panel.w-18,panel.h-18,'#f4e5bd53',1);
  const px=panel.x+23, pw=panel.w-46;
  fit(c,mode.toUpperCase(),px,406,pw,25,'LJMono, monospace','600',gold);
  rule(c,px,430,px+pw,'#f4e5bd54');
  fit(c,String(score),px,700,pw,236,'LJDisplay, Impact, sans-serif','900',cream);
  fit(c,'OUT OF '+total,px,746,pw,25,'LJMono, monospace','600',gold);
  fill(c,px,782,pw,10,'#f4e5bd40');fill(c,px,782,pw*score/total,10,tier.accent);
  fit(c,score===total?'Clean sweep.':tier.verdict,px,924,pw,36,'LJSerif, Georgia, serif','italic 400',cream);
  if(artwork.figure){
   fit(c,'FEATURING '+artwork.label.toUpperCase(),l,1060,952,28,'LJMono, monospace','600',tier.deep);
   fit(c,artwork.caption+' · Illustrated portrait',l,1106,660,34,'LJSerif, Georgia, serif','italic 400');
   stamp(c,'NO ENDORSEMENT',r,1105,tier.deep,'right');
  }else{
   stamp(c,artwork.caption,l,1060,tier.deep);
   fit(c,tier.description,l,1106,815,36,'LJSerif, Georgia, serif','italic 400');
  }
  rule(c,l,1139,r);
  fit(c,'Can you beat my score?',l,1211,870,52,'LJBody, sans-serif','800');
  stamp(c,'PLAY AT LEARNJAMAICA.COM',l,1272);stamp(c,'JAMAICA',r,1272,ink,'right');
 }
 function button(label,fn,minor=false){
  const b=text('button',label,'lj-sc-button'+(minor?' minor':''));b.type='button';b.onclick=fn;return b;
 }
 function mount(target,opts={}){
  if(!target||typeof target.append!=='function')return;
  const {score,total}=opts;if(!Number.isInteger(score)||!Number.isInteger(total)||total<1||total>100||score<0||score>total)return;
  const tier=levels.reduce((best,t)=>score/total>=t.floor?t:best,levels[0]);
  const isProverb=opts.game==='proverb',game=isProverb?'Proverb Showdown':'Yard Quiz Show';
  const url=new URL(isProverb?'/alive/proverb-showdown.html':'/alive/yard-quiz-show.html','https://learnjamaica.com').href;
  const mode=modes.get(String(opts.mode||'').toLowerCase())||'Quiz round';
  const player=/^Player [12]$/i.test(opts.player||'')?opts.player:'';
  const baseName=(isProverb?'proverb-showdown':'yard-quiz-show')+'-'+tier.slug+'-'+score+'-of-'+total;
  const caption='I got '+score+'/'+total+' in '+game+' and earned '+tier.title+'. Can you beat my score? '+url;
  const panel=text('section',null,'lj-sc');panel.dataset.scoreTier=tier.slug;
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.className='lj-sc-preview';
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',tier.title+' score card: '+score+' out of '+total+' correct');
  const content=text('div',null,'lj-sc-content'), kicker=text('p',player?player+' · SHARE YOUR RESULT':'SHARE YOUR RESULT','lj-sc-kicker');
  const h=text('h3',tier.title,'lj-sc-title'),copy=text('p','Choose your artwork, then share your score.','lj-sc-copy');
  const controls=text('div',null,'lj-sc-controls'),status=text('p','','lj-sc-status');status.setAttribute('role','status');
  const copyField=text('textarea',null,'lj-sc-caption');copyField.readOnly=true;copyField.value=caption;copyField.rows=3;copyField.hidden=true;copyField.setAttribute('aria-label','Score caption');
  let png,file,fileName=baseName+'.png',renderId=0;
  const download=button('Download PNG',()=>{
   if(!png)return;const link=document.createElement('a');const tmp=URL.createObjectURL(png);link.href=tmp;link.download=fileName;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(tmp),30000);status.textContent='PNG download started.';
  });
  const share=button('Share card',async()=>{
   if(!file)return;
   const material={files:[file],title:game,text:caption};
   try{window.LearnAnalytics?.share('native');await navigator.share(navigator.canShare(material)?material:{files:[file]});status.textContent='Score card shared.';}
   catch(e){if(e.name!=='AbortError')status.textContent='Sharing didn’t open. Download the PNG to share it manually.';}
  });
  const copyCaption=button('Copy caption',async()=>{
   try{window.LearnAnalytics?.share('copy');await navigator.clipboard.writeText(caption);status.textContent='Caption copied.';}
   catch{copyField.hidden=false;copyField.focus();copyField.select();status.textContent='Caption selected. Copy it from the text box.';}
  },true);

  const setField=text('label','Artwork collection','lj-sc-field');
  const setSelect=text('select',null,'lj-sc-select');
  for(const [key,entry] of Object.entries(sets)){const item=text('option',entry.label);item.value=key;setSelect.append(item);}
  setField.append(setSelect);
  const artField=text('label','Artwork','lj-sc-field');
  const artSelect=text('select',null,'lj-sc-select');artField.append(artSelect);
  const picker=text('div',null,'lj-sc-picker');picker.append(setField,artField);
  const credit=text('p',null,'lj-sc-credit');credit.hidden=true;
  const artName=text('p','','lj-sc-kicker');
  const picked=new Map([['characters',tier.slug],['classic',tier.slug]]);
  const defaultArt=sets.characters.options.find(item=>item.id===tier.slug);
  function listArt(){
   const set=sets[setSelect.value]||sets.characters;
   const controls=[];
   if(set.real){const placeholder=text('option','Choose a portrait');placeholder.value='';controls.push(placeholder);}
   for(const option of set.options){const node=text('option',option.label);node.value=option.id;controls.push(node);}
   artSelect.replaceChildren(...controls);
   artSelect.value=picked.get(setSelect.value)||'';
  }
  setSelect.onchange=()=>{listArt();render(true);};
  artSelect.onchange=()=>{picked.set(setSelect.value,artSelect.value);render(true);};
  controls.append(download,share,copyCaption);
  content.append(kicker,h,artName,copy,picker,credit,controls,status,copyField);panel.append(canvas,content);target.append(panel);
  function copyPreview(source){
   const ctx=canvas.getContext('2d');
   if(ctx){ctx.clearRect(0,0,W,H);ctx.drawImage(source,0,0);}
  }
  async function render(announce=false){
   const rev=++renderId;
   const set=sets[setSelect.value]||sets.characters;
   const chosen=set.options.find(item=>artSelect.value===item.id);
   const artwork=chosen||defaultArt;
   const label=artwork.label;
   artName.textContent=artwork.figure?'Featuring '+label:label;
   panel.dataset.scoreCollection=chosen?setSelect.value:'characters';
   panel.dataset.scoreArt=panel.dataset.scoreCollection==='characters'?'character':panel.dataset.scoreCollection;
   panel.dataset.artVariant=artwork.id;
   credit.replaceChildren();credit.hidden=!set.real;
   if(set.real){
    credit.append(document.createTextNode(artwork.figure?'Illustrated portrait, not an endorsement. ':'Choose a portrait to feature. Your score stays the same.'));
    if(artwork.figure){
     const info=text('a','Read about '+label);
     info.href=artwork.source;info.target='_blank';info.rel='noopener noreferrer';credit.append(info);
    }
   }
   download.disabled=true;share.hidden=true;png=file=null;
   if(announce)status.textContent='Updating artwork…';
   canvas.setAttribute('aria-label',tier.title+' score card: '+score+' out of '+total+' correct. '+(artwork.figure?'Featuring ':'')+label+'.');
   canvas.setAttribute('aria-busy','true');
   const surface=document.createElement('canvas');surface.width=W;surface.height=H;
   const name=baseName+(artwork.figure?'-featuring-'+artwork.id:'')+'.png';
   try{
    await draw(surface,{score,total,tier,artwork,game,mode});
    const blob=await new Promise(resolve=>surface.toBlob(resolve,'image/png'));
    if(rev!==renderId)return;
    if(!blob)throw Error('No PNG');
    copyPreview(surface);canvas.removeAttribute('aria-busy');png=blob;fileName=name;download.disabled=false;
    if(typeof File==='function'&&navigator.share&&navigator.canShare){
     const candidate=new File([png],name,{type:'image/png'});
     try{if(navigator.canShare({files:[candidate]})){file=candidate;share.hidden=false;}}catch{}
    }
    if(announce)status.textContent=chosen?label+' selected.':'Choose a portrait. Your current card is still available.';
   }catch{
    if(rev!==renderId)return;
    canvas.removeAttribute('aria-busy');
    const ctx=canvas.getContext('2d');if(ctx)ctx.clearRect(0,0,W,H);
    canvas.setAttribute('aria-label','Artwork unavailable. Your score is still '+score+' out of '+total+'.');
    status.textContent=artwork.figure?'That portrait could not load. Pick another or copy your score caption.':'The image could not load. You can still copy your score caption.';
   }
  }
  listArt();
  render();
  return panel;
 }
 const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/yard-quiz/share-card.css?v=2';document.head.append(css);
 window.LJScoreCard={mount};
})();
