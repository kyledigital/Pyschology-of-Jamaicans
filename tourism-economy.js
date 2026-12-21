// Same-quarter changes from the PIOJ's 24 Nov 2026 briefing, pp. 2, 9–10.
// The bars share one zero point. They measure rates of change, not shares.
const measures=[
  ['Real GDP',-2.7,'Across Jamaica','The economy produced 2.7% less after adjusting for prices. This includes every industry, from farms to finance.'],
  ['Lodging & food',-10.3,'Hotels, restaurants and more','Output in accommodation and food services fell 10.3% after adjusting for prices. This includes meals sold to residents as well as visitors.'],
  ['Tourism earnings',-12.2,'US$896.9 million earned','Jamaica earned 12.2% less foreign exchange from tourism in the quarter. Earnings do not tell us how much stayed in the local economy.'],
  ['Stopover visitors',-17.9,'572,943 stopover arrivals','Visits involving an overnight stay fell 17.9%. A cruise passenger visiting for the day falls outside this count.']
];
const rows=document.getElementById('growth-rows');
for(const [label,value,title,detail] of measures){
  const row=document.createElement('button');
  row.type='button';
  row.setAttribute('aria-pressed','false');
  row.setAttribute('aria-controls','metric-detail');
  row.innerHTML='<span>'+label+'</span><span class="tp-fall" aria-hidden="true"><i style="width:'+(-value/20*100)+'%"></i></span><b>−'+(-value).toFixed(1)+'%</b>';
  function showMeasure(){
    for(const el of rows.children)el.setAttribute('aria-pressed',String(row===el));
    document.getElementById('metric-name').textContent=title;
    document.getElementById('metric-detail').textContent=detail;
  }
  row.addEventListener('click',showMeasure);
  rows.append(row);
  if(rows.children.length===1)showMeasure();
}

// Identically spaced silhouettes form a continuous strip, clipped proportionally.
const figure='<svg viewBox="0 0 20 44" aria-hidden="true"><circle cx="10" cy="6" r="5" fill="currentColor"/><path d="M2 27V16Q2 13 7 13H13Q18 13 18 16V27M7 15V41M13 15V41" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
document.querySelectorAll('.tp-people').forEach((strip,i)=>{
  const count=[124000,162400][i];
  strip.innerHTML='<span>'+figure.repeat(22)+'</span><span style="clip-path:inset(0 '+(100-count/162400*100)+'% 0 0)">'+figure.repeat(22)+'</span>';
});
