export const SITE_ORIGIN = "https://thedamanhomecentre.com.au";

export const business = {
  name: "The Daman Home Centre",
  phoneDisplay: "0433 300 390",
  phoneTel: "+61433300390",
  street: "9A Dilop Drive",
  locality: "Epping",
  region: "VIC",
  postcode: "3076",
  country: "AU",
  addressLine: "9A Dilop Drive, Epping VIC 3076",
  appointment:
    "Showroom visits and trade consultations by appointment. Call 0433 300 390.",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=9A+Dilop+Drive+Epping+VIC+3076+Australia",
  entity:
    "The Daman Home Centre is a bathware, tapware, kitchen and laundry hardware showroom in Epping VIC 3076.",
};

export const rooms = [
  "Master ensuite",
  "Main bathroom",
  "Powder room",
  "Kitchen",
  "Laundry",
  "Other",
];

export const roles = [
  "Homeowner",
  "Renovator",
  "Builder",
  "Plumber",
  "Designer",
];

export const nearbySuburbs = [
  "Wollert",
  "Donnybrook",
  "Craigieburn",
  "Kalkallo",
  "Mickleham",
  "Mernda",
  "Doreen",
  "South Morang",
  "Bundoora",
  "Thomastown",
];

export const nav = [
  { href: "/collections/", label: "Collections", match: "/collections/" },
  { href: "/finishes/", label: "Finishes", match: "/finishes/" },
  { href: "/showroom/", label: "Showroom", match: "/showroom/" },
  { href: "/catalogue/", label: "Catalogue", match: "/catalogue/" },
];

export const images = {
  "matte-black-basin-mixer": {
    file: "matte-black-basin-mixer.jpg",
    alt: "Matte black basin mixer with a tall body and flat lever handle",
    caption: "Basin mixer",
    cutout: true,
  },
  "black-stone-kitchen-sink": {
    file: "black-stone-kitchen-sink.jpg",
    alt: "Black stone kitchen sink with a single bowl and tap hole",
    caption: "Black stone kitchen sink",
    cutout: true,
  },
  "brushed-gold-basin-mixer": {
    file: "brushed-gold-basin-mixer.jpg",
    alt: "Basin mixer with a rectangular spout and flat lever handle",
    caption: "Basin mixer",
    cutout: true,
  },
  "brushed-gold-toilet-brush-holder": {
    file: "brushed-gold-toilet-brush-holder.jpg",
    alt: "Toilet brush holder with a gold-tone stem, shelf and frosted cup",
    caption: "Toilet brush holder",
    cutout: true,
  },
  "gunmetal-tumbler-holder-small": {
    file: "gunmetal-tumbler-holder-small.jpg",
    alt: "Tumbler holder with a frosted cup on a wall shelf",
    caption: "Tumbler holder",
    cutout: true,
  },
  "heated-towel-rail": {
    file: "heated-towel-rail.jpg",
    alt: "Heated towel rail with horizontal bars and a small control panel",
    caption: "Heated towel rail",
    cutout: true,
  },
  "fluted-basin": {
    file: "fluted-basin.jpg",
    alt: "White rectangular basin with fluted sides on a stone benchtop",
    caption: "Fluted basin",
    cutout: false,
  },
  "oval-led-mirror": {
    file: "oval-led-mirror.jpg",
    alt: "Oval LED mirror with touch controls, reflecting a bathroom wall",
    caption: "Oval LED mirror",
    cutout: false,
  },
  "matte-black-shower-rail": {
    file: "matte-black-shower-rail.jpg",
    alt: "Matte black shower rail with overhead rose, hand shower and hose",
    caption: "Shower rail",
    cutout: true,
  },
  "frameless-shower-screen-small": {
    file: "frameless-shower-screen-small.jpg",
    alt: "Frameless glass shower screen with metal hinges and a handle",
    caption: "Frameless shower screen",
    cutout: true,
  },
  "pull-out-kitchen-mixer": {
    file: "pull-out-kitchen-mixer.jpg",
    alt: "Pull-out kitchen mixer with a high curved spout and lever handle",
    caption: "Pull-out kitchen mixer",
    cutout: true,
  },
  "stainless-steel-sink": {
    file: "stainless-steel-sink.jpg",
    alt: "Stainless steel kitchen sink with a single bowl, viewed from above",
    caption: "Stainless steel sink",
    cutout: true,
  },
  "double-bowl-butler-sink": {
    file: "double-bowl-butler-sink.jpg",
    alt: "White double-bowl butler sink with an apron front",
    caption: "Double-bowl butler sink",
    cutout: true,
  },
  "laundry-tub": {
    file: "laundry-tub.jpg",
    alt: "Laundry tub with an integrated cabinet and tap",
    caption: "Laundry tub",
    cutout: false,
  },
  "rimless-toilet-suite": {
    file: "rimless-toilet-suite.jpg",
    alt: "White rimless toilet suite with a closed seat and cistern",
    caption: "Rimless toilet suite",
    cutout: true,
  },
  "freestanding-bath": {
    file: "freestanding-bath.jpg",
    alt: "White freestanding bath with softly curved sides",
    caption: "Freestanding bath",
    cutout: true,
  },
  "accessible-grab-bar": {
    file: "accessible-grab-bar.jpg",
    alt: "Stainless steel grab bar with angled ends and wall mounts",
    caption: "Grab bar",
    cutout: true,
  },
};

