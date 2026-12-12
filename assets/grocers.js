(() => {
  const mount = document.getElementById('specialty-grocers');
  if (!mount) return;
  const produce = 'https://eatsustainablyja.com/pages/find-our-products';
  const store = 'https://loshusansupermarket.com/';
  const chabad = 'https://www.jewishjamaica.com/templates/articlecco_cdo/aid/';
  const shopLinks = [['Store phone',store+'pages/Contact-Us.html'],['Barbican location',produce]];
  const places = [
    ['Kingston', '112½ Constant Spring Road, Kingston 8', '876-969-7422'],
    ['New Kingston', 'Unit 12, 30 Dominica Drive, Kingston 5', '876-754-4215']
  ];
  const local = [
    ['Mandeville','Progressive, Caledonia · Shoppers Fair, Manchester Shopping Centre'],
    ['Junction','Shoppers Fair, Junction'],
    ['Kingston & St. Andrew','General Foods, Liguanea · Select Grocers, Manor Park'],
    ['May Pen','Shoppers Fair · Select Grocers'],
    ['Montego Bay','Hi-Lo, Fairview · Progressive, Whitter Village'],
    ['Negril','LFA Country Store · Hi-Lo'],
    ['Ocho Rios','General Foods · Progressive Foods'],
    ['Portmore','Shoppers Fair, Portmore Mall · Progressive, Braeton'],
    ['Savanna-la-Mar','Shoppers Fair, Savanna-la-Mar'],
    ['Spanish Town','Shoppers Fair, Burkes Road · St Jago Shop and Save']
  ];
  const loshusan = {name:'Loshusan Supermarket',location:'Barbican, Kingston',phone:'876-946-1677'};
  const shelves = [
    {label:'East Asian', name:'Fresh Approach', what:'Kimchi, udon noodles and rice vinegar. Ask about ingredients for Hakka and Cantonese cooking too.',
      choices:places, choose:'Choose a branch', sources:[['Shop’s product guide','https://www.freshapproachja.com/products']]},
    {label:'Indian', ...loshusan, what:'Look for garam masala, turmeric and fenugreek seeds in the Swad range.',
      sources:[['Spice listings',store+'products/SWAD-GARAM-MASALA-POWDER-200g.html'], ...shopLinks]},
    {label:'Mediterranean', ...loshusan, what:'Try the Mediterranean aisle for tahini, a sesame paste. The store also lists hummus with pine nuts.',
      sources:[['Tahini',store+'categories/Specialty-Foods/Ethnic/Mediterranean/'],['Hummus',store+'products/SABRA-HUMMUS-PINE-NUTS-8oz.html'], ...shopLinks]},
    {label:'Kosher', name:'Chabad Kosher Store', location:'Shop 1, 1–3 Jimmy Cliff Blvd, Montego Bay',
      what:'Ask about Chalav Yisroel dairy. For packaged foods, check the kosher mark on each item.',
      sources:[['Store address',chabad+'5904105/jewish/Kosher-Store.htm'],['Chabad’s shopping guide',chabad+'7540812/jewish/Supermarket-Guide.htm']]},
    {label:'Jamaican',name:'Treasure Beach Gourmet Market',what:'Scotch bonnet peppers, scallion and okra. Pick a town for shops on the supplier’s list.',
      choices:local,choose:'Choose a town',sources:[['All stockists',produce],['Vegetable guide','https://eatsustainablyja.com/pages/supermarket-products']]}
  ];
  const selected = new Map();
  mount.setAttribute('aria-labelledby','grocer-title');
  mount.innerHTML = `
    <div class="gr-heading">
      <div><p class="costs-tag">Specialty groceries</p>
        <h3 id="grocer-title">Where can I <em>find it?</em></h3></div>
      <p class="gr-intro">Choose a food range to find a shop. Check stock before you go.</p>
    </div>
    <div class="gr-bench">
      <div class="gr-picture"><img src="assets/images/grocers.svg" width="350" height="244" loading="lazy" decoding="async" alt=""></div>
      <div class="gr-guide">
        <div class="gr-options" role="group" aria-label="Food range">
          ${shelves.map(s => `<button type="button" aria-controls="grocer-match">${s.label}</button>`).join('')}
        </div>
        <div id="grocer-match"></div>
      </div>
    </div>
    <p class="gr-credit">Selected shops · Listings checked <time datetime="2026-12-11">11 Dec 2026</time> · Stock varies by branch.</p>`;
  const results = mount.querySelector('#grocer-match');
  const buttons = [...mount.querySelectorAll('button')];
  function show(i){
    buttons.forEach((b,k) => b.setAttribute('aria-pressed', String(i === k)));
    const item = shelves[i];
    results.innerHTML = `
      <div class="gr-product">
        <div aria-live="polite" aria-atomic="true"><h4>${item.name}</h4><p>${item.what}</p></div>
        <div class="gr-sources">${item.sources.map(([title,url])=>`<a href="${url}">${title}</a>`).join('')}</div>
      </div>
      <div class="gr-location">
        ${item.choices ? `<label>${item.choose}
          <select>${item.choices.map(([area],n)=>`<option value="${n}">${area}</option>`).join('')}</select></label>` : ''}
        <div class="gr-address" aria-live="polite" aria-atomic="true"></div>
      </div>`;
    const picker = results.querySelector('select');
    const address = results.querySelector('.gr-address');
    function update(){
      const idx = picker ? Number(picker.value) : 0;
      const [,where,phone] = item.choices ? item.choices[idx] : ['',item.location,item.phone];
      selected.set(i,idx);
      address.innerHTML = `<p>${where}</p>${phone ? `<a href="tel:+1${phone.replaceAll('-','')}">Call ${phone}</a>` : ''}`;
    }
    if (picker) {
      picker.value = String(selected.get(i) || 0);
      picker.addEventListener('change',update);
    }
    update();
  }
  buttons.forEach((b,i) => b.addEventListener('click',()=>show(i)));
  show(0);
})();
