import {cuts,today} from '../daily-words.js';
const JIS='https://jis.gov.jm/media/Proverbs-letter-size-.pdf#page=1';
const library='https://nlj.gov.jm/jamaican-proverbs-2/';
const proverbs=[
 ['One-one coco full basket.','Small efforts add up. One new word a day and soon mi can’t talk over your head.',JIS],
 ['Chicken merry, hawk deh near.','When the fun sweet, keep one eye open. Like when the music loud and the last bus nearly gone.',library],
 ['Wha’ sweet nanny goat a go run ’im belly.','A pleasure now can have a cost later. Like when mi say “one last game” at midnight.',JIS],
 ['Cowad man kip soun’ bone.','Sometimes the wisest thing is to leave the dare alone. Mi have eight legs and mi want to keep all eight.',library],
 ['Every mikkle mek a mukkle.','A little here, a little there. Count the small things and see how much you’ve done.',JIS],
 ['Nanny goat neber scratch him back till him see wall.','Have something to lean on before you take a chance. Even mi test the thread before mi swing.',library]
];
const house={
 island:['Mi ask for a pin. Dem send a location. Mi still can’t fix mi shirt.','Mi seh “meet me by the big tree.” Mi get back a picture of a forest.','The shortcut so short, we reach back where we start.'],
 shelves:['Mi give the controller to mi little cousin. Now mi have to book an appointment.','Mi seh one last game. Mi never specify which day.','Eight thumbs and the game still telling me “tap here”.'],
 kitchen:['Granny say add a little. Mi ask how much. She look at me like mi fail maths.','Mi ask who want the last dumpling. Four people who full just get hungry.','Mi wash one plate and turn round. The sink have a whole new shift.'],
 work:['Mi put web developer on mi CV. The interview get awkward fast.','Dem ask if mi can multitask. Mi knitting, typing and eating the evidence.','Mi apply for a remote job. Dem ask where mi based. Top right corner.'],
 paper:['Mi join a book club. Everybody reach chapter ten. Mi still defending the title.','Mi use a receipt as a bookmark. Now mi know exactly how much that chapter cost.','Mi lend out one book. It touring more parishes than the author.'],
 water:['Mi plan to wash the car. Rain fall. Mi taking full credit.','Mi carry umbrella all week. Rain wait till mi lend it out.','Mi ask for a little drizzle. The sky hear “refill”.'],
 lime:['Mi tell the crew seven sharp. At eight somebody ask which seven.','Everybody in the group chat ready. Nobody leave home yet.','Mi dress up for the lime. Then somebody text “so what’s the plan?”'],
 money:['Mi balance the books. Put the thick one underneath.','Mi receipt so long the cashier start rolling it like a diploma.','Mi find money in mi pocket. Finally, a refund from laundry.']
};
const houseKey={index:'paper',book:'paper',arcade:'shelves',jamaican:'shelves',play:'shelves',alive:'island','public-space':'island',water:'water',market:'kitchen','one-table':'kitchen',events:'lime','carnival-signal':'lime','life-toolkit':'work','next-move':'work','skills-jamaica':'work','find-opportunities':'work',opportunities:'work','life-costs':'money','tax-history':'money','money-life':'money',family:'road',culture:'culture',politics:'politics',slang:'yard',roots:'paper',heritage:'paper','village-notes':'paper',pulse:'island',people:'island'};
const jokes={
 road:[
 'Conductor say “One more!” Mi put in one foot. Him say, “Boss, the rest haffi take the next bus.”',
 'Driver ask where mi getting off. Mi say “Right by the big pothole.” Him slow down twelve times.',
 'Mi tell the taxi man “One stop.” Him say “You shoulda tell me before.” Mi did. Yesterday.',
 'Mi ask a man how far the shop deh. Him say “Just round the corner.” Mi back with a bun and 14,000 steps.'
 ],
 yard:[
 'Mi open the ice cream tub and see stew peas. Fine. Why the peas in the freezer and the ice cream in the biscuit tin?',
 'Granny say “Bring mi the good scissors.” Mi ask which one. She say “The one yuh not supposed to touch.”',
 'Mi cousin tell me “Make yourself at home.” So mi turn off the light in the empty room and ask who paying JPS.',
 'Mi auntie say she leaving. She reach the gate, start a whole new conversation and send me back inside fi two chairs.',
 'Mi ask who wash the rice pot. Everybody turn into a witness. Nobody was at the scene.'
 ],
 culture:[
 'Selector bawl “Last tune!” Mi go home, bathe, change and come back. Him still introducing it.',
 'Mi bring eight left shoes to dancing class. Teacher say “Finally, an explanation.”',
 'Mi say “Pass” at dominoes. Uncle look at me like mi sell family land.',
 'At karaoke mi sing one line. Whole crowd join in. Then dem politely take the mic.'
 ],
 politics:[
 'Mi campaign on shorter meetings. Committee call three meetings to decide how short.',
 'Mi promise a bridge. Everybody clap. Then a little girl ask, “Over which river?” Mi appoint her chair of the committee.',
 'Mi ask when the road a fix. Dem tell me “It’s on the agenda.” Mi try drive pon the agenda. Same pothole.',
 'Mi put eight hands up in the meeting. Chairperson say, “One spider. One vote. Sit down.”'
 ]
};
const official=['JIS · Parliament','https://jis.gov.jm/government/the-legislature/'];
const atlas=(label,id)=>[label,'/politics.html#'+id];
const words=['Slang of the Day','Jamaican saying','Quiz me'];
const civic=['Who picks the Senate?','Find my MP','Poll or result?','Politics joke'];
const response=(say,links=[],ideas=words,another=null)=>({say,links,ideas,another});
const options=['Taxi joke','Yard joke','Music joke','Politics joke'];
export function friend(clean,page){
 let line=0,wordIndex=today,waiting,previous,sayings=0,topic='',punchline=false;
 const pick=p=>p[Math.floor(Math.random()*p.length)];
 function laugh(kind=''){
   topic=kind;
   const deck=house[kind]||jokes[kind]||Object.values(jokes).flat();
   const key='jp-laugh-v1-'+kind;
   let recent=[];
   try{const a=JSON.parse(sessionStorage.getItem(key));if(Array.isArray(a))recent=a.slice(1-deck.length)}catch{}
   const available=deck.filter((j,i)=>!recent.includes(i)&&j!==previous);
   const line=pick(available.length?available:deck.filter(j=>j!==previous));
   if(page!=='support')try{sessionStorage.setItem(key,JSON.stringify([...recent,deck.indexOf(line)].slice(1-deck.length)))}catch{}
   previous=line;punchline=true;
   return response(line,[],['Another joke','That never funny','Jamaican saying','Quiz me'],()=>laugh(kind));
 }
 function proverb(row){
   const [phrase,example,path]=row||proverbs[sayings++%proverbs.length];
   return response('“'+phrase+'” '+example,[[path===JIS?'Jamaica Information Service':'National Library of Jamaica',path],['Try today’s word','/slang.html']],['Another saying','Slang of the Day','Tell me a joke'],()=>proverb());
 }
 function word(i,reveal=false,n=-1){
   const [slug,term,sample,choices,right,note]=cuts[i];
   wordIndex=i;
   const path='/slang.html?word='+slug;
   const another=()=>word((i+1)%cuts.length);
   if(reveal){
    waiting=undefined;
    const lead=n<0?'':n===right?['Who seh Tom fool? ','Cho, mi cyaan trick yuh! ','Right pon di money! '][i%3]:['Dat one tie up mi tongue too. ','A likkle twist deh so. ','Pull up! Hear it again. '][i%3];
    return { ...response(lead+'“'+term+'” here means “'+choices[right]+'”. '+note,[['Open the word card',path]],['Another word','Jamaican saying','Quiz me'],another), grade:n<0?null:n===right };
   }
   waiting=i;
   return response((i===today?'Today’s word':'From the deck')+' · '+term+(/[!?]$/.test(term)?' ':'. ')+'“'+sample+'” What does it mean here?',[[i===today?'Slang of the Day':'Play this word',path]],[...choices,'Tell me the meaning'],another);
 }
 return t=>{
   if(Number.isInteger(waiting)){
     const i=waiting,opts=cuts[i][3];
     const n=/^[123abc]$/.test(t)?'abc123'.indexOf(t)%3:opts.findIndex(a=>clean(a)===t);
     waiting=undefined;
     if(n>=0||/^(meaning|what does it mean|tell me( the meaning)?|reveal|no idea|give up|i dont know|pass|idk|answer)$/.test(t))return word(i,true,n);
   }
   if(/^(stop( it| joking| the jokes)?|no more jokes|enough jokes|be serious|serious now|just help me)$/.test(t)){
     punchline=false;
     return response('Understood. What do you need help finding?',[['Welfare & support','/support.html']],['Find my MP','Find jobs','School costs','Read a sample']);
   }
   if(/\b(not funny|never funny|nuh funny|wasnt funny|isnt funny|no funny|nah funny|not even funny|bad joke|that was dry|dry joke|lame joke|try harder|weak joke|that didnt land)\b/.test(t)||punchline&&/^(dry|lame|boring|terrible|weak|nope|boo|do better|corny)$/.test(t)){
    punchline=false;
    return response('Fair. Mi hear the crickets too. Pick the next topic, or put me out of comedy and ask for a saying.',[],[...options,'Jamaican saying']);
   }
   if(/\b(jokes?|make me laugh|funny|mek mi laugh|crack me up)\b/.test(t)){
     const genre=/politic|parliament|election/.test(t)?'politics':/road|taxi|bus/.test(t)?'road':/yard|family|food|house/.test(t)?'yard':/culture|music|dance|domino/.test(t)?'culture':/another|more/.test(t)&&topic?topic:houseKey[page]||'';
     return laugh(genre);
   }
   punchline=false;
   if(/\b(roast me|tease me|taunt me|taunt|trick me|trouble me)\b/.test(t))return response(['Mi wouldn’t try that quiz if mi were you. What if Granny ask to see the score?','Eight legs and mi still can’t run from a wrong answer. Your turn.','You look like somebody who call a rematch before the first question.'][line++%3],[['How Yardie are you?','/jamaican.html']],['Quiz me','Just one game','Tell me a joke']);
   if(/\b(just one game|play one game|one quick game|who reads? books|who read book|who reads anyway|im bored|bored)\b/.test(t))return response('Just one game. Who reads books anyway? …Hide Chapter 24 over here in case anybody looking.',[['Play Riddim Recall','/alive/riddim.html'],['Sneak a read','/excerpt.html#chapter-24']],['More games','Quiz me','Music joke']);
   const row=proverbs.find(([phrase])=>t.includes(clean(phrase)));
   if(row||/\b(proverbs?|sayings?|old time saying|granny say|jamaican wisdom|quote|nanny goat|chicken merry|one one coco|every mikkle)\b/.test(t)){
    return proverb(row||proverbs.find(([phrase])=>t.includes(clean(phrase).split(' ').slice(0,2).join(' '))));
   }
   if(/\b(another word|more slang|next word|another slang)\b/.test(t))return word((wordIndex+1)%cuts.length);
   const match=cuts.findIndex(([,term])=>t===clean(term)||((/mean|define|translate|slang|what is/).test(t)&&(' '+t+' ').includes(' '+clean(term)+' ')));
   if(match>=0)return word(match,true);
   if(/\b(slang|patwa|patwah|patois|jamaican language|todays word|word (of the day|today))\b/.test(t))return word(today,/mean|answer|translate/.test(t));
   if(/\b(by ?elections?|bye election)\b/.test(t))return response('One seat becomes vacant between general elections. A by-election lets voters in that area fill it. Check whether the seat is for Parliament or a parish council.',[atlas('Local elections','local-elections'),atlas('Constituency map','constituency-map')],civic);
   if(/\b(senate|senators?)\b/.test(t))return response('Twenty-one senators. The Governor-General appoints 13 on the Prime Minister’s advice and eight on the Opposition Leader’s. Ever see a Senate candidate on your ballot? Exactly.',[atlas('How government works','civic-guide'),official],['How Parliament works','Find my MP','Politics joke']);
   if(/\b(poll(s|ing)?( or result)?|national mood|who (would win|is winning|will win)|forecast|favourability|opinion poll)\b/.test(t)&&!/\b(polling (day|station)|weather|rain)\b/.test(t))return response('A poll tells you what a sample said when asked. A result counts votes cast. Before you crown anybody, check the field dates, the sample and the undecided share.',[atlas('Read the polls','national-mood'),atlas('Election results','overview')],['How seats work','Election clock','Politics joke']);
   if(/\b(parliament|how seats work|house of representatives|constituenc(y|ies)|who gets a seat|popular vote|how many (mps|seats))\b/.test(t)&&!/\b(my|find|office|address)\b/.test(t))return response('One seat for each of 63 constituencies. The candidate with the most votes in each wins that seat. Count the local wins to get the House tally. A big win in one seat still gives you one seat.',[atlas('See the constituencies','constituency-map'),official],civic);
   if(/\b(my mp|who represents|find (an |a )?mp|my constituency|member of parliament)\b/.test(t))return response('Choose your constituency on the map. Look for the current MP, then compare the last election result. You can use the list without giving me your address.',[atlas('Find my MP','constituency-map'),atlas('MP directory','portrait-book')],['Who handles what?','By-election','How seats work']);
   if(/\b(who handles|who fixes|local council|councillor|which office)\b/.test(t))return response('Start with the service. A road, a water problem and a voter registration query can go to different offices. The civic guide shows where to start.',[atlas('Who handles what','civic-guide'),['Water notices','/water.html#near-me']],['Find my MP','Election clock','Find support']);
   if(/^(politics|political|political atlas|tell me about politics|government|elections?)$/.test(t))return response('Mi don’t wear party colours to count votes. Want the seat, the poll, or the punchline?',[atlas('Political Atlas','constituency-map')],civic);
   if(/\b(election replay|election night|election results)\b/.test(t))return response('The lead at one point in the count can change. Play the count back, then check the final totals.',[atlas('Replay the count','election-replay'),atlas('Final results','overview')],civic);
   if(/\b(jamaican food|culture food|food stories|what to cook|traditions|one table)\b/.test(t)||t==='food'&&page==='culture')return response('Food first. Pick a story from the table, then ask me a question about gizzada or tie-a-leaf.',[['Out of Many, One Table','/one-table.html#stories'],['Culture','/culture.html#food']],['Gizzada','Mento','Jamaican saying']);
   if(/\b(who ran the year|music history|music eras|charts)\b/.test(t))return response('“Who ran the year?” is an editorial pick. A chart answers a different question. Check what it counted, where and when.',[['Pick a year','/culture.html#decade'],['Music by era','/culture.html#eras'],['Worldwide reach','/culture.html#worldwide']],['Mento','Willie Bounce','Music joke']);
   return null;
 };
}
