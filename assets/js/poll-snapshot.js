// The published tables are the chart dataset. No remote requests or user answers.
(() => {
  const root = document.getElementById('national-mood');
  if (!root) return;
  const nav = root.querySelector('.nm-tabs');
  const tabs = [...nav.querySelectorAll('a')];
  const pages = [...root.querySelectorAll('.nm-page')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const settings = [
    {colors:['sky','coral','unknown'], columns:1},
    {colors:['sky','sand','coral'], columns:2},
    {colors:['jlp','pnp','sand','unknown'], columns:1}
  ];
  if (tabs.length !== 3 || pages.length !== 3) return;
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function read(page, spec) {
    const source = page.querySelector('.nm-meta a[href^="https://nationwideradiojm.com/"]');
    const table = page.querySelector('.nm-values');
    const meta = [...page.querySelectorAll('.nm-meta > *')];
    if (!source || !table?.tHead?.rows.length || !table.tBodies.length || meta.length !== 4 ||
        meta.some(cell=>!cell.textContent.trim()) || !/\b20\d\d\b/.test(meta[1].textContent) ||
        !/\d[\d,]* registered voters/.test(meta[2].textContent)) return;
    const names = [...table.tHead.rows[0].cells].slice(1).map(cell=>cell.textContent.trim());
    const rows = [...table.tBodies[0].rows].map((row,i) => ({
      title:row.cells[0]?.textContent.trim(),
      ink:spec.colors[i],
      values:[...row.cells].slice(1).map(cell=>{
        const n = cell.textContent.trim();
        return /^(?:100|[1-9]?\d)%$/.test(n) ? parseInt(n,10) : NaN;
      })
    }));
    if (rows.length !== spec.colors.length || names.length !== spec.columns ||
        rows.some(row=>!row.title || row.values.length !== spec.columns) ||
        names.some((name,i)=>!name || rows.reduce((sum,row)=>sum+row.values[i],0)!==100)) return;
    return {names,rows};
  }

  function meter(rows, col) {
    // Mark off 100 percentage points. A cell never stands for a person.
    const meter = el('div','nm-meter');
    meter.setAttribute('aria-hidden','true');
    let offset = 0;
    rows.forEach(({values,ink}) => {
      const count = values[col];
      if (!count) return;
      const band = el('span','nm-band nm-'+ink);
      band.style.width = count+'%';
      band.style.setProperty('--offset',offset);
      band.style.setProperty('--count',count);
      meter.append(band);
      offset += count;
    });
    return meter;
  }
  function plot(page,index,data) {
    const {rows,names}=data;
    const target = page.querySelector('.nm-chart');
    const leaders = index === 1;
    const scale = el('div','nm-scale');
    scale.setAttribute('aria-hidden','true');
    ['0','25','50','75','100%'].forEach(n=>scale.append(el('span','',n)));
    names.forEach((name,col) => {
      if(leaders) target.append(el('h5','nm-person',name));
      const numbers=el('div','nm-numbers');
      rows.forEach(row=>{
        const n = el('div','nm-number nm-'+row.ink);
        const val = el('b','',row.values[col]);
        val.append(el('small','','%'));
        const label=el('span','',row.title);
        if(index===0&&row.ink!=='unknown'){
          const face=el('i','nm-expression',row.ink==='sky'?'🙂':'😟');
          face.setAttribute('aria-hidden','true');label.prepend(face);
        }
        n.append(val,label);
        numbers.append(n);
      });
      target.append(numbers, meter(rows,col));
    });
    if(!leaders) target.append(scale);
    const note = leaders ? 'Both bars use the same 0–100% scale.' :
      'The report leaves '+rows.at(-1).values[0]+' points unclassified.';
    target.append(el('p','nm-hint',note));
    if(index===0){
      const link=el('a','nm-stories','See what people are talking about now');
      link.href='/people.html#today';target.append(link);
    }
  }

  pages.forEach((page,i)=>{
    const data=read(page,settings[i]);
    if(!data) {
      const msg=el('p','nm-empty','Figures not verified. This chart is unavailable.');
      const source=page.querySelector('.nm-meta a[href^="https://nationwideradiojm.com/"]');
      if(source){ source.textContent='Read the original report'; msg.append(' ',source); }
      page.replaceChildren(msg);
    } else {
      if(i===0) {
        const compare=page.querySelector('.nm-compare');
        const cells=[...(compare?.querySelectorAll('td')||[])].map(n=>n.textContent.trim());
        if(cells.length!==4 || !cells.every(n=>/^\d+%$/.test(n)) ||
           cells[2]!==data.rows[0].values[0]+'%' || cells[3]!==data.rows[1].values[0]+'%' ||
           parseInt(cells[3],10)-parseInt(cells[1],10)!==5) {
          page.querySelector('.nm-reading').textContent='Earlier comparison unavailable.';
        }
      }
      plot(page,i,data);
      page.querySelector('.nm-method').open=false;
    }
    page.setAttribute('role','tabpanel');
    page.tabIndex=0;
    tabs[i].setAttribute('role','tab');
    tabs[i].setAttribute('aria-controls',page.id);
  });
  nav.setAttribute('role','tablist');

  let active=-1;
  const canMove = () => !reduce.matches && (window.islandMotion?.current() ?? true);
  function reveal() {
    if(active<0) return;
    const page=pages[active];
    if(!canMove()) { page.classList.remove('nm-reveal'); return; }
    page.classList.add('nm-reveal');
  }
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries=>{
    for(const item of entries) {
      if(item.isIntersecting && item.target===pages[active]){
        observer.unobserve(item.target);
        reveal();
      }
    }
  },{threshold:0.12});
  function show(i,focus=false) {
    if(i!==active){
      active=i;
      if(observer) observer.disconnect();
      tabs.forEach((tab,k)=>{
        tab.tabIndex=k===i?0:-1;
        tab.setAttribute('aria-selected',String(k===i));
        pages[k].hidden=k!==i;
        pages[k].classList.remove('nm-reveal');
      });
      if(observer) observer.observe(pages[i]);
      else reveal();
    }
    if(focus) tabs[i].focus({preventScroll:true});
  }
  function choose(i) {
    show(i,true);
    const url=new URL(location.href);
    url.hash=tabs[i].hash;
    history.replaceState(history.state,'',url);
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',e=>{
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      choose(i);
    });
    tab.addEventListener('keydown',e=>{
      const target={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2,' ':i}[e.key];
      if(typeof target!=='number' || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      choose(target);
    });
  });
  function route(initial) {
    const i=tabs.findIndex(tab=>tab.hash===location.hash);
    if(i<0) { if(initial) show(0); return; }
    show(i);
    if(i>0) requestAnimationFrame(()=>root.scrollIntoView({block:'start',behavior:'instant'}));
  }
  window.addEventListener('hashchange',()=>route(false));
  window.addEventListener('load',()=>{
    if(tabs.some(tab=>tab.hash===location.hash) && Math.abs(root.getBoundingClientRect().top)<280)
      root.scrollIntoView({block:'start',behavior:'instant'});
  },{once:true});
  route(true);
})();
