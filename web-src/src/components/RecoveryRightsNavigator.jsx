import { useEffect, useId, useState } from "react";
import { trackGa4Event } from "../utils/analytics.js";
import { clampNumber } from "../utils/aprCalculator.js";
import {
  evaluateApplicability,
  evaluateMaintainability,
  LENDER_CATEGORIES,
  URGENCY_FLAGS,
} from "../utils/grievanceRouter.js";
import {
  ChatMessageIcon,
  ClockWindowIcon,
  DoorstepHomeIcon,
  EmergencyShieldIcon,
  ExternalLinkIcon,
  IdCardIcon,
  PhoneAlertIcon,
  PhoneCallIcon,
  PlusNoteIcon,
  ReceiptDocIcon,
} from "./ExpressiveIcons.jsx";
import { ListenButton } from "./ListenButton.jsx";
import { SharedDeviceExportGuard } from "./SharedDeviceExportGuard.jsx";
import { SourceCaveatStrip } from "./SourceCaveatStrip.jsx";

function RuleConductIcon({ index }) {
  if (index === 0) return <IdCardIcon size={18} />;
  if (index === 1) return <PhoneAlertIcon size={18} />;
  if (index === 2) return <EmergencyShieldIcon size={18} />;
  return <ReceiptDocIcon size={18} />;
}

function ChannelMethodIcon({ channelIdx }) {
  if (channelIdx === 1) return <ChatMessageIcon size={16} />;
  if (channelIdx === 2) return <DoorstepHomeIcon size={16} />;
  return <PhoneAlertIcon size={16} />;
}

function getPortalLabel(portal, portalLabels, fallbackUrl = true) {
  const key = portal.id.toUpperCase();
  if (portalLabels && Object.hasOwn(portalLabels, key)) {
    return portalLabels[key];
  }
  return fallbackUrl && portal.url ? new URL(portal.url).hostname : portal.id;
}

function getTelLabel(portal, portalLabels) {
  const key = `${portal.id.toUpperCase()}_TEL`;
  if (portalLabels && Object.hasOwn(portalLabels, key)) {
    return portalLabels[key];
  }
  return portal.helpline;
}

