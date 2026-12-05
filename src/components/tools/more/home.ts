import { n, rs, num, pct, type Configs } from "@/components/tools/more/helpers";

const parseList = (s: string) => s.split(/[\s,;]+/).map(Number).filter((x) => Number.isFinite(x) && x > 0);

export const HOME_CONFIGS: Configs = {
  "x-inverter": {
    fields: [
      { k: "load", type: "num", label: "Load running on backup", def: "300", suffix: "watts", hint: "e.g. 5 LED bulbs (50 W) + 2 fans (150 W) + TV (80 W) + Wi-Fi (20 W)." },
      { k: "ah", type: "num", label: "Battery capacity", def: "150", suffix: "Ah" },
      { k: "batt", type: "num", label: "Number of batteries", def: "1" },
      { k: "v", type: "select", label: "Battery voltage", def: "12", options: [["12", "12 V (normal inverter battery)"], ["24", "24 V"], ["48", "48 V"]] },
      { k: "type", type: "select", label: "Battery type", def: "0.5", options: [["0.5", "Tubular / lead-acid (use 50%)"], ["0.8", "Lithium (use 80%)"]] },
    ],
    compute: (v) => {
      const load = n(v.load), ah = n(v.ah), b = n(v.batt) || 1, V = n(v.v), dod = n(v.type);
      if (!(load > 0 && ah > 0)) return { error: "Enter the load and battery size." };
      const wh = ah * V * b;
      const hrs = (wh * dod * 0.85) / load;
      return {
        items: [
          { label: "Backup time", value: `${Math.floor(hrs)} h ${Math.round((hrs % 1) * 60)} min`, emphasize: true, sub: `At ${num(load, 0)} W load` },
          { label: "Inverter size needed", value: `${num(Math.ceil((load / 0.8) / 100) * 100, 0)} VA or more`, sub: "Load ÷ 0.8 power factor" },
          { label: "Battery energy", value: `${num(wh / 1000, 2)} kWh`, sub: `${num(wh * dod / 1000, 2)} kWh usable` },
        ],
        note: "Assumes 85% inverter efficiency. Lead-acid batteries last longer if you don't drain them below half. Fridges, irons and water pumps need much bigger inverters.",
      };
    },
  },

  "x-solar": {
    fields: [
      { k: "units", type: "num", label: "Electricity you want from solar", def: "5", suffix: "units (kWh) / day", hint: "Monthly NEA units ÷ 30." },
      { k: "sun", type: "num", label: "Peak sun hours", def: "4.5", suffix: "hours", hint: "About 4–5.5 in most of Nepal." },
      { k: "panel", type: "num", label: "Panel size", def: "550", suffix: "watts" },
      { k: "backup", type: "num", label: "Battery backup wanted", def: "4", suffix: "hours at night" },
      { k: "cost", type: "num", label: "Installed cost per kW (estimate)", def: "100000", suffix: "Rs" },
    ],
    compute: (v) => {
      const u = n(v.units), sun = n(v.sun), p = n(v.panel), bk = n(v.backup) || 0;
      if (!(u > 0 && sun > 0 && p > 0)) return { error: "Enter daily units, sun hours and panel size." };
      const kw = u / (sun * 0.75);
      const panels = Math.ceil((kw * 1000) / p);
      const battKwh = (u / 24) * bk / 0.8;
      return {
        items: [
          { label: "Solar system size", value: `${num(kw, 2)} kW`, emphasize: true, sub: `${panels} panels of ${num(p, 0)} W` },
          { label: "Battery for backup", value: `${num(battKwh, 1)} kWh`, sub: `≈ ${Math.ceil((battKwh * 1000) / (12 * 150 * 0.5))} × 150 Ah 12 V tubular` },
          { label: "Rough cost", value: rs((panels * p / 1000) * n(v.cost)), sub: "Panels, inverter and fitting; batteries extra" },
          { label: "Roof space", value: `${num(panels * 2.6, 0)} m²`, sub: `about ${num(panels * 28, 0)} sq ft` },
        ],
        note: "Uses 75% system efficiency for dust, heat and wiring losses. Get a site survey before buying; hills and shade change the result.",
      };
    },
  },

  "x-appliance": {
    fields: [
      { k: "w", type: "num", label: "Appliance power", def: "1500", suffix: "watts", hint: "Printed on the label: e.g. heater 1500–2000 W, fridge 150 W, rice cooker 700 W." },
      { k: "h", type: "num", label: "Hours used per day", def: "3" },
      { k: "d", type: "num", label: "Days per month", def: "30" },
      { k: "qty", type: "num", label: "How many", def: "1" },
      { k: "rate", type: "num", label: "Electricity rate", def: "11", suffix: "Rs / unit", hint: "Your bill's average rate per unit." },
    ],
    compute: (v) => {
      const w = n(v.w), h = n(v.h), d = n(v.d), q = n(v.qty) || 1, r = n(v.rate) || 0;
      if (!(w > 0 && h > 0 && d > 0)) return { error: "Enter watts, hours and days." };
      const units = (w * h * d * q) / 1000;
      return {
        items: [
          { label: "Units per month", value: `${num(units, 1)} kWh`, emphasize: true },
          { label: "Cost per month", value: rs(units * r) },
          { label: "Cost per year", value: rs(units * r * 12) },
          { label: "Per hour of use", value: rs((w * q / 1000) * r), sub: `${num(w * q / 1000, 2)} units` },
        ],
        note: "1 unit = 1 kWh = 1,000 watts for 1 hour. NEA charges in slabs, so extra units can cost more than your average rate.",
      };
    },
  },

  "x-ev": {
    fields: [
      { k: "type", type: "select", label: "Vehicle type", def: "car", options: [["car", "Car"], ["scooter", "Scooter / bike"]] },
      { k: "km", type: "num", label: "Distance per month", def: "1000", suffix: "km" },
      { k: "petrol", type: "num", label: "Petrol price", def: "160", suffix: "Rs / litre" },
      { k: "mileage", type: "num", label: "Petrol mileage", def: "14", suffix: "km / litre" },
      { k: "kwh", type: "num", label: "EV use", def: "15", suffix: "kWh / 100 km", hint: "Cars ~13–18; scooters ~3–5." },
      { k: "rate", type: "num", label: "Charging cost", def: "12", suffix: "Rs / unit" },
    ],
    compute: (v) => {
      const km = n(v.km), p = n(v.petrol), m = n(v.mileage), e = n(v.kwh), r = n(v.rate);
      if (!(km > 0 && p > 0 && m > 0 && e > 0 && r > 0)) return { error: "Fill in all the boxes." };
      const pc = (km / m) * p, ec = (km / 100) * e * r;
      return {
        items: [
          { label: "You save per month", value: rs(pc - ec), emphasize: true, sub: `${rs((pc - ec) * 12)} a year` },
          { label: "Petrol cost per month", value: rs(pc), sub: `Rs ${num(p / m, 2)} per km` },
          { label: "EV charging per month", value: rs(ec), sub: `Rs ${num((e * r) / 100, 2)} per km` },
        ],
        note: "Running cost only. EVs also save on oil changes and servicing, but battery replacement and resale value matter for the full picture.",
      };
    },
  },

  "x-rod": {
    fields: [
      { k: "dia", type: "select", label: "Rod diameter", def: "12", options: [["8", "8 mm"], ["10", "10 mm"], ["12", "12 mm"], ["16", "16 mm"], ["20", "20 mm"], ["25", "25 mm"], ["32", "32 mm"]] },
      { k: "len", type: "num", label: "Total length", def: "120", suffix: "metres", hint: "One full rod is 12 m (about 40 ft)." },
      { k: "price", type: "num", label: "Rod price", def: "110", suffix: "Rs / kg" },
    ],
    compute: (v) => {
      const d = n(v.dia), L = n(v.len), pr = n(v.price) || 0;
      if (!(L > 0)) return { error: "Enter the length." };
      const kgm = (d * d) / 162;
      const kg = kgm * L;
      return {
        items: [
          { label: "Total weight", value: `${num(kg, 1)} kg`, emphasize: true, sub: `${num(kg / 1000, 3)} tonnes` },
          { label: "Weight per metre", value: `${num(kgm, 3)} kg/m`, sub: `${num(kgm * 12, 2)} kg per 12 m rod` },
          { label: "Number of 12 m rods", value: num(Math.ceil(L / 12), 0) },
          { label: "Cost", value: rs(kg * pr) },
        ],
        table: { head: ["Diameter", "kg per metre", "kg per 12 m rod"], rows: [8, 10, 12, 16, 20, 25].map((x) => [`${x} mm`, num((x * x) / 162, 3), num(((x * x) / 162) * 12, 2)]) },
        note: "Formula: weight (kg/m) = D² ÷ 162, with D in mm. Actual TMT bars can vary a little by brand.",
      };
    },
  },

  "x-plaster": {
    fields: [
      { k: "area", type: "num", label: "Wall area to plaster", def: "100", suffix: "m²", hint: "1 m² ≈ 10.76 sq ft." },
      { k: "thick", type: "select", label: "Thickness", def: "12", options: [["12", "12 mm (inside walls)"], ["15", "15 mm"], ["20", "20 mm (outside walls)"]] },
      { k: "mix", type: "select", label: "Cement : sand", def: "4", options: [["3", "1:3"], ["4", "1:4 (common)"], ["5", "1:5"], ["6", "1:6"]] },
      { k: "cement", type: "num", label: "Cement price", def: "800", suffix: "Rs / bag" },
    ],
    compute: (v) => {
      const a = n(v.area), t = n(v.thick) / 1000, mix = n(v.mix);
      if (!(a > 0)) return { error: "Enter the wall area." };
      const dry = a * t * 1.27 * 1.2; // dry volume + 20% for uneven walls and waste
      const cem = dry / (1 + mix), sand = (dry * mix) / (1 + mix);
      const bags = cem / 0.0347;
      return {
        items: [
          { label: "Cement", value: `${num(Math.ceil(bags), 0)} bags (50 kg)`, emphasize: true, sub: rs(Math.ceil(bags) * (n(v.cement) || 0)) },
          { label: "Sand", value: `${num(sand, 2)} m³`, sub: `${num(sand * 35.31, 0)} cu ft` },
          { label: "Wet mortar volume", value: `${num(a * t, 2)} m³` },
        ],
        note: "Adds 27% for dry volume and 20% for uneven walls and wastage. Sand in Nepal is often sold by the truck or tractor load (100–150 cu ft).",
      };
    },
  },

  "x-construction": {
    fields: [
      { k: "area", type: "num", label: "Built-up area (all floors)", def: "2000", suffix: "sq ft" },
      { k: "quality", type: "select", label: "Finish quality", def: "4000", options: [["3200", "Basic (around Rs 3,200 / sq ft)"], ["4000", "Standard (around Rs 4,000 / sq ft)"], ["5200", "Premium (around Rs 5,200 / sq ft)"]] },
      { k: "rate", type: "num", label: "Or your own rate", def: "", suffix: "Rs / sq ft" },
    ],
    compute: (v) => {
      const a = n(v.area), r = n(v.rate) > 0 ? n(v.rate) : n(v.quality);
      if (!(a > 0)) return { error: "Enter the area." };
      const tot = a * r;
      const split: Array<[string, number]> = [["Cement, rod, bricks, sand, aggregate", 0.45], ["Labour", 0.25], ["Finishing: tiles, paint, doors, windows", 0.15], ["Plumbing and electrical", 0.1], ["Design, approval and other", 0.05]];
      return {
        items: [
          { label: "Estimated cost", value: rs(tot), emphasize: true, sub: `Rs ${num(r, 0)} per sq ft` },
          { label: "Per aana of land (342.25 sq ft)", value: rs(r * 342.25), sub: "If built on one floor" },
        ],
        table: { head: ["Part", "Share", "Amount"], rows: split.map(([k, s]) => [k, pct(s * 100, 0), rs(tot * s)]) },
        note: "Rates are rough guides for RCC houses and change with location, design and material prices. Get a detailed estimate from an engineer before you start.",
      };
    },
  },

  "x-roofing": {
    fields: [
      { k: "len", type: "num", label: "Roof length (along the ridge)", def: "30", suffix: "ft" },
      { k: "wid", type: "num", label: "Roof slope width (each side)", def: "12", suffix: "ft" },
      { k: "sides", type: "select", label: "Roof type", def: "2", options: [["1", "Single slope"], ["2", "Two slopes (gable)"]] },
      { k: "sheet", type: "select", label: "Sheet length", def: "10", options: [["6", "6 ft"], ["8", "8 ft"], ["10", "10 ft"], ["12", "12 ft"]] },
      { k: "cover", type: "num", label: "Cover width per sheet", def: "2.75", suffix: "ft", hint: "A 3 ft (36\") CGI sheet covers about 2.75 ft after side overlap." },
      { k: "price", type: "num", label: "Price per sheet", def: "1200", suffix: "Rs" },
    ],
    compute: (v) => {
      const L = n(v.len), W = n(v.wid), s = n(v.sides), sl = n(v.sheet), cw = n(v.cover), p = n(v.price) || 0;
      if (!(L > 0 && W > 0 && cw > 0)) return { error: "Enter the roof size." };
      const across = Math.ceil(L / cw);
      const down = Math.ceil((W - 0.5) / (sl - 0.5));
      const sheets = across * down * s;
      return {
        items: [
          { label: "Sheets needed", value: num(sheets, 0), emphasize: true, sub: `${across} across × ${down} down × ${s} side${s > 1 ? "s" : ""}` },
          { label: "Roof area", value: `${num(L * W * s, 0)} sq ft` },
          { label: "Cost of sheets", value: rs(sheets * p) },
          { label: "Ridge cap", value: s > 1 ? `${Math.ceil(L / 6)} pieces` : "Not needed", sub: s > 1 ? "Assuming 6 ft effective length" : undefined },
        ],
        note: "Allows 6 inches end overlap where sheets meet down the slope. Add 5% extra for cutting and damage. Screws: about 8–10 per sheet.",
      };
    },
  },

  "x-stairs": {
    fields: [
      { k: "h", type: "num", label: "Floor-to-floor height", def: "10", suffix: "ft" },
      { k: "riser", type: "num", label: "Preferred riser height", def: "6.5", suffix: "inches", hint: "6–7 inches is comfortable." },
      { k: "tread", type: "num", label: "Tread depth", def: "10", suffix: "inches" },
    ],
    compute: (v) => {
      const H = n(v.h) * 12, r0 = n(v.riser), t = n(v.tread);
      if (!(H > 0 && r0 > 0 && t > 0)) return { error: "Enter height, riser and tread." };
      const steps = Math.round(H / r0);
      const r = H / steps;
      const run = (steps - 1) * t;
      const angle = (Math.atan(r / t) * 180) / Math.PI;
      const rule = 2 * r + t;
      return {
        items: [
          { label: "Number of steps (risers)", value: String(steps), emphasize: true, sub: `Each ${num(r, 2)} inches high` },
          { label: "Total going (run)", value: `${num(run / 12, 1)} ft`, sub: `${steps - 1} treads of ${num(t, 1)} in` },
          { label: "Stair angle", value: `${num(angle, 1)}°`, sub: angle > 42 ? "Steep: add more treads or a landing" : "Comfortable (30–37° is ideal)" },
          { label: "Comfort check (2R + T)", value: `${num(rule, 1)} in`, sub: rule >= 23 && rule <= 26 ? "Good (23–26 in)" : "Outside the 23–26 in comfort range" },
        ],
        note: "Nepal's building code allows a maximum riser of about 7.5 inches (190 mm) and a minimum tread of about 10 inches (250 mm) for houses. Add a landing for long flights.",
      };
    },
  },

  "x-bhoj": {
    fields: [
      { k: "guests", type: "num", label: "Number of guests", def: "200" },
      { k: "menu", type: "select", label: "Menu", def: "nonveg", options: [["veg", "Vegetarian"], ["nonveg", "With meat (khasi / chicken)"]] },
      { k: "kids", type: "num", label: "Of which children", def: "20" },
    ],
    compute: (v) => {
      const g = n(v.guests), k = Math.min(n(v.kids) || 0, g);
      if (!(g > 0)) return { error: "Enter the number of guests." };
      const e = g - k + k * 0.5; // children eat about half
      const meat = v.menu === "nonveg";
      const rows: string[][] = [
        ["Rice (uncooked)", `${num(e * 0.15, 0)} kg`, "150 g per adult"],
        ["Dal", `${num(e * 0.03, 0)} kg`, "30 g"],
        ...(meat ? [["Meat (khasi / chicken, with bone)", `${num(e * 0.2, 0)} kg`, "200 g"]] : [["Paneer", `${num(e * 0.08, 0)} kg`, "80 g"]]),
        ["Vegetables (tarkari)", `${num(e * 0.15, 0)} kg`, "150 g"],
        ["Achar and salad", `${num(e * 0.04, 0)} kg`, "40 g"],
        ["Curd / dahi", `${num(e * 0.1, 0)} litres`, "100 ml"],
        ["Sweets", `${num(e * 2, 0)} pieces`, "2 each"],
        ["Cooking oil", `${num(e * 0.03, 0)} litres`, "30 ml"],
        ["Drinking water", `${num(g * 0.5, 0)} litres`, "500 ml"],
        ["Plates (with 10% extra)", num(Math.ceil(g * 1.1), 0), ""],
      ];
      return {
        items: [
          { label: "Rice to cook", value: `${num(e * 0.15, 0)} kg`, emphasize: true, sub: `${num(e * 0.15 / 30, 1)} × 30 kg sacks` },
          { label: meat ? "Meat" : "Paneer", value: `${num(e * (meat ? 0.2 : 0.08), 0)} kg` },
          { label: "LPG cylinders", value: `${Math.ceil(e / 70)}`, sub: "About 1 cylinder per 70 people" },
        ],
        table: { head: ["Item", "Total", "Per adult"], rows },
        note: "A guide for a standard Nepali bhoj (rice, dal, meat or paneer, tarkari, achar, dahi, sweets). Ask your caterer and add 10% if many young men are coming!",
      };
    },
  },

  "x-recipe": {
    fields: [
      { k: "from", type: "num", label: "Recipe serves", def: "4", suffix: "people" },
      { k: "to", type: "num", label: "You want to serve", def: "10", suffix: "people" },
      { k: "list", type: "text", label: "Ingredients (one per line)", def: "500 g chicken\n2 onions\n1.5 tbsp ginger garlic paste\n3 tomatoes\n1 tsp salt", rows: 6 },
    ],
    compute: (v) => {
      const a = n(v.from), b = n(v.to);
      if (!(a > 0 && b > 0)) return { error: "Enter both serving numbers." };
      const f = b / a;
      const rows = v.list.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
        const m = l.match(/^(\d+(?:\.\d+)?)(?:\/(\d+))?\s*(.*)$/);
        if (!m) return [l, "—"];
        const q = m[2] ? Number(m[1]) / Number(m[2]) : Number(m[1]);
        return [l, `${num(q * f, 2)} ${m[3]}`];
      });
      return {
        items: [{ label: "Multiply everything by", value: `× ${num(f, 2)}`, emphasize: true }],
        table: { head: ["Original", `For ${num(b, 0)}`], rows },
        copy: rows.map((r) => r[1]).join("\n"),
        note: "Salt, chilli and spices don't always scale exactly: add about 80% of the scaled amount first, then taste. Cooking time changes less than quantity.",
      };
    },
  },

  "x-cooking": {
    fields: [
      { k: "q", type: "num", label: "Amount", def: "2" },
      { k: "unit", type: "select", label: "Unit", def: "cup", options: [["cup", "Cup (240 ml)"], ["tbsp", "Tablespoon (15 ml)"], ["tsp", "Teaspoon (5 ml)"], ["ml", "Millilitre"], ["g", "Gram"]] },
      { k: "ing", type: "select", label: "Ingredient", def: "flour", options: [["water", "Water / milk"], ["flour", "Flour (maida / atta)"], ["sugar", "Sugar"], ["rice", "Rice (uncooked)"], ["oil", "Oil"], ["ghee", "Ghee / butter"], ["salt", "Salt"], ["dal", "Dal (lentils)"], ["besan", "Besan (gram flour)"]] },
    ],
    compute: (v) => {
      const dens: Record<string, number> = { water: 1, flour: 0.53, sugar: 0.85, rice: 0.8, oil: 0.92, ghee: 0.91, salt: 1.2, dal: 0.8, besan: 0.38 };
      const ml: Record<string, number> = { cup: 240, tbsp: 15, tsp: 5, ml: 1 };
      const q = n(v.q), d = dens[v.ing];
      if (!(q > 0)) return { error: "Enter an amount." };
      const vol = v.unit === "g" ? q / d : q * ml[v.unit];
      const g = vol * d;
      return {
        items: [
          { label: "Grams", value: `${num(g, 0)} g`, emphasize: v.unit !== "g" },
          { label: "Cups", value: num(vol / 240, 2), emphasize: v.unit === "g" },
          { label: "Tablespoons", value: num(vol / 15, 1) },
          { label: "Teaspoons", value: num(vol / 5, 1) },
          { label: "Millilitres", value: `${num(vol, 0)} ml` },
        ],
        note: "Uses a standard 240 ml cup and typical densities. Scooped flour can vary by 10–20%: weigh it for baking.",
      };
    },
  },

  "x-shoe": {
    fields: [
      { k: "sys", type: "select", label: "Size system", def: "uk", options: [["uk", "UK / India / Nepal"], ["us", "US"], ["eu", "EU"], ["cm", "Foot length (cm)"]] },
      { k: "who", type: "select", label: "For", def: "m", options: [["m", "Men"], ["w", "Women"]] },
      { k: "x", type: "num", label: "Size", def: "8", step: 0.5 },
    ],
    compute: (v) => {
      const x = n(v.x), w = v.who === "w";
      if (!(x > 0)) return { error: "Enter a size." };
      // Everything goes through the UK size. EU ≈ UK + 34 (men) / + 33 (women); foot cm ≈ 0.85 × UK + 19.4.
      const euOff = w ? 33 : 34;
      const uk = v.sys === "uk" ? x : v.sys === "us" ? x - (w ? 2 : 1) : v.sys === "eu" ? x - euOff : (x - 19.4) / 0.85;
      const half = (z: number) => Math.round(z * 2) / 2;
      if (!(uk > 0 && uk < 20)) return { error: "That size looks out of range." };
      const us = uk + (w ? 2 : 1);
      const eu = uk + euOff;
      const cm = 0.85 * uk + 19.4;
      return {
        items: [
          { label: "UK / India / Nepal", value: num(half(uk), 1), emphasize: v.sys !== "uk" },
          { label: `US (${w ? "women" : "men"})`, value: num(half(us), 1), emphasize: v.sys === "uk" },
          { label: "EU", value: num(Math.round(eu), 0) },
          { label: "Foot length", value: `${num(cm, 1)} cm` },
        ],
        note: "Sizes differ between brands. Measure your foot from heel to longest toe in the evening and compare with the brand's chart.",
      };
    },
  },

  "x-data": {
    fields: [
      { k: "sd", type: "num", label: "YouTube / streaming (SD 480p)", def: "1", suffix: "hours / day" },
      { k: "hd", type: "num", label: "Streaming HD (720p–1080p)", def: "0.5", suffix: "hours / day" },
      { k: "social", type: "num", label: "TikTok, Facebook, Instagram", def: "2", suffix: "hours / day" },
      { k: "video", type: "num", label: "Video calls (WhatsApp, Viber, Zoom)", def: "0.5", suffix: "hours / day" },
      { k: "music", type: "num", label: "Music streaming", def: "1", suffix: "hours / day" },
      { k: "web", type: "num", label: "Browsing and messaging", def: "1", suffix: "hours / day" },
    ],
    compute: (v) => {
      const per: Record<string, number> = { sd: 0.7, hd: 2.5, social: 0.8, video: 0.7, music: 0.1, web: 0.08 };
      let day = 0;
      const rows = Object.entries(per).map(([k, gb]) => { const g = (n(v[k]) || 0) * gb; day += g; return [k, num(g * 30, 1)]; });
      const lab: Record<string, string> = { sd: "Streaming SD", hd: "Streaming HD", social: "Social media", video: "Video calls", music: "Music", web: "Browsing" };
      return {
        items: [
          { label: "Data per month", value: `${num(day * 30, 1)} GB`, emphasize: true },
          { label: "Data per day", value: `${num(day, 2)} GB` },
        ],
        table: { head: ["Use", "GB per month"], rows: rows.map(([k, g]) => [lab[k], g]) },
        note: "Typical usage per hour: SD video 0.7 GB, HD 1.5–3 GB, social media with video 0.5–1 GB, video calls 0.5–1 GB. Compare with your NTC or Ncell data pack.",
      };
    },
  },

  "x-download": {
    fields: [
      { k: "size", type: "num", label: "File size", def: "4" },
      { k: "su", type: "select", label: "Size unit", def: "GB", options: [["MB", "MB"], ["GB", "GB"]] },
      { k: "speed", type: "num", label: "Internet speed", def: "50", suffix: "Mbps" },
    ],
    compute: (v) => {
      const mb = n(v.size) * (v.su === "GB" ? 1024 : 1), sp = n(v.speed);
      if (!(mb > 0 && sp > 0)) return { error: "Enter size and speed." };
      const s = (mb * 8) / (sp * 0.85);
      const hms = `${s >= 3600 ? `${Math.floor(s / 3600)} h ` : ""}${Math.floor((s % 3600) / 60)} min ${Math.round(s % 60)} s`;
      return {
        items: [
          { label: "Download time", value: hms, emphasize: true, sub: "At 85% of the advertised speed" },
          { label: "Real speed", value: `${num((sp * 0.85) / 8, 2)} MB/s`, sub: "Mbps ÷ 8 = MB per second" },
        ],
        note: "Internet plans are sold in megabits per second (Mbps); files are measured in megabytes (MB). 1 byte = 8 bits.",
      };
    },
  },

  "x-rentSplit": {
    fields: [
      { k: "rent", type: "num", label: "Total monthly rent", def: "30000", suffix: "Rs" },
      { k: "rooms", type: "text", label: "Room sizes (sq ft), one per person", def: "140 120 100", rows: 2 },
      { k: "common", type: "num", label: "Share split equally (kitchen, toilet, sitting room)", def: "40", suffix: "%" },
      { k: "bills", type: "num", label: "Bills to split equally (electricity, internet, water)", def: "3000", suffix: "Rs" },
    ],
    compute: (v) => {
      const R = n(v.rent), sizes = parseList(v.rooms), c = Math.min(100, Math.max(0, n(v.common) || 0)) / 100, bills = n(v.bills) || 0;
      if (!(R > 0) || !sizes.length) return { error: "Enter the rent and at least one room size." };
      const tot = sizes.reduce((a, b) => a + b, 0), N = sizes.length;
      const rows = sizes.map((s, i) => { const share = (R * c) / N + R * (1 - c) * (s / tot) + bills / N; return [`Person ${i + 1}`, `${num(s, 0)} sq ft`, rs(share)]; });
      return {
        items: [
          { label: "Equal split would be", value: rs((R + bills) / N), sub: "Per person" },
          { label: "Biggest room pays", value: rows[sizes.indexOf(Math.max(...sizes))][2], emphasize: true },
        ],
        table: { head: ["Person", "Room", "Pays per month"], rows },
        note: "Part of the rent is shared equally for common spaces, the rest by room size. Adjust the equal share until everyone agrees it's fair.",
      };
    },
  },

  "x-rainwater": {
    fields: [
      { k: "area", type: "num", label: "Roof area", def: "1000", suffix: "sq ft" },
      { k: "rain", type: "num", label: "Yearly rainfall", def: "1400", suffix: "mm", hint: "Kathmandu ~1,400 mm, Pokhara ~3,500 mm, Terai ~1,500–2,000 mm." },
      { k: "roof", type: "select", label: "Roof type", def: "0.85", options: [["0.85", "RCC / concrete"], ["0.9", "Metal sheet (CGI)"], ["0.7", "Tiles"]] },
      { k: "use", type: "num", label: "Household water use", def: "400", suffix: "litres / day" },
    ],
    compute: (v) => {
      const m2 = n(v.area) / 10.764, r = n(v.rain), c = n(v.roof), use = n(v.use) || 0;
      if (!(m2 > 0 && r > 0)) return { error: "Enter roof area and rainfall." };
      const L = m2 * r * c;
      return {
        items: [
          { label: "Water you can collect", value: `${num(L, 0)} litres / year`, emphasize: true, sub: `${num(L / 1000, 1)} m³ · about ${num(L / 6000, 0)} tanker loads of 6,000 L` },
          { label: "In the wettest month (≈25%)", value: `${num(L * 0.25, 0)} litres` },
          { label: "Days of household use", value: use > 0 ? num(L / use, 0) : "—" },
          { label: "Suggested tank size", value: `${num(Math.min(L * 0.15, 20000), 0)} litres`, sub: "Stores a heavy-rain week; add recharge pits for overflow" },
        ],
        note: "Collected (L) = roof area (m²) × rainfall (mm) × runoff factor. Kathmandu Valley gets most of its rain in June–September. Use a first-flush diverter and filter before storing.",
      };
    },
  },

  "x-ac": {
    fields: [
      { k: "area", type: "num", label: "Room area", def: "150", suffix: "sq ft" },
      { k: "h", type: "num", label: "Ceiling height", def: "10", suffix: "ft" },
      { k: "sun", type: "select", label: "Sun exposure", def: "1", options: [["0.9", "Shaded room"], ["1", "Normal"], ["1.15", "Sunny / top floor"]] },
      { k: "people", type: "num", label: "People usually in the room", def: "2" },
      { k: "climate", type: "select", label: "Where", def: "terai", options: [["hill", "Kathmandu / hills"], ["terai", "Terai (hot summer)"]] },
    ],
    compute: (v) => {
      const a = n(v.area), h = n(v.h) || 10, p = n(v.people) || 0;
      if (!(a > 0)) return { error: "Enter room area." };
      const base = (v.climate === "terai" ? 80 : 60) * a * (h / 10) * n(v.sun) + Math.max(0, p - 2) * 600;
      const ton = base / 12000;
      const pick = ton <= 0.8 ? "0.75 ton" : ton <= 1.05 ? "1 ton" : ton <= 1.55 ? "1.5 ton" : ton <= 2.05 ? "2 ton" : `${Math.ceil(ton * 2) / 2} ton or two units`;
      return {
        items: [
          { label: "AC size", value: pick, emphasize: true, sub: `${num(base, 0)} BTU/hour needed (${num(ton, 2)} ton)` },
          { label: "Power use (inverter AC)", value: `${num(ton * 1.0, 1)}–${num(ton * 1.3, 1)} units / hour`, sub: "At full load; less once the room is cool" },
        ],
        note: "1 ton = 12,000 BTU/hour. Choose an inverter AC with a good star rating to save electricity in long Terai summers.",
      };
    },
  },

  "x-depreciation": {
    fields: [
      { k: "price", type: "num", label: "Purchase price", def: "3500000", suffix: "Rs" },
      { k: "years", type: "num", label: "Age", def: "5", suffix: "years" },
      { k: "rate", type: "num", label: "Yearly depreciation", def: "12", suffix: "%", hint: "Cars in Nepal often lose 10–15% a year; scooters 12–18%." },
    ],
    compute: (v) => {
      const p = n(v.price), y = n(v.years), r = n(v.rate) / 100;
      if (!(p > 0 && y >= 0 && r >= 0 && r < 1)) return { error: "Enter price, age and rate." };
      const val = p * Math.pow(1 - r, y);
      const rows = Array.from({ length: Math.min(10, Math.ceil(y) + 3) }, (_, i) => [`Year ${i + 1}`, rs(p * Math.pow(1 - r, i + 1))]);
      return {
        items: [
          { label: "Estimated value now", value: rs(val), emphasize: true, sub: `${pct((val / p) * 100, 0)} of the price` },
          { label: "Value lost", value: rs(p - val) },
        ],
        table: { head: ["After", "Value"], rows },
        note: "Uses the reducing-balance method. Real resale depends on condition, kilometres, brand and demand. Vehicle prices in Nepal include heavy import taxes, so they hold value better than in many countries.",
      };
    },
  },

  "x-wedding": {
    fields: [
      { k: "guests", type: "num", label: "Guests", def: "400" },
      { k: "plate", type: "num", label: "Food per plate", def: "1200", suffix: "Rs" },
      { k: "venue", type: "num", label: "Venue / party palace", def: "150000", suffix: "Rs" },
      { k: "jewel", type: "num", label: "Gold and jewellery", def: "800000", suffix: "Rs" },
      { k: "clothes", type: "num", label: "Clothes and makeup", def: "200000", suffix: "Rs" },
      { k: "deco", type: "num", label: "Decoration, band, photo / video", def: "200000", suffix: "Rs" },
      { k: "other", type: "num", label: "Rituals, gifts, transport, other", def: "150000", suffix: "Rs" },
    ],
    cols: 2,
    compute: (v) => {
      const g = n(v.guests) || 0;
      const food = g * (n(v.plate) || 0);
      const parts: Array<[string, number]> = [["Food", food], ["Venue", n(v.venue) || 0], ["Jewellery", n(v.jewel) || 0], ["Clothes and makeup", n(v.clothes) || 0], ["Decoration, band, photo", n(v.deco) || 0], ["Other", n(v.other) || 0]];
      const tot = parts.reduce((a, [, x]) => a + x, 0);
      if (!(tot > 0)) return { error: "Enter at least one cost." };
      return {
        items: [
          { label: "Total wedding budget", value: rs(tot), emphasize: true, sub: g ? `${rs(tot / g)} per guest` : undefined },
          { label: "Biggest cost", value: parts.slice().sort((a, b) => b[1] - a[1])[0][0] },
        ],
        table: { head: ["Item", "Amount", "Share"], rows: parts.map(([k, x]) => [k, rs(x), pct((x / tot) * 100, 0)]) },
        note: "Plan the total first, then save monthly with the savings goal calculator. Keep 10% extra for surprises.",
      };
    },
  },
};
