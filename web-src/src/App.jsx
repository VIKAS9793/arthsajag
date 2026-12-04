/**
 * ArthSajag (अर्थसजग) Web Application Shell
 * Situation-first, privacy-by-design borrower companion built for low cognitive load,
 * Tier-3 visual/voice accessibility, clean pre-rendered multilingual routes,
 * and Material 3 Expressive icon clarity.
 */
import { useEffect, useRef, useState } from "react";
import {
  buildCanonicalUrl,
  buildPath,
  JOURNEY_TO_ROUTE,
  resolveRouteFromLocation,
  ROUTES,
  SITE_ORIGIN,
} from "./data/routes.js";
import { getCopy } from "./data/translations.js";
import {
  buildCleanPageLocation,
  classifyReferrerSource,
  DEFAULT_GA_TAG_ID,
  initGa4,
  trackGa4Event,
} from "./utils/analytics.js";
import { recordEphemeralOutcome } from "./utils/impactPulse.js";
import { DEVELOPER_EMAIL } from "./utils/reportFeedback.js";
import { stopSpeaking } from "./utils/speechReader.js";
import { BorrowSmartCalculator } from "./components/BorrowSmartCalculator.jsx";
import { CreditObligationPlanner } from "./components/CreditObligationPlanner.jsx";
import { DosDontsSection } from "./components/DosDontsSection.jsx";
import { EmergencyBanner } from "./components/EmergencyBanner.jsx";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  CompassHelperIcon,
  EmergencyShieldIcon,
  EraseExitIcon,
  LockPrivacyIcon,
  MailFeedbackIcon,
  SituationExpressiveIcon,
} from "./components/ExpressiveIcons.jsx";
import { FaqSection } from "./components/FaqSection.jsx";
import { FinancialPressureCheck } from "./components/FinancialPressureCheck.jsx";
import { ListenButton } from "./components/ListenButton.jsx";
import { PrivacyPolicy } from "./components/PrivacyPolicy.jsx";
import { RecoveryRightsNavigator } from "./components/RecoveryRightsNavigator.jsx";
import { ReportFeedbackModal } from "./components/ReportFeedbackModal.jsx";
import { ScopeBoundariesSection } from "./components/ScopeBoundariesSection.jsx";

function getInitialRoute(initialRouteProp) {
  if (initialRouteProp?.routeKey) {
    return {
      lang: initialRouteProp.lang || "en",
      routeKey: initialRouteProp.routeKey,
    };
  }
  if (typeof window !== "undefined") {
    return resolveRouteFromLocation(window.location.pathname, window.location.hash);
  }
  return { lang: "en", routeKey: "home" };
}

