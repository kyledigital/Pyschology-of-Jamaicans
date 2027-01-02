// Original home versions. Measures for four, or [two, four, six] for whole aromatics.
export const references = {
 heritage:['Jamaica 55 · Culinary heritage','https://jamaica55.gov.jm/culinary/culinary-heritage/'],
 meals:['Visit Jamaica · Iconic meals','https://www.visitjamaica.com/discover-jamaica/cuisine/iconic-meals/'],
 rice:['Jamaicans.com · Sunday rice and peas','https://jamaicans.com/5-things-you-dont-know-about-jamaican-rice-and-peas/'],
 maroon:['Jamaica Information Service · Cooking methods, p. 6','https://jis.gov.jm/media/JA-Traditional-Utensils07-08-14.pdf#page=6'],
 indian:['Jamaica Observer · Indian Jamaicans','https://www.jamaicaobserver.com/2020/05/17/175-years-of-indians-in-jamaica/'],
 ital:['Visit Jamaica · The cuisine of Rastafari','https://www.visitjamaica.com/discover-jamaica/cuisine/jamaican-food/'],
 pita:['The Gleaner · The Hado family kitchen','https://past.jamaica-gleaner.com/article/food/20210708/y-not-pita-celebrates-nine-years-mixing-lebanese-and-jcan-cuisine'],
 fruit:['Aish · Sarah Attias remembers Passover','https://aish.com/a-jew-maican-passover-story/'],
 bun:['The Gleaner · Easter traditions','https://past.jamaica-gleaner.com/article/lead-stories/20250419/easter-celebration-faith-food-and-festivity'],
 safety:['Ministry of Health & Wellness · Ackee preparation','https://www.moh.gov.jm/ministry-of-health-urges-persons-to-be-cautious-about-ackee-preparation/'],
 ackee:['JIS · Our national fruit','https://jis.gov.jm/information/symbols/jamaican-national-fruit-ackee/'],
 diaspora:['NPR · The history of sorrel','https://www.kpbs.org/news/2018/12/23/sorrel-the-ruby-red-caribbean-christmas-drink'],
 sorrel:['Visit Jamaica · A Jamaican Christmas','https://www.visitjamaica.com/blog/post/things-to-do-in-jamaica-this-december/'],
 temp:['FoodSafety.gov · Cooking temperatures','https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures'],
 chill:['Food Standards Agency · Chilling rice','https://www.gov.uk/government/publications/home-food-fact-checker/home-food-fact-checker#rice']
};
export const roots = {
 african:'African roots', taino:'Taíno roots', maroons:'Maroon communities', indian:'Indian heritage', chinese:'Chinese heritage',
 levant:'Levantine heritage', jewish:'Jewish heritage'
};
export const dishes = [
 {
 id:'rice', name:'Rice and peas', short:'Rice & peas', colour:'#e6a434', time:45, kind:'Side', plants:true,
 note:'Red peas, coconut milk and a whole pepper. Leave room for seconds.',
 terms:'kidney bean rice n peas sunday dinner rice an peas rice and pease red peas',
 ingredients:[['Long-grain white rice, dry',400,'g'],['Canned red kidney beans, drained',400,'g'],['Unsweetened coconut milk',420,'ml'],['Water',320,'ml'],['Garlic',[1,3,4],'clove'],['Escallion',[1,2,3],'stalk'],['Thyme',[2,3,5],'sprig'],['Scotch bonnet, optional',[1,1,1],'whole'],['Salt',null,'To taste']],
 steps:['Rinse and drain the rice. Use drained, fully cooked kidney beans here. Dry beans need separate preparation.','Bring beans, coconut milk and water to a boil with chopped garlic, thyme, escallion and a little salt. Keep the pepper whole if you add it.','Stir in the rice. Once it bubbles again, cover tightly and turn the heat low. Check at 25 minutes. If firm and dry, add a splash of hot water and cover a little longer.','Rest off the heat for five minutes. Lift out the pepper, thyme and escallion, then fluff with a fork.'],
 tip:'Chill extra rice in shallow portions, ideally within an hour. Eat within 24 hours. Reheat only once, until steaming hot throughout.',
 story:'What’s in the Sunday pot?',thread:'A West African thread',root:'african',
 history:'The red “peas” here are beans. West Africans brought rice knowledge to the Caribbean under enslavement. In Jamaica, rice cooked in coconut milk with peas became a Sunday fixture. At Christmas, some cooks switch to gungo.',
 question:'Which peas are in this version?', answers:['Red kidney beans','Green garden peas','Gungo peas'],correct:0,
 proof:'Gungo makes another much-loved version. For this pot we drained red kidney beans.',
 refs:['rice','meals','chill'],next:'pumpkin',bridge:'Take the coconut milk to a different pot.'
 },
 {
 id:'bammy',name:'Escovitch fish & bammy',short:'Fish & bammy',colour:'#42b7ad',time:30,kind:'Main',
 terms:'escoveitch escabeche seafood vinegar cassava bread taino fish beach fried',
 note:'Hot fish, a sharp pickle and a round of cassava bread to catch the juices.',
 ingredients:[['White fish fillets',600,'g'],['Prepared bammy',4,'round'],['Vinegar',120,'ml'],['Water',80,'ml'],['Onion',200,'g'],['Carrot',120,'g'],['Whole pimento',8,'berry'],['Cooking oil',2,'tbsp'],['Scotch bonnet, optional',[1,1,1],'whole']],
 steps:['Slice onion into rings and cut carrot into thin sticks. Simmer with vinegar, water, pimento and the optional whole pepper for three minutes. Take off the heat.','Heat store-bought bammy according to its pack. Use prepared cassava bread for this recipe.','Pat fish dry with kitchen paper. Heat the oil in a pan. Sear the fish in batches, turning carefully, to 63°C in the thickest part.','Remove pepper and pimento. Spoon the warm pickle over the fish, with bammy on the side.'],
 tip:'Make the pickle first so the onion has time to soften. Keep the board and utensils used for raw fish away from cooked food.',
 story:'The story under the fish',thread:'Taíno and Spanish roots',root:'taino',
 history:'Long before European colonisation, Taíno cooks processed cassava into flatbread. Jamaica’s culinary heritage guide traces the sharp escovitch pickle to Spanish cooking. Put fish and bammy together and you can taste two histories on the same plate.',
 question:'What gives bammy its body?',answers:['Wheat','Cassava','Cornmeal'],correct:1,
 proof:'Bammy starts with cassava. Here we use prepared rounds and let the pickle soak in.',
 refs:['heritage','meals','temp'],next:'curry',bridge:'From cassava bread to roti, what else belongs beside a pot?'
 },
 {
 id:'curry',name:'Curried channa & roti',short:'Channa & roti',colour:'#ef7749',time:25,kind:'Main',plants:true,
 note:'Mash a few chickpeas against the pot and the gravy practically makes itself.',
 terms:'chickpea garbanzo chana chick peas indian dal dhal curry vegetarian',
 ingredients:[['Cooked chickpeas, drained',640,'g'],['Plain roti, prepared',4,'round'],['Onion',160,'g'],['Tomato',240,'g'],['Garlic',4,'clove'],['Curry powder',4,'tsp'],['Vegetable oil',2,'tbsp'],['Water',320,'ml'],['Fresh thyme',2,'sprig']],
 steps:['Soften chopped onion in oil over medium heat, about five minutes. Chop the tomato and garlic while it cooks.','Stir in garlic and curry powder with a splash of water. When fragrant, add tomato and thyme and cook until pulpy.','Add chickpeas and the rest of the water. Crush a spoonful of peas, then simmer for ten minutes until the gravy coats a spoon.','Remove thyme, warm the roti according to the pack and tear off a corner for scooping.'],
 tip:'Check the roti ingredients if you avoid dairy. A little water brings thick curry back to a spoonable consistency.',
 story:'How roti found a home here',thread:'Indian Jamaican kitchens',root:'indian',
 history:'Indian indentured workers began arriving in Jamaica in 1845. Roti and traditions of cooking with curry became part of everyday Jamaican life. This quick version pairs the bread with channa, another name for chickpeas.',
 question:'Which bread would you tear to scoop this curry?',answers:['Bammy','Spice bun','Roti'],correct:2,
 proof:'Roti is the flatbread here. In Jamaica, curry has travelled far beyond any one community.',
 refs:['heritage','indian'],next:'pita',bridge:'See what else a tin of chickpeas can do.'
 },
 {
 id:'noodles',name:'Ginger pak choi noodles',short:'Pak choi noodles',colour:'#f6bc39',time:20,kind:'Main',plants:true,
 note:'Crisp white stems, soft green leaves and a pan hot enough to hear.',
 terms:'chinese jamaican bok choy pak choy stir fry chow mein pap chow pakchoi green vegetables',
 ingredients:[['Dry wheat noodles',320,'g'],['Pak choi',480,'g'],['Carrot',160,'g'],['Fresh ginger',20,'g'],['Garlic',4,'clove'],['Soy sauce',2,'tbsp'],['Vegetable oil',2,'tbsp'],['Escallion',2,'stalk']],
 steps:['Wash the pak choi. Slice stems and leaves into separate piles. Cut carrot into thin strips, grate the ginger and chop garlic and escallion.','Cook the noodles according to the pack. Drain and set aside.','Heat a wide pan or wok, add oil and stir-fry the carrot and stems for two minutes. Add ginger and garlic for 30 seconds. Work in batches if crowded.','Toss through the leaves, noodles and soy sauce until hot and glossy. Finish with escallion.'],
 tip:'Line up everything before you heat the pan. Look for egg-free noodles for a plant-based version.',
 story:'One green, two cooking times',thread:'Chinese Jamaican kitchens',root:'chinese',
 history:'Pak choi and the quick work of stir-frying are two Chinese contributions to Jamaican kitchens. One bunch gives us two textures. The thick stems need a head start. The leaves only need the last few turns of the pan.',
 question:'Which part goes into the hot pan first?',answers:['The stems','The leaves','Both together'],correct:0,
 proof:'The stems need more cooking time. Add the leaves at the end to keep a little bite.',
 refs:['heritage'],next:'sorrel',bridge:'Follow the ginger from the wok to a cold glass.'
 },
 {
 id:'jerk',name:'Jerk chicken tray bake',short:'Jerk chicken',colour:'#e96955',time:50,kind:'Main',
 note:'Pimento, pepper and roast chicken for a kitchen without a jerk pan.',
 terms:'maroons chicken jerk seasoning roast oven pimento bird poultry',
 ingredients:[['Boneless chicken thighs',720,'g'],['Prepared jerk seasoning',2,'tbsp'],['Sweet pepper',240,'g'],['Red onion',200,'g'],['Cooking oil',2,'tbsp'],['Lime',2,'whole']],
 steps:['Heat the oven to 210°C. Cut the sweet pepper and onion into wedges. Toss with half the oil and place on a rimmed tray.','Using separate utensils for raw chicken, coat the thighs in jerk seasoning and the rest of the oil. Arrange in a single layer beside the vegetables.','Roast for about 25 to 35 minutes. Check the thickest part of each thigh with a thermometer and continue until it reaches 74°C.','Use clean tongs to lift cooked chicken onto a fresh plate. Rest for five minutes, slice and finish with lime.'],
 tip:'Seasoning blends vary in heat. A tray bake brings the flavours indoors. The smoke from a jerk pit is a different experience.',
 story:'Where the smoke comes in',thread:'Maroon foodways',root:'maroons',
 history:'Jerk owes much to the ingenuity of Jamaica’s Maroon communities. The wood, the smoke and the slow work of tending a fire matter as much as the spice. That is the part an oven can’t bring to this plate.',
 question:'Which wood is closely associated with jerk?',answers:['Pine','Pimento','Maple'],correct:1,
 proof:'Pimento wood lends its own smoke. A jar of seasoning only tells part of the story.',
 refs:['maroon','meals','temp'],next:'noodles',bridge:'From a smoky pit to a hot wok, watch what heat can do.'
 },
 {
 id:'pumpkin',name:'Pumpkin & coconut stew',short:'Pumpkin stew',colour:'#67b9a1',time:35,kind:'Main',plants:true,
 note:'A sunny pot of pumpkin, sweet potato, coconut and thyme.',
 terms:'ital rastafari rasta ital stew vegan veggie one pot vegetable soup',
 ingredients:[['Pumpkin, peeled',600,'g'],['Sweet potato, peeled',400,'g'],['Fresh coconut milk',400,'ml'],['Water',320,'ml'],['Okra',200,'g'],['Escallion',4,'stalk'],['Thyme',4,'sprig'],['Fresh ginger',20,'g']],
 steps:['Cut pumpkin and sweet potato into small, even cubes. Chop escallion, grate ginger and trim okra.','Put cubes, ginger, thyme, escallion and water in a covered pot. Bring to a simmer and cook gently for 12 minutes, stirring occasionally.','Add coconut milk and sliced okra. Simmer gently for another 10 minutes, until the roots are completely tender. Add a splash of water if needed.','Remove thyme. Crush a few pumpkin cubes with the back of a spoon and stir for a thicker pot.'],
 tip:'Fresh ginger, thyme and escallion season this version. Taste how the pumpkin sweetens as it cooks.',
 story:'What does Ital mean at the table?',thread:'Rastafari foodways',
 history:'Ital is a living practice within Rastafari. Many cooks build a meal around fresh food from the ground. Practices vary. Here, pumpkin thickens the pot and ginger and thyme carry the seasoning without added salt.',
 question:'What thickens this stew?',answers:['Cream','Flour','Soft pumpkin'],correct:2,
 proof:'Press some pumpkin against the pot. It thickens the coconut broth as you stir.',
 refs:['ital','heritage'],next:'yam',bridge:'Take another look at ground provisions.'
 },
 {
 id:'pita',name:'Jerk-spiced hummus pitas',short:'Hummus pitas',colour:'#df8976',time:15,kind:'Main',plants:true,
 note:'A little lime, a pinch of jerk spice and a warm pocket of bread.',
 terms:'hummus hommus pita lebanese levant middle east chick peas channa chickpea lunch wrap',
 ingredients:[['Cooked chickpeas, drained',480,'g'],['Pita bread',4,'round'],['Tahini (sesame paste)',4,'tbsp'],['Lime juice',2,'tbsp'],['Mild dry jerk spice',1,'tsp'],['Cold water',80,'ml'],['Cucumber',200,'g'],['Tomato',240,'g']],
 steps:['Mash chickpeas with a fork or blend until smooth. Add tahini, lime and half the jerk spice.','Add cold water a spoonful at a time to loosen. Taste before adding the rest of the spice.','Wash and slice the cucumber and tomatoes. Warm the pita according to the pack and cut each into two pockets.','Fill the pockets with a generous spoon of hummus, cucumber and tomato.'],
 tip:'Tahini is made from sesame. For a picnic, pack the cool filling separately so the pita stays firm.',
 story:'Jerk in a pita?',thread:'Lebanese Jamaican cooking',root:'levant',
 history:'In The Gleaner, Nancy Hado recalls adapting her family’s Lebanese cooking with Jamaican ingredients like Scotch bonnet and jerk seasoning. These spiced hummus pockets are our own take on that exchange.',
 question:'What gives these pockets a Jamaican twist?',answers:['Tahini','Jerk spice','Pita bread'],correct:1,
 proof:'Jerk spice seasons the chickpeas here. The Hado family’s account inspired our version.',
 refs:['pita'],next:'jerk',bridge:'Go from a pinch of spice to the story of jerk.'
 },
 {
 id:'fruit',name:'Cinnamon fruit bites',short:'Fruit bites',colour:'#e9ab35',time:15,kind:'Sweet',plants:true,
 note:'Mango, dates and a dusting of cinnamon. Make three little bites each.',
 terms:'charoset haroset jewish passover cinnamon mango dried fruit dessert dates no cook',
 ingredients:[['Soft pitted dates',160,'g'],['Soft dried mango',80,'g'],['Unsweetened shredded coconut',40,'g'],['Orange juice',2,'tbsp'],['Ground cinnamon',1,'tsp']],
 steps:['Check for stray pits, then chop the dates and mango very finely.','Mash or pulse the fruit together with half the coconut. Work in a little orange juice at a time until the mixture holds together.','Mix the remaining coconut with cinnamon on a plate. With clean damp hands, shape three small balls for each person.','Roll them lightly in the cinnamon and coconut. Serve or cover and refrigerate.'],
 tip:'These are fruit snacks inspired by a memory of charoset. For religious observance, follow your own family or community’s guidance.',
 story:'A Passover table in Stony Hill',thread:'Jewish Jamaican memories',root:'jewish',
 history:'Sarah Attias remembers joining her extended family for Passover in Stony Hill. A vivid memory is the charoset, a sweet mixture of tropical fruits rolled into balls and coated in cinnamon. Our snack borrows that texture and spice.',
 question:'What spice takes Sarah back to that table?',answers:['Cinnamon','Pimento','Turmeric'],correct:0,
 proof:'Cinnamon dusted the fruit in her family’s version of charoset.',
 refs:['fruit'],next:'bun',bridge:'Stay with fruit and spice for a different holiday.'
 },
 {
 id:'yam',name:'Yellow yam & callaloo',short:'Yam & callaloo',colour:'#87ba69',time:30,kind:'Side',plants:true,
 note:'Boiled yellow yam with a bright pan of escallion, tomato and greens.',
 terms:'africa ground provision yam callaloo callaloo greens vegetables roots',
 ingredients:[['Peeled yellow yam',800,'g'],['Jamaican callaloo (amaranth)',480,'g'],['Tomato',240,'g'],['Escallion',4,'stalk'],['Garlic',2,'clove'],['Vegetable oil',2,'tbsp'],['Water',null,'To cover']],
 steps:['Cut yam into even chunks. Cover with water, bring to a boil and cook until fork-tender throughout, about 20 minutes. Drain.','While the yam boils, wash the callaloo well, strip tough stalks and slice the leaves. Chop the tomato, garlic and escallion.','Soften the chopped seasonings in the oil. Add wet leaves and a splash of water, cover and steam until tender, about five to eight minutes.','Pile the greens over the yam and spoon over the tomato juices.'],
 tip:'Look for Jamaican callaloo, the amaranth green. Other Caribbean dishes called callaloo can use quite different leaves.',
 story:'What counts as a provision?',thread:'African food knowledge',root:'african',
 history:'Enslaved Africans brought knowledge of crops including yams to Jamaica. Ground provisions such as yam fed families who cultivated plots under slavery. Today a slice of boiled yam can sit beside greens, fish or Sunday dinner.',
 question:'Which ingredient is the ground provision?',answers:['Escallion','Callaloo','Yellow yam'],correct:2,
 proof:'The yam is the starchy tuber here. The callaloo gives the plate its greens.',
 refs:['heritage'],next:'ackee',bridge:'Put the rest of the yam beside a Jamaican favourite.'
 },
 {
 id:'ackee',name:'Ackee & saltfish',short:'Ackee & saltfish',colour:'#f49158',time:20,kind:'Main',
 note:'Soft folds of ackee, flakes of cod and sweet pepper. The trick is a light hand.',
 terms:'national dish ackee and saltfish fish salt fish salt cod breakfast',
 ingredients:[['Commercially canned cooked ackee, drained',480,'g'],['Desalted, fully cooked salt cod',320,'g'],['Onion',160,'g'],['Sweet pepper',160,'g'],['Tomato',160,'g'],['Escallion',2,'stalk'],['Vegetable oil',2,'tbsp'],['Black pepper',null,'To taste']],
 steps:['Start with commercially canned cooked ackee and already desalted, cooked cod. Follow the pack instructions. Drain ackee gently. Flake cod and remove any bones.','Slice onion, pepper, tomato and escallion. Soften the onion and sweet pepper in oil, about five minutes.','Stir in cod, tomato and escallion. Cook until hot.','Fold in ackee without crushing it. Heat gently until steaming throughout, to 74°C when reheating. Finish with black pepper.'],
 tip:'Use commercially canned cooked ackee here. Unripe ackee can cause severe poisoning. This quick method does not cover fresh ackee or dry salt cod.',
 story:'A national dish in two halves',thread:'West Africa and the island',root:'african',
 history:'Ackee came to Jamaica from West Africa. Jamaica made the fruit a national symbol and paired its delicate flesh with salty cod in our national dish. Which side does your household reach for first, fried dumpling or boiled yam?',
 question:'Which ingredient is Jamaica’s national fruit?',answers:['Tomato','Ackee','Sweet pepper'],correct:1,
 proof:'Ackee is both a fruit and the softer half of the national dish.',
 refs:['ackee','meals','safety','temp'],next:'bammy',bridge:'Try fish a different way, with a sharp pickle.'
 },
 {
 id:'bun',name:'Warm bun & cheese',short:'Bun & cheese',colour:'#6dc5ba',time:5,kind:'Sweet',
 note:'Two slices of spice bun, one slab of cheese. How thick do you cut yours?',
 terms:'sweet easter snack fruit loaf spice bun and cheese british english breakfast',
 ingredients:[['Jamaican spice bun',8,'slice'],['Cheddar-style cheese',160,'g']],
 steps:['Cut two even slices of spice bun for each person.','Warm the bun briefly on both sides in a dry pan over low heat. Keep the centre soft.','Cut the cheese so it reaches the corners of the bun. Sandwich while the slices are warm.'],
 tip:'Skip the pan if you love it straight from the bag. Check the bun label for fruit, nuts and other ingredients.',
 story:'How a bun became a loaf',thread:'British roots, Jamaican Easter',
 history:'One thread in the story of Jamaican Easter bun leads back to the British hot cross bun. Here, a dark spiced loaf took centre stage. Pairing a sweet slice with salty cheese is a tradition that travels in plenty of suitcases.',
 question:'Which bread is linked to the Easter tradition?',answers:['Baguette','Bammy','Hot cross bun'],correct:2,
 proof:'That British Easter tradition changed shape and flavour in Jamaica.',
 refs:['bun'],next:'rice',bridge:'From Easter to any given Sunday. What else brings us together?'
 },
 {
 id:'sorrel',name:'Ginger sorrel',short:'Ginger sorrel',colour:'#ef916e',time:30,kind:'Drink',plants:true,
 note:'A short steep for a bright glass of sorrel. Plenty of ginger, no alcohol.',
 terms:'jamaican drink no alcohol christmas bissap roselle red hibiscus ginger sorrel punch holiday',
 ingredients:[['Dried food-grade sorrel (hibiscus)',40,'g'],['Fresh ginger',24,'g'],['Water',1000,'ml'],['Sugar',4,'tbsp'],['Lime juice',2,'tbsp'],['Ice',null,'To serve']],
 steps:['Rinse the dried sorrel in a sieve. Wash and thinly slice the ginger.','Bring the water and ginger to a boil. Turn off the heat, add sorrel, cover and steep for 15 minutes.','Strain into a heatproof jug. Stir in sugar to taste and add lime.','Cool the jug in a cold-water bath before pouring over ice. Refrigerate the rest promptly.'],
 tip:'For a stronger ginger kick, crush the slices before they go in the pot.',
 story:'One flower, many names',thread:'The African diaspora',root:'african',
 history:'Across parts of West Africa, a drink made from roselle hibiscus goes by bissap. In Jamaica, a jug of deep red sorrel signals Christmas. Some families guard their spice mix. Our version leans on ginger and lime.',
 question:'Where does that deep red come from?',answers:['Hibiscus','Ginger','Lime'],correct:0,
 proof:'The dried sorrel colours the water as it steeps. Ginger brings the heat.',
 refs:['sorrel','diaspora'],next:'fruit',bridge:'From one family holiday to another, follow the spices.'
 }
];

