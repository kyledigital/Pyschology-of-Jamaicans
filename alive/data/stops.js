// Additions to the 16 December field guide. Parish references only.
// NEPA Beach Guide names are historical inventory entries. No assumptions about access.
(()=>{
 const {items,parishes,themes,links,grid,totals}=window.PARISH_BOOK;
 const checked='17 Dec 2026';
 const entry=id=>items.find(d=>d.id===id);
 const add=(id,name,area,c,kind,s,note='',access='')=>items.push({id,name,p:[area],c,kind,s,note,access,checked,story:''});
 const shore=[
  ["Coral Gardens","St. James"],
  ["Flamingo Beach","Trelawny"],
  ["Frenchman Beach","St. Elizabeth"],
  ["Galleon Beach","St. Elizabeth"],
  ["Half Moon Bay Beach","Trelawny"],
  ["Jacob Taylor Beach","Trelawny"],
  ["Marine Terminal Beach","St. Catherine"],
  ["Murdock Beach","St. Mary"],
  ["Orchard Beach","Hanover"],
  ["Priory","St. Ann"],
  ["Rio Nuevo","St. Mary"],
  ["Rocky Point","St. Thomas"],
  ["Roxborough","St. Ann"],
  ["Sailor Hole","St. Ann"],
  ["Salem Beach","St. Ann"],
  ["Spring Gardens","Portland"],
  ["Success Beach","St. James"],
  ["Sunset Beach","St. James"],
  ["Swallow Hole","St. Ann"],
  ["Turtle Beach","St. Ann"]
 ];
 for(const [name,p] of shore) add('shore-'+name.toLowerCase().replaceAll(' ','-'),name,p,['coast'],'Coastal record · NEPA beach guide',['shore']);
 const jis='https://jis.gov.jm/',jnht='https://www.jnht.com/';
 Object.assign(links,{
  stadium:['JIS · Stadium history · 23 Aug 2022',jis+'features/us76m-redevelopment-for-the-national-stadium/'],
  bolt:['World Athletics · Statue unveiling · 4 Dec 2017','https://www.worldathletics.org/news/news/usain-bolt-statue-kingston'],
  entrance:['JIS · Statue Road at Independence Park',jis+'unveiling-bolt-statue-track-december-3/'],
  statue:['JIS · Laura Facey · 7 Aug 2019',jis+'features/heart-of-a-man-on-show-at-national-gallery/'],
  opening:['Government of Jamaica · Emancipation Park','https://jamaica55.gov.jm/profiles-kingston-st-andrew/kingston-st-andrew-economy/'],
  heroesPark:['JNHT · National Heroes Park',jnht+'site_national_heroes_park.php'],
  independence:['JNHT · Independence Park in St. Elizabeth',jnht+'site_independence_park.php'],
  maypen:['JNHT · May Pen Clock Tower',jnht+'site_may_pen_clock_tower.php'],
  blenheim:['JNHT · Blenheim',jnht+'site_blenheim.php'],
  sav:['JNHT · Cast Iron Fountain',jnht+'site_cast_iron_fountain.php'],
  manley:['JNHT · Roxborough',jnht+'tours_roxborough.php'],
  sharpe:['JNHT · Sam Sharpe Square',jnht+'site_sam_sharpe_square.php'],
  bogle:['JNHT · Morant Bay Courthouse',jnht+'site_morant_bay_court_house.php'],
  falmouth:['JNHT · Historic District of Falmouth',jnht+'download/introduction.pdf#page=2'],
  stann:['JIS · St. Ann heritage sites',jis+'information/jamaica-heritage-sites/st-ann-heritage-sites/'],
  stmary:['JIS · St. Mary heritage sites',jis+'information/jamaica-heritage-sites/st-mary-heritage-sites/'],
  redevelopment:['JIS · Stadium plans · 8 Dec 2026',jis+'national-stadium-redevelopment-to-boost-jamaicas-global-sporting-appeal/'],
  harbour:['JIS · Harbour Walk agreement · 24 Jul 2026',jis+'agreement-signed-to-advance-kingston-harbour-walk-project/']
 });
 Object.assign(links,{
  tef:['Tourism Enhancement Fund · Annual report 2017–18','https://tef.gov.jm/wp-content/uploads/2024/11/Annual-Report-2017-2018.pdf#page=26'],
  longbay:['NEPA archive · Negril assessment · 2019','https://websitearchive2020.nepa.gov.jm/new/services_products/applications/eias/docs/Hanover/Sandals-Negril/FINAL_EIA_Sandals_Negril_17Oct2019.pdf#page=22'],
  sand:['Jamaica Tourist Board · Beach guide','https://www.visitjamaica.com/experiences/natural-wonders/beaches/'],
  lime:['Jamaica Tourist Board · Lime Cay','https://www.visitjamaica.com/listing/lime-cay/453/'],
  silver:['Jamaica Tourist Board · Silver Sands, Duncans','https://www.visitjamaica.com/listing/windjammer-villa/267/'],
  surf:['Jamaica Tourist Board · Surfing','https://www.visitjamaica.com/experiences/things-to-do/outdoor-activities/surfing/'],
  hillside:['JIS · Hillside · 24 Jun 2023',jis+'hillside-in-st-thomas-to-receive-attention-from-tourism-ministry/']
 });
 add('reggae-falls','Reggae Falls','St. Thomas',['river'],'Waterfall · Hillside',['hillside']);
 add('lime-cay','Lime Cay','Kingston',['coast'],'Offshore beach · Port Royal',['lime','sand'],'Beyond Port Royal, a beach with no town. Visit Jamaica describes how rising water can cover the cay.','Conditions and transport are unverified. Check marine guidance locally.');
 add('mahogany-beach','Mahogany Beach','St. Ann',['coast'],'Ocho Rios · Beach',['sand'],'The Jamaica Tourist Board lists Mahogany Beach among the beaches in Ocho Rios.');
 add('silver-sands','Silver Sands Beach','Trelawny',['coast'],'Duncans · Beach',['silver'],'Look along the north coast at Duncans.','Visit Jamaica describes a private beach for guests. No general public entrance verified.');
 add('independence-park','Independence Park · National Stadium & Usain Bolt statue','St. Andrew',['history'],'Sports landmark · Statue Road',['bolt','stadium','entrance','redevelopment'],'Jamaica’s National Stadium dates to 1962. In 2017, Basil Watson caught Bolt’s victory pose in eight feet of bronze. Look for the angle of his arms.','Access to the stadium and sculptures may differ. Confirm with the venue.');
 add('emancipation-park','Emancipation Park · Redemption Song','St. Andrew',['history','gardens'],'Public art · New Kingston',['opening','statue'],'The park opened on 31 July 2002. At its entrance, two bronze figures look up. Laura Facey named the sculpture Redemption Song.');
 add('independence-south','Independence Park · St. Elizabeth','St. Elizabeth',['gardens'],'Cultural landscape',['independence'],'Same name, different park. Jamaica’s heritage trust records horticultural shows and stage performances here.');
 function insight(id,ref,text){
  const d=entry(id);
  d.note=[text,d.note].filter(Boolean).join(' ');
  if(!d.s.includes(ref))d.s.push(ref);
  d.checked=checked;
 }
 insight('heroes','heroesPark','Before the memorials, horses raced here. The Kingston Race Course lost its races in 1953 and took the name National Heroes Park in 1973.');
 entry('heroes').c.push('history');
 insight('may-pen-clock-tower','maypen','Look beyond the clock. Its west face carries a message dated November 1918. The date on the stone does not tell us when the tower went up.');
 insight('blenheim-bustamantes-birthplace','blenheim','Alexander Bustamante was born here. He became the first Jamaican to receive the honour of National Hero in his lifetime.');
 insight('cast-iron-fountain','sav','The fountain was a gift to Savanna-la-Mar in 1887. The heritage trust describes a pelican above each of its eight arches and a reminder to keep the pavement dry.');
 insight('roxborough-norman-manleys-birthplace','manley','Norman Manley was born here on 4 July 1893. The property had once been part of an estate called Roxbro Castle.');
 insight('sam-sharpe-monument','sharpe','In 1832, Sam Sharpe was executed in Montego Bay’s market place for his role in the uprising of 1831–32. The square now bears his name.');
 insight('statue-of-the-rt-excellent-paul-bogle-morant-bay','bogle','Edna Manley’s sculpture survived the 2007 courthouse fire. The courthouse was a centre of the Morant Bay Rebellion in 1865. The statue’s present display location needs confirmation.');
 insight('falmouth-historic-district','falmouth','Falmouth dates to the 1700s. Compare rooflines and doorways along one street. Different generations helped shape this port town.');
 insight('seville-great-house-st-anns-bay','stann','A plantation house tells only part of the story. The heritage collection also traces the lives of Taíno, African and European people here.');
 insight('castleton','stmary','Castleton opened in 1862, when the island was looking for a new garden site after Bath.');
 insight('boston-bay-beach','surf','Boston Bay has a surf history as well as a food story. Look for both in Portland.');
 entry('boston-bay-beach').s.push('sand');
 insight('long-bay-beach-park','longbay','Looking for Seven Mile Beach? The Negril assessment uses that name for Long Bay. This record is for the beach park, just one part of the shoreline.');
 entry('long-bay-beach-park').aka='Seven Mile Beach 7 Mile Beach Negril';
 for(const id of ['billys-bay-beach','calabash-bay-beach','fort-charles-beach','great-bay-beach','shore-frenchman-beach']){
  entry(id).aka='Treasure Beach';
  insight(id,'tef','Treasure Beach is a group of bays. The Tourism Enhancement Fund includes this stretch among five in its 2017–18 report.');
 }
 insight('portmore','sc','Residents knew this ground as the Dust Bowl. On 11 December 2026, JIS reported that parts of the new park were available while work continued.');
 entry('portmore').access='JIS announced limited evening access through 2 January 2027. Confirm today’s hours with UDC before travelling.';
 const stops=[
  ['emancipation-park','Redemption Song','town-park'],
  ['independence-park','Statue Road','town'],
  ['heroes','National Heroes Park','town-library'],
  ['statue-of-the-rt-excellent-paul-bogle-morant-bay','Paul Bogle monument','town-library'],
  ['nonsuch','Nonsuch Caves','bay-cave'],
  ['castleton','Castleton Gardens','town-park'],
  ['seville-great-house-st-anns-bay','Seville','town-library'],
  ['falmouth-historic-district','Falmouth','town-post'],
  ['sam-sharpe-monument','Sam Sharpe Square','town'],
  ['blenheim-bustamantes-birthplace','Blenheim','blue-hills'],
  ['cast-iron-fountain','Savanna-la-Mar','town-market'],
  ['black-river','Black River','wetland'],
  ['roxborough-norman-manleys-birthplace','Roxborough','blue-hills'],
  ['may-pen-clock-tower','May Pen','town-post'],
  ['portmore','Portmore Resilience Park','town-park']
 ];
 stops.forEach(([id,title,icon],index)=>Object.assign(entry(id),{pick:{title,icon,index}}));
 const existing=items.filter(d=>!d.proposal);
 const count=p=>Object.keys(themes).map(k=>existing.filter(d=>d.c.includes(k)&&(!p||d.p.includes(p))).length);
 for(const p of Object.keys(parishes))grid[p]=count(p);
 totals.splice(0,totals.length,...count(''));
 window.PARISH_BOOK.edition=checked;
 window.PARISH_BOOK.slices={
 nature:['Nature stops','Protected places, gardens, parks, rivers and falls. Counts show records by parish, not tree cover or sightings.','forest'],
   stops:['Worth a stop','Our editorial route through all 14 parishes. Check access before a visit.','town-library'],
   beaches:['Beach guide','NEPA’s archived beach list and five more records. Names can overlap. A listing alone does not guarantee entry.','beach']
 };
 window.PARISH_BOOK.matches=(d,key)=>key==='nature'?d.c.some(c=>['protected','river','gardens'].includes(c)):key==='all'||(key==='stops'?!!d.pick:key==='beaches'?d.s.includes('shore')||['bob-marley','laughing-waters','lime-cay','mahogany-beach','silver-sands'].includes(d.id):d.c.includes(key));
})();

