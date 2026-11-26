/**
 * Module: rulesPack.js
 * Purpose: Versioned regulatory metadata registry, official Indian portal directory,
 *          and date-aware staleness checks (protecting against silent rule drift
 *          ahead of 1 January 2027 RBI Responsible Business Conduct amendments).
 */

export const RULES_PACK_VERSION = "2026.11.25-v0.2";

export const OFFICIAL_PORTALS = Object.freeze({
  RBI_CMS: Object.freeze({
    id: "rbi_cms",
    label: "RBI Integrated Ombudsman (CMS)",
    url: "https://cms.rbi.org.in",
    helpline: "14448",
    scope: "RBI-regulated Banks, NBFCs, Credit Cards & Registered DLAs",
  }),
  RBI_SACHET: Object.freeze({
    id: "rbi_sachet",
    label: "RBI Sachet Portal",
    url: "https://sachet.rbi.org.in",
    scope: "Unregistered / unauthorized digital lending apps & illegal entities",
  }),
  SANCHAR_CHAKSHU: Object.freeze({
    id: "sanchar_chakshu",
    label: "Sanchar Saathi Chakshu",
    url: "https://sancharsaathi.gov.in",
    scope: "Report fraud/harassing calls, SMS, and WhatsApp numbers",
  }),
  CYBERCRIME: Object.freeze({
    id: "cybercrime",
    label: "National Cyber Crime Portal",
    url: "https://cybercrime.gov.in",
    helpline: "1930",
    scope: "Fake loan app extortion, morphed-photo blackmail & cyber financial fraud",
  }),
  NCH: Object.freeze({
    id: "nch",
    label: "National Consumer Helpline (NCH)",
    url: "https://consumerhelpline.gov.in",
    helpline: "1915",
    scope: "Pre-litigation consumer grievance registration & docket tracking",
  }),
  NALSA: Object.freeze({
    id: "nalsa",
    label: "NALSA / District Legal Services (Free Legal Aid)",
    url: "https://nalsa.gov.in/legal-aid/",
    scope: "Free legal aid for eligible citizens facing court/DRT/SARFAESI notices",
  }),
  RBI_FLC: Object.freeze({
    id: "rbi_flc",
    label: "RBI Financial Literacy Centres (FLC / CFL)",
    url: "https://www.rbi.org.in/FinancialEducation/FLCs_CFLs_Details.aspx",
    scope: "RBI Financial Literacy Centres & community Centres for Financial Literacy",
  }),
  RBI_RE_DIR: Object.freeze({
    id: "rbi_re_dir",
    label: "Reserve Bank of India (RBI) Official Site",
    url: "https://www.rbi.org.in",
    scope: "Verify regulated Bank / NBFC entities on official RBI site",
  }),
  TELE_MANAS: Object.freeze({
    id: "tele_manas",
    label: "Tele-MANAS Mental Health Helpline",
    helpline: "14416",
    altHelpline: "1800-891-4416",
    scope: "24/7 free Govt of India mental health support",
  }),
  KIRAN: Object.freeze({
    id: "kiran",
    label: "KIRAN Mental Health Helpline",
    helpline: "1800-599-0019",
    scope: "24/7 toll-free mental health distress helpline (13 languages)",
  }),
  POLICE_EMERGENCY: Object.freeze({
    id: "police_112",
    label: "Emergency Police Helpline",
    helpline: "112",
    scope: "Immediate physical safety threat or criminal intimidation",
  }),
});

export const CIC_PORTALS = Object.freeze([
  Object.freeze({ id: "cibil", name: "TransUnion CIBIL", url: "https://www.cibil.com/freecibilscore" }),
  Object.freeze({ id: "experian", name: "Experian India", url: "https://www.experian.in/consumer/free-credit-report" }),
  Object.freeze({ id: "equifax", name: "Equifax India", url: "https://www.equifax.co.in" }),
  Object.freeze({ id: "crif", name: "CRIF High Mark", url: "https://www.crifhighmark.com" }),
]);

