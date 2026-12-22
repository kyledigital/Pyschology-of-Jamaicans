(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const link = (href, label, cls) => {
    const a = el('a', label, cls);
    a.href = href;
    return a;
  };
  const video = id => 'https://www.youtube.com/watch?v=' + id;
  const channel = id => 'https://www.youtube.com/channel/' + id;
  const accounts = {
      "Quite Perry": "UCsZvLkqj3-l-iRwmsQNSQBA",
      "TheDuttyBerryShow": "UC3xuyVf6tPuaszvHCcpEOXw",
      "Ity and Fancy Cat": "UCjuGOuxnZypdD78ehvklu3w",
      "kevin2wokrayzee": "UCcEgdGHeC_lvt58udVDkLWA",
      "Kyng Tavii": "UCwwCs4V44QJGddme_sEdQSg",
      "RushCam": "UClt53a-H3fPPCnTst-BmPKw",
      "Dextazlab": "UCOaUYGqKlgF0OapOYiMBbgQ",
      "Yaadman Etan": "UC7_99Wc7YeVbNrPmc-nXKTg",
      "Julie Mango": "UCtcLyQSf5BaF-aoKbJAEghA",
      "White Yardie": "UCFMnXt6LhVUtg3Puj3D1-1w",
      "J nel Comedy": "UCSgZkoV1VqYpYYD7GflXDng",
      "Andrew Trabass": "UC-VxjDKBDlJiXS7h4in_Ufw",
      "Prince Pine": "UCWO8yN1XabJGuPDPjzwnhNw",
      "Dale Elliott TV": "UCMpCpDUol6UTMgJXaJUdN-w",
      "Prince Guava": "UCFXCJSGjoTqU_Zr2Bu9DiOA"
  };
  const profiles = [
    {
      name:'Miss Lou', slug:'miss-lou', stage:'Storytelling',
      bio:'Listen for the pause. Louise Bennett-Coverley could turn the way somebody said a thing into the funniest part of the story.',
      watch:'Anancy and Pattoo', url:video('OsSNCrxvUqU'),
      source:['National Library of Jamaica','https://nlj.gov.jm/exhibition/misslou/']
    },
    {
      name:'Oliver Samuels', slug:'oliver-samuels', stage:'Television',
      bio:'In Oliver at Large, you could often see the trouble coming before Oliver did. Watch him and Volier Johnson trade memories of working together.',
      watch:'Oliver & Volier', url:video('uWiJJRhQSRY'),
      source:['Jamaica Information Service','https://jis.gov.jm/oliver-samuels-starring-in-comeback-series-2/']
    },
    {
      name:'Ity & Fancy Cat', slug:'ity-and-fancy-cat', stage:'Sketch comedy',
      bio:'Ian Ellis and Alton Hardware made a double act out of everyday Jamaican life. In Locked Out, watch the one who isn’t talking. Half the joke is in the reaction.',
      watch:'Locked Out', url:video('Y_ac6hwpneE'), account:'Ity and Fancy Cat',
      source:['Meet the duo','https://jamaicans.com/interviewjamaican-ity-and-fancycat/']
    },
    {
      name:'Bad Sekki', slug:'bad-sekki', stage:'Social comedy',
      bio:'Before the skits, Karlando Bailey worked in security. Hear the man behind Bad Sekki talk about taking his comedy from Jamaica to New York.',
      watch:'TVJ interview', url:video('vT3BWZ5I6Jo'),
      source:['Jamaica Observer','https://www.jamaicaobserver.com/2026/10/27/bad-sekki-jets-ny/']
    },
    {
      name:'Quite Perry', slug:'quite-perry', stage:'Creator collaborations', account:'Quite Perry',
      bio:'What changes when a sketch comic puts a whole group in front of the camera? Quite Perry lets his guests’ stories and reactions play off each other.',
      watch:'Quite Perry on YouTube', url:channel(accounts['Quite Perry']),
      source:['Jamaica Observer','https://www.jamaicaobserver.com/2020/09/17/quite-perry-talks-youtube-rise-and-changing-the-game-through-collaboration/']
    },
    {
      name:'Dutty Berry', slug:'dutty-berry', stage:'Commentary', account:'TheDuttyBerryShow',
      bio:'Tessanne Chin sang on The Voice. Dutty Berry turned the recap into its own show, complete with Jamaican running jokes and a place for fans to weigh in.',
      watch:'The Dutty Berry Show', url:channel(accounts.TheDuttyBerryShow),
      source:['Read the interview','https://jamaicans.com/interviewduttyberry/']
    },
    {
      name:'Prince Pine', slug:'prince-pine', stage:'Video comedy',
      bio:'A morning routine. A visit from Granny’s friend. Prince Pine turned the small dramas of home into skits and a hobby into a career.',
      watch:'Morning Routine', url:video('IxlwMhh0Jtk'), account:'Prince Pine',
      source:['Jamaica Observer','https://www.jamaicaobserver.com/2016/03/31/jas-prince-of-vlogging/']
    },
    {
      name:'Julie Mango', slug:'julie-mango', stage:'Character comedy',
      bio:'Juliet Bodley can give you both sides of a family conversation. A change of voice and a look are often enough to tell you who’s in charge.',
      watch:'Jamaican Parenting', url:video('UoV5JVoQnMU'), account:'Julie Mango',
      source:['Julie’s site','https://www.julietbodley.com/']
    },
    {
      name:'Dale Elliott Jr.', slug:'dale-elliott-jr', stage:'Stand-up',
      bio:'From short videos in Kingston to the stand-up stage, Dale Elliott Jr. turns childhood memories into stories. Listen for the moment he switches characters.',
      watch:'Bad Pickney', url:video('N0DifqFM1eo'), account:'Dale Elliott TV',
      source:['Dale’s site','https://www.daleelliottjr.com/']
    },
    {
      name:'Kevin2woKrayzee', slug:'kevin2wokrayzee', stage:'Sketch comedy',
      bio:'Manchester’s Kevin Swaby brings a DJ’s patter to the smallest of stages. In Jamaican DJs, see how much of a dance he can conjure up with just a mic and a look.',
      watch:'Jamaican DJs', url:video('u_-SxCJ6Tho'), account:'kevin2wokrayzee',
      source:['Meet Kevin','https://13thstreetpromotions.com/2017/02/16/get-to-know-kevin2wokrayzee/']
    },
    {
      name:'Kyng Tavii', slug:'kyng-tavii', stage:'Sketch comedy',
      bio:'Try keeping a straight face when a phone call takes a turn. Kyng Tavii squeezes a whole scene out of a very Jamaican idea for a hotline.',
      watch:'The hotline skit', url:video('6RcUNPsr-qU'), account:'Kyng Tavii',
      source:['Jamaica Star','https://jamaica-star.com/article/entertainment/20220411/kyng-tavii-gets-his-own-show']
    },
    {
      name:'Andrew Trabass', slug:'andrew-trabass', stage:'Video comedy',
      bio:'Before the films and the music, there were the early Trabass TV sketches. In Jamaican Road Rage, the drive is almost beside the point.',
      watch:'Jamaican Road Rage', url:video('QZIygH0Q078'), account:'Andrew Trabass',
      source:['Read the interview','https://www.kaboommag.com/post/trabass-returns-to-vlogging-balancing-fatherhood-and-the-digital-world']
    },
    {
      name:'Prince Guava', slug:'prince-guava', stage:'Online comedy',
      bio:'Jeheil Pearson watched Prince Pine’s videos and decided to give comedy a try. His team turns everyday encounters into improvised scenes. One studio joke became a song.',
      account:'Prince Guava',
      url:video('alFeEHkE3NQ'), watch:'ABC Badness · Music video',
      source:['Jamaica Observer','https://www.jamaicaobserver.com/2026/12/20/prince-guava-little-madness-lot-laughter-dreams-beyond-screen/'],
      image:'/assets/images/guava-studio.webp'
    }
  ];
  // Public profile links from the creators’ own sites, channel descriptions
  // and TikTok's profile oEmbed. Editorial order is independent of the feed.
  const shortPicks = [
    ['julie-mango','iamjuliemango','iamjuliemango','One woman, both sides of the argument. Catch the exact moment Julie switches from the child to the parent.'],
    ['bad-sekki','bad_sekki','dr.hon.bad_sekki','Watch the pause before Bad Sekki answers. You can almost hear the comeback before he says a word.'],
    ['prince-guava','prince_guava_official','prince_guava','Watch how seriously the crew takes a ridiculous idea. That straight face is half the joke.'],
    ['kevin2wokrayzee','kevin2wokrayzee',null,'Start with Kevin in DJ mode. How much of a whole dance can one man fit into a few seconds?'],
    ['prince-pine','prince_pine','princepine876','A morning routine, a friend of Granny’s, a look across the room. See which little detail gives you a flashback.'],
    ['quite-perry','quiteperry','perryquite','Watch the people around Perry. Sometimes the best part of the story is the person trying hard to keep quiet.'],
    ['dale-elliott-jr','daleelliottjr','daleelliottjr','Listen for the voice change when a childhood story goes from his side to the grown-ups’ version.'],
    ['kyng-tavii','taviidon__','kyngtavii','Give Tavii an ordinary phone call. How long before the conversation goes completely sideways?'],
    ['dutty-berry','duttyberryshow',null,'Hear how a familiar TV moment changes once Dutty Berry puts a Jamaican running commentary over it.'],
    ['andrew-trabass','trabass',null,'Watch how an everyday disagreement escalates. You may recognise somebody from your own group chat.']
  ].map(([slug,instagram,tiktok,tip])=>({slug,instagram,tiktok,tip}));
  const shortBySlug = new Map(shortPicks.map(p=>[p.slug,p]));
  function socialLinks(parent,pick,reels=false) {
    if(!pick)return;
    if(pick.tiktok)parent.append(link('https://www.tiktok.com/@'+pick.tiktok,'TikTok'));
    if(pick.instagram)parent.append(link('https://www.instagram.com/'+pick.instagram+'/'+(reels?'reels/':''),reels?'Instagram Reels':'Instagram'));
  }
  const portrait = (index, tag='span') => {
    const card = el(tag, null, 'portrait');
    // A standalone illustration never indexes either of the existing portrait sheets.
    if (profiles[index].image) {
      card.classList.add('studio');
      card.style.backgroundImage='url('+profiles[index].image+')';
      return card;
    }
    if (index>=9) card.classList.add('encore');
    card.style.backgroundPosition = (index % 3 * 50) + '% ' + (index>=9 ? 50 : Math.floor(index / 3) * 50) + '%';
    return card;
  };
  const faces = profiles.map(({name}, i) => {
    const face = portrait(i,'button');
    face.append(el('span', name));
    if(profiles[i].image) face.append(el('small','Online comedy'));
    face.setAttribute('aria-controls','mic');
    face.addEventListener('click', () => select(i,true));
    $('#faces').append(face);
    return face;
  });
  let selected;
  function select(i, navigate=false) {
    selected = (i + profiles.length) % profiles.length;
    const p = profiles[selected];
    faces.forEach((face,index) => face.setAttribute('aria-pressed', String(index === selected)));
    $('#format').textContent = String(selected+1).padStart(2,'0') + ' / ' + p.stage;
    const links = el('div',null,'profile-links');
    if (document.querySelector('[data-story="'+p.slug+'"]')) links.append(link('#story-'+p.slug,'Behind the Laugh'));
    if (p.account&&p.url!==channel(accounts[p.account])) links.append(link(channel(accounts[p.account]),'Channel'));
    socialLinks(links,shortBySlug.get(p.slug));
    links.append(link(p.source[1],p.source[0]));
    const play = link(p.url, 'Watch ' + p.watch, 'watch');
    $('#bio').replaceChildren(el('h2',p.name),el('p',p.bio),play,links);
    if (navigate) {
      if (location.hash !== '#' + p.slug) history.pushState(null,'','#'+p.slug);
      reveal();
    }
  }
  function reveal() {
    const bio = $('#mic').getBoundingClientRect();
    const face = faces[selected].getBoundingClientRect();
    const headroom = $('.laugh-nav').offsetHeight + 12;
    // On a short screen leave the links just below the fold before clipping a face.
    // Keep the name and beginning of the story in view as well.
    const target = Math.min(bio.top,face.top)-headroom;
    const intro = $('#bio p');
    const firstLine = intro.getBoundingClientRect().top + parseFloat(getComputedStyle(intro).lineHeight);
    const fits = firstLine - target <= innerHeight;
    const below = bio.bottom - innerHeight + 10;
    const delta = fits ? Math.min(target,Math.max(0,below)) :
      Math.min(bio.top-headroom,Math.max(0,below));
    if (Math.abs(delta)>1) window.scrollBy({top:delta,behavior:'instant'});
  }
  $('#prev-comic').onclick = () => select(selected-1,true);
  $('#next-comic').onclick = () => select(selected+1,true);
  // The running order belongs to the editors. Change the starting story once
  // per week at midnight in Jamaica, never in the middle of someone's reading.
  const stories = [...document.querySelectorAll('.stories article')];
  const firstEdition = Date.parse('2026-12-20T00:00:00-05:00');
  const lead = Math.max(0,Math.floor((Date.now()-firstEdition)/(7*86400000))) % stories.length;
  let currentStory = lead;
  for(const story of stories) {
    const figure=story.querySelector('figure');
    if(!figure.querySelector('img')) {
      const i=profiles.findIndex(p=>p.slug===story.dataset.story);
      const face=portrait(i);
      face.setAttribute('aria-hidden','true');
      figure.prepend(face);
    }
  }
  function showStory(n, move=false) {
    currentStory=(n+stories.length)%stories.length;
    stories.forEach((story,i)=>{story.hidden=i!==currentStory});
    const story=stories[currentStory];
    const name=story.querySelector('.story-person').textContent;
    const count=(currentStory+1)+' / '+stories.length;
    $('#story-count').textContent=count;
    $('#story-count').setAttribute('aria-label',name+', story '+count);
    if(move) {
      const url='#story-'+story.dataset.story;
      history.pushState(null,'',url);
      const top=$('.story-heading').getBoundingClientRect().top;
      if (top < $('.laugh-nav').offsetHeight) $('#behind-the-laugh').scrollIntoView();
    }
  }
  $('#back-story').onclick=()=>showStory(currentStory-1,true);
  $('#next-story').onclick=()=>showStory(currentStory+1,true);
  $('.story-switch').hidden=false;
  showStory(lead);
  function openLink() {
    const target=location.hash;
    const n=stories.findIndex(story=>'#story-'+story.dataset.story===target);
    if(n>=0||target==='#behind-the-laugh'){
      if(selected==null)select(6);
      showStory(n>=0?n:lead);
      if(n>=0) $('#behind-title').focus({preventScroll:true});
      document.fonts.ready.then(()=>requestAnimationFrame(()=>{
        if(location.hash===target) $('#behind-the-laugh').scrollIntoView();
      }));
      return;
    }
    const i = profiles.findIndex(p => p.slug === location.hash.slice(1));
    if (i >= 0) {
      select(i);
      const hash = location.hash;
      document.fonts.ready.then(() => requestAnimationFrame(() => {
        if (location.hash === hash) reveal();
      }));
    } else if (selected==null || !location.hash || location.hash==='#comics') select(6);
  }
  openLink();
  addEventListener('hashchange', openLink);

  // Editorial clips are independent of the rolling statistics.
  const clips = [
    [6,'My granny friend is wilding!','qH6808VIeyA'],
    [2,'Who Is the Bigger Boss?','555vxmxrqMQ'],
    [7,'Jamaican Parenting · Compilation','UoV5JVoQnMU'],
    [8,'Bad Pickney · Stand-up','N0DifqFM1eo'],
    [10,'If Jamaica had a hotline like this','6RcUNPsr-qU'],
    [11,'Jamaican Road Rage','QZIygH0Q078'],
    [9,'Worst Than That · With Kyng Tavii & Kyng Taj','4h49EaaOAfs'],
    [0,'Anancy and Pattoo · Storytelling','OsSNCrxvUqU'],
    [9,'Jamaican DJs','u_-SxCJ6Tho']
  ];
  for (const [index,title,id] of clips) {
    const a = link(video(id),null,'skit');
    const name = profiles[index].name;
    const art = portrait(index);
    art.setAttribute('aria-hidden','true');
    const caption = el('span');
    caption.append(el('small',name),el('b',title));
    const play = el('i','▶');
    play.setAttribute('aria-hidden','true');
    a.append(art,caption,play);
    $('#skit-list').append(a);
  }

  // Each result is a video. Only compare the public totals observed on that upload.
  const windowMs=30*86400000;
  const date=(iso,time=false)=>new Intl.DateTimeFormat('en-GB',{
    day:'numeric',month:'short',year:'numeric',timeZone:'America/Jamaica',
    ...(time ? {hour:'2-digit',minute:'2-digit'} : {})
  }).format(new Date(iso));
  const validCount=n=>Number.isSafeInteger(n)&&n>=0&&n<1e14;
  // Music-style sleeves, with a measured clip chart and two editorial collections.
  const classics=[
    ['oliver-samuels','Oliver at Large · Mad Max','Watch Oliver’s face as trouble catches up with him.','-cOuAkwVKWs','Jet Star Music','Mad Max'],
    ['miss-lou','Miss Lou on Jamaican Proverbs','How much of a story can fit in a single saying? Listen for the little lesson tucked into the laugh.','ZYAxQ3BIF3g','National Library of Jamaica','Proverbs'],
    ['ity-and-fancy-cat','Locked Out','Watch the one who isn’t talking. The reaction tells its own story.','Y_ac6hwpneE','Ity and Fancy Cat','Locked Out'],
    ['miss-lou','Anancy and Pattoo','Listen for the voices Miss Lou gives the characters as the trick unfolds.','OsSNCrxvUqU','National Library of Jamaica','Anancy'],
    ['oliver-samuels','Oliver & Volier · TVJ interview','Two scene partners look back on the work behind the laughs.','uWiJJRhQSRY','Television Jamaica','Oliver & Volier'],
    ['ity-and-fancy-cat','Who Is the Bigger Boss?','Keep an eye on who thinks they’re in charge. Does that change by the end?','555vxmxrqMQ','Ity and Fancy Cat','Bigger Boss']
  ].map(([slug,title,tip,id,credit,label])=>({slug,title,tip,id,credit,label}));
  const decks={
    'short-form':['Short-form','picks.','Editor’s picks · Creator profiles','Choose a short-form creator'],
    trending:['Clip','chart.','YouTube · Worldwide counts · Uploads in the past 30 days','Choose a YouTube clip'],
    classics:['Comedy','classics.','From the archive · Editor’s picks','Choose a classic']
  };
  const covers={RushCam:'yard/camera',Dextazlab:'schoolyard/4','Yaadman Etan':'yard/patty','White Yardie':'yard/dominoes','J nel Comedy':'schoolyard/6'};
  const stage=$('#feature'),rack=$('#sleeves'),scope=$('#deck-scope');
  const pad=n=>String(n).padStart(2,'0');
  let mode='trending',network='all',metric='views',videos=[],items=[],position=0,snapshot=null;
  function art(item){
    const face=profiles.indexOf(item.person);
    const art=face<0?el('span',null,'portrait'):portrait(face);
    if(face<0)art.style.backgroundImage='url(/assets/images/'+(covers[item.name]||'yard/camera')+'.jpg)';
    if(face<0||item.person.image)art.classList.add('single-print');
    art.setAttribute('aria-hidden','true');
    return art;
  }
  function showPick(i,move=false){
    if(!items.length)return;
    position=(i+items.length)%items.length;
    const item=items[position],person=item.person;
    const ranked=mode==='trending',short=mode==='short-form';
    const name=person?.name||item.name;
    const frame=el('div',null,'cover-print');
    frame.append(art(item),el('small',person?'AI illustration':'Cover illustration'));
    const copy=el('div',null,'feature-copy');
    const strip=el('div',null,'deck-label');
    const order=ranked&&metric!=='latest'?'Clip No. '+pad(position+1):short?'Short form':ranked?'New uploads':'Archive';
    const tag=ranked?'Posted '+date(item.pick.published):short?person.stage:item.credit;
    strip.append(el('b',order),el('span'),el('small',tag));
    const heading=el('h3',name,name.length>13?'long-name':null);
    if(name==='Kevin2woKrayzee')heading.replaceChildren('Kevin2wo',el('wbr'),'Krayzee');
    copy.append(strip,heading);
    const actions=el('div',null,'watch-actions'),more=el('div',null,'watch-more');
    if(ranked){
      const v=item.pick;
      const count=metric==='ratings'?'ratings':'views';
      if(validCount(v[count])){
        const tally=el('div',null,'tally');
        const number=el('b',v[count].toLocaleString('en-US')+' '+(v[count]===1?count.slice(0,-1):count));
        tally.append(number);
        if(metric!=='latest'&&items[0].pick[count]>0){
          const bar=el('span');
          bar.style.setProperty('--fill',(v[count]/items[0].pick[count]*100)+'%');
          bar.setAttribute('aria-hidden','true');tally.append(bar);
        }
        copy.append(tally);
      }
      copy.append(el('p',v.title||'Watch on YouTube','clip-name'));
      actions.append(link(video(v.id),'Watch on YouTube','watch'));
      more.append(link(channel(item.id),'Channel'));
      socialLinks(more,shortBySlug.get(person?.slug));
    }else{
      if(!short)copy.append(el('b',item.title,'archive-title'));
      copy.append(el('p',item.tip));
      if(short){
        socialLinks(actions,item,true);
        if(network==='instagram') actions.prepend(actions.lastElementChild);
      }else actions.append(link(video(item.id),'Watch on YouTube','watch'));
    }
    if(person)more.append(link('#'+person.slug,'Profile'));
    if(!ranked&&person&&document.querySelector('[data-story="'+person.slug+'"]'))more.append(link('#story-'+person.slug,'Behind the Laugh'));
    copy.append(actions,more);
    stage.replaceChildren(frame,copy);
    [...rack.children].forEach((button,j)=>button.setAttribute('aria-pressed',String(j===position)));
    $('#deck-count').textContent=(position+1)+' / '+items.length+' · '+(item.label||name);
    if(rack.scrollWidth>rack.clientWidth){
      const child=rack.children[position].getBoundingClientRect(),box=rack.getBoundingClientRect();
      if(child.left<box.left||child.right>box.right)rack.scrollLeft+=child.left-box.left-(box.width-child.width)/2;
    }
    if(move&&stage.getBoundingClientRect().top<$('.laugh-nav').offsetHeight){
      stage.scrollIntoView({behavior:'instant',block:'start'});
    }
  }
  function drawDeck(){
    const ranked=mode==='trending';
    const source=ranked?videos:mode==='classics'?classics:shortPicks.filter(row=>network==='all'||row[network]);
    items=source.map(row=>({...row,person:profiles.find(p=>ranked?p.account===row.name:p.slug===row.slug)}));
    $('#showcase').hidden=$('.turn-deck').hidden=!items.length;
    $('#deck-prev').disabled=$('#deck-next').disabled=items.length<2;
    rack.replaceChildren();stage.replaceChildren();
    rack.setAttribute('aria-label',decks[mode][3]);
    for(const [i,item] of items.entries()){
      const name=item.person?.name||item.name;
      const button=el('button');
      button.type='button';
      button.setAttribute('aria-controls','feature');
      button.setAttribute('aria-label',[name,item.title||item.pick?.title].filter(Boolean).join(' · '));
      const text=el('span',item.label||name,'cut-label');
      if(name==='Kevin2woKrayzee')text.replaceChildren('Kevin2wo',el('wbr'),'Krayzee');
      button.append(art(item),text);
      if(ranked&&metric!=='latest')button.append(el('strong',pad(i+1)));
      button.onclick=()=>showPick(i,true);
      rack.append(button);
    }
    showPick(0);
  }
  function activateDeck(scroll=false){
    const hash=location.hash.slice(1);
    if(!Object.hasOwn(decks,hash)&&scroll)return;
    mode=Object.hasOwn(decks,hash)?hash:'trending';
    const [label,end,subtitle]=decks[mode];
    $('#trend-title').replaceChildren(label+' ',el('em',end));
    scope.textContent=subtitle;
    if(mode==='trending'&&snapshot){
      const archived=Date.now()-Date.parse(snapshot.checked)>48*3600000;
      scope.textContent=(archived?'Archive · ':'')+date(snapshot.checked)+' · Worldwide · Posted in the last 30 days';
    }
    const isChart=mode==='trending';
    $('#chart-data').hidden=$('[data-metric]').parentElement.hidden=!isChart;
    $('.platforms').hidden=mode!=='short-form';
    const note=$('#guide-note');
    note.hidden=isChart;
    note.textContent=mode==='classics'?'We pick the performance, whatever the upload date. The clips open on YouTube.':'These are handpicked creators. Open their TikTok or Instagram Reels to watch. The apps may ask you to sign in.';
    document.querySelectorAll('.watch-modes a').forEach(a=>{
      if(a.hash==='#'+mode)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    drawDeck();
    if(scroll)$('#trending').scrollIntoView({behavior:'instant'});
  }
  $('#deck-prev').onclick=()=>showPick(position-1,true);
  $('#deck-next').onclick=()=>showPick(position+1,true);
  rack.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
    e.preventDefault();
    const target=e.key==='Home'?0:e.key==='End'?items.length-1:position+(e.key==='ArrowRight'?1:-1);
    showPick(target);rack.children[position].focus({preventScroll:true});
  });
  let swipe;
  // Keep the touched element mounted through touchend. Otherwise a browser may
  // swallow the next tap while it is still finishing the previous gesture.
  stage.addEventListener('touchstart',e=>{
    swipe=e.touches.length===1&&!e.target.closest('a')?e.touches[0]:null;
  },{passive:true});
  stage.addEventListener('touchcancel',()=>{swipe=null});
  stage.addEventListener('touchmove',e=>{
    if(!swipe||e.touches.length!==1)return;
    const dx=Math.abs(e.touches[0].clientX-swipe.clientX);
    const dy=Math.abs(e.touches[0].clientY-swipe.clientY);
    if(dy>12&&dy>dx)swipe=null;
    else if(e.cancelable&&dx>8&&dx>dy*1.7)e.preventDefault();
  },{passive:false});
  stage.addEventListener('touchend',e=>{
    if(!swipe||e.touches.length||swipe.identifier!==e.changedTouches[0].identifier)return;
    const end=e.changedTouches[0];
    const dx=end.clientX-swipe.clientX,dy=end.clientY-swipe.clientY;
    swipe=null;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.7){
      if(e.cancelable)e.preventDefault();
      showPick(position+(dx<0?1:-1));
    }
  },{passive:false});
  for(const filter of document.querySelectorAll('[data-network]'))filter.onclick=()=>{
    network=filter.dataset.network;
    for(const b of document.querySelectorAll('[data-network]'))b.setAttribute('aria-pressed',String(b===filter));
    drawDeck();
  };
  activateDeck();
  addEventListener('hashchange',()=>activateDeck(true));
  function chart(sortBy) {
    metric=sortBy;
    $('#main').classList.toggle('can-move',!!window.islandMotion?.current?.());
    const root=$('#ranking'), coverage=$('#checked'), note=$('#snapshot');
    const latest=metric==='latest';
    const value=x=>latest?Date.parse(x.published):x[metric];
    const order=(x,y)=>value(y)-value(x)||Date.parse(y.published)-Date.parse(x.published);
    document.querySelectorAll('[data-metric]').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.dataset.metric===metric));
    });
    root.replaceChildren();
    coverage.replaceChildren();
    const clips=[];
    let success=0, earliest=snapshot?.checked;
    for(const [name,id] of Object.entries(accounts)) {
      const row=snapshot?.channels[id];
      const valid=Array.isArray(row?.items)&&typeof row.at==='string'&&
        row.at.slice(0,10)===snapshot.day&&Date.parse(row.at)<=Date.parse(snapshot.checked);
      const stamp=valid&&Date.parse(row.at);
      const pick=valid&&row.items.filter(x=>x&&/^[a-zA-Z0-9_-]{11}$/.test(x.id)
        &&(latest||validCount(x[metric]))&&Date.parse(x.published)>stamp-windowMs
        &&Date.parse(x.published)<=stamp).sort(order)[0];
      if(valid){success++; if(row.at<earliest)earliest=row.at;}
      if(pick) clips.push({name,id,pick});
      const item=el('li');
      const label=!valid?'Check unavailable':pick?'Checked '+date(row.at,true):
        row.items.length?'No '+metric+' count available':'No uploads in this sample';
      item.append(link(channel(id),name),el('span',label));
      coverage.append(item);
    }
    videos=clips.sort((a,b)=>order(a.pick,b.pick)||a.name.localeCompare(b.name));
    $('#clip-list').hidden=!videos.length;
    if(mode==='trending')activateDeck();
    if(!success){
      note.textContent='Clips unavailable. Open the channel list below or try our skit picks.';
      return;
    }
    const stale=Date.now()-Date.parse(snapshot.checked)>48*3600000;
    const range=date(earliest,true)+(earliest===snapshot.checked?'':'–'+date(snapshot.checked,true).slice(-5));
    note.textContent=(stale?'Archive · ':'')+'Checked '+range+' Jamaica time · '+
      success+'/'+Object.keys(accounts).length+' channels · '+clips.length+(clips.length===1?' clip':' clips');
    if(!clips.length) {
      note.textContent+=' · No qualifying uploads';
      return;
    }
    for(const [index,{name,id,pick}] of clips.entries()) {
      const li=el('li'), copy=el('div',null,'upload');
      const title=typeof pick.title==='string'&&pick.title.trim()?pick.title:'Watch on YouTube';
      const play=link(video(pick.id),title,'video');
      const icon=el('span',latest?'▶':pad(index+1),'play-clip');
      icon.setAttribute('aria-hidden','true');
      play.prepend(icon);
      copy.append(play,link(channel(id),name,'creator'),
        el('small','Published '+date(pick.published)));
      const stat=el('div',null,'stat');
      for(const field of (metric==='ratings'?['ratings','views']:['views','ratings'])){
        if(!validCount(pick[field])) continue;
        const total=el('span');
        total.append(el('strong',pick[field].toLocaleString('en-US')),' '+(pick[field]===1?field.slice(0,-1):field));
        stat.append(total);
      }
      li.append(copy,stat);
      root.append(li);
    }
  }
  for(const b of document.querySelectorAll('[data-metric]')) b.onclick=()=>chart(b.dataset.metric);
  const chartReady=fetch('/assets/pulse-auto.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(data=>{
    const src=data?.comedy;
    if(src?.channels&&typeof src.checked==='string'&&src.checked.slice(0,10)===src.day&&
      Number.isFinite(Date.parse(src.checked)))snapshot=src;
    chart(metric);
  }).catch(()=>{snapshot=null;chart(metric)});

  // Original wordplay. There is a written ending, but a funnier answer at home still wins the room.
  const jokes = [
    ['Granny tell mi fi bring a little something to Sunday dinner. Mi carry a fork. She look pon mi and seh…',
     '“Good. Start wid di garden.”','“Sunday start early.”','“Go count di chairs.”'],
    ['Mi neighbour borrow mi ladder one time. Three months later mi ask if him ever bringing it back. Him seh…',
     '“Mi a work mi way down to it.”','“Check under di mat.”','“Ask mi after summer.”'],
    ['After an hour waiting for the taxi to fill, mi ask the driver, “How much more?” Him seh, “One.” One what?',
     'One more person fi sit pon mi lap.','One more song on the radio.','One more stop before Half Way Tree.'],
    ['Mi tell the barber, “Just a little off the top.” Him nod and seh…',
     '“Alright, keep fifty dollar.”','“Turn yuh head to the left.”','“Yuh miss last week.”'],
    ['Mi ask Auntie for her secret to good rice and peas. She lean in close and whisper…',
     '“Tell everybody dinner ready two hours early.”','“Buy a bigger spoon.”','“Put the pot by the window.”'],
    ['Mi cousin seh him start going to the gym five days a week. How the first week go?',
     'Him know all five security guards.','Him wash two pair of socks.','Him reach before the rain.'],
    ['Mi tell my uncle fi stop slamming dominoes. The baby just fall asleep. What him do?',
     'Him whisper “six-love” and crack the table.','Him turn down the radio.','Him ask who bring the baby.'],
    ['Mi granny get a smartphone. First voice note was eleven minutes long. Last thing mi hear?',
     '“How mi start recording now?”','“Call yuh auntie.”','“Don’t forget the bread.”'],
    ['Mi put a sign on the gate saying “Beware of dog.” Postman ask if the dog bite. Mi seh…',
     '“No, but him will walk yuh home and stay.”','“Him not here today.”','“Only when rain fall.”'],
    ['Mi friend seh him a save money by walking behind the bus. What did his mother tell him?',
     '“Walk behind a taxi tomorrow. Save more.”','“Wear better shoes.”','“Carry small change.”']
  ];
  function shuffle(items) {
    const a=items.slice();
    for(let i=a.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const setup=$('#set-up'), answers=$('#answers'), next=$('#next-joke');
  const status=$('#verdict'), share=$('#share-joke'), scoreline=$('#counter');
  const cheers=['Who seh Tom fool?','Yuh catch mi!','A who show yuh mi script?','Big laugh fi dat one!', 'Yuh know di timing!'];
  const misses=['Yuh write a remix!', 'Mi did hide dat one.', 'Good try, mi fren.', 'Keep dat one fi di sequel.', 'A next twist mi had in mind.'];
  let hand, n, score;
  function round(focus) {
    window.YardReply?.clear();
    next.hidden=true;
    share.hidden=true;
    status.textContent='';
    answers.replaceChildren();
    scoreline.textContent='Joke '+(n+1)+' / 5  ·  '+score+' right';
    const [prompt, ending, ...others]=hand[n];
    setup.textContent=prompt;
    for (const line of shuffle([ending,...others])) {
      const choice=el('button',line);
      choice.onclick=()=>{
        if (!next.hidden) return;
        window.LearnAnalytics?.start();const yes=line===ending;
        if(yes) score++;
        for(const button of answers.children){
          button.disabled=true;
          if(button.textContent===ending) button.classList.add('correct');
          else if(button===choice) button.classList.add('miss');
        }
        scoreline.textContent='Joke '+(n+1)+' / 5  ·  '+score+' right';
        status.textContent=(yes?'Right! '+cheers[n]:misses[n]+' Nansi wrote '+ending);
        next.textContent=n===4?'See my score':'Next joke';
        next.hidden=false;
        next.focus({preventScroll:true});
        next.scrollIntoView({block:'nearest'});
        window.YardReply?.show(answers,yes,'yard',{finale:true});
      };
      answers.append(choice);
    }
    if (focus) {
      setup.focus({preventScroll:true});
      setup.closest('.joke-turn').scrollIntoView({block:'nearest'});
    }
  }
  function start(focus){
    window.YardLegends?.begin();hand=shuffle(jokes).slice(0,5);
    n=score=0;
    round(focus);
  }
  next.onclick=()=>{
    if(n===5) return start(true);
    if(++n<5) return round(true);
    window.YardReply?.clear();
    window.YardLegends?.finish('',score,[score,5-score],'verdict');scoreline.textContent='Round complete';
    setup.textContent=score+' / 5 · '+(score===5?'Mi hiring yuh!':score>2?'Yuh get the joke!':'Yuh have yuh own style!');
    answers.replaceChildren();
    status.textContent='Try these on somebody at home. See if dem catch it.';
    next.textContent='Play again';
    share.hidden=false;
    setup.focus({preventScroll:true});
  };
  share.onclick=async()=>{
    const url=location.origin+'/comedy.html#punchline';
    try{
      if(navigator.share) await navigator.share({title:'Guess the Punchline with Nansi',url});
      else {await navigator.clipboard.writeText(url);status.textContent='Game link copied.';}
    }catch(error){if(error.name!=='AbortError')status.textContent=url}
  };
  start(false);
  // A reload can restore the previous scroll offset before the chart expands.
  // Realign a shared link below the chart only if the reader hasn't moved on.
  const initialHash=location.hash;
  if(['#punchline','#skits'].includes(initialHash)){
    const guard=new AbortController();
    for(const event of ['pointerdown','wheel','keydown','touchstart','hashchange']){
      addEventListener(event,()=>guard.abort(),{signal:guard.signal,passive:true});
    }
    Promise.all([chartReady,document.fonts.ready]).then(()=>requestAnimationFrame(()=>{
      if(!guard.signal.aborted&&location.hash===initialHash){
        $(initialHash).scrollIntoView({block:'start',behavior:'instant'});
      }
      guard.abort();
    }));
  }
})();
