/**
 * Module: grievanceRouter.js
 * Purpose: Deterministic applicability triage and RB-IOS 2026 maintainability engine.
 *          Prevents misrouting illegal loan apps, court/SARFAESI notices, or non-RE loans
 *          into generic 30-day Bank GRO loops, and checks CMS preconditions before escalation.
 */

import { OFFICIAL_PORTALS } from "../data/rulesPack.js";
import { clampNumber } from "./aprCalculator.js";

export const LENDER_CATEGORIES = Object.freeze({
  BANK_NBFC_CARD: "bank_nbfc_card",
  REGULATED_DLA: "regulated_dla",
  UNREGISTERED_APP: "unregistered_app",
  MFI_COOP_INFORMAL: "mfi_coop_informal",
});

export const URGENCY_FLAGS = Object.freeze({
  NONE: "none",
  BLACKMAIL_CONTACTS: "blackmail_contacts",
  PHYSICAL_THREAT_OR_POLICE_IMPERSONATION: "physical_threat",
  COURT_DRT_SARFAESI_NOTICE: "court_sarfaesi",
});

/**
 * Step 1: Mandatory Applicability Gate before displaying generic RBI recovery/grievance rules.
 * Safety-first ordering: physical threats/court notices and illegal-app extortion always take priority;
 * unknown or missing lender categories fail-safe into scoped abstention rather than assuming RBI RE scope.
 */
export function evaluateApplicability({ lenderCategory, urgencyFlag = URGENCY_FLAGS.NONE } = {}) {
  if (
    urgencyFlag === URGENCY_FLAGS.PHYSICAL_THREAT_OR_POLICE_IMPERSONATION ||
    urgencyFlag === URGENCY_FLAGS.COURT_DRT_SARFAESI_NOTICE
  ) {
    const isPhysicalThreat = urgencyFlag === URGENCY_FLAGS.PHYSICAL_THREAT_OR_POLICE_IMPERSONATION;
    const portals = isPhysicalThreat
      ? [OFFICIAL_PORTALS.POLICE_EMERGENCY, OFFICIAL_PORTALS.NALSA]
      : [OFFICIAL_PORTALS.NALSA, OFFICIAL_PORTALS.RBI_FLC];
    if (lenderCategory === LENDER_CATEGORIES.UNREGISTERED_APP) {
      portals.push(OFFICIAL_PORTALS.CYBERCRIME);
    }
    return {
      routeId: "LEGAL_SAFETY_EXIT",
      inRbiOmbudsmanScope: false,
      severity: "urgent_legal",
      primaryPortals: portals,
      supportPortals: [OFFICIAL_PORTALS.TELE_MANAS, OFFICIAL_PORTALS.KIRAN],
    };
  }

  if (urgencyFlag === URGENCY_FLAGS.BLACKMAIL_CONTACTS || lenderCategory === LENDER_CATEGORIES.UNREGISTERED_APP) {
    return {
      routeId: "ILLEGAL_APP_EXIT",
      inRbiOmbudsmanScope: false,
      severity: "urgent_safety",
      primaryPortals: [
        OFFICIAL_PORTALS.CYBERCRIME,
        OFFICIAL_PORTALS.SANCHAR_CHAKSHU,
        OFFICIAL_PORTALS.RBI_SACHET,
      ],
      supportPortals: [OFFICIAL_PORTALS.TELE_MANAS, OFFICIAL_PORTALS.KIRAN],
    };
  }

  if (
    lenderCategory === LENDER_CATEGORIES.BANK_NBFC_CARD ||
    lenderCategory === LENDER_CATEGORIES.REGULATED_DLA
  ) {
    return {
      routeId: "RBI_REGULATED_IN_SCOPE",
      inRbiOmbudsmanScope: true,
      severity: "standard_regulated",
      primaryPortals: [OFFICIAL_PORTALS.RBI_CMS, OFFICIAL_PORTALS.NCH],
      supportPortals: [OFFICIAL_PORTALS.RBI_FLC, OFFICIAL_PORTALS.TELE_MANAS],
    };
  }

  return {
    routeId: "SCOPED_NON_RE_EXIT",
    inRbiOmbudsmanScope: false,
    severity: "scoped_caveat",
    primaryPortals: [OFFICIAL_PORTALS.NCH, OFFICIAL_PORTALS.RBI_FLC, OFFICIAL_PORTALS.NALSA],
    supportPortals: [OFFICIAL_PORTALS.TELE_MANAS],
  };
}

/**
 * Step 2: RB-IOS 2026 Maintainability Pre-Check (Addresses 109,946 non-maintainable CMS rejections).
 */
export function evaluateMaintainability({
  groFiledInWriting = false,
  daysSinceGro = 0,
  gotUnsatisfactoryReply = false,
  within90DaysOfReplyOrExpiry = true,
  parallelCourtOrArbitration = false,
} = {}) {
  if (parallelCourtOrArbitration) {
    return {
      status: "NOT_MAINTAINABLE_SUB_JUDICE",
      readyForCms: false,
      daysRemaining: 0,
      recommendedPortals: [OFFICIAL_PORTALS.NALSA, OFFICIAL_PORTALS.RBI_FLC],
    };
  }

  if (!groFiledInWriting) {
    return {
      status: "STEP_1_LENDER_GRO",
      readyForCms: false,
      daysRemaining: 30,
      recommendedPortals: [OFFICIAL_PORTALS.NCH],
    };
  }

  const parsedDays = Math.round(clampNumber(daysSinceGro, 0, 3650, 0));
  if (!gotUnsatisfactoryReply && parsedDays < 30) {
    return {
      status: "WAIT_FOR_30_DAY_WINDOW",
      readyForCms: false,
      daysRemaining: 30 - parsedDays,
      recommendedPortals: [OFFICIAL_PORTALS.NCH],
    };
  }

  if (!within90DaysOfReplyOrExpiry) {
    return {
      status: "TIME_BAR_CAUTION_RB_IOS_2026",
      readyForCms: false,
      daysRemaining: 0,
      recommendedPortals: [OFFICIAL_PORTALS.NCH, OFFICIAL_PORTALS.NALSA, OFFICIAL_PORTALS.RBI_FLC],
    };
  }

  return {
    status: "READY_FOR_RBI_CMS",
    readyForCms: true,
    daysRemaining: 0,
    recommendedPortals: [OFFICIAL_PORTALS.RBI_CMS, OFFICIAL_PORTALS.NCH],
  };
}