export const RULES_METADATA = Object.freeze({
  kfs_apr: Object.freeze({
    id: "kfs_apr",
    issuingAuthority: "Reserve Bank of India (RBI)",
    citation: "RBI Key Facts Statement (KFS) & Digital Lending Directions, 2025",
    entityScope: "Commercial Banks, Co-operative Banks, and RBI-regulated NBFCs / DLAs",
    productScope: "Retail & MSME Term Loans, Unsecured Personal Loans",
    effectiveFrom: "2024-10-01",
    effectiveTo: null,
    lastVerifiedDate: "2026-11-25",
    officialUrl: "https://www.rbi.org.in",
    exceptions: "Actual APR in lender KFS governs the contract; informal credit is outside scope.",
  }),
  cic_free_report: Object.freeze({
    id: "cic_free_report",
    issuingAuthority: "Reserve Bank of India (RBI)",
    citation: "RBI Master Direction on Credit Information Reporting & Free Full Credit Report",
    entityScope: "4 RBI-licensed Credit Information Companies (CIBIL, Experian, Equifax, CRIF)",
    productScope: "All reported credit accounts",
    effectiveFrom: "2017-01-01",
    effectiveTo: null,
    lastVerifiedDate: "2026-11-25",
    officialUrl: "https://www.rbi.org.in",
    exceptions: "1 free Full Credit Report per calendar year directly from each bureau.",
  }),
  recovery_conduct: Object.freeze({
    id: "recovery_conduct",
    issuingAuthority: "Reserve Bank of India (RBI)",
    citation: "RBI Master Circular / Directions on Recovery Agents & Responsible Business Conduct",
    entityScope: "RBI-regulated Banks, NBFCs, and their outsourced recovery agencies",
    productScope: "Unsecured personal loans and credit cards",
    effectiveFrom: "2022-08-12",
    effectiveTo: "2026-12-31",
    amendmentNoteDate: "2027-01-01",
    lastVerifiedDate: "2026-11-25",
    officialUrl: "https://www.rbi.org.in",
    exceptions: "2026 RBI Responsible Business Conduct amendments take effect 1 Jan 2027. Protections regulate conduct and do not extinguish lawful debt.",
  }),
  rb_ios_grievance: Object.freeze({
    id: "rb_ios_grievance",
    issuingAuthority: "Reserve Bank of India (RBI)",
    citation: "Reserve Bank – Integrated Ombudsman Scheme (RB-IOS) 2026 Framework",
    entityScope: "Covered RBI-regulated Entities (Banks, eligible NBFCs)",
    productScope: "Service deficiencies, unauthorized charges, recovery misconduct, CIC errors",
    effectiveFrom: "2026-01-01",
    effectiveTo: null,
    lastVerifiedDate: "2026-11-25",
    officialUrl: "https://cms.rbi.org.in",
    exceptions: "Requires 30-day first-resort complaint to RE, filing within 90 days (under RB-IOS 2026), and no parallel court/DRT/arbitration proceeding.",
  }),
});

/**
 * Evaluates whether any bundled rule has passed its verified `effectiveTo` window
 * (e.g. device clock on/after 1 Jan 2027 for Responsible Business Conduct updates).
 */
export function checkRuleFreshness(ruleId, referenceDate = new Date()) {
  const rule = RULES_METADATA[ruleId];
  if (!rule) return { isStale: false, lastVerifiedDate: "2026-11-25" };

  if (!rule.effectiveTo) {
    return {
      isStale: false,
      lastVerifiedDate: rule.lastVerifiedDate,
      amendmentNoteDate: rule.amendmentNoteDate || null,
    };
  }

  const safeDate =
    referenceDate instanceof Date && Number.isFinite(referenceDate.getTime())
      ? referenceDate
      : new Date();
  const expiry = new Date(`${rule.effectiveTo}T23:59:59+05:30`);

  return {
    isStale: safeDate.getTime() > expiry.getTime(),
    lastVerifiedDate: rule.lastVerifiedDate,
    effectiveTo: rule.effectiveTo,
    amendmentNoteDate: rule.amendmentNoteDate || null,
  };
}
