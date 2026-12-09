import { n, rs2, num, pct, gcd, type Configs } from "@/components/tools/more/helpers";

const NEB: Array<[number, string, number, string]> = [
  [90, "A+", 4.0, "Outstanding"], [80, "A", 3.6, "Excellent"], [70, "B+", 3.2, "Very good"], [60, "B", 2.8, "Good"],
  [50, "C+", 2.4, "Satisfactory"], [40, "C", 2.0, "Acceptable"], [35, "D", 1.6, "Basic"], [0, "NG", 0, "Not graded"],
];
const nebGrade = (p: number) => NEB.find(([min]) => p >= min) ?? NEB[NEB.length - 1];
const fmtNum = (x: number) => (Math.abs(x) >= 1e12 || (Math.abs(x) < 1e-6 && x !== 0) ? x.toExponential(6) : num(x, 4));
const parseList = (s: string) => s.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean).map(Number).filter((x) => Number.isFinite(x));

const ROMAN: Array<[number, string]> = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
function toRoman(x: number) { let s = ""; for (const [v, r] of ROMAN) while (x >= v) { s += r; x -= v; } return s; }
function fromRoman(s: string) {
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) { const a = map[s[i]], b = map[s[i + 1]] ?? 0; if (!a) return NaN; total += a < b ? -a : a; }
  return toRoman(total) === s ? total : NaN;
}
const fact = (k: number) => { let r = BigInt(1); for (let i = 2; i <= k; i++) r *= BigInt(i); return r; };
const big = (b: bigint) => { const s = b.toString(); return s.length > 15 ? `${s[0]}.${s.slice(1, 7)} × 10^${s.length - 1}` : Number(s).toLocaleString("en-IN"); };

