// Visuals for questions. Everything is built with createElement/createElementNS and textContent,
// never innerHTML. Generators reference these lazily: { visual: () => clock(3, 30) }.

const NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, ...children) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...children);
  return e;
}
function text(x, y, value, attrs = {}) {
  const t = el("text", { x, y, "text-anchor": "middle", ...attrs });
  t.textContent = String(value);
  return t;
}
const svg = (w, h, ...children) =>
  el("svg", { viewBox: `0 0 ${w} ${h}`, class: "v-svg", role: "img", "aria-hidden": "true" }, ...children);

const polar = (cx, cy, r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

// ---------- clock ----------
export function clock(h, m) {
  const s = svg(220, 220, el("circle", { cx: 110, cy: 110, r: 100, class: "v-fill v-stroke", "stroke-width": 4 }));
  for (let i = 0; i < 60; i++) {
    const [x1, y1] = polar(110, 110, i % 5 ? 94 : 88, i * 6);
    const [x2, y2] = polar(110, 110, 99, i * 6);
    s.append(el("line", { x1, y1, x2, y2, class: "v-stroke", "stroke-width": i % 5 ? 1 : 3 }));
  }
  for (let i = 1; i <= 12; i++) {
    const [x, y] = polar(110, 110, 72, i * 30);
    s.append(text(x, y + 8, i, { class: "v-num" }));
  }
  const hand = (deg, len, w, cls) => {
    const [x2, y2] = polar(110, 110, len, deg);
    return el("line", { x1: 110, y1: 110, x2, y2, class: cls, "stroke-width": w, "stroke-linecap": "round" });
  };
  s.append(hand(((h % 12) + m / 60) * 30, 50, 8, "v-stroke"));
  s.append(hand(m * 6, 80, 5, "v-accent-stroke"));
  s.append(el("circle", { cx: 110, cy: 110, r: 7, class: "v-ink" }));
  return s;
}

// ---------- shapes ----------
const regular = (n, cx, cy, r) =>
  Array.from({ length: n }, (_, i) => polar(cx, cy, r, (360 / n) * i).join(",")).join(" ");

export function shape(name) {
  const st = { class: "v-shape", "stroke-width": 4, "stroke-linejoin": "round" };
  const dash = { class: "v-stroke", "stroke-width": 2, "stroke-dasharray": "6 5", fill: "none" };
  const parts = {
    cirkel: () => [el("circle", { cx: 110, cy: 100, r: 75, ...st })],
    triangel: () => [el("polygon", { points: "110,20 195,170 25,170", ...st })],
    kvadrat: () => [el("rect", { x: 40, y: 25, width: 140, height: 140, ...st })],
    rektangel: () => [el("rect", { x: 15, y: 50, width: 190, height: 100, ...st })],
    femhörning: () => [el("polygon", { points: regular(5, 110, 105, 85), ...st })],
    sexhörning: () => [el("polygon", { points: regular(6, 110, 100, 82), ...st })],
    kub: () => [
      el("polygon", { points: "40,70 140,70 140,170 40,170", ...st }),
      el("polygon", { points: "40,70 80,35 180,35 140,70", ...st }),
      el("polygon", { points: "140,70 180,35 180,135 140,170", ...st }),
    ],
    klot: () => [
      el("circle", { cx: 110, cy: 100, r: 78, ...st }),
      el("ellipse", { cx: 110, cy: 100, rx: 78, ry: 22, ...dash }),
    ],
    cylinder: () => [
      el("path", { d: "M45,45 L45,160 A65,20 0 0 0 175,160 L175,45", ...st }),
      el("ellipse", { cx: 110, cy: 45, rx: 65, ry: 20, ...st }),
    ],
    kon: () => [
      el("path", { d: "M110,20 L45,160 A65,20 0 0 0 175,160 Z", ...st }),
      el("path", { d: "M45,160 A65,20 0 0 1 175,160", ...dash }),
    ],
    rätblock: () => [
      el("polygon", { points: "20,80 160,80 160,170 20,170", ...st }),
      el("polygon", { points: "20,80 60,45 200,45 160,80", ...st }),
      el("polygon", { points: "160,80 200,45 200,135 160,170", ...st }),
    ],
  };
  return svg(220, 200, ...parts[name]());
}

// ---------- position words: ball relative to a table ----------
export function position(word) {
  const table = [
    el("rect", { x: 50, y: 110, width: 130, height: 12, rx: 3, class: "v-ink" }),
    el("rect", { x: 60, y: 122, width: 10, height: 68, class: "v-ink" }),
    el("rect", { x: 160, y: 122, width: 10, height: 68, class: "v-ink" }),
    el("line", { x1: 0, y1: 190, x2: 280, y2: 190, class: "v-stroke", "stroke-width": 3 }),
  ];
  const ball = { "på": [115, 92], under: [115, 170], bredvid: [235, 170], "över": [115, 30] }[word];
  return svg(280, 200, ...table, el("circle", { cx: ball[0], cy: ball[1], r: 18, class: "v-ball" }));
}

// ---------- pie ----------
export function pie(n, filled) {
  const s = svg(200, 200);
  for (let i = 0; i < n; i++) {
    const [x1, y1] = polar(100, 100, 85, (360 / n) * i);
    const [x2, y2] = polar(100, 100, 85, (360 / n) * (i + 1));
    const large = 360 / n > 180 ? 1 : 0;
    s.append(el("path", {
      d: `M100,100 L${x1},${y1} A85,85 0 ${large} 1 ${x2},${y2} Z`,
      class: i < filled ? "v-accent v-stroke" : "v-fill v-stroke", "stroke-width": 3,
    }));
  }
  return s;
}

// ---------- bar chart ----------
export function barChart(items, max, step) {
  const W = 320, H = 240, L = 36, B = 44, T = 12;
  const ch = H - B - T, cw = W - L - 10;
  const y = (v) => T + ch - (v / max) * ch;
  const s = svg(W, H);
  for (let v = 0; v <= max; v += step) {
    s.append(el("line", { x1: L, y1: y(v), x2: W - 10, y2: y(v), class: "v-grid" }));
    s.append(text(L - 8, y(v) + 5, v, { "text-anchor": "end", class: "v-small" }));
  }
  const bw = cw / items.length;
  items.forEach(([icon, label, value], i) => {
    const x = L + i * bw + bw * 0.18;
    s.append(el("rect", { x, y: y(value), width: bw * 0.64, height: (value / max) * ch, rx: 4, class: `v-bar v-bar-${i}` }));
    s.append(text(x + bw * 0.32, H - B + 22, icon, { class: "v-icon" }));
    s.append(text(x + bw * 0.32, H - 4, label, { class: "v-small" }));
  });
  s.append(el("line", { x1: L, y1: T + ch, x2: W - 10, y2: T + ch, class: "v-stroke", "stroke-width": 2 }));
  return s;
}

// ---------- HTML table ----------
export function table(rows, headerFirstColumn = false) {
  const t = document.createElement("table");
  t.className = "v-table";
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    row.forEach((cell, i) => {
      const td = document.createElement(headerFirstColumn && i === 0 ? "th" : "td");
      td.textContent = String(cell);
      tr.append(td);
    });
    t.append(tr);
  });
  return t;
}

