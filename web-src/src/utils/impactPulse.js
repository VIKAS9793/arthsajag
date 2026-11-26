/**
 * Module: impactPulse.js
 * Purpose: Strictly Zero-PII, ephemeral in-memory behavioral and crisis-diversion outcome signal
 *          validator & session counter (Implements FR-02, SD-04, SD-05 under Risk R18).
 * Guarantee: Rejects free text, numeric rupee values, lender names, phone numbers, or any PII.
 *            Never persists to persistent browser storage, cookies, or external servers.
 */

export const ALLOWED_JOURNEYS = Object.freeze([
  "borrow_smart",
  "manage_credit",
  "pressure_support",
  "recovery_grievance",
]);

export const ALLOWED_OUTCOME_BUCKETS = Object.freeze([
  "paused_or_rechecked_loan",
  "proceeding_cost_clear",
  "aligned_due_date_or_checked_cic",
  "prepared_hardship_draft",
  "diverted_to_official_route",
  "opened_crisis_helpline",
]);

export function recordEphemeralOutcome(currentLog, signal) {
  if (!signal || typeof signal !== "object") {
    throw new Error("Invalid zero-PII outcome signal");
  }

  const { journeyId, outcomeBucket } = signal;
  if (!ALLOWED_JOURNEYS.includes(journeyId) || !ALLOWED_OUTCOME_BUCKETS.includes(outcomeBucket)) {
    throw new Error("Invalid zero-PII outcome signal");
  }

  const next = Array.isArray(currentLog) ? [...currentLog] : [];
  const alreadyRecorded = next.some(
    (entry) => entry.journeyId === journeyId && entry.outcomeBucket === outcomeBucket,
  );
  if (!alreadyRecorded) {
    next.push({ journeyId, outcomeBucket });
  }
  return next;
}
