// Mellanstadiet (åk 4–6), Lgr22. Each topic: { id, label, gen(level) } -> question (see CLAUDE.md).
import { rand, pick, chance, shuffle, gcd, fmt, lin, int, dec, frac, time, pair, choice, distinct, NAMES } from "./helpers.js";
import * as V from "../visuals.js";

// ---------- Tal ----------
const tal = [
  { id: "decimal", label: "Decimaltal", gen(l) {
    if (l === 0) {
      return chance() ? (() => { const t = rand(1, 9); return dec(`Skriv ${t} tiondelar som decimaltal.`, t / 10); })()
                      : (() => { const h = rand(1, 99); return dec(`Skriv ${h} hundradelar som decimaltal.`, h / 100); })();
    }
    if (l === 1) {
      const vals = distinct(4, () => pick([rand(1, 9) / 10, rand(1, 9) / 100, rand(11, 99) / 100]));
      const big = chance(), ans = big ? Math.max(...vals) : Math.min(...vals);
      return choice(`Vilket tal är ${big ? "störst" : "minst"}?`, fmt(ans), vals.map(fmt));
    }
    let n; do { n = rand(101, 999); } while (n % 10 === 0);
    return dec(`Avrunda ${fmt(n / 100)} till en decimal.`, Math.round(n / 10) / 10);
  }},
  { id: "brak", label: "Bråk", gen(l) {
    if (l === 0) { const d = pick([2, 3, 4, 5, 10]), k = rand(1, 10); return int(`Hur mycket är 1/${d} av ${d * k}?`, k); }
    if (l === 1) {
      let n, d; do { d = rand(3, 9); n = rand(1, d - 1); } while (gcd(n, d) !== 1);
      const k = rand(2, 5);
      return frac(`Förkorta ${n * k}/${d * k} så långt det går.`, n, d, { simplest: true });
    }
    if (chance()) {
      const d = rand(4, 12), a = rand(1, d - 2), b = rand(1, d - a);
      return frac(`${a}/${d} + ${b}/${d} = ?`, a + b, d);
    }
    const d = pick([3, 4, 5]), n = rand(2, d - 1), k = rand(2, 10);
    return int(`Hur mycket är ${n}/${d} av ${d * k}?`, n * k);
  }},
  { id: "procent", label: "Procent %", gen(l) {
    const base = (p) => 100 / gcd(p, 100);
    if (l <= 1) {
      const p = pick(l === 0 ? [50, 25, 10] : [20, 75, 5, 30, 40]), b = base(p) * rand(1, l === 0 ? 20 : 30);
      return int(`Hur mycket är ${p} % av ${fmt(b)}?`, (p * b) / 100);
    }
    const p = pick([5, 10, 20, 25, 40, 50, 75]), b = base(p) * rand(1, 20);
    return int(`Hur många procent är ${fmt((p * b) / 100)} av ${fmt(b)}?`, p, { unit: "%" });
  }},
  { id: "bdp", label: "Bråk, decimal, procent", gen(l) {
    if (l === 0) { const [f, p] = pick([["1/2", 50], ["1/4", 25], ["3/4", 75], ["1/10", 10], ["1/5", 20], ["2/5", 40]]); return int(`Hur många procent är ${f}?`, p, { unit: "%" }); }
    if (l === 1) { const n = rand(1, 99); return int(`Skriv ${fmt(n / 100)} i procent.`, n, { unit: "%" }); }
    const d = pick([2, 4, 5, 10, 20, 25]), n = rand(1, d - 1);
    return dec(`Skriv ${n}/${d} som decimaltal.`, n / d);
  }},
  { id: "negativa", label: "Negativa tal", gen(l) {
    if (l === 0) {
      const nums = distinct(4, () => rand(-10, 10)), big = chance(), ans = big ? Math.max(...nums) : Math.min(...nums);
      return choice(`Vilket tal är ${big ? "störst" : "minst"}?`, fmt(ans), nums.map(fmt));
    }
    if (l === 1) {
      const t = rand(-10, -1), c = rand(2, 12), warm = chance();
      return int(`Termometern visar ${fmt(t)} grader. Det blir ${c} grader ${warm ? "varmare" : "kallare"}. Vad visar termometern nu?`,
        warm ? t + c : t - c, { signed: true, unit: "°" });
    }
    const a = rand(-10, 10), b = rand(1, 10);
    return pick([
      () => int(`${fmt(a)} − ${b} = ?`, a - b, { signed: true }),
      () => int(`${fmt(a)} + (−${b}) = ?`, a - b, { signed: true }),
      () => int(`${fmt(a)} − (−${b}) = ?`, a + b, { signed: true }),
    ])();
  }},
  { id: "avrunda", label: "Avrundning", gen(l) {
    const [unit, step, min, max] = [["tiotal", 10, 11, 999], ["hundratal", 100, 101, 9999], ["tusental", 1000, 1001, 99999]][l];
    let n; do { n = rand(min, max); } while (n % step === 0);
    return int(`Avrunda ${fmt(n)} till närmaste ${unit}.`, Math.round(n / step) * step);
  }},
];

