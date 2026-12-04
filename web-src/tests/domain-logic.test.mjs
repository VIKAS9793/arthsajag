import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateFromOfferTerms,
  calculateLoanCost,
  clampNumber,
  detectDueDateClashes,
  evaluateHeadroom,
  INSTALLMENT_FREQUENCIES,
} from "../src/utils/aprCalculator.js";
import {
  isSpeechSupported,
  normalizeVoiceLang,
  resolveSpeechLocale,
  selectMatchingVoice,
  selectPhoneticFallbackVoice,
  speakText,
  splitSpeechChunks,
  stopSpeaking,
} from "../src/utils/speechReader.js";
import { devanagariToIndianPhonetic, hasDevanagari } from "../src/utils/devanagariPhonetic.js";
import {
  evaluateApplicability,
  evaluateMaintainability,
  LENDER_CATEGORIES,
  URGENCY_FLAGS,
} from "../src/utils/grievanceRouter.js";
import { checkRuleFreshness, CIC_PORTALS, OFFICIAL_PORTALS, RULES_METADATA } from "../src/data/rulesPack.js";
import { recordEphemeralOutcome } from "../src/utils/impactPulse.js";
import {
  buildDeveloperReportContent,
  DEVELOPER_EMAIL,
  REPORT_CATEGORIES,
  sanitizeReportNote,
} from "../src/utils/reportFeedback.js";
import { getCopy } from "../src/data/translations.js";

test("calculateLoanCost matches RBI KFS Annex A IRR behavior (upfront deductions lift true APR)", () => {
  const result = calculateLoanCost({
    principal: 20000,
    annualRate: 15,
    rateType: "reducing",
    tenureMonths: 24,
    processingFeePercent: 0,
    otherUpfrontFees: 400,
  });

  assert.equal(Math.round(result.emi), 970);
  assert.equal(result.netDisbursed, 19600);
  assert.equal(result.deductionsExceedPrincipal, false);
  assert.equal(result.equivalentReducingRatePercent, 15);
  assert.ok(result.trueAprPercent > 16.8 && result.trueAprPercent < 17.5, `Expected APR ~17.07%, got ${result.trueAprPercent}`);
});

test("calculateLoanCost handles extreme fees >= principal safely without fake 0% APR", () => {
  const extreme = calculateLoanCost({
    principal: 10000,
    annualRate: 18,
    rateType: "reducing",
    tenureMonths: 12,
    processingFeePercent: 25,
    otherUpfrontFees: 8000,
  });
  assert.equal(extreme.netDisbursed, 0);
  assert.equal(extreme.deductionsExceedPrincipal, true);
  assert.equal(extreme.trueAprPercent, null);
});

test("calculateLoanCost computes exact flat-rate equivalent reducing rate without hardcoded 1.85 multiplier", () => {
  const result = calculateLoanCost({
    principal: 100000,
    annualRate: 12,
    rateType: "flat",
    tenureMonths: 24,
    processingFeePercent: 0,
    otherUpfrontFees: 0,
  });

  assert.ok(Math.abs(result.emi - 5166.67) < 0.1);
  assert.ok(result.equivalentReducingRatePercent > 21 && result.equivalentReducingRatePercent < 22.2);

  const shortFlat = calculateLoanCost({
    principal: 10000,
    annualRate: 12,
    rateType: "flat",
    tenureMonths: 3,
    processingFeePercent: 0,
    otherUpfrontFees: 0,
  });
  assert.ok(shortFlat.equivalentReducingRatePercent < 19, `Short 3m flat should not use 1.85x; got ${shortFlat.equivalentReducingRatePercent}`);
});

test("clampNumber guards against NaN, Infinity, and out-of-range inputs", () => {
  assert.equal(clampNumber(NaN, 1, 100, 10), 10);
  assert.equal(clampNumber(Infinity, 1, 100, 10), 10);
  assert.equal(clampNumber(-50, 1, 100, 10), 1);
  assert.equal(clampNumber(999, 1, 100, 10), 100);
});

