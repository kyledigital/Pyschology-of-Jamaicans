/* STATIN, All Jamaica CPI, division 01. Read each month's Table I.
   Monthly rates are published rates, calculated by STATIN before rounding its indices. */
(() => {
  const months = [
    ['2025-10', 161.0, 1.5, 'CPI Bulletin October 2025'],
    ['2025-11', 170.7, 6.0, 'CPI Bulletin November 2025'],
    ['2025-12', 174.1, 2.0, 'CPI Bulletin December 2025'],
    ['2026-01', 169.5, -2.6, 'CPI Bulletin January 2026'],
    ['2026-02', 165.3, -2.5, 'CPI Bulletin February 2026'],
    ['2026-03', 164.3, -0.6, 'March 2026 CPI Bulletin'],
    ['2026-04', 165.3, 0.6, 'CPI Bulletin April 2026'],
    ['2026-05', 168.4, 1.9, 'CPI Bulletin May 2026'],
    ['2026-06', 169.6, 0.7, 'CPI Bulletin June 2026'],
    ['2026-07', 170.5, 0.6, 'CPI Bulletin July 2026_Final'],
    ['2026-08', 173.2, 1.5, 'CPI Bulletin August 2026'],
    ['2026-09', 178.2, 2.9, 'CPI Bulletin September 2026'],
    ['2026-10', 178.5, 0.2, 'CPI Bulletin October 2026'],
  ];

  window.JAMAICA_FOOD_PRICES = {
    geography: 'All Jamaica',
    series: 'Food and non-alcoholic beverages',
    base: '2019 = 100',
    published: '2026-11-16',
    checked: '2026-12-10',
    points: months.map(([month, index, change, title]) => {
      const file = month.slice(0, 4) + 'Monthly Publications_' + title + '.pdf_STATINJa.pdf';
      return { month, index, change, source: 'https://wups.statinja.gov.jm/WUP/' + encodeURIComponent(file) };
    }),
  };
})();
