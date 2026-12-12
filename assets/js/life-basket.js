(() => {
  'use strict';

  const board = document.querySelector('[data-price-chart]');
  const example = document.querySelector('.grocery-example');
  const chart = board?.querySelector('[data-scrub]');
  const data = window[board?.dataset.priceChart];
  if (!example || !data?.points?.length || !chart?.max) return;

  // Use the chart's calendar positions, including any gaps in the published series.
  const prices = new Map(data.points.filter(p => /^\d{4}-(0[1-9]|1[0-2])$/.test(p.month))
    .map(p => [p.month, p]));
  const first = [...prices.keys()].sort()[0];
  if (!first) return;
  const start = new Date(first + '-01T00:00Z');
  const dateAt = i => new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1));
  const month = date => date.toISOString().slice(0, 7);
  const format = length => new Intl.DateTimeFormat('en-GB', { month: length, year: 'numeric', timeZone: 'UTC' });
  const long = format('long'), short = format('short');
  const money = amount => 'J$' + amount.toLocaleString('en-JM');
  const find = key => example.querySelector('[data-basket-' + key + ']');
  const slider = find('month');
  const tag = example.querySelector('.grocery-tag');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const choices = example.querySelectorAll('[data-compare]');
  const amount = 1000;
  let previous = false;
  let last = '';
  let swing;

  slider.max = chart.max;
  find('start').textContent = short.format(start);
  find('end').textContent = short.format(dateAt(Number(chart.max)));
  choices[0].textContent = 'Since ' + short.format(start);

  function render() {
    const current = chart.value + ':' + previous;
    if (current === last) return;
    last = current;
    const i = Number(chart.value);
    const date = dateAt(i);
    const from = previous ? dateAt(i - 1) : start;
    const reading = prices.get(month(date));
    const base = prices.get(month(from));
    // STATIN publishes monthly rates before rounding its indices.
    const rate = previous ? reading?.change :
      (reading?.index > 0 && base?.index > 0 ? (reading.index / base.index - 1) * 100 : null);
    const available = Number.isFinite(rate);
    const change = available ? Math.round(amount * rate / 100) : null;
    const total = available ? money(amount + change) : '—';
    const when = long.format(date);
    const then = long.format(from);
    slider.value = i;
    slider.setAttribute('aria-valuetext', when + (available ? ', about ' + total : ', unavailable'));
    slider.style.setProperty('--filled', (i / Math.max(1, Number(chart.max))) * 100 + '%');
    find('date').textContent = short.format(date);
    find('total').textContent = total;
    find('difference').textContent = available ? money(Math.abs(change)) : 'No figure';
    find('label').textContent = !available ? '' : change > 0 ? 'more' : change < 0 ? 'less' : 'change';
    const sentence = find('sentence');
    if (!available) sentence.textContent = 'We don’t have the figures to compare ' + then + ' with ' + when + '.';
    else if (!previous && !i) sentence.textContent = 'Our basket starts at J$1,000 in ' + then + '. Pick a later month to see how the price changed.';
    else {
      const emphasis = document.createElement('strong');
      emphasis.textContent = total;
      sentence.replaceChildren('Groceries that cost J$1,000 in ' + then.replace(' ', '\u00a0') +
        ' would cost about ', emphasis, ' in ' + when.replace(' ', '\u00a0') + '.');
    }
    if (!example.hidden && !still.matches && tag.animate) {
      swing?.cancel();
      swing = tag.animate([{rotate: '0deg'}, {rotate: '6deg'}, {rotate: '-2deg'}, {rotate: '0deg'}],
        {duration: 390, easing: 'ease-out'});
    }
    find('method').textContent = !available ? 'A missing figure is never counted as zero.' : previous
      ? 'We apply the published monthly change (' + rate.toFixed(1) + '%) to J$1,000 and round to the nearest dollar.'
      : 'We multiply J$1,000 by the ' + when + ' price index (' + reading.index.toFixed(1) +
        '), divide by the ' + then + ' index (' + base.index.toFixed(1) + ') and round to the nearest dollar.';
    const sources = find('sources');
    sources.replaceChildren();
    for (const item of new Set(previous ? [reading] : [base, reading])) {
      if (!item?.source) continue;
      const link = document.createElement('a');
      link.href = item.source;
      link.textContent = 'STATIN · ' + short.format(new Date(item.month + '-01T00:00Z')) + ' (PDF)';
      if (sources.childNodes.length) sources.append(' · ');
      sources.append(link);
    }
  }

  choices.forEach(button => button.addEventListener('click', () => {
    previous = button.dataset.compare === 'previous';
    choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    render();
  }));

  // Keep chart drag, month select and both sliders on one month without changing the chart API.
  slider.addEventListener('input', () => {
    chart.value = slider.value;
    chart.dispatchEvent(new Event('input', { bubbles: true }));
  });
  new MutationObserver(render).observe(chart, { attributes: true, attributeFilter: ['aria-valuetext'] });
  render();
  example.hidden = false;
})();
