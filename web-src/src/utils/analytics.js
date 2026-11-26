/**
 * Module: analytics.js
 * Purpose: Privacy-first, cookieless Google Analytics 4 (GA4) telemetry helper.
 * Tracks aggregate footfall, clicks, journey completions, and search/AI landing scenarios
 * without ever collecting PII, financial figures, or setting analytics cookies.
 */

export const DEFAULT_GA_TAG_ID = "GTM-KCG6DWX9";
export const MEASUREMENT_ID_PATTERN = /^(G|GT|GTM)-[A-Z0-9]{6,14}$/;
export const GTAG_SCRIPT_ORIGIN = "https://www.googletagmanager.com/gtag/js";
export const GTM_SCRIPT_ORIGIN = "https://www.googletagmanager.com/gtm.js";

export const ALLOWED_GA_EVENTS = Object.freeze([
  "page_view",
  "search_landing_scenario",
  "scenario_select",
  "helper_route_select",
  "language_switch",
  "journey_step_view",
  "tool_interaction",
  "journey_complete",
  "portal_click",
  "helpline_click",
  "listen_audio_play",
  "urgent_help_open",
  "clear_exit_click",
  "summary_print_confirm",
  "footer_trust_click",
  "report_issue_open",
  "report_issue_share",
]);

export const ALLOWED_GA_PARAMS = Object.freeze([
  "page_path",
  "page_title",
  "page_location",
  "language",
  "previous_language",
  "route_key",
  "landing_route_key",
  "scenario_id",
  "journey_id",
  "step_number",
  "step_name",
  "action_name",
  "cost_mode",
  "rate_type",
  "lender_category",
  "urgency_flag",
  "payment_status",
  "strain_level",
  "readiness_status",
  "outcome_bucket",
  "portal_id",
  "helpline_id",
  "referrer_domain",
  "entry_source",
  "helper_choice",
  "obligation_count_bucket",
  "has_clash",
  "has_card",
]);

const SENSITIVE_VALUE_PATTERNS = [
  /[\u20B9$]/, // Currency symbols that could accompany financial figures
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/, // Email addresses
  /\b[6-9]\d{9}\b/, // Indian 10-digit mobile numbers
  /\b\d{4}\s?\d{4}\s?\d{4}\b/, // Aadhaar-like 12-digit pattern
  /\b[A-Z]{5}\d{4}[A-Z]\b/, // PAN card pattern
];

const AI_REFERER_HOSTS = [
  "chatgpt.com",
  "chat.openai.com",
  "perplexity.ai",
  "claude.ai",
  "copilot.microsoft.com",
  "gemini.google.com",
  "you.com",
  "phind.com",
];

const SEARCH_REFERER_HOSTS = [
  "google.",
  "bing.com",
  "duckduckgo.com",
  "search.yahoo.com",
  "search.brave.com",
  "ecosia.org",
  "yandex.",
];

const HELPLINE_NUMBER_ALLOWLIST = new Set([
  "112",
  "1930",
  "14448",
  "1915",
  "14416",
  "18005990019",
  "18008914416",
]);

let initializedMeasurementId = null;

export function isValidMeasurementId(measurementId) {
  return typeof measurementId === "string" && MEASUREMENT_ID_PATTERN.test(measurementId.trim());
}

/**
 * Strips any query parameters or URL fragments so accidental PII in query strings
 * never reaches GA4.
 */
