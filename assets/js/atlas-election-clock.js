(() => {
  'use strict';

  const clock = document.getElementById('election-clock');
  if (!clock) return;

  const find = (id) => clock.querySelector('#' + id);
  const jamaicaDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Jamaica', year: 'numeric', month: '2-digit', day: '2-digit',
  });
  const display = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', dateStyle: 'long' });
  const day = 86400000;

  // All arithmetic uses civil dates at UTC midnight. Only "today" needs an instant.
  function todayInJamaica() {
    const parts = Object.fromEntries(jamaicaDate.formatToParts(new Date()).map(({ type, value }) => [type, value]));
    return parseDay([parts.year, parts.month, parts.day].join('-'));
  }

  function parseDay(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const value = new Date(iso + 'T00:00:00Z');
    return Number.isFinite(value.getTime()) && value.toISOString().slice(0, 10) === iso ? value : null;
  }

  function addCalendarMonths(date, months) {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + months;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay)));
  }

  // A verified event needs both a calendar date and a link to the official notice.
  // On the section, pair data-dissolution-date with data-dissolution-source,
  // or data-polling-date with data-polling-source. No event is inferred from time.
  function officialEvent(key) {
    const date = parseDay(clock.dataset[key + 'Date']);
    const source = clock.dataset[key + 'Source'];
    if (!date || !source) return null;
    try {
      const url = new URL(source);
      const official = /(^|\.)(gov\.jm|ecj\.com\.jm)$/.test(url.hostname);
      return url.protocol === 'https:' && official ? { date, source } : null;
    } catch { return null; }
  }

  function showNotice(element, sentence, url) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = 'Official notice';
    element.replaceChildren(sentence + ' ', link);
    element.hidden = false;
  }

  // Enhance the source-based readout only when its calendar inputs are valid.
  const progress = find('clock-progress');
  const heading = clock.querySelector('.clock-heading');
  const details = clock.querySelector('details.know');
  const dates = clock.querySelector('.clock-dates');
  const officialCheck = find('clock-status').nextElementSibling;
  const compact = matchMedia('(max-width: 970px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let mode = 'day';
  let figures;
  let lastDisplay = '';
  let currentPhase;
  const element = (tag, name, text = '') => {
    const node = document.createElement(tag);
    node.className = name;
    node.textContent = text;
    return node;
  };
  const face = element('div', 'counter-face');
  face.setAttribute('aria-hidden', 'true');
  const caption = element('output', 'counter-caption');
  const origin = element('p', 'term-start', 'First sitting · ' + find('clock-first-sitting').textContent);
  caption.setAttribute('aria-live', 'polite');
  caption.setAttribute('aria-atomic', 'true');
  const units = element('div', 'counter-choices');
  units.setAttribute('role', 'group');
  units.setAttribute('aria-label', 'Election clock display');
  const shortDate = new Intl.DateTimeFormat('en-GB', {
    day:'numeric', month:'short', year:'numeric', timeZone:'UTC',
  });
  const alignDates = () => {
    if (compact.matches) {
      details.querySelector('summary').after(dates);
    } else {
      clock.querySelector('.clock-layout').append(dates);
    }
  };
  const labels = { poll:'Poll', day:'Days', week:'Weeks', share:'Term %' };
  function buildCounter() {
    clock.classList.add('has-counter');
    heading.append(find('clock-status'), officialCheck, find('clock-window'), find('clock-countdown'));
    const lastCheck = officialCheck.querySelector('time');
    const checkDate = parseDay(lastCheck?.dateTime);
    const checkLink = officialCheck.querySelector('a');
    if (checkDate && checkLink) {
      lastCheck.textContent = shortDate.format(checkDate);
      officialCheck.replaceChildren(checkLink, ' checked ', lastCheck);
    }
    const centre = element('div', 'counter-plates');
    centre.append(face, caption);
    progress.prepend(origin, centre, units);
    for (const [key, text] of Object.entries(labels)) {
      const button = element('button', 'counter-unit', text);
      button.type = 'button';
      button.dataset.mode = key;
      if (key === 'poll') button.setAttribute('aria-label', 'Days until polling day');
      button.addEventListener('click', () => {
        mode = key;
        draw();
      });
      units.append(button);
    }
    details.querySelector('summary').textContent = 'Dates, rules & sources';
    alignDates();
    compact.addEventListener('change', alignDates);
  }

  // The old upper leaf swings towards the viewer before the new lower leaf lands.
  function half(which, digit) {
    const part = element('span', 'counter-half ' + which);
    part.append(element('span', '', digit));
    return part;
  }
  function setNumber(next) {
    if (lastDisplay === next) return;
    const previous = lastDisplay.padStart(next.length, ' ').slice(-next.length);
    const leaves = [...next].map((digit, i) => {
      const plate = element('span', 'counter-digit');
      plate.append(half('is-top', digit), half('is-base', digit));
      if (digit !== previous[i] && !still.matches && lastDisplay) {
        plate.style.setProperty('--stagger', (next.length - 1 - i) * 44 + 'ms');
        const oldBase = half('is-base saved-base', previous[i]);
        const turn = half('is-top folding', previous[i]);
        const land = half('is-base landing', digit);
        land.addEventListener('animationend', () => {
          oldBase.remove(); turn.remove(); land.remove();
        }, { once:true });
        plate.append(oldBase, turn, land);
      }
      return plate;
    });
    face.replaceChildren(...leaves);
    lastDisplay = next;
  }
  function draw() {
    const {days, share, remaining, during} = figures;
    origin.hidden = mode === 'poll';
    for (const button of units.children) {
      button.hidden = button.dataset.mode === 'poll' && !during;
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    }
    const weeks = Math.floor(days / 7);
    const what = {
      poll: [remaining, remaining === 1 ? 'day to the poll' : 'days to the poll'],
      day: [days, days === 1 ? 'day elapsed' : 'days elapsed'],
      week: [weeks, weeks === 1 ? 'full week' : 'full weeks'],
      share: [share + '%', 'of term elapsed'],
    }[mode];
    const printed = String(what[0]);
    setNumber(printed.padStart(3, '0'));
    caption.replaceChildren(element('span', 'sr-only', printed + ' '), document.createTextNode(what[1]));
  }

  function render() {
    const first = parseDay(find('clock-first-sitting').dateTime);
    if (!first) return;
    if (!figures) buildCounter();
    const today = todayInJamaica();
    const limit = addCalendarMonths(first, 60);
    const limitLabel = find('clock-limit');
    limitLabel.dateTime = limit.toISOString().slice(0, 10);
    limitLabel.textContent = display.format(limit);

    const announcedDissolution = officialEvent('dissolution');
    const dissolution = announcedDissolution?.date >= first ? announcedDissolution : null;
    const announcedPoll = officialEvent('polling');
    const polling = announcedPoll?.date > first &&
      (!dissolution || (announcedPoll.date >= dissolution.date && announcedPoll.date <= addCalendarMonths(dissolution.date, 3)))
      ? announcedPoll : null;
    const dissolved = dissolution && dissolution.date <= today;
    const elapsed = Math.max(0, Math.min((dissolved ? dissolution.date : today) - first, limit - first));
    const percent = elapsed === limit - first ? 100 : Math.min(99, Math.round(elapsed / (limit - first) * 100));
    const progressText = find('clock-progress-text');
    find('clock-meter').value = percent;
    const dial = find('term-dial');
    if (dial) {
      dial.style.setProperty('--elapsed', percent + '%');
      dial.textContent = percent + '%';
    }
    if (dissolved) {
      progressText.textContent = percent + '% of term at dissolution';
    } else if (today >= limit) {
      progressText.textContent = 'Ordinary term limit reached. Check official notices for the next Parliament.';
    } else {
      progressText.textContent = percent + '% of term · ' + shortDate.format(today);
    }
    find('clock-progress').hidden = false;

    const windowNotice = find('clock-window');
    windowNotice.hidden = true;
    if (dissolved) {
      const lastDay = addCalendarMonths(dissolution.date, 3);
      showNotice(windowNotice, 'Parliament dissolved on ' + display.format(dissolution.date) +
        '. The three-month election window runs through ' + display.format(lastDay) + '.', dissolution.source);
    }

    const status = find('clock-status');
    const countdown = find('clock-countdown');
    status.textContent = 'Polling day not announced';
    countdown.hidden = true;
    if (polling) {
      status.textContent = 'Polling day · ' + display.format(polling.date);
      const days = (polling.date - today) / day;
      let message = 'The announced polling date has passed.';
      if (days > 0) message = days + (days === 1 ? ' day' : ' days') + ' until polling day.';
      if (days === 0) message = 'Today is polling day.';
      showNotice(countdown, message, polling.source);
    }
    const remaining = polling ? (polling.date - today) / day : null;
    const during = remaining !== null && remaining >= 0;
    if (during !== currentPhase) {
      currentPhase = during;
      mode = during ? 'poll' : 'day';
    }
    figures = { days:elapsed / day, share:percent, remaining, during };
    draw();
  }

  render();
  // Update a tab that crosses midnight, including one restored from sleep.
  const midnight = Date.now() - todayInJamaica().getTime() - 5 * 60 * 60 * 1000;
  setTimeout(() => {
    render();
    setInterval(render, day);
  }, day - midnight);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) render();
  });
})();
