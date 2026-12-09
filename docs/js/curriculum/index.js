// Curriculum registry (Lgr22): stage -> area -> topic -> gen(level).
// Every area automatically gets a "Blandat" topic that mixes all its topics.
import { pick } from "./helpers.js";
import { LAG } from "./lag.js";
import { MELLAN } from "./mellan.js";
import { HOG } from "./hog.js";

export const LEVELS = ["Lätt", "Medel", "Svår"];

const mixOf = (topics) => ({ id: "mix", label: "Blandat 🎲", gen: (level) => pick(topics).gen(level) });

export const STAGES = [LAG, MELLAN, HOG].map((stage) => ({
  ...stage,
  areas: stage.areas.map((area) => ({ ...area, topics: [...area.topics, mixOf(area.topics)] })),
}));
