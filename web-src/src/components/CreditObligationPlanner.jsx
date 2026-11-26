import { useId, useState } from "react";
import { CIC_PORTALS } from "../data/rulesPack.js";
import { bucketObligationCount, trackGa4Event } from "../utils/analytics.js";
import { clampNumber, detectDueDateClashes } from "../utils/aprCalculator.js";
import { ArrowForwardIcon, ExternalLinkIcon } from "./ExpressiveIcons.jsx";
import { ListenButton } from "./ListenButton.jsx";
import { SharedDeviceExportGuard } from "./SharedDeviceExportGuard.jsx";
import { SourceCaveatStrip } from "./SourceCaveatStrip.jsx";

function formatMoney(num) {
  return Math.round(Number(num) || 0).toLocaleString("en-IN");
}

export function CreditObligationPlanner({
  copy,
  lang = "en",
  routeKey = "manage",
  obligations,
  setObligations,
  onGoToPressure,
  onRecordOutcome,
  onNavigate,
}) {
  const j = copy.journey2;
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("loan");
  const [newEmi, setNewEmi] = useState("");
  const [newDay, setNewDay] = useState("");

  const nameId = useId();
  const typeId = useId();
  const emiId = useId();
  const dayId = useId();

  const addObligation = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newEmi) return;
    const item = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      name: newName.trim().slice(0, 60),
      type: newType === "card" ? "card" : "loan",
      emi: clampNumber(newEmi, 1, 10000000, 100),
      dueDay: Math.round(clampNumber(newDay, 1, 31, 1)),
    };
    const nextList = [...obligations, item];
    const nextClashes = detectDueDateClashes(nextList, 3);
    setObligations(nextList);
    setNewName("");
    setNewEmi("");
    setNewDay("");
    trackGa4Event("tool_interaction", {
      language: lang,
      route_key: routeKey,
      journey_id: "02",
      action_name: "add_obligation",
      obligation_count_bucket: bucketObligationCount(nextList.length),
      has_clash: nextClashes.length > 0,
      has_card: nextList.some((entry) => entry.type === "card"),
    });
    if (onRecordOutcome) onRecordOutcome("aligned_due_date_or_checked_cic");
  };

  const removeObligation = (id) => {
    const nextList = obligations.filter((item) => item.id !== id);
    setObligations(nextList);
    trackGa4Event("tool_interaction", {
      language: lang,
      route_key: routeKey,
      journey_id: "02",
      action_name: "remove_obligation",
      obligation_count_bucket: bucketObligationCount(nextList.length),
    });
  };

  const loadSample = () => {
    const sample = j.sampleItems.map((item) => ({ ...item }));
    setObligations(sample);
    trackGa4Event("tool_interaction", {
      language: lang,
      route_key: routeKey,
      journey_id: "02",
      action_name: "try_example",
      obligation_count_bucket: bucketObligationCount(sample.length),
      has_clash: detectDueDateClashes(sample, 3).length > 0,
      has_card: true,
    });
  };

  const totalOutflow = obligations.reduce((sum, item) => sum + (Number(item.emi) || 0), 0);
  const clashes = detectDueDateClashes(obligations, 3);
  const hasCard = obligations.some((item) => item.type === "card");

  return (
    <article className="journey-card" id="credit-planner-tool">
      <header className="journey-card__header">
        <p className="eyebrow-tag">{j.eyebrow}</p>
        <div className="heading-with-listen">
          <h1>{j.title}</h1>
          <ListenButton text={`${j.title}. ${j.subtitle}`} lang={lang} routeKey={routeKey} copy={copy} />
        </div>
        <p className="journey-card__sub">{j.subtitle}</p>
      </header>

      <div className="metrics-summary-grid">
        <div className="metric-tile metric-tile--primary">
          <span className="metric-tile__label">{j.totalOutflowLabel}</span>
          <span className="metric-tile__value">₹{formatMoney(totalOutflow)}</span>
          <span className="metric-tile__sub">
            {obligations.length} {j.countSuffix}
          </span>
        </div>

        <div className="metric-tile no-print">
          <div className="routing-helper__actions">
            <button type="button" className="btn-secondary" onClick={loadSample}>
              {j.sampleBtn}
            </button>
            {obligations.length > 0 && (
              <button type="button" className="btn-ghost" onClick={() => setObligations([])}>
                {j.clearListBtn}
              </button>
            )}
          </div>
        </div>
      </div>

      {obligations.length === 0 ? (
        <div className="notice-box">
          <p className="notice-box__title">{j.emptyTitle}</p>
          <p>{j.emptyHint}</p>
        </div>
      ) : (
        <div className="obligation-list" role="region" aria-label={j.countSuffix}>
          {obligations.map((o) => (
            <div className="obligation-row" key={o.id}>
              <div>
                <strong>{o.name}</strong>{" "}
                <small>({o.type === "card" ? j.typeCard : j.typeLoan})</small>
              </div>
              <span>₹{formatMoney(o.emi)}</span>
              <span>{j.dueDayFormat.replace("{day}", String(o.dueDay))}</span>
              <button
                type="button"
                className="btn-ghost no-print"
                onClick={() => removeObligation(o.id)}
              >
                {j.removeBtn}
              </button>
            </div>
          ))}
        </div>
      )}

      {clashes.map((c, idx) => {
        const desc = j.clashDesc
          .replace("{first}", c.first.name)
          .replace("{d1}", String(c.first.dueDay))
          .replace("{second}", c.second.name)
          .replace("{d2}", String(c.second.dueDay))
          .replace("{gap}", String(c.gapDays))
          .replace("{sum}", formatMoney(c.combinedEmi));

        return (
          <div className="notice-box notice-box--amber" key={idx} role="status">
            <p className="notice-box__title">
              <span className="status-dot status-dot--amber" aria-hidden="true" />
              <span>{j.clashTitle}</span>
            </p>
            <p>{desc}</p>
            <p>{j.clashTip}</p>
          </div>
        );
      })}

      {hasCard && (
        <div className="notice-box notice-box--amber">
          <p className="notice-box__title">
            <span className="status-dot status-dot--amber" aria-hidden="true" />
            <span>{j.cardTrapTitle}</span>
          </p>
          <p>{j.cardTrapBody}</p>
        </div>
      )}

      <form className="checklist-box no-print" onSubmit={addObligation}>
        <h3>{j.addTitle}</h3>
        <div className="field-grid">
          <div className="field-group">
            <label htmlFor={nameId}>{j.colName}</label>
            <input
              id={nameId}
              type="text"
              placeholder={j.namePlaceholder}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor={typeId}>{j.typeLoan} / {j.typeCard}</label>
            <select
              id={typeId}
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
            >
              <option value="loan">{j.typeLoan}</option>
              <option value="card">{j.typeCard}</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor={emiId}>{j.emiPlaceholder}</label>
            <input
              id={emiId}
              type="number"
              min="100"
              max="10000000"
              placeholder={j.emiPlaceholder}
              value={newEmi}
              onChange={(e) => setNewEmi(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor={dayId}>{j.dayPlaceholder}</label>
            <input
              id={dayId}
              type="number"
              min="1"
              max="31"
              placeholder={j.dayPlaceholder}
              value={newDay}
              onChange={(e) => setNewDay(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary">
          {j.addBtn}
        </button>
      </form>

      <div className="checklist-box">
        <h3>{j.cicTitle}</h3>
        <ul>
          {j.cicRules.map((rule, idx) => (
            <li key={idx}>{rule}</li>
          ))}
        </ul>
        <div className="routing-helper__actions no-print">
          {CIC_PORTALS.map((bureau) => (
            <a
              key={bureau.id}
              href={bureau.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost inline-icon-link"
              onClick={() => {
                trackGa4Event("portal_click", {
                  language: lang,
                  route_key: routeKey,
                  journey_id: "02",
                  portal_id: bureau.id,
                });
                if (onRecordOutcome) onRecordOutcome("aligned_due_date_or_checked_cic");
              }}
            >
              <span>{j.freeReportPrefix} {bureau.name}</span>
              <ExternalLinkIcon size={15} />
            </a>
          ))}
        </div>
      </div>

      <div className="journey-footer-nav no-print">
        <SharedDeviceExportGuard copy={copy} lang={lang} routeKey={routeKey} />
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            trackGa4Event("journey_complete", {
              language: lang,
              route_key: routeKey,
              journey_id: "02",
              outcome_bucket: "aligned_due_date_or_checked_cic",
              action_name: "bridge_to_pressure",
            });
            onGoToPressure();
          }}
        >
          <span>{j.bridgePrompt} {j.bridgeBtn}</span>
          <ArrowForwardIcon size={18} />
        </button>
      </div>

      <SourceCaveatStrip
        ruleId="cic_free_report"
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
