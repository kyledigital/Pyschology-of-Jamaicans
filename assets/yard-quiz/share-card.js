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
  const [img]=await Promise.all([art(info.tier.art),fontReady()]);
  const c=canvas.getContext('2d'); if(!c)throw Error('The browser could not draw the card.');
  const {tier,score,total,game,mode}=info; const l=64,r=1016;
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
  stamp(c,tier.caption,l,1060,tier.deep);
  fit(c,tier.description,l,1106,815,36,'LJSerif, Georgia, serif','italic 400');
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
  const fileName=(isProverb?'proverb-showdown':'yard-quiz-show')+'-'+tier.slug+'-'+score+'-of-'+total+'.png';
  const caption='I got '+score+'/'+total+' in '+game+' and earned '+tier.title+'. Can you beat my score? '+url;
  const panel=text('section',null,'lj-sc');panel.dataset.scoreTier=tier.slug;
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.className='lj-sc-preview';
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',tier.title+' score card: '+score+' out of '+total+' correct');
  const content=text('div',null,'lj-sc-content'), kicker=text('p',player?player+' · SHARE YOUR RESULT':'SHARE YOUR RESULT','lj-sc-kicker');
  const h=text('h3',tier.title,'lj-sc-title'),copy=text('p','Choose your artwork, then share your score.','lj-sc-copy');
  const controls=text('div',null,'lj-sc-controls'),status=text('p','','lj-sc-status');status.setAttribute('role','status');
  const copyField=text('textarea',null,'lj-sc-caption');copyField.readOnly=true;copyField.value=caption;copyField.rows=3;copyField.hidden=true;copyField.setAttribute('aria-label','Score caption');
  let png, file, classic=false;
  const download=button('Download PNG',()=>{
   if(!png)return;const link=document.createElement('a');const tmp=URL.createObjectURL(png);link.href=tmp;link.download=fileName;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(tmp),30000);status.textContent='PNG download started.';
  });
  const share=button('Share card',async()=>{
   if(!file)return;
   const material={files:[file],title:game,text:caption};
   try{await navigator.share(navigator.canShare(material)?material:{files:[file]});status.textContent='Score card shared.';}
   catch(e){if(e.name!=='AbortError')status.textContent='Sharing didn’t open. Download the PNG to share it manually.';}
  });
  const copyCaption=button('Copy caption',async()=>{
   try{await navigator.clipboard.writeText(caption);status.textContent='Caption copied.';}
   catch{copyField.hidden=false;copyField.focus();copyField.select();status.textContent='Caption selected. Copy it from the text box.';}
  },true);
  const toggle=button('Show classic art',()=>{classic=!classic;render(true);},true);
  const artName=text('p','','lj-sc-kicker');
  controls.append(download,share,toggle,copyCaption);
  content.append(kicker,h,artName,copy,controls,status,copyField);panel.append(canvas,content);target.append(panel);
  async function render(announce=false){
   const artwork=classic?tier:{...tier,...cast[tier.slug]};
   const label=classic?'Classic illustration':artwork.label;
   toggle.textContent=classic?'Show character art':'Show classic art';
   artName.textContent=label;panel.dataset.scoreArt=classic?'classic':'character';
   toggle.disabled=true;download.disabled=true;share.hidden=true;png=file=null;
   canvas.setAttribute('aria-label',tier.title+' score card: '+score+' out of '+total+' correct. '+label+'.');
   try{
    await draw(canvas,{score,total,tier:artwork,game,mode});
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw Error('No PNG');
    png=blob;download.disabled=false;
    if(typeof File==='function'&&navigator.share&&navigator.canShare){
     const candidate=new File([png],fileName,{type:'image/png'});
     try{if(navigator.canShare({files:[candidate]})){file=candidate;share.hidden=false;}}catch{}
    }
    if(announce)status.textContent=label+' selected.';
   }catch{status.textContent='The image could not load. You can still copy your score caption.';}
   finally{toggle.disabled=false;}
  }
  render();
  return panel;
 }
 const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/yard-quiz/share-card.css?v=1';document.head.append(css);
 window.LJScoreCard={mount};
})();
