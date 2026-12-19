/**
 * Portal overlays into the app frame so they stay inside the phone-width shell
 * and inherit its container-query breakpoints. Falls back to Base UI's default
 * (`document.body`) when no frame is mounted (e.g. during SSR).
 */
export function getPortalContainer(): HTMLElement | undefined {
  if (typeof document === "undefined") return undefined;
  return document.querySelector<HTMLElement>("[data-app-frame]") ?? undefined;
}
