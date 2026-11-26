import { useRef } from "react";
import { buildPath } from "../data/routes.js";
import { useModalFocus } from "../utils/useModalFocus.js";
import { ArrowBackIcon, CheckCircleIcon, CloseIcon, ExternalLinkIcon, LockPrivacyIcon } from "./ExpressiveIcons.jsx";
import { ListenButton } from "./ListenButton.jsx";

export function DosDontsSection({ copy, lang = "en", mode = "modal", onClose, onNavigate }) {
  const closeRef = useRef(null);
  useModalFocus(mode === "modal", closeRef, onClose);

  const data = copy.modals.dosDonts;
  const fullPath = buildPath(lang, "dosDonts");
  const homePath = buildPath(lang, "home");

  const body = (
    <>
      {data.stages.map((stage, idx) => (
        <section className="dos-stage" key={idx}>
          <h3>{stage.stage}</h3>
          <div className="dos-grid">
            <div className="dos-box dos-box--do">
              <h4 className="inline-icon-text">
                <CheckCircleIcon size={18} />
                <span>{data.dosLabel}</span>
              </h4>
              <ul>
                {stage.dos.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="dos-box dos-box--dont">
              <h4 className="inline-icon-text">
                <CloseIcon size={18} />
                <span>{data.dontsLabel}</span>
              </h4>
              <ul>
                {stage.donts.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ))}
    </>
  );

  if (mode === "page") {
    return (
      <article className="journey-card info-page-card" aria-labelledby="dos-donts-heading">
        <div className="journey-topbar no-print">
          <a
            href={homePath}
            className="btn-ghost"
            onClick={(e) => {
              if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigate("home");
              }
            }}
          >
            <ArrowBackIcon size={18} />
            <span>{copy.common.backHome}</span>
          </a>
          <p className="privacy-chip">
            <LockPrivacyIcon size={16} />
            <span>{copy.common.privacyBanner}</span>
          </p>
        </div>

        <header className="journey-card__header">
          <span className="eyebrow-tag">{data.updated}</span>
          <div className="heading-with-listen">
            <h1 id="dos-donts-heading">{data.title}</h1>
            <ListenButton
              text={`${data.title}. ${data.stages.map((s) => `${s.stage}. ${s.dos.join(" ")} ${s.donts.join(" ")}`).join(" ")}`}
              lang={lang}
              copy={copy}
            />
          </div>
        </header>

        <div className="info-page-body">{body}</div>
      </article>
    );
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dos-donts-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-card--wide">
        <div className="modal-card__header">
          <div>
            <span className="eyebrow-tag">{data.updated}</span>
            <h2 id="dos-donts-heading">{data.title}</h2>
          </div>
          <button ref={closeRef} type="button" className="icon-close-btn" onClick={onClose} aria-label={copy.modals.close}>
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="modal-card__body">{body}</div>
        <div className="modal-card__footer modal-card__footer--split">
          <a
            href={fullPath}
            className="btn-ghost inline-icon-link"
            onClick={(e) => {
              if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onClose();
                onNavigate("dosDonts");
              }
            }}
          >
            <span>{copy.common.openFullPage}</span>
            <ExternalLinkIcon size={15} />
          </a>
          <button type="button" className="btn-primary" onClick={onClose}>
            {copy.modals.close}
          </button>
        </div>
      </div>
    </div>
  );
}