export function buildCleanPageLocation(origin = "https://arthsajag.netlify.app", pathname = "/") {
  const safeOrigin = String(origin || "https://arthsajag.netlify.app").replace(/\/+$/, "");
  const cleanPath = String(pathname || "/").split("?")[0].split("#")[0];
  return `${safeOrigin}${cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`}`;
}

/**
 * Extracts bare domain hostname from document.referrer (discarding search query strings)
 * and classifies traffic source category.
 */
export function classifyReferrerSource(referrerUrl = "") {
  if (!referrerUrl || typeof referrerUrl !== "string") {
    return { referrerDomain: "direct", entrySource: "direct_or_unknown" };
  }
  try {
    const parsed = new URL(referrerUrl);
    if (!["https:", "http:"].includes(parsed.protocol)) {
      return { referrerDomain: "direct", entrySource: "direct_or_unknown" };
    }
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (!host || host === "arthsajag.netlify.app" || host === "arthsajag.in") {
      return { referrerDomain: host || "internal", entrySource: "internal" };
    }
    if (AI_REFERER_HOSTS.some((domain) => host === domain || host.endsWith(`.${domain}`))) {
      return { referrerDomain: host, entrySource: "ai_assistant" };
    }
    if (SEARCH_REFERER_HOSTS.some((prefix) => host === prefix || host.includes(prefix))) {
      return { referrerDomain: host, entrySource: "search_engine" };
    }
    return { referrerDomain: host.slice(0, 60), entrySource: "referral" };
  } catch {
    return { referrerDomain: "direct", entrySource: "direct_or_unknown" };
  }
}

export function bucketObligationCount(count) {
  const num = Number(count) || 0;
  if (num <= 0) return "0";
  if (num <= 2) return "1-2";
  if (num <= 4) return "3-4";
  return "5+";
}

function isSafeParamValue(key, value) {
  if (typeof value === "boolean") return true;
  if (typeof value === "number") {
    return Number.isFinite(value) && key === "step_number" && value >= 1 && value <= 10;
  }
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;

  const maxLen = key === "page_location" || key === "page_title" ? 160 : 80;
  if (trimmed.length > maxLen) return false;

  if (key === "helpline_id" && HELPLINE_NUMBER_ALLOWLIST.has(trimmed)) {
    return true;
  }

  for (const pattern of SENSITIVE_VALUE_PATTERNS) {
    if (pattern.test(trimmed)) {
      return false;
    }
  }
  return true;
}

/**
 * Validates event name and filters parameters strictly to allowlisted Zero-PII tokens.
 */
export function sanitizeGa4Event(eventName, params = {}) {
  if (!ALLOWED_GA_EVENTS.includes(eventName)) {
    throw new Error(`Disallowed GA4 event name: ${String(eventName)}`);
  }

  const sanitized = {};
  if (params && typeof params === "object") {
    for (const [key, rawVal] of Object.entries(params)) {
      if (!ALLOWED_GA_PARAMS.includes(key)) continue;
      if (!isSafeParamValue(key, rawVal)) continue;
      sanitized[key] = typeof rawVal === "string" ? rawVal.trim() : rawVal;
    }
  }
  return { eventName, params: sanitized };
}

export function resolveTagScriptUrl(tagId) {
  const clean = String(tagId || "").trim();
  const baseOrigin = clean.startsWith("GTM-") ? GTM_SCRIPT_ORIGIN : GTAG_SCRIPT_ORIGIN;
  return `${baseOrigin}?id=${encodeURIComponent(clean)}`;
}

/**
 * Loads Google Tag (`gtm.js` / `gtag.js`) lazily with Consent Mode v2 denied defaults so
 * ZERO analytics cookies or ad-personalization signals are stored.
 */
export function initGa4(measurementId) {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  const cleanId = typeof measurementId === "string" ? measurementId.trim() : "";
  if (!isValidMeasurementId(cleanId)) return false;
  if (initializedMeasurementId === cleanId) return true;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  const alreadyConfigured = Boolean(
    document.querySelector(
      `script[data-arthsajag-ga4="true"], script[src*="googletagmanager.com/"][src*="${cleanId}"]`,
    ),
  );

  if (!alreadyConfigured) {
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("set", "allow_google_signals", false);
    window.gtag("set", "allow_ad_personalization_signals", false);
    window.gtag("js", new Date());
    window.gtag("config", cleanId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      anonymize_ip: true,
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = resolveTagScriptUrl(cleanId);
    script.setAttribute("data-arthsajag-ga4", "true");
    document.head.appendChild(script);
  }

  initializedMeasurementId = cleanId;
  return true;
}

/**
 * Emits a sanitized Zero-PII GA4 event if initialized; always validates payload shape first.
 */
export function trackGa4Event(eventName, params = {}, customDispatcher = null) {
  try {
    const cleanPayload = sanitizeGa4Event(eventName, params);
    if (typeof customDispatcher === "function") {
      customDispatcher(cleanPayload.eventName, cleanPayload.params);
      return cleanPayload;
    }
    if (typeof window !== "undefined" && typeof window.gtag === "function" && initializedMeasurementId) {
      window.gtag("event", cleanPayload.eventName, cleanPayload.params);
    }
    return cleanPayload;
  } catch {
    return null;
  }
}

export function resetAnalyticsForTests() {
  initializedMeasurementId = null;
}
