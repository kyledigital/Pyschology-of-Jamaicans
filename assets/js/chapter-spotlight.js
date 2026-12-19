(() => {
  const cards = [
    [9,'Red eye and','silent competition.','teal','A friend gets the opportunity you wanted. You congratulate them, then stop sharing leads.','When does looking out for yourself turn into pulling someone else down?'],
    [12,'Gender','expectations.','gold','One person earns less but does most of the work at home. The other pays more of the bills.','Who gets to decide what counts as pulling your weight?'],
    [19,'Police attention','and profiling.','teal','Two drivers do the same thing. Only one gets stopped, and neither knows why.','What would it take to tell the difference between a fair stop and profiling?'],
    [26,'Corruption, shortcuts,','and pressure.','red','You’ve followed every step. Someone offers to move your application to the front because they know the person behind the desk.','Would you take the help? Would you call it fair if someone else did?'],
    [13,'Class and','coded language.','gold','Two applicants give the same answer in an interview. One uses Standard English. The other uses Patwa.','Are we hearing a difference in ability or reacting to the way each person speaks?'],
    [24,'Trust, contracts','& receipts.','red','A friend takes a deposit for a job and misses the date. There’s no written agreement, and the two of you remember the deal differently.','Is asking for a receipt a sign you don’t trust someone, or how you keep the friendship intact?']
  ];
  function openChapter() {
    if (!/^#chapter-(9|12|13|19|26)-listing$/.test(location.hash)) return;
    const row = document.getElementById(location.hash.slice(1));
    if (!row) return;
    row.closest('details').open = true;
    row.scrollIntoView({block:'center'});
  }
  openChapter();
  window.addEventListener('hashchange', openChapter);

  const panel = document.querySelector('[data-chapter-spotlight]');
  if (!panel) return;
  const kicker = panel.querySelector('.kicker');
  const title = panel.querySelector('h2');
  const sample = panel.querySelector('.sample-open');
  const story = panel.querySelector('.lj-friday');
  const next = panel.querySelector('button');
  const status = panel.querySelector('[role=status]');
  const prompt = document.createElement('div');
  const label = document.createElement('p');
  const scenario = document.createElement('p');
  const question = document.createElement('p');
  prompt.className = 'spotlight-prompt';
  label.className = 'spotlight-label';
  label.textContent = 'Discussion prompt';
  prompt.append(label, scenario, question);
  panel.querySelector('blockquote').replaceWith(prompt);

  // Monday midnight in Jamaica is 05:00 UTC, year-round.
  const monday = Date.UTC(2026,11,21,5);
  const currentWeek = () => Math.floor((Date.now() - monday) / 604800000);
  const wrap = n => ((n % cards.length) + cards.length) % cards.length;
  let week = currentWeek();
  let shown = wrap(week);
  function show(announce) {
    const [chapter, first, second, colour, example, debate] = cards[shown];
    const em = document.createElement('em');
    em.textContent = second;
    panel.dataset.spotlightColour = colour;
    kicker.textContent = 'From chapter ' + chapter;
    title.replaceChildren(first, document.createElement('br'), em);
    scenario.textContent = example;
    question.textContent = debate;
    sample.href = chapter === 24 ? '/excerpt.html#chapter-24' : '/book.html#chapter-' + chapter + '-listing';
    sample.textContent = chapter === 24 ? 'Read the chapter sample' : 'Find Chapter ' + chapter + ' in the book';
    story.parentElement.hidden = chapter !== 24;
    if (announce) status.textContent = 'Chapter ' + chapter + ': ' + first + ' ' + second;
  }
  show(false);
  next.hidden = false;
  next.addEventListener('click', () => { shown = wrap(shown + 1); show(true); });
  function sync() {
    const current = currentWeek();
    if (current === week) return;
    week = current;
    shown = wrap(week);
    show(false);
  }
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
  window.setInterval(sync, 30000);
})();
