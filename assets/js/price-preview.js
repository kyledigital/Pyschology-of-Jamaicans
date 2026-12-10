// A compact, labelled view of the last three readings of a monthly index.
// A missing calendar month leaves a break in the line.
(() => {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svgNode = (name, attributes, label) => {
    const node = document.createElementNS(svgNS, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (label) node.textContent = label;
    return node;
  };
  function drawPreview(container, data) {
    if (!Array.isArray(data?.points)) return;
    const points = data.points.slice(-3).filter(point => /^\d{4}-(0[1-9]|1[0-2])$/.test(point?.month));
    if (points.length < 2) return;
    const monthNumber = value => Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7));
    const monthLabel = new Intl.DateTimeFormat('en-GB', {month: 'short', timeZone:'UTC'});
    const values = points.map(point => point.index).filter(Number.isFinite);
    if (!values.length) return;
    const first = monthNumber(points[0].month);
    const last = monthNumber(points.at(-1).month);
    if (!(last > first)) return;
    const low = Math.floor(Math.min(...values) / 2) * 2 - 2;
    const high = Math.ceil(Math.max(...values) / 2) * 2 + 2;
    const x = month => 53 + 302 * (monthNumber(month) - first) / (last - first);
    const y = value => 151 - 123 * (value - low) / (high - low);
    const svg = svgNode('svg', {viewBox:'0 0 404 182', role:'img',
      'aria-label':points.map(p => p.month + ', ' + (Number.isFinite(p.index) ? p.index.toFixed(1) : 'unavailable')).join('. ')});
    for (const tick of [low, (low + high)/2, high]) {
      svg.append(svgNode('line', {x1:36,x2:383,y1:y(tick),y2:y(tick),class:'preview-grid'}));
      svg.append(svgNode('text', {x:0,y:y(tick)+4,class:'preview-axis'}, String(tick)));
    }
    points.forEach((point, index) => {
      const px = x(point.month);
      svg.append(svgNode('text', {x:px,y:174,'text-anchor':'middle',class:'preview-axis'},
        monthLabel.format(new Date(point.month + '-01T00:00:00Z')) + ' ’' + point.month.slice(2, 4)));
      if (!Number.isFinite(point.index)) return;
      const py = y(point.index);
      const prev = points[index-1];
      if (prev && Number.isFinite(prev.index) && monthNumber(point.month) - monthNumber(prev.month) === 1) {
        svg.append(svgNode('line', {x1:x(prev.month),x2:px,y1:y(prev.index),y2:py,class:'preview-segment'}));
      }
      svg.append(svgNode('circle', {cx:px,cy:py,r:4.5,class:'preview-point'}));
      svg.append(svgNode('text', {x:px,y:py-12,'text-anchor':'middle',class:'preview-value'}, point.index.toFixed(1)));
    });
    container.replaceChildren(svg);
  }
  for (const container of document.querySelectorAll('[data-price-preview]')) {
    drawPreview(container, window[container.dataset.pricePreview]);
  }
})();
