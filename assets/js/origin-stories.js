(() => {
  const collection = document.getElementById('stories');
  const pages = collection.querySelectorAll('#origin-pages article');
  const index = collection.querySelector('.origin-index');
  const controls = collection.querySelector('.origin-turn');
  const counter = document.getElementById('origin-number');
  let active = 0;

  const buttons = Array.from(pages, (story, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls','origin-pages');
    button.setAttribute('aria-label', story.querySelector('strong').textContent+' · '+story.querySelector('h3').textContent);
    const thumb = story.querySelector('.origin-art').cloneNode(false);
    thumb.classList.add('origin-family');
    thumb.style.setProperty('--scene',story.dataset.family);
    thumb.setAttribute('aria-hidden','true');
    const label = document.createElement('span');
    label.textContent = story.querySelector('strong').textContent.replace(/ (roots|heritage|communities)$/, '');
    if (label.textContent==='Maroon') label.textContent='Maroons';
    button.append(thumb,label);
    button.onclick = () => show(i, true);
    index.append(button);
    return button;
  });

  function show(i, replace=false) {
    active = (i+pages.length)%pages.length;
    pages.forEach((story,j) => {
      story.hidden = j!==active;
      buttons[j].setAttribute('aria-pressed',String(j===active));
    });
    const chosen = pages[active];
    counter.textContent = String(active+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0');
    if (replace) history.replaceState(history.state,'','#'+chosen.id);
    if (replace && window.islandMotion?.current() && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      chosen.querySelector('.origin-art').animate(
        [{opacity:.65,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
        {duration:260,easing:'ease-out'}
      );
    }
    // Keep a mobile reader at the new text even when choosing from the bottom row.
    if (replace && chosen.getBoundingClientRect().top < -18 && !document.activeElement?.matches(':focus-visible')) {
      chosen.scrollIntoView({block:'start',behavior:'instant'});
    }
  }

  function openLink() {
    const i = Array.from(pages).findIndex(story => '#'+story.id===location.hash);
    if (i<0) return;
    show(i);
    if (innerWidth<=605) pages[i].scrollIntoView({block:'start',behavior:'instant'});
    else collection.scrollIntoView({block:'start',behavior:'instant'});
  }

  document.getElementById('origin-prev').onclick = () => show(active-1, true);
  document.getElementById('origin-next').onclick = () => show(active+1, true);
  index.hidden = false;
  controls.hidden = false;
  show(0);
  window.addEventListener('hashchange', openLink);
  // The destination article is hidden until its link is selected.
  openLink();
})();
