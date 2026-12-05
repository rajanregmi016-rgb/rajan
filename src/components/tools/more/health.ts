import { n, rs, num, pct, type Configs } from "@/components/tools/more/helpers";

const SEX: Array<[string, string]> = [["m", "Male"], ["f", "Female"]];
const ACT: Array<[string, string]> = [
  ["1.2", "Little or no exercise"], ["1.375", "Light (1–3 days a week)"], ["1.55", "Moderate (3–5 days)"],
  ["1.725", "Hard (6–7 days)"], ["1.9", "Very hard / physical job"],
];
const bmr = (sex: string, kg: number, cm: number, age: number) => 10 * kg + 6.25 * cm - 5 * age + (sex === "m" ? 5 : -161);

const BURN_MET = [3.5, 4.3, 6.5, 9.8, 7.5, 5.0, 7.0, 5.0, 6.0, 5.8, 3.0, 8.0, 4.0, 3.3, 5.0, 8.0];

export const HEALTH_CONFIGS: Configs = {
  "x-bodyFat": {
    fields: [
      { k: "sex", type: "select", label: "Sex", def: "m", options: SEX },
      { k: "h", type: "num", label: "Height", def: "170", suffix: "cm" },
      { k: "neck", type: "num", label: "Neck", def: "38", suffix: "cm" },
      { k: "waist", type: "num", label: "Waist (at navel)", def: "86", suffix: "cm" },
      { k: "hip", type: "num", label: "Hip (women only)", def: "95", suffix: "cm" },
      { k: "kg", type: "num", label: "Weight", def: "70", suffix: "kg" },
    ],
    compute: (v) => {
      const h = n(v.h), ne = n(v.neck), w = n(v.waist), hip = n(v.hip), kg = n(v.kg);
      if (!(h > 0 && ne > 0 && w > 0)) return { error: "Enter height, neck and waist." };
      const bf = v.sex === "m"
        ? 495 / (1.0324 - 0.19077 * Math.log10(w - ne) + 0.15456 * Math.log10(h)) - 450
        : 495 / (1.29579 - 0.35004 * Math.log10(w + hip - ne) + 0.221 * Math.log10(h)) - 450;
      if (!Number.isFinite(bf) || bf <= 0 || bf > 70) return { error: "Please check the measurements: waist must be larger than neck." };
      const cats = v.sex === "m" ? [[6, "Essential fat"], [14, "Athletic"], [18, "Fit"], [25, "Average"], [99, "High"]] : [[14, "Essential fat"], [21, "Athletic"], [25, "Fit"], [32, "Average"], [99, "High"]];
      const cat = (cats.find(([lim]) => bf < (lim as number)) ?? cats[4])[1] as string;
      return {
        items: [
          { label: "Body fat", value: pct(bf, 1), sub: cat, emphasize: true },
          { label: "Fat mass", value: kg > 0 ? `${num((kg * bf) / 100, 1)} kg` : "—" },
          { label: "Lean mass", value: kg > 0 ? `${num(kg - (kg * bf) / 100, 1)} kg` : "—" },
        ],
        note: "US Navy tape-measure method. It's usually within 3%–4% of lab tests. Measure in the morning, tape snug but not tight.",
      };
    },
  },

  "x-weightLoss": {
    fields: [
      { k: "sex", type: "select", label: "Sex", def: "f", options: SEX },
      { k: "age", type: "num", label: "Age", def: "30", suffix: "years" },
      { k: "cm", type: "num", label: "Height", def: "158", suffix: "cm" },
      { k: "kg", type: "num", label: "Current weight", def: "68", suffix: "kg" },
      { k: "goal", type: "num", label: "Goal weight", def: "60", suffix: "kg" },
      { k: "act", type: "select", label: "Activity", def: "1.375", options: ACT },
      { k: "rate", type: "select", label: "Pace", def: "0.5", options: [["0.25", "Slow: 0.25 kg a week"], ["0.5", "Steady: 0.5 kg a week"], ["0.75", "Fast: 0.75 kg a week"]] },
    ],
    compute: (v) => {
      const age = n(v.age), cm = n(v.cm), kg = n(v.kg), goal = n(v.goal), rate = n(v.rate);
      if (!(age > 0 && cm > 0 && kg > 0 && goal > 0)) return { error: "Fill in all the boxes." };
      const tdee = bmr(v.sex, kg, cm, age) * n(v.act);
      const diff = kg - goal;
      const gain = diff < 0;
      const daily = tdee + (gain ? 1 : -1) * (rate * 7700) / 7;
      const floor = v.sex === "m" ? 1500 : 1200;
      const weeks = Math.abs(diff) / rate;
      const end = new Date(Date.now() + weeks * 7 * 864e5);
      return {
        items: [
          { label: gain ? "Eat per day to gain" : "Eat per day to lose", value: `${num(Math.max(daily, gain ? daily : floor), 0)} kcal`, emphasize: true, sub: !gain && daily < floor ? `Raised to the safe minimum of ${floor} kcal` : `${num(Math.abs(daily - tdee), 0)} kcal ${gain ? "above" : "below"} maintenance` },
          { label: "Maintenance calories", value: `${num(tdee, 0)} kcal`, sub: "To stay at your current weight" },
          { label: "Time to reach goal", value: `${num(weeks, 0)} weeks`, sub: `Around ${end.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}` },
        ],
        note: "1 kg of body fat is about 7,700 kcal. Losing 0.5 kg a week is safe for most adults. A plate with half vegetables, a quarter dal or protein and a quarter rice is an easy way to cut calories in a Nepali diet.",
      };
    },
  },

  "x-protein": {
    fields: [
      { k: "kg", type: "num", label: "Body weight", def: "65", suffix: "kg" },
      { k: "goal", type: "select", label: "Your goal", def: "1.0", options: [["0.8", "Healthy adult, little exercise"], ["1.0", "Active / regular exercise"], ["1.6", "Building muscle (gym)"], ["1.2", "Over 60 years"], ["1.1", "Pregnant or breastfeeding"]] },
    ],
    compute: (v) => {
      const kg = n(v.kg), f = n(v.goal);
      if (!(kg > 0)) return { error: "Enter your weight." };
      const g = kg * f;
      return {
        items: [
          { label: "Protein per day", value: `${num(g, 0)} g`, emphasize: true, sub: `${num(f, 1)} g per kg of body weight` },
          { label: "Per meal (3 meals)", value: `${num(g / 3, 0)} g` },
        ],
        table: {
          head: ["Food", "Protein", "Amount for your day"],
          rows: [
            ["Eggs (1 large)", "6 g", `${num(g / 6, 0)} eggs`], ["Chicken (100 g cooked)", "27 g", `${num((g / 27) * 100, 0)} g`],
            ["Dal (1 bowl cooked)", "9 g", `${num(g / 9, 1)} bowls`], ["Paneer (100 g)", "18 g", `${num((g / 18) * 100, 0)} g`],
            ["Milk (1 glass)", "8 g", `${num(g / 8, 1)} glasses`], ["Soybean / bhatmas (100 g roasted)", "36 g", `${num((g / 36) * 100, 0)} g`],
          ],
          caption: "If you ate only one food (for comparison)",
        },
        note: "Spread protein through the day. People with kidney disease should follow their doctor's advice on protein.",
      };
    },
  },

  "x-heartRate": {
    fields: [
      { k: "age", type: "num", label: "Age", def: "30", suffix: "years" },
      { k: "rest", type: "num", label: "Resting heart rate", def: "70", suffix: "bpm", hint: "Count your pulse for 60 seconds after waking up." },
    ],
    compute: (v) => {
      const age = n(v.age), rest = n(v.rest);
      if (!(age > 0 && age < 110)) return { error: "Enter your age." };
      const max = 208 - 0.7 * age;
      const hrr = rest > 0 ? max - rest : 0;
      const z = (lo: number, hi: number) => rest > 0 ? `${Math.round(rest + hrr * lo)}–${Math.round(rest + hrr * hi)} bpm` : `${Math.round(max * lo)}–${Math.round(max * hi)} bpm`;
      return {
        items: [
          { label: "Maximum heart rate", value: `${Math.round(max)} bpm`, emphasize: true, sub: "Tanaka formula: 208 − 0.7 × age" },
          { label: "Fat-burn zone (60–70%)", value: z(0.6, 0.7) },
          { label: "Cardio zone (70–80%)", value: z(0.7, 0.8) },
        ],
        table: { head: ["Zone", "Effort", "Heart rate"], rows: [["1", "Very light (50–60%)", z(0.5, 0.6)], ["2", "Light (60–70%)", z(0.6, 0.7)], ["3", "Moderate (70–80%)", z(0.7, 0.8)], ["4", "Hard (80–90%)", z(0.8, 0.9)], ["5", "Maximum (90–100%)", z(0.9, 1)]] },
        note: rest > 0 ? "Zones use the Karvonen method (heart-rate reserve), which accounts for your fitness." : "Add your resting heart rate for more personal zones.",
      };
    },
  },

  "x-bp": {
    fields: [
      { k: "sys", type: "num", label: "Systolic (upper number)", def: "128", suffix: "mmHg" },
      { k: "dia", type: "num", label: "Diastolic (lower number)", def: "82", suffix: "mmHg" },
    ],
    compute: (v) => {
      const s = n(v.sys), d = n(v.dia);
      if (!(s > 50 && d > 30)) return { error: "Enter both blood pressure numbers." };
      let cat = "Normal", tip = "Keep up a healthy lifestyle.";
      if (s >= 180 || d >= 120) { cat = "Hypertensive crisis"; tip = "Seek medical help immediately."; }
      else if (s >= 140 || d >= 90) { cat = "High blood pressure (stage 2)"; tip = "See a doctor soon. Medicine is usually needed."; }
      else if (s >= 130 || d >= 80) { cat = "High blood pressure (stage 1)"; tip = "Talk to a doctor. Cut salt, move more and recheck."; }
      else if (s >= 120) { cat = "Elevated"; tip = "Cut down on salt, achar and processed food, and exercise."; }
      else if (s < 90 || d < 60) { cat = "Low blood pressure"; tip = "Usually fine if you feel well. See a doctor if dizzy or faint."; }
      return {
        items: [
          { label: "Your reading", value: `${s}/${d} mmHg`, sub: cat, emphasize: true },
          { label: "What to do", value: cat === "Normal" ? "No action needed" : "Take action", sub: tip },
          { label: "Pulse pressure", value: `${s - d} mmHg`, sub: "Difference between the two numbers" },
        ],
        table: { head: ["Category", "Systolic", "Diastolic"], rows: [["Normal", "below 120", "and below 80"], ["Elevated", "120–129", "and below 80"], ["Stage 1 high", "130–139", "or 80–89"], ["Stage 2 high", "140 or more", "or 90 or more"], ["Crisis", "180 or more", "or 120 or more"]] },
        note: "Categories follow the American Heart Association guideline. One reading isn't a diagnosis: measure on several days, seated and rested. High blood pressure is common in Nepal and often has no symptoms.",
      };
    },
  },

  "x-whr": {
    fields: [
      { k: "sex", type: "select", label: "Sex", def: "m", options: SEX },
      { k: "waist", type: "num", label: "Waist", def: "90", suffix: "cm" },
      { k: "hip", type: "num", label: "Hip", def: "98", suffix: "cm" },
      { k: "h", type: "num", label: "Height (for waist-to-height)", def: "168", suffix: "cm" },
    ],
    compute: (v) => {
      const w = n(v.waist), hp = n(v.hip), h = n(v.h);
      if (!(w > 0 && hp > 0)) return { error: "Enter waist and hip." };
      const r = w / hp, lim = v.sex === "m" ? 0.9 : 0.85;
      const wLim = v.sex === "m" ? 90 : 80;
      return {
        items: [
          { label: "Waist-to-hip ratio", value: num(r, 2), sub: r > lim ? `Above ${lim}: higher heart and diabetes risk` : `Healthy (under ${lim})`, emphasize: true },
          { label: "Waist size", value: `${num(w, 0)} cm`, sub: w >= wLim ? `At or above ${wLim} cm, the Asian cut-off for central obesity` : `Below the ${wLim} cm Asian cut-off` },
          { label: "Waist-to-height ratio", value: h > 0 ? num(w / h, 2) : "—", sub: h > 0 ? (w / h >= 0.5 ? "0.5 or more: keep your waist under half your height" : "Healthy (under 0.5)") : undefined },
        ],
        note: "WHO uses 0.90 (men) and 0.85 (women) for waist-to-hip. For South Asians, a waist of 90 cm (men) or 80 cm (women) signals higher risk even at a normal BMI.",
      };
    },
  },

  "x-sleep": {
    fields: [
      { k: "mode", type: "select", label: "I want to", def: "wake", options: [["wake", "Wake up at a set time"], ["sleep", "Go to sleep now / at a set time"]] },
      { k: "time", type: "time", label: "Time", def: "06:00" },
      { k: "fall", type: "num", label: "Minutes to fall asleep", def: "15", suffix: "min" },
    ],
    compute: (v) => {
      const [hh, mm] = v.time.split(":").map(Number);
      if (!Number.isFinite(hh)) return { error: "Pick a time." };
      const base = hh * 60 + mm, fall = n(v.fall) || 0;
      const fmt = (m: number) => { const x = ((Math.round(m) % 1440) + 1440) % 1440; const h = Math.floor(x / 60), mi = x % 60; return `${((h + 11) % 12) + 1}:${String(mi).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
      const cycles = [6, 5, 4];
      const rows = cycles.map((c) => {
        const t = v.mode === "wake" ? base - c * 90 - fall : base + fall + c * 90;
        return [`${c} cycles`, `${num(c * 1.5, 1)} hours`, fmt(t)];
      });
      return {
        items: [
          { label: v.mode === "wake" ? "Best time to go to bed" : "Best time to wake up", value: rows[1][2], sub: "5 cycles (7.5 hours) of sleep", emphasize: true },
          { label: "Also good", value: `${rows[0][2]} or ${rows[2][2]}`, sub: "6 or 4 cycles" },
        ],
        table: { head: ["Sleep", "Hours", v.mode === "wake" ? "Bedtime" : "Wake-up time"], rows },
        note: "Sleep runs in cycles of about 90 minutes. Waking at the end of a cycle helps you feel less groggy. Adults need 7–9 hours; teenagers 8–10.",
      };
    },
  },

  "x-steps": {
    fields: [
      { k: "steps", type: "num", label: "Steps", def: "10000" },
      { k: "h", type: "num", label: "Height", def: "165", suffix: "cm" },
      { k: "kg", type: "num", label: "Weight", def: "65", suffix: "kg" },
      { k: "pace", type: "select", label: "Pace", def: "normal", options: [["slow", "Slow walk"], ["normal", "Normal walk"], ["brisk", "Brisk walk"], ["run", "Running"]] },
    ],
    compute: (v) => {
      const s = n(v.steps), h = n(v.h), kg = n(v.kg);
      if (!(s > 0 && h > 0)) return { error: "Enter steps and height." };
      const stride = (v.pace === "run" ? 0.65 : 0.415) * h / 100;
      const km = (s * stride) / 1000;
      const speed = { slow: 3.2, normal: 4.8, brisk: 6.0, run: 9.5 }[v.pace as "slow"] ?? 4.8;
      const met = { slow: 2.8, normal: 3.5, brisk: 4.3, run: 9.8 }[v.pace as "slow"] ?? 3.5;
      const hours = km / speed;
      const kcal = kg > 0 ? met * kg * hours : NaN;
      return {
        items: [
          { label: "Distance", value: `${num(km, 2)} km`, emphasize: true, sub: `Stride about ${num(stride * 100, 0)} cm` },
          { label: "Calories burned", value: Number.isFinite(kcal) ? `${num(kcal, 0)} kcal` : "—" },
          { label: "Time taken", value: `${num(hours * 60, 0)} minutes` },
        ],
        note: "Stride length is estimated from height (about 41.5% of height when walking). Measure 10 steps with a tape for a more exact result.",
      };
    },
  },

  "x-burned": {
    fields: [
      { k: "act", type: "select", label: "Activity", def: "0", options: [["0", "Walking (normal)"], ["1", "Walking (brisk)"], ["2", "Trekking / hiking uphill"], ["3", "Running (10 km/h)"], ["4", "Cycling (moderate)"], ["5", "Dancing"], ["6", "Football"], ["7", "Cricket"], ["8", "Badminton"], ["9", "Swimming (easy)"], ["10", "Yoga"], ["11", "Skipping rope (slow)"], ["12", "Farm work (digging, carrying)"], ["13", "Housework (mopping, cleaning)"], ["14", "Gym (weights)"], ["15", "Stair climbing"]] },
      { k: "kg", type: "num", label: "Weight", def: "65", suffix: "kg" },
      { k: "min", type: "num", label: "Duration", def: "45", suffix: "minutes" },
    ],
    compute: (v) => {
      const met = BURN_MET[n(v.act)] ?? 3.5, kg = n(v.kg), min = n(v.min);
      if (!(kg > 0 && min > 0)) return { error: "Enter weight and time." };
      const kcal = met * kg * (min / 60);
      return {
        items: [
          { label: "Calories burned", value: `${num(kcal, 0)} kcal`, emphasize: true, sub: `MET ${met}` },
          { label: "Equal to", value: `${num(kcal / 130, 1)} cups of rice`, sub: "1 cup cooked rice ≈ 130 kcal" },
          { label: "Per 10 minutes", value: `${num(kcal / (min / 10), 0)} kcal` },
        ],
        note: "Uses MET values from the Compendium of Physical Activities. Real burn depends on effort, fitness and terrain.",
      };
    },
  },

  "x-pace": {
    fields: [
      { k: "km", type: "num", label: "Distance", def: "5", suffix: "km" },
      { k: "h", type: "num", label: "Hours", def: "0" },
      { k: "m", type: "num", label: "Minutes", def: "30" },
      { k: "s", type: "num", label: "Seconds", def: "0" },
    ],
    cols: 2,
    compute: (v) => {
      const km = n(v.km), t = (n(v.h) || 0) * 3600 + (n(v.m) || 0) * 60 + (n(v.s) || 0);
      if (!(km > 0 && t > 0)) return { error: "Enter distance and time." };
      const pace = t / km;
      const mmss = (sec: number) => { const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.round(sec % 60); return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`; };
      return {
        items: [
          { label: "Pace", value: `${mmss(pace)} per km`, emphasize: true },
          { label: "Speed", value: `${num((km / t) * 3600, 2)} km/h` },
        ],
        table: { head: ["Race", "Finish time at this pace"], rows: [["5 km", mmss(pace * 5)], ["10 km", mmss(pace * 10)], ["Half marathon (21.1 km)", mmss(pace * 21.0975)], ["Marathon (42.2 km)", mmss(pace * 42.195)]] },
      };
    },
  },

  "x-smoking": {
    fields: [
      { k: "per", type: "num", label: "Cigarettes per day", def: "10" },
      { k: "price", type: "num", label: "Price per cigarette", def: "20", suffix: "Rs" },
      { k: "years", type: "num", label: "Years smoking", def: "10", suffix: "years" },
    ],
    compute: (v) => {
      const p = n(v.per), pr = n(v.price), y = n(v.years) || 0;
      if (!(p > 0 && pr > 0)) return { error: "Enter cigarettes and price." };
      const day = p * pr;
      return {
        items: [
          { label: "Spent per year", value: rs(day * 365), emphasize: true },
          { label: "Spent per month", value: rs(day * 30.4) },
          { label: `Spent in ${y} years`, value: rs(day * 365 * y) },
          { label: "Saved in 10 years if you quit", value: rs(day * 365 * 10), sub: "Before any price increase" },
        ],
        note: "Smoking kills thousands of people in Nepal each year. Free help: ask at your nearest health post or hospital about quitting support.",
      };
    },
  },

  "x-pregGain": {
    fields: [
      { k: "kg", type: "num", label: "Weight before pregnancy", def: "52", suffix: "kg" },
      { k: "cm", type: "num", label: "Height", def: "155", suffix: "cm" },
      { k: "twins", type: "select", label: "Babies", def: "1", options: [["1", "One baby"], ["2", "Twins"]] },
      { k: "week", type: "num", label: "Current week of pregnancy", def: "20", min: 1, max: 42 },
    ],
    compute: (v) => {
      const kg = n(v.kg), cm = n(v.cm), wk = n(v.week);
      if (!(kg > 0 && cm > 0)) return { error: "Enter weight and height." };
      const bmi = kg / Math.pow(cm / 100, 2);
      const twin = v.twins === "2";
      const [lo, hi, cat] = bmi < 18.5 ? [12.5, 18, "Underweight"] : bmi < 25 ? (twin ? [17, 25, "Normal"] : [11.5, 16, "Normal"]) : bmi < 30 ? (twin ? [14, 23, "Overweight"] : [7, 11.5, "Overweight"]) : (twin ? [11, 19, "Obese"] : [5, 9, "Obese"]);
      const first = 1.5;
      const nowLo = wk <= 13 ? first * (wk / 13) * 0.5 : first * 0.5 + ((lo - first * 0.5) * (wk - 13)) / 27;
      const nowHi = wk <= 13 ? first * (wk / 13) * 1.33 : first + ((hi - first) * (wk - 13)) / 27;
      return {
        items: [
          { label: "Healthy total gain", value: `${lo}–${hi} kg`, emphasize: true, sub: `Pre-pregnancy BMI ${num(bmi, 1)} (${cat})` },
          { label: `By week ${wk}`, value: `${num(Math.max(0, nowLo), 1)}–${num(Math.max(0, Math.min(hi, nowHi)), 1)} kg`, sub: `Weight about ${num(kg + Math.max(0, nowLo), 1)}–${num(kg + Math.max(0, Math.min(hi, nowHi)), 1)} kg` },
          { label: "Target weight at birth", value: `${num(kg + lo, 1)}–${num(kg + hi, 1)} kg` },
        ],
        note: "Based on the Institute of Medicine (IOM) guideline. Follow your doctor or ANC nurse's advice and attend all antenatal check-ups.",
      };
    },
  },
};
