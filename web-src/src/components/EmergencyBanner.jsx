import { useRef } from "react";
import { trackGa4Event } from "../utils/analytics.js";
import { useModalFocus } from "../utils/useModalFocus.js";
import { CloseIcon, EmergencyShieldIcon, ExternalLinkIcon, PhoneCallIcon } from "./ExpressiveIcons.jsx";

/**
 * Calm, on-demand Official Support & Crisis Helplines drawer.
 */
export function EmergencyBanner({ copy, lang = "en", routeKey = "home", isOpen, onClose }) {
  const closeRef = useRef(null);
  useModalFocus(isOpen, closeRef, onClose);

  if (!isOpen) return null;

  const drawer = copy.urgentDrawer;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="urgent-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-card--wide">
        <div className="modal-card__header">
          <div>
            <span className="eyebrow-tag inline-icon-text">
              <EmergencyShieldIcon size={15} />
              <span>{copy.header.urgentHelp}</span>
            </span>
            <h2 id="urgent-drawer-title">{drawer.title}</h2>
            <p className="modal-card__sub">{drawer.subtitle}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label={drawer.close}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="modal-card__body">
          <div className="helpline-grid">
            {drawer.cards.map((card, idx) => (
              <article className="helpline-card" key={idx}>
                <span className="helpline-card__badge">{card.badge}</span>
                <h3>{card.title}</h3>
                {card.tel && (
                  <a
                    href={`tel:${card.tel}`}
                    className="helpline-card__phone inline-icon-link"
                    onClick={() =>
                      trackGa4Event("helpline_click", {
                        language: lang,
                        route_key: routeKey,
                        helpline_id: card.tel,
                        action_name: "urgent_drawer",
                      })
                    }
                  >
                    <PhoneCallIcon size={18} />
                    <span>{card.number}</span>
                  </a>
                )}
                {card.url && (
                  <a
                    href={card.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="helpline-card__link inline-icon-link"
                    onClick={() =>
                      trackGa4Event("portal_click", {
                        language: lang,
                        route_key: routeKey,
                        portal_id: new URL(card.url).hostname,
                        action_name: "urgent_drawer",
                      })
                    }
                  >
                    <span>{card.urlLabel}</span>
                    <ExternalLinkIcon size={14} />
                  </a>
                )}
                <p>{card.desc}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="modal-card__footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            {drawer.close}
          </button>
        </div>
      </div>
    </div>
  );
}
