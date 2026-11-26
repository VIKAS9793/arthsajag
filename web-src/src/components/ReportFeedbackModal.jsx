import { useEffect, useRef, useState } from "react";
import { trackGa4Event } from "../utils/analytics.js";
import {
  buildDeveloperReportContent,
  collectSafeTechnicalContext,
  DEVELOPER_EMAIL,
  REPORT_CATEGORIES,
} from "../utils/reportFeedback.js";
import { useModalFocus } from "../utils/useModalFocus.js";
import {
  CheckCircleIcon,
  CloseIcon,
  CopyDraftIcon,
  ExternalLinkIcon,
  LockPrivacyIcon,
  MailFeedbackIcon,
} from "./ExpressiveIcons.jsx";

/**
 * Zero-PII, offline-capable Developer Issue Report & Content Feedback Dialog.
 * Sends broken-function, error, inappropriate/misleading content, or rule feedback
 * directly via user email (`mailto:`) or clipboard copy without backend servers.
 */
export function ReportFeedbackModal({ copy, lang = "en", routeKey = "home", isOpen, onClose }) {
  const closeRef = useRef(null);
  useModalFocus(isOpen, closeRef, onClose);

  const rf = copy.reportFeedback;
  const [category, setCategory] = useState(REPORT_CATEGORIES[0]);
  const [areaIndex, setAreaIndex] = useState(0);
  const [details, setDetails] = useState("");
  const [copiedType, setCopiedType] = useState(null); // "email" | "draft" | null

  useEffect(() => {
    if (isOpen) {
      setCopiedType(null);
    }
  }, [isOpen, lang, routeKey]);

  if (!isOpen || !rf) return null;

  const selectedCatObj = rf.categories.find((c) => c.key === category) || rf.categories[0];
  const areaLabel = rf.areas[areaIndex] || rf.areas[0] || "";
  const techContext = collectSafeTechnicalContext({ lang, routeKey });

  const report = buildDeveloperReportContent({
    category: selectedCatObj.key,
    categoryLabel: selectedCatObj.title,
    areaLabel,
    details,
    lang,
    routeKey,
    techContext,
  });

  const handleShareEvent = (actionName) => {
    trackGa4Event("report_issue_share", {
      language: lang,
      route_key: routeKey,
      action_name: actionName,
      outcome_bucket: selectedCatObj.key,
    });
  };

  const copyToClipboard = async (text, kind) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopiedType(kind);
        setTimeout(() => setCopiedType(null), 3000);
        handleShareEvent(kind === "email" ? "copy_email_address" : "copy_report_draft");
      }
    } catch {
      // Clipboard fallback unavailable in restricted webview; user can copy email text directly
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-feedback-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-card--wide">
        <div className="modal-card__header">
          <div>
            <span className="eyebrow-tag inline-icon-text">
              <MailFeedbackIcon size={15} />
              <span>{rf.eyebrow}</span>
            </span>
            <h2 id="report-feedback-title">{rf.title}</h2>
            <p className="modal-card__sub">{rf.subtitle}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label={rf.close}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="modal-card__body">
          <div className="report-mail-card">
            <div className="report-mail-card__info">
              <span className="field-label">{rf.emailBoxLabel}</span>
              <a
                href={`mailto:${DEVELOPER_EMAIL}`}
                className="report-mail-card__address"
                onClick={() => handleShareEvent("direct_mailto_link")}
              >
                {DEVELOPER_EMAIL}
              </a>
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => copyToClipboard(DEVELOPER_EMAIL, "email")}
            >
              {copiedType === "email" ? <CheckCircleIcon size={17} /> : <CopyDraftIcon size={17} />}
              <span>{copiedType === "email" ? rf.copiedEmailLabel : rf.copyEmailBtn}</span>
            </button>
          </div>

          <div className="field-group">
            <span className="field-label">{rf.categoryLabel}</span>
            <div className="report-category-grid" role="radiogroup" aria-label={rf.categoryLabel}>
              {rf.categories.map((item) => {
                const selected = category === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`choice-card ${selected ? "is-selected" : ""}`}
                    onClick={() => setCategory(item.key)}
                  >
                    <strong>{item.title}</strong>
                    <small>{item.desc}</small>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="report-area-select">{rf.areaLabel}</label>
            <select
              id="report-area-select"
              value={areaIndex}
              onChange={(e) => setAreaIndex(Number(e.target.value) || 0)}
            >
              {rf.areas.map((label, idx) => (
                <option key={idx} value={idx}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="report-details-input">{rf.detailsLabel}</label>
            <textarea
              id="report-details-input"
              className="draft-textarea report-textarea"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={rf.detailsPlaceholder}
              maxLength={700}
            />
          </div>

          <div className="notice-box notice-box--amber">
            <p className="notice-box__title">
              <LockPrivacyIcon size={17} />
              <span>{rf.privacyWarning}</span>
            </p>
            <p>{rf.offlineHint}</p>
          </div>

          <div className="report-action-row">
            <a
              href={report.mailtoHref}
              className="btn-primary inline-icon-link"
              onClick={() => handleShareEvent("mailto_compose_click")}
            >
              <MailFeedbackIcon size={18} />
              <span>{rf.sendMailBtn}</span>
              <ExternalLinkIcon size={15} />
            </a>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => copyToClipboard(report.clipboardBundle, "draft")}
            >
              {copiedType === "draft" ? <CheckCircleIcon size={18} /> : <CopyDraftIcon size={18} />}
              <span>{copiedType === "draft" ? rf.copiedDraftLabel : rf.copyDraftBtn}</span>
            </button>
          </div>
        </div>

        <div className="modal-card__footer">
          <button type="button" className="btn-ghost" onClick={onClose}>
            {rf.close}
          </button>
        </div>
      </div>
    </div>
  );
}
