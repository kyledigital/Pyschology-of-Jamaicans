// Snapshot, 12 December 2026. Rows use [label, magnitude, display text].
(() => {
 const flows=[2024,2025].map(year=>window.PEOPLE?.series?.find(x=>x.year===year));
 const verified=flows[0]?.migration===-8800 && flows[1]?.migration===-7000 && flows[0].source===flows[1].source;
 const jis=(date,slug)=>['JIS · '+date,'https://jis.gov.jm/'+slug+'/'];
 const hospital=jis('29 Oct 2026','black-river-hospital-reopens');
 const roads=jis('18 Jun 2026','109-roads-completed-under-spark');
 const economy=['Nationwide / Bluedot · 6 Oct 2026','https://nationwideradiojm.com/nnn-bluedot-poll-44-of-jamaicans-say-govt-doing-doing-poor-job-managing-the-economy/'];
 window.countryRecords={
 sample:'5–28 Sep 2026 · 1,568 registered voters · Jamaica · Reported margin ±2.5 points',
 lenses:{
 cost:{
  title:'Which prices rose faster?',period:'Nov 2025 to Nov 2026',scope:'All Jamaica',
  lead:'Transport prices rose faster than the overall cost of living.',
  unit:'Annual consumer price change',max:15,rows:[['All items',5.2,'+5.2%'],['Food & non-alcoholic drinks',3.3,'+3.3%'],['Transport',14.7,'+14.7%']],
  sources:[['STATIN · November 2026','https://statinja.gov.jm/'],['Observer · 16 Dec 2026','https://www.jamaicaobserver.com/2026/12/16/annual-inflation-falls-3-0-per-cent-november-says-statin/']],
  limit:'The national index tracks a basket of goods and services. Each household buys a different mix.',
  link:['Scrub the food index','life-costs.html'],opinion:'Cost of living'
 },
 work:{
  title:'What changed for workers?',period:'1 July 2026',scope:'Jamaica',
  lead:'The national minimum rose by J$1,000 a week.',
  unit:'Wage floor · 40-hour week',max:17000,rows:[['Previous rate',16000,'J$16,000'],['From 1 July',17000,'J$17,000']],
  sources:[jis('25 Jun 2026','minimum-wage-moves-to-17000-up-from-16000'),['STATIN · July 2026 labour force survey','https://new.statinja.gov.jm/']],
  limit:'The July 2026 unemployment rate was 3.4% of the labour force. A wage floor cannot tell us typical earnings, hours worked or take-home pay.',
  link:['Find training and work','opportunities.html'],opinion:'Employment or jobs'
 },
 welfare:{
  title:'Who did PATH reach?',period:'Financial year 2025/26',scope:'Jamaica',
  lead:'More than 240,000 people received PATH cash grants.',
  unit:'Direct cash grants',callout:'Over J$9.1 billion',caption:'Reported programme spending over the year.',
  sources:[jis('20 May 2026','path-overhauled-to-speed-up-benefit-delivery-to-vulnerable-families')],
  limit:'PATH counts people here. Both totals are lower bounds. We cannot calculate an average grant or infer how many households still need support.',
  gap:'No national survey of PATH recipient satisfaction verified.'
 },
 services:{
  title:'What reopened in Black River?',period:'28 Oct 2026',scope:'Black River Hospital · St. Elizabeth',
  lead:'The hospital reopened with 30 more beds.',
  unit:'Reported bed capacity',max:180,rows:[['Before repairs',150,'150'],['At reopening',180,'180']],
  sources:[hospital],limit:'One hospital only. Capacity cannot tell us how many beds are staffed or available today, or how long patients wait.',
  link:['Explore community services','alive/?view=street'],gap:'No patient survey verified for this reopening. A national healthcare poll cannot stand in for patients here.'
 },
 government:{
  title:'When does the fiscal pause end?',period:'27 Nov 2026',scope:'Jamaica · Parliament',
  lead:'The Senate approved one extra year of flexibility on fiscal targets.',
  unit:'Suspension of fiscal rules',stage:[['Previous deadline','31 Mar 2027'],['Senate-approved deadline','31 Mar 2028']],
  sources:[jis('28 Nov 2026','senate-approves-extension-of-fiscal-rules-suspension-to-2028')],
  limit:'This decision sets a deadline. It gives no total for money spent or projects delivered. The issue survey predates this decision.',
  link:['Read both sides of the debate','politics.html#leadership'],opinion:'Governance or leadership'
 },
 roads:{
  title:'Which roads are finished?',period:'Reported 17 Jun 2026',scope:'Jamaica · SPARK community roads',
  lead:'The ministry reported 109 roads completed among 210 started.',
  unit:'Community roads at that date',max:210,rows:[['Work started',210,'210'],['Of those, completed',109,'109']],
  sources:[roads],limit:'Starts include completed roads. This is a subset of projects under SPARK. It excludes planned roads still waiting to start.',
  link:['Explore local road reports','alive/?view=roads'],gap:'No satisfaction sample verified for these routes. Individual interviews cannot measure the whole programme.'
 },
 migration:{
  title:'Did more people leave than arrive?',period:'2024 and 2025',scope:'Jamaica · Annual estimates',
  lead:'More people left than arrived in both years. The gap narrowed.',
  unit:'Net outflow · people per year',max:8800,rows:verified?flows.map(r=>[r.year,-r.migration,(-r.migration).toLocaleString('en-US')]):null,
  sources:[['PIOJ · 2025 survey, pp. 3 & 7',verified?flows[1].source:null]],
  limit:'Net migration was estimated at −7,000 in 2025. That is immigration minus emigration. These rounded annual flows cannot tell us total departures or the number of Jamaicans living abroad.',
  link:['See births, deaths and population','#people'],opinion:'intent'
 },
 trade:{
  title:'What did Jamaica buy and sell?',period:'Apr–Jun 2026',scope:'Jamaica · Balance of payments',
  lead:'Goods imports were higher than exports. Services went the other way.',
  unit:'US$ millions · same quarter',max:1662.2,rows:[['Goods imports',1662.2,'1,662.2'],['Goods exports',441.2,'441.2'],['Services imports',957.9,'957.9'],['Services exports',1143.5,'1,143.5']],
  sources:[['Bank of Jamaica · Table 1','https://e2gobqetsqs.exactdn.com/wp-content/uploads/2026/11/Balance-of-Payments-Update-June-2026.pdf#page=2'],['BOJ quarterly publications','https://boj.org.jm/boj-publications/quarterly-reports/']],
  limit:'Services use debits for imports and credits for exports. These are dollar values. BOJ balance-of-payments figures and customs merchandise figures have different coverage. This balance alone cannot predict shop prices.',
  gap:'No measured public reaction to these trade figures verified.'
 },
 housing:{
  title:'How do households live?',period:'2023 · Historical survey',scope:'All Jamaica · Households',
  lead:'In 57.5% of households, a member owned the home.',
  unit:'Dwelling tenure · share of households',max:100,rows:[['Member owned',57.5,'57.5%'],['Rent-free',24.6,'24.6%'],['Rented',16,'16.0%'],['Other¹',1.9,'1.9%']],
  sources:[['PIOJ / STATIN · Living Conditions','https://www.datazoa.com/data/table.asp?a=view&th=F879461A3B&dzuuid=1838&uid=dzadmin'],['STATIN housing tables','https://statinja.gov.jm/Demo_SocialStats/Housing.aspx']],
  limit:'¹ Leased, squatted or other arrangements. Dwelling tenure cannot tell us current rents, deposit requirements, child care costs or who can afford to have a child. Test household assumptions below.',
  link:['Try a household budget','#household'],gap:'No survey verified on delaying a family because of housing costs. Birth rates cannot tell us why a family made a decision.'
 }
 },
 stories:[
  {art:'government',title:'Should Jamaica become a republic?',date:'12 Jun 2026',tag:'Proposal',source:jis('12 Jun 2026','justice-minister-urges-mps-to-revisit-bill-to-make-jamaica-a-republic'),
   text:'The Justice Minister asked MPs to revisit the proposal. The survey measured views on a republic itself.',
   wave:['Nationwide / Bluedot · 8 Oct 2026','https://nationwideradiojm.com/nnn-bluedot-poll-more-pnp-supporters-now-oppose-jamaica-becoming-a-republic/'],
   rows:[['Support',35],['Neutral or unsure',38],['Oppose',27]],
   before:'In September 2024, 38% supported a republic and 24% opposed it. By September 2026 support was down 3 points and opposition was up 3. The report does not establish why.',
   limit:'Neutral or unsure is one published group. Mixed feelings were not measured separately. These answers are neither a referendum result nor a rating of the speech.'},
  {art:'cost',title:'How was the economy being managed?',date:'6 Oct 2026',tag:'Management rating',source:economy,wave:economy,
   text:'Voters rated the government’s handling of the economy. Prices and jobs have their own evidence in the lenses above.',
   rows:[['Good',24],['Neutral',30],['Poor',44]],
   before:'No previous like-for-like result verified here. The largest published group rated management poor.',
   limit:'The published categories account for 98%. Two points are unspecified. Neutral does not establish mixed feelings.'},
  {art:'roads',title:'How was crime being handled?',date:'6 Oct 2026',tag:'Management rating',source:economy,wave:economy,
   text:'Respondents rated the government’s handling of crime. This question measures their views, separate from recorded offences.',
   rows:[['Good',30],['Neutral',33],['Poor',36]],
   before:'No previous like-for-like result verified here. This snapshot cannot establish a change.',
   limit:'The published categories account for 99%. One point is unspecified. Neutral does not establish mixed feelings.'},
  {art:'services',title:'Black River Hospital reopens',date:'29 Oct 2026',tag:'Reopened',source:hospital,
   text:'The hospital reopened on 28 October with capacity for 180 beds. A change in capacity tells us little about how patients felt.',
   before:'No before-and-after survey of patients verified. The September national poll came before the reopening.'},
  {art:'roads',title:'A progress report on community roads',date:'18 Jun 2026',tag:'Works underway',source:roads,
   text:'The ministry reported completed work on 109 community roads. That count cannot measure whether residents are satisfied.',
   before:'No survey tied to these road users was verified. Individual comments are kept separate.'}
 ]
 };
})();
