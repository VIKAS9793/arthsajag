import { buildPath } from "../data/routes.js";
import { checkRuleFreshness, RULES_METADATA } from "../data/rulesPack.js";
import { ExternalLinkIcon } from "./ExpressiveIcons.jsx";

/**
 * Displays mandatory official source citation, review date, scope caveat,
 * persistent no-liability inline tool disclaimer, and 1 Jan 2027 staleness notice.
 */
export function SourceCaveatStrip({
  ruleId,
  copy,
  lang = "en",
  sourceOverride,
  caveatOverride,
  onNavigate,
}) {
  const rule = RULES_METADATA[ruleId];
  const freshness = checkRuleFreshness(ruleId);
  const sourceText = sourceOverride || rule?.citation || "";
  const verifiedDate = rule?.lastVerifiedDate || "2026-11-25";

  const handleLinkClick = (e, routeKey) => {
    if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onNavigate(routeKey);
    }
  };

  return (
    <div className="source-caveat-strip">
      {freshness.isStale && (
        <div className="staleness-banner" role="status">
          <span className="status-dot status-dot--amber" aria-hidden="true" />
          <span>{copy.common.stalenessNotice}</span>
        </div>
      )}
      <div className="inline-legal-disclaimer" role="note">
        <p>{copy.common.inlineToolDisclaimer}</p>
        <p className="inline-legal-disclaimer__links no-print">
          <a
            href={buildPath(lang, "disclaimer")}
            onClick={(e) => handleLinkClick(e, "disclaimer")}
          >
            {copy.footer.links.scope}
          </a>
          {" · "}
          <a
            href={buildPath(lang, "privacy")}
            onClick={(e) => handleLinkClick(e, "privacy")}
          >
            {copy.footer.links.privacy}
          </a>
        </p>
      </div>
      <div className="source-caveat-strip__meta">
        <p>
          <strong>{copy.common.sourceLabel}:</strong> {sourceText}{" "}
          {rule?.officialUrl && (
            <a href={rule.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-icon-link">
              <span>({new URL(rule.officialUrl).hostname})</span>
              <ExternalLinkIcon size={14} />
            </a>
          )}
        </p>
        <p>
          <strong>{copy.common.verifiedLabel}:</strong> {verifiedDate}
          {caveatOverride ? ` · ${copy.common.scopeCaveatLabel}: ${caveatOverride}` : ""}
        </p>
      </div>
    </div>
  );
}
