import * as React from "react";

const MOBILE_BREAKPOINT = 768;
const APP_FRAME_SELECTOR = "[data-app-frame]";

function getLayoutWidth(): number {
  const frame = document.querySelector<HTMLElement>(APP_FRAME_SELECTOR);
  // Use layout width (`clientWidth`), not visual width (`getBoundingClientRect`),
  // so CSS `scale` on `.app-chassis` never flips mobile/desktop mode.
  return frame ? frame.clientWidth : window.innerWidth;
}

export function useIsMobile() {
  // Initialize to false so the first client render matches the server
  // (which has no window and renders the desktop variant). The correct
  // value is applied in the effect below. Reading window.innerWidth
  // synchronously here would render the mobile Sheet on the client while
  // the server rendered the desktop sidebar -> hydration mismatch.
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const frame = document.querySelector<HTMLElement>(APP_FRAME_SELECTOR);
    const onChange = () => {
      setIsMobile(getLayoutWidth() < MOBILE_BREAKPOINT);
    };
    const resizeObserver =
      frame && typeof ResizeObserver !== "undefined" ? new ResizeObserver(onChange) : null;
    if (frame) resizeObserver?.observe(frame);
    mql.addEventListener("change", onChange);
    onChange();
    return () => {
      resizeObserver?.disconnect();
      mql.removeEventListener("change", onChange);
    };
  }, []);

  return isMobile;
}
