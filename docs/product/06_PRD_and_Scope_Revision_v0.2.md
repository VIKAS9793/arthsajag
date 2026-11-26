# ArthSajag (अर्थसजग): PRD & Scope Revision (v0.2)

**Status:** Active Product Specification (Updates v0.1 `.docx` baseline with competitor-gap shaping, behavioral UX standards, 2026 regulatory rules, and Web Reset requirements)  
**Date:** 25 November 2026  
**Supersedes / Extends:** [01_PRD.docx](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/product/01_PRD.docx), [MVP_Scope_and_Borrower_Journey_Maps_v0.1.docx](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/product/MVP_Scope_and_Borrower_Journey_Maps_v0.1.docx), [03_Product_Decisions_Assumptions_Roadmap_v0.1.docx](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/product/03_Product_Decisions_Assumptions_Roadmap_v0.1.docx)

---

## 1. Why v0.2 Was Required

An audit of the initial `web-src/` implementation against the v0.1 PM Charter revealed severe product drift:
1. The website opened as a ~250vh marketing storybook (panic banner + 80vh editorial hero + wheel-hijacking horizontal carousel + 90vh dark brand billboard) instead of an immediate situation-first companion.
2. Four disconnected mini-widgets replicated generic calculators instead of bridging India's dispersed borrower services.
3. Localization failed (stub `hi`/`mr` JSONs, triple-script parenthetical clutter across English/Hindi/Marathi, hardcoded English modals).
4. Critical regulatory & safety gaps existed (hardcoded `1.85` flat-rate multiplier instead of KFS IRR APR, missing applicability gate in Recovery Rights, missing RB-IOS 2026 90-day maintainability check, pre-loaded fake secured loan, corrupted AI images with gibberish text and `$` signs).

This v0.2 revision defines **exact, verifiable product requirements** shaped directly by [03_Extensive_Competitor_and_Ecosystem_Gap_Analysis_v0.2.md](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/research/03_Extensive_Competitor_and_Ecosystem_Gap_Analysis_v0.2.md), [04_Borrower_Psychology_and_UX_Principles_v0.1.md](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/research/04_Borrower_Psychology_and_UX_Principles_v0.1.md), and [05_Product_Impact_and_Behavioral_Metrics_Framework_v0.1.md](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/product/05_Product_Impact_and_Behavioral_Metrics_Framework_v0.1.md).

---

## 2. Updated Decision Log (Additions to `D-01`..`D-11`)

| ID | Decision / Principle | Rationale (Competitor / Psychology Anchor) |
|---|---|---|
| **D-12** | **Immediate Above-the-Fold Situation Router (No Marketing Funnel Gate).** | Stressed borrowers suffer scarcity-induced cognitive tunneling; users must select their situation (`Before Borrowing`, `Active Credit`, `Payment Pressure`, `Recovery & Grievance`) or *"Not sure? Help me pick"* within 1 screen. |
| **D-13** | **True Single-Language Mode (`EN` / `हिन्दी` / `मराठी`): Zero Tri-Script Clutter.** | Mixed parenthetical scripts destroy Devanagari legibility on 360px phones; switching language translates 100% of chrome, journeys, drafts, and modals cleanly. |
| **D-14** | **Exact RBI KFS Annex A IRR-Based APR Math (Zero Magic Multipliers).** | Replaces Paisabazaar/aggregator EMI-only anchoring and broken `1.85` estimates with real IRR math equating Net Disbursed Cash Inflow (`CF0`) to monthly EMI outflows (`CF1..CFn`). |
| **D-15** | **Applicability Triage Before Any Regulatory or Rights Guidance.** | Fixes Risk `R-04`/`R-10` and Mockup Audit Fix 2: separates RBI-regulated Bank/NBFC unsecured loans & cards from **illegal blackmail apps** (`1930` / `Chakshu` / `Sachet`), **court/SARFAESI notices** (`NALSA`/`DLSA`), and **MFI/co-op/informal credit** *before* giving RBI GRO/CMS steps. |
| **D-16** | **RB-IOS 2026 Maintainability Pre-Check (`30-day GRO` + `90-day Window`).** | Directly addresses the 109,946 non-maintainable RBI Ombudsman closures by verifying first-resort written GRO complaint, 30-day wait/rejection, 90-day filing limit (RB-IOS 2026), and absence of parallel court proceedings before linking to `cms.rbi.org.in`. |
| **D-17** | **Connected Cross-Journey Session State (Strictly In-Memory).** | Fixes the "dispersed widget" failure: obligations added in Journey 2 feed Journey 3 pressure context; lender type & pressure notes in Journey 3 carry into Journey 4's chronology & grievance readiness without writing PII to servers. |
| **D-18** | **Zero-PII Ephemeral Impact Signals Only.** | Measures financial thoughtfulness and crisis diversion (`FR-01..09`, `SD-01..06`) via non-identifying session enums and optional 1-tap intent pulse, never logging amounts, names, or identities. |
| **D-19** | **Non-Commercial Civic Trust Chrome.** | Removes repeated personal creator self-promotion and *"Android App Coming Soon"* hype pills from primary journeys; trust rests on dated official citations, neutrality, and transparent scope limits. |
| **D-20** | **Shared-Device Privacy & Pre-Export Caution.** | Every summary print/download/copy action triggers a visible shared-phone reminder (`Mockup Audit Fix 5`), paired with a 1-tap `Clear & Exit` button. |

