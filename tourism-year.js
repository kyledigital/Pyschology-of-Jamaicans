// Tourism figures only. The airport and port scene has its own simulation clock.
const id = name => document.getElementById('ty-'+name);
const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const full = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const number = n => n.toLocaleString('en-US');
const amount = n => n >= 1000 ? 'US$'+ +(n/1000).toFixed(3)+' billion' : 'US$'+number(n)+' million';
const change = n => n===0 ? 'unchanged' : (n<0?'down ':'up ')+Math.abs(n)+'%';
const release = d => new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{timeZone:'America/Jamaica',day:'numeric',month:'short',year:'numeric'});
const period = m => m===1 ? 'Jan' : 'Jan–'+labels[m-1];
const range = r => r.start>1 ? labels[r.start-1]+'–'+labels[r.through-1] : period(r.through);
const stamp = r => range(r)+' '+r.year;
const newest = rows => rows.slice().sort((a,b)=> b.year-a.year || b.through-a.through || b.published.localeCompare(a.published))[0];
function cite(parent,r){
  const a = document.createElement('a');
  a.href = r.url;
  a.textContent = (r.months?'JTB table':'JIS')+' · '+release(r.published);
  parent.append(a);
}
function count(table,through,type,one=false,current=true) {
  const column = current ? 1 : 0;
  return table.months.slice(one?through-1:0,through).reduce((sum,row)=>sum+
    (type==='cruise'?0:row[column])+(type==='overnight'?0:row[column+2]),0);
}
function verify(data) {
  const {board,prior,bulletins}=data;
  const validDate=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d));
  const validTable=r=>r.months?.length===r.through && r.months.every(v=>v.length===4&&v.every(n=>Number.isInteger(n)&&n>=0));
  const rows=[board,...(prior?[prior]:[]),...bulletins];
  if(data.version!==1 || !validDate(data.boardChecked)||!validDate(data.newsChecked) ||
    !validTable(board) || (prior&&(!validTable(prior)||prior.through!==12||prior.year!==board.year-1)) ||
    rows.some(r=> !Number.isInteger(r.year)||!Number.isInteger(r.through)||r.through<1||r.through>12||
      !validDate(r.published)||!/^(https:\/\/www\.jtbonline\.org\/download\/summary-[\w-]+\/\?wpdmdl=\d+|https:\/\/jis\.gov\.jm\/[a-z0-9-]+\/)$/.test(r.url))||
    !bulletins.some(r=>r.kind==='earnings')||bulletins.some(r=>!Number.isFinite(r.usdM)||r.usdM<=0||
      ('arrivals' in r && (!Number.isInteger(r.arrivals)||r.arrivals<=0))))throw Error('Incomplete snapshot');
}

