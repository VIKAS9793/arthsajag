import { useEffect, useId, useState } from "react";
import { OFFICIAL_PORTALS } from "../data/rulesPack.js";
import { trackGa4Event } from "../utils/analytics.js";
import {
  calculateFromOfferTerms,
  calculateLoanCost,
  clampNumber,
  evaluateHeadroom,
} from "../utils/aprCalculator.js";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  ExternalLinkIcon,
} from "./ExpressiveIcons.jsx";
import { ListenButton } from "./ListenButton.jsx";
import { SharedDeviceExportGuard } from "./SharedDeviceExportGuard.jsx";
import { SourceCaveatStrip } from "./SourceCaveatStrip.jsx";
import { Tier3VisualBars } from "./Tier3VisualBars.jsx";

function formatMoney(num) {
  return Math.round(Number(num) || 0).toLocaleString("en-IN");
}

export function BorrowSmartCalculator({
  copy,
  lang = "en",
  routeKey = "borrow",
  existingEmis = 0,
  onRecordOutcome,
  onNavigate,
}) {
  const j = copy.journey1;
  const [step, setStep] = useState(0); // 0..3
  const [lenderType, setLenderType] = useState("bank_nbfc");
  const [costMode, setCostMode] = useState("offer"); // 'offer' (In-Hand + Kist) | 'kfs' (Quoted %)

  // Mode A: Tier-3 Mental Model (Cash in hand + Weekly/Fortnightly/Monthly Installment)
  const [sanctionedAmt, setSanctionedAmt] = useState(20000);
  const [inHandCash, setInHandCash] = useState(18500);
  const [kistAmount, setKistAmount] = useState(2000);
  const [kistCount, setKistCount] = useState(12);
  const [kistFreq, setKistFreq] = useState("monthly");

  // Mode B: Bank KFS Quoted %
  const [principal, setPrincipal] = useState(50000);
  const [rate, setRate] = useState(15);
  const [rateType, setRateType] = useState("reducing");
  const [tenureMonths, setTenureMonths] = useState(12);
  const [feePct, setFeePct] = useState(2);
  const [otherFees, setOtherFees] = useState(500);

  const [monthlySurplus, setMonthlySurplus] = useState(15000);
  const [extraExistingEmi, setExtraExistingEmi] = useState(existingEmis);
  const [kfsChecked, setKfsChecked] = useState([false, false, false, false]);
  const [pulseChoice, setPulseChoice] = useState(null);

  useEffect(() => {
    setExtraExistingEmi(existingEmis);
  }, [existingEmis]);

  const sanctionedId = useId();
  const inHandId = useId();
  const kistAmtId = useId();
  const kistCntId = useId();
  const freqId = useId();

  const principalId = useId();
  const rateId = useId();
  const tenureId = useId();
  const feeId = useId();
  const otherId = useId();
  const surplusId = useId();
  const existingId = useId();

  const offerCalc = calculateFromOfferTerms({
    sanctionedAmount: sanctionedAmt,
    inHandCash,
    installmentAmount: kistAmount,
    installmentCount: kistCount,
    frequency: kistFreq,
  });

  const kfsCalc = calculateLoanCost({
    principal,
    annualRate: rate,
    rateType,
    tenureMonths,
    processingFeePercent: feePct,
    otherUpfrontFees: otherFees,
  });

  const activeMonthlyEmi = costMode === "offer" ? offerCalc.monthlyEquivalentEmi : kfsCalc.emi;
  const activeInHand = costMode === "offer" ? offerCalc.inHandCash : kfsCalc.netDisbursed;
  const activeTotalReturned = costMode === "offer" ? offerCalc.totalReturned : kfsCalc.totalEmiPaid;
  const activeExtraCost = costMode === "offer" ? offerCalc.extraCost : kfsCalc.totalOutflowAboveNet;
  const activeTrueApr = costMode === "offer" ? offerCalc.trueAprPercent : kfsCalc.trueAprPercent;

  const isNonMonthlyOffer = costMode === "offer" && kistFreq !== "monthly";
  const primaryTileLabel = isNonMonthlyOffer ? j.installmentLabel : j.emiLabel;
  const primaryTileValue = isNonMonthlyOffer ? offerCalc.installmentAmount : activeMonthlyEmi;
  const primaryTileCountText =
    costMode === "offer"
      ? j.installmentCountFormat
          .replace("{count}", String(offerCalc.installmentCount))
          .replace("{freq}", j.freqOptions[kistFreq])
      : j.installmentCountFormat
          .replace("{count}", String(kfsCalc.tenureMonths))
          .replace("{freq}", j.freqOptions.monthly);

  const headroom = evaluateHeadroom({
    proposedEmi: activeMonthlyEmi,
    monthlyLowSurplus: monthlySurplus,
    existingEmis: extraExistingEmi,
  });

  const toggleKfs = (idx) => {
    setKfsChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const handlePulse = (bucket) => {
    setPulseChoice(bucket);
    trackGa4Event("journey_complete", {
      language: lang,
      route_key: routeKey,
      journey_id: "01",
      outcome_bucket: bucket,
    });
    if (onRecordOutcome) onRecordOutcome(bucket);
  };

  const handleSelectStep = (nextStep) => {
    setStep(nextStep);
    trackGa4Event("journey_step_view", {
      language: lang,
      route_key: routeKey,
      journey_id: "01",
      step_number: nextStep + 1,
      step_name: `step_${nextStep + 1}`,
    });
  };

  const headroomMsg = j.headroomStates[headroom.status]
    .replace("{share}", String(headroom.sharePercent))
    .replace("{buffer}", formatMoney(headroom.remainingBuffer));

  const flatMsg = j.flatAlertBody
    .replace("{rate}", String(kfsCalc.statedAnnualRate))
    .replace("{eqRate}", String(kfsCalc.equivalentReducingRatePercent))
    .replace("{apr}", kfsCalc.trueAprPercent === null ? j.notApplicable : String(kfsCalc.trueAprPercent));

  const unit = j.visualBars.currencyWord;
  const costSpeechSummary = `${j.visualBars.inHand}: ${formatMoney(activeInHand)} ${unit}. ${j.visualBars.totalReturned}: ${formatMoney(activeTotalReturned)} ${unit}. ${j.visualBars.extraPaid}: ${formatMoney(activeExtraCost)} ${unit}.`;

  return (
    <article className="journey-card" id="borrow-smart-tool">
      <header className="journey-card__header">
        <p className="eyebrow-tag">{j.eyebrow}</p>
        <div className="heading-with-listen">
          <h1>{j.title}</h1>
          <ListenButton text={`${j.title}. ${j.subtitle}`} lang={lang} routeKey={routeKey} copy={copy} />
        </div>
        <p className="journey-card__sub">{j.subtitle}</p>
      </header>

      <div className="step-pills no-print" role="tablist" aria-label={j.eyebrow}>
        {j.steps.map((label, idx) => (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={step === idx}
            className={`step-pill ${step === idx ? "is-active" : ""}`}
            onClick={() => handleSelectStep(idx)}
          >
            {idx + 1}. {label}
          </button>
        ))}
      </div>

      {step === 0 && (
        <section aria-label={j.steps[0]}>
          <h2>{j.lenderStepTitle}</h2>
          <div className="choice-stack">
            {j.lenderTypes.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`choice-card ${lenderType === opt.id ? "is-selected" : ""}`}
                aria-pressed={lenderType === opt.id}
                onClick={() => {
                  setLenderType(opt.id);
                  trackGa4Event("tool_interaction", {
                    language: lang,
                    route_key: routeKey,
                    journey_id: "01",
                    lender_category: opt.id,
                    action_name: "select_lender_type",
                  });
                }}
              >
                <strong>{opt.label}</strong>
                <small>{opt.note}</small>
              </button>
            ))}
          </div>

          {lenderType === "unknown" && (
            <div className="notice-box notice-box--amber" role="alert">
              <div className="heading-with-listen">
                <p className="notice-box__title">
                  <span className="status-dot status-dot--amber" aria-hidden="true" />
                  <span>{j.unknownWarningTitle}</span>
                </p>
                <ListenButton text={`${j.unknownWarningTitle}. ${j.unknownWarningBody}`} lang={lang} routeKey={routeKey} copy={copy} compact />
              </div>
              <p>{j.unknownWarningBody}</p>
              <div className="routing-helper__actions no-print">
                <a
                  href={OFFICIAL_PORTALS.RBI_RE_DIR.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-icon-link"
                  onClick={() =>
                    trackGa4Event("portal_click", {
                      language: lang,
                      route_key: routeKey,
                      journey_id: "01",
                      portal_id: "rbi_re_dir",
                    })
                  }
                >
                  <span>{j.portals.rbiCheck}</span>
                  <ExternalLinkIcon size={15} />
                </a>
                <a
                  href={OFFICIAL_PORTALS.RBI_SACHET.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-icon-link"
                  onClick={() =>
                    trackGa4Event("portal_click", {
                      language: lang,
                      route_key: routeKey,
                      journey_id: "01",
                      portal_id: "rbi_sachet",
                    })
                  }
                >
                  <span>{j.portals.sachetReport}</span>
                  <ExternalLinkIcon size={15} />
                </a>
              </div>
            </div>
          )}
        </section>
      )}

      {step === 1 && (
        <section aria-label={j.steps[1]}>
          <div className="field-group">
            <span className="field-label">{j.modeLabel}</span>
            <div className="routing-helper__actions no-print" role="radiogroup" aria-label={j.modeLabel}>
              <button
                type="button"
                role="radio"
                aria-checked={costMode === "offer"}
                className={costMode === "offer" ? "btn-primary" : "btn-secondary"}
                onClick={() => {
                  setCostMode("offer");
                  trackGa4Event("tool_interaction", {
                    language: lang,
                    route_key: routeKey,
                    journey_id: "01",
                    cost_mode: "offer",
                    action_name: "toggle_cost_mode",
                  });
                }}
              >
                {j.modeOfferBtn}
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={costMode === "kfs"}
                className={costMode === "kfs" ? "btn-primary" : "btn-ghost"}
                onClick={() => {
                  setCostMode("kfs");
                  trackGa4Event("tool_interaction", {
                    language: lang,
                    route_key: routeKey,
                    journey_id: "01",
                    cost_mode: "kfs",
                    action_name: "toggle_cost_mode",
                  });
                }}
              >
                {j.modeKfsBtn}
              </button>
            </div>
          </div>

          {costMode === "offer" ? (
            <div className="field-grid">
              <div className="field-group">
                <label htmlFor={sanctionedId}>{j.sanctionedLabel}</label>
                <input
                  id={sanctionedId}
                  type="number"
                  min="500"
                  max="10000000"
                  step="500"
                  value={sanctionedAmt}
                  onChange={(e) => setSanctionedAmt(e.target.value)}
                  onBlur={() => setSanctionedAmt((v) => clampNumber(v, 500, 10000000, 500))}
                />
              </div>

              <div className="field-group">
                <label htmlFor={inHandId}>{j.inHandInputLabel}</label>
                <input
                  id={inHandId}
                  type="number"
                  min="0"
                  max="10000000"
                  step="500"
                  value={inHandCash}
                  onChange={(e) => setInHandCash(e.target.value)}
                  onBlur={() => setInHandCash((v) => clampNumber(v, 0, clampNumber(sanctionedAmt, 500, 10000000, 20000), 0))}
                />
              </div>

              <div className="field-group">
                <label htmlFor={kistAmtId}>{j.kistAmountLabel}</label>
                <input
                  id={kistAmtId}
                  type="number"
                  min="50"
                  max="10000000"
                  step="50"
                  value={kistAmount}
                  onChange={(e) => setKistAmount(e.target.value)}
                  onBlur={() => setKistAmount((v) => clampNumber(v, 50, 10000000, 50))}
                />
              </div>

              <div className="field-group">
                <label htmlFor={kistCntId}>{j.kistCountLabel}</label>
                <input
                  id={kistCntId}
                  type="number"
                  min="1"
                  max="520"
                  step="1"
                  value={kistCount}
                  onChange={(e) => setKistCount(e.target.value)}
                  onBlur={() => setKistCount((v) => Math.round(clampNumber(v, 1, 520, 1)))}
                />
              </div>

              <div className="field-group">
                <label htmlFor={freqId}>{j.freqLabel}</label>
                <select id={freqId} value={kistFreq} onChange={(e) => setKistFreq(e.target.value)}>
                  <option value="monthly">{j.freqOptions.monthly}</option>
                  <option value="fortnightly">{j.freqOptions.fortnightly}</option>
                  <option value="weekly">{j.freqOptions.weekly}</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="field-grid">
              <div className="field-group">
                <label htmlFor={principalId}>{j.principalLabel}</label>
                <input
                  id={principalId}
                  type="number"
                  min="1000"
                  max="10000000"
                  step="1000"
                  value={principal}
                  onChange={(e) => setPrincipal(e.target.value)}
                  onBlur={() => setPrincipal((v) => clampNumber(v, 1000, 10000000, 1000))}
                />
              </div>

              <div className="field-group">
                <label htmlFor={rateId}>{j.rateLabel}</label>
                <input
                  id={rateId}
                  type="number"
                  min="0"
                  max="120"
                  step="0.5"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  onBlur={() => setRate((v) => clampNumber(v, 0, 120, 0))}
                />
              </div>

              <div className="field-group">
                <label htmlFor={tenureId}>{j.tenureLabel}</label>
                <input
                  id={tenureId}
                  type="number"
                  min="1"
                  max="360"
                  step="1"
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(e.target.value)}
                  onBlur={() => setTenureMonths((v) => Math.round(clampNumber(v, 1, 360, 1)))}
                />
              </div>

              <div className="field-group">
                <span className="field-label">{j.rateTypeLabel}</span>
                <div className="routing-helper__actions" role="radiogroup" aria-label={j.rateTypeLabel}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={rateType === "reducing"}
                    className={rateType === "reducing" ? "btn-primary" : "btn-ghost"}
                    onClick={() => {
                      setRateType("reducing");
                      trackGa4Event("tool_interaction", {
                        language: lang,
                        route_key: routeKey,
                        journey_id: "01",
                        rate_type: "reducing",
                        action_name: "toggle_rate_type",
                      });
                    }}
                  >
                    {j.reducingLabel}
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={rateType === "flat"}
                    className={rateType === "flat" ? "btn-primary" : "btn-ghost"}
                    onClick={() => {
                      setRateType("flat");
                      trackGa4Event("tool_interaction", {
                        language: lang,
                        route_key: routeKey,
                        journey_id: "01",
                        rate_type: "flat",
                        action_name: "toggle_rate_type",
                      });
                    }}
                  >
                    {j.flatLabel}
                  </button>
                </div>
              </div>

              <div className="field-group">
                <label htmlFor={feeId}>{j.feeLabel}</label>
                <input
                  id={feeId}
                  type="number"
                  min="0"
                  max="25"
                  step="0.25"
                  value={feePct}
                  onChange={(e) => setFeePct(e.target.value)}
                  onBlur={() => setFeePct((v) => clampNumber(v, 0, 25, 0))}
                />
              </div>

              <div className="field-group">
                <label htmlFor={otherId}>{j.otherFeesLabel}</label>
                <input
                  id={otherId}
                  type="number"
                  min="0"
                  max="500000"
                  step="100"
                  value={otherFees}
                  onChange={(e) => setOtherFees(e.target.value)}
                  onBlur={() => setOtherFees((v) => clampNumber(v, 0, 500000, 0))}
                />
              </div>
            </div>
          )}

          <Tier3VisualBars
            inHand={activeInHand}
            totalReturned={activeTotalReturned}
            extraCost={activeExtraCost}
            labels={j.visualBars}
          />

          <div className="heading-with-listen" style={{ marginBottom: "8px" }}>
            <span className="field-label">{j.visualBars.summaryListenTitle}</span>
            <ListenButton text={costSpeechSummary} lang={lang} routeKey={routeKey} copy={copy} compact />
          </div>

          <div className="metrics-summary-grid">
            <div className="metric-tile metric-tile--primary">
              <span className="metric-tile__label">{primaryTileLabel}</span>
              <span className="metric-tile__value">₹{formatMoney(primaryTileValue)}</span>
              <span className="metric-tile__sub">{primaryTileCountText}</span>
              {isNonMonthlyOffer && (
                <span className="metric-tile__sub" style={{ display: "block", marginTop: "4px" }}>
                  {j.monthlyEquivalentSub.replace("{emi}", formatMoney(activeMonthlyEmi))}
                </span>
              )}
            </div>

            <div className="metric-tile">
              <span className="metric-tile__label">{j.trueAprLabel}</span>
              <span className="metric-tile__value">
                {activeTrueApr === null ? j.notApplicable : `${activeTrueApr}%`}
              </span>
              <span className="metric-tile__sub">
                {costMode === "offer"
                  ? `${j.deductionLossLabel}: ₹${formatMoney(offerCalc.upfrontDeduction)}`
                  : `${j.rateLabel}: ${kfsCalc.statedAnnualRate}%`}
              </span>
            </div>

            <div className="metric-tile">
              <span className="metric-tile__label">{j.netInHandLabel}</span>
              <span className="metric-tile__value">₹{formatMoney(activeInHand)}</span>
              <span className="metric-tile__sub">
                {costMode === "offer"
                  ? `${j.deductionLossLabel}: ₹${formatMoney(offerCalc.upfrontDeduction)}`
                  : `−₹${formatMoney(kfsCalc.totalDeductions)} (${j.deductionsSub})`}
              </span>
            </div>

            <div className="metric-tile">
              <span className="metric-tile__label">{j.extraCostLabel}</span>
              <span className="metric-tile__value">₹{formatMoney(activeExtraCost)}</span>
              <span className="metric-tile__sub">
                {j.totalPaidLabel}: ₹{formatMoney(activeTotalReturned)}
              </span>
            </div>
          </div>

          {costMode === "kfs" && rateType === "flat" && (
            <div className="notice-box notice-box--amber">
              <p className="notice-box__title">
                <span className="status-dot status-dot--amber" aria-hidden="true" />
                <span>{j.flatAlertTitle}</span>
              </p>
              <p>{flatMsg}</p>
            </div>
          )}
        </section>
      )}

      {step === 2 && (
        <section aria-label={j.steps[2]}>
          <div className="field-grid">
            <div className="field-group">
              <label htmlFor={surplusId}>{j.surplusLabel}</label>
              <input
                id={surplusId}
                type="number"
                min="0"
                max="10000000"
                step="500"
                value={monthlySurplus}
                onChange={(e) => setMonthlySurplus(e.target.value)}
                onBlur={() => setMonthlySurplus((v) => clampNumber(v, 0, 10000000, 0))}
              />
            </div>

            <div className="field-group">
              <label htmlFor={existingId}>{j.existingEmiLabel}</label>
              <input
                id={existingId}
                type="number"
                min="0"
                max="10000000"
                step="500"
                value={extraExistingEmi}
                onChange={(e) => setExtraExistingEmi(e.target.value)}
                onBlur={() => setExtraExistingEmi((v) => clampNumber(v, 0, 10000000, 0))}
              />
            </div>
          </div>

          <div
            className={`notice-box ${
              headroom.status === "comfortable" ? "notice-box--leaf" : "notice-box--amber"
            }`}
          >
            <div className="heading-with-listen">
              <p className="notice-box__title">
                <span
                  className={`status-dot ${
                    headroom.status === "comfortable" ? "status-dot--leaf" : "status-dot--amber"
                  }`}
                  aria-hidden="true"
                />
                <span>{j.headroomTitle}</span>
              </p>
              <ListenButton text={headroomMsg} lang={lang} routeKey={routeKey} copy={copy} compact />
            </div>
            <p>{headroomMsg}</p>
          </div>
        </section>
      )}

      {step === 3 && (
        <section aria-label={j.steps[3]}>
          <div className="checklist-box">
            <div className="heading-with-listen" style={{ marginBottom: "10px" }}>
              <h3>{j.kfsChecklistTitle}</h3>
              <ListenButton text={`${j.kfsChecklistTitle}. ${j.kfsItems.join(" ")}`} lang={lang} routeKey={routeKey} copy={copy} compact />
            </div>
            <div className="checklist-items">
              {j.kfsItems.map((text, idx) => (
                <label className="check-row" key={idx}>
                  <input
                    type="checkbox"
                    checked={kfsChecked[idx]}
                    onChange={() => toggleKfs(idx)}
                  />
                  <span>{text}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="notice-box no-print">
            <p className="notice-box__title">{j.pulsePrompt}</p>
            <div className="routing-helper__actions">
              <button
                type="button"
                className={pulseChoice === "paused_or_rechecked_loan" ? "btn-primary" : "btn-secondary"}
                aria-pressed={pulseChoice === "paused_or_rechecked_loan"}
                onClick={() => handlePulse("paused_or_rechecked_loan")}
              >
                {j.pulsePause}
              </button>
              <button
                type="button"
                className={pulseChoice === "proceeding_cost_clear" ? "btn-primary" : "btn-ghost"}
                aria-pressed={pulseChoice === "proceeding_cost_clear"}
                onClick={() => handlePulse("proceeding_cost_clear")}
              >
                {j.pulseClear}
              </button>
            </div>
            {pulseChoice && <p className="metric-tile__sub">{j.pulseSavedNote}</p>}
          </div>

          <SharedDeviceExportGuard copy={copy} lang={lang} routeKey={routeKey} />
        </section>
      )}

      <div className="journey-footer-nav no-print">
        <button
          type="button"
          className="btn-ghost"
          disabled={step === 0}
          onClick={() => handleSelectStep(Math.max(0, step - 1))}
        >
          <ArrowBackIcon size={17} />
          <span>{copy.common.prevStep}</span>
        </button>
        <span>
          {copy.common.stepLabel} {step + 1} {copy.common.ofLabel} {j.steps.length}
        </span>
        {step === j.steps.length - 1 ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigate?.("home")}
          >
            <span>{copy.common.backToSituations}</span>
            <ArrowForwardIcon size={17} />
          </button>
        ) : (
          <button
            type="button"
            className="btn-primary"
            onClick={() => handleSelectStep(Math.min(j.steps.length - 1, step + 1))}
          >
            <span>{copy.common.nextStep}</span>
            <ArrowForwardIcon size={17} />
          </button>
        )}
      </div>

      <SourceCaveatStrip
        ruleId="kfs_apr"
        copy={copy}
        lang={lang}
        sourceOverride={j.sourceText}
        caveatOverride={j.caveatText}
        onNavigate={onNavigate}
      />

      <section className="crawlable-reference-box" aria-label={j.staticGuideTitle}>
        <h2>{j.staticGuideTitle}</h2>
        <ul>
          {j.staticGuidePoints.map((pt, idx) => (
            <li key={idx}>{pt}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}
