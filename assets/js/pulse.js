(() => {
  const pulse = window.JAMAICA_PULSE_LIVE_DATA;
  if (!pulse) return;

  const date = document.getElementById('pulse-date');
  date.dateTime = pulse.updatedAt.slice(0, 10);
  date.textContent = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long', timeZone: 'UTC',
  }).format(new Date(pulse.updatedAt));
  document.getElementById('pulse-standfirst').textContent = pulse.heroInterpretation;
  document.getElementById('pulse-reading').textContent = pulse.interpretation;

  const metrics = document.getElementById('pulse-metrics');
  for (const { label, value, period } of pulse.metrics) {
    const metric = document.createElement('div');
    const term = document.createElement('dt');
    const amount = document.createElement('dd');
    const date = document.createElement('small');
    term.textContent = label;
    amount.textContent = value;
    date.textContent = period;
    amount.append(date);
    metric.append(term, amount);
    metrics.append(metric);
  }
  metrics.hidden = false;

  const headlines = document.getElementById('pulse-headlines');
  for (const { type, summary } of pulse.headlines) {
    const item = document.createElement('li');
    const heading = document.createElement('strong');
    heading.textContent = type;
    item.append(heading, document.createElement('br'), summary);
    headlines.append(item);
  }

  const sources = document.getElementById('pulse-sources');
  for (const { name, url } of pulse.sourceWatch) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = url;
    link.textContent = name;
    item.append(link);
    sources.append(item);
  }
  document.getElementById('pulse-detail').hidden = false;
})();