// ---------- code / column arithmetic ----------
export function code(src) {
  const pre = document.createElement("pre");
  pre.className = "v-code";
  pre.textContent = src;
  return pre;
}

export function column(a, op, b) {
  const w = Math.max(String(a).length, String(b).length) + 2;
  const pre = document.createElement("pre");
  pre.className = "v-column";
  pre.textContent = `${String(a).padStart(w)}\n${op} ${String(b).padStart(w - 2)}\n${"─".repeat(w)}`;
  return pre;
}

// ---------- rectangle / triangle with measurements ----------
export function rect(w, h, unit) {
  const scale = Math.min(170 / w, 120 / h);
  const rw = w * scale, rh = h * scale, x = (230 - rw) / 2, yy = 20; // leaves room for the right-hand label
  return svg(280, 190,
    el("rect", { x, y: yy, width: rw, height: rh, class: "v-shape", "stroke-width": 3 }),
    text(x + rw / 2, yy + rh + 26, `${w} ${unit}`, { class: "v-label" }),
    text(x + rw + 12, yy + rh / 2 + 6, `${h} ${unit}`, { class: "v-label", "text-anchor": "start" }));
}

export function triangle(b, h, unit) {
  const scale = Math.min(190 / b, 120 / h);
  const bw = b * scale, th = h * scale, x0 = (260 - bw) / 2, base = 20 + th, apex = x0 + bw * 0.35;
  return svg(280, 190,
    el("polygon", { points: `${x0},${base} ${x0 + bw},${base} ${apex},20`, class: "v-shape", "stroke-width": 3 }),
    el("line", { x1: apex, y1: 20, x2: apex, y2: base, class: "v-stroke", "stroke-width": 2, "stroke-dasharray": "6 5" }),
    text(x0 + bw / 2, base + 26, `${b} ${unit}`, { class: "v-label" }),
    text(apex + 8, 20 + th / 2 + 6, `${h} ${unit}`, { class: "v-label", "text-anchor": "start" }));
}

