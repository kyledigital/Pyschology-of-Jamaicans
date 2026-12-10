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
  bySeat['St. Andrew West Central'].portrait = pmPortrait;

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
