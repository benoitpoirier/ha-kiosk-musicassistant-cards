// Entry point. Home Assistant loads this resource as a JavaScript module.
// Sub-modules are imported with the same ?v= query so a new version never reuses cached files.
const VERSION = '1.13.0';
const Q = new URL(import.meta.url).search || `?v=${VERSION}`;
const DOCS = 'https://github.com/benoitpoirier/ha-kiosk-musicassistant-cards';

const elements = new Map();
function registerElements() {
  const registry = window.customElements;
  for (const [tag, element] of elements) {
    if (registry.get(tag)) continue;
    try {
      registry.define(tag, element);
    } catch (error) {
      console.error(`Kiosk Music Assistant Cards: could not register ${tag}`, error);
    }
  }
}

// Some Home Assistant versions replace the global custom element registry
// during startup. Register again once the frontend is ready if a definition
// was lost during that replacement (home-assistant/frontend#53890).
window.customElements.whenDefined('home-assistant').then(registerElements);
setTimeout(registerElements, 5000);

// Start all module loads together and register each card as soon as its own
// code arrives. A failed or slow browser-card import must not block Now Playing.
async function loadElements(file, tags) {
  try {
    const module = await import(`./modules/${file}${Q}`);
    for (const [tag, name] of Object.entries(tags)) elements.set(tag, module[name]);
    registerElements();
  } catch (error) {
    console.error(`Kiosk Music Assistant Cards: could not load ${file}`, error);
  }
}

await Promise.all([
  loadElements('now-playing-card.js', {
    'kiosk-musicassistant-now-playing': 'KioskNowPlayingCard',
    'kiosk-musicassistant-now-playing-editor': 'KioskNowPlayingEditor',
  }),
  loadElements('browser-card.js', { 'kiosk-musicassistant-card': 'MusicAssistantTouchCard' }),
  loadElements('card-editor.js', { 'kiosk-musicassistant-card-editor': 'MusicAssistantTouchCardEditor' }),
]);

const customCards = Array.isArray(window.customCards)
  ? window.customCards
  : (window.customCards = []);
const cards = [
  {
    type: 'kiosk-musicassistant-card',
    name: 'Kiosk Music Assistant (browser)',
    preview: false,
    description: 'Music Assistant player, library and search in one card, built for touch panels',
    documentationURL: DOCS,
  },
  {
    type: 'kiosk-musicassistant-now-playing',
    name: 'Kiosk Music Assistant (now playing)',
    preview: false,
    description: 'Full-screen now playing view for Music Assistant players, with synced lyrics',
    documentationURL: DOCS,
  },
];
for (const card of cards) {
  if (elements.has(card.type) && !customCards.some((registered) => registered.type === card.type)) customCards.push(card);
}

console.info(
  `%c KIOSK-MUSICASSISTANT-CARDS %c ${VERSION} `,
  'color:#fff;background:#1DB954;font-weight:700',
  'color:#1DB954;background:#222'
);
