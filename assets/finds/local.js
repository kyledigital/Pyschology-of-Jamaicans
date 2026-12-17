// Editorial prompts only. No location, form fields, chat or analytics input.
const entries=`
folklore|Yuh hear that chain? Mi have six stories and one lantern.|Meet Rolling Calf|Listen for the chain, then guess what’s following Della.|folklore.html#calf|Watch Miss Lou|Hear Miss Lou in the National Library’s archive.|folklore.html#miss-lou
index|Mi minding the front door. Book first or one quick detour?|Read a chapter|Try Chapter 24. Think of the last promise you wished you had in writing.|excerpt.html#chapter-24|Play a game|Find a cartridge and tap Play. Mi will wait till the round done.|alive/arcade.html
book|Mi dog-ear one page. Don’t tell Kyle.|Try the sample|Start with trust, contracts and receipts. Who would you trust on a handshake?|excerpt.html#chapter-24|See buying options|Here’s where Kyle keeps the Volume One options.|book.html#buy
pulse|Mi can show yuh what changed. First, check the date.|Check the headlines|Open the reporting behind the mood. A headline can’t speak for everybody.|people.html#today|Check prices|Follow one basket across months. Watch the date on the index.|life-costs.html#prices
politics|Election talk sweet. Which part have receipts?|Trace my seat|Pick a constituency. Start with who represents it and where the result came from.|politics.html#constituency-map|Read the poll|Look at when people were asked and how many answered. A poll isn’t a seat count.|politics.html#national-mood
people|Mi can tell yuh what made the news. How everybody feel? Different question.|Read the coverage|Choose a reaction and check which reports are behind it. It’s a sample of coverage.|people.html#today|Compare the poll|Check who was surveyed and when before comparing their answers with the headlines.|politics.html#national-mood
culture|Mi have a pick for the year. Yuh free to disagree loudly.|Pick a year|Move along the years and see who got the editorial pick. Bring a case for your own choice.|culture.html#decade|Try a phrase|Guess the meaning before you turn the card. No peeping.|slang.html
events|Who organising the lime? Mi vote for whoever reaches on time.|Browse events|Choose a type, then check the date and the organiser’s details before heading out.|events.html#list|Carnival Signal|Follow the sound and the mood of Carnival here.|carnival-signal.html
alive|Mi have eight legs and still prefer a shortcut. Places or pictures?|Browse the island|Start with a parish. Compare the places before planning a visit.|alive/#places|Kyle’s photos|Look through Kyle’s Field Notes for the story behind the photograph.|alive/#field-notes
arcade|Mi can pick a game. Mi cannot take the blame if yuh lose.|Serve a jelly|Start a shift, watch the order, then serve. Mi ordering extra jelly.|alive/jelly-king.html|Catch a patty|Move under the falling snacks. Mi call dibs on the crumbs.|patty.html
jamaican|Mi know the answers. Mi also know how to keep a secret.|Start the quiz|Pick a pack and lock in a guess. The picture can wait.|jamaican.html#round|Practise first|Open a topic and practise without changing your round score.|jamaican.html#lessons
play|Bring the passport. Leave the airport queue.|Collect a stamp|Choose a journey and try its questions.|play.html#journeys|Find a story|Check your album for stories you’ve collected around the site.|play.html#finds
roots|Pick a person or an object. Both can carry a whole history.|Meet the heroes|Start with one hero and follow the events behind the name.|roots.html#heroes|Explore objects|Pick an object. What work was it made for, and whose hands used it?|roots.html#objects
heritage|A census can count a category. Can it tell your whole family story?|Read the comparison|Check the categories and years first. People’s identities can be more complex than a table.|heritage.html#comparison|Follow the stories|Meet the people behind the history, one story at a time.|roots.html#heroes
slang|Mi giving yuh a word. The meaning? Earn it first.|Try the word|Read the phrase in context, then pick a meaning before the reveal.|slang.html#word|Test my knowledge|Take the culture quiz. Granny can help after you answer.|jamaican.html#round
water|Mi bring a bucket of questions. Which dam we checking?|Check storage|Switch reservoirs and look at the reading date. Storage alone won’t tell you when a tap will run.|water.html#storage|Look for notices|Check the location and dates on service notices for your area.|water.html#near-me
market|Mi come for scallion. How pumpkin reach in the bag?|Estimate a basket|Change the quantities and check what the estimate is based on before you shop.|market.html#estimate|See what’s in season|Look for seasonal fruit, then check what’s actually available near you.|market.html#season
life-costs|Mi carry the receipt. You check the figures.|Compare the basket|Move between months. The example translates index changes into dollars, not shop quotes.|life-costs.html#prices|Check fuel|Read the date, fuel type and unit together before comparing prices.|life-costs.html#fuel
one-table|One pot of rice and peas. How many opinions in your kitchen?|Start cooking|Check the ingredients before the pot goes on.|one-table.html#recipe|Trace the ingredients|Pick an ingredient and follow its story back from the plate.|one-table.html#stories
public-space|A park is more than a pretty picture. What actually changed?|See the history|Follow Harmony Beach Park through the dates and evidence.|public-space.html#space-history-title|Explore the coast|Compare other coastal places. Check access separately for each one.|alive/#places
life-toolkit|A new skill or a new job? Mi can point yuh either way.|Try career paths|Start with something you enjoy and compare a few ways to practise it.|next-move.html#finder|Browse jobs|Filter by location and role. Always confirm eligibility on the employer’s page.|find-opportunities.html#job-filters
family|Two homes, two different journeys. Which one works for your day?|Compare homes|Look at the dates on the rent examples. Then compare travel and school options.|family.html#homes|Check the commute|Look at the service day and whether the stop is on campus or nearby.|family.html#buses
money-life|Want to test an example? Keep your real figures out of chat.|Try the budget|Use the example or change the figures in the calculator. Look at what remains after essentials.|money-life.html#budget|Explore housing|Compare the housing examples alongside travel costs.|family.html#homes
skills-jamaica|Mi spin webs. Everyone assumes mi work in tech.|Browse skills|Pick a sector. Check whether the evidence describes jobs, vacancies or a priority.|skills-jamaica.html#sectors|Try a pathway|Choose what you enjoy and try a small task before committing.|next-move.html#finder
next-move|No lifelong decision today. Just one thing to try this week.|Start the finder|Choose an interest, a goal and the time you have. Compare the routes.|next-move.html#finder|Explore skills|Check how the work looks in practice and where the evidence comes from.|skills-jamaica.html#sectors
tax-history|Mi keeping the receipts. Which year yuh looking at?|Browse by leader|Follow the dates. A change during a term doesn’t tell you who caused it.|tax-history.html#leaders|Check the figures|Compare what’s measured and when, then follow the sources.|tax-history.html#ledger
find-opportunities|Remote from where? That little detail matters.|Filter jobs|Choose Jamaica-based or remote, then check the employer’s eligibility wording.|find-opportunities.html#job-filters|Try career paths|If nothing fits, pick a skill and build a practice project this week.|next-move.html#finder
opportunities|Training, work or a farm project? Let’s narrow it down.|Explore opportunities|Choose a goal, then check the provider and closing date.|opportunities.html#finder|Farm prices|Check the market level and unit. Farm prices and shop prices can differ.|opportunities.html#farm-prices
carnival-signal|Mi have eight feet. Still practising the first step.|Explore the sound|Find the music behind the celebration.|carnival-signal.html#sound-title|Browse events|Check dates and organisers before making plans.|events.html#list
village-notes|What could one everyday object tell you about a village?|Village objects|Look at the objects and imagine the work behind each one.|village-notes.html#objects|Explore Maima|Follow the story of the village and the encounter.|village-notes.html#time-maima
`.trim().split('\n').map(row=>row.split('|'));
const pages=new Map(entries.map(([id,msg,a,x,u,b,y,v])=>[id,{msg,choices:[[a,x,'/'+u],[b,y,'/'+v]]}]));
// Read only fixed section bounds on demand, never form contents or selections.
const sections={
  water:['storage','near-me'],market:['estimate','season'],'life-costs':['prices','fuel'],
  'one-table':['recipe','stories'],family:['homes','buses'],book:['sample-title','buy'],
  'tax-history':['leaders','ledger'],roots:['heroes','objects'],people:['today','country-view'],
  politics:['constituency-map','national-mood'],alive:['places','field-notes'],
  'public-space':['space-history-title','space-action-title'],heritage:['comparison','heroes'],
  jamaican:['round','lessons'],'village-notes':['objects','time-maima']
};
export function local(page){
 const info=pages.get(page);
 const section=sections[page]?.findIndex(id=>{
   const r=document.getElementById(id)?.getBoundingClientRect();
   return r&&r.height&&r.top<innerHeight*.62&&r.bottom>innerHeight*.25;
 });
 if(!(section>=0)||scrollY<80)return info;
 const item=info.choices[section];
 return {msg:item[1],choices:[item,info.choices[1-section]]};
}
const intent={
 'Check storage':/reservoir|dam levels?|water levels?|how full/,
 'Look for notices':/water (?:lock|cut|outage)|outages?|service notices?/,
 'Check fuel':/gas prices?|petrol|fuel|diesel/,
 'Compare the basket':/food basket|index|food prices?/,
 'Browse events':/this weekend|what is on|upcoming events/,
 'Trace my seat':/my constituency|represent[s]? me/,
 'Read the poll':/latest poll|whos winning|election prediction/,
 'Check the commute':/bus route|school bus|commute/,
 'Filter jobs':/remote|job filters|work from home/,
 'Try career paths':/career paths?|career finder/,
 'See what’s in season':/fruit in season|whats in season/,
 'Kyle’s photos':/kyles photos|field notes/,
 'Serve a jelly':/jelly king|coconut game/,
 'Catch a patty':/patty dash|patty game/,
 'Practise first':/practice mode|practise mode/,
 'Try the sample':/sample chapter|free sample/,
 'See buying options':/buy the book|where to buy/,
 'Pick a year':/artist of the year|artiste of the year/
};
const norm=s=>s.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function tour(page,t){
 const info=local(page);
 if(!info)return;
 const {choices,msg}=info;
 const ideas=choices.map(c=>c[0]);
 const option=choices.find(c=>norm(c[0])===t)||choices.find(c=>intent[c[0]]?.test(t));
 if(option&&!/\b(jokes?|quiz me|not funny|never funny)\b/.test(t))return {say:option[1],links:[[option[0],option[2]]],ideas:[...ideas.filter(s=>s!==option[0]),'Show me around','Tell me a joke']};
 if(/^(?:(?:hi|hey|hello|wah gwaan|wagwan|wah gwan)(?: anan(?:si|cy|sy))?|what (?:can|should|do) i do(?: (?:here|next|on this page))?|what is this(?: page)?|whats (?:here|this|on this page)|where (?:do i |should i |to )?start|what next|what can you do here|help me with this page|show me around|help me get started|help|guide me|what else(?: can i do here)?)$/.test(t))
   return {say:msg,links:choices.map(([label,,path])=>[label,path]),ideas:[...ideas,'Tell me a joke']};
}
