(() => {
  'use strict';
  const art='/assets/finds/', stash='jp-anancy-finds-v1', page=document.currentScript.dataset.page;
  // Story IDs, unlike position in this edition, are stable in a reader's album.
  const library=[
  ['archive','Storytelling','The ones Miss Lou left out','Miss Lou’s archive holds a bundle of Anancy stories she chose to leave out of her 1979 book. Even the trickster had to get past an editor.','National Library of Jamaica','https://www.nlj.gov.jm/archives/Miss_Lou/bennett-3.html','Try Slang of the Day','slang.html'],
  ['bass','Mento','The bass has a seat','Watch the person sitting on a wooden box in a mento band. That seat can be the instrument itself. It’s called a rhumba box, and it plays the bass line.','Jamaica Information Service','https://jis.gov.jm/jamaica/mento/','Explore Jamaican music','culture.html'],
  ['dance','Dancehall','Three moves, one dancer','The Willie Bounce, Urkle Dance and World Dance have something in common. Gerald Levy, better known as Bogle, created all three. Which one can you still do?','The Gleaner','https://past.jamaica-gleaner.com/article/entertainment/20150120/bogles-legacy-still-strong','Play Riddim Recall','alive/riddim.html'],
  ['boat','Kingston','Sixpence on the harbour','At Grand Market, a little change could buy a trip on the water. One account of Kingston’s Victoria Market recalls sixpenny boat rides around the harbour.','Jamaica Observer','https://www.jamaicaobserver.com/2024/12/24/history-grand-market-tradition-festivity-culture-commerce/','Find a day out','events.html#list'],
  ['sorrel','Christmas','A glass of zobo','You know it as sorrel. In Nigeria, a drink made from the same hibiscus goes by zobo. Ginger and pimento turn up in a Jamaican version.','Jamaicans.com','https://jamaicans.com/sorrel/','See what’s in season','market.html#season'],
  ['pinch','Pastry','The crust is the cup','Look closely at a gizzada. Pinching the edge of a flat pastry circle makes the little walls that hold in the sweet coconut filling.','Jamaicans.com','https://jamaicans.com/jamaicangizzada/','Visit Market Day','market.html'],
  ['leaf','Kitchen','A parcel with three names','Blue draws, dukunu and tie-a-leaf can all mean the same sweet treat. A banana leaf holds the mixture together as it boils and lends it flavour.','Jamaicans.com','https://jamaicans.com/bluedraw/','Explore the Jamaican table','one-table.html#stories'],
  ['note','Money','A 50-cent banknote','Half a dollar once folded into your pocket. When Jamaica switched to dollars and cents on 8 September 1969, the smallest note was worth 50 cents.','Bank of Jamaica','https://boj.org.jm/core-functions/currency/currency-timeline/','See how tax changed','tax-history.html#leaders'],
  ['iron','St. Catherine','A bridge came by ship','The old iron bridge over the Rio Cobre in Spanish Town arrived in pieces. Workers put it together on stone supports in 1802.','Jamaica National Heritage Trust','https://www.jnht.com/site_cast_iron_bridge.php','Trace the Rio Cobre project','water.html#rio-cobre'],
  ['train','Railways','The train to Angels','In 1845 Jamaica’s first railway tracks connected Kingston to Angels in St. Catherine. Imagine looking up at a departure board and seeing “Angels”.','Jamaica Information Service','https://jis.gov.jm/features/rail-service-over-the-years/','Look up a town','alive/?view=towns'],
  ['vote','Civic history','A House of 32','There were 32 seats to win in Jamaica’s 1944 general election. Today’s 63 are just one short of double that number.','Electoral Commission of Jamaica','https://www.ecj.com.jm/wp-content/uploads/2021/06/DIRECTORS-REPORT-2020-General-Elections-FINAL-Updated.pdf#page=37','Find your seat','politics.html#constituency-map'],
  ['gold','Kingston','The gold behind Devon House','Before Devon House became an ice-cream stop, it was George Stiebel’s home. The money that built the mansion came from gold mining in South America.','Devon House','https://www.devonhouseja.com/property-history','Explore Kingston outings','events.html?town=Kingston#list'],
  ['iguana','Wildlife','The lizard that came back','In 1948 the Jamaican iguana was declared extinct. Then, in the 1990s, it turned up again. This species lives wild only in Jamaica.','NEPA','https://www.nepa.gov.jm/sites/default/files/2020-11/NEPA-Annual-Report-2010-2011-Final.pdf#page=168','Meet the island’s wildlife','alive/?view=wild'],
  ['turtle','Reefs','Sponges for supper','That narrow mouth gives the hawksbill turtle its name. The beak helps it reach into gaps on the reef for a favourite food, sea sponges.','NOAA Fisheries','https://www.fisheries.noaa.gov/species/hawksbill-turtle','Explore the coast','alive/?beach=park'],
  ['bird','National symbols','Why “doctor” bird?','One explanation says the crest and long tail feathers recall a doctor’s hat and coat. Another points to the way its bill probes a flower. The name is still a mystery.','Jamaica Information Service','https://jis.gov.jm/information/symbols/jamaican-national-bird-the-doctor-bird/','Look for the doctor bird','alive/?view=wild'],
  ['ridge','Mountain history','A route hidden in the hills','In the Blue and John Crow Mountains, Maroons built a network of paths, hiding places and settlements as they resisted colonial rule. Together these form the Nanny Town Heritage Route.','UNESCO','https://whc.unesco.org/en/list/1356/','Explore Jamaica’s landscapes','alive/']
  ].map(([id,theme,title,text,credit,url,action,path],i)=>({id,theme,title,text,credit,url,action,path:'/'+path,no:String(i+1).padStart(2,'0')}));
  const facts=new Map(library.map(f=>[f.id,f]));
  // Quiet placements only. Keep playable surfaces, checkout, form fields and the reader clear.
  const spots={
    folklore:['#miss-lou p','archive bird dance'],
    index:['#book-signing|.atlas-copy p|.hero-description','archive bird note gold'],
    events:['#scope|.guide-note p','boat dance gold bass sorrel'],
    culture:['.year-type p|.studio','dance bass archive boat'],
    book:['.vol-question|.book-chapters>p','archive train note'],
    pulse:['.shop-source','note vote train iron'],
    roots:['.opening .intro|#atlas .qual','ridge archive leaf'],
    heritage:['.banner h1+p','sorrel archive ridge'],
    market:['#estimate h1+p|.ticket .fine','leaf pinch sorrel boat'],
    'one-table':['#stories p|.fridge','leaf sorrel pinch'],
    'life-costs':['.shop-source|.grocery-note','note pinch leaf'],
    water:['.water-cover-photo|#storage-title+p','iron ridge turtle'],
    politics:['#register .register-summary h2+p','vote iron train'],
    'public-space':['.space-takeaway|.space-address','turtle bird boat'],
    'life-toolkit':['.life-copy h1+p|.trails','train gold note'],
    family:['#homes .chapter-head p|#buses .chapter-head p','train note iron'],
    people:['#household .cr-lede','vote note train'],
    'tax-history':['.story .deck|#leaders .leadin','note vote gold'],
    jamaican:['.practice-note','archive dance pinch bird'],
    'money-life':['main h1+p','note gold'],
    'skills-jamaica':['main h1+p','iron gold train'],
    'next-move':['main h1+p','dance gold train'],
    alive:['#places .atlas-index>div:first-child','iguana bird turtle ridge'],
    arcade:['footer','dance turtle bird'],
    play:['#journeys','archive bird boat']
  };
  const routes=[
   ['events','What’s On','boat dance gold bass sorrel'],['water','Water Watch','iron ridge turtle'],
   ['market','Market Day','pinch leaf sorrel'],['roots','Our Roots','ridge archive leaf'],
   ['culture','Culture','dance bass archive'],['pulse','Jamaica Pulse','note vote train iron'],
   ['alive','Jamaica Alive','iguana bird turtle ridge'],['book','The Book','archive train note']
  ];
  const $=id=>document.getElementById(id);
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const file=id=>art+id+'.svg';
  const valid=a=>Array.isArray(a)?[...new Set(a.filter(id=>facts.has(id)))]:[];
  let saved=[],canSave=true;
  function read(){
    if(!canSave)return;
    try{saved=valid(JSON.parse(localStorage.getItem(stash)||'[]'))}catch(e){if(e instanceof SyntaxError)saved=[];else canSave=false}
  }
  function store(ids){
    saved=valid(ids);
    if(canSave)try{
      if(saved.length)localStorage.setItem(stash,JSON.stringify(saved));
      else localStorage.removeItem(stash);
    }catch{canSave=false}
    paintShelf();
  }
  const remaining=()=>library.filter(f=>!saved.includes(f.id));
  function hint(){
    const keys=remaining().map(f=>f.id);
    const choices=routes.filter(([p,,ids])=>page!==p&&ids.split(' ').some(k=>keys.includes(k)));
    const [p,where]=pick(choices.length?choices:routes);
    return '<a class="trail" href="/'+(p==='alive'?'alive/':p+'.html')+'#anancy">Look in '+where+'</a>';
  }
  function mount(host){
    const root=host.attachShadow({mode:'open'});
    root.innerHTML='<link rel="stylesheet" href="/assets/finds/print.css"><div class="inner" hidden></div>';
    const box=root.querySelector('.inner');
    const link=root.querySelector('link');
    link.addEventListener('load',()=>{box.hidden=false});
    return box;
  }
  const badge='<img src="'+file('anancy')+'" width="68" height="65" alt="">';
  const plate=(f,small=false)=>'<span class="plate"><span class="stamp"><img '+(small?'loading="lazy"':'')+' src="'+file(f.id)+'" width="200" height="200" alt=""><span><b>Jamaica</b><i>'+f.no+'</i></span></span></span>';
  const holder=document.createElement('div');
  holder.style.display='contents';
  document.body.append(holder);
  const container=mount(holder);
  const shortcut=page==='index'||page==='kitchen';
  const styled=shortcut&&new Promise(resolve=>{
    const sheet=container.getRootNode().querySelector('link');
    // Finish the guide's initial hash check before replaying an early tap.
    sheet.addEventListener('load',()=>requestAnimationFrame(()=>resolve(true)),{once:true});
    sheet.addEventListener('error',()=>resolve(false),{once:true});
  });
  container.innerHTML='<dialog aria-labelledby="find-name"><div class="slip"></div></dialog>';
  const modal=container.querySelector('dialog'),slip=modal.querySelector('.slip');
  function motion(){
    const fallback=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    try{return window.islandMotion?.current()??(fallback&&localStorage.getItem('jamaica-pulse-motion')!=='off')}catch{return fallback}
  }
  const shelf=$('finds')?mount($('finds')):null;
  function paintShelf(){
    const progress=page==='index'&&document.getElementById('mj-stamps');
    if(progress){
      progress.dataset.found=saved.length;
      progress.dataset.available=library.length;
      progress.dispatchEvent(new Event('finds-updated'));
    }
    if(!shelf)return;
    const owned=saved.map(k=>facts.get(k));
    const cards=owned.map(f=>'<button type="button" class="kept" data-find="'+f.id+'">'+plate(f,true)+'<span>'+f.title+'</span></button>').join('');
    const n=owned.length;
    shelf.innerHTML='<section class="album"><div class="mast">'+badge+'<div><p class="code">Hidden around the site</p><h2>Anancy’s finds</h2></div><b class="count">'+n+' / '+library.length+'</b></div>'+
      '<p>'+(n===library.length?'You found all sixteen. Pick any stamp to read it again.':n?'Tap a stamp to reopen its story. Keep an eye out for the spider as you read.':'A little spider hides stories in the pages of this site. Tap him when you spot him.')+'</p>'+
      '<div class="actions">'+(n>=4?'<button type="button" id="postcard">Save my postcard</button>':'<b>'+ (4-n)+' more '+(n===3?'find':'finds')+' for a postcard</b>')+(n===library.length?'':hint())+'</div>'+
      (n?'<div class="keeps">'+cards+'</div>':'')+
      '<div class="fine">'+(canSave?'Saved in this browser. Separate from your game scores.':'Storage is off. Finds last only on this page.')+(n?'<button class="clear" type="button">Clear finds</button>':'')+'</div><div role="status"></div></section>';
  }
  function open(f,fresh){
    const n=saved.length;
    slip.innerHTML='<div class="bar"><span class="code">'+(fresh?'You found Anancy':'Anancy’s finds')+'</span><button type="button" class="close" aria-label="Close story" autofocus>×</button></div>'+
      '<div class="print">'+plate(f)+'<span class="seal" aria-hidden="true"><i>Island</i>JA<i>Post</i></span></div>'+
      '<section><span class="code rub">'+f.theme+' &nbsp; / &nbsp; No. '+f.no+'</span>'+
      '<h2 id="find-name" tabindex="-1">'+f.title+'</h2><p>'+f.text+'</p>'+
      '<a class="source" href="'+f.url+'" target="_blank" rel="noopener noreferrer">Source · '+f.credit+'</a>'+
      '<div class="actions"><a class="go" href="'+f.path+'">'+f.action+'</a>'+
      (canSave?'<a class="book" href="/play.html#finds">My finds · '+n+'/'+library.length+'</a>':'<span>Saving off</span>')+'</div>'+
      '<div class="thread">'+(fresh&&n===4&&canSave?'<a href="/play.html#finds">You unlocked a postcard. Save it in your Passport.</a>':n===library.length?'All 16 found. Respect!':hint())+'</div></section>';
    slip.classList.toggle('popped',!!fresh&&motion());
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    // Some stories take you to an anchor on this very same page.
    slip.querySelectorAll('a:not([target])').forEach(a=>a.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      modal.close();
      if(page==='play'&&a.hash==='#finds'&&location.hash==='#finds')follow();
    }));
  }
  // Page shortcuts (search and quiz keys) should never fire through a story.
  modal.addEventListener('keydown',e=>e.stopPropagation());
  modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('button.close'))modal.close()});
  if(shelf)shelf.addEventListener('click',e=>{
    const btn=e.target.closest('button');if(!btn)return;
    if(btn.dataset.find){open(facts.get(btn.dataset.find),false);return}
    if(btn.id==='postcard'){postcard(btn);return}
    if(btn.classList.contains('clear')){
      const box=btn.parentNode;
      box.innerHTML='Clear only these finds? <button type="button" class="keep">Keep</button> <button type="button" class="confirm">Clear</button>';box.querySelector('.keep').focus();
    }else if(btn.classList.contains('confirm')||btn.classList.contains('keep')){
      if(btn.classList.contains('confirm')){store([]);refresh()}else paintShelf();
      shelf.querySelector('.clear,.trail')?.focus();
    }
  });

  // The card is made from local artwork. No name, visit history or score is exported.
  async function postcard(btn){
    const status=shelf.querySelector('[role="status"]');
    const four=saved.slice(-4).map(id=>facts.get(id));
    if(four.length<4)return;
    btn.disabled=true;
    try{
      const prints=await Promise.all(four.map(async f=>{
        const im=new Image(); im.src=file(f.id); await im.decode();return im;
      }));
      const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
      const c=canvas.getContext('2d'), ink='#211e17',paper='#f3e8cc',red='#9f3724';
      const face='"Barlow Condensed",Impact,sans-serif',mono='"IBM Plex Mono",monospace';
      await Promise.all([document.fonts.load('900 90px '+face),document.fonts.load('600 24px '+mono)]);
      function text(t,x,y,size,color=ink,w=426,display=false){
        c.font=(display?'900 ':'600 ')+size+'px '+(display?face:mono);
        c.textAlign='center'; c.fillStyle=color; c.fillText(t,x,y,w);
      }
      c.fillStyle=paper;c.fillRect(0,0,1080,1350);
      c.fillStyle='#23170e14';
      for(let y=0;y<1350;y+=9)for(let x=0;x<1080;x+=9)c.fillRect(x,y,2,2);
      c.fillStyle=ink;c.fillRect(50,46,980,3);c.fillRect(50,1280,980,3);
      text('ISLAND PASSPORT     /     JAMAICA',540,91,28,red,900);
      text('ANANCY’S FINDS',540,212,142,ink,955,true);
      c.fillStyle='#143e40'; c.fillRect(50,250,980,947);
      for(let i=0;i<4;i++){
        const f=four[i]; c.save();c.translate(306+i%2*466,493+Math.floor(i/2)*456);
        c.rotate([-.046,.035,.031,-.042][i]);
        c.fillStyle='#10292a';c.fillRect(-196,-204,406,424);
        c.fillStyle='#fff5d9';c.fillRect(-203,-212,406,424);
        c.fillStyle='#143e40';c.beginPath();
        function notch(x,y){c.moveTo(x+5,y);c.arc(x,y,5,0,Math.PI*2)}
        for(let j=0;j<23;j++)for(const a of [-1,1]){notch(a*203,-198+j*18);notch(-187+j*17,a*212)}
        c.fill();c.drawImage(prints[i],-174,-194,348,348);
        text(f.no+'  /  '+f.theme.toUpperCase(),0,190,25,ink,355);
        c.restore();
      }
      text('THE PSYCHOLOGY OF JAMAICANS',540,1255,41,ink,920,true);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='anancys-finds.png';
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      status.textContent='Your postcard is ready. It shows your last four finds.';
    }catch{status.textContent='Couldn’t make the postcard. Reload and try again.'}
    finally{btn.disabled=false}
  }
  read(); paintShelf();
  const directed=()=>location.hash==='#anancy';
  const onReady=(box,fn)=>{
    if(box.hidden)box.getRootNode().querySelector('link').addEventListener('load',fn,{once:true});
    else fn();
  };
  let target,chosen;
  function locate(){
    if(!target)return;
    onReady(target,()=>requestAnimationFrame(()=>{
      if(!directed()||modal.open)return;
      const button=target.querySelector('.spider');
      if(document.activeElement===document.body)button.focus({preventScroll:true});
      button.scrollIntoView({block:'center',behavior:'instant'});
    }));
  }
  function hideStory(){
    if(target||!spots[page])return;
    const [selectors,keys]=spots[page];
    const places=selectors.split('|').map(selector=>[...document.querySelectorAll(selector)].find(el=>
      el.offsetWidth>165&&el.offsetHeight>18&&!el.closest('a,button,details,dialog,form,[hidden]')&&
      (!['grid','flex'].includes(getComputedStyle(el).display)||el.matches('figure.studio,.water-cover-photo,footer,#journeys'))
    )).filter(Boolean);
    const at=directed()?places[0]:pick(places);
    if(!at)return;
    const host=document.createElement('span');
    host.dataset.anancy='';host.id='anancy';
    const corner=at.matches('figure');
    if(corner&&getComputedStyle(at).position==='static')at.style.position='relative';
    const pos=at.matches('footer,#journeys')?'flex:none;':corner?'position:absolute;right:9px;'+(at.id==='book-signing'?'bottom:11%':'top:5px'):
      'position:relative;float:right;margin:0 0 3px 10px;';
    host.style.cssText='display:block;width:70px;height:66px;z-index:1;'+pos;
    if(!corner&&getComputedStyle(at).display==='block')at.style.display='flow-root';
    if(at.matches('#journeys'))at.append(host);else at.prepend(host);
    target=mount(host);
    target.innerHTML='<button type="button" class="spider" aria-label="Anancy has a hidden story" aria-haspopup="dialog">'+badge+'<span>Psst!</span></button>';
    const button=target.querySelector('.spider');
    if(motion()&&'IntersectionObserver' in window){
      const watch=new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting){if(motion())button.classList.add('arrive');watch.disconnect()}
      });
      onReady(target,()=>watch.observe(button));
    }
    button.addEventListener('click',collect);
  }
  function collect(){
      read();
      const keys=spots[page][1];
      if(!chosen){
        const pool=keys.split(' ').map(k=>facts.get(k));
        const near=pool.filter(f=>!saved.includes(f.id));
        chosen=near.length?(directed()?near[0]:pick(near)):pick(remaining())||pick(pool);
      }
      const fresh=!saved.includes(chosen.id);
      if(fresh)store([...saved,chosen.id]);
      const button=target?.querySelector('.spider');
      if(button){
        button.querySelector('span').textContent='Found!';
        button.setAttribute('aria-label','Read Anancy’s story again');
      }
      open(chosen,fresh);
  }
  function follow(){
    if(directed()){hideStory();locate()}
    if(location.hash==='#finds'&&shelf)onReady(shelf,()=>requestAnimationFrame(()=>$('finds').scrollIntoView({block:'start'})));
  }
  function refresh(){
    read();paintShelf();
    if(chosen&&!saved.includes(chosen.id)){
      chosen=null;
      if(target){
        target.querySelector('.spider span').textContent='Psst!';
        target.querySelector('.spider').setAttribute('aria-label','Anancy has a hidden story');
      }
    }
  }
  window.addEventListener('hashchange',follow);
  window.addEventListener('storage',e=>{if(e.key===stash||e.key===null)refresh()});
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  // A visitor can tap the kitchen or homepage shortcut before the guide finishes loading.
  function bindShortcut(ready){
    const button=document.querySelector('#my-jamaica [data-ask],.kt-nav [data-ask]');
    if(!button)return;
    const label=button.lastChild, normal=label.textContent;
    button.hidden=false;
    button.disabled=false;
    button.setAttribute('aria-haspopup','dialog');
    button.onclick=async()=>{
      if(button.hasAttribute('aria-busy'))return;
      const here=location.href;
      button.setAttribute('aria-busy','true');
      label.textContent='Loading…';
      const loaded=await ready;
      button.removeAttribute('aria-busy');
      label.textContent=loaded?normal:'Reload to ask Nansi';
      if(!loaded){button.disabled=true;return}
      if(button.isConnected&&location.href===here&&!document.hidden)
        document.dispatchEvent(new CustomEvent('ask-anansi',{detail:button}));
    };
  }
  // An explicit hint always works. On ordinary visits the spider can skip a page.
  function start(){
    if(spots[page]||['kitchen','support','slang','find-opportunities','opportunities','village-notes','carnival-signal'].includes(page)){
      const ready=import('./guide.js?v=book-invite-1').then(({guide})=>{
        guide({page,canCollect:!!spots[page],mount,container,modal,motion,badge,library,collect});
        return styled;
      }).catch(()=>{if(page==='index')hideStory();return false});
      if(shortcut)bindShortcut(ready);
    }
    const chance=saved.length===library.length ? .22 : saved.length ? .58 : .75;
    if(!directed()&&spots[page]&&page!=='index'&&((!saved.length&&page==='events')||Math.random()<chance))hideStory();
    follow();
    // The atlas measures its canvas after fonts and local map data are ready.
    if(directed()&&page==='alive'&&document.readyState!=='complete')window.addEventListener('load',()=>{
      requestAnimationFrame(()=>{if(directed()&&target&&!modal.open){
        const r=target.getBoundingClientRect();
        if(r.top<0||r.bottom>innerHeight)locate();
      }});
    },{once:true});
  }
  if(document.readyState==='complete')start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
