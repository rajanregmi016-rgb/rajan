import type { Tool } from "@/lib/tools";

const D = "2026-12-05";
const DATE = "nepali-date-calendar";
const LANG = "nepali-language-unicode";

type Lite = Omit<Tool, "renderAs" | "lastUpdated">;
const t = (x: Lite): Tool => ({ renderAs: "tool", lastUpdated: D, ...x } as Tool);

/** Nepali date and language tools added 2026-12-05. */
export const BATCH_MORE_DATE_TOOLS: Tool[] = [
  t({
    slug: "bs-year-to-ad-year-converter",
    title: "BS Year to AD Year Converter — 2083 BS in AD",
    h1: "BS Year to AD Year Converter",
    h1Np: "वि.सं. साल बाट इस्वी साल",
    shortTitle: "BS Year ⇄ AD Year",
    description: "Convert a Nepali BS year to the English AD year and back, with the exact Nepali New Year date and fiscal year. 2083 BS = 2026/27 AD. Free and instant.",
    category: DATE,
    keywords: ["bs year to ad year", "2083 bs in ad", "ad to bs year", "वि.सं. इस्वी साल", "nepali year to english year", "bikram sambat year converter"],
    componentKey: "f:x-bsYear",
    related: ["bs-to-ad-converter", "ad-to-bs-converter", "nepali-month-start-dates"],
    content: {
      intro: [
        "A Bikram Sambat (BS) year doesn't line up with an English (AD) year. It starts on **1 Baisakh**, around **mid-April**, so each BS year covers parts of two AD years. For example **2083 BS = 2026/27 AD**.",
        "Enter a year to see the matching years, the exact start and end dates and the fiscal year. Useful for forms, certificates and birth years.",
      ],
      steps: [
        "Choose **BS → AD** or **AD → BS**.",
        "Enter the **year**.",
        "Read the matching years and New Year date.",
      ],
      faqs: [
        { q: "How do I convert BS year to AD quickly?", a: "Subtract 57 for dates from mid-April to December, or 56 for January to mid-April." },
        { q: "What AD year is 2083 BS?", a: "2083 BS runs from mid-April 2026 to mid-April 2027." },
        { q: "Need an exact date?", a: "Use the BS to AD date converter for a specific day." },
      ],
    },
  }),
  t({
    slug: "nepal-sambat-converter",
    title: "Nepal Sambat Converter — BS & AD to NS Year",
    h1: "Nepal Sambat (नेपाल संवत्) Converter",
    h1Np: "नेपाल संवत् रूपान्तरण",
    shortTitle: "Nepal Sambat Year",
    description: "Find the Nepal Sambat (NS) year for any Nepali BS date, with the English date. Nepal Sambat starts each year on Mha Puja during Tihar. Free NS converter.",
    category: DATE,
    keywords: ["nepal sambat converter", "nepal sambat year", "नेपाल संवत्", "ns year today", "nepal sambat 1147", "newari calendar year"],
    componentKey: "f:x-nepalSambat",
    related: ["bs-year-to-ad-year-converter", "bs-to-ad-converter", "nepali-calendar"],
    content: {
      intro: [
        "**Nepal Sambat (नेपाल संवत्)** is Nepal's own historic calendar, started in 879 AD and recognised as a national calendar. Its new year falls on **Mha Puja**, the fourth day of Tihar.",
        "Pick a BS date to see its Nepal Sambat year alongside the BS and AD dates.",
      ],
      steps: [
        "Pick a **date in BS**.",
        "Read the Nepal Sambat year in Nepali and English digits.",
      ],
      faqs: [
        { q: "How do I convert AD to Nepal Sambat?", a: "After the Nepal Sambat new year (Mha Puja), NS = AD − 879. Before it, NS = AD − 880." },
        { q: "When is the Nepal Sambat new year?", a: "On Kartik Shukla Pratipada, the day of Mha Puja during Tihar, usually in October or November." },
        { q: "Is Nepal Sambat official?", a: "Yes. The government recognises Nepal Sambat as a national calendar, and it's widely used by the Newar community." },
      ],
    },
  }),
  t({
    slug: "nepali-month-start-dates",
    title: "Nepali Month Start Dates 2083 — Days in Each Month",
    h1: "Nepali Months: Start Dates and Days",
    h1Np: "नेपाली महिना सुरु हुने मिति",
    shortTitle: "Month Start Dates (BS)",
    description: "See when each Nepali month starts and ends in English dates, and how many days it has, for any BS year from 2001 to 2099. Baisakh to Chaitra in one table.",
    category: DATE,
    keywords: ["nepali month start dates", "nepali months in english", "baisakh start date", "महिना सुरु", "days in nepali months 2083", "nepali month list"],
    componentKey: "f:x-monthStarts",
    related: ["days-in-nepali-month", "nepali-calendar", "bs-year-to-ad-year-converter"],
    content: {
      intro: [
        "Nepali months have **29 to 32 days**, and the lengths change every year. So 1 Shrawan or 1 Magh falls on a different English date each year.",
        "Enter a BS year to see the start and end date of every month, the weekday it starts on and the number of days.",
      ],
      steps: [
        "Enter the **BS year**.",
        "Read the table from Baisakh to Chaitra.",
      ],
      faqs: [
        { q: "Why do Nepali months have different lengths?", a: "Bikram Sambat months follow the sun's movement through the zodiac signs, which takes different times." },
        { q: "How many days are in a Nepali year?", a: "Usually 365, sometimes 366." },
        { q: "When does the fiscal year start?", a: "On 1 Shrawan, usually in mid-July." },
      ],
    },
  }),
  t({
    slug: "working-days-calculator-nepal",
    title: "Working Days Calculator Nepal — Exclude Saturdays",
    h1: "Working Days Calculator",
    h1Np: "कार्य दिन गणक",
    shortTitle: "Working Days (Nepal)",
    description: "Count working days between two Nepali dates, leaving out Saturdays (or Saturdays and Sundays) and public holidays. For leave, contracts and project deadlines.",
    category: DATE,
    keywords: ["working days calculator nepal", "business days calculator", "कार्य दिन", "days excluding saturday", "office days between dates", "leave days calculator"],
    componentKey: "f:x-workingDays",
    related: ["date-difference-calculator", "bs-date-add-days", "work-hours-calculator"],
    content: {
      intro: [
        "Offices, banks and schools in Nepal close on **Saturday**, and some also on **Sunday**. Counting real working days between two dates by hand is slow.",
        "Pick the start and end dates in BS, choose the weekly holiday and add any public holidays to get the number of working days.",
      ],
      steps: [
        "Pick the **from** and **to** dates in BS.",
        "Choose the **weekly holiday**.",
        "Enter the number of **public holidays** that fall on working days.",
      ],
      faqs: [
        { q: "Are both dates counted?", a: "Yes, the start and end dates are both included." },
        { q: "Does it know public holidays?", a: "No. Festival dates change every year, so add them yourself from the calendar." },
        { q: "Can I use it for leave?", a: "Yes. It tells you how many working days of leave a period covers." },
      ],
    },
  }),
  t({
    slug: "week-number-calculator",
    title: "Week Number Calculator — ISO Week of Any Date",
    h1: "Week Number Calculator",
    h1Np: "हप्ता नम्बर गणक",
    shortTitle: "Week Number",
    description: "Find the ISO week number and day of the year for any date, plus which week of the Nepali (BS) year it falls in. Handy for planning, payroll and reports.",
    category: DATE,
    keywords: ["week number calculator", "what week is it", "iso week number", "day of the year", "हप्ता नम्बर", "week of year"],
    componentKey: "f:x-weekNum",
    related: ["aaja-ko-miti", "days-until-calculator", "date-difference-calculator"],
    content: {
      intro: [
        "Many offices and businesses plan by **week number**. The ISO standard starts weeks on Monday and counts week 1 as the week with the year's first Thursday.",
        "Pick a date to see its ISO week, the day of the year and the week of the Nepali year.",
      ],
      steps: [
        "Pick a **date**.",
        "Read the week number and day of the year.",
      ],
      faqs: [
        { q: "How many weeks are in a year?", a: "52, sometimes 53 in the ISO system." },
        { q: "Why is 1 January sometimes in week 52 or 53?", a: "ISO weeks belong to the year that holds their Thursday." },
        { q: "How is the Nepali week counted?", a: "From 1 Baisakh, in blocks of 7 days." },
      ],
    },
  }),
  t({
    slug: "unix-timestamp-converter",
    title: "Unix Timestamp Converter — Epoch to Nepal Time",
    h1: "Unix Timestamp Converter",
    h1Np: "युनिक्स टाइमस्ट्याम्प रूपान्तरण",
    shortTitle: "Unix Timestamp",
    description: "Convert a Unix (epoch) timestamp to a date and time in Nepal time (UTC+5:45), UTC and BS date, or turn any date into a timestamp. For developers and IT students.",
    category: DATE,
    keywords: ["unix timestamp converter", "epoch converter", "timestamp to date", "epoch to nepal time", "date to timestamp", "unix time"],
    componentKey: "f:x-unix",
    related: ["nepal-time", "ad-to-bs-converter", "number-base-converter"],
    content: {
      intro: [
        "A **Unix timestamp** counts the seconds since 1 January 1970 (UTC). Databases, apps and APIs use it to store time.",
        "Paste a timestamp to see it in **Nepal Time (UTC+5:45)**, UTC and the BS date, or type a date-time to get its timestamp.",
      ],
      steps: [
        "Paste a **timestamp** (seconds or milliseconds) or type a **date-time**.",
        "Read the converted values and copy what you need.",
      ],
      faqs: [
        { q: "Seconds or milliseconds?", a: "Both work. Numbers longer than 11 digits are read as milliseconds." },
        { q: "Why is Nepal UTC+5:45?", a: "Nepal's standard time is set to the meridian of Gauri Shankar, 5 hours 45 minutes ahead of UTC." },
        { q: "Which time zone is used for typed dates?", a: "Nepal time, unless you include a time zone." },
      ],
    },
  }),
  t({
    slug: "eligibility-age-calculator-nepal",
    title: "Citizenship & License Age Calculator Nepal",
    h1: "Eligibility Age Calculator (Nepal)",
    h1Np: "नागरिकता, लाइसेन्स र मतदान उमेर गणक",
    shortTitle: "Citizenship & Licence Age",
    description: "Enter your BS date of birth to see when you can get citizenship, a driving licence, vote, sit Lok Sewa exams or legally marry in Nepal, with exact dates.",
    category: DATE,
    keywords: ["citizenship age nepal", "driving license age nepal", "voting age nepal", "नागरिकता उमेर", "marriage age nepal", "when can i get citizenship"],
    componentKey: "f:x-eligibility",
    related: ["age-calculator", "lok-sewa-age-calculator", "bs-birthday-finder"],
    content: {
      intro: [
        "Many important steps in Nepal depend on your age: **citizenship at 16**, a **motorcycle licence at 16**, **voting and car licence at 18**, and **legal marriage at 20**.",
        "Enter your date of birth in BS to see the exact date you qualify for each, and which ones you already can.",
      ],
      steps: [
        "Pick your **date of birth in BS**.",
        "Read the table of dates and statuses.",
      ],
      faqs: [
        { q: "At what age can I get citizenship in Nepal?", a: "At 16 years, at the District Administration Office with the required documents." },
        { q: "What is the legal marriage age?", a: "20 years for both men and women under the Muluki Civil Code." },
        { q: "When can I vote?", a: "At 18. You must be on the voter roll, so register with the Election Commission." },
      ],
    },
  }),
  t({
    slug: "bs-birthday-finder",
    title: "Nepali Birthday Finder — BS Birthday in English Date",
    h1: "Nepali Birthday Finder",
    h1Np: "नेपाली जन्मदिन कहिले पर्छ?",
    shortTitle: "Nepali Birthday Finder",
    description: "Find the English date of your Nepali (BS) birthday this year and the next few years, with the weekday, your age and a countdown. Never miss a Nepali birthday.",
    category: DATE,
    keywords: ["nepali birthday finder", "bs birthday in english date", "नेपाली जन्मदिन", "my nepali birthday this year", "janmadin date", "birthday in nepali calendar"],
    componentKey: "f:x-bsBirthday",
    related: ["age-calculator", "bs-to-ad-converter", "days-until-calculator"],
    content: {
      intro: [
        "If you celebrate your birthday by the **Nepali calendar**, its English date changes every year. One year it's 28 October, the next 29 October.",
        "Enter your BS birthday to see when it falls this year and in coming years, the weekday and how many days are left.",
      ],
      steps: [
        "Pick your **birthday in BS** (any birth year).",
        "Read the next birthday and the table of upcoming years.",
      ],
      faqs: [
        { q: "Why does my Nepali birthday move?", a: "Nepali months change length each year, so the same BS date lands on a different AD date." },
        { q: "What if I was born on the 32nd?", a: "In years when that month is shorter, your birthday falls on the month's last day." },
        { q: "Can I use it for anniversaries?", a: "Yes, any yearly Nepali date works." },
      ],
    },
  }),
  t({
    slug: "baby-vaccination-schedule-nepal",
    title: "Baby Vaccination Schedule Nepal — खोप तालिका Dates",
    h1: "Baby Vaccination Schedule (Nepal)",
    h1Np: "बालबालिकाको खोप तालिका",
    shortTitle: "Baby Vaccine Dates",
    description: "Enter your baby's birth date in BS to get every vaccine date in Nepal's national schedule (BCG to typhoid) in BS and AD, plus the next visit due.",
    category: DATE,
    keywords: ["vaccination schedule nepal", "खोप तालिका", "baby vaccine chart nepal", "national immunization schedule nepal", "khop", "baby vaccine dates calculator"],
    componentKey: "f:x-vaccine",
    related: ["pregnancy-due-date-calculator", "age-calculator", "pregnancy-weight-gain-calculator"],
    content: {
      intro: [
        "Nepal's **National Immunization Programme** gives babies free vaccines at set ages: **BCG at birth**, then doses at **6, 10 and 14 weeks**, **9 months**, **12 months** and **15 months**.",
        "Enter your baby's date of birth in BS to get every visit date in BS and AD, with the vaccines due and the next appointment.",
      ],
      steps: [
        "Pick your **baby's date of birth** in BS.",
        "See the **next visit** and the full schedule.",
        "Take the baby's vaccination card to every visit.",
      ],
      faqs: [
        { q: "Are vaccines free in Nepal?", a: "Yes. All vaccines in the national schedule are free at government health posts and hospitals." },
        { q: "What if we missed a dose?", a: "Go as soon as you can. There is no need to start again." },
        { q: "Which vaccines are given at 9 months?", a: "MR (measles-rubella) first dose, PCV third dose and the second fIPV dose." },
      ],
    },
  }),
  t({
    slug: "blood-donation-date-calculator",
    title: "Blood Donation Date Calculator — Next Donation Day",
    h1: "Next Blood Donation Date Calculator",
    h1Np: "अर्को रक्तदान मिति गणक",
    shortTitle: "Next Blood Donation",
    description: "Find the next date you can donate blood in Nepal from your last donation date in BS. Shows the date in BS and AD and how many days you still need to wait.",
    category: DATE,
    keywords: ["blood donation date calculator", "next blood donation date", "रक्तदान", "how often can i donate blood", "blood donation interval", "red cross nepal blood"],
    componentKey: "f:x-bloodDonation",
    related: ["bs-date-add-days", "days-until-calculator", "blood-pressure-calculator"],
    content: {
      intro: [
        "Healthy adults can usually donate whole blood **every 3 months** (some blood banks ask women to wait 4). Your body needs this time to rebuild iron and red blood cells.",
        "Enter your last donation date in BS to see when you can give again.",
      ],
      steps: [
        "Pick your **last donation date** in BS.",
        "Choose the **interval**.",
        "Read your next eligible date.",
      ],
      faqs: [
        { q: "Who can donate blood in Nepal?", a: "Generally people aged 18–60 who weigh enough, have good haemoglobin and are feeling well. The blood bank checks you first." },
        { q: "How much blood is taken?", a: "About 350–450 ml, which your body replaces within weeks." },
        { q: "Where can I donate?", a: "At Nepal Red Cross Society blood transfusion centres, hospital blood banks and donation camps." },
      ],
    },
  }),
  t({
    slug: "nepali-date-in-words",
    title: "Nepali Date in Words — मिति अक्षरमा लेख्नुहोस्",
    h1: "Nepali Date in Words",
    h1Np: "नेपाली मिति अक्षरमा",
    shortTitle: "Nepali Date in Words",
    description: "Write any Nepali BS date in proper Nepali for letters and documents: 'वि.सं. २०८३ साल मंसिर १९ गते', in words and in digits. Copy it in one tap.",
    category: LANG,
    keywords: ["nepali date in words", "मिति अक्षरमा", "nepali date format", "gate saal lekhne", "date in nepali unicode", "nepali date for letter"],
    componentKey: "f:x-dateWords",
    related: ["number-to-nepali-words", "aaja-ko-miti", "english-to-nepali-number-converter"],
    content: {
      intro: [
        "Official letters, applications and documents in Nepal write the date as **'वि.सं. २०८३ साल मंसिर १९ गते'**, and sometimes fully in words.",
        "Pick a date to get it in standard format, in words and in digits (२०८३/०८/१९), ready to copy into Word or a form.",
      ],
      steps: [
        "Pick a **date in BS**.",
        "Copy the format you need.",
      ],
      faqs: [
        { q: "How do I write today's date in Nepali?", a: "Leave the default date (today) and copy the first line." },
        { q: "Does it include the weekday?", a: "Yes, for example शनिबार." },
        { q: "Will it work in Word?", a: "Yes. It's Unicode text, so it pastes into Word, Google Docs, Facebook and email." },
      ],
    },
  }),
  t({
    slug: "case-converter",
    title: "Case Converter — UPPER, lower, Title & Sentence Case",
    h1: "Text Case Converter",
    h1Np: "अक्षर केस परिवर्तन",
    shortTitle: "Case Converter",
    description: "Change text to UPPER CASE, lower case, Title Case, Sentence case or a URL slug in one click. Fix caps-lock mistakes and format headings fast. Free online.",
    category: LANG,
    keywords: ["case converter", "uppercase to lowercase", "title case converter", "sentence case", "text to slug", "capital letter converter"],
    componentKey: "f:x-case",
    related: ["nepali-word-counter", "text-cleaner", "preeti-to-unicode"],
    content: {
      intro: [
        "Typed something with caps lock on? Need a heading in Title Case or a clean URL slug? Paste the text and pick the case you want.",
        "Works for English text. Nepali Devanagari has no capital letters, so it stays the same.",
      ],
      steps: [
        "Paste your **text**.",
        "Choose the **case**.",
        "Copy the result.",
      ],
      faqs: [
        { q: "What is title case?", a: "Each important word starts with a capital letter, while small words like 'and' and 'of' stay lowercase." },
        { q: "What is a slug?", a: "A lowercase, hyphenated version of text used in web addresses, like 'nepali-date-converter'." },
        { q: "Is my text saved?", a: "No. Everything happens in your browser." },
      ],
    },
  }),
  t({
    slug: "nepali-barakhari",
    title: "Nepali Barakhari — बाह्रखरी of Any Letter",
    h1: "Nepali Barakhari (बाह्रखरी)",
    h1Np: "बाह्रखरी",
    shortTitle: "Barakhari (बाह्रखरी)",
    description: "See the full barakhari (बाह्रखरी) of any Nepali consonant, from क का कि की to क्ष and ज्ञ, with vowel signs and romanised sounds. For kids learning Nepali.",
    category: LANG,
    keywords: ["nepali barakhari", "बाह्रखरी", "barahakhari", "ka kha ga barakhari", "nepali alphabet for kids", "nepali matra"],
    componentKey: "f:x-barakhari",
    related: ["nepali-numbers-1-to-100", "nepali-typing-online", "multiplication-table"],
    content: {
      intro: [
        "**बाह्रखरी (barakhari)** shows a consonant joined with each of the twelve vowel signs: **क का कि की कु कू के कै को कौ कं कः**. It's one of the first things children learn in Nepali.",
        "Pick any consonant to see its barakhari with the vowel signs and how each one sounds.",
      ],
      steps: [
        "Choose a **consonant (व्यञ्जन)**.",
        "Read or copy the twelve forms.",
      ],
      faqs: [
        { q: "Why is it called बाह्रखरी?", a: "Because it has twelve (बाह्र) forms for each consonant." },
        { q: "Are क्ष, त्र and ज्ञ included?", a: "Yes, they're at the end of the list." },
        { q: "Can I type these on my phone?", a: "Yes, use our Nepali typing tool or a Nepali keyboard." },
      ],
    },
  }),
  t({
    slug: "nepali-numbers-1-to-100",
    title: "Nepali Numbers 1 to 100 — गन्ती in Words & Digits",
    h1: "Nepali Numbers 1 to 100",
    h1Np: "नेपाली गन्ती १ देखि १००",
    shortTitle: "Nepali Numbers (गन्ती)",
    description: "Nepali counting from 1 to 100 (or any range) in English digits, Nepali digits and Nepali words: एक, दुई, तीन… Copy or print the गन्ती for kids and learners.",
    category: LANG,
    keywords: ["nepali numbers 1 to 100", "nepali counting", "गन्ती", "nepali number words", "nepali ganti", "1 to 100 in nepali"],
    componentKey: "f:x-numbers100",
    related: ["number-to-nepali-words", "english-to-nepali-number-converter", "nepali-barakhari"],
    content: {
      intro: [
        "Nepali numbers from 1 to 100 each have their own word, and many are irregular (उनन्तीस, अठ्ठाइस, उनान्सय). This table shows every number in **English digits, Nepali digits and words**.",
        "Change the range to see any numbers up to 500 at a time.",
      ],
      steps: [
        "Keep **1 to 100** or enter another range.",
        "Read or copy the table.",
      ],
      faqs: [
        { q: "How do you write 99 in Nepali?", a: "उनान्सय (९९)." },
        { q: "What about bigger numbers?", a: "Use the number to Nepali words tool for any amount in lakh and crore." },
        { q: "Can I print it?", a: "Yes. Copy the result into a document and print." },
      ],
    },
  }),
  t({
    slug: "text-cleaner",
    title: "Text Cleaner — Remove Extra Spaces & Blank Lines",
    h1: "Text Cleaner",
    h1Np: "टेक्स्ट सफा गर्ने",
    shortTitle: "Remove Extra Spaces",
    description: "Clean messy text: remove extra spaces, blank lines and duplicate lines, or join broken lines into one paragraph. Works for Nepali and English text copied from PDFs.",
    category: LANG,
    keywords: ["remove extra spaces", "text cleaner", "remove blank lines", "remove duplicate lines", "join lines", "clean text from pdf"],
    componentKey: "f:x-textClean",
    related: ["case-converter", "nepali-word-counter", "preeti-to-unicode"],
    content: {
      intro: [
        "Text copied from PDFs, websites or WhatsApp often has **extra spaces**, **empty lines** or **broken lines**. Fixing it by hand takes ages.",
        "Paste your text and choose what to clean. It works with Nepali Unicode and English.",
      ],
      steps: [
        "Paste your **text**.",
        "Choose what to **clean up**.",
        "Copy the clean result.",
      ],
      faqs: [
        { q: "Does it change my words?", a: "No. It only removes spaces, blank lines or duplicate lines." },
        { q: "Can it fix Preeti text?", a: "Convert it with the Preeti to Unicode tool first, then clean it here." },
        { q: "Is my text uploaded?", a: "No. Everything stays in your browser." },
      ],
    },
  }),
];
