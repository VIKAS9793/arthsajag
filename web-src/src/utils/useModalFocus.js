import { useEffect } from "react";

/**
 * Shared accessible dialog hook: handles Escape-key dismissal, moves initial focus
 * to the close button/target on mount, and restores focus to the trigger element on unmount.
 */
export function useModalFocus(isOpen, closeRef, onClose) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (closeRef?.current) {
      closeRef.current.focus();
    }

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      }
    };
  }, [isOpen, closeRef, onClose]);
}
