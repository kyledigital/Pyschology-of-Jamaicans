// Visitor terms and legal evidence are distinct. No coordinates for unverified entrances.
window.GUIDE=(()=>{
 const date='Checked 11 Dec 2026';
 const law=['Beach Control Act · section 14','https://www.nepa.gov.jm/sites/default/files/2019-11/Beach_Control_Act_1956.pdf#page=15',date];
 const note='Site-specific public right of way not verified. Published visiting terms do not establish a right to cross other land.';
 const base={layer:'live',parish:'St. James',town:'Montego Bay',asOf:date,right:note};
 const beaches=[
  {...base,owner:'The Urban Development Corporation (UDC) operates the park. Current title unverified.',place:'Harmony Beach Park',id:'park',art:'bay-park',type:'Urban park and beach',geometry:ALIVE.sites.harmony.geometry,
   road:'Howard Cooke Boulevard',entrance:'NEPA lists three entrances. The main one is on Howard Cooke Boulevard. The southern parking entrance is beside North Gully.',
   fee:'Free entry',terms:'Parking costs extra. Current parking fee not verified.',
   days:[false,false,true,true,true,true,true],beach:'9 am – 5 pm',grounds:'6 am – 10 pm',
   sources:[ALIVE.sites.harmony.locator, ...ALIVE.sites.harmony.sources.slice(0,2),law]},
  {...base,owner:'Doctor’s Cave Bathing Club publishes the terms. Current title unverified.',place:'Doctor’s Cave Beach',id:'cave',art:'bay-cave',type:'Beach club',geometry:{type:'Point',coordinates:[-77.929414,18.486103]},
   road:'Jimmy Cliff Boulevard',entrance:'Enter on foot from Jimmy Cliff Boulevard. NEPA lists paid parking along the main road.',
   fee:'US$8 ages 12+',terms:'US$4 for children. NEPA lists ages 2–11. Ask the club about children under two.',
   days:[true,true,true,true,true,true,true],beach:'8:30 am – 5:30 pm',
   sources:[['NEPA · Entrance, parking and fees','https://websitearchive2020.nepa.gov.jm/new/services_products/subsites/beach_guide/beaches/doctors_cave.php',date],['Doctor’s Cave Bathing Club · General admission','https://doctorscavebathingclub.com/general-admission/',date],law]},
  {id:'winnifred',art:'beach',place:'Winnifred Beach',type:'Public bathing beach',layer:'live',parish:'Portland',town:'Fairy Hill',asOf:'Checked 12 Dec 2026',
   geometry:ALIVE.sites.winnifred.geometry,road:'Parish road off the A4',entrance:'NEPA lists a road to the beach and some parking. Current road conditions are unverified.',
   fee:'No admission fee',terms:'NEPA lists 9 am to 5 pm. A donation may be requested for upkeep. Days and current hours unverified.',
   owner:'NEPA identifies the Urban Development Corporation as owner.',
   right:'UDC and the local society describe a 2014 consent order providing for public access for bathing and recreation. The current title and route were not independently checked.',
   sources:[ALIVE.sites.winnifred.locator,...ALIVE.sites.winnifred.sources]},
  {id:'bob',art:'beach',place:'Bob Marley Beach',type:'Coastal community',layer:'live',parish:'St. Andrew / St. Thomas',town:'Bull Bay',asOf:'Checked 12 Dec 2026',
   geometry:ALIVE.sites.bob.geometry,road:'Entrance unverified',entrance:'The minister announced an access road in September 2026. We could not confirm a completed road or a public gate.',
   fee:'Fee and hours unverified',terms:'Check locally before travelling. A location pin cannot show where you may cross private property.',
   owner:'Ownership disputed on part of the beachfront. We have no current title search.',
   right:'Right of way unverified. The court declined to extend a temporary injunction in 2023. That order did not settle public access. The advocacy group lists a July 2026 case date without an outcome here.',
   sources:[ALIVE.sites.bob.locator,...ALIVE.sites.bob.sources]}
 ];
 const lots={place:'Cherry Gardens',area:'Spanish Town',parish:'St. Catherine',layer:'change',type:'Housing',geometry:{type:'Scope',area:'Spanish Town'},asOf:'15 Apr 2026',status:'Lots handed over',value:34,measure:'People who received serviced lots at the April handover.',limits:'Finished homes and exact lot locations are not verified.',source:['National Housing Trust · Cherry Gardens','https://www.nht.gov.jm/news-article/place-call-her-own-mother-two-achieves-milestone-cherry-gardens','16 Apr 2026']};
 return {beaches,lots};
})();