test("detectDueDateClashes catches month-end wrap-around clashes (30th->2nd, 31st->1st) even without id fields", () => {
  const wrap30 = detectDueDateClashes([
    { name: "Loan A", emi: 5000, dueDay: 30 },
    { name: "Loan B", emi: 3000, dueDay: 2 },
    { name: "Loan C", emi: 2000, dueDay: 15 },
  ]);

  assert.equal(wrap30.length, 1);
  assert.equal(wrap30[0].isMonthWrap, true);
  assert.equal(wrap30[0].gapDays, 2);
  assert.equal(wrap30[0].combinedEmi, 8000);

  const wrap31 = detectDueDateClashes([
    { name: "Loan X", emi: 4000, dueDay: 31 },
    { name: "Loan Y", emi: 1500, dueDay: 1 },
  ]);
  assert.equal(wrap31.length, 1);
  assert.equal(wrap31[0].gapDays, 1);
  assert.equal(wrap31[0].combinedEmi, 5500);
});

test("evaluateHeadroom identifies strained vs comfortable cash-flow buffers", () => {
  const strained = evaluateHeadroom({ proposedEmi: 6000, existingEmis: 2000, monthlyLowSurplus: 8500 });
  assert.equal(strained.status, "strained");

  const ok = evaluateHeadroom({ proposedEmi: 2500, existingEmis: 0, monthlyLowSurplus: 10000 });
  assert.equal(ok.status, "comfortable");
});

test("grievanceRouter enforces Applicability Gate safe exits and fail-safe unknown abstention", () => {
  const illegalApp = evaluateApplicability({
    lenderCategory: LENDER_CATEGORIES.UNREGISTERED_APP,
    urgencyFlag: URGENCY_FLAGS.NONE,
  });
  assert.equal(illegalApp.routeId, "ILLEGAL_APP_EXIT");
  assert.equal(illegalApp.inRbiOmbudsmanScope, false);
  assert.ok(illegalApp.primaryPortals.some((p) => p.id === "cybercrime"));
  assert.ok(illegalApp.primaryPortals.some((p) => p.id === "rbi_sachet"));

  const illegalPlusThreat = evaluateApplicability({
    lenderCategory: LENDER_CATEGORIES.UNREGISTERED_APP,
    urgencyFlag: URGENCY_FLAGS.PHYSICAL_THREAT_OR_POLICE_IMPERSONATION,
  });
  assert.equal(illegalPlusThreat.routeId, "LEGAL_SAFETY_EXIT");
  assert.ok(illegalPlusThreat.primaryPortals.some((p) => p.id === "police_112"));
  assert.ok(illegalPlusThreat.primaryPortals.some((p) => p.id === "cybercrime"));

  const courtNotice = evaluateApplicability({
    lenderCategory: LENDER_CATEGORIES.BANK_NBFC_CARD,
    urgencyFlag: URGENCY_FLAGS.COURT_DRT_SARFAESI_NOTICE,
  });
  assert.equal(courtNotice.routeId, "LEGAL_SAFETY_EXIT");
  assert.ok(courtNotice.primaryPortals.some((p) => p.id === "nalsa"));

  const unknownLender = evaluateApplicability({ lenderCategory: "unknown_custom" });
  assert.equal(unknownLender.routeId, "SCOPED_NON_RE_EXIT");
  assert.equal(unknownLender.inRbiOmbudsmanScope, false);
});

