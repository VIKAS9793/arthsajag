# ArthSajag (अर्थसजग)

**कर्ज़ को समझें. अपने अधिकार जानें.**  
*Understand your loan. Know your rights.*

<p align="center">
  <img src="assets/branding/Arthsajag_%20readme%20banner.png" alt="ArthSajag: Financial awareness for everyone" />
</p>

<p align="center">
  <strong>Understand · Plan · Manage · Protect</strong><br/>
  <strong>Live App:</strong> <a href="https://arthsajag.netlify.app/">https://arthsajag.netlify.app/</a><br/>
  Private Repository · Maintained by <a href="https://github.com/VIKAS9793">@VIKAS9793</a> · <a href="LICENSE">All Rights Reserved</a>
</p>

---

## 1. The Problem

Credit across India has become effortless to tap (via banks, NBFCs, instant mobile apps, and informal lenders), yet **real borrower comprehension has fallen behind access**:

- **Hidden cost illusions:** First-time and Tier-2/Tier-3 borrowers often only hear *"₹500 per week"* or *"15% flat"*, missing upfront processing cuts, 18% GST, insurance add-ons, and doubled effective interest rates.
- **Hidden financial distress:** Households strain silently long before a missed installment, draining emergency savings, cutting rations/medicines, or rolling over high-cost app loans just to keep accounts looking "current".
- **Scattered & intimidating information:** Bank Key Facts Statements (KFS), EMI due-date shifting, CIBIL `Settled` vs `Closed` consequences, RBI 8 AM to 7 PM recovery conduct boundaries, `1930` cybercrime reporting, and `30-day GRO -> RBI Ombudsman CMS (14448)` escalation rules are buried in English legalese across dozens of websites.
- **Over 109,946 complaints rejected unread:** Distressed borrowers frequently miss prerequisite bank GRO wait rules under RB-IOS 2026 or file against unregistered blackmail apps at the wrong portal.

---

## 2. The Solution

**ArthSajag (`अर्थसजग`)** turns fragmented lending rules into a **situation-first, privacy-by-design financial companion**:

- **Entry by real-life problem, not articles:** Four visual situations (**Before Borrowing**, **Managing Running Loans & Cards**, **When Paying Feels Hard**, **Recovery Calls & Complaints**) plus a 2-question guided helper.
- **Built for Tier-2/Tier-3 & low-literacy accessibility:** Four text-free Indian scenario illustrations, **1-tap spoken Read-Aloud (`Listen` / `सुनें` / `ऐका`)**, Material 3 Expressive visual icons, visual cash-in-hand vs total-returned bars, and everyday spoken *bolchal* wording in **English, हिन्दी, and मराठी** (*karz/udhaar, asal/muddal, byaj, kist/hapta, katauti, tagada, mohlat*).
- **Zero-PII ephemeral tools:** Zero login, zero Aadhaar/PAN/OTP requests, zero SMS scraping, and zero browser persistence (`Clear & Exit` wipes screen memory immediately).
- **27 Pre-rendered SEO & AI-Search Routes:** Every situation, FAQ, privacy policy, and legal disclaimer ships as crawlable HTML across `/`, `/hi/`, and `/mr/` with official RBI/Government portal citations.

---

## 3. Why ArthSajag Exists

Existing finance tools fall into two unhelpful extremes:
1. **Lead-generation marketplaces & paid settlement brokers** that collect phone numbers and nudge stressed borrowers toward more borrowing or risky *"stop paying for 3–6 months"* pitches.
2. **Dense regulatory portals** written in compliance jargon that fails a rural shopkeeper or gig worker facing recovery calls at 9:15 PM.

ArthSajag bridges that gap **independently**: we measure product success not by clicks or loan applications, but by how many borrowers pause a toxic offer, align clashing payment dates, choose official bank/GRO communication over rollover debt, and reach `1930` / `14448` / `14416` / `NALSA` instead of extreme crisis steps.

---

## 4. What ArthSajag Is (and Is NOT)

### What It Includes
- **Part 1: Before Borrowing (`BorrowSmartCalculator`):** Reverse In-Hand Cash & Weekly/Fortnightly/Monthly *Kist* IRR solver + quoted KFS APR mode (`18%` GST & flat-rate reality check), visual money-comparison bars, low-month home budget fit, and 4 KFS checks.
- **Part 2: Managing Loans & Cards (`CreditObligationPlanner`):** Starts clean with zero pre-loaded fake debt, detects close/month-wrap due-date clashes (`30th -> 2nd`), warns on 36% to 48% credit card Minimum-Due traps, and links directly to 1 Free Full Credit Report/year from all 4 credit bureaus (`CIBIL`, `Experian`, `Equifax`, `CRIF`).
- **Part 3: Payment Strain (`FinancialPressureCheck`):** Non-judgmental 4-signal early-pressure check avoiding new rollover apps + editable/copyable bank Branch Manager & GRO Hardship Letter template in `EN`/`HI`/`MR`.
- **Part 4: Recovery Boundaries & Complaints (`RecoveryRightsNavigator`):** Applicability Gate routing fake/blackmail apps to `1930` / `Chakshu` / `Sachet` and threats/court notices to `112` / `NALSA` / `Tele-MANAS 14416`, plus live IST 8 AM to 7 PM calling window check, non-guarantor privacy rules, local chronology builder, and RB-IOS 2026 maintainability checker.
- **Dedicated Trust Pages & Developer Reporting:** Standalone indexable [**Privacy Policy** (`web-src/src/components/PrivacyPolicy.jsx`)](web-src/src/components/PrivacyPolicy.jsx), [**Legal Disclaimer & No-Liability Terms** (`web-src/src/components/ScopeBoundariesSection.jsx`)](web-src/src/components/ScopeBoundariesSection.jsx), **DOs & DON'Ts**, **FAQ**, and a Zero-PII **Report Error / Feedback** dialog (`vikassahani17@gmail.com`) for reporting broken functions or misleading content directly by email.

