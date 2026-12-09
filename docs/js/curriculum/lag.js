// Lågstadiet (åk 1–3), Lgr22. Each topic: { id, label, gen(level) } -> question (see CLAUDE.md).
import { rand, pick, chance, shuffle, fmt, int, time, choice, distinct, NAMES, THINGS } from "./helpers.js";
import * as V from "../visuals.js";

// ---------- Tal ----------
const tal = [
  { id: "talraden", label: "Talraden", gen(l) {
    const n = rand(1, [20, 100, 1000][l] - 1);
    return chance() ? int(`Vilket tal kommer efter ${fmt(n)}?`, n + 1) : int(`Vilket tal kommer före ${fmt(n)}?`, n - 1);
  }},
  { id: "position", label: "Ental, tiotal, hundratal", gen(l) {
    if (l === 0) {
      const t = rand(1, 9), e = rand(0, 9);
      return chance() ? int(`${t} tiotal och ${e} ental. Vilket tal är det?`, t * 10 + e)
                      : int(`Hur många tiotal finns det i ${t * 10 + e}?`, t);
    }
    const h = rand(1, 9), t = rand(0, 9), e = rand(0, 9), n = h * 100 + t * 10 + e;
    if (l === 1) return int(`${h} hundratal, ${t} tiotal och ${e} ental. Vilket tal är det?`, n);
    const [place, digit] = pick([["entalsplatsen", e], ["tiotalsplatsen", t], ["hundratalsplatsen", h]]);
    return int(`Vilken siffra står på ${place} i talet ${n}?`, digit);
  }},
  { id: "delar", label: "Halv och fjärdedel", gen(l) {
    if (l === 0) { const k = rand(1, 10); return int(`Hur mycket är hälften av ${2 * k}?`, k); }
    if (l === 1) {
      const k = rand(1, 10);
      return chance() ? int(`Hur mycket är en fjärdedel av ${4 * k}?`, k)
                      : int(`Hur mycket är hälften av ${2 * (k + 10)}?`, k + 10);
    }
    const [f, n] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
    return choice("Hur stor del av cirkeln är färgad?", `${f}/${n}`, ["1/2", "1/3", "2/3", "1/4", "3/4"],
      { visual: () => V.pie(n, f) });
  }},
  { id: "jamfor", label: "Störst och minst", gen(l) {
    let nums;
    if (l === 2) {
      const [a, b, c] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      nums = shuffle([[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]).slice(0, 4).map((d) => +d.join(""));
    } else {
      nums = distinct(4, () => rand(0, [20, 100][l]));
    }
    const big = chance();
    const ans = big ? Math.max(...nums) : Math.min(...nums);
    return choice(`Vilket tal är ${big ? "störst" : "minst"}?`, ans, nums);
  }},
];

// ---------- Räkning ----------
const rakning = [
  { id: "plus", label: "Plus ➕", gen(l) {
    const max = [10, 20, 100][l], a = rand(0, max), b = rand(0, max - a);
    return int(`${a} + ${b} = ?`, a + b);
  }},
  { id: "minus", label: "Minus ➖", gen(l) {
    const max = [10, 20, 100][l], a = rand(0, max), b = rand(0, a);
    return int(`${a} − ${b} = ?`, a - b);
  }},
  { id: "ganger", label: "Gånger ✖️", gen(l) {
    const a = l === 0 ? pick([2, 5, 10]) : rand(1, l === 1 ? 5 : 10), b = rand(1, 10);
    return int(`${a} · ${b} = ?`, a * b);
  }},
  { id: "delat", label: "Delat ➗", gen(l) {
    const d = l === 0 ? pick([2, 5, 10]) : rand(2, l === 1 ? 5 : 10), q = rand(1, 10);
    return int(`${d * q} / ${d} = ?`, q);
  }},
  { id: "kompisar", label: "Tiokompisar", gen(l) {
    if (l === 0) { const a = rand(0, 10); return int(`${a} + ? = 10`, 10 - a); }
    if (l === 1) { const a = rand(1, 19) * 5; return int(`${a} + ? = 100`, 100 - a); }
    const a = rand(1, 99) * 10; return int(`${a} + ? = 1000`, 1000 - a);
  }},
  { id: "uppstallning", label: "Uppställning", gen(l) {
    const [amin, amax, bmin, bmax] = [[10, 99, 10, 99], [100, 999, 10, 99], [100, 899, 100, 899]][l];
    let a = rand(amin, amax), b = rand(bmin, bmax);
    if (chance()) {
      if (l === 2) b = rand(100, 999 - a > 100 ? 999 - a : 100);
      return int("Räkna ut med uppställning.", a + b, { visual: () => V.column(a, "+", b) });
    }
    if (b > a) [a, b] = [b, a];
    return int("Räkna ut med uppställning.", a - b, { visual: () => V.column(a, "−", b) });
  }},
];

// ---------- Algebra ----------
const algebra = [
  { id: "likhet", label: "Likhetstecknet", gen(l) {
    const max = [10, 20, 50][l], a = rand(1, max - 1), b = rand(0, max - a), c = rand(0, a + b);
    if (l === 2 && chance()) return int(`? + ${c} = ${a} + ${b}`, a + b - c);
    return int(`${a} + ${b} = ? + ${c}`, a + b - c);
  }},
  { id: "hitta", label: "Hitta talet 🔍", gen(l) {
    if (l === 0) { const s = rand(1, 10), a = rand(0, s); return int(`${a} + ? = ${s}`, s - a); }
    if (l === 1) { const a = rand(1, 10), b = rand(1, 10); return int(`? − ${a} = ${b}`, a + b); }
    const a = rand(2, 5), x = rand(1, 10); return int(`${a} · ? = ${a * x}`, x);
  }},
  { id: "monster", label: "Talmönster", gen(l) {
    let seq;
    if (l === 0) { const d = pick([1, 2, 5, 10]), s = rand(0, 10); seq = [0, 1, 2, 3, 4].map((i) => s + i * d); }
    else if (l === 1) {
      const d = rand(2, 9), down = chance(), s = down ? rand(5 * d, 60) : rand(0, 20);
      seq = [0, 1, 2, 3, 4].map((i) => (down ? s - i * d : s + i * d));
    } else if (chance()) { const s = pick([1, 2, 3]); seq = [0, 1, 2, 3, 4].map((i) => s * 2 ** i); }
    else { const s = rand(1, 5); seq = [s]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + i); }
    return int(`${seq.slice(0, 4).join(", ")}, ?\nVilket tal kommer sedan?`, seq[4]);
  }},
];