export function App({ initialRoute = null }) {
  const [routeState, setRouteState] = useState(() => getInitialRoute(initialRoute));
  const [modalOverlay, setModalOverlay] = useState(null); // mid-session overlay so users don't lose typed inputs
  const [urgentOpen, setUrgentOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [helperOpen, setHelperOpen] = useState(false);
  const [helperStep, setHelperStep] = useState(1);
  const [clearFeedback, setClearFeedback] = useState(false);

  // Strictly in-memory shared session state across journeys (Zero-PII)
  const [obligations, setObligations] = useState([]);
  const [outcomeLog, setOutcomeLog] = useState([]);

  const { lang, routeKey } = routeState;
  const copy = getCopy(lang);
  const currentRouteMeta = Object.hasOwn(ROUTES, routeKey) ? ROUTES[routeKey] : ROUTES.home;
  const activeJourney = currentRouteMeta.journeyId;
  const existingEmisTotal = obligations.reduce((sum, item) => sum + (Number(item.emi) || 0), 0);
  const hasTrackedLandingRef = useRef(false);

  // Initialize cookieless Zero-PII GA4 once on mount and record organic search/AI landing scenario
  useEffect(() => {
    initGa4(import.meta.env?.VITE_GA4_MEASUREMENT_ID || DEFAULT_GA_TAG_ID);
    if (!hasTrackedLandingRef.current) {
      hasTrackedLandingRef.current = true;
      const { referrerDomain, entrySource } = classifyReferrerSource(
        typeof document !== "undefined" ? document.referrer : "",
      );
      trackGa4Event("search_landing_scenario", {
        landing_route_key: routeKey,
        language: lang,
        referrer_domain: referrerDomain,
        entry_source: entrySource,
      });
    }
  }, []);

  // Sync <html lang>, <title>, <meta name="description">, canonical URL, and GA4 page_view
  useEffect(() => {
    document.documentElement.lang = lang;
    stopSpeaking();
    const seoRoute = copy.seo?.routes?.[routeKey] || copy.seo?.routes?.home;
    if (seoRoute?.title) {
      document.title = seoRoute.title;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && seoRoute?.description) {
      metaDesc.setAttribute("content", seoRoute.description);
    }
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute("href", buildCanonicalUrl(lang, routeKey));
    }
    const cleanPath = buildPath(lang, routeKey);
    trackGa4Event("page_view", {
      page_path: cleanPath,
      page_title: seoRoute?.title || copy.meta.brandName,
      page_location: buildCleanPageLocation(SITE_ORIGIN, cleanPath),
      language: lang,
      route_key: routeKey,
      journey_id: activeJourney || "none",
    });
  }, [lang, routeKey, copy, activeJourney]);

  useEffect(() => {
    const syncLocation = () => {
      const resolved = resolveRouteFromLocation(window.location.pathname, window.location.hash);
      setRouteState(resolved);
      if (window.location.hash) {
        const cleanTarget = buildPath(resolved.lang, resolved.routeKey);
        window.history.replaceState?.(null, "", cleanTarget);
      }
    };
    window.addEventListener("popstate", syncLocation);
    window.addEventListener("hashchange", syncLocation);
    return () => {
      window.removeEventListener("popstate", syncLocation);
      window.removeEventListener("hashchange", syncLocation);
    };
  }, []);

  const navigate = (nextLang, nextRouteKey, { scrollTop = true, sourceAction = null } = {}) => {
    stopSpeaking();
    if (nextLang !== lang) {
      trackGa4Event("language_switch", {
        previous_language: lang,
        language: nextLang,
        route_key: nextRouteKey,
      });
    }
    if (sourceAction === "situation_card") {
      trackGa4Event("scenario_select", {
        language: nextLang,
        route_key: nextRouteKey,
        scenario_id: ROUTES[nextRouteKey]?.journeyId || nextRouteKey,
      });
    } else if (sourceAction && sourceAction.startsWith("helper_")) {
      trackGa4Event("helper_route_select", {
        language: nextLang,
        route_key: nextRouteKey,
        helper_choice: sourceAction,
      });
    }
    setModalOverlay(null);
    setHelperOpen(false);
    setHelperStep(1);
    setRouteState({ lang: nextLang, routeKey: nextRouteKey });
    if (typeof window !== "undefined") {
      const nextUrl = buildPath(nextLang, nextRouteKey);
      if (window.location.pathname !== nextUrl) {
        window.history.pushState?.(null, "", nextUrl);
      }
      if (scrollTop) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const openRoute = (nextRouteKey) => navigate(lang, nextRouteKey);
  const openJourney = (journeyId) => {
    const nextRoute = journeyId && Object.hasOwn(JOURNEY_TO_ROUTE, journeyId) ? JOURNEY_TO_ROUTE[journeyId] : "home";
    openRoute(nextRoute);
  };

  const handleLinkClick = (e, nextLang, nextRouteKey, sourceAction = null) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(nextLang, nextRouteKey, { sourceAction });
    }
  };

  const handleFooterTrustClick = (e, targetRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    trackGa4Event("footer_trust_click", {
      language: lang,
      route_key: routeKey,
      action_name: targetRoute,
    });
    // Preserve typed obligations when already inside a calculator by opening modal preview (with Open standalone page link)
    if (activeJourney) {
      stopSpeaking();
      setModalOverlay(targetRoute);
    } else {
      navigate(lang, targetRoute);
    }
  };

  const handleOpenUrgent = () => {
    stopSpeaking();
    setUrgentOpen(true);
    trackGa4Event("urgent_help_open", {
      language: lang,
      route_key: routeKey,
      journey_id: activeJourney || "home",
    });
    setOutcomeLog((prev) =>
      recordEphemeralOutcome(prev, {
        journeyId: activeJourney === "01" ? "borrow_smart" : activeJourney === "02" ? "manage_credit" : activeJourney === "03" ? "pressure_support" : "recovery_grievance",
        outcomeBucket: "opened_crisis_helpline",
      }),
    );
  };

  const handleRecordOutcome = (journeyId, outcomeBucket) => {
    setOutcomeLog((prev) => recordEphemeralOutcome(prev, { journeyId, outcomeBucket }));
  };

  const handleOpenReport = (sourceTrigger = "footer") => {
    stopSpeaking();
    setReportOpen(true);
    trackGa4Event("report_issue_open", {
      language: lang,
      route_key: routeKey,
      action_name: sourceTrigger,
    });
  };

  const handleClearAndExit = () => {
    stopSpeaking();
    trackGa4Event("clear_exit_click", {
      language: lang,
      route_key: routeKey,
      journey_id: activeJourney || "home",
    });
    setModalOverlay(null);
    setUrgentOpen(false);
    setReportOpen(false);
    setHelperOpen(false);
    setHelperStep(1);
    setObligations([]);
    setOutcomeLog([]);
    setClearFeedback(true);
    navigate(lang, "home");
    setTimeout(() => setClearFeedback(false), 3000);
  };

  return (
    <div className="app-shell">
      <a className="skip-link no-print" href="#main-content">
        {copy.common.skipToContent}
      </a>

      <header className="top-bar no-print">
        <a
          href={buildPath(lang, "home")}
          className="brand-home-btn"
          onClick={(e) => handleLinkClick(e, lang, "home")}
          aria-label={copy.meta.brandName}
        >
          <img
            src="/assets/arthsajag-logo.png"
            alt=""
            className="brand-home-btn__logo"
            width="36"
            height="36"
          />
          <span className="brand-home-btn__text">
            <strong>{copy.meta.brandLocal}</strong>
            <small>{copy.meta.brandName}</small>
          </span>
        </a>

        <div className="top-bar__controls">
          <div className="lang-switcher" role="group" aria-label={copy.header.langAria}>
            {[
              { code: "en", label: "EN" },
              { code: "hi", label: "हिन्दी" },
              { code: "mr", label: "मराठी" },
            ].map((opt) => (
              <a
                key={opt.code}
                href={buildPath(opt.code, routeKey)}
                className={`lang-pill ${lang === opt.code ? "is-active" : ""}`}
                onClick={(e) => handleLinkClick(e, opt.code, routeKey)}
                aria-current={lang === opt.code ? "true" : undefined}
              >
                {opt.label}
              </a>
            ))}
          </div>

          <button type="button" className="urgent-help-btn" onClick={handleOpenUrgent}>
            <EmergencyShieldIcon size={18} />
            <span>{copy.header.urgentHelp}</span>
          </button>

          <button type="button" className="clear-exit-btn" onClick={handleClearAndExit}>
            <EraseExitIcon size={18} />
            <span>{copy.header.clearExit}</span>
          </button>
        </div>
      </header>

      {clearFeedback && (
        <div className="clear-toast no-print" role="status" aria-live="polite">
          {copy.header.clearDone}
        </div>
      )}

      <main id="main-content" className="main-container">
        {routeKey === "home" && (
          <section className="home-entry" aria-labelledby="home-title">
            <div className="home-entry__intro">
              <p className="eyebrow-tag">{copy.home.eyebrow}</p>
              <div className="heading-with-listen">
                <h1 id="home-title">{copy.home.title}</h1>
                <ListenButton
                  text={`${copy.home.title}. ${copy.home.subtitle}`}
                  lang={lang}
                  copy={copy}
                />
              </div>
              <p className="home-entry__subtitle">{copy.home.subtitle}</p>

              <div className="helper-toggle-wrap no-print">
                <button
                  type="button"
                  className="btn-secondary"
                  aria-expanded={helperOpen}
                  onClick={() => {
                    setHelperOpen((prev) => !prev);
                    setHelperStep(1);
                  }}
                >
                  <CompassHelperIcon size={18} />
                  <span>{helperOpen ? copy.home.notSureHide : copy.home.notSureBtn}</span>
                </button>
              </div>

              {helperOpen && (
                <div className="routing-helper" role="region" aria-label={copy.home.notSureBtn}>
                  {helperStep === 1 ? (
                    <div className="routing-helper__step">
                      <p className="routing-helper__q">{copy.home.helperQ1}</p>
                      <div className="routing-helper__actions">
                        <a
                          href={buildPath(lang, "borrow")}
                          className="btn-primary"
                          onClick={(e) => handleLinkClick(e, lang, "borrow", "helper_new_loan")}
                        >
                          <span>{copy.home.helperOptNew}</span>
                          <ArrowForwardIcon size={17} />
                        </a>
                        <button type="button" className="btn-secondary" onClick={() => setHelperStep(2)}>
                          {copy.home.helperOptExisting}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="routing-helper__step">
                      <p className="routing-helper__q">{copy.home.helperQ2}</p>
                      <div className="routing-helper__actions">
                        <a
                          href={buildPath(lang, "manage")}
                          className="btn-secondary"
                          onClick={(e) => handleLinkClick(e, lang, "manage", "helper_organize")}
                        >
                          {copy.home.helperOptOrganize}
                        </a>
                        <a
                          href={buildPath(lang, "pressure")}
                          className="btn-secondary"
                          onClick={(e) => handleLinkClick(e, lang, "pressure", "helper_pressure")}
                        >
                          {copy.home.helperOptPressure}
                        </a>
                        <a
                          href={buildPath(lang, "rights")}
                          className="btn-primary"
                          onClick={(e) => handleLinkClick(e, lang, "rights", "helper_harassment")}
                        >
                          {copy.home.helperOptHarassment}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="situation-grid">
              {copy.home.situations.map((item) => {
                const targetRoute = JOURNEY_TO_ROUTE[item.id] || "home";
                return (
                  <div
                    key={item.id}
                    className={`situation-card situation-card--${item.key}`}
                  >
                    <div className="situation-card__top">
                      <span className="situation-card__badge-group">
                        <SituationExpressiveIcon situationKey={item.key} />
                        <span className="situation-card__badge">{item.badge}</span>
                      </span>
                      <ListenButton
                        text={`${item.badge}. ${item.title}. ${item.summary}`}
                        lang={lang}
                        copy={copy}
                        compact
                      />
                    </div>

                    <a
                      href={buildPath(lang, targetRoute)}
                      id={`area-${item.id}`}
                      className="situation-card__trigger"
                      onClick={(e) => handleLinkClick(e, lang, targetRoute, "situation_card")}
                    >
                      <div className="situation-card__art">
                        <img
                          src={item.image}
                          alt={item.imageAlt}
                          loading="eager"
                          width="480"
                          height="320"
                        />
                      </div>

                      <h2>{item.title}</h2>
                      <p>{item.summary}</p>
                      <span className="situation-card__cta">
                        <span>{item.action}</span>
                        <ArrowForwardIcon size={18} />
                      </span>
                    </a>
                  </div>
                );
              })}
            </div>

            <div className="home-trust-note" role="note">
              <span className="status-dot status-dot--leaf" aria-hidden="true" />
              <p>{copy.home.trustNote}</p>
            </div>

            <section className="crawlable-reference-box home-faq-digest" aria-labelledby="home-faq-preview">
              <h2 id="home-faq-preview">{copy.modals.faq.title}</h2>
              <div className="faq-list">
                {copy.modals.faq.items.slice(0, 2).map((faqItem, idx) => (
                  <details className="faq-row" key={idx} open>
                    <summary className="faq-row__btn">
                      <span>{faqItem.q}</span>
                    </summary>
                    <p className="faq-row__answer">{faqItem.a}</p>
                  </details>
                ))}
              </div>
              <div className="routing-helper__actions no-print" style={{ marginTop: "14px" }}>
                <a
                  href={buildPath(lang, "faq")}
                  className="btn-secondary"
                  onClick={(e) => handleLinkClick(e, lang, "faq")}
                >
                  <span>{copy.footer.links.faq}</span>
                  <ArrowForwardIcon size={17} />
                </a>
                <a
                  href={buildPath(lang, "disclaimer")}
                  className="btn-ghost"
                  onClick={(e) => handleLinkClick(e, lang, "disclaimer")}
                >
                  {copy.footer.links.scope}
                </a>
                <a
                  href={buildPath(lang, "privacy")}
                  className="btn-ghost"
                  onClick={(e) => handleLinkClick(e, lang, "privacy")}
                >
                  {copy.footer.links.privacy}
                </a>
                <button
                  type="button"
                  className="btn-ghost inline-icon-link"
                  onClick={() => handleOpenReport("home_digest")}
                >
                  <MailFeedbackIcon size={17} />
                  <span>{copy.footer.links.reportCorrection}</span>
                </button>
              </div>
            </section>
          </section>
        )}

        {activeJourney && (
          <section className="journey-workspace" aria-live="polite">
            <div className="journey-topbar no-print">
              <a
                href={buildPath(lang, "home")}
                className="btn-ghost"
                onClick={(e) => handleLinkClick(e, lang, "home")}
              >
                <ArrowBackIcon size={18} />
                <span>{copy.common.backToSituations}</span>
              </a>
              <p className="privacy-chip">
                <LockPrivacyIcon size={16} />
                <span>{copy.common.privacyBanner}</span>
              </p>
            </div>

            {activeJourney === "01" && (
              <BorrowSmartCalculator
                copy={copy}
                lang={lang}
                routeKey={routeKey}
                existingEmis={existingEmisTotal}
                onRecordOutcome={(bucket) => handleRecordOutcome("borrow_smart", bucket)}
                onNavigate={openRoute}
              />
            )}

            {activeJourney === "02" && (
              <CreditObligationPlanner
                copy={copy}
                lang={lang}
                routeKey={routeKey}
                obligations={obligations}
                setObligations={setObligations}
                onGoToPressure={() => openJourney("03")}
                onRecordOutcome={(bucket) => handleRecordOutcome("manage_credit", bucket)}
                onNavigate={openRoute}
              />
            )}

            {activeJourney === "03" && (
              <FinancialPressureCheck
                copy={copy}
                lang={lang}
                routeKey={routeKey}
                obligations={obligations}
                onGoToRights={() => openJourney("04")}
                onOpenUrgent={handleOpenUrgent}
                onRecordOutcome={(bucket) => handleRecordOutcome("pressure_support", bucket)}
                onNavigate={openRoute}
              />
            )}

            {activeJourney === "04" && (
              <RecoveryRightsNavigator
                copy={copy}
                lang={lang}
                routeKey={routeKey}
                onOpenUrgent={handleOpenUrgent}
                onRecordOutcome={(bucket) => handleRecordOutcome("recovery_grievance", bucket)}
                onNavigate={openRoute}
              />
            )}
          </section>
        )}

        {routeKey === "privacy" && (
          <PrivacyPolicy copy={copy} lang={lang} mode="page" onNavigate={openRoute} onOpenReport={() => handleOpenReport("privacy_page")} />
        )}
        {routeKey === "disclaimer" && (
          <ScopeBoundariesSection copy={copy} lang={lang} mode="page" onNavigate={openRoute} onOpenReport={() => handleOpenReport("disclaimer_page")} />
        )}
        {routeKey === "dosDonts" && (
          <DosDontsSection copy={copy} lang={lang} mode="page" onNavigate={openRoute} />
        )}
        {routeKey === "faq" && (
          <FaqSection copy={copy} lang={lang} mode="page" onNavigate={openRoute} />
        )}
      </main>

      <footer className="site-footer no-print">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <strong>{copy.footer.brandLine}</strong>
            <p>{copy.footer.balanceNote}</p>
            <small>{copy.footer.verifiedStamp}</small>
            <p className="site-footer__contact">
              <span>{copy.footer.contactLabel} </span>
              <a
                href={`mailto:${DEVELOPER_EMAIL}`}
                onClick={() =>
                  trackGa4Event("report_issue_share", {
                    language: lang,
                    route_key: routeKey,
                    action_name: "footer_mailto_link",
                  })
                }
              >
                {DEVELOPER_EMAIL}
              </a>
            </p>
          </div>

          <nav className="site-footer__links" aria-label={copy.footer.navAria}>
            <a href={buildPath(lang, "privacy")} onClick={(e) => handleFooterTrustClick(e, "privacy")}>
              {copy.footer.links.privacy}
            </a>
            <a href={buildPath(lang, "disclaimer")} onClick={(e) => handleFooterTrustClick(e, "disclaimer")}>
              {copy.footer.links.scope}
            </a>
            <a href={buildPath(lang, "dosDonts")} onClick={(e) => handleFooterTrustClick(e, "dosDonts")}>
              {copy.footer.links.dosDonts}
            </a>
            <a href={buildPath(lang, "faq")} onClick={(e) => handleFooterTrustClick(e, "faq")}>
              {copy.footer.links.faq}
            </a>
            <button
              type="button"
              className="footer-report-btn"
              onClick={() => handleOpenReport("footer_button")}
            >
              <MailFeedbackIcon size={17} />
              <span>{copy.footer.links.reportCorrection}</span>
            </button>
          </nav>
        </div>
      </footer>

      <EmergencyBanner copy={copy} lang={lang} routeKey={routeKey} isOpen={urgentOpen} onClose={() => setUrgentOpen(false)} />
      <ReportFeedbackModal copy={copy} lang={lang} routeKey={routeKey} isOpen={reportOpen} onClose={() => setReportOpen(false)} />

      {modalOverlay === "privacy" && (
        <PrivacyPolicy
          copy={copy}
          lang={lang}
          mode="modal"
          onClose={() => setModalOverlay(null)}
          onNavigate={openRoute}
          onOpenReport={() => {
            setModalOverlay(null);
            handleOpenReport("privacy_modal");
          }}
        />
      )}
      {modalOverlay === "disclaimer" && (
        <ScopeBoundariesSection
          copy={copy}
          lang={lang}
          mode="modal"
          onClose={() => setModalOverlay(null)}
          onNavigate={openRoute}
          onOpenReport={() => {
            setModalOverlay(null);
            handleOpenReport("disclaimer_modal");
          }}
        />
      )}
      {modalOverlay === "dosDonts" && (
        <DosDontsSection copy={copy} lang={lang} mode="modal" onClose={() => setModalOverlay(null)} onNavigate={openRoute} />
      )}
      {modalOverlay === "faq" && (
        <FaqSection copy={copy} lang={lang} mode="modal" onClose={() => setModalOverlay(null)} onNavigate={openRoute} />
      )}
    </div>
  );
}
