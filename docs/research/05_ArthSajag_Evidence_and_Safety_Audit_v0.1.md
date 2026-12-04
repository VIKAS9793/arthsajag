# ArthSajag Evidence and Safety Audit v0.1

**Date:** 2026-12-04
**Scope:** Existing web product and its four current journeys only
**Decision under review:** Can a stressed borrower choose the right journey, understand the main financial or safety implication, reach the right next step, and avoid dangerous legal, financial, privacy, or crisis misunderstandings?

## Executive result

The source and live-deployment review found evidence-backed corrections within the existing scope:

1. The skip link was announced with the page heading, “What brings you here today?”, instead of an explicit skip-link label.
2. Recovery content treated RBI contact number 14448 as an alternate complaint-filing channel. RBI's current FAQ says complaints are filed through CMS, email, or post; the contact centre provides guidance and status support and does not accept complaints directly.
3. The live 4x4 Recovery matrix routed regulated-lender blackmail cases through the fake or unregistered app exit.
4. The 320px Hindi and Marathi captures showed horizontal overflow, and the sticky header could cover hash-targeted content.
5. Several financial, regulatory, credit-report, privacy, and helpline statements were broader than the independent evidence supported.

The implementation addresses these issues in English, Hindi, and Marathi, and adds regression guardrails. Direct participant validation remains unresolved because no anonymized sessions, transcripts, or observation notes were supplied in the repository or task attachments. Therefore this audit does not claim behavioral validation or overall product validation.

## Evidence register

| ID | Evidence | Strength | Use and limit |
| --- | --- | --- | --- |
| E1 | Current repository source under `web-src/src/` and `web-src/content/` | High for implementation facts | Establishes current behavior and copy, not user success |
| E2 | Existing automated tests and build scripts | High for tested contracts | Shows regression coverage, not comprehension |
| E3 | Live deployed site at https://arthsajag.netlify.app/ inspected in an external browser on 2026-12-01 | Medium to high for deployed UI state | Covers the inspected deployment, not all devices or users |
| E4 | Fresh live home and Recovery & Complaints accessibility snapshots and full-page home screenshot | Medium | Confirms announced labels and visible copy; does not replace participant testing |
| E5 | RBI RB-IOS 2026 FAQ at https://rbi.org.in/scripts/FAQDisplay.aspx?Id=153 | High for RBI filing and contact-centre distinction | Official source checked on 2026-12-01 |
| E6 | RBI recovery-agent directions at https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=4886 | High for the recovery-contact window claim | Official source checked on 2026-12-01 |
| E7 | No supplied participant recordings, transcripts, or observation notes | High for the evidence gap | Behavioral findings must remain unresolved |
| E8 | Fresh live Recovery 4x4 matrix across lender and urgency choices | High for tested route behavior | Found regulated-lender blackmail misrouting; does not establish user comprehension |
| E9 | Fresh live Hindi and Marathi captures at 320px and 390px | Medium for inspected viewport behavior | Found 320px overflow and language-specific copy risks; does not establish device-wide accessibility |
| E10 | Current RBI digital-lending, KFS, prepayment, Ombudsman, credit-report, and Tele-MANAS sources | High for source-specific claims | Supports qualification and current-source checks, not legal advice |
| E11 | Local remediation browser matrix on 2026-12-04: 27 route/viewport checks, 16 recovery combinations, core journey smoke paths, focus/hash checks, and supported/unsupported/delayed voice states | High for implemented behavior | Confirms the local build only; does not establish public deployment or user comprehension |
| E12 | Fresh local Before Borrowing terminal-state reproduction on 2026-12-04, including screenshot and DOM snapshot | High for visible interaction behavior | Confirmed the final control was disabled while styled as a primary Next step; does not establish user confusion without participant evidence |

No raw personal or financial data was added to the repository.

## Facts, assumptions, unknowns, and inferences

### Observed facts

- The product has four existing entry journeys and a guided helper.
- The site exposes English, Hindi, and Marathi content packs.
- The skip link in the deployed page used the home heading as its accessible name.
- The deployed Recovery page displayed copy equating RBI CMS filing with “cms.rbi.org.in / 14448”.
- The source uses ephemeral in-page tools and existing privacy and guardrail tests.
- The source correction changes localized copy, the skip-link label, recovery routing, responsive target behavior, listen-state handling, and regression tests.
- The Before Borrowing journey has four in-page steps; its final step previously exposed a disabled button labeled “Next step” even though no fifth step existed.

