// Jamaica Tourist Board, Stopover Arrivals by Country and Month of Arrivals
// 2025, pp. 2–7. Residence rows needed for both top fives, Jan to Dec.
// Rank the full-year totals only. Monthly ranks require the full source table.
const annualTotal = 2601416;
const homes = [
  {name:'United States', code:'US', art:'0% 0%', months:[157325, 154064, 188631, 171362, 165188, 207044, 224988, 170382, 111012, 109721, 47039, 132997]},
  {name:'Canada', code:'CA', art:'50% 0%', months:[44187, 42607, 46096, 37747, 26776, 21630, 27375, 25730, 17711, 17277, 8231, 30347]},
  {name:'United Kingdom', code:'GB', art:'100% 0%', months:[17769, 15879, 16900, 19554, 18770, 18508, 21312, 19774, 17318, 14644, 5335, 16397]},
  {name:'Argentina', code:'AR', art:'0% 100%', months:[1677, 1336, 1167, 1268, 1501, 1209, 1589, 1774, 1746, 1450, 216, 1068]},
  {name:'Germany', code:'DE', art:'50% 100%', months:[1740, 1766, 2074, 1717, 647, 561, 811, 659, 566, 659, 461, 1450]},
  {name:'Cayman Islands', code:'KY', art:'100% 100%', territory:true, months:[1946, 1957, 2070, 2758, 2134, 2570, 3459, 2979, 1985, 1669, 1603, 3836]}
].map(home => ({...home, total:home.months.reduce((a,b) => a+b,0)}))
  .sort((a,b) => b.total-a.total);
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const fmt = value => value.toLocaleString('en-US');
const get = id => document.getElementById(id);
const include = get('territories');
const list = get('tv-places');
const chart = get('tv-chart');
let ranking, current, peak;

function showMonth(index) {
  get('tv-month').textContent = months[index]+' · '+fmt(current.months[index]);
  get('tv-peak').textContent = index===peak ? 'Peak month' : 'Peak in '+months[peak].slice(0,3);
  Array.from(chart.children).forEach((button,i) => {
    button.setAttribute('aria-pressed',String(i===index));
    button.tabIndex = i===index ? 0 : -1;
  });
}

months.forEach((month,i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<i></i><span>'+month.slice(0,3)+'</span>';
  button.onclick = () => showMonth(i);
  button.onkeydown = event => {
    const target = {ArrowLeft:(i+11)%12,ArrowRight:(i+1)%12, Home:0,End:11}[event.key];
    if (target===undefined) return;
    event.preventDefault();
    showMonth(target);
    chart.children[target].focus();
  };
  chart.append(button);
});

function select(home) {
  const changed = current && current !== home;
  current = home;
  const rank = ranking.indexOf(home);
  Array.from(list.children).forEach((li,i) => li.firstElementChild.setAttribute('aria-pressed', String(i===rank)));
  get('tv-place').textContent = 'No. 0'+(rank+1)+' / '+fmt(home.total)+' trips';
  get('tv-tag').textContent = home.code;
  get('tv-country').textContent = home.name;
  get('tv-share').textContent = (100*home.total/annualTotal).toFixed(2)+'%';
  const art = document.querySelector('.tv-photo .tv-art');
  art.style.setProperty('--tv-pos',home.art);
  if (changed && window.islandMotion?.current() && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    art.animate([{transform:'scale(1.1)'},{transform:'none'}],{duration:320, easing:'ease-out'});
  }
  const max = Math.max(...home.months);
  peak = home.months.indexOf(max);
  home.months.forEach((count,i) => {
    const button = chart.children[i];
    button.setAttribute('aria-label', months[i]+' 2025, '+fmt(count)+' arrivals');
    button.style.setProperty('--volume',String(count/max));
  });
  showMonth(peak);
}

function render() {
  ranking = homes.filter(home => include.checked || !home.territory).slice(0,5);
  document.querySelector('.tv-directory .tv-caption span').textContent = include.checked ? 'Place of residence' : 'Country of residence';
  list.replaceChildren(...ranking.map((home,i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" aria-controls="tv-detail">
      <span class="tv-num" aria-hidden="true">0${i+1}</span>
      <span class="tv-art" aria-hidden="true" style="--tv-pos:${home.art}"></span>
      <strong>${home.name}</strong><b>${fmt(home.total)}</b>
    </button>`;
    li.firstElementChild.onclick = () => select(home);
    return li;
  }));
  select(ranking.includes(current) ? current : ranking[current ? 4 : 0]);
}

include.addEventListener('change', render);
render();