// ---------- Geometri ----------
const SHAPES_2D = ["cirkel", "triangel", "kvadrat", "rektangel"];
const SHAPES_3D = ["kub", "klot", "cylinder", "kon"];
const SYM = ["A", "H", "M", "O", "T", "U", "V", "W", "X", "Y"];
const NOSYM = ["F", "G", "J", "L", "N", "P", "R", "S", "Z", "Q"];

const geometri = [
  { id: "former", label: "Former", gen(l) {
    if (l === 0) { const s = pick(SHAPES_2D); return choice("Vad heter formen?", s, SHAPES_2D, { visual: () => V.shape(s) }); }
    if (l === 1) { const s = pick(SHAPES_3D); return choice("Vad heter kroppen?", s, SHAPES_3D, { visual: () => V.shape(s) }); }
    const [s, n] = pick([["triangel", 3], ["kvadrat", 4], ["rektangel", 4], ["femhörning", 5], ["sexhörning", 6], ["kub", 8]]);
    return int("Hur många hörn har figuren?", n, { visual: () => V.shape(s) });
  }},
  { id: "klockan", label: "Klockan 🕒", gen(l) {
    const h = rand(1, 12), m = [() => 0, () => pick([0, 30]), () => pick([15, 45, 5, 10, 20, 25, 35, 40, 50, 55])][l]();
    return time("Vad är klockan?", h, m, { visual: () => V.clock(h, m) });
  }},
  { id: "mata", label: "Mäta: längd, vikt, volym, tid", gen(l) {
    if (l === 0) {
      return pick([
        () => int("Hur många centimeter är 1 meter?", 100, { unit: "cm" }),
        () => int("Hur många minuter är 1 timme?", 60, { unit: "min" }),
        () => int("Hur många dagar är 1 vecka?", 7, { unit: "dagar" }),
        () => int("Hur många gram är 1 kilogram?", 1000, { unit: "g" }),
        () => int("Hur många deciliter är 1 liter?", 10, { unit: "dl" }),
      ])();
    }
    const n = rand(2, 9);
    if (l === 1) {
      return pick([
        () => int(`${n} m = ? cm`, n * 100, { unit: "cm" }),
        () => int(`${n} kg = ? g`, n * 1000, { unit: "g" }),
        () => int(`${n} liter = ? dl`, n * 10, { unit: "dl" }),
        () => int(`${n} timmar = ? minuter`, n * 60, { unit: "min" }),
      ])();
    }
    const k = rand(1, 9);
    return pick([
      () => int(`${n} m och ${k * 10} cm = ? cm`, n * 100 + k * 10, { unit: "cm" }),
      () => int(`${n} timmar och ${k * 5} minuter = ? minuter`, n * 60 + k * 5, { unit: "min" }),
      () => int(`${n} liter och ${k} dl = ? dl`, n * 10 + k, { unit: "dl" }),
    ])();
  }},
  { id: "lagesord", label: "Lägesord", gen() {
    const w = pick(["på", "under", "bredvid", "över"]);
    return choice("Var är bollen? Bollen är … bordet.", w, ["på", "under", "bredvid", "över"], { visual: () => V.position(w) });
  }},
  { id: "symmetri", label: "Symmetri", gen(l) {
    if (l === 2 && chance()) {
      const [s, n] = pick([["kvadrat", 4], ["rektangel", 2], ["sexhörning", 6], ["femhörning", 5]]);
      return int("Hur många symmetrilinjer har figuren?", n, { visual: () => V.shape(s) });
    }
    const right = pick(SYM);
    return choice("Vilken bokstav blir likadan på båda sidor om du viker den på mitten (lodrätt)?", right, shuffle(NOSYM));
  }},
];

