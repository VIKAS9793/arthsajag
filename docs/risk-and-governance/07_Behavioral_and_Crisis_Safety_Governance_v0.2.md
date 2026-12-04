# ArthSajag (अर्थसजग): Behavioral, Crisis-Safety & Web Reset Governance (v0.2)

**Status:** Active Risk & Release-Gate Addendum (Extends [05_Risk_Matrix.docx](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/risk-and-governance/05_Risk_Matrix.docx) & [06_RCE.docx](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/risk-and-governance/06_RCE.docx))  
**Date:** 25 November 2026

---

## 1. New Risks Identified From Web Prototype Audit & Crisis Research (`R15–R18`)

| ID | Risk | Impact / Likelihood | Mandatory Mitigation & Hard Control |
|---|---|---|---|
| **R15** | **Product Drift Into Editorial Marketing or Dark-Pattern Mimicry** *(Observed in `web-src/` v1)* | **High / High** | Ban scroll-jacking, 80vh+ editorial splash screens before utility entry, panic red top-bars (`#2a1512`), personal portfolio promos, and ungrounded AI images with mangled text or foreign currency symbols. Require Situation-First Entry above the fold. |
| **R16** | **RB-IOS Maintainability Misrouting & Premature Ombudsman Rejection** *(109,946 CMS non-maintainable cases in FY24-25)* | **High / High** | Enforce Applicability Gate (`D-15`) + 4-step RB-IOS 2026 Maintainability Pre-Check (`D-16`: 30-day GRO first-resort, 90-day filing limit, no parallel court case, official chronology) before linking users to `cms.rbi.org.in`. Keep RBI Sachet (`sachet.rbi.org.in`) strictly distinct from RBI CMS (`cms.rbi.org.in`). |
| **R17** | **Acute Psychological Distress / Self-Harm Risk During Recovery Harassment** | **Critical / Medium** | Embed calm, non-judgmental grounding messages (*"Unsecured loan non-payment is a civil matter, not a criminal arrest offense"*), provide zero-gate access to **Tele-MANAS (`14416` / `1800-891-4416`)**, and immediately exit illegal-app blackmailers to **Cybercrime (`1930`) + Chakshu + Sachet**. Regulated-lender harassment must remain distinct from fake-app claims. Never diagnose mental health conditions or store crisis call intent with PII. |
| **R18** | **Impact Measurement Turning Into Surveillance / PII Leakage** | **Critical / Low** | Enforce zero-PII metric allowlist (`05_Product_Impact_and_Behavioral_Metrics_Framework_v0.1.md`): never log amounts, income, lender names, phone numbers, free-text notes, IP addresses, or device fingerprints. Partner longitudinal outcome checks use anonymous cohort tokens outside the self-serve web session. |
| **R19** | **Approximated Financial Math Misleading Pre-Borrowing Decisions** *(Observed `1.85` magic constant in `BorrowSmartCalculator.jsx`)* | **High / Medium** | Replace heuristic multipliers with exact RBI KFS Annex A IRR-based APR solver (`aprCalculator.js`) verified by automated unit tests against RBI illustrative KFS cash-flow schedules. |

---

## 2. Updated Release Gates (v0.2 Web & Android Checklist)

No Web or Android release may proceed unless **all** gates pass:

1. **RCE & Non-Goal Audit (`06_RCE`):** Zero loan referrals, zero settlement brokerage, zero legal verdicts (*"Kya legal hai, kya nahi"* banned), zero default-evasion framing.
2. **Competitor-Gap & Maintainability QA:** All 4 journeys connect cleanly; Journey 4 blocks out-of-scope illegal apps / court / SARFAESI notices from generic 30-day GRO loops and verifies RB-IOS 2026 maintainability criteria.
3. **Rule Freshness Gate (`R-01`):** Every statutory statement displays issuing authority, entity/product scope, official link, and verification date, with automatic staleness notice ahead of **1 January 2027 RBI Responsible Business Conduct amendments**.
4. **Language & Devanagari Ergonomics Gate (`R-06`):** `EN`, `हिन्दी`, and `मराठी` translations cover 100% of screens and modals with zero stub files and zero mixed parenthetical clutter; verified at `360px` viewport width.
5. **Zero-PII & Shared-Device Gate (`R-05`, `R-10`, `R18`):** Zero network transmission of entered numbers/notes; visible privacy caution prior to print/save/copy; functional 1-tap `Clear & Exit`.
6. **Formative Usability Gate (`Usability_Test_Kit_v0.1`):** `>= 4/5` independent task completion across Scenarios A, B, and C without confusion over repayment obligation or guaranteed relief.
