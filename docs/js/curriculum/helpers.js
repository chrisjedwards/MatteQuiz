// Shared helpers for question generators. Pure functions only (no DOM), so tests run in Node.

export const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = (arr) => arr[rand(0, arr.length - 1)];
export const chance = (p = 0.5) => Math.random() < p;

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const gcd = (a, b) => {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

export const round = (n, d = 6) => Math.round(n * 10 ** d) / 10 ** d;

/** Swedish number format: decimal comma, real minus sign, space as thousands separator from 10 000. */
export function fmt(n) {
  const r = round(n);
  const [i, d] = Math.abs(r).toString().split(".");
  const int = i.length > 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : i;
  return (r < 0 ? "−" : "") + int + (d ? "," + d : "");
}

/** Negative numbers in parentheses, for use inside expressions: 3 + (−4) */
export const par = (n) => (n < 0 ? `(${fmt(n)})` : fmt(n));

const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻" };
export const sup = (n) => String(n).split("").map((c) => SUP[c] ?? c).join("");

/** Linear expression: lin(2, -3) -> "2x − 3", lin(1, 0) -> "x", lin(-1, 4) -> "−x + 4" */
export function lin(a, b, v = "x") {
  let s = a === 0 ? "" : a === 1 ? v : a === -1 ? `−${v}` : `${fmt(a)}${v}`;
  if (b !== 0) s += s ? (b > 0 ? ` + ${fmt(b)}` : ` − ${fmt(-b)}`) : fmt(b);
  return s || "0";
}

/** Two-variable linear left side: lin2(2, -1) -> "2x − y" */
export function lin2(a, b) {
  const first = lin(a, 0, "x");
  const second = b === 1 ? "y" : b === -1 ? "y" : `${fmt(Math.abs(b))}y`;
  return `${first} ${b < 0 ? "−" : "+"} ${second}`;
}

export const fracStr = (n, d) => {
  const g = gcd(n, d);
  return d / g === 1 ? fmt(n / g) : `${n / g}/${d / g}`;
};

// ---------- question builders ----------
export const int = (text, answer, extra = {}) => ({ text, kind: "int", answer, ...extra });
export const dec = (text, answer, extra = {}) => ({ text, kind: "decimal", answer: round(answer), ...extra });
export const frac = (text, n, d, extra = {}) => ({ text, kind: "fraction", answer: [n, d], ...extra });
export const time = (text, h, m, extra = {}) => ({ text, kind: "time", answer: (h % 12) * 60 + m, ...extra });
export const pair = (text, x, y, extra = {}) => ({ text, kind: "pair", answer: [x, y], ...extra });

/** Multiple choice. Distractors equal to the answer and duplicates are removed; max 4 options. */
export function choice(text, correct, distractors, extra = {}) {
  const c = String(correct);
  const opts = [...new Set(distractors.map(String))].filter((d) => d !== c);
  return { text, kind: "choice", answer: c, choices: shuffle([c, ...shuffle(opts).slice(0, 3)]), ...extra };
}

/** Distinct whole numbers near n (excluding n), never below min. */
export function near(n, count = 3, spread = 5, min = 0) {
  const out = new Set();
  let guard = 0;
  while (out.size < count && guard++ < 200) {
    const v = n + rand(-spread, spread);
    if (v !== n && v >= min) out.add(v);
  }
  return [...out];
}

/** Distinct random values from a generator function. */
export function distinct(count, gen, guard = 500) {
  const out = new Set();
  while (out.size < count && guard-- > 0) out.add(gen());
  return [...out];
}

export const NAMES = ["Alva", "Elias", "Maja", "Noah", "Saga", "Omar", "Ella", "Liam", "Nora", "Hugo", "Leah", "Adam", "Selma", "Ali", "Vera", "Sam"];
export const THINGS = ["äpplen", "kulor", "pennor", "klistermärken", "kort", "bullar", "stenar", "pärlor"];
