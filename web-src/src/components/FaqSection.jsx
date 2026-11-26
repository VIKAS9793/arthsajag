import { useRef, useState } from "react";
import { buildPath } from "../data/routes.js";
import { useModalFocus } from "../utils/useModalFocus.js";
import { ArrowBackIcon, ChevronIcon, CloseIcon, ExternalLinkIcon, LockPrivacyIcon } from "./ExpressiveIcons.jsx";
import { ListenButton } from "./ListenButton.jsx";

export function FaqSection({ copy, lang = "en", mode = "modal", onClose, onNavigate }) {
  const [openIdx, setOpenIdx] = useState(0);
  const closeRef = useRef(null);
  useModalFocus(mode === "modal", closeRef, onClose);

  const data = copy.modals.faq;
  const fullPath = buildPath(lang, "faq");
  const homePath = buildPath(lang, "home");

  // Keep every FAQ answer mounted in semantic DOM so JS-free search/AI crawlers ingest all answers cleanly
  const faqList = (
    <div className="faq-list">
      {data.items.map((item, idx) => {
        const isOpen = mode === "page" ? true : openIdx === idx;
        return (
          <details
            className="faq-row"
            key={idx}
            open={isOpen}
            onToggle={(e) => {
              if (mode === "modal" && e.currentTarget.open) {
                setOpenIdx(idx);
              }
            }}
          >
            <summary className="faq-row__btn">
              <span>{item.q}</span>
              <ChevronIcon expanded={isOpen} size={18} />
            </summary>
            <p className="faq-row__answer">{item.a}</p>
          </details>
        );
      })}
    </div>
  );

  if (mode === "page") {
    return (
      <article className="journey-card info-page-card" aria-labelledby="faq-heading">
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
            <h1 id="faq-heading">{data.title}</h1>
            <ListenButton
              text={`${data.title}. ${data.items.map((it) => `${it.q} ${it.a}`).join(" ")}`}
              lang={lang}
              copy={copy}
            />
          </div>
        </header>

        <div className="info-page-body">{faqList}</div>

        <section className="crawlable-reference-box" aria-label={copy.urgentDrawer.title}>
          <h2>{copy.urgentDrawer.title}</h2>
          <p>{copy.urgentDrawer.subtitle}</p>
          <ul className="reference-helpline-list">
            {copy.urgentDrawer.cards.map((card, i) => (
              <li key={i}>
                <strong>{card.title}</strong>
                {card.number ? ` · ${card.number}` : ""}
                {card.url ? ` (${card.urlLabel})` : ""}: {card.desc}
              </li>
            ))}
          </ul>
        </section>
      </article>
    );
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="faq-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-card__header">
          <div>
            <span className="eyebrow-tag">{data.updated}</span>
            <h2 id="faq-heading">{data.title}</h2>
          </div>
          <button ref={closeRef} type="button" className="icon-close-btn" onClick={onClose} aria-label={copy.modals.close}>
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="modal-card__body">{faqList}</div>
        <div className="modal-card__footer modal-card__footer--split">
          <a
            href={fullPath}
            className="btn-ghost inline-icon-link"
            onClick={(e) => {
              if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onClose();
                onNavigate("faq");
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
