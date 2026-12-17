// Each stop's instructions and tasks are original fiction. The end note and official links set the historical boundary.
export const chapters={
 bogle:{
  name:'The road to Morant Bay',place:'St. Thomas',date:'11 October 1865',role:'March steward',set:'town',
  opening:'Lead two neighbours to the courthouse on Paul Bogle’s march.',
  stops:[
   ['Gather at Stony Gut','Listen','Follow the gold marker. Your neighbours will join you.','Two voices, one march','One neighbour cannot earn enough to eat. Another says the court treats poor people unfairly. Pick both concerns for the march.','pick',['Poverty','Injustice','A new wharf'],'You have both concerns. Lead the group along the road.'],
   ['Keep the group together','Regroup','The three dots show your group. Walk together or wait for both at the bend.','At the bend','One marcher has sore feet. What can you change so everyone gets there together?','choice',['Take a slower pace','Press on alone'],'You adjust your stride to the slower walker. Watch how the group arrives together.'],
   ['Reach the courthouse','Speak up','Bring both neighbours to the square.','Speak for the group','Build a short appeal from what you heard. These are your words in the game.','order',['Hear us','on poverty','and injustice'],'Two people who could not vote have made their concerns heard in your version of the march.']
  ],
  after:'Before the march, the Governor refused Bogle an audience in Spanish Town. On 11 October, Bogle led a protest from Stony Gut to Morant Bay. Violence followed. Colonial authorities put down the rebellion and executed Bogle on 24 October 1865.',
  pride:'Courage can mean making room for someone else to speak.',
  extra:['JIS · Two journeys','https://jis.gov.jm/features/memorial-service-for-paul-bogle-and-the-1865-rebellion/']
 },
 bustamante:{
  name:'Voices on the wharf',place:'Kingston',date:'1938',role:'Dockworkers’ delegate',set:'wharf',
  opening:'Check the pay tally and write a letter for two workers on the wharf.',
  stops:[
   ['Visit the cargo shed','Check pay','Find the first worker and look at the tally.','A shift short','A worker carried six loads. Only four tally marks appear in the book. Add the missing marks.','tally',[4,6],'Two loads were left off. Remember the first demand, accurate pay.'],
   ['Talk at the jetty','Hear a worker','A second worker has a different concern.','A long day','“By the end of the shift we barely get time to sit down.” Which request would carry that concern into the letter?','choice',['Rest breaks','More cargo'],'Now you have two demands. Take both to the letter desk.'],
   ['Send the letter','Draft letter','Make sure the letter speaks for both workers.','Dear Editor,','Choose the two requests the workers raised. Read the edited letter before sending it in the story.','letter',['Record every load for pay','Allow rest breaks','Add another shift','Give us a bigger ship'],'The crew signs your fictional letter. No real letter was sent.']
  ],
  after:'Bustamante used letters to newspapers to call attention to poverty. He worked with people on the waterfront and on sugar estates. In 1938 he helped establish the Bustamante Industrial Trade Union. In 1962 he became Jamaica’s first Prime Minister.',
  pride:'A worker who checks a tally can change what a whole crew asks for.',
  extra:['JIS · Labour history','https://jis.gov.jm/government/past-prime-ministers/the-right-excellent-sir-william-alexander-bustamante-g-b-e-ll-d-hon/']
 },
 nanny:{
  name:'Echo in the hills',place:'Blue Mountains',date:'Early 1700s',role:'Young storyteller',set:'ridge',
  opening:'Learn a rhythm, keep it in memory and share it. The beats are original game sounds, never a sacred or historical signal.',
  stops:[
   ['Meet the storyteller','Learn a rhythm','Follow the ridge to a clearing.','A short phrase','Watch the pads or read the pattern. Tap it back. The notes are invented for this game.','echo',[0,1,2],'The first phrase is yours. Carry it to the next clearing.'],
   ['Cross the ridge','Add a phrase','Meet the next storyteller.','Listen twice','Try the longer pattern. A second person has added a beat.','echo',[0,1,2,1,0],'You kept the first phrase and its reply.'],
   ['Pass it on','Play together','Bring the whole rhythm to the gathering.','Your turn to teach','Play the full call and response. You can listen as often as you like.','echo',[0,1,2,1,0,2,1],'The whole gathering can repeat the pattern now.']
  ],
  after:'Nanny led the Windward Maroons in resistance to the British. Alongside military leadership, she helped sustain customs, songs and stories that held a community together.',
  pride:'Who taught you a song or story you can share with somebody younger?'
 },
 sharpe:{
  name:'After the meeting',place:'St. James',date:'December 1831',role:'Messenger',set:'estate',
  opening:'Carry the plan for a strike between gatherings. The choices belong to a fictional member of an enslaved community.',
  stops:[
   ['Find the meeting','Listen','Begin at the meeting house.','The plan','Sharpe proposed that people refuse to work at Christmas to press for freedom. Put the timing first, then the action and the purpose.','order',['At Christmas','withhold labour','for freedom'],'You know when, what and why. Keep the message intact.'],
   ['Bring the message','Check the wording','Listen for a change in the plan.','A rumour travels','A neighbour thinks the plan is merely to ask for a holiday. Which part of the message is missing?','choice',['The demand for freedom','The size of the gathering'],'The neighbour can now explain the purpose of the strike.'],
   ['Reach the gathering','Pass it on','Bring the plan to the last gathering.','Can they carry it on?','Select the two parts of the original plan you want your listeners to remember.','pick',['Refuse work at Christmas','Press for freedom','Ask only for a day off','Wait until spring'],'Your listeners can now carry the message to another community.']
  ],
  after:'Samuel Sharpe, an enslaved Baptist leader, shared a plan after religious meetings. Supporters passed it across parishes. The strike became the Christmas Rebellion. Sharpe was executed in 1832. The uprising helped bring about emancipation.',
  pride:'Remember the people who took real risks to insist on freedom.'
 },
 gordon:{
  name:'A fair share',place:'St. Thomas',date:'1860s',role:'Market organiser',set:'market',
  opening:'Pool produce with two farmers, test offers and divide the proceeds. All prices are fictional counters.',
  stops:[
   ['Weigh the baskets','Count baskets','Meet the farmers at the roadside stall.','One load together','One farmer brings two baskets. The other brings four. Put the total on the cart.','tally',[2,6],'Six baskets. You have enough for the shared trip.'],
   ['Compare two offers','Compare','Look for a fair return after transport.','What comes home?','One buyer offers 15 counters but the cart costs 3. The other offers 11 and collects for free. Which leaves more?','choice',['15 less 3','11 with collection'],'Twelve counters come home. Each basket earned two.'],
   ['Share the return','Divide','Split the twelve counters by baskets supplied.','Two baskets and four','The first farmer brought two of six baskets. Give that farmer a fair share. The second farmer gets the rest.','divide',[12,4],'Four counters for two baskets. Eight for four. Each basket earned the same.']
  ],
  after:'George William Gordon sold small plots at low prices and organised a way for farmers to get fair prices. He also spoke up for people excluded from voting. He was executed after the Morant Bay uprising in 1865.',
  pride:'What would change if small farmers could negotiate together?'
 },
 garvey:{
  name:'Ink and pride',place:'Kingston',date:'1914',role:'Print apprentice',set:'print',
  opening:'Set a headline, proof a page and run the press. The handbill is an imagined tribute to Garvey’s organising.',
  stops:[
   ['Go to the type case','Set type','Find the type at the shop.','Set the word PRIDE','A press reverses the type. Place the last letter first to make the proof read PRIDE.','type',['E','D','I','R','P'],'Read the proof from left to right. PRIDE.'],
   ['Check the proof','Proofread','Find the proofreader.','One wrong letter','The printer needs the word UNITY. Pick the line that will leave the shop without a typo.','choice',['UNITY','UNlTY · lowercase L','UINTY'],'The handbill reads PRIDE and UNITY.'],
   ['Run the press','Print','Take the corrected type to the press.','Make the first print','Ink the type, lay the paper, then press. The page will take an impression.','order',['Ink type','Lay paper','Press'],'A handbill can carry a message beyond the room where it began.']
  ],
  after:'Marcus Garvey worked as a printer in Kingston. In 1914 he founded the Universal Negro Improvement Association in Jamaica. His message of Black pride and unity travelled far beyond Jamaica. He became the first National Hero in 1969.',
  pride:'What message would you put in print for the next generation?'
 },
 manley:{
  name:'The people decide',place:'Jamaica',date:'1961–62',role:'Counting clerk',set:'civic',
  opening:'Count a practice ballot on membership in the West Indies Federation. Keep your own view separate from the result.',
  stops:[
   ['Open the count','Sort slips','Find the first table. These are fictional ballots.','Sort the practice ballots','Send each slip to the matching pile. The small sample is fictional.','sort',['Leave','Remain','Leave','Remain','Leave'],'The slips are sorted. Check the totals before reporting.'],
   ['Check the return','Count','Read the piles at the second table.','Audit the count','The practice slips were Leave, Remain, Leave, Remain, Leave. Count the Leave slips.','tally',[0,3],'The fictional result is three Leave, two Remain.'],
   ['Report to the hall','Report','Deliver the count, regardless of your own preference.','The record matters','A colleague wanted to stay in the Federation. How do you report the five practice votes?','choice',['3 Leave · 2 Remain','2 Leave · 3 Remain'],'You kept a preference out of the count.']
  ],
  after:'Norman Manley supported Federation. In 1961, voters chose to leave in a national referendum. Manley respected the decision and chaired the committee that developed the Constitution for independent Jamaica.',
  pride:'Respecting a decision matters most when it goes against your wishes.',
  extra:['JIS · The Constitution','https://jis.gov.jm/media/The-Jamaican-Constitution1962-E.pdf']
 }
};
