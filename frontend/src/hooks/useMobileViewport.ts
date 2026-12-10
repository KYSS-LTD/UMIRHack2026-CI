import { useEffect } from "react";

/** Keep the composer above the on-screen keyboard, including Telegram's webview. */
export function useMobileViewport(mobile: boolean) {
  useEffect(() => {
    if (!mobile) return;
    const root = document.documentElement;
    const viewport = window.visualViewport;
    let restingHeight = window.innerHeight;
    const update = () => {
      const height = viewport?.height ?? window.innerHeight;
      const editing = document.activeElement?.matches("input, textarea, [contenteditable=true]");
      if (!editing) restingHeight = window.innerHeight;
      root.style.setProperty("--mobile-viewport-h", `${height}px`);
      root.dataset.keyboardOpen = String(!!editing && restingHeight - height > 120);
    };
    update();
    viewport?.addEventListener("resize", update);
    window.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      root.style.removeProperty("--mobile-viewport-h");
      delete root.dataset.keyboardOpen;
    };
  }, [mobile]);
}
