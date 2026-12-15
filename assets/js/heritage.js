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
 if(category===-1)category=2;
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
     url.hash='';
     history.replaceState(history.state,'',url);
   }
 }
 display(false);
 document.querySelector('.ledger').hidden=false;
})();
