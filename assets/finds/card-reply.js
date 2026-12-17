/* Feedback only. Games own the answer, score and explanation. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const read = key => { try { return localStorage.getItem(key) } catch { return null } };
  const muted = () => read('jp-anansi-quiet') === '1';
  // The site toggle follows the device until the visitor explicitly chooses.
  // Rechecking the device after that choice made "Motion on" silently fail.
  const moving = () => !!Element.prototype.animate &&
    (window.islandMotion?.current?.() ?? !reduced.matches);
  const lines = {
    slang: [['Who seh Tom fool?', 'Yuh know di talk!', 'A who teach yuh Patwa?', 'Mi cyaan trick yuh!'],
      ['Cho! Di words tie we up.', 'Mi nearly pick dat one too.', 'Run it back. Hear how dem use it.']],
    passport: [['Stamp it! Yuh know yuh way.', 'Save a window seat fi mi!', 'Yuh know di island!'],
      ['Wrong turn. Still get di stamp!', 'We take di scenic route.']],
    roots: [['Yuh know yuh roots!', 'History in good hands.', 'A whole story in one answer!'],
      ['Every story have another clue.', 'Look again. Di details matter.']],
    pot: [['Send a plate fi mi!', 'Now yuh cooking!', 'Save some fi tomorrow.'],
      ['Hold on, chef! Check di pot.', 'Mi glad we practising first!']],
    road: [['Yuh know who fi call!'], ['Check di road class first.']],
    market: [['Right pon di mark!', 'Weigh it up!', 'Save a mango fi mi!'], ['Check di scale again.', 'Hold on! Check di order.']],
    firstRide: [['Right bus! Move up inna di middle.', 'First stop! Conductor, hold a seat.', 'Nice match. Driver, forward!']],
    transfer: [['One transfer gone. Watch fi di exact match!', 'Yuh change route! Mind yuh ticket.']],
    refill: [['Same number, same colour. Ticket back!', 'Exact match! Yuh get back di transfer.']],
    signal: [['Yuh read between di lines!', 'Yuh catch di signal!'],
      ['Listen fi what dem never say.', 'A little twist inna dat one.']],
    study: [['Good eye. Yuh spot it!', 'Yuh work it out!'], ['Take a second look.', 'One more try. Take yuh time.']],
    bus: [['Save a seat fi mi!', 'Small up! Mi eight foot haffi fit.', 'Yuh catch it! Tell di driver mi a come.'], ['Cho! Di bus gone leave we.', 'Mi wave all eight hand. Still miss it!', 'Well, at least mi have foot fi walk.']],
    move: [['Six! Go again!', 'Another ride fi free!', 'Conductor seh one more!'], ['Check di match first.', 'Hold on, driver! Check di number.', 'Watch di colour or di number.']],
    riddim: [['Wheel it, selector!', 'Big tune!', 'Mi eight foot dem a dance!'], ['Pull up! Try di beat again.', 'Dat beat catch me too.', 'Mi drop a beat. Who find it?']]
  };
  // Anansi remembers a run only while this page is open. No names, picks,
  // free text, history storage or requests to a chat service.
  let drawing;
  import('./silk.js').then(({actor})=>{drawing=actor}).catch(()=>{});
  const topics = {
    music: [
      ['Wheel it! Di whole dance hear dat one.', 'Selector, give dem di tune again!', 'Yuh know di B-side too, don’t it?', 'Mi turn up di box. Yuh bring di crowd.'],
      ['Cho! Mi put di wrong record in di sleeve.', 'Right dance, wrong riddim!', 'Pull up! Mek we check di label.']],
    sport: [
      ['Mi drop di baton. Yuh still bring it home!', 'Somebody call Champs. We have a winner!', 'Yuh gone clear! Mi still a warm up.'],
      ['False start! Even mi jump di gun.', 'Mi need a replay pon dat one.', 'We lose di heat. Plenty race lef.']],
    film: [
      ['Quiet in di cinema! Yuh know di whole show.', 'Save mi a box seat at Carib!', 'Run di credits. Put yuh name first.'],
      ['Mi blink and miss di whole scene.', 'Cut! Who switch di script pon we?', 'Mi go buy popcorn at di wrong time.']],
    food: [
      ['Put mine in a scandal bag. Mi ready!', 'Mi bring eight fork. Where di food deh?', 'Yuh can come a Sunday dinner. Bring juice!'],
      ['Mi follow mi belly instead of di clue.', 'Mi coulda swear mi smell it!', 'Look how hunger trick di two a we.']],
    talk: [
      ['Yuh catch di part mi never even say!', 'A so di ting set!', 'Mi shoulda know yuh speak di language.'],
      ['Mi talk too fast? Mek we tek it easy.', 'Hear how dem use it. Dat a di giveaway.', 'Cho! Is di tone catch me too.']],
    school: [
      ['Bell ring and yuh still a win!', 'Save mi a turn before teacher come!', 'Look like yuh run di whole playground.'],
      ['Do over! Mi foot touch di line.', 'Cho! Bell ring just as mi get it.', 'When recess come, we settle dis.']],
    history: [
      ['Yuh know yuh history. Mi better mind mi story!', 'Big up di teacher who show yuh dat.', 'Somebody did pay attention in class!'],
      ['Mi mix up di page dem. Read dis part.', 'Today we learn a piece a we story.', 'Tek a second look. Di details count.']],
    arts: [
      ['Yuh deserve a front-row seat!', 'Applause! All eight a mi hand busy.', 'Tell di story again. Mi like how yuh tell it.'],
      ['Hold on, mek mi find mi programme.', 'Mi miss mi cue! Read dis bit.', 'Cho, di plot twist catch we.']],
    yard: [
      ['Who seh Tom fool?', 'Yuh sharp like tack!', 'Mi spin a whole web. Yuh step right over it!', 'A who teach yuh mi tricks?', 'Yuh know di runnings!', 'Mi haffi get up earlier fi trick yuh.'],
      ['Cho! Mi catch yuh dis time.', 'Dat one spin mi round too!', 'Mi web finally catch something!', 'Mi nearly put money pon dat one too.', 'Better mi tell yuh before di whole lane hear.']]
  };
  const specials = {
    bolt:['Eight foot mi have. Still cyaan catch Bolt!', 'By di time mi lace up, Bolt done finish!'],
    shelly:['Shelly gone! Mi still a find mi spikes.', 'Ten seconds? Mi tek longer fi blink.'],
    elaine:['Two gold! One fi each of yuh hand.', 'Mi watch di hundred an’ forget di two.'],
    roje:['Yuh fling dat one clean outta di stadium!', 'Mi see a disc an’ start look fi a turntable.'],
    koffee:['Who seh Tom fool? Big up di young talent!', 'Mi put di kettle on. Wrong kinda Koffee!'],
    'king-tubby':['Turn up di bass in Waterhouse!', 'Mi hear di echo an’ answer twice.'],
    'miss-lou':['Miss Lou woulda hear yuh from di back row!', 'Mi get stage fright. Wheel it back.'],
    'sister-nancy':['One, two. Look how easy yuh mek it seem!', 'Mi know di tune. Mi miss di name!'],
    'super-cat':['Yuh know di Cat. Mi a mind mi eight foot.', 'A spider and a cat? Mi was nervous.'],
    'u-roy':['Yuh wake di whole town wid dat answer!', 'Mi have di mic. Who turn off di sound?'],
    toots:['A 1968 tune and yuh still know it!', 'Mi did a dance instead of listen.'],
    yellowman:['Now try spell di song title!', 'Mi tongue still tie up inna di title.'],
    shabba:['Somebody call Maxi. Yuh get it!', 'House call? Mi go a di wrong gate.'],
    grace:['Pose fi di camera, Spanish Town!', 'Mi strike a pose and miss di clue.'],
    shaggy:['44 and 876. Yuh know both ends!', 'Mi woulda blame somebody else, but a me.'],
    'dancehall-queen-b':['Crown fi yuh! Mi bring di sash.', 'Mi know Marcia. Is di actress name slip mi.'],
    'rockers-b':['Records safe. Who have a helmet fi mi?', 'Mi bring di record. Forget di ride.'],
    'sprinter-b':['Even inna film, mi cyaan catch Bolt!', 'Mi blink at di wrong part of di film.'],
    'harder-b':['Director! Mi ready fi mi close-up.', 'Behind di camera, mi friend. Behind it!'],
    'lesson-1':['Mi try dance ska. Four left foot!', 'Check di band name. Don need company.'],
    'lesson-2':['Ring Ding! Yuh know Miss Lou.', 'Auntie Lou have more than one name, see?'],
    'lesson-6':['Mi woulda love a turn pon Ring Ding.', 'Think children, stage an’ Miss Lou.'],
    'lesson-8':['Black, green an’ gold! Raise it high.', 'Think Independence Day. Check di date.'],
    'six-love':['Six-love! Somebody hide di domino box.', 'A who shuffle dem bone yah?'],
    'lesson-3':['Dandy shandy! Yuh dodge dat like a pro.', 'Mi duck. Di box still lick mi hat off!'],
    'lesson-7':['Hopscotch easy when yuh have eight foot!', 'Which one a mi eight foot touch di line?'],
    'lesson-12':['Yuh win back all mi marble dem!', 'Mi best shooter roll under di gate.'],
    'lesson-14':['Turn di rope! Mi ready fi jump in.', 'All eight foot tangle up inna di rope.'],
    spider:['Yuh know mi! Who tell yuh mi business?', 'Mi deh right yah so! Look pon mi good.'],
    'walk-good':['Who seh Tom fool? Walk good, bredren!', 'Mi seh walk good. Mi never seh run!'],
    criss:['Criss like a Sunday shirt!', 'Mi iron di crease inna di wrong place.'],
    nuff:['Nuff respect! Mi save some fi later.', 'Mi bring one plate. Shoulda bring a pot.'],
    bashment:['Save a dance fi mi. Mi have eight good foot!', 'Mi dress up and reach di wrong gate.'],
    rhaatid:['Rhaatid! Yuh quick!', 'Rhaatid! Dat surprise mi too.'],
    blabba:['Mi nah tell a soul. Except maybe one.', 'Who tell yuh dat? Nuh tell mi. Mi might talk.'],
    whappen:['Wha’appen now? Another one?', 'Just a hail, bredren. No long story.'],
    boston:['Mi smell di pimento from here!', 'Di smoke get inna mi eye too.'],
    'dancehall-queen':['Mind mi hat when di dancing start!', 'Mi did a watch di dancing, miss di story.'],
    'pass-0-0':['Boston jerk! Extra pepper fi mi.', 'Boston Bay. Follow di smoke!'],
    'pass-0-1':['Two wings, eight legs. Who quicker?', 'Look fi di long tail feathers.'],
    'pass-0-2':['Meet mi pon di Greens. Bring dominoes.', 'Mandeville Greens have two names, see?'],
    'pass-0-3':['Every dollar count! Mind mi change.', 'Tek di bread money outta di thousand.'],
    'pass-0-4':['Keep di receipt! Mi trust paper more than web.', 'If nobody write it down, a whose word win?'],
    'pass-1-0':['Breakfast ready! Who bring fried dumpling?', 'A di national dish dem ask for.'],
    'pass-1-1':['A sponge fi dinner? More patty fi me.', 'Think about what grow pon di reef.'],
    'pass-1-2':['Portland! Save mi a library seat.', 'Port Antonio first. Which parish now?'],
    'pass-1-3':['Three patty. Save one fi mi!', 'Count three lots of J$320. See it now?'],
    'pass-1-4':['Kingston! Mi ready fi di road.', 'Mi inna costume at di wrong starting line.']
  };
  const flair = {
    bligh:[['Half di choices. Full bragging rights!', 'A little bligh never hurt nobody.', 'Two lef an’ yuh pick di right one!'],
      ['Two lef and mi still trick yuh!', 'Fifty-fifty. Mi owe yuh half a sorry.']],
    return:['See it deh! Mi know yuh had it.', 'Back pon track! Mi did save yuh a seat.', 'Yuh catch on quick. Mi in trouble now.', 'Wheel and come again. See it work?'],
    two:['Two straight! Mi start fi feel nervous.', 'Two in a row. Yuh warming up!', 'Twice? So di first one wasn’t luck!'],
    three:['Three straight! Mi calling a family meeting.', 'Hat-trick! And mi only bring one hat.', 'Three in a row! Save one fi mi nuh.'],
    hot:['Mi run outta tricks. Gimme a minute!', 'Yuh on fire! Who have di coconut water?', 'Mi counting pon all eight foot now!', 'Mi a retire. Effective after di next card.'],
    break:['One miss cyaan spoil a good run.', 'Even a champion haffi catch a breath.'],
    steady:['Easy now. One one coco full basket.', 'Tek yuh time. Mi not going anywhere.', 'Mek we slow it down. Read di clue again.'],
    clean:['Clean sweep! A who hide mi broom?', 'Every single one? Mi demand a rematch!']
  };
  const recent=[], runs = new Map();
  function pick(pool) {
    const fresh=pool.filter(s=>!recent.includes(s));
    return fresh.length?fresh[Math.floor(Math.random()*fresh.length)]:null;
  }
  function voice(theme,win,opts) {
    const key=opts.pack||theme;
    const prev=opts.previous??runs.get(key)??0;
    const run=win?Math.max(0,prev)+1:Math.min(0,prev)-1;
    runs.set(key,run);
    const side=win?0:1;
    let tone=win?'wink':'tilt', text;
    const {id,category,assist,last}=opts;
    const lane=['bolt','shelly','elaine','roje'].includes(id)?'sport':category && ({
      'Old-school games':'school','Everyday life':'food','Language & literature':'talk',
      Music:'music',Sport:'sport',Food:'food',Talk:'talk',Film:'film',Arts:'arts',
      History:'history',Poetry:'arts',Icons:'music',Traditions:'yard'
    })[category];
    const serious=theme==='roots'||theme==='study'||theme==='road';
    const quiz=['yard','slang','pot','passport','signal'].includes(theme);
    if(quiz) {
      if(win && last===run)text=pick(flair.clean);
      if(!text && run<=-2) {
        const tip=({music:'Link di name to di sound. Dat help me.',sport:'Match di athlete to di event.',film:'Picture di scene. Who deh in it?',talk:'Say it out loud. Hear di tone?',school:'Picture it in di schoolyard.',food:'Picture di ingredients first.',history:'Look fi who did what, and when.'})[lane];
        text=(tip&&pick([tip]))||pick(flair.steady);
        tone='steady';
      }
      if(!text && win && prev<0){text=pick(flair.return);tone='dance'}
      if(!text && assist)text=pick(flair.bligh[side]);
      if(!text && run>=2){
        tone='dance';
        text=pick(run===2?flair.two:run===3?flair.three:flair.hot);
      }
      if(!text && !win && prev>1)text=pick(flair.break);
    }
    if(!text && Object.hasOwn(specials,id))text=pick([specials[id][side]]);
    if(!text && lane)text=pick(topics[lane][side]);
    const generic=lines[theme]?.[side] || topics.yard[side];
    if(!text)text=pick(generic);
    if(!text && !serious && quiz)text=pick(topics.yard[side]);
    if(!text)text=generic.slice().sort((a,b)=>recent.lastIndexOf(a)-recent.lastIndexOf(b))[0];
    recent.push(text);
    if(recent.length>12)recent.shift();
    return {text,tone};
  }
  let sticker, layer, end, timer, observer, visible, active = [];
  function stop() {
    active.forEach(fx => fx.cancel());
    active = [];
    clearTimeout(end);
    layer?.remove();
    layer = undefined;
  }
  function clear() {
    stop();
    clearTimeout(timer);
    observer?.disconnect();
    visible?.disconnect();
    document.body.classList.remove('jr-in-frame');
    sticker?.remove();
    sticker = undefined;
  }
  function play(el, frames, duration, delay = 0, easing = 'ease-out') {
    if (el) active.push(el.animate(frames, {duration,delay,easing,fill:'backwards'}));
  }
  function element(type, cls, host) {
    const el = document.createElement(type);
    el.className = cls;
    host.append(el);
    return el;
  }
  // Two low launch points keep the spray visible while the game moves focus.
  function burst(host, win) {
    layer = element('div','jr-sky',host);
    layer.setAttribute('aria-hidden','true');
    const chat=host.matches('dialog.talk');
    const w=chat?host.clientWidth:innerWidth,h=chat?host.clientHeight:innerHeight;
    if(chat)layer.style.position='absolute';
    const count=win ? (chat?38:w < 600 ? 76 : 118) : 8;
    for(let i=0;i<count;i++) {
      const left = i%2===0;
      const bit=element('i',win ? 'jr-paper jr-p'+(i%9) : 'jr-mark',layer);
      if(!win) bit.textContent = i%3 ? '?' : '!';
      const rand=Math.random;
      const x0=left ? -16 : w+2;
      const dx=(left?1:-1)*w*(win ? .12+rand()*.94 : .055+rand()*.105);
      const y0=h*(win ? .61+rand()*.21 : .28+Math.floor(i/2)*.16+rand()*.04);
      const rise=win ? h*(.32+rand()*.52) : 50+rand()*90;
      const spin=(rand()-.5)*(win ? 850 : 160);
      const frames=Array.from({length:21},(_,j)=>{
        const t=j/20, x=x0+dx*(win?t:Math.sin(t*Math.PI)), y=y0-4*rise*t*(1-t)+(win?h*.58:48)*t*t;
        const scale=win ? (.63+.37*Math.cos(12*t+i)) : (.55+.55*Math.sin(t*Math.PI));
        return {transform:'translate3d('+x+'px,'+y+'px,0) rotate('+spin*t+'deg) scaleY('+scale+')',opacity:Math.min(1,(1-t)*5)};
      });
      play(bit,frames,win?1500+rand()*620:880+rand()*320,rand()*260,'linear');
    }
    end=setTimeout(stop,win?2420:1500);
  }
  const web = '<svg viewBox="0 0 94 78" aria-hidden="true" class="jr-web"><path pathLength="1" d="M0 0L94 75M0 0L38 78M0 0L94 24M0 0L12 78M0 25Q2 20 12 20Q10 11 23 6Q21 4 25 0M0 49Q8 41 23 47Q22 32 38 30Q33 17 49 12Q46 5 50 0M0 75Q9 65 36 74Q32 51 57 46Q49 24 75 19Q73 7 82 0M55 78Q60 60 80 64Q71 39 94 33"/></svg>';
  function show(anchor,win,theme='yard',options={}) {
    if (!anchor?.parentNode) return;
    clear();
    // In Arcade, leave turn-by-turn hints to the game. Keep deliberate quiz reveals.
    const arcade=typeof window.YardFinale==='function';
    if(arcade && !options.finale && !['yard','passport'].includes(theme))return;
    const light=options.brief;
    const host=anchor.closest('dialog[open]') || document.body;
    const quiet=arcade||muted()||options.finale, reply=voice(theme,win,options);
    if (!quiet) {
      sticker=document.createElement('div');
      sticker.className='jr-note '+(win?'jr-cheer':'jr-catch')+(light?' jr-brief':'');
      const box=element('span','jr-scene',sticker);
      box.setAttribute('aria-hidden','true');
      box.innerHTML=web+'<span class="jr-buddy">'+(drawing||'<img src="/assets/finds/anancy.svg" width="76" height="72" alt="">')+'</span>';
      sticker.dataset.gesture=reply.tone;
      const msg=element('span','jr-speech',sticker);
      msg.setAttribute('role','status');
      const ask=!light && !!document.querySelector('script[src*="finds/trail.js"]');
      const who=element(ask?'a':'span','jr-says',msg);
      who.textContent=ask?'Anansi · Chat':'Anansi';
      if(ask){
        who.href='#ask-anansi';who.setAttribute('aria-label','Ask Anansi');
        who.setAttribute('aria-haspopup','dialog');
        who.addEventListener('click',e=>{
          e.preventDefault();
          stop();
          document.dispatchEvent(new CustomEvent('ask-anansi',{detail:who}));
        });
      }
      element('span','jr-words',msg).textContent=reply.text;
      if(light) {
        host.append(sticker);
        timer=setTimeout(clear,2550);
      } else if(options.before) anchor.before(sticker);
      else anchor.after(sticker);
    }
    if(sticker && !light) {
      observer=new MutationObserver(()=>{if(!sticker?.isConnected)clear()});
      observer.observe(sticker.parentNode,{childList:true});
      if ('IntersectionObserver' in window) {
        visible = new IntersectionObserver(([entry])=>{
          if(entry.target===sticker)document.body.classList.toggle('jr-in-frame',entry.isIntersecting);
        });
        visible.observe(sticker);
      }
      const here=sticker;
      requestAnimationFrame(()=>{
        if(here!==sticker || !here.isConnected || !here.offsetWidth)return;
        const r=here.getBoundingClientRect();
        if(r.top<4||r.bottom>innerHeight-62)here.scrollIntoView({block:'center',behavior:'instant'});
      });
    }
    if(!moving()||options.still){
      sticker?.classList.add('jr-still');
      return;
    }
    const actor=sticker?.querySelector('.jr-buddy');
    const net=sticker?.querySelector('.jr-web path');
    // Animate in local SVG coordinates so the mirrored arm and the eye
    // positions painted into the original character stay intact.
    function act(part,poses,duration,lag) {
      if(!part)return;
      const g=document.createElementNS('http://www.w3.org/2000/svg','g');
      g.append(...part.childNodes);part.append(g);
      play(g,poses.map(transform=>({transform})),duration,lag,'ease-in-out');
    }
    if(actor){
      const eyes=actor.querySelectorAll('.eye');
      const blink=['scaleY(1)','scaleY(.11)','scaleY(1)'];
      if(reply.tone==='dance'){
        for(const side of ['.arm-r','.arm-l'])act(actor.querySelector(side),[0,-16,7,-16,7,0].map(a=>'rotate('+a+'deg)'),950,595);
        act(eyes[0],blink,225,855);
      }else if(win){
        act(eyes[1],blink,300,675);
        act(actor.querySelector('.arm-r'),[0,-12,3,-13,0].map(a=>'rotate('+a+'deg)'),610,565);
      }else{
        eyes.forEach(eye=>act(eye,reply.tone==='steady'?blink:['scale(1)','scale(1.13)','scaleY(.1)','scale(1)'],360,680));
      }
    }
    play(net,[{strokeDashoffset:1},{strokeDashoffset:0}],win?380:520);
    play(actor,[
      {transform:'translateY(-90px) rotate(-10deg)'},
      {transform:'translateY(7px) rotate(9deg)',offset:.39},
      {transform:'translateY(-3px) rotate('+(win?-8:-26)+'deg)',offset:.61},
      {transform:'translateY(1px) rotate('+(win?4:14)+'deg)',offset:.81},
      {transform:'none'}
    ],win?790:1020,65,'ease-in-out');
    play(sticker?.querySelector('.jr-speech'),[{opacity:0,transform:'translateX(-8px) scale(.92)'},{opacity:1,transform:'none'}],230,120);
    if(!win)play(sticker||anchor,[0,-4,4,-2,1,0].map(x=>({transform:'translateX('+x+'px)'})),350,265);
    burst(host,win);
  }
  reduced.addEventListener('change',stop);
  document.addEventListener('click',()=>{if(!moving())stop()});
  document.addEventListener('anansi-preference',()=>{if(muted())clear()});
  window.addEventListener('storage',e=>{if(muted())clear();else if(!moving())stop()});
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  function chat(dialog,won){
    stop();
    if(!dialog.open||muted()||!moving())return;
    const face=dialog.querySelector('.avatar');
    const poses=won?[0,-13,9,-8,4,0]:[0,13,-9,5,0];
    play(face,poses.map((a,i)=>({transform:'translateY('+(won&&i%2?-6:0)+'px) rotate('+a+'deg)'})),680);
    burst(dialog,won);
  }
  window.YardReply={show,clear,stop,chat};
})();
