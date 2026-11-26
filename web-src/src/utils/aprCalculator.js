/**
 * Module: aprCalculator.js
 * Purpose: Pure deterministic financial calculations aligned with RBI Key Facts Statement (KFS)
 *          Annex A IRR methodology, Tier-3 In-Hand + Weekly/Fortnightly/Monthly Kist offer check,
 *          flexible household cash-flow headroom, and circular month-boundary clash detection.
 * Security: Strictly clamps all numeric inputs to prevent NaN, Infinity, or division errors.
 */

export function clampNumber(value, min, max, fallback = min) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export const INSTALLMENT_FREQUENCIES = Object.freeze({
  monthly: 12,
  fortnightly: 26,
  weekly: 52,
});

/**
 * Solves periodic IRR r where PV(installment, r, count) == netDisbursed using monotonic bisection.
 * Annualized nominal KFS APR (%) = r * periodsPerYear * 100.
 */
export function solvePeriodicIrr(netDisbursed, installmentAmount, installmentCount) {
  const pv = clampNumber(netDisbursed, 1, 1e9, 1);
  const pmt = clampNumber(installmentAmount, 0, 1e9, 0);
  const n = Math.round(clampNumber(installmentCount, 1, 1200, 1));

  const totalPaid = pmt * n;
  if (totalPaid <= pv || pmt === 0) {
    return 0;
  }

  const pvAtRate = (r) => {
    if (r === 0) return pmt * n;
    return pmt * ((1 - Math.pow(1 + r, -n)) / r);
  };

  let low = 0;
  let high = 1.0;
  while (pvAtRate(high) > pv && high < 1000) {
    high *= 2;
  }

  for (let iter = 0; iter < 90; iter += 1) {
    const mid = (low + high) / 2;
    const estimate = pvAtRate(mid);
    if (Math.abs(estimate - pv) < 1e-7) {
      return mid;
    }
    if (estimate > pv) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return (low + high) / 2;
}

export function solveMonthlyIrr(netDisbursed, monthlyEmi, tenureMonths) {
  return solvePeriodicIrr(netDisbursed, monthlyEmi, tenureMonths);
}

/**
 * Tier-3 Mental Model Reverse Offer Solver:
 * Takes the 3 concrete facts a borrower knows—Sanctioned amount, Cash actually landed in hand,
 * and Weekly/Fortnightly/Monthly kist × count—and returns extra rupees paid, deduction loss,
 * monthly-equivalent burden, and true annualized IRR APR (%).
 */
export function calculateFromOfferTerms({
  sanctionedAmount,
  inHandCash,
  installmentAmount,
  installmentCount,
  frequency = "monthly",
}) {
  const periodsPerYear = Object.hasOwn(INSTALLMENT_FREQUENCIES, frequency)
    ? INSTALLMENT_FREQUENCIES[frequency]
    : 12;

  const sanctioned = clampNumber(sanctionedAmount, 500, 10000000, 20000);
  const inHand = clampNumber(inHandCash, 0, sanctioned, sanctioned);
  const kist = clampNumber(installmentAmount, 50, 10000000, 500);
  const count = Math.round(clampNumber(installmentCount, 1, 520, 12));

  const upfrontDeduction = Math.max(0, sanctioned - inHand);
  const totalReturned = kist * count;
  const extraCost = Math.max(0, totalReturned - inHand);
  const monthlyEquivalentEmi = (kist * periodsPerYear) / 12;

  const invalidCashInHand = inHand <= 0;
  const periodicRate = invalidCashInHand ? null : solvePeriodicIrr(inHand, kist, count);
  const trueAprPercent =
    periodicRate === null ? null : Number((periodicRate * periodsPerYear * 100).toFixed(2));

  return {
    sanctionedAmount: sanctioned,
    inHandCash: inHand,
    upfrontDeduction,
    installmentAmount: kist,
    installmentCount: count,
    frequency,
    periodsPerYear,
    monthlyEquivalentEmi,
    totalReturned,
    extraCost,
    trueAprPercent,
    invalidCashInHand,
  };
}

/**
 * Computes full transparent KFS cost breakdown from quoted interest & fee %.
 */
export function calculateLoanCost({
  principal,
  annualRate,
  rateType = "reducing",
  tenureMonths,
  processingFeePercent = 0,
  otherUpfrontFees = 0,
}) {
  const P = clampNumber(principal, 1000, 10000000, 50000);
  const statedAnnualRate = clampNumber(annualRate, 0, 120, 14);
  const n = Math.round(clampNumber(tenureMonths, 1, 360, 12));
  const feePct = clampNumber(processingFeePercent, 0, 25, 0);
  const otherFees = clampNumber(otherUpfrontFees, 0, 500000, 0);

  let emi = 0;
  let totalInterest = 0;

  if (rateType === "flat") {
    totalInterest = P * (statedAnnualRate / 100) * (n / 12);
    emi = (P + totalInterest) / n;
  } else {
    const monthlyRate = statedAnnualRate / 12 / 100;
    if (monthlyRate === 0) {
      emi = P / n;
      totalInterest = 0;
    } else {
      const factor = Math.pow(1 + monthlyRate, n);
      emi = (P * monthlyRate * factor) / (factor - 1);
      totalInterest = emi * n - P;
    }
  }

  const processingFee = (P * feePct) / 100;
  const gstOnFee = processingFee * 0.18;
  const totalDeductions = processingFee + gstOnFee + otherFees;
  const netDisbursed = Math.max(0, P - totalDeductions);
  const deductionsExceedPrincipal = netDisbursed <= 0;
  const totalEmiPaid = emi * n;
  const totalOutflowAboveNet = Math.max(0, totalEmiPaid - netDisbursed);

  const monthlyEquivalentReducing = solvePeriodicIrr(P, emi, n);
  const equivalentReducingRatePercent = Number((monthlyEquivalentReducing * 12 * 100).toFixed(2));

  const monthlyApr = deductionsExceedPrincipal ? null : solvePeriodicIrr(netDisbursed, emi, n);
  const trueAprPercent = monthlyApr === null ? null : Number((monthlyApr * 12 * 100).toFixed(2));

  return {
    sanctionedPrincipal: P,
    statedAnnualRate,
    rateType,
    tenureMonths: n,
    emi,
    totalInterest,
    processingFee,
    gstOnFee,
    otherFees,
    totalDeductions,
    netDisbursed,
    deductionsExceedPrincipal,
    totalEmiPaid,
    totalOutflowAboveNet,
    equivalentReducingRatePercent,
    trueAprPercent,
  };
}

/**
 * Evaluates flexible household headroom without assuming a fixed salaried paystub.
 */
export function evaluateHeadroom({ proposedEmi, monthlyLowSurplus, existingEmis = 0 }) {
  const emi = clampNumber(proposedEmi, 0, 10000000, 0);
  const existing = clampNumber(existingEmis, 0, 10000000, 0);
  const surplus = clampNumber(monthlyLowSurplus, 0, 10000000, 0);

  if (surplus <= 0) {
    return {
      status: "strained",
      combinedEmi: emi + existing,
      remainingBuffer: -(emi + existing),
      sharePercent: 100,
    };
  }

  const combinedEmi = emi + existing;
  const remainingBuffer = surplus - combinedEmi;
  const sharePercent = Math.round((combinedEmi / surplus) * 100);

  let status = "comfortable";
  if (combinedEmi > surplus * 0.75 || remainingBuffer < 1500) {
    status = "strained";
  } else if (combinedEmi > surplus * 0.45) {
    status = "tight";
  }

  return {
    status,
    combinedEmi,
    remainingBuffer,
    sharePercent,
  };
}

/**
 * Detects EMI due-date clusters within `windowDays` across a 30/31-day monthly cycle,
 * catching month-end wrap-around pairs (e.g. 30th and 2nd = 2 days apart, 31st and 1st = 1 day apart).
 */
export function detectDueDateClashes(obligations, windowDays = 3) {
  if (!Array.isArray(obligations) || obligations.length < 2) return [];

  const normalized = obligations
    .map((o, idx) => ({
      ...o,
      _idx: idx,
      dueDay: Math.round(clampNumber(o.dueDay, 1, 31, 1)),
      emi: clampNumber(o.emi, 0, 10000000, 0),
    }))
    .sort((a, b) => a.dueDay - b.dueDay);

  const clashes = [];
  for (let i = 0; i < normalized.length; i += 1) {
    const nextIndex = (i + 1) % normalized.length;
    if (i === nextIndex) continue;

    const current = normalized[i];
    const next = normalized[nextIndex];
    const isWrap = i === normalized.length - 1;
    const cycleDays = Math.max(30, current.dueDay);
    const rawDiff = isWrap ? cycleDays - current.dueDay + next.dueDay : next.dueDay - current.dueDay;
    const distance = Math.max(0, rawDiff);

    if (distance <= windowDays) {
      clashes.push({
        first: current,
        second: next,
        gapDays: distance,
        isMonthWrap: isWrap,
        combinedEmi: current.emi + next.emi,
      });
    }
  }

  return clashes;
}
