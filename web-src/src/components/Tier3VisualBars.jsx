import { CashInHandIcon, CoinsReturnedIcon } from "./ExpressiveIcons.jsx";

/**
 * Visual money-stack comparison bars for Tier-3 comprehension:
 * Shows In-Hand Cash vs Extra Interest/Fees vs Total Paid Back with M3E visual anchors.
 */
export function Tier3VisualBars({ inHand, totalReturned, extraCost, labels }) {
  const safeInHand = Math.max(0, Number(inHand) || 0);
  const safeTotal = Math.max(0, Number(totalReturned) || 0);
  const safeExtra = Math.max(0, Number(extraCost) || 0);
  const maxVal = Math.max(safeInHand, safeTotal, 1);

  const inHandWidth = Math.max(8, Math.round((safeInHand / maxVal) * 100));
  const totalWidth = Math.max(8, Math.round((safeTotal / maxVal) * 100));
  const extraShare = safeTotal > 0 ? Math.min(100, Math.round((safeExtra / safeTotal) * 100)) : 0;

  return (
    <div className="visual-money-bars" aria-label={labels.title}>
      <p className="visual-money-bars__title">{labels.title}</p>

      <div className="money-bar-row">
        <div className="money-bar-row__meta">
          <span className="inline-icon-text">
            <CashInHandIcon size={18} />
            <span>{labels.inHand}</span>
          </span>
          <strong>₹{Math.round(safeInHand).toLocaleString("en-IN")}</strong>
        </div>
        <div className="money-bar-track" aria-hidden="true">
          <div className="money-bar-fill money-bar-fill--inhand" style={{ width: `${inHandWidth}%` }} />
        </div>
      </div>

      <div className="money-bar-row">
        <div className="money-bar-row__meta">
          <span className="inline-icon-text">
            <CoinsReturnedIcon size={18} />
            <span>{labels.totalReturned}</span>
          </span>
          <strong>₹{Math.round(safeTotal).toLocaleString("en-IN")}</strong>
        </div>
        <div className="money-bar-track" aria-hidden="true">
          <div className="money-bar-fill money-bar-fill--total" style={{ width: `${totalWidth}%` }}>
            {extraShare > 0 && (
              <span
                className="money-bar-fill__extra"
                style={{ width: `${extraShare}%` }}
                title={labels.extraPaid}
              />
            )}
          </div>
        </div>
        <p className="money-bar-row__extra-note">
          <span className="status-dot status-dot--amber" aria-hidden="true" />
          <span>
            {labels.extraPaid}: <strong>₹{Math.round(safeExtra).toLocaleString("en-IN")}</strong>
          </span>
        </p>
      </div>
    </div>
  );
}
