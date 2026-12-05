import NepaliDate from "nepali-date-converter";
import { bsToAd, adToBsLabel as bsLabel0, adToBsNp as bsNp0, adLabel, todayAd, parseBs } from "@/components/tools/formulaEngine";

const adToBsLabel = (d: Date) => bsLabel0(noon(d));
const adToBsNp = (d: Date) => bsNp0(noon(d));
import { BS_MONTHS, BS_MONTHS_NP, WEEKDAYS_FULL_NP, toNpDigits, nepaliWords } from "@/lib/nepali";
import { n, num, plural, DAY, noon, type Configs } from "@/components/tools/more/helpers";

const WEEK_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const days = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);
const short = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const bad = { error: "That date doesn't exist in the Nepali calendar. Some months have 29 or 30 days, others 31 or 32." };

function dim(y: number, m: number): number {
  for (let d = 32; d >= 29; d--) {
    try { const nd = new NepaliDate(y, m, d); if (nd.getMonth() === m && nd.getDate() === d) return d; } catch { /* shorter */ }
  }
  return 30;
}
function bsOf(dt: Date) { const nd = new NepaliDate(noon(dt)); return { y: nd.getYear(), m: nd.getMonth(), d: nd.getDate() }; }
/** BS date that is `years`/`months` after p (day clamped to month length). */
function bsAdd(p: { y: number; m: number; d: number }, years: number, months = 0) {
  let y = p.y + years, m = p.m + months;
  y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
  if (y > 2099 || y < 2000) return null;
  return bsToAd(`${y}-${m}-${Math.min(p.d, dim(y, m))}`);
}
const addDays = (d: Date, k: number) => new Date(d.getTime() + k * DAY);
const both = (d: Date) => `${adToBsLabel(d)} BS · ${short(d)}`;

const DEVA_CONS = ["क", "ख", "ग", "घ", "ङ", "च", "छ", "ज", "झ", "ञ", "ट", "ठ", "ड", "ढ", "ण", "त", "थ", "द", "ध", "न", "प", "फ", "ब", "भ", "म", "य", "र", "ल", "व", "श", "ष", "स", "ह", "क्ष", "त्र", "ज्ञ"];
const MATRA = ["", "ा", "ि", "ी", "ु", "ू", "े", "ै", "ो", "ौ", "ं", "ः"];

