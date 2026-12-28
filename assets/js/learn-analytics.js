(() => {
  'use strict';
  if(window.LearnAnalytics)return;
  const key='lj-analytics-consent-v1', pendingKey='lj-sample-open';
  // Generated exclusively from known, measured public documents. No fallback to Home.
  const titles={
  "/alive/arcade.html": "Island Arcade | Jamaican Browser Games | Learn Jamaica",
  "/alive/bank.html": "Next in Line! · Jamaica Pulse Arcade",
  "/alive/baton-dash.html": "Baton Dash · Island Arcade",
  "/alive/bobsled.html": "Jamaica Bobsled · Island Arcade",
  "/alive/catch.html": "Catch a Living · Island Arcade",
  "/alive/coaster.html": "Handcart Derby & Coaster Run | Learn Jamaica",
  "/alive/bowl-fi-bat.html": "Bowl Fi Bat | Yard Cricket | Learn Jamaica Arcade",
  "/alive/dandy-shandy.html": "Dandy Shandy | Learn Jamaica Arcade",
  "/alive/domino.html": "Domino Yard · Jamaica Pulse Arcade",
  "/alive/driving-school.html": "Road Ready · Driving School · Island Arcade",
  "/alive/fight-night.html": "Kingston Fight Night · Island Arcade",
  "/alive/": "Jamaica Alive | Explore Jamaica’s 14 Parishes and Field Notes",
  "/alive/jelly-king.html": "Jelly King | Jamaican Coconut Stand Game | Learn Jamaica",
  "/alive/last-bus.html": "Last Bus · Island Arcade",
  "/alive/lunch.html": "Lunch Rush · Jamaica Pulse Arcade",
  "/alive/market-rush.html": "Market Rush · Island Arcade",
  "/alive/pickleball.html": "Island Pickleball | Learn Jamaica Arcade",
  "/alive/potholes.html": "Rim Rescue · Island Arcade",
  "/alive/proverb-showdown.html": "Proverb Showdown | Learn Jamaica",
  "/alive/pushcart.html": "Pushcart Derby | Learn Jamaica Arcade",
  "/alive/riddim.html": "Riddim Recall · Jamaica Pulse Arcade",
  "/alive/river-boss.html": "River Boss · Island Arcade",
  "/alive/river-mumma.html": "River Mumma · Golden Comb | Island Arcade",
  "/alive/rolling-calf.html": "Rolling Calf · Midnight Run | Island Arcade",
  "/alive/sheriff-story.html": "Who Shot the Sheriff? — Copper Bay",
  "/alive/sheriff.html": "Who Shot the Sheriff? · Island Arcade",
  "/alive/shine.html": "Red Light Shine · Island Arcade",
  "/alive/signal-the-plane.html": "Signal the Plane · Island Arcade",
  "/alive/tax.html": "One More Copy! · Jamaica Pulse Arcade",
  "/alive/taxi.html": "One and Ready! · Probox 3D · Island Arcade",
  "/alive/toll.html": "Toll Patrol · Island Arcade",
  "/alive/yard-legends.html": "Yard Legends · Island Arcade High Scores | Learn Jamaica",
  "/alive/yard-quiz-show.html": "Yard Quiz Show | Learn Jamaica",
  "/alive/yeng-yeng.html": "Yeng Yeng Express · Island Arcade",
  "/book.html": "The Psychology of Jamaicans | Book by Kyle Hector",
  "/carnival-signal.html": "Carnival Signal | Jamaica Pulse",
  "/cars.html": "Jamaica’s Garage | Learn Jamaica",
  "/comedy.html": "Laugh a Little · Jamaican comedy | Learn Jamaica",
  "/culture.html": "Culture · Who ran the year? Dancehall and reggae | Jamaica Pulse",
  "/decode.html": "Jamaican Signal Decoder | The Psychology of Jamaicans",
  "/events.html": "What’s on in Jamaica | Jamaica Pulse",
  "/excerpt.html": "Read a Sample | The Psychology of Jamaicans",
  "/family.html": "Where to live? Compare rents, schools & buses | Jamaica Pulse",
  "/finance.html": "Finance | Learn Jamaica",
  "/find-opportunities.html": "Jobs in Jamaica and Remote Opportunities | Learn Jamaica",
  "/folklore.html": "Duppies & Anancy stories · Jamaican folklore | Learn Jamaica",
  "/heritage.html": "Out of Many, One People · Jamaica’s ethnic groups | Learn Jamaica",
  "/heroes.html": "In Their Footsteps | Jamaica’s Seven National Heroes",
  "/": "Learn Jamaica | Jamaican Culture, History and Games",
  "/jamaican.html": "How Yardie Are You? | Jamaican Culture Quiz | Learn Jamaica",
  "/life-costs.html": "What Life Costs in Jamaica | Learn Jamaica",
  "/life-toolkit.html": "Life Toolkit | Jobs, Training and Household Costs in Jamaica",
  "/market.html": "Market day & Jamaican food stops | Jamaica Pulse",
  "/money-life.html": "Money and Life Decisions | Jamaican Family Budget Tools",
  "/next-move.html": "Find My Next Move | Explore Careers in Jamaica",
  "/one-table.html": "Out of Many, One Table · Rice and peas | Jamaica Pulse",
  "/opportunities.html": "Find an opportunity | Jamaica Pulse",
  "/patty.html": "Patty Dash · Jamaica Pulse Arcade",
  "/people.html": "Mood Reader & Population | Jamaica Pulse",
  "/play.html": "Island Passport | Jamaica Pulse",
  "/politics.html": "Who Represents Me? | Jamaican Political Atlas | Learn Jamaica",
  "/public-space.html": "Harmony Beach Park, Montego Bay | Jamaica Pulse",
  "/pulse.html": "Jamaica Pulse | Learn Jamaica",
  "/roots.html": "Our Roots | Explore Jamaican History | Learn Jamaica",
  "/skills-jamaica.html": "Skills Jamaica Needs | Career Paths and Training",
  "/slang.html": "Slang of the Day · The Psychology of Jamaicans",
  "/stocks.html": "Discover Jamaican Stocks | Learn Jamaica",
  "/tax-history.html": "What did “no new taxes” mean? | Jamaica Pulse",
  "/tourism.html": "Tourism Pulse · Jamaican ports and airports | Learn Jamaica",
  "/transport.html": "Transport · JUTC routes and taxis | Learn Jamaica",
  "/village-notes.html": "Village stories · Island Arcade · The Psychology of Jamaicans",
  "/water.html": "Water Watch | Jamaica Pulse",
  "/workshop.html": "Each one, teach one | Learn Jamaica",
  "/yard-time.html": "Yuh Remember? · Play through Jamaica · The Psychology of Jamaicans"
};
  const games={
  "/alive/bank.html": "bank",
  "/alive/baton-dash.html": "baton_dash",
  "/alive/bobsled.html": "bobsled",
  "/alive/catch.html": "fishing",
  "/alive/coaster.html": "coaster",
  "/alive/bowl-fi-bat.html": "bowl_fi_bat",
  "/alive/dandy-shandy.html": "dandy_shandy",
  "/alive/domino.html": "domino",
  "/alive/driving-school.html": "driving",
  "/alive/fight-night.html": "fight_night",
  "/alive/jelly-king.html": "jelly_king",
  "/alive/last-bus.html": "last_bus",
  "/alive/lunch.html": "lunch",
  "/alive/market-rush.html": "market_rush",
  "/alive/pickleball.html": "island_pickleball",
  "/alive/potholes.html": "potholes",
  "/alive/proverb-showdown.html": "proverb_showdown",
  "/alive/pushcart.html": "pushcart",
  "/alive/riddim.html": "riddim",
  "/alive/river-boss.html": "river_boss",
  "/alive/river-mumma.html": "river_mumma",
  "/alive/rolling-calf.html": "rolling_calf",
  "/alive/sheriff.html": "sheriff",
  "/alive/shine.html": "shine",
  "/alive/signal-the-plane.html": "signal_the_plane",
  "/alive/tax.html": "tax",
  "/alive/taxi.html": "taxi",
  "/alive/toll.html": "toll",
  "/alive/yard-quiz-show.html": "yard_quiz_show",
  "/alive/yeng-yeng.html": "yeng_yeng",
  "/comedy.html": "punchline",
  "/jamaican.html": "yardie",
  "/patty.html": "patty",
  "/play.html": "passport",
  "/yard-time.html": "marbles"
};
  const path=location.pathname.replace(/\/index\.html$/,'/');
  if(!Object.hasOwn(titles,path))return;
  const clean='https://learnjamaica.com'+path;
  // Only public catalogue variants can select a different game. No raw URL values enter events.
  function catalogue(){
    const params=new URLSearchParams(location.search);
    if(path==='/yard-time.html'){
      const variant=params.get('game');
      if(variant==='village')return 'taino';
      if(['sail','cane','receipt'].includes(variant))return variant;
    }
    if(path==='/heroes.html'){
      const story=params.get('story');
      if(['bogle','bustamante','nanny','sharpe','gordon','garvey','manley'].includes(story))return 'hero_'+story;
    }
    if(path==='/alive/potholes.html'&&params.get('lesson')==='1')return 'potholes_lesson';
    if(path==='/alive/coaster.html'&&['coast','hills'].includes(params.get('race')))return 'handcart';
    if(path==='/alive/sheriff-story.html')return 'sheriff_story';
    if(path==='/alive/arcade.html'&&location.hash==='#style-game')return 'island_style';
    return games[path];
  }
  let game=catalogue();
  const live=location.origin==='https://learnjamaica.com';
  const layer=window.dataLayer=window.dataLayer||[];
  const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  function gtag(){layer.push(arguments)}
  gtag('consent','default',{...denied});
  function saved(){
    try{
      const value=localStorage.getItem(key);
      return value==='yes'||value==='no'?value:null;
    }catch{return null}
  }
  // Map exact triples, never forward an arbitrary query, hostname or campaign.
  function acquisition(){
    const params=new URLSearchParams(location.search);
    const triple=['utm_source','utm_medium','utm_campaign'].map(k=>params.getAll(k));
    const partners={instagram:'social',facebook:'social',x:'social',whatsapp:'social',fieldnotes:'referral',newsletter:'email'};
    if(triple.every(a=>a.length===1)){
      const [[s],[m],[c]]=triple;
      if(Object.hasOwn(partners,s)&&partners[s]===m&&['arcade','book','culture','tools','island','challenge'].includes(c))
        return {entry_kind:'campaign',campaign_source:s,campaign_medium:m,campaign_name:c};
    }
    let host;
    try{host=new URL(document.referrer).hostname}catch{return {entry_kind:'unattributed'}}
    if(host===location.hostname)return {entry_kind:'internal'};
    const sources={
      'www.google.com':['google','organic'],'www.google.com.jm':['google','organic'],'www.bing.com':['bing','organic'],
      'www.instagram.com':['instagram','social'],'l.instagram.com':['instagram','social'],
      'www.facebook.com':['facebook','social'],'l.facebook.com':['facebook','social'],'m.facebook.com':['facebook','social'],
      't.co':['x','social'],'x.com':['x','social'],'fieldnotes.kylehector.com':['fieldnotes','referral']
    };
    if(!Object.hasOwn(sources,host))return {entry_kind:'other_external'};
    const [campaign_source,campaign_medium]=sources[host];
    return {entry_kind:'known_referral',campaign_source,campaign_medium,campaign_name:'referral'};
  }
  let choice=saved(),loaded=false,shift=null,completed=false,quizDone=false;
  const consented=()=>loaded&&choice==='yes';
  // Explicitly clear optional fields between events in the GTM data model.
  const blank={game_key:undefined,game_mode:undefined,finish_kind:undefined,share_channel:undefined,
    tool_key:undefined,quiz_key:undefined,pack_key:undefined,content_key:undefined,entry_kind:undefined};
  function emit(name,fields={}){
    if(consented())layer.push({event:'lj_'+name,clean_location:clean,...blank,...fields});
  }
  function load(){
    if(loaded||choice!=='yes')return;
    loaded=true;
    const {entry_kind,...campaign}=acquisition();
    gtag('set',{page_location:clean,page_title:titles[path],page_referrer:'',send_page_view:false,
      allow_google_signals:false,allow_ad_personalization_signals:false,ads_data_redaction:true,...campaign});
    gtag('consent','update',{...denied,analytics_storage:'granted'});
    layer.push({clean_location:clean,clean_title:titles[path],clean_referrer:'',...campaign});
    layer.push({'gtm.start':Date.now(),event:'gtm.js'});
    // QA and preview hosts exercise the same queue without connecting to Google.
    if(live){
      const script=document.createElement('script');
      script.async=true;script.referrerPolicy='no-referrer';
      script.src='https://www.googletagmanager.com/gtm.js?id=GTM-NN4TJJ78';
      document.head.appendChild(script);
    }
    emit('page_view',{entry_kind,game_key:game});
  }
  const modes=['solo','practice','timed','throw','dodge','survival','local','online','duo','trio','four','auto','manual'];
  const online=m=>['online','duo','trio','four'].includes(m);
  const fields=mode=>({game_key:game,game_mode:mode});
  function reset(){shift=null;quizDone=false}
  function start(mode='solo'){
    const next=catalogue();
    if(next!==game){game=next;reset();completed=false}
    if(!consented()||!game||shift||!modes.includes(mode))return;
    shift=mode;quizDone=false;
    if(online(mode))emit('multiplayer_join',fields(mode));
    emit('game_start',fields(mode));
    if(completed)emit('game_replay',fields(mode));
    completed=false;
  }
  function finish(kind='completed'){
    if(!consented()||!shift||!['completed','timeout','manual'].includes(kind))return;
    const mode=shift;shift=null;completed=true;
    const detail={...fields(mode),finish_kind:kind};
    emit('game_finish',detail);
    if(online(mode))emit('multiplayer_complete',detail);
  }
  function share(channel,id,challenge=false){
    if(!['native','whatsapp','copy','social'].includes(channel))return;
    const target=game||(path==='/alive/yard-legends.html'&&typeof id==='string'&&id.replaceAll('-','_'));
    if(!Object.values(games).includes(target)&&target!=='handcart')return;
    const detail={game_key:target,share_channel:channel};
    emit('share_intent',detail);
    if(channel==='whatsapp'||challenge===true)emit('challenge_intent',detail);
  }
  function record(name,detail){
    if(!consented())return;
    if(game==='jelly_king'&&['timed','practice'].includes(detail?.mode)){
      if(name==='game_start')start(detail.mode);
      if(name==='game_finish'&&shift===detail.mode)finish(detail.end);
    }else if(game==='yardie'&&['quiz_complete','quiz_share_intent'].includes(name)){
      if(!['yardie','film','who','mix'].includes(detail?.pack))return;
      if(name==='quiz_complete'){
        if(!shift||quizDone)return;
        quizDone=true;
      }
      emit(name,{game_key:game,quiz_key:'how_yardie',pack_key:detail.pack});
    }
  }
  // The separate Arcade Pass invitation build can report only these transitions.
  function challenge(action,id){
    if(path!=='/alive/yard-legends.html'||typeof id!=='string')return;
    const game_key=id.replaceAll('-','_');
    if(!Object.values(games).includes(game_key))return;
    if(action==='confirm'||action==='accepted'){
      emit(action==='confirm'?'challenge_intent':'challenge_sent',{game_key,share_channel:'arcade_pass'});
    }
  }
  window.LearnAnalytics=Object.freeze({record,reset,start,finish,share,challenge});
  const toolRules={
    '/transport.html':{click:{bus_routes:'.bus-card,#play',trip_planner:'#plan-link'},change:{trip_planner:'#plan-area,#plan-from,#plan-to'}},
    '/life-costs.html':{click:{food_basket:'#food-shop [data-product] button',currency:'#food-shop [data-currency]'}},
    '/family.html':{change:{car_cost:'#car-tool input',child_cost:'#child-tool input',household:'#budget input'}},
    '/money-life.html':{change:{budget:'#budget input'}},
    '/next-move.html':{click:{career_finder:'#make-plan'}},
    '/alive/':{click:{island_guide:'.atlas-token,#pin-list,.map-pin,[data-place]'}}
  };
  const used=new Set();
  for(const [type,rules] of Object.entries(toolRules[path]||{})){
    document.addEventListener(type,e=>{
      if(!consented()||!e.isTrusted)return;
      for(const [tool_key,selector] of Object.entries(rules)){
        if(!used.has(tool_key)&&e.target.closest?.(selector)){
          used.add(tool_key);emit('tool_use',{tool_key});
        }
      }
    },true);
  }
  function takeMarker(){
    try{
      const marker=Number(sessionStorage.getItem(pendingKey));
      sessionStorage.removeItem(pendingKey);
      return marker>0&&Date.now()>=marker&&Date.now()-marker<30000;
    }catch{return false}
  }
  // Retire only this site's GA cookies, including the parent-domain variant.
  function clearAnalyticsCookies(){
    if(!live)return;
    try{
      for(const name of ['_ga','_ga_2BVS6WDHG5']){
        for(const scope of ['','; Domain=learnjamaica.com']){
          document.cookie=name+'=; Path=/; Max-Age=0; Secure; SameSite=Lax'+scope;
        }
      }
    }catch{} // Browser may disable cookie access.
  }
  function change(next){
    choice=next;
    if(next==='yes'){load();return}
    takeMarker();reset();completed=false;used.clear();
    clearAnalyticsCookies();
    if(loaded){
      window['ga-disable-G-2BVS6WDHG5']=true;
      gtag('consent','update',{...denied});
      loaded=false;
      location.reload();
    }
  }
  function mount(){
    const aside=document.createElement('aside');aside.className='lj-analytics';aside.setAttribute('aria-label','Privacy');
    const settings=document.createElement('button');settings.type='button';settings.textContent='Analytics settings';
    const panel=document.createElement('section');panel.setAttribute('aria-label','Analytics preferences');panel.tabIndex=-1;const gameShell=path.startsWith('/alive/')&&!!game;
    panel.hidden=choice!==null||gameShell||!!document.querySelector('#arcade-nav');
    // The island, reader and stand-alone activities have their own mastheads.
    const afterMain=['/alive/','/people.html','/slang.html','/patty.html','/jamaican.html'].includes(path);
    const inline=afterMain?document.querySelector('body > main'):document.querySelector('.home-hero') || document.querySelector('.fin-nav') || document.querySelector('.yq-ribbon');
    const message=document.createElement('div');
    const question=document.createElement('p');
    question.textContent='Allow optional Google Analytics cookies?';
    const details=document.createElement('details'),summary=document.createElement('summary'),info=document.createElement('p');
    summary.textContent='What we count';
    info.textContent='With permission, Google Analytics uses cookies and browser identifiers to measure visits and returns, broad referral sources and approved campaigns. We count game rounds, online play, quizzes, share and challenge attempts, selected tools and links including job listings, Field Notes, the book and optional support. Clicks do not confirm payments. We leave out names, scores, answers, room codes, messages, searches, locations you enter and money figures. Google can process device and approximate geographic information. Decline to keep playing without analytics. You can withdraw in Analytics settings.';
    details.append(summary,info);
    message.append(question,details);
    panel.id='lj-analytics-choice';
    settings.setAttribute('aria-controls',panel.id);
    settings.setAttribute('aria-expanded',String(!panel.hidden));
    function display(open){
      panel.hidden=!open;
      settings.setAttribute('aria-expanded',String(open));
      if(!open)details.open=false;
    }
    const actions=document.createElement('div');
    actions.className='lj-choices';
    panel.append(message,actions);
    for(const [label,value] of [['Allow analytics','yes'],['Decline analytics','no']]){
      const b=document.createElement('button');b.type='button';b.textContent=label;
      b.addEventListener('click',()=>{
        try{localStorage.setItem(key,value)}catch{}
        display(false);change(value);settings.focus({preventScroll:true});
      });
      actions.append(b);
    }
    settings.addEventListener('click',()=>{
      display(panel.hidden);if(panel.hidden)return;panel.focus({preventScroll:true});
      panel.scrollIntoView({block:'nearest',behavior:'instant'});
    });
    panel.addEventListener('keydown',event=>{
      if(event.key==='Escape'){display(false);settings.focus()}
    });
    aside.append(settings,panel);
    // Leave room in the document for the choice. The shield still reopens it.
    if(inline){
      aside.classList.add('lj-inflow');
      inline.after(aside);
    }else document.body.append(aside);
    if(path.startsWith('/alive/')&&path!=='/alive/arcade.html'){
      const dock=()=>{
        const nav=document.querySelector('#arcade-nav');
        if(!nav&&(!gameShell||inline))return;
        if(nav&&nav.contains(settings))return;
        settings.title='Analytics settings';settings.setAttribute('aria-label','Analytics settings');
        settings.innerHTML='<svg aria-hidden="true" width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 1 18 4v6Q18 17 10 21 2 17 2 10V4Z"/><path d="M6 11l3 3 5-6"/></svg>';
        settings.style.minWidth='40px';
        if(!nav){
          const menu={coaster:'#launch',fight_night:'#splash',sheriff:'#splash',yeng_yeng:'#splash',handcart:'#launch',
            river_mumma:'#panel',rolling_calf:'#panel',river_boss:'#home',fishing:'#welcome',sheriff_story:'#next'}[game];
          aside.classList.add('lj-game-choice');
          if(menu){
            const rule=document.createElement('style');
            rule.textContent='body:has('+menu+'[hidden]) .lj-game-choice>button{display:none}';
            document.head.append(rule);
          }
          return;
        }
        nav.append(settings);
        const style=document.createElement('style');
        style.textContent='#arcade-nav:has([title="Analytics settings"]){gap:5px;padding-inline:8px}#arcade-nav:has([title="Analytics settings"]) .an-motion{min-width:0;font-size:12px;gap:4px}@media(max-width:375px),(max-height:540px) and (orientation:landscape){#arcade-nav:has([title="Analytics settings"]) .an-home{font-size:16px;white-space:nowrap}#arcade-nav:has([title="Analytics settings"]) .an-motion{font-size:10px;white-space:nowrap}#arcade-nav:has([title="Analytics settings"]) .an-motion:before{display:none}}';
        document.head.append(style);
      };
      dock();
    }
    function reconcile(){
      const next=saved();if(next===choice)return;
      display(next===null);change(next);
    }
    window.addEventListener('storage',e=>{if(e.key===key||e.key===null)reconcile()});
    window.addEventListener('pageshow',e=>{if(e.persisted)reconcile()});
    document.addEventListener('click',e=>{
      if(!consented()||e.defaultPrevented||e.button!==0)return;
      const a=e.target.closest?.('a[href]');
      if(!a||a.getRootNode()!==document||a.closest('#anancy,[data-anancy],#ask-anansi,.fn-spot,.fn-answer,[data-anansi],.find-help'))return;
      let u;try{u=new URL(a.href,location.href)}catch{return}
      if(u.origin==='https://payhip.com'&&u.pathname==='/b/5QwFv'){
        emit('book_checkout_outbound');
      }else if(u.origin==='https://ko-fi.com'&&u.pathname==='/learnjamaica'){
        emit('donation_outbound');
      }else if(u.origin===location.origin){
        if(u.pathname==='/excerpt.html'&&path!=='/excerpt.html'){
          if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&(!a.target||a.target==='_self')){
            try{sessionStorage.setItem(pendingKey,String(Date.now()));return}catch{}
          }
          emit('book_sample_open');
        }else if(u.pathname==='/find-opportunities.html'&&path!=='/find-opportunities.html'){
          emit('opportunities_click',{content_key:'job_board'});
        }
      }else if(path==='/find-opportunities.html'&&a.matches('#openings .opening a.ink')&&
        ['https://osc.gov.jm','https://jobs.smartrecruiters.com','https://job-boards.greenhouse.io'].includes(u.origin)){
        emit('job_outbound',{content_key:'employer_posting'});
      }else if(path==='/alive/'&&a.matches('a.fn-journal,a.fn-read')&&u.origin==='https://fieldnotes.kylehector.com'){
        emit('field_notes_outbound',{content_key:'field_notes'});
      }
    });
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
  if(choice==='no')clearAnalyticsCookies();
  load();
  if(takeMarker()&&path==='/excerpt.html')emit('book_sample_open');
})();