export const finishes = [
  {
    slug: "brushed-gold",
    name: "Brushed Gold",
    tone: "#C4A15A",
    summary:
      "A warm metallic finish used as a starting point when coordinating bathroom pieces.",
    related: [
      {
        text: "Bathroom accessories, including a toilet brush holder",
        href: "/collections/bathroom-accessories/",
      },
      { text: "Basin mixers", href: "/collections/tapware-and-mixers/" },
    ],
    images: ["brushed-gold-toilet-brush-holder"],
    preview: "brushed-gold-toilet-brush-holder",
    title: "Brushed Gold Finish | The Daman Home Centre",
    description:
      "Coordinate bathroom pieces in Brushed Gold at The Daman Home Centre in Epping. Availability varies by product. Call 0433 300 390 to confirm.",
  },
  {
    slug: "gunmetal",
    name: "Gunmetal",
    tone: "#4A4E52",
    summary:
      "A deep metallic finish for bathroom accessories and other pieces where it is offered.",
    related: [
      {
        text: "Bathroom accessories, including a tumbler holder",
        href: "/collections/bathroom-accessories/",
      },
    ],
    images: [],
    title: "Gunmetal Finish | The Daman Home Centre",
    description:
      "Explore Gunmetal as a coordinating finish at The Daman Home Centre in Epping. Availability varies by product. Call the showroom to confirm.",
  },
  {
    slug: "brushed-nickel",
    name: "Brushed Nickel",
    tone: "#A8A49C",
    summary:
      "A muted metallic finish. Confirm availability for each piece with the showroom.",
    related: [
      {
        text: "Bathroom accessories",
        href: "/collections/bathroom-accessories/",
      },
    ],
    images: [],
    title: "Brushed Nickel Finish | The Daman Home Centre",
    description:
      "Brushed Nickel is one of five coordinated finishes at The Daman Home Centre in Epping. Availability varies by product. Call to confirm.",
  },
  {
    slug: "matte-black",
    name: "Matte Black",
    tone: "#1C1C1C",
    summary:
      "A dark finish seen on selected mixers, shower fittings and bathroom accessories.",
    related: [
      {
        text: "Bathroom accessories",
        href: "/collections/bathroom-accessories/",
      },
      { text: "Basin mixer", href: "/collections/tapware-and-mixers/" },
      { text: "Shower rail", href: "/collections/showers-and-screens/" },
    ],
    images: ["matte-black-basin-mixer", "matte-black-shower-rail"],
    preview: "matte-black-basin-mixer",
    title: "Matte Black Finish | The Daman Home Centre",
    description:
      "Coordinate selected mixers, showers and accessories in Matte Black at The Daman Home Centre in Epping. Availability varies by product.",
  },
  {
    slug: "chrome",
    name: "Chrome",
    tone: "#C5C8CC",
    summary:
      "A bright metallic finish used across selected bathroom accessories and other pieces.",
    related: [
      {
        text: "Bathroom accessories",
        href: "/collections/bathroom-accessories/",
      },
    ],
    images: [],
    title: "Chrome Finish | The Daman Home Centre",
    description:
      "Chrome is one of five coordinated finishes at The Daman Home Centre in Epping. Availability varies by product. Call 0433 300 390 to confirm.",
  },
];