// ---------- Statistik ----------
const FRUITS = [["🍎", "Äpplen"], ["🍌", "Bananer"], ["🍐", "Päron"], ["🍊", "Apelsiner"]];
const PETS = [["🐶", "Hundar"], ["🐱", "Katter"], ["🐰", "Kaniner"], ["🐠", "Fiskar"]];

function readData(l, items, visual, t) {
  // t: wording for this data set { count(label), most, more(hi, lo), total }
  const [a, b] = shuffle(items).slice(0, 2);
  const most = items.reduce((x, y) => (y[2] > x[2] ? y : x));
  const lc = (i) => i[1].toLowerCase();
  const qs = [
    () => int(t.count(lc(a)), a[2], { visual }),
    () => choice(t.most, most[1], items.map((i) => i[1]), { visual }),
  ];
  if (l >= 1) {
    const [hi, lo] = a[2] > b[2] ? [a, b] : [b, a];
    qs.push(() => int(t.more(lc(hi), lc(lo)), hi[2] - lo[2], { visual }));
  }
  if (l === 2) qs.push(() => int(t.total, items.reduce((s, i) => s + i[2], 0), { visual }));
  return pick(l === 2 ? qs.slice(2) : qs)();
}

const FRUIT_TEXT = {
  count: (x) => `Hur många ${x} finns det?`,
  most: "Vilken frukt finns det flest av?",
  more: (hi, lo) => `Hur många fler ${hi} än ${lo} finns det?`,
  total: "Hur många frukter finns det sammanlagt?",
};
const PET_TEXT = {
  count: (x) => `Hur många elever valde ${x}?`,
  most: "Vilket djur valde flest elever?",
  more: (hi, lo) => `Hur många fler elever valde ${hi} än ${lo}?`,
  total: "Hur många elever svarade sammanlagt?",
};