### Assumptions

- The current deployed URL is the intended public deployment for this audit.
- Existing official links and dates in the product remain subject to future source review.
- The four journey boundaries in the current product are the approved scope.

### Unknowns

- Whether borrowers can select the correct journey without assistance.
- Whether users understand APR, minimum-due risk, early payment strain, or complaint prerequisites.
- Whether the three languages are equally actionable for the intended audience.
- Whether mobile, keyboard, read-aloud, contrast, and shared-device behavior are acceptable across representative devices.
- Whether the deployed fix is released after this local implementation.

### Inferences

- A misleading 14448 filing instruction can cause a high-stakes misroute, because a user may call instead of filing through CMS.
- An ambiguous skip-link name can slow keyboard and screen-reader navigation, but its effect on completion is not established without user testing.

## Four-journey risk map

| Journey | Core risk to test | Existing evidence available | Current status |
| --- | --- | --- | --- |
| Before Borrowing | User compares cash received, total repayment, fees, and APR before signing | Calculator source, pure logic tests, localized labels | Calculation and copy contracts testable; comprehension unresolved |
| Managing Loans and Cards | User notices due-date clash or minimum-due risk and chooses a safer action | Planner source and domain tests | Product behavior inspectable; user interpretation unresolved |
| Payment Pressure | User recognizes early strain and chooses constructive lender communication rather than rollover borrowing | Pressure flow and letter templates | Safety intent documented; behavioral success unresolved |
| Recovery and Complaints | User classifies the situation and reaches the correct official route without false legal or crisis beliefs | Live flow, router source, official RBI sources | 14448 filing copy corrected; misrouting rate unresolved |

## Safety and accessibility findings

### Finding A1: skip-link label was not action-specific

**Evidence:** The live accessibility snapshot exposed the skip link as “What brings you here today?” while its destination was `#main-content`. This is the page heading, not the navigation action.

**Fix:** Added `common.skipToContent` to all three language packs and changed `App.jsx` to use that localized label.

**Validation:** Localization parity and a source guardrail now require the explicit label in English, Hindi, and Marathi.

### Finding S1: RBI 14448 filing route was ambiguous or incorrect

**Evidence:** The deployed Recovery page and source content stated “cms.rbi.org.in / 14448” as the filing route. RBI's official FAQ states that complaints can be filed online through CMS, by email, or in physical form. It describes 14448 as a contact centre for assistance and status and says complaints cannot be filed directly through the contact centre.

**Fix:** Updated the portal label, ready-state explanation, guide point, and FAQ in all three languages to distinguish CMS filing from 14448 guidance/status support.

**Validation:** A regression test rejects the old combined filing string and requires 14448 to remain present as a help/status route.

### Finding S2: Blackmail routing ignored lender category

**Evidence:** In the live 4x4 matrix, bank_nbfc_card, regulated_dla, and mfi_coop_informal combined with blackmail_contacts displayed “Fake or Blackmail App” and stated that fake unregistered apps operate outside RBI protection rules. That wording is incorrect for the regulated and non-RBI categories.

**Fix:** Added separate regulated-lender harassment and non-regulated harassment exits. The unregistered-app exit remains limited to the unregistered-app category. Tele-MANAS is the only crisis-support route retained.

**Validation:** Unit coverage and local browser coverage exercise all 16 combinations and assert the route separation.

### Finding A2: 320px overflow and sticky-header occlusion

**Evidence:** Hindi and Marathi live captures at 320px showed a bottom horizontal scrollbar. Sticky-header navigation could place a focused or hash-targeted section under the header.

**Fix:** Removed the body minimum width that exceeded the usable viewport at 320px and added scroll margins for main, journey, and information-card targets.

**Validation:** Local browser checks cover 1280px, 390px, and 320px in all three locales with no horizontal overflow or console errors; public deployment verification remains pending.

### Finding A3: Final Before Borrowing action looked enabled but was a dead end

**Evidence:** A fresh local browser snapshot and screenshot at Step 4 of 4 showed a green primary “Next step” control with `disabled=true`. Clicking it produced no state change, and no fifth step existed.

**Fix:** Replaced the misleading disabled control with an active, localized “Pick another problem” action that returns to the situation chooser. The same component now provides the correct Hindi and Marathi terminal actions.

