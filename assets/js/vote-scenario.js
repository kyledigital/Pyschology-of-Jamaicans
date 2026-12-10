(() => {
  'use strict';
  const rows = window.JAMAICA_ELECTIONS?.elections[2025]?.rows;
  if (!rows?.length) return;
  const byId = id => document.getElementById(id);
  const input = byId('vote-transfer');
  const fills = document.querySelectorAll('.scenario-bar span');
  function render() {
    const swing = Number(input.value);
    const description = swing === 0 ? '0% · No switch' : Math.abs(swing) + '% to ' + (swing < 0 ? 'JLP' : 'PNP');
    byId('transfer-label').value = description;
    input.setAttribute('aria-valuetext', description);
    const seats = { jlp: 0, pnp: 0, tied: 0 };
    for (const [jlp, pnp] of rows) {
      const count = Math.round((jlp + pnp) * Math.abs(swing) / 100);
      const moved = swing < 0 ? -Math.min(count, pnp) : Math.min(count, jlp);
      const difference = (jlp - moved) - (pnp + moved);
      if (difference > 0) seats.jlp++;
      else if (difference < 0) seats.pnp++;
      else seats.tied++;
    }
    byId('scenario-jlp').textContent = seats.jlp;
    byId('scenario-pnp').textContent = seats.pnp;
    byId('scenario-ties').textContent = seats.tied + ' tied';
    byId('scenario-ties').hidden = seats.tied === 0;
    [seats.jlp, seats.pnp, seats.tied].forEach((count, index) => { fills[index].style.width = (100 * count / rows.length) + '%'; });
    byId('scenario-status').textContent = 'Simulated seats. JLP ' + seats.jlp + ', PNP ' + seats.pnp + ', tied ' + seats.tied + '.';
  }
  input.addEventListener('input', render);
  byId('scenario-reset').addEventListener('click', () => {
    input.value = '0';
    render();
    input.focus();
  });
  render();
  byId('scenario-unavailable').hidden = true;
  byId('scenario-controls').hidden = false;
})();
