# ArthSajag (Borrower Awareness Companion): Tech Stack, Architecture & Mockup Audit

**Status:** Pre-Prototype Working Technical & UX Baseline (aligned with v0.1 Product Pack)  
**Target Context:** India: Everyday borrowers across Tier 1/2/3, semi-urban, and rural areas on low-to-mid-tier Android devices with patchy or no connectivity.

---

## 1. Strategic & Sequencing Decision

Before writing production mobile code, keep engineering tightly aligned with the v0.1 Product Roadmap and Usability Test Kit:

* **Do NOT start a production Android build yet:** Your roadmap explicitly defers detailed build work until **Decision Gates G1–G4** pass via formative testing with 5–8 participants (covering concept clarity, scope safety, plain-language usability, and trust).
* **Product-to-Tech Shift:** Because ArthSajag (P0) is a **privacy-first, account-free, read-heavy decision-tree and guidance companion**, not a transactional cloud app or AI chatbot, you do **not** need bidirectional cloud sync, auth servers, user databases, or LLM inference APIs.
* **Infrastructure Cost:** Near **$0/month** (static CDN for signed rule packs only), which also eliminates server-side PII breach liability (**Risk R-05**).
* **Real Engineering Moat:** Not the UI framework: it is **offline-first deterministic routing + versioned regulatory content governance** (preventing silent rule staleness, especially ahead of the **1 January 2027 RBI Responsible Business Conduct amendments**).

---

## 2. Recommended 2026 Tech Stack (ArthSajag)

### Core Stack Blueprint

| Layer | Recommended Choice (2026) | Why It Fits Tier-3 Offline Devices & v0.1 Guardrails |
| :--- | :--- | :--- |
| **Phase 0 Prototype (Now)** | **Figma clickable prototype** or **single-file offline HTML/JS PWA** | Lets you run Usability Test Scenarios A, B, and C on a budget Android phone immediately without premature engineering. |
| **Phase 1 App Base (Post-G4)** | **Native Android: Kotlin + Jetpack Compose** *(AAB with language splits + R8 + Baseline Profiles)* | Smallest download size (~4–7 MB), lowest RAM overhead on 3–4 GB devices, fastest cold start, and Play Store language splits keep regional builds tiny. |
| **Rule & Decision Engine (P0)** | **Pre-populated Room (SQLite WAL mode) + Deterministic State Machine** *(bundled inside APK)* | Powers the Situation Navigator (`Learn → Understand → Check → Prepare → Next step`), eligibility checks, and calculators 100% offline with zero AI hallucination risk. |
| **Regulatory Updates (R-01)** | **Signed Versioned Content Packs (JSON/SQLite) via Static CDN + `WorkManager`** | Decouples legal/RBI content updates from Play Store releases. Ships tiny (~50 KB) signed delta packs that swap atomically when connectivity briefly appears. |
| **Personal Workspace (P1)** | **Separate Local Room DB + SQLCipher (AES-256)** *(strictly on-device, zero cloud upload)* | Keeps P1 Evidence & Documentation Workspace (chronology, notes) private and encrypted on the phone, with instant wipe/lock support for shared devices. |
| **Offline Report Export** | **Native Android `android.graphics.pdf.PdfDocument`** | Powers Screen 7 PDF export completely offline with **0 KB** added to APK size (no bloated third-party PDF SDKs). |
| **Permissions & Privacy (D-08)** | **Zero runtime permissions in `AndroidManifest.xml`** *(only `INTERNET` for rule pack sync)* | Enforces D-08/FR14 at the OS level: no contacts, call logs, SMS, location, photos, OTP, PAN, or Aadhaar. Clean Google Play "Data Safety" declaration. |
| **Voice / Read-Aloud (Later)** | **Native Android `TextToSpeech` (TTS)** | Enables read-aloud accessibility testing after regional translations pass back-translation SME review (R-09), without bundling heavy audio/ML models. |
| **Distribution** | **Android App Bundle (AAB)** + **lean sideload split APK** (`arm64-v8a` / `armeabi-v7a`) | AAB slashes Play Store downloads by 40–60%; optional split APK supports offline/WhatsApp/community sharing if needed. |

### Framework Trade-Off Summary (Why Native Android Wins Here)

