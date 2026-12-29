// The five portfolio books. Edit words, links and order here. `font` and `panel` (cover, lettering, accent) come from each site's own look.
// Pictures are img/<id>-d.webp (computer, 1600x1000) and img/<id>-m.webp (phone, 800x1600).
// The real site opens on the book's pages; the picture stands in until it has loaded (`wait` = extra ms to hide a site's own loading screen).
// `peek` = how far down the phone page the open book starts, so the best part shows.
// `glass` is the stained glass above it and the emblem on its cover: a picture (sun, rose, moon, star, planet) and five colors.
// Every picture of the library is drawn in library.js, the books in books.js, the pages in site.js.
const PROJECTS = [
  { id: 'pixie', name: 'Pixie Clay Charms', kind: "A world I've built", glass: ['rose', '#0f4a35', '#3fa05c', '#ffd873', '#f08a86', '#e4574c'], font: '900 1em "Elsie Swash Caps"', panel: ['#0b322c', '#fff5da', '#ffcf6b'],
    text: 'A shop set inside a 3D clay forest. Wake the flowers, pick up a charm and turn it around, then string your own bracelet.',
    url: 'https://nicolehernandezcolin-sketch.github.io/pixie-clay-charms/' },
  { id: 'flea', name: 'Black Biz Flea Market', kind: "A world I've built", glass: ['sun', '#5a2aa8', '#2f8fe8', '#ffd83d', '#ff6fb0', '#19a463'], font: '400 1em "Bagel Fat One"', panel: ['#ffe45c', '#1d1a2b', '#ff8fc4'],
    text: 'A San Diego market that keeps going between market days. Meet the vendors, get tickets, then walk the booths, spin the wheel and play DJ.',
    url: 'https://nicolehernandezcolin-sketch.github.io/blackbizflea-site/' },
  { id: 'samsara', name: 'Samsara Studio', kind: "A world I've built", glass: ['rose', '#5a0f1e', '#d0283f', '#ffb27a', '#ff7a4d', '#f6d0c0'], font: 'italic 500 1em "Bodoni Moda"', wait: 2600, panel: ['#1a0608', '#fbeeea', '#ff8f86'],
    text: 'A studio that makes art for sets, museums and the body. Every page is a flower made of lips, and each one opens into a room of its own.',
    url: 'https://nicolehernandezcolin-sketch.github.io/samsara-studio/' },
  { id: 'music', name: 'Nicole Hernandez', kind: 'Live artist site', glass: ['moon', '#0f2560', '#2f5fd0', '#a9c4ff', '#5f8ff0', '#ffe9b0'], font: '400 1em "Pinyon Script"', panel: ['#fbf3e0', '#143c9c', '#c9dcff'],
    text: 'An artist site that feels like a late night by the sea. Videos play on a vintage TV with a dial that changes channels, and the contact form is a letter.',
    url: 'https://nicolehernandez.co/', peek: .12 },
  { id: 'nexus', name: 'Nexus', kind: 'Live events site', glass: ['planet', '#06251a', '#17a552', '#7dffa6', '#8a4be0', '#ffd46a'], font: '900 1em "Unbounded"', panel: ['#06110b', '#d8ffe2', '#3dff7c'],
    text: 'Home of a San Diego music, dance and film organization. Explore it planet by planet. It also sells tickets and checks guests in at the door.',
    url: 'https://nexusglobal.info' }
];

