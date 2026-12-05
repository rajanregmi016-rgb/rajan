import { groupAsian } from "@/lib/nepali";
import type { FormulaConfig } from "@/components/tools/formulaEngine";

export type Configs = Record<string, FormulaConfig>;

export const n = (s: string | undefined) => (s === undefined || s.trim() === "" ? NaN : Number(s));
/** Rupees, whole numbers, lakh/crore grouping. */
export const rs = (x: number) => `${x < 0 ? "−" : ""}Rs ${groupAsian(Math.abs(x))}`;
/** Rupees with paisa. */
export const rs2 = (x: number) =>
  `${x < 0 ? "−" : ""}Rs ${Math.abs(x).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** Plain number with up to `d` decimals, en-IN grouping. */
export const num = (x: number, d = 2) => x.toLocaleString("en-IN", { maximumFractionDigits: d });
export const pct = (x: number, d = 2) => `${num(x, d)}%`;
export const plural = (x: number, w: string) => `${num(x, 0)} ${w}${Math.round(x) === 1 ? "" : "s"}`;

export const DAY = 864e5;

/** Months and remaining years label: 27 → "2 years 3 months". */
export function monthsLabel(m: number) {
  const y = Math.floor(m / 12), r = Math.round(m % 12);
  if (!y) return plural(r, "month");
  return r ? `${plural(y, "year")} ${plural(r, "month")}` : plural(y, "year");
}

/** EMI on a reducing balance. r = yearly %, months = term. */
export function emi(p: number, ratePct: number, months: number) {
  const r = ratePct / 1200;
  if (r === 0) return p / months;
  const f = Math.pow(1 + r, months);
  return (p * r * f) / (f - 1);
}

/** Nepal income tax on yearly taxable income from slab list. */
export function slabTax(income: number, slabs: Array<{ upto: number; rate: number }>) {
  let prev = 0, tax = 0;
  const rows: Array<{ from: number; to: number; rate: number; tax: number }> = [];
  for (const s of slabs) {
    if (income <= prev) break;
    const within = Math.min(income, s.upto) - prev;
    tax += within * s.rate;
    rows.push({ from: prev, to: Math.min(income, s.upto), rate: s.rate, tax: within * s.rate });
    prev = s.upto;
  }
  return { tax, rows };
}

/** Fallback FY 2083/84 slabs (one table for every resident individual) if rates are not passed in. */
const SLABS_2083 = [
  { upto: 1000000, rate: 0.01 }, { upto: 1500000, rate: 0.1 }, { upto: 2500000, rate: 0.2 },
  { upto: 4000000, rate: 0.27 }, { upto: 999999999, rate: 0.29 },
];
export const DEFAULT_SLABS = { unmarried: SLABS_2083, married: SLABS_2083 };

/** Local-noon copy of a date, so AD→BS conversion never slips a day across time zones. */
export const noon = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);

/** Common currencies Nepali workers and families deal with. */
export const FX_OPTIONS: Array<[string, string]> = [
  ["USD", "US Dollar (USD)"], ["AED", "UAE Dirham (AED)"], ["QAR", "Qatari Riyal (QAR)"], ["SAR", "Saudi Riyal (SAR)"],
  ["KWD", "Kuwaiti Dinar (KWD)"], ["MYR", "Malaysian Ringgit (MYR)"], ["KRW", "Korean Won (KRW)"], ["JPY", "Japanese Yen (JPY)"],
  ["AUD", "Australian Dollar (AUD)"], ["GBP", "UK Pound (GBP)"], ["EUR", "Euro (EUR)"], ["CAD", "Canadian Dollar (CAD)"],
  ["INR", "Indian Rupee (INR)"], ["BHD", "Bahraini Dinar (BHD)"], ["OMR", "Omani Rial (OMR)"],
];
/** Rough fallback NPR per 1 unit, used only when the live NRB table is missing. */
const FX_FALLBACK: Record<string, number> = {
  USD: 150, AED: 40.8, QAR: 41.2, SAR: 40, KWD: 488, MYR: 35.5, KRW: 0.105, JPY: 0.97, AUD: 98, GBP: 199, EUR: 174,
  CAD: 107, INR: 1.6, BHD: 398, OMR: 390,
};

/** NRB rate (NPR for 1 unit of the currency). Uses buy or sell. */
export function fxRate(
  rates: { fx?: { date: string; rates: { iso3: string; unit: number; buy: number; sell: number }[] }; forex?: { fallbackUsdNpr: number } } | undefined,
  iso: string,
  side: "buy" | "sell" = "buy",
): { rate: number; live: boolean; date?: string } {
  const r = rates?.fx?.rates.find((x) => x.iso3 === iso);
  if (r && r[side] > 0) return { rate: r[side] / (r.unit || 1), live: true, date: rates?.fx?.date };
  if (iso === "USD" && rates?.forex?.fallbackUsdNpr) return { rate: rates.forex.fallbackUsdNpr, live: false };
  return { rate: FX_FALLBACK[iso] ?? 0, live: false };
}

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
