// The nine illustrations introduce stories. The separate census uses STATIN's rows.
(() => {
  const banner = document.getElementById('ethnic-groups');
  const stage = banner.querySelector('.many-stage');
  const ring = stage.querySelector('.many-ring');
  const centre = stage.querySelector('.many-centre');
  const read = banner.querySelector('.origin-cover');
  const play = stage.querySelector('.many-play');
  const feature = banner.querySelector('.many-feature');
  const intros = {
    chinese:'What connected a community in Jamaica with workers arriving from Panama?',
    indian:'Why is this bay a landmark for Indian families in Jamaica?',
    levant:'How did a chance purchase help Ken Khouri record Jamaican music?',
    african:'What happened when Samuel Sharpe called for workers to demand wages?',
    taino:'What does a plate of fried fish and bammy tell us about Taíno life?',
    jewish:'How did Jewish families keep their faith under Spanish rule?',
    german:'Why did German families settle in the hills of Westmoreland?',
    maroons:'How did the Maroons send messages from one hillside to another?',
    family:'Who first taught Mary Seacole to care for patients?'
  };
  // The button's full accessible name comes from the corresponding story.
  const captions = {
    chinese:'Chinese', indian:'Indian', levant:'Levantine', taino:'Taíno',
    jewish:'Jewish', german:'European', maroons:'Maroons', family:'Mixed heritage'
  };
  const ids = Object.keys(intros);
  const stories = ids.map(key => document.getElementById('story-'+key));
  const centreIndex = ids.indexOf('african');
  const orbit = stories.map((story,i) => ({story,i})).filter(({i}) => i!==centreIndex);
  const anchorStory = stories[centreIndex];
  centre.querySelector('.origin-family').style.setProperty('--scene',anchorStory.dataset.family);
  centre.setAttribute('aria-label','African roots · '+anchorStory.querySelector('h3').textContent);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const permitted = () => !reduced.matches && window.islandMotion.current();
  const interval = 8000; // 8 seconds per story and a 72-second circuit.
  let current = 0, rotationTime = 0, elapsed = 0, frame, last;
  let paused = false, holding = false, inView = true;

  const portraits = orbit.map(({story,i},position) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label',story.querySelector('.origin-group').textContent);
    button.setAttribute('aria-controls','many-name');
    const angle = -position*2*Math.PI/orbit.length;
    button.style.left = (50+39*Math.sin(angle))+'%';
    button.style.top = (50-39*Math.cos(angle))+'%';
    const portrait = document.createElement('span');
    portrait.className = 'origin-art origin-family';
    portrait.style.setProperty('--scene',story.dataset.family);
    const caption = document.createElement('span');
    caption.className = 'many-caption';
    caption.setAttribute('aria-hidden','true');
    caption.textContent = captions[ids[i]];
    button.append(portrait,caption);
    // Stabilise targets for a mouse, touch or keyboard before activation.
    button.addEventListener('pointerenter',event => {
      if (event.pointerType==='mouse') { holding = true; schedule(); }
    });
    button.addEventListener('pointerleave',() => { holding = false; schedule(); });
    button.addEventListener('focus',() => {
      if (button.matches(':focus-visible')) { paused = true; schedule(); }
    });
    button.onclick = () => {
      paused = true;
      elapsed = 0;
      feature.setAttribute('aria-live','polite');
      display(i);
      schedule();
    };
    ring.append(button);
    return button;
  });

  function display(i) {
    current = i;
    const story = stories[i];
    const group = story.querySelector('.origin-group').textContent;
    const title = story.querySelector('h3').textContent;
    read.href = '#'+story.id;
    read.setAttribute('aria-label','Read this story · '+group);
    banner.querySelector('#many-date').textContent = story.querySelector('.origin-label').textContent;
    banner.querySelector('#many-name').textContent = title;
    banner.querySelector('#many-hook').textContent = intros[ids[i]];
    portraits.forEach((button,j) => button.setAttribute('aria-pressed',String(i===orbit[j].i)));
  }

  function advance(now) {
    const delta = last===undefined ? 0 : Math.min(90,now-last);
    last = now;
    rotationTime = (rotationTime+delta)%(interval*stories.length);
    elapsed += delta;
    const angle = 360*rotationTime/(interval*stories.length);
    ring.style.transform = 'rotate('+angle+'deg)';
    for (const button of portraits) button.style.transform = 'translate(-50%, -50%) rotate('+(-angle)+'deg)';
    if (elapsed>=interval) {
      elapsed %= interval;
      display((current+1)%stories.length);
    }
    frame = requestAnimationFrame(advance);
  }

  function schedule() {
    cancelAnimationFrame(frame);
    last = undefined;
    const enabled = permitted();
    play.disabled = !enabled;
    play.textContent = !enabled ? 'Motion off' : paused ? 'Play' : 'Pause';
    play.setAttribute('aria-label',!enabled ? 'Motion off' : paused ? 'Play portrait circle' : 'Pause portrait circle');
    stage.classList.toggle('many-still',paused||!enabled);
    if (!paused && enabled && inView && !holding && !document.hidden) {
      frame = requestAnimationFrame(advance);
    }
  }

  play.onclick = () => { paused=!paused; holding=false; feature.removeAttribute('aria-live'); schedule(); };
  // Hold the link destination steady while someone is about to follow it.
  for (const link of [centre,read]) {
    link.addEventListener('mouseenter',() => { holding=true; schedule(); });
    link.addEventListener('mouseleave',() => { holding=false; schedule(); });
    link.addEventListener('focus',() => { paused=true; schedule(); });
  }
  stage.hidden = false;
  banner.querySelector('.many-explore').hidden = false;
  display(centreIndex);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio>=0.25;
      schedule();
    }, {threshold:0.25}).observe(stage);
  }
  const motion = document.querySelector('.loop-control');
  if (motion) new MutationObserver(schedule).observe(motion,{attributes:true,attributeFilter:['aria-pressed']});
  reduced.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('lj-display',schedule);
  window.addEventListener('storage',schedule);
  window.addEventListener('pageshow',schedule);
  schedule();
})();
