# ArthSajag (अर्थसजग): Borrower Psychology & Behavioral UX Principles (v0.1)

**Status:** Mandatory UX & Design Baseline (Replaces ad-hoc visual experimentation in `web-src/`)  
**Date:** 25 November 2026  
**Research Basis:** Behavioral Economics (*Scarcity*, Mullainathan & Shafir), Dvara Research & CGAP Emerging-Market Financial UX, India UX4G Civic Readability Standards, Repository [Usability_Test_Kit_v0.1.docx](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/testing/Usability_Test_Kit_v0.1.docx)

---

## 1. The Psychology of an Overwhelmed or First-Time Indian Borrower

Designing for a borrower in financial uncertainty or recovery stress is fundamentally different from designing an investment app or lifestyle card manager:

| Psychological State | What Happens in the Borrower's Mind | How Bad UX Causes Harm | Required ArthSajag UX Pattern |
|---|---|---|---|
| **Scarcity Mindset & "Tunneling"** *(Mullainathan & Shafir)* | Acute cash shortage consumes working memory ("bandwidth tax"). The user fixates on surviving *this week's* EMI and cannot absorb long articles, dense tables, or abstract percentages. | Multi-screen marketing carousels, 80vh editorial heroes, scroll-jacking, and 20-field calculators cause immediate abandonment or panic-borrowing from instant apps. | **Immediate Above-the-Fold Situation Entry** (`What brings you here today?`) + **Progressive Disclosure** (`1 focused step at a time: Understand → Check → Prepare → Next Step`). |
| **Shame, Stigma & Avoidance** | Borrowers who stay current by dipping into savings or cutting groceries feel silent shame. Fear of being judged causes them to avoid opening notices or calling the bank. | Dark-red panic banners (`#2a1512`), punitive wording (*"High Risk Default Zone!"*), or lecturing copy reinforces avoidance. | **Non-Judgmental Validation:** Explicitly state *"Paying EMIs on time can still feel tight; financial pressure is common and not a personal failure"*, paired with calm neutral amber (`•` / `i`) markers rather than red alarms or misleading green `✓` checks. |
| **Illusion of Understanding / EMI Anchoring** | Borrowers know the monthly EMI (`98.5%` in NCAER-MFIN study) but miss total repayment, upfront GST/fee deductions, or flat-rate inflation. | Showing only "Monthly EMI" reinforces lender sales framing. | **Visual Comparison of Sanctioned vs. Net In-Hand vs. Total Paid + Real IRR APR %** in plain borrower terms. |
| **Shared-Device Privacy Anxiety** | In Tier-2/3 and rural households, phones are often shared with spouses, parents, children, or shop staff. Searching debt distress creates social exposure anxiety. | Saving unwarned PDFs into public `Downloads/`, asking for phone numbers/OTPs, or leaving distress results open on screen. | **Zero-PII Ephemeral Mode + Prominent 1-Tap "Clear & Exit" + Pre-Save Shared-Device Caution** before printing/exporting any summary. |
| **Digital & Linguistic Friction** | Reading English financial jargon or dense multi-script parentheses on a 360px budget Android phone triggers distrust or misinterpretation. | Mixing English + Hindi + Marathi in parentheses on the same button (`लोन समझें / कर्ज समजून घ्या`), ultra-tight display tracking (`-0.085em`), or corrupted AI images with gibberish text/`$` signs. | **Clean Single-Script Immersion (`EN` / `हिन्दी` / `मराठी`)**, optical Devanagari sizing (`16–18px` body, `line-height >= 1.6`, `400–600` weight), and clean text-free blended illustrations. |
| **Crisis Panic & Extremes Under Harassment** | When agents threaten police/arrest or illegal apps threaten contacts/morphed photos, borrowers panic, leading to high-interest rollover loans, paying blackmailers, or acute psychological crisis/self-harm risk. | Burying emergency exits or forcing a panicked user through an income/EMI quiz before showing protections (Mockup Audit Fix 2). | **Zero-Gate Access to Protection & Safety:** *Recovery / Harassment* paths open directly to an Applicability Check → immediate safety/de-escalation facts (*"Unsecured loan non-payment is civil, not a police arrest matter"*) + calm access to **Tele-MANAS (`14416`) / Cybercrime (`1930`)**. |

---

## 2. Specific UX & Visual Anti-Patterns Banned From ArthSajag

Auditing the prior `web-src/` prototype against these principles establishes explicit **Never-Repeat Rules**:

1. **No Editorial Scroll-Jacking Showcase Before Help:** Never place an `80vh` hero, wheel-hijacking horizontal carousel, or `90vh` brand billboard between a stressed borrower and the tool they came for.
2. **No Tri-Lingual Parenthetical Soup:** Never cram 2–3 languages inside one headline, button, or caption. Switching `EN | हिन्दी | मराठी` must switch **100% of the experience** cleanly (retaining short English regulatory tokens like `KFS`, `APR`, `RBI`, `GRO`, `CMS` only where needed to match real bank paperwork).
3. **No Corrupted or Foreign-Currency Visuals:** Never ship AI-generated images containing mangled text (`"LOTUTTEMS"`, `"AUTHORISED BOOROWED ID"`) or US Dollar `$` symbols. Use clean, text-free, warm Indian illustrations or crisp geometric vector icons.
4. **No Fake Sample Debts Pre-Loaded as User Data:** Pre-filling a tool with fake active loans (especially out-of-scope secured loans like a Two-Wheeler Loan) confuses low-digital-literacy users. Start empty with an explicit, clearly labeled *"Try an example"* action.
5. **No Personal Portfolio / Product-Hype Chrome:** Strip repeated creator bios, personal emails in body copy, and distracting badges (`🤖 Android App Coming Soon`) from primary user journeys; keep trust grounded in transparent **RBI/Gov official sources, verification dates, and zero-PII behavior**.
6. **No Red-Alert Panic Chrome or Green-Checkmark Warnings:** Never wrap the top of the website in dark blood-brown `#2a1512`, and never place green checkmarks (`✓`) beside risk warnings (Mockup Audit Fix 6).

---

## 3. Devanagari & Mobile-First Ergonomics (India Budget Android Standard)

- **Target Viewport:** Design first for `360px` width on budget Android screens in bright outdoor light (`contrast >= 4.5:1`).
- **Devanagari Legibility:**
  - Body text minimum `16px` (`1rem`–`1.0625rem`), line-height `1.6`–`1.7` so top *shirorekha* bars and lower *matras* never collide.
  - Use `Noto Sans Devanagari` / `Manrope` at weights `400`, `500`, `600` (avoid ultra-heavy `800+` or tight negative letter-spacing on Devanagari).
- **Touch Targets & Tap Ergonomics:** Minimum `44px × 44px` tap targets for Yes/No pills, checklists, and helpline buttons.
- **Plain-Language Reading Grade:** Short active sentences (`<= 18 words`), concrete rupee examples (`₹100` / `₹20,000`), and clear separation of **"What this rule means"** vs **"What stays your responsibility"**.
