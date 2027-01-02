import {parishes, localParish, openData, matches, openingLink} from '../near-you.js';
import {dishes, byId, pick, matching, urlFor} from '../table/menu.js';
// Finite, local conversations. Keep only the active dish or public filters in this closure.
const cook='/what-to-cook.html', guide='/opportunity-guide.html';
const reply=(say,links,ideas)=>({say,links,ideas});
const kitchen=[['Find a recipe',cook+'#find'],['Play Sunday Dinner',cook+'#sunday']];
const verbs=/\b(cook|cooking|tonight|feed|feeding|dinner|supper|lunch|dish(?:es)?|meal|recipes?|hungry for|eat|make (?:for|with)|mi have|i have|mi got|i got|in my fridge)\b/;
const alternatives=/^(?:something else|another dish|another recipe|another one|next dish|try another|next|another idea)$/;
const stories=/\b(where (?:did|does) (?:that|it|this)(?: dish)? come from|food history|tell me (?:the|its) story|dish story|story behind it|why this dish|roots of the dish)\b/;
const noMeat=/\b(no meat|no fish or meat|without meat|meat free|vegetarian|veggies?|plant based|vegetable dish|vegan|ital)\b/;
const jobIntent=/\b(jobs?|openings?|opportunit(?:y|ies)|training|skills? training|vacanc(?:y|ies)|courses?|looking (?:a|for) work|remote work|find (?:me )?work|need (?:a )?(?:work|job)|want work|work and training|work in|work near me|work from home|evening classes|part time work|apprenticeships?)\b/;
const where={
 'May Pen':'Clarendon','Ocho Rios':'St Ann','Ochi':'St Ann','Montego Bay':'St James','Mobay':'St James','Black River':'St Elizabeth','Spanish Town':'St Catherine','Portmore':'St Catherine','Half Way Tree':'St Andrew','Port Antonio':'Portland','Mandeville':'Manchester','Port Maria':'St Mary','Lucea':'Hanover','Falmouth':'Trelawny','Morant Bay':'St Thomas','Savanna La Mar':'Westmoreland'
};
const areas=[...parishes.map(n=>[n,n]),...Object.entries(where)].map(([name,id])=>[new RegExp('\\b'+name.toLowerCase()+'\\b'),id]);
const servings=t=>{
 const word=t.match(/\b(?:for|fi|feed|serve|serves|serving|family of|feeding)\s*(\d+|one|two|three|four|five|six|seven|eight)\b|\b(\d+|one|two|three|four|five|six|seven|eight) (?:people|plates|servings|a wi)\b/);
 if(!word)return null;
 const n=word[1]||word[2];return Number(n)||['','one','two','three','four','five','six','seven','eight'].indexOf(n)||-1;
};
const time=t=>t.match(/\b(\d{1,3})\s*(?:mins?|minutes?)\b/);
const groups=[
 [/\b(?:chinese|china|stir fry)\b/,'noodles'],[/\b(?:indian|india)\b/,'curry'],
 [/\b(?:jewish|passover|sephardic)\b/,'fruit'],[/\b(?:lebanese|levantine|lebanon)\b/,'pita'],
 [/\b(?:taino|tainos|spanish|escovitch)\b/,'bammy'],[/\b(?:maroons?|jerk pit)\b/,'jerk'],
 [/\b(?:rastafari|rasta|ital)\b/,'pumpkin'],[/\b(?:british|easter)\b/,'bun'],
 [/\b(?:african|africa)\b/,'yam']
];
const storyRequest=/\b(?:history|origins?|story|heritage|where did|where does|come from|tell me about|influence|contribut\w*|why|roots|what is ital)\b/;
const allergy=/\b(?:allerg\w*|gluten free|nut free|intoleran\w*)\b/;
const culturalDish=t=>{
 const family=groups.find(([re])=>re.test(t));
 return family&&byId[family[1]];
};
const foodStory=(d,n)=>reply(d.history,[['Read the story',cook+'#story-'+d.id+'-'+n],['See all food stories',cook+'#food-stories'],['Out of Many, One People','/heritage.html#ethnic-groups']],['What do I need?','Another dish','Sunday Dinner challenge']);
const staples=/(?:\b)(?:channa|chana|chickpeas?|curry|roti|ginger|noodles?|rice(?: and peas)?|red peas|kidney beans?|ackee|salt ?fish|escovitch|escoveitch|bammy|cassava|yam|plantain|dumplings?|pumpkin|sweet potato|callaloo|coconut milk|jerk(?: chicken)?|chicken|fish|hummus|pita|dates|mango|bun(?: and cheese)?|sorrel|charoset|bok choy|pak choi|pak choy|carrots?|tomatoes?|okra|escallion|scallion|breadfruit|gungo|eggs?|oxtail|beef|goat|pork|cornmeal|salt cod|lentils|pineapple|cheese|cabbage|shrimp|prawns?|pasta|potato|lobster|gizzada)\b/g;
const identify=t=>Array.from(t.matchAll(staples),m=>({'salt fish':'saltfish','tomatoes':'tomato','carrots':'carrot','noodle':'noodles','bun and cheese':'bun'}[m[0]]||m[0]));
function inKitchen(){
 const [,id,n]=location.hash.match(/^#(?:dish|story|shop|method)-([a-z]+)-(2|4|6)$/)||[];
 return {d:byId[id],n:Number(n)||4};
}
export function nextStep(page){
 let active='',pantry=[],limit=0,veg=false,pool=[],dish,n=4,area='',category='all',hours='',remote=false,row=0;
 function clear(){
  active='';pantry=[];limit=0;veg=false;dish=null;n=4;area='';category='all';hours='';remote=false;row=0;
 }
 function meal(t){
  const here=page==='kitchen'?inKitchen():{};
  const fresh=active!=='food'||/\b(start over|fresh idea|any recipe|anything at all|clear the pot|new meal)\b/.test(t);
  if(fresh){clear();dish=here.d;n=here.n||4}
  active='food';
  const found=identify(t),culture=culturalDish(t);
  const named=found.length?dishes.filter(d=>found.every(word=>matching(d,word))):[];
  const example=named.length===1?named[0]:culture;
  if(example&&example!==dish&&(!pantry.length||found.some(word=>!pantry.includes(word)))&&!time(t))limit=0;
  if(example&&(!found.length||named.includes(example)))dish=example;
  if(!found.length&&culture)pantry=[culture.name];
  const count=servings(t);
  if(count!==null&&![2,4,6].includes(count))return reply('The recipes have measures for two, four or six. Which size should we start with?',kitchen,['For two','For four','For six']);
  n=count||n;
  if(dish&&(stories.test(t)||storyRequest.test(t)))return foodStory(dish,n);
  if(dish&&/\b(shopping list|ingredients|what do i need|what (?:do )?mi need|how (?:do i|to) cook it|steps|method)\b/.test(t)){
   return reply(`${dish.name} for ${n}. ${dish.steps[0]}`,[['Check my ingredients',cook+'#shop-'+dish.id+'-'+n],['Cooking steps',cook+'#method-'+dish.id+'-'+n]],['Tell me the story','For six','Another dish']);
  }
  const swap=alternatives.test(t);
  if(found.length){pantry=found;if(!named.includes(dish))dish=null}
  if(noMeat.test(t)){
   veg=true;if(!found.length&&dish&&!dish.plants)pantry=[];
  }
  if(/\b(any time|more time|no time limit)\b/.test(t))limit=0;
  else if(time(t))limit=Math.max(1,Number(time(t)[1]));
  else if(/\b(quick|fast|hurry)\b/.test(t))limit=20;
  const mealOnly=(!found.length&&!pantry.length)||/\b(main|dinner|supper|lunch)\b/.test(t);
  const decent=d=>(!limit||d.time<=limit)&&(!veg||d.plants);
  const available=dishes.filter(decent);
  const matchesAll=d=>pantry.every(word=>matching(d,word));
  pool=available.filter(d=>matchesAll(d)&&(!mealOnly||d.kind==='Main'));
  if(!pool.length&&pantry.length)pool=available.filter(matchesAll);
  const hint=veg?'meat-free ':'';
  if(!pool.length){
   const close=available.find(d=>pantry.some(word=>matching(d,word)));
   return reply(`I can’t match all of that in these ${dishes.length} dishes.`+(close?` ${close.name} uses some of it. Check the full list.`:' Try a different ingredient or allow more time.'),[...(close?[[close.name,urlFor(close,n)]]:[]),['Browse recipes',cook+'#find']],['More time','Clear the pot','Sunday Dinner challenge']);
  }
  if(swap&&pool.length===1&&pool[0]===dish){
   pantry=[];pool=available.filter(d=>d!==dish&&d.kind==='Main');
   if(!pool.length)return reply('That’s the only main I have under those conditions. Want a little more time?',kitchen,['More time','Clear the pot']);
  }
  if(swap)dish=pool[(pool.indexOf(dish)+1)%pool.length];
  else if(!pool.includes(dish))dish=pool.includes(pick())?pick():pool[0];
  const also=pool[(pool.indexOf(dish)+1)%pool.length];
  const caution=veg?' Check the pack ingredients too.':'';
  return reply(`${dish.name} for ${n} · about ${dish.time} min. ${dish.note}${caution}`,
   [[`Cook for ${n}`,urlFor(dish,n)],...(also!==dish?[[`Or try ${also.short}`,urlFor(also,n)]]:[['See all recipes',cook+'#find']])],
   ['What do I need?','Tell me the story','Another dish',...(hint?[]:['No meat'])]);
 }
 async function work(t,place){
  const fresh=active!=='work';
  if(fresh){clear();area=localParish()}
  active='work';
  if(place)area=place;
  if(/\b(all jamaica|all parishes|islandwide|other parishes)\b/.test(t)){area='';remote=false}
  if(/\b(remote|online only|work from home|online options)\b/.test(t))remote=true;
  else if(place||/\b(local|by parish|nearby)\b/.test(t))remote=false;
  if(/\b(any hours|clear hours|all hours)\b/.test(t))hours='';
  else if(/\b(evenings?|night classes|after work)\b/.test(t))hours='evening';
  else if(/\bweekends?\b/.test(t))hours='weekend';
  else if(/\bpart time\b/.test(t))hours='part-time';
  else if(/\bfull time\b/.test(t))hours='full-time';
  if(/\b(all openings|work and training|both|all types|any type|all listings)\b/.test(t))category='all';
  else if(/\b(jobs?|paid work|work from home|vacanc(?:y|ies))\b/.test(t))category='paid';
  else if(/\b(training|courses?|classes)\b/.test(t))category='prior';
  else if(/\b(digital|creative)\b/.test(t))category='digital';
  else if(/\b(trades|practical skills)\b/.test(t))category='trade';
  const criteria={parish:area,remote,goal:category,hours};
  const button=['See these listings',openingLink,criteria];
  const ideas=[hours?'Any hours':'Evenings only',remote?'By parish':'Remote options',category==='paid'?'Training only':'Jobs only','All parishes'];
  const fallback=reply('I can’t check the board right now. Try the official contacts in the guide.',[['Open the guide',guide+'#choices'],['Find my next move',guide+'#start']],ideas);
  try{await openData()}catch{return fallback}
  const result=matches(criteria);
  if(!result)return fallback;
  const {entries,when,partial}=result;
  const labels={all:'listings',prior:'courses',paid:'jobs',trade:'practical skills',digital:'digital & arts'};
  const scope=(remote?'Remote options':area||'All parishes')+' · '+labels[category]+(hours?' · '+hours:'');
  const warn=partial?' Some sources couldn’t be checked.':'';
  if(!entries.length){
   return reply(`${scope}. I can’t confirm a match here yet.${warn} `+(!remote&&result.remote?`${result.remote} remote listing${result.remote===1?'':'s'} match these filters.`:hours?'Try all hours and ask the provider about the schedule.':'Try other parishes or ask about training.'),
    [['See search options',openingLink,criteria],['Find my next move',guide+'#start']],ideas);
  }
  row=/^(?:next (?:listing|option)|another (?:opening|listing))$/.test(t)?(row+1)%entries.length:0;
  const r=entries[row];
  const desc=`${scope}. ${entries.length} checked ${when}. ${r.title} at ${r.provider}.`;
  const note=(r.kind==='course'?' Confirm fees, class location and space.':' Confirm hours and the closing date.');
  return reply(desc+note+warn,[button,[r.kind==='course'?'Check the intake':'View the posting',r.url]],[...(entries.length>1?['Next listing']:[]),...ideas]);
 }
 return async t=>{
  if(/\b(nht|housing trust)\b/.test(t)&&/\b(refunds?|money|contributions?|check|benefits?|cash)\b/.test(t)){
   clear();
   return reply('Use the NHT guide to check contribution years, then confirm your own record with NHT. Keep your TRN and bank details out of chat.',[['Check the NHT steps',guide+'#nht'],['Browse benefits',guide+'#choices']],['Work and training','Find support','What to cook?']);
  }
  if(allergy.test(t))return reply('I can show ingredient lists. I can’t check allergens or cross-contact for your kitchen. Check the full labels and preparation before choosing.',kitchen,['Show me recipes','Find support']);
  if(/\b(sunday dinner challenge|play sunday dinner|sunday challenge|pass di challenge)\b/.test(t)){
   clear();return reply('Set a table for four. Keep a little change, because mi might bring company.',[['Play Sunday Dinner',cook+'#sunday'],['Choose a recipe',cook+'#find']],['What to cook?','Quick dinner','Tell me a joke']);
  }
  if(/\b(out of many|people and heritage|ethnic groups|food stories|food traditions|who shaped our food|food cultures)\b/.test(t)){
   clear();return reply('Try following one ingredient. Cassava leads to Taíno bread. Pak choi takes us into a Chinese Jamaican kitchen.',[['All food stories',cook+'#food-stories'],['See the portraits','/heritage.html#ethnic-groups'],['Why bammy?',cook+'#story-bammy-4']],['What to cook?','Sunday Dinner challenge','Another dish']);
  }
  if(/\b(food prices?|grocery prices?|compare packs|price changes|basket prices?)\b/.test(t)){
   clear();return reply('Match the pack size, shop and date first. The basket keeps unpriced items separate.',[['Compare packs','/life-costs.html#food-shop'],['See price changes','/life-costs.html#price-changes']],['What to cook?','Sunday Dinner challenge','Work and training']);
  }
  const place=areas.find(([re])=>re.test(t))?.[1];
  const jobFollow=active==='work'&&(place||/^(?:remote options|by parish|next listing|another opening|any hours|all hours|evenings? only|all parishes|all types|other parishes|online only|(?:only )?weekends?|part time|full time|i can only do evenings|mi can only do evenings|practical skills|digital|jobs only|training only)$/.test(t));
  if((jobIntent.test(t)||jobFollow)&&!/\b(bus|sport|joke|how does|food prices|culinary history|jobs game|scam)\b/.test(t))return work(t,place);
  if(culturalDish(t)&&(/\b(food|dishes?|cook|cuisine|dinner|meals?|kitchen|recipes?|culinary|flavours?|eat|ital)\b/.test(t)||active==='food'&&t.split(' ').length<5))return meal(t);
  if(storyRequest.test(t)&&identify(t).length&&!/\b(artiste|song|prices?|farm|buy|game|cost|politics)\b/.test(t))return meal(t);
  const foodFollow=(active==='food'||page==='kitchen')&&(stories.test(t)||/\b(what do i need|shopping list|ingredients|steps|how to cook it|what mi need|more time|any time|something else|clear the pot)\b/.test(t)||time(t)||servings(t)||/^(?:its origins|why this one|what about its history)$/.test(t));
  const ingredient=identify(t).length&&t.split(' ').length<=6&&!/\b(game|cost|prices?|play|race|festival|photo|song|joke|buy|plant|farm)\b/.test(t);
  if(foodFollow||noMeat.test(t)||ingredient||alternatives.test(t)&&active==='food'||/^(?:another dish|what to cook|jamaican food|food stories)$/.test(t)||verbs.test(t)&&!/\b(work|earn|job|housing|money|bus|help|cost|joke|game)\b/.test(t)&&(!/\b(mi have|i have|i got|mi got)\b/.test(t)||identify(t).length||/\b(cook|make|dinner)\b/.test(t)))return meal(t);
  clear();return null;
 };
}
 // Expose a factory so clearing the chat clears its context.
