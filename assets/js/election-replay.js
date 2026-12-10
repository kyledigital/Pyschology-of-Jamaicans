(() => {
  'use strict';

  const root = document.getElementById('election-replay');
  if (!root) return;
  const boundaries = window.JAMAICA_CONSTITUENCY_MAP;
  const election = window.JAMAICA_ELECTIONS;
  const names = election?.constituencies;
  const final = election?.elections?.[2025];
  const preliminary = window.JAMAICA_PRELIMINARY_2025;
  if (!names || !boundaries || !Array.isArray(preliminary) || !Array.isArray(final?.rows) ||
      names.length !== boundaries.features.length) return;

  const reports = {
    preliminary: {
      rows: preliminary, label: 'Preliminary leads', partyLabel: 'leading', stamp: '3 Sep 2025 · 11:15 p.m.',
      printed: '2025-09-03T23:15:00-05:00', source: 'https://www.ecj.com.jm/wp-content/uploads/2025/09/General-Election-2025-Preliminary-Summary-2.pdf',
    },
    final: {
      rows: final.rows, label: 'Final seats won', partyLabel: 'won', stamp: '24 Sep 2025 · 3:02 p.m.',
      printed: '2025-09-24T15:02:00-05:00', source: final.source,
    },
  };

  const byId = id => root.querySelector('#replay-' + id);
  const number = new Intl.NumberFormat('en-JM');
  const svg = byId('shapes');
  const select = byId('seat');
  const ns = 'http://www.w3.org/2000/svg';
  const paths = [];
  let stage = 'preliminary';
  let selected = Math.max(0, names.indexOf('Kingston Central'));
  let results = [];

  // The third column combines minor parties and independents. Never award a
  // seat when that aggregate could conceal the identity of the leading candidate.
  function readSeat(row) {
    if (row === null) return { state: 'unreported' };
    const votes = row?.slice(0, 3);
    if (votes?.length !== 3 || !votes.every(value => Number.isSafeInteger(value) && value >= 0)) return { state: 'missing' };
    const [jlp, pnp, other] = votes;
    if (other >= Math.max(jlp, pnp)) return { state: 'unclear', votes };
    if (jlp === pnp) return { state: 'tied', votes };
    return { state: jlp > pnp ? 'jlp' : 'pnp', votes, margin: Math.abs(jlp - pnp) };
  }

  function svgElement(tag, attrs) {
    const element = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    return element;
  }
  const defs = svgElement('defs', {});
  for (const party of ['jlp', 'pnp']) {
    const pattern = svgElement('pattern', { id: 'replay-ink-' + party, patternUnits: 'userSpaceOnUse', width: 8, height: 8 });
    pattern.append(svgElement('rect', {width: 8, height: 8, fill: 'var(--' + party + ')'}));
    pattern.append(svgElement('path', {d:'M-2 2L2 -2M0 8L8 0M6 10L10 6', stroke: '#fff3d8', 'stroke-width': 1.3, opacity: .55}));
    defs.append(pattern);
  }
  svg.append(defs);
  svg.setAttribute('viewBox', '0 0 ' + boundaries.size.join(' '));
  for (const [index, feature] of boundaries.features.entries()) {
    const path = svgElement('path', { d: feature[2], 'fill-rule': 'evenodd', class: 'replay-region' });
    const title = svgElement('title', {});
    path.append(title);
    path.addEventListener('click', () => showSeat(index, true));
    paths.push(path);
    svg.append(path);
  }
  for (const {name, index} of names.map((name, index) => ({name, index})).sort((a, b) => a.name.localeCompare(b.name))) {
    select.add(new Option(name, index));
  }

  function reading(result) {
    if (result.state === 'missing') return 'Record unavailable in this copy.';
    if (result.state === 'unreported') return 'Unreported in this snapshot.';
    if (result.state === 'unclear') return 'Individual leader unavailable.';
    if (result.state === 'tied') return 'The two leading parties are tied.';
    const margin = number.format(result.margin) + (result.margin === 1 ? ' vote.' : ' votes.');
    return result.state.toUpperCase() + (stage === 'final' ? ' won by ' : ' led by ') + margin;
  }

  function showSeat(index, announce) {
    paths[selected]?.classList.remove('replay-selected');
    selected = index;
    select.value = String(selected);
    const path = paths[selected];
    path.classList.add('replay-selected');
    svg.append(path);
    const result = results[selected];
    byId('seat-result').textContent = reading(result);
    const votes = byId('votes');
    votes.replaceChildren();
    if (result.votes) {
      ['JLP votes', 'PNP votes', 'Other votes'].forEach((label, column) => {
        const term = document.createElement('dt');
        const value = document.createElement('dd');
        term.textContent = label;
        value.textContent = number.format(result.votes[column]);
        votes.append(term, value);
      });
    }
    if (announce) byId('announcement').textContent = reports[stage].label + '. ' + names[selected] + '. ' + reading(result);
  }

  function renderStage(next, announce) {
    stage = next;
    root.dataset.replayStage = next;
    const report = reports[next];
    results = names.map((_, index) => readSeat(report.rows[index]));
    const count = state => results.filter(result => result.state === state).length;
    for (const party of ['jlp', 'pnp']) {
      byId(party + '-key').textContent = party.toUpperCase() + ' ' + report.partyLabel;
      byId(party + '-count').textContent = count(party);
    }
    byId('unreported').textContent = '(' + count('unreported') + ')';
    byId('tally-label').textContent = report.label;
    results.forEach((result, index) => {
      paths[index].dataset.party = result.state;
      paths[index].firstElementChild.textContent = names[index] + ' · ' + reading(result);
    });
    const stamp = document.createElement('time');
    stamp.dateTime = report.printed;
    stamp.textContent = report.stamp;
    const link = document.createElement('a');
    link.href = report.source;
    link.textContent = stage === 'preliminary' ? 'EOJ preliminary report' : 'ECJ final report';
    byId('time').replaceChildren(link, document.createElement('br'), 'Printed ', stamp);
    const gaps = count('missing') + count('unclear') + count('tied');
    const confirmed = count('jlp') + count('pnp');
    const changed = names.map((name, index) => ({
      name, first: readSeat(preliminary[index]), last: readSeat(final.rows[index]),
    })).filter(({first, last}) => first.margin && last.margin && first.state !== last.state);
    let takeaway = 'The available records identify a leader in ' + confirmed + ' of ' + names.length + ' constituencies.';
    if (!gaps && changed.length === 1) {
      const {name, first, last} = changed[0];
      takeaway = name + ' went from a ' + first.margin + '-vote ' + first.state.toUpperCase() +
        ' lead on election night to a ' + last.margin + '-vote ' + last.state.toUpperCase() + ' win in the final count.';
    }
    byId('takeaway').textContent = takeaway;
    showSeat(selected, announce);
  }
  root.querySelectorAll('input[name="replay-count"]').forEach(radio => {
    radio.addEventListener('change', () => { if (radio.checked) renderStage(radio.value, true); });
  });
  select.addEventListener('change', () => showSeat(Number(select.value), true));
  renderStage(root.querySelector('input[name="replay-count"]:checked').value, false);
  byId('interactive').hidden = false;
  byId('unavailable').hidden = true;
})();
