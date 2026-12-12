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
        ['JIS · Restoration agreement','https://jis.gov.jm/support-for-restoration-work-at-blue-and-john-crow-mountains-world-heritage-site/','3 Oct 2026']
      ],
      layers:['land','living','protect','change']
    },
    harmony: {
      place:'Harmony Beach Park',area:'Montego Bay',parish:'St. James',type:'Urban waterfront park',
      geometry:{type:'Point',coordinates:[-77.925908,18.476253]},
      locator:['NEPA · Beach location','https://websitearchive2020.nepa.gov.jm/new/services_products/subsites/beach_guide/beaches/harmony_beach_park.php','Checked 11 Dec 2026'],
      icon:'beach',tag:'Harmony Beach',status:'Open',statusLine:'Park reopened',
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
    id,place:site.place,parish:site.parish,layer: n===(id==='holywell'?3:2)?['change']:site.layers,type:n===(id==='holywell'?3:2)?'Status':n===site.sources.length?'Location':site.type,
    geometry:site.geometry,source:url,asOf,measure:label,limits:site.gap
  })));
  return {sites,forest,bird,records};
})();