test("evaluateApplicability keeps the complete 4x4 recovery matrix semantically separated", () => {
  const lenders = Object.values(LENDER_CATEGORIES);
  const urgencies = Object.values(URGENCY_FLAGS);
  const routes = new Map();

  for (const lenderCategory of lenders) {
    for (const urgencyFlag of urgencies) {
      const result = evaluateApplicability({ lenderCategory, urgencyFlag });
      routes.set(`${lenderCategory}:${urgencyFlag}`, result.routeId);
      assert.ok(result.primaryPortals.length > 0);
      assert.ok(result.supportPortals.length > 0);
      assert.ok(
        result.supportPortals.every((portal) => portal.id !== "kiran"),
        `Obsolete crisis support route found for ${lenderCategory}/${urgencyFlag}`,
      );
    }
  }

  for (const lenderCategory of [LENDER_CATEGORIES.BANK_NBFC_CARD, LENDER_CATEGORIES.REGULATED_DLA]) {
    assert.equal(routes.get(`${lenderCategory}:${URGENCY_FLAGS.BLACKMAIL_CONTACTS}`), "REGULATED_HARASSMENT_EXIT");
    assert.equal(routes.get(`${lenderCategory}:${URGENCY_FLAGS.NONE}`), "RBI_REGULATED_IN_SCOPE");
  }
  assert.equal(
    routes.get(`${LENDER_CATEGORIES.MFI_COOP_INFORMAL}:${URGENCY_FLAGS.BLACKMAIL_CONTACTS}`),
    "NON_RE_HARASSMENT_EXIT",
  );
  assert.equal(
    routes.get(`${LENDER_CATEGORIES.UNREGISTERED_APP}:${URGENCY_FLAGS.BLACKMAIL_CONTACTS}`),
    "ILLEGAL_APP_EXIT",
  );

  for (const lenderCategory of lenders) {
    assert.equal(
      routes.get(`${lenderCategory}:${URGENCY_FLAGS.PHYSICAL_THREAT_OR_POLICE_IMPERSONATION}`),
      "LEGAL_SAFETY_EXIT",
    );
    assert.equal(
      routes.get(`${lenderCategory}:${URGENCY_FLAGS.COURT_DRT_SARFAESI_NOTICE}`),
      "LEGAL_SAFETY_EXIT",
    );
  }
});

test("evaluateMaintainability enforces RB-IOS 2026 30-day GRO, clamped days, and 90-day filing rules", () => {
  assert.equal(evaluateMaintainability({ groFiledInWriting: false }).status, "STEP_1_LENDER_GRO");

  const waiting = evaluateMaintainability({ groFiledInWriting: true, daysSinceGro: 12, gotUnsatisfactoryReply: false });
  assert.equal(waiting.status, "WAIT_FOR_30_DAY_WINDOW");
  assert.equal(waiting.daysRemaining, 18);

  const infDays = evaluateMaintainability({ groFiledInWriting: true, daysSinceGro: Infinity, gotUnsatisfactoryReply: false });
  assert.equal(infDays.status, "WAIT_FOR_30_DAY_WINDOW");
  assert.equal(infDays.daysRemaining, 30);

  const timeBarred = evaluateMaintainability({
    groFiledInWriting: true,
    daysSinceGro: 130,
    gotUnsatisfactoryReply: true,
    within90DaysOfReplyOrExpiry: false,
  });
  assert.equal(timeBarred.status, "TIME_BAR_CAUTION_RB_IOS_2026");

  const subJudice = evaluateMaintainability({
    groFiledInWriting: true,
    daysSinceGro: 45,
    parallelCourtOrArbitration: true,
  });
  assert.equal(subJudice.status, "NOT_MAINTAINABLE_SUB_JUDICE");

  const ready = evaluateMaintainability({
    groFiledInWriting: true,
    daysSinceGro: 31,
    gotUnsatisfactoryReply: false,
    within90DaysOfReplyOrExpiry: true,
    parallelCourtOrArbitration: false,
  });
  assert.equal(ready.status, "READY_FOR_RBI_CMS");
  assert.equal(ready.readyForCms, true);
});

test("rulesPack uses IST boundary for 1 Jan 2027 staleness and enforces https across all portals/CICs", () => {
  assert.equal(checkRuleFreshness("recovery_conduct", new Date("2026-12-31T23:50:00+05:30")).isStale, false);
  assert.equal(checkRuleFreshness("recovery_conduct", new Date("2027-01-01T00:05:00+05:30")).isStale, true);

  for (const portal of [...Object.values(OFFICIAL_PORTALS), ...CIC_PORTALS, ...Object.values(RULES_METADATA)]) {
    const url = portal.url || portal.officialUrl;
    if (url) {
      assert.ok(url.startsWith("https://"), `Unsafe non-HTTPS url: ${url}`);
    }
  }
});

