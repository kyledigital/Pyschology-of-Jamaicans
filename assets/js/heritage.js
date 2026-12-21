(() => {
 const rows = window.originRows, byId = id => document.getElementById(id);
 const keys = ['Black','Chinese','Mixed','East Indian','White','Other','Not reported'];
 const colors = ['#135751','#dd8346','#c24430','#eebd48','#8366a4','#496490','#80766a'];
 const number = value => value.toLocaleString('en-US');
 const slug = name => name.toLowerCase().replaceAll('.','').replaceAll(' ','-');
 const pct = value => value.toFixed(2)+'%';
 const picker = byId('place');
 const query = new URLSearchParams(location.search);
 let parish = Math.max(0,rows.findIndex(r=>slug(r[0])===query.get('parish')));
 let category = keys.findIndex(k=>slug(k)===query.get('origin'));
 if(category===-1)category=0;
 const share = (row,i=category) => 100*row[i+2]/row[1];
 const order = [0,2,3,1,4,5,6];
 const buttons = order.map(i => {
   const btn = document.createElement('button');
   btn.type = 'button';
   btn.style.setProperty('--swatch',colors[i]);
   btn.setAttribute('aria-controls','comparison');
   btn.innerHTML = `<b>${keys[i]}</b><span></span><strong></strong>`;
   btn.onclick = e => {
     category=i;
     display(true);
     if(e.detail && innerWidth<=800)byId('comparison').scrollIntoView({block:'start',behavior:'instant'});
   };
   byId('groups').append(btn);
   return btn;
 });
 const regions = rows.map(([place],i) => {
   picker.add(new Option(place,i));
   if(i===0)return;
   const btn = document.createElement('button');
   btn.type='button';
   btn.innerHTML = `<span>${place}</span><i aria-hidden="true"></i><b></b>`;
   btn.onclick=e=>{
     parish=i;display(true);
     if(e.detail && byId('finding').getBoundingClientRect().top<0)
       byId('comparison').scrollIntoView({block:'start',behavior:'instant'});
   };
   byId('parishes').append(btn);
   return btn;
 });
 picker.onchange=()=>{parish=Number(picker.value);display(true)};
 function display(update){
   const row=rows[parish], base=share(rows[0]), name=keys[category];
   picker.value=parish;
   byId('count').textContent=number(row[1]);
   byId('strip').replaceChildren();
   const each=share(row)*100;
   byId('ratio').textContent=row[0]+' · About '+number(Math.round(each))+' in every 10,000 in the table '+(category===6?'had no reported ethnic origin.':'were recorded as “'+name+'”.');
   const cloth=byId('cloth');
   cloth.style.setProperty('--tone',colors[category]);
   cloth.replaceChildren(...Array.from({length:100},(_,i)=>{
     const cell=document.createElement('i');
     cell.style.setProperty('--fill',Math.max(0,Math.min(100,each-i*100))+'%');
     return cell
   }));
   if(window.islandMotion?.current()&&!matchMedia('(prefers-reduced-motion:reduce)').matches)cloth.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:400,easing:'ease-out'});
   cloth.title='100 squares represent the table total. Colour shows the selected share.';
   buttons.forEach((btn,j)=>{
     const i=order[j],part=document.createElement('span');
     part.style.cssText=`width:${share(row,i)}%;background:${colors[i]}`;
     byId('strip').append(part);
     btn.setAttribute('aria-pressed',String(category===i));
     btn.children[1].textContent=number(row[i+2]);
     btn.children[2].textContent=pct(share(row,i));
   });
   const high=Math.max(...rows.map(r=>share(r)));
   const scale=[.1,.25,.5,1,2,3,5,10,15,20,50,100].find(x=>x>=high);
   byId('end').textContent=`0 to ${scale}%`;
   byId('group').textContent=name;
   // These are reading suggestions, not identities assigned to anyone in the table.
   const links = ['african','chinese','family','indian','german'];
   const story = byId('story-'+links[category]);
   const link = byId('origin-link');
   link.href = story ? '#'+story.id : '#stories';
   link.querySelector('b').textContent = story ? story.querySelector('h3').textContent : 'Explore all nine origin stories';
   link.querySelector('small').textContent = story ? 'One story to read' : 'Beyond the census';
   link.querySelector('i').classList.toggle('origin-family',!!story);
   link.querySelector('i').style.setProperty('--scene', story?.dataset.family || '0 0');
   byId('ref').textContent=`Jamaica overall · ${pct(base)}`;
   byId('comparison').style.setProperty('--national',100*base/scale+'%');
   byId('finding').textContent=parish?
    `${row[0]} · ${number(row[category+2])} people (${pct(share(row))}) in “${name}”, compared with ${pct(base)} nationally.`:
    `Jamaica · ${number(row[category+2])} people (${pct(base)}) in “${name}”. Choose a parish to compare.`;
   regions.forEach((btn,i)=>{
     if(!i)return;
     const p=share(rows[i]);
     btn.setAttribute('aria-pressed',String(i===parish));
     btn.style.setProperty('--share',100*p/scale+'%');
     btn.lastElementChild.textContent=pct(p);
   });
   if(update){
     const url=new URL(location.href);
     url.searchParams.set('parish',slug(row[0]));
     url.searchParams.set('origin',slug(name));
     url.hash='breakdown';
     history.replaceState(history.state,'',url);
   }
 }
 const dates=[
 ['07 Sep 1919','Kingston','Miss Lou was born here. Hear Louise Bennett-Coverley turn a pause into part of a story.','archive','Watch Miss Lou','folklore.html#miss-lou','the-hon-louise-bennett-coverley-has-died/'],
 ['10 May 1845','Old Harbour Bay','The first group of indentured workers from India arrived to work on sugar plantations. What would their journey look like on a map?','boat','Read the story','#story-indian','india-hails-jamaica-for-honouring-diaspora-contribution/'],
 ['01 Aug 1838','Emancipation','People gathered in churches and town centres to celebrate full freedom after slavery and apprenticeship. Meet the people who fought for it.','ridge','National Heroes','#heroes','information/emancipation-stalwarts/'],
 ['06 Aug 1962','Independence','Jamaica became independent. Think about the everyday objects a new country needs, right down to a passport.','gold','Explore the island','alive/','information/independence/']
 ];
 function date(n){
   const [label,title,copy,art,link,path,source]=dates[n];
   byId('stamp-art').src='assets/finds/'+art+'.svg';
   byId('date-label').textContent=label;byId('date-title').textContent=title;byId('date-copy').textContent=copy;
   byId('date-jump').textContent=link;byId('date-jump').href=path;
   byId('date-credit').href='https://jis.gov.jm/'+source;
   [...byId('datetabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)))
 }
 dates.forEach(([label],i)=>{const btn=document.createElement('button');btn.textContent=label;btn.onclick=()=>date(i);byId('datetabs').append(btn)});
 date(0);
 display(false);
 document.querySelector('.ledger').hidden=false;
})();
