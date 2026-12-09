// Parsing, checking and formatting of answers for each question kind.
// Pure functions (no DOM) so they are covered by `npm test`.

import { gcd, fmt, fracStr } from "./curriculum/helpers.js";

const clean = (s) => String(s).trim().replace(/\s+/g, "").replace(/[−–]/g, "-");

const parsers = {
  int(s) {
    const c = clean(s);
    return /^-?\d+$/.test(c) ? parseInt(c, 10) : null;
  },
  decimal(s) {
    const c = clean(s).replace(",", ".");
    return /^-?\d+(\.\d+)?$/.test(c) ? parseFloat(c) : null;
  },
  fraction(s) {
    const c = clean(s);
    let m = c.match(/^(-?\d+)\/(\d+)$/);
    if (m && +m[2] !== 0) return [+m[1], +m[2]];
    m = c.match(/^-?\d+$/);
    return m ? [+c, 1] : null;
  },
  time(s) {
    const m = clean(s).match(/^(\d{1,2})(?:[:.](\d{2}))?$/);
    if (!m) return null;
    const h = +m[1], min = m[2] ? +m[2] : 0;
    return h <= 24 && min < 60 ? (h % 12) * 60 + min : null;
  },
  pair(s) {
    const m = clean(s).match(/^\(?(-?\d+)[,;](-?\d+)\)?$/);
    return m ? [+m[1], +m[2]] : null;
  },
  choice: (s) => (s ? String(s) : null),
};

/** Returns the parsed value, or null if the input is not a valid attempt (it then does not count). */
export const parse = (q, raw) => parsers[q.kind](raw);

export function isCorrect(q, value) {
  if (value === null) return false;
  switch (q.kind) {
    case "int":
    case "choice":
      return value === q.answer;
    case "decimal":
      return Math.abs(value - q.answer) <= (q.tol ?? 1e-9);
    case "fraction": {
      const [n, d] = q.answer;
      if (q.simplest && gcd(value[0], value[1]) !== 1) return false;
      return value[0] * d === n * value[1];
    }
    case "time":
      return value === q.answer;
    case "pair":
      return value[0] === q.answer[0] && value[1] === q.answer[1];
  }
  return false;
}

/** Human-readable correct answer (also a valid input for the same question). */
export function formatAnswer(q) {
  switch (q.kind) {
    case "int": return fmt(q.answer);
    case "decimal": return fmt(q.tol ? Math.round(q.answer) : q.answer);
    case "fraction": return fracStr(...q.answer);
    case "time": {
      const h = Math.floor(q.answer / 60) || 12, m = q.answer % 60;
      return `${h}:${String(m).padStart(2, "0")}`;
    }
    case "pair": return `(${fmt(q.answer[0])}, ${fmt(q.answer[1])})`;
    default: return String(q.answer);
  }
}

export function inputHints(q) {
  return {
    int: { mode: q.signed ? "text" : "numeric", placeholder: "Svar" },
    decimal: { mode: q.signed ? "text" : "decimal", placeholder: "t.ex. 2,5" },
    fraction: { mode: "text", placeholder: "t.ex. 3/4" },
    time: { mode: "text", placeholder: "t.ex. 3:30" },
    pair: { mode: "text", placeholder: "t.ex. 3, 4" },
  }[q.kind];
}

/** Value with unit, Swedish style: "30°" but "50 %" and "12 cm". */
export const withUnit = (value, unit) => (!unit ? value : unit === "°" ? `${value}°` : `${value} ${unit}`);