| Stack | Download Size (AAB) | Low-End RAM & Startup | Offline/OS Resilience | Verdict for ArthSajag |
| :--- | :--- | :--- | :--- | :--- |
| **Native Android (Kotlin + Compose)** | **4–7 MB** (Best) | **Best** | **Best** (`WorkManager`, `PdfDocument`, `TTS`) | **Winner** for Tier-3/rural Android-first deployment. |
| **Kotlin Multiplatform (KMP)** | **6–9 MB** | **Near-Native** | **Best** on Android | **Best future upgrade path:** keep domain/SQLite logic decoupled so it can be shared later if iOS is needed. |
| **Flutter (Impeller + Drift)** | **9–12 MB** | **Good** (higher fixed RAM floor) | **Good** | Only choose if Day-1 iOS/Desktop parity is mandatory. |
| **React Native (New Arch)** | **12–18+ MB** | **Weakest on budget Android** | **Fair** | Avoid for low-RAM, size-sensitive rural apps. |
| **PWA (Web)** | **~0 MB install** | **Poor offline durability** | **Weak** (OS evicts cache under low storage) | Great as a **future zero-install front door** (e.g., from WhatsApp/search) sharing the same JSON rule pack; bad as the primary offline engine. |

---

## 3. Non-Negotiable Architecture & Content Governance Rules

Bake these constraints into the base architecture from Day 1:

1. **Zero-Network First Launch:** App must open and render a complete, useful situation flow in `< 800ms` in Airplane Mode. Never gate startup on network checks or sign-in.
2. **Hard CI Size & Memory Gates:** Enforce automated build limits (e.g., `< 8 MB` release download size) so SDK bloat never creeps in silently.
3. **Survive Process Death:** Low-RAM phones aggressively kill background apps when users switch to WhatsApp or Calls. Persist checklist progress and screen state locally immediately.
4. **Structured Rule Metadata (Anti-Staleness: Risk R-01):** Store governance fields as first-class SQLite/JSON columns, never buried inside prose strings:
   * `issuing_authority`
   * `entity_scope` (Bank vs. RBI-regulated NBFC)
   * `product_scope` (Unsecured Personal Loan vs. Credit Card)
   * `effective_from` & `effective_to`
   * `last_verified_date` & `reviewer_id`
   * `official_url` & `exceptions`
5. **Date-Aware Staleness Banner:** If the device clock passes a rule's `effective_to` date (e.g., user hasn't connected since before 1 Jan 2027), automatically display a non-alarmist banner: *"This guidance was last verified on [Date] and may have changed. Connect briefly to refresh before acting."*
6. **Fail-Safe Abstention Routing:** Hard-code clean exits for out-of-scope branches (secured loans, microfinance, informal credit, illegal loan apps, court/tribunal notices, criminal harassment) that stop generic guidance and signpost official routes (**RBI CMS/RB-IOS, NCH 1915, NALSA/DLSA, Cybercrime helpline**).
7. **Portable Rule Pack Design:** Keep all rules, routing logic, and localized strings in a clean, platform-agnostic JSON/SQLite schema so both your Phase 0 web prototype, Phase 1 Native Android app, and any future web/WhatsApp entry point consume the exact same reviewed source of truth.

---

## 4. ArthSajag Mockup Audit & Actionable Screen Fixes

### What Works Well (Keep As-Is)
* **Screen 4 Core Insight:** *"Aapki EMI samay par chal rahi hai, fir bhi aap par aarthik dabav ho sakta hai"* directly validates the hidden-distress-while-current finding and maps cleanly to Usability Test Scenario A.
* **Account-Free Entry (Screens 1–7):** No sign-up wall, OTP, or identity prompt, strongly reinforcing privacy-by-default.
* **Clear Positioning Anchor:** Footer line *"Awareness, not a loan"* immediately separates the product from lenders and lead-gen apps.

### Actionable Fixes Before Usability Testing (6 Guardrail & UX Faults)

- [ ] **Fix 1: Remove Legal-Verdict Phrasing (Critical Guardrail Conflict: R-04, D-09, Excluded from MVP)**
  * **Where:** Bottom-right card (*Know Your Rights*) → *"Kya legal hai, kya nahi"*.
  * **Problem:** Implies legal adjudication / declaring specific conduct unlawful, which violates hard guardrails.
  * **Action:** Rewrite to **"RBI ke niyam aur aapke adhikaar"** *(RBI rules & borrower boundaries)* and explicitly show applicability caveats (e.g., applies to banks/RBI-regulated NBFCs).