export const collections = [
  {
    slug: "bathroom-accessories",
    name: "Bathroom accessories",
    h1: "Bathroom accessories",
    short:
      "Baskets, shaving mirrors, shelves, holders and heated towel rails.",
    intro:
      "This range includes bathroom accessories such as baskets, shaving mirrors and shelves, together with heated towel rails. Chrome, Matte Black, Brushed Gold and Gunmetal accessory series are described in the catalogue.",
    note: "Finish availability varies by product. Call 0433 300 390 to confirm.",
    thumb: "heated-towel-rail",
    images: [
      { id: "heated-towel-rail", role: "lead" },
      { id: "brushed-gold-toilet-brush-holder", role: "support" },
      { id: "gunmetal-tumbler-holder-small", role: "small" },
    ],
    finishes: ["chrome", "matte-black", "brushed-gold", "gunmetal"],
    related: ["wastes-and-floor-grates", "mirrors", "tapware-and-mixers"],
    rooms: ["bathroom"],
    title: "Bathroom Accessories Epping | The Daman Home Centre",
    description:
      "Browse bathroom accessories, including heated towel rails, at The Daman Home Centre in Epping. Add pieces to a fixture schedule or call the showroom.",
  },
  {
    slug: "wastes-and-floor-grates",
    name: "Wastes and floor grates",
    h1: "Wastes and floor grates",
    short: "Wastes and floor grates for bathroom and laundry wet areas.",
    intro:
      "This range covers wastes and floor grates. Use the fixture schedule to note the rooms you are planning, then call the showroom to discuss the pieces that suit the project.",
    note: "Finish availability varies by product. Call 0433 300 390 to confirm.",
    thumb: null,
    images: [],
    contents: ["Wastes", "Floor grates"],
    finishes: [],
    related: [
      "bathroom-accessories",
      "showers-and-screens",
      "kitchen-sinks-and-laundry",
    ],
    rooms: ["bathroom", "laundry"],
    title: "Wastes and Floor Grates | The Daman Home Centre",
    description:
      "Wastes and floor grates from The Daman Home Centre in Epping. Note the rooms on a fixture schedule and call 0433 300 390 to discuss specifications.",
  },
  {
    slug: "basins",
    name: "Basins",
    h1: "Basins",
    short: "Ceramic basins, including a fluted basin.",
    intro:
      "This range includes ceramic basins, including a fluted basin. Check each basin individually before the benchtop is cut.",
    note: "Check each basin individually before the benchtop is cut.",
    thumb: "fluted-basin",
    images: [{ id: "fluted-basin", role: "modest" }],
    finishes: [],
    related: ["vanities", "tapware-and-mixers", "mirrors"],
    rooms: ["bathroom"],
    title: "Ceramic Basins Epping | The Daman Home Centre",
    description:
      "Ceramic basins, including a fluted basin, at The Daman Home Centre in Epping. Check each basin before the benchtop is cut, then call the showroom.",
  },
  {
    slug: "mirrors",
    name: "Mirrors",
    h1: "Mirrors",
    short: "LED mirrors, architectural mirrors and bevel-edge mirrors.",
    intro:
      "This range includes LED mirrors, architectural mirrors and bevel-edge mirrors.",
    note: "Finish availability varies by product. Call 0433 300 390 to confirm.",
    thumb: "oval-led-mirror",
    images: [{ id: "oval-led-mirror", role: "modest" }],
    finishes: [],
    related: ["vanities", "basins", "bathroom-accessories"],
    rooms: ["bathroom"],
    title: "Bathroom Mirrors Epping | The Daman Home Centre",
    description:
      "LED, architectural and bevel-edge mirrors at The Daman Home Centre in Epping. Add mirrors to a fixture schedule or call to arrange a showroom visit.",
  },
  {
    slug: "tapware-and-mixers",
    name: "Tapware and mixers",
    h1: "Tapware and mixers",
    short: "Basin mixers, kitchen mixers and tap sets, including pull-out kitchen mixers.",
    intro:
      "This range includes basin mixers, kitchen mixers and tap sets, including pull-out kitchen mixers.",
    note: "Finish availability varies by product. Call 0433 300 390 to confirm.",
    thumb: "matte-black-basin-mixer",
    images: [
      { id: "matte-black-basin-mixer", role: "lead" },
      { id: "brushed-gold-basin-mixer", role: "support" },
      { id: "pull-out-kitchen-mixer", role: "support" },
    ],
    finishes: ["brushed-gold", "matte-black"],
    related: ["basins", "showers-and-screens", "kitchen-sinks-and-laundry"],
    rooms: ["bathroom", "kitchen", "laundry"],
    title: "Tapware Epping VIC | The Daman Home Centre",
    description:
      "Basin mixers, kitchen mixers and tap sets at The Daman Home Centre in Epping. Plan tapware by room, then call the showroom to confirm finishes.",
  },
  {
    slug: "showers-and-screens",
    name: "Showers and screens",
    h1: "Showers and shower screens",
    short: "Showers and shower screens for bathroom wet areas.",
    intro:
      "This range includes showers and shower screens. Shower heads and arms may be purchased separately. Frameless shower screens with 10 mm toughened glass are described in the catalogue.",
    note: "Shower heads and arms may be purchased separately.",
    thumb: "matte-black-shower-rail",
    images: [
      { id: "matte-black-shower-rail", role: "lead" },
      { id: "frameless-shower-screen-small", role: "small" },
    ],
    finishes: ["matte-black"],
    related: ["tapware-and-mixers", "wastes-and-floor-grates", "accessible-care"],
    rooms: ["bathroom"],
    title: "Shower Screens Epping | The Daman Home Centre",
    description:
      "Showers and shower screens at The Daman Home Centre in Epping. Shower heads and arms may be purchased separately. Call 0433 300 390 to discuss.",
  },
  {
    slug: "kitchen-sinks-and-laundry",
    name: "Kitchen sinks and laundry",
    h1: "Kitchen sinks and laundry",
    short:
      "Kitchen sinks, including stainless steel, black stone and butler sinks, plus laundry tubs.",
    intro:
      "This range includes kitchen sinks, including handmade Grade 304 stainless steel sinks, black stone sinks, porcelain and double-bowl butler sinks, and laundry tubs.",
    note: "Finish availability varies by product. Call 0433 300 390 to confirm.",
    thumb: "black-stone-kitchen-sink",
    images: [
      { id: "black-stone-kitchen-sink", role: "lead" },
      { id: "stainless-steel-sink", role: "support" },
      { id: "double-bowl-butler-sink", role: "support" },
      { id: "laundry-tub", role: "support" },
    ],
    finishes: [],
    related: ["tapware-and-mixers", "wastes-and-floor-grates"],
    rooms: ["kitchen", "laundry"],
    title: "Kitchen Sinks and Laundry Tubs | The Daman Home Centre",
    description:
      "Kitchen sinks and laundry tubs at The Daman Home Centre in Epping, including stainless steel, black stone and butler sinks. Call to discuss the range.",
  },
  {
    slug: "vanities",
    name: "Vanities",
    h1: "Vanities",
    short: "Vanities, including a curved fluted vanity, shaving cabinets and tall boys.",
    intro:
      "This range includes vanities, including a curved fluted vanity, shaving cabinets and tall boys.",
    note: "Finish availability varies by product. Call 0433 300 390 to confirm.",
    thumb: null,
    images: [],
    contents: ["Vanities", "Shaving cabinets", "Tall boys"],
    finishes: [],
    related: ["basins", "mirrors", "tapware-and-mixers"],
    rooms: ["bathroom"],
    title: "Bathroom Vanities Epping | The Daman Home Centre",
    description:
      "Vanities, shaving cabinets and tall boys at The Daman Home Centre in Epping. Add vanities to a room-by-room fixture schedule or call the showroom.",
  },
  {
    slug: "toilets",
    name: "Toilets",
    h1: "Toilets",
    short: "Toilets, including a rimless toilet suite, in-wall cisterns and bidets.",
    intro:
      "This range includes toilets, including a rimless toilet suite, in-wall cisterns and bidets. Some suites are available for S-trap or P-trap installation. Confirm the configuration when specifying.",
    note: "Some suites are available for S-trap or P-trap installation. Confirm the configuration when specifying.",
    thumb: "rimless-toilet-suite",
    images: [{ id: "rimless-toilet-suite", role: "lead" }],
    finishes: [],
    related: ["wastes-and-floor-grates", "bathroom-accessories", "accessible-care"],
    rooms: ["bathroom"],
    title: "Toilets and Cisterns Epping | The Daman Home Centre",
    description:
      "Toilets, in-wall cisterns and bidets at The Daman Home Centre in Epping. Confirm S-trap or P-trap configuration when specifying, then call the showroom.",
  },
  {
    slug: "freestanding-baths",
    name: "Freestanding baths",
    h1: "Freestanding baths",
    short: "Freestanding baths and bath spouts.",
    intro: "This range includes freestanding baths and bath spouts.",
    note: "Finish availability varies by product. Call 0433 300 390 to confirm.",
    thumb: "freestanding-bath",
    images: [{ id: "freestanding-bath", role: "lead" }],
    finishes: [],
    related: ["tapware-and-mixers", "showers-and-screens", "wastes-and-floor-grates"],
    rooms: ["bathroom"],
    title: "Freestanding Baths Melbourne North | The Daman Home Centre",
    description:
      "Freestanding baths and bath spouts at The Daman Home Centre in Epping, serving homeowners and trade customers in northern Melbourne. Call to visit.",
  },
  {
    slug: "accessible-care",
    name: "Accessible care",
    h1: "Accessible care",
    short: "Accessible grab bars and shower seats.",
    intro: "This range includes accessible grab bars and shower seats.",
    note: "Ask the showroom about product specifications and warranty information.",
    thumb: "accessible-grab-bar",
    images: [{ id: "accessible-grab-bar", role: "lead" }],
    finishes: [],
    related: ["showers-and-screens", "toilets", "bathroom-accessories"],
    rooms: ["bathroom"],
    title: "Grab Bars and Shower Seats | The Daman Home Centre",
    description:
      "Accessible grab bars and shower seats at The Daman Home Centre in Epping. Call 0433 300 390 to discuss product specifications for the project.",
  },
];

