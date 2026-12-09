// Högstadiet (åk 7–9), Lgr22. Each topic: { id, label, gen(level) } -> question (see CLAUDE.md).
import { rand, pick, chance, shuffle, fmt, par, sup, lin, lin2, int, dec, frac, pair, choice, distinct, NAMES } from "./helpers.js";
import * as V from "../visuals.js";

// ---------- Tal ----------
const tal = [
  { id: "potenser", label: "Potenser", gen(l) {
    if (l === 0) { const b = rand(2, 5), e = rand(2, b === 2 ? 6 : 3); return int(`${b}${sup(e)} = ?`, b ** e); }
    if (l === 1) {
      return chance() ? (() => { const e = rand(2, 6); return int(`10${sup(e)} = ?`, 10 ** e); })()
                      : (() => { const b = -rand(2, 4), e = rand(2, 3); return int(`(${fmt(b)})${sup(e)} = ?`, b ** e, { signed: true }); })();
    }
    const b = rand(2, 9), m = rand(2, 6), n = rand(2, 5);
    return pick([
      () => int(`${b}${sup(m)} · ${b}${sup(n)} = ${b}ˣ\nVad är x?`, m + n),
      () => int(`${b}${sup(m + n)} / ${b}${sup(n)} = ${b}ˣ\nVad är x?`, m),
      () => int(`(${b}${sup(m)})${sup(n)} = ${b}ˣ\nVad är x?`, m * n),
    ])();
  }},
  { id: "rotter", label: "Kvadratrötter √", gen(l) {
    if (l < 2) { const n = l === 0 ? rand(1, 10) : rand(11, 20); return int(`√${n * n} = ?`, n); }
    let n; do { n = rand(5, 99); } while (Number.isInteger(Math.sqrt(n)));
    const lo = Math.floor(Math.sqrt(n));
    return choice(`Mellan vilka heltal ligger √${n}?`, `${lo} och ${lo + 1}`, [`${lo - 1} och ${lo}`, `${lo + 1} och ${lo + 2}`, `${lo - 2} och ${lo - 1}`].filter((s) => !s.startsWith("0") && !s.startsWith("-")));
  }},
  { id: "grundpotens", label: "Grundpotensform", gen(l) {
    if (l === 0) { const a = rand(2, 9), e = rand(2, 6); return int(`${fmt(a * 10 ** e)} = ${a} · 10ˣ\nVad är x?`, e); }
    let mm; do { mm = rand(11, 99); } while (mm % 10 === 0);
    const m = `${Math.floor(mm / 10)},${mm % 10}`;
    if (l === 1) { const e = rand(3, 7); return int(`${fmt(+`${mm}${"0".repeat(e - 1)}`)} = ${m} · 10ˣ\nVad är x?`, e); }
    const e = rand(2, 5);
    return int(`0,${"0".repeat(e - 1)}${mm} = ${m} · 10ˣ\nVad är x?`, -e, { signed: true });
  }},
  { id: "prioritering", label: "Räkneordning och negativa tal", gen(l) {
    if (l === 0) { const a = rand(1, 20), b = rand(2, 9), c = rand(2, 9); return chance() ? int(`${a} + ${b} · ${c} = ?`, a + b * c) : int(`(${a} + ${b}) · ${c} = ?`, (a + b) * c); }
    if (l === 1) { const a = -rand(2, 9), b = -rand(2, 9), c = rand(-10, 10); return int(`${par(a)} · ${par(b)} + ${par(c)} = ?`, a * b + c, { signed: true }); }
    const a = rand(5, 30), b = rand(2, 6), c = rand(1, 9), d = rand(1, 9);
    return int(`${a} − ${b} · (${c} − ${d}) = ?`, a - b * (c - d), { signed: true });
  }},
];

