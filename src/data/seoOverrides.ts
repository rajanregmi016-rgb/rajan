/**
 * Search-result titles and descriptions that are shorter than the ones stored
 * with each tool. Google cuts titles at about 60 characters and descriptions
 * at about 160, so these keep the main keyword at the front and fit in full.
 *
 * Only the <title> and meta description change. The page heading, on-page text
 * and URLs stay as they are. A page not listed here uses its own text.
 */
export interface SeoOverride {
  title?: string;
  description?: string;
}

export const TOOL_SEO: Record<string, SeoOverride> = {
  "bs-to-ad-converter": {
    title: "BS to AD Converter — Nepali Date to English Date",
    description: "Convert a Nepali date (Bikram Sambat, BS) to an English date (AD) instantly, with the weekday and Nepali digits. Free and accurate for BS 2000–2090.",
  },
  "ad-to-bs-converter": {
    title: "AD to BS Converter — English Date to Nepali Date",
    description: "Convert an English (AD) date to a Nepali date (Bikram Sambat, BS) instantly, with the weekday and Nepali numerals. Free, accurate, AD 1943–2033.",
  },
  "nepali-calendar": {
    title: "Nepali Calendar 2083 — Patro with BS & AD Dates",
    description: "Nepali calendar (patro) for BS 2083 and any year from 2000 to 2090. Month view with BS and AD dates side by side, Nepali numerals and weekdays.",
  },
  "age-calculator": {
    title: "Age Calculator Nepal — Age from BS or AD Birth Date",
    description: "Find your exact age in years, months and days from a Nepali (BS) or English (AD) date of birth. See total days, weeks and your next birthday. Free.",
  },
  "date-difference-calculator": {
    title: "Date Difference Calculator — Days Between Dates (BS/AD)",
  },
  "emi-calculator-nepal": {
    title: "EMI Calculator Nepal — Home, Car & Personal Loan EMI",
  },
  "income-tax-calculator-nepal": {
    title: "Income Tax Calculator Nepal 2083/84 — Salary Tax",
    description: "Work out Nepal income tax on your salary with this year's Finance Act slabs, SSF (11%), CIT and provident fund deductions. For married and single residents.",
  },
  "vat-calculator-nepal": {
    title: "VAT Calculator Nepal 13% — Add or Remove VAT",
  },
  "usd-to-npr": {
    title: "USD to NPR Today — 1 US Dollar in Nepali Rupees",
    description: "Convert US dollars (USD) to Nepali rupees (NPR) and back at today's rate. Quick amounts for $1, $10, $100 and $1,000, plus NPR to USD. Free.",
  },
  "compound-interest-calculator": {
    title: "Compound Interest Calculator Nepal — FD & SIP Growth",
  },
  "gold-price-in-nepal": {
    title: "Gold Price in Nepal Today — Rate per Tola (आजको सुनको भाउ)",
    description: "Today's gold price in Nepal: fine gold (24K) and tejabi (22K) per tola, the silver rate, and a calculator for value by tola, gram and lal. Updated daily.",
  },
  "see-gpa-calculator": {
    title: "SEE GPA Calculator — Grade 10 Marks to GPA",
  },
  "preeti-to-unicode": {
    title: "Preeti to Unicode Converter — प्रीति टु युनिकोड",
    description: "Convert Preeti font Nepali text to Unicode Devanagari instantly, for letters, Facebook, email and old documents. Works in your browser, free and private.",
  },
  "nepali-typing-online": {
    title: "Nepali Typing Online — Type Nepali in Roman Letters",
  },
  "number-to-nepali-words": {
    title: "Number to Nepali Words — Amount in Words for Cheques",
    description: "Turn any number or rupee amount into Nepali words (lakh and crore) or English words in South Asian style. Made for cheques and official documents.",
  },
  "land-area-converter": {
    title: "Land Area Converter Nepal — Ropani, Aana, Bigha, Kattha",
  },
  "nepal-time": {
    title: "Nepal Time Now — NPT (UTC+5:45) Clock and Date",
  },
  "sip-calculator-nepal": {
    title: "SIP Calculator Nepal — Mutual Fund SIP Returns",
    description: "Free SIP calculator for Nepal. Enter a monthly amount, expected return and years to see what your mutual fund SIP could grow to, with yearly step-up.",
  },
  "fixed-deposit-calculator-nepal": {
    title: "FD Calculator Nepal — Fixed Deposit Maturity After Tax",
    description: "Find the maturity amount of a fixed deposit in Nepal. Pick monthly or quarterly interest, deduct tax on interest (TDS) and see what you actually keep.",
  },
  "simple-interest-calculator": {
    title: "Simple Interest Calculator — Byaj in Nepali Rupees",
  },
  "bill-split-calculator": {
    title: "Bill Split Calculator Nepal — Service Charge & VAT",
  },
  "fuel-cost-calculator": {
    title: "Fuel Cost Calculator Nepal — Petrol Cost for a Trip",
    description: "Work out how much petrol or diesel a trip needs and what it costs. Enter the distance, your bike or car mileage and today's fuel price, then split it.",
  },
  "currency-converter-nepal": {
    title: "Currency Converter Nepal — NRB Rates for QAR, AED, SAR",
    description: "Convert Qatari riyal, UAE dirham, Saudi riyal, ringgit, Korean won, US dollar and 20+ more currencies to Nepali rupees at today's Nepal Rastra Bank rate.",
  },
  "lok-sewa-age-calculator": {
    title: "Lok Sewa Age Calculator — Check PSC Age Limit in BS",
    description: "Find your exact age in BS years, months and days on the date a Lok Sewa (PSC) or bank vacancy counts it, and see if you are inside the age limit.",
  },
  "nepali-fiscal-year-calculator": {
    title: "Nepal Fiscal Year Calculator — Which आर्थिक वर्ष?",
  },
  "days-in-nepali-month": {
    title: "Days in Each Nepali Month — BS Month Days by Year",
  },
  "retirement-date-calculator-nepal": {
    title: "Retirement Date Calculator Nepal — Date in BS",
  },
  "pregnancy-due-date-calculator": {
    title: "Pregnancy Due Date Calculator in Nepali Date (BS)",
  },
  "provident-fund-calculator-nepal": {
    title: "Provident Fund Calculator Nepal — EPF, CIT & SSF",
  },
  "loan-prepayment-calculator": {
    title: "Loan Prepayment Calculator — Interest Saved by Paying Early",
  },
  "brick-calculator-nepal": {
    title: "Brick Calculator Nepal — Bricks, Cement & Sand",
  },
  "electricity-bill-calculator-nepal": {
    title: "Electricity Bill Calculator Nepal — NEA Units & Cost",
  },
  "calorie-bmr-calculator": {
    title: "Calorie & BMR Calculator — Daily Calories You Need",
  },
  "bmi-calculator": {
    description: "Work out your BMI (Body Mass Index) in kg/cm or ft/in/lb. See which category your BMI falls in and the healthy weight range for your height. Free.",
  },
  "overtime-calculator-nepal": {
    description: "Calculate overtime pay in Nepal from your monthly salary, at the Labour Act rate of 1.5 times your normal hourly wage, with your own days and hours.",
  },
  "bonus-right-share-price-calculator": {
    description: "Calculate the adjusted market price of a NEPSE share after book closure for a bonus share, a right share or both. Free, with the formula shown step by step.",
  },

  // Tools added in the "10 new tools" update (used once those tools are live).
  "share-calculator-nepal": {
    title: "Share Calculator Nepal — NEPSE Commission & CGT",
    description: "Work out the real cost of buying NEPSE shares and what you take home when you sell: broker commission, SEBON fee, DP charge and capital gains tax.",
  },
  "ssf-calculator-nepal": { title: "SSF Calculator Nepal — 31% Social Security Fund" },
  "tds-calculator-nepal": { title: "TDS Calculator Nepal 2083/84 — Rent, Service, Interest" },
  "flat-to-reducing-interest-rate-calculator": {
    title: "Flat vs Reducing Interest Rate Calculator",
    description: "Convert a flat interest rate to its real reducing-balance rate, or back, and see the EMI and total interest. Avoid costly flat-rate vehicle loans.",
  },
  "percentage-change-calculator": {
    title: "Percentage Change Calculator — Increase or Decrease",
    description: "Find the percentage increase or decrease from an old value to a new one, plus the difference. Works for prices, marks, salaries and shares.",
  },
  "ideal-weight-calculator": { title: "Ideal Weight Calculator — Healthy Weight for Height" },
  "period-ovulation-calculator": { title: "Period & Ovulation Calculator in Nepali Date (BS)" },
  "land-price-calculator-nepal": {
    title: "Land Price Calculator Nepal — Ropani, Aana, Kattha",
    description: "Work out the total price of land in Nepal from the rate per aana or kattha. Enter ropani-aana or bigha-kattha and get the price, area and rate per sq ft.",
  },
  "fraction-calculator": { title: "Fraction Calculator — Add, Subtract, Multiply, Divide" },
};

