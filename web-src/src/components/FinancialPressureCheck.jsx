import { useEffect, useState } from "react";
import { trackGa4Event } from "../utils/analytics.js";
import {
  ArrowForwardIcon,
  BankBuildingIcon,
  CheckCircleIcon,
  CopyDraftIcon,
  EmergencyShieldIcon,
} from "./ExpressiveIcons.jsx";
import { ListenButton } from "./ListenButton.jsx";
import { SharedDeviceExportGuard } from "./SharedDeviceExportGuard.jsx";
import { SourceCaveatStrip } from "./SourceCaveatStrip.jsx";

function formatMoney(num) {
  return Math.round(Number(num) || 0).toLocaleString("en-IN");
}

export function FinancialPressureCheck({
  copy,
  lang = "en",
  routeKey = "pressure",
  obligations = [],
  onGoToRights,
  onOpenUrgent,
  onRecordOutcome,
  onNavigate,
}) {
  const j = copy.journey3;
  const [paymentStatus, setPaymentStatus] = useState("current"); // 'current' | 'at_risk'
  const [answers, setAnswers] = useState({
    savings: null,
    borrowNew: null,
    cutEssentials: null,
    dateAnxiety: null,
  });
  const [draftText, setDraftText] = useState(j.draftBody);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDraftText(j.draftBody);
  }, [j.draftBody]);

  const computeLevel = (ansMap, status) => {
    const count = Object.values(ansMap).filter((v) => v === true).length;
    if (ansMap.borrowNew === true || count >= 3 || status === "at_risk") return "high";
    if (count >= 1) return "early";
    return "none";
  };

  const setToggle = (key, value) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    trackGa4Event("tool_interaction", {
      language: lang,
      route_key: routeKey,
      journey_id: "03",
      action_name: `strain_${key}_${value ? "yes" : "no"}`,
      strain_level: computeLevel(next, paymentStatus),
    });
  };

  const answeredCount = Object.values(answers).filter((v) => v !== null).length;
  const levelKey = computeLevel(answers, paymentStatus);

  const level = j.levels[levelKey];
  const totalMapped = obligations.reduce((sum, item) => sum + (Number(item.emi) || 0), 0);

  const handleCopyDraft = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(draftText);
      }
      setCopied(true);
      trackGa4Event("journey_complete", {
        language: lang,
        route_key: routeKey,
        journey_id: "03",
        outcome_bucket: "prepared_hardship_draft",
        strain_level: levelKey,
      });
      if (onRecordOutcome) onRecordOutcome("prepared_hardship_draft");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="journey-card" id="pressure-check-tool">
      <header className="journey-card__header">
        <p className="eyebrow-tag">{j.eyebrow}</p>
        <div className="heading-with-listen">
          <h1>{j.title}</h1>
          <ListenButton text={`${j.title}. ${j.subtitle}`} lang={lang} routeKey={routeKey} copy={copy} />
        </div>
        <p className="journey-card__sub">{j.subtitle}</p>
      </header>

      {obligations.length > 0 && (
        <div className="notice-box notice-box--leaf">
          <p>
            {j.linkedFromJ2
              .replace("{count}", String(obligations.length))
              .replace("{total}", formatMoney(totalMapped))}
          </p>
        </div>
      )}

      <div className="field-group">
        <span className="field-label">{j.statusLabel}</span>
        <div className="routing-helper__actions" role="radiogroup" aria-label={j.statusLabel}>
          <button
            type="button"
            role="radio"
            aria-checked={paymentStatus === "current"}
            className={paymentStatus === "current" ? "btn-primary" : "btn-ghost"}
            onClick={() => {
              setPaymentStatus("current");
              trackGa4Event("tool_interaction", {
                language: lang,
                route_key: routeKey,
                journey_id: "03",
                payment_status: "current",
                action_name: "toggle_payment_status",
              });
            }}
          >
            {j.statusCurrent}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={paymentStatus === "at_risk"}
            className={paymentStatus === "at_risk" ? "btn-primary" : "btn-ghost"}
            onClick={() => {
              setPaymentStatus("at_risk");
              trackGa4Event("tool_interaction", {
                language: lang,
                route_key: routeKey,
                journey_id: "03",
                payment_status: "at_risk",
                action_name: "toggle_payment_status",
              });
            }}
          >
            {j.statusAtRisk}
          </button>
        </div>
      </div>

      <p className="privacy-chip">{j.trustLine}</p>

      <div className="choice-stack" style={{ marginTop: "16px" }}>
        {j.questions.map((q) => (
          <div className="obligation-row" key={q.key}>
            <span style={{ flex: "1 1 280px" }}>{q.text}</span>
            <div className="routing-helper__actions no-print">
              <ListenButton text={q.text} lang={lang} routeKey={routeKey} copy={copy} compact />
              <button
                type="button"
                className={answers[q.key] === true ? "btn-primary" : "btn-ghost"}
                aria-pressed={answers[q.key] === true}
                onClick={() => setToggle(q.key, true)}
              >
                {j.yes}
              </button>
              <button
                type="button"
                className={answers[q.key] === false ? "btn-secondary" : "btn-ghost"}
                aria-pressed={answers[q.key] === false}
                onClick={() => setToggle(q.key, false)}
              >
                {j.no}
              </button>
            </div>
          </div>
        ))}
      </div>

      {(answeredCount > 0 || paymentStatus === "at_risk") && (
        <div
          className={`notice-box ${
            levelKey === "none" ? "notice-box--leaf" : "notice-box--amber"
          }`}
        >
          <div className="heading-with-listen">
            <p className="notice-box__title">
              <span
                className={`status-dot ${
                  levelKey === "none" ? "status-dot--leaf" : "status-dot--amber"
                }`}
                aria-hidden="true"
              />
              <span>{level.title}</span>
            </p>
            <ListenButton text={`${level.title}. ${level.body}`} lang={lang} routeKey={routeKey} copy={copy} compact />
          </div>
          <p>{level.body}</p>
        </div>
      )}

      <div className="checklist-box">
        <h3>{j.missedNoteTitle}</h3>
        <ul>
          {j.missedPoints.map((pt, idx) => (
            <li key={idx}>{pt}</li>
          ))}
        </ul>
      </div>

      <section className="checklist-box" aria-label={j.draftTitle}>
        <h3 className="inline-icon-text">
          <BankBuildingIcon size={18} />
          <span>{j.draftTitle}</span>
        </h3>
        <p className="journey-card__sub" style={{ marginBottom: "12px" }}>
          {j.draftSubtitle}
        </p>
        <textarea
          className="draft-textarea"
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          aria-label={j.draftTitle}
        />
        <div className="routing-helper__actions no-print" style={{ marginTop: "12px" }}>
          <button type="button" className="btn-primary" onClick={handleCopyDraft}>
            {copied ? <CheckCircleIcon size={18} /> : <CopyDraftIcon size={18} />}
            <span>{copied ? copy.common.copied : copy.common.copyText}</span>
          </button>
          <SharedDeviceExportGuard copy={copy} lang={lang} routeKey={routeKey} />
          <button type="button" className="btn-ghost" onClick={onOpenUrgent}>
            <EmergencyShieldIcon size={18} />
            <span>{copy.header.urgentHelp}</span>
          </button>
        </div>
      </section>

      <div className="journey-footer-nav no-print">
        <button type="button" className="btn-secondary" onClick={onGoToRights}>
          <span>{j.bridgeRightsBtn}</span>
          <ArrowForwardIcon size={18} />
        </button>
      </div>

      <SourceCaveatStrip
        ruleId="recovery_conduct"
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