// ---------- Räkning ----------
const rakning = [
  { id: "tabell", label: "Multiplikations-tabellen", gen(l) {
    const a = l === 0 ? rand(2, 5) : l === 1 ? rand(6, 9) : rand(2, 12), b = rand(2, l === 2 ? 12 : 10);
    return int(`${a} · ${b} = ?`, a * b);
  }},
  { id: "decimalrakning", label: "Räkna med decimaltal", gen(l) {
    // work in hundredths to avoid floating point errors
    let a, b;
    if (l === 0) { a = rand(1, 8) * 10; b = rand(1, 9 - a / 10) * 10; }
    else if (l === 1) { a = rand(10, 99) * 10; b = rand(10, 99) * 10; }
    else { a = rand(100, 999); b = rand(10, 99) * 10; }
    if (chance()) return dec(`${fmt(a / 100)} + ${fmt(b / 100)} = ?`, (a + b) / 100);
    if (b > a) [a, b] = [b, a];
    return dec(`${fmt(a / 100)} − ${fmt(b / 100)} = ?`, (a - b) / 100);
  }},
  { id: "tiopotens", label: "Gånger och delat med 10, 100, 1000", gen(l) {
    if (l === 0) { const n = rand(1, 99) / 10, m = pick([10, 100]); return dec(`${fmt(n)} · ${m} = ?`, n * m); }
    if (l === 1) { const n = rand(1, 999), m = pick([10, 100]); return dec(`${n} / ${m} = ?`, n / m); }
    const n = rand(1, 999) / 1000, m = 1000;
    return chance() ? dec(`${fmt(n)} · ${m} = ?`, n * m) : (() => { const k = rand(1, 99); return dec(`${k} / ${m} = ?`, k / m); })();
  }},
  { id: "overslag", label: "Överslag och rimlighet", gen(l) {
    if (l === 0) {
      const a = rand(1, 9) * 100 + rand(-4, 4), b = rand(1, 9) * 100 + rand(-4, 4), est = Math.round(a / 100) * 100 + Math.round(b / 100) * 100;
      return choice(`Ungefär hur mycket är ${a} + ${b}?`, fmt(est), [est - 100, est + 100, est + 200, est / 10].map(fmt));
    }
    if (l === 1) {
      const ra = rand(2, 9) * 10, rb = rand(2, 9) * 10, a = ra + pick([-1, 1, -2, 2]), b = rb + pick([-1, 1]);
      const est = ra * rb;
      return choice(`Ungefär hur mycket är ${a} · ${b}?`, fmt(est), [est / 10, est * 10, est * 100].map(fmt));
    }
    const d = rand(2, 9) * 10, q = rand(2, 9) * 100, a = d * q + rand(-30, 30), b = d + pick([-1, 1]);
    return choice(`Ungefär hur mycket är ${fmt(a)} / ${b}?`, fmt(q), [q / 10, q * 10, q * 2].map(fmt));
  }},
];

