/**
 * Material 3 Expressive rounded inline SVG icons & visual situation badges.
 * Zero-dependency inline vectors engineered for instant offline/2G rendering
 * and glanceable Tier-3 comprehension alongside Hindi, Marathi & English labels.
 */

function IconBase({ size = 20, className = "", children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`m3e-icon ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function ArrowBackIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path d="M19 12H6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11 6.5 5.5 12l5.5 5.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </IconBase>
  );
}

export function ArrowForwardIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path d="M5 12h13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M13 6.5 18.5 12 13 17.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </IconBase>
  );
}

export function ExternalLinkIcon({ size = 16 }) {
  return (
    <IconBase size={size}>
      <path d="M14 4h6v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 4 11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </IconBase>
  );
}

export function ChevronIcon({ expanded = false, size = 18 }) {
  return (
    <IconBase size={size} className={expanded ? "is-rotated" : ""}>
      <path
        d="M6.5 9.5 12 15l5.5-5.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </IconBase>
  );
}

export function CloseIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path d="M7 7l10 10M17 7 7 17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </IconBase>
  );
}

export function ListenWaveIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path
        d="M10.5 5.5 6 9H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3l4.5 3.5a.8.8 0 0 0 1.3-.6V6.1a.8.8 0 0 0-1.3-.6Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M15.2 8.7a4.8 4.8 0 0 1 0 6.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M18.3 5.8a8.8 8.8 0 0 1 0 12.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </IconBase>
  );
}

export function StopSquareIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path
        d="M10.5 5.5 6 9H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3l4.5 3.5a.8.8 0 0 0 1.3-.6V6.1a.8.8 0 0 0-1.3-.6Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="14.5" y="8.5" width="7" height="7" rx="2" fill="currentColor" />
    </IconBase>
  );
}

export function EmergencyShieldIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path
        d="M12 3.2 4.8 6.1v5.5c0 4.6 3 8.3 7.2 9.4 4.2-1.1 7.2-4.8 7.2-9.4V6.1L12 3.2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12 8.5v4.5M12 16h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </IconBase>
  );
}

export function EraseExitIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path
        d="M15 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M10 12h10m-3.2-3.2L20 12l-3.2 3.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </IconBase>
  );
}

export function CompassHelperIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="m15.2 8.8-2.1 5-4.3 1.4 2.1-5 4.3-1.4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </IconBase>
  );
}

export function PhoneCallIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path
        d="M6.6 3.8h2.6a1.4 1.4 0 0 1 1.4 1.1l.6 2.8a1.4 1.4 0 0 1-.6 1.4l-1.5 1a11 11 0 0 0 4.8 4.8l1-1.5a1.4 1.4 0 0 1 1.4-.6l2.8.6a1.4 1.4 0 0 1 1.1 1.4v2.6a1.6 1.6 0 0 1-1.7 1.6C10 19.6 4.4 14 4.9 5.5a1.6 1.6 0 0 1 1.7-1.7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </IconBase>
  );
}

export function PrintDocIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path d="M7 8V4h10v4" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <rect x="4" y="8" width="16" height="8" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M7 14h10v6H7v-6Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="var(--paper)" />
    </IconBase>
  );
}

export function CopyDraftIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <rect x="9" y="8" width="11" height="12" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </IconBase>
  );
}

export function CheckCircleIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="m8.5 12.2 2.4 2.4 4.8-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </IconBase>
  );
}

export function CashInHandIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <rect x="3" y="6" width="18" height="12" rx="3" fill="var(--leaf-soft)" stroke="currentColor" strokeWidth="2" />
      <path d="M9 10h4.5M9 12.5h3.5M9 10c1.4 0 2.3.8 2.3 1.9 0 1.2-1 1.9-2.3 1.9l2.6 2.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </IconBase>
  );
}

export function CoinsReturnedIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <ellipse cx="9" cy="9" rx="5.5" ry="2.5" fill="var(--amber-bg)" stroke="currentColor" strokeWidth="1.9" />
      <path d="M3.5 9v3.5c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V9" stroke="currentColor" strokeWidth="1.9" />
      <path d="M3.5 12.5V16c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-3.5" stroke="currentColor" strokeWidth="1.9" />
      <path d="M18.5 15V6m-2.3 2.3L18.5 6l2.3 2.3" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </IconBase>
  );
}

export function ClockWindowIcon({ size = 20 }) {
  return (
    <IconBase size={size}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </IconBase>
  );
}

export function LockPrivacyIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.8" stroke="currentColor" strokeWidth="2" />
      <path d="M8 10.5V7.8a4 4 0 1 1 8 0v2.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="15.2" r="1.1" fill="currentColor" />
    </IconBase>
  );
}

export function BankBuildingIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path d="M3.5 9.5 12 4l8.5 5.5H3.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M6 10v7M10 10v7M14 10v7M18 10v7M3.5 19.5h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </IconBase>
  );
}

export function IdCardIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.8" stroke="currentColor" strokeWidth="2" />
      <circle cx="8.5" cy="11" r="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5.8 15.5c.7-1.4 2-2 2.7-2s2 .6 2.7 2M13.5 10h4.5M13.5 13.5h3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </IconBase>
  );
}

export function ReceiptDocIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path d="M6 3.5h12v17l-2.2-1.6-1.9 1.6-1.9-1.6-1.9 1.6-1.9-1.6L6 20.5v-17Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M9 8.5h6M9 12h4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </IconBase>
  );
}

export function PhoneAlertIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path d="M6.6 4.2h2.4a1.3 1.3 0 0 1 1.3 1l.5 2.4a1.3 1.3 0 0 1-.5 1.3l-1.3.9a9.8 9.8 0 0 0 4.2 4.2l.9-1.3a1.3 1.3 0 0 1 1.3-.5l2.4.5a1.3 1.3 0 0 1 1 1.3v2.4a1.5 1.5 0 0 1-1.6 1.5C9.5 18.6 4.5 13.5 5 5.8a1.5 1.5 0 0 1 1.6-1.6Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 4v4.2M16 10.6h.01" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </IconBase>
  );
}

export function ChatMessageIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9.5L5.5 20v-2.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M8 10.2h8M8 13.3h5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </IconBase>
  );
}

export function DoorstepHomeIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 20.5v-6h4v6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </IconBase>
  );
}

export function PlusNoteIcon({ size = 17 }) {
  return (
    <IconBase size={size}>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </IconBase>
  );
}

export function MailFeedbackIcon({ size = 18 }) {
  return (
    <IconBase size={size}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.8" stroke="currentColor" strokeWidth="2" />
      <path d="m4.8 7.2 7.2 5.2 7.2-5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="18.2" cy="6.2" r="2.1" fill="var(--saffron)" stroke="var(--paper)" strokeWidth="1.1" />
    </IconBase>
  );
}

/**
 * M3 Expressive organic shape badge container for Home situation cards.
 */
export function SituationExpressiveIcon({ situationKey, size = 28 }) {
  return (
    <span className={`m3e-shape-badge m3e-shape-badge--${situationKey}`} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        {situationKey === "borrow" && (
          <>
            <path d="M14 5v17M8.5 22h11M7.5 10l6.5-2.5L20.5 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="m7.5 10-2.5 5a3 3 0 0 0 5 0l-2.5-5Zm13 0-2.5 5a3 3 0 0 0 5 0l-2.5-5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </>
        )}
        {situationKey === "manage" && (
          <>
            <rect x="4.5" y="6.5" width="19" height="17" rx="4" stroke="currentColor" strokeWidth="2" />
            <path d="M9 4v4M19 4v4M4.5 11.5h19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="10.5" cy="16" r="1.5" fill="var(--saffron)" />
            <circle cx="15" cy="16" r="1.5" fill="var(--saffron)" />
          </>
        )}
        {situationKey === "pressure" && (
          <>
            <path d="M14 21.5s-7.5-4.8-7.5-10.2a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8c0 5.4-7.5 10.2-7.5 10.2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M11.5 11.5h5M11.5 13.8h3.5M12 11.5c1.5 0 2.2.7 2.2 1.8 0 1-.8 1.7-2.2 1.7l2.5 2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {situationKey === "rights" && (
          <>
            <path d="M14 3.8 6 7.2v6c0 5 3.4 9.1 8 10.6 4.6-1.5 8-5.6 8-10.6v-6L14 3.8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="m10.5 13.8 2.4 2.4 4.8-4.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
    </span>
  );
}
