# CLAUDE.md — MatteQuiz

A math practice game for kids that follows the Swedish curriculum (Lgr22), with voice feedback from ElevenLabs. Static site on GitHub Pages: **no server, no build step, no framework**.

## Commands

```bash
npm test                                      # validates every question generator (run before every commit)
RUNS=2000 npm test                            # more thorough run
python scripts/generate_audio.py --dry-run    # shows which audio files would be generated + credit cost
python scripts/generate_audio.py              # generates new/changed audio (needs .env)
cd docs && python3 -m http.server 8000        # run locally (ES modules need a server)
```

## Architecture

```
docs/                      ← everything that is served (GitHub Pages)
  index.html, style.css
  data/phrases.json        ← all spoken phrases + voice settings (source of truth for audio)
  audio/                   ← GENERATED mp3s + manifest.json. Never edit by hand.
  js/
    app.js                 ← screens, menu flow, game loop, stats
    answers.js             ← parse / check / format answers per kind (pure, no DOM)
    visuals.js             ← SVG/HTML figures (clock, charts, grid, shapes, code)
    voice.js               ← plays pre-generated audio, rotates variants
    typewriter.js          ← cancellable typing effect
    curriculum/
      index.js             ← registry: STAGES + LEVELS, adds "Blandat" per area
      helpers.js           ← rand, fmt, question builders (pure, no DOM)
      lag.js / mellan.js / hog.js   ← one file per stage
scripts/generate_audio.py  ← ElevenLabs TTS, fingerprint cache
tests/curriculum.test.js   ← Node test of every generator
```

Menu flow: **stadium → område → moment → svårighet (Lätt/Medel/Svår) → 10 frågor → statistik**.

## Hard rules

1. **Never put an API key, token or ElevenLabs call in `docs/`.** The browser only plays pre-generated mp3 files. Dynamic TTS would need a separate backend.
2. **Never use `innerHTML`, `outerHTML` or `insertAdjacentHTML`.** Use `textContent`, `createElement` or `createElementNS`. User input (answers) must never become markup.
3. **No frameworks, bundlers or npm runtime dependencies.** Plain ES modules that run directly on GitHub Pages.
4. **Never edit `docs/audio/` by hand.** Change `docs/data/phrases.json` and run the script, or let CI do it.
5. **Never commit `.env`.**
6. **UI text and questions in Swedish; code, comments, commits and README in English.**
7. **`npm test` must pass before committing.** CI runs it and blocks the deploy if it fails.

## Adding a topic (moment)

Add an object to the right area in `docs/js/curriculum/<stage>.js`:

```js
{ id: "unique-in-area", label: "Visas i menyn", gen(level) { /* level 0|1|2 */ return int("3 + 4 = ?", 7); } }
```

The question contract (build it with the helpers in `helpers.js`):

| Field | Required | Meaning |
|---|---|---|
| `text` | ✓ | Question; `\n` gives a new line. Long text gets smaller font automatically. |
| `kind` | ✓ | `int` · `decimal` · `fraction` · `time` · `pair` · `choice` |
| `answer` | ✓ | `int`/`decimal`: number · `fraction`: `[n, d]` · `time`: minutes past 12 · `pair`: `[x, y]` · `choice`: string |
| `choices` | choice | Built by `choice()`, which removes duplicates and the answer from the distractors. |
| `visual` | – | **A function** returning a DOM node: `() => V.clock(3, 30)`. Lazy, so tests run without a DOM. |
| `unit` | – | Shown next to the input and in the answer: `"cm"`, `"kr"`, `"°"`, `"%"` … |
| `signed` | – | Answer can be negative: gives a full keyboard on mobile. |
| `tol` | – | Decimal tolerance (e.g. π answers rounded to whole numbers use `tol: 0.6`). |
| `simplest` | – | Fraction must be in lowest terms ("Förkorta …"). |

Generator rules:
- **Whole-number arithmetic for decimals.** Work in tenths/hundredths, then divide; `dec()` rounds. Never rely on `0.1 + 0.2`.
- **Display numbers with `fmt()`** (decimal comma, `−` sign, spaces from 10 000) and `par()` inside expressions.
- **Each level must be clearly harder** and match the stage (åk 1–3 / 4–6 / 7–9).
- **Answers must be unambiguous.** If two options can both be correct (e.g. `1/2` and `2/4`), change the generator.
- A new **answer kind** needs `parse`, `isCorrect`, `formatAnswer`, `inputHints` in `answers.js` and a case in `wrongInput()` in the test.

## Adding a spoken phrase

Edit `docs/data/phrases.json`. Categories starting with `manual_` automatically become buttons in the game (`label` = button text). Run `--dry-run` first to see the credit cost (the free tier is 10k credits/month).

## Curriculum reference

Skolverket, Lgr22 Matematik: Taluppfattning, Algebra, Geometri, Sannolikhet & statistik, Samband & förändring, Problemlösning (and programming within algebra in åk 7–9). A new curriculum with a ten-year compulsory school is being developed; the content is expected to stay largely the same but may move between grades.
