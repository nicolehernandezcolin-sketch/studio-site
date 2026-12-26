// The five doors. Edit words, links and order here. `font` and `panel` come from each site's own look.
// Pictures are img/<id>-d.webp (computer, 1600x1000) and img/<id>-m.webp (phone, 800x1600).
// The real site runs live behind each door; the pictures stand in until it has loaded (`wait` = extra ms to hide a site's own loading screen).
// The landscape around each door lives in worlds.js under the same id.
const PROJECTS = [
  { id: 'pixie', name: 'Pixie Clay Charms', kind: 'Shop concept', shape: 'Arch', font: '900 1em "Elsie Swash Caps"', panel: ['#0b322c', '#fff5da', '#ffcf6b'],
    text: 'A shop set inside a 3D clay forest. Wake the flowers, pick up a charm and turn it around, then string your own bracelet.',
    url: 'https://nicolehernandezcolin-sketch.github.io/pixie-clay-charms/' },
  { id: 'flea', name: 'Black Biz Flea Market', kind: 'Event concept', shape: 'Square', sign: 'BLACK BIZ FLEA MARKET', font: '400 1em "Bagel Fat One"', panel: ['#ffe45c', '#1d1a2b', '#ff8fc4'],
    text: 'A San Diego market that keeps going between market days. Meet the vendors, get tickets, then walk the booths, spin the wheel and play DJ.',
    url: 'https://nicolehernandezcolin-sketch.github.io/blackbizflea-site/' },
  { id: 'samsara', name: 'Samsara Studio', kind: 'Agency concept', shape: 'Round', font: 'italic 500 1em "Bodoni Moda"', wait: 2600, panel: ['#1a0608', '#fbeeea', '#ff8f86'],
    text: 'A studio that makes art for sets, museums and the body. Every page is a flower made of lips, and each one opens into a room of its own.',
    url: 'https://nicolehernandezcolin-sketch.github.io/samsara-studio/' },
  { id: 'music', name: 'Nicole Hernandez', kind: 'Live artist site', shape: 'Square', font: '400 1em "Pinyon Script"', panel: ['#fbf3e0', '#143c9c', '#c9dcff'],
    text: 'An artist site that feels like a late night by the sea. Videos play on a vintage TV with a dial that changes channels, and the contact form is a letter.',
    url: 'https://nicolehernandez.co/videos.html' },
  { id: 'nexus', name: 'Nexus', kind: 'Live events site', shape: 'Arch', font: '900 1em "Unbounded"', panel: ['#06110b', '#d8ffe2', '#3dff7c'],
    text: 'Home of a San Diego music, dance and film organization. Explore it planet by planet. It also sells tickets and checks guests in at the door.',
    url: 'https://nexusglobal.info' }
];

const BUILDS = [
  { id: 'samsara', name: 'Immersive brand sites', text: 'A world built around what you do, so people stay and look around.' },
  { id: 'pixie', name: 'Shops worth playing in', text: 'Products people can pick up, turn over and drop in a basket.' },
  { id: 'nexus', name: 'Events and ticketing', text: 'Sell the ticket, set the mood and scan guests in on the night.' },
  { id: 'music', name: 'Artist and launch pages', text: 'One strong idea for a release, an opening or a big announcement.' }
];

// The door visitors design for themselves: sky from top to horizon, ground, door, lettering.
const COLOURS = [
  { name: 'Dusk', sky: ['#4b2d82', '#c86fb0', '#ffc9a3'], ground: '#a765b8', door: '#ff6a4d', ink: '#fff6e6' },
  { name: 'Morning', sky: ['#7cc4ef', '#ffd9d0', '#fff1c4'], ground: '#f2b7a0', door: '#0f7f78', ink: '#2a1430' },
  { name: 'Golden hour', sky: ['#e8572f', '#ff9d3f', '#ffe08a'], ground: '#ef8a34', door: '#8a1747', ink: '#3b0d1e' },
  { name: 'Deep sea', sky: ['#04263f', '#0b6a86', '#6fe0cf'], ground: '#0c5f7d', door: '#ffcb3d', ink: '#eafff8' },
  { name: 'Orchard', sky: ['#2f7f6b', '#9fce7d', '#fff2b8'], ground: '#5fa653', door: '#ff8fae', ink: '#0f3328' },
  { name: 'Midnight', sky: ['#07061a', '#1c1b58', '#6a4bb8'], ground: '#1d1a4f', door: '#ffe3a6', ink: '#fff6e6' }
];
const SHAPES = ['Arch', 'Round', 'Square'];

// Where the form goes. The mailer in supabase/functions/studio-inquiry emails INBOX.
// If it can't be reached, visitors get the same message ready to send from their own email.
const INBOX = 'inquiries@nicolehernandez.co';
const ENDPOINT = 'https://valeivzqquetjjhspgjk.supabase.co/functions/v1/studio-inquiry';
