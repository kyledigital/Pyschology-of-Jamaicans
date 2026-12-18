(() => {
 const root = document.querySelector('#house-results');
 const controls = root.querySelector('[role=group]');
 controls.hidden = false;
 controls.addEventListener('click', e => {
   const choice = e.target.closest('[data-view-choice]');
   if (!choice) return;
   root.dataset.view = choice.dataset.viewChoice;
   for (const b of controls.children) b.setAttribute('aria-pressed', String(b === choice));
 });
})();