export const DATE_CONFIGS: Configs = {
  "x-bsYear": {
    fields: [
      { k: "dir", type: "select", label: "Convert", def: "bs", options: [["bs", "BS year → AD year"], ["ad", "AD year → BS year"]] },
      { k: "y", type: "num", label: "Year", def: "2083" },
    ],
    compute: (v) => {
      const y = Math.round(n(v.y));
      if (v.dir === "bs") {
        if (!(y >= 2001 && y <= 2099)) return { error: "Enter a BS year from 2001 to 2099." };
        const start = bsToAd(`${y}-0-1`), end = y < 2099 ? bsToAd(`${y + 1}-0-1`) : null;
        return {
          items: [
            { label: `${y} BS is`, value: `${y - 57}/${String(y - 56).slice(-2)} AD`, emphasize: true, sub: "A BS year spans two AD years" },
            { label: "Starts (1 Baisakh)", value: start ? adLabel(start) : "—" },
            { label: "Ends (last day of Chaitra)", value: end ? adLabel(addDays(end, -1)) : "—" },
            { label: "Fiscal year", value: `FY ${y}/${String(y + 1).slice(-2)}`, sub: `Shrawan 1, ${y} to Ashadh end, ${y + 1}` },
          ],
        };
      }
      if (!(y >= 1944 && y <= 2042)) return { error: "Enter an AD year from 1944 to 2042." };
      const ny = bsToAd(`${y + 57}-0-1`);
      return {
        items: [
          { label: `${y} AD is`, value: `${y + 56}/${String(y + 57).slice(-2)} BS`, emphasize: true },
          { label: "From 1 January", value: `${y + 56} BS`, sub: "Until Nepali New Year in mid-April" },
          { label: `Nepali New Year ${y + 57}`, value: ny ? adLabel(ny) : "—", sub: `From then on it's ${y + 57} BS` },
        ],
        note: "Quick rule: AD + 57 = BS from mid-April to December, and AD + 56 = BS from January to mid-April.",
      };
    },
  },

  "x-nepalSambat": {
    fields: [{ k: "d", type: "bsdate", label: "Date (BS)" }],
    cols: 1,
    compute: (v) => {
      const dt = bsToAd(v.d);
      if (!dt) return bad;
      const p = parseBs(v.d);
      const ns = p.m >= 6 ? p.y - 936 : p.y - 937;
      return {
        items: [
          { label: "Nepal Sambat year", value: `ने.सं. ${toNpDigits(ns)}`, sub: `NS ${ns}`, emphasize: true },
          { label: "Bikram Sambat", value: adToBsLabel(dt), sub: adToBsNp(dt) },
          { label: "English date", value: adLabel(dt), sub: `AD ${dt.getFullYear()} − 879 = ${dt.getFullYear() - 879}` },
        ],
        note: "Nepal Sambat begins each year on Mha Puja, the fourth day of Tihar (Kartik Shukla Pratipada), so the new year is usually in Kartik. In the days just before Mha Puja the year may still be one less. Nepal Sambat is a national calendar of Nepal.",
      };
    },
  },

  "x-monthStarts": {
    fields: [{ k: "y", type: "num", label: "Nepali year (BS)", def: "2083" }],
    cols: 1,
    compute: (v) => {
      const y = Math.round(n(v.y));
      if (!(y >= 2001 && y <= 2099)) return { error: "Enter a BS year from 2001 to 2099." };
      let total = 0;
      const rows = BS_MONTHS.map((m, i) => {
        const s = bsToAd(`${y}-${i}-1`); const d = dim(y, i); total += d;
        return [`${m} (${BS_MONTHS_NP[i]})`, s ? `${short(s)}, ${WEEK_EN[s.getDay()].slice(0, 3)}` : "—", s ? short(addDays(s, d - 1)) : "—", String(d)];
      });
      return {
        items: [
          { label: `Days in ${y} BS`, value: String(total), emphasize: true },
          { label: "New Year (1 Baisakh)", value: rows[0][1] },
        ],
        table: { head: ["Month", "Starts", "Ends", "Days"], rows },
      };
    },
  },

  "x-workingDays": {
    fields: [
      { k: "a", type: "bsdate", label: "From (BS)", def: "2083-0-1" },
      { k: "b", type: "bsdate", label: "To (BS), including this day" },
      { k: "off", type: "select", label: "Weekly holiday", def: "sat", options: [["sat", "Saturday only"], ["satsun", "Saturday and Sunday"], ["none", "None (7-day week)"]] },
      { k: "hol", type: "num", label: "Public holidays on working days", def: "0", hint: "Count festivals and public holidays in this period that fall on working days." },
    ],
    compute: (v) => {
      const a = bsToAd(v.a), b = bsToAd(v.b);
      if (!a || !b) return bad;
      if (b < a) return { error: "The end date must be after the start date." };
      let work = 0, sat = 0, sun = 0;
      for (let t = a; t <= b; t = addDays(t, 1)) {
        const w = t.getDay();
        if (w === 6) sat++; if (w === 0) sun++;
        if ((v.off === "sat" || v.off === "satsun") && w === 6) continue;
        if (v.off === "satsun" && w === 0) continue;
        work++;
      }
      const net = Math.max(0, work - (n(v.hol) || 0));
      return {
        items: [
          { label: "Working days", value: String(net), emphasize: true, sub: `${num(net * 8, 0)} working hours at 8 hours a day` },
          { label: "Total days", value: String(days(a, b) + 1) },
          { label: "Saturdays / Sundays", value: `${sat} / ${sun}` },
        ],
        note: "Nepal's government offices follow the official weekly holidays announced by the government. Add festival and public holidays from the Nepali calendar in the last box.",
      };
    },
  },

  "x-weekNum": {
    fields: [{ k: "d", type: "addate", label: "Date (AD)" }],
    cols: 1,
    compute: (v) => {
      const dt = new Date(`${v.d}T00:00:00`);
      if (Number.isNaN(dt.getTime())) return { error: "Pick a date." };
      const t = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()));
      const dayNum = t.getUTCDay() || 7;
      t.setUTCDate(t.getUTCDate() + 4 - dayNum);
      const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
      const week = Math.ceil(((t.getTime() - y0.getTime()) / DAY + 1) / 7);
      const doy = days(new Date(dt.getFullYear(), 0, 1), dt) + 1;
      const yl = days(new Date(dt.getFullYear(), 0, 1), new Date(dt.getFullYear() + 1, 0, 1));
      const bs = bsOf(dt);
      const bsStart = bsToAd(`${bs.y}-0-1`)!;
      return {
        items: [
          { label: "ISO week number", value: `Week ${week}`, emphasize: true, sub: `${t.getUTCFullYear()}-W${String(week).padStart(2, "0")}` },
          { label: "Day of the year", value: `${doy} of ${yl}`, sub: `${yl - doy} days left in ${dt.getFullYear()}` },
          { label: "Week of the Nepali year", value: `Week ${Math.floor(days(bsStart, dt) / 7) + 1} of ${bs.y} BS`, sub: adToBsLabel(dt) },
        ],
      };
    },
  },

  "x-unix": {
    fields: [{ k: "x", type: "text", label: "Unix timestamp or date-time", def: "1767225600", rows: 1, placeholder: "e.g. 1767225600 or 2026-12-05 10:30" }],
    cols: 1,
    compute: (v) => {
      const s = v.x.trim();
      if (!s) return { error: "Enter a timestamp or a date." };
      let ms: number;
      if (/^-?\d+(\.\d+)?$/.test(s)) { const x = Number(s); ms = Math.abs(x) > 1e11 ? x : x * 1000; }
      else { const p = Date.parse(s.includes("T") || /[zZ+]/.test(s) ? s : s.replace(" ", "T") + "+05:45"); if (Number.isNaN(p)) return { error: "Couldn't read that date. Use YYYY-MM-DD HH:MM." }; ms = p; }
      const d = new Date(ms);
      const npt = new Date(ms + (5 * 60 + 45) * 60000);
      const nptStr = `${npt.toISOString().slice(0, 10)} ${npt.toISOString().slice(11, 19)}`;
      return {
        items: [
          { label: "Unix timestamp (seconds)", value: String(Math.floor(ms / 1000)), emphasize: true, sub: `${ms} milliseconds` },
          { label: "Nepal time (NPT, UTC+5:45)", value: nptStr, sub: adToBsLabel(new Date(npt.getUTCFullYear(), npt.getUTCMonth(), npt.getUTCDate())) + " BS" },
          { label: "UTC", value: d.toISOString().replace("T", " ").slice(0, 19) },
        ],
        copy: String(Math.floor(ms / 1000)),
        note: "Dates typed without a time zone are read as Nepal time.",
      };
    },
  },

  "x-eligibility": {
    fields: [{ k: "dob", type: "bsdate", label: "Date of birth (BS)", def: "2066-5-15" }],
    cols: 1,
    compute: (v) => {
      const b = bsToAd(v.dob);
      if (!b) return bad;
      const p = parseBs(v.dob), now = todayAd();
      const list: Array<[string, number, string]> = [
        ["Citizenship certificate (नागरिकता)", 16, "Apply at the District Administration Office"],
        ["Driving licence: motorcycle / scooter", 16, "Category A, K"],
        ["Driving licence: car / jeep", 18, "Category B"],
        ["Voting and voter registration", 18, "Register with the Election Commission"],
        ["Lok Sewa (civil service) job", 18, "Upper limit 35 (40 for women and some groups)"],
        ["National ID, bank account on your own", 16, "With citizenship"],
        ["Legal marriage", 20, "Muluki Civil Code: 20 years for both"],
        ["Contest local elections", 21, "Ward member and above"],
      ];
      const rows = list.map(([what, age, note]) => {
        const d = bsAdd(p, age);
        const ok = d ? d <= now : false;
        return [what, `${age} years`, d ? adToBsLabel(d) : "—", ok ? "Eligible now" : d ? `In ${plural(days(now, d), "day")}` : "—", note];
      });
      const age = bsOf(now).y - p.y - (bsOf(now).m < p.m || (bsOf(now).m === p.m && bsOf(now).d < p.d) ? 1 : 0);
      return {
        items: [{ label: "Your age now", value: plural(age, "year"), emphasize: true, sub: `Born ${adToBsLabel(b)} BS (${short(b)})` }],
        table: { head: ["What", "Minimum age", "Date you qualify (BS)", "Status", "Note"], rows },
        note: "Ages as commonly applied in Nepal; check the office concerned for current rules and documents.",
      };
    },
  },

  "x-bsBirthday": {
    fields: [{ k: "dob", type: "bsdate", label: "Birthday (BS)", def: "2055-7-12" }],
    cols: 1,
    compute: (v) => {
      const b = bsToAd(v.dob);
      if (!b) return bad;
      const p = parseBs(v.dob), now = todayAd(), cur = bsOf(now);
      const rows: string[][] = [];
      let next: Date | null = null, nextAge = 0;
      for (let k = 0; k < 6; k++) {
        const y = cur.y - 1 + k;
        const d = bsToAd(`${y}-${p.m}-${Math.min(p.d, dim(y, p.m))}`);
        if (!d) continue;
        if (!next && d >= now) { next = d; nextAge = y - p.y; }
        rows.push([`${y} BS`, `${y - p.y}`, short(d), WEEK_EN[d.getDay()]]);
      }
      if (!next) return { error: "Date out of range." };
      const left = days(now, next);
      return {
        items: [
          { label: "Next Nepali birthday", value: adLabel(next), emphasize: true, sub: left === 0 ? "Today! शुभ जन्मदिन 🎉" : `In ${plural(left, "day")}` },
          { label: "You turn", value: plural(nextAge, "year") },
          { label: "Birthday in BS", value: `${p.d} ${BS_MONTHS[p.m]}`, sub: `${toNpDigits(p.d)} ${BS_MONTHS_NP[p.m]}` },
        ],
        table: { head: ["Year", "Age", "English date", "Day"], rows },
        note: "Your Nepali birthday falls on a different English date each year. Months with fewer days move a 31st or 32nd birthday to the month's last day.",
      };
    },
  },

  "x-vaccine": {
    fields: [{ k: "dob", type: "bsdate", label: "Baby's date of birth (BS)" }],
    cols: 1,
    compute: (v) => {
      const b = bsToAd(v.dob);
      if (!b) return bad;
      const p = parseBs(v.dob), now = todayAd();
      const W = (w: number) => addDays(b, w * 7), M = (m: number) => bsAdd(p, 0, m);
      const plan: Array<[string, Date | null, string]> = [
        ["At birth", b, "BCG"],
        ["6 weeks", W(6), "Pentavalent (DPT-HepB-Hib) 1, OPV 1, PCV 1, Rota 1"],
        ["10 weeks", W(10), "Pentavalent 2, OPV 2, PCV 2, Rota 2"],
        ["14 weeks", W(14), "Pentavalent 3, OPV 3, fIPV 1"],
        ["9 months", M(9), "MR 1 (measles-rubella), PCV 3, fIPV 2"],
        ["12 months", M(12), "JE (Japanese encephalitis)"],
        ["15 months", M(15), "MR 2, Typhoid (TCV)"],
      ];
      const nextRow = plan.find(([, d]) => d && d >= now);
      const rows = plan.map(([age, d, vac]) => [age, d ? `${adToBsLabel(d)} (${short(d)})` : "—", vac, d ? (d < now ? "Due / done" : `In ${plural(days(now, d), "day")}`) : "—"]);
      return {
        items: [
          { label: "Next vaccine visit", value: nextRow && nextRow[1] ? adToBsLabel(nextRow[1]) : "All routine doses are due", sub: nextRow ? `${nextRow[0]}: ${nextRow[2]}` : "Check the baby's vaccination card", emphasize: true },
          { label: "Baby's age", value: `${plural(Math.floor(days(b, now) / 7), "week")}`, sub: `${plural(days(b, now), "day")}` },
        ],
        table: { head: ["Age", "Date (BS and AD)", "Vaccines", "Status"], rows },
        note: "Based on Nepal's National Immunization Programme schedule. Vaccines are free at government health posts and hospitals. If a dose is missed, go as soon as possible; there is no need to restart. Follow your health worker's advice.",
      };
    },
  },

  "x-bloodDonation": {
    fields: [
      { k: "last", type: "bsdate", label: "Last donation date (BS)" },
      { k: "gap", type: "select", label: "Donation type", def: "3", options: [["3", "Whole blood (every 3 months)"], ["4", "Whole blood, women (every 4 months)"]] },
    ],
    compute: (v) => {
      const a = bsToAd(v.last);
      if (!a) return bad;
      const nx = bsAdd(parseBs(v.last), 0, n(v.gap));
      if (!nx) return { error: "Date out of range." };
      const left = days(todayAd(), nx);
      return {
        items: [
          { label: "You can donate again from", value: adToBsLabel(nx), sub: `${adLabel(nx)}`, emphasize: true },
          { label: "Status", value: left <= 0 ? "You can donate now" : `Wait ${plural(left, "more day")}` },
        ],
        note: "Typical rules: age 18–60, weight at least 45–50 kg, haemoglobin at least 12.5 g/dL and feeling well. The blood bank will check you before donating. Contact Nepal Red Cross Society blood transfusion service for details.",
      };
    },
  },

  /* ---------- Nepali language ---------- */
  "x-dateWords": {
    fields: [{ k: "d", type: "bsdate", label: "Date (BS)" }],
    cols: 1,
    compute: (v) => {
      const dt = bsToAd(v.d);
      if (!dt) return bad;
      const p = parseBs(v.d);
      const short = `वि.सं. ${toNpDigits(p.y)} साल ${BS_MONTHS_NP[p.m]} ${toNpDigits(p.d)} गते ${WEEKDAYS_FULL_NP[dt.getDay()]}`;
      const words = `${nepaliWords(p.y)} साल ${BS_MONTHS_NP[p.m]} महिनाको ${nepaliWords(p.d)} गते ${WEEKDAYS_FULL_NP[dt.getDay()]}`;
      const formal = `${toNpDigits(p.y)}/${toNpDigits(String(p.m + 1).padStart(2, "0"))}/${toNpDigits(String(p.d).padStart(2, "0"))}`;
      return {
        items: [
          { label: "मिति (लेख्ने तरिका)", value: short, emphasize: true },
          { label: "अक्षरमा", value: words },
          { label: "अंकमा", value: formal, sub: `${p.y}/${String(p.m + 1).padStart(2, "0")}/${String(p.d).padStart(2, "0")} BS` },
          { label: "English date", value: adLabel(dt) },
        ],
        copy: `${short}\n${words}`,
      };
    },
  },

  "x-case": {
    fields: [
      { k: "t", type: "text", label: "Your text", def: "all nepali tools makes everyday maths easy", rows: 5 },
      { k: "mode", type: "select", label: "Convert to", def: "title", options: [["upper", "UPPER CASE"], ["lower", "lower case"], ["title", "Title Case"], ["sentence", "Sentence case"], ["alt", "aLtErNaTiNg"], ["slug", "url-slug-format"]] },
    ],
    cols: 1,
    compute: (v) => {
      const t = v.t;
      if (!t.trim()) return { error: "Type or paste some text." };
      const small = new Set(["a", "an", "the", "and", "or", "of", "in", "on", "to", "for", "at", "by"]);
      let out = t;
      switch (v.mode) {
        case "upper": out = t.toUpperCase(); break;
        case "lower": out = t.toLowerCase(); break;
        case "title": out = t.toLowerCase().replace(/\S+/g, (w, i) => (i > 0 && small.has(w) ? w : w[0].toUpperCase() + w.slice(1))); break;
        case "sentence": out = t.toLowerCase().replace(/(^\s*\w|[.!?।]\s+\w)/g, (m) => m.toUpperCase()); break;
        case "alt": { let k = 0; out = [...t].map((c) => (/[a-z]/i.test(c) ? (k++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c)).join(""); break; }
        case "slug": out = t.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-"); break;
      }
      return { items: [{ label: "Result", value: out, emphasize: true }], copy: out };
    },
  },

  "x-barakhari": {
    fields: [{ k: "c", type: "select", label: "Consonant (व्यञ्जन)", def: "क", options: DEVA_CONS.map((c) => [c, c] as [string, string]) }],
    cols: 1,
    compute: (v) => {
      const forms = MATRA.map((m) => v.c + m);
      return {
        items: [{ label: `${v.c} को बाह्रखरी`, value: forms.join("  "), emphasize: true }],
        table: { head: ["Form", "Vowel sign", "Romanised"], rows: forms.map((f, i) => [f, MATRA[i] ? `◌${MATRA[i]}` : "(none)", ["a", "aa", "i", "ii", "u", "uu", "e", "ai", "o", "au", "am", "ah"][i]]) },
        copy: forms.join(" "),
      };
    },
  },

  "x-numbers100": {
    fields: [
      { k: "from", type: "num", label: "From", def: "1" },
      { k: "to", type: "num", label: "To", def: "100" },
    ],
    compute: (v) => {
      const a = Math.round(n(v.from)), b = Math.round(n(v.to));
      if (!(a >= 0 && b >= a)) return { error: "Enter a valid range." };
      if (b - a > 500) return { error: "Show up to 500 numbers at a time." };
      const rows: string[][] = [];
      for (let k = a; k <= b; k++) rows.push([String(k), toNpDigits(k), k === 0 ? "शून्य" : nepaliWords(k)]);
      return {
        items: [{ label: "Numbers", value: `${a} to ${b}`, emphasize: true, sub: `${toNpDigits(a)} देखि ${toNpDigits(b)} सम्म` }],
        table: { head: ["English", "नेपाली अंक", "अक्षरमा"], rows },
        copy: rows.map((r) => `${r[0]} ${r[1]} ${r[2]}`).join("\n"),
      };
    },
  },

  "x-textClean": {
    fields: [
      { k: "t", type: "text", label: "Paste your text", def: "This   text has    extra spaces.\n\n\n\nAnd  too many blank lines.  ", rows: 6 },
      { k: "mode", type: "select", label: "Clean up", def: "all", options: [["all", "Everything below"], ["spaces", "Extra spaces only"], ["lines", "Blank lines only"], ["breaks", "Join all lines into one paragraph"], ["dupes", "Remove duplicate lines"]] },
    ],
    cols: 1,
    compute: (v) => {
      let t = v.t;
      if (!t.trim()) return { error: "Paste some text." };
      const before = t.length;
      const sp = (s: string) => s.replace(/[ \t ]+/g, " ").replace(/ +\n/g, "\n").replace(/\n +/g, "\n");
      if (v.mode === "spaces" || v.mode === "all") t = sp(t);
      if (v.mode === "lines" || v.mode === "all") t = t.replace(/\n{3,}/g, "\n\n");
      if (v.mode === "breaks") t = sp(t).replace(/\s*\n\s*/g, " ");
      if (v.mode === "dupes") { const seen = new Set<string>(); t = t.split("\n").filter((l) => { const k = l.trim(); if (!k) return true; if (seen.has(k)) return false; seen.add(k); return true; }).join("\n"); }
      t = t.trim();
      return {
        items: [
          { label: "Clean text", value: t, emphasize: true },
          { label: "Characters removed", value: num(before - t.length, 0) },
        ],
        copy: t,
      };
    },
  },
};