export function RecoveryRightsNavigator({
  copy,
  lang = "en",
  routeKey = "rights",
  onOpenUrgent,
  onRecordOutcome,
  onNavigate,
}) {
  const j = copy.journey4;
  const rb = j.regulatedBody;

  const [lenderCategory, setLenderCategory] = useState(LENDER_CATEGORIES.BANK_NBFC_CARD);
  const [urgencyFlag, setUrgencyFlag] = useState(URGENCY_FLAGS.NONE);

  // Live IST Calling Window Check (12-hour AM/PM display for easy comprehension)
  const [istTime, setIstTime] = useState("");
  const [isWithinHours, setIsWithinHours] = useState(true);

  // Step 3: Local Incident Chronology & Evidence
  const [events, setEvents] = useState([]);
  const [evDate, setEvDate] = useState("");
  const [evChannelIdx, setEvChannelIdx] = useState(0);
  const [evAgent, setEvAgent] = useState("");
  const [evSummary, setEvSummary] = useState("");
  const [evidenceChecks, setEvidenceChecks] = useState({
    callLog: false,
    audio: false,
    messages: false,
    idCheck: false,
    groCopy: false,
  });

  // Step 4: RB-IOS 2026 Maintainability Inputs
  const [groFiled, setGroFiled] = useState(false);
  const [daysSinceGro, setDaysSinceGro] = useState(10);
  const [gotRejected, setGotRejected] = useState(false);
  const [within90Days, setWithin90Days] = useState(true);
  const [parallelCase, setParallelCase] = useState(false);
  const [diversionSaved, setDiversionSaved] = useState(false);

  const daysInputId = useId();
  const evDateId = useId();
  const evChannelId = useId();
  const evAgentId = useId();
  const evSummaryId = useId();

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const displayClock = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(now);
        const hourString = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          hour12: false,
        }).format(now);
        const hour24 = Number.parseInt(hourString, 10) % 24;
        setIstTime(displayClock);
        setIsWithinHours(hour24 >= 8 && hour24 < 19);
      } catch {
        const h = new Date().getHours();
        setIsWithinHours(h >= 8 && h < 19);
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const applicability = evaluateApplicability({ lenderCategory, urgencyFlag });
  const maintainability = evaluateMaintainability({
    groFiledInWriting: groFiled,
    daysSinceGro,
    gotUnsatisfactoryReply: gotRejected,
    within90DaysOfReplyOrExpiry: within90Days,
    parallelCourtOrArbitration: parallelCase,
  });

  const addIncident = (e) => {
    e.preventDefault();
    if (!evSummary.trim()) return;
    setEvents((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        date: evDate.trim() || istTime || rb.evTodayFallback,
        channelIdx: evChannelIdx,
        channel: rb.evChannels[evChannelIdx] || rb.evChannels[0],
        agent: evAgent.trim() || "-",
        summary: evSummary.trim().slice(0, 240),
      },
    ]);
    trackGa4Event("tool_interaction", {
      language: lang,
      route_key: routeKey,
      journey_id: "04",
      action_name: "log_incident",
    });
    setEvDate("");
    setEvAgent("");
    setEvSummary("");
  };

  const toggleEvidence = (key) => {
    setEvidenceChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDiversionPulse = () => {
    setDiversionSaved(true);
    trackGa4Event("journey_complete", {
      language: lang,
      route_key: routeKey,
      journey_id: "04",
      outcome_bucket: "diverted_to_official_route",
      readiness_status: maintainability.status,
    });
    if (onRecordOutcome) onRecordOutcome("diverted_to_official_route");
  };

  const statusMeta = rb.statuses[maintainability.status];
  const statusTitle = statusMeta.title.replace("{days}", String(maintainability.daysRemaining));

  return (
    <article className="journey-card" id="recovery-rights-tool">
      <header className="journey-card__header">
        <p className="eyebrow-tag">{j.eyebrow}</p>
        <div className="heading-with-listen">
          <h1>{j.title}</h1>
          <ListenButton text={`${j.title}. ${j.subtitle}`} lang={lang} routeKey={routeKey} copy={copy} />
        </div>
        <p className="journey-card__sub">{j.subtitle}</p>
      </header>

      {/* Step 1: Mandatory Applicability Gate */}
      <section className="checklist-box" aria-label={j.triageTitle}>
        <h3>{j.triageTitle}</h3>

        <div className="field-group">
          <span className="field-label">{j.lenderLabel}</span>
          <div className="choice-stack">
            {j.lenderOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`choice-card ${lenderCategory === opt.id ? "is-selected" : ""}`}
                aria-pressed={lenderCategory === opt.id}
                onClick={() => {
                  setLenderCategory(opt.id);
                  const nextApp = evaluateApplicability({ lenderCategory: opt.id, urgencyFlag });
                  trackGa4Event("tool_interaction", {
                    language: lang,
                    route_key: routeKey,
                    journey_id: "04",
                    lender_category: opt.id,
                    urgency_flag: urgencyFlag,
                    action_name: nextApp.routeId,
                  });
                }}
              >
                <strong>{opt.label}</strong>
              </button>
            ))}
          </div>
        </div>

        <div className="field-group">
          <span className="field-label">{j.urgencyLabel}</span>
          <div className="choice-stack">
            {j.urgencyOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`choice-card ${urgencyFlag === opt.id ? "is-selected" : ""}`}
                aria-pressed={urgencyFlag === opt.id}
                onClick={() => {
                  setUrgencyFlag(opt.id);
                  const nextApp = evaluateApplicability({ lenderCategory, urgencyFlag: opt.id });
                  trackGa4Event("tool_interaction", {
                    language: lang,
                    route_key: routeKey,
                    journey_id: "04",
                    lender_category: lenderCategory,
                    urgency_flag: opt.id,
                    action_name: nextApp.routeId,
                  });
                }}
              >
                <strong>{opt.label}</strong>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Safe-Exit Abstention Branch (Illegal Apps, Legal Threats, Non-RE Credit) */}
      {!applicability.inRbiOmbudsmanScope ? (
        <section className="notice-box notice-box--amber" role="alert">
          <div className="heading-with-listen">
            <p className="notice-box__title">
              <span className="status-dot status-dot--amber" aria-hidden="true" />
              <span>{j.exits[applicability.routeId].title}</span>
            </p>
            <ListenButton
              text={`${j.exits[applicability.routeId].title}. ${j.exits[applicability.routeId].body} ${j.exits[applicability.routeId].steps.join(" ")}`}
              lang={lang}
              routeKey={routeKey}
              copy={copy}
              compact
            />
          </div>
          <p>{j.exits[applicability.routeId].body}</p>
          <ul>
            {j.exits[applicability.routeId].steps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ul>
          <div className="routing-helper__actions no-print" style={{ marginTop: "12px" }}>
            {applicability.primaryPortals.map((portal) => (
              <span key={portal.id} style={{ display: "inline-flex", gap: "8px", flexWrap: "wrap" }}>
                {portal.helpline && (
                  <a
                    href={`tel:${portal.helpline}`}
                    className="btn-primary inline-icon-link"
                    onClick={() => {
                      trackGa4Event("helpline_click", {
                        language: lang,
                        route_key: routeKey,
                        journey_id: "04",
                        helpline_id: portal.helpline,
                        action_name: applicability.routeId,
                      });
                      if (onRecordOutcome) onRecordOutcome("diverted_to_official_route");
                    }}
                  >
                    <PhoneCallIcon size={16} />
                    <span>{getTelLabel(portal, j.portals)}</span>
                  </a>
                )}
                {portal.url && (
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${portal.helpline ? "btn-secondary" : "btn-primary"} inline-icon-link`}
                    onClick={() => {
                      trackGa4Event("portal_click", {
                        language: lang,
                        route_key: routeKey,
                        journey_id: "04",
                        portal_id: portal.id,
                        action_name: applicability.routeId,
                      });
                      if (onRecordOutcome) onRecordOutcome("diverted_to_official_route");
                    }}
                  >
                    <span>{getPortalLabel(portal, j.portals)}</span>
                    <ExternalLinkIcon size={15} />
                  </a>
                )}
              </span>
            ))}
            <button type="button" className="btn-secondary" onClick={onOpenUrgent}>
              <EmergencyShieldIcon size={18} />
              <span>{copy.header.urgentHelp}</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Step 2: Live Calling Hours & RBI Conduct Boundaries */}
          <div
            className={`notice-box ${isWithinHours ? "notice-box--leaf" : "notice-box--amber"}`}
          >
            <p className="notice-box__title">
              <ClockWindowIcon size={20} />
              <span>
                {rb.clockTitle} ({rb.timePrefix}: {istTime || "—"})
              </span>
            </p>
            <p>{isWithinHours ? rb.within : rb.outside}</p>
          </div>

          <section className="checklist-box">
            <h3>{rb.boundariesTitle}</h3>
            <p className="notice-box notice-box--leaf">{rb.responsibilityNote}</p>
            <div className="choice-stack">
              {rb.rules.map((r, idx) => (
                <div className="choice-card" key={idx}>
                  <strong className="inline-icon-text">
                    <RuleConductIcon index={idx} />
                    <span>{r.title}</span>
                  </strong>
                  <small>{r.body}</small>
                </div>
              ))}
            </div>
          </section>

          {/* Step 3: Local Incident Chronology & Evidence */}
          <section className="checklist-box" aria-label={rb.chronologyTitle}>
            <h3>{rb.chronologyTitle}</h3>
            <p className="journey-card__sub" style={{ marginBottom: "12px" }}>
              {rb.chronologyHint}
            </p>

            <form className="no-print" onSubmit={addIncident}>
              <div className="field-grid">
                <div className="field-group">
                  <label htmlFor={evDateId}>{rb.evDate}</label>
                  <input
                    id={evDateId}
                    type="text"
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    placeholder={rb.evDatePlaceholder}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor={evChannelId}>{rb.evChannel}</label>
                  <select
                    id={evChannelId}
                    value={evChannelIdx}
                    onChange={(e) => setEvChannelIdx(Number(e.target.value))}
                  >
                    {rb.evChannels.map((label, idx) => (
                      <option key={idx} value={idx}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field-group">
                  <label htmlFor={evAgentId}>{rb.evAgent}</label>
                  <input
                    id={evAgentId}
                    type="text"
                    value={evAgent}
                    onChange={(e) => setEvAgent(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor={evSummaryId}>{rb.evSummary}</label>
                  <input
                    id={evSummaryId}
                    type="text"
                    value={evSummary}
                    onChange={(e) => setEvSummary(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn-secondary">
                <PlusNoteIcon size={17} />
                <span>{rb.addLogBtn}</span>
              </button>
            </form>

            {events.length > 0 && (
              <div className="obligation-list" style={{ marginTop: "14px" }}>
                {events.map((ev) => (
                  <div className="obligation-row" key={ev.id}>
                    <strong className="inline-icon-text">
                      <ChannelMethodIcon channelIdx={ev.channelIdx} />
                      <span>{ev.date} · {ev.channel}</span>
                    </strong>
                    <span>{ev.agent}</span>
                    <span>{ev.summary}</span>
                  </div>
                ))}
              </div>
            )}

            <h4 style={{ marginTop: "18px" }}>{rb.evidenceChecklistTitle}</h4>
            <div className="checklist-items">
              {rb.evidenceItems.map((item) => (
                <label className="check-row" key={item.key}>
                  <input
                    type="checkbox"
                    checked={evidenceChecks[item.key]}
                    onChange={() => toggleEvidence(item.key)}
                  />
                  <span>{item.text}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Step 4: RB-IOS 2026 Maintainability & Portal Readiness Router */}
          <section className="checklist-box" aria-label={rb.maintainTitle}>
            <h3>{rb.maintainTitle}</h3>
            <p className="journey-card__sub" style={{ marginBottom: "14px" }}>
              {rb.maintainSubtitle}
            </p>

            <div className="choice-stack">
              <div className="obligation-row">
                <span>{rb.qGroFiled}</span>
                <div className="routing-helper__actions no-print">
                  <button
                    type="button"
                    className={groFiled ? "btn-primary" : "btn-ghost"}
                    aria-pressed={groFiled}
                    onClick={() => setGroFiled(true)}
                  >
                    {copy.journey3.yes}
                  </button>
                  <button
                    type="button"
                    className={!groFiled ? "btn-secondary" : "btn-ghost"}
                    aria-pressed={!groFiled}
                    onClick={() => setGroFiled(false)}
                  >
                    {copy.journey3.no}
                  </button>
                </div>
              </div>

              {groFiled && (
                <>
                  <div className="obligation-row">
                    <label htmlFor={daysInputId}>{rb.qDaysSince}</label>
                    <input
                      id={daysInputId}
                      type="number"
                      min="0"
                      max="3650"
                      value={daysSinceGro}
                      onChange={(e) => setDaysSinceGro(e.target.value)}
                      onBlur={() => setDaysSinceGro((v) => Math.round(clampNumber(v, 0, 3650, 0)))}
                      style={{ width: "110px", padding: "8px" }}
                    />
                  </div>

                  <div className="obligation-row">
                    <span>{rb.qRejected}</span>
                    <div className="routing-helper__actions no-print">
                      <button
                        type="button"
                        className={gotRejected ? "btn-primary" : "btn-ghost"}
                        aria-pressed={gotRejected}
                        onClick={() => setGotRejected(true)}
                      >
                        {copy.journey3.yes}
                      </button>
                      <button
                        type="button"
                        className={!gotRejected ? "btn-secondary" : "btn-ghost"}
                        aria-pressed={!gotRejected}
                        onClick={() => setGotRejected(false)}
                      >
                        {copy.journey3.no}
                      </button>
                    </div>
                  </div>

                  <div className="obligation-row">
                    <span>{rb.qWithin90}</span>
                    <div className="routing-helper__actions no-print">
                      <button
                        type="button"
                        className={within90Days ? "btn-primary" : "btn-ghost"}
                        aria-pressed={within90Days}
                        onClick={() => setWithin90Days(true)}
                      >
                        {copy.journey3.yes}
                      </button>
                      <button
                        type="button"
                        className={!within90Days ? "btn-secondary" : "btn-ghost"}
                        aria-pressed={!within90Days}
                        onClick={() => setWithin90Days(false)}
                      >
                        {copy.journey3.no}
                      </button>
                    </div>
                  </div>

                  <div className="obligation-row">
                    <span>{rb.qParallel}</span>
                    <div className="routing-helper__actions no-print">
                      <button
                        type="button"
                        className={parallelCase ? "btn-primary" : "btn-ghost"}
                        aria-pressed={parallelCase}
                        onClick={() => setParallelCase(true)}
                      >
                        {copy.journey3.yes}
                      </button>
                      <button
                        type="button"
                        className={!parallelCase ? "btn-secondary" : "btn-ghost"}
                        aria-pressed={!parallelCase}
                        onClick={() => setParallelCase(false)}
                      >
                        {copy.journey3.no}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div
              className={`notice-box ${
                maintainability.readyForCms ? "notice-box--leaf" : "notice-box--amber"
              }`}
              role="status"
            >
              <p className="notice-box__title">
                <span
                  className={`status-dot ${
                    maintainability.readyForCms ? "status-dot--leaf" : "status-dot--amber"
                  }`}
                  aria-hidden="true"
                />
                <span>{statusTitle}</span>
              </p>
              <p>{statusMeta.body}</p>
              <div className="routing-helper__actions no-print" style={{ marginTop: "10px" }}>
                {maintainability.recommendedPortals.map((portal) => (
                  <a
                    key={portal.id}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary inline-icon-link"
                    onClick={() => {
                      trackGa4Event("portal_click", {
                        language: lang,
                        route_key: routeKey,
                        journey_id: "04",
                        portal_id: portal.id,
                        readiness_status: maintainability.status,
                      });
                      if (onRecordOutcome) onRecordOutcome("diverted_to_official_route");
                    }}
                  >
                    <span>{getPortalLabel(portal, j.portals)}</span>
                    <ExternalLinkIcon size={15} />
                  </a>
                ))}
              </div>
            </div>
          </section>

          <div className="notice-box no-print">
            <p className="notice-box__title">{rb.pulsePrompt}</p>
            <button
              type="button"
              className={diversionSaved ? "btn-primary" : "btn-secondary"}
              aria-pressed={diversionSaved}
              onClick={handleDiversionPulse}
            >
              {rb.pulseBtn}
            </button>
            {diversionSaved && <p className="metric-tile__sub">{rb.pulseSaved}</p>}
          </div>

          <SharedDeviceExportGuard copy={copy} lang={lang} routeKey={routeKey} />
        </>
      )}

      <SourceCaveatStrip
        ruleId="rb_ios_grievance"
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
