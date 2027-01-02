// Answers come from this edition. No prompts, keystrokes or history leave the page.
import {tour,local} from './local.js';
import {supportDesk} from '../support/chat.js';
import {friend} from './friend.js';
import {nextStep} from './next-step.js';
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’\.]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\bsaint\b/g,'st').trim();
const has=(phrase,word)=>(' '+phrase+' ').includes(' '+word+' ');
const roll=arr=>arr[Math.floor(Math.random()*arr.length)];
const atlas='/alive/', album='/play.html#finds';
const photos=[
 ['Reggae Falls','reggae-falls','St. Thomas'],['Gordon Town','in-search-of-water','St. Andrew'],
 ['Mandeville','when-the-dust-settles','Manchester'],['YS Falls','the-weight-of-water','St. Elizabeth'],
 ['Mona Reservoir','mona-reservoir','St. Andrew'],['Hanover coast','hanover-coast','Hanover']
];
const prompts=['Quiz me','Find a beach','Show me photos','Tell me a joke'];
const xray=[
 ['note','In 1969, which one could you fold up and put in your pocket as a Jamaican banknote?',['50 cents','25 cents','10 cents']],
 ['bass','Mi have a seat in a mento band. Which instrument am I sitting on?',['Rhumba box','Banjo','Guitar']],
 ['leaf','Tie-a-leaf goes by another name. Which one?',['Dukunu','Gizzada','Tamarind ball']],
 ['gold','Which business helped George Stiebel pay for Devon House?',['Gold mining','Ice cream','Radio']],
 ['train','The train left Kingston in 1845. Where did Jamaica’s first railway take it?',['Angels','Port Antonio','Negril']],
 ['dance','Who created the Willie Bounce?',['Bogle','Beenie Man','Super Cat']],
 ['iguana','Which Jamaican animal turned up in the 1990s after being declared extinct?',['Jamaican iguana','Doctor bird','Hawksbill turtle']]
];
const sections=[
 [/\b(beaches|beach|sand|seaside|swim|coast)\b/,'beaches','beach records'],
 [/\b(falls|waterfalls?|rivers?)\b/,'river','river and waterfall records'],
 [/\b(gardens?|parks?|botanical)\b/,'gardens','gardens and public landscapes'],
 [/\b(caves?|geology)\b/,'rock','geology records'],
 [/\b(protected|reserves?|wetlands?)\b/,'protected','protected spaces'],
 [/\b(monuments?|historic|heritage|forts?|statues?)\b/,'history','heritage records'],
 [/\b(must see|worth a stop|must visit|highlights|landmarks?|worth seeing)\b/,'stops','editorial picks']
];
let loading;
function data(){
 if(window.PARISH_BOOK?.matches)return Promise.resolve(window.PARISH_BOOK);
 if(!loading)loading=(async()=>{
   if(!window.PARISH_BOOK)await import('/alive/data/parish-book.js');
   if(!window.PARISH_BOOK.matches)await import('/alive/data/stops.js');
   return window.PARISH_BOOK;
 })().catch(()=>{loading=null;return null});
 return loading;
}
const reply=(say,links=[],ideas=prompts)=>({say,links,ideas});
const routes=[
 [/\b(books?|volume (1|one)|chapter|sample|excerpts?|read|buy|author|kyle|copies|copy|paperback|digital edition)\b/,'Kyle wrote the book. Mi just here for the receipts. Chapter 24 is about trust, contracts and receipts.',[['Read Chapter 24','/excerpt.html#chapter-24'],['Get Volume One','/index.html#buy'],['Inside the book','/book.html']],['Show me photos','Quiz me']],
 [/\b(yardie|yadie|how jamaican)\b/,'Born here or just curious? Test your cultural knowledge, then meet the crew.',[['How Yardie are you?','/jamaican.html'],['Meet the crew','/jamaican.html#crew']]],
 [/\b(events?|whats on|going on|happening|weekend|concerts?|parties|activities)\b/,'Mi know where the calendar is. Check the organiser’s date before you dress up.',[['See what’s on','/events.html#list']]],
 [/\b(slang|patwa|patois|language|patwah)\b/,'You know the word. But can you use it at the right time? Try one.',[['Slang of the Day','/slang.html'],['Read the room','/decode.html']]],
 [/\b(resorts?|hotels?|stay)\b/,'Pick a resort area and follow the Tourist Board links for listings. Check beach entry separately.',[['Six resort areas',atlas+'?pins=resorts']]],
 [/\b(developments?|construction|projects|whats changing)\b/,'Plans and finished work tell different stories. Check the milestone on each project.',[['What’s changing',atlas+'?pins=build']]],
 [/\b(music|songs|dancehall|reggae|artists?|artistes?)\b/,'Who ran the year? Pick a year and make your case.',[['Who ran the year?','/culture.html#decade'],['Riddim Recall',atlas+'riddim.html']]],
 [/\b(jobs?|work|opportunities|career|training)\b/,'Looking for work, or learning something new? Either way, mi have a shortcut.',[['Job board','/find-opportunities.html'],['Skills and training','/skills-jamaica.html'],['Find my next move','/next-move.html']]],
 [/\b(food|living|groceries|grocery|prices|costs|market)\b/,'Let’s look at the basket. The price index shows change over time. Your actual bill can differ.',[['What life costs','/life-costs.html'],['Market Day','/market.html']]],
 [/\b(water watch|tap|reservoirs?|water supply)\b/,'Check the date on each reservoir reading. Storage alone can’t tell you what’s coming out of your tap.',[['Water Watch','/water.html']]],
 [/\b(mp|represents|politics|elections?|government|parliament)\b/,'Start with your constituency. The Atlas separates representatives from election results.',[['Political Atlas','/politics.html#constituency-map'],['Find my MP','/politics.html#portrait-book']]],
 [/\b(culture|jamaican history|our roots|history|heritage of jamaica)\b/,'Which thread you want to follow? Start with a sound, a story or something to eat.',[['Culture','/culture.html'],['Our roots','/roots.html'],['One table','/one-table.html#stories']]],
 [/\b(map|jamaica alive|explore jamaica|parishes|where should i go|travel|places to visit)\b/,'Pick a parish, or try a stretch of coast. Mi can show you a few stops right here.',[['Open Jamaica Alive',atlas],['Worth a stop',atlas+'#worth']],['Portland','St. Ann','Negril','Show me photos']]
];
export function storyteller(library,page){
 const support=supportDesk(),chat=friend(clean,page);
 let localHelp=nextStep(page);
 let next,question,last,scope,index=0,deck=[],streak=0;
 const fact=id=>library.find(f=>f.id===id);
 const more=['Another one','Quiz me','Show me photos'];
 function nugget(f){
  const story=f||roll(library.filter(v=>v!==last));last=story;next=()=>nugget();
  return reply(story.text,[[story.action,story.path],[story.credit,story.url]],more);
 }
 function quiz(){
  if(!deck.length)deck=xray.slice();
  const [id,say,options]=roll(deck.filter(row=>row[0]!==last));
  deck=deck.filter(row=>row[0]!==id);last=id;
  const cut=Math.floor(Math.random()*3),answers=options.slice(cut).concat(options.slice(0,cut));
  question={answers,correct:options[0],story:fact(id)};next=quiz;
  return reply(say,[],[...answers,'Give me a hint']);
 }
 function frames(t='',offset=0){
  const results=photos.filter(([name,id,p])=>[clean(name),clean(p),clean(id)].some(word=>has(t,word)));
  const list=results.length?results:photos;
  next=()=>frames('',results.length?0:(offset+2)%photos.length);
  const items=list.slice(offset,offset+2);
  return reply('Kyle took these himself. Open a photo and see if you spot the detail I picked out.',[...items.map(([name,id])=>[name,atlas+'#frame-'+id]),['All Field Notes',atlas+'#field-notes']],['More photos','Take me to the map','Quiz me']);
 }
 function games(){
  const arr=[['Jelly King','jelly-king'],['Signal the Plane','signal-the-plane'],['Jamaica Bobsled','bobsled'],['Kingston Fight Night','fight-night'],['Yeng Yeng Express','yeng-yeng'],['Catch a Living','catch']];
  const picks=arr.slice(index,index+2);index=(index+2)%arr.length;next=games;
  return reply('Two picks from the Arcade. If you beat me, mi blaming the controller.',[...picks.map(([a,b])=>[a,atlas+b+'.html']),['All games',atlas+'arcade.html']],['More games','How Yardie are you?','Quiz me']);
 }

 function listPlaces(db,kind,parish,items,offset=0){
  const [_,key,title]=kind,area=parish?' in '+parish:' across Jamaica';
  const url=atlas+'?collection='+key+(parish?'&parish='+encodeURIComponent(parish):'');
  scope={kind,parish};
  if(!items.length)return reply('I don’t have any '+title+area+' in this edition. That’s a gap in my guide.',[['Try the whole island',atlas+'?collection='+key]],['All places','Portland','Quiz me']);
  const stops=items.slice(offset,offset+2);
  const extra=items.length>2;
  next=extra?()=>listPlaces(db,kind,parish,items,offset+2>=items.length?0:offset+2):null;
  const say=items.length+' '+title+area+' in this guide. '+(key==='beaches'?'Some names overlap. Check access before you head out.':(stops[0].note||stops[0].kind));
  return reply(say,[...stops.map(i=>[i.name,atlas+'?landmark='+i.id]),['Open the list',url]],[...(extra?['Show more']:[]),'Tell me about '+stops[0].name,'Quiz me']);
 }
 async function places(t){
  const db=await data();
  if(!db)return reply('Mi lose a thread. The map data didn’t load. Try opening the island guide.',[['Jamaica Alive',atlas]]);
  const parish=Object.keys(db.parishes).find(p=>has(t,clean(p)));
  let kind=sections.find(([r])=>r.test(t));
  const all=[null,'all','places'];
  const existing=db.items.filter(d=>!d.proposal);
  const address=t.replace(/^(please |can you |mi |i |show me |find |what about |how about |tell me about |where is |take me to |visit |the |a |some |other |what is |lets see |what to see in |in |and )+/,'');
  const named=existing.filter(d=>{
   const name=clean(d.name);
   if(has(t,name))return true;
   if(!address||address.length<4||parish&&address===clean(parish)||/^(a |some )?(park|beach|falls|river|gardens|statue|landmarks|parks|beaches|caves|coast|monuments|protected|waterfall|heritage|history|worth a stop|gardens|all places|highlights)$/.test(address))return false;
   return has(name,address)||has(clean(d.aka||''),address);
  }).sort((a,b)=>Number(has(t,clean(b.name)))-Number(has(t,clean(a.name))));
  if(named.length){
   const d=named[0],note=d.note||d.kind;
   const detail=d.name+' · '+d.p.join(' / ')+'. '+note;
   const pic=photos.find(([name])=>has(clean(d.name),clean(name)));
   const links=named.slice(0,3).map(i=>[i.name,atlas+'?landmark='+i.id]);
   if(pic)links.push(['Kyle’s photo',atlas+'#frame-'+pic[1]]);
   scope={kind:kind||all,parish:d.p[0],d};
   next=()=>places('all places in '+d.p[0]);
   return reply(detail,links,['Can I visit?','What else is there?','Quiz me']);
  }
  if(/\ball places\b/.test(t))kind=all;
  if(!kind&&!parish)return null;
  const group=kind||scope?.kind||all;
  const p=parish||(/\b(all jamaica|islandwide|across jamaica|anywhere|whole island)\b/.test(t)?'':scope?.parish||'');
  const pool=existing.filter(d=>(!p||d.p.includes(p))&&db.matches(d,group[1]));
  pool.sort((a,b)=>Number(!!b.pick)-Number(!!a.pick)||Number(!!b.note)-Number(!!a.note));
  return listPlaces(db,group,p,pool);
 }
 return async function answer(raw){
  const t=clean(raw)
    .replace(/\b(independence statue|usain bolt statue|bolt statue|national stadium|statue road)\b/,'independence park')
    .replace(/\b(emancipation statue|redemption song statue)\b/,'emancipation park')
    .replace(/\b(boston beach)\b/,'boston bay beach');
  const aid=support(t);
  if(aid){chat('');localHelp=nextStep(page)}
  if(!aid&&!question&&page!=='support'){
   const result=await localHelp(t);
   if(result){question=null;scope=null;next=null;chat('');return result}
  }
  if(!aid&&/\b(folklore|duppy|duppies|rolling calf|river mumma|three foot horse|anancy stories|anansi stories)\b/.test(t))return reply('Yuh hear the chain too? Pick a night story, or catch Anancy trying to get a free mango.',[['Rolling Calf','/folklore.html#calf'],['River Mumma','/folklore.html#comb'],['Three-foot Horse','/folklore.html#horse'],['Anancy and Tiger','/folklore.html#mango']]);
  const around=!aid&&tour(page,t);
  if(around)chat('');
  const direct=aid||around||chat(t);
  if(direct){question=null;scope=null;next=direct.another;return direct}
  if(/\b(mood reader|whats trending|trending today|in the news|latest news|what is happening today|whats happening today|country mood)\b/.test(t)){
   const edition=window.Daily?.snapshot();
   const today=new Date(Date.now()-18000000).toISOString().slice(0,10);
   const reports=edition?.reports.filter(row=>row.date===today)||[];
   const label=reports.length?reports.length+' linked '+(reports.length===1?'report':'reports')+' dated today. '+edition.stamp+'. ':'';
   const lead=reports.find(r=>r.headline);
   const text=document.createElement('textarea');
   if(lead)text.innerHTML=lead.headline;
   const example=lead?lead.pub+' reports “'+text.value+'”. ':'';
   return reply(label+example+'Tap a face in the Mood Reader to see which accounts are behind it.',[...(lead?[[lead.pub,lead.source]]:[]),['Mood Reader','/people.html#today'],['Published voices','/people.html#voices']],['Poll or result?','Find support']);
  }
  if(/\bpolicy desk\b/.test(t))return reply('Start with what actually happened. Then check what’s still a proposal and what could change here.',[['Policy Desk','/politics.html#why-here']]);
  const named=[
   [/\bnanny\b/,'nanny'],[/\b(?:sam(?:uel)? )?sharpe\b/,'sharpe'],
   [/\b(?:paul|deacon) bogle\b/,'bogle'],[/\bgeorge (?:william )?gordon\b/,'gordon'],
   [/\bgarvey\b|\bfirst national hero\b/,'garvey'],[/\bnorman (?:washington )?manley\b/,'manley'],
   [/\bbustamante\b|\bfirst prime minister\b/,'bustamante']
  ].find(([re])=>re.test(t));
  if(named||/\b(?:national hero(?:es|ine)?|our heroes|hero stories|heroes quiz|hero games?|heroes of jamaica)\b|^heroes$/.test(t)){
   question=null;scope=null;
   if(!window.nationalHeroes)await import('/assets/roots/heroes.js');
   const people=window.nationalHeroes;
   function feature(i){
     const h=people[i];
     next=()=>feature((i+1)%people.length);
     return reply(h.name+' · '+h.story,[[h.short+' · Read the story','/roots.html#hero-'+h.id],['Play the story','/heroes.html?story='+h.id],[h.place,'/alive/?landmark='+h.landmark],['JIS biography',h.bio]],['Next','National Heroes','Heroes quiz']);
   }
   if(named)return feature(people.findIndex(h=>h.id===named[1]));
   next=()=>feature(0);
   return reply('Seven stories, from the mountain paths to Independence Day. Pick a name or try a role.',[['Play hero stories','/heroes.html'],['Meet all seven','/roots.html#heroes'],['Play Who am I?','/roots.html#heroes-quiz']],['Nanny','Paul Bogle','Marcus Garvey','Bustamante']);
  }
  const ask=question;
  if(ask){
   const {answers,correct,story}=ask;
   if(/\bhint\b/.test(t)){
    const hint=answers.filter(a=>a.startsWith(correct[0])).length>1?correct.slice(0,2):correct[0];
    return reply('Starts with '+hint+'. Mi nearly tell you the whole thing.',[],[...answers,'Give up']);
   }
   let n=answers.findIndex(v=>has(t,clean(v)));
   if(/^[abc123]$/.test(t))n='abc123'.indexOf(t)%3;
   if(n>=0||/^(i dont know|dont know|dunno|pass|give up|i give up|skip|answer|tell me|no idea|reveal)$/.test(t)){
    const won=answers[n]===correct;
    question=null;next=quiz;
    streak=won?streak+1:0;
    const praise=won?(streak>1?streak+' straight! '+(streak===2?'Wait. Who coaching you?':streak===3?'Mi going to need a harder question.':streak===7?'You sweep the whole deck!':'Mi have to clap with all eight legs.') : roll(['Right! Who tip you off?','Sharp! Mi better hide the answer sheet.','Respect. You catch me fair and square.'])):'A little twist in the thread! It’s '+correct+'.';
    return { ...reply(praise+' '+story.text,[[story.credit,story.url],[story.action,story.path]],['Another question','Tell me a joke','Show me photos']), grade:n<0?null:won };
   }
   if(/^(a |the )?[\w]+$/.test(t)&&!/^(stop|bye|reset|cancel|play|menu|help|hi|games|book|photos|joke|quiz|events|map|slang|water|beaches)$/.test(t))return reply('Pick one of these, or ask me for a hint.',[],[...answers,'Give me a hint']);
   question=null;
  }
  if(/^(an? |one |tell me |give me |show me |tell me a |what |yes |ok |go on )*(more|another|another one|more please|another one please|else|else is there|next|one more|one more please|yes|go on|again)$/.test(t)&&next)return next();
  if(scope?.d&&/\b(visit|entry|access|fees?|open|cost|how much|price|hours)\b/.test(t)&&!/\b(book|games?|food|places)\b/.test(t)){
    const d=scope.d;
    return reply(d.access||'I can’t confirm entry, opening times or fees for '+d.name+'. Check with the site manager before travelling.',[['Sources for '+d.name,atlas+'?landmark='+d.id]],['What else is there?','Show me photos','Quiz me']);
  }
  if(/^(thanks?|thank you|big up|respect|bye|cool|nice|ok|lol|haha|mad|bless up|thanks anansi)$/.test(t))return reply('Respect! If you need me, mi hanging right here.');
  if(/^(yo|hello|hey|hi|hello there|morning|howdy|wah gwaan|wagwan|wah gwan|good (morning|evening|night|afternoon)|whats up|how are you)( (brother |bredda )?anansi| man)?$/.test(t))return reply('Wah gwaan! Mi just finish spinning the shortcut to Portland. You coming?',[['See Portland',atlas+'?collection=all&parish=Portland']]);
  if(/\b(who are you|about yourself|menu|start over|what can you do|are you real|are you ai|chatbot|reset|cancel|stop)\b/.test(t)){
   scope=null;next=null;
   return reply('Mi name Anansi. I’m a local guide with a pocketful of stories. Ask about the book, places or games, or try to beat me at a quiz.',[],['Slang of the Day','Jamaican saying','Find support','Just one game','Quiz me']);
  }
  if(/\b(quiz me|another question|riddle|guessing game|test me|challenge me|ask me|trivia)\b/.test(t)||t==='quiz')return quiz();
  if(/\b(photos?|pictures?|photography|field notes|photographs?)\b/.test(t))return frames(t);
  if(/\b(finds|passport|postcard|stamps?|collection)\b/.test(t)&&!/\b(beaches|map|parish)\b/.test(t))return reply('Find four hidden stories and you can save a postcard. Mi can keep a secret, but mi prefer to give clues.',[['See my finds',album]],['Hidden story','Tell me a fact']);
  if(/\b(doctor bird|national bird|national symbol|hummingbird)\b/.test(t))return nugget(fact('bird'));
  for(const [r,id] of [[/miss lou|anancy stories/,'archive'],[/mento|rhumba/,'bass'],[/bogle|willie bounce/,'dance'],[/gizzada/,'pinch'],[/iguana/,'iguana'],[/sorrel/,'sorrel'],[/railway|train to angels/,'train'],[/devon house/,'gold'],[/turtle/,'turtle'],[/blue mountains|maroons/,'ridge']])if(r.test(t))return nugget(fact(id));
  if(/\b(facts?|surprise|something interesting|a story|story time|did you know|nugget|something new|something about jamaica)\b/.test(t)&&!t.includes(' about ')||/^tell me (?:an? )?(?:something|fact|story|something interesting|fun fact) about jamaica$/.test(t))return nugget();
  if(/\b(whats the weather|weather|forecast|temperature|raining)\b/.test(t))return reply('Mi can’t see the sky from inside this phone. I don’t have live weather here.',[['Water Watch','/water.html']]);
  if(/\b(where can i|how do i|how to|start|how can i)\b.*\b(use|navigate|explore|start)\b.*\b(site|website|here)\b/.test(t)||/^(where do i start|what is this|what can i do here|what is this website|show me a place)$/.test(t))return reply('Try a page of Kyle’s book, take a trip around the island or play your first game.',[['Read a sample','/excerpt.html#chapter-24'],['Explore Jamaica',atlas],['Island Arcade',atlas+'arcade.html']]);
  if(/\b(prime minister|opposition leader|leader of the opposition)\b/.test(t))return reply('The Political Atlas has the leadership profiles and links to official sources.',[['Government and Opposition','/politics.html#leadership']]);
  if(/\b(election clock|election date|next election)\b/.test(t))return reply('A term limit and a polling day are different things. See what’s confirmed on the Election Clock.',[['See the Election Clock','/politics.html#election-clock']]);
  if(/\b(book|copy|volume one)\b/.test(t)&&/\b(buy|get|order|price|cost|where can|how much)\b/.test(t))return reply('Choose the digital edition or the paperback. Check the seller’s price before paying.',[['Get Volume One','/index.html#buy'],['Try a free sample','/excerpt.html#chapter-24']]);
  if(/\b(free|entry|hours|fees|open|access|safe)\b/.test(t)&&/\b(beach|beaches|gardens|park)\b/.test(t)&&!scope?.d){
   const found=await places(t);
   if(found)return {...found,say:'I can’t confirm that from the inventory. These are places to check with the site manager.'};
  }
  if(!window.islandDestinations)await import('/assets/js/window.js').catch(()=>{});
  const topics=window.islandDestinations||[];
  const gamesList=[...topics.filter(d=>d.section==='Play'&&!/^(island arcade|how yardie are you)/.test(clean(d.title))),...[
   ['Who Shot the Sheriff?','sheriff','shooting cowboy gun sheriff'],['Kingston Fight Night','fight-night','boxing fight'],['Yeng Yeng Express','yeng-yeng','delivery bike race yeng yeng']
  ].map(([title,id,words])=>({title,path:'alive/'+id+'.html',words}))];
  const aliases={
    'patty dash':/\b(patty|patties)\b/,'riddim recall':/\b(riddim|lyrics)\b/,'jelly king':/\bjelly king\b/,'jamaica bobsled':/\bbobsle[di]/,
    'one and ready':/\b(taxi|probox)\b/,'yeng yeng express':/\b(yeng|bike game)\b/,'kingston fight night':/\b(boxing|boxing match)\b/,
    'who shot the sheriff':/\bsheriff\b/,'domino yard':/\b(domino|dominoes)\b/,'catch a living':/\bfishing\b/,'pothole dash':/\bpotholes?\b/,
    'signal the plane':/\b(airport game|plane game)\b/,'river boss':/\b(rafting|bamboo raft)\b/,'meet the yard types':/\bmeet the crew\b/
  };
  const specific=gamesList.find(g=>has(t,clean(g.title))||aliases[clean(g.title)]?.test(t));
  if(specific&&!/\b(beach|beaches|park|statue|monument|photos|price|food cost|job|jobs|invest|calculator|history of)\b/.test(t))return reply('Found it! You play. Mi will keep an eye on the score from up here.',[[specific.title,'/'+specific.path],['Island Arcade',atlas+'arcade.html']],['More games','Quiz me']);
  if(/\b(games?|play|arcade)\b/.test(t)&&!t.includes('yardie'))return games();
  if(/\b(reggae falls|gordon town|mona reservoir|ys falls)\b/.test(t))return frames(t);
  if(t==='water'||t==='show me the water')return reply('Try Water Watch for reservoir readings, or explore rivers and waterfalls.',[['Water Watch','/water.html'],['Rivers and waterfalls',atlas+'?collection=river']]);
  const route=routes.find(([r])=>r.test(t));
  if(route&&!/\b(parks?|beaches|statue|landmarks|waterfalls|monuments?|caves|gardens)\b/.test(t)){
   next=null;scope=null;return reply(...route.slice(1));
  }
  const hit=await places(t);
  if(hit)return hit;
  const tokens=t.split(' ').filter(s=>s.length>=3&&!has('want how what where when tell about today find get can you show please take look another know jamaica your see here any give have got coming site best might could would with the are this that should from need let like why was time good how much who really',s));
  const choices=topics.filter(d=>!d.path.endsWith('#ask-anansi')&&tokens.length&&tokens.every(w=>has(clean(d.title+' '+d.words),w))).slice(0,3);
  if(choices.length)return reply('These pages look close. See if one of them is your thread.',choices.map(d=>[d.title,'/'+d.path]));
  if(local(page))return reply('Mi miss that one. Try one of these, or ask for a joke.',[],[...local(page).choices.map(c=>c[0]),'Find support','Quiz me']);
  return reply('Mi miss that one. Give me a place name, ask for a saying, or tell me what kind of help you need.',[],['Find support','Emancipation Park','Slang of the Day','Quiz me']);
 };
}