export const NE_SEO: Record<string, SeoOverride> = {
  "bs-to-ad-converter": { title: "बि.सं. बाट इस्वी मिति परिवर्तन (BS to AD)" },
  "ad-to-bs-converter": { title: "इस्वी बाट बि.सं. मिति परिवर्तन (AD to BS)" },
  "preeti-to-unicode": { title: "प्रीति टु युनिकोड — Preeti लाई युनिकोडमा बदल्नुहोस्" },
  "land-area-converter": { title: "जग्गा नाप रूपान्तरण — रोपनी, आना, बिघा, कट्ठा" },
};

export const GUIDE_SEO: Record<string, SeoOverride> = {
  "see-gpa-to-percentage": { title: "SEE GPA to Percentage — How Nepal's Grading Works" },
  "bs-to-ad-conversion-explained": { title: "How BS to AD Date Conversion Works (and Why)" },
  "buy-gold-nepal-checklist": {
    title: "Buying Gold in Nepal — Price, Purity & Checklist",
    description: "Fine vs tejabi gold, per-tola pricing, hallmarks, making charges and the checks to do before you pay. A practical gold buying guide for Nepal.",
  },
};

export const CATEGORY_SEO: Record<string, SeoOverride> = {
  "gold-silver-price": { description: "Today's gold price in Nepal (fine 24K and tejabi 22K) and the silver rate per tola, with a gold value calculator, tola to gram converter and daily history." },
  "math-education": { description: "Free percentage, unit, BMI, ratio, average and LCM/HCF calculators for students and everyday maths in Nepal. Fast, simple and made for your phone." },
  "see-exam": { description: "SEE GPA and marksheet calculators for Grade 10 students in Nepal. Turn your grades into a GPA and understand the NEB letter-grade system before admissions." },
  "nepali-language-unicode": { description: "Preeti to Unicode converter, online Nepali typing and number to Nepali words for cheques and official documents. Free tools for writing in Nepali." },
  "land-everyday": { description: "Convert Nepali land units (ropani, aana, bigha, kattha, dhur), check Nepal time and use handy everyday calculators for home, travel and building." },
};
