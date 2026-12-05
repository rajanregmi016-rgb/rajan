import { n, rs, rs2, num, pct, plural, monthsLabel, emi, slabTax, DEFAULT_SLABS, FX_OPTIONS, fxRate, DAY, type Configs } from "@/components/tools/more/helpers";
import { bsToAd } from "@/components/tools/formulaEngine";
import { englishWordsAsian } from "@/lib/nepali";

const RETIRE_CAP = 500000; // retirement contribution deduction cap (Rs per year)

export const MONEY_CONFIGS: Configs = {
  /* ---------- Salary & tax ---------- */
  "x-takeHome": {
    fields: [
      { k: "gross", type: "num", label: "Monthly gross salary", def: "60000", suffix: "Rs", hint: "Basic + all allowances, before any cut." },
      { k: "basic", type: "num", label: "Monthly basic salary", def: "35000", suffix: "Rs" },
      { k: "fund", type: "select", label: "Retirement scheme", def: "ssf", options: [["ssf", "SSF (11% from you, 20% employer)"], ["pf", "Provident fund (10% from you)"], ["none", "None"]] },
      { k: "cit", type: "num", label: "Monthly CIT you deposit", def: "0", suffix: "Rs" },
      { k: "status", type: "select", label: "Tax status", def: "unmarried", options: [["unmarried", "Single (individual)"], ["married", "Married (couple)"]] },
      { k: "woman", type: "select", label: "Woman with salary income only?", def: "no", options: [["no", "No"], ["yes", "Yes (10% tax rebate)"]] },
    ],
    compute: (v, rates) => {
      const gross = n(v.gross), basic = n(v.basic) || 0, cit = n(v.cit) || 0;
      if (!(gross > 0)) return { error: "Enter your monthly gross salary." };
      const slabs = rates?.tax?.slabs?.[v.status as "married" | "unmarried"] ?? DEFAULT_SLABS[v.status as "married" | "unmarried"];
      const yearly = gross * 12;
      const own = v.fund === "ssf" ? basic * 0.11 : v.fund === "pf" ? basic * 0.1 : 0;
      const employer = v.fund === "ssf" ? basic * 0.2 : v.fund === "pf" ? basic * 0.1 : 0;
      // Employer's share is part of taxable remuneration, then deductible with the employee share.
      const assessable = yearly + employer * 12;
      const contrib = (own + employer + cit) * 12;
      const deduct = Math.min(contrib, assessable / 3, RETIRE_CAP);
      const taxable = Math.max(0, assessable - deduct);
      let { tax } = slabTax(taxable, slabs);
      if (v.fund === "ssf") tax -= Math.min(taxable, slabs[0].upto) * slabs[0].rate; // SSF members skip the 1% social security tax
      if (v.woman === "yes") tax *= 0.9;
      tax = Math.max(0, tax);
      const monthTax = tax / 12;
      const take = gross - own - cit - monthTax;
      return {
        items: [
          { label: "Take-home salary per month", value: rs(take), sub: "Money that reaches your bank account", emphasize: true },
          { label: "Income tax per month", value: rs(monthTax), sub: `${rs(tax)} a year` },
          { label: "Your retirement contribution", value: rs(own), sub: v.fund === "ssf" ? "11% of basic to SSF" : v.fund === "pf" ? "10% of basic to PF" : "—" },
          { label: "Employer adds on top", value: rs(employer), sub: "Not in your hand, but saved in your name" },
        ],
        table: {
          head: ["Per month", "Amount"],
          rows: [
            ["Gross salary", rs(gross)], [`${v.fund === "ssf" ? "SSF" : v.fund === "pf" ? "PF" : "Retirement"} cut (yours)`, `− ${rs(own)}`],
            ["CIT", `− ${rs(cit)}`], ["Income tax (TDS)", `− ${rs(monthTax)}`], ["Take-home", rs(take)],
          ],
        },
        note: `Uses ${rates?.tax?.fiscalYear ?? "FY 2083/84"} slabs. Retirement contributions (SSF/PF/CIT, including the employer's share) are deducted up to one-third of income or Rs 5 lakh a year. Allowances such as Dashain bonus, overtime and insurance are not included. Your payroll may round differently.`,
      };
    },
  },

  "x-taxSaving": {
    fields: [
      { k: "income", type: "num", label: "Yearly salary income", def: "1200000", suffix: "Rs" },
      { k: "status", type: "select", label: "Tax status", def: "unmarried", options: [["unmarried", "Single (individual)"], ["married", "Married (couple)"]] },
      { k: "retire", type: "num", label: "Yearly PF + SSF + CIT", def: "100000", suffix: "Rs", hint: "Yours and employer's share together." },
      { k: "life", type: "num", label: "Life insurance premium paid", def: "25000", suffix: "Rs / year" },
      { k: "health", type: "num", label: "Health insurance premium paid", def: "10000", suffix: "Rs / year" },
      { k: "house", type: "num", label: "Private building insurance premium", def: "0", suffix: "Rs / year" },
    ],
    compute: (v, rates) => {
      const inc = n(v.income);
      if (!(inc > 0)) return { error: "Enter your yearly income." };
      const slabs = rates?.tax?.slabs?.[v.status as "married" | "unmarried"] ?? DEFAULT_SLABS[v.status as "married" | "unmarried"];
      const retire = Math.min(n(v.retire) || 0, inc / 3, RETIRE_CAP);
      const after = inc - retire;
      const life = Math.min(n(v.life) || 0, 40000);
      const health = Math.min(n(v.health) || 0, 20000);
      const house = Math.min(n(v.house) || 0, 5000);
      const taxable = Math.max(0, after - life - health - house);
      const before = slabTax(inc, slabs).tax;
      const now = slabTax(taxable, slabs).tax;
      return {
        items: [
          { label: "Tax you save", value: rs(before - now), sub: `${rs((before - now) / 12)} a month`, emphasize: true },
          { label: "Tax without deductions", value: rs(before) },
          { label: "Tax with deductions", value: rs(now), sub: `Taxable income ${rs(taxable)}` },
        ],
        table: {
          head: ["Deduction", "You entered", "Allowed"],
          rows: [
            ["Retirement (PF/SSF/CIT)", rs(n(v.retire) || 0), rs(retire)],
            ["Life insurance", rs(n(v.life) || 0), rs(life)],
            ["Health insurance", rs(n(v.health) || 0), rs(health)],
            ["Private building insurance", rs(n(v.house) || 0), rs(house)],
          ],
        },
        note: "Limits used: retirement contributions up to one-third of income or Rs 5 lakh, life insurance up to Rs 40,000, health insurance up to Rs 20,000 and private building insurance up to Rs 5,000 a year. Check the latest Finance Act before filing.",
      };
    },
  },

  "x-cit": {
    fields: [
      { k: "m", type: "num", label: "Monthly CIT deposit", def: "5000", suffix: "Rs" },
      { k: "r", type: "num", label: "Expected yearly return", def: "8", suffix: "%" },
      { k: "y", type: "num", label: "Years until you withdraw", def: "20", suffix: "years" },
      { k: "slab", type: "select", label: "Your highest tax slab", def: "0.2", options: [["0.01", "1%"], ["0.1", "10%"], ["0.2", "20%"], ["0.3", "30%"], ["0.36", "36%"]] },
    ],
    compute: (v) => {
      const m = n(v.m), r = n(v.r) / 1200, y = n(v.y);
      if (!(m > 0) || !(y > 0)) return { error: "Enter the monthly deposit and years." };
      const months = Math.round(y * 12);
      const fv = r ? m * ((Math.pow(1 + r, months) - 1) / r) * (1 + r) : m * months;
      const paid = m * months;
      const save = Math.min(m * 12, RETIRE_CAP) * n(v.slab);
      const rows: string[][] = [];
      for (const yy of [1, 5, 10, 15, 20, 25, 30].filter((x) => x <= y)) {
        const mm = yy * 12;
        const val = r ? m * ((Math.pow(1 + r, mm) - 1) / r) * (1 + r) : m * mm;
        rows.push([`Year ${yy}`, rs(m * mm), rs(val)]);
      }
      return {
        items: [
          { label: "Expected CIT balance", value: rs(fv), sub: `After ${plural(y, "year")}`, emphasize: true },
          { label: "Total you deposit", value: rs(paid) },
          { label: "Growth", value: rs(fv - paid) },
          { label: "Tax saved every year", value: rs(save), sub: "Because CIT is deducted from taxable income" },
        ],
        table: { head: ["Time", "Deposited", "Balance"], rows },
        note: "CIT returns are not fixed: the Citizen Investment Trust declares interest each year. Deductions for CIT, PF and SSF together are capped at one-third of income or Rs 5 lakh a year.",
      };
    },
  },

  "x-minWage": {
    fields: [
      { k: "type", type: "select", label: "How you are paid", def: "month", options: [["month", "Monthly"], ["day", "Daily"], ["hour", "Hourly"], ["part", "Part-time hourly"]] },
      { k: "pay", type: "num", label: "What you are paid", def: "19550", suffix: "Rs", hint: "Total pay for that period (basic + dearness allowance)." },
      { k: "units", type: "num", label: "Days or hours worked", def: "1", hint: "Number of days/hours this pay covers (1 for monthly)." },
    ],
    compute: (v) => {
      const MIN = { month: 19550, day: 754, hour: 101, part: 107 } as const;
      const k = v.type as keyof typeof MIN;
      const pay = n(v.pay), u = n(v.units) || 1;
      if (!(pay > 0)) return { error: "Enter what you are paid." };
      const per = k === "month" ? pay : pay / u;
      const min = MIN[k];
      const ok = per >= min;
      const unit = k === "month" ? "month" : k === "day" ? "day" : "hour";
      return {
        items: [
          { label: ok ? "Meets the minimum wage" : "Below the minimum wage", value: ok ? (per > min ? `Yes, ${rs(per - min)} above` : "Yes, exactly the minimum") : `Short by ${rs(min - per)}`, sub: `Your pay: ${rs2(per)} per ${unit}`, emphasize: true },
          { label: `Legal minimum per ${unit}`, value: rs(min) },
          { label: "Shortfall for this period", value: ok ? "Rs 0" : rs((min - per) * (k === "month" ? 1 : u)) },
        ],
        table: { head: ["Period", "Basic", "Dearness allowance", "Total"], rows: [["Monthly", "Rs 12,170", "Rs 7,380", "Rs 19,550"], ["Daily", "Rs 470", "Rs 284", "Rs 754"], ["Hourly", "Rs 63", "Rs 38", "Rs 101"], ["Part-time hourly", "—", "—", "Rs 107"]] },
        note: "Minimum remuneration in force from 1 Shrawan 2082 (17 July 2025) under the Labour Act 2074. Tea estate workers have separate rates. If the government announces a new rate, it replaces these figures.",
      };
    },
  },

  "x-festival": {
    fields: [
      { k: "basic", type: "num", label: "Monthly basic salary", def: "25000", suffix: "Rs" },
      { k: "months", type: "num", label: "Months worked in the past year", def: "12", max: 12, suffix: "months" },
    ],
    compute: (v) => {
      const b = n(v.basic), m = Math.min(12, n(v.months));
      if (!(b > 0) || !(m >= 0)) return { error: "Enter your basic salary and months worked." };
      const amt = (b * m) / 12;
      return {
        items: [
          { label: "Festival allowance (Dashain kharcha)", value: rs(amt), emphasize: true, sub: m >= 12 ? "One full month's basic salary" : `${num(m, 1)} of 12 months worked (proportional)` },
          { label: "Per month of service", value: rs(b / 12) },
        ],
        note: "The Labour Act 2074 requires employers to pay one month's basic salary as festival expenses once a year before the employee's main festival. Workers with less than a year's service get a proportional amount. Festival allowance is taxable income.",
      };
    },
  },

  "x-leave": {
    fields: [
      { k: "days", type: "num", label: "Unused home leave", def: "30", suffix: "days", hint: "Earned at 1 day for every 20 days worked." },
      { k: "worked", type: "num", label: "Or: days worked (to estimate leave)", def: "", suffix: "days", hint: "Leave this empty if you know your balance." },
      { k: "pay", type: "num", label: "Monthly basic + dearness allowance", def: "30000", suffix: "Rs" },
      { k: "sick", type: "num", label: "Unused sick leave", def: "0", suffix: "days" },
    ],
    compute: (v) => {
      const pay = n(v.pay);
      const worked = n(v.worked);
      let home = n(v.days) || 0;
      if (worked > 0) home = Math.floor(worked / 20);
      const capped = Math.min(home, 90);
      const daily = pay / 30;
      const sick = n(v.sick) || 0;
      if (!(pay > 0)) return { error: "Enter your monthly pay." };
      return {
        items: [
          { label: "Leave encashment", value: rs((capped + sick) * daily), emphasize: true, sub: `${num(capped + sick, 0)} days × ${rs(daily)}` },
          { label: "Home leave counted", value: `${num(capped, 0)} days`, sub: home > 90 ? `Capped from ${num(home, 0)} to 90 days` : "Up to 90 days can be carried" },
          { label: "Daily rate", value: rs(daily), sub: "Monthly pay ÷ 30" },
        ],
        note: "Under the Labour Act 2074, home leave builds up at 1 day per 20 days worked and up to 90 days can be accumulated. Unused leave is paid out when you leave the job. Sick leave payout follows your employer's rules, so check your contract.",
      };
    },
  },

  "x-pension": {
    fields: [
      { k: "years", type: "num", label: "Years of service", def: "25", suffix: "years" },
      { k: "salary", type: "num", label: "Last monthly basic salary", def: "55000", suffix: "Rs" },
    ],
    compute: (v) => {
      const y = n(v.years), s = n(v.salary);
      if (!(y > 0) || !(s > 0)) return { error: "Enter your service years and last salary." };
      if (y < 20) return { items: [{ label: "Pension", value: "Not eligible yet", sub: `You need ${plural(20 - y, "more year")} for a pension (20 years minimum)`, emphasize: true }, { label: "Gratuity instead", value: "Ask your office", sub: "Those leaving before 20 years get a one-off gratuity" }] };
      const p = (y * s) / 50;
      const max = s;
      const pension = Math.min(p, max);
      return {
        items: [
          { label: "Monthly pension (estimate)", value: rs(pension), sub: `${pct((pension / s) * 100, 0)} of your last salary`, emphasize: true },
          { label: "Yearly pension", value: rs(pension * 12) },
          { label: "Family pension (after the pensioner)", value: rs(pension / 2), sub: "Half the pension, paid to the spouse" },
        ],
        note: "Formula for Nepal civil servants: years of service × last monthly basic salary ÷ 50, for those with at least 20 years. Teachers, police, army and other services use similar but separate rules. Dearness allowance and yearly increases are added by the government. This is an estimate, not an official calculation.",
      };
    },
  },

  "x-propCgt": {
    fields: [
      { k: "buy", type: "num", label: "Buying price (or registered value)", def: "5000000", suffix: "Rs" },
      { k: "cost", type: "num", label: "Costs you can add (registration, improvements)", def: "200000", suffix: "Rs" },
      { k: "sell", type: "num", label: "Selling price", def: "8000000", suffix: "Rs" },
      { k: "held", type: "select", label: "How long you owned it", def: "long", options: [["long", "5 years or more (7.5%)"], ["short", "Less than 5 years (10%)"]] },
    ],
    compute: (v) => {
      const b = n(v.buy), c = n(v.cost) || 0, s = n(v.sell);
      if (!(b > 0) || !(s > 0)) return { error: "Enter the buying and selling price." };
      const gain = s - b - c;
      const rate = v.held === "short" ? 0.1 : 0.075;
      const tax = gain > 0 ? gain * rate : 0;
      return {
        items: [
          { label: "Capital gains tax", value: rs(tax), sub: `${pct(rate * 100, 1)} of the gain, paid at the land revenue office`, emphasize: true },
          { label: "Taxable gain", value: rs(Math.max(0, gain)) },
          { label: "You keep after tax", value: rs(s - tax), sub: `Net profit ${rs(gain - tax)}` },
        ],
        note: "Rates for individuals selling land or a house from 17 July 2026 (FY 2083/84 budget): 7.5% if held 5 years or more, 10% if less than 5 years. Some sales are exempt, such as a home lived in for 10+ years or sold for under Rs 10 lakh. Registration fee is charged separately to the buyer.",
      };
    },
  },

  "x-landReg": {
    fields: [
      { k: "value", type: "num", label: "Property value (deal or government rate, whichever is higher)", def: "6000000", suffix: "Rs" },
      { k: "rate", type: "num", label: "Registration fee rate", def: "4", suffix: "%", hint: "Usually 2%–5%; set by your province and local level." },
      { k: "buyer", type: "select", label: "Buyer", def: "man", options: [["man", "Man / joint"], ["woman", "Woman (concession)"]] },
      { k: "disc", type: "num", label: "Women's concession", def: "25", suffix: "%", hint: "25% in most cities, more in rural and remote areas." },
      { k: "other", type: "num", label: "Other charges (deed writer, stamps, local tax)", def: "5000", suffix: "Rs" },
    ],
    compute: (v) => {
      const val = n(v.value), r = n(v.rate) / 100;
      if (!(val > 0) || !(r >= 0)) return { error: "Enter the property value and fee rate." };
      const full = val * r;
      const disc = v.buyer === "woman" ? full * ((n(v.disc) || 0) / 100) : 0;
      const fee = full - disc;
      const other = n(v.other) || 0;
      return {
        items: [
          { label: "Registration fee (rajinama)", value: rs(fee), emphasize: true, sub: v.buyer === "woman" ? `After ${rs(disc)} concession` : `${pct(r * 100)} of ${rs(val)}` },
          { label: "Total cash needed at Malpot", value: rs(fee + other) },
          { label: "Fee without concession", value: rs(full) },
        ],
        note: "Registration fees vary by province and municipality, and the office uses the higher of the deal price and the government's minimum valuation. Ask the land revenue office (मालपोत) or your deed writer for the exact rate before the transfer.",
      };
    },
  },

  /* ---------- Loans & debt ---------- */
  "x-vehLoan": {
    fields: [
      { k: "price", type: "num", label: "Vehicle price", def: "3500000", suffix: "Rs" },
      { k: "down", type: "num", label: "Down payment", def: "50", suffix: "%", hint: "Banks often finance 50%–80% depending on vehicle type and NRB rules." },
      { k: "rate", type: "num", label: "Interest rate", def: "11", suffix: "% / year" },
      { k: "years", type: "num", label: "Loan term", def: "5", suffix: "years" },
      { k: "fee", type: "num", label: "Service fee", def: "1", suffix: "%" },
    ],
    compute: (v) => {
      const p = n(v.price), d = n(v.down) / 100, r = n(v.rate), y = n(v.years);
      if (!(p > 0) || !(y > 0)) return { error: "Enter the price and loan term." };
      const loan = p * (1 - d);
      const months = Math.round(y * 12);
      const e = emi(loan, r, months);
      const fee = loan * ((n(v.fee) || 0) / 100);
      return {
        items: [
          { label: "Monthly EMI", value: rs(e), emphasize: true, sub: `${plural(months, "month")}` },
          { label: "Loan amount", value: rs(loan), sub: `Down payment ${rs(p - loan)}` },
          { label: "Total interest", value: rs(e * months - loan) },
          { label: "Cash needed upfront", value: rs(p - loan + fee), sub: "Down payment + service fee (insurance and registration extra)" },
        ],
        note: "Electric vehicles often qualify for a higher loan share and lower rates. Bluebook, road tax and the first year's insurance are paid separately.",
      };
    },
  },

  "x-ccPayoff": {
    fields: [
      { k: "bal", type: "num", label: "Card balance owed", def: "100000", suffix: "Rs" },
      { k: "rate", type: "num", label: "Card interest rate", def: "18", suffix: "% / year" },
      { k: "pay", type: "num", label: "Monthly payment", def: "8000", suffix: "Rs" },
    ],
    compute: (v) => {
      const b = n(v.bal), r = n(v.rate) / 1200, p = n(v.pay);
      if (!(b > 0) || !(p > 0)) return { error: "Enter the balance and monthly payment." };
      if (p <= b * r) return { error: `Your payment doesn't cover the interest (${rs(b * r)} a month). Pay more to clear the card.` };
      let bal = b, m = 0, interest = 0;
      while (bal > 0 && m < 600) { const i = bal * r; interest += i; bal = bal + i - p; m++; }
      return {
        items: [
          { label: "Time to clear the card", value: monthsLabel(m), emphasize: true },
          { label: "Interest you'll pay", value: rs(interest) },
          { label: "Total paid", value: rs(b + interest) },
        ],
        note: "Assumes no new spending on the card. Paying only the minimum due keeps you in debt much longer.",
      };
    },
  },

  "x-payoffTime": {
    fields: [
      { k: "bal", type: "num", label: "Loan balance", def: "1000000", suffix: "Rs" },
      { k: "rate", type: "num", label: "Interest rate", def: "12", suffix: "% / year" },
      { k: "pay", type: "num", label: "Monthly payment", def: "25000", suffix: "Rs" },
      { k: "extra", type: "num", label: "Extra payment each month", def: "0", suffix: "Rs" },
    ],
    compute: (v) => {
      const b = n(v.bal), r = n(v.rate) / 1200, base = n(v.pay), x = n(v.extra) || 0;
      if (!(b > 0) || !(base > 0)) return { error: "Enter the balance and monthly payment." };
      const run = (p: number) => {
        if (p <= b * r) return null;
        let bal = b, m = 0, i = 0;
        while (bal > 0.5 && m < 1200) { const it = bal * r; i += it; bal = bal + it - p; m++; }
        return { m, i };
      };
      const a = run(base), c = run(base + x);
      if (!a || !c) return { error: `The payment must be more than the monthly interest (${rs(b * r)}).` };
      const items: Array<{ label: string; value: string; sub?: string; emphasize?: boolean }> = [
        { label: "Loan cleared in", value: monthsLabel(c.m), emphasize: true },
        { label: "Total interest", value: rs(c.i) },
      ];
      if (x > 0) items.push({ label: "Saved by paying extra", value: rs(a.i - c.i), sub: `${monthsLabel(a.m - c.m)} sooner` });
      return { items };
    },
  },

  "x-loanRate": {
    fields: [
      { k: "p", type: "num", label: "Loan amount", def: "1000000", suffix: "Rs" },
      { k: "emi", type: "num", label: "Monthly instalment (EMI)", def: "22244", suffix: "Rs" },
      { k: "m", type: "num", label: "Number of months", def: "60", suffix: "months" },
    ],
    compute: (v) => {
      const p = n(v.p), e = n(v.emi), m = n(v.m);
      if (!(p > 0) || !(e > 0) || !(m > 0)) return { error: "Enter the loan, EMI and months." };
      if (e * m <= p) return { error: "The EMI × months must be more than the loan amount." };
      let lo = 0.0001, hi = 100;
      for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (emi(p, mid, m) > e) hi = mid; else lo = mid; }
      const rate = (lo + hi) / 2;
      return {
        items: [
          { label: "Real interest rate (reducing)", value: pct(rate), sub: "Per year", emphasize: true },
          { label: "Total interest", value: rs(e * m - p) },
          { label: "Flat-rate equivalent", value: pct(((e * m - p) / p / (m / 12)) * 100), sub: "What a dealer might quote" },
        ],
        note: "Useful to check what a finance company or dealer is really charging. Add any service fee to the interest to see the full cost.",
      };
    },
  },

  "x-dti": {
    fields: [
      { k: "inc", type: "num", label: "Monthly income (after tax)", def: "100000", suffix: "Rs" },
      { k: "emis", type: "num", label: "Existing EMIs per month", def: "20000", suffix: "Rs" },
      { k: "newEmi", type: "num", label: "New loan EMI you want", def: "25000", suffix: "Rs" },
    ],
    compute: (v) => {
      const i = n(v.inc), a = n(v.emis) || 0, b = n(v.newEmi) || 0;
      if (!(i > 0)) return { error: "Enter your monthly income." };
      const now = (a / i) * 100, after = ((a + b) / i) * 100;
      const status = after <= 35 ? "Healthy" : after <= 50 ? "Stretched but usually accepted" : "Too high for most banks";
      return {
        items: [
          { label: "Debt-to-income after new loan", value: pct(after, 1), sub: status, emphasize: true },
          { label: "Current debt-to-income", value: pct(now, 1) },
          { label: "Most EMI banks may allow", value: rs(Math.max(0, i * 0.5 - a)), sub: "Keeping total EMIs at 50% of income" },
        ],
        note: "Nepali banks generally keep total EMIs at or below about 50% of a borrower's income. A ratio under 35% leaves room for savings and emergencies.",
      };
    },
  },

  "x-byaj": {
    fields: [
      { k: "p", type: "num", label: "Principal (साँवा)", def: "100000", suffix: "Rs" },
      { k: "r", type: "num", label: "Rate per Rs 100 per month (सयकडा)", def: "2", suffix: "Rs" },
      { k: "from", type: "bsdate", label: "Date given (BS)", def: "2082-0-1" },
      { k: "to", type: "bsdate", label: "Date returned (BS)" },
      { k: "kind", type: "select", label: "Interest type", def: "simple", options: [["simple", "Simple interest (ब्याज मात्र)"], ["compound", "Compound yearly (चक्रिय)"]] },
    ],
    compute: (v) => {
      const p = n(v.p), r = n(v.r);
      const a = bsToAd(v.from), b = bsToAd(v.to);
      if (!(p > 0) || !(r >= 0)) return { error: "Enter the principal and rate." };
      if (!a || !b) return { error: "One of the dates doesn't exist in the Nepali calendar." };
      if (b <= a) return { error: "The return date must be after the date given." };
      const days = Math.round((b.getTime() - a.getTime()) / DAY);
      const months = days / 30;
      const yearly = r * 12;
      const interest = v.kind === "compound" ? p * (Math.pow(1 + yearly / 100, days / 365) - 1) : (p * r * months) / 100;
      return {
        items: [
          { label: "Interest (ब्याज)", value: rs(interest), emphasize: true },
          { label: "Total to return (साँवा + ब्याज)", value: rs(p + interest) },
          { label: "Time", value: `${num(days, 0)} days`, sub: `About ${num(months, 1)} months` },
          { label: "Yearly rate", value: pct(yearly, 1), sub: `Rs ${num(r)} per hundred per month` },
        ],
        note: "Village and family loans in Nepal often quote interest as rupees per hundred per month (e.g. 'सयकडा २ रुपैयाँ' = 24% a year). Months are counted as 30 days. Charging more than the legal limit is an offence under Nepal law.",
      };
    },
  },

  /* ---------- Money abroad ---------- */
  "x-remit": {
    fields: [
      { k: "cur", type: "select", label: "Currency you send", def: "AED", options: FX_OPTIONS },
      { k: "amt", type: "num", label: "Amount you send", def: "2000" },
      { k: "fee", type: "num", label: "Transfer fee (in that currency)", def: "15" },
      { k: "margin", type: "num", label: "Company's rate below NRB", def: "0.5", suffix: "%", hint: "Remittance companies usually pay a little under the NRB buying rate." },
    ],
    compute: (v, rates) => {
      const amt = n(v.amt), fee = n(v.fee) || 0;
      const fx = fxRate(rates, v.cur, "buy");
      if (!(amt > 0)) return { error: "Enter the amount you send." };
      if (!fx.rate) return { error: "Rate not available for this currency." };
      const rate = fx.rate * (1 - (n(v.margin) || 0) / 100);
      const npr = amt * rate;
      return {
        items: [
          { label: "Family receives in Nepal", value: rs(npr), emphasize: true, sub: englishWordsAsian(Math.round(npr)) + " rupees" },
          { label: "Rate used", value: `1 ${v.cur} = Rs ${num(rate, 4)}`, sub: fx.live ? `NRB buying rate ${fx.date ?? ""}` : "Approximate rate (live NRB rate unavailable)" },
          { label: "Total cost to you", value: `${num(amt + fee)} ${v.cur}`, sub: `Fee ${num(fee)} ${v.cur} = ${rs(fee * fx.rate)}` },
        ],
        note: "Money sent through legal channels (banks and licensed remittance companies) is counted in Nepal's records and is safe. Hundi is illegal and risky.",
      };
    },
  },

  "x-foreignSalary": {
    fields: [
      { k: "cur", type: "select", label: "Salary currency", def: "QAR", options: FX_OPTIONS },
      { k: "sal", type: "num", label: "Monthly salary", def: "1800" },
      { k: "exp", type: "num", label: "Monthly spending abroad (same currency)", def: "500" },
      { k: "years", type: "num", label: "Contract length", def: "2", suffix: "years" },
      { k: "cost", type: "num", label: "Cost of going (manpower, ticket, visa)", def: "150000", suffix: "Rs" },
    ],
    compute: (v, rates) => {
      const sal = n(v.sal), exp = n(v.exp) || 0, y = n(v.years) || 1, cost = n(v.cost) || 0;
      const fx = fxRate(rates, v.cur, "buy");
      if (!(sal > 0)) return { error: "Enter the monthly salary." };
      if (!fx.rate) return { error: "Rate not available for this currency." };
      const m = sal * fx.rate, save = (sal - exp) * fx.rate, total = save * 12 * y - cost;
      return {
        items: [
          { label: "Salary in Nepali rupees", value: rs(m), sub: "Per month", emphasize: true },
          { label: "Monthly savings you can send", value: rs(save) },
          { label: `Net savings over ${plural(y, "year")}`, value: rs(total), sub: `After ${rs(cost)} cost of going` },
          { label: "Months to recover the cost", value: save > 0 ? num(cost / save, 1) : "—" },
        ],
        note: `Rate: 1 ${v.cur} = Rs ${num(fx.rate, 4)} (${fx.live ? "NRB buying rate" : "approximate"}). Under Nepal's free-visa, free-ticket policy many destinations should cost workers much less. Report overcharging to the Department of Foreign Employment.`,
      };
    },
  },

  /* ---------- Personal finance ---------- */
  "x-budget": {
    fields: [
      { k: "inc", type: "num", label: "Monthly income (take-home)", def: "60000", suffix: "Rs" },
      { k: "needs", type: "num", label: "Needs share", def: "50", suffix: "%" },
      { k: "wants", type: "num", label: "Wants share", def: "30", suffix: "%" },
      { k: "save", type: "num", label: "Savings share", def: "20", suffix: "%" },
    ],
    compute: (v) => {
      const i = n(v.inc), a = n(v.needs) || 0, b = n(v.wants) || 0, c = n(v.save) || 0;
      if (!(i > 0)) return { error: "Enter your monthly income." };
      if (Math.abs(a + b + c - 100) > 0.01) return { error: `The three shares add up to ${num(a + b + c)}%. Make them total 100%.` };
      return {
        items: [
          { label: "Needs (rent, food, bills, EMI)", value: rs((i * a) / 100), emphasize: true },
          { label: "Wants (eating out, shopping, fun)", value: rs((i * b) / 100) },
          { label: "Savings and investment", value: rs((i * c) / 100), sub: `${rs((i * c * 12) / 100)} a year` },
        ],
        table: { head: ["Item", "Suggested per month"], rows: [["Rent / housing", rs(i * a * 0.006)], ["Food & groceries", rs(i * a * 0.004)], ["SIP / FD / CIT", rs(i * c * 0.006)], ["Emergency fund", rs(i * c * 0.004)]] },
        note: "The 50/30/20 rule is a starting point. In Kathmandu, rent often takes more than half of 'needs', so adjust the shares to fit your life.",
      };
    },
  },

  "x-emergency": {
    fields: [
      { k: "exp", type: "num", label: "Essential monthly spending", def: "40000", suffix: "Rs", hint: "Rent, food, bills, EMIs, school fees." },
      { k: "months", type: "select", label: "Months of cover", def: "6", options: [["3", "3 months (stable job, two earners)"], ["6", "6 months (recommended)"], ["9", "9 months (self-employed)"], ["12", "12 months (single income, dependants)"]] },
      { k: "have", type: "num", label: "Savings you already have", def: "50000", suffix: "Rs" },
      { k: "save", type: "num", label: "You can save each month", def: "10000", suffix: "Rs" },
    ],
    compute: (v) => {
      const e = n(v.exp), m = n(v.months), h = n(v.have) || 0, s = n(v.save) || 0;
      if (!(e > 0)) return { error: "Enter your monthly spending." };
      const target = e * m, gap = Math.max(0, target - h);
      return {
        items: [
          { label: "Emergency fund target", value: rs(target), emphasize: true, sub: `${m} months of essentials` },
          { label: "Still needed", value: rs(gap) },
          { label: "Time to reach it", value: gap === 0 ? "Done!" : s > 0 ? monthsLabel(Math.ceil(gap / s)) : "—" },
        ],
        note: "Keep this money in a savings account or short FD that you can withdraw fast, not in shares or land.",
      };
    },
  },

  "x-networth": {
    fields: [
      { k: "cash", type: "num", label: "Cash and bank balance", def: "200000", suffix: "Rs" },
      { k: "inv", type: "num", label: "Shares, FD, SIP, CIT, PF", def: "500000", suffix: "Rs" },
      { k: "gold", type: "num", label: "Gold and silver (today's value)", def: "300000", suffix: "Rs" },
      { k: "prop", type: "num", label: "Land, house, vehicle (market value)", def: "5000000", suffix: "Rs" },
      { k: "loans", type: "num", label: "Home and vehicle loans owed", def: "2000000", suffix: "Rs" },
      { k: "other", type: "num", label: "Other debts (card, personal, family)", def: "100000", suffix: "Rs" },
    ],
    compute: (v) => {
      const assets = ["cash", "inv", "gold", "prop"].reduce((s, k) => s + (n(v[k]) || 0), 0);
      const debts = (n(v.loans) || 0) + (n(v.other) || 0);
      return {
        items: [
          { label: "Your net worth", value: rs(assets - debts), emphasize: true },
          { label: "Total assets", value: rs(assets) },
          { label: "Total debts", value: rs(debts), sub: assets ? `${pct((debts / assets) * 100, 1)} of assets` : undefined },
          { label: "Liquid money", value: rs((n(v.cash) || 0) + (n(v.inv) || 0)), sub: "What you could use within weeks" },
        ],
        note: "Work it out once a year (for example at Nepali New Year) to see if you're moving forward.",
      };
    },
  },

  "x-dhukuti": {
    fields: [
      { k: "members", type: "num", label: "Members", def: "12" },
      { k: "amt", type: "num", label: "Each member pays per round", def: "10000", suffix: "Rs" },
      { k: "turn", type: "num", label: "Your turn to receive", def: "6", hint: "1 = first round, last = final round." },
      { k: "disc", type: "num", label: "Discount / bid given up by the receiver", def: "0", suffix: "Rs", hint: "Bidding dhukutis: what the receiver gives up for an early pot." },
    ],
    compute: (v) => {
      const m = Math.round(n(v.members)), a = n(v.amt), t = Math.round(n(v.turn)), d = n(v.disc) || 0;
      if (!(m >= 2) || !(a > 0) || !(t >= 1 && t <= m)) return { error: "Enter members, amount and a turn between 1 and the number of members." };
      const pot = m * a - d;
      const paid = m * a;
      const before = (t - 1) * a, after = (m - t) * a;
      return {
        items: [
          { label: "You receive", value: rs(pot), sub: `In round ${t} of ${m}`, emphasize: true },
          { label: "You pay in total", value: rs(paid) },
          { label: "Gain or cost", value: rs(pot - paid), sub: pot > paid ? "You get back more than you put in" : pot === paid ? "You get back exactly what you put in" : "The price of getting money early" },
          { label: "Paid before / after your turn", value: `${rs(before)} / ${rs(after)}`, sub: t <= m / 2 ? "You borrow from the group" : "You save with the group" },
        ],
        note: "A dhukuti (ढुकुटी) is a rotating savings group. Early receivers are effectively borrowing and late receivers are saving. Only join groups of people you know: there is no legal protection if someone stops paying.",
      };
    },
  },

  "x-savingsInt": {
    fields: [
      { k: "bal", type: "num", label: "Average daily balance", def: "200000", suffix: "Rs" },
      { k: "rate", type: "num", label: "Savings interest rate", def: "4", suffix: "% / year" },
      { k: "months", type: "num", label: "Period", def: "12", suffix: "months" },
      { k: "tds", type: "select", label: "Tax on interest", def: "0.06", options: [["0.06", "6% (individual)"], ["0.15", "15% (institution)"], ["0", "None"]] },
    ],
    compute: (v) => {
      const b = n(v.bal), r = n(v.rate) / 100, mo = n(v.months);
      if (!(b > 0) || !(mo > 0)) return { error: "Enter the balance and period." };
      const quarters = Math.floor(mo / 3);
      let bal = b, gross = 0;
      for (let q = 0; q < quarters; q++) { const i = bal * r / 4; gross += i; bal += i * (1 - n(v.tds)); }
      const restMonths = mo - quarters * 3;
      const restI = bal * r * restMonths / 12;
      gross += restI;
      const tax = gross * n(v.tds);
      return {
        items: [
          { label: "Interest after tax", value: rs(gross - tax), emphasize: true },
          { label: "Interest before tax", value: rs(gross) },
          { label: "Tax deducted (TDS)", value: rs(tax) },
          { label: "Per month on average", value: rs((gross - tax) / mo) },
        ],
        note: "Nepali banks calculate savings interest on the daily balance and add it every quarter (Asar, Asoj, Poush and Chaitra end). The 6% TDS on interest is a final tax for individuals.",
      };
    },
  },

  /* ---------- Business & shopping ---------- */
  "x-restaurant": {
    fields: [
      { k: "amt", type: "num", label: "Food and drinks total (menu price)", def: "2500", suffix: "Rs" },
      { k: "sc", type: "num", label: "Service charge", def: "10", suffix: "%" },
      { k: "vat", type: "num", label: "VAT", def: "13", suffix: "%" },
      { k: "people", type: "num", label: "People sharing", def: "4" },
    ],
    compute: (v) => {
      const a = n(v.amt), sc = (n(v.sc) || 0) / 100, vat = (n(v.vat) || 0) / 100, p = Math.max(1, Math.round(n(v.people) || 1));
      if (!(a > 0)) return { error: "Enter the bill amount." };
      const s = a * sc, t = (a + s) * vat, total = a + s + t;
      return {
        items: [
          { label: "Total bill", value: rs2(total), emphasize: true, sub: `${pct(((total - a) / a) * 100, 1)} more than the menu price` },
          { label: "Each person pays", value: rs2(total / p) },
          { label: "Service charge", value: rs2(s) },
          { label: "VAT (on food + service charge)", value: rs2(t) },
        ],
        note: "In Nepal, VAT is charged on the food total plus the service charge, so 10% SC + 13% VAT adds 24.3% to the menu price.",
      };
    },
  },

  "x-customs": {
    fields: [
      { k: "value", type: "num", label: "Item price (foreign currency)", def: "500" },
      { k: "cur", type: "select", label: "Currency", def: "USD", options: FX_OPTIONS },
      { k: "ship", type: "num", label: "Shipping and insurance (same currency)", def: "50" },
      { k: "duty", type: "num", label: "Customs duty rate", def: "15", suffix: "%", hint: "Look up your item's HS code in the customs tariff." },
      { k: "excise", type: "num", label: "Excise duty rate", def: "0", suffix: "%" },
      { k: "vat", type: "num", label: "VAT", def: "13", suffix: "%" },
    ],
    compute: (v, rates) => {
      const fx = fxRate(rates, v.cur, "sell");
      const cif = ((n(v.value) || 0) + (n(v.ship) || 0)) * fx.rate;
      if (!(cif > 0)) return { error: "Enter the item price." };
      const duty = cif * (n(v.duty) || 0) / 100;
      const exc = (cif + duty) * (n(v.excise) || 0) / 100;
      const vat = (cif + duty + exc) * (n(v.vat) || 0) / 100;
      const tot = duty + exc + vat;
      return {
        items: [
          { label: "Total tax at customs", value: rs(tot), emphasize: true, sub: `${pct((tot / cif) * 100, 1)} of the value` },
          { label: "Landed cost", value: rs(cif + tot) },
          { label: "Value for customs (CIF)", value: rs(cif), sub: `1 ${v.cur} = Rs ${num(fx.rate, 3)}` },
        ],
        table: { head: ["Tax", "Amount"], rows: [["Customs duty", rs(duty)], ["Excise duty", rs(exc)], ["VAT", rs(vat)]] },
        note: "Customs works out duty on the CIF value (price + shipping + insurance), then excise on value + duty, then 13% VAT on everything. Rates differ by item: check the Department of Customs tariff book.",
      };
    },
  },

  "x-cash": {
    fields: [
      { k: "1000", type: "num", label: "Rs 1000 notes", def: "5" },
      { k: "500", type: "num", label: "Rs 500 notes", def: "3" },
      { k: "100", type: "num", label: "Rs 100 notes", def: "12" },
      { k: "50", type: "num", label: "Rs 50 notes", def: "4" },
      { k: "20", type: "num", label: "Rs 20 notes", def: "5" },
      { k: "10", type: "num", label: "Rs 10 notes", def: "8" },
      { k: "5", type: "num", label: "Rs 5 notes / coins", def: "0" },
      { k: "2", type: "num", label: "Rs 2 coins", def: "0" },
      { k: "1", type: "num", label: "Rs 1 coins", def: "0" },
    ],
    cols: 3,
    compute: (v) => {
      const den = [1000, 500, 100, 50, 20, 10, 5, 2, 1];
      let total = 0, count = 0;
      const rows: string[][] = [];
      for (const d of den) {
        const c = Math.max(0, Math.round(n(v[String(d)]) || 0));
        if (c) rows.push([`Rs ${d}`, String(c), rs(c * d)]);
        total += c * d; count += c;
      }
      return {
        items: [
          { label: "Total cash", value: rs(total), emphasize: true, sub: total ? englishWordsAsian(total) + " rupees" : undefined },
          { label: "Notes and coins", value: num(count, 0) },
        ],
        table: rows.length ? { head: ["Note", "Count", "Value"], rows } : undefined,
        copy: rows.map((r) => `${r[0]} × ${r[1]} = ${r[2]}`).join("\n") + `\nTotal: ${rs(total)}`,
      };
    },
  },

  "x-markup": {
    fields: [
      { k: "cost", type: "num", label: "Cost price", def: "800", suffix: "Rs" },
      { k: "mode", type: "select", label: "I know the", def: "markup", options: [["markup", "Markup % I want"], ["price", "Selling price"]] },
      { k: "x", type: "num", label: "Markup % or selling price", def: "25" },
      { k: "vat", type: "select", label: "Add 13% VAT to the price?", def: "no", options: [["no", "No"], ["yes", "Yes"]] },
    ],
    compute: (v) => {
      const c = n(v.cost), x = n(v.x);
      if (!(c > 0) || !(x >= 0)) return { error: "Enter the cost and markup or price." };
      const price = v.mode === "markup" ? c * (1 + x / 100) : x;
      const profit = price - c;
      return {
        items: [
          { label: "Selling price", value: rs2(price), emphasize: true, sub: v.vat === "yes" ? `${rs2(price * 1.13)} with 13% VAT` : undefined },
          { label: "Markup (on cost)", value: pct((profit / c) * 100) },
          { label: "Margin (on price)", value: price ? pct((profit / price) * 100) : "—" },
          { label: "Profit per item", value: rs2(profit) },
        ],
        note: "Markup is profit as a share of cost; margin is profit as a share of the selling price. A 25% markup is only a 20% margin.",
      };
    },
  },

  "x-roi": {
    fields: [
      { k: "inv", type: "num", label: "Amount invested", def: "100000", suffix: "Rs" },
      { k: "ret", type: "num", label: "Amount returned (final value)", def: "150000", suffix: "Rs" },
      { k: "years", type: "num", label: "Years held", def: "3", suffix: "years" },
    ],
    compute: (v) => {
      const i = n(v.inv), r = n(v.ret), y = n(v.years);
      if (!(i > 0) || !(r >= 0)) return { error: "Enter the amount invested and returned." };
      const roi = ((r - i) / i) * 100;
      const ann = y > 0 ? (Math.pow(r / i, 1 / y) - 1) * 100 : NaN;
      return {
        items: [
          { label: "Return on investment", value: pct(roi), emphasize: true, sub: `${rs(r - i)} ${r >= i ? "gain" : "loss"}` },
          { label: "Yearly return (annualised)", value: Number.isFinite(ann) ? pct(ann) : "—", sub: "Compare this with an FD rate" },
        ],
      };
    },
  },

  "x-pe": {
    fields: [
      { k: "price", type: "num", label: "Market price (LTP)", def: "600", suffix: "Rs" },
      { k: "eps", type: "num", label: "EPS (annualised)", def: "30", suffix: "Rs" },
      { k: "bv", type: "num", label: "Book value per share", def: "250", suffix: "Rs" },
      { k: "div", type: "num", label: "Cash dividend declared", def: "10", suffix: "%", hint: "As a % of Rs 100 face value." },
    ],
    compute: (v) => {
      const p = n(v.price), e = n(v.eps), b = n(v.bv), d = n(v.div) || 0;
      if (!(p > 0)) return { error: "Enter the market price." };
      const pe = e ? p / e : NaN;
      const pb = b ? p / b : NaN;
      const graham = e > 0 && b > 0 ? Math.sqrt(22.5 * e * b) : NaN;
      return {
        items: [
          { label: "P/E ratio", value: Number.isFinite(pe) ? num(pe) : "—", sub: e > 0 ? `You pay Rs ${num(pe)} for each Rs 1 of yearly profit` : "Loss-making: P/E not meaningful", emphasize: true },
          { label: "Price to book (P/B)", value: Number.isFinite(pb) ? num(pb) : "—" },
          { label: "Dividend yield", value: pct(d / p * 100), sub: `Rs ${num(d)} per share on Rs ${num(p)}` },
          { label: "Graham number", value: Number.isFinite(graham) ? rs2(graham) : "—", sub: "√(22.5 × EPS × book value), a rough fair-value guide" },
        ],
        note: "EPS and book value are in each company's quarterly report on the NEPSE or company website. Annualise quarterly EPS (e.g. Q2 EPS is already annualised in most reports). Ratios are a starting point, not a buy or sell signal.",
      };
    },
  },

  "x-stopLoss": {
    fields: [
      { k: "buy", type: "num", label: "Buying price", def: "500", suffix: "Rs" },
      { k: "qty", type: "num", label: "Quantity", def: "100" },
      { k: "sl", type: "num", label: "Stop loss", def: "8", suffix: "% below buy" },
      { k: "rr", type: "num", label: "Reward-to-risk", def: "2", hint: "2 means aiming to make twice what you risk." },
    ],
    compute: (v) => {
      const b = n(v.buy), q = n(v.qty), s = n(v.sl) / 100, rr = n(v.rr);
      if (!(b > 0) || !(q > 0) || !(s > 0)) return { error: "Enter price, quantity and stop loss." };
      const stop = b * (1 - s), target = b * (1 + s * rr);
      return {
        items: [
          { label: "Stop-loss price", value: rs2(stop), sub: `Risk ${rs(b * s * q)}`, emphasize: true },
          { label: "Target price", value: rs2(target), sub: `Reward ${rs(b * s * rr * q)}` },
          { label: "Circuit check", value: "NEPSE daily limit ±10%", sub: "A stop may not fill on a circuit day" },
        ],
        note: "Excludes broker commission and capital gains tax. Use the share calculator for the exact money you'd receive.",
      };
    },
  },

  "x-commission": {
    fields: [
      { k: "sales", type: "num", label: "Total sales", def: "500000", suffix: "Rs" },
      { k: "rate", type: "num", label: "Commission rate", def: "5", suffix: "%" },
      { k: "target", type: "num", label: "Target (commission only above this)", def: "0", suffix: "Rs" },
      { k: "base", type: "num", label: "Fixed monthly salary", def: "15000", suffix: "Rs" },
    ],
    compute: (v) => {
      const s = n(v.sales), r = n(v.rate) / 100, t = n(v.target) || 0, b = n(v.base) || 0;
      if (!(s >= 0) || !(r >= 0)) return { error: "Enter sales and rate." };
      const c = Math.max(0, s - t) * r;
      return {
        items: [
          { label: "Commission earned", value: rs(c), emphasize: true },
          { label: "Total pay", value: rs(c + b) },
          { label: "Effective rate on all sales", value: s ? pct((c / s) * 100) : "—" },
        ],
      };
    },
  },

  "x-dailyWage": {
    fields: [
      { k: "rate", type: "num", label: "Daily wage (jyala)", def: "1200", suffix: "Rs / day" },
      { k: "workers", type: "num", label: "Number of workers", def: "4" },
      { k: "days", type: "num", label: "Full days worked", def: "12" },
      { k: "half", type: "num", label: "Half days", def: "2" },
      { k: "ot", type: "num", label: "Overtime hours (all workers together)", def: "0" },
      { k: "adv", type: "num", label: "Advance already paid", def: "10000", suffix: "Rs" },
    ],
    compute: (v) => {
      const r = n(v.rate), w = n(v.workers) || 1, d = n(v.days) || 0, h = n(v.half) || 0, ot = n(v.ot) || 0, adv = n(v.adv) || 0;
      if (!(r > 0)) return { error: "Enter the daily wage." };
      const gross = r * w * (d + h / 2) + (r / 8) * 1.5 * ot;
      return {
        items: [
          { label: "Balance to pay", value: rs(gross - adv), emphasize: true },
          { label: "Total wages earned", value: rs(gross), sub: `${num(w * (d + h / 2), 1)} worker-days` },
          { label: "Per worker", value: rs(gross / w) },
        ],
        note: "Overtime is paid at 1.5 times the hourly rate (daily wage ÷ 8), as in the Labour Act. The legal minimum daily wage is Rs 754.",
      };
    },
  },

  /* ---------- Gold ---------- */
  "x-jewellery": {
    fields: [
      { k: "type", type: "select", label: "Gold type", def: "tejabi", options: [["fine", "Fine gold (छापावाल, 24K)"], ["tejabi", "Tejabi gold (तेजाबी, 22K)"]] },
      { k: "wt", type: "num", label: "Weight", def: "2", suffix: "tola" },
      { k: "rate", type: "num", label: "Rate per tola (empty = today's rate)", def: "", suffix: "Rs" },
      { k: "jyala", type: "num", label: "Making charge (ज्याला)", def: "12", suffix: "% of gold value", hint: "Shops quote 8%–20% or a fixed amount per tola." },
      { k: "jarti", type: "num", label: "Wastage (जर्ती)", def: "0.1", suffix: "tola" },
      { k: "vat", type: "num", label: "VAT on making charge", def: "13", suffix: "%" },
    ],
    compute: (v, rates) => {
      const live = v.type === "fine" ? rates?.gold?.fineTola : rates?.gold?.tejabiTola;
      const r = n(v.rate) > 0 ? n(v.rate) : live ?? 0;
      const wt = n(v.wt), jarti = n(v.jarti) || 0;
      if (!(wt > 0) || !(r > 0)) return { error: "Enter the weight and rate." };
      const gold = wt * r, waste = jarti * r, make = gold * (n(v.jyala) || 0) / 100, vat = make * (n(v.vat) || 0) / 100;
      const total = gold + waste + make + vat;
      return {
        items: [
          { label: "Jewellery price", value: rs(total), emphasize: true },
          { label: "Gold value", value: rs(gold), sub: `${num(wt, 3)} tola × ${rs(r)}` },
          { label: "Making + wastage + VAT", value: rs(waste + make + vat), sub: `${pct(((total - gold) / gold) * 100, 1)} over the gold value` },
          { label: "Resale value today", value: rs(gold * 0.97), sub: "Shops usually buy back below the selling rate" },
        ],
        note: `Rate used: ${rs(r)} per tola${n(v.rate) > 0 ? " (you entered)" : " (today's FENEGOSIDA rate)"}. Ask for a bill with weight, rate, ज्याला and जर्ती written separately.`,
      };
    },
  },

  "x-karat": {
    fields: [
      { k: "k", type: "select", label: "Gold purity", def: "22", options: [["24", "24K (99.9%) छापावाल"], ["22", "22K (91.6%) तेजाबी"], ["21", "21K (87.5%)"], ["18", "18K (75%)"], ["14", "14K (58.5%)"], ["9", "9K (37.5%)"]] },
      { k: "wt", type: "num", label: "Weight", def: "1" },
      { k: "unit", type: "select", label: "Unit", def: "tola", options: [["tola", "Tola"], ["g", "Gram"], ["aana", "Aana"], ["lal", "Lal"]] },
    ],
    compute: (v, rates) => {
      const toG: Record<string, number> = { tola: 11.6638, g: 1, aana: 11.6638 / 16, lal: 11.6638 / 96 };
      const g = n(v.wt) * toG[v.unit];
      if (!(g > 0)) return { error: "Enter the weight." };
      const k = n(v.k), purity = k === 24 ? 0.999 : k / 24;
      const pure = g * purity;
      const fine = rates?.gold?.fineTola;
      return {
        items: [
          { label: "Pure gold content", value: `${num(pure, 3)} g`, sub: `${num(pure / 11.6638, 4)} tola`, emphasize: true },
          { label: "Purity", value: pct(purity * 100, 1), sub: `${k} karat = ${num(purity * 1000, 0)} fineness` },
          { label: "Pure-gold value today", value: fine ? rs((pure / 11.6638) * fine) : "—", sub: "At the fine gold rate" },
        ],
        note: "1 tola = 11.664 grams = 16 aana = 96 lal. Karat tells how much of the metal is pure gold out of 24 parts.",
      };
    },
  },

  "x-goldReturn": {
    fields: [
      { k: "wt", type: "num", label: "Gold you own", def: "2", suffix: "tola" },
      { k: "buy", type: "num", label: "Rate when you bought", def: "120000", suffix: "Rs / tola" },
      { k: "years", type: "num", label: "Years held", def: "4", suffix: "years" },
      { k: "now", type: "num", label: "Rate now (empty = today's fine rate)", def: "", suffix: "Rs / tola" },
    ],
    compute: (v, rates) => {
      const w = n(v.wt), b = n(v.buy), y = n(v.years);
      const now = n(v.now) > 0 ? n(v.now) : rates?.gold?.fineTola ?? 0;
      if (!(w > 0) || !(b > 0) || !(now > 0)) return { error: "Enter weight and rates." };
      const gain = (now - b) * w;
      const cagr = y > 0 ? (Math.pow(now / b, 1 / y) - 1) * 100 : NaN;
      return {
        items: [
          { label: "Value today", value: rs(now * w), emphasize: true, sub: `${rs(now)} per tola` },
          { label: gain >= 0 ? "Gain" : "Loss", value: rs(gain), sub: `${pct(((now - b) / b) * 100, 1)} in total` },
          { label: "Yearly return", value: Number.isFinite(cagr) ? pct(cagr) : "—", sub: "Compare with FD interest" },
        ],
        note: "Making charges on jewellery are not recovered when you sell, so actual returns on ornaments are lower than on coins or bars.",
      };
    },
  },

  "x-goldLoan": {
    fields: [
      { k: "wt", type: "num", label: "Gold weight", def: "3", suffix: "tola" },
      { k: "type", type: "select", label: "Gold type", def: "tejabi", options: [["fine", "Fine gold (24K)"], ["tejabi", "Tejabi / jewellery (22K)"]] },
      { k: "ltv", type: "num", label: "Loan as % of gold value", def: "70", suffix: "%", hint: "Banks and finance companies lend roughly 60%–80%." },
      { k: "rate", type: "num", label: "Interest rate", def: "11", suffix: "% / year" },
      { k: "months", type: "num", label: "Loan period", def: "12", suffix: "months" },
    ],
    compute: (v, rates) => {
      const r = v.type === "fine" ? rates?.gold?.fineTola : rates?.gold?.tejabiTola;
      const w = n(v.wt), ltv = n(v.ltv) / 100, i = n(v.rate), m = n(v.months);
      if (!(w > 0) || !r) return { error: "Enter the gold weight." };
      const value = w * r, loan = value * ltv;
      const interest = loan * i / 100 * m / 12;
      return {
        items: [
          { label: "Loan you can get", value: rs(loan), emphasize: true, sub: `${pct(ltv * 100, 0)} of ${rs(value)}` },
          { label: "Interest for the period", value: rs(interest), sub: "Simple interest, paid with the principal at the end" },
          { label: "Monthly EMI (if repaid monthly)", value: rs(emi(loan, i, m)) },
          { label: "Total to get gold back", value: rs(loan + interest) },
        ],
        note: `Gold valued at ${rs(r)} per tola (today's rate). Lenders may test purity and value jewellery lower than the market rate.`,
      };
    },
  },
};
