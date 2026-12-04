# ArthSajag Validation Report v0.1

**Date:** 2026-12-04
**Scope:** Evidence-backed corrections within the existing four-journey web product

## Validation decision

The remediation branch contains the prior corrections plus the evidence-backed safety, multilingual, and accessibility fixes:

- an explicit localized skip-link label;
- an explicit distinction between RBI CMS filing and 14448 help/status support.
- separate recovery exits for regulated-lender harassment, non-regulated harassment, and unregistered-app extortion;
- removal of the unverified KIRAN number in favor of verified Tele-MANAS numbers;
- qualified high-stakes financial, regulatory, privacy, and credit-report wording;
- 320px overflow and sticky-header target fixes.

This report does not claim that borrowers understand or complete the journeys successfully. No anonymized participant sessions, recordings, transcripts, or observation notes were supplied, so behavioral validation remains unresolved.

## Results recorded on 2026-12-04

- `npm test`: PASS, 32/32 tests.
- `npm run build`: PASS, client and SSR bundles built; 27 multilingual prerender routes generated.
- `npm run test:sites`: PASS, 5/5 Sites worker and packaging tests.
- Focused domain and guardrail tests: PASS, 20/20 tests.
- `git diff --check`: PASS.
- Runtime source and content scan: PASS, no storage sinks, credentials, unsafe endpoints, or obsolete KIRAN numbers.
- Localization parity scan: PASS, English, Hindi, and Marathi key sets are identical.
- Independent calculation regression checks: PASS through the domain suite, including APR, extreme-fee, and flat-rate cases.

## Changes under test

| Area | Change | Required contract |
| --- | --- | --- |
| Accessibility | `App.jsx` uses `copy.common.skipToContent` | All three packs provide the key and meaningful language-specific labels |
| Safety and routing | Recovery copy separates `cms.rbi.org.in` filing from 14448 support | No locale presents `cms.rbi.org.in / 14448` as one filing route |
| Localization | English, Hindi, and Marathi recovery strings updated together | Structural parity and language-specific safety wording remain intact |
| Recovery routing | All 16 lender-category and urgency combinations remain deterministic | Regulated and non-regulated blackmail cases never use the unregistered-app explanation |
| Helplines | Obsolete KIRAN number removed from content, rules, and allowlists | Only verified Tele-MANAS numbers remain for crisis support |
| Responsive accessibility | 320px overflow and sticky-header target visibility corrected | Manual browser checks pass at 320px and 390px |

## Automated verification commands

Run from `web-src/`:

```text
npm test
npm run build
npm run test:sites
```

Run from the repository root:

```text
node --test web-src/tests/domain-logic.test.mjs web-src/tests/guardrails.test.mjs
```

Focused scans on 2026-12-04 also passed for storage sinks, unsafe endpoints, credentials, obsolete helpline numbers, banned claims, locale parity, and U+2014 in Markdown.

## Browser and accessibility checks

Completed on 2026-12-01 against `https://arthsajag.netlify.app/` before the local fix:

- captured a fresh home accessibility snapshot and full-page screenshot;
- captured a fresh Recovery & Complaints accessibility snapshot;
- confirmed the deployed skip-link label was the page heading;
- confirmed the deployed Recovery copy combined CMS and 14448 as a filing route.

Completed locally on 2026-12-04 against the remediation build:

- Exercised all 16 lender-category and urgency combinations. Every visible route matched the expected regulated, non-regulated, unregistered-app, or legal-safety outcome.
- Checked 27 route and viewport combinations across English, Hindi, and Marathi at 1280px, 390px, and 320px. No horizontal overflow, missing main landmark, or console error was observed.
- Confirmed the localized skip link is `#main-content`; keyboard focus reaches it first; hash navigation leaves the main target below the sticky header.
- Exercised core paths in all four journeys: three Before Borrowing choices, every Before Borrowing step transition plus the final return action in all three locales, EMI example and manual add, Payment Pressure yes/no answers, cross-journey bridges, and the Recovery 4x4 matrix in all three locales.
- Confirmed supported voice exposes Listen, unsupported Hindi voice exposes localized fallback text with no dead button, and delayed voices expose Listen only after `voiceschanged`.

The public deployment remains unverified until it is rebuilt and redeployed.

Required after deployment:

- verify the skip link is announced as an action in all three locales;
- verify keyboard focus reaches `#main-content`;
- verify recovery classification for licensed lender, fake app, physical threat, and court-notice scenarios;
- verify 14448 is described as help/status support and CMS as the filing channel;
- verify at mobile width, with read-aloud, visible focus, and contrast checks;
- verify no entered value is written to storage or sent to a remote endpoint.

## Independent acceptance criteria

The release can claim source and implementation readiness only when:

- all required automated tests, build, and site tests pass;
- calculations match independent reference calculations;
- official high-stakes claims are current and linked;
- all three language packs retain equivalent actionability;
- privacy and zero-PII guardrails remain green.

The release cannot claim behavioral effectiveness until direct participants demonstrate, without assistance:

- correct journey selection;
- accurate explanation of the main result;
- zero dangerous misrouting in the tested high-risk scenarios;
- no belief that ArthSajag guarantees debt cancellation, restructuring, or permission to stop paying.

## Current blockers and evidence gaps

1. Participant evidence was not supplied. Behavioral validation is unresolved.
2. The local correction is not evidence that the public deployment has been rebuilt or redeployed.
3. Browser checks cover the local Chromium build and do not replace representative device, contrast, screen-reader, or assistive-technology testing.

## Data handling

Do not place raw participant recordings, transcripts containing personal or financial information, or entered borrower values in this repository. Store only anonymized observations and aggregate results if supplied later.