test("getCopy prevents prototype lookup and impactPulse safely rejects invalid/nullish signals", () => {
  assert.equal(getCopy("toString").meta.lang, "en");
  assert.equal(getCopy("hi").meta.lang, "hi");

  const log = recordEphemeralOutcome([], {
    journeyId: "borrow_smart",
    outcomeBucket: "paused_or_rechecked_loan",
  });
  assert.equal(log.length, 1);
  assert.throws(() => recordEphemeralOutcome(log, null), /^Error: Invalid zero-PII outcome signal$/);
  assert.throws(
    () => recordEphemeralOutcome(log, { journeyId: "borrow_smart", outcomeBucket: "9876543210_user_phone" }),
    /^Error: Invalid zero-PII outcome signal$/,
  );
});

test("calculateFromOfferTerms solves weekly/monthly kist cash-in-hand offers without jargon", () => {
  assert.equal(INSTALLMENT_FREQUENCIES.weekly, 52);
  assert.equal(INSTALLMENT_FREQUENCIES.fortnightly, 26);
  assert.equal(INSTALLMENT_FREQUENCIES.monthly, 12);

  // Typical MFI/SHG/shopkeeper quote: Rs 10,000 received in hand, Rs 500/week x 24 weeks = Rs 12,000 returned
  const weekly = calculateFromOfferTerms({
    sanctionedAmount: 10000,
    inHandCash: 10000,
    installmentAmount: 500,
    installmentCount: 24,
    frequency: "weekly",
  });
  assert.equal(weekly.totalReturned, 12000);
  assert.equal(weekly.extraCost, 2000);
  assert.equal(weekly.upfrontDeduction, 0);
  assert.equal(weekly.invalidCashInHand, false);
  assert.ok(weekly.monthlyEquivalentEmi > 2100 && weekly.monthlyEquivalentEmi < 2200);
  assert.ok(weekly.trueAprPercent > 60 && weekly.trueAprPercent < 95, `Unexpected weekly APR: ${weekly.trueAprPercent}`);

  // Sanctioned Rs 20,000, cut Rs 1,500 upfront (Rs 18,500 in hand), Rs 2,000/month x 12 months
  const monthly = calculateFromOfferTerms({
    sanctionedAmount: 20000,
    inHandCash: 18500,
    installmentAmount: 2000,
    installmentCount: 12,
    frequency: "monthly",
  });
  assert.equal(monthly.upfrontDeduction, 1500);
  assert.equal(monthly.totalReturned, 24000);
  assert.equal(monthly.extraCost, 5500);
  assert.ok(monthly.trueAprPercent > 40 && monthly.trueAprPercent < 65, `Unexpected monthly APR: ${monthly.trueAprPercent}`);

  // Zero cash in hand aborts fake IRR cleanly
  const zeroHand = calculateFromOfferTerms({
    sanctionedAmount: 10000,
    inHandCash: 0,
    installmentAmount: 1000,
    installmentCount: 12,
    frequency: "monthly",
  });
  assert.equal(zeroHand.invalidCashInHand, true);
  assert.equal(zeroHand.trueAprPercent, null);

  // Mid-entry partial offer where totalReturned < inHand clamps extraCost cleanly to 0
  const partialEntry = calculateFromOfferTerms({
    sanctionedAmount: 10000,
    inHandCash: 10000,
    installmentAmount: 500,
    installmentCount: 10,
    frequency: "monthly",
  });
  assert.equal(partialEntry.extraCost, 0);
});