---

## 3. Updated Functional Requirements (v0.2: Replacing Fragmented Widgets)

### Core Platform & Shell
- **FR-201 (Situation-First Entry):** Above-the-fold 4-situation branching cards + a 2-question helper (*"Are you thinking of a new loan, paying existing ones, struggling to pay, or dealing with recovery/complaints?"*).
- **FR-202 (Urgent Support Drawer):** Quiet header/support button opening **Tele-MANAS (`14416`)**, **KIRAN (`1800-599-0019`)**, **Cybercrime (`1930`)**, **RBI Ombudsman (`14448`)**, and **NCH (`1915`)** with calm, non-judgmental copy (replacing dark `#2a1512` top alarm bars).
- **FR-203 (Portable Governance Metadata Engine):** Every regulatory card/step reads structured rule metadata (`issuingAuthority`, `entityScope`, `productScope`, `effectiveFrom`, `effectiveTo`, `lastVerifiedDate`, `officialUrl`, `exceptions`) and automatically displays a staleness notice if `today > effectiveTo` (specifically guarding the **1 January 2027 RBI Responsible Business Conduct amendments**).

### Journey 1: Before You Borrow (`Learn → Understand → Check → Prepare → Next Step`)
- **FR-210 (Lender Verification Step):** Prompt user to verify whether the offer comes from an RBI-regulated Bank/NBFC, an LSP digital app (check disclosed RE partner), or an unverified link/WhatsApp offer (link to RBI RE directory / Sachet warning).
- **FR-211 (True KFS Cost & IRR APR Engine):** Compute Monthly EMI, Total Interest, Processing Fee + 18% GST + Other Upfront Deductions, **Net In-Hand Amount**, **Total Out-of-Pocket Repayment**, and **True Annualized IRR APR %** (for both Reducing and Flat quotes).
- **FR-212 (Flexible Headroom Check):** Allow users with salaried, gig, daily-wage, or seasonal income to compare the EMI against typical *low-month* household surplus rather than assuming a fixed monthly salary formula.
- **FR-213 (Interactive KFS & Cooling-Off Checklist):** Generate an actionable 4-item pre-signing check (1-page KFS received, APR matches fees, cooling-off/look-up exit days checked, zero floating-rate foreclosure charges) + optional *"What did you decide?"* pause/proceed micro-pulse (`FR-02`).

