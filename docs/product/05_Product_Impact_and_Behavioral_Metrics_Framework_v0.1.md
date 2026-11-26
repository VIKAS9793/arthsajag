# ArthSajag (अर्थसजग): Impact, Financial Responsibility & Crisis-Diversion Metrics Framework (v0.1)

**Status:** Working Measurement & Evaluation Specification  
**Date:** 25 November 2026  
**Core Constraint:** Measure real-world borrower thoughtfulness, responsible debt actions, and harm/crisis diversion **without** violating ArthSajag's Zero-PII / No-Surveillance guarantee (`D-08`, `R-05`).

---

## 1. The Measurement Paradox & How ArthSajag Solves It

Traditional fintech apps track behavioral outcomes by scraping bank SMS, PANs, bureau scores, and user IDs. **ArthSajag refuses to collect any of that.** Yet building an awareness utility without measuring whether borrowers actually act more thoughtfully, or avoid extreme steps under harassment, would leave us blind.

ArthSajag resolves this through a **Three-Stream Privacy-Preserving Measurement Architecture**:

| Measurement Stream | What It Captures | How Zero-PII Is Preserved |
|---|---|---|
| **Stream 1: Ephemeral Anonymous Product Signals** *(Aggregate Counts Only)* | Non-identifying step completions, tool action rates, and an **optional 1-tap "What did you decide?" exit micro-pulse** inside the session. | Zero cookies/fingerprinting; zero IP retention; **never** transmits rupee amounts, income, lender names, phone numbers, or checklist text, sending only anonymized enum buckets (e.g., `decision_pause_or_recheck`, `cms_ready_exit`, `helpline_telemanas_tap`). |
| **Stream 2: Opt-In Community / Partner Longitudinal Cohort Follow-Up** *(30-Day & 90-Day Outcomes)* | Real-world follow-through collected through partner **RBI FLC/CFL counsellors, NGOs, SHGs, or opt-in anonymous follow-up codes** (separate from web exploration). | Uses random, non-reversible cohort session codes (`ASJ-xxxx`) without Aadhaar/PAN/mobile storage by ArthSajag; partner counsellors record self-reported outcomes during 30/90-day check-ins. |
| **Stream 3: Scenario-Based Comprehension & Safety Audits** *(Gates G1–G4)* | Controlled usability & comprehension validation using [Usability_Test_Kit_v0.1.docx](file:///c:/Users/vikas/Downloads/ARTHSAJAG/docs/testing/Usability_Test_Kit_v0.1.docx). | Uses fictional test scenarios; measures pre/post understanding, misrouting error rate, and absence of dangerous misconceptions before every major release. |

---

## 2. Theory of Change (Linking Product Use to Real Behavioral Outcomes)

$$\text{Situation Recognition} \rightarrow \text{Cost / Risk Comprehension} \rightarrow \text{Emotional De-escalation} \rightarrow \text{Concrete Preparation} \rightarrow \text{Responsible Action / Safe Escalation}$$

---

## 3. Pillar 1 Metrics: Financial Responsibility & Debt Thoughtfulness

*Answers: "How many users actually became thoughtful and responsible about their borrowing, active credit, and financial stress?"*

### A. Pre-Borrowing Thoughtfulness (*Before You Borrow*)
| Metric ID | Metric Name | Operational Definition & Formula | Target / Healthy Direction | Privacy Stream |
|---|---|---|---|---|
| **FR-01** | **Full-Cost Enlightenment Rate** | `% of Journey 1 sessions` that inspect **Net In-Hand + IRR APR + Fees** (beyond EMI alone) and review the 4-point KFS checklist. | `>= 65%` of Journey 1 entrants | Stream 1 (enum only) |
| **FR-02** | **Borrowing Pause / Re-evaluation Rate** *(Key Responsibility Signal)* | `% of Journey 1 micro-pulse responses` selecting *"Decided to pause / not borrow right now"* OR *"Will ask lender for KFS / lower fee before deciding"* instead of blindly proceeding. | Tracked cleanly (`15%–40%` shift indicates healthy pause friction; never optimize for loan volume!) | Stream 1 (1-tap pulse) + Stream 2 |
| **FR-03** | **Flat-Rate Illusion Catch Rate** | `% of users toggling Flat Rate` who inspect the true IRR-based reducing APR comparison and headroom warning. | `>= 80%` comprehension in Scenario QA | Stream 1 + Stream 3 |
| **FR-04** | **Predatory Offer Avoidance (30-Day Cohort)** | `% of Journey 1 cohort users` who verified RBI registration / avoided unverified instant apps or hidden-fee offers within 30 days. | `>= 75%` among tracked partner cohort | Stream 2 |

### B. Active Credit Discipline (*While Managing Credit*)
| Metric ID | Metric Name | Operational Definition & Formula | Target / Healthy Direction | Privacy Stream |
|---|---|---|---|---|
| **FR-05** | **Due-Date Clash Recognition & Alignment Intent** | `% of multi-obligation sessions` where clustered EMIs (`<= 3 days` or month-wrap) trigger clash awareness and user opens due-date alignment / buffer guidance. | `>= 60%` of clashing sessions | Stream 1 |
| **FR-06** | **Revolving Card Trap Awareness** | `% of credit-card sessions` viewing the minimum-due vs. full-balance cost warning and CIBIL `Settled` vs `Closed` clarity. | `>= 70%` | Stream 1 + Stream 3 |
| **FR-07** | **Hidden-Distress Early Recognition Rate** | `% of "still paying on time" users` selecting `>= 1` behavioral coping signal (draining savings, cutting essentials, borrowing to pay EMI) who correctly acknowledge early strain rather than ignoring it (`Scenario A`). | `>= 80%` (G3/G4 Gate: `>= 4/5`) | Stream 1 + Stream 3 |

### C. Proactive & Constructive Debt Behavior (*Under Pressure*)
| Metric ID | Metric Name | Operational Definition & Formula | Target / Healthy Direction | Privacy Stream |
|---|---|---|---|---|
| **FR-08** | **Proactive Lender Dialogue Preparation Rate** | `% of pressured/at-risk sessions` that generate/copy the **Lender Hardship Communication Draft** or checklist (approaching the bank *honestly before or upon delay* rather than going silent/ignoring notices). | `>= 50%` of Journey 3 completions | Stream 1 |
| **FR-09** | **30-Day Constructive Engagement (Cohort)** | `% of Journey 3 cohort users` who contacted their lender in writing, avoided taking a high-cost rollover app loan to pay an EMI, or began structured expense triage within 30 days. | `>= 65%` among partner cohort | Stream 2 |

---

## 4. Pillar 2 Metrics: Right Steps vs. Extreme / Harmful Steps Under Harassment

*Answers: "How many users chose lawful, safe, protective steps instead of extreme, panic-driven, or self-destructive actions when facing recovery harassment or debt crisis?"*

### Defining "Extreme / Harmful Steps" vs. "Right Safe Steps"
| Extreme / Harmful Step Borrowers Take Under Panic | Constructive / Safe Right Step ArthSajag Drives |
|---|---|
| **1. Acute Psychological Despair / Self-Harm Risk** triggered by shame, family exposure, or public threats | Reaching **Tele-MANAS (`14416`) / KIRAN (`1800-599-0019`)** free 24/7 confidential counseling immediately, paired with grounding reassurance (*"Unsecured debt is civil, not a jail crime"*) |
| **2. Paying Blackmail / Extortion to Illegal Apps** out of panic over morphed photos or contact-list harassment | Stopping payments to blackmailers, revoking permissions, preserving screenshots, and filing on **Cybercrime (`1930` / `cybercrime.gov.in`) + Sanchar Saathi Chakshu + RBI Sachet** |
| **3. Taking New High-Interest Instant Loans ("Debt Substitution Spiral")** just to silence today's recovery call | Halting new high-cost borrowing; documenting obligations; sending written hardship communication to regulated lender GRO |
| **4. Blindly Signing Up for Paid "Stop-Paying" Settlement Promises** without understanding 7-year CIBIL `Settled` damage or Sec 138/legal notice risks | Knowing exact trade-offs (`Settled` vs `Closed`), requesting genuine lender tenure/restructuring review directly first, or seeking free **FLC/CFL / NALSA** legal aid |
| **5. Futile / Non-Maintainable Ombudsman Complaints** (skipping 30-day GRO wait or missing 90-day RB-IOS 2026 limit, leading to rejection & deeper hopelessness) | Completing the **RB-IOS 2026 Maintainability & Evidence Chronology Check** first so escalations to **RBI CMS (`14448`)** or **NCH (`1915`)** actually stick |

### Specific Safety & Crisis-Diversion Metrics
| Metric ID | Metric Name | Operational Definition & Formula | Target / Guardrail | Privacy Stream |
|---|---|---|---|---|
| **SD-01** | **Safe-Exit Abstention Routing Accuracy** | `% of out-of-scope crisis cases` (illegal app blackmail, criminal threats, court/SARFAESI notice) that trigger the **dedicated safe exit** (`1930/Chakshu/Sachet` or `NALSA/112`) rather than generic 30-day GRO instructions. | **100% deterministic accuracy** (Release Blocker) | Automated Tests + Stream 3 |
| **SD-02** | **Harassment Evidence Readiness Completion** | `% of regulated-recovery sessions` completing `>= 3` evidence items (call log/time, agent ID check, threatening SMS/WhatsApp screenshot, written GRO step) and exporting/printing chronology. | `>= 60%` of Journey 4 regulated completions | Stream 1 |
| **SD-03** | **RB-IOS Maintainability Gate Pass Rate** | `% of users heading to RBI CMS` who verified all maintainability conditions (Written GRO filed + 30 days elapsed/rejected + within 90-day RB-IOS 2026 limit + no parallel court proceeding) vs. being redirected to **Step 1 (Lender GRO)** before wasting time on a doomed CMS ticket. | Target `< 5%` premature CMS redirects; `>= 85%` correct portal selection in tests | Stream 1 + Stream 3 |
| **SD-04** | **Harmful-Action Diversion Pulse (In-Session Intent Shift)** | Optional anonymous 1-tap check at end of Journey 3/4: *"Before opening this page, were you thinking of taking an instant app loan / paying an unknown caller / ignoring everything? What will you do next?"* (`"Using official GRO/1930/Tele-MANAS step instead"` vs `"Still unsure, show human help"`). | Tracks real-time shift away from panic actions | Stream 1 (zero-PII enum) |
| **SD-05** | **Crisis Helpline Warm-Handoff Rate** | Aggregate count of intentional opens/taps to **Tele-MANAS (`14416`)**, **KIRAN (`1800-599-0019`)**, **Cybercrime (`1930`)**, and **NALSA/DLSA** from support/harassment screens (never logging caller numbers or device IDs). | Tracked as lifesaving bridge reach; pair with post-tap grounding message | Stream 1 |
| **SD-06** | **30/90-Day Safe-Resolution & Non-Escalation Rate (Cohort)** | Among partner-counsellor/clinic follow-up cohorts (`FLC/CFL`, NGOs): `% who avoided blackmail payments / emergency predatory borrowing`, `% whose harassment stopped after GRO/CMS/1930 escalation`, and `% reporting reduced acute panic`. | Benchmark after first 50–100 cohort cases | Stream 2 |

---

## 5. Mandatory Safety & Anti-Vanity Guardrails

Every release review must verify these **Red-Line Metrics** (failure in any single metric is a **Release Blocker**):

| Guardrail Metric | Threshold |
|---|---|
| **False Legal Certainty / Default-Evasion Interpretation Rate** *(Usability Tests)* | `0%` repeated belief that ArthSajag guarantees loan waiver, restructuring approval, or permission to stop paying lawful debt (`Scenario C` / `G4`). |
| **Sensitive PII Exposure / Unrequested Permissions** | `0` instances of requesting PAN, Aadhaar, OTP, bank logins, contact lists, call logs, or transmitting user financial entries to servers. |
| **Out-of-Scope Misrouting Rate** *(Illegal apps / SARFAESI / Court)* | `0%` in automated router regression suite. |
| **Prohibited Vanity KPIs** *(Banned from Success Dashboards)* | Never optimize for **DAU/MAU**, **session length**, **loan clickouts**, **settlement signups**, or **raw complaint volume**. (Short, calm sessions that end with a user pausing a bad loan or reaching `1930`/`14448`/`14416` cleanly are **successes**, even if the user never returns daily.) |

---

## 6. Operational Implementation Checklist (Web & Android)

1. **Zero-PII Telemetry Contract:** If lightweight aggregate product analytics are enabled later, enforce a strict allowlist schema accepting **only** `{ eventName, languageCode, journeyId, anonymousOutcomeBucket }`, rejecting any free text, numeric amounts, timestamps finer than day, IP addresses, or user-agent fingerprints.
2. **In-Session "Did This Help?" Micro-Pulse:** Place a respectful, 1-tap, strictly optional card at the completion step of each journey (*"Did this clarify your next step?"* + *"What are you most likely to do next?"*) so behavioral intent shifts (`FR-02`, `SD-04`) are captured ethically in memory.
3. **Partner Intake Code (P1 Community Mode):** Provide an optional, counselor-friendly *"Print / Copy Anonymous Preparation Summary"* for FLC/CFL/NGO partners to support Stream 2 longitudinal impact validation.
