// Scope descriptions only. No individual animal location data.
window.HABITATS={
 wetland:{
  label:'Wetland',art:'wetland',alt:'A long-snouted crocodile among mangrove roots with small fish below the surface.',
  title:'American crocodile',scope:'Black River Lower Morass · St. Elizabeth',town:'black-river',asOf:'Checked 11 Dec 2026',
  lead:'Crocodile or alligator? Jamaica has one native crocodilian. It’s the American crocodile.',
  question:'What lives beside it?',answer:'Look below the roots. In the Black River wetlands, young fish find shelter. Crocodiles favour quiet water where river and sea mix.',
  web:[['Fresh + salt water','Brackish wetland'],['Sheltered shallows','Nursery for fish']],
  sources:[['NEPA · American crocodile','https://www.nepa.gov.jm/sites/default/files/2019-12/crocodile.pdf#page=2','Species and broad habitat'],['Ramsar · Black River Lower Morass','https://rsis.ramsar.org/RISapp/files/RISrep/JM919RIS_2111_en.pdf#page=2','Wetland ecology and nursery function'],['JIS · Identifying crocodiles','https://jis.gov.jm/crocodile-survey-currently-underway-2/','Species identification']]
 },
 reef:{
  label:'Reef',art:'reef',alt:'An illustrated hawksbill turtle swims above sea sponges and branches of coral.',
  title:'Hawksbill turtle',scope:'Portland Bight · Clarendon and St. Catherine',town:'old-harbour',asOf:'Checked 11 Dec 2026',
  lead:'Look at that pointed beak. A hawksbill uses it to reach food in tight spaces on a reef.',
  question:'What’s on the menu?',answer:'Sea sponges grow between the coral. Hawksbills eat them. The protected wetlands and cays of Portland Bight include reef habitat used by these turtles.',
  web:[['Coral crevices','Shelter for sponges'],['Sea sponges','Food for hawksbills']],
  sources:[['Ramsar · Portland Bight Wetlands and Cays','https://rsis.ramsar.org/sites/default/files/rsiswp_search/exports/Ramsar-Sites-annotated-summary-Jamaica.pdf#page=2','Site description and species'],['NOAA Fisheries · Hawksbill','https://www.fisheries.noaa.gov/species/hawksbill-turtle?page=0','Feeding and habitat']]
 },
 forest:{
  label:'Forest',art:'forest',alt:'A doctor bird with long black tail streamers near red flowers in a mountain forest.',
  title:'Doctor bird',scope:'Blue Mountains · Gardens and forest',asOf:'Checked 11 Dec 2026',
  lead:'Follow those long tail feathers. This male hummingbird is Jamaica’s national bird. The species lives only here.',
  question:'Who takes the night shift?',answer:'After dark, another Jamaican animal comes out to feed. The Jamaican coney is a native rodent that lives in wooded areas, including mountain forest.',
  web:[['Flower nectar','Food for hummingbirds'],['Forest after dark','Coney feeding time']],
  sources:[...window.ALIVE.bird.sources,['NEPA · Jamaican coney','https://www.nepa.gov.jm/sites/default/files/2019-12/coney.pdf#page=1','Range, habitat and feeding']]
 }
};