export function rightTriangle(a, b, c) {
  // a = vertical leg, b = horizontal leg, c = hypotenuse (labels, "?" for unknown)
  return svg(280, 200,
    el("polygon", { points: "50,170 230,170 50,30", class: "v-shape", "stroke-width": 3 }),
    el("polyline", { points: "50,152 68,152 68,170", class: "v-stroke", "stroke-width": 2, fill: "none" }),
    text(30, 106, a, { class: "v-label" }),
    text(140, 194, b, { class: "v-label" }),
    text(152, 92, c, { class: "v-label" }));
}

export function angle(deg) {
  const [x, y] = [70, 160];
  const r = 150, a = (-deg * Math.PI) / 180;
  const ax = 30 * Math.cos(a), ay = 30 * Math.sin(a);
  return svg(280, 190,
    el("line", { x1: x, y1: y, x2: x + 190, y2: y, class: "v-stroke", "stroke-width": 4, "stroke-linecap": "round" }),
    el("line", { x1: x, y1: y, x2: x + r * Math.cos(a), y2: y + r * Math.sin(a), class: "v-stroke", "stroke-width": 4, "stroke-linecap": "round" }),
    deg === 90
      ? el("polyline", { points: `${x + 22},${y} ${x + 22},${y - 22} ${x},${y - 22}`, class: "v-accent-stroke", "stroke-width": 3, fill: "none" })
      : el("path", { d: `M${x + 30},${y} A30,30 0 0 0 ${x + ax},${y + ay}`, class: "v-accent-stroke", "stroke-width": 3, fill: "none" }));
}

// ---------- coordinate grid ----------
export function grid({ min = 0, max = 8, points = [], line = null }) {
  const S = 260, P = 24, n = max - min, c = (S - 2 * P) / n;
  const X = (v) => P + (v - min) * c, Y = (v) => S - P - (v - min) * c;
  const s = svg(S, S);
  for (let v = min; v <= max; v++) {
    s.append(el("line", { x1: X(v), y1: Y(min), x2: X(v), y2: Y(max), class: "v-grid" }));
    s.append(el("line", { x1: X(min), y1: Y(v), x2: X(max), y2: Y(v), class: "v-grid" }));
  }
  const ox = min < 0 ? 0 : min, oy = min < 0 ? 0 : min;
  s.append(el("line", { x1: X(min), y1: Y(oy), x2: X(max), y2: Y(oy), class: "v-stroke", "stroke-width": 2 }));
  s.append(el("line", { x1: X(ox), y1: Y(min), x2: X(ox), y2: Y(max), class: "v-stroke", "stroke-width": 2 }));
  for (let v = min; v <= max; v++) {
    if (v === ox && min < 0) continue;
    s.append(text(X(v), Y(oy) + 16, v, { class: "v-tiny" }));
    if (v !== oy) s.append(text(X(ox) - 9, Y(v) + 4, v, { class: "v-tiny" }));
  }
  s.append(text(X(max) - 4, Y(oy) - 6, "x", { class: "v-small" }));
  s.append(text(X(ox) + 10, Y(max) + 12, "y", { class: "v-small" }));
  if (line) {
    const { k, m } = line;
    const pts = [];
    for (let x = min; x <= max; x += 0.25) { const y = k * x + m; if (y >= min && y <= max) pts.push([x, y]); }
    if (pts.length > 1) {
      const [p, q] = [pts[0], pts[pts.length - 1]];
      s.append(el("line", { x1: X(p[0]), y1: Y(p[1]), x2: X(q[0]), y2: Y(q[1]), class: "v-accent-stroke", "stroke-width": 4 }));
    }
  }
  points.forEach(({ x, y, label }) => {
    s.append(el("circle", { cx: X(x), cy: Y(y), r: 6, class: "v-ball" }));
    if (label) s.append(text(X(x) + 12, Y(y) - 8, label, { class: "v-label" }));
  });
  return s;
}
