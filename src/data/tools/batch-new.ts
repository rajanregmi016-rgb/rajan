import type { Tool } from "@/lib/tools";

const D = "2026-12-05";
const FIN = "finance-tax-currency";
const EDU = "math-education";
const DATE = "nepali-date-calendar";
const HOME = "land-everyday";

type Lite = Omit<Tool, "renderAs" | "lastUpdated">;
const t = (x: Lite): Tool => ({ renderAs: "tool", lastUpdated: D, ...x } as Tool);

export const BATCH_NEW_TOOLS: Tool[] = [
  t({
    slug: "share-calculator-nepal",
    title: "Share Calculator Nepal — NEPSE Buy/Sell, Commission & Capital Gains Tax",
    h1: "NEPSE Share Calculator",
    h1Np: "सेयर क्याल्कुलेटर (किनबेच, कमिसन र कर)",
    shortTitle: "Share Calculator (NEPSE)",
    description: "Work out the real cost of buying shares on NEPSE and what you actually take home when you sell: broker commission, SEBON fee, DP charge and capital gains tax (3.75% or 5%).",
    category: FIN,
    keywords: ["share calculator nepal", "nepse calculator", "nepse share calculator", "broker commission calculator nepal", "capital gains tax nepal share", "सेयर क्याल्कुलेटर", "share sell calculator nepal", "wacc calculator nepal"],
    componentKey: "f:shareCalc",
    sourceNote: "Commission slabs, SEBON fee and DP charge as charged by NEPSE brokers; capital gains tax rates as published in the Nepal Gazette on 22 September 2026.",
    related: ["share-average-price-calculator", "dividend-calculator-nepal", "bonus-right-share-price-calculator"],
    content: {
      intro: [
        "When you buy or sell shares on NEPSE, the price on the screen isn't what you pay or get. Your broker takes a **commission (0.24% to 0.36%)**, SEBON takes **0.015%**, CDSC charges **Rs 25 DP fee**, and if you make a profit you pay **capital gains tax**.",
        "Since 22 September 2026, individuals pay **3.75%** capital gains tax on shares held for more than 365 days and **5%** on shares held for 365 days or less. Enter your quantity and prices to see every charge, your net profit and the price you need just to break even.",
      ],
      steps: [
        "Enter the **number of shares** and your **buying price** per share.",
        "Enter the **selling price** (leave it empty to see only the buying cost).",
        "Choose how long you **held the shares** to apply the right tax rate.",
        "Read your net profit, the money you'll receive and the full breakdown table.",
      ],
      examples: [
        {
          heading: "Broker commission slabs (per transaction)",
          rows: [["Transaction amount", "Commission"], ["Up to Rs 50,000", "0.36% (minimum Rs 10)"], ["Rs 50,001 – 5 lakh", "0.33%"], ["Rs 5 lakh – 20 lakh", "0.31%"], ["Rs 20 lakh – 1 crore", "0.27%"], ["Above Rs 1 crore", "0.24%"]],
        },
      ],
      faqs: [
        { q: "What is the capital gains tax on shares in Nepal now?", a: "For individuals: 3.75% if you held the shares more than 365 days, 5% if 365 days or less. The new rates apply from 22 September 2026. Tax is charged only on profit, after commission and fees." },
        { q: "Is the DP charge per share or per company?", a: "Rs 25 per company (scrip) per day you sell. Buying several lots of the same company on one day is charged once." },
        { q: "What is WACC and why does it matter?", a: "WACC is your average buying cost including commission and fees. Meroshare uses it to calculate your capital gains tax, so update it before you sell." },
        { q: "Does the broker take commission on both buying and selling?", a: "Yes. Commission and the SEBON fee are charged on both the buy and the sell." },
      ],
    },
  }),
  t({
    slug: "ssf-calculator-nepal",
    title: "SSF Calculator Nepal — 31% Social Security Fund Contribution (11% + 20%)",
    h1: "SSF Contribution Calculator",
    h1Np: "सामाजिक सुरक्षा कोष योगदान गणक",
    shortTitle: "SSF Calculator",
    description: "See how much goes to the Social Security Fund (SSF) from your basic salary each month: 11% from you, 20% from your employer, 31% in total, with yearly totals.",
    category: FIN,
    keywords: ["ssf calculator nepal", "social security fund calculation", "ssf contribution 31 percent", "सामाजिक सुरक्षा कोष", "ssf 11 percent 20 percent", "ssf deduction from salary"],
    componentKey: "f:ssf",
    related: ["provident-fund-calculator-nepal", "gratuity-calculator-nepal", "income-tax-calculator-nepal"],
    content: {
      intro: [
        "If your employer is enrolled in the **Social Security Fund (सामाजिक सुरक्षा कोष)**, **31% of your basic salary** goes to SSF every month. **11%** is cut from your pay and your employer adds **20%** on top.",
        "That money covers your old-age savings (provident fund and gratuity), medical and maternity cover, accident and disability cover, and protection for your family. Enter your basic salary to see the split and how much builds up over the years.",
      ],
      steps: [
        "Enter your **monthly basic salary** (not including allowances).",
        "Keep the shares at **11% and 20%** unless your contract says otherwise.",
        "Enter how many **years** you plan to contribute.",
        "Check the amounts against the statement on the SSF portal.",
      ],
      faqs: [
        { q: "Is SSF calculated on basic or gross salary?", a: "On basic salary. Allowances are not included." },
        { q: "Do SSF members pay less income tax?", a: "Yes. SSF contributors don't pay the 1% social security tax on the first income-tax slab, and contributions get a tax deduction within the legal limit." },
        { q: "Can self-employed or foreign-employment workers join?", a: "Yes. SSF has schemes for self-employed people and workers abroad, with their own contribution rules. Check the SSF website for the latest rates." },
      ],
    },
  }),
  t({
    slug: "tds-calculator-nepal",
    title: "TDS Calculator Nepal FY 2083/84 — Rent, Service, Interest, Commission",
    h1: "TDS Calculator (Nepal)",
    h1Np: "अग्रिम कर कट्टी (TDS) गणक",
    shortTitle: "TDS Calculator",
    description: "Find the TDS to deduct and the net amount to pay in Nepal for rent, service fees, contracts, interest, dividends, commission and prizes, using FY 2083/84 rates.",
    category: FIN,
    keywords: ["tds calculator nepal", "tds rate nepal 2083/84", "tds on rent nepal", "tds on service 1.5%", "अग्रिम कर कट्टी", "withholding tax nepal", "tds on commission nepal"],
    componentKey: "f:tds",
    sourceNote: "Rates from the Income Tax Act 2058 as amended by the Finance Act for FY 2083/84. Confirm unusual cases with the Inland Revenue Department.",
    related: ["income-tax-calculator-nepal", "vat-calculator-nepal", "rent-increase-calculator"],
    content: {
      intro: [
        "**TDS (Tax Deducted at Source, अग्रिम कर कट्टी)** is tax the payer keeps from a payment and deposits with the Inland Revenue Department on the receiver's behalf.",
        "The rate depends on what you're paying for: **1.5%** for services from a VAT-registered firm, **15%** for a PAN-only bill, **10%** on rent a business pays, **6%** on bank interest, **5%** on dividends and **25%** on prizes. Pick the payment type and amount to see the TDS, the net payment and the gross-up amount.",
      ],
      steps: [
        "Choose the **type of payment**.",
        "Enter the **amount before TDS** (without VAT for a VAT bill).",
        "Deduct the TDS shown and pay the **net amount**.",
        "Deposit the TDS with IRD by the **25th of the next Nepali month** and give the payee the TDS details.",
      ],
      faqs: [
        { q: "What is the TDS rate on service in Nepal?", a: "1.5% if the service provider is VAT-registered, 15% if they give only a PAN bill." },
        { q: "Is there TDS on house rent?", a: "Yes, 10% when a business or office pays rent. When an individual rents a house from another individual for personal use, there's no TDS; the landlord pays 10% house-rent tax to the municipality instead." },
        { q: "What does 'final' TDS mean?", a: "Final TDS (like bank interest and dividends) settles the tax completely. The receiver doesn't include it in their tax return. Adjustable TDS is credited against their yearly tax." },
        { q: "What is gross-up?", a: "If a contract says the payee must receive the full amount, the payer bears the tax. The gross-up figure is the larger payment that leaves the agreed amount after TDS." },
      ],
    },
  }),
  t({
    slug: "flat-to-reducing-interest-rate-calculator",
    title: "Flat vs Reducing Interest Rate Calculator — Convert Loan Rates",
    h1: "Flat to Reducing Interest Rate Converter",
    h1Np: "फ्ल्याट र घट्दो ब्याजदर रूपान्तरण",
    shortTitle: "Flat vs Reducing Rate",
    description: "Convert a flat interest rate to its real reducing-balance rate (or the other way round) and see the EMI and total interest. Avoid costly 'flat rate' vehicle and finance loans.",
    category: FIN,
    keywords: ["flat to reducing rate calculator", "flat interest rate vs reducing", "effective interest rate calculator", "vehicle loan flat rate nepal", "फ्ल्याट ब्याजदर", "reducing balance interest"],
    componentKey: "f:flatReducing",
    related: ["emi-calculator-nepal", "loan-comparison-calculator", "loan-affordability-calculator"],
    content: {
      intro: [
        "A **flat rate** charges interest on the full loan amount for the whole period, even though you pay part of it back every month. A **reducing (diminishing) rate** charges interest only on what you still owe.",
        "That's why a **flat 10% loan for 5 years costs about the same as a 17% reducing loan**. Use this converter before you sign for a vehicle, gadget or finance-company loan quoted as a flat rate.",
      ],
      steps: [
        "Pick the direction: **flat → reducing** or **reducing → flat**.",
        "Enter the **interest rate** you were offered and the **loan period**.",
        "Enter the **loan amount** to see the EMI and total interest.",
        "Compare the reducing rate with what banks are offering.",
      ],
      faqs: [
        { q: "Which is better, flat or reducing rate?", a: "At the same number, reducing is always cheaper. Compare loans using the reducing rate." },
        { q: "Do banks in Nepal use flat rates?", a: "Banks and financial institutions regulated by Nepal Rastra Bank quote reducing-balance rates. Flat rates are mostly quoted by dealers and some cooperatives." },
      ],
    },
  }),
  t({
    slug: "salary-increment-calculator",
    title: "Salary Increment Calculator — New Salary After % Raise",
    h1: "Salary Increment Calculator",
    h1Np: "तलब वृद्धि गणक",
    shortTitle: "Salary Increment",
    description: "Calculate your new salary after a percentage or fixed raise, the extra you'll earn each year, and how your pay grows over the coming years.",
    category: FIN,
    keywords: ["salary increment calculator", "salary hike calculator", "new salary after increment", "तलब वृद्धि", "percentage raise calculator", "salary increase nepal"],
    componentKey: "f:increment",
    related: ["salary-to-hourly-calculator", "inflation-calculator-nepal", "income-tax-calculator-nepal"],
    content: {
      intro: [
        "Got a raise, or negotiating one? Enter your current salary and the increment, as a **percentage** or a **fixed amount**, to see your new monthly pay and how much more you'll earn in a year.",
        "The table shows how your salary grows if you get the same raise every year, so you can compare offers and check whether your pay is keeping up with inflation.",
      ],
      steps: ["Enter your **current monthly salary**.", "Choose whether the raise is a **percentage** or **amount**.", "Enter the **increment**.", "Pick how many **years** of growth to show."],
      faqs: [
        { q: "How is a percentage increment calculated?", a: "New salary = old salary × (1 + increment ÷ 100). A 10% raise on Rs 40,000 is Rs 4,000, making Rs 44,000." },
        { q: "What is a good yearly increment in Nepal?", a: "It depends on the sector, but a raise below inflation (recently around 4–6% a year) means your real pay is falling." },
      ],
    },
  }),
  t({
    slug: "percentage-change-calculator",
    title: "Percentage Change Calculator — Increase or Decrease Between Two Numbers",
    h1: "Percentage Change Calculator",
    h1Np: "प्रतिशत परिवर्तन गणक",
    shortTitle: "Percentage Change",
    description: "Find the percentage increase or decrease from an old value to a new one, the difference, and the percentage difference. Works for prices, marks, salaries and shares.",
    category: EDU,
    keywords: ["percentage change calculator", "percentage increase calculator", "percentage decrease calculator", "प्रतिशत वृद्धि", "percent difference calculator", "price increase percent"],
    componentKey: "f:pctChange",
    related: ["percentage-calculator", "discount-calculator", "ratio-calculator"],
    content: {
      intro: [
        "How much did the price of petrol, gold or your rent go up? Enter the **old** and **new** values to get the percentage change instantly.",
        "The formula is **(new − old) ÷ old × 100**. A positive answer is an increase and a negative answer is a decrease.",
      ],
      steps: ["Enter the **old value** (before).", "Enter the **new value** (after).", "Read the percentage increase or decrease."],
      examples: [
        { heading: "Examples", rows: [["Old → New", "Change"], ["800 → 1,000", "+25%"], ["1,000 → 800", "−20%"], ["50 → 75", "+50%"]] },
      ],
      faqs: [
        { q: "Why is 800 → 1,000 a 25% rise but 1,000 → 800 only a 20% fall?", a: "Because the percentage is always measured against the starting value, and the starting values are different." },
        { q: "What is percentage difference?", a: "It compares the gap with the average of the two numbers. Use it when neither number is the 'before' value." },
      ],
    },
  }),
  t({
    slug: "ideal-weight-calculator",
    title: "Ideal Weight Calculator — Healthy Weight for Your Height (Asian BMI)",
    h1: "Ideal Weight Calculator",
    h1Np: "आदर्श तौल गणक",
    shortTitle: "Ideal Weight",
    description: "Find your ideal body weight for your height and sex using the Devine, Robinson and Miller formulas, plus the healthy weight range using the Asian BMI cut-off.",
    category: EDU,
    keywords: ["ideal weight calculator", "ideal weight for height", "healthy weight calculator", "आदर्श तौल", "how much should i weigh", "ideal weight in kg"],
    componentKey: "f:idealWeight",
    related: ["bmi-calculator", "calorie-bmr-calculator", "water-intake-calculator"],
    content: {
      intro: [
        "Enter your height to see a **healthy weight range** and your **ideal weight** from three well-known medical formulas.",
        "The range uses a BMI of **18.5 to 22.9**, the lower cut-off WHO suggests for South Asian adults, because health risks like diabetes start at lower weights than in Western populations.",
      ],
      steps: ["Enter your **height in cm**.", "Choose your **sex**.", "Optionally enter your **current weight** to compare."],
      faqs: [
        { q: "Which formula is the most accurate?", a: "None is perfect. They're quick estimates used by doctors. The healthy range is a better guide than a single number." },
        { q: "Does this work for children?", a: "No. Children and teenagers need age-based growth charts. Ask a health worker." },
      ],
    },
  }),
  t({
    slug: "period-ovulation-calculator",
    title: "Period & Ovulation Calculator — Next Period and Fertile Days in Nepali Date",
    h1: "Period and Ovulation Calculator",
    h1Np: "महिनावारी र डिम्ब निष्कासन गणक",
    shortTitle: "Period & Ovulation",
    description: "Predict your next period, ovulation day and fertile window in Nepali (BS) and English dates, with a table of the next six cycles.",
    category: DATE,
    keywords: ["period calculator", "ovulation calculator", "next period date", "fertile days calculator", "महिनावारी क्याल्कुलेटर", "period tracker nepali date"],
    componentKey: "f:periodOvulation",
    related: ["pregnancy-due-date-calculator", "days-until-calculator", "bs-date-add-days"],
    content: {
      intro: [
        "Enter the first day of your last period in the **Nepali calendar** to see when your next period is due, your likely **ovulation day** and your **fertile window**.",
        "Ovulation usually happens about **14 days before** the next period. The fertile window covers the 5 days before ovulation and the day after, when pregnancy is most likely.",
      ],
      steps: ["Pick the **first day of your last period** (BS).", "Enter your usual **cycle length**.", "Enter how many days your **period lasts**.", "See the next six cycles in the table."],
      faqs: [
        { q: "How accurate is this?", a: "It works well for regular cycles. Stress, illness, travel and breastfeeding can shift ovulation, so treat the dates as estimates." },
        { q: "Can I use this to avoid pregnancy?", a: "It's not reliable birth control. Talk to a health worker about family planning methods." },
      ],
    },
  }),
  t({
    slug: "land-price-calculator-nepal",
    title: "Land Price Calculator Nepal — Ropani, Aana, Bigha, Kattha Rate",
    h1: "Land Price Calculator (Nepal)",
    h1Np: "जग्गाको मूल्य गणक",
    shortTitle: "Land Price Calculator",
    description: "Calculate the total price of land in Nepal from the rate per aana or per kattha. Enter ropani-aana-paisa-daam or bigha-kattha-dhur and get the price, area and rate per sq ft.",
    category: HOME,
    keywords: ["land price calculator nepal", "jagga price calculator", "price per aana calculator", "ropani aana price", "bigha kattha price", "जग्गाको मूल्य", "land rate per aana"],
    componentKey: "f:landPrice",
    related: ["land-area-converter", "area-calculator", "brick-calculator-nepal"],
    content: {
      intro: [
        "Land in Nepal is priced **per aana** in the hills and Kathmandu valley, and **per kattha** in the Terai. Enter the size of the plot and the rate to get the **total price** straight away.",
        "You'll also see the area in square feet and square metres, and the rate per sq ft and per ropani or bigha, which makes it easy to compare plots of different sizes.",
      ],
      steps: [
        "Choose **Hill** (ropani-aana-paisa-daam) or **Terai** (bigha-kattha-dhur).",
        "Enter the size from the land ownership certificate (लालपुर्जा).",
        "Enter the **price per aana** or **per kattha**.",
        "Read the total price and the rate per sq ft.",
      ],
      examples: [
        { heading: "Unit sizes", rows: [["Unit", "Square feet"], ["1 ropani", "5,476"], ["1 aana", "342.25"], ["1 paisa", "85.56"], ["1 bigha", "72,900"], ["1 kattha", "3,645"], ["1 dhur", "182.25"]] },
      ],
      faqs: [
        { q: "Does the price include registration fees?", a: "No. Registration fee (रजिष्ट्रेसन दस्तुर), capital gains tax and other charges are extra and differ by municipality." },
        { q: "How many aana are in one ropani?", a: "16 aana make one ropani. Each aana is 4 paisa and each paisa is 4 daam." },
      ],
    },
  }),
  t({
    slug: "fraction-calculator",
    title: "Fraction Calculator — Add, Subtract, Multiply & Divide Fractions",
    h1: "Fraction Calculator",
    h1Np: "भिन्न गणक",
    shortTitle: "Fraction Calculator",
    description: "Add, subtract, multiply or divide two fractions and get the answer in simplest form, as a mixed number, decimal and percentage.",
    category: EDU,
    keywords: ["fraction calculator", "add fractions", "simplify fractions", "भिन्न", "mixed number calculator", "fraction to decimal"],
    componentKey: "f:fraction",
    related: ["lcm-hcf-calculator", "percentage-calculator", "ratio-calculator"],
    content: {
      intro: [
        "Enter the top and bottom numbers of two fractions and pick an operation. You'll get the answer **reduced to its simplest form**, plus the mixed number, decimal and percentage.",
        "Handy for homework, recipes and dividing things up fairly.",
      ],
      steps: ["Enter the **top (numerator)** and **bottom (denominator)** of the first fraction.", "Do the same for the second fraction.", "Choose **add, subtract, multiply or divide**."],
      examples: [
        { heading: "Examples", rows: [["Sum", "Answer"], ["3/4 + 5/6", "19/12 = 1 7/12"], ["2/3 × 3/4", "1/2"], ["1/2 ÷ 1/4", "2"]] },
      ],
      faqs: [
        { q: "How do you add fractions with different denominators?", a: "Multiply each fraction to get a common denominator, add the top numbers, then simplify using the highest common factor." },
        { q: "How do I enter a mixed number like 1 1/2?", a: "Turn it into an improper fraction first: 1 1/2 = 3/2, so enter 3 on top and 2 on the bottom." },
      ],
    },
  }),
];
