// The JIS House directory (21 October 2025) identifies current members by seat.
// ECJ nomination names are independently joined to the September 2025 final
// count by constituency number and winning party. Keep this historical field
// separate when a member subsequently leaves office or a by-election is held.
(() => {
  'use strict';

  const directory = 'https://jis.gov.jm/government/members-of-parliament/';
  // Local portraits have individual credits. photoRef points out to the original publisher only.
  const bySeat = {
  "Kingston Western": {
    "name": "Desmond McKenzie",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/desmond-mckenzie/",
    "profileType": "profile",
    "winner2025": "Desmond A. McKenzie",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/06/DSC_01532-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/photos-minister-mckenzie-receives-courtesy-call-from-japans-ambassador/"
    }
  },
  "Kingston Central": {
    "name": "Donovan Williams",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/donovan-williams/",
    "profileType": "profile",
    "winner2025": "Donovan St. Ledger Williams",
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2025/11/Donovan-Williams-Official-Photograph.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/donovan-williams/"
    }
  },
  "Kingston East and Port Royal": {
    "name": "Phillip Paulwell",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Kingston%20East%20and%20Port%20Royal",
    "profileType": "directory",
    "winner2025": "Phillip Feanny Paulwell",
    "portrait": {
      "src": "assets/portraits/more/phillip-paulwell.jpg",
      "credit": "© International Telecommunication Union, WCIT 2012 – General View, 10 Dec 2012 (crop)",
      "source": "https://www.flickr.com/photos/itupictures/8262677253/",
      "alt": "Phillip Paulwell at WCIT in Dubai, December 2012",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/10/YHP_8889_1-1200x825.jpg?v=1792700222",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/k2-apartments-an-expression-of-confidence-in-kingstons-renewal-pm/"
    }
  },
  "St. Andrew West Rural": {
    "name": "Juliet Cuthbert-Flynn",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/juliet-cuthbert-flynn/",
    "profileType": "profile",
    "winner2025": "Juliet Cuthbert-Flynn",
    "portrait": {
      "src": "assets/portraits/juliet-cuthbert-flynn.jpg",
      "alt": "Juliet Cuthbert-Flynn, 2019",
      "credit": "KW 162004, 2019 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Juliet_Cuthbert_-_Flynn_3.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2020/09/Juliet-Cuthbert-Flyn-1048-11x14-Official.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/juliet-cuthbert-flynn/"
    }
  },
  "St. Andrew Western": {
    "name": "G. Anthony Hylton",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Andrew%20Western",
    "profileType": "directory",
    "winner2025": "George Anthony Hylton",
    "portrait": {
      "src": "assets/portraits/g-anthony-hylton.jpg",
      "alt": "G. Anthony Hylton, 2012",
      "credit": "Foreign and Commonwealth Office, 2012 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Jamaica_House_at_the_North_Greenwich_Arena_(7705831980).jpg",
      "license": "Open Government Licence v1.0",
      "licenseUrl": "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/1/"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/08/DSC_1058-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/photos-ghanaian-president-receives-courtesy-call-from-members-of-the-parliamentary-opposition/"
    }
  },
  "St. Andrew West Central": {
    "name": "Andrew Holness",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/andrew-michael-holness/",
    "profileType": "profile",
    "winner2025": "Andrew Michael Holness",
    "portrait": {
      "src": "assets/portraits/new/andrew-holness-2026.jpg",
      "alt": "Andrew Holness in Antigua, November 2026",
      "credit": "Simon Dawson / No 10 Downing Street, 3 November 2026 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Prime_Minister_Andy_Burnham_speaks_with_Andrew_Holness,_Prime_Minister_of_Jamaica.jpg",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2025/04/MHPM-Andrew-Holness-Official-Photo-2.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/andrew-michael-holness/"
    }
  },
  "St. Andrew East Central": {
    "name": "Dennis Gordon",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Andrew%20East%20Central",
    "profileType": "directory",
    "winner2025": "Dennis Junior Gordon",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Candidate-Cards_Region-3Dennis-Gordon.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "St. Andrew South Western": {
    "name": "Angela Brown-Burke",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Andrew%20South%20Western",
    "profileType": "directory",
    "winner2025": "Angela Brown-Burke",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/07/YHP_3483-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/nht-reserving-units-for-social-housing"
    }
  },
  "St. Andrew Southern": {
    "name": "Mark Golding",
    "party": "PNP",
    "profile": "https://jis.gov.jm/goj-leadership/mark-golding/",
    "profileType": "profile",
    "winner2025": "Mark Jefferson Golding",
    "portrait": {
      "src": "assets/portraits/mark-golding.jpg",
      "alt": "Mark Golding, 2013",
      "credit": "British High Commission Kingston, 2013 (crop)",
      "source": "https://www.gov.uk/government/news/the-british-high-commission-funds-seminar-on-new-legislation-to-prosecute-lottery-scamming-2",
      "license": "Open Government Licence v3.0",
      "licenseUrl": "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/03/System-1-1200x825.jpg?v=1773944997",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/opposition-leader-encourages-integration-of-tax-systems-to-improve-compliance/"
    }
  },
  "St. Andrew South Eastern": {
    "name": "Julian Robinson",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Andrew%20South%20Eastern",
    "profileType": "directory",
    "winner2025": "Julian Jay Robinson",
    "portrait": {
      "src": "assets/portraits/more/julian-robinson.jpg",
      "credit": "ITU / A. Khan, Emergency Communications, 14 Oct 2012 (crop)",
      "source": "https://www.flickr.com/photos/itupictures/8086122738/",
      "alt": "Julian Robinson on the ITU Telecom World panel in Dubai, October 2012",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/03/DDP7189-1200x825.jpg?v=1773412176",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/opposition-spokesperson-on-finance-makes-2026-27-budget-debate-presentation/"
    }
  },
  "St. Andrew Eastern": {
    "name": "Fayval Williams",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/fayval-williams/",
    "profileType": "profile",
    "winner2025": "Fayval Shirley Williams",
    "portrait": {
      "src": "assets/portraits/fayval-williams.jpg",
      "alt": "Fayval Williams, 2015",
      "credit": "Nicolefosjm, 2015 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Williams-fayval-2017-jm.png",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2017/02/Fayval-Williams-Official-Web.jpeg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/fayval-williams/"
    }
  },
  "St. Andrew North Eastern": {
    "name": "Delroy Chuck",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/delroy-chuck-2/",
    "profileType": "profile",
    "winner2025": "Delroy Hawmin Chuck",
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2017/02/Delroy-Chuck.png",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/delroy-chuck-2/"
    }
  },
  "St. Andrew North Central": {
    "name": "Delano Seiveright",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/delano-seiveright/",
    "profileType": "profile",
    "winner2025": "Delano Orlando Seiveright",
    "portrait": {
      "src": "assets/portraits/delano-seiveright.jpg",
      "alt": "Delano Seiveright, 2025",
      "credit": "Isbabydady, 2025 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:The_Honourable_Delano_Seiveright.jpg",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2025/03/HSM-Delano-Seiverights-Official-Photo.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/delano-seiveright/"
    }
  },
  "St. Andrew North Western": {
    "name": "Duane Smith",
    "party": "JLP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Andrew%20North%20Western",
    "profileType": "directory",
    "winner2025": "Duane C. E. Smith",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/06/LAND-TITLING-4-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/residents-of-ackee-walk-and-jackson-town-in-st-andrew-receive-land-titles/"
    }
  },
  "St. Andrew East Rural": {
    "name": "Juliet Holness",
    "party": "JLP",
    "profile": "https://japarliament.gov.jm/index.php?catid=12&id=1115%3Aspeaker-of-the-house-of-representatives&itemid=60&option=com_content&view=article",
    "profileType": "profile",
    "winner2025": "Juliet Ann-Marie Holness",
    "portrait": {
      "src": "assets/portraits/juliet-holness.jpg",
      "alt": "Juliet Holness, 2025",
      "credit": "Ministry of Health, Labour and Welfare, Japan, 2025 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Juliet_Holness_in_2025.jpg",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/09/CPA-CONFERENCE-1-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/house-speaker-urges-digital-transformation-of-parliaments/"
    }
  },
  "St. Thomas Western": {
    "name": "James Robertson",
    "party": "JLP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Thomas%20Western",
    "profileType": "directory",
    "winner2025": "James Rudolph Robertson",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/03/RAY_9785-1200x825.jpg?v=1774822775",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/newly-renovated-yallahs-market-reopen/"
    }
  },
  "St. Thomas Eastern": {
    "name": "Yvonne Shaw",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Thomas%20Eastern",
    "profileType": "directory",
    "winner2025": "Yvonne Rose Marie Shaw",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Copy-of-Candidate-Cards_Region-2_Yvonne-Rosemarie-Shaw.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "Portland Eastern": {
    "name": "Isat Buchanan",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Portland%20Eastern",
    "profileType": "directory",
    "winner2025": "Isat Buchanan",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Candidate-Cards_Region-2_Isat-Buchanan.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "Portland Western": {
    "name": "Daryl Vaz",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/daryl-vaz-2/",
    "profileType": "profile",
    "winner2025": "Daryl Wesley Vaz",
    "portrait": {
      "src": "assets/portraits/new/daryl-vaz-2023.jpg",
      "alt": "Daryl Vaz at the International Maritime Organization in London, November 2023",
      "credit": "imo.un / International Maritime Organization, 30 November 2023 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Daryl_Vaz,_Minister_of_Science,_Energy,_Telecommunications_and_Transport_of_Jamaica_visits_International_Maritime_Organization_at_IMO_Headquarters,_London,_England_on_30_November_2023.jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2020/06/Daryl-Vaz.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/daryl-vaz-2/"
    }
  },
  "St. Mary South Eastern": {
    "name": "Christopher Brown",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Mary%20South%20Eastern",
    "profileType": "directory",
    "winner2025": "Christopher R. Brown",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/02/DSC_8780-500x333.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/131m-investment-transforms-belfield-community-health-centre-in-st-mary/"
    }
  },
  "St. Mary Central": {
    "name": "Omar Newell",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Mary%20Central",
    "profileType": "directory",
    "winner2025": "Omar Anthony Newell",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/10/IMG_7780-1200x825.jpg?v=1793462412",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/usf-restores-wi-fi-hotspots-in-st-mary"
    }
  },
  "St. Mary Western": {
    "name": "Robert Montague",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/robert-montague/",
    "profileType": "profile",
    "winner2025": "Robert St A Montague",
    "portrait": {
      "src": "assets/portraits/robert-montague.jpg",
      "alt": "Robert Montague, 2019",
      "credit": "International Maritime Organization, 2019 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Jamaica_visit_(49137649296).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/12/DSC14752-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/mile-gully-george-town-solar-water-system-in-st-mary-to-be-activated-shortly"
    }
  },
  "St. Ann South Eastern": {
    "name": "Kenneth Russell",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Ann%20South%20Eastern",
    "profileType": "directory",
    "winner2025": "Kenneth A. Russell",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Canidate-Cards-_Region-1_Kenneth-Russell-.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "St. Ann North Eastern": {
    "name": "Matthew Samuda",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/matthew-samuda/",
    "profileType": "profile",
    "winner2025": "Matthew Peter Samuda",
    "portrait": {
      "src": "assets/portraits/matthew-samuda.jpg",
      "alt": "Matthew Samuda, 2020",
      "credit": "IAEA Imagebank, 2020 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Matthew_Samuda_(01911302)_(49621367696).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2020/07/Matthew-Samuda-11x14-b-819x1024-1.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/matthew-samuda/"
    }
  },
  "St. Ann North Western": {
    "name": "Krystal Lee",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/krystal-lee/",
    "profileType": "profile",
    "winner2025": "Krystal Kerry-Ann Lee",
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2026/08/TheHon.KrystalLeeMP.jpeg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/krystal-lee/"
    }
  },
  "St. Ann South Western": {
    "name": "Zavia Mayne",
    "party": "JLP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Ann%20South%20Western",
    "profileType": "directory",
    "winner2025": "Zavia Taze Mayne",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/01/PPC-1-1200x825.jpg?v=1769830667",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/state-minister-urges-full-use-of-gojep-system-for-transparent-procurement/"
    }
  },
  "Trelawny Northern": {
    "name": "Tova Hamilton",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/tova-hamilton/",
    "profileType": "profile",
    "winner2025": "Tova Tené Hamilton",
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2025/11/Hon.-Tova-Hamiltons-Official-Photo--rotated.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/tova-hamilton/"
    }
  },
  "Trelawny Southern": {
    "name": "Marisa Dalrymple-Philibert",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/marisa-dalrymple-philibert/",
    "profileType": "profile",
    "winner2025": "Marisa Dalrymple-Philibert",
    "portrait": {
      "src": "assets/portraits/new/marisa-dalrymple-philibert-2020.jpg",
      "alt": "Marisa Dalrymple-Philibert in 2020",
      "credit": "KW 162004 / Wikimedia Commons, 2020 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Marisa_Dalrymple-Philibert.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2025/11/Marisa-Dalrymple-Philibert.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/marisa-dalrymple-philibert/"
    }
  },
  "St. James East Central": {
    "name": "Edmund Bartlett",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/edmund-bartlett-2/",
    "profileType": "profile",
    "winner2025": "Edmund Curtis Bartlett",
    "portrait": {
      "src": "assets/portraits/edmund-bartlett.jpg",
      "alt": "Edmund Bartlett, 2018",
      "credit": "World Travel & Tourism Council, 2018 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Readiness,_resilience,_recovery_(27688251578)_(cropped).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2017/02/Edmund-Bartlett.png",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/edmund-bartlett-2/"
    }
  },
  "St. James North Western": {
    "name": "Horace Chang",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/horace-chang/",
    "profileType": "profile",
    "winner2025": "Horace Anthony Chang",
    "portrait": {
      "src": "assets/portraits/new/horace-chang-2026.jpg",
      "alt": "Horace Chang in Kingston, June 2026",
      "credit": "Molly Guy / U.S. Navy, 3 June 2026 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Deputy_Prime_Minister_of_Jamaica_Tours_USS_Nimitz_(9730531).jpg",
      "license": "Public domain",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Template:PD-USGov-Military-Navy"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2017/02/Horace-Chang.png",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/horace-chang/"
    }
  },
  "St. James Central": {
    "name": "Heroy Clarke",
    "party": "JLP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20James%20Central",
    "profileType": "directory",
    "winner2025": "Heroy Anthony Clarke",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/10/clarke-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/over-66m-invested-in-education-support-in-st-james-central/"
    }
  },
  "St. James West Central": {
    "name": "Marlene Malahoo Forte",
    "party": "JLP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20James%20West%20Central",
    "profileType": "directory",
    "winner2025": "Marlene P. Malahoo Forte",
    "portrait": {
      "src": "assets/portraits/marlene-malahoo-forte.jpg",
      "alt": "Marlene Malahoo Forte, 2010",
      "credit": "Department of Foreign Affairs and Trade, Australia, 2010 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Marlene_Malahoo_Forte.jpg",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/06/AWP_8915-1200x825.jpg?v=1782587932",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/justice-forte-remembered-at-official-funeral-service/"
    }
  },
  "St. James Southern": {
    "name": "Nekeisha Burchell",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20James%20Southern",
    "profileType": "directory",
    "winner2025": "Nekeisha S. Burchell",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/02/1000006130-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/photos-dennis-brown-floral-tribute/"
    }
  },
  "Hanover Eastern": {
    "name": "Andrea Purkiss",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Hanover%20Eastern",
    "profileType": "directory",
    "winner2025": "Andrea Purkiss",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/02/Campbell-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/334m-being-disbursed-to-hanover-households-under-roofs-hurricane-recovery-programme/"
    }
  },
  "Hanover Western": {
    "name": "Heatha Miller-Bennett",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Hanover%20Western",
    "profileType": "directory",
    "winner2025": "Heatha Miller-Bennett",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Candidate-Cards_Region-6Heatha-Miller-Bennett.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "Westmoreland Western": {
    "name": "Ian Hayles",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Westmoreland%20Western",
    "profileType": "directory",
    "winner2025": "Ian Dave Hayles",
    "photoRef": {
      "image": "https://www.jamaicaobserver.com/jamaicaobserver/news/wp-content/uploads/sites/4/2026/06/87f00dc1dd42af4021b813792557a488-1024x688.jpg?center_h=0.5246&center_v=0.4796",
      "provider": "Observer photo · 2026",
      "page": "https://www.jamaicaobserver.com/2026/06/25/people-still-suffering-eight-months-hurricane-melisa-says-hayles/"
    }
  },
  "Westmoreland Central": {
    "name": "Dwayne Vaz",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Westmoreland%20Central",
    "profileType": "directory",
    "winner2025": "Dwayne Francois Vaz",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Candidate-Cards_Region-6Dwayne-Vaz.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "Westmoreland Eastern": {
    "name": "Dayton Campbell",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Westmoreland%20Eastern",
    "profileType": "directory",
    "winner2025": "Dayton Campbell",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/08/andrew-prime-m-5555-1200x825.jpg?v=1785708737",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/pm-tours-sections-of-westmoreland/"
    }
  },
  "St. Elizabeth North Western": {
    "name": "Andrew Morris",
    "party": "JLP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Elizabeth%20North%20Western",
    "profileType": "directory",
    "winner2025": "Andrew Antonio Morris",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/09/DDP5904-1200x825.jpg?v=1790814089",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/all-medical-fees-for-injured-student-waived/"
    }
  },
  "St. Elizabeth North Eastern": {
    "name": "Zuleika Jess",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Elizabeth%20North%20Eastern",
    "profileType": "directory",
    "winner2025": "Zuleika Amadie Jess",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/10/DSC_3693-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/improved-performance-at-roger-clarke-high-school/"
    }
  },
  "St. Elizabeth South Western": {
    "name": "Floyd Green",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/floyd-green-2/",
    "profileType": "profile",
    "winner2025": "Floyd Obrian Green",
    "portrait": {
      "src": "assets/portraits/floyd-green.jpg",
      "alt": "Floyd Green, 2020",
      "credit": "ThisAphrodite, 2020 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Floyd_Green.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/07/DSC_8325-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/narra-ceo-engages-residents-ahead-of-recovery-effort-in-st-elizabeth/"
    }
  },
  "St. Elizabeth South Eastern": {
    "name": "Franklin Witter",
    "party": "JLP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Elizabeth%20South%20Eastern",
    "profileType": "directory",
    "winner2025": "Franklin Robert Witter",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/07/DSC_8879-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/mayor-of-black-river-highlights-resilience-of-residents-of-st-elizabeth/"
    }
  },
  "Manchester Southern": {
    "name": "Peter Bunting",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Manchester%20Southern",
    "profileType": "directory",
    "winner2025": "Peter Bunting",
    "portrait": {
      "src": "assets/portraits/peter-bunting.jpg",
      "alt": "Peter Bunting, 2015",
      "credit": "DemarEv, 2015 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Peter-Bunting-lead-story.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/10/03b85c37-40d9-4e4b-81ed-f4c79bd5d4cc-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/repair-works-planned-for-winston-jones-high-school-in-manchester/"
    }
  },
  "Manchester Central": {
    "name": "Rhoda Moy Crawford",
    "party": "JLP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Manchester%20Central",
    "profileType": "directory",
    "winner2025": "Rhoda Moy Crawford",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/04/DSC_5836_1-1200x825.jpg?v=1775237466",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/photos-unesco-director-general-calls-on-education-minister/"
    }
  },
  "Manchester North Western": {
    "name": "Mikael Phillips",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Manchester%20North%20Western",
    "profileType": "directory",
    "winner2025": "Mikael Asher Phillips",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Copy-of-Candidate-Cards_Region-5Mikael-Phillips.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "Manchester North Eastern": {
    "name": "Audrey Marks",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/audrey-marks/",
    "profileType": "profile",
    "winner2025": "Audrey Patrice Marks",
    "portrait": {
      "src": "assets/portraits/audrey-marks.jpg",
      "alt": "Audrey Marks, 2020",
      "credit": "Freddie Everett / U.S. Department of State, 2020 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Audrey_Marks_(cropped).jpg",
      "license": "Public domain",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Template:PD-USGov-DOS"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/11/AUDREY-PHOTO-1-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/jamaica-must-leverage-post-melissa-reconstruction-ambassador-marks/"
    }
  },
  "Clarendon North Western": {
    "name": "Richard Azan",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Clarendon%20North%20Western",
    "profileType": "directory",
    "winner2025": "Richard Edward Azan",
    "portrait": {
      "src": "assets/portraits/more/richard-azan.jpg",
      "credit": "Office of the Prime Minister of Dominica, PM meets with Jamaican Delegation, 8 Sep 2015 (crop)",
      "source": "https://www.flickr.com/photos/130984787@N07/21247478795",
      "alt": "Richard Azan meeting the Dominican prime minister, September 2015",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/07/THOMPSON-TOWN-1-500x333.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/thompson-town-high-to-get-15m-smart-greenhouse-lab/"
    }
  },
  "Clarendon Northern": {
    "name": "Wavell Hinds",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Clarendon%20Northern",
    "profileType": "directory",
    "winner2025": "Wavell Wayne Hinds",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Candidate-Card_Region-4_Wavell-Hinds.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "Clarendon North Central": {
    "name": "Robert Nesta Morgan",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/robert-morgan/",
    "profileType": "profile",
    "winner2025": "Robert Nesta Morgan",
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2020/09/Robert-Morgan-1.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/robert-morgan/"
    }
  },
  "Clarendon Central": {
    "name": "Delroy Williams",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/delroy-williams/",
    "profileType": "profile",
    "winner2025": "Delroy Hugh Williams",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/11/Mega-2-1200x825.jpg?v=1795973971",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/photos-clarendon-inter-agency-network-parish-mega-fest"
    }
  },
  "Clarendon South Western": {
    "name": "Lothan Cousins",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=Clarendon%20South%20Western",
    "profileType": "directory",
    "winner2025": "Lothan O'Shain Derron Cousins",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Candidate-Card_Region-4_Lothan-Cousins.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "Clarendon South Eastern": {
    "name": "Pearnel Charles Jr.",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/pearnel-charles-jr-2/",
    "profileType": "profile",
    "winner2025": "Pearnel Patroe Charles Jr.",
    "portrait": {
      "src": "assets/portraits/pearnel-charles-jr.jpg",
      "alt": "Pearnel Charles Jr., 2018",
      "credit": "Hmos, 2018 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Pearnel_Patroe_Charles_Jr._portrait_(cropped).jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2017/02/Pearnel-Charles-Jr.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/pearnel-charles-jr-2/"
    }
  },
  "St. Catherine North Western": {
    "name": "Damion Crawford",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Catherine%20North%20Western",
    "profileType": "directory",
    "winner2025": "Damion Oronde Crawford",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/11/Confidence-3-1200x825.jpg?v=1793531983",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/nshp-building-public-trust-by-delivering-tangible-long-term-results/"
    }
  },
  "St. Catherine South Western": {
    "name": "Everald Warmington",
    "party": "JLP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Catherine%20South%20Western",
    "profileType": "directory",
    "winner2025": "Clifford Everald Warmington",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2023/02/DSC_6195.jpg?v=1677517387",
      "provider": "JIS photo · 2023",
      "page": "https://jis.gov.jm/photos-minister-warmington-tours-st-mary-communities/"
    }
  },
  "St. Catherine Southern": {
    "name": "Fitz Jackson",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Catherine%20Southern",
    "profileType": "directory",
    "winner2025": "Fitz A. Jackson",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/11/7086-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/photos-braeton-boulevard-renamed-in-honour-of-former-portmore-deputy-mayor"
    }
  },
  "St. Catherine Central": {
    "name": "Olivia Grange",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/olivia-grange-2/",
    "profileType": "profile",
    "winner2025": "Olivia Babsy Grange",
    "portrait": {
      "src": "assets/portraits/new/olivia-grange-2010.jpg",
      "alt": "Olivia Grange at the Queen’s Baton Relay, Jamaica, March 2010",
      "credit": "Ministry of Youth Affairs and Sports, Government of India, PIB 27912, 2010 (crop)",
      "source": "https://commons.wikimedia.org/wiki/File:Michael_Fennell,_holds_the_Queen%60s_Baton_2010_Delhi_aloft_in_the_stadium,_Jamaica_on_March_27,_2010._The_Minister_of_Sport,_Honourable_Olivia_Grange,_H.E._Mohinder_Grover,_Indian_High_Commissioner,_and_athletes_are_also_seen.jpg",
      "license": "GODL-India",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Template:GODL-India"
    },
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/08/MBD_3627-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/photos-lunch-with-the-parish-queens/"
    }
  },
  "St. Catherine South Eastern": {
    "name": "Alfred Dawes",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Catherine%20South%20Eastern",
    "profileType": "directory",
    "winner2025": "Alfred P Dawes",
    "photoRef": {
      "image": "https://pnp.org.jm/wp-content/uploads/2025/08/Copy-of-Candidate-Card_Region-4_Alfred-Dawes.jpg",
      "provider": "PNP campaign photo · 2025",
      "page": "https://pnp.org.jm/meet-our-candidates/"
    }
  },
  "St. Catherine North Central": {
    "name": "Natalie Neita-Garvey",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Catherine%20North%20Central",
    "profileType": "directory",
    "winner2025": "Natalie Neita-Garvey",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/01/Contenet-4-1-1200x825.jpg?v=1769833761",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/rio-cobre-water-treatment-plant-project-on-track/"
    }
  },
  "St. Catherine West Central": {
    "name": "Christopher Tufton",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/christopher-tufton-2/",
    "profileType": "profile",
    "winner2025": "Christopher Charles Tufton",
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2017/02/Christopher-Tufton.png",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/christopher-tufton-2/"
    }
  },
  "St. Catherine North Eastern": {
    "name": "Kerensia Morrison",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/kerensia-morrison/",
    "profileType": "profile",
    "winner2025": "Kerensia Alecia Morrison",
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2025/11/KerensiaOfficialPhoto-MCGES.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/kerensia-morrison/"
    }
  },
  "St. Catherine Eastern": {
    "name": "Denise Daley",
    "party": "PNP",
    "profile": "https://jis.gov.jm/government/members-of-parliament/#:~:text=St.%20Catherine%20Eastern",
    "profileType": "directory",
    "winner2025": "Joyce Denise Daley",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2025/07/Jose-Marti-4-500x359.jpg",
      "provider": "JIS photo · 2025",
      "page": "https://jis.gov.jm/photos-jose-marti-technical-high-school-leaving-ceremony/"
    }
  },
  "St. Catherine South Central": {
    "name": "Andrew Wheatley",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/andrew-wheatley-2/",
    "profileType": "profile",
    "winner2025": "Andrew O'Brien Wheatley",
    "photoRef": {
      "image": "https://opm.gov.jm/wp-content/uploads/2025/10/Hon.-Andrew-Wheatley-Web.jpg",
      "provider": "OPM portrait",
      "page": "https://opm.gov.jm/minister-prime/andrew-wheatley-2/"
    }
  },
  "St. Catherine East Central": {
    "name": "Alando Terrelonge",
    "party": "JLP",
    "profile": "https://opm.gov.jm/minister-prime/alando-terrelonge-3/",
    "profileType": "profile",
    "winner2025": "Alando N. Terrelonge",
    "photoRef": {
      "image": "https://jis.gov.jm/media/2026/11/AWP_7901-1200x825.jpg",
      "provider": "JIS photo · 2026",
      "page": "https://jis.gov.jm/mp-calls-for-upscaling-of-youth-and-workforce-in-ai-literacy/"
    }
  }
};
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
