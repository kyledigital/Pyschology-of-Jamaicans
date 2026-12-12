/* Hand-checked listings. Times use Jamaica civil dates. No RSVP, seat or attendance feed. */
(() => {
 const guide='https://kingstoncreative.org/wp-content/uploads/2026/12/KIF-Festival-Guide.pdf#page=';
 const tickets='https://touchstonelink.com/event/';
 const jtb='https://www.visitjamaica.com/';
 const udc='https://udcja.com/udc-to-bring-joy-to-families-at-christmas-across-three-parishes/';
 const fee='Price not verified';
 // start date, time, end date/time, category, title, town, venue, listing price, note, publisher, URL
 const source = [
 ['2026-12-08','17:00','','','Family','Christmas tree lighting','Portmore','Resilience Park',fee,'A holiday gathering hosted by the UDC and Portmore Municipal Council.','UDC',udc],
 ['2026-12-11','17:00','','','Family','Christmas tree lighting','Montego Bay','Harmony Beach Park',fee,'The last of three tree lightings in public parks. No end time was published.','UDC',udc],
 ['2026-12-12','10:00','','12:00','Outdoors','Walking Tall','Kingston','Emancipation Park, New Kingston','J$1,000','Learn to walk on stilts with Caribbean masquerade artists. The workshop is limited to 25 people. Check for a space first.','Kingston Creative',guide+10],
 ['2026-12-12','11:00','','17:00','Art & film','Inside Barrington Watson’s studio','Orange Park','Orange Park, St. Thomas','J$10,000','Visit the painter’s home and studio. The included bus leaves Kingston at 9 am. Confirm the pickup point.','Kingston Creative',guide+10],
 ['2026-12-12','12:00','','22:00','Family','Infusion · The Glow-Up','Kingston','Immaculate Conception High School, Constant Spring Road','J$3,500 advance · J$4,000 gate','Rides, food stalls and entertainment from the ICHS Home School Association.','Touchstone Link',tickets+'infusion-the-glow-up-2026-rewind/'],
 ['2026-12-12','17:00','','20:00','Art & film','Threads of Us','Kingston','Bob Marley Museum, 56 Hope Road','Free','Watch independent films, then stay for a panel on the business of fashion. Check if an RSVP is needed.','Kingston Creative',guide+10],
 ['2026-12-12','19:00','','21:00','Art & film','Wake the Town','Kingston','Water Lane and Church Street','Free','Don Dada takes an art exhibition into the open air downtown. Works are available to buy.','Kingston Creative',guide+11],
 ['2026-12-12','20:00','2026-12-13','00:00','Music','SATTA anniversary','Kingston','Dubwise Café, 82 Lady Musgrave Road',fee,'A night of roots and dub on vinyl with RoryStoneLove, Dutty Bookman and Street Supply.','Kingston Creative',guide+11],
 ['2026-12-13','09:00','','11:00','Outdoors','Downtown by bus','Kingston','Kingston Creative, 107 Harbour Street','J$4,500','Ride through the Art District and see the murals, historic buildings and places behind them.','Kingston Creative',guide+11],
 ['2026-12-13','11:00','','13:00','Stage','PREE Bookmarked','Kingston','Alpha Café & Museum, 26 South Camp Road',fee,'Readings and discussion with Leasho Johnson, Suzanne Beadle, Kadeem Rodgers and Kerry Chen.','Kingston Creative',guide+11],
 ['2026-12-13','','','','Family','Jonkonnu Festival','Kingston','Water Lane, downtown Kingston','Free','Masquerade, fife, drumming and dance. The festival guide says noon to 7 pm. Eventbrite says 11 am to 6 pm. Confirm before leaving.','Kingston Creative',guide+11],
 ['2026-12-13','16:00','','21:00','Music','Sing Di Chorus','Montego Bay','Exact venue not verified','J$3,500','A Christmas concert by The Voice House & Friends. Ask the organiser for the street address before travelling.','Touchstone Link',tickets+'sing-di-chorus-a-christmas-celebration-mobay/'],
 ['2026-12-13','18:00','','23:00','Stage','SILK · The Mirrors','Kingston','Philip Sherlock Centre, UWI Mona','J$3,500 regular · J$8,500 VIP','A stage production presented by the Norman Manley Law School Students’ Association.','Touchstone Link',tickets+'silk-2026/'],
 ['2026-12-13','21:00','2026-12-14','00:00','Music','Dub Club · Festival edition','Kingston','Dub Club, 7B Skyline Drive','J$2,500','A special Sunday session closes the Kingston International Festival. Its hours differ from the usual Sunday night.','Kingston Creative',guide+12],
 ['2026-12-19','10:00','','19:00','Family','Christmas in the Hills','Epworth','Rave-In Epworth, St. Ann','Adults J$2,000 advance · J$2,500 gate','Children’s rides and music in the hills with Jamaican food, sorrel and Christmas cake. Check child prices with the venue.','Touchstone Link',tickets+'christmas-in-the-hills/'],
 ['2026-12-19','14:00','','16:00','Stage','Oh Hallelujah · Matinee','Kingston','Karl Hendrickson Auditorium, Jamaica College','J$3,500 through 18 Dec','A gospel musical raising funds for scholarships. The evening show at 6 pm has separate tickets.','Touchstone Link',tickets+'oh-hallelujah-gospel-musical-production-2026/'],
 ['2026-12-31','20:00','2027-01-01','02:00','Music','Euphoria · New Year’s Eve','Kingston','Devon House, 26 Hope Road','J$20,000 single advance','Music and food into the new year. Check entry conditions with the promoter.','Touchstone Link',tickets+'euphoria-new-years-eve/'],
 ['2027-01-30','','2027-02-28','','Music','Reggae Month','Islandwide','Multiple venues','Varies by event','Look for concerts, film screenings and tributes across Jamaica. The dates cover the programme as a whole.','Jamaica Tourist Board',jtb+'event/reggae-month/42/'],
 ['2027-02-26','08:00','2027-02-28','03:00','Music','Kamp Fyah','Big Bridge','Big Bridge, Westmoreland','Fyah Ignition general · J$4,500','Live reggae, dancehall, camping and food. The price shown covers one opening-day session, not the weekend.','Touchstone Link',tickets+'kyamp-fyah-2027/'],
 ['2027-03-14','05:30','','','Outdoors','Kingston City Run','Kingston','Start point not verified',fee,'Choose a 10K race or a 5K you can walk, run or wheel. Check registration before planning your route.','Jamaica Tourist Board',jtb+'event/kingston-city-run/1402/'],
 ['2027-04-04','','','','Music','Carnival Road March','Kingston','Parade route to check','Varies by band','A Sunday on the road with carnival bands. Check each band’s route, meeting point and package.','Jamaica Tourist Board',jtb+'carnival-in-jamaica/events-calendar/'],
 ['weekly','Tue–Sun','','','Art & film','National Gallery of Jamaica','Kingston','Block C, 12 Ocean Boulevard','Adults J$400 · seniors J$200','Tuesday to Thursday 10 am to 4.30 pm. Friday to Sunday 10 am to 4 pm. Closed on public holidays. Check closure notices.','National Gallery of Jamaica','https://nationalgalleryofjamaica.wordpress.com/info-contacts/','From 10 am'],
 ['weekly','Mon–Sat','','','Family','Devon House mansion tour','Kingston','26 Hope Road',fee,'Weekday tours run from 9.30 am to 4 pm. Saturday bookings run from noon to 8 pm. Check holiday reservations.','Devon House','https://www.devonhouseja.com/book-a-tour','Weekdays 9.30 am · Sat noon'],
 ['weekly','Sundays','','','Music','Kingston Dub Club','Kingston','7B Skyline Drive, Jack’s Hill',fee,'The venue lists roots and reggae on Sundays from 8 pm to 2 am. Check special editions for different times and admission.','Dub Club','https://mbprointernational.wixsite.com/dub-club','8 pm – 2 am'],
 ['weekly','Daily','','','Outdoors','Sunset at Rick’s Café','Negril','Rick’s Café, West End','Free','Watch the sun dip behind the cliffs. Entry is free. Food, drinks and cabana reservations are separate.','Rick’s Café','https://rickscafejamaica.com/faqs.html','Noon – 10 pm']
 ];
 window.PULSE_EVENTS = source.map(([start,time,end,until,kind,title,town,venue,cost,info,publisher,url,hours])=>({
   id:start+'-'+title,start,time,end:end||start,until,kind,title,town,venue,cost,info,publisher,url,hours
 }));
})();