- [ ] **Fix 2: Break the Forced Linear Funnel on Screen 2 (Breaks Usability Scenario C)**
  * **Where:** Linear arrow from **Screen 2 (Choose Your Situation)** → **Screen 3 (Financial Pressure Check)**.
  * **Problem:** A distressed user tapping *"Know my rights"* (e.g., after a recovery call) should not be forced through an income/EMI quiz first.
  * **Action:** Turn Screen 2 into a **true branching router**:
    * *Before borrowing* → Cost/KFS & affordability flow.
    * *Managing my credit* → Obligation overview & optional Financial Pressure Check (Screen 3).
    * *Repayment difficulty* → Immediate options, lender communication prep & consequences.
    * *Know my rights* → Minimum applicability check (Bank/NBFC, loan type) → protections + evidence checklist + official grievance route.

- [ ] **Fix 3: Add Mandatory Source, Review Date & Caveat Footers (Release Gate Blocker)**
  * **Where:** **Screens 4, 5, and 6** *(Personalized Insight, Options, Checklist)*.
  * **Problem:** Missing official citations, last-verified dates, and explicit disclaimers (e.g., tenure/EMI restructuring is a request, not guaranteed; rights do not extinguish repayment obligation).
  * **Action:** Add a compact, scannable **Source & Caveat strip** at the bottom of guidance/option screens:
    * Example: *"Source: RBI Guidelines • Last verified: Nov 2026 • Bank/NBFC approval is not guaranteed; repayment obligation continues."*

- [ ] **Fix 4: Replace Fixed Monthly Rupee Questions With Behavioral Pressure Signals (P0 Alignment + Rural Income Fit)**
  * **Where:** **Screen 3 (Financial Pressure Check)** → *"Aapki mahine ki kul aay kitni hai?"*, *"EMI kitni hai?"*.
  * **Problem:** Misses your core P0 pressure signals (borrowing to pay EMIs, dipping into savings, cutting essentials, family borrowing) and breaks for daily-wage, gig, or seasonal rural earners who don't have fixed monthly salaries.
  * **Action:**
    * Replace exact rupee inputs with **quick behavioral Yes/No toggles**:
      * *"Kya EMI bharne ke liye bachat (savings) nikaalni pad rahi hai?"*
      * *"Kya zaroori gharelu kharch kam karne pad rahe hain?"*
      * *"Kya purane karz/EMI ke liye parivaar se ya naya karz lena pada?"*
      * *"Kya kai alag-alag EMI dates yaad rakhne mein pareshani hoti hai?"*
    * Add an inline trust reassurance at the top/bottom: **"Aapki jaankari sirf aapke phone mein rehti hai, kahin save ya share nahi hoti."**

- [ ] **Fix 5: Add Shared-Device Privacy Safeguards on Screen 7 (Risks R-05 & R-10)**
  * **Where:** **Screen 7 (Complete & Save)** → *"Report Save karein (PDF)"* and *"Share / Export"*.
  * **Problem:** Saving a debt-stress summary PDF to a public `Downloads` folder on a shared family phone risks exposing sensitive personal stress to others.
  * **Action:**
    * Add a clear **"Session Clear karein / Privately Exit"** button.
    * Show a brief confirmation nudge before saving/sharing: *"Agar yeh phone parivaar ke saath share hota hai, to PDF save karne se pehle dhyan dein."*

- [ ] **Fix 6: Micro-Copy, Visual Indicator & Script Polish (Plain Language & Tier-3 Comprehension)**
  * **Screen 6 Jargon:** Replace **"Aapka debt-to-income (DTI) check karein"** with **"Kamayi ka kitna hissa EMI mein jaata hai, yeh samjhein"**.
  * **Screen 4 Warning Icons:** Replace the **green checkmarks (`✓`)** next to warning statements (*"Bachte paise bahut kam hain"*, *"EMI chukana mushkil ho sakta hai"*) with **neutral amber info dots (`•` / `i`)** so warnings don't look like positive achievements.
  * **Manage Credit Card Copy:** Reframe *"Credit score ko behtar banane ke tips"* to **"Credit report aur score kaise kaam karta hai"** (avoids drifting toward credit-score guarantees excluded from MVP).
  * **Script Choice for Tier-3/Rural Users:** Do not rely solely on Romanized Hinglish: prepare and test a **clean Devanagari Hindi + English language toggle** (and verify regional translations via back-translation before launch).

---

## 5. Immediate Execution Checklist

