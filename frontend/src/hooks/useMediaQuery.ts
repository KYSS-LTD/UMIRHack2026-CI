import { useSyncExternalStore } from "react";

export const PHONE_QUERY = "(max-width: 768px), (max-height: 500px) and (pointer: coarse)";

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = typeof matchMedia === "function" ? matchMedia(query) : null;
      media?.addEventListener("change", notify);
      return () => media?.removeEventListener("change", notify);
    },
    () => typeof matchMedia === "function" && matchMedia(query).matches,
    () => false,
  );
}
