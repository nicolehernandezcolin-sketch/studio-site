// The five doors. Edit words, links and order here. `room` is the wall colour, `door` the door colour.
// Pictures are img/<id>-d.webp (computer, 1600x1000) and img/<id>-m.webp (phone, 800x1600).
const PROJECTS = [
  { id: 'pixie', name: 'Pixie Clay Charms', kind: 'Shop concept', room: '#ff5436', door: '#ffd3e0', glow: '#fff0a8',
    text: 'A shop set inside a 3D clay forest. Visitors wake the flowers, pick up a charm and turn it around, then string their own bracelet.',
    url: 'https://nicolehernandezcolin-sketch.github.io/pixie-clay-charms/' },
  { id: 'flea', name: 'Black Biz Flea Market', kind: 'Event concept', room: '#ffb81f', door: '#1f58d8', glow: '#d9ecff',
    text: 'A market you can walk before you go. Steer a shopper past the stalls, step inside each one and collect stamps in a market passport.',
    url: 'https://nicolehernandezcolin-sketch.github.io/blackbizflea-site/' },
  { id: 'samsara', name: 'Samsara Studio', kind: 'Agency concept', room: '#f283b4', door: '#4a0f3a', glow: '#d9b8ff',
    text: 'A creative agency portfolio with no pages to scroll. Every project is a glowing flower on a slowly turning wheel.',
    url: 'https://nicolehernandezcolin-sketch.github.io/samsara-studio/' },
  { id: 'music', name: 'Nicole Hernandez', kind: 'Live artist site', room: '#2b59ea', door: '#ffcb3d', glow: '#a9c8ff',
    text: 'My own music site. Videos play on a vintage TV with a dial that changes channels, and the contact form is a letter you write.',
    url: 'https://nicolehernandez.co' },
  { id: 'nexus', name: 'Nexus', kind: 'Live events site', room: '#12a868', door: '#e6ffd0', glow: '#9dffbf',
    text: 'Home of a San Diego music, dance and film organization. You explore it planet by planet, and it sells tickets and checks guests in at the door.',
    url: 'https://nexusglobal.info' }
];

const BUILDS = [
  { id: 'samsara', name: 'Immersive brand sites', text: 'A world built around what you do, so people stay and look around.' },
  { id: 'pixie', name: 'Shops worth playing in', text: 'Products people can pick up, turn over and drop in a basket.' },
  { id: 'nexus', name: 'Events and ticketing', text: 'Sell the ticket, set the mood and scan guests in on the night.' },
  { id: 'music', name: 'Artist and launch pages', text: 'One strong idea for a release, an opening or a big announcement.' }
];

// The door visitors design for themselves.
const COLOURS = [
  { name: 'Lilac', room: '#c9a2f2', door: '#ff5436' }, { name: 'Vermilion', room: '#ff5436', door: '#ffd3e0' },
  { name: 'Marigold', room: '#ffb81f', door: '#d42a68' }, { name: 'Cobalt', room: '#2b59ea', door: '#ffcb3d' },
  { name: 'Leaf', room: '#12a868', door: '#ffd3e0' }, { name: 'Chalk', room: '#f3ece6', door: '#2b0713' }
];
const SHAPES = ['Arch', 'Round', 'Square'];

// Where the form goes. The mailer in supabase/functions/studio-inquiry emails INBOX.
// If it can't be reached, visitors get the same message ready to send from their own email.
const INBOX = 'inquiries@nicolehernandez.co';
const ENDPOINT = 'https://valeivzqquetjjhspgjk.supabase.co/functions/v1/studio-inquiry';
