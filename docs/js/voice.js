// Plays pre-generated ElevenLabs audio. No API calls happen in the browser.
// If a file is missing (audio not generated yet) the app still works: the text is shown, just silent.
//
// Mobile browsers (iOS Safari especially) only allow audio that is started by a user tap.
// So we use ONE <audio> element: it is unlocked on the first tap and then reused for every
// phrase, which lets later plays (e.g. after setTimeout) work too.

let phrases = {};
const lastIndex = {};
const player = new Audio();
player.preload = "auto";
let unlocked = false;

export async function loadPhrases() {
  const res = await fetch("data/phrases.json");
  phrases = (await res.json()).categories;
  return phrases;
}

// Call from a tap/click handler (synchronously). Unlocks audio and warms the HTTP cache.
export function preloadAll() {
  if (unlocked) return;
  unlocked = true;

  // Safari 17+: play even when the iPhone's silent switch is on
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* unsupported */ }

  const first = Object.keys(phrases)[0];
  if (first) {
    player.muted = true;
    player.src = `audio/${first}_0.mp3`;
    player.play()
      .then(() => { if (player.muted) { player.pause(); player.currentTime = 0; } }) // skip if say() already took over
      .catch((e) => console.warn("Audio unlock failed:", e))
      .finally(() => { player.muted = false; });
  }

  // Download all files in the background so they play instantly later
  for (const [cat, cfg] of Object.entries(phrases)) {
    cfg.texts.forEach((_, i) => fetch(`audio/${cat}_${i}.mp3`).catch(() => {}));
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

  player.pause();
  player.muted = false;
  player.src = `audio/${category}_${i}.mp3`;
  player.play().catch((e) => console.warn(`Could not play ${category}_${i}.mp3:`, e.name, e.message));
  return cfg.texts[i];
}

export function manualButtons() {
  return Object.entries(phrases)
    .filter(([cat]) => cat.startsWith("manual_"))
    .map(([cat, cfg]) => ({ category: cat, label: cfg.label ?? cat }));
}