const statistik = [
  { id: "stapel", label: "Stapeldiagram 📊", gen(l) {
    const [max, step] = [[5, 1], [10, 1], [20, 2]][l];
    const vals = shuffle(Array.from({ length: max / step }, (_, i) => (i + 1) * step)).slice(0, 4);
    const items = FRUITS.map(([icon, label], i) => [icon, label, vals[i]]);
    return readData(l, items, () => V.barChart(items, max, step), FRUIT_TEXT);
  }},
  { id: "tabell", label: "Tabeller", gen(l) {
    const max = [6, 12, 25][l];
    const vals = shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, 4);
    const items = PETS.map(([icon, label], i) => [icon, label, vals[i]]);
    return readData(l, items, () => V.table([["Favoritdjur", "Antal elever"], ...items.map((i) => [`${i[0]} ${i[1]}`, i[2]])]), PET_TEXT);
  }},
  { id: "sortera", label: "Sortera", gen(l) {
    const n = l === 2 ? 5 : 4;
    const nums = distinct(n, () => rand(0, [20, 100, 1000][l]));
    const sorted = [...nums].sort((a, b) => a - b), k = rand(2, n - 1);
    return int(`Sortera talen från minst till störst:\n${nums.join(", ")}\nVilket tal hamnar på plats ${k}?`, sorted[k - 1]);
  }},
];

// ---------- Problemlösning ----------
const problem = [
  { id: "vardag", label: "Vardagsproblem", gen(l) {
    const n = pick(NAMES), t = pick(THINGS);
    if (l === 0) {
      const a = rand(1, 8), b = rand(1, 10 - a);
      return chance() ? int(`${n} har ${a} ${t} och får ${b} till. Hur många ${t} har ${n} nu?`, a + b)
                      : int(`${n} har ${a + b} ${t} och ger bort ${b}. Hur många ${t} är kvar?`, a);
    }
    if (l === 1) {
      const a = rand(2, 5), b = rand(2, 5);
      return pick([
        () => int(`Det finns ${a} påsar med ${b} ${t} i varje. Hur många ${t} är det totalt?`, a * b),
        () => int(`${n} delar ${a * b} ${t} lika mellan ${a} kompisar. Hur många får var och en?`, b),
        () => { const x = rand(10, 40), y = rand(5, 20); return int(`${n} har ${x} kr och får ${y} kr till. Hur många kronor har ${n} nu?`, x + y, { unit: "kr" }); },
      ])();
    }
    const money = rand(5, 10) * 10, p1 = rand(1, 3) * 10, p2 = rand(1, (money - p1) / 10 - 1) * 5;
    return pick([
      () => int(`${n} har ${money} kr och köper en glass för ${p1} kr och en tidning för ${p2} kr. Hur mycket pengar har ${n} kvar?`, money - p1 - p2, { unit: "kr" }),
      () => { const a = rand(2, 4), b = rand(3, 6), c = rand(1, 5); return int(`${a} barn har ${b} ${t} var. Sedan hittar de ${c} till. Hur många ${t} har de tillsammans?`, a * b + c); },
    ])();
  }},
];

export const LAG = {
  id: "lag", label: "Lågstadiet", sub: "åk 1–3",
  areas: [
    { id: "tal", label: "Tal 🔢", topics: tal },
    { id: "rakning", label: "Räkning ➕", topics: rakning },
    { id: "algebra", label: "Algebra 🧩", topics: algebra },
    { id: "geometri", label: "Geometri 📐", topics: geometri },
    { id: "statistik", label: "Statistik 📊", topics: statistik },
    { id: "problem", label: "Problemlösning 💡", topics: problem },
  ],
};

