import { useState } from "react";
import { trackGa4Event } from "../utils/analytics.js";
import { LockPrivacyIcon, PrintDocIcon } from "./ExpressiveIcons.jsx";

/**
 * Shared-device privacy guard (Decision D-20):
 * Shows a calm warning before saving/printing sensitive debt notes on shared phones.
 */
export function SharedDeviceExportGuard({ copy, lang = "en", routeKey = "home", onPrintReady }) {
  const [confirming, setConfirming] = useState(false);

  const handleConfirm = () => {
    setConfirming(false);
    trackGa4Event("summary_print_confirm", {
      language: lang,
      route_key: routeKey,
      action_name: "print_summary",
    });
    if (onPrintReady) onPrintReady();
    window.print();
  };

  return (
    <div className="shared-export-guard no-print">
      {!confirming ? (
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setConfirming(true)}
        >
          <PrintDocIcon size={18} />
          <span>{copy.common.printSummary}</span>
        </button>
      ) : (
        <div className="shared-export-confirm" role="region" aria-label={copy.common.sharedDeviceTitle}>
          <p className="shared-export-confirm__title">
            <LockPrivacyIcon size={18} />
            <strong>{copy.common.sharedDeviceTitle}</strong>
          </p>
          <p className="shared-export-confirm__body">{copy.common.sharedDeviceWarning}</p>
          <div className="shared-export-confirm__actions">
            <button type="button" className="btn-primary" onClick={handleConfirm}>
              {copy.common.confirmSave}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setConfirming(false)}>
              {copy.common.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
