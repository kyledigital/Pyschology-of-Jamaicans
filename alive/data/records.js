// Editorial data only. No rendered trees, houses, lights, waves or clouds are observations.
// A place supplies its geometry and parish to every fact in its entry. A source is [title, URL, date].
window.ALIVE = (() => {
  const sites = {
    holywell: {
      place:'Holywell', area:'Blue Mountains', parish:'St. Andrew', type:'Forest recreation area',
      geometry:{type:'Point',coordinates:[-76.72788,18.08755]},
      locator:['OpenStreetMap · approximate centre','https://www.openstreetmap.org/way/750267078','April 2025'],
      icon:'blue-hills', tag:'Blue Mountains', status:'Funded', statusLine:'Repairs funded',
      intro:'A stream starts in this cool, misty forest and joins the Wag Water River below.',
      fact:'Over 900 m',unit:'above sea level',
      special:'Look for the tiny Jamaican tody among the vines. Holywell also has a nursery where native plants are grown to restore the forest.',
      access:'Holywell sits inside Blue and John Crow Mountains National Park. The gold line follows the park boundary, which extends well beyond the recreation area.',
      change:'After Hurricane Melissa, an agreement secured money for repairs to cabins, trails and the nursery across the wider site. Completion at Holywell is not verified.',
      gap:'The funding covers several sites. Trail access today is not verified.',
      sources:[
        ['Park manager · Holywell guide','https://www.blueandjohncrowmountains.org/national-park-recreation-areas/holywell','7 Mar 2023'],
        ['OpenStreetMap · national park outline','https://www.openstreetmap.org/relation/17870130','2026-02-11'],
        ['NEPA · National park boundary','https://services6.arcgis.com/3R3y1KXaPJ9BFnsU/ArcGIS/rest/services/Jamaica_Protected_Areas/FeatureServer/10','19 Feb 2024'],
        ['JIS · Restoration agreement','https://jis.gov.jm/support-for-restoration-work-at-blue-and-john-crow-mountains-world-heritage-site/','3 Oct 2026'],
        ['JCDT · Park management','https://www.blueandjohncrowmountains.org/about/park-management','30 Apr 2017 · checked 12 Dec 2026']
      ],
      layers:['land','living','protect','change']
    },
    harmony: {
      place:'Harmony Beach Park',area:'Montego Bay',parish:'St. James',type:'Urban waterfront park',
      geometry:{type:'Point',coordinates:[-77.925908,18.476253]},
      locator:['NEPA · Beach location','https://websitearchive2020.nepa.gov.jm/new/services_products/subsites/beach_guide/beaches/harmony_beach_park.php','Checked 11 Dec 2026'],
      icon:'beach',tag:'Harmony Beach',status:'Open',statusLine:'Reopening notice',
      intro:'On Montego Bay’s waterfront, you can use the park even on days when the beach is closed.',
      fact:'16 acres',unit:'of public space · free entry',
      special:'A 600-metre jogging trail runs through the grounds. The beach has its own hours.',
      access:'This is a public city park. The pin marks a place to visit. It does not show a legally protected nature reserve.',
      change:'The grounds opened to visitors in May 2021. After Hurricane Melissa, the operator announced their reopening for 11 November 2025.',
      gap:'These are the usual hours. Check with the park before you go. Today’s access and swimming conditions are not verified.',
      sources:[
        ['UDC · Entry and hours','https://udcja.com/harmony-beach-park/','Checked 11 Dec 2026'],
        ['UDC · Park opens','https://udcja.com/harmony-beach-park-opens/','24 May 2021'],
        ['UDC · Reopening notice','https://udcja.com/udc-announces-reopening-of-key-attractions-aspart-of-national-recovery-efforts/','10 Nov 2025']
      ],
      layers:['land','protect','live','change']
    },
    winnifred: {
      place:'Winnifred Beach',area:'Fairy Hill',parish:'Portland',type:'Public bathing beach',
      geometry:{type:'Point',coordinates:[-76.375661,18.203419]},
      locator:['NEPA · Beach guide, location and visiting terms','https://websitearchive2020.nepa.gov.jm/new/services_products/subsites/beach_guide/beaches/winnifred.php','Guide undated · checked 12 Dec 2026'],
      icon:'beach',tag:'Winnifred',status:'Consent order',statusLine:'Access agreement',
      intro:'Look east for a rocky shore and a pond draining into the sea. The west end has softer sand.',
      special:'The community campaigned to keep a route to the water. The owner and the people who use a beach can have different rights.',
      access:'NEPA lists the parish road from the A4. Conditions today are unverified.',
      change:'The community society and the Urban Development Corporation both describe an October 2014 consent order for public access.',
      gap:'The current registered title, precise boundaries and today’s gate conditions have not been checked.',
      sources:[
        ['UDC statement · The Gleaner','https://past.jamaica-gleaner.com/article/letters/20141204/winnifred-beach-and-public-access-udc-beaches?qt-article_image_video=1','December 2014'],
        ['Winnifred Beach Benevolent Society · consent order account','https://free-winnifred.com/PRESS-RELEASE-March-2022.html','25 Mar 2022']
      ],
      layers:['land','live']
    },
    bob: {
      place:'Bob Marley Beach',area:'Bull Bay',parish:'St. Andrew',also:'St. Thomas',type:'Coastal community',
      geometry:{type:'Point',coordinates:[-76.661097,17.93594]},
      locator:['JIS · Bull Bay area context and announced works','https://jis.gov.jm/significant-investments-to-safeguard-public-beach-access/','30 Sep 2026 · area only'],
      icon:'beach',tag:'Bob Marley Beach',status:'Announced',statusLine:'Road announced',
      intro:'A fishing beach, a Rastafari gathering place and a disputed stretch of coast.',
      special:'In the court record, a family describes the community’s long connection to Sugar Loaf and visits by Bob Marley.',
      access:'JIS calls this St. Andrew. The court describes the disputed parcel as St. Thomas. Both parish guides lead here.',
      change:'In September 2026 the minister announced a new access road and lifeguard stations. Construction and opening dates remain unverified.',
      gap:'Approximate beach point from Jamaica Environment Trust’s 1 Mar 2019 survey, Big Up Wi Beach Ja, record 49. The original link was unavailable on 12 Dec 2026. The pin identifies the general area. It gives no entrance or boundary information.',
      sources:[
        ['Jamaica Observer · local voices and fishing','https://www.jamaicaobserver.com/2022/10/14/watch-residents-fight-to-protect-access-to-bob-marley-beach/','14 Oct 2022'],
        ['Supreme Court · Stephenson v Woof Group, paragraphs 7–10 and 78','https://supremecourt.gov.jm/sites/default/files/judgments/Stephenson%2C%20Norman%20v%20Woof%20Group%20Limited.pdf','2023 · interim order'],
        ['JaBBEM · advocacy group’s case calendar','https://www.jabbem.org/about-4','21 Jul 2026 listed · outcome unverified']
      ],
      layers:['land','live','change']
    },
    morass: {
      place:'Black River Lower Morass',area:'Black River',parish:'St. Elizabeth',type:'Wetland of International Importance',
      geometry:{type:'Point',coordinates:[-77.805556,18.036111]},
      locator:['Ramsar · reference point, ecology and management','https://rsis.ramsar.org/RISapp/files/RISrep/JM919RIS_2111_en.pdf','Site 919 · 11 Nov 2021 · sections 1 and 5'],
      icon:'wetland',tag:'Black River',status:'Designated',statusLine:'Wetland protected',
      intro:'The shallows in this wetland give young fish a place to grow. Follow the mangrove roots into crocodile country.',
      special:'The 2021 Ramsar record names the National Environment and Planning Agency (NEPA) as the main authority and lists no single site manager.',
      access:'The marker is a Ramsar reference point. It shows neither a visitor entrance nor an animal sighting.',
      change:'The Lower Morass joined the Ramsar list in 1997. In 2021 Jamaica also designated the Black River Protected Area under a separate order.',
      gap:'The two designations have separate records. See the Gazette map for the national boundary. Visitor access is unverified.',
      sources:[
        ['Jamaica Gazette · Black River Protected Area Order, schedule and map','https://www.nepa.gov.jm/sites/default/files/2022-02/THE-NATURAL-RESOURCES-CONSERVATION-BLACK-RIVER-PROTECTED-AREA-ORDER-2021.pdf','27 Dec 2021']
      ],
      layers:['land','living','protect']
    },
    spanish: {
      place:'Spanish Town Hospital',area:'Spanish Town',parish:'St. Catherine',type:'District hospital',
      geometry:{type:'Point',coordinates:[-76.947389,17.991536]},
      locator:['Government facility register · item 24','https://www.mset.gov.jm/wp-content/uploads/2020/08/Terms-of-Reference-Structural-Integrity-Assessments-27-Facilities-Final.docx.pdf#page=8','2020'],
      icon:'hospital',tag:'Spanish Town',status:'Under construction',statusLine:'New wing underway',
      intro:'The hospital opened in 1952. A new six-storey wing has reached its full height. Work continues inside.',
      fact:'70%',unit:'of the project complete, according to SERHA',
      special:'Plans include about 100 more beds and a larger emergency department. The new beds are not counted as available yet.',
      access:'The point marks the existing hospital. The exact footprint of the new wing is not verified.',
      change:'The health authority lists March 2027 as a target for finishing the building. The date when patients can use it is not verified.',
      gap:'SERHA’s 70% update is undated. Checked 11 Dec 2026. The percentage tracks building work, not beds in use.',
      sources:[
        ['SERHA · Existing hospital','https://serha.gov.jm/facility/spanish-town-hospital/','Checked 11 Dec 2026'],
        ['Health Ministry · Earlier progress','https://hssp.moh.gov.jm/2026/10/08/spanish-town-hospital-redevelopment-reaches-59-as-interior-works-advance/','8 Oct 2026'],
        ['SERHA · New wing','https://serha.gov.jm/project/spanish-town-hospital-redevelopment/','Undated · checked 11 Dec 2026']
      ],
      layers:['live','change']
    }
  };
  const forest={
    place:'Mainland Jamaica',layer:'living',type:'National forest estimate',geometry:{type:'Scope',area:'mainland'},
    value:47.9,asOf:'2023',measure:'Share of mainland area classified as forest. Excludes bamboo and urban tree cover. No individual tree count or canopy density.',
    source:['Forestry Department · State of Jamaica’s Forests, p. 28','https://www.forestry.gov.jm/resourcedocs/State_of_Jamaica_s_Forests_Report_2024-2.pdf#page=28','2023 assessment']
  };
  const bird={
    place:'Jamaica',layer:'living',type:'National symbol',geometry:{type:'Scope',area:'Broad habitat only'},asOf:'Checked 11 Dec 2026',
    measure:'National bird and broad habitat. No individual sightings or nests.',
    sources:[['JIS · National bird','https://jis.gov.jm/information/symbols/jamaican-national-bird-the-doctor-bird/','Checked 11 Dec 2026'],
      ['Jamaica Tourist Board · Habitat','https://www.visitjamaica.com/experiences/natural-wonders/animals-wildlife/','Checked 11 Dec 2026']]
  };
  const records=Object.entries(sites).flatMap(([id,site])=>[...site.sources,site.locator].map(([label,url,asOf],n)=>({
    id,place:site.place,parish:site.parish,layer: n===({holywell:3,harmony:2,spanish:2,winnifred:0,morass:0,bob:3})[id]?['change']:site.layers,type:n===({holywell:3,harmony:2,spanish:2,winnifred:0,morass:0,bob:3})[id]?'Status':n===site.sources.length?'Location':site.type,
    geometry:site.geometry,source:url,asOf,measure:label,limits:site.gap
  })));
  return {sites,forest,bird,records};
})();