// ---------- Algebra ----------
const algebra = [
  { id: "ekvation", label: "Ekvationer", gen(l) {
    const x = l === 2 ? rand(-9, 9) : rand(1, 12);
    if (l === 0) { const a = rand(2, 9), b = rand(1, 20); return int(`${lin(a, -b)} = ${a * x - b}\nVad är x?`, x, { signed: true }); }
    if (l === 1) {
      const c = rand(2, 5), a = c + rand(1, 5), b = rand(-10, 10), d = (a - c) * x + b;
      return int(`${lin(a, b)} = ${lin(c, d)}\nVad är x?`, x, { signed: true });
    }
    const k = rand(2, 5), m = rand(1, 6), c = rand(1, k - 1), d = k * (x + m) - c * x;
    return int(`${k}(x + ${m}) = ${lin(c, d)}\nVad är x?`, x, { signed: true });
  }},
  { id: "system", label: "Ekvationssystem", gen(l) {
    const x = l === 2 ? rand(-5, 5) : rand(1, 9), y = l === 2 ? rand(-5, 5) : rand(1, 9);
    let eqs;
    if (l === 0) eqs = [`x + y = ${x + y}`, `x − y = ${fmt(x - y)}`];
    else if (l === 1) { const k = rand(2, 4), yy = k * x; return pair(`Lös ekvationssystemet:\ny = ${k}x\nx + y = ${x + yy}\nSvara som x, y`, x, yy); }
    else {
      let a1, b1, a2, b2;
      do { a1 = rand(1, 4); b1 = rand(1, 4); a2 = rand(1, 3); b2 = -rand(1, 3); } while (a1 * b2 - a2 * b1 === 0);
      eqs = [`${lin2(a1, b1)} = ${fmt(a1 * x + b1 * y)}`, `${lin2(a2, b2)} = ${fmt(a2 * x + b2 * y)}`];
    }
    return pair(`Lös ekvationssystemet:\n${eqs.join("\n")}\nSvara som x, y`, x, y, { signed: l === 2 || x - y < 0 });
  }},
  { id: "forenkla", label: "Förenkla uttryck", gen(l) {
    if (l === 0) {
      const a = rand(2, 9), b = rand(1, 9), c = rand(1, a + b - 1);
      return choice(`Förenkla: ${a}x + ${b}x − ${c}x`, lin(a + b - c, 0), [lin(a + b + c, 0), lin(a - b - c || 1, 0), `${a + b - c}x²`, lin(a + b - c + 1, 0)]);
    }
    if (l === 1) {
      const a = rand(2, 6), b = rand(1, 9), c = rand(1, a - 1 || 1);
      return choice(`Förenkla: ${a}(x + ${b}) − ${lin(c, 0)}`, lin(a - c, a * b), [lin(a - c, b), lin(a + c, a * b), lin(a - c, a + b), lin(a, a * b - c)]);
    }
    const a = rand(2, 4), b = rand(2, 5), c = rand(1, 5), d = rand(1, a * b - 1), e = rand(1, 9);
    return choice(`Förenkla: ${a}(${lin(b, -c)}) − (${lin(d, -e)})`, lin(a * b - d, -a * c + e),
      [lin(a * b - d, -a * c - e), lin(a * b + d, -a * c + e), lin(a * b - d, -c + e), lin(b - d, -a * c + e)]);
  }},
  { id: "formler", label: "Formler", gen(l) {
    if (l === 0) { const b = rand(2, 15), h = rand(2, 12); return int(`Formeln för en rektangels area är A = b · h.\nBeräkna A när b = ${b} och h = ${h}.`, b * h); }
    if (l === 1) {
      let b, h; do { b = rand(2, 20); h = rand(2, 15); } while ((b * h) % 2);
      return int(`Formeln för en triangels area är A = b · h / 2.\nBeräkna A när b = ${b} och h = ${h}.`, (b * h) / 2);
    }
    return chance() ? (() => { const v = rand(3, 12) * 10, t = rand(2, 5); return int(`Sträcka = fart · tid (s = v · t).\nEn bil kör s = ${v * t} km på t = ${t} h. Vad är farten v?`, v, { unit: "km/h" }); })()
                    : (() => { const c = rand(-4, 8) * 5; return int(`Formeln F = 1,8 · C + 32 räknar om Celsius till Fahrenheit.\nVad är F när C = ${fmt(c)}?`, Math.round(1.8 * c + 32), { signed: true }); })();
  }},
];

