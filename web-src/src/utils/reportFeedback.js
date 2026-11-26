/**
 * Pure, Zero-PII helpers for composing developer bug, broken-function,
 * inappropriate-content, and rule-correction feedback emails via `mailto:`
 * or clipboard copy (works 100% online and offline, zero external API keys).
 */
import { buildPath } from "../data/routes.js";

export const DEVELOPER_EMAIL = "vikassahani17@gmail.com";

export const REPORT_CATEGORIES = Object.freeze([
  "broken_function",
  "inappropriate_or_misleading",
  "rule_or_translation_error",
  "general_feedback",
]);

const MAX_NOTE_CHARS = 700;

/**
 * Redacts accidental personal/KYC patterns (10-digit mobile numbers, 12-digit Aadhaar,
 * 10-char PAN) and truncates safely so `mailto:` URIs work across Android/iOS/desktop clients.
 */
export function sanitizeReportNote(rawNote = "", maxLen = MAX_NOTE_CHARS) {
  if (typeof rawNote !== "string") return "";
  const redacted = rawNote
    .replace(/\r\n/g, "\n")
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, "[REDACTED]")
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, "[REDACTED]")
    .replace(/\b[6-9]\d{9}\b/g, "[REDACTED]")
    .trim();

  if (redacted.length <= maxLen) return redacted;
  return `${redacted.slice(0, Math.max(0, maxLen - 3)).trimEnd()}...`;
}

/**
 * Collects strictly non-PII technical environment summary for bug reproduction
 * without recording IP, query params, typed calculator figures, or identity data.
 */
export function collectSafeTechnicalContext({ lang = "en", routeKey = "home" } = {}) {
  const pagePath = buildPath(lang, routeKey);
  if (typeof window === "undefined") {
    return {
      pagePath,
      lang,
      routeKey,
      onlineStatus: "unknown",
      speechReady: "unknown",
      viewport: "ssr",
    };
  }

  const onlineStatus =
    typeof navigator !== "undefined" && navigator.onLine === false ? "offline" : "online";
  const speechReady =
    "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function"
      ? "yes"
      : "no";
  const width = Number(window.innerWidth) || 0;
  const viewport = width > 0 ? (width <= 480 ? "mobile" : width <= 960 ? "tablet" : "desktop") : "unknown";

  return {
    pagePath,
    lang,
    routeKey,
    onlineStatus,
    speechReady,
    viewport,
  };
}

/**
 * Composes subject, plain-text email body, URI-encoded `mailto:` link, and
 * full copyable email bundle addressed to DEVELOPER_EMAIL.
 */
export function buildDeveloperReportContent({
  category = "broken_function",
  categoryLabel = "Broken feature or error",
  areaLabel = "",
  details = "",
  lang = "en",
  routeKey = "home",
  techContext = null,
} = {}) {
  const safeCategory = REPORT_CATEGORIES.includes(category) ? category : "general_feedback";
  const cleanCategoryLabel = String(categoryLabel || safeCategory).trim().slice(0, 80);
  const cleanArea = sanitizeReportNote(areaLabel, 100);
  const cleanDetails = sanitizeReportNote(details, MAX_NOTE_CHARS);
  const ctx = techContext || collectSafeTechnicalContext({ lang, routeKey });

  const subject = `[ArthSajag Report] ${cleanCategoryLabel} (${String(lang).toUpperCase()} / ${ctx.routeKey || routeKey})`;

  const lines = [
    `Report Type: ${cleanCategoryLabel} (${safeCategory})`,
    `Page Route: ${ctx.pagePath || buildPath(lang, routeKey)}`,
    cleanArea ? `Affected Function / Area: ${cleanArea}` : null,
    "",
    "Observed Issue / Details (no personal data):",
    cleanDetails || "[Please describe what went wrong or looked misleading here]",
    "",
    "--- Technical Context (Non-PII) ---",
    `Language: ${ctx.lang || lang} | Mode: ${ctx.onlineStatus} | Viewport: ${ctx.viewport} | Web Speech: ${ctx.speechReady}`,
  ].filter((line) => line !== null);

  const body = lines.join("\n");
  const mailtoHref = `mailto:${DEVELOPER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const clipboardBundle = `To: ${DEVELOPER_EMAIL}\nSubject: ${subject}\n\n${body}`;

  return {
    to: DEVELOPER_EMAIL,
    subject,
    body,
    mailtoHref,
    clipboardBundle,
  };
}
