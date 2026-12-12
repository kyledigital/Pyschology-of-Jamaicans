// The regional locator generalises the electoral atlas shoreline and WRA
// waterway geometry. The pin identifies the district around Content / Dam Head.
(() => {
  const root = document.querySelector('[data-water-project]');
  if (!root) return;

  root.innerHTML = `
    <div class="water-project-spread">
      <figure class="water-project-locator">
        <div class="water-project-map">
          <svg viewBox="0 0 480 315" role="img" aria-label="Southeast Jamaica. Content is north of Spanish Town and inland from Portmore and Kingston.">
            <defs>
              <pattern id="water-project-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#4f6d62" stroke-width=".65" opacity=".33"/></pattern>
              <pattern id="water-project-sea" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#658782" stroke-width=".7" opacity=".34"/></pattern>
            </defs>
            <rect width="480" height="315" fill="#cadaCF"/>
            <rect width="480" height="315" fill="url(#water-project-sea)"/>
            <path d="M0 0V266L9 263L9 269L20 272L18 262L24 259L26 254L33 256L33 264L36 268L40 268L43 261L52 260L74 281L81 284L88 306L85 315L82 307L79 307L80 315H222L225 313L228 315L232 308L230 305L236 299L235 295L245 281L243 276L249 274V266L269 245L266 232L273 222L272 204L288 190L304 185L305 183L300 182L313 174L311 169L314 166L322 175L326 172L314 161L318 155L334 170L336 169L334 174L340 178L345 176L356 187L360 186L362 189L364 187L388 188L393 184L406 183L409 185L411 182L427 184L431 182L446 194L453 207L450 211L435 216L420 212L404 213L395 209L386 214L382 209L384 216L380 223L364 216L361 217L360 220L368 223L369 226L361 222L352 222L346 217L342 219L323 207L316 209L325 215L322 217L316 215L308 219L305 228L311 228L316 220L337 223L349 222L353 226L360 224L376 233L386 234L406 216L413 213L436 217L475 207L480 211V0Z" fill="#eee8d8" stroke="#647b6b" stroke-width="1.25"/>
            <rect width="480" height="315" fill="url(#water-project-grid)"/>
            <g fill="none" stroke="#458980" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
              <path d="M101 -5L105 1V8H119L115 13L113 23L116 27H125L128 31L127 34L132 47L138 53L139 55L135 56L139 60V68L143 71L142 76L146 78V81L144 85L154 91V94L162 99L166 105L173 104L178 110L174 118L170 124L174 139L181 141V149H185L187 153L195 158L213 152L221 155L222 149L230 148L233 140L242 131L257 132L256 127L264 124L286 160"/>
            </g>
            <text class="water-project-river" x="65" y="110" transform="rotate(-12 65 110)">Rio Cobre</text>
            <g class="water-project-parish"><text x="15" y="35">ST. CATHERINE</text><text x="335" y="60">ST. ANDREW</text></g>
            <circle cx="144" cy="90" r="28" fill="none" stroke="#17645b" stroke-width="1.5" stroke-dasharray="2 4"/>
            <g fill="#282e28"><circle cx="168" cy="154" r="3.5"/><circle cx="239" cy="189" r="3.5"/><circle cx="360" cy="174" r="3.5"/></g>
            <g class="water-project-place"><text x="157" y="161" text-anchor="end">Spanish Town</text><text x="230" y="212" text-anchor="end">Portmore</text><text x="356" y="162">Kingston</text></g>
            <text class="water-project-ocean" x="309" y="277">Caribbean Sea</text>
          </svg>
          <button type="button" class="water-project-pin" aria-expanded="false" aria-controls="water-project-place-note" aria-label="Content, St. Catherine. Show project location details"><span aria-hidden="true"></span>Content</button>
        </div>
        <figcaption>Project area · Southeast Jamaica</figcaption>
        <div id="water-project-place-note" class="water-project-place-note" hidden>
          <strong>Content, St. Catherine</strong>
          <p>NWC places the project on the Rio Cobre near Dam Head. The pin marks the general locality. The towns on the map are among the places expected to receive treated water.</p>
        </div>
      </figure>
      <div class="water-project-brief">
        <p class="water-project-dateline">Status reported · <time datetime="2026-12-04">4 December 2026</time></p>
        <h3>Under construction</h3>
        <p>The plant is designed to add <strong>15 million imperial gallons a day</strong> for Spanish Town, Old Harbour Road, Portmore and parts of Kingston and St. Andrew.</p>
        <p>In May 2025 the government aimed to finish by the end of 2026. The water minister now expects operation by <strong>mid-May 2027</strong>.</p>
      </div>
    </div>
    <ol class="water-project-timeline" aria-label="Rio Cobre project timeline">
      <li><time datetime="2018-01">January 2018</time><h4>Plan announced</h4><p>NWC identifies Content for a treatment plant on the Rio Cobre.</p></li>
      <li><time datetime="2022-11">November 2022</time><h4>Agreement signed</h4><p>Cabinet approves a 25-year water purchase agreement. NWC signs on 29 November.</p></li>
      <li><time datetime="2024-12-13">13 December 2024</time><h4>Financing secured</h4><p>The project reaches financial close. Lenders report up to US$79 million in financing.</p></li>
      <li><time datetime="2026-12-04">4 December 2026</time><h4>Network connection made</h4><p>NWC reports that the pipe connection is complete. Plant commissioning and first delivery of treated water still need confirmation.</p></li>
    </ol>
    <details class="water-project-method">
      <summary>How we know</summary>
      <div class="water-project-evidence">
        <div>
          <h4>Who is responsible?</h4>
          <p>The Ministry of Water, Environment and Climate Change oversees the portfolio. NWC is the public partner and will buy treated water. Rio Cobre Water Limited is the private delivery partner. VINCI is building the plant.</p>
          <p><a href="https://jis.gov.jm/minister-highlights-significance-of-rio-cobre-water-treatment-plant-now-under-construction/">JIS site report · 31 July 2026</a></p>
          <h4>Where is the pin?</h4>
          <p>JIS identifies Content near Dam Head. The coast and river are simplified for a regional view. <a href="https://jis.gov.jm/water-treatment-facility-constructed-near-dam-head/">JIS announcement · 12 January 2018</a> · <a href="https://www.arcgis.com/home/item.html?id=c1e208b1f7584e968cc1a6f51106d222">Electoral Office coastline</a> · <a href="https://www.arcgis.com/home/item.html?id=bad055e718a0473fbb4c4a32480a6fb3">Water Resources Authority waterways</a></p>
        </div>
        <div>
          <h4>What has been spent?</h4>
          <p>JIS reported a project value of <strong>US$92 million</strong> in July 2026. IDB Invest reported a financing package of up to <strong>US$79 million</strong> in December 2024. Neither source gives total payments to date. <a href="https://idbinvest.org/en/news-media/idb-invest-proparco-sagicor-and-development-bank-jamaica-finance-rio-cobre-water-treatment">IDB Invest · 16 December 2024</a></p>
          <p>A separate <strong>approved plant budget</strong> and <strong>actual spend to date</strong> were unavailable in the records reviewed. NWC’s capital budget covers multiple projects. <a href="https://www.mof.gov.jm/wp-content/uploads/SFPBs-Estimates-of-Revenue-and-Expenditure-2026-27-As-Presented-1.pdf#page=265">Public bodies estimates 2026/27 · NWC</a></p>
        </div>
        <div>
          <h4>How did the dates change?</h4>
          <p>The 2022 agreement and 2024 financial close appear in the <a href="https://www.mof.gov.jm/wp-content/uploads/SFPBs-Estimates-of-Revenue-and-Expenditure-2026-27-As-Presented-1.pdf#page=6">public bodies estimates · PPP summary</a>. At the <a href="https://megid.gov.jm/ground-broken-for-the-long-anticipated-rio-cobre-content-water-treatment-plant/">March 2024 groundbreaking</a>, the ministry described a two-year build.</p>
          <p>The <a href="https://megid.gov.jm/wp-content/uploads/2021/11/Matthew-Samuda-SD-2025-Final-designed.pdf#page=13">27 May 2025 sectoral address</a> targeted the end of 2026. <a href="https://www.mof.gov.jm/wp-content/uploads/Fiscal-Policy-Paper-FY-2026-27-Interim-Report-As-Presented-002.pdf#page=45">Finance’s November 2026 report</a> records work in progress and expects completion in May 2027. <a href="https://jis.gov.jm/water-minister-emphasises-importance-of-mar-system-at-innswood-in-st-catherine/">JIS · 4 December 2026</a> reports the minister’s target for operations. Sources checked 12 December 2026.</p>
          <p>The <a href="https://x.com/NWCjam/status/2128896242541379864">NWC update · 4 December 2026</a> confirms the connection to the existing network. Customers were told to expect a gradual return of supply after those works. <a href="https://nationwideradiojm.com/sections-of-kingston-st-catherine-to-receive-gradual-resumption-of-water-supply/">Nationwide’s report · 4 December 2026</a></p>
        </div>
      </div>
    </details>`;

  const pin = root.querySelector('.water-project-pin');
  const place = root.querySelector('#water-project-place-note');
  pin.addEventListener('click', () => {
    const open = place.hidden;
    place.hidden = !open;
    pin.setAttribute('aria-expanded', String(open));
    pin.setAttribute('aria-label', `Content, St. Catherine. ${open ? 'Hide' : 'Show'} project location details`);
  });
})();
