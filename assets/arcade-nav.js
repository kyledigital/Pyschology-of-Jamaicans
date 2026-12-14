(() => {
 const nav=document.getElementById('arcade-nav');
 if (!nav) return;
 const onHub=location.pathname.endsWith('/arcade.html');
 let explore='/alive/';
 try {
   const saved=sessionStorage.getItem('pulse-atlas-return');
   if(saved && /^\/alive\/([?#]|$)/.test(saved)) explore=saved;
 } catch {}
 const square=/\/(patty|domino|riddim|lunch)\.html$/.test(location.pathname);
 const coast=/\/(catch|driving-school)\.html$/.test(location.pathname);
 const playday=/\/(market-rush|baton-dash|shine|last-bus)\.html$/.test(location.pathname);
 const arcade='/alive/arcade.html'+(/\/(jelly-king|signal-the-plane|bobsled)\.html$/.test(location.pathname)?'#new':square?'#square':coast?'#coast':playday?'#playday':'#rush');
 const logo='<svg width="32" height="28" viewBox="0 0 40 35" aria-hidden="true"><path fill="#ffbc42" d="M1 20a19 19 0 0 1 38 0Z"/><path d="M1 24q5-4 10 0t10 0t10 0t10 0M1 31q5-4 10 0t10 0t10 0t10 0" fill="none" stroke="#84e6ce" stroke-width="3"/></svg>';
 if(!document.querySelector('link[rel="icon"]')){
  const icon=document.createElement('link');icon.rel='icon';
  icon.href='data:image/svg+xml,'+encodeURIComponent(logo.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
  document.head.append(icon)
 }
 const back=document.createElement('a');
 back.className='an-home';
 back.href=onHub?'/pulse.html':arcade;
 back.innerHTML=logo+(onHub?'<span>Jamaica <i>Pulse</i></span>':'<span>Back to <i>Arcade</i></span>');
 nav.append(back);
 if(!onHub){
   back.querySelector('span').innerHTML='<i>Arcade</i>';
   nav.insertAdjacentHTML('afterbegin','<a class="jump-home" href="/">Home</a>');
 }
 if(onHub) {
   nav.insertAdjacentHTML('beforeend','<nav aria-label="Leave the arcade" class="an-leave"><a class="an-site" href="/">Home</a><a class="an-explore" href="/alive/">Explore</a></nav>');
   nav.querySelector('.an-explore').href=explore;
 } else if(location.pathname.endsWith('/taxi.html') && explore!=='/alive/') {
   const a=document.createElement('a');a.href=explore;a.textContent='Back to map';nav.append(a)
 }
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='an-motion';toggle.setAttribute('aria-label','Background motion');nav.append(toggle);
 islandMotion.bind(toggle,enabled=>{
   document.documentElement.classList.toggle('quiet',!enabled);
   toggle.setAttribute('aria-pressed',String(enabled));
   toggle.textContent=enabled?'Motion on':'Motion off';
   window.dispatchEvent(new CustomEvent('arcademotion',{detail:{enabled}}))
 })
})();
