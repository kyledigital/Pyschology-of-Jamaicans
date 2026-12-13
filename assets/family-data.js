// Small manual register. Inspect each ad, the JUTC directory AND the weekday PDF
// before changing an observation. Never advance the as-of date on a build alone.
(() => {
  'use strict';
  const checked = '2026-12-13';
  const timetable = { from: '2026-08-26', through: '2026-12-15' };
  const sources = {
    fares: 'https://jutc.gov.jm/bus-routes-guide/',
    pupilRoutes: 'https://jutc.gov.jm/rural-school-bus-routes/',
    pupilCard: 'https://jis.gov.jm/100-new-school-buses-being-procured/',
    schools: 'https://goj.maps.arcgis.com/apps/dashboards/89c081e4357f4f0b9cea6077e0f37025',
    directory: 'https://moey.gov.jm/quick_resources/schools-directory/',
    layer: 'https://services6.arcgis.com/3R3y1KXaPJ9BFnsU/arcgis/rest/services/Updated_Online_Map_WFL1/FeatureServer/7'
  };
  // JMD, per adult boarding. Values in the directory can change independently of the PDF.
  const bus = (id, smart, cash) => ({
    id, smart, cash, pdf: 'https://jutc.gov.jm/wp-content/uploads/jutc-schedules/Schedule_' + id + '.pdf'
  });
  const services = [
    bus('19', 50, 100), bus('19Ax', 180, 180), bus('20', 50, 100),
    bus('21', 50, 100), bus('22', 50, 100), bus('24Ex', 180, 180),
    bus('68', 50, 100), bus('73Ax', 100, 100), bus('83', 50, 100),
    bus('508', 250, 300), bus('510', 50, 100), bus('512', 500, 600)
  ];
  const routes = Object.fromEntries(services.map(s => [s.id, s]));
  const destinations = {uwi: 'UWI Mona', city: 'Downtown Kingston', papine: 'Papine', hwt: 'Half Way Tree'};
  // Separate programme. These PDFs do not give a validity window.
  // No assertion about admission, the school served, a child's eligibility or connections.
  const student = (id, from, to, leave, back) => ({
    id, from, to, leave, back, fare: 50,
    pdf:'https://jutc.gov.jm/wp-content/uploads/jutc-school-bus-pdfs/' + id + '.pdf'
  });
  // Weekday timetable examples. A leg holds the two clock pairs from the PDF.
  // The return trip crosses the legs in reverse order. A transfer is an illustration.
  const leg = (id, out, back) => ({id, out: out.split(' '), back: back.split(' ')});
  const ride = (from, to, id, out, back) => ({from, to, legs: [leg(id, out, back)]});
  const changeAtTown = (to, id, out, back) => ({
    from: 'Old Harbour', to, change: 'Spanish Town',
    legs: [leg('510', '05:30 06:22', '18:00 18:59'), leg(id, out, back)]
  });
  const backGate = 'UWI back gate', frontGate = 'UWI front gate', city = 'Downtown Kingston';
  const p = 'Greater Portmore', o = 'Old Harbour', s = 'Spanish Town', h = 'Half Way Tree';
  // Ministry public schools layer, 2025/26. School codes stay as strings.
  const school = (code, name, street, session = 'Whole day', type = 'Co-ed') =>
    ({code, name, street, session, type});
  // Asking rents only. Archive flags cover older ads and inconsistent status histories.
  const home = (id, name, price, description, observed, href, archive = false) =>
    ({id, name, price, description, observed, href, archive});
  const areas = {
    portmore: {
      name: p, parish: 'St. Catherine',
      homes: [
        home('phoenix', 'Phoenix Park Village II', 150000, 'House · 1 bath', '12 Nov 2026',
          'https://houseandlandja.com/properties/2-bedroom-house-in-bayleaf-crescent-phoenix-st-catherine-mls-106588'),
        home('ridge', 'Port Ridge Estate', 195000, 'House · 2 baths', '12 Nov 2026',
          'https://houseandlandja.com/properties/2-bedroom-house-in-st-catherine-greater-portmore-mls-104862')
      ],
      schools: {
        infant: [school('14196', 'Greater Portmore Infant', '')],
        primary: [school('14140', 'Greater Portmore Primary', 'South East Fifth Street')],
        high: [school('14142', 'Greater Portmore High', '2 West Lower West Henderson Boulevard')]
      },
      trips: {
        uwi: [ride(p, backGate, '19', '06:00 07:37', '17:15 19:00'),
              ride(p, backGate, '19Ax', '06:10 07:15', '16:00 17:54')],
        papine: [ride(p, 'Papine', '19', '06:00 07:34', '17:30 19:00'),
                 ride(p, 'Papine', '19Ax', '06:10 07:11', '16:15 17:54')],
        city: [ride(p, city, '20', '06:00 07:15', '17:05 18:10')],
        hwt: [ride(p, h, '19', '06:00 07:09', '18:09 19:00'),
              ride(p, h, '19Ax', '06:10 06:45', '16:56 17:54')]
      }
    },
    oldharbour: {
      name: o, parish: 'St. Catherine',
      pupil: student('SB220', o, 'Browns Hall', '06:53', '15:00'),
      homes: [
        home('old', 'Old Harbour', 120000, 'House · 1 bath · gated community', '12 Nov 2026',
          'https://houseandlandja.com/properties/2-bedroom-house-in-old-harbour-propertyads-an6a'),
        home('whim', 'Whim Estate', 98000, 'House · 1 bath', 'Older ad · about a year old at check',
          'https://www.marketplacejamaica.com/properties/houses/2-bedrooms-1-bathroom-house-385645/', true),
        home('new', 'New Harbour Village 1', 70000, 'Unfurnished house · 1 bath', 'Older ad · 10 months old at check',
          'https://www.marketplacejamaica.com/properties/houses/2-bedrooms-1-bathroom-unfurnished-house-386312/', true)
      ],
      schools: {
        primary: [school('14042', 'Old Harbour Primary', 'Marlie Acres')],
        high: [school('14114', 'Old Harbour High', '33 South Street', 'Shift')]
      },
      trips: {
        uwi: [ride(o, frontGate, '508', '05:15 07:37', '16:00 18:42')],
        papine: [ride(o, 'UTech (Papine)', '508', '05:15 07:27', '16:08 18:42')],
        city: [changeAtTown(city, '22', '06:40 08:06', '16:30 17:29')],
        hwt: [changeAtTown(h, '21', '06:45 08:05', '16:32 17:34')]
      }
    },
    spanish: {
      name: s, parish: 'St. Catherine',
      pupil: student('SB222', s, 'Browns Hall', '06:50', '15:45'),
      homes: [
        home('inswood', 'Inswood Village', 150000, 'Unfurnished house · 2 baths', '12 Nov 2026',
          'https://houseandlandja.com/properties/2-bedroom-house-in-st-catherine-spanish-town-mls-107241'),
        home('jacaranda', 'Jacaranda Homes', 75000, 'House · 1 bath', 'Older ad · a year old at check',
          'https://www.marketplacejamaica.com/properties/houses/2-bedrooms-1-bathroom-house-384162/', true)
      ],
      schools: {
        primary: [school('14057', 'Spanish Town Primary', '1A White Church Street', 'Shift')],
        high: [school('14106', 'Spanish Town High', 'Young & Ellis Street', 'Shift')]
      },
      trips: {
        uwi: [ride(s, backGate, '24Ex', '05:45 06:55', '18:55 20:10')],
        papine: [ride(s, 'Papine', '24Ex', '05:45 06:50', '19:00 20:10')],
        city: [ride(s, city, '22', '05:55 07:15', '17:10 18:12')],
        hwt: [ride(s, h, '21', '06:10 07:30', '17:10 18:02')]
      }
    },
    tree: {
      name: h, parish: 'St. Andrew',
      pupil: student('SB2', h, 'Papine', '05:30', '15:20'),
      homes: [
        home('leonard', 'Leonard Road', 130000, 'Apartment · 1 bath · near Half Way Tree', 'History says off market on 5 Dec 2026',
          'https://houseandlandja.com/properties/2-bedroom-apartment-in-kingston-st-andrew-kingston-10-mls-91184', true)
      ],
      schools: {
        primary: [school('02020', 'Half Way Tree Primary', '34 Burlington Avenue')],
        high: [school('02053', 'Ardenne High', '10 Ardenne Road'), school('02056', 'Holy Childhood High', '9 Skibo Avenue', 'Whole day', 'Girls')]
      },
      trips: {
        uwi: [ride(h, backGate, '73Ax', '06:50 07:18', '17:31 17:58')],
        papine: [ride(h, 'Papine', '73Ax', '06:50 07:15', '17:33 17:58')],
        city: [ride(h, city, '83', '06:38 07:29', '16:50 17:48')]
      }
    },
    mona: {
      name: 'Mona', parish: 'St. Andrew',
      pupil: student('SB3', 'Papine', 'Mavis Bank', '06:00', '14:55'),
      homes: [
        home('unfurnished', 'Mona, unfurnished', 175000, 'Apartment · 2 baths · water included', 'Older ad · 5 months old at check',
          'https://www.marketplacejamaica.com/properties/apartments/charming-2-bedroom-2-bathroom-apt-388114/', true),
        home('furnished', 'Mona, furnished', 245000, 'Same apartment · 2 baths · water included', 'Older ad · 5 months old at check',
          'https://www.marketplacejamaica.com/properties/apartments/charming-2-bedroom-2-bathroom-apt-388114/', true)
      ],
      schools: {
        primary: [school('02267', 'Mona Heights Primary', '6 Buttercup Drive')],
        high: [school('02301', 'Mona High', 'Mona Road'), school('02052', 'Papine High', 'Gordon Town Road')]
      },
      trips: {city: [ride(backGate, city, '68', '06:15 06:57', '17:50 18:40')]}
    },
    mandeville: {
      name: 'Mandeville', parish: 'Manchester',
      pupil: student('SB201', 'Mandeville', 'Christiana', '05:30', '15:13'),
      homes: [
        home('apartment', 'Mandeville', 80000, 'Furnished apartment · 2 baths', 'Ad showed 3 weeks old at check',
          'https://jamaicaclassifiedonline.com/real-estate/apartments/2-bedroom-apartment-for-rent-in-mandeville-366303.htm'),
        home('ncu', 'Near NCU', 90000, 'Unfurnished house · 1 bath', 'Older ad · a year old at check',
          'https://www.marketplacejamaica.com/properties/houses/2-bedrooms-1-bathroom-house-384087/', true)
      ],
      schools: {
        infant: [school('12029', 'Mandeville Infant', 'Wint Road')],
        primary: [school('12028', 'Mandeville Primary', '6 Caledonia Road')],
        high: [school('12059', 'Manchester High', 'Perth Road'), school('12031', 'May Day High', 'May Day District')]
      },
      trips: {city: [ride('Mandeville', city, '512', '05:45 07:15', '17:30 19:15')]}
    },
    other: {name: 'Another area', parish: 'Your figures', homes: [], schools: {}, trips: {}}
  };
  window.familyGuide = {checked, timetable, sources, routes, destinations, areas};
})();
