import assert from "node:assert/strict";
import test from "node:test";
import {
  bucketObligationCount,
  buildCleanPageLocation,
  classifyReferrerSource,
  DEFAULT_GA_TAG_ID,
  initGa4,
  isValidMeasurementId,
  resetAnalyticsForTests,
  resolveTagScriptUrl,
  sanitizeGa4Event,
  trackGa4Event,
} from "../src/utils/analytics.js";

test("isValidMeasurementId strictly validates GA4 measurement IDs and GTM/GT container tags", () => {
  assert.equal(DEFAULT_GA_TAG_ID, "GTM-KCG6DWX9");
  assert.equal(isValidMeasurementId("GTM-KCG6DWX9"), true);
  assert.equal(isValidMeasurementId("GT-KCG6DWX9"), true);
  assert.equal(isValidMeasurementId("G-ABC123456"), true);
  assert.equal(isValidMeasurementId("  G-1A2B3C4D5E "), true);
  assert.equal(isValidMeasurementId("G-XXXXXXXXXX"), true);
  assert.equal(isValidMeasurementId("UA-123456-1"), false);
  assert.equal(isValidMeasurementId("bad<script>"), false);
  assert.equal(isValidMeasurementId(""), false);
  assert.equal(resolveTagScriptUrl("GTM-KCG6DWX9"), "https://www.googletagmanager.com/gtm.js?id=GTM-KCG6DWX9");
  assert.equal(resolveTagScriptUrl("G-TEST998877"), "https://www.googletagmanager.com/gtag/js?id=G-TEST998877");
});

test("buildCleanPageLocation strips query parameters and URL fragments to protect privacy", () => {
  assert.equal(
    buildCleanPageLocation("https://arthsajag.netlify.app", "/hi/before-borrowing/?name=Ramesh&mobile=9876543210#secret"),
    "https://arthsajag.netlify.app/hi/before-borrowing/",
  );
  assert.deepEqual(
    classifyReferrerSource("https://arthsajag.netlify.app/manage-emi/"),
    { referrerDomain: "arthsajag.netlify.app", entrySource: "internal" },
  );
});

test("classifyReferrerSource extracts bare domain host and classifies search vs AI assistants safely", () => {
  assert.deepEqual(
    classifyReferrerSource("https://www.google.com/search?q=my+loan+harassment+9876543210"),
    { referrerDomain: "google.com", entrySource: "search_engine" },
  );
  assert.deepEqual(
    classifyReferrerSource("https://chatgpt.com/c/private-chat-id"),
    { referrerDomain: "chatgpt.com", entrySource: "ai_assistant" },
  );
  assert.deepEqual(
    classifyReferrerSource("https://www.perplexity.ai/search/rbi-recovery-timing"),
    { referrerDomain: "perplexity.ai", entrySource: "ai_assistant" },
  );
  assert.deepEqual(classifyReferrerSource(""), {
    referrerDomain: "direct",
    entrySource: "direct_or_unknown",
  });
});

test("sanitizeGa4Event enforces event & param allowlists and blocks PII or financial figures", () => {
  assert.throws(() => sanitizeGa4Event("custom_user_dump", { route_key: "home" }));

  const clean = sanitizeGa4Event("journey_complete", {
    language: "hi",
    route_key: "rights",
    journey_id: "04",
    outcome_bucket: "diverted_to_official_route",
    loan_amount: 50000, // disallowed param
    user_name: "Ramesh", // disallowed param
    action_name: "9876543210", // disallowed phone value inside allowed param
    step_name: "₹25,000 debt", // disallowed currency symbol
    portal_id: "test@example.com", // disallowed email
  });

  assert.deepEqual(clean, {
    eventName: "journey_complete",
    params: {
      language: "hi",
      route_key: "rights",
      journey_id: "04",
      outcome_bucket: "diverted_to_official_route",
    },
  });

  const helpline = sanitizeGa4Event("helpline_click", {
    language: "en",
    route_key: "rights",
    helpline_id: "1930",
  });
  assert.equal(helpline.params.helpline_id, "1930");
  assert.equal(bucketObligationCount(0), "0");
  assert.equal(bucketObligationCount(2), "1-2");
  assert.equal(bucketObligationCount(6), "5+");
});

test("initGa4 enforces Consent Mode v2 denied defaults for cookieless operation and dispatches clean events", () => {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  try {
    resetAnalyticsForTests();
    const appendedScripts = [];
    globalThis.window = { dataLayer: [] };
    globalThis.document = {
      head: { appendChild: (node) => appendedScripts.push(node) },
      querySelector: () => null,
      createElement: () => {
        const attrs = {};
        return {
          setAttribute: (k, v) => {
            attrs[k] = v;
          },
          getAttribute: (k) => attrs[k],
        };
      },
    };

    const ok = initGa4("G-TEST998877");
    assert.equal(ok, true);
    assert.equal(appendedScripts.length, 1);
    assert.equal(
      appendedScripts[0].src,
      "https://www.googletagmanager.com/gtag/js?id=G-TEST998877",
    );

    const consentCall = globalThis.window.dataLayer.find((args) => args[0] === "consent");
    assert.ok(consentCall, "Expected consent default call");
    assert.equal(consentCall[1], "default");
    assert.equal(consentCall[2].analytics_storage, "denied");
    assert.equal(consentCall[2].ad_storage, "denied");
    assert.equal(consentCall[2].ad_user_data, "denied");
    assert.equal(consentCall[2].ad_personalization, "denied");

    trackGa4Event("page_view", {
      language: "mr",
      route_key: "borrow",
      page_path: "/mr/before-borrowing/",
      secret_pan: "ABCDE1234F",
    });

    const eventCall = globalThis.window.dataLayer.find((args) => args[0] === "event");
    assert.equal(eventCall[1], "page_view");
    assert.deepEqual(eventCall[2], {
      language: "mr",
      route_key: "borrow",
      page_path: "/mr/before-borrowing/",
    });

    const reportEvent = sanitizeGa4Event("report_issue_share", {
      language: "hi",
      route_key: "rights",
      action_name: "mailto_compose_click",
      outcome_bucket: "broken_function",
      portal_id: "vikassahani17@gmail.com", // email must be scrubbed by SENSITIVE_VALUE_PATTERNS
    });
    assert.deepEqual(reportEvent, {
      eventName: "report_issue_share",
      params: {
        language: "hi",
        route_key: "rights",
        action_name: "mailto_compose_click",
        outcome_bucket: "broken_function",
      },
    });

    // Verify pre-rendered SSR shell script with GTM-KCG6DWX9 avoids injecting a duplicate script tag
    resetAnalyticsForTests();
    const gtmScriptCountBefore = appendedScripts.length;
    globalThis.document.querySelector = (selector) =>
      selector.includes("GTM-KCG6DWX9") ? { src: "https://www.googletagmanager.com/gtm.js?id=GTM-KCG6DWX9" } : null;
    assert.equal(initGa4("GTM-KCG6DWX9"), true);
    assert.equal(appendedScripts.length, gtmScriptCountBefore, "Preloaded GTM script must not duplicate");
  } finally {
    resetAnalyticsForTests();
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
  }
});
