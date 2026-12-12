// Answers are selected percentages of survey respondents. Never rescale them to sum to 100.
// Voice dates are local publication dates. No article represents a community-wide vote.
(() => {
  const nationwide = {
    publisher: 'Nationwide 90FM / Bluedot',
    fieldwork: '5–28 September 2026',
    sample: '1,568 registered voters',
    scope: 'Jamaica, islandwide',
    method: 'Nationwide reports a margin of error of ±2.5 percentage points. Its reports do not describe recruitment, interview mode or weighting.',
    methodSource: 'https://nationwideradiojm.com/nnn-bluedot-poll-45-of-jamaicans-shun-political-affiliation/',
  };
  window.ATMOSPHERE = {
    checked: '2026-12-11',
    polls: [
      {
        ...nationwide,
        topic: 'Jamaica’s direction',
        question: 'Is the country headed in the right or wrong direction?',
        answers: [
          {label: 'Wrong direction', value: 47},
          {label: 'Right direction', value: 28}
        ],
        source: 'https://nationwideradiojm.com/nnn-bluedot-poll-47-of-jamaicans-believe-the-country-is-heading-in-the-wrong-direction/',
        note: 'The report does not say how the remaining voters answered. These views were recorded in September.',
      },
      {
        ...nationwide,
        topic: 'Biggest concerns',
        question: 'What would you consider to be Jamaica’s biggest problem today?',
        answers: [
          {label: 'Cost of living', value: 25},
          {label: 'Corruption', value: 17},
          {label: 'Crime', value: 15},
          {label: 'Healthcare', value: 10},
          {label: 'Governance or leadership', value: 9},
          {label: 'Employment or jobs', value: 9},
          {label: 'Economy', value: 6},
          {label: 'Education', value: 4}
        ],
        source: 'https://nationwideradiojm.com/nnn-bluedot-poll-cost-of-living-overtakes-crime-as-publics-biggest-concern/',
        note: 'These answers from the September poll add up to 95%. The question measures which issues voters put first.',
      },
      {
        topic: 'Support for democracy · 2023',
        question: 'Democracy may have problems, but it is better than any other form of government. To what extent do you agree or disagree with this statement?',
        publisher: 'LAPOP Lab · AmericasBarometer',
        fieldwork: '7 July – 5 September 2023',
        sample: '1,521 voting-age adults',
        scope: 'Jamaica, urban and rural households',
        method: 'The University of the West Indies interviewed adults in English, face to face. LAPOP used a national, self-weighted probability sample selected in stages.',
        answers: [{label: 'Agreed · 5 to 7 on a 7-point scale', value: 53}],
        source: 'https://www.vanderbilt.edu/cgd/wp-content/uploads/sites/157/lapop/ab2023/AB2023-Pulse-of-Democracy-final-20231127.pdf#page=9',
        methodSource: 'https://www.vanderbilt.edu/cgd/wp-content/uploads/sites/157/lapop/jamaica/ABJAM2023-Technical-Report-v5.0-FINAL-eng-240306.pdf',
        questionSource: 'https://www.vanderbilt.edu/cgd/wp-content/uploads/sites/157/lapop/jamaica/ABJam2023-Jamaica-Questionnaire-V9.3.4.0-Eng-230628-W.pdf#page=17',
        note: 'Historical context only. The question asked about democracy as a system. It did not ask people to rate a party or the government.',
      }
    ],
    voices: [
      {
        topic: 'Sewage and livelihoods',
        place: 'Trench Town',
        parish: 'St. Andrew',
        date: '2026-12-03',
        speaker: 'Ann-Marie, resident and business owner',
        voice: 'She said sewage spilling onto West Road kept customers away from her two businesses. She was worried about covering school expenses for her children.',
        publisher: 'The Gleaner',
        source: 'https://jamaica-gleaner.com/article/news/20261204/messy-christmas-raw-sewage-floods-trench-town-roadway',
        note: 'The report does not establish whether the overflow has since been fixed.',
      },
      {
        topic: 'Getting a farm going again',
        place: 'Cascade',
        parish: 'Portland',
        date: '2026-11-24',
        speaker: 'Adrian Williams, coffee farmer',
        voice: 'Williams said Hurricane Melissa damaged his coffee and stopped farm tours. He still hoped to rebuild the family farm his grandparents passed down.',
        publisher: 'Jamaica Observer',
        source: 'https://www.jamaicaobserver.com/2026/11/24/melissa-took-farm-not-faith/',
        note: 'He described his own farm. The interview did not measure losses across Portland.',
      },
      {
        topic: 'Roads and tourism',
        place: 'Treasure Beach',
        parish: 'St. Elizabeth',
        date: '2026-11-15',
        speaker: 'Darin James, hotel transport manager',
        voice: 'James wanted the worst potholes between Ramble and Montpelier patched while the route awaited a longer-term fix. Even in his largest vehicle, he dreaded the drive.',
        publisher: 'Jamaica Observer',
        source: 'https://www.jamaicaobserver.com/2026/11/15/bad-roads-hurting-south-coast-tourism/',
        note: 'Treasure Beach is where he works. He was describing a section of the road to Montego Bay. No repair date was verified.',
      }
    ]
  };
})();