export const EDU_CONFIGS: Configs = {
  "x-cgpa": {
    fields: [
      { k: "list", type: "text", label: "Each semester: GPA and credits", def: "3.4 15\n3.6 18\n3.2 16\n3.8 15", rows: 6, hint: "One semester per line: GPA, then credit hours. For subjects, enter grade point and credits." },
      { k: "scale", type: "select", label: "Grade scale", def: "4", options: [["4", "4.0 scale (TU, KU, PU, Pokhara)"], ["10", "10 scale"]] },
    ],
    cols: 1,
    compute: (v) => {
      const lines = v.list.split("\n").map((l) => parseList(l)).filter((a) => a.length >= 1);
      if (!lines.length) return { error: "Enter at least one semester." };
      let pts = 0, cr = 0;
      for (const [g, c = 1] of lines) { if (g < 0 || g > n(v.scale)) return { error: `A GPA of ${g} is outside the ${v.scale}-point scale.` }; pts += g * c; cr += c; }
      const cg = pts / cr;
      return {
        items: [
          { label: "CGPA", value: num(cg, 2), emphasize: true, sub: `Out of ${v.scale}.0` },
          { label: "Total credits", value: num(cr, 1) },
          { label: "Semesters counted", value: String(lines.length) },
        ],
        note: "CGPA = Σ(GPA × credits) ÷ Σ credits. If every semester has the same credits, it's just the average. Universities may round differently on transcripts.",
      };
    },
  },

  "x-gpaToPct": {
    fields: [{ k: "gpa", type: "num", label: "Your GPA (NEB / SEE)", def: "3.25", min: 0, max: 4, step: 0.01 }],
    cols: 1,
    compute: (v) => {
      const g = n(v.gpa);
      if (!(g >= 0 && g <= 4)) return { error: "Enter a GPA between 0 and 4." };
      const row = NEB.slice(0, -1).find(([, , gp]) => g >= gp - 0.0001) ?? NEB[6];
      const i = NEB.indexOf(row);
      const upper = i === 0 ? 100 : NEB[i - 1][0];
      return {
        items: [
          { label: "Approximate percentage", value: pct(g * 25, 1), emphasize: true, sub: "GPA × 25 (used by some colleges and forms)" },
          { label: "Grade band", value: row[1], sub: `${row[0]}–${i === 0 ? 100 : upper - 1} marks · ${row[3]}` },
          { label: "Linear estimate in band", value: pct(row[0] + ((g - row[2]) / 0.4) * 10, 1), sub: "Treats 0.4 GPA as 10 marks" },
        ],
        table: { head: ["Grade", "Marks", "Grade point"], rows: NEB.map(([m, gr, gp], j) => [gr, j === 0 ? "90–100" : gr === "NG" ? "below 35" : `${m}–${NEB[j - 1][0] - 1}`, gp ? num(gp, 1) : "—"]) },
        note: "NEB has no official GPA-to-percentage formula, because grades are bands, not exact marks. Use the method the college or form asks for.",
      };
    },
  },

  "x-marksGrade": {
    fields: [
      { k: "list", type: "text", label: "Marks in each subject (out of 100)", def: "85 72 91 66 58 78 80", rows: 3, hint: "Separate with spaces or commas." },
      { k: "full", type: "num", label: "Full marks per subject", def: "100" },
    ],
    cols: 1,
    compute: (v) => {
      const marks = parseList(v.list), full = n(v.full) || 100;
      if (!marks.length) return { error: "Enter at least one mark." };
      const rows = marks.map((m, i) => { const p = (m / full) * 100; const g = nebGrade(p); return [`Subject ${i + 1}`, num(m, 1), g[1], g[2] ? num(g[2], 1) : "—"]; });
      const gps = marks.map((m) => nebGrade((m / full) * 100)[2]);
      const ng = gps.filter((g) => g === 0).length;
      const gpa = gps.reduce((a, b) => a + b, 0) / gps.length;
      return {
        items: [
          { label: "GPA (equal credits)", value: ng ? "NG" : num(gpa, 2), emphasize: true, sub: ng ? `${ng} subject(s) below 35%: non-graded` : `Grade ${(NEB.find(([, , gp]) => gpa >= gp - 0.0001) ?? NEB[6])[1]}` },
          { label: "Average marks", value: pct(marks.reduce((a, b) => a + b, 0) / marks.length / full * 100, 1) },
        ],
        table: { head: ["Subject", "Marks", "Grade", "Grade point"], rows },
        note: "Uses the NEB grading table (A+ 90+, A 80+, B+ 70+, B 60+, C+ 50+, C 40+, D 35+). Real GPA is credit-weighted, and theory and practical are graded separately.",
      };
    },
  },

  "x-required": {
    fields: [
      { k: "cur", type: "num", label: "Marks so far (internal / earlier exams)", def: "32" },
      { k: "curFull", type: "num", label: "Out of", def: "50" },
      { k: "finFull", type: "num", label: "Final exam full marks", def: "50" },
      { k: "target", type: "num", label: "Overall target", def: "80", suffix: "%" },
    ],
    compute: (v) => {
      const c = n(v.cur), cf = n(v.curFull), ff = n(v.finFull), t = n(v.target);
      if (!(cf > 0 && ff > 0 && c >= 0)) return { error: "Enter marks and full marks." };
      const need = (t / 100) * (cf + ff) - c;
      return {
        items: [
          { label: "Marks needed in the final", value: need <= 0 ? "Already reached!" : need > ff ? "Not possible" : `${num(Math.ceil(need), 0)} / ${num(ff, 0)}`, emphasize: true, sub: need > 0 && need <= ff ? `${pct((need / ff) * 100, 1)} in the final exam` : undefined },
          { label: "Current percentage", value: pct((c / cf) * 100, 1) },
          { label: "Highest possible overall", value: pct(((c + ff) / (cf + ff)) * 100, 1) },
        ],
      };
    },
  },

  "x-roots": {
    fields: [
      { k: "x", type: "num", label: "Number", def: "144" },
      { k: "p", type: "num", label: "Power (for xⁿ)", def: "2" },
      { k: "r", type: "num", label: "Root (n-th root)", def: "3" },
    ],
    cols: 3,
    compute: (v) => {
      const x = n(v.x), p = n(v.p), r = n(v.r);
      if (!Number.isFinite(x)) return { error: "Enter a number." };
      const nth = r && Number.isFinite(r) ? (x < 0 && r % 2 === 1 ? -Math.pow(-x, 1 / r) : Math.pow(x, 1 / r)) : NaN;
      return {
        items: [
          { label: "Square root √x", value: x >= 0 ? fmtNum(Math.sqrt(x)) : `${fmtNum(Math.sqrt(-x))}i`, emphasize: true },
          { label: "Cube root ∛x", value: fmtNum(Math.cbrt(x)) },
          { label: `x^${num(p)}`, value: Number.isFinite(p) ? fmtNum(Math.pow(x, p)) : "—" },
          { label: `Root of order ${num(r)}`, value: Number.isFinite(nth) ? fmtNum(nth) : "—" },
          { label: "Square x²", value: fmtNum(x * x) },
          { label: "Perfect square?", value: x >= 0 && Number.isInteger(Math.sqrt(x)) ? "Yes" : "No" },
        ],
      };
    },
  },

  "x-quadratic": {
    fields: [
      { k: "a", type: "num", label: "a (x² term)", def: "1" },
      { k: "b", type: "num", label: "b (x term)", def: "-5" },
      { k: "c", type: "num", label: "c (constant)", def: "6" },
    ],
    cols: 3,
    compute: (v) => {
      const a = n(v.a), b = n(v.b), c = n(v.c);
      if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) return { error: "Enter a, b and c." };
      if (a === 0) return b === 0 ? { error: "a and b can't both be 0." } : { items: [{ label: "Linear equation: x", value: fmtNum(-c / b), emphasize: true }] };
      const d = b * b - 4 * a * c;
      const vx = -b / (2 * a), vy = c - (b * b) / (4 * a);
      const roots = d >= 0
        ? [(-b + Math.sqrt(d)) / (2 * a), (-b - Math.sqrt(d)) / (2 * a)].map(fmtNum)
        : [`${fmtNum(vx)} + ${fmtNum(Math.sqrt(-d) / (2 * Math.abs(a)))}i`, `${fmtNum(vx)} − ${fmtNum(Math.sqrt(-d) / (2 * Math.abs(a)))}i`];
      return {
        items: [
          { label: "Roots", value: d === 0 ? `x = ${roots[0]}` : `x = ${roots[0]}, ${roots[1]}`, emphasize: true, sub: d > 0 ? "Two real roots" : d === 0 ? "One repeated root" : "Two complex roots" },
          { label: "Discriminant b² − 4ac", value: fmtNum(d) },
          { label: "Vertex", value: `(${fmtNum(vx)}, ${fmtNum(vy)})` },
          { label: "Sum and product of roots", value: `${fmtNum(-b / a)} and ${fmtNum(c / a)}` },
        ],
        note: "x = (−b ± √(b² − 4ac)) ÷ 2a",
      };
    },
  },

  "x-roman": {
    fields: [{ k: "x", type: "text", label: "Number or Roman numeral", def: "2083", rows: 1, placeholder: "e.g. 2083 or MMLXXXIII" }],
    cols: 1,
    compute: (v) => {
      const s = v.x.trim().toUpperCase();
      if (!s) return { error: "Enter a number or a Roman numeral." };
      if (/^\d+$/.test(s)) {
        const x = Number(s);
        if (x < 1 || x > 3999) return { error: "Roman numerals cover 1 to 3999." };
        const r = toRoman(x);
        return { items: [{ label: `${x} in Roman numerals`, value: r, emphasize: true }], copy: r };
      }
      const val = fromRoman(s);
      if (!Number.isFinite(val)) return { error: "That isn't a valid Roman numeral." };
      return { items: [{ label: `${s} as a number`, value: String(val), emphasize: true }], copy: String(val) };
    },
  },

  "x-base": {
    fields: [
      { k: "x", type: "text", label: "Number", def: "255", rows: 1 },
      { k: "from", type: "select", label: "From", def: "10", options: [["10", "Decimal (base 10)"], ["2", "Binary (base 2)"], ["8", "Octal (base 8)"], ["16", "Hexadecimal (base 16)"]] },
    ],
    compute: (v) => {
      const s = v.x.trim().replace(/^0[xbo]/i, "");
      const b = n(v.from);
      const valid = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i }[b as 2];
      if (!s || !valid.test(s)) return { error: "That isn't a valid number in the chosen base." };
      const x = BigInt(b === 10 ? s : (b === 16 ? "0x" : b === 8 ? "0o" : "0b") + s);
      return {
        items: [
          { label: "Decimal", value: x.toString(10), emphasize: b !== 10 },
          { label: "Binary", value: x.toString(2), emphasize: b === 10 },
          { label: "Octal", value: x.toString(8) },
          { label: "Hexadecimal", value: x.toString(16).toUpperCase() },
        ],
      };
    },
  },

  "x-prime": {
    fields: [{ k: "x", type: "num", label: "Whole number", def: "221" }],
    cols: 1,
    compute: (v) => {
      const x = n(v.x);
      if (!(Number.isInteger(x) && x >= 1 && x <= 1e12)) return { error: "Enter a whole number from 1 to 1,000,000,000,000." };
      const f: number[] = []; let r = x;
      for (let d = 2; d * d <= r; d++) while (r % d === 0) { f.push(d); r /= d; }
      if (r > 1) f.push(r);
      const prime = x > 1 && f.length === 1;
      let divCount = 1; const cnt: Record<number, number> = {}; f.forEach((p) => (cnt[p] = (cnt[p] ?? 0) + 1)); Object.values(cnt).forEach((c) => (divCount *= c + 1));
      let next = x + 1; const isP = (k: number) => { if (k < 2) return false; for (let d = 2; d * d <= k; d++) if (k % d === 0) return false; return true; };
      while (!isP(next)) next++;
      return {
        items: [
          { label: `Is ${x} prime?`, value: x === 1 ? "No (1 is neither prime nor composite)" : prime ? "Yes, it's prime" : "No, it's composite", emphasize: true },
          { label: "Prime factors", value: x === 1 ? "—" : Object.entries(cnt).map(([p, c]) => (c > 1 ? `${p}^${c}` : p)).join(" × ") },
          { label: "Number of divisors", value: String(divCount) },
          { label: "Next prime", value: String(next) },
        ],
      };
    },
  },

  "x-permComb": {
    fields: [
      { k: "n", type: "num", label: "n (total items)", def: "10", min: 0 },
      { k: "r", type: "num", label: "r (items chosen)", def: "3", min: 0 },
    ],
    compute: (v) => {
      const N = n(v.n), R = n(v.r);
      if (!(Number.isInteger(N) && Number.isInteger(R) && N >= 0 && R >= 0 && N <= 1000)) return { error: "Enter whole numbers (n up to 1000)." };
      if (R > N) return { error: "r can't be bigger than n." };
      const P = fact(N) / fact(N - R), C = P / fact(R);
      return {
        items: [
          { label: `Combinations ⁿCᵣ (${N}C${R})`, value: big(C), emphasize: true, sub: "Order doesn't matter" },
          { label: `Permutations ⁿPᵣ (${N}P${R})`, value: big(P), sub: "Order matters" },
          { label: `${N}!`, value: big(fact(N)) },
          { label: "With repetition", value: big(BigInt(N) ** BigInt(R)), sub: "nʳ arrangements" },
        ],
        note: "ⁿPᵣ = n! ÷ (n − r)!   ·   ⁿCᵣ = n! ÷ (r! × (n − r)!)",
      };
    },
  },

  "x-stats": {
    fields: [{ k: "list", type: "text", label: "Numbers", def: "12, 15, 18, 15, 20, 22, 15, 30", rows: 4, hint: "Separate with commas, spaces or new lines." }],
    cols: 1,
    compute: (v) => {
      const a = parseList(v.list);
      if (a.length < 2) return { error: "Enter at least two numbers." };
      const N = a.length, sum = a.reduce((x, y) => x + y, 0), mean = sum / N;
      const s = [...a].sort((x, y) => x - y);
      const median = N % 2 ? s[(N - 1) / 2] : (s[N / 2 - 1] + s[N / 2]) / 2;
      const cnt = new Map<number, number>(); a.forEach((x) => cnt.set(x, (cnt.get(x) ?? 0) + 1));
      const maxC = Math.max(...cnt.values());
      const mode = maxC > 1 ? [...cnt].filter(([, c]) => c === maxC).map(([x]) => x).join(", ") : "No mode";
      const ss = a.reduce((x, y) => x + (y - mean) ** 2, 0);
      return {
        items: [
          { label: "Mean (average)", value: fmtNum(mean), emphasize: true },
          { label: "Median", value: fmtNum(median) },
          { label: "Mode", value: mode },
          { label: "Standard deviation (sample)", value: fmtNum(Math.sqrt(ss / (N - 1))), sub: `Population: ${fmtNum(Math.sqrt(ss / N))}` },
          { label: "Variance (sample)", value: fmtNum(ss / (N - 1)) },
          { label: "Range", value: `${fmtNum(s[N - 1] - s[0])} (${fmtNum(s[0])} to ${fmtNum(s[N - 1])})`, sub: `Count ${N}, sum ${fmtNum(sum)}` },
        ],
      };
    },
  },

  "x-pythagoras": {
    fields: [
      { k: "a", type: "num", label: "Side a (base)", def: "3" },
      { k: "b", type: "num", label: "Side b (perpendicular)", def: "4" },
      { k: "c", type: "num", label: "Hypotenuse c (leave empty to find)", def: "" },
    ],
    cols: 3,
    compute: (v) => {
      let a = n(v.a), b = n(v.b), c = n(v.c);
      const known = [a, b, c].filter((x) => x > 0).length;
      if (known < 2) return { error: "Enter any two sides." };
      if (!(c > 0)) c = Math.hypot(a, b);
      else if (!(a > 0)) { if (c <= b) return { error: "The hypotenuse must be the longest side." }; a = Math.sqrt(c * c - b * b); }
      else if (!(b > 0)) { if (c <= a) return { error: "The hypotenuse must be the longest side." }; b = Math.sqrt(c * c - a * a); }
      return {
        items: [
          { label: "Sides", value: `a = ${fmtNum(a)}, b = ${fmtNum(b)}, c = ${fmtNum(c)}`, emphasize: true },
          { label: "Area", value: fmtNum((a * b) / 2) },
          { label: "Perimeter", value: fmtNum(a + b + c) },
          { label: "Angles", value: `${num((Math.atan(b / a) * 180) / Math.PI, 2)}°, ${num((Math.atan(a / b) * 180) / Math.PI, 2)}°, 90°` },
        ],
        note: "c² = a² + b². Leave one side empty and enter the other two.",
      };
    },
  },

  "x-circle": {
    fields: [
      { k: "x", type: "num", label: "Value", def: "7" },
      { k: "kind", type: "select", label: "This value is the", def: "r", options: [["r", "Radius"], ["d", "Diameter"], ["c", "Circumference"], ["a", "Area"]] },
    ],
    compute: (v) => {
      const x = n(v.x);
      if (!(x > 0)) return { error: "Enter a positive number." };
      const r = v.kind === "r" ? x : v.kind === "d" ? x / 2 : v.kind === "c" ? x / (2 * Math.PI) : Math.sqrt(x / Math.PI);
      return {
        items: [
          { label: "Area (πr²)", value: fmtNum(Math.PI * r * r), emphasize: v.kind !== "a" },
          { label: "Circumference (2πr)", value: fmtNum(2 * Math.PI * r), emphasize: v.kind === "a" },
          { label: "Radius", value: fmtNum(r) },
          { label: "Diameter", value: fmtNum(2 * r) },
        ],
        note: "π ≈ 3.14159. School books often use 22/7.",
      };
    },
  },

  "x-volume": {
    fields: [
      { k: "shape", type: "select", label: "Shape", def: "cyl", options: [["cube", "Cube"], ["box", "Cuboid (box)"], ["cyl", "Cylinder"], ["cone", "Cone"], ["sphere", "Sphere"], ["hemi", "Hemisphere"], ["pyr", "Square pyramid"]] },
      { k: "a", type: "num", label: "Length / side / radius", def: "7" },
      { k: "b", type: "num", label: "Breadth (cuboid only)", def: "5" },
      { k: "h", type: "num", label: "Height", def: "10" },
    ],
    compute: (v) => {
      const a = n(v.a), b = n(v.b), h = n(v.h), P = Math.PI;
      if (!(a > 0)) return { error: "Enter the size." };
      let V = 0, S = 0;
      switch (v.shape) {
        case "cube": V = a ** 3; S = 6 * a * a; break;
        case "box": V = a * b * h; S = 2 * (a * b + b * h + a * h); break;
        case "cyl": V = P * a * a * h; S = 2 * P * a * (a + h); break;
        case "cone": { const l = Math.hypot(a, h); V = (P * a * a * h) / 3; S = P * a * (a + l); break; }
        case "sphere": V = (4 / 3) * P * a ** 3; S = 4 * P * a * a; break;
        case "hemi": V = (2 / 3) * P * a ** 3; S = 3 * P * a * a; break;
        case "pyr": { const sl = Math.hypot(a / 2, h); V = (a * a * h) / 3; S = a * a + 2 * a * sl; break; }
      }
      if (!(V > 0)) return { error: "Enter all the sizes for this shape." };
      return {
        items: [
          { label: "Volume", value: `${fmtNum(V)} cubic units`, emphasize: true, sub: `= ${fmtNum(V / 1000)} litres if the units are cm` },
          { label: "Total surface area", value: `${fmtNum(S)} square units` },
        ],
      };
    },
  },

  "x-sdt": {
    fields: [
      { k: "find", type: "select", label: "Find", def: "t", options: [["s", "Speed"], ["d", "Distance"], ["t", "Time"]] },
      { k: "s", type: "num", label: "Speed", def: "40", suffix: "km/h" },
      { k: "d", type: "num", label: "Distance", def: "200", suffix: "km" },
      { k: "t", type: "num", label: "Time", def: "5", suffix: "hours" },
    ],
    compute: (v) => {
      let s = n(v.s), d = n(v.d), t = n(v.t);
      if (v.find === "s") { if (!(d > 0 && t > 0)) return { error: "Enter distance and time." }; s = d / t; }
      if (v.find === "d") { if (!(s > 0 && t > 0)) return { error: "Enter speed and time." }; d = s * t; }
      if (v.find === "t") { if (!(s > 0 && d > 0)) return { error: "Enter speed and distance." }; t = d / s; }
      const hm = `${Math.floor(t)} h ${Math.round((t % 1) * 60)} min`;
      return {
        items: [
          { label: v.find === "s" ? "Speed" : v.find === "d" ? "Distance" : "Time", value: v.find === "s" ? `${num(s)} km/h` : v.find === "d" ? `${num(d)} km` : hm, emphasize: true },
          { label: "Speed in m/s", value: `${num(s / 3.6)} m/s` },
          { label: "All three", value: `${num(d)} km at ${num(s)} km/h in ${hm}` },
        ],
        note: "Speed = Distance ÷ Time. To change km/h to m/s, multiply by 5/18.",
      };
    },
  },

  "x-table": {
    fields: [
      { k: "x", type: "num", label: "Table of (पहाडा)", def: "7" },
      { k: "upto", type: "num", label: "Up to", def: "10" },
    ],
    compute: (v) => {
      const x = n(v.x), u = Math.min(100, Math.max(1, Math.round(n(v.upto) || 10)));
      if (!Number.isFinite(x)) return { error: "Enter a number." };
      const np = (k: number | string) => String(k).replace(/\d/g, (c) => "०१२३४५६७८९"[Number(c)]);
      const rows = Array.from({ length: u }, (_, i) => [`${num(x, 4)} × ${i + 1}`, num(x * (i + 1), 4), `${np(x)} × ${np(i + 1)} = ${np(+(x * (i + 1)).toFixed(4))}`]);
      return {
        items: [{ label: `Table of ${num(x, 4)}`, value: `${num(x, 4)} × ${u} = ${num(x * u, 4)}`, emphasize: true }],
        table: { head: ["Sum", "Answer", "नेपालीमा"], rows },
        copy: rows.map((r) => `${r[0]} = ${r[1]}`).join("\n"),
      };
    },
  },

  "x-profitLoss": {
    fields: [
      { k: "cp", type: "num", label: "Cost price (CP)", def: "1200", suffix: "Rs" },
      { k: "sp", type: "num", label: "Selling price (SP)", def: "1500", suffix: "Rs" },
    ],
    compute: (v) => {
      const cp = n(v.cp), sp = n(v.sp);
      if (!(cp > 0 && sp >= 0)) return { error: "Enter cost price and selling price." };
      const d = sp - cp;
      return {
        items: [
          { label: d >= 0 ? "Profit" : "Loss", value: rs2(Math.abs(d)), emphasize: true },
          { label: d >= 0 ? "Profit %" : "Loss %", value: pct((Math.abs(d) / cp) * 100), sub: `${d >= 0 ? "Profit" : "Loss"} ÷ CP × 100` },
        ],
        note: "Profit % and loss % are always worked out on the cost price, as in school maths.",
      };
    },
  },

  "x-decFrac": {
    fields: [{ k: "x", type: "text", label: "Decimal or percentage", def: "0.375", rows: 1, placeholder: "e.g. 0.375, 2.5 or 62.5%" }],
    cols: 1,
    compute: (v) => {
      let s = v.x.trim(); const isPct = s.endsWith("%"); if (isPct) s = s.slice(0, -1);
      if (!/^-?\d*\.?\d+$/.test(s)) return { error: "Enter a number like 0.375 or 62.5%." };
      const [ip, fp = ""] = s.replace("-", "").split(".");
      let den = 10 ** fp.length, numr = Number(ip + fp);
      if (isPct) den *= 100;
      const g = gcd(numr, den) || 1; numr /= g; den /= g;
      const neg = s.startsWith("-") ? "−" : "";
      const whole = Math.floor(numr / den), rem = numr % den;
      return {
        items: [
          { label: "Fraction", value: `${neg}${numr}/${den}`, emphasize: true },
          { label: "Mixed number", value: whole && rem ? `${neg}${whole} ${rem}/${den}` : whole ? `${neg}${whole}` : `${neg}${numr}/${den}` },
          { label: "Percentage", value: pct((numr / den) * 100 * (neg ? -1 : 1), 4) },
        ],
      };
    },
  },

  "x-sequence": {
    fields: [
      { k: "kind", type: "select", label: "Sequence", def: "ap", options: [["ap", "Arithmetic (AP): add d each time"], ["gp", "Geometric (GP): multiply by r"]] },
      { k: "a", type: "num", label: "First term (a)", def: "2" },
      { k: "d", type: "num", label: "Common difference d / ratio r", def: "3" },
      { k: "n", type: "num", label: "Number of terms (n)", def: "10" },
    ],
    compute: (v) => {
      const a = n(v.a), d = n(v.d), N = Math.round(n(v.n));
      if (!Number.isFinite(a) || !Number.isFinite(d) || !(N >= 1 && N <= 1000)) return { error: "Enter a, d/r and n (1–1000)." };
      const ap = v.kind === "ap";
      const nth = ap ? a + (N - 1) * d : a * d ** (N - 1);
      const sum = ap ? (N / 2) * (2 * a + (N - 1) * d) : d === 1 ? a * N : (a * (d ** N - 1)) / (d - 1);
      const first = Array.from({ length: Math.min(N, 12) }, (_, i) => fmtNum(ap ? a + i * d : a * d ** i));
      return {
        items: [
          { label: `${N}th term`, value: fmtNum(nth), emphasize: true, sub: ap ? "a + (n − 1)d" : "a × rⁿ⁻¹" },
          { label: `Sum of ${N} terms`, value: fmtNum(sum), sub: ap ? "n/2 × [2a + (n − 1)d]" : "a(rⁿ − 1) ÷ (r − 1)" },
          { label: "Sequence", value: first.join(", ") + (N > 12 ? ", …" : "") },
        ],
      };
    },
  },
};
