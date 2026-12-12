(() => {
  'use strict';
  const ns = 'http://www.w3.org/2000/svg';
  const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const shortMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
  const asDate = month => new Date(month + '-01T00:00:00Z');
  const signed = value => (value > 0 ? '+' : '') + value.toFixed(1).replace('-', '−') + '%';
  const svgNode = (name, properties, content) => {
    const element = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(properties)) element.setAttribute(key, value);
    if (content != null) element.textContent = content;
    return element;
  };

  // Missing calendar months occupy their own space and break the line.
  function calendarPoints(data) {
    const lookup = new Map();
    for (const point of data?.points || []) {
      if (/^\d{4}-(0[1-9]|1[0-2])$/.test(point.month)) lookup.set(point.month, point);
    }
    if (!lookup.size) return [];
    const keys = [...lookup.keys()].sort();
    const date = asDate(keys[0]);
    const end = asDate(keys[keys.length - 1]);
    const output = [];
    while (date <= end) {
      const month = date.toISOString().slice(0, 7);
      output.push(lookup.get(month) || { month, index: null, change: null });
      date.setUTCMonth(date.getUTCMonth() + 1);
    }
    return output;
  }

  function setUpChart(root, data) {
    const points = calendarPoints(data);
    const fallback = root.querySelector('[data-unavailable]');
    if (!points.some(point => Number.isFinite(point.index))) {
      fallback.prepend('The monthly chart data is unavailable. ');
      return;
    }
    const svg = root.querySelector('[data-price-plot]');
    const readout = root.querySelector('[data-number]');
    const select = root.querySelector('[data-month]');
    const buttons = [...root.querySelectorAll('[data-measure]')];
    const scrub=root.querySelector('[data-scrub]') || document.createElement('input');
    scrub.max=points.length-1;
    let previousMeasure='';
    const table = root.querySelector('[data-price-rows]');
    let measure = 'index';
    let selected = points.length - 1;
    let plotLeft = 0;
    let plotWidth = 0;

    points.forEach((point, i) => {
      const label = monthFormat.format(asDate(point.month));
      select.add(new Option(label, String(i)));
      const row = table.insertRow();
      const monthCell = document.createElement('th');
      monthCell.scope = 'row';
      monthCell.textContent = label;
      row.append(monthCell);
      row.insertCell().textContent = Number.isFinite(point.index) ? point.index.toFixed(1) : 'Unavailable';
      row.insertCell().textContent = Number.isFinite(point.change) ? signed(point.change) : 'Unavailable';
      const source = row.insertCell();
      if (point.source) {
        const link = document.createElement('a');
        link.href = point.source;
        link.textContent = 'PDF';
        link.setAttribute('aria-label', 'STATIN bulletin for ' + label);
        source.append(link);
      } else source.textContent = 'Unavailable';
    });

    function render() {
      const isIndex = measure === 'index';
      const point = points[selected];
      const value = point[measure];
      const label = monthFormat.format(asDate(point.month));
      root.querySelector('[data-period]').textContent = label;
      readout.textContent = Number.isFinite(value) ? (isIndex ? value.toFixed(1) : signed(value)) : 'Unavailable';
      const announcement = label + '. ' + (isIndex ? 'Price index ' : 'Monthly change ') + readout.textContent + '.';
      const status = root.querySelector('[data-reading-status]');
      if (status.textContent !== announcement) status.textContent = announcement;
      readout.classList.toggle('unavailable-reading', !Number.isFinite(value));
      root.querySelector('[data-unit]').textContent = isIndex ? 'Index points · ' + data.base : 'Change from the previous month';
      select.value = selected;
      scrub.value=selected;
      scrub.setAttribute('aria-valuetext',announcement);
      scrub.style.setProperty('--progress',selected/Math.max(points.length-1,1)*100+'%');
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.measure === measure));
      const width = svg.clientWidth || 600;
      const height = svg.clientHeight || 230;
      const left = 34, right = 22, top = 16, bottom = height - 33;
      plotLeft = left;
      plotWidth = width - left - right;
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      const values = points.map(p => p[measure]).filter(Number.isFinite);
      if (!values.length) {
        svg.replaceChildren(svgNode('text', {x:left,y:height / 2,class:'chart-axis'}, 'No published values for this measure'));
        return;
      }
      const min = Math.min(...values, ...(isIndex ? [] : [0]));
      const max = Math.max(...values, ...(isIndex ? [] : [0]));
      const roughStep = (max - min || 1) / 4;
      const scale = 10 ** Math.floor(Math.log10(roughStep));
      const step = ([1, 2, 2.5, 5, 10].find(n => n * scale >= roughStep) || 10) * scale;
      const low = Math.floor(min / step) * step;
      const high = Math.max(low + step, Math.ceil(max / step) * step);
      const x = i => points.length === 1 ? left + plotWidth / 2 : left + i / (points.length - 1) * plotWidth;
      const y = v => bottom - (v - low) / (high - low) * (bottom - top);
      const nodes = [];
      for (let tick = low; tick <= high + step / 100; tick += step) {
        nodes.push(svgNode('line', {x1:left, x2:width-right, y1:y(tick), y2:y(tick), class:tick === 0 ? 'chart-zero' : 'chart-grid'}));
        nodes.push(svgNode('text', {x:left-7,y:y(tick)+4,'text-anchor':'end',class:'chart-axis'}, Number(tick.toFixed(2)) + (isIndex ? '' : '%')));
      }
      const labelCount = width < 500 ? 3 : 5;
      const ticks = new Set(Array.from({length: labelCount}, (_, i) => Math.round(i * (points.length-1) / (labelCount-1))));
      for (const i of ticks) {
        const date = asDate(points[i].month);
        const tickLabel = shortMonth.format(date) + ' ’' + String(date.getUTCFullYear()).slice(2);
        nodes.push(svgNode('text', {x:x(i), y:height-7, 'text-anchor':'middle', class:'chart-axis'}, tickLabel));
      }
      nodes.push(svgNode('line',{x1:x(selected),x2:x(selected),y1:top,y2:bottom,class:'scrub-line'}));
      if (isIndex) {
        let path = '';
        let startsSegment = true;
        points.forEach((p, i) => {
          if (!Number.isFinite(p.index)) { startsSegment = true; return; }
          path += (startsSegment ? 'M' : 'L') + x(i) + ',' + y(p.index) + ' ';
          startsSegment = false;
        });
        nodes.push(svgNode('path', {d:path,class:'chart-line'}));
        points.forEach((p, i) => {
          if (Number.isFinite(p.index)) nodes.push(svgNode('circle', {cx:x(i),cy:y(p.index),r:i===selected ? 6 : 3.5,class:i===selected ? 'chart-point selected' : 'chart-point'}));
        });
      } else {
        const barWidth = Math.min(25, plotWidth / points.length * .54);
        points.forEach((p, i) => {
          if (Number.isFinite(p.change)) nodes.push(svgNode('rect', {x:x(i)-barWidth/2,y:Math.min(y(0),y(p.change)),width:barWidth,height:Math.max(1,Math.abs(y(0)-y(p.change))),class:i===selected ? 'chart-bar selected' : 'chart-bar'}));
        });
      }
      svg.replaceChildren(...nodes);
      if(previousMeasure!==measure && svg.clientWidth && !matchMedia('(prefers-reduced-motion:reduce)').matches){
        const line=svg.querySelector('.chart-line');
        if(line){
          const length=line.getTotalLength();
          line.animate([{strokeDasharray:length+'px',strokeDashoffset:length},{strokeDasharray:length+'px',strokeDashoffset:0}],{duration:800,easing:'ease-out'});
        }
        svg.querySelectorAll('.chart-bar').forEach((bar,i)=>{
          bar.style.transformOrigin='center '+y(0)+'px';
          bar.animate([{transform:'scaleY(.02)'},{transform:'scaleY(1)'}],{duration:340,delay:i*24,fill:'backwards',easing:'ease-out'});
        });
        previousMeasure=measure;
      }
    }
    root.querySelector('[data-plot-area]').hidden = false;
    root.querySelector('[data-measures]').hidden = false;
    root.querySelector('[data-table-wrap]').hidden = false;
    fallback.hidden = true;
    select.addEventListener('change', () => { selected = Number(select.value); render(); });
    for (const button of buttons) button.addEventListener('click', () => { measure = button.dataset.measure; render(); });
    const setPosition=event=>{
      if (!plotWidth) return;
      const distance=event.clientX-svg.getBoundingClientRect().left-plotLeft;
      const n=Math.max(0,Math.min(points.length-1, Math.round(distance/plotWidth*(points.length-1))));
      if(n!==selected){selected=n;render()}
    };
    scrub.addEventListener('input',()=>{selected=Number(scrub.value);render()});
    svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;svg.setPointerCapture(e.pointerId);setPosition(e)});
    svg.addEventListener('pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))setPosition(e)});
    svg.addEventListener('click',setPosition);
    let size='';
    if ('ResizeObserver' in window) new ResizeObserver(()=>{
      const current=svg.clientWidth+','+svg.clientHeight;
      if(size!==current){size=current;render()}
    }).observe(svg);
    else window.addEventListener('resize', render);
    size=svg.clientWidth+','+svg.clientHeight;render();
  }

  const tabs = document.getElementById('evidence-switch');
  if (tabs) {
    const links = [...tabs.querySelectorAll('a')];
    tabs.setAttribute('role','tablist');
    function choose(hash, updateHistory) {
      const chosen = links.find(link => link.hash === hash) || links[0];
      for (const link of links) {
        const active = link === chosen;
        const view = document.querySelector(link.hash);
        const id = view.id;
        link.id = id + '-tab';
        link.setAttribute('role','tab');
        link.setAttribute('aria-controls',id);
        link.setAttribute('aria-selected',String(active));
        link.tabIndex = active ? 0 : -1;
        view.setAttribute('role','tabpanel');
        view.tabIndex = 0;
        view.setAttribute('aria-labelledby',link.id);
        view.hidden = !active;
      }
      if (updateHistory && location.hash !== chosen.hash) history.pushState(null, '', chosen.hash);
    }
    links.forEach((link, i) => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        choose(link.hash, true);
      });
      link.addEventListener('keydown', event => {
        const target = { ArrowRight:(i + 1) % links.length, ArrowLeft:(i + links.length - 1) % links.length, Home:0, End:links.length - 1 }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        choose(links[target].hash, true);
        links[target].focus();
      });
    });
    choose(location.hash, false);
    window.addEventListener('popstate', () => choose(location.hash, false));
    window.addEventListener('hashchange', () => choose(location.hash, false));
  }
  document.querySelectorAll('[data-price-chart]').forEach(chart => setUpChart(chart, window[chart.dataset.priceChart]));
})();