// ---------- Funktioner ----------
const LINE = (k, m) => `y = ${lin(k, m)}`;

const funktioner = [
  { id: "linjar", label: "Linjära funktioner y = kx + m", gen(l) {
    const k = pick([-3, -2, -1, 1, 2, 3, 4]), m = rand(-5, 5);
    if (l === 0) { const x = rand(-5, 6); return int(`${LINE(k, m)}\nVad är y när x = ${fmt(x)}?`, k * x + m, { signed: true }); }
    if (l === 1) return chance() ? int(`${LINE(k, m || 1)}\nVad är k-värdet?`, k, { signed: true }) : int(`${LINE(k, m || 1)}\nVad är m-värdet?`, m || 1, { signed: true });
    const kk = pick([-2, -1, 1, 2]), mm = rand(-3, 3);
    return choice("Vilken funktion visar grafen?", LINE(kk, mm),
      [LINE(kk, -mm || mm + 1), LINE(-kk, mm), LINE(kk, mm + 1), LINE(kk * 2, mm)],
      { visual: () => V.grid({ min: -5, max: 5, line: { k: kk, m: mm } }) });
  }},
  { id: "forandringsfaktor", label: "Förändringsfaktor", gen(l) {
    if (l === 0) {
      const p = rand(1, 19) * 5;
      return chance() ? dec(`Ett pris ökar med ${p} %. Vad är förändringsfaktorn?`, 1 + p / 100) : dec(`Ett pris minskar med ${p} %. Vad är förändringsfaktorn?`, 1 - p / 100);
    }
    if (l === 1) { const p = pick([10, 20, 25, 50]), b = rand(2, 20) * 20; return int(`En vara kostar ${b} kr och priset höjs med ${p} %. Vad blir det nya priset?`, (b * (100 + p)) / 100, { unit: "kr" }); }
    return chance() ? (() => { const p = rand(1, 19) * 5; return int(`Förändringsfaktorn är ${fmt(1 - p / 100)}. Hur många procent har priset minskat?`, p, { unit: "%" }); })()
                    : (() => { const p = pick([10, 20, 30]); return dec(`Ett pris höjs med ${p} % två år i rad. Vad är den totala förändringsfaktorn?`, (1 + p / 100) ** 2); })();
  }},
  { id: "procentforandring", label: "Procentuell förändring", gen(l) {
    const p = pick([10, 20, 25, 40, 50]), b = rand(2, 25) * 20; // b·p/100 is always whole
    if (l === 0) return int(`Ett pris ökar från ${b} kr till ${(b * (100 + p)) / 100} kr. Hur många procent är ökningen?`, p, { unit: "%" });
    if (l === 1) return int(`Ett pris sänks från ${b} kr till ${(b * (100 - p)) / 100} kr. Hur många procent är sänkningen?`, p, { unit: "%" });
    return int(`Efter ${p} % rabatt kostar en jacka ${(b * (100 - p)) / 100} kr. Vad var det ordinarie priset?`, b, { unit: "kr" });
  }},
];

// ---------- Geometri ----------
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15]];

