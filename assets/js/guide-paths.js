// Keep old farm and business links working on first visit and within Pulse.
(() => {
  function followDesk() {
    if (/^#(opportunities|agriculture|enterprise|watch-list|farm-prices)$/.test(location.hash)) {
      location.replace('opportunities.html' + location.hash);
    }
  }
  window.addEventListener('hashchange', followDesk);
  followDesk();
})();
