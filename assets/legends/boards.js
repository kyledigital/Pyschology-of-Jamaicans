// Shared game catalogue. Smaller times and turn counts win.
(function(root){
'use strict';
const games = {
 "bowl-fi-bat":{"name":"Bowl Fi Bat","path":"/alive/bowl-fi-bat.html","art":"/assets/shelf/screen-bowl-fi-bat.jpg"},
 "dandy-shandy":{"name":"Dandy Shandy","path":"/alive/dandy-shandy.html","art":"/assets/shelf/screen-dandy-shandy.jpg"},
 "punchline":{"name":"Guess the Punchline","path":"/comedy.html#punchline","art":"/assets/shelf/screen-punchline.jpg"},
 "island-pickleball":{"name":"Island Pickleball","path":"/alive/pickleball.html","art":"/assets/shelf/screen-island-pickleball.jpg"},
 "pushcart":{"name":"Pushcart Derby","path":"/alive/pushcart.html","art":"/assets/shelf/screen-pushcart.jpg"},
 "yard-quiz-show":{"name":"Yard Quiz Show","path":"/alive/yard-quiz-show.html","art":"/assets/images/yard/dominoes.jpg"},
 "proverb-showdown":{"name":"Proverb Showdown","path":"/alive/proverb-showdown.html","art":"/assets/proverbs/coco.webp"},
 "rolling-calf":{"name":"Rolling Calf","path":"/alive/rolling-calf.html","art":"/assets/night/0-2.jpg"},
 "river-mumma":{"name":"Golden Comb","path":"/alive/river-mumma.html","art":"/assets/night/1-2.jpg"},
 "jelly-king":{"name":"Jelly King","path":"/alive/jelly-king.html","art":"/assets/jelly3d/stand.jpg"},
 "coaster":{"name":"One and Ready! V2","path":"/alive/coaster.html","art":"/assets/coaster/cover.jpg"},
 "taxi":{"name":"One and Ready!","path":"/alive/taxi.html","art":"/assets/shelf/screen-26.jpg"},
 "signal-the-plane":{"name":"Signal the Plane","path":"/alive/signal-the-plane.html","art":"/assets/tarmac/tile.jpg"},
 "last-bus":{"name":"Last Bus","path":"/alive/last-bus.html","art":"/assets/shelf/last-bus.svg"},
 "yeng-yeng":{"name":"Yeng Yeng Express","path":"/alive/yeng-yeng.html","art":"/assets/duo/bike.jpg"},
 "river-boss":{"name":"River Boss","path":"/alive/river-boss.html","art":"/assets/river/cover.jpg"},
 "yardie":{"name":"How Yardie Are You?","path":"/jamaican.html","art":"/assets/shelf/screen-31.jpg"},
 "bobsled":{"name":"Jamaica Bobsled","path":"/alive/bobsled.html","art":"/assets/ice/tile.jpg"},
 "fight-night":{"name":"Kingston Fight Night","path":"/alive/fight-night.html","art":"/assets/duo/ring.jpg"},
 "sheriff":{"name":"Who Shot the Sheriff?","path":"/alive/sheriff.html","art":"/assets/duo/sheriff.jpg"},
 "baton-dash":{"name":"Baton Dash","path":"/alive/baton-dash.html","art":"/assets/shelf/baton-dash.svg"},
 "patty":{"name":"Patty Dash","path":"/patty.html","art":"/assets/shelf/patty.svg"},
 "fishing":{"name":"Catch a Living","path":"/alive/catch.html","art":"/assets/shelf/fishing.svg"},
 "riddim":{"name":"Riddim Recall","path":"/alive/riddim.html","art":"/assets/shelf/riddim.svg"},
 "toll":{"name":"Toll Patrol","path":"/alive/toll.html","art":"/assets/shelf/toll.svg"},
 "marbles":{"name":"Schoolyard Marbles","path":"/yard-time.html?game=marbles","art":"/assets/roots/artwork/ring.webp"},
 "domino":{"name":"Domino Yard","path":"/alive/domino.html","art":"/assets/shelf/domino.svg"},
 "shine":{"name":"Red Light Shine","path":"/alive/shine.html","art":"/assets/shelf/shine.svg"},
 "lunch":{"name":"Lunch Rush","path":"/alive/lunch.html","art":"/assets/shelf/lunch.svg"},
 "driving":{"name":"Road Ready","path":"/alive/driving-school.html","art":"/assets/shelf/driving.svg"},
 "market-rush":{"name":"Market Rush","path":"/alive/market-rush.html","art":"/assets/shelf/market-rush.svg"},
 "potholes":{"name":"Rim Rescue","path":"/alive/potholes.html","art":"/assets/shelf/potholes.svg"},
 "tax":{"name":"One More Copy","path":"/alive/tax.html","art":"/assets/shelf/tax.svg"},
 "bank":{"name":"Next in Line","path":"/alive/bank.html","art":"/assets/shelf/bank.svg"},
 "passport":{"name":"Island Passport","path":"/play.html","art":"/alive/assets/land.webp"}
};
const boards = {};
function add(id,label,unit='pts',mode='',rule=''){
 const game=games[id], key=id+(mode?'.'+mode:'');
 const low=['cs','turns','hands'].includes(unit);
 boards[key]={...game,id,key,label,unit,low,rule:rule||(unit==='cs'?'Fastest finish':low?'Fewest '+unit+' to win':unit==='right'?'Most correct':'Highest score')};
 (game.modes??=[]).push(key);
}
add('bowl-fi-bat','12 balls','runs','','Most runs in 12 balls with three wickets');
add('dandy-shandy','Solo · Dodge','pts','dodge');
add('dandy-shandy','Solo · Survival','pts','survival','Highest score before losing three lives');
add('dandy-shandy','Solo · Throw','pts','throw');
add('dandy-shandy','2 players','pts','duo','Most points in 12 throws');
add('dandy-shandy','3 players','pts','trio','Most points in 18 throws');
add('punchline','5 jokes','right');
add('island-pickleball','Against the computer','shots','','Longest rally in a win');
add('pushcart','Citrus Ridge','cs');
add('coaster','Coaster Run','pts','kingston','Complete the route · Pickups and smooth driving');
add('coaster','Country Dash','cs','hills');
add('coaster','Beach Dash','cs','coast');
for(const mode of ['hills','coast'])Object.assign(boards['coaster.'+mode],{name:'Handcart Derby',art:'/assets/shelf/screen-handcart.jpg'});
for(const count of [10,5,15,50])for(const t of [15,25])add('yard-quiz-show',count+' cards · '+t+' sec','right',count+'x'+t);
add('proverb-showdown','Solo · 5 cards','right');
add('rolling-calf','Night run','m','','Furthest run · sparks break ties');
add('river-mumma','Six rounds','combs','','Most combs found');
add('jelly-king','60 second shift');
for(const [id,name] of Object.entries({kingston:'Kingston',coast:'North Coast',hills:'Manchester',west:'West End',east:'Portland'})){
 for(const shift of ['day','sunset'])add('taxi',name+(shift==='day'?' · Day':' · Rush hour'),'J$',id+'-'+shift,'Highest net fares on a completed shift');
}
add('signal-the-plane','60 second shift');
add('last-bus','Final stop','turns');
add('yeng-yeng','Three deliveries','J$','','Best completed shift');
add('river-boss','Full tour','stars','','Total stars across four stops');
for(const [id,label] of Object.entries({yardie:'Yardie · 10',who:'Guess Who · 6',film:'Film Night · 6',mix:'Yard Mix · 6'}))add('yardie',label,'right',id);
add('bobsled','Solo run','cs');
add('fight-night','Championship','pts','','Most points in a title-winning bout');
['Easy','Arcade','Outlaw'].forEach((label,i)=>add('sheriff',label,'pts',String(i)));
add('baton-dash','Manual stride','cs','manual');
add('baton-dash','Auto stride','cs','auto');
add('patty','Lunch break');
add('fishing','Three days','J$','work','Most money brought home');
add('fishing','Fish released','cm','release','Longest fish released');
add('fishing','Marlin','cm','marlin','Longest marlin tagged');
add('riddim','Ten notes');
for(const [id,label] of Object.entries({north:'North–South',t1:'T1 · May Pen',t2:'T2 · Portmore'}))add('toll',label,'pts',id,'Cash left + time bonus');
add('marbles','Five flicks','out','','Most marbles out');
add('domino','First to two wins','hands');
add('shine','Three stops','J$');
add('lunch','60 second shift');
add('driving','Coast road','pts','','Best road test out of 100');
add('market-rush','75 second sprint');
add('potholes','Full road');
add('tax','Six windows');
add('bank','Three stamps');
add('passport','Trip 1','right','0');
add('passport','Trip 2','right','1');
function format(b,v){
 if(b.unit==='m')return Math.floor(v/1000)+' m · '+v%1000+' ✦';
 if(b.unit==='cs')return (v/100).toFixed(2)+' s';
 const n=v.toLocaleString('en-US');
 return b.unit==='J$'?'J$'+n:n+' '+(v===1?b.unit.replace(/s$/,''):b.unit);
}
function href(b){
 const mode=b.key.split('.')[1];
 if(b.id==='dandy-shandy')return b.path+({survival:'#survival',throw:'#throw',duo:'#friends',trio:'#trio'}[mode]||'');
 if(b.id==='yardie')return b.path+'#'+mode;
 if(b.id==='coaster'&&mode!=='kingston')return b.path+'?race='+mode;
 if(b.id==='toll')return b.path+'?route='+mode;
 return b.path;
}
const blocked=new Set('ASS FUK FCK FUC FUX FKU WTF FFS KYS SEX XXX CUM TIT TTS FAP DIK DIC DCK COK COC CNT KNT VAG PUS PSS PIS SOB BJS BUM BMB BBC BCL BCT BWC RAS RCL RCT PCL BSC FGT FAG NIG NGR KKK KIK WOP JAP GYP'.split(' '));
// Keep natural names such as Cassie and O’Neil. Check individual words,
// short tags and spaced-out spelling separately. No invisible or URL syntax.
function displayName(raw){
 if(typeof raw!=='string'||raw.length>96)return null;
 const name=raw.normalize('NFC').trim().replace(/ +/g,' ');
 if(name.length>32||(name.match(/\p{L}/gu)||[]).length<3||!/^(\p{Script=Latin}+(?:[ ’'-]\p{Script=Latin}+)*)$/u.test(name))return null;
 const plain=name.normalize('NFKD').replace(/\p{Mark}/gu,'').replace(/[’']/g,'').toUpperCase()
  .replace(/Ø/g,'O').replace(/Ł/g,'L').replace(/Ð/g,'D').replace(/Æ/g,'AE');
 const words=plain.split(/[ -]/),joined=words.join('');
 if(joined.length<3||!/^[A-Z]+$/.test(joined))return null;
 const profane=/(?:F+U+C*K+|SH+I+T+|B+I+T+C+H+|C+U+N+T+|ASSHOLE|PUSSY|PORN|COCKSUCK|DICKHEAD|N+I+G+G+(?:A|ER)|FAGGOT|(?:B[OUA]M+B[AO]?|RAA?S+|PUS+Y|BLO+DY?|BA+T+Y)C+L+[AO]+T+H?|BAT+YB[OW]Y|SUCKY[AU]MADA)/;
 if(profane.test(joined)||blocked.has(joined)||words.some(w=>blocked.has(w)||/^(ASS+|DICK|COCK|TITS|WHORE|SLUT|WANKER|SEX+|PISS|FUCKER|FUCK|ADMIN|MODERATOR|OFFICIAL)$/.test(w)))return null;
 if(['LEARNJAMAICA','YARDLEGENDS'].includes(joined))return null;
 return /^[a-z]{3}$/i.test(name)?name.toUpperCase():name;
}
const directory={games,boards,format,href,displayName};
if(typeof module==='object'&&module.exports)module.exports=directory;
else root.LegendsDirectory=directory;
})(globalThis);
