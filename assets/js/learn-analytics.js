(() => {
  'use strict';
  if(window.LearnAnalytics)return;
  const key='lj-analytics-consent-v1', pendingKey='lj-sample-open';
  // Generated exclusively from known, measured public documents. No fallback to Home.
  const allowedPaths=new Set(["/alive/arcade.html","/alive/bank.html","/alive/baton-dash.html","/alive/bobsled.html","/alive/catch.html","/alive/domino.html","/alive/driving-school.html","/alive/fight-night.html","/alive/","/alive/jelly-king.html","/alive/last-bus.html","/alive/lunch.html","/alive/market-rush.html","/alive/potholes.html","/alive/riddim.html","/alive/river-boss.html","/alive/sheriff-story.html","/alive/sheriff.html","/alive/shine.html","/alive/signal-the-plane.html","/alive/tax.html","/alive/taxi.html","/alive/toll.html","/alive/yeng-yeng.html","/book.html","/carnival-signal.html","/culture.html","/decode.html","/events.html","/excerpt.html","/family.html","/find-opportunities.html","/heritage.html","/","/jamaican.html","/life-costs.html","/life-toolkit.html","/market.html","/next-move.html","/one-table.html","/opportunities.html","/patty.html","/people.html","/play.html","/politics.html","/public-space.html","/pulse.html","/roots.html","/skills-jamaica.html","/slang.html","/village-notes.html","/water.html","/yard-time.html"]);
  const path=location.pathname.replace(/\/index\.html$/,'/');
  if(!allowedPaths.has(path))return;
  const clean='https://learnjamaica.com'+path;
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
  let choice=saved(),loaded=false,shift=null;
  const consented=()=>loaded&&choice==='yes';
  function emit(name,fields={}){
    if(consented())layer.push({event:'lj_'+name,clean_location:clean,...fields});
  }
  function load(){
    if(loaded||choice!=='yes')return;
    loaded=true;
    // No campaign values are currently approved. Do not forward queries, referrers or hashes.
    gtag('set',{page_location:clean,page_referrer:'',send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
    gtag('consent','update',{...denied,analytics_storage:'granted'});
    layer.push({clean_location:clean});
    layer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const script=document.createElement('script');
    script.async=true;script.referrerPolicy='no-referrer';
    script.src='https://www.googletagmanager.com/gtm.js?id=GTM-NN4TJJ78';
    document.head.appendChild(script);
    emit('page_view');
  }
  function record(name,detail){
    if(!consented())return;
    if(path==='/alive/jelly-king.html'){
      const mode=detail?.mode;
      if(mode!=='timed'&&mode!=='practice')return;
      if(name==='game_start'&&!shift){
        shift=mode;emit(name,{game_key:'jelly_king',game_mode:mode});
      }else if(name==='game_finish'&&shift===mode){
        shift=null;
        if(detail.end==='timeout'&&mode==='timed'||detail.end==='manual'&&mode==='practice')
          emit(name,{game_key:'jelly_king',game_mode:mode,finish_kind:detail.end});
      }
    }else if(path==='/jamaican.html'&&['quiz_complete','quiz_share_intent'].includes(name)){
      if(!['yardie','film','who','mix'].includes(detail?.pack))return;
      emit(name,{quiz_key:'how_yardie',pack_key:detail.pack});
    }
  }
  window.LearnAnalytics=Object.freeze({record});
  function takeMarker(){
    try{
      const marker=Number(sessionStorage.getItem(pendingKey));
      sessionStorage.removeItem(pendingKey);
      return marker>0&&Date.now()>=marker&&Date.now()-marker<30000;
    }catch{return false}
  }
  function change(next){
    choice=next;
    if(next==='yes'){load();return}
    takeMarker();shift=null;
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
    const panel=document.createElement('section');panel.setAttribute('aria-label','Analytics preferences');panel.tabIndex=-1;panel.hidden=choice!==null;
    // The island, reader and stand-alone activities have their own mastheads.
    const afterMain=['/alive/','/people.html','/slang.html','/patty.html','/jamaican.html'].includes(path);
    const inline=afterMain?document.querySelector('body > main'):document.querySelector('.home-hero') || document.querySelector('.fin-nav');
    const message=document.createElement('div');
    const question=document.createElement('p');
    question.textContent='Allow optional Google Analytics cookies?';
    const details=document.createElement('details'),summary=document.createElement('summary'),info=document.createElement('p');
    summary.textContent='What we count';
    info.textContent='Google Analytics uses cookies and browser identifiers to count visits, sample opens, game and quiz activity, share attempts and selected link clicks. Your answers, scores, searches and budget figures stay out of these events. Change your choice any time in Analytics settings.';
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
      display(true);panel.focus({preventScroll:true});
      panel.scrollIntoView({block:'nearest',behavior:'instant'});
    });
    panel.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&choice!==null){display(false);settings.focus()}
    });
    aside.append(settings,panel);
    // Leave room in the document for the choice. The shield still reopens it.
    if(inline){
      aside.classList.add('lj-inflow');
      inline.after(aside);
    }else document.body.append(aside);
    if(path==='/alive/jelly-king.html'){
      const dock=()=>{
        const nav=document.querySelector('#arcade-nav');
        if(!nav)return;
        settings.title='Analytics settings';settings.setAttribute('aria-label','Analytics settings');
        settings.innerHTML='<svg aria-hidden="true" width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 1 18 4v6Q18 17 10 21 2 17 2 10V4Z"/><path d="M6 11l3 3 5-6"/></svg>';
        settings.style.minWidth='40px';
        nav.append(settings);
        const style=document.createElement('style');
        style.textContent='#arcade-nav:has([title="Analytics settings"]){gap:5px;padding-inline:8px}#arcade-nav:has([title="Analytics settings"]) .an-motion{min-width:0;font-size:12px;gap:4px}@media(max-width:375px),(max-height:540px) and (orientation:landscape){#arcade-nav:has([title="Analytics settings"]) .an-home{font-size:16px;white-space:nowrap}#arcade-nav:has([title="Analytics settings"]) .an-motion{font-size:10px;white-space:nowrap}#arcade-nav:has([title="Analytics settings"]) .an-motion:before{display:none}}';
        document.head.append(style);
      };
      if(document.readyState==='complete')dock();else document.addEventListener('DOMContentLoaded',dock,{once:true});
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
      if(u.origin===location.origin){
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
  load();
  if(takeMarker()&&path==='/excerpt.html')emit('book_sample_open');
})();