1. **Patch Mockup Flow:** Apply Fixes 1–6 to create a lean clickable prototype covering **1 Preventive Journey** (Financial Pressure While Current / Obligations) and **1 Support Journey** (Recovery Concern & Rights).
2. **Draft Portable Rule Schema:** Define the JSON/SQLite structure for 10–15 reviewed rules scoped strictly to **unsecured personal loans and credit cards from banks/RBI-regulated NBFCs**, anchored to the live RBI sources in your Evidence Register.
3. **Run Formative Usability Tests (Gates G1–G4):** Test Scenarios A, B, and C from `Usability_Test_Kit_v0.1` with 5–8 participants on a real budget Android device.
4. **Gate Review & Build Start:** Once comprehension, branching, and safety thresholds pass (`>= 4/5` independent completion, zero false-certainty/evasion misunderstandings), initialize the **Native Android (Kotlin + Compose + Room)** codebase consuming the validated JSON/SQLite rule schema directly.

---

## 6. Web Prototype (`web-src/`) Failure Post-Mortem & v0.2 Reset Blueprint

**Audit Date:** 25 November 2026  
**Finding:** The initial `web-src/` implementation drifted away from the PM baseline (`01_Product_Direction_Charter_v0.1`, `01_PRD`, `MVP_Scope_and_Borrower_Journey_Maps_v0.1`) and violated multiple UX/governance rules above:

| Fault Area | Observed Defect in Current `web-src/` | Required v0.2 Web Architecture Fix |
|---|---|---|
| **1. Marketing Funnel Blocking Entry** | Opens with `#2a1512` panic top bar, `80vh` editorial hero (`-0.085em` tracking), wheel-hijacking 3-scene horizontal carousel (`App.jsx` `handleStoryWheel`), and `90vh` dark `BrandReveal` splash before tools appear. | Remove editorial showcase/carousel entirely. Replace with **above-the-fold Situation-First Router** (`What brings you here today?` + 2-question helper) leading directly into progressive `Understand → Check → Prepare → Next Step` journeys. |
| **2. Broken Localization & Tri-Lingual Clutter** | `content/hi/landing.json` & `mr/landing.json` are 4-line unused stubs; header toggle ignores Hero, Story, Cards, Footer, and Modals; UI mixes English, Hindi, and Marathi parentheses everywhere. | Implement **100% unified single-script localization** (`en`, `hi`, `mr` packs) across all journeys, drafts, and modals with Devanagari-safe typography (`16–18px`, `line-height >= 1.6`, `400/500/600` weights). |
| **3. Disconnected Widgets & Approximated Math** | `BorrowSmartCalculator` multiplies flat rates by hardcoded `1.85` instead of computing true KFS IRR APR; `CreditObligationPlanner` pre-loads fake debts (including out-of-scope secured Two-Wheeler Loan) and misses month-end wrap clashes (`30th` vs `2nd`); `FinancialPressureCheck` lacks hardship draft outputs. | Extract pure deterministic domain engines (`src/utils/aprCalculator.js` with true IRR solver + month-wrap clash logic; `src/utils/grievanceRouter.js` with applicability + RB-IOS 2026 30-day/90-day maintainability gates) and share in-memory context cleanly across Journeys 1–4. |
| **4. Missing Applicability Gate & Maintainability Routing** | `RecoveryRightsNavigator` skips lender/product triage (`Mockup Fix 2`), showing Bank/NBFC 30-day GRO steps even for illegal blackmail apps or court notices, and omits RBI Sachet, Chakshu, NALSA/DLSA, FLC/CFL, and the 90-day RB-IOS 2026 window. | Enforce **Mandatory Applicability Triage First**: branch illegal apps (`1930` + `Chakshu` + `Sachet`), court/SARFAESI/criminal threats (`NALSA`/`112`), and MFI/co-op/informal cases before RBI Bank/NBFC rules, and add an interactive **Evidence Chronology + RB-IOS Maintainability Checker**. |
| **5. Visual Asset & Trust Chrome Drift** | `public/visuals/scenarios/scenario-01..04.jpg` contain mangled AI text (`LOTUTTEMS`, `AUTHORISED BOOROWED ID`) and `$` dollar signs; personal bio promos (`VIKAS SAHANI`, `🤖 Android App Coming Soon`) clutter product chrome. | Retire corrupted `scenario-01..04.jpg` files; align visual identity with PM/user confirmation (`04_Borrower_Psychology_and_UX_Principles_v0.1.md`), add pre-export shared-phone caution (`Fix 5`), and remove self-promotional chrome. |
| **6. No Outcome / Behavioral Measurement Plan** | Zero structured way to evaluate whether users paused bad loans, built hardship prep, or chose safe escalation over extreme steps. | Implement **Zero-PII Ephemeral Outcome Signals** (`05_Product_Impact_and_Behavioral_Metrics_Framework_v0.1.md`) via non-identifying session enums and optional 1-tap intent pulse only (zero PII, zero server financial logs). |