test("speechReader normalizes OS locales, handles offline cloud filtering, splits Devanagari chunks, and fails over cleanly", () => {
  assert.equal(resolveSpeechLocale("en"), "en-IN");
  assert.equal(resolveSpeechLocale("hi"), "hi-IN");
  assert.equal(resolveSpeechLocale("mr"), "mr-IN");
  assert.equal(resolveSpeechLocale("unknown"), "en-IN");
  assert.equal(normalizeVoiceLang("hi_IN"), "hi-in");
  assert.equal(isSpeechSupported(), false);

  const voicesWithoutMr = [
    { name: "Microsoft Ravi - English (India)", lang: "en-IN", localService: true },
    { name: "Google हिन्दी", lang: "hi_IN", localService: false },
  ];
  assert.equal(selectMatchingVoice(voicesWithoutMr, "mr", { isOnline: true })?.lang, "hi_IN");
  // Offline must skip remote cloud voices (localService: false) cleanly so fallback activates immediately
  assert.equal(selectMatchingVoice(voicesWithoutMr, "hi", { isOnline: false }), null);
  assert.equal(selectPhoneticFallbackVoice(voicesWithoutMr, { isOnline: false })?.lang, "en-IN");

  const voicesWithMr = [...voicesWithoutMr, { name: "Marathi India", lang: "mr-IN", localService: true }];
  assert.equal(selectMatchingVoice(voicesWithMr, "mr", { isOnline: false })?.lang, "mr-IN");

  const longHindi = "हाथ में मिलने वाले रुपये देखें। हर बार की किस्त जोड़ें। बैंक के पन्ने पर लिखी शर्तें पढ़ें। साइन करने से पहले पूरी जांच करें।";
  const chunks = splitSpeechChunks(longHindi, 55);
  assert.ok(chunks.length >= 3, `Expected multi-chunk split, got ${chunks.length}`);
  assert.ok(chunks.every((c) => c.length <= 55), "Every chunk must respect maxChars limit");

  // Phonetic offline fallback verification for English-only Windows/Linux/Firefox voices
  assert.equal(hasDevanagari("कर्ज़ को समझें"), true);
  assert.equal(hasDevanagari("Check loan"), false);
  const hiPhonetic = devanagariToIndianPhonetic("अभी आपकी क्या परेशानी या ₹500 किस्त है?", "hi");
  assert.ok(hiPhonetic.includes("rupaye 500") && hiPhonetic.includes("kist"));
  const mrPhonetic = devanagariToIndianPhonetic("हप्ता भरणे आणि तक्रार", "mr");
  assert.ok(mrPhonetic.includes("haptaa") && mrPhonetic.includes("takraar"));

  // Mock Web Speech synthesis confirming offline en-IN phonetic failover triggers when only en-IN OS voice exists
  const prevWin = globalThis.window;
  try {
    const spokenUtterances = [];
    class MockUtterance {
      constructor(t) {
        this.text = t;
      }
    }
    globalThis.window = {
      SpeechSynthesisUtterance: MockUtterance,
      speechSynthesis: {
        speaking: false,
        pending: false,
        paused: false,
        getVoices: () => [{ name: "Microsoft Ravi", lang: "en-IN", localService: true }],
        cancel: () => {},
        resume: () => {},
        speak: (u) => {
          spokenUtterances.push(u);
          if (u.onstart) u.onstart();
          if (u.onend) u.onend();
        },
      },
    };
    let ended = false;
    const ok = speakText({
      text: "कर्ज़ को समझें।",
      lang: "hi",
      onEnd: () => {
        ended = true;
      },
    });
    assert.equal(ok, true);
    assert.equal(ended, true);
    assert.equal(spokenUtterances.length, 1);
    assert.equal(spokenUtterances[0].lang, "en-IN");
    assert.ok(spokenUtterances[0].text.toLowerCase().includes("karz"));
    stopSpeaking();

    // Test all EN, HI, MR offline & online routes + full Devanagari phonetic coverage without leftover Unicode
    const modesObserved = {};
    for (const [testLang, sampleText] of [
      ["en", getCopy("en").home.title + ". " + getCopy("en").journey1.title],
      ["hi", getCopy("hi").home.title + "। " + getCopy("hi").journey1.title + "। " + getCopy("hi").journey4.title],
      ["mr", getCopy("mr").home.title + "। " + getCopy("mr").journey1.title + "। " + getCopy("mr").journey4.title],
    ]) {
      const phon = devanagariToIndianPhonetic(sampleText, testLang);
      assert.ok(!hasDevanagari(phon), `Phonetic transliteration for ${testLang} left unmapped Devanagari: ${phon}`);
      speakText({
        text: sampleText,
        lang: testLang,
        onModeSelected: (m) => {
          modesObserved[testLang] = m;
        },
      });
      stopSpeaking();
    }
    assert.equal(modesObserved.en, "native-local");
    assert.equal(modesObserved.hi, "phonetic-offline");
    assert.equal(modesObserved.mr, "phonetic-offline");

    // Verify online Google हिन्दी / Microsoft Aarohi voices take native-cloud priority when online & present
    globalThis.window.speechSynthesis.getVoices = () => [
      { name: "Microsoft Ravi", lang: "en-IN", localService: true },
      { name: "Google हिन्दी", lang: "hi-IN", localService: false },
      { name: "Microsoft Aarohi Online", lang: "mr-IN", localService: false },
    ];
    let hiOnlineMode = "";
    let mrOnlineMode = "";
    speakText({ text: "कर्ज़ को समझें।", lang: "hi", onModeSelected: (m) => { hiOnlineMode = m; } });
    stopSpeaking();
    speakText({ text: "कर्ज समजून घ्या।", lang: "mr", onModeSelected: (m) => { mrOnlineMode = m; } });
    stopSpeaking();
    assert.equal(hiOnlineMode, "native-cloud");
    assert.equal(mrOnlineMode, "native-cloud");

    // Verify TTS remains 100% on-device across English, Hindi & Marathi with zero network calls
    let fetchCalls = 0;
    const prevFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return { ok: false };
    };
    try {
      globalThis.window.speechSynthesis.getVoices = () => [
        { name: "Microsoft Ravi", lang: "en-IN", localService: true },
      ];
      speakText({ text: "Check before borrowing", lang: "en" });
      stopSpeaking();
      speakText({ text: "हाथ में मिला पैसा 10,000 रुपये", lang: "hi" });
      stopSpeaking();
      speakText({ text: "कर्जाचा एकूण खर्च", lang: "mr" });
      stopSpeaking();
      assert.equal(fetchCalls, 0, "On-device TTS must never perform remote API or fetch calls");
    } finally {
      globalThis.fetch = prevFetch;
    }
  } finally {
    globalThis.window = prevWin;
  }
});