**Validation:** Browser checks confirmed Steps 1-3 advance and the final action returns to `/`, `/hi/`, and `/mr/` respectively. The terminal action is covered by a source guardrail.

### Finding S3: High-stakes copy exceeded evidence

**Evidence:** The product used broad statements about KFS applicability, prepayment charges, GST, flat-rate cost multiples, credit-card APRs, CIBIL settlement outcomes, due-date changes, app permissions, penal charges, and complaint counts.

**Fix:** Qualified each statement by entity, product, contract, or applicable rule; replaced the complaint count with the RBI FY 2024-25 non-maintainable classification; removed the unverified KIRAN number; corrected the Hindi authorization-evidence label.

**Validation:** All language packs are parsed for parity, obsolete claims, obsolete helplines, and route-specific copy; the focused source scan is clean.

### Privacy and data handling

The audit found no need for a new data collection mechanism. Existing repository guardrails cover local storage, session storage, cookies, beacon transmission, unsafe endpoints, and known credential patterns. The audit does not treat those static checks as proof of privacy under every browser configuration; a focused runtime and network check remains part of release validation.

## Independent source verification

- RBI complaint filing, 30-day first-resort rule, 90-day filing window, and 14448 contact-centre limitation: [RBI RB-IOS 2026 FAQ](https://rbi.org.in/scripts/FAQDisplay.aspx?Id=153).
- Recovery-agent contact hours and conduct: [RBI recovery-agent directions](https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=4886).
- Digital lending and KFS claims should remain linked to the applicable official circulars: [RBI Digital Lending Directions, 2025](https://www.rbi.org.in/scripts/FS_Notification.aspx?Id=12848) and [RBI KFS circular](https://www.rbi.org.in/Scripts/NotificationUser.aspx/NotificationUser.aspx?Id=12663).
- Crisis-support claims require current official service verification, including [Tele-MANAS](https://telemanas.mohfw.gov.in/about/tele-manas).

## Riskiest assumption to test first

The first behavioral test should examine the Recovery journey: a participant presented with a licensed-lender complaint after the GRO waiting period must choose RBI CMS for filing and understand that 14448 is for help or status, not direct filing. This is the highest-risk assumption because an error can delay a time-bounded complaint route.

## Required participant validation

Collect fresh, anonymized sessions or moderated observation notes for one scenario per journey. Record route-selection accuracy, completion, abandonment, hesitation, backtracking, participant explanation, unsafe interpretations, wrong portal or helpline choice, language-specific confusion, accessibility barriers, and privacy concerns. Do not store names, phone numbers, account numbers, loan identifiers, recordings, or raw financial values in this repository.

Behavioral validation is a release blocker for any claim that the product is effective. Until it is collected, results must be labeled source- and code-verified only.

## Prioritized remediation list

| Priority | Remediation | Status |
| --- | --- | --- |
| P0 | Distinguish RBI CMS filing from 14448 guidance/status in all locales | Implemented and verified in source, tests, and local browser; public deployment pending |
| P0 | Separate regulated-lender, non-regulated, and unregistered-app blackmail routes | Implemented and verified across all 16 combinations; public deployment pending |
| P1 | Remove unverified KIRAN number and use verified Tele-MANAS support | Implemented and verified in content, rules, allowlists, and scans |
| P1 | Use explicit localized skip-link label | Implemented and verified in source, focus check, and all locale packs |
| P1 | Fix 320px overflow and sticky-header target visibility | Implemented and verified locally at 320px and 390px; public deployment pending |
| P1 | Replace the misleading final Before Borrowing Next step with a real terminal action | Implemented and verified in English, Hindi, and Marathi; public deployment pending |
| P1 | Qualify high-stakes financial, regulatory, privacy, and credit-report claims | Implemented and verified in all three packs and source scans |
| P1 | Run the four journey participant scenarios | Unresolved; sessions not supplied |
| P1 | Complete keyboard, mobile-width, read-aloud, focus, contrast, and runtime privacy checks | Keyboard, mobile-width, read-aloud, focus, and runtime scans pass locally; contrast and representative assistive-technology checks remain pending |
| P2 | Recheck high-stakes official sources immediately before release | Required at release |

## Out of scope

No Android work, new journey, new feature, brand change, SEO expansion, login, SMS scraping, contact access, personal-data collection, new route, public API, scoring-methodology change, or speculative redesign was introduced or requested.
