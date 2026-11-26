import { useRef } from "react";
import { buildPath } from "../data/routes.js";
import { useModalFocus } from "../utils/useModalFocus.js";
import { ArrowBackIcon, CloseIcon, ExternalLinkIcon, LockPrivacyIcon, MailFeedbackIcon } from "./ExpressiveIcons.jsx";
import { ListenButton } from "./ListenButton.jsx";

export function ScopeBoundariesSection({ copy, lang = "en", mode = "modal", onClose, onNavigate, onOpenReport }) {
  const closeRef = useRef(null);
  useModalFocus(mode === "modal", closeRef, onClose);

  const data = copy.modals.scope;
  const fullPath = buildPath(lang, "disclaimer");
  const homePath = buildPath(lang, "home");

  const blocksContent = (
    <>
      {data.blocks.map((block, idx) => (
        <section className="info-section-block info-section-block--bordered" key={idx}>
          <h3>{block.heading}</h3>
          <p>{block.text}</p>
        </section>
      ))}
    </>
  );

  if (mode === "page") {
    return (
      <article className="journey-card info-page-card" aria-labelledby="scope-heading">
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
            <h1 id="scope-heading">{data.title}</h1>
            <ListenButton
              text={`${data.title}. ${data.blocks.map((b) => `${b.heading}. ${b.text}`).join(" ")}`}
              lang={lang}
              copy={copy}
            />
          </div>
        </header>

        <div className="info-page-body">{blocksContent}</div>
        {onOpenReport && (
          <div className="routing-helper__actions no-print" style={{ marginTop: "18px" }}>
            <button type="button" className="btn-secondary" onClick={onOpenReport}>
              <MailFeedbackIcon size={17} />
              <span>{copy.footer.links.reportCorrection}</span>
            </button>
          </div>
        )}
      </article>
    );
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scope-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-card__header">
          <div>
            <span className="eyebrow-tag">{data.updated}</span>
            <h2 id="scope-heading">{data.title}</h2>
          </div>
          <button ref={closeRef} type="button" className="icon-close-btn" onClick={onClose} aria-label={copy.modals.close}>
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="modal-card__body">{blocksContent}</div>
        <div className="modal-card__footer modal-card__footer--split">
          <a
            href={fullPath}
            className="btn-ghost inline-icon-link"
            onClick={(e) => {
              if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onClose();
                onNavigate("disclaimer");
              }
            }}
          >
            <span>{copy.common.openFullPage}</span>
            <ExternalLinkIcon size={15} />
          </a>
          <div className="routing-helper__actions">
            {onOpenReport && (
              <button type="button" className="btn-secondary" onClick={onOpenReport}>
                <MailFeedbackIcon size={17} />
                <span>{copy.footer.links.reportCorrection}</span>
              </button>
            )}
            <button type="button" className="btn-primary" onClick={onClose}>
              {copy.modals.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
