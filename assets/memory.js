(()=>{
const dates=[
 ['07 Sep 1919','Kingston','Miss Lou was born here. Hear Louise Bennett-Coverley turn a pause into part of a story.','archive','Watch Miss Lou','folklore.html#miss-lou','the-hon-louise-bennett-coverley-has-died/'],
 ['10 May 1845','Old Harbour Bay','The first group of indentured workers from India arrived to work on sugar plantations. What would their journey look like on a map?','boat','Explore our histories','heritage.html#roots','india-hails-jamaica-for-honouring-diaspora-contribution/'],
 ['01 Aug 1838','Emancipation','People gathered in churches and town centres to celebrate full freedom after slavery and apprenticeship. Meet the people who fought for it.','ridge','National Heroes','heritage.html#heroes','information/emancipation-stalwarts/'],
 ['06 Aug 1962','Independence','Jamaica became independent. Think about the everyday objects a new country needs, right down to a passport.','gold','Explore the island','alive/','information/independence/']
 ,
['17 Dec 2025','Kingston remembers Jimmy Cliff','Inside the National Indoor Sports Centre, Jamaica celebrated the life of James Chambers, the voice the world knew as Jimmy Cliff.','bass','Explore music','culture.html#decade','pod/pm-attends-the-service-of-celebration-for-the-life-of-the-late-hon-james-jimmy-cliff-chambers/'],
['17 Aug 1887','A printer from St Ann’s Bay','Marcus Garvey was born in St Ann’s Bay. Before founding the UNIA, he worked as a printer in Kingston and published The Watchman.','vote','Meet the heroes','roots.html#heroes','information/heroes/marcus-mosiah-garvey/']
];
const el=id=>document.getElementById(id),fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Jamaica',day:'2-digit',month:'short',year:'numeric'});
let key='',i=0;
function show(){
 const [date,title,story,art,label,path,source]=dates[i];
 el('when-label').textContent=(date.slice(0,6)===key.slice(0,6)?'On this day':'Archive pick')+' · '+date;
 el('remember').textContent=title;el('memory').textContent=story;
 el('museum').textContent=label;el('museum').href=path;el('citation').href='https://jis.gov.jm/'+source;
 el('keepsake').src='/assets/finds/'+art+'.svg'
}
function refresh(){
 const now=new Date(),stamp=fmt.format(now).replace('Sept','Sep');
 if(key===stamp)return;key=stamp;el('ja-date').textContent=key+' · Jamaica';
 const day=new Date(now.getTime()-18000000).toISOString().slice(5,10).replace('-','');
 i=dates.findIndex(v=>v[0].slice(0,6)===key.slice(0,6));
 if(i<0)i=Math.floor((now.getTime()-18000000)/86400000)%dates.length;
 el('editions').replaceChildren(...[2004,2008].map(y=>{const a=document.createElement('a');a.href='https://old.jamaica-gleaner.com/gleaner/'+y+day+'/';a.textContent=String(y);return a}));
 show()
}
el('another').onclick=()=>{i=(i+1)%dates.length;show()};
refresh();setInterval(refresh,30000);addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',refresh)
})();
