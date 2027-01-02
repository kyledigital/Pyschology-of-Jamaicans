// One local index. Searches stay in this tab and aren't stored.
(()=>{
 const q=(s,root=document)=>root.querySelector(s),all=(s,root=document)=>[...root.querySelectorAll(s)];
 const mast=q('.masthead-inner')||q('body>header:has(#logo)');
 const topics=[['Daily','Discover Jamaican stocks','stocks.html','assets/images/skill-desk.svg','shares ticker JSE watchlist stocks'],["Daily","Earn more","life-toolkit.html#earn-more","assets/images/market-basket.svg","extra income streams side hustle independent income self employment"],["Daily","Poultry & farming","life-toolkit.html#earn-poultry","assets/images/market-basket.svg","chicken farming agriculture poultry eggs farm"],["Daily","Local services","life-toolkit.html#earn-services","assets/images/skill-sun.svg","trades skilled services gardening"],["Daily","Digital freelancing","life-toolkit.html#earn-digital","assets/images/skill-desk.svg","freelance digital work creative marketing video"],["Daily","Make & sell","life-toolkit.html#earn-making","assets/images/scene-market-rush.svg","maker crafts creating things products selling"],["Daily","Sports support","life-toolkit.html#earn-sports","assets/images/jamaican-sport.svg","sports events football support"],['Explore','Lesser-known places','alive/?collection=lesser','wetland','hidden gems lesser known'],['Explore','Beaches by parish','alive/?pins=beaches','wetland','beach coast'],['Explore','Gardens and avenues','alive/?collection=gardens','wetland','gardens'],['Explore','Jamaica’s Garage','cars.html','populated','cars motoring hybrid petrol electric Probox'],
 ['Explore','Tourism Pulse','tourism.html','alive/assets/land.webp','visitor arrivals statistics Jamaica cruise ports ships planes flights airport tourism Falmouth Montego Bay Ocho Rios Port Antonio Port Royal'],
 ['Explore','Who visits Jamaica? Top 5 countries','tourism.html#visitors','alive/assets/land.webp','tourism arrivals visitors tourist nationalities tourists residence travellers territories countries stopovers top five origins United States Canada UK Argentina Germany Cayman Islands'],
 ['Explore','Tourist arrivals and spending','tourism.html#figures','alive/assets/land.webp','visitor numbers tourism pulse spending earnings visitors this year last year cruise overnight stopover tourists comparison'],
 ['Explore','Ten years of tourism','tourism.html#decade','alive/assets/land.webp','10 year decade last many tourists visited Jamaica arrivals spending spent visitor expenditure trends history annual graph chart 2016 2025 cruise overnight'],
 ['Explore','How much tourism money stays in Jamaica?','tourism.html#spending','alive/assets/land.webp','tourist spending spent actually retained locally retention earnings dollar tourism leakage linkages'],
 ['Explore','Tourism and the economy','tourism.html#economy','alive/assets/land.webp','tourism pulse real GDP growth visitor economy stopover earnings hotels employment workers jobs spending dollar'],
 ['Explore','International airport arrivals','tourism.html#mbj','alive/assets/land.webp','tourism flight plane landing airports MBJ Sangster KIN Norman Manley OCJ Ian Fleming Boscobel Kingston Montego Bay'],
 ['Explore','Finance','finance.html','wetland','stock market JSE BankSmartJA banking saving budget borrowing'],
 ['Explore','Car loan calculator','family.html#car-tool','populated','car loan vehicle monthly payment'],
 ['Explore','PATH and welfare','support.html','populated','PATH support school assistance'],
 ['Explore','Find jobs','find-opportunities.html','populated','jobs openings employers work'],
 ['Explore','Rivers and falls','alive/#field-notes','wetland','rivers waterfall reggae falls'],

  ["Daily","Work, training and benefits","opportunity-guide.html","assets/images/cast/nia.webp","opportunity guide job help HEART NSTA apprenticeships career change qualifications prior learning Each One Teach One"],
  ["Daily","Check my NHT refund","opportunity-guide.html#nht","assets/images/family-street.svg","national housing trust contributions unclaimed refund years"],
  ["Daily","Family, study and medicine benefits","opportunity-guide.html#choices","assets/images/crew/4.jpg","PATH JADEP NHF prescription senior support grants student education"],
  ['Daily','My Jamaica','index.html#my-jamaica','assets/images/cast/nia.webp','personalise personal home parish choices preferences today'],
  ['Culture','Food stories','what-to-cook.html#food-stories','assets/table/plates/pita.svg','out of many one people heritage food history Jamaican community kitchens traditional dishes Jewish Lebanese Maroon Rastafari ital African Taíno Chinese Indian British Spanish roots'],
  ['Culture','What to cook','what-to-cook.html','assets/table/plates/bammy.svg','recipes food culture out of many meal dinner kitchen cooking heritage ginger bun cheese chinese indian jamaican Jewish hummus jerk rice peas cassava escovitch bammy yam channa pumpkin sorrel'],
  ['Play','Sunday Dinner','what-to-cook.html#sunday','assets/table/plates/curry.svg','what to cook budget food game family cooking nansi challenge dinner pass play'],
  ['Culture','Rice and peas lesson','one-table.html','assets/table/plate.webp','one table kidney beans kitchen sunday food lesson cooking recipe'],
  ["Daily","Free workshop","workshop.html","assets/images/cast/tash.webp","tools offline kit job work guide each one teach one workshop"],
  ["Daily","Make my CV","workshop.html#cv","assets/images/cast/tash.webp","cv resume builder writing help first job work experience school leaver volunteer application"],
  ["Daily","Price my work","workshop.html#quote","assets/images/cast/roy.webp","quote business freelance price pricing charge service work side hustle sell lunch cost profit estimate customer"],
  ["Daily","Friday good?","workshop.html#friday","assets/images/cast/roy.webp","chapter 24 trust contracts receipts estimate customer price client seller confirm message written agreement story"],
  ["Daily","Compare jobs","workshop.html#jobs","assets/images/cast/fitz.webp","jobs offers take home pay wages costs salary travel commute bus taxi childcare"],
  ["Daily","Library by parish","workshop.html#library","assets/images/skill-desk.svg","public library internet computer access free print libraries help job readiness computer skills classes cv training jls"],
  ["Daily","Teach a friend","workshop.html#teach","assets/images/cast/roy.webp","offline kit printable worksheets group activity teacher lesson youth club each one teach one"],
  ['Explore','Jamaica Alive','alive/','wetland','parishes places map town hospitals post office wildlife beach access villages forest land'],
  ['Explore','Worth a stop','alive/?collection=stops','alive/assets/stops/0.webp','famous landmarks monuments independence park emancipation park redemption song usain bolt history statues heritage'],
  ['Explore','Beach guide','alive/?pins=beaches','alive/assets/stops/15.webp','beaches seashore seven mile negril treasure beach swimming access coast'],
  ['Explore','Resort areas','alive/?pins=resorts','alive/assets/stops/5.webp','resorts places to stay Jamaica Tourist Board official hotel list holidays'],
  ['Explore','New developments','alive/?pins=build','alive/assets/stops/14.webp','projects stadium waterfront park construction portmore new buildings'],
  ['Explore','Field Notes · Kyle Hector','alive/#field-notes','assets/finds/anancy.svg','photography photos album journal stories'],
  ['Culture','Comedy · Laugh a Little','comedy.html','assets/images/laugh.webp','comedians laughs funny trending jokes stand up comedy skits recent clips'],
  ['Culture','Kevin2woKrayzee','comedy.html#kevin2wokrayzee','assets/images/laugh-encore.webp','Kevin 2 Krazy Kevin 2 Crazy Kevin2krazy kevin2wokrayzee Swaby 2wo Krayzee comedy skits DJ','Comedy',9],
  ['Culture','Comedy · TikTok & Reels','comedy.html#short-form','assets/images/laugh.webp','short form instagram IG reels tiktok skits social jokes','Comedy',7],
  ['Culture','Comedy · YouTube chart','comedy.html#trending','assets/images/yard/camera.jpg','clip ranking trending stand up comedy most views ratings recent clips'],
  ['Culture','Comedy classics','comedy.html#classics','assets/images/laugh.webp','Miss Lou Oliver at Large Ity Fancy Cat classics archive TV old school comedy','Comedy',1],
  ['Culture','Prince Guava','comedy.html#prince-guava','assets/images/guava-studio.webp','Jeheil Pearson online comedy creator ABC Badness skit OTP Control Steel Chest'],
  ['Culture','Behind the Laugh','comedy.html#behind-the-laugh','assets/images/guava-studio.webp','comedy creator stories Guava Pine Miss Lou studio'],
  ['Culture','Recommend a creator','suggest.html#creator','assets/images/guava-studio.webp','nominate self nomination suggest comedian skit comedy creator'],
  ['Culture','Recommend an artiste','suggest.html#artist','assets/images/yard/sister-nancy.jpg','music artist singer song band producer suggest nominate who did we miss missing someone'],
  ['Culture','Prince Pine','comedy.html#prince-pine','assets/images/laugh.webp','comedy vlogging skits morning routine','Comedy',6],
  ['Culture','Ity and Fancy Cat','comedy.html#ity-and-fancy-cat','assets/images/laugh.webp','comedy duo locked out ity fancycat','Comedy',2],
  ['Culture','Kyng Tavii','comedy.html#kyng-tavii','assets/images/laugh-encore.webp','king tavi comedy hotline','Comedy',10],
  ['Culture','Andrew Trabass','comedy.html#andrew-trabass','assets/images/laugh-encore.webp','comedy skits road rage','Comedy',11],
  ['Culture','Julie Mango','comedy.html#julie-mango','assets/images/laugh.webp','Juliet Bodley comedy parenting','Comedy',7],
  ['Culture','Bad Sekki','comedy.html#bad-sekki','assets/images/laugh.webp','Karlando Bailey comedy security','Comedy',3],
  ['Culture','Dutty Berry','comedy.html#dutty-berry','assets/images/laugh.webp','comedy vlogging commentary','Comedy',5],
  ['Culture','Quite Perry','comedy.html#quite-perry','assets/images/laugh.webp','comedy collabs skits','Comedy',4],
  ['Culture','Dale Elliott Jr.','comedy.html#dale-elliott-jr','assets/images/laugh.webp','comedy stand up bad pickney','Comedy',8],
  ['Culture','Miss Lou','comedy.html#miss-lou','assets/images/laugh.webp','Louise Bennett Coverley comedy storytelling','Comedy',0],
  ['Culture','Oliver Samuels','comedy.html#oliver-samuels','assets/images/laugh.webp','comedy tv Oliver at large','Comedy',1],
  ['Play','Guess the Punchline','comedy.html#punchline','assets/finds/anancy.svg','arcade comedy jokes Nansi game punch line anancy anansi'],
  ['Culture','Jamaica’s National Heroes','roots.html#heroes','assets/roots/heroes/nanny.webp','seven hero heritage history national heroes portraits'],
  ["Play","Nanny of the Maroons · Echo in the hills","heroes.html?story=nanny","assets/roots/heroes/nanny.webp","games 3d national heroes history in their footsteps queen nanny maroon maroons windward storyteller rhythm","Play · Hero story"],
  ["Play","Sam Sharpe · After the meeting","heroes.html?story=sharpe","assets/roots/heroes/sharpe.webp","games 3d national heroes history in their footsteps samuel sam sharp sharpe christmas rebellion strike baptist war messenger","Play · Hero story"],
  ["Play","Paul Bogle · The road to Morant Bay","heroes.html?story=bogle","assets/roots/heroes/bogle.webp","games 3d national heroes history in their footsteps morant bay rebellion march stony gut st thomas","Play · Hero story"],
  ["Play","Alexander Bustamante · Voices on the wharf","heroes.html?story=bustamante","assets/roots/heroes/bustamante.webp","games 3d national heroes history in their footsteps sir alexander bustamante labour dock workers kingston wharf","Play · Hero story"],
  ["Play","Marcus Garvey · Ink and pride","heroes.html?story=garvey","assets/roots/heroes/garvey.webp","games 3d national heroes history in their footsteps marcus mosiah garvey unia print kingston","Play · Hero story"],
  ["Play","George William Gordon · A fair share","heroes.html?story=gordon","assets/roots/heroes/gordon.webp","games 3d national heroes history in their footsteps george william gordon market farmers st thomas","Play · Hero story"],
  ["Play","Norman Manley · The people decide","heroes.html?story=manley","assets/roots/heroes/manley.webp","games 3d national heroes history in their footsteps norman washington manley referendum votes federation independence","Play · Hero story"],
  ['Play','In Their Footsteps','heroes.html','assets/roots/artwork/footsteps.jpg','play games 3d national heroes role play bogle bustamante garvey sharpe manley nanny gordon'],
  ['Culture','Our Roots','roots.html','assets/roots/artwork/meal.webp','heritage museum history taino tools'],
  ['Culture','Out of Many, One People · Jamaica’s ethnic groups','heritage.html#ethnic-groups','assets/table/moore.webp','portraits heritage ethnicity ethnic groups origin race races population ancestry people demographics by parish 2011 census'],
  ['Culture','Ethnic groups by parish','heritage.html#breakdown','assets/table/moore.webp','Jamaican ethnic origin 2011 census statistics comparison ethnicity races breakdown'],
  ['Culture','Nine origin stories','heritage.html#stories','assets/table/moore.webp','out of many heritage origins African Indian Chinese Maroon Taino mixed Jamaican history families German Jewish Seacole Syrian Lebanese'],
  ['Culture',"Nanny of the Maroons",'roots.html#hero-nanny','assets/roots/heroes/nanny.webp','national hero heroes history queen nanny maroons'],
  ['Culture',"Samuel Sharpe",'roots.html#hero-sharpe','assets/roots/heroes/sharpe.webp','national hero heroes history sam sharpe christmas rebellion'],
  ['Culture',"Paul Bogle",'roots.html#hero-bogle','assets/roots/heroes/bogle.webp','national hero heroes history morant bay'],
  ['Culture',"George William Gordon",'roots.html#hero-gordon','assets/roots/heroes/gordon.webp','national hero heroes history morant bay'],
  ['Culture',"Marcus Mosiah Garvey",'roots.html#hero-garvey','assets/roots/heroes/garvey.webp','national hero heroes history first national hero unia'],
  ['Culture',"Norman Washington Manley",'roots.html#hero-manley','assets/roots/heroes/manley.webp','national hero heroes history premier independence constitution'],
  ['Culture',"Sir Alexander Bustamante",'roots.html#hero-bustamante','assets/roots/heroes/bustamante.webp','national hero heroes history first prime minister busta'],
  ['People','Find my MP','politics.html#portrait-book','populated','member parliament constituency representative politician parties politics government faces jlp pnp'],
  ['Daily','What life costs','life-costs.html','market-basket','basket price index inflation food cost of living bills'],
  ['Daily','Welfare & support','support.html','assets/images/family-street.svg','need help food shelter nowhere to sleep homeless PATH tuition school fees SLB student loan uniform social assistance relief benefits bursary grants money'],
  ['Daily','Life Toolkit','life-toolkit.html','assets/images/route-morning-720.webp','learn jamaica life toolkit next move training job money'],
  ['Daily','Find my next move','next-move.html','assets/images/jamaican-sport.svg','HEART NSTA portfolio practice career training sports creative trade business skills work'],
  ['Daily','Skills Jamaica needs','skills-jamaica.html','assets/images/skill-sun.svg','training apprenticeship official data labour trades logistics agriculture demand vacancies'],
  ['Daily','Find opportunities','find-opportunities.html','assets/images/skill-desk.svg','work vacancies employment remote Jamaica creative jobs paid media content'],
  ['Daily','Money & life decisions','money-life.html','assets/images/family-street.svg','monthly spending exercise budget calculator JSE forex investing debt bills'],
  ['Daily','Car costs','family.html#car-tool','assets/images/fuel-pump.svg','life toolkit car loan compare deposit insurance vehicle monthly payments interest'],
  ['Daily','Planning for a child','family.html#child-tool','assets/images/family-street.svg','life toolkit baby daycare childcare family child costs leave income nht housing'],
  ['Daily','Digital skills','next-move.html#portfolio','assets/images/route-morning-720.webp','practice brief portfolio creative digital skills'],
  ['Daily','Spot a scam','next-move.html#digital','assets/images/route-morning-720.webp','scam messages phishing bank safety'],
  ['Daily','Family guide','family.html','assets/images/family-street.svg','compare places areas where to live schools rent rentals commute bus buses routes fare travel childcare household housing budget greater portmore old harbour spanish town mona mandeville half way tree st catherine manchester'],
  ['Daily','Tax since 1962','tax-history.html','town-post','economy gct receipt income tax budget prime ministers'],
  ['Play','Island Arcade','alive/arcade.html','scene-baton-dash','games sports all games'],
  ['Culture','Who ran the year?','culture.html#decade','assets/images/years/2010.jpg','music culture dancehall reggae artists 2010 2025 songs vybz kartel spice popcaan shenseea koffee'],
  ['Culture','Reggae & dancehall · How the message travels','culture.html#how-the-message-travels','assets/images/message-travels.webp','sound system dub roots selector deejay microphone riddim original music Kingston Peter Tosh Equal Rights Coxsone Dodd'],
  ['Culture','Under Mi Sleng Teng','culture.html#sleng-teng','assets/images/message-travels.webp','Wayne Smith King Jammy Noel Davey Hiroko Okuda keyboard Casio 1985 digital dancehall reggae history'],
  ['Culture','Music icons','culture.html#music-icons','assets/images/music-icons.webp','reggae ska dancehall rocksteady dub history songs artists by year Jamaican music singers 1960s 1970s 1980s 1990s 2000s'],
  ["Culture","Millie Small","culture.html#icon-millie-small","assets/images/music-icons.webp","ska 1964 my boy lollipop sweet william","Music icons",0],
  ["Culture","Phyllis Dillon","culture.html#icon-phyllis-dillon","assets/images/music-icons.webp","rocksteady 1967 perfidia don’t stay away","Music icons",1],
  ["Culture","U-Roy","culture.html#icon-u-roy","assets/images/music-icons.webp","reggae · toasting 1970 wake the town wear you to the ball version galore uroy","Music icons",2],
  ["Culture","King Tubby","culture.html#icon-king-tubby","assets/images/music-icons.webp","dub reggae 1975 king tubby meets the rockers uptown 555 dub street","Music icons",3],
  ["Culture","Sister Nancy","culture.html#icon-sister-nancy","assets/images/music-icons.webp","dancehall 1982 bam bam one two transport connection","Music icons",4],
  ["Culture","Yellowman","culture.html#icon-yellowman","assets/images/music-icons.webp","dancehall 1983 zungguzungguguzungguzeng nobody move nobody get hurt lost mi love","Music icons",5],
  ["Culture","Bounty Killer","culture.html#icon-bounty-killer","assets/images/music-icons.webp","dancehall 1994 down in the ghetto living dangerously","Music icons",6],
  ["Culture","Lady Saw","culture.html#icon-lady-saw","assets/images/music-icons.webp","dancehall 1996 give me the reason sycamore tree","Music icons",7],
  ["Culture","Etana","culture.html#icon-etana","assets/images/music-icons.webp","roots reggae 2008 i am not afraid wrong address roots","Music icons",8],
  ['Culture','Jamaica’s Top 10','culture.html#music','jamaican-sound','music culture dancehall reggae artists eras spotify pop music songs chart'],
  ['Daily','Education & scholarships','people.html#lens-education','town-library','university study uwi utech heart school funding bursaries training'],
  ['Daily','Find an opportunity','opportunities.html','town-market','work jobs training start a business grants enterprise'],
  ['Daily','Water Watch','water.html','water','water supply reservoir mona tap climate rainfall'],
  ['Book','The Psychology of Jamaicans','book.html','cover','volume one kyle hector book chapters contents author'],
  ['Book','Read the excerpt','excerpt.html','book','look inside preview chapter 24 samples'],
  ['Book','Get the book','index.html#buy','author','buy order purchase volume one'],
  ['Daily','Calculate a market bill','market.html#list','stall','groceries produce estimate price per pound'],
  ['Daily','Supermarket prices','life-costs.html#food-ranking','grocers','food shops cheapest affordable rank'],
  ['Daily','Fuel prices','life-costs.html#fuel','fuel-pump','gas diesel petrol'],
  ['Daily','Seasonal fruit','market.html#season','mango','fruit season market'],
  ['Daily','Farm prices & help','opportunities.html#opportunities','stall','agriculture farm gate crop farmer'],
  ['Daily','Bus routes to school','people.html#lens-transport','assets/images/route-morning-720.webp','transport education student JUTC'],
  ['Daily','Household calculator','people.html#household','town','rent children home housing deposit childcare what if budget'],
  ['People','Mood Reader','people.html','around-town','news reactions country jobs trade migration'],
  ['People','Population','people.html#people','populated','birth death rate people numbers'],
  ['People','MP map','politics.html','populated','constituency boundaries parliament election results turnout'],
  ['People','National mood','politics.html#national-mood','town','voting favourability poll election political atmosphere'],
  ['People','Where to get help','politics.html#seat-actions','town-post','road repair services parliament local council'],
  ['People','Election Clock','politics.html#election-clock','town-library','voting date registration'],
  ['People','Election replay','politics.html#election-replay','populated','results count vote'],
  ['Explore','Harmony Beach Park','public-space.html','wetland','public space access montego bay'],
  ['Explore','Town guides','alive/?view=towns','town','places park hospital post office mandeville'],
  ['Explore','Road repairs','alive/?view=roads','roadworks','infrastructure pothole roads'],
  ['Explore','Wildlife & reefs','alive/?view=wild','doctor-bird','crocodile bird forest protection'],
  ['Explore','Crime figures','alive/?view=safety','town-post','safety rate'],
  ['Culture','What’s on · Events','events.html','events','entertainment activities outings this week'],
  ['Culture','Where to eat','market.html#eat','jamaica-plate','Jamaican food restaurant jerk lunch'],
  ['Culture','Carnival Signal','carnival-signal.html','jamaican-sport','kingston road march'],
  ['Culture','Slang of the Day','slang.html','assets/images/cast/miss-pearl.webp','patwa patois word daily language slang quiz'],
  ['Culture','Signal Decoder','decode.html','jamaican-yard','language situations culture'],
  ['Play','Red Light Shine','alive/shine.html','scene-shine','game wash wiper windscreen windshield devon house dunrobin car lights half way tree'],
  ['Play','Last Bus','alive/last-bus.html','scene-last-bus','game cards pack colour number transfer route'],
  ['Play','Market Rush','alive/market-rush.html','scene-market-rush','game fruit weigh scale'],
  ['Play','Baton Dash','alive/baton-dash.html','scene-baton-dash','game track sprint race relay'],
  ['Play','Catch a Living','alive/catch.html','assets/images/cast/pearl.webp','game fishing family sea marlin'],
  ['Play','Road Ready','alive/driving-school.html','assets/images/route-morning-720.webp','driving school practice game'],
  ['Play','One and Ready','alive/taxi.html','assets/images/route-morning-720.webp','game probox taxi traffic driving race fleet'],
  ['Play','Toll Patrol','alive/toll.html','roadworks','game police driving'],
  ['Play','Taíno daily life','yard-time.html?game=village','assets/roots/artwork/village3d.webp','taino jamaica history 3d cassava village pottery'],
  ['Play','Jamaica Bobsled','alive/bobsled.html','assets/ice/tile.jpg','bobsleigh winter race team ice sport sled arcade game'],
  ['Play','River Boss','alive/river-boss.html','assets/river/cover.jpg','bamboo raft river tour arcade game'],
  ['Play','Signal the Plane','alive/signal-the-plane.html','assets/tarmac/tile.jpg','3d airport planes flight tarmac ground crew gates shift game'],
  ['Play','Jelly King','alive/jelly-king.html','assets/jelly3d/stand.jpg','3d coconut roadside stand chop pour scoop bag serve arcade game'],
  ['Play','Pothole Dash','alive/potholes.html?lesson=1','roadworks','learn academy pothole driving civic game'],
  ['Play','Rim Rescue','alive/potholes.html','roadworks','game dodge potholes'],
  ['Play','One More Copy','alive/tax.html','town-post','game file tax papers'],
  ['Play','Next in Line','alive/bank.html','town','game bank queue'],
  ['Play','Patty Dash','patty.html','patty','game catch box juice'],
  ['Play','Riddim Recall','alive/riddim.html','jamaican-sound','music game'],
  ['Play','Domino Yard','alive/domino.html','jamaican-yard','game dominoes'],
  ['Play','Lunch Rush','alive/lunch.html','jamaica-plate','game lunch'],
  ['Play','Meet the Yard types','jamaican.html#crew','assets/images/cast/bev.webp','yardie portraits characters crew scenes nia dre tash roy bev kemar pearl'],
  ['Play','How Yardie are you?','jamaican.html','assets/images/cast/dre.webp','how jamaican are you yadie quiz game culture guess who music cards shabba toots tiger super cat yellowman history first prime minister miss lou ska old school games dandy shandy'],
  ['Play','Film night','jamaican.html#film','assets/images/yard/camera.jpg','quiz movie game cards jamaican cinema jimmy cliff'],
  ['Culture','Ask Anansi','index.html#ask-anansi','assets/finds/anancy.svg','anancy ansi spider tips help guide shortcuts mute chat chatbot'],
  ['Culture','Anancy’s finds','play.html#finds','assets/finds/anancy.svg','anansi spider discoveries easter egg nuggets stamps collection'],
  ['Play','Island Passport','play.html','journal','games stamps'],
  ...[
   ['Reggae Falls','reggae-falls','reggae-falls-560','St Thomas Johnson River'],
   ['Gordon Town','in-search-of-water','trail-480','St Andrew'],
   ['Ward Avenue, Mandeville','when-the-dust-settles','dust-480','Manchester'],
   ['YS Falls','the-weight-of-water','ys-falls-lightroom-480','St Elizabeth'],
   ['Mona Reservoir','mona-reservoir','mona-reservoir-640','St Andrew print'],
   ['Hanover coast','hanover-coast','hanover-coast-640','Hanover print']
  ].map(([name,id,image,terms])=>['Explore',name,'alive/#frame-'+id,'alive/assets/field-notes/'+image+'.webp','field notes photos '+terms+' '+id.replaceAll('-',' '),'Field Notes · Kyle Hector'])
 ];
 const urlPic=id=>id.startsWith('assets/')?'/'+id:({water:'/assets/images/mona-overhead-kyle-hector-720.webp',cover:'/assets/images/volume-1.jpg',author:'/assets/images/kyle-hector-signing-reader-view.jpg',book:'/assets/images/reading-room.jpg',events:'/assets/events-night.svg',journal:'/assets/play-journal.svg'}[id]||('/'+(/^(town|around|populated|roadworks|wetland|doctor|mango|stall)/.test(id)?'alive/assets/':'assets/images/')+id+'.svg'));
 // Share the editorial list only. Visitor queries and dynamic results stay private.
 topics.push(...[["Explore","Hope Botanical Gardens","alive/?landmark=hope","wetland","St. Andrew  gardens landscape"],["Explore","Seville Heritage Park & Great House","alive/?landmark=seville-great-house-st-anns-bay","wetland","St. Ann  gardens landscape"],["Explore","Claude Stuart Park","alive/?landmark=claude-stuart-park","wetland","St. Mary  gardens landscape"],["Explore","Alligator Pond","alive/?landmark=alligator-pond","alive/assets/stops/15.webp","Manchester  beaches"],["Explore","Annotto Bay Beach","alive/?landmark=annotto-bay-beach","alive/assets/stops/15.webp","St. Mary  beaches"],["Explore","Bamboo Beach","alive/?landmark=bamboo-beach","alive/assets/stops/15.webp","Trelawny  beaches"],["Explore","Barrett Hall Beach","alive/?landmark=barrett-hall-beach","alive/assets/stops/15.webp","St. James  beaches"],["Explore","Bengal Beach","alive/?landmark=bengal-beach","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Billy's Bay Beach","alive/?landmark=billys-bay-beach","alive/assets/stops/15.webp","St. Elizabeth Treasure Beach beaches"],["Explore","Bloody Bay Beach","alive/?landmark=bloody-bay-beach","alive/assets/stops/15.webp","Hanover  beaches"],["Explore","Bluefields Beach","alive/?landmark=bluefields-beach","alive/assets/stops/15.webp","Westmoreland  beaches"],["Explore","Boston Bay Beach","alive/?landmark=boston-bay-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Braco Beach","alive/?landmark=braco-beach","alive/assets/stops/15.webp","Trelawny  beaches"],["Explore","Bryan’s Bay Beach","alive/?landmark=bryans-bay-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Bull's Bay Beach","alive/?landmark=bulls-bay-beach","alive/assets/stops/15.webp","Hanover  beaches"],["Explore","Burwood Beach","alive/?landmark=burwood-beach","alive/assets/stops/15.webp","Trelawny  beaches"],["Explore","Calabash Bay Beach","alive/?landmark=calabash-bay-beach","alive/assets/stops/15.webp","St. Elizabeth Treasure Beach beaches"],["Explore","Cardiff Hall Beach","alive/?landmark=cardiff-hall-beach","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Copacabana Beach","alive/?landmark=copacabana-beach","alive/assets/stops/15.webp","St. Andrew  beaches"],["Explore","Crane Road Beach","alive/?landmark=crane-road-beach","alive/assets/stops/15.webp","St. Elizabeth  beaches"],["Explore","Dead End Beach","alive/?landmark=dead-end-beach","alive/assets/stops/15.webp","St. James  beaches"],["Explore","Doctors Cave Beach","alive/?landmark=doctors-cave-beach","alive/assets/stops/15.webp","St. James  beaches"],["Explore","Drapers Beach","alive/?landmark=drapers-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Dunn's River Falls and Park","alive/?landmark=dunns-river-falls-and-park","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Farquhar Beach","alive/?landmark=farquhar-beach","alive/assets/stops/15.webp","Clarendon  beaches"],["Explore","Fort Charles Beach","alive/?landmark=fort-charles-beach","alive/assets/stops/15.webp","St. Elizabeth Treasure Beach beaches"],["Explore","Fort Clarence Beach Park","alive/?landmark=fort-clarence-beach-park","wetland","St. Catherine  gardens landscape"],["Explore","Frenchman’s Cove Beach","alive/?landmark=frenchmans-cove-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Great Bay Beach","alive/?landmark=great-bay-beach","alive/assets/stops/15.webp","St. Elizabeth Treasure Beach beaches"],["Explore","Greenwood Beach","alive/?landmark=greenwood-beach","alive/assets/stops/15.webp","St. James  beaches"],["Explore","Harmony Beach Park","alive/?landmark=harmony","wetland","St. James  gardens landscape"],["Explore","Hellshire Bay Beach","alive/?landmark=hellshire-bay-beach","alive/assets/stops/15.webp","St. Catherine  beaches"],["Explore","Hermitage Beach","alive/?landmark=hermitage-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Hope Bay Beach","alive/?landmark=hope-bay-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Innis Bay Beach","alive/?landmark=innis-bay-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Jackson Bay Beach","alive/?landmark=jackson-bay-beach","alive/assets/stops/15.webp","Clarendon  beaches"],["Explore","James Bond Beach","alive/?landmark=james-bond-beach","alive/assets/stops/15.webp","St. Mary  beaches"],["Explore","Lances Bay","alive/?landmark=lances-bay","alive/assets/stops/15.webp","Hanover  beaches"],["Explore","Long Bay Beach","alive/?landmark=long-bay-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Long Bay Beach Park","alive/?landmark=long-bay-beach-park","wetland","Westmoreland Seven Mile Beach 7 Mile Beach Negril gardens landscape"],["Explore","Lyssons Beach","alive/?landmark=lyssons-beach","alive/assets/stops/15.webp","St. Thomas  beaches"],["Explore","Manchioneal Beach","alive/?landmark=manchioneal-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Mezgars Run Beach","alive/?landmark=mezgars-run-beach","alive/assets/stops/15.webp","St. Thomas  beaches"],["Explore","Norman Manley Beach Park","alive/?landmark=norman-manley-beach-park","wetland","Westmoreland  gardens landscape"],["Explore","Ocho Rios Bay Beach (Turtle Beach)","alive/?landmark=ocho-rios-bay-beach","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Pagee Beach","alive/?landmark=pagee-beach","alive/assets/stops/15.webp","St. Mary  beaches"],["Explore","Parottee Beach","alive/?landmark=parottee-beach","alive/assets/stops/15.webp","St. Elizabeth  beaches"],["Explore","Port Henderson Beach","alive/?landmark=port-henderson-beach","alive/assets/stops/15.webp","St. Catherine  beaches"],["Explore","Port Morant Beach","alive/?landmark=port-morant-beach","alive/assets/stops/15.webp","St. Thomas  beaches"],["Explore","Prospect Beach","alive/?landmark=prospect-beach","alive/assets/stops/15.webp","St. Thomas  beaches"],["Explore","Puerto Seco","alive/?landmark=puerto-seco","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Retreat Beach","alive/?landmark=retreat-beach","alive/assets/stops/15.webp","St. Thomas  beaches"],["Explore","Rio Bueno Beach","alive/?landmark=rio-bueno-beach","alive/assets/stops/15.webp","Trelawny  beaches"],["Explore","Robins Bay","alive/?landmark=robins-bay","alive/assets/stops/15.webp","St. Mary  beaches"],["Explore","San San Beach","alive/?landmark=san-san-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","St. Margarets Bay Beach","alive/?landmark=st-margarets-bay-beach","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Tryall Beach","alive/?landmark=tryall-beach","alive/assets/stops/15.webp","Hanover  beaches"],["Explore","Walter Fletcher Beach","alive/?landmark=walter-fletcher-beach","alive/assets/stops/15.webp","St. James  beaches"],["Explore","Wards Bay Beach","alive/?landmark=wards-bay-beach","alive/assets/stops/15.webp","Manchester  beaches"],["Explore","Watson Taylor Park","alive/?landmark=watson-taylor-park","wetland","Hanover  gardens landscape"],["Explore","Whitehouse Beach","alive/?landmark=whitehouse-beach","alive/assets/stops/15.webp","Westmoreland  beaches"],["Explore","Winnifred Beach","alive/?landmark=winnifred","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Bob Marley Beach","alive/?landmark=bob-marley","alive/assets/stops/15.webp","St. Andrew St. Thomas  beaches"],["Explore","Laughing Waters","alive/?landmark=laughing-waters","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Athenry Gardens and Nonsuch Caves","alive/?landmark=nonsuch","wetland","Portland  gardens landscape"],["Explore","Long Mountain","alive/?landmark=long-mountain","wetland","St. Andrew  gardens landscape"],["Explore","Bath Botanical Gardens","alive/?landmark=bath","wetland","St. Thomas  gardens landscape"],["Explore","Castleton Botanical Gardens","alive/?landmark=castleton","wetland","St. Mary  gardens landscape"],["Explore","Cinchona Botanical Gardens","alive/?landmark=cinchona","wetland","St. Andrew  gardens landscape"],["Explore","Fern Gully","alive/?landmark=fern","wetland","St. Ann  gardens landscape"],["Explore","Holland Bamboo","alive/?landmark=holland","wetland","St. Elizabeth  gardens landscape"],["Explore","National Heroes Park","alive/?landmark=heroes","wetland","Kingston  gardens landscape"],["Explore","St. William Grant Park","alive/?landmark=grant","wetland","Kingston  gardens landscape"],["Explore","Holywell","alive/?landmark=holywell","wetland","St. Andrew  gardens landscape"],["Explore","Turtle River Park","alive/?landmark=turtle","wetland","St. Ann  gardens landscape"],["Explore","Portmore Resilience Park","alive/?landmark=portmore","wetland","St. Catherine  gardens landscape"],["Explore","Chapelton civic park","alive/?landmark=chapelton","wetland","Clarendon  gardens landscape"],["Explore","Cecil Charlton Park","alive/?landmark=cecil","wetland","Manchester  gardens landscape"],["Explore","Water Square, Falmouth","alive/?landmark=square","wetland","Trelawny  gardens landscape"],["Explore","Neville Antonio Park","alive/?landmark=neville","wetland","Portland  gardens landscape"],["Explore","Coral Gardens","alive/?landmark=shore-coral-gardens","alive/assets/stops/15.webp","St. James  beaches"],["Explore","Flamingo Beach","alive/?landmark=shore-flamingo-beach","alive/assets/stops/15.webp","Trelawny  beaches"],["Explore","Frenchman Beach","alive/?landmark=shore-frenchman-beach","alive/assets/stops/15.webp","St. Elizabeth Treasure Beach beaches"],["Explore","Galleon Beach","alive/?landmark=shore-galleon-beach","alive/assets/stops/15.webp","St. Elizabeth  beaches"],["Explore","Half Moon Bay Beach","alive/?landmark=shore-half-moon-bay-beach","alive/assets/stops/15.webp","Trelawny  beaches"],["Explore","Jacob Taylor Beach","alive/?landmark=shore-jacob-taylor-beach","alive/assets/stops/15.webp","Trelawny  beaches"],["Explore","Marine Terminal Beach","alive/?landmark=shore-marine-terminal-beach","alive/assets/stops/15.webp","St. Catherine  beaches"],["Explore","Murdock Beach","alive/?landmark=shore-murdock-beach","alive/assets/stops/15.webp","St. Mary  beaches"],["Explore","Orchard Beach","alive/?landmark=shore-orchard-beach","alive/assets/stops/15.webp","Hanover  beaches"],["Explore","Priory","alive/?landmark=shore-priory","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Rio Nuevo","alive/?landmark=shore-rio-nuevo","alive/assets/stops/15.webp","St. Mary  beaches"],["Explore","Rocky Point","alive/?landmark=shore-rocky-point","alive/assets/stops/15.webp","St. Thomas  beaches"],["Explore","Roxborough","alive/?landmark=shore-roxborough","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Sailor Hole","alive/?landmark=shore-sailor-hole","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Salem Beach","alive/?landmark=shore-salem-beach","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Spring Gardens","alive/?landmark=shore-spring-gardens","alive/assets/stops/15.webp","Portland  beaches"],["Explore","Success Beach","alive/?landmark=shore-success-beach","alive/assets/stops/15.webp","St. James  beaches"],["Explore","Sunset Beach","alive/?landmark=shore-sunset-beach","alive/assets/stops/15.webp","St. James  beaches"],["Explore","Swallow Hole","alive/?landmark=shore-swallow-hole","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Lime Cay","alive/?landmark=lime-cay","alive/assets/stops/15.webp","Kingston  beaches"],["Explore","Mahogany Beach","alive/?landmark=mahogany-beach","alive/assets/stops/15.webp","St. Ann  beaches"],["Explore","Silver Sands Beach","alive/?landmark=silver-sands","alive/assets/stops/15.webp","Trelawny  beaches"],["Explore","Emancipation Park · Redemption Song","alive/?landmark=emancipation-park","wetland","St. Andrew  gardens landscape"],["Explore","Independence Park · St. Elizabeth","alive/?landmark=independence-south","wetland","St. Elizabeth  gardens landscape"],["Explore","Clydesdale National Forest Park","alive/?landmark=clydesdale","wetland","St. Andrew  gardens landscape"]]);window.islandDestinations=topics.map(([section,title,path,,words])=>({section,title,path,words}));
 if(!mast||!document.currentScript)return;
 const node=(tag,cl='',txt='')=>{const e=document.createElement(tag);e.className=cl;e.textContent=txt;return e};
 const lens='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>';
 const trigger=node('button','iw-trigger');trigger.type='button';trigger.innerHTML=lens+'<span>Find</span>';trigger.setAttribute('aria-label','Find anything on the site');trigger.setAttribute('aria-haspopup','dialog');
 const tools=node('div','iw-tools'),control=q('.loop-control',mast);
 if(control)tools.append(control);
 else if(!q('#animation,.motion')&&window.islandMotion){
  const toggle=node('button','loop-control');toggle.type='button';
  toggle.setAttribute('aria-label','Background motion');
  window.islandMotion.bind(toggle,enabled=>{toggle.textContent=enabled?'Motion on':'Motion off';toggle.setAttribute('aria-pressed',String(enabled))});
  tools.append(toggle);
 }
 tools.append(trigger);
 mast.insertBefore(tools,q('.masthead-buy,#animation',mast));
 mast.classList.add('iw-on');
 const dialog=node('dialog','iw-search');
 dialog.setAttribute('aria-labelledby','iw-title');
 dialog.innerHTML=`<div class="iw-head"><h2 id="iw-title">Find it <em>fast.</em></h2><button type="button">Close</button></div>
 <label class="iw-field">${lens}<input type="search" aria-label="Search all pages and MPs" placeholder="Try a name, parish or topic" autocomplete="off" autofocus></label>
 <div class="iw-tabs" role="group" aria-label="Filter destinations"></div>
 <div class="iw-status" role="status"></div><div class="iw-hits"></div>`;
 document.body.append(dialog);
 const field=q('input',dialog), results=q('.iw-hits',dialog),tabs=q('.iw-tabs',dialog),status=q('.iw-status',dialog);
 let cat='All',requested=false,mpReady=false;
 const normal=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
 const ignore=new Set(['a','my','find','me','the','where','is','for','to','how','of','get','do','i','an','in','are','can','and']);
 let previousHits=[];
 function paint(lateSeats=false){
  const terms=normal(field.value).split(' ').filter(w=>w&&!ignore.has(w)).map(w=>w.length>4&&w.endsWith('s')?w.slice(0,-1):w);
  const found=topics.filter(([t,title,path,img,words])=>(cat==='All'||cat===t)&&terms.every(w=>normal(title+' '+words+' '+t).includes(w)));
  const quick=cat==='All'&&!terms.length,shown=quick?[found[0],topics.find(d=>d[1]==='Ask Anansi'),...found.slice(1,9)]:found;
  // Loading the MP index must not detach a result someone is already tapping.
  if(lateSeats===true&&shown.length===previousHits.length&&shown.every((item,i)=>item===previousHits[i]))return;
  previousHits=shown;
  status.textContent=quick?'Start here':found.length?found.length+' match'+(found.length===1?'':'es'):'No match. Try a shorter name or another topic.';
  results.replaceChildren(...shown.map(([t,title,path,img,words,detail,tile])=>{
   const a=node('a');a.href='/'+path;
   const picture=node('span','iw-pic');
   if((path.startsWith('comedy.html#')||path.startsWith('culture.html#icon-')) && Number.isInteger(tile)){
    picture.style.width='65px';
    picture.style.backgroundImage='url(/'+img+')';
    picture.style.backgroundSize=tile<9?'300% 300%':'300% auto';
    picture.style.backgroundPosition=(tile%3*50)+'% '+(tile<9?Math.floor(tile/3)*50:50)+'%';
   } else {
    const pic=new Image();pic.loading='lazy';pic.alt='';pic.src=img.startsWith('alive/assets/')?'/'+img:urlPic(img);picture.append(pic);
   }
   const copy=node('span');copy.append(node('small','',detail||t),node('b','',title));
   a.append(picture,copy);a.addEventListener('click',event=>{
     dialog.close();
     if(path.endsWith('#ask-anansi')&&!event.ctrlKey&&!event.metaKey&&document.querySelector('[data-ask-anansi]')){
       event.preventDefault();document.dispatchEvent(new Event('ask-anansi'));
     }
   });return a
  }));
  results.scrollTop=0;
  for(const b of tabs.children)b.setAttribute('aria-pressed',b.textContent===cat);
 }
 function addSeats(){
  const seats=window.JAMAICA_REPRESENTATIVES?.bySeat;
  if(!seats||mpReady)return;mpReady=true;
  for(const [seat,p] of Object.entries(seats))topics.push(['People',p.name,'politics.html?seat='+encodeURIComponent(seat)+'#map-district',p.portrait?.src||'populated','MP '+seat+' '+p.party,seat+' · '+p.party]);
  if(dialog.open)paint(true)
 }
 for(const name of ['All','Explore','Daily','People','Culture','Book','Play']){
  const b=node('button','',name);b.onclick=()=>{cat=name;field.value='';paint()};tabs.append(b)
 }
 function open(){
  if(!dialog.open){field.value='';cat='All';paint();dialog.showModal();field.focus()}
  if(window.JAMAICA_REPRESENTATIVES)addSeats();
  else if(!requested){
   requested=true;const s=node('script');s.src='/assets/js/atlas-jamaica-representatives.js';s.onload=addSeats;s.onerror=()=>{requested=false};document.head.append(s)
  }
 }
 trigger.onclick=open;field.oninput=paint;q('.iw-head button',dialog).onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog&&!(dialog.getBoundingClientRect().top<=e.clientY&&e.clientY<=dialog.getBoundingClientRect().bottom))dialog.close()});
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  if(e.key==='/'&&!q('dialog[open]')&&!e.target.closest('input,select,textarea,[contenteditable]')){e.preventDefault();open()}
  if(e.target===field&&e.key==='Enter'&&results.firstChild){e.preventDefault();results.firstChild.click()}
 });
 // Section jumps use the page's existing destinations.
 const up=node('button','iw-up','Top');up.hidden=true;up.type='button';up.setAttribute('aria-label','Back to the top');
 document.body.append(up);
 if(!q('#logo')&&!q('#start-screen')){
  const doc=document.documentElement;
  // Keep the floating shortcut off the last month and the rightmost story controls.
  const panels=Array.from(document.querySelectorAll('[data-keep-clear]'));
  function progress(){
   const overlaps=innerWidth<=800&&panels.some(panel=>{
    const box=panel.getBoundingClientRect();
    return box.top<innerHeight && box.bottom>innerHeight-62;
   });
   up.hidden=scrollY<innerHeight*.95||(overlaps&&document.activeElement!==up);
   up.style.setProperty('--done',Math.min(100,100*scrollY/Math.max(doc.scrollHeight-innerHeight,1))+'%');
  }
  if(panels.length)addEventListener('resize',progress);
  addEventListener('scroll',progress,{passive:true});progress();
  up.onclick=()=>{q('a',mast).focus({preventScroll:true});scrollTo({top:0,behavior:window.islandMotion?.current()?'smooth':'instant'})}
 }
 const menu=q('.fg-index');
 if(menu){
  const art=['jamaican-sound','wetland','stall','scene-baton-dash'];
  all('a',menu).forEach((a,i)=>{
   const img=node('img','iw-cover');img.src=urlPic(art[i]);img.alt='';a.prepend(img);
   a.append(node('i','iw-num','0'+(i+1)))
  });menu.classList.add('iw-fold')
 }
 const artMenus=[
  ['.costs-links',['market-basket','fuel-pump','bread','stall','grocers']],
  ['.food-nav',['market-basket','mango','jamaica-plate','grocers','events']]
 ];
 for(const [selector,icons] of artMenus){
  const row=q(selector);if(!row)continue;
  row.classList.add('iw-artlinks');
  all('a',row).forEach((link,i)=>{
   if(!icons[i])return;const pic=new Image();pic.alt='';pic.src=urlPic(icons[i]);link.prepend(pic)
  })
 }
 const links={
  'market.html':['#season','scene-market-rush','Play Market Rush','Weigh fruit for six shoppers.','market-rush'],
  'culture.html':['#traditions','scene-baton-dash','Play Baton Dash','Time the handoff. Bring home gold.','baton-dash'],
  'public-space.html':['main','scene-fishing','Play Catch a Living','What happens if a family loses beach access?','catch']
 };
 const ticket=links[location.pathname.split('/').pop()];
 if(ticket){
  const [selector,art,title,copy,path]=ticket,anchor=q(selector);
  const a=node('a','iw-ticket'),image=new Image();image.src=urlPic(art);image.alt='';image.loading='lazy';
  const label=node('span');label.append(node('small','','Island Arcade · Game'),node('b','',title),node('span','',copy));
  a.append(image,label);a.href='/alive/'+path+'.html';if(selector==='main')anchor?.append(a);else anchor?.after(a);
 }
 const pane=q('#day-planner');
 if(pane){
  const active=()=>q('.week-bar button[aria-pressed=true]').dataset.spread;
  function draw(){
   const id=active();pane.dataset.view=id;
   if(id==='civic'){
    const link=q('a',pane);link.querySelector('img')?.remove();
    const stack=node('div','iw-bench');
    for(const [filename,name,year] of [['new/andrew-holness-2026','Andrew Holness',2026],['mark-golding','Mark Golding',2013]]){
     const f=node('figure'),pic=new Image();pic.alt=name+', archive photo from '+year;pic.src='/assets/portraits/'+filename+'.jpg';
     f.append(pic,node('figcaption','',name+' · '+year));stack.append(f)
    }link.prepend(stack);
    const credit=node('a','iw-proof','Archive photo credits');credit.href='politics.html#portrait-book';q('div:last-child',pane).append(credit)
   }
  }
  all('.week-bar button').forEach(b=>b.addEventListener('click',()=>{if(pane.dataset.view!==active())draw()}));draw()
 }
 const reduce=()=>!window.islandMotion?.current();
 function motion(){
  document.documentElement.classList.toggle('iw-still',reduce());
 }
 motion();
 const motionButton=q('.loop-control,#animation,.motion');
 if(motionButton)new MutationObserver(motion).observe(motionButton,{attributes:true,attributeFilter:['aria-pressed']});
 if('IntersectionObserver'in window){
  const watch=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){
   watch.unobserve(entry.target);
   if(!reduce()&&entry.target.animate)entry.target.animate([{opacity:.65,transform:'translateY(13px)'},{opacity:1,transform:'none'}],{duration:470,easing:'cubic-bezier(.2,.7,.23,1)'})
  }},{rootMargin:'0px 0px -4% 0px'});
  all('.iw-fold,.hub-water,.hub-beach,.front-pulse,.politics-feature,.why-here,.hub-price,.bench,.register-top,.seat-route,.water-cover,#rio-cobre,#traditions,#season,#agriculture,.album-spread,#food-ranking,#fuel,#market,#prices').forEach(el=>watch.observe(el))
 }
})();
