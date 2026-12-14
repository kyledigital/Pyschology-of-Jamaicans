(() => {
  'use strict';

  const reviewDate = '2026-12-14';
  const directory = 'https://www.nwcjamaica.com/advisories.php';
  const notices = [
    {
      place:'Windsor Forest', parish:'Portland', date:'2026-12-14', time:'9:12 am',
      areas:['Windsor Forest','Commodore','Hartford','Fair Prospect','sections of Black Rock','sections of Long Bay'],
      vicinity:'NWC also included nearby areas.',
      reason:'NWC reported a JPS power supply problem at the Windsor Forest facility.',
      timing:'The facility needs power to restart. No restoration time was given.',
      file:'4-20261214-NWC AWAITING JPSCO TO CORRECT A POWER SUPPLY ISSUE IN PORTLAND.pdf'
    },
    {
      place:'Charles Town', parish:'St. Ann', date:'2026-12-13', time:'4:12 pm',
      areas:['Charles Town','Windsor Heights'],
      reason:'NWC reported a mechanical problem at the Charles Town facility in St. Ann.',
      timing:'Assessment pending at publication. No restoration time was given.',
      file:'4-20261213-NWC WORKING TO RESOLVE MECHANICAL ISSUE AT THE CHARLES TOWN FACILITY, ST. ANN.pdf'
    },
    {
      place: 'Long Hill', parish: 'St. Elizabeth', date: '2026-12-11', time: '4:12 pm',
      areas: ['Junction', 'Comma Pen', 'Nain', 'Gazeland', 'Cheapside', 'Exton', 'Bull Savannah'],
      vicinity: 'NWC also included surrounding areas.',
      reason: 'NWC reported an electro-mechanical fault at Long Hill and a delay getting a replacement part.',
      timing: 'Water trucking continued. NWC gave no restoration time.',
      file: '4-20261211-News-Release-Long- Hill-December-11-2026.pdf'
    },
    {
      place: 'Charles Town', parish: 'St. Mary', date: '2026-12-11', time: '3:12 pm',
      areas: ['Three Hills', 'Rock Cottage', 'Charles Town', 'Ross Common', 'Hill Sixty', 'Pascot', 'Breezy Hill', 'Collins Street', 'Goshen Street'],
      vicinity: 'NWC also included nearby areas.',
      reason: 'NWC reported a mechanical fault at Charles Town. Crews needed to remove the pump for inspection.',
      timing: 'NWC gave no restoration time.',
      file: '4-20261211-NECESSARY PUMP EXTRACTION DUE TO MECHANICAL FAULT AT THE CHARLES TOWN FACILITY, ST. MARY.pdf'
    },
    {
      place: 'Malvern', parish: 'St. Elizabeth', date: '2026-12-11', time: '3:12 pm',
      areas: ['Malvern', 'Munro', 'Hampton', 'Bethlehem', 'Belleview Housing Scheme', 'Seaview', 'Top Hill', 'Southfield', 'Congo Hole', 'Yardley Chase', 'St. Marys', 'Portsea', 'Milksham', 'Red Bank', 'Round Hill', 'Top Flagaman'],
      vicinity: 'NWC also included surrounding areas.',
      reason: 'NWC reported water trucking in the affected communities. The notice gave no cause for the interruption.',
      timing: 'NWC aimed to restore supply by Monday 14 December 2026.',
      file: '4-20261211-News- Release - Malvern-December-11-2026.pdf'
    },
    {
      place: 'Turtle River / Snow Hill', parish: 'St. Ann', date: '2026-12-09', time: '11:12 am',
      areas: ['Spring Piece', 'Snow Hill'],
      reason: 'NWC reported that partial JPS power at the facility had stopped water service. It was waiting for full power to restart operations.',
      timing: 'NWC gave no restart time.',
      file: '4-20261209-NWC AWAITING POWER (JPSCO) TO RE-START OPERATIONS AT THE TURTLE RIVER_SNOW HILL FACILITY, ST. ANN.pdf'
    },
    {
      place: 'Minard', parish: 'St. Ann', date: '2026-12-09', time: '10:12 am',
      areas: ['Browns Town', 'Huntley', 'Trysee', 'Liberty Valley', 'York Castle', 'Standfast', 'Goshen', 'Bennin', 'Minard Hill', 'Orange Hill', 'Top Road', 'Clarke Crescent', 'Wesley Crescent', "St. Hilda’s Drive"],
      vicinity: 'NWC also included surrounding areas.',
      reason: 'NWC reported a mechanical problem with a pump at Minard. Maintenance interrupted supply to the communities it serves.',
      timing: 'The repair target was 5 pm on 9 December.',
      file: '4-20261209-NECESSARY MAINTENANCE WORKS AT THE MINARD FACILITY DISRUPT WATER SUPPLY.pdf'
    },
    {
      place: 'Hope Bay', parish: 'Portland', date: '2026-12-08', time: '9:12 pm',
      areas: ['Hope Bay', 'Union', 'Hermitage', 'Cooling Springs', 'Hopefield'],
      vicinity: 'NWC also included nearby areas.',
      reason: 'NWC said several leaks in the distribution network had interrupted supply. Crews had isolated the leaks for repair.',
      timing: 'The repair target was 6 pm on 9 December.',
      file: '4-20261208-NECESSARY LEAK REPAIRS DISRUPT WATER SUPPLY IN PORTLAND.pdf'
    },
    {
      place: 'Oracabessa to Port Maria', parish: 'St. Mary', date: '2026-12-08', time: '7:12 pm',
      areas: ['Oracabessa', 'Port Maria'],
      vicinity: 'The notice covers the stretch between these towns.',
      reason: 'NWC scheduled a shutdown to repair leaks on the 12-inch transmission main near Race Course and Galina.',
      timing: 'NWC scheduled the work for 9 am to 6 pm on 9 December.',
      file: '4-20261208-NWC TO UNDERTAKE URGENT LEAK REPAIRS IN ST. MARY ON WEDNESDAY, DECEMBER 09 2026.pdf'
    }
  ];
  const dateFormat = new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'});
  const day = value => new Date(value + 'T00:00:00Z');
  const formatDate = value => dateFormat.format(day(value));
  const searchable = text => text.toLowerCase().replace(/[.’']/g, '').replace(/\bsaint\b/g, 'st').trim();

  function isDay(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = day(value);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }

  function verifiedNotices(records, checked) {
    if (!Array.isArray(records) || !isDay(checked)) return [];
    return records.filter(record => record && isDay(record.date) && record.date <= checked &&
      [record.place, record.parish, record.reason, record.file].every(value => typeof value === 'string' && value.trim()) &&
      record.file.endsWith('.pdf') && Array.isArray(record.areas) && record.areas.length &&
      record.areas.every(area => typeof area === 'string' && area.trim()));
  }

  function lookup(records, query, parish) {
    const words = searchable(query).split(/\s+/);
    return records.filter(record => {
      const names = searchable([record.place, record.parish, ...record.areas].join(' '));
      return (!parish || record.parish === parish) && words.every(word => names.includes(word));
    });
  }

  function node(tag, content, className) {
    const result = document.createElement(tag);
    if (content) result.textContent = content;
    if (className) result.className = className;
    return result;
  }

  function noticeEntry(record, open) {
    const detail = node('details', '', 'wn-entry');
    detail.open = open;
    const summary = node('summary');
    summary.append(node('span', record.place, 'wn-name'), node('span', record.parish, 'wn-parish'));
    const communities = node('p');
    communities.append(node('strong', 'Affected areas. '), record.areas.join(', ') + '. ' + (record.vicinity || ''));
    const source = node('a', 'Read the NWC notice (PDF)');
    source.href = 'https://nwcjamaica.com/Articles/' + encodeURIComponent(record.file);
    const updated = node('p', '', 'wn-date');
    const time = node('time', formatDate(record.date));
    time.dateTime = record.date;
    updated.append('NWC update · ', time, record.time ? ' · ' + record.time : ' · time unavailable');
    const body = node('div', '', 'wn-body');
    body.append(updated, communities, node('p', record.reason), node('p', [record.timing, 'Restoration unconfirmed.'].filter(Boolean).join(' ')), source);
    detail.append(summary, body);
    return detail;
  }

  function setup(root, records, checked, now = new Date()) {
    const valid = verifiedNotices(records, checked);
    const parishes = [...new Set(valid.map(record => record.parish))].sort();
    root.innerHTML = `
      <div class="wn-search">
        <label for="water-community">Find your community or parish</label>
        <input type="search" id="water-community" placeholder="Try Snow Hill or Portland" autocomplete="off" spellcheck="false">
        <label for="water-parish">Limit to a parish</label>
        <select id="water-parish"><option value="">All pilot parishes</option></select>
        <p data-wn-scope></p>
        <a class="wn-directory" href="${directory}">Check all NWC notices</a>
      </div>
      <div class="wn-results"><p class="wn-status" role="status" aria-atomic="true"></p><div data-wn-list></div></div>
      <details class="wn-method"><summary>How we know</summary><p>We checked the listed communities, reason and work window against each original NWC notice. Times beside the dates come from the NWC advisory index. A repair target gives the expected end of work. Only a later service update can confirm restoration.</p><p data-wn-review></p></details>`;
    const field = root.querySelector('input');
    const select = root.querySelector('select');
    const list = root.querySelector('[data-wn-list]');
    const status = root.querySelector('[role="status"]');
    const latest = valid.map(record => record.date).sort().at(-1);
    const lead = document.querySelector('[data-lead-tap]');
    if (lead) lead.textContent = latest ? 'NWC notices · ' + formatDate(latest) : 'No verified notice available';
    const reviewLabel = isDay(checked) ? 'Sources checked ' + formatDate(checked) + '.' : 'The source review date is unavailable.';
    root.querySelector('[data-wn-review]').textContent = reviewLabel + ' Each entry links to its original PDF.';
    const older = Number(now) - Number(day(checked)) >= 7 * 86400000;
    const coverage = parishes.length ? 'Pilot coverage · ' + parishes.join(', ') + '. ' : 'Partial coverage. ';
    root.querySelector('[data-wn-scope]').textContent = (older ? 'Older snapshot. ' : '') + coverage + reviewLabel + ' Your water may be off even if your area has no listed notice.';
    for (const parish of parishes) select.add(new Option(parish, parish));
    function render() {
      const matches = lookup(valid, field.value, select.value);
      list.replaceChildren();
      if (!matches.length) {
        status.textContent = valid.length ? 'No matching notice in this pilot.' : 'No verified notice available in this snapshot.';
        return;
      }
      status.textContent = matches.length + (matches.length === 1 ? ' matching notice' : ' matching notices');
      for (const [index, item] of matches.entries()) list.append(noticeEntry(item, index === 0));
    }
    field.addEventListener('input', render);
    select.addEventListener('change', render);
    render();
  }

  if (typeof document !== 'undefined') {
    const root = document.querySelector('[data-water-notices]');
    if (root) setup(root, notices, reviewDate);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {notices, reviewDate, verifiedNotices, lookup, setup};
})();
