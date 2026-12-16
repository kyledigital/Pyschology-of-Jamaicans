(() => {
  // Staging candidate: keep unpublished until real network and GA4 checks pass.
  const key = 'lj-analytics-consent-v1';
  let choice = null;
  try { choice = localStorage.getItem(key); } catch (_) {}
  if (choice !== 'yes' && choice !== 'no') choice = null;
  const allowedPaths = new Set(["/alive/arcade.html","/alive/bank.html","/alive/baton-dash.html","/alive/bobsled.html","/alive/catch.html","/alive/domino.html","/alive/driving-school.html","/alive/fight-night.html","/alive/index.html","/alive/jelly-king.html","/alive/last-bus.html","/alive/lunch.html","/alive/market-rush.html","/alive/potholes.html","/alive/riddim.html","/alive/river-boss.html","/alive/sheriff-story.html","/alive/sheriff.html","/alive/shine.html","/alive/signal-the-plane.html","/alive/tax.html","/alive/taxi.html","/alive/toll.html","/alive/yeng-yeng.html","/book.html","/carnival-signal.html","/culture.html","/decode.html","/events.html","/excerpt.html","/family.html","/heritage.html","/index.html","/jamaican.html","/life-costs.html","/market.html","/one-table.html","/opportunities.html","/patty.html","/people.html","/play.html","/politics.html","/public-space.html","/pulse.html","/roots.html","/slang.html","/thank-you.html","/village-notes.html","/water.html","/yard-time.html"]);
  const pathname = location.pathname === '/index.html' ? '/' : location.pathname;
  const cleanPath = pathname === '/' || allowedPaths.has(pathname) ? pathname : '/';
  const cleanLocation = 'https://learnjamaica.com' + cleanPath;
  const layer = window.dataLayer = window.dataLayer || [];
  // Google expects arguments objects for consent commands, not plain arrays.
  function gtag(){ layer.push(arguments); }
  gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  let loaded = false;
  function load() {
    if (loaded || choice !== 'yes') return;
    loaded = true;
    gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    layer.push({clean_location:cleanLocation});
    layer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const script=document.createElement('script');
    script.async=true; script.referrerPolicy='no-referrer';
    script.src='https://www.googletagmanager.com/gtm.js?id=GTM-NN4TJJ78';
    document.head.appendChild(script);
    layer.push({event:'lj_page_view',clean_location:cleanLocation});
  }
  const allowedEvents=new Set(['book_sample_open','game_start']);
  function record(name, extra={}) {
    if (choice !== 'yes' || !allowedEvents.has(name)) return;
    const event={event:'lj_'+name,clean_location:cleanLocation};
    if ((name==='game_start'||name==='game_complete') && cleanPath==='/alive/jelly-king.html') { event.game_key='jelly_king'; if (['timed','practice'].includes(extra.mode)) event.game_mode=extra.mode; }
    layer.push(event);
  }
  window.LearnAnalytics=Object.freeze({record});
  function mount() {
    const aside=document.createElement('aside'); aside.className='lj-analytics'; aside.setAttribute('aria-label','Privacy');
    const settings=document.createElement('button'); settings.type='button'; settings.textContent='Analytics settings';
    const panel=document.createElement('section'); panel.setAttribute('aria-label','Analytics preferences'); panel.tabIndex=-1; panel.hidden=choice!==null;
    const message=document.createElement('p'); message.textContent='Optional Google Analytics helps us understand which pages and games are used. If you allow it, Google uses cookies and pseudonymous browser and session identifiers and records basic visits and interactions. We do not send names, contact details, or URL query strings. You can decline or change your choice at any time using Analytics settings.'; panel.append(message);
    function choose(next) {
      const changed=choice!==next; choice=next;
      try { localStorage.setItem(key,next); } catch (_) {}
      panel.hidden=true;
      if (next==='yes') { if(changed) load(); settings.focus({preventScroll:true}); }
      else if (loaded) { window['ga-disable-G-2BVS6WDHG5']=true; location.reload(); }
      else settings.focus({preventScroll:true});
    }
    for(const [label,value] of [['Allow analytics','yes'],['Decline analytics','no']]) { const b=document.createElement('button'); b.type='button'; b.textContent=label; b.addEventListener('click',()=>choose(value)); panel.append(b); }
    settings.addEventListener('click',()=>{panel.hidden=false;panel.focus();}); aside.append(settings,panel); document.body.append(aside);
    document.addEventListener('click',e=>{
      const a=e.target.closest?.('a[href]'); if(!a || choice!=='yes')return;
      const u=new URL(a.href,location.href); if(u.origin!==location.origin || u.pathname!=='/excerpt.html')return;
      // A same-tab navigation can cancel GA's queued request. Carry only a
      // short-lived marker to the destination; send the existing event there.
      if(e.button===0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && (!a.target || a.target==='_self')) {
        try { sessionStorage.setItem('lj-sample-open',String(Date.now())); return; } catch (_) {}
      }
      record('book_sample_open');
    },true);
  }
  if(document.body) mount(); else document.addEventListener('DOMContentLoaded',mount,{once:true});
  if(choice==='yes') load();
  if(cleanPath==='/excerpt.html') {
    try {
      const pending=Number(sessionStorage.getItem('lj-sample-open'));
      sessionStorage.removeItem('lj-sample-open');
      if(choice==='yes' && pending>0 && Date.now()-pending>=0 && Date.now()-pending<30000) record('book_sample_open');
    } catch (_) {}
  }
})();