// ---------- Algebra ----------
const algebra = [
  { id: "ekvation", label: "Ekvationer (x)", gen(l) {
    const x = rand(1, 12);
    if (l === 0) { const a = rand(1, 20); return int(`x + ${a} = ${x + a}\nVad är x?`, x); }
    if (l === 1) { const a = rand(2, 9); return int(`${a}x = ${a * x}\nVad är x?`, x); }
    const a = rand(2, 9), b = rand(1, 20);
    return int(`${lin(a, b)} = ${a * x + b}\nVad är x?`, x);
  }},
  { id: "uttryck", label: "Uttryck", gen(l) {
    if (l === 0) { const a = rand(1, 20), b = rand(1, 20); return int(`Vad är a + ${b} om a = ${a}?`, a + b); }
    if (l === 1) { const k = rand(2, 9), m = rand(1, 10), a = rand(1, 10); return int(`Vad är ${k}a + ${m} om a = ${a}?`, k * a + m); }
    const p = rand(2, 5), q = rand(2, 5), x = rand(1, 10), y = rand(1, 10);
    return int(`Vad är ${p}x + ${q}y om x = ${x} och y = ${y}?`, p * x + q * y);
  }},
  { id: "monster", label: "Mönster", gen(l) {
    const s = rand(3, 10), d = rand(2, 9);
    const seq = [0, 1, 2, 3].map((i) => s + i * d);
    if (l === 0) return int(`${seq.join(", ")}, ?\nVilket tal kommer sedan?`, s + 4 * d);
    if (l === 1) { const n = rand(6, 12); return int(`${seq.join(", ")} …\nVilket tal står på plats ${n}?`, s + (n - 1) * d); }
    const n = rand(10, 50);
    return int(`Figur 1 har ${s} stickor, figur 2 har ${s + d}, figur 3 har ${s + 2 * d}.\nHur många stickor har figur ${n}?`, s + (n - 1) * d);
  }},
];

// ---------- Geometri ----------
const geometri = [
  { id: "omkrets", label: "Omkrets", gen(l) {
    if (l <= 1) {
      const w = rand(2, l === 0 ? 9 : 20), h = rand(2, l === 0 ? 6 : 12), u = l === 0 ? "cm" : pick(["cm", "m"]);
      return int("Hur stor är omkretsen?", 2 * (w + h), { unit: u, visual: () => V.rect(w, h, u) });
    }
    if (chance()) { const s = rand(2, 25); return int(`En kvadrat har omkretsen ${4 * s} cm. Hur lång är en sida?`, s, { unit: "cm" }); }
    const w = rand(3, 20), h = rand(2, 15);
    return int(`En rektangel har omkretsen ${2 * (w + h)} cm. Ena sidan är ${w} cm. Hur lång är den andra sidan?`, h, { unit: "cm" });
  }},
  { id: "area", label: "Area", gen(l) {
    if (l === 0) { const w = rand(2, 10), h = rand(2, 8); return int("Hur stor är arean?", w * h, { unit: "cm²", visual: () => V.rect(w, h, "cm") }); }
    if (l === 1) {
      let b, h; do { b = rand(2, 14); h = rand(2, 10); } while ((b * h) % 2);
      return int("Hur stor är triangelns area?", (b * h) / 2, { unit: "cm²", visual: () => V.triangle(b, h, "cm") });
    }
    const w = rand(3, 12), h = rand(3, 12);
    return int(`En rektangel har arean ${w * h} cm². Ena sidan är ${w} cm. Hur lång är den andra sidan?`, h, { unit: "cm" });
  }},
  { id: "vinklar", label: "Vinklar", gen(l) {
    if (l === 0) {
      const [type, deg] = pick([["spetsig", rand(2, 8) * 10], ["rät", 90], ["trubbig", rand(10, 16) * 10]]);
      return choice("Vilken sorts vinkel är det?", type, ["spetsig", "rät", "trubbig"], { visual: () => V.angle(deg) });
    }
    if (l === 1) { const a = rand(3, 10) * 10, b = rand(3, 16 - a / 10) * 10; return int(`Två vinklar i en triangel är ${a}° och ${b}°. Hur stor är den tredje vinkeln?`, 180 - a - b, { unit: "°" }); }
    if (chance()) { const a = rand(20, 160); return int(`Två vinklar bildar tillsammans en rak vinkel (180°). Den ena är ${a}°. Hur stor är den andra?`, 180 - a, { unit: "°" }); }
    const a = rand(60, 120), b = rand(60, 120), c = rand(60, 110);
    return int(`En fyrhörning har vinklarna ${a}°, ${b}° och ${c}°. Hur stor är den fjärde vinkeln?`, 360 - a - b - c, { unit: "°" });
  }},
  { id: "skala", label: "Skala", gen(l) {
    const n = rand(2, 9);
    if (l === 0) return int(`Skala 1:10. En sak är ${n} cm på bilden. Hur lång är den i verkligheten?`, n * 10, { unit: "cm" });
    if (l === 1) return int(`Ritningen har skala 1:100. Ett rum är ${n} cm på ritningen. Hur långt är det i verkligheten?`, n, { unit: "m" });
    return chance() ? int(`Kartan har skala 1:50 000. Avståndet är ${2 * n} cm på kartan. Hur långt är det i verkligheten?`, n, { unit: "km" })
                    : int(`En bild av en myra har skala 5:1. Myran är ${n} mm i verkligheten. Hur lång är den på bilden?`, 5 * n, { unit: "mm" });
  }},
  { id: "koordinat", label: "Koordinatsystem", gen(l) {
    if (l === 0) { const x = rand(1, 8), y = rand(1, 8); return pair("Vilka koordinater har punkten?", x, y, { visual: () => V.grid({ min: 0, max: 8, points: [{ x, y }] }) }); }
    if (l === 1) {
      const pts = distinct(4, () => `${rand(1, 8)},${rand(1, 8)}`).map((s, i) => { const [x, y] = s.split(",").map(Number); return { x, y, label: "ABCD"[i] }; });
      const t = pick(pts);
      return choice(`Vilken punkt har koordinaterna (${t.x}, ${t.y})?`, t.label, ["A", "B", "C", "D"], { visual: () => V.grid({ min: 0, max: 8, points: pts }) });
    }
    let x, y; do { x = rand(-5, 5); y = rand(-5, 5); } while (x >= 0 && y >= 0);
    return pair("Vilka koordinater har punkten?", x, y, { signed: true, visual: () => V.grid({ min: -5, max: 5, points: [{ x, y }] }) });
  }},
];

