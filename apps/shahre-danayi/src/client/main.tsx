// ── CLIENT ENTRY ───────────────────────────────────────────

import { createRoot } from "react-dom/client";

import { App } from "./App";
import { gameAudio } from "./game/audio";
import { ProgressProvider } from "./state/progress";
import { assetUrl } from "./state/routes";

gameAudio.init();

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root not found");

createRoot(container).render(
  <ProgressProvider>
    <App />
  </ProgressProvider>,
);

if ("serviceWorker" in navigator) {
  const { protocol } = window.location;
  if (protocol === "https:" || protocol === "http:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(assetUrl("sw.js")).catch(() => {
        // Offline caching is a progressive enhancement; ignore registration failures.
      });
    });
  }
}