export const answers = {
  supply: {
    q: "What does The Daman Home Centre supply in Epping?",
    a: "The Daman Home Centre is an Epping showroom supplying bathware, tapware, bathroom accessories, kitchen sinks, laundry tubs and related hardware. Homeowners, renovators and trade customers can explore its ranges and contact the showroom to discuss their selections.",
  },
  where: {
    q: "Where is the showroom?",
    a: "The Daman Home Centre is at 9A Dilop Drive, Epping VIC 3076. Showroom visits and trade consultations are by appointment. Call 0433 300 390 before your visit.",
  },
  finishes: {
    q: "Which finishes are available?",
    a: "The finishes are Brushed Gold, Gunmetal, Brushed Nickel, Matte Black and Chrome. They can be used to coordinate pieces across a space. Availability varies by product, so call the showroom to confirm the finish for each item.",
  },
  catalogue: {
    q: "How can I request the catalogue?",
    a: "The 118-page catalogue is available on request. Call The Daman Home Centre on 0433 300 390 to request it.",
  },
  schedule: {
    q: "How do I prepare a fixture schedule?",
    a: "Add ranges or finishes to your fixture schedule, choose a room and set quantities. You can then edit, print or copy the list to discuss with the showroom. The website does not send the schedule.",
  },
};

export const pages = {
  home: {
    path: "/",
    title: "Bathware & Tapware Epping VIC | The Daman Home Centre",
    description:
      "Explore bathware, tapware, kitchen and laundry hardware at The Daman Home Centre in Epping, VIC. Plan your fixtures or call to arrange a showroom visit.",
  },
  collections: {
    path: "/collections/",
    title: "Bathware Collections | The Daman Home Centre",
    description:
      "Explore bathroom, kitchen and laundry ranges at The Daman Home Centre in Epping. Browse each collection or start a room-by-room fixture schedule.",
  },
  finishes: {
    path: "/finishes/",
    title: "Coordinated Finishes | The Daman Home Centre",
    description:
      "Compare Brushed Gold, Gunmetal, Brushed Nickel, Matte Black and Chrome at The Daman Home Centre in Epping. Availability varies by product.",
  },
  catalogue: {
    path: "/catalogue/",
    title: "Product Catalogue on Request | The Daman Home Centre",
    description:
      "The 118-page catalogue for The Daman Home Centre is available on request. Call 0433 300 390. The catalogue is not offered as a download on this website.",
  },
  showroom: {
    path: "/showroom/",
    title: "Epping Bathware Showroom | The Daman Home Centre",
    description:
      "Visit The Daman Home Centre at 9A Dilop Drive, Epping VIC 3076. Showroom visits and trade consultations are by appointment. Call 0433 300 390.",
  },
  contact: {
    path: "/contact/",
    title: "Fixture Schedule | The Daman Home Centre",
    description:
      "Prepare a room-by-room fixture schedule for The Daman Home Centre. Print or copy the list, then call 0433 300 390. Nothing is sent from this website.",
  },
  privacy: {
    path: "/privacy/",
    title: "Privacy Note | The Daman Home Centre",
    description:
      "This preview stores the fixture schedule only in the visitor’s browser. Optional personal details stay on the current page and are not sent to a server.",
  },
  terms: {
    path: "/terms/",
    title: "Website Terms | The Daman Home Centre",
    description:
      "These staging terms describe The Daman Home Centre preview as general information. The fixture schedule is a planning list, not an order.",
  },
  notFound: {
    path: "/404.html",
    title: "Page Not Found | The Daman Home Centre",
    description:
      "This page is not on The Daman Home Centre website. Continue to collections, finishes or the Epping showroom.",
  },
};

export function collectionBySlug(slug) {
  return collections.find((item) => item.slug === slug);
}

export function finishBySlug(slug) {
  return finishes.find((item) => item.slug === slug);
}

export const publicRoutes = [
  "/",
  "/collections/",
  ...collections.map((item) => `/collections/${item.slug}/`),
  "/finishes/",
  ...finishes.map((item) => `/finishes/${item.slug}/`),
  "/catalogue/",
  "/showroom/",
  "/contact/",
  "/privacy/",
  "/terms/",
];
