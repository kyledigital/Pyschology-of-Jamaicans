(() => {
 const jis='https://jis.gov.jm/';
 const sources={
  pm:jis+'government/past-prime-ministers/the-right-excellent-sir-william-alexander-bustamante-g-b-e-ll-d-hon/',
  flag:jis+'information/get-the-facts/the-jamaican-flag/',
  hero:jis+'heroes/marcus-mosiah-garvey/',
  ska:jis+'information/jamaicas-heritage-dance-music/jamaicas-heritage-music/',
  lou:jis+'features/hon-louise-bennett-coverley-mother-of-jamaican-culture/',
  games:['The Gleaner · Playground memories','https://old.jamaica-gleaner.com/gleaner/20070206/life/life1.html'],
  skip:['The Gleaner · Childhood games','https://mobile.jamaicagleaner.com/20090103/ent/ent3.php'],
  ring:['Jamrock Museum','https://www.jamrockmuseum.com/heritage/games-of-jamaica-from-street-corners-to-national-pride/'],
  hop:['Playworks · One set of rules','https://www.playworks.org/game-library/hopscotch/'],
  glass:['Hands On Tauranga · Rules (PDF)','https://www.handsontauranga.co.nz/media/1712/marbles-rules-and-gameplay-hands-on-tauranga.pdf#page=2']
 };
 const topics=['History','Music','Language & literature','Old-school games','Everyday life'];
 const newCards=[
 [0,0,'pm','Who was Jamaica’s first Prime Minister?','Sir Alexander Bustamante|Norman Manley|Hugh Shearer|Michael Manley','Bustamante was Prime Minister at Independence in 1962. His cousin Norman Manley also helped Jamaica reach Independence.'],
 [1,1,'ska','Which band helped Don Drummond popularise ska in the early 1960s?','The Skatalites|Inner Circle|Black Uhuru|Third World','Ska grew out of a whole music scene. Don Drummond and the Skatalites helped popularise a Jamaican take on American rhythm and blues.'],
 [2,'miss-lou','lou','Which poet do Jamaicans know as Miss Lou?','Louise Bennett-Coverley|Una Marson|Olive Senior|Lorna Goodison','Miss Lou brought everyday Jamaican speech onto the stage and into print. Her poems let readers hear the voices of home.'],
 [3,2,'games','Two throwers, one player dodging in the middle. Which game is it?','Dandy shandy|Stuckie|Chinese skip|Jacks','No ball? Some children packed a used drink box with paper. The player in the middle had to duck, leap or twist out of its way.'],
 [0,8,'hero','Who was named Jamaica’s first National Hero?','Marcus Garvey|Sam Sharpe|Paul Bogle|George William Gordon','Garvey was born in St Ann. In 1969 he became Jamaica’s first National Hero.'],
 [1,4,'ska','Which sound held sway in Jamaica before ska, up to the 1950s?','Mento|Rocksteady|Dub|Dancehall','Listen for the call and response in mento. A singer puts out a line and other voices answer.'],
 [2,5,'lou','Which TV show gave children a chance to perform with Miss Lou?','Ring Ding|School’s Challenge Quiz|Profile|Rising Stars','Miss Lou invited children to sing, dance and recite poems on Ring Ding. They helped carry oral traditions to another generation.'],
 [3,3,'hop','You toss a marker onto a chalk grid and hop past its square. What are you playing?','Hopscotch|Marbles|Jacks|Dandy shandy','In one version you pick up your marker on the way back, balancing on one foot. House rules can change from yard to yard.'],
 [0,0,'flag','When did Jamaica first raise the black, green and gold at Independence?','6 August 1962|1 August 1838|6 August 1944|1 August 1966','The new flag went up as Jamaica became independent. Its gold diagonal cross separates green triangles above and below from black triangles at the sides.'],
 [0,8,'hero','Which parish was Marcus Garvey born in?','St Ann|St Mary|St James|St Elizabeth','Marcus Mosiah Garvey was born in St Ann on 17 August 1887.'],
 [1,4,'ska','Which singer made “My Boy Lollipop” a ska-era favourite?','Millie Small|Phyllis Dillon|Judy Mowatt|Rita Marley','Millie Small’s recording is a way into ska. Listen for the bounce behind her voice.'],
 [1,1,'ska','Which Jamaican style came before reggae and drew on American rhythm and blues?','Ska|Dub|Dancehall|Ragga','Ska was already a popular sound in the early 1960s. It helped lay the groundwork for reggae.'],
 [3,6,'glass','A chalk circle, a shooter and little glass balls. What’s the game?','Marbles|Jacks|Stuckie|Gig','In one version you flick the shooter to knock other marbles out of the ring. Agree on the rules before the first shot.'],
 [3,5,'ring','Which of these is a singing game played in a circle?','Brown Girl in the Ring|Bat up and catch|Dandy shandy|Hopscotch','The group sings and claps while a player dances in the centre. The ring is both the audience and part of the game.'],
 [3,7,'skip','Which schoolyard game has you timing each jump so a rope clears your feet?','Skipping|Stuckie|Hopscotch|Bat up and catch','Try keeping the rope turning for a whole verse of a song. The trick is landing in rhythm, ready for the next jump.']
 ].map(([index,pic,ref,question,opts,note],i)=>{
  const src=sources[ref], [publisher,source]=typeof src==='string'?['Jamaica Information Service',src]:src;
  return {id:'lesson-'+i,category:topics[index],art:typeof pic==='number'?'school'+pic:pic,question,choices:opts.split('|'),answer:0,note,publisher,source};
 });
 const mix=window.YARD_MORE?.mix||[];
 for(const [index,ids] of [[4,['bread','boston','smoke','ting','basket']],[2,['spider','walk','party','enough','lou-book']],[1,['sister','bunny','live','dub-name']]]){
  for(const id of ids){
   const card=mix.find(q=>q.id===id);
   if(card)newCards.push({...card,category:topics[index]});
  }
 }
 window.SCHOOLYARD={topics,cards:newCards};
})();
