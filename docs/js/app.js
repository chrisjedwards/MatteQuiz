import { STAGES, LEVELS } from "./curriculum/index.js";
import { parse, isCorrect, formatAnswer, inputHints, withUnit } from "./answers.js";
import { typeText, skipTyping } from "./typewriter.js";
import { loadPhrases, preloadAll, say, manualButtons } from "./voice.js";

const ROUND_LENGTH = 10;
const $ = (id) => document.getElementById(id);

const state = {
  stage: null, area: null, topic: null, level: 0,
  round: [], idx: 0, streak: 0, bestStreak: 0, startTime: 0, audioReady: false,
};

// ---------- helpers ----------
function show(screenId) {
  document.querySelectorAll(".screen").forEach((s) => (s.hidden = s.id !== screenId));
  window.scrollTo(0, 0);
}

function makeButton(label, onClick, className = "choice", sub) {
  const b = document.createElement("button");
  b.className = className;
  b.type = "button";
  const main = document.createElement("span");
  main.textContent = label;
  b.append(main);
  if (sub) {
    const s = document.createElement("small");
    s.textContent = sub;
    b.append(s);
  }
  b.addEventListener("click", onClick);
  return b;
}

function unlockAudio() {
  if (!state.audioReady) { preloadAll(); state.audioReady = true; }
}

// ---------- menu: stage -> area -> topic -> level ----------
function menu(title, crumbs, items, onBack) {
  $("menu-title").textContent = title;
  $("menu-crumbs").textContent = crumbs;
  $("menu-list").className = `grid${items.length <= 3 ? " few" : ""}`;
  $("menu-list").replaceChildren(...items.map(({ label, sub, onClick, className }) => makeButton(label, () => { unlockAudio(); onClick(); }, className, sub)));
  $("menu-back").hidden = !onBack;
  $("menu-back").onclick = onBack;
  show("screen-menu");
}

const crumbs = () => [state.stage?.label, state.area?.label, state.topic?.label].filter(Boolean).join(" › ");

function showStages() {
  state.stage = state.area = state.topic = null;
  menu("Vilken nivå?", "Välj nivå efter årskurs", STAGES.map((s) => ({ label: s.label, sub: s.sub, onClick: () => showAreas(s) })));
}

function showAreas(stage) {
  state.stage = stage; state.area = state.topic = null;
  menu("Vilket område?", crumbs(), stage.areas.map((a) => ({ label: a.label, onClick: () => showTopics(a) })), showStages);
}

function showTopics(area) {
  state.area = area; state.topic = null;
  menu("Vad vill du öva på?", crumbs(), area.topics.map((t) => ({ label: t.label, onClick: () => showLevels(t) })), () => showAreas(state.stage));
}

function showLevels(topic) {
  state.topic = topic;
  menu("Välj svårighet", crumbs(), LEVELS.map((name, level) => ({ label: name, className: `choice level-${level}`, onClick: () => startRound(level) })), () => showTopics(state.area));
}

// ---------- game ----------
function startRound(level) {
  state.level = level;
  const seen = new Set();
  state.round = Array.from({ length: ROUND_LENGTH }, () => {
    let q, key, tries = 0;
    do { q = state.topic.gen(level); key = q.text + JSON.stringify(q.answer); } while (seen.has(key) && ++tries < 30);
    seen.add(key);
    return { ...q, guessText: null, correct: false };
  });
  state.idx = 0; state.streak = 0; state.bestStreak = 0; state.startTime = Date.now();
  $("game-crumbs").textContent = `${crumbs()} · ${LEVELS[level]}`;
  show("screen-game");
  say("round_start");
  showQuestion();
}

async function showQuestion() {
  const q = state.round[state.idx];
  $("progress").textContent = `Fråga ${state.idx + 1} av ${ROUND_LENGTH}`;
  $("progress-bar").style.width = `${(state.idx / ROUND_LENGTH) * 100}%`;
  $("feedback").textContent = "";
  $("feedback").className = "feedback";

  $("visual").replaceChildren(...(q.visual ? [q.visual()] : []));
  $("visual").hidden = !q.visual;

  const isChoice = q.kind === "choice";
  $("answer-form").hidden = isChoice;
  $("choices").hidden = !isChoice;
  $("choices").replaceChildren(...(isChoice ? q.choices.map((c) => makeButton(c, () => submit(c), "option")) : []));
  setChoicesEnabled(false);

  const input = $("answer");
  if (!isChoice) {
    const { mode, placeholder } = inputHints(q);
    input.inputMode = mode;
    input.placeholder = placeholder;
    input.value = "";
    $("unit").textContent = q.unit ?? "";
  }
  input.disabled = true;

  const el = $("question");
  await typeText(el, q.text, q.text.length > 40 ? 22 : 45);
  if (state.round[state.idx] === q && q.guessText === null) enableAnswer(q);
}