// ---------- Statistik & sannolikhet ----------
function withMean(n, range) {
  for (;;) {
    const m = rand(2, range - 2), vals = Array.from({ length: n - 1 }, () => rand(1, range));
    const last = n * m - vals.reduce((a, b) => a + b, 0);
    if (last >= 1 && last <= range) return { vals: shuffle([...vals, last]), mean: m };
  }
}

const statistik = [
  { id: "medel", label: "Medelvärde", gen(l) {
    const { vals, mean } = withMean([3, 4, 5][l], [10, 20, 50][l]);
    return int(`Vad är medelvärdet av ${vals.join(", ")}?`, mean);
  }},
  { id: "median", label: "Median", gen(l) {
    if (l < 2) { const vals = distinct([5, 7][l], () => rand(1, [20, 50][l])); const s = [...vals].sort((a, b) => a - b); return int(`Vad är medianen av ${vals.join(", ")}?`, s[s.length >> 1]); }
    for (;;) {
      const vals = distinct(6, () => rand(1, 40)), s = [...vals].sort((a, b) => a - b);
      if ((s[2] + s[3]) % 2 === 0) return int(`Vad är medianen av ${vals.join(", ")}?`, (s[2] + s[3]) / 2);
    }
  }},
  { id: "typvarde", label: "Typvärde", gen(l) {
    const mode = rand(1, 20), others = distinct(l + 3, () => rand(1, 20)).filter((v) => v !== mode);
    const vals = [mode, mode, mode, ...others, ...(l >= 1 ? others.slice(0, l) : [])];
    return int(`Vad är typvärdet av ${shuffle(vals).join(", ")}?`, mode);
  }},
  { id: "sannolikhet", label: "Sannolikhet 🎲", gen(l) {
    if (l === 0) {
      const [what, n] = pick([["en sexa", 1], ["ett jämnt tal", 3], ["ett tal större än 4", 2], ["en etta eller en tvåa", 2], ["en femma", 1]]);
      return frac(`Du kastar en vanlig tärning. Vad är sannolikheten att få ${what}?\nSvara i bråkform.`, n, 6);
    }
    const r = rand(1, 6), b = rand(1, 6), g = rand(1, 6), tot = r + b + (l === 2 ? g : 0);
    const bag = l === 2 ? `${r} röda, ${b} blå och ${g} gröna` : `${r} röda och ${b} blå`;
    if (l === 2 && chance()) return frac(`En påse har ${bag} kulor. Du tar en kula utan att titta. Vad är sannolikheten att den INTE är röd?\nSvara i bråkform.`, tot - r, tot);
    return frac(`En påse har ${bag} kulor. Du tar en kula utan att titta. Vad är sannolikheten att den är röd?\nSvara i bråkform.`, r, tot);
  }},
  { id: "diagram", label: "Diagram 📊", gen(l) {
    const vals = shuffle([10, 20, 30, 40, 50, 60, 70, 80, 90]).slice(0, 4);
    const items = [["⚽", "Fotboll"], ["🏊", "Simning"], ["🎮", "Gaming"], ["🎨", "Teckning"]].map(([i, t], k) => [i, t, vals[k]]);
    const visual = () => V.barChart(items, 100, 10);
    const [a, b] = shuffle(items);
    if (l === 0) return int(`Hur många elever valde ${a[1].toLowerCase()}?`, a[2], { visual });
    if (l === 1) { const [hi, lo] = a[2] > b[2] ? [a, b] : [b, a]; return int(`Hur många fler valde ${hi[1].toLowerCase()} än ${lo[1].toLowerCase()}?`, hi[2] - lo[2], { visual }); }
    const total = vals.reduce((x, y) => x + y, 0);
    return total % 4 === 0 ? int("Vad är medelvärdet av staplarna?", total / 4, { visual })
                           : int("Hur många elever svarade sammanlagt?", total, { visual });
  }},
];

