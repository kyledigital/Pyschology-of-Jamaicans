// Each entry inherits independent reporting or the issuer's record. No answer positions are sent anywhere.
(()=>{
 const sources={
   jamaica:['Visit Jamaica','https://www.visitjamaica.com/best-of-jamaica/food/'],
   jerk:['Visit Jamaica','https://www.visitjamaica.com/discover-jamaica/cuisine/iconic-meals/'],
   talk:['Visit Jamaica','https://www.visitjamaica.com/discover-jamaica/people-heritage/language/'],
   maroon:['UNESCO','https://ich.unesco.org/en/projects/action-plan-for-safeguarding-the-maroon-heritage-of-moore-town-00058'],
   watt:['UNESCO','https://ich.unesco.org/en/RL/pilgrimage-to-watt-town-02137'],
   symbols:['JIS','https://jis.gov.jm/follow-rules-use-national-emblems-symbols/'],
   bolt:['World Athletics','https://www.worldathletics.org/news/news/world-records-set-at-berlin-world-championshi'],
   shelly:['World Athletics','https://worldathletics.org/competitions/olympic-games/the-xxix-olympic-games-6977748/results/women/100-metres/final/result'],
   elaine:['World Athletics','https://worldathletics.org/competitions/olympic-games/la28/news/article/day-five-thompson-herah-wlodarczyk-mu-duplantis'],
   roje:['World Athletics','https://worldathletics.org/athletes/jamaica/roje-stona-14744385'],
   bob:['Bob Marley','https://www.bobmarley.com/release/live-1975/'],
   sean:['Recording Academy','https://www.grammy.com/albums/dutty-rock/'],
   shaggy:['Recording Academy','https://www.grammy.com/albums/44-876/'],
   grace:['Official Charts','https://www.officialcharts.com/artist/18639/grace-jones/'],
   peter:['Peter Tosh','https://store.petertosh.com/products/peter-tosh-legalize-it-50th-gold-vinyl-lp']
 };
 function card(id,category,art,ref,question,answers,note){
   const related=window.YARD_CLUES.find(q=>q.id===ref);
   const [publisher,source]=related?[related.source,related.url]:sources[ref];
   return {id,category,art,question,choices:answers.split('|'),answer:0,note,publisher,source}
 }
 const faces=[
 ['bolt','Who stopped the clock at 9.58 seconds in Berlin?','Usain Bolt|Yohan Blake|Asafa Powell|Oblique Seville','Bolt set both the 100 m and 200 m world records at the 2009 World Championships.'],
 ['shelly','Beijing, 2008. Who crossed first in the women’s 100 m in 10.78 seconds?','Shelly-Ann Fraser-Pryce|Kerron Stewart|Sherone Simpson|Veronica Campbell Brown','Stewart and Simpson finished level for silver. All three medals went to Jamaica.'],
 ['elaine','Which woman defended both Olympic sprint titles in Tokyo?','Elaine Thompson-Herah|Juliet Cuthbert|Merlene Ottey|Shericka Jackson','She won the 100 m and 200 m in Rio, then took both titles again in Tokyo.'],
 ['roje','Which Jamaican took Olympic gold in the men’s discus in Paris?','Roje Stona|Rajindra Campbell|Wayne Pinnock|Fedrick Dacres','Stona put Jamaica on top of the Olympic podium in the throws.'],
 ['bob','Which Wailer led the live recording of “No Woman, No Cry” at London’s Lyceum?','Bob Marley|Bunny Wailer|Peter Tosh|Junior Braithwaite','The performance appears on Live!, recorded in London in July 1975.'],
 ['sean','Who picked up a reggae Grammy for Dutty Rock?','Sean Paul|Beenie Man|Shabba Ranks|Buju Banton','Dutty Rock won Best Reggae Album at the 2004 awards.'],
 ['shaggy','Which Jamaican shared a Grammy with Sting for 44/876?','Shaggy|Sean Paul|Wayne Wonder|Mr. Vegas','The pair won Best Reggae Album in 2019.'],
 ['grace','Which Spanish Town singer and model gave us Nightclubbing?','Grace Jones|Diana King|Marcia Griffiths|Tanya Stephens','Her 1981 album included a version of “Walking in the Rain”.'],
 ['peter','Which former Wailer released the solo album Legalize It in 1976?','Peter Tosh|Bob Marley|Bunny Wailer|Junior Braithwaite','The title song shares its name with Tosh’s first solo album.']
 ];
 const films=[
 ['harder','Who directed The Harder They Come?','Perry Henzell|Trevor Rhone|Storm Saulter|Chris Browne','Jimmy Cliff starred in Henzell’s 1972 film.'],
 ['dancehall-queen','Who plays Marcia, the street vendor with a second life on the dance floor?','Audrey Reid|Cherine Anderson|Leonie Forbes|Grace Jones','Reid plays both sides of Marcia in Dancehall Queen.'],
 ['sprinter','Which Jamaican athlete turns up as himself in Sprinter?','Usain Bolt|Asafa Powell|Yohan Blake|Omar McLeod','In Akeem’s fictional race to the top, he meets a real sprint champion.'],
 ['rockers','In Rockers, what does Horsemouth use to deliver records?','A motorcycle|A handcart|A fishing boat|A minibus','The loss of his motorcycle puts his livelihood at risk.'],
 ['smile-orange','Which playwright directed the hotel comedy Smile Orange?','Trevor Rhone|Dennis Scott|Aston Cooke|Basil Dawkins','Rhone’s 1976 comedy follows Ringo, a waiter played by Carl Bradshaw.'],
 ['shottas','In Shottas, who plays Biggs opposite Spragga Benz as Wayne?','Ky-Mani Marley|Damian Marley|Ziggy Marley|Stephen Marley','Ky-Mani Marley and Spragga Benz play childhood friends in the 2002 film.']
 ];
 const mix=[
 ['bread','Food','patty','jamaica','Fresh from the patty shop. Which soft bread opens up to tuck the patty inside?','Coco bread|Bulla|Easter bun|Bammy','A warm patty inside soft coco bread is a classic double act.'],
 ['ting','Food','patty','jamaica','You buy a cold Ting to go with your patty. What gives the drink its sharp citrus taste?','Grapefruit|Lime|Orange|Tangerine','That sweet, tart flavour comes from grapefruit.'],
 ['boston','Food','yard3','jerk','You pull up at the Boston Jerk Centre. Which parish are you in?','Portland|Hanover|St Mary|St Elizabeth','Boston in Portland is a landmark stop for jerk.'],
 ['smoke','Food','yard3','jerk','What wood gives traditional jerk its distinctive smoky flavour?','Pimento|Mahogany|Guango|Cedar','Pimento wood gives the smoke its own flavour before you even reach for the sauce.'],
 ['walk','Talk','yard0','talk','As you leave, Auntie calls out “Walk good!” What does she mean?','Take care|Pick up the pace|Watch your shoes|Bring a friend','It’s a warm way of wishing somebody a safe journey.'],
 ['party','Talk','yard1','talk','“Mi a go a bashment.” Where is your friend heading?','A party|A football match|The bus stop|A market','Bashment can mean a lively party. It can also describe something especially stylish.'],
 ['enough','Talk','yard2','talk','“Nuff people reach.” How many turned up?','Plenty|Nobody|Just one|Only two','Nuff can be about quantity. Call somebody nuff and the meaning changes.'],
 ['basket','Talk','yard0','talk','A vendor tells you to bring a bankra. What should you carry?','A woven basket|A folding stool|A cooking pot|An umbrella','A bankra is a basket woven from materials such as straw or wicker.'],
 ['watt','Traditions','yard6','watt','On the first Thursday in March, where do Revival pilgrims gather?','Watt Town|Accompong|Port Royal|Falmouth','UNESCO inscribed the pilgrimage to Watt Town in 2024.'],
 ['horn','Traditions','yard6','maroon','In Moore Town, which instrument carried messages across long distances?','Abeng|Rhumba box|Banjo|Maracas','The abeng is a horn blown from the side. The Maroons used its sound to communicate.'],
 ['flower','Traditions','yard0','symbols','You’re making a national symbols poster. Which flower goes on it?','Lignum vitae|Hibiscus|Poinciana|Bougainvillea','Lignum vitae is the national flower. Blue mahoe is the national tree.'],
 ['mahoe','Traditions','yard2','symbols','What is Jamaica’s national tree?','Blue mahoe|Guango|Coconut palm|Breadfruit','Blue mahoe is the tree. The national fruit is ackee.'],
 ['berlin','Sport','bolt','bolt','Bolt ran 9.58 and 19.19 at the same World Championships. Which city hosted them?','Berlin|Beijing|London|Osaka','Both world records came in Berlin in August 2009.'],
 ['tie','Sport','shelly','shelly','Two Jamaican women shared silver in the 2008 Olympic 100 m. Which pair?','Stewart and Simpson|Campbell and Ottey|Jackson and Stewart|Simpson and Fraser-Pryce','Kerron Stewart and Sherone Simpson both ran 10.98, behind Fraser-Pryce.'],
 ['throw','Sport',null,'roje','Roje Stona won Olympic gold throwing which implement?','Discus|Javelin|Shot|Hammer','In the discus, the athlete spins in a circle to launch a flat disc.'],
 ['double','Sport','elaine','elaine','Elaine Thompson-Herah repeated her Rio sprint double in which city?','Tokyo|Paris|Beijing|London','She became the first woman to defend both Olympic sprint titles.'],
 ['live','Music','bob','bob','Which city can you hear singing along on Bob Marley & the Wailers’ 1975 Live! album?','London|Kingston|New York|Toronto','The recording was made at the Lyceum Theatre in London.'],
 ['sting','Music','shaggy','shaggy','What was the name of Shaggy and Sting’s Grammy-winning album?','44/876|Hot Shot|Boombastic|Dutty Rock','44/876 earned the duo the 2019 reggae Grammy.'],
 ['sister','Music','sister-nancy','sister-nancy','Which deejay is Sister Nancy’s older brother?','Brigadier Jerry|U-Roy|King Stitt|Yellowman','Sister Nancy and Brigadier Jerry are siblings with their own places in dancehall.'],
 ['bunny','Music','marcia-griffiths','marcia-griffiths','Marcia Griffiths sang “Electric Boogie”. Who wrote it?','Bunny Wailer|Peter Tosh|Jimmy Cliff|Dennis Brown','A later remix of the song helped the Electric Slide travel.'],
 ['spider','Arts','yard6','talk','In Jamaican folk tales, what sort of creature is the trickster Anancy?','Spider|Lizard|Goat|Crow','Anancy often gets by on quick thinking and a little mischief.'],
 ['lou-book','Arts','miss-lou','miss-lou','Which title belongs on Miss Lou’s bookshelf as one of her own works?','Jamaica Labrish|A House for Mr Biswas|The Black Jacobins|Annie John','Louise Bennett-Coverley celebrated the spoken word in Jamaica Labrish.'],
 ['grace-town','Arts','grace','grace','Grace Jones grew up with Jamaican roots. Where was she born?','Spanish Town|Port Antonio|Negril|Lucea','The singer, actress and model was born in Spanish Town, St Catherine.'],
 ['dub-name','Arts','king-tubby','king-tubby','Which name belongs to dub pioneer King Tubby?','Osbourne Ruddock|Winston Riley|Lee Perry|Clement Dodd','Ruddock used echo and delay to bring new life to familiar recordings.']
 ];
 window.YARD_MORE={who:faces.map(([id,...a])=>card(id,'Icons',id,id,...a)),
 film:films.map(([id,...a])=>card(id+'-b','Film',id==='rockers'||id==='shottas'?'camera':id,id,...a)),
 mix:mix.map(a=>card(...a))};
})();