function enableAnswer(q) {
  if (q.kind === "choice") setChoicesEnabled(true);
  else { $("answer").disabled = false; $("answer").focus(); }
}

function setChoicesEnabled(on) {
  $("choices").querySelectorAll("button").forEach((b) => (b.disabled = !on));
}

function submit(raw) {
  const q = state.round[state.idx];
  if (q.guessText !== null) return;
  const value = parse(q, raw);
  if (value === null) { // not a valid attempt: tell the user, do not count it
    const hint = q.kind === "int" ? "ett heltal, t.ex. 12" : inputHints(q).placeholder;
    $("feedback").textContent = `Skriv svaret som ${hint}`;
    say("invalid_input");
    $("feedback").className = "feedback manual";
    return;
  }
  q.guessText = String(raw).trim();
  q.correct = isCorrect(q, value);
  $("answer").disabled = true;
  setChoicesEnabled(false);

  if (q.kind === "choice") {
    $("choices").querySelectorAll("button").forEach((b) => {
      if (b.textContent === q.answer) b.classList.add("right");
      else if (b.textContent === q.guessText) b.classList.add("wrong");
    });
  }

  const fb = $("feedback");
  if (q.correct) {
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    fb.textContent = say(state.streak % 3 === 0 ? "encourage" : "correct");
    fb.className = "feedback ok";
    setTimeout(advance, 1500);
  } else {
    state.streak = 0;
    fb.textContent = `${say("wrong")} Rätt svar: ${withUnit(formatAnswer(q), q.unit)}`;
    fb.className = "feedback fail";
    setTimeout(advance, 3200);
  }
}

function advance() {
  state.idx++;
  state.idx < ROUND_LENGTH ? showQuestion() : showStats();
}

// ---------- stats ----------
function showStats() {
  const correct = state.round.filter((q) => q.correct).length;
  const pct = Math.round((correct / ROUND_LENGTH) * 100);
  const seconds = Math.round((Date.now() - state.startTime) / 1000);

  $("stats-title").textContent = `${crumbs()} · ${LEVELS[state.level]}`;
  $("stat-score").textContent = `${correct}/${ROUND_LENGTH}`;
  $("stat-pct").textContent = `${pct} %`;
  $("stat-streak").textContent = state.bestStreak;
  $("stat-time").textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  // textContent only: guesses are user input
  $("stats-rows").replaceChildren(...state.round.map((q, i) => {
    const tr = document.createElement("tr");
    tr.className = q.correct ? "ok" : "fail";
    [i + 1, q.text.replace(/\n/g, " "), withUnit(formatAnswer(q), q.unit), q.kind === "choice" ? q.guessText : withUnit(q.guessText, q.unit), q.correct ? "✅" : "❌"]
      .forEach((v, c) => {
        const td = document.createElement("td");
        td.textContent = v;
        if (c === 1) td.className = "q";
        tr.append(td);
      });
    return tr;
  }));

  const cat = pct === 100 ? "final_perfect" : pct >= 60 ? "final_good" : "final_keep_going";
  $("stats-message").textContent = say(cat);
  show("screen-stats");
}

// ---------- init ----------
async function init() {
  await loadPhrases();

  $("manual-buttons").replaceChildren(...manualButtons().map(({ category, label }) =>
    makeButton(label, () => {
      $("feedback").textContent = say(category);
      $("feedback").className = "feedback manual";
      if (!$("answer").disabled) $("answer").focus();
    }, "manual-btn")));

  $("answer-form").addEventListener("submit", (e) => { e.preventDefault(); if (!$("answer").disabled) submit($("answer").value); });
  $("question").addEventListener("click", () => {
    const q = state.round[state.idx];
    if (q && q.guessText === null) { skipTyping($("question"), q.text); enableAnswer(q); }
  });
  $("quit").addEventListener("click", () => showTopics(state.area));
  $("play-again").addEventListener("click", () => startRound(state.level));
  $("change-topic").addEventListener("click", () => showTopics(state.area));
  $("to-start").addEventListener("click", showStages);

  showStages();
}

init();
