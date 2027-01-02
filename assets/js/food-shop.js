// CAC, Survey of Grocery Items, 3–4 August 2026, in PDF column order.
// Prices in J$ cents. null = no comparable price for this exact product.
(async () => {
  const root=document.getElementById('food-shop');
  if(!root)return;
  const one=s=>root.querySelector(s);
  const watch=window.FoodWatch,data=await watch.ready;
  const rates=data?.fx||watch.fallback;
  const symbols={JMD:'J$',USD:'US$',CAD:'CA$',GBP:'£',EUR:'€'};
  const params=new URLSearchParams(location.search);
  const shops=[
    ['Shoppers Fair','Harbour View'],['Hi-Lo','Cross Roads'],['aFresh MarketPlace','New Kingston'],
    ['Fresh Approach','New Kingston'],['Hi-Lo','Manor Park Plaza'],['Master Mac','Stony Hill'],
    ['Lee’s Food Fair','Red Hills Road'],['Shoppers Delite','Meadowbrook'],['Super Valu','Havendale'],
    ['Aeon','Annotto Bay'],['Better & Better','Annotto Bay'],['Giant Family Mart','Port Maria'],
    ['Super Plus','Four Paths'],['Lavender','Frankfield'],['Worwo Convenient','Lionel Town'],
    ['Floyd’s','May Pen'],['JRs Bargain World','May Pen'],['Shoppers Fair','May Pen']
  ];
  const areaOf = i=>i<9?'Corporate Area':i<12?'St. Mary':'Clarendon';
  const stores=shops.map(pair=>pair.join(', '));
  const goods=[
    ['Bread','National · 2 lb','White sliced hard dough loaf','bread',
      [null,56000,56000,56000,56000,56000,56000,56000,56000, 56000,56000,56000,58000,58000,null,58000,58000,58000],1],
    ['Milk powder','Lasco · 80 g','Enriched milk powder','food-milk',
      [22120,23914,22120,null,23914,22297,21459,22297,22120, null,21000,21000,23000,22000,20125,22000,22129,null],1],
    ['Crackers','National · 336 g','Water crackers','food-crackers',
      [19142,20368,19142,null,20368,19500,19150,19295,19142, 23500,23500,23000,19141,19500,19500,24000,19142,18681],1],
    ['Mackerel','Grace · 155 g','Canned mackerel in tomato sauce','food-fish',
      [12047,14393,13630,14502,14393,12500,13060,13739,13105, 12000,12000,13500,13500,12000,null,13500,13493,12582],0],
    ['Cooking oil','Lider · 500 mL','Vegetable cooking oil','food-oil',
      [44209,48448,null,47038,48448,42780,44210,null,45756, 38000,44500,42500,45500,39500,40700,44000,42103,44242],0],
    ['Water','Catherine’s Peak · 500 mL','Drinking water','food-water',
      [9601,10380,9858,9476,10380,9937,null,null,9601, null,null,null,null,null,null,null,null,null],0]
  ];
  const categories=['Grains & flour','Beans & tins','Ground provisions','Fruit & vegetables','Meat & poultry','Fish & seafood','Dairy & eggs','Bakery & snacks','Seasonings & essentials','Drinks & mixers'];
  const groups=[7,6,7,5,8,9], club=new Map();
  function add(group,icon,name,unit,prices=[],offset=0,url=''){
    const row=Array(18).fill(null);
    if(url)club.set(goods.length,{price:prices[0],url});
    else prices.forEach((v,i)=>row[i+offset]=v);
    groups.push(group);goods.push([name,unit,name,icon,row,0]);
  }
  add(1,'beef-tin','Corned beef','Eve regular · 340 g',[55764,null,55295,59332,null,55737,55764,56210,55764,54000,54000,56500,null,56000,51700,56000,55860,53534]);
  add(5,'sardines','Sardines','Grace in vegetable oil · 106 g',[22643,24152,22643,24092,24152,null,21600,22824,21058,21000,null,null,23000,22000,null,22000,21056,21738]);
  add(5,'tuna','Flaked tuna','Bumble Bee oil or water · 142 g',[21272,22691,21272,22678,22246,21442,21275,21022,21272]);
  add(5,'tuna','Flaked tuna','Brunswick oil or water · 142 g',[20500,20000,20500,21500,21000,19500,20000,19686,19179],9);
  add(1,'vienna','Chicken Vienna','Eve · 140 g',[null,null,17949,19159,null,18093,17952,18093,null,17000,18500,18500,null,null,null,17000,17980,17519]);
  add(1,'butter','Butter beans','Grace · 300 g',[33690,34175,33030,35143,37835,30000,31395,null,30659,32500,33500,32200,null,31000,30500,33000,null,30659]);
  add(1,'baked','Baked beans','Kendel · 400 g',[24168,null,24168,25715,null,24362,24173,24362,24168]);
  add(1,'broad','Broad beans','Kendel · 400 g',[25000,null,25000,null,26000,25300,27000,null,26306],9);
  add(5,'saltfish','Saltfish','Dried salted · 1 kg',[254162,341011,273125,null,341011,228257,310296,238095,311724,264000,259600,264000,263400,231000,239580,253000,232192,261680]);
  add(4,'chicken','Frozen chicken','Best Dressed Grade A whole · 1 kg',[91248,90267,null,null,90267,90546,84937,null,97004,84700,85800,null,null,null,84700,97900,null,91240]);
  add(4,'chicken','Frozen chicken','CB Grade A whole · 1 kg',[86300,85382,84900,null,85382,null,84903,null,103316,84700,85800,null,null,null,null,null,84357,86300]);
  add(6,'condensed','Condensed milk','Betty sweetened · 395 g',[37166,39705,38712,null,39705,36564,38974,null,37166,37500,37000,38000,40500,37500,35600,null,37164,33447]);
  add(9,'food-water','Water','Wata · 600 mL',[7000,6000,6500,null,6000,6700,7000,7043,6862],9);
  add(8,'sugar','Dark sugar','Jamaica Gold · 1 kg',[38225,39714,38454,40672,39714,38531,32940,null,null]);
  add(8,'sugar','Dark sugar','Worthy Park Estate · 1 kg',[39000,39000,39000,null,null,37000,39000,null,null],9);
  add(0,'flour','Counter flour','JF Mills · 1 kg',[34775,33420,34984,37000,36130,32424]);
  add(0,'cornmeal','Cornmeal','Indian Girl · 1 kg',[21000,19500,null,null,null,null,19000,18490,18490],9);
  for(const [g,icon,name,size='1 kg'] of [[0,'rice','Rice'],[2,'yam','Yellow yam'],[2,'potato','Sweet potato'],[2,'dasheen','Dasheen'],[2,'cassava','Cassava'],[3,'banana','Green banana'],[3,'tomato','Tomato'],[3,'leafy','Callaloo','1 bunch'],[3,'mango','Mango','1 fruit'],[4,'meat','Stew beef'],[6,'eggs','Eggs','12 eggs'],[7,'bun','Spice bun','454 g'],[8,'pepper','Scotch bonnet','100 g'],[9,'tonic','Ginger beer (soft drink)','330 mL'],[9,'tonic','Tonic water','1 L']])add(g,icon,name,size);
  add(6,'eggs','Fresh eggs','30 eggs',[149900],0,'fresh-eggs-30-units-264861/264861');
  add(0,'rice','Thai jasmine rice','Member’s Selection · 9.07 kg',[409900],0,'members-selection-thai-jasmine-long-grain-rice-9-07-kg-20-lb-389596/389596');
  add(6,'cheese','String cheese','Member Selection · 24 × 28 g',[119900],0,'member-selection-string-cheese-24-units-28-g-0-9-oz-98943/98943');
  add(9,'sparkling','Sparkling fruit water','Member’s Selection · 24 × 503 mL',[299900],0,'members-selection-sparkling-fruit-flavored-water-zero-sugar-24-units-503-ml-17-oz-754118/754118');
  add(9,'almond','Vanilla almond drink','Member’s Selection · 6 × 946 mL',[229900],0,'members-selection-unsweetened-vanilla-almond-beverage-6-units-946-ml-32-oz-23789/23789');
  // Dated online shelf checks, separate from the survey columns.
  const web=new Map();
  const losh='https://loshusansupermarket.com/';
  const surveyUrl=one('#shop-evidence a[href*="cac.gov.jm"]').href;
  function online(group,art,brand,name,kind,path,sizes) {
    for(const [size,cents] of sizes) {
      web.set(goods.length,{price:cents,brand,kind,url:losh+path});
      add(group,art,name,brand+' · '+size);
    }
  }
  const produce='categories/Fresh-Produce/', roots=produce+'Ground-Provisions/';
  online(2,'yam','Loose','Yellow yam','Yam',roots,[['1 kg',99001]]);
  online(2,'potato','Loose','Sweet potato','Sweet potato',roots,[['1 kg',165001]]);
  online(2,'dasheen','Loose','Dasheen','Dasheen',roots,[['1 kg',131996]]);
  online(3,'banana','Loose','Green banana','Banana',produce+'Fruits/Bananas/',[['1 kg',49500]]);
  online(3,'leafy','Loose','Callaloo','Callaloo',produce+'Leafy-Vegetables/',[['1 bunch',25246]]);
  online(3,'tomato','Farm Link R','Grape tomatoes','Tomato',produce+'Vegetables/',[['340 g',97495]]);
  const rice='categories/Cook-%26-Bake/Staple-Foods/Plain-Rice/';
  online(0,'jasmine','Golden Diamond','Jasmine rice','Rice',rice,[['1 kg',58516],['2 kg',116412],['5 kg',262600]]);
  online(0,'basmati','Daawat','Traditional basmati rice','Rice',rice,[['1 kg',71864],['2 kg',143478]]);
  online(9,'ginger','Bigga','Ginger beer','Soft drinks','categories/Beverages/Sodas/',[['600 mL',14456],['2 L',36748]]);
  online(9,'kola','Bigga','Jamaica kola','Soft drinks','categories/Beverages/Sodas/',[['330 mL',10780],['2 L',36748]]);
  // Reference-only aisle. These bottles cannot be added to a grocery basket.
  const wn='brands/Wray-%26-Nephew.html', apple='brands/Appleton.html', wines='categories/Wine-Cellar/Wines/Red-Wines/';
  online(10,'red-label','Red Label','Red Label wine','Wine','brands/Red-Label.html',[['200 mL',34871],['750 mL',101790],['1.75 L',284461]]);
  online(10,'white-rum','Wray & Nephew','White rum','Rum',wn,[['200 mL',116839],['375 mL',219138],['750 mL',423259],['1 L',558657]]);
  online(10,'gold-rum','Appleton Estate','Signature','Rum',apple,[['200 mL',136651],['750 mL',455562],['1 L',592166]]);
  online(10,'reserve','Appleton Estate','8 Year Reserve','Rum',apple,[['200 mL',189956],['750 mL',712234],['1 L',906251]]);
  online(10,'brandy','Wray & Nephew','Jamaica brandy','Brandy',wn,[['200 mL',87558],['750 mL',328125]]);
  online(10,'gin','Wray & Nephew','Old Tom gin','Gin',wn,[['750 mL',328125]]);
  online(10,'cream','Wray & Nephew','Rum cream','Rum cream',wn,[['200 mL',49270],['750 mL',210356],['1 L',254478]]);
  online(10,'red-wine','Barefoot','Merlot','Wine',wines,[['750 mL',281975]]);
  online(10,'red-wine','Barefoot','Cabernet Sauvignon','Wine',wines,[['750 mL',281975]]);
  online(10,'sweet-wine','Amaranta','Sweet red','Wine',wines,[['750 mL',119465]]);
  online(10,'sweet-wine','Apothic','Dark red','Wine',wines,[['750 mL',499689]]);

  // Additional retail examples. Pack quantities are as listed, never a serving.
  const foska='brands/Foska.html', chips='brands/St-Marys.html',jerk='brands/Walkerswood.html';
  online(11,'foska','Foska','Oats','Oats',foska,[['185 g',15740],['225 g',19609],['400 g',34024],['800 g',66243]]);
  online(11,'porridge','Foska','Banana cornmeal porridge','Porridge',foska,[['60 g',21908]]);
  online(11,'porridge','Foska','Cinnamon cornmeal porridge','Porridge',foska,[['60 g',23847]]);
  online(11,'porridge','Foska','Original oatmeal porridge','Porridge',foska,[['74 g',23847]]);
  online(12,'banana-chips','St Mary’s','Banana chips','Banana chips',chips,[['71 g',22147],['142 g',43384]]);
  online(12,'breadfruit-chips','St Mary’s','Breadfruit chips','Breadfruit chips',chips,[['50 g',22292],['140 g',62447]]);
  online(12,'cassava-chips','St Mary’s','Lightly salted cassava chips','Cassava chips',chips,[['40 g',15356],['110 g',53513]]);
  online(12,'plantain-chips','St Mary’s','Lightly salted plantain chips','Plantain chips',chips,[['45 g',13894]]);
  online(13,'broccoli','Emborg','Broccoli florets','Frozen vegetables','brands/Emborg.html',[['450 g',88816]]);
  online(13,'broccoli','Emborg','Broccoli mix','Frozen vegetables','brands/Emborg.html',[['450 g',77652]]);
  online(13,'carrots','Emborg','Baby carrots','Frozen vegetables','brands/Emborg.html',[['900 g',114780]]);
  const frozenSeafood='categories/Frozen-Foods/Frozen-Seafood/';
  online(13,'fillets','Rainforest','Breaded fish fillets','Frozen seafood',frozenSeafood,[['400 g',127837]]);
  online(13,'nuggets','Rainforest','Fish nuggets','Frozen seafood',frozenSeafood,[['276 g',88208]]);
  online(13,'salmon','Pescatore','Alaska pink salmon','Frozen seafood',frozenSeafood,[['1 lb',226362]]);
  online(14,'ketchup','Grace','Tomato ketchup','Ketchup','categories/Specialty-Foods/Condiments/Ketchup/',[['385 g',29380],['632 g',45058]]);
  online(14,'jerk','Walkerswood','Mild jerk seasoning','Jerk seasoning',jerk,[['10 oz',57366]]);
  online(14,'pepper-sauce','Walkerswood','Hot Scotch bonnet sauce','Pepper sauce',jerk,[['5 oz',37336]]);
  online(7,'spice-bun','HTB','Spice bun','Bun','brands/HTB.html',[['12 oz',37960],['16 oz',54080],['28 oz',92040]]);
  online(4,'mince','Loose','Minced beef','Beef','categories/Fresh-Meats/Beef/',[['1 kg',175001]]);
  online(4,'ox','Loose','Oxtail (imported)','Beef','categories/Fresh-Meats/Beef/',[['1 kg',502861]]);
  const chicken='categories/Fresh-Meats/Poultry/Fresh-Chicken/';
  online(4,'leg','BD','Chicken leg quarters (T/P)','Chicken',chicken,[['1 kg',143866]]);
  online(4,'leg','CB','Chicken leg quarters (T/P)','Chicken',chicken,[['1 kg',134216]]);
  // Single catalogue entries can also appear in a related aisle.
  const related={fillets:5,nuggets:5,salmon:5,jerk:8,'pepper-sauce':8,'spice-bun':11};

  add(6,'condensed','Condensed milk','Betty sweetened · 6 × 395 g',[184900],0,'betty-sweetened-condensed-milk-6-units-395-g-0-87-lb-214480/214480');
  const aisleNames=['Grains','Tins','Provisions','Produce','Meat','Seafood','Dairy','Bakery','Cooking','Drinks','Wine & spirits','Breakfast','Snacks','Frozen','Sauces'];
  categories[7]='Bakery';categories.push('Wine & spirits','Breakfast & porridge','Snacks & chips','Frozen foods','Sauces & jerk seasoning');
  const aisleArt=['rice','baked','yam','tomato','chicken','saltfish','eggs','bread','food-oil','kola','red-label','foska','banana-chips','broccoli','jerk'];
  const format=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const make=(tag,text='',className='')=>{const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;return el};
  const action=(text,fn,cls='')=>{const b=make('button',text,cls);b.type='button';b.onclick=fn;return b};
  const printable=new Set(['red-small','red-label','red-large','white-small','white-flask','white-rum','gold-rum','reserve','brandy','gin','cream','red-wine','foska','spice-bun','jerk','ketchup','banana-chips','plantain-chips','breadfruit-chips','cassava-chips','ginger','kola','broccoli','carrots','fillets','salmon','nuggets','pepper-sauce','yam','potato','dasheen','cassava','banana','tomato','leafy','mango','chicken','meat','pepper','eggs','jasmine','basmati','saltfish','sugar','beef-tin','butter','baked','broad','sardines','tuna','vienna','condensed','flour','cornmeal','porridge','rice','leg','ox','mince','basket']);
  function artwork(name,size){
    if(name==='red-label')name=({'200 mL':'red-small','1.75 L':'red-large'})[size]||name;
    if(name==='white-rum')name=({'200 mL':'white-small','375 mL':'white-flask'})[size]||name;
    if(name==='sweet-wine')name='red-wine';
    const img=make('img');
    img.alt='';img.width=180;img.height=125;
    const path='assets/images/'+(printable.has(name)?'pantry/'+name+'.webp':name==='bread'||name.startsWith('food-')?name+'.svg':'pantry/'+name+'.svg');
    // Keep the shelf usable if a slow connection drops an illustration.
    let attempts=0;
    img.onerror=()=>{
      if(!img.isConnected)return;
      if(++attempts===1){
        setTimeout(()=>{if(img.isConnected)img.src=path+'?retry=1'},220);
        return;
      }
      img.onerror=null;
      const fallback=make('span',size||'','pack-fallback');
      fallback.setAttribute('aria-hidden','true');
      img.replaceWith(fallback);
    };
    img.src=path;
    return img;
  }
  function measurement(size){
    const m=size.match(/^(?:(\d+) × )?([\d.]+) (kg|g|mL|L|eggs|lb|oz|fruit|bunch)$/);
    if(!m)throw Error('Check pack size '+size);
    if(m[3]==='oz'&&size==='5 oz')return {amount:Number(m[2]),unit:'oz'};
    const amount=(m[1]||1)*m[2]*({g:.001,mL:.001,lb:.45359237,oz:.028349523125}[m[3]]||1);
    return {amount,unit:({g:'kg',mL:'L',lb:'kg',oz:'kg',eggs:'egg'}[m[3]]||m[3])};
  }
  const originalBrands=['National','Lasco','National','Grace','Lider','Catherine’s Peak','Eve','Grace','Bumble Bee','Brunswick','Eve','Grace','Kendel','Kendel','','Best Dressed','CB','Betty','Wata','Jamaica Gold','Worthy Park Estate','JF Mills','Indian Girl'];
  function simplify(text){return text.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9.]+/g,' ').trim()}
  const items=goods.map(([name,label,desc,art,prices,initial],i)=>{
    const group=groups[i],size=label.split(' · ').pop(),seller=web.get(i)||club.get(i);
    const brand=web.get(i)?.brand??originalBrands[i]??(club.has(i)&&label.includes(' · ')?label.split(' · ')[0].replace('Betty sweetened','Betty'):'');
    const kind=web.get(i)?.kind||({rice:'Rice',jasmine:'Rice',ginger:'Soft drinks',kola:'Soft drinks',sparkling:'Water',tomato:'Tomato',banana:'Banana',yam:'Yam',leafy:'Callaloo',potato:'Sweet potato',eggs:'Eggs',meat:'Beef',chicken:'Chicken',dasheen:'Dasheen'}[art]||name);
    const type=group===10?'bottle':club.has(i)?'club':web.has(i)?'online':prices.some(v=>v!==null)?'survey':'quote';
    const url=club.has(i)?'https://www.pricesmart.com/en-jm/product/'+seller.url:web.get(i)?.url||(type==='survey'?surveyUrl:'');
    const terms=simplify([name,label,desc,brand,kind,related[art]===5?'fish seafood':related[art]===8?'seasoning cooking':related[art]===11?'breakfast':'',categories[group],aisleNames[group],type==='club'?'PriceSmart member bulk':web.has(i)?'Loshusan':'',group===10?'alcohol liquor spirits':''].join(' '));
    return {i,name,label,art,group,prices,initial,size,brand,kind,type,url,terms,...measurement(size),fixed:seller?.price};
  });
  // Dynamic offers never flow into historical survey columns.
  const sampleCodes=['bread','milk','crackers','mackerel','lider','peak','corned','sardines',null,null,'vienna','butter','kendel','broad',null,'best','cb','betty','wata','dark','worthy','flour'];
  for(const t of items)t.code=sampleCodes[t.i]||(t.art==='foska'&&['225 g','400 g'].includes(t.size)?'oats'+parseInt(t.size,10):t.art==='ketchup'&&t.size==='385 g'?'ketchup':null);
  function listing(record){
    const {name,brand,size,store,group}=record;
    return {...record,i:items.length,kind:name,prices:Array(18).fill(null),initial:0,...measurement(size),terms:simplify([name,brand,size,store,categories[group],aisleNames[group]].join(' '))};
  }
  for(const entry of watch.online(data))items.push(listing(entry));
  const start=items.map(t=>t.initial);
  const ingredient=()=>location.hash.match(/^#pantry-([a-z]+)$/)?.[1];
  const pantry={rice:'rice',yam:'yellow yam',potato:'sweet potato',tomato:'tomato',callaloo:'callaloo',jerk:'jerk seasoning',bun:'spice bun',oil:'oil',carrot:'carrot'};
  const packNames={tomato:/tomato(?:es)?$/i,jerk:/jerk seasoning/i,oil:/^(?:vegetable|cooking) oil$/i};
  let fromRecipe='';
  let counts=Object.hasOwn(pantry,ingredient())?start.map(()=>0):start.slice(),shop=5,pair=[5,1],expanded=false,currency="JMD",budget=100000,cap=null,aisle=-1,page=0;
  const quotes=new Map(),pageSize=6;
  const outlets=[...root.querySelectorAll('[data-outlet]')];
  const wallet=one('#wallet'), ceiling=one('#ceiling'), branch=one('#branch'), search=one('#find-food'), fit=one('#fit');
  const typeBox=one('#food-type'),brandBox=one('#food-brand'),sizeBox=one('#food-size'),sort=one('#food-sort'),scope=one('#scope-food');
  const refine=one('#refine'),options=one('#food-options'),grid=one('.food-shelf'),paper=one('#food-paper'),board=one('.bottle-board');
  const detail=one('#pack-detail'),body=one('#pack-body');
  const order=one('#food-order'),area=one('#food-area'),more=one('#food-expand');
  const factor=()=>rates.buy[currency]||1, prefix=()=>symbols[currency];
  const jmd=c=>'J$'+format.format(c/100);
  const money=c=>prefix()+format.format(c/100/factor());
  const both=c=>currency!=='JMD'?money(c)+' · '+jmd(c):jmd(c);
  const unitPrice=(item,c)=>jmd(c/item.amount)+' / '+item.unit;
  const key=i=>shop+'-'+i;
  const value=t=>t.fixed??t.prices[shop]??quotes.get(key(t.i))??null;
  const chosen=()=>items.filter(t=>counts[t.i]>0);
  const count=()=>counts.reduce((a,b)=>a+b,0);
  function total(){
    const basket=chosen();
    return basket.some(t=>value(t)===null)?null:basket.reduce((sum,t)=>sum+counts[t.i]*value(t),0);
  }
  const missing=j=>chosen().filter(t=>t.prices[j]===null).map(t=>t.name);
  const bills=()=>shops.map((_,j)=>missing(j).length?null:chosen().reduce((sum,t)=>sum+counts[t.i]*t.prices[j],0));
  const adjustable=t=>t.fixed==null&&t.prices[shop]===null;
  const origin=t=>t.store?t.store:adjustable(t)?value(t)===null?'Needs a quote':'Your quote':t.type==='club'?'PriceSmart · Member':t.type==='survey'?shops[shop][0]:'Loshusan';
  function setShop(j){
    if(!pair.includes(j))pair[1-pair.indexOf(shop)]=j;
    shop=j;branch.value=j;expanded=false;page=0;refresh();
  }
  function controls(){
    for(const b of root.querySelectorAll('[data-currency]'))b.setAttribute('aria-pressed',String(b.dataset.currency===currency));
    wallet.value=Number((budget/100/factor()).toFixed(2));
    ceiling.value=cap==null?'':Number((cap/100/factor()).toFixed(2));
    one('#ceiling-label').textContent='Max per pack ('+prefix()+')';
    one('#currency').textContent=prefix();
    one('#hundred').textContent='Try '+symbols[currency==='JMD'?'USD':currency]+'100';
  }
  function changeCurrency(code){
    currency=code;controls();refresh();guide.paint();
  }
  const fxDay=watch.date(rates.date);
  const oldFX=!data?.fx||!data.checks.fx.ok||!watch.within(rates.date,5)||!watch.within(data.checks.fx.checked,1);
  one('#rate-heading').textContent='Jamaican dollars per unit · '+fxDay;
  for(const [code,name] of Object.entries({USD:'US dollar',CAD:'Canadian dollar',GBP:'British pound',EUR:'Euro'})){
    const option=action('',()=>{changeCurrency(code);one('#rate-info').open=false;wallet.focus()});
    option.append(make('span',name),make('b','J$'+rates.buy[code].toFixed(4)));one('#all-rates').append(option);
  }
  one('#rate-health').textContent=data?.fx?'Last successful check '+watch.date(data.checks.fx.checked)+'.':'Saved rate. No new rate was loaded.';
  function conversion(){
    const code=currency==='JMD'?'USD':currency;
    one('#converted-budget').textContent=currency==='JMD'?jmd(budget)+' ≈ US$'+format.format(budget/100/rates.buy.USD):money(budget)+' ≈ '+jmd(budget);
    one('#rate-mini').textContent=(oldFX?'Saved rate · ':'')+symbols[code]+'1 ≈ J$'+rates.buy[code].toFixed(4)+' · '+fxDay;
    one('#fx-note').textContent='BOJ buying rate · '+fxDay+' · Estimates exclude fees.';
  }
  function filterOptions(select,values,all){
    const current=select.value;
    select.replaceChildren(new Option(all,''));
    for(const v of new Set(values))if(v)select.add(new Option(v,v));
    if(values.includes(current))select.value=current;
  }
  function baseMatch(t){
    if(aisle===10)return t.type==='bottle';
    if(t.type==='report'&&!counts[t.i])return false;
    if(t.type==='bottle'||(aisle>=0&&t.group!==aisle&&related[t.art]!==aisle))return false;
    switch(scope.value){
      case 'basket':return counts[t.i]>0;
      case 'manual':return adjustable(t);
      case 'survey':return t.prices[shop]!==null;
      case 'club':return t.type==='club';
      case 'regular':return t.type!=='club';
      case 'online':return t.type==='online';
      case 'checked':return t.type==='checked';
      default:return true;
    }
  }
  function facets(){
    let base=items.filter(baseMatch);
    filterOptions(typeBox,base.map(t=>t.kind).sort(),'All types');
    base=base.filter(t=>!typeBox.value||t.kind===typeBox.value);
    filterOptions(brandBox,base.map(t=>t.brand).filter(s=>s!=='Loose').sort(),'All brands');
    base=base.filter(t=>!brandBox.value||t.brand===brandBox.value);
    filterOptions(sizeBox,base.sort((a,b)=>a.unit.localeCompare(b.unit)||a.amount-b.amount).map(t=>t.size),'All sizes');
    const used=[typeBox.value,brandBox.value,sizeBox.value,sort.value==='shelf'?'':sort.value,cap!==null?'cap':'',scope.value==='all'?'':scope.value].filter(Boolean).length;
    refine.textContent=used?'Filters ('+used+')':'Filters';
  }
  function match(){
    const terms=simplify(search.value).split(' ').filter(Boolean),bill=total();
    const max=fit.value==='left'?(bill===null?-1:budget-bill):fit.value==='budget'?budget:Infinity;
    const limit=Math.min(max,cap??Infinity);
    const list=items.filter(t=>baseMatch(t)&&(!typeBox.value||t.kind===typeBox.value)&&(!brandBox.value||t.brand===brandBox.value)&&(!sizeBox.value||t.size===sizeBox.value)
      &&(!packNames[fromRecipe]||packNames[fromRecipe].test(t.name))
      &&terms.every(term=>term==='rice'?/\brice\b/.test(t.terms):t.terms.includes(term)||t.terms.replaceAll(' ','').includes(term))
      &&(limit===Infinity||(value(t)!==null&&value(t)<=limit)));
    if(sort.value==='az')list.sort((a,b)=>a.name.localeCompare(b.name));
    if(['low','high'].includes(sort.value))list.sort((a,b)=>value(a)===null?Number(value(b)!==null):value(b)===null?-1:(value(a)-value(b))*(sort.value==='low'?1:-1));
    if(sort.value==='shelf'&&aisle!==10){
      // Keep the three starter items together and show different aisles on page one.
      const featured=['bread','food-milk','food-crackers','banana-chips','yam','foska'];
      const priority=t=>value(t)===null?100:aisle===-1&&featured.includes(t.art)?featured.indexOf(t.art):99;
      list.sort((a,b)=>priority(a)-priority(b));
      if(aisle===-1&&!search.value&&!typeBox.value&&!brandBox.value&&!sizeBox.value&&list.length>5){
        const found=new Set();
        const first=list.filter(t=>{if(priority(t)===100||found.has(t.art))return false;found.add(t.art);return true}).slice(0,pageSize);
        return first.concat(list.filter(t=>!first.includes(t)));
      }
    }
    return list;
  }
  const artButtons=new Map();
  for(const a of [-1,11,0,1,2,3,4,5,6,7,12,13,8,14,9,10]){
    const b=action('',()=>pick(a));
    b.setAttribute('aria-label',a<0?'All groceries':categories[a]);
    b.append(artwork(a<0?'basket':aisleArt[a]),make('span',a<0?'All food':aisleNames[a]));
    artButtons.set(a,b);one('#food-aisles').append(b);
  }
  function resetFilters(){
    fromRecipe='';
    typeBox.value=brandBox.value=sizeBox.value=search.value=ceiling.value='';
    cap=null;sort.value='shelf';fit.value='any';scope.value='all';page=0;
  }
  function pick(a){
    fromRecipe='';
    aisle=a;page=0;search.value=typeBox.value=brandBox.value=sizeBox.value='';
    if(a===10)scope.value='all';
    if(scope.value==='basket'&&!chosen().some(t=>t.group===a||a===-1))scope.value='all';
    for(const b of [scope,branch])b.parentElement.hidden=a===10;
    for(const [j,b] of artButtons)b.setAttribute('aria-pressed',String(a===j));
    board.hidden=a!==10;paper.hidden=a===10;
    one('#empty-first').hidden=a===10;
    one('#find-food').setAttribute('aria-label',a===10?'Search bottles by name, brand or size':'Search groceries by name, brand or size');
    one('#till-view').textContent=a===10?'Grocery receipt':'View receipt';
    one('.food-market').classList.toggle('reference',a===10);
    refresh();
  }
  function showOptions(open){
    options.hidden=!open;
    refine.setAttribute('aria-expanded',String(open));
  }
  function showShelf(){
    const el=one('.food-filters');el.scrollIntoView({block:'start',behavior:'instant'});
  }
  function resetFocus(){
    const target=one('.food-item .pack-picture')||one('#food-empty button');
    if(target)target.focus({preventScroll:true});
  }
  function adjust(t,delta){
    const next=counts[t.i]+delta;
    if(next<0||next>99||t.type==='bottle')return;
    counts[t.i]=next;refresh(t.name+' × '+next+'. ');
    const btn=grid.querySelector('[data-product="'+t.i+'"] .food-steps button:'+(delta===1?'last-child':'first-child'));
    if(btn?.isConnected&&window.islandMotion?.current()&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const art=btn.closest('.food-item')?.querySelector('.pack-picture :is(svg,img)');
      art?.animate([{transform:'translateY(0)'},{transform:'translateY(-7px) rotate(4deg)'},{transform:'translateY(0)'}],{duration:250});
    }
  }
  function packImage(t){
    const btn=action('',()=>openDetail(t),'pack-picture');
    btn.setAttribute('aria-label','Price details for '+t.name+', '+t.label);
    btn.setAttribute('aria-haspopup','dialog');
    btn.style.setProperty('--tint',['#ffca62','#ec9473','#d7b888','#acd28b','#ffac89','#85c9ca','#94cbd5','#f4c478','#f3ca54','#83cfc1','#edbcab','#ffcd42','#f9bc58','#9cd5d2','#f09f74'][t.group]);
    const art=artwork(t.art,t.size);
    if(t.type==='bottle')art.style.height=(67+Math.sqrt(t.amount)*31)+'%';
    btn.append(art);return btn;
  }
  function card(t){
    const el=make('article','','food-item'),n=counts[t.i],c=value(t);
    el.dataset.product=t.i;el.classList.toggle('picked',n>0);
    const photo=packImage(t);
    const cost=make('b',c===null?'No verified price yet':money(c),'pack-cost');
    if(c===null)cost.classList.add('no-price');
    if(currency!=='JMD'&&c!==null)cost.append(make('small',jmd(c)));
    const size=make('span',t.label,'pack-label');
    const line=make('small',c===null?'Enter the full pack price':unitPrice(t,c),'pack-unit');
    const tag=make('span',c===null?shops[shop][0]+' · quote':origin(t),'pack-tag');
    el.append(photo,tag,make('h4',t.name),size,cost,line);
    if(t.type==='bottle'){
      el.append(action('See prices',()=>openDetail(t),'price-more'));
    }else{
      const steps=make('div','','food-steps');
      for(const d of [-1,1]){
        const b=action(d===1?'+':'−',()=>adjust(t,d));
        b.setAttribute('aria-label',(d===1?'Add one ':'Remove one ')+t.name+' '+t.label);
        b.setAttribute('aria-disabled',String(n+d<0||n+d>99));
        if(d===1)steps.append(make('span',String(n)));steps.append(b);
      }
      el.append(steps,action(adjustable(t)?c===null?'Enter quote':'Edit quote':t.type==='survey'?'Compare shops':'See prices',()=>openDetail(t),'price-more'));
    }
    return el;
  }
  function drawShelf(list){
    const last=Math.max(0,Math.ceil(list.length/pageSize)-1);
    page=Math.min(last,Math.max(0,page));
    const shown=list.slice(page*pageSize,(page+1)*pageSize);
    const active=document.activeElement,oldCard=active?.closest('.food-item');
    const controlIndex=oldCard?[...oldCard.querySelectorAll('button')].indexOf(active):-1;
    grid.replaceChildren(...shown.map(card));
    one('#food-empty').hidden=!!list.length;
    if(!list.length)one('#food-empty p').textContent=fit.value==='left'&&total()===null?'One price is missing. Open your receipt to fill it in before checking what’s left.':fit.value==='left'&&total()>budget?'You’re already over budget. Remove an item or change your budget.':fit.value!=='any'||cap!==null?'No matching full pack fits at a known price. Try a different size or raise the limit.':'No matches here. Try another aisle or clear the filters.';
    if(oldCard){
      const restored=grid.querySelector('[data-product="'+oldCard.dataset.product+'"]')?.querySelectorAll('button')[controlIndex];
      if(restored)restored.focus({preventScroll:true});else resetFocus();
    }
    one('#prior').disabled=page===0;one('#later').disabled=page===last;
    one('.pages').hidden=!last;
    one('#page-label').textContent='Page '+(page+1)+' of '+(last+1);
    const caption=aisle<0?'Groceries':categories[aisle];
    const priced=list.filter(t=>value(t)!==null);
    one('#range-food').textContent=caption+' · '+list.length+(aisle===10?' bottle':' item')+(list.length===1?'':'s');
    const range=one('#pack-range');
    range.hidden=!priced.length;
    const costs=priced.map(value),low=Math.min(...costs),high=Math.max(...costs);
    range.textContent=priced.length?(priced.length<list.length?priced.length+' priced · ':'')+money(low)+(high>low?' – '+money(high):'')+(aisle===10?' per bottle':' per pack'):'';
    range.onclick=()=>openRange(priced,caption);
    one('#empty-first').hidden=aisle===10||!count();
    one('#clear-filters').hidden=!(search.value||fit.value!=='any'||refine.textContent.includes('('));
    one('#bottle-types').hidden=aisle!==10;
    const bottleTypes=['','Wine','Rum','Rum cream','Gin','Brandy'];
    if(aisle===10)one('#bottle-types').replaceChildren(...bottleTypes.map(title=>{
      const chip=action(title||'All bottles',()=>{typeBox.value=title;brandBox.value=sizeBox.value='';search.value='';page=0;refresh();one('#bottle-types').children[bottleTypes.indexOf(title)].focus({preventScroll:true})});
      chip.setAttribute('aria-pressed',String(typeBox.value===title));return chip;
    }));
    one('#find-food').placeholder=aisle===10?'Search rum, wine or a brand':'Search food or brand';
    one('#source-line').textContent=aisle===10?'Adults · Price guide only. Loshusan online, checked 18 Dec 2026. Select a bottle to compare sizes.':[
      shown.some(t=>t.type==='survey')?stores[shop]+' · CAC, 3–4 Aug 2026':'',
      ...new Set(shown.filter(t=>t.store).map(t=>(t.type==='checked'?t.store+' · ':'CAC · ')+t.day)),
      shown.some(t=>t.type==='online')?'Loshusan online · 18 Dec 2026':'',
      shown.some(t=>t.type==='club')?'PriceSmart South Camp · membership, 18 Dec 2026':'',
      shown.some(adjustable)?'Personal quotes stay in this tab':''
    ].filter(Boolean).join('  /  ');
    if(aisle===10)displayRanges(list);
    if(aisle!==10&&/\b(wine|liquor|spirits?|appleton|wray|rum|brandy|gin)\b/.test(simplify(search.value))){
      one('#source-line').append(action('Open the wine & spirits price guide',()=>pick(10),'price-more'));
    }
  }
  function openRange(priced,caption){
    const title=make('h4',caption);title.id='pack-title';
    body.replaceChildren(title,make('p',aisle===10?'Bottle prices at Loshusan. Compare the cost per litre for similar varieties.':'Full prices in this selection, including any personal quotes and member packs shown. Sizes and products vary. Compare the cost per unit for similar products.'));
    const rows=priced.slice().sort((a,b)=>value(a)-value(b)).map(t=>({
      label:t.name+' · '+t.label,price:value(t),
      unit:unitPrice(t,value(t))+' · '+origin(t)+(adjustable(t)?'':t.store?' · '+t.day:t.type==='survey'?' · 3–4 Aug 2026':' · 18 Dec 2026')
    }));
    compareRows('Lowest to highest',rows);
    detail.showModal();detail.scrollTop=0;
  }
  function displayRanges(list){
    board.replaceChildren(make('span','Loshusan · 18 Dec 2026','costs-tag'),make('h4','By brand'),make('p','Bottle prices in this selection. Sizes and varieties differ.'));
    const brands=[...new Set(list.map(t=>t.brand))];
    for(const name of brands){
      const subset=list.filter(t=>t.brand===name),prices=subset.map(value);
      const low=Math.min(...prices),high=Math.max(...prices);
      const range=action('',()=>{brandBox.value=brandBox.value===name?'':name;page=0;refresh();showShelf()},'brand-range');
      range.append(make('b',name),make('span',money(low)+(high>low?' – '+money(high):'')),make('small',[...new Set(subset.sort((a,b)=>a.amount-b.amount).map(t=>t.size))].join(' · ')));
      range.setAttribute('aria-pressed',String(brandBox.value===name));board.append(range);
    }
    if(!brands.length)board.append(make('p','No prices for this combination.'));
  }
  function compareRows(title,rows,hint=''){
    body.append(make('h5',title));
    if(hint)body.append(make('p',hint));
    const max=Math.max(...rows.map(r=>r.price));
    for(const {label,price,unit,selected} of rows){
      const line=make('div','','price-strip');
      if(selected)line.classList.add('current-price');
      line.append(make('span',label),make('b',both(price)));
      const bar=make('div');bar.setAttribute('aria-hidden','true');bar.style.setProperty('--bar',price/max*100+'%');
      line.append(bar);
      if(unit)line.append(make('small',unit));
      body.append(line);
    }
  }
  function openDetail(t){
    body.replaceChildren();
    const header=make('div','','pack-head'),text=make('div'),name=make('h4',t.name);
    name.id='pack-title';text.append(make('small',origin(t)),name,make('span',t.label),make('b',value(t)===null?'No verified price yet':both(value(t))));
    if(value(t)!==null)text.append(make('small',unitPrice(t,value(t))));
    header.append(artwork(t.art,t.size),text);body.append(header,make('small','Illustration · Packaging may vary','art-credit'));
    if(adjustable(t)){
      const form=make('form','','quote-entry'),label=make('label','Your full price in J$'),input=make('input'),save=make('button','Save quote');
      input.type='number';input.required=true;input.min='.01';input.step='.01';input.max=10000000;input.inputMode='decimal';
      if(value(t)!==null)input.value=value(t)/100;
      label.append(input);save.type='submit';form.append(label,save);
      form.onsubmit=e=>{e.preventDefault();quotes.set(key(t.i),Math.round(input.valueAsNumber*100));detail.close();refresh('Personal quote saved. ')};
      body.append(make('p','For '+stores[shop]+' only. This entry stays in your tab, outside the survey comparison.'),form);
      if(value(t)!==null)body.append(action('Remove my quote',()=>{quotes.delete(key(t.i));detail.close();refresh()},'price-more'));
    }
    if(t.store)body.append(make('p',t.type==='report'?'CAC · '+t.day+' · Surveyed price at this branch.':t.store+' · Checked '+t.day+'. Posting date unknown. Price and stock can change.'));
    if(guide.pricesFor(t.code,t.type==='checked')){
      const check=action(t.type==='checked'?'Online price history':'Explore survey prices',()=>{detail.close();guide.open(t.code,t.type==='checked')},'price-more');
      body.append(check);
    }
    if(t.type==='survey'){
      const rows=t.prices.map((price,j)=>({price,label:stores[j],selected:j===shop})).filter(r=>r.price!==null).sort((a,b)=>a.price-b.price);
      compareRows('Same pack · '+rows.length+' shops',rows,'CAC · 3–4 Aug 2026. '+both(rows[0].price)+' to '+both(rows[rows.length-1].price)+' in this sample.');
    }
    if(web.has(t.i)){
      const same=items.filter(u=>web.has(u.i)&&u.name===t.name&&u.brand===t.brand).sort((a,b)=>a.amount-b.amount);
      if(same.length>1)compareRows(t.type==='bottle'?'Compare bottle sizes':'Compare pack sizes',same.map(u=>({label:u.size,price:value(u),unit:unitPrice(u,value(u)),selected:t===u})),'Full price by size at Loshusan. Compare the unit cost below each bar.');
      if(t.type==='bottle'){
        const others=items.filter(u=>u.type==='bottle'&&u.kind===t.kind&&u.size===t.size).sort((a,b)=>value(a)-value(b));
        if(others.length>1)compareRows('Same size · '+t.size,others.map(u=>({label:u.brand+' · '+u.name,price:value(u),selected:t===u})),'Different varieties. Price information only.');
      }
      body.append(make('p','Loshusan online · Checked 18 Dec 2026. Posting date unknown. Prices may differ in store.'+(t.brand==='Loose'?' Approximate cost for the weight or bunch shown.':'')));
    }
    if(t.art==='condensed'&&t.brand==='Betty'){
      const single=items.find(u=>u.art==='condensed'&&u.type==='survey'),pack=items.find(u=>u.art==='condensed'&&u.type==='club');
      if(single.prices[shop]!==null)compareRows('Price per 395 g tin',[
        {price:single.prices[shop],label:stores[shop],unit:'Single tin · CAC, 3–4 Aug 2026'},
        {price:pack.fixed/6,label:'PriceSmart South Camp',unit:'6 tins · '+both(pack.fixed)+' · membership, 18 Dec 2026'}
      ],'Two dates and two pack sizes. Membership fees excluded.');
    }
    if(t.type==='club')body.append(make('p','PriceSmart South Camp · Membership pack checked 18 Dec 2026. Posting date unknown. Full pack cost excludes membership. Stock can change.'));
    if(t.url){
      const link=make('a',t.type==='club'?'PriceSmart listing':t.type==='checked'?t.store+' listing':['survey','report'].includes(t.type)?'CAC survey (PDF)':'Loshusan price source');
      link.href=t.url;link.target='_blank';link.rel='noopener noreferrer';body.append(link);
    }
    detail.showModal();detail.scrollTop=0;
  }
  one('#close-pack').onclick=()=>detail.close();
  function receipt(bill,totals){
    const lines=one('#food-lines'),basket=chosen();
    lines.replaceChildren();
    for(const t of basket){
      const n=counts[t.i],c=value(t),line=make('li'),label=make('span',n+' × '+t.name);
      label.append(make('small',t.label+' · '+origin(t)));
      const remove=action('−',()=>{const i=[...lines.children].indexOf(line);counts[t.i]--;refresh();(lines.children[i]?.querySelector('button')||one('#food-reset')).focus({preventScroll:true})});
      remove.setAttribute('aria-label','Remove one '+t.name+' '+t.label+' from receipt');
      const amount=make('b',c===null?'':money(n*c));
      if(currency!=='JMD'&&c!==null)amount.append(make('small',jmd(n*c)));
      if(adjustable(t))amount.append(action(c===null?'Enter quote':'Edit',()=>openDetail(t),'quote-link'));
      line.append(remove,label,amount);lines.append(line);
    }
    if(!basket.length)lines.append(make('li','Use + to add a pack.'));
    const hasSurvey=basket.some(t=>t.type==='survey'&&!adjustable(t)),hasOnline=basket.some(t=>t.type==='online'),hasClub=basket.some(t=>t.type==='club');
    one('#food-store').textContent=[hasSurvey?stores[shop]:'',hasOnline?'Loshusan':'',hasClub?'PriceSmart':'',...new Set(basket.filter(t=>t.store).map(t=>t.store))].filter(Boolean).join(' + ')||'My basket';
    one('.food-day').textContent=[hasSurvey?'CAC · 3–4 Aug 2026':'',hasOnline||hasClub?'Online · 18 Dec 2026':'',...new Set(basket.filter(t=>t.store).map(t=>(t.type==='report'?'CAC · ':t.store+' · ')+t.day)),basket.some(adjustable)?'Personal entries':''].filter(Boolean).join(' / ');
    const other=pair[1-pair.indexOf(shop)],compare=totals[other];
    const msg=bill===null?'Fill in the missing prices to see your total.':!basket.length?'Choose a product to begin.':totals[shop]===null?'Online packs and personal quotes stay outside the 18-shop survey.':compare===null?'No matching basket at '+stores[other]+'.':compare===bill?'Same total at both shops.':money(Math.abs(compare-bill))+(bill<compare?' less':' more')+' than at '+stores[other]+'.';
    one('.food-diff').textContent=msg;
    outlets.forEach((btn,j)=>{
      const i=pair[j];
      btn.setAttribute('aria-pressed',String(i===shop));
      btn.querySelector('span').replaceChildren(shops[i][0],make('small',shops[i][1]));
      btn.querySelector('b').textContent=totals[i]===null?'No match':money(totals[i]);
    });
    one('.food-switch').hidden=basket.some(t=>t.type!=='survey');
  }
  function refresh(note=''){
    const bill=total(),totals=bills(),left=bill===null?null:budget-bill;
    const due=left===null?'Missing price':left<0?'Over budget':left===0?'Exact spend':'Left';
    const remain=left===null?'—':money(Math.abs(left)),invoice=bill===null?'No total':both(bill);
    branch.value=shop;
    one('#food-title em').textContent=prefix()+Number((budget/100/factor()).toFixed(2)).toLocaleString('en-US',{maximumFractionDigits:2});
    one('#bill-meter').textContent=count()+(count()===1?' item':' items')+' · '+(bill===null?'Missing price':money(bill)+' spent · '+remain+(left<0?' over':' left'));
    one('.till-meter i').style.width=(bill===null?0:budget?Math.min(100,bill/budget*100):bill?100:0)+'%';
    root.classList.toggle('food-over',left<0);
    root.style.setProperty('--spent',one('.till-meter i').style.width);
    one('.food-wallet span').textContent=count()+' '+(count()===1?'item':'items')+' · '+due;
    one('.food-wallet strong').textContent=remain;
    one('#food-total').textContent=invoice;
    one('.food-due strong').textContent=due;
    one('.food-due b').textContent=left===null?'—':both(Math.abs(left));
    conversion();facets();drawShelf(match());receipt(bill,totals);
    one('#food-status').textContent=note+'Total '+invoice+'. '+due+' '+remain+'.';
    rank(totals);
  }
  function rank(totals) {
    const table=one('#food-rows');
    if(chosen().some(t=>t.type!=='survey'||quotes.has(key(t.i)))){
      table.replaceChildren();more.hidden=true;one('#food-guide').hidden=true;
      one('#food-scope').textContent='This basket includes items outside the survey. Compare a basket of survey products only.';
      return;
    }
    const eligible=shops.map((_,i)=>i).filter(i=>!area.value||areaOf(i)===area.value);
    const priced=eligible.filter(i=>totals[i]!==null);
    const missingPrice=eligible.filter(i=>totals[i]===null);
    const byName=(a,b)=>stores[a].localeCompare(stores[b]);
    const sort=order.value;
    priced.sort(sort==='name'?byName:(a,b)=>(sort==='high'?-1:1)*(totals[a]-totals[b])||byName(a,b));
    const n=priced.length;
    const empty=counts.every(c=>!c);
    table.replaceChildren();
    const listed=empty?[]:priced.concat(missingPrice.sort(byName));
    const best=Math.min(...priced.map(i=>totals[i]));
    const intro=n+' of '+eligible.length+' shops had prices for your whole basket.';
    one('#food-scope').textContent=empty?'Your basket is empty. Add something to compare.':intro+(n?' Lowest in this sample '+money(best)+'.':' Choose a different area or change your basket.');
    one('#food-guide').hidden=empty||!n;
    const limit=4;
    const shown=expanded?listed:listed.slice(0,limit);
    for(const i of shown){
      const complete=totals[i]!==null;
      const row=make(complete?'button':'div');
      const name=make('span'),place=make('small',shops[i][1]+' · '+areaOf(i));
      name.append(make('b',shops[i][0]),place);
      row.append(name);
      if(complete){
        row.type='button';
        row.setAttribute('aria-pressed',String(shop===i));
        const amount=make('span');
        const note=totals[i]>budget?money(totals[i]-budget)+' over':totals[i]<budget?money(budget-totals[i])+' left':'Exact spend';
        amount.append(make('b',money(totals[i])),make('small',note));
        row.append(amount);
        row.addEventListener('click',()=>{
          setShop(i);
          paper.tabIndex=-1;paper.focus({preventScroll:true});paper.scrollIntoView({block:'start'});
        });
      }else{
        const gap=make('span','No quote for '+missing(i).join(', '));
        row.append(gap);
      }
      table.append(row);
    }
    more.hidden=listed.length<=limit;
    more.textContent=expanded?'Show fewer shops':'See all '+listed.length+' shops';
    more.setAttribute('aria-expanded',String(expanded));
  }
  for(const b of root.querySelectorAll('[data-currency]'))b.onclick=()=>changeCurrency(b.dataset.currency);
  wallet.oninput=()=>{
    if(!wallet.validity.valid){wallet.setAttribute('aria-invalid','true');return}
    wallet.removeAttribute('aria-invalid');budget=Math.round(wallet.valueAsNumber*100*factor());page=0;refresh();
  };
  wallet.onblur=()=>{if(!wallet.validity.valid){controls();wallet.removeAttribute('aria-invalid')}};
  ceiling.oninput=()=>{
    if(!ceiling.validity.valid){ceiling.setAttribute('aria-invalid','true');return}
    ceiling.removeAttribute('aria-invalid');cap=ceiling.value===''?null:Math.round(ceiling.valueAsNumber*100*factor());page=0;refresh();
  };
  ceiling.onblur=()=>{if(!ceiling.validity.valid){controls();ceiling.removeAttribute('aria-invalid')}};
  function hundred(code){budget=Math.round(10000*rates.buy[code]);page=0;changeCurrency(code)}
  one('#hundred').onclick=()=>hundred(currency==='JMD'?'USD':currency);
  refine.onclick=()=>showOptions(options.hidden);
  one('#apply-food').onclick=()=>{showOptions(false);refine.focus({preventScroll:true});showShelf()};
  one('#clear-filters').onclick=()=>{resetFilters();refresh();search.focus({preventScroll:true})};
  one('#food-empty button').onclick=()=>{resetFilters();refresh();search.focus()};
  stores.forEach((s,i)=>branch.add(new Option(s,i)));
  branch.onchange=()=>setShop(+branch.value);
  for(const input of [search,fit,scope,typeBox,brandBox,sizeBox,sort])input.oninput=()=>{if(input===search)fromRecipe='';page=0;refresh()};
  for(const id of ['prior','later'])one('#'+id).onclick=()=>{page+=id==='prior'?-1:1;refresh();showShelf();resetFocus()};
  for(const link of root.querySelectorAll('a[href="#food-lines"]'))link.onclick=e=>{
    e.preventDefault();guide.show(false);if(aisle===10)pick(-1);
    paper.tabIndex=-1;paper.focus({preventScroll:true});paper.scrollIntoView({block:'start'});
  };
  outlets.forEach((btn,i)=>btn.onclick=()=>setShop(pair[i]));
  more.onclick=()=>{
    expanded=!expanded;rank(bills());
    const anchor=expanded?one('#food-rows').children[4]:one('#food-ranking');
    const target=anchor?.matches('button')?anchor:order;
    target.focus({preventScroll:true});
    (anchor||order).scrollIntoView({block:'nearest'});
  };
  for(const control of [area,order])control.onchange=()=>rank(bills());
  one('#empty-first').onclick=one('#food-clear').onclick=()=>{counts.fill(0);page=0;refresh('Basket cleared. ')};
  one('#food-reset').onclick=()=>{
    counts=start.slice();shop=5;pair=[5,1];expanded=false;area.value='';order.value='low';
    resetFilters();showOptions(false);budget=100000;currency='JMD';one('#currency').textContent='J$';controls();pick(-1);
  };
  const deepLinks={wine:10,breakfast:11,snacks:12,frozen:13,sauces:14,produce:3,grains:0,meat:4,tins:1,provisions:2,seafood:5,dairy:6,bakery:7,cooking:8,drinks:9};
  const guide=watch.mount(data,{both,money,jmd,artwork,
    add(r){
      let t=items.find(t=>t.store===r.shop&&t.code===r.id&&t.day===watch.span(r.current));
      if(!t){
        const {group,art,name,brand,size,label}=r;
        t=listing({group,art,name,brand,size,label,store:r.shop,code:r.id,day:watch.span(r.current),type:'report',fixed:r.current.price,url:r.current.url});
        items.push(t);start.push(0);counts.push(0);
      }
      adjust(t,1);
    },
    returnToShelf(){if(aisle===10)pick(-1);one('#shelf-tab').focus({preventScroll:true});one('#food-mode').scrollIntoView({block:'start'})}
  });
  const route=params.get('aisle');
  controls();pick(Object.hasOwn(deepLinks,route)?deepLinks[route]:-1);
  // Public ingredient links only. A search must never add products to the basket.
  function kitchenShelf(){
    const code=ingredient();
    if(!Object.hasOwn(pantry,code))return;
    guide.show(false);resetFilters();pick(-1);
    fromRecipe=code;
    search.value=pantry[code];
    refresh();
    requestAnimationFrame(()=>{search.focus({preventScroll:true});search.scrollIntoView({block:'center'})});
  }
  function shelfRoute(){
    if(location.hash==='#online-changes'||location.hash==='#price-changes'){
      guide.show(true);
      if(data&&location.hash==='#online-changes')one('#retail-view').click();
      one('#food-mode').scrollIntoView({block:'start'});
    }else if(location.hash==='#food-shop')guide.show(false);
    else kitchenShelf();
  }
  const requested=params.get('currency')?.toUpperCase();
  if(requested&&Object.hasOwn(rates.buy,requested))hundred(requested);
  if(params.get('view')==='changes')guide.show(true);
  if(params.get('view')==='oats'&&data)guide.open('oats400',true);
  one('.food-stage').hidden=false;
  window.addEventListener('hashchange',shelfRoute);
  shelfRoute();
})();