export const byId = Object.fromEntries(dishes.map(d=>[d.id,d]));
export const sizes = [2,4,6];
export function measure([,base,unit],people) {
 if(base===null)return unit;
 const amount=Array.isArray(base)?base[sizes.indexOf(people)]:base*people/4;
 const countable=['clove','stalk','sprig','round','slice'];
 if(unit==='berry')unit=amount===1?'berry':'berries';
 else if(amount!==1&&countable.includes(unit))unit+='s';
 const label=Number.isInteger(amount)?amount:(Math.floor(amount)||'')+'½';
 return label+' '+unit;
}
export const islandDay = () => Math.floor((Date.now()-18000000)/86400000);
export const sunday = (n=islandDay()) => n-(n+4)%7;
export const dateLabel = day => new Date(day*86400000).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
export const supper = dishes.filter(d=>d.kind==='Main');
export const pick = (day=islandDay())=>supper[(day+Math.floor(day/7))%supper.length];
export const urlFor = (d,people=4) => '/what-to-cook.html#dish-'+d.id+'-'+people;
export const cover = d => '/assets/table/plates/'+d.id+'.svg';
export const normal = s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\b(scallion|spring onion)s?\b/g,'escallion').replace(/\bveggies?\b/g,'vegetable').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
export function wordsFor(d){
 return normal([d.name,d.terms,d.kind,d.thread,...d.ingredients.map(i=>i[0])].join(' '));
}
export function matching(d,query) {
 const s=wordsFor(d);
 return normal(query).split(' ').filter(w=>!['and','with','an','a','of','some'].includes(w)).every(w=>s.includes(w));
}


// One optional, browser-only dinner. No amounts, identity, answers, ticks or scores saved.
const menuKey='lj-sunday-menu-v1';
const validTable=menu=>Array.isArray(menu)&&menu.length===3&&menu.every((id,i)=>
 typeof id==='string'&&Object.hasOwn(byId,id)&&[['Main'],['Side'],['Sweet','Drink']][i].includes(byId[id].kind));
export function savedMenu(){
 try{const menu=JSON.parse(localStorage.getItem(menuKey));return validTable(menu)?menu:null}catch{return null}
}
export function saveMenu(menu){
 try{
  if(menu===null)localStorage.removeItem(menuKey);
  else if(validTable(menu))localStorage.setItem(menuKey,JSON.stringify(menu));
  else return false;
  return true;
 }catch{return false}
}
export function watchMenu(fn){
 window.addEventListener('storage',e=>{if(!e.key||e.key===menuKey)fn()});
 window.addEventListener('pageshow',fn);
}