// ---------- Samband & förändring ----------
const samband = [
  { id: "proportionalitet", label: "Proportionalitet", gen(l) {
    if (l === 0) { const p = rand(2, 20), n = rand(2, 9); return int(`En glass kostar ${p} kr. Vad kostar ${n} glassar?`, p * n, { unit: "kr" }); }
    if (l === 1) { const p = rand(2, 15), a = rand(2, 5), b = rand(6, 10); return int(`${a} äpplen kostar ${p * a} kr. Vad kostar ${b} äpplen?`, p * b, { unit: "kr" }); }
    const v = rand(4, 12) * 10, a = rand(2, 4), b = rand(5, 8);
    return int(`En bil kör ${v * a} km på ${a} timmar. Hur långt kör den på ${b} timmar med samma fart?`, v * b, { unit: "km" });
  }},
  { id: "tabellgraf", label: "Tabeller och grafer", gen(l) {
    const k = rand(2, l === 2 ? 3 : 6), m = l === 1 ? rand(1, 9) : 0;
    if (l < 2) {
      const x = rand(5, 10);
      return int(`Tabellen visar ett samband. Vad är y när x = ${x}?`, k * x + m,
        { visual: () => V.table([["x", 1, 2, 3, 4], ["y", ...[1, 2, 3, 4].map((v) => k * v + m)]], true) });
    }
    const x = rand(1, Math.floor(10 / k));
    return int(`Grafen visar ett proportionellt samband. Vad är y när x = ${x}?`, k * x, { visual: () => V.grid({ min: 0, max: 10, line: { k, m: 0 } }) });
  }},
];

// ---------- Problemlösning ----------
const problem = [
  { id: "flersteg", label: "Problem i flera steg", gen(l) {
    const n = pick(NAMES);
    if (l === 0) {
      const t = rand(6, 12) * 10, p = rand(3, 6) * 10, k = rand(2, 4);
      return int(`En biobiljett kostar ${t} kr och popcorn kostar ${p} kr. ${k} kompisar köper var sin biljett och var sitt popcorn. Hur mycket betalar de tillsammans?`, k * (t + p), { unit: "kr" });
    }
    if (l === 1) {
      const p = rand(5, 15) * 10 - 1, k = rand(2, 4), m = 500;
      return int(`${n} har ${m} kr och köper ${k} böcker som kostar ${p} kr styck. Hur mycket pengar har ${n} kvar?`, m - k * p, { unit: "kr" });
    }
    const h = rand(8, 17), mi = rand(0, 11) * 5, d = rand(4, 16) * 5, end = h * 60 + mi + d;
    return time(`Bussen går klockan ${h}:${String(mi).padStart(2, "0")} och resan tar ${d} minuter. Vilken tid är bussen framme?`, Math.floor(end / 60), end % 60);
  }},
];

export const MELLAN = {
  id: "mellan", label: "Mellanstadiet", sub: "åk 4–6",
  areas: [
    { id: "tal", label: "Tal 🔢", topics: tal },
    { id: "rakning", label: "Räkning ➕", topics: rakning },
    { id: "algebra", label: "Algebra 🧩", topics: algebra },
    { id: "geometri", label: "Geometri 📐", topics: geometri },
    { id: "statistik", label: "Statistik & sannolikhet 📊", topics: statistik },
    { id: "samband", label: "Samband & förändring 📈", topics: samband },
    { id: "problem", label: "Problemlösning 💡", topics: problem },
  ],
};