;(()=>{
const b=window.PARISH_BOOK, original=b.matches;
const bay=b.items.find(d=>d.id==='ocho-rios-bay-beach');
bay.name='Ocho Rios Bay Beach (Turtle Beach)';bay.s.push('udcAlias');b.links.udcAlias=['UDC · Both names','https://udcja.com/attractions/'];
b.matches=(d,k)=>original(d,k)&&!(k==='beaches'&&['shore-turtle-beach','guts-river'].includes(d.id));
b.slices.beaches[1]='Coastal records by parish. Check current entry, facilities and fees before you travel. Parish badges are not entrances.';
})();
;(()=>{
const b=window.PARISH_BOOK;
b.links.moaGuide=['Ministry · Gardens and avenues','https://www.moa.gov.jm/content/public-gardens-avenues'];
for(let id of ['bath','castleton','cinchona','fern','holland'])b.items.find(d=>d.id===id).s.push('moaGuide');
for(const [id,title,path] of [['clydesdale','Clydesdale National Forest Park','clydesdale_national_forest_park'],['long-mountain','Long Mountain','long_mountain'],['seville-great-house-st-anns-bay','Seville Heritage Park & Great House','seville_heritage_park']]){
 const ref='jnht-'+id;b.links[ref]=['JNHT · '+title,'https://www.jnht.gov.jm/site_'+path+'.php'];
 const item=b.items.find(d=>d.id===id);
 if(item){item.name=title;item.c.push('gardens');item.s.push(ref)}
 else b.items.push({id,name:title,p:['St. Andrew'],kind:'JNHT · Parks and landscapes',s:[ref],c:['gardens'],checked:'17 Dec 2026',note:id==='long-mountain'?'Look at the ridge as a habitat for species found only in Jamaica.':'A forest park in the Blue Mountains.',access:'Current access and facilities not confirmed.'});
}
const count=p=>Object.keys(b.themes).map(k=>b.items.filter(d=>!d.proposal&&d.c.includes(k)&&(!p||d.p.includes(p))).length);
for(const p in b.parishes)b.grid[p]=count(p);b.totals.splice(0,b.totals.length,...count(''));
})();
;(()=>{const b=window.PARISH_BOOK,m=b.matches;b.slices.lesser=['Lesser-known places','Editorial picks for a closer look at public landscapes. Confirm opening and access before travelling.','town-park'];b.matches=(d,k)=>k==='lesser'?['claude-stuart-park','cecil','grant','bath','castleton','neville','holland','fern'].includes(d.id):m(d,k)})();