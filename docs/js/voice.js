// Plays pre-generated ElevenLabs audio. No API calls happen in the browser.
// If a file is missing (audio not generated yet) the app still works: the text is shown, just silent.

let phrases = {};
const lastIndex = {};
const cache = new Map();
let current = null;

export async function loadPhrases() {
  const res = await fetch("data/phrases.json");
  phrases = (await res.json()).categories;
  return phrases;
}

function audioFor(file) {
  if (!cache.has(file)) {
    const a = new Audio(`audio/${file}`);
    a.preload = "auto";
    cache.set(file, a);
  }
  return cache.get(file);
}

// Call once after the first click: browsers block audio until the user interacts.
export function preloadAll() {
  for (const [cat, cfg] of Object.entries(phrases)) {
    cfg.texts.forEach((_, i) => audioFor(`${cat}_${i}.mp3`));
  }
}

// Picks a random variant, never the same one twice in a row. Returns the text spoken.
export function say(category) {
  const cfg = phrases[category];
  if (!cfg) return "";
  const n = cfg.texts.length;
  let i;
  do { i = Math.floor(Math.random() * n); } while (n > 1 && i === lastIndex[category]);
  lastIndex[category] = i;

  if (current) current.pause();
  current = audioFor(`${category}_${i}.mp3`);
  current.currentTime = 0;
  current.play().catch(() => { /* file missing or blocked: stay silent */ });
  return cfg.texts[i];
}

export function manualButtons() {
  return Object.entries(phrases)
    .filter(([cat]) => cat.startsWith("manual_"))
    .map(([cat, cfg]) => ({ category: cat, label: cfg.label ?? cat }));
}