### Journey 2: Managing Active Credit (`Understand → Check → Prepare → Next Step`)
- **FR-220 (Empty-First Unsecured Obligation Organizer):** Starts clean (`0` pre-filled fake debts) with an explicit *"Try sample example"* toggle; scoped cleanly to unsecured personal loans and credit cards.
- **FR-221 (Month-Wrap Clash & Revolving-Minimum Warnings):** Detects due dates clustered within 3 days *including month-end wrap-around* (e.g., 30th and 2nd); warns against paying only credit-card minimum due; explains how to request due-date alignment once per loan cycle.
- **FR-222 (Free Annual CIC Reports & `Closed` vs `Settled` Bridge):** Direct links to the 4 authorized CIC annual free reports (CIBIL, Experian, Equifax, CRIF High Mark), explanation of `Closed` vs 7-year `Settled` tags, error-dispute flow (Lender+CIC → 30 days → RBI CMS), and one-tap handoff to Journey 3 (*"Paying on time, yet money feels tight?"*).

### Journey 3: Early Pressure & Repayment Difficulty (`Understand → Check → Prepare → Next Step`)
- **FR-230 (Current vs. Missed/At-Risk Split):** Separates preventive early action (current on EMIs but showing strain) from imminent/missed EMI navigation.
- **FR-231 (4 Non-Judgmental Behavioral Pressure Signals):** Uses neutral amber (`•` / `i`) cues rather than red panic or green `✓` icons: dipping into savings/gold, borrowing/rotating credit for EMIs, cutting essentials (food/medicine/fees), and multiple-date cash-flow anxiety.
- **FR-232 (Hardship Request Generator & Anti-Trap Guardrails):** Explains consequences of late payment honestly alongside options that *may be requested* (tenure extension, rescheduling, with no guarantee as it stays lender commercial discretion), explicitly warns against instant illegal loan apps or paid "stop-paying" settlement pitches, and generates a **copyable/editable plain-language Hardship Request Draft** (`EN`/`HI`/`MR`) for the lender's Branch Manager / GRO.

### Journey 4: Recovery Conduct, Evidence & Official Grievance Router
- **FR-240 (Mandatory Applicability & Safety Triage):**
  - *Unregistered / Illegal App blackmail* → Immediate exit to **Cybercrime (`1930` / `cybercrime.gov.in`) + Sanchar Saathi Chakshu + RBI Sachet**, warning never to pay blackmailers.
  - *Physical violence / criminal threats / court / DRT / SARFAESI notice* → Immediate exit to **Police (`112`) + NALSA/DLSA Free Legal Aid + qualified advocate**.
  - *MFI / Co-operative / Informal lender* → Explicit scope boundary + relevant official/FLC/NCH pathway.
  - *RBI-Regulated Bank / NBFC / Credit Card / Registered DLA* → Proceeds to FR-241..FR-243.
- **FR-241 (Conduct Boundaries + Live IST Calling Window + Responsibility Balance):** Explains 8:00 AM–7:00 PM IST rule, advance intimation/ID card requirement, prohibition on contacting family/workplace/threats of arrest, and no-cash-without-official-receipt rule, always paired with *"Rights do not cancel valid repayment obligations"*.
- **FR-242 (Local Incident Chronology & Evidence Organizer):** Structured in-memory log (Date/Time, Agent/Agency Name & ID shown?, Call/Visit/Message details) + 5-item evidence readiness checklist.
- **FR-243 (RB-IOS 2026 Maintainability & Portal Router):** Checks 4 maintainability conditions (Written GRO sent? → 30 days elapsed/unsatisfactory? → Within 90-day RB-IOS 2026 limit? → No parallel court/arbitration case?) and routes accurately to **Lender GRO first**, **RBI CMS (`cms.rbi.org.in` / `14448`)**, **NCH (`1915`)**, or **FLC/CFL**, plus a shared-device-warned print/save summary (`D-20`).

---

## 4. Platform Alignment Contract (Web & Android)

Both `web-src/` (zero-install public front-door / Phase 0 usability prototype) and `android-src/` (post-G4 offline-first Kotlin + Compose app) **must consume the exact same deterministic routing logic and versioned rule metadata structure**, differing only in platform storage/export implementation (Web: ephemeral in-memory + browser print/copy; Android: encrypted local SQLCipher Room DB + native `PdfDocument`).
