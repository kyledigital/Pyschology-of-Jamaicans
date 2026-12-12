// The JIS House directory (21 October 2025) identifies current members by seat.
// ECJ nomination names are independently joined to the September 2025 final
// count by constituency number and winning party. Keep this historical field
// separate when a member subsequently leaves office or a by-election is held.
(() => {
  'use strict';

  const directory = 'https://jis.gov.jm/government/members-of-parliament/';
  const pmPortrait = {
    src: 'assets/portraits/andrew-holness.jpg',
    alt: 'Andrew Holness in Kingston in March 2025',
    credit: 'Freddie Everett / U.S. Department of State, 2025',
    source: 'https://commons.wikimedia.org/wiki/File:Holness_March_2025_(cropped).jpg',
    license: 'Public domain',
    licenseUrl: 'https://commons.wikimedia.org/wiki/Template:PD-USGov-DOS',
  };

  // Seat, current member, current affiliation, 2025 candidate on the ballot,
  // and an individual government biography where one was verified.
  const seats = [
    ["Kingston Western", "Desmond McKenzie", "JLP", "Desmond A. McKenzie", "desmond-mckenzie"],
    ["Kingston Central", "Donovan Williams", "JLP", "Donovan St. Ledger Williams", "donovan-williams"],
    ["Kingston East and Port Royal", "Phillip Paulwell", "PNP", "Phillip Feanny Paulwell"],
    ["St. Andrew West Rural", "Juliet Cuthbert-Flynn", "JLP", "Juliet Cuthbert-Flynn", "juliet-cuthbert-flynn"],
    ["St. Andrew Western", "G. Anthony Hylton", "PNP", "George Anthony Hylton"],
    ["St. Andrew West Central", "Andrew Holness", "JLP", "Andrew Michael Holness", "andrew-michael-holness"],
    ["St. Andrew East Central", "Dennis Gordon", "PNP", "Dennis Junior Gordon"],
    ["St. Andrew South Western", "Angela Brown-Burke", "PNP", "Angela Brown-Burke"],
    ["St. Andrew Southern", "Mark Golding", "PNP", "Mark Jefferson Golding", "https://jis.gov.jm/goj-leadership/mark-golding/"],
    ["St. Andrew South Eastern", "Julian Robinson", "PNP", "Julian Jay Robinson"],
    ["St. Andrew Eastern", "Fayval Williams", "JLP", "Fayval Shirley Williams", "fayval-williams"],
    ["St. Andrew North Eastern", "Delroy Chuck", "JLP", "Delroy Hawmin Chuck", "delroy-chuck-2"],
    ["St. Andrew North Central", "Delano Seiveright", "JLP", "Delano Orlando Seiveright", "delano-seiveright"],
    ["St. Andrew North Western", "Duane Smith", "JLP", "Duane C. E. Smith"],
    ["St. Andrew East Rural", "Juliet Holness", "JLP", "Juliet Ann-Marie Holness", "https://japarliament.gov.jm/index.php?catid=12&id=1115%3Aspeaker-of-the-house-of-representatives&itemid=60&option=com_content&view=article"],
    ["St. Thomas Western", "James Robertson", "JLP", "James Rudolph Robertson"],
    ["St. Thomas Eastern", "Yvonne Shaw", "PNP", "Yvonne Rose Marie Shaw"],
    ["Portland Eastern", "Isat Buchanan", "PNP", "Isat Buchanan"],
    ["Portland Western", "Daryl Vaz", "JLP", "Daryl Wesley Vaz", "daryl-vaz-2"],
    ["St. Mary South Eastern", "Christopher Brown", "PNP", "Christopher R. Brown"],
    ["St. Mary Central", "Omar Newell", "PNP", "Omar Anthony Newell"],
    ["St. Mary Western", "Robert Montague", "JLP", "Robert St A Montague", "robert-montague"],
    ["St. Ann South Eastern", "Kenneth Russell", "PNP", "Kenneth A. Russell"],
    ["St. Ann North Eastern", "Matthew Samuda", "JLP", "Matthew Peter Samuda", "matthew-samuda"],
    ["St. Ann North Western", "Krystal Lee", "JLP", "Krystal Kerry-Ann Lee", "krystal-lee"],
    ["St. Ann South Western", "Zavia Mayne", "JLP", "Zavia Taze Mayne"],
    ["Trelawny Northern", "Tova Hamilton", "JLP", "Tova Tené Hamilton", "tova-hamilton"],
    ["Trelawny Southern", "Marisa Dalrymple-Philibert", "JLP", "Marisa Dalrymple-Philibert", "marisa-dalrymple-philibert"],
    ["St. James East Central", "Edmund Bartlett", "JLP", "Edmund Curtis Bartlett", "edmund-bartlett-2"],
    ["St. James North Western", "Horace Chang", "JLP", "Horace Anthony Chang", "horace-chang"],
    ["St. James Central", "Heroy Clarke", "JLP", "Heroy Anthony Clarke"],
    ["St. James West Central", "Marlene Malahoo Forte", "JLP", "Marlene P. Malahoo Forte"],
    ["St. James Southern", "Nekeisha Burchell", "PNP", "Nekeisha S. Burchell"],
    ["Hanover Eastern", "Andrea Purkiss", "PNP", "Andrea Purkiss"],
    ["Hanover Western", "Heatha Miller-Bennett", "PNP", "Heatha Miller-Bennett"],
    ["Westmoreland Western", "Ian Hayles", "PNP", "Ian Dave Hayles"],
    ["Westmoreland Central", "Dwayne Vaz", "PNP", "Dwayne Francois Vaz"],
    ["Westmoreland Eastern", "Dayton Campbell", "PNP", "Dayton Campbell"],
    ["St. Elizabeth North Western", "Andrew Morris", "JLP", "Andrew Antonio Morris"],
    ["St. Elizabeth North Eastern", "Zuleika Jess", "PNP", "Zuleika Amadie Jess"],
    ["St. Elizabeth South Western", "Floyd Green", "JLP", "Floyd Obrian Green", "floyd-green-2"],
    ["St. Elizabeth South Eastern", "Franklin Witter", "JLP", "Franklin Robert Witter"],
    ["Manchester Southern", "Peter Bunting", "PNP", "Peter Bunting"],
    ["Manchester Central", "Rhoda Moy Crawford", "JLP", "Rhoda Moy Crawford"],
    ["Manchester North Western", "Mikael Phillips", "PNP", "Mikael Asher Phillips"],
    ["Manchester North Eastern", "Audrey Marks", "JLP", "Audrey Patrice Marks", "audrey-marks"],
    ["Clarendon North Western", "Richard Azan", "PNP", "Richard Edward Azan"],
    ["Clarendon Northern", "Wavell Hinds", "PNP", "Wavell Wayne Hinds"],
    ["Clarendon North Central", "Robert Nesta Morgan", "JLP", "Robert Nesta Morgan", "robert-morgan"],
    ["Clarendon Central", "Delroy Williams", "JLP", "Delroy Hugh Williams", "delroy-williams"],
    ["Clarendon South Western", "Lothan Cousins", "PNP", "Lothan O'Shain Derron Cousins"],
    ["Clarendon South Eastern", "Pearnel Charles Jr.", "JLP", "Pearnel Patroe Charles Jr.", "pearnel-charles-jr-2"],
    ["St. Catherine North Western", "Damion Crawford", "PNP", "Damion Oronde Crawford"],
    ["St. Catherine South Western", "Everald Warmington", "JLP", "Clifford Everald Warmington"],
    ["St. Catherine Southern", "Fitz Jackson", "PNP", "Fitz A. Jackson"],
    ["St. Catherine Central", "Olivia Grange", "JLP", "Olivia Babsy Grange", "olivia-grange-2"],
    ["St. Catherine South Eastern", "Alfred Dawes", "PNP", "Alfred P Dawes"],
    ["St. Catherine North Central", "Natalie Neita-Garvey", "PNP", "Natalie Neita-Garvey"],
    ["St. Catherine West Central", "Christopher Tufton", "JLP", "Christopher Charles Tufton", "christopher-tufton-2"],
    ["St. Catherine North Eastern", "Kerensia Morrison", "JLP", "Kerensia Alecia Morrison", "kerensia-morrison"],
    ["St. Catherine Eastern", "Denise Daley", "PNP", "Joyce Denise Daley"],
    ["St. Catherine South Central", "Andrew Wheatley", "JLP", "Andrew O'Brien Wheatley", "andrew-wheatley-2"],
    ["St. Catherine East Central", "Alando Terrelonge", "JLP", "Alando N. Terrelonge", "alando-terrelonge-3"],
  ];
  const bySeat = {};
  for (const [seat, name, party, winner2025, bio] of seats) {
    const profile = bio
      ? (bio.startsWith('https://') ? bio : 'https://opm.gov.jm/minister-prime/' + bio + '/')
      : directory + '#:~:text=' + encodeURIComponent(seat);
    bySeat[seat] = { name, party, profile, profileType: bio ? 'profile' : 'directory', winner2025 };
  }
  // Only attach an archival portrait to the named member, never to a seat.
  // The linked source identifies the subject. Crops retain the stated licence.
  const portraits = {
    "Mark Golding": {
      "src": "assets/portraits/mark-golding.jpg",
      "alt": "Mark Golding, 2013",
      "credit": "British High Commission Kingston, 2013 (crop)",
      "source": "https://www.gov.uk/government/news/the-british-high-commission-funds-seminar-on-new-legislation-to-prosecute-lottery-scamming-2",
      "license": "Open Government Licence v3.0",
      "licenseUrl": "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/"
    },
    "G. Anthony Hylton": {
      "src": "assets/portraits/g-anthony-hylton.jpg",
      "alt": "G. Anthony Hylton, 2012",
      "credit": "Foreign and Commonwealth Office, 2012 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Jamaica_House_at_the_North_Greenwich_Arena_(7705831980).jpg",
      "license": "Open Government Licence v1.0",
      "licenseUrl": "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/1/"
    },
    "Peter Bunting": {
      "src": "assets/portraits/peter-bunting.jpg",
      "alt": "Peter Bunting, 2015",
      "credit": "DemarEv, 2015 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Peter-Bunting-lead-story.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "Juliet Cuthbert-Flynn": {
      "src": "assets/portraits/juliet-cuthbert-flynn.jpg",
      "alt": "Juliet Cuthbert-Flynn, 2019",
      "credit": "KW 162004, 2019 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Juliet_Cuthbert_-_Flynn_3.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "Delano Seiveright": {
      "src": "assets/portraits/delano-seiveright.jpg",
      "alt": "Delano Seiveright, 2025",
      "credit": "Isbabydady, 2025 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:The_Honourable_Delano_Seiveright.jpg",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
    },
    "Fayval Williams": {
      "src": "assets/portraits/fayval-williams.jpg",
      "alt": "Fayval Williams, 2015",
      "credit": "Nicolefosjm, 2015 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Williams-fayval-2017-jm.png",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "Juliet Holness": {
      "src": "assets/portraits/juliet-holness.jpg",
      "alt": "Juliet Holness, 2025",
      "credit": "Ministry of Health, Labour and Welfare, Japan, 2025 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Juliet_Holness_in_2025.jpg",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
    },
    "Marlene Malahoo Forte": {
      "src": "assets/portraits/marlene-malahoo-forte.jpg",
      "alt": "Marlene Malahoo Forte, 2010",
      "credit": "Department of Foreign Affairs and Trade, Australia, 2010 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Marlene_Malahoo_Forte.jpg",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
    },
    "Matthew Samuda": {
      "src": "assets/portraits/matthew-samuda.jpg",
      "alt": "Matthew Samuda, 2020",
      "credit": "IAEA Imagebank, 2020 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Matthew_Samuda_(01911302)_(49621367696).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
    },
    "Edmund Bartlett": {
      "src": "assets/portraits/edmund-bartlett.jpg",
      "alt": "Edmund Bartlett, 2018",
      "credit": "World Travel & Tourism Council, 2018 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Readiness,_resilience,_recovery_(27688251578)_(cropped).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
    },
    "Audrey Marks": {
      "src": "assets/portraits/audrey-marks.jpg",
      "alt": "Audrey Marks, 2020",
      "credit": "Freddie Everett / U.S. Department of State, 2020 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Audrey_Marks_(cropped).jpg",
      "license": "Public domain",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Template:PD-USGov-DOS"
    },
    "Floyd Green": {
      "src": "assets/portraits/floyd-green.jpg",
      "alt": "Floyd Green, 2020",
      "credit": "ThisAphrodite, 2020 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Floyd_Green.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "Pearnel Charles Jr.": {
      "src": "assets/portraits/pearnel-charles-jr.jpg",
      "alt": "Pearnel Charles Jr., 2018",
      "credit": "Hmos, 2018 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Pearnel_Patroe_Charles_Jr._portrait_(cropped).jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "Daryl Vaz": {
      "src": "assets/portraits/daryl-vaz.jpg",
      "alt": "Daryl Vaz, 2018",
      "credit": "Indrid, Cold, 2018 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Daryl_Vaz_in_Halifax,_Nova_Scotia,_Canada_(cropped).jpg",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0"
    },
    "Robert Montague": {
      "src": "assets/portraits/robert-montague.jpg",
      "alt": "Robert Montague, 2019",
      "credit": "International Maritime Organization, 2019 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Jamaica_visit_(49137649296).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
    }
  };
  portraits['Andrew Holness'] = pmPortrait;
  for (const member of Object.values(bySeat)) {
    if (Object.hasOwn(portraits, member.name)) member.portrait = portraits[member.name];
  }

  window.JAMAICA_REPRESENTATIVES = {
    checked: '2026-12-10',
    directory,
    directoryUpdated: '2025-10-21',
    precedenceRoll: 'https://opm.gov.jm/wp-content/uploads/2026/01/TABLE-OF-PRECEDENCE-Revised-2026.pdf',
    precedenceUpdated: '2026-01-19',
    historicalSource: 'https://www.ecj.com.jm/wp-content/uploads/2025/08/Nominated-Candidates-General-Election-2025.pdf',
    bySeat,
  };
})();