// Each kind of site is a page in the "What I build" book. `id` is its address (#shops), `see` the project that shows it.
const BUILDS = [
  { id: 'brand-worlds', name: 'Immersive brand sites', see: 'samsara', need: 'A new immersive website', text: 'A world built around what you do, so people stay and look around.',
    more: 'Visitors land somewhere that could only be yours. They find your work, your story and how to hire you by exploring it.' },
  { id: 'shops', name: 'Shops worth playing in', see: 'pixie', need: 'An online shop', text: 'Products people can pick up, turn over and drop in a basket.',
    more: 'Your products sit inside a scene. Customers can pick one up, look at it from every side, or make their own version before they buy.' },
  { id: 'events', name: 'Events and ticketing', see: 'nexus', need: 'An event or ticketing site', text: 'Sell the ticket, set the mood and scan guests in on the night.',
    more: 'The page feels like the event before the doors open. Guests buy right there, and you check them in at the entrance.' },
  { id: 'markets', name: 'Markets and communities', see: 'flea', need: 'An event or ticketing site', text: 'A place people come back to between the big days.',
    more: 'Visitors meet the vendors, get their tickets and find something to play with. The site keeps your community together until the next time you open.' },
  { id: 'launches', name: 'Artist and launch pages', see: 'music', need: 'A launch page', text: 'One strong idea for a release, an opening or a big announcement.',
    more: 'A single idea, carried all the way through: a vintage TV that changes channels, a contact form that is really a letter.' }
];
const STEPS = [
  { name: 'You write the first page', text: "It covers the basics: who you are, what you do, and what you'd like to build. A few honest lines is plenty, and you get a Muse Card back to keep." },
  { name: 'We have a discovery call', text: 'This is the deeper conversation, where I get to know your brand before I design anything.' },
  { name: 'I put your brand on paper', text: 'I study everything you shared and turn it into one clear picture of your brand: the mission, the objectives, the colors, the imagery and the design choices. You tell me what feels right and what feels off.' },
  { name: 'You walk through a first scene', text: 'I build one real, moving piece of your site early, so you react to something you can touch instead of a flat mock-up.' },
  { name: 'We open the doors', text: 'I finish the rest, check it on phones and computers, connect your orders, tickets or inquiries, and put it live.' }
];
// What the discovery call covers, and the choices for the stained glass window a visitor can make on that page.
const TALK = [
  ['Your brand', 'Your story, your personality, and what people should remember about you.'],
  ['Your mission', 'Why you do this, and who you do it for.'],
  ['Your objectives', 'What the website needs to do for the business.'],
  ['Your inspiration', 'The colors, imagery, elements and design choices you keep coming back to.']
];
// The window above The First Page changes with what someone is dreaming up. The emails use the same six (img/mail).
const DREAMS = {
  'A new immersive website': ['sun', '#0f4a3c', '#f0752c', '#ffd45e', '#3f9c5a', '#fff0b8'], 'A redesign of my current site': ['rose', '#4a1238', '#d9356e', '#ffb3c0', '#8a3fb0', '#ffe3a0'],
  'An online shop': ['rose', '#0f4a3c', '#e8792f', '#ffc9a0', '#2f9e7a', '#ffd873'], 'An event or ticketing site': ['star', '#24124f', '#7a3fd8', '#e6b8ff', '#e0528f', '#ffc95c'],
  'A launch page': ['planet', '#10295c', '#d9466f', '#ffd45e', '#2b7fd0', '#fff0b8'], 'Not sure yet': ['moon', '#10295c', '#2b7fd0', '#a4e3ee', '#22a39c', '#ffd9a8']
};
const LOOKS = {
  imagery: [['sun', 'Sunburst'], ['rose', 'Flower'], ['moon', 'Moon and sea'], ['star', 'Starlight']],
  colors: [['Citrus grove', '#0f4a3c', '#f0752c', '#ffd45e', '#3f9c5a', '#fff0b8'], ['Berry garden', '#4a1238', '#d9356e', '#ffb3c0', '#8a3fb0', '#ffe3a0'], ['Deep sea', '#10295c', '#2b7fd0', '#a4e3ee', '#22a39c', '#ffd9a8'], ['Velvet night', '#24124f', '#7a3fd8', '#e6b8ff', '#e0528f', '#ffc95c']]
};

// The doors in the entrance hall, each with stained glass of its own.
const HALL = [
  { id: 'work', name: 'Work', leaf: '#a8263c', glow: '#ff9a6b', glass: ['sun', '#7a1730', '#e2483a', '#ffc04a', '#ff8a3c', '#ffe08a'] },
  { id: 'services', name: 'What I build', leaf: '#1d6b4f', glow: '#ffd36b', glass: ['rose', '#0f4a3c', '#d93a6a', '#ffb0a0', '#f47a8c', '#ffd873'] },
  { id: 'process', name: 'How it goes', leaf: '#1c5a8a', glow: '#8fdcff', glass: ['moon', '#12305e', '#2f7fc8', '#a6e0ee', '#35b0a8', '#ffe2a0'] },
  { id: 'start', name: 'Start a project', leaf: '#5b3399', glow: '#d3a8ff', glass: ['star', '#2f1a6b', '#6a3fd0', '#c79bff', '#e06ac0', '#ffd46a'] }
];
// The ordinary books shelved near each portfolio book, in that site's colors.
const SHELVES = {
  pixie: ['#2f7d4f', '#8fbf5a', '#f4c95d', '#f3a6a0', '#e4574c'], flea: ['#ff6fb0', '#ffd83d', '#3f9bff', '#7a35c9', '#19a463'],
  samsara: ['#7a1428', '#c2213a', '#f0803c', '#7d2b4a', '#f2b7a8'], music: ['#1b3fa0', '#4f7be0', '#f6ecd6', '#16327e', '#a9c4ff'], nexus: ['#14523a', '#2ce06b', '#1c7a4c', '#8a4be0', '#0f3a2a']
};

// Where the form goes. The mailer in supabase/functions/studio-inquiry emails INBOX.
// If it can't be reached, visitors get the same message ready to send from their own email.
const INBOX = 'inquiries@nicolehernandez.co';
const ENDPOINT = 'https://urzzppzbcpusosxzmgsw.supabase.co/functions/v1/studio-inquiry';
