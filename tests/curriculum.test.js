// Generates thousands of questions for every stage/area/topic/level and checks the contract:
// valid kind, finite answer, correct answer is accepted, a wrong answer is rejected,
// choices are unique and contain the answer, and nothing renders as NaN/undefined.
// Run: npm test
import { STAGES, LEVELS } from "../docs/js/curriculum/index.js";
import { parse, isCorrect, formatAnswer } from "../docs/js/answers.js";

const KINDS = ["int", "decimal", "fraction", "time", "pair", "choice"];
const RUNS = Number(process.env.RUNS ?? 400);
let checked = 0;
const errors = [];

function wrongInput(q) {
  switch (q.kind) {
    case "int": return String(q.answer + 1);
    case "decimal": return String(q.answer + (q.tol ? 5 : 1)).replace(".", ",");
    case "fraction": return `${q.answer[0] + q.answer[1]}/${q.answer[1]}`;
    case "time": return `${Math.floor(((q.answer + 60) % 720) / 60) || 12}:${String(q.answer % 60).padStart(2, "0")}`;
    case "pair": return `${q.answer[0] + 1}, ${q.answer[1]}`;
    case "choice": return q.choices.find((c) => c !== q.answer);
  }
}

for (const stage of STAGES) for (const area of stage.areas) for (const topic of area.topics) {
  LEVELS.forEach((_, level) => {
    for (let i = 0; i < RUNS; i++) {
      const where = `${stage.id}/${area.id}/${topic.id}/L${level}`;
      let q;
      try { q = topic.gen(level); } catch (e) { errors.push(`${where}: threw ${e.message}`); break; }
      const fail = (msg) => errors.push(`${where}: ${msg} | ${JSON.stringify(q)}`);
      checked++;
      if (!KINDS.includes(q.kind)) { fail("bad kind"); break; }
      if (/NaN|undefined|Infinity|null/.test(q.text)) { fail("bad text"); break; }
      const nums = [].concat(q.answer).filter((a) => typeof a === "number");
      if (nums.some((n) => !Number.isFinite(n))) { fail("non-finite answer"); break; }
      if (q.kind === "int" && !Number.isInteger(q.answer)) { fail("int answer not integer"); break; }
      if (q.kind === "fraction" && q.answer[1] <= 0) { fail("bad denominator"); break; }
      if (q.kind === "choice") {
        if (!q.choices.includes(q.answer)) { fail("answer not among choices"); break; }
        if (new Set(q.choices).size !== q.choices.length || q.choices.length < 2) { fail("bad choices"); break; }
      }
      if (!isCorrect(q, parse(q, formatAnswer(q)))) { fail(`formatted answer "${formatAnswer(q)}" rejected`); break; }
      const w = wrongInput(q);
      if (w !== undefined && isCorrect(q, parse(q, w))) { fail(`wrong answer "${w}" accepted`); break; }
    }
  });
}

if (errors.length) {
  console.error(errors.slice(0, 30).join("\n"));
  console.error(`\n✗ ${errors.length} problem(s)`);
  process.exit(1);
}
const topics = STAGES.flatMap((s) => s.areas.flatMap((a) => a.topics)).length;
console.log(`✓ ${checked} questions OK across ${topics} topics × ${LEVELS.length} levels`);
