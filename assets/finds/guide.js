// Anansi knows which page is open, never a visitor's history or answers.
// An in-page target starts with # or . and a destination starts with /.
const tips={
  alive:[['Look a little closer', 'Pick a photograph. I’ll show you one detail Kyle caught, then you can follow the story.', 'Explore Field Notes','#field-notes'],
    ['Skip the map?', 'I know a shortcut. Browse the place names and pick a stop from the list.', 'Browse places','#places']],
};
const lastKey='jp-anansi-visit',offKey='jp-anansi-quiet',pause=8*60*60*1000;
const hash='#ask-anansi';
export function guide({page,mount,container,modal,motion,badge}){
  if(!tips[page])return;
  const foot=document.createElement('div');
  foot.dataset.askAnansi='';
  const end=document.querySelector('body > main');
  const footer=document.querySelector('body > footer');
  if(footer)footer.before(foot);
  else if(end)end.after(foot);
  else document.body.append(foot);
  const place=mount(foot);
  place.innerHTML='<div class="ask-line"><button type="button" class="ask">'+badge+'Ask Anansi</button></div>';
  const ask=place.querySelector('.ask');
  const box=document.createElement('aside');
  box.className='guide';
  box.hidden=true;
  box.setAttribute('aria-label','Anansi’s tips');
  box.innerHTML=`
    <svg aria-hidden="true" class="cobweb" viewBox="0 0 144 94" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <g stroke="currentColor" stroke-width="1.5">
        <path d="M144 0H1M144 0 12 23M144 0 32 48M144 0 84 59M144 0 109 79M144 0 132 92M144 0V93"/>
        <path d="M26 0Q38 10 29 20Q55 24 48 41Q79 35 84 59Q100 51 115 66Q123 57 134 73Q139 61 144 66M62 0Q72 7 66 14Q83 17 78 28Q100 25 103 40Q116 33 124 45Q130 40 137 50Q141 41 144 45M100 0Q105 4 101 7Q112 9 109 15Q121 13 122 22Q129 18 133 25Q138 21 140 27Q141 23 144 23"/>
      </g>
      <g fill="#ffcc4c" stroke="currentColor"><circle cx="84" cy="59" r="3"/><circle cx="29" cy="20" r="2"/><circle cx="124" cy="45" r="2.2"/></g>
    </svg>
    <div class="pendulum"><i></i><button type="button" class="friend" aria-label="Anansi’s next tip">${badge}</button></div>
    <div class="tip">
      <button type="button" class="dismiss" aria-label="Dismiss Anansi">×</button>
      <button type="button" class="tease" aria-expanded="false"><span class="code">Anansi</span><strong></strong></button>
      <div class="advice" hidden>
        <div aria-live="polite" aria-atomic="true"><p></p><a class="go"></a></div>
        <div class="more"><button type="button" class="another">Next tip</button><button type="button" class="quiet"></button></div>
      </div>
    </div>`;
  container.append(box);
  const q=s=>box.querySelector(s),tease=q('.tease'),advice=q('.advice'),cta=q('.go'),quiet=q('.quiet');
  let pos=0,more=[],back=null,timer,retire,auto=false,muted=false,storage=true;
  const visible=el=>el&&el.getClientRects().length>0;
  const blocked=()=>document.hidden||document.fullscreenElement||modal.open||document.querySelector('dialog[open], [aria-modal="true"]:not([hidden]),.lj-analytics section:not([hidden])');
  function preferences(){
    try{muted=localStorage.getItem(offKey)==='1';return Number(localStorage.getItem(lastKey))||0}
    catch{storage=false;return 0}
  }
  function prep(){
    const extra=[['My secret stash','Spot me hiding on a page? Tap me to collect a story. Four finds earn you a postcard.','Visit my finds','/play.html#finds'],
      ['One more adventure?', 'Spin through the arcade. There’s always time for a quick round.', 'Go to the Arcade','/alive/arcade.html'],
      ['What’s cooking?', 'Pick a month and see which fruits are in season in Jamaica.', 'Visit Market Day','/market.html#season']];
    const local=page==='alive'&&window.photoTrail?.tip();
    more=[...(local?[local]:[]),...tips[page],...extra].filter(t=>t[3][0]==='/'?
      location.pathname!==t[3].split('#')[0]:
      visible(document.querySelector(t[3])));
    pos=0;
  }
  function paint(){
    const [title,copy,label,dest]=more[pos];
    q('strong').textContent=title;
    q('.advice p').textContent=copy;
    cta.textContent=label;
    cta.href=dest.startsWith('/')||dest.startsWith('#')?dest:document.querySelector(dest)?.href||'#saved-count';
    quiet.hidden=!storage;
    quiet.textContent=muted?'Resume visits':'Mute visits';
    quiet.title='Automatic visits on this browser';
  }
  function expand(value){
    clearTimeout(retire);
    box.classList.toggle('full',value);
    advice.hidden=!value;
    tease.setAttribute('aria-expanded',String(value));
    if(value)auto=false;
    else retire=setTimeout(()=>{if(!box.matches(':focus-within,:hover'))close(false)},13000);
  }
  function align(){
    if(box.hidden)return;
    const edge=document.querySelector('body > header')?.getBoundingClientRect().bottom||0;
    box.style.setProperty('--edge',edge>0&&edge<innerHeight/4?Math.ceil(edge)+'px':'0px');
  }
  function open(invited){
    clearTimeout(timer);
    if(modal.open)return;
    if(box.hidden)back=document.activeElement===foot?ask:document.activeElement;
    prep();preferences();paint();
    auto=!invited;
    box.classList.toggle('animated',!!motion());
    box.hidden=false;
    document.querySelector('[data-anancy]')?.setAttribute('data-guiding','');
    align();
    expand(invited);
    if(invited&&back&&back!==document.body)tease.focus({preventScroll:true});
    if(storage)try{localStorage.setItem(lastKey,String(Date.now()))}catch{}
  }
  function close(restore){
    clearTimeout(retire);
    box.hidden=true;
    document.querySelector('[data-anancy]')?.removeAttribute('data-guiding');
    if(restore&&back&&back.isConnected&&back!==document.body)back.focus({preventScroll:true});
    if(location.hash===hash)history.replaceState(history.state,'',location.pathname+location.search);
  }
  function next(){
    pos=(pos+1)%more.length;paint();expand(true);
  }
  q('.dismiss').onclick=()=>close(true);
  q('.friend').onclick=()=>advice.hidden?expand(true):next();
  q('.another').onclick=next;
  tease.onclick=()=>expand(advice.hidden);
  quiet.onclick=()=>{
    muted=!muted;
    try{if(muted)localStorage.setItem(offKey,'1');else localStorage.removeItem(offKey)}
    catch{storage=false}
    document.dispatchEvent(new Event('anansi-preference'));
    paint();
  };
  cta.onclick=e=>{
    const [,,,dest,mode]=more[pos];
    if(dest.startsWith('/')){close(false);return}
    e.preventDefault();
    const el=document.querySelector(dest);
    if(!visible(el)){prep();paint();return}
    close(false);
    if(mode==='open'){el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:'instant'});el.click();return}
    if(mode==='detail')el.querySelector('.fn-spot[aria-expanded="false"]')?.click();
    if(mode==='click')el.click();
    if(el.tabIndex<0&&!el.hasAttribute('tabindex'))el.tabIndex=-1;
    el.focus({preventScroll:true});
    el.scrollIntoView({block:mode&&mode!=='detail'?'start':'center',behavior:motion()?'smooth':'instant'});
    if(motion())el.animate?.([{outline:'3px solid #ffc53e',outlineOffset:'5px'},{outline:'3px solid transparent',outlineOffset:'8px'}],{duration:1350});
  };
  ask.onclick=()=>{open(true);back=ask;tease.focus({preventScroll:true})};
  document.addEventListener('keydown',e=>{
    if(box.hidden)return;
    if(e.key==='Escape'){close(true);return}
    if(!e.composedPath().includes(box)&&auto)close(false);
  });
  function outside(e){
    if(!box.hidden&&!e.composedPath().includes(box)&&!e.composedPath().includes(ask))close(false);
  }
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('focusin',outside,true);
  window.addEventListener('pagehide',()=>{clearTimeout(timer);if(!box.hidden)close(false)});
  window.addEventListener('scroll',align,{passive:true});
  window.addEventListener('resize',align);
  function onHash(){
    if(location.hash===hash)open(true);
    else if(!box.hidden)close(false);
  }
  window.addEventListener('hashchange',onHash);
  window.addEventListener('storage',e=>{if(e.key===offKey&&!box.hidden){preferences();if(muted)close(false);else paint()}});
  // No surprise visits during a game, on a deep link, at checkout, while
  // navigating with the keyboard, or when consent or a dialog needs attention.
  function visit(){
    const last=preferences();
    if(!storage||muted||!motion()||Date.now()-last<pause||location.hash||blocked()||
      document.activeElement!==document.body||innerHeight<480||innerWidth<315)return;
    const inView=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.height>0};
    if([...document.querySelectorAll('#buy,[data-ask-anansi],#game,iframe:focus')].some(inView))return;
    open(false);
  }
  function start(){
    if(location.hash===hash){open(true);return}
    if(location.hash||['jamaican','family','money-life','next-move','play','alive','book','one-table'].includes(page))return;
    // Give a first-time visitor time to choose analytics preferences. At most
    // one short visit per eight hours, no profile and no network calls.
    const schedule=()=>{clearTimeout(timer);timer=setTimeout(visit,8500)};
    schedule();
    const consent=document.querySelector('.lj-analytics section:not([hidden])');
    consent?.addEventListener('click',()=>{if(box.hidden)schedule()},{once:true});
  }
  if(container.hidden)container.getRootNode().querySelector('link').addEventListener('load',start,{once:true});
  else start();
}
