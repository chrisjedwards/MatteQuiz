# 🧮 MatteQuiz

A voice-coached math practice game for kids that follows the Swedish curriculum (**Lgr22**), built with **ElevenLabs Text to Speech**, **Python** and **GitHub Actions**. Runs entirely on GitHub Pages: no server, no runtime API cost, no API key in the browser.

<p>
  <img src="docs/bilder/screenshot-desktop.jpg" alt="MatteQuiz on desktop" width="68%">
  <img src="docs/bilder/screenshot-mobile.jpg" alt="MatteQuiz on mobile" width="28%">
</p>

> 🔊 **[Try it live](https://chrisjedwards.github.io/MatteQuiz/)** to hear the voice coach.

## What it does

- **90 topics** across three stages (lågstadiet, mellanstadiet, högstadiet) and the Lgr22 areas: numbers, arithmetic, algebra, geometry, statistics & probability, functions/relationships, problem solving and programming. Every area also has a mixed mode
- Choose stage → area → topic → difficulty (3 levels per topic)
- 10 generated questions per round, written out with a typewriter effect, with figures where needed: analog clock, bar charts, tables, coordinate grids, function graphs, shapes, right triangles, Python code
- Six answer types: whole numbers, decimals (with comma), fractions, clock times, coordinate pairs and multiple choice
- A Swedish voice reacts to every answer, with several variants per reaction so it never sounds repetitive
- Buttons let the child ask for encouragement, a hint or a break at any time
- A results screen shows every question, the child's answer, right/wrong, accuracy, best streak and time

## Architecture

```
docs/data/phrases.json ──► scripts/generate_audio.py ──► ElevenLabs TTS API
   (texts + voice settings)        (GitHub Actions, key as secret)
                                          │
                                          ▼
                              docs/audio/*.mp3 + manifest.json
                                          │
                                          ▼
                          GitHub Pages (static HTML/JS plays the files)
```

### Design decisions

| Decision                                    | Why                                                                                                                                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Pre-generate audio at build time**        | All spoken content is known in advance. GitHub Pages is static, so calling the API from the browser would expose the key. Pre-generating makes playback free and instant.                                          |
| **Fingerprint-based caching**               | Each file's hash covers text, voice, model and voice settings and is stored in `manifest.json`. Re-running the pipeline only regenerates what changed, so the free tier's credits are not wasted.                  |
| **Voice settings per emotional category**   | Praise uses lower stability and more style for an expressive delivery; hints and pauses use higher stability for a calm tone.                                                                                      |
| **Several variants per phrase**             | The player picks a random variant and never the same one twice in a row.                                                                                                                                           |
| **Questions are text, reactions are voice** | Questions are generated at random, so they cannot be pre-generated without a backend. Live TTS for dynamic content would be the next step, with a small proxy API (e.g. FastAPI) that keeps the key on the server. |
| **Curriculum registry**                     | Each topic is one `gen(level)` function in `docs/js/curriculum/<stage>.js` returning a small question object. The game engine knows nothing about math.                                                            |
| **Tested generators**                       | `npm test` generates 100 000+ questions and checks that every correct answer is accepted, a wrong one is rejected and choices are valid. CI runs it before every deploy.                                           |
| **No innerHTML**                            | All text and figures are built with `textContent` / `createElementNS`, so user input can never become markup.                                                                                                      |
| **Graceful degradation**                    | If an audio file is missing, the phrase is still shown as text.                                                                                                                                                    |

## Run locally

```bash
git clone https://github.com/chrisjedwards/MatteQuiz.git
cd MatteQuiz
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # add your API key and a voice ID

python scripts/generate_audio.py --dry-run   # what would be generated + credit estimate
python scripts/generate_audio.py             # generate audio

npm test                                     # validate all question generators
cd docs && python3 -m http.server 8000       # open http://localhost:8000
```

ES modules require a local server; opening `index.html` directly does not work.

## Deploy (GitHub Pages)

1. **Settings → Pages → Source:** GitHub Actions
2. **Settings → Secrets and variables → Actions**
   - Secret `ELEVENLABS_API_KEY`
   - Variable `ELEVENLABS_VOICE_ID`
3. Push to `main`. `.github/workflows/deploy.yml` runs the tests, generates any new or changed audio, commits it and deploys `docs/`.

Without the secret, the workflow skips audio generation and deploys anyway.

## Add a phrase or a reaction

Edit `docs/data/phrases.json`. Categories that start with `manual_` automatically become buttons in the game; `label` is the button text.

```json
"manual_pepp": {
  "label": "Peppa mig 💪",
  "voice_settings": { "stability": 0.35, "style": 0.5 },
  "texts": ["Kom igen nu, du fixar det här!", "Jag tror på dig!"]
}
```

## Project structure

```
├── .github/workflows/deploy.yml   # test → generate audio → commit → deploy Pages
├── CLAUDE.md                      # architecture + rules for AI-assisted development
├── scripts/generate_audio.py      # ElevenLabs TTS with fingerprint cache
├── tests/curriculum.test.js       # validates every question generator
└── docs/                          # everything that is served
    ├── index.html, style.css
    ├── data/phrases.json          # all spoken text + voice settings
    ├── audio/                     # generated mp3 + manifest.json
    └── js/
        ├── app.js                 # menu flow, game loop, stats
        ├── answers.js             # parse/check/format per answer type
        ├── visuals.js             # SVG figures
        ├── voice.js               # audio playback, variant rotation
        ├── typewriter.js          # typing effect (cancellable)
        └── curriculum/            # lag.js, mellan.js, hog.js + registry
```

## Credits

Voice by [ElevenLabs](https://elevenlabs.io). Built by [Chris Edwards](https://github.com/chrisjedwards).
