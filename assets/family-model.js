// Arithmetic is independent of the UI so a missing observation cannot become a free trip.
(() => {
  'use strict';
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const clock = str => {
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(str)) return null;
    const [h, m] = str.split(':').map(Number);
    return h * 60 + m;
  };
  function journey(trip, fares, method) {
    if (!trip?.legs?.length) return null;
    let fare = 0, onboard = 0;
    for (const {id, out, back} of trip.legs) {
      const rate = fares?.[id]?.[method];
      if (!valid(rate) || !rate || !out || !back) return null;
      const times = [...out, ...back].map(clock);
      if (times.length !== 4 || !times.every(valid) || times.some((n,i) => i && n <= times[i-1])) return null;
      fare += rate;
      onboard += times[1] - times[0] + times[3] - times[2];
    }
    const first = trip.legs[0], last = trip.legs[trip.legs.length - 1];
    const out = clock(last.out[1]) - clock(first.out[0]);
    const back = clock(first.back[1]) - clock(last.back[0]);
    for (let i = 1; i < trip.legs.length; ++i) {
      const a = trip.legs[i-1], b = trip.legs[i];
      if (clock(b.out[0]) <= clock(a.out[1]) || clock(a.back[0]) <= clock(b.back[1])) return null;
    }
    return {fare, out, back, minutes: out + back, gap: out + back - onboard, onboard};
  }
  function calculate(c, x) {
    const issue = problem => ({problem, total: null, time: null, balance: null});
    if (!valid(x.rent)) return issue('Enter a monthly rent');
    if (!valid(c.days) || c.days > 31 || !valid(c.riders) || !c.riders || c.riders > 6) return issue('Check travel days and adults');
    if (c.days && !valid(x.returnCost)) return issue('Choose a route or add travel');
    if (x.school !== null && (!valid(c.schoolDays) || c.schoolDays > 31)) return issue('Check school days');
    if (![x.school, x.care, x.extra, x.feeder, c.basics].every(n => n === null || valid(n))) return issue('Check the costs you entered');
    const rent = x.rent;
    const travel = c.days ? x.returnCost * c.riders * c.days : 0;
    const connections = x.feeder === null ? null : x.feeder * c.days;
    const school = x.school === null ? null : x.school * c.schoolDays;
    const optional = [school, connections, x.care, x.extra, c.basics].reduce((sum,n) => sum + (n ?? 0),0);
    const total = rent + travel + optional;
    const time = c.days === 0 ? 0 : valid(x.minutes) && (x.linkMinutes === null || valid(x.linkMinutes)) ?
      (x.minutes + (x.linkMinutes || 0)) * c.days : null;
    return {rent, travel, connections, school, optional, total, time,
      balance: valid(c.income) ? c.income - total : null};
  }
  function arrival(trip, target, walk) {
    const goal = clock(target);
    if (!trip?.legs?.length || goal === null || !valid(walk) || walk > 240) return null;
    const depart = trip.legs[0].out[0];
    const arrive = trip.legs.at(-1).out[1];
    if (clock(depart) === null || clock(arrive) === null) return null;
    return {depart, arrive, margin:goal - clock(arrive) - walk};
  }
  function dates(data, now = Date.now()) {
    // Jamaica observes UTC−05 all year, including around a timetable's last midnight.
    const day = new Date(now - 5*3600000).toISOString().slice(0,10);
    const validDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
    const {from, through} = data.timetable || {};
    const status = !validDay(from) || !validDay(through) || from > through ? 'unknown' :
      day > through ? 'past' : day < from ? 'future' : 'within';
    const old = !validDay(data.checked) || data.checked > day || (Date.parse(day) - Date.parse(data.checked)) > 30 * 86400000;
    return {day, status, old};
  }
  window.familyMath = {journey, calculate, dates, valid, clock, arrival};
})();