### What ArthSajag Is NOT (Legal Boundaries)
- **Not a lender, loan app, broker, settlement agency, or law firm.** Zero commissions, zero leads.
- **Educational estimates only:** Tools compute approximations strictly from user-entered numbers; your bank's signed Key Facts Statement (KFS) and live `rbi.org.in` circulars govern real obligations.
- **Zero liability:** Protections regulate recovery conduct and do not extinguish valid contractual debt; ArthSajag and its owner accept no financial or legal liability for borrowing, repayment, or dispute outcomes.

---

## 5. How We Intend to Help

| Platform / Horizon | Goal | Key Capabilities |
|---|---|---|
| **Web Platform (`web-src/`): Shipped v0.2 + Tier-3/SEO** | Immediate nationwide browser access via Search, AI Assistants & WhatsApp links | 27 pre-rendered static + React 19 hydrated routes (`EN` / `हिन्दी` / `मराठी`), 1-tap TTS read-aloud, text-free illustrations, M3E icons, `llms.txt` + `sitemap.xml`, `1200x630` OG card, Netlify & Edge Worker deployment |
| **Android Companion (`android-src/`): Next Phase** | Offline-first native mobile resilience in low-connectivity districts | Kotlin + Jetpack Compose with Material 3 Expressive UI, offline vernacular content packs, on-device TTS, zero contact/SMS permissions |
| **Measurement Governance (`docs/product/` & GA4 Zero-PII)** | Track footfall, scenario demand, and crisis diversion without spying | Strict cookieless GA4 mode (`analytics_storage: 'denied'`, zero ad signals, allowlisted route/step/completion enums via `VITE_GA4_MEASUREMENT_ID`) + ephemeral session outcome signals (`FR-01` to `FR-09`, `SD-01` to `SD-06`), never tracking personal info or financial figures |

---

## 6. Repository Architecture

```text
arthsajag/
├── LICENSE                        # Private proprietary license (All Rights Reserved)
├── README.md                      # Problem, Solution, Why, What, How & Ownership
├── netlify.toml                   # Netlify build, headers & canonical redirects
├── .gitignore                     # Clean push rules keeping caches & internal agent files local
├── .github/workflows/
│   └── guardrails-ci.yml          # CI checks for banned files, em dashes, PII sinks, build & tests
├── web-src/                       # React 19 + Vite 6 SSR/Prerender web application
│   ├── .env.example               # Optional VITE_GA4_MEASUREMENT_ID telemetry template
│   ├── src/
│   │   ├── components/            # 4 journeys, ExpressiveIcons, ListenButton, ReportFeedbackModal, Privacy, Disclaimer
│   │   ├── data/                  # routes.js (27 canonical URLs), rulesPack.js, translations.js
│   │   └── utils/                 # aprCalculator.js, grievanceRouter.js, speechReader.js, devanagariPhonetic.js, impactPulse.js, analytics.js, reportFeedback.js
│   ├── content/{en,hi,mr}/        # Vernacular bolchal localization packs + SEO route copy
│   ├── public/                    # robots.txt, manifest, clean logo, 1200x630 OG card & tier3-01..04.png visuals
│   ├── scripts/                   # prerender.mjs (27 HTML + sitemap + llms.txt) & prepare-sites-build.mjs
│   ├── worker/                    # Self-contained Cloudflare / Sites edge worker
│   └── tests/                     # domain-logic, analytics, guardrails, sites-worker & seo-prerender suites
├── android-src/                   # Kotlin + Compose offline mobile companion scaffold
├── assets/                        # Brand source banners and illustrations
└── docs/                          # Research, PRDs, competitor gaps, psychology & governance specs
```

---

## 7. Ownership, Private License & Contact

- **Owner & Maintainer:** **Vikas Sahani** ([@VIKAS9793](https://github.com/VIKAS9793))
- **Live Website:** [https://arthsajag.netlify.app/](https://arthsajag.netlify.app/)
- **Contact Email:** [VIKASSAHANI17@GMAIL.COM](mailto:VIKASSAHANI17@GMAIL.COM)
- **Repository:** [https://github.com/VIKAS9793/arthsajag](https://github.com/VIKAS9793/arthsajag)
- **License:** Private Proprietary (All Rights Reserved). See [`LICENSE`](LICENSE). Unauthorized copying, redistribution, modification, or public deployment is prohibited without prior written consent.
  *(Do not send personal Aadhaar, PAN, OTP, or bank documents to repository issues or email.)*