const geometri = [
  { id: "pythagoras", label: "Pythagoras sats", gen(l) {
    const [a, b, c] = pick(TRIPLES);
    if (l === 0) return int("Hur lång är hypotenusan?", c, { unit: "cm", visual: () => V.rightTriangle(`${a} cm`, `${b} cm`, "?") });
    if (l === 1) return int("Hur lång är den okända kateten?", b, { unit: "cm", visual: () => V.rightTriangle(`${a} cm`, "?", `${c} cm`) });
    const yes = chance(), cc = yes ? c : c + 1;
    return choice(`En triangel har sidorna ${a} cm, ${b} cm och ${cc} cm. Är den rätvinklig?`, yes ? "Ja" : "Nej", ["Ja", "Nej"]);
  }},
  { id: "cirkel", label: "Cirkelns omkrets och area (π)", gen(l) {
    const r = rand(2, 10), tol = 0.6;
    if (l === 0) return dec(`En cirkel har radien ${r} cm. Hur stor är omkretsen?\nAvrunda till hela cm.`, 2 * Math.PI * r, { tol, unit: "cm" });
    if (l === 1) return dec(`En cirkel har radien ${r} cm. Hur stor är arean?\nAvrunda till hela cm².`, Math.PI * r * r, { tol, unit: "cm²" });
    const d = 2 * r;
    return dec(`En cirkel har diametern ${d} cm. Hur stor är arean?\nAvrunda till hela cm².`, Math.PI * r * r, { tol, unit: "cm²" });
  }},
  { id: "volym", label: "Volym", gen(l) {
    if (l === 0) {
      return chance() ? (() => { const s = rand(2, 6); return int(`En kub har sidan ${s} cm. Hur stor är volymen?`, s ** 3, { unit: "cm³", visual: () => V.shape("kub") }); })()
                      : (() => { const n = rand(2, 9); return int(`${n} liter = ? dm³`, n, { unit: "dm³" }); })();
    }
    if (l === 1) { const a = rand(2, 10), b = rand(2, 8), c = rand(2, 6); return int(`Ett rätblock är ${a} cm långt, ${b} cm brett och ${c} cm högt. Hur stor är volymen?`, a * b * c, { unit: "cm³", visual: () => V.shape("rätblock") }); }
    const r = rand(2, 6), h = rand(3, 12);
    return dec(`En cylinder har radien ${r} cm och höjden ${h} cm. Hur stor är volymen?\nAvrunda till hela cm³.`, Math.PI * r * r * h, { tol: 0.6, unit: "cm³", visual: () => V.shape("cylinder") });
  }},
  { id: "likformighet", label: "Likformighet och skala", gen(l) {
    const [a, b, c] = pick(TRIPLES);
    if (l === 0) { const k = rand(2, 4); return int(`Triangel A har sidorna ${a}, ${b} och ${c} cm. Triangel B är likformig med A och dess kortaste sida är ${a * k} cm. Hur lång är B:s längsta sida?`, c * k, { unit: "cm" }); }
    if (l === 1) {
      const [x, y, z] = pick([[6, 8, 10], [10, 24, 26], [12, 16, 20], [18, 24, 30]]);
      return int(`Triangel A har sidorna ${x}, ${y} och ${z} cm. Triangel B är likformig med A och dess kortaste sida är ${fmt(x * 1.5)} cm. Hur lång är B:s längsta sida?`, z * 1.5, { unit: "cm" });
    }
    const s1 = rand(2, 4), r = rand(3, 8), h1 = rand(1, 3);
    return int(`En ${h1} m hög pinne kastar en ${s1} m lång skugga. Samtidigt kastar ett träd en ${s1 * r} m lång skugga. Hur högt är trädet?`, h1 * r, { unit: "m" });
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
  { id: "lagesmatt", label: "Lägesmått", gen(l) {
    if (l === 0) { const vals = distinct(7, () => rand(1, 60)); const s = [...vals].sort((a, b) => a - b); return int(`Vad är medianen av ${vals.join(", ")}?`, s[3]); }
    if (l === 1) { const { vals, mean } = withMean(5, 40); return int(`Vad är medelvärdet av ${vals.join(", ")}?`, mean); }
    const { vals, mean } = withMean(4, 20);
    return int(`Medelvärdet av fyra tal är ${mean}. Tre av talen är ${vals.slice(0, 3).join(", ")}. Vilket är det fjärde talet?`, vals[3]);
  }},
  { id: "spridning", label: "Spridningsmått", gen(l) {
    if (l === 0) { const vals = distinct(6, () => rand(1, 50)); return int(`Vad är variationsbredden för ${vals.join(", ")}?`, Math.max(...vals) - Math.min(...vals)); }
    if (l === 1) { const vals = distinct(6, () => rand(-12, 8)); return int(`Temperaturen mättes en vecka: ${vals.map(fmt).join(", ")} grader. Vad är variationsbredden?`, Math.max(...vals) - Math.min(...vals), { unit: "°" }); }
    const vals = distinct(7, () => rand(1, 40)), s = [...vals].sort((a, b) => a - b);
    return int(`Vad är kvartilavståndet för ${vals.join(", ")}?\n(Sortera först. Kvartilerna är medianerna av den undre och övre halvan.)`, s[5] - s[1]);
  }},
  { id: "kombinatorik", label: "Kombinatorik", gen(l) {
    if (l === 0) { const a = rand(2, 6), b = rand(2, 6); return int(`${pick(NAMES)} har ${a} tröjor och ${b} byxor. Hur många olika kombinationer kan bildas?`, a * b); }
    if (l === 1) { const n = rand(3, 5); return int(`På hur många olika sätt kan ${n} personer ställa sig i en kö?`, [1, 1, 2, 6, 24, 120][n]); }
    return chance() ? (() => { const n = rand(2, 4); return int(`En kod består av ${n} siffror (0–9). Hur många olika koder finns det?`, 10 ** n); })()
                    : (() => { const n = rand(4, 10); return int(`En klubb med ${n} medlemmar ska välja en ordförande och en sekreterare. På hur många sätt kan det göras?`, n * (n - 1)); })();
  }},
  { id: "sannolikhet", label: "Sannolikhet 🎲", gen(l) {
    if (l === 0) return pick([
      () => frac("Du singlar två mynt. Vad är sannolikheten att båda blir krona?\nSvara i bråkform.", 1, 4),
      () => frac("Du kastar en tärning. Vad är sannolikheten att INTE få en sexa?\nSvara i bråkform.", 5, 6),
      () => frac("Du drar ett kort ur en kortlek med 52 kort. Vad är sannolikheten att det är ett ess?\nSvara i bråkform.", 4, 52),
    ])();
    if (l === 1) { const s = rand(2, 12); return frac(`Du kastar två tärningar. Vad är sannolikheten att summan blir ${s}?\nSvara i bråkform.`, 6 - Math.abs(s - 7), 36); }
    const r = rand(2, 5), b = rand(2, 6), n = r + b;
    return frac(`En påse har ${r} röda och ${b} blå kulor. Du tar två kulor utan att lägga tillbaka. Vad är sannolikheten att båda är röda?\nSvara i bråkform.`, r * (r - 1), n * (n - 1));
  }},
];

// ---------- Programmering ----------
const programmering = [
  { id: "kodutskrift", label: "Vad skriver koden ut?", gen(l) {
    const ask = "Vad skriver programmet ut?";
    if (l === 0) {
      return chance() ? (() => { const a = rand(2, 9), b = rand(2, 9), c = rand(2, 5); return int(ask, a + b * c, { visual: () => V.code(`a = ${a}\nb = ${b}\nprint(a + b * ${c})`) }); })()
                      : (() => { const s = rand(1, 10), d = rand(1, 10), k = rand(2, 4); return int(ask, (s + d) * k, { visual: () => V.code(`x = ${s}\nx = x + ${d}\nx = x * ${k}\nprint(x)`) }); })();
    }
    if (l === 1) return pick([
      () => { const s = rand(0, 10), n = rand(2, 6), d = rand(2, 5); return int(ask, s + n * d, { visual: () => V.code(`x = ${s}\nfor i in range(${n}):\n    x = x + ${d}\nprint(x)`) }); },
      () => { const n = rand(3, 8); return int(ask, (n * (n + 1)) / 2, { visual: () => V.code(`summa = 0\nfor i in range(1, ${n + 1}):\n    summa = summa + i\nprint(summa)`) }); },
      () => { const n = rand(2, 6); return int(ask, 2 ** n, { visual: () => V.code(`x = 1\nfor i in range(${n}):\n    x = x * 2\nprint(x)`) }); },
    ])();
    return pick([
      () => { const n = rand(4, 10); let s = 0; for (let i = 1; i <= n; i++) if (i % 2 === 0) s += i;
        return int(ask, s, { visual: () => V.code(`summa = 0\nfor i in range(1, ${n + 1}):\n    if i % 2 == 0:\n        summa = summa + i\nprint(summa)`) }); },
      () => { const s = rand(1, 5), lim = rand(20, 100); let n = s; while (n < lim) n *= 2;
        return int(ask, n, { visual: () => V.code(`n = ${s}\nwhile n < ${lim}:\n    n = n * 2\nprint(n)`) }); },
      () => { const x = rand(1, 20), t = rand(5, 15), d = rand(2, 6);
        return int(ask, x > t ? x - d : x + d, { visual: () => V.code(`x = ${x}\nif x > ${t}:\n    x = x - ${d}\nelse:\n    x = x + ${d}\nprint(x)`) }); },
    ])();
  }},
  { id: "loopar", label: "Loopar och algoritmer", gen(l) {
    const ask = 'Hur många gånger skrivs "Hej" ut?';
    if (l === 0) { const n = rand(2, 10); return int(ask, n, { visual: () => V.code(`for i in range(${n}):\n    print("Hej")`) }); }
    if (l === 1) return chance()
      ? (() => { const a = rand(1, 5), b = rand(a + 2, 12); return int(ask, b - a, { visual: () => V.code(`for i in range(${a}, ${b}):\n    print("Hej")`) }); })()
      : (() => { const n = rand(6, 20), k = rand(2, 4); return int(ask, Math.ceil(n / k), { visual: () => V.code(`for i in range(0, ${n}, ${k}):\n    print("Hej")`) }); })();
    return chance()
      ? (() => { const a = rand(2, 5), b = rand(2, 5); return int(ask, a * b, { visual: () => V.code(`for i in range(${a}):\n    for j in range(${b}):\n        print("Hej")`) }); })()
      : (() => { const n = rand(10, 30), k = rand(2, 5); return int(ask, Math.ceil(n / k), { visual: () => V.code(`i = 0\nwhile i < ${n}:\n    print("Hej")\n    i = i + ${k}`) }); })();
  }},
];

// ---------- Problemlösning ----------
const problem = [
  { id: "vardagsmatte", label: "Problem i flera steg", gen(l) {
    const n = pick(NAMES);
    if (l === 0) { const p = rand(5, 15) * 10, g = rand(5, 12); return int(`Ett recept för 4 personer behöver ${4 * p} g mjöl. Hur mycket mjöl behövs för ${g} personer?`, g * p, { unit: "g" }); }
    if (l === 1) {
      const v = pick([6, 12, 30, 60]), t = rand(1, 12) * 10, d = (v * t) / 60;
      return int(`${n} cyklar med farten ${v} km/h. Hur många minuter tar det att cykla ${d} km?`, t, { unit: "min" });
    }
    const b = rand(2, 9) * 1000, p1 = pick([10, 20, 25]), p2 = pick([10, 20]);
    return int(`En mobil kostar ${fmt(b)} kr. Priset sänks med ${p1} % och höjs sedan med ${p2} %. Vad kostar mobilen nu?`, Math.round((b * (100 - p1) * (100 + p2)) / 10000), { unit: "kr" });
  }},
];

export const HOG = {
  id: "hog", label: "Högstadiet", sub: "åk 7–9",
  areas: [
    { id: "tal", label: "Tal 🔢", topics: tal },
    { id: "algebra", label: "Algebra 🧩", topics: algebra },
    { id: "funktioner", label: "Funktioner 📈", topics: funktioner },
    { id: "geometri", label: "Geometri 📐", topics: geometri },
    { id: "statistik", label: "Statistik & sannolikhet 📊", topics: statistik },
    { id: "programmering", label: "Programmering 💻", topics: programmering },
    { id: "problem", label: "Problemlösning 💡", topics: problem },
  ],
};
