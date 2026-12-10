(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const data = window.JAMAICA_ELECTIONS;
  if (!data) {
    byId('data-error').hidden = false;
    return;
  }

  const year = byId('year');
  const search = byId('search');
  const parish = byId('parish');
  const sort = byId('sort');
  const changed = byId('changed');
  const table = byId('result-rows');
  const detail = byId('district-detail');
  const number = new Intl.NumberFormat('en-JM');
  const percent = new Intl.NumberFormat('en-JM', {
    style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  const points = new Intl.NumberFormat('en-JM', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  const dateFormat = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long', timeZone: 'UTC',
  });
  const formatDate = (date) => dateFormat.format(new Date(date));
  const partyName = { JLP: 'Jamaica Labour Party', PNP: 'People’s National Party' };
  const parishes = [
    'Clarendon', 'Hanover', 'Kingston', 'Manchester', 'Portland', 'St. Andrew',
    'St. Ann', 'St. Catherine', 'St. Elizabeth', 'St. James', 'St. Mary',
    'St. Thomas', 'Trelawny', 'Westmoreland',
  ];
  const normalize = (value) => value.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

  const elections = Object.fromEntries(Object.entries(data.elections).map(([edition, source]) => {
    const rows = source.rows.map(([jlp, pnp, other, rejected, ballots, electors], id) => {
      const name = data.constituencies[id];
      return {
        id, name, parish: parishes.find((label) => name.startsWith(label + ' ')),
        jlp, pnp, other, rejected, ballots, electors, turnout: ballots / electors,
        winner: jlp > pnp ? 'JLP' : 'PNP', margin: Math.abs(jlp - pnp),
      };
    });
    const totals = Object.fromEntries(['jlp', 'pnp', 'other', 'ballots', 'electors']
      .map((key) => [key, rows.reduce((sum, row) => sum + row[key], 0)]));
    const jlpSeats = rows.filter((row) => row.winner === 'JLP').length;
    return [edition, {
      ...source, rows, ...totals, seats: { JLP: jlpSeats, PNP: rows.length - jlpSeats },
      valid: totals.jlp + totals.pnp + totals.other, turnout: totals.ballots / totals.electors,
    }];
  }));

  const seatChanged = (id) => elections[2020].rows[id].winner !== elections[2025].rows[id].winner;
  const changes = elections[2025].rows.filter((row) => seatChanged(row.id)).length;
  parishes.forEach((name) => parish.add(new Option(name, name)));

  let filtered = [];
  let selected = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canAnimate = typeof Element.prototype.animate === 'function';
  const chartAnimations = new WeakMap();

  function animateChartElement(element, keyframes, timing) {
    chartAnimations.get(element)?.cancel();
    chartAnimations.set(element, element.animate(keyframes, timing));
  }

  function playRegister() {
    const duration = 2100;
    const line = byId('register-line');
    const traveller = byId('register-traveller');
    const travel = byId('register-travel');
    animateChartElement(line, [
      { strokeDasharray: '1', strokeDashoffset: 1 },
      { strokeDasharray: '1', strokeDashoffset: 0 },
    ], { duration, easing: 'linear' });

    if (typeof travel.beginElement === 'function') {
      travel.beginElement();
      animateChartElement(traveller, [
        { opacity: 1 },
        { opacity: 1, offset: .86 },
        { opacity: 0 },
      ], { duration: duration + 300 });
    }

    document.querySelectorAll('.register-point').forEach((point, index) => {
      animateChartElement(point, [
        { opacity: .24, transform: 'scale(.65)' },
        { opacity: 1, transform: 'scale(1.7)', offset: .42 },
        { opacity: 1, transform: 'scale(1)' },
      ], { duration: 340, delay: (duration / 2) * index, fill: 'backwards' });
    });
  }

  function text(id, content) {
    byId(id).textContent = content;
  }

  function partyLabel(party) {
    const badge = document.createElement('span');
    badge.className = 'party-label';
    badge.dataset.party = party.toLowerCase();
    badge.textContent = party;
    return badge;
  }

  function barRow() {
    const row = document.createElement('div');
    row.className = 'bar-row';
    const heading = document.createElement('div');
    heading.className = 'bar-label';
    heading.append(document.createElement('span'), document.createElement('strong'));
    const track = document.createElement('div');
    track.className = 'bar-track';
    track.setAttribute('aria-hidden', 'true');
    track.append(document.createElement('span'));
    row.append(heading, track, document.createElement('small'));
    return row;
  }

  function renderBars(id, bars) {
    const chart = byId(id);
    bars.forEach(([label, value, series, formatted, note], index) => {
      const row = chart.children[index] || chart.appendChild(barRow());
      const [heading, track, caption] = row.children;
      row.dataset.series = series;
      heading.firstElementChild.textContent = label;
      heading.lastElementChild.textContent = formatted;
      const fill = track.firstElementChild;
      if (fill.style.getPropertyValue('--share') !== String(value)) {
        chartAnimations.get(fill)?.cancel();
        fill.style.setProperty('--share', value);
      }
      caption.textContent = note || '';
      caption.hidden = !note;
    });
  }

  const seatPositions = [[11, 56], [14, 77], [17, 98], [21, 119]].flatMap(([count, radius]) =>
    Array.from({ length: count }, (_, index) => {
      const angle = Math.PI * index / (count - 1);
      return {
        angle,
        x: (140 - Math.cos(angle) * radius) / 2.8,
        y: (126 - Math.sin(angle) * radius) / 1.36,
      };
    })
  ).sort((a, b) => a.angle - b.angle);
  const seatDots = seatPositions.map(({ x, y }) => {
    const dot = document.createElement('span');
    dot.style.left = x + '%';
    dot.style.top = y + '%';
    return dot;
  });
  const seatChart = byId('seat-chart');
  seatChart.append(...seatDots);

  function playSeats() {
    const { width, height } = seatChart.getBoundingClientRect();
    seatDots.forEach((dot, index) => {
      const { x, y } = seatPositions[index];
      const fromX = (50 - x) * width * .006;
      const fromY = (96 - y) * height * .006;
      animateChartElement(dot, [
        { opacity: 0, transform: 'translate(' + fromX + 'px, ' + fromY + 'px) scale(.5)' },
        { opacity: 1, transform: 'translate(0, -3px) scale(1.12)', offset: .78 },
        { opacity: 1, transform: 'none' },
      ], {
        duration: 690,
        delay: index * 11,
        easing: 'cubic-bezier(.2,.7,.3,1)',
        fill: 'backwards',
      });
    });
  }

  function playBars(chart) {
    chart.querySelectorAll('.bar-track span').forEach((fill, index) => {
      animateChartElement(fill, [
        { transform: 'scaleX(0)' },
        { transform: 'scaleX(' + fill.style.getPropertyValue('--share') + ')' },
      ], { duration: 1050, delay: 140 * index, easing: 'cubic-bezier(.2,.65,.3,1)', fill: 'backwards' });
    });
  }

  function renderOverview(animateChange = false) {
    const election = elections[year.value];
    const leadingParty = election.seats.JLP > election.seats.PNP ? 'JLP' : 'PNP';
    const seatTotal = election.seats[leadingParty];
    const voteGap = (election.jlp - election.pnp) / election.valid;
    text('election-date', 'General election · ' + formatDate(election.date));
    text('turnout', percent.format(election.turnout));
    text('turnout-note', number.format(election.ballots) + ' of ' + number.format(election.electors) + ' electors');
    text('majority', seatTotal + ' / ' + election.rows.length);
    text('majority-note', leadingParty + ' seats won · ' + (seatTotal - 32) + ' above majority');
    text('vote-gap', points.format(Math.abs(voteGap) * 100) + ' pp');
    text('vote-gap-note', (voteGap > 0 ? 'JLP' : 'PNP') + ' ahead by ' + number.format(Math.abs(election.jlp - election.pnp)) + ' valid votes');
    text('overview-status', year.value + ' election: turnout ' + percent.format(election.turnout) + ', ' + leadingParty + ' won ' + seatTotal + ' seats.');

    const changedDots = seatDots.filter((dot, index) => {
      const party = index < election.seats.JLP ? 'jlp' : 'pnp';
      const changed = dot.dataset.party && dot.dataset.party !== party;
      dot.dataset.party = party;
      return changed;
    });
    if (animateChange && canAnimate && !reducedMotion.matches && seatChart.classList.contains('chart-entered')) {
      changedDots.forEach((dot, index) => {
        animateChartElement(dot, [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-14px) scale(1.25)', offset: .42 },
          { transform: 'none' },
        ], { duration: 610, delay: index * 22, easing: 'ease-in-out' });
      });
    }
    const legend = Object.entries(election.seats).map(([party, count]) => {
      const item = document.createElement('div');
      item.append(partyLabel(party), document.createTextNode(partyName[party] + ' · ' + count));
      return item;
    });
    byId('seat-legend').replaceChildren(...legend);

    const voteBars = [['JLP', 'jlp'], ['PNP', 'pnp'], ['Other candidates', 'other']]
      .map(([label, key]) => [label, election[key] / election.valid, key,
        percent.format(election[key] / election.valid), number.format(election[key]) + ' votes']);
    renderBars('vote-chart', voteBars);

    const history = [
      ['2016', data.historical[2016].turnout / 100],
      ['2020', elections[2020].turnout],
      ['2025', elections[2025].turnout],
    ];
    renderBars('turnout-chart', history.map(([edition, turnout]) =>
      [edition, turnout, edition === year.value ? 'active' : 'history', percent.format(turnout)]));
  }

  function closeDetail(returnFocus = false) {
    const origin = selected === null ? null : document.getElementById('district-' + selected);
    selected = null;
    detail.hidden = true;
    if (origin) origin.setAttribute('aria-expanded', 'false');
    if (returnFocus) (origin || search).focus();
  }

  function showDetail(id, moveFocus = true) {
    if (selected !== null) closeDetail();
    selected = id;
    const previous = elections[2020].rows[id];
    const latest = elections[2025].rows[id];
    const swap = previous.winner !== latest.winner;
    text('district-title', latest.name);
    text('district-change', swap ? 'Seat changed from ' + previous.winner + ' to ' + latest.winner + '.' :
      latest.winner + ' won this seat at both elections.');
    const columns = [[2020, previous], [2025, latest]].map(([edition, row]) => {
      const column = document.createElement('div');
      const heading = document.createElement('h4');
      heading.textContent = edition + ' ';
      heading.append(partyLabel(row.winner));
      const facts = document.createElement('dl');
      const pairs = [
        ['JLP votes', number.format(row.jlp)], ['PNP votes', number.format(row.pnp)],
        ['Other valid votes', number.format(row.other)], ['Rejected ballots', number.format(row.rejected)],
        ['Winning margin', number.format(row.margin) + ' votes'], ['Voter turnout', percent.format(row.turnout)],
        ['Ballots cast', number.format(row.ballots)], ['Registered electors', number.format(row.electors)],
      ];
      for (const [label, value] of pairs) {
        const term = document.createElement('dt');
        term.textContent = label;
        const description = document.createElement('dd');
        description.textContent = value;
        facts.append(term, description);
      }
      column.append(heading, facts);
      return column;
    });
    byId('district-years').replaceChildren(...columns);
    detail.hidden = false;
    byId('district-' + id).setAttribute('aria-expanded', 'true');
    if (moveFocus) byId('district-title').focus();
  }

  function renderRows() {
    const query = normalize(search.value);
    const comparisons = {
      name: (a, b) => a.name.localeCompare(b.name),
      margin: (a, b) => a.margin - b.margin || a.name.localeCompare(b.name),
      turnout: (a, b) => b.turnout - a.turnout || a.name.localeCompare(b.name),
    };
    filtered = elections[year.value].rows.filter((row) =>
      (!parish.value || row.parish === parish.value) &&
      normalize(row.name).includes(query) &&
      (!changed.checked || seatChanged(row.id))
    ).sort(comparisons[sort.value]);

    table.replaceChildren(...filtered.map((row) => {
      const tr = document.createElement('tr');
      const name = document.createElement('th');
      name.scope = 'row';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'district-button';
      button.id = 'district-' + row.id;
      button.setAttribute('aria-controls', 'district-detail');
      button.setAttribute('aria-expanded', String(selected === row.id));
      button.textContent = row.name;
      button.addEventListener('click', () => {
        if (selected === row.id) closeDetail(true);
        else showDetail(row.id);
      });
      name.append(button);
      tr.append(name);
      const cells = [partyLabel(row.winner), number.format(row.jlp), number.format(row.pnp),
        percent.format(row.turnout), number.format(row.margin)];
      for (const value of cells) {
        const td = document.createElement('td');
        td.append(value);
        tr.append(td);
      }
      return tr;
    }));
    if (selected !== null && !filtered.some((row) => row.id === selected)) closeDetail();
    text('result-caption', year.value + ' constituency results');
    text('result-count', filtered.length + ' of ' + elections[year.value].rows.length + ' constituencies · ' + year.value);
    byId('table-region').scrollTop = 0;
    byId('table-hint').hidden = !filtered.length;
    byId('table-region').hidden = !filtered.length;
    byId('empty-results').hidden = !!filtered.length;
    byId('download').disabled = !filtered.length;
  }

  year.addEventListener('change', () => {
    renderOverview(true);
    renderRows();
  });
  search.addEventListener('input', renderRows);
  for (const control of [parish, sort, changed]) control.addEventListener('change', renderRows);
  text('show-changes', 'Explore the ' + changes + ' seats that changed party from 2020 to 2025');
  byId('show-changes').addEventListener('click', () => {
    search.value = parish.value = '';
    changed.checked = true;
    closeDetail();
    renderRows();
    changed.focus();
  });

  byId('reset').addEventListener('click', () => {
    search.value = parish.value = '';
    sort.value = 'name';
    changed.checked = false;
    closeDetail();
    renderRows();
    search.focus();
  });
  byId('close-detail').addEventListener('click', () => closeDetail(true));
  byId('download').addEventListener('click', () => {
    const heading = ['Year', 'Constituency', 'Parish', 'Winner', 'JLP votes', 'PNP votes', 'Other valid votes',
      'Rejected ballots', 'All ballots', 'Registered electors', 'Turnout percent', 'Margin in votes', 'Source'];
    const values = filtered.map((row) => [year.value, row.name, row.parish, row.winner, row.jlp, row.pnp, row.other,
      row.rejected, row.ballots, row.electors, (row.turnout * 100).toFixed(2), row.margin, elections[year.value].source]);
    const csv = [heading, ...values].map((line) =>
      line.map((value) => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'jamaica-election-' + year.value + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  renderOverview();
  renderRows();
  byId('dashboard').hidden = false;

  if (canAnimate) {
    const replayRegister = byId('replay-register');
    const replaySeats = byId('replay-seats');
    replayRegister.hidden = false;
    replaySeats.hidden = false;
    replayRegister.addEventListener('click', playRegister);
    replaySeats.addEventListener('click', playSeats);

    if ('IntersectionObserver' in window) {
      const visibleCharts = new Map([
        [document.querySelector('.register-plot'), playRegister],
        [seatChart, playSeats],
        [byId('vote-chart'), () => playBars(byId('vote-chart'))],
        [byId('turnout-chart'), () => playBars(byId('turnout-chart'))],
      ]);
      const visibleThreshold = .6;
      const observer = new IntersectionObserver((entries) => {
        for (const { intersectionRatio, target } of entries) {
          if (intersectionRatio < visibleThreshold) continue;
          target.classList.add('chart-entered');
          if (!reducedMotion.matches) visibleCharts.get(target)();
          observer.unobserve(target);
        }
      }, { threshold: visibleThreshold });
      for (const chart of visibleCharts.keys()) observer.observe(chart);
    }
  }
})();
