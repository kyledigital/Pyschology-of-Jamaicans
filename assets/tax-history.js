(() => {
  'use strict';
  const {years, terms, rates, sources} = window.taxHistory;
  const $ = id => document.getElementById(id);
  const num = (n,d=1) => n.toLocaleString('en-JM',{minimumFractionDigits:d,maximumFractionDigits:d});
  const money = n => 'J$'+num(n,2);
  const short = y => String(y).slice(-2);
  const fy = y => y+'/'+short(+y+1);
  const wdi = y => y>=1988 && y<=2017;
  const label = y => wdi(y) ? String(y) : fy(y);
  const status = y => y===2026?'Full-year estimate':y===2025?'Provisional':y<1970?'Selected taxes':wdi(y)?'World Bank year':'Financial year';
  const amount = n => 'J$'+(n<1000 ? num(n)+' million' : num(n/1000,n<10000?2:1)+' billion');
  const links = ids => [...new Set(ids)].map(k=>'<a href="'+sources[k][1]+'">'+sources[k][0]+'</a>').join('');
  const table = (caption,cols,rows) => '<table><caption>'+caption+'</caption><thead><tr>'+cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([title,...cols])=>'<tr><th scope="row">'+title+'</th>'+cols.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const groups = [['income','Income & profits','Income tax from pay and taxes on business profits'],['local','Production & spending','Local GCT, excise and other domestic taxes'],['trade','International trade','Customs duties, GCT on imports and other trade taxes']];
  const run = Array.from({length:8},(_,i)=>2018+i);
  const bn = n => num(n/1000);
  const navKeys = (el,style='horizontal') => {
    el.addEventListener('keydown', e=>{
      const buttons=[...el.querySelectorAll('button')], i=buttons.indexOf(e.target);
      const n=style==='vertical'?{ArrowUp:i-1,ArrowDown:i+1}:{ArrowLeft:i-1,ArrowRight:i+1};
      const j=({Home:0,End:buttons.length-1,...n})[e.key];
      if(i<0 || j===undefined) return;
      e.preventDefault();
      const target=buttons[Math.max(0,Math.min(j,buttons.length-1))];
      target.focus(); target.click();
    });
  };
  const mark = (el,y)=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.value===y)));
  $('stacks').innerHTML=run.map(y=>{
    const v=years[y];
    return '<button value="'+y+'" aria-label="'+fy(y)+', '+amount(v.total)+(y===2025?', provisional':'')+'"><span class="column" aria-hidden="true"><b>'+num(v.total/1000,0)+'</b>'+groups.slice().reverse().map(([k])=>'<i class="'+k+'" style="height:'+v[k]/10000+'%"></i>').join('')+'</span><span class="axis">'+short(y)+'/'+short(y+1)+'</span></button>';
  }).join('');
  function chooseBudget(y) {
    mark($('stacks'),y);
    const r=years[y];
    $('split').innerHTML='<div class="sum"><span>'+fy(y)+(y===2025?' · provisional':'')+'</span><strong>'+amount(r.total)+'</strong></div>'+
      groups.map(([k,t,h])=>'<div class="part"><i class="'+k+'"></i><span>'+t+'<small>'+h+'</small></span><b>J$'+bn(r[k])+'b</b></div>').join('')+
      '<p class="result">Of every J$100 in tax, about <b>J$'+num(100*(r.gct+r.imports)/r.total,0)+'</b> came from General Consumption Tax (GCT) on local sales and imports combined.</p>';
  }
  $('stacks').onclick=e=>{const b=e.target.closest('button');if(b) chooseBudget(+b.value)};
  navKeys($('stacks')); chooseBudget(2025);
  $('budget-table').innerHTML=table('J$ billions · rounded',['Year','Income','Local','Trade','Total'],run.map(y=>[fy(y),...['income','local','trade','total'].map(k=>bn(years[y][k]))]));
  $('budget-refs').innerHTML=links(['r18','r19','r20','f22','f26','last']);

  // Periods overlap at transfers of office. Shared years are never summed twice.
  const names = y=>terms.filter(([, ,a,b])=>a<=y&&b>=y).map(t=>t[0]);
  const bar = (title,n,of)=>'<div class="row"><span>'+title+'</span><b>'+amount(n)+'</b><div><i style="width:'+n/of*100+'%"></i></div></div>';
  const dotgrid = value => '<div class="dots" aria-hidden="true">'+Array.from({length:100},(_,i)=>'<i style="--fill:'+Math.max(0,Math.min(100,(value-i)*100))+'%"></i>').join('')+'</div>';
  function record(y) {
    const r=years[y], shared=names(y), total=r.total||r.income;
    $('year').value=y;
    $('earlier').disabled=$('year').selectedIndex===0;
    $('later').disabled=$('year').selectedIndex===$('year').length-1;
    let view='<div class="figure"><span class="small">'+status(y)+' · '+label(y)+'</span><strong>'+amount(total)+'</strong><b>'+(y===2026?'in projected tax revenue':r.total?'in central government taxes':'in income tax alone')+'</b></div>';
    if(y<1970) {
      view+='<p>Individuals paid '+amount(r.individuals)+' of that income tax. Two other collections appear below. The full tax total is unavailable here.</p>'+bar('Income tax',r.income,total)+bar('Customs',r.customs,total)+bar('Excise',r.excise,total);
    } else if(r.gdp){
      view+='<div class="hundred">'+dotgrid(r.gdp)+'<p><b>'+money(r.gdp)+'</b> in tax for every J$100 of goods and services Jamaica produced (GDP).'+(y===2026?' This is a projection.':'')+'</p></div>';
      if(y===2026) view+='<p><b>Part-year check</b> · Provisional collections for April to September 2026 were J$491.0 billion. The full year ends in March 2027. <a href="'+sources.last[1].split('#')[0]+'#page=22">Interim report</a></p>';
      else if(r.paye) view+='<p>Of the total, employers deducted <b>'+amount(r.paye)+'</b> from pay through PAYE. GCT on local sales and imports contributed <b>'+amount(r.gct+r.imports)+'</b>.</p>';
      else view+='<p>The World Bank groups taxes on income, profits and capital gains together. They accounted for <b>'+amount(r.income)+'</b> of the total. The ministry groups some taxes differently.</p>';
    } else {
      view+='<div class="hundred">'+dotgrid(100*r.income/total)+'<p>Of every J$100 collected in tax, about <b>J$'+num(100*r.income/total,0)+'</b> came from income and profits.</p></div>'+bar('Income & profits',r.income,total)+bar('Other taxes',total-r.income,total);
    }
    if(y===1962) view+='<p>Jamaica became independent on 6 August, four months into this financial year.</p>';
    if(shared.length>1) view+='<p class="shared"><b>Shared year</b> · '+shared.join(', ')+'. The data cover the whole period. No individual share is assigned.</p>';
    $('record').innerHTML=view;
    $('citations').innerHTML=links(r.refs);
  }
  function leader(i,y=terms[i][4],focus=false) {
    mark($('terms'),i);
    const [name,period,start,last]=terms[i];
    $('when').textContent=period;
    $('who').textContent=name;
    $('year').innerHTML=Array.from({length:last-start+1},(_,k)=>'<option value="'+(k+start)+'">'+label(k+start)+'</option>').join('');
    record(y);
    if(focus){
      $('who').focus({preventScroll:true});
      $('ledger').scrollIntoView({block:'nearest'});
    }
  }
  $('terms').innerHTML=terms.map(([name,period],i)=>'<button value="'+i+'"><b>'+name+'</b><span>'+period+'</span></button>').join('');
  $('terms').onclick=e=>{
    const b=e.target.closest('button');
    if(b)leader(+b.value,undefined,window.matchMedia('(max-width: 760px)').matches);
  };
  navKeys($('terms'),'vertical');
  $('year').onchange=()=>record(+$('year').value);
  ['earlier','later'].forEach((id,i)=>$(id).onclick=()=>{
    record(+$('year').value+(i?1:-1));
    if($(id).disabled)$('year').focus({preventScroll:true});
  });
  leader(0);
  $('all-years').innerHTML='<p>Amounts in millions of J$ at the prices of the time. A dash means a comparable figure is missing. Pick a year for the original sources.</p>'+
    table('Annual records · central government',['Year','Tax total','Income¹','% GDP'],Object.entries(years).map(([k,r])=>{
      const y=+k;
      return ['<button value="'+y+'">'+label(y)+'</button>',r.total?num(r.total):'—',r.income?num(r.income):'—',r.gdp?num(r.gdp)+'%':'—'];
    }))+'<p>¹ Income tax through 1969/70, then income and profits. The World Bank series for 1988–2017 also includes capital gains. 2025/26 is provisional. 2026/27 is an estimate.</p>';
  $('all-years').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const y=+b.value;
    leader(terms.findIndex(([, ,a,z])=>a<=y&&z>=y),y,true);
  };

  // Integer cents and tenths of a percentage point keep inclusive and exclusive bills balanced.
  const field=$('amount');
  let selected=rates.length-1;
  $('rates').innerHTML=rates.map(([yr,r],i)=>'<button value="'+i+'">'+yr+'<b>'+r+'%</b></button>').join('');
  $('rate-refs').innerHTML=links([...rates.map(t=>t[2]),'g26']);
  function bill(){
    mark($('rates'),selected);
    const [yr,r,source]=rates[selected], raw=field.value.trim(), cents=Math.round(100*Number(raw.replaceAll(',','')));
    const ok=/^(?:\d{1,9}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{0,2})?$/.test(raw);
    $('valid').textContent=ok?'':'Enter J$0 to J$999,999,999.99, with up to two decimals.';
    field.setAttribute('aria-invalid',String(!ok));
    if(!ok){$('bill').innerHTML='<h3>Enter an amount</h3>';return}
    const included=document.querySelector('input[name=mode]:checked').value==='incl';
    const charge=rate=>Math.round(cents*(rate*10)/(1000+(included?rate*10:0)));
    const tax=charge(r), base=included?cents-tax:cents, delta=tax-charge(15);
    const line=(label,n)=>'<div><span>'+label+'</span><b>'+money(n/100)+'</b></div>';
    $('bill').innerHTML='<h3>'+yr+' <span>· '+r+'% GCT</span></h3>'+line('Before tax',base)+line('GCT',tax)+line('Total',base+tax)+
      '<p>'+(delta?money(Math.abs(delta)/100)+(delta>0?' more':' less')+' tax than at 15% for the same '+(included?'total.':'base price.'):yr===2020?'The rate fell from 16.5% in April 2020.':'The tax amount matches the 15% example.')+'</p><a href="'+sources[source][1]+'">Check this rate</a>';
  }
  $('rates').onclick=e=>{const b=e.target.closest('button');if(b){selected=+b.value;bill()}};
  navKeys($('rates'));
  field.oninput=bill;
  document.querySelectorAll('[name=mode]').forEach(r=>r.onchange=bill);
  $('reset').onclick=()=>{field.value='1,000';selected=rates.length-1;document.querySelector('[value=add]').checked=true;bill()};
  bill();
})();
