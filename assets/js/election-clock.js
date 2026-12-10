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
    return date && source?.startsWith('https://') ? { date, source } : null;
  }

  function showNotice(element, sentence, url) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = 'Official notice';
    element.replaceChildren(sentence + ' ', link);
    element.hidden = false;
  }

  function render() {
    const first = parseDay(find('clock-first-sitting').dateTime);
    if (!first) return;
    const today = todayInJamaica();
    const limit = addCalendarMonths(first, 60);
    const limitLabel = find('clock-limit');
    limitLabel.dateTime = limit.toISOString().slice(0, 10);
    limitLabel.textContent = display.format(limit);

    const dissolution = officialEvent('dissolution');
    const polling = officialEvent('polling');
    const dissolved = dissolution && dissolution.date <= today;
    const elapsed = Math.max(0, Math.min((dissolved ? dissolution.date : today) - first, limit - first));
    const percent = Math.round(elapsed / (limit - first) * 100);
    const progressText = find('clock-progress-text');
    find('clock-meter').value = percent;
    if (dissolved) {
      progressText.textContent = percent + '% of the ordinary term had elapsed at dissolution.';
    } else if (today >= limit) {
      progressText.textContent = 'Ordinary term limit reached. Check official notices for the next Parliament.';
    } else {
      progressText.textContent = percent + '% of the ordinary term elapsed by ' + display.format(today) + '.';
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