test("developer report feedback builds Zero-PII mailto link to developer mail ID and redacts phone/Aadhaar/PAN", () => {
  assert.equal(DEVELOPER_EMAIL, "vikassahani17@gmail.com");
  assert.deepEqual(REPORT_CATEGORIES, [
    "broken_function",
    "inappropriate_or_misleading",
    "rule_or_translation_error",
    "general_feedback",
  ]);

  const sanitized = sanitizeReportNote(
    "APR calc for 50000 wrong; my phone 9876543210, Aadhaar 1234 5678 9012, PAN ABCDE1234F",
  );
  assert.ok(sanitized.includes("50000"), "Technical example numbers should remain intact");
  assert.ok(!sanitized.includes("9876543210"), "Mobile numbers must be redacted");
  assert.ok(!sanitized.includes("1234 5678 9012"), "Aadhaar-like numbers must be redacted");
  assert.ok(!sanitized.includes("ABCDE1234F"), "PAN identifiers must be redacted");

  const report = buildDeveloperReportContent({
    category: "inappropriate_or_misleading",
    categoryLabel: "Inappropriate or Misleading Content",
    areaLabel: "Part 4 · Recovery Rules",
    details: "Found confusing sentence for 9876543210",
    lang: "hi",
    routeKey: "rights",
  });

  assert.equal(report.to, "vikassahani17@gmail.com");
  assert.ok(report.mailtoHref.startsWith("mailto:vikassahani17@gmail.com?subject="));
  assert.ok(report.mailtoHref.includes("&body="));
  assert.ok(!report.mailtoHref.includes("9876543210"), "Mailto draft must not carry redacted mobile number");
  assert.ok(report.clipboardBundle.includes("To: vikassahani17@gmail.com"));
});