function show(data) {
  verify(data);
  const {board,prior,bulletins,boardChecked,newsChecked}=data;
  const earnings=bulletins.filter(r=>r.kind==='earnings');
  const latest=newest(earnings);
  const flash=newest(earnings.filter(r=>r.arrivals));
  // Use the JTB breakdown as soon as it catches up with a rounded release.
  const advance=flash && (flash.year>board.year || (flash.year===board.year&&flash.through>board.through));
  const headline=advance?flash:board;
  const visits=advance?flash.arrivals:count(board,board.through,'all');
  const previous=[prior,board].find(r=>r&&r.year===headline.year-1&&r.through>=headline.through);
  const today=new Date(Date.now()-5*3600000).toISOString().slice(0,10);
  const checked=boardChecked<newsChecked?boardChecked:newsChecked;
  const late=Date.parse(today)-Date.parse(checked)>86400000;
  const year=Number(today.slice(0,4));
  if(headline.year<year)document.getElementById('year-head').textContent=headline.year+' vs '+(headline.year-1);
  id('fresh').textContent=(late?'Update overdue · Last checked ':'Daily check · ')+release(checked);
  id('fresh').classList.toggle('ty-late',late);
  id('checks').textContent='Last successful checks in Jamaica — JTB '+release(boardChecked)+', JIS '+release(newsChecked)+'. We check every day. Figures change when an official release passes the checks.';
  id('short').textContent=(advance?'≈':'')+(visits>=1e6?(visits/1e6).toFixed(2)+'m':number(visits));
  id('short-date').textContent=stamp(headline);
  id('cash-short').textContent=amount(latest.usdM).replace(' billion','bn').replace(' million','m');
  id('cash-short-date').textContent=stamp(latest);

  const month=id('month');
  const types=[...document.querySelectorAll('[data-visit]')];
  let type='all';
  function menu(){
    const old=month.value;
    const summary=type==='all'&&advance;
    month.replaceChildren();
    const add=(key,label)=>month.add(new Option(label,String(key)));
    if(summary)add('flash',stamp(flash)+' · Early total');
    add('year',stamp(board)+' · Year to date');
    for(let m=board.through;m>0;m--)add(m,full[m-1]+' only');
    if(Number(old)>0)month.value=old;
  }
  function compare() {
    const early=month.value==='flash', one=Number(month.value)>0;
    const now=early?flash:board, m=one?Number(month.value):now.through;
    const value=early?flash.arrivals:count(board,m,type,one);
    const old=early?(previous?count(previous,m,'all'):null):count(board,m,type,one,false);
    const years=[now.year,now.year-1],width=Math.max(value,old,1);
    const when=one?full[m-1]:period(m);
    id('date').textContent=when+' · '+years.join(' / ');
    const rows=id('result').querySelectorAll('.ty-line');
    [value,old].forEach((v,i)=>{
      const row=rows[i];
      row.querySelector('span').textContent=years[i];
      row.querySelector('strong').textContent=v===null?'Unavailable':early&&i===0?
        (flash.nearly?'Nearly ':'About ')+ +(value/1e6).toFixed(3)+' million':number(v);
      row.querySelector('i').style.setProperty('--length',100*(v||0)/width+'%');
    });
    const diff=value-old;
    const pct=old?Math.abs(100*diff/old):0;
    const rate=pct<.05?'<0.1%':(early&&pct>=1?'About '+Math.round(pct):pct.toFixed(1))+'%';
    const direction=diff<0?'fewer':'more';
    id('change').textContent=old===null?'Waiting for a matching period.':diff===0?'Same number of arrivals':
      (early&&old ? rate : number(Math.abs(diff)))+' '+direction+' visits'+(!early&&old?' ('+rate+')':'')+' than in '+years[1];
    id('what').textContent=early?'The latest total is rounded. Overnight and cruise counts run through '+labels[board.through-1]+' '+board.year+'.':
      type==='overnight'?'Visitors who stayed at least one night.':type==='cruise'?'Counts passengers arriving by cruise ship.':
      'Overnight arrivals and cruise passengers combined. Each visit counts.';
    const links=id('sources');
    links.replaceChildren();
    cite(links,now);
    if(early&&previous)cite(links,previous);
  }
  for(const button of types)button.addEventListener('click',()=>{
    if(button.dataset.visit===type)return;
    type=button.dataset.visit;
    types.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
    menu();compare();
  });
  month.addEventListener('change',compare);
  menu();compare();

  id('cash-date').textContent=stamp(latest);
  id('amount').textContent=amount(latest.usdM);
  cite(id('cash-source'),latest);
  // A change rate applies only to its stated window. Never extrapolate to a later month.
  const paired=newest(earnings.filter(a=>earnings.some(b=>b.year===a.year-1&&b.through===a.through)));
  const withRate=newest(earnings.filter(r=>Number.isFinite(r.change)));
  const match=newest([paired,withRate].filter(Boolean));
  if(match){
    const base=earnings.find(b=>b.year===match.year-1&&b.through===match.through);
    const earlier=base?.usdM??(match.usdM/(1+match.change/100));
    const pct=base?+((match.usdM/earlier-1)*100).toFixed(1):match.change;
    const interval=period(match.through);
    const compare=document.querySelector('#ty-earnings-compare h4');
    compare.textContent=interval+' '+match.year+' vs '+(match.year-1);
    id('compare-note').textContent='Earnings were '+change(pct)+' over those same months.';
    [match.usdM,earlier].forEach((v,i)=>{
      const row=document.createElement('div');
      const name=document.createElement('span'), total=document.createElement('b');
      name.textContent=match.year-i;
      total.textContent=i&&!base?'≈ '+amount(Math.round(v/10)*10):amount(v);
      const bar=document.createElement('i');
      bar.setAttribute('aria-hidden','true');
      bar.style.setProperty('--length',100*v/Math.max(match.usdM,earlier)+'%');
      row.append(name,bar,total);
      id('cash-bars').append(row);
    });
    id('estimate').textContent=base?'':'The '+(match.year-1)+' figure is an estimate from the reported percentage change.';
    id('math').textContent=base?'Both earnings figures cover the same period.':interval+' '+(match.year-1)+' is calculated from rounded data. We divided '+amount(match.usdM)+' by '+ +(1+match.change/100).toFixed(4)+'. The result is approximate.';
    cite(id('basis'),match);
    if(base)cite(id('basis'),base);
  }else id('earnings-compare').hidden=true;
  const spend=newest(bulletins.filter(r=>r.kind==='spend'));
  if(spend){
    id('spend-note').textContent='For '+stamp(spend)+', the Planning Institute of Jamaica estimated visitor spending at '+amount(spend.usdM)+', '+change(spend.change)+' from '+range(spend)+' '+(spend.year-1)+'.';
    cite(id('spend-source'),spend);
  }else id('direct').hidden=true;
  const initial=location.hash.slice(1);
  const target=document.getElementById(initial);
  const realign=target && (initial==='earnings'||Math.abs(target.getBoundingClientRect().top)<115);
  id('backup').hidden=true;
  id('live').hidden=false;
  if(realign)target.scrollIntoView({block:'start',behavior:'instant'});
}
fetch('/assets/tourism-daily.json',{cache:'no-cache',credentials:'omit'})
  .then(response=>response.ok?response.json():Promise.reject())
  .then(show).catch(()=>{
    id('fresh').textContent='Update unavailable · Archived figures';
    id('live').hidden=true;
    id('backup').hidden=false;
    const link=document.querySelector('.tp-ticker [href="#earnings"]');
    link.href='#figures';
    if(location.hash==='#earnings')document.getElementById('figures').scrollIntoView();
  });
