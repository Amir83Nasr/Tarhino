// ── CLIENT ENTRY ───────────────────────────────────────────

import { createRoot } from "react-dom/client";

import { App } from "./App";
import { gameAudio } from "./game/audio";
import { ProgressProvider } from "./state/progress";

gameAudio.init();

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root not found");

createRoot(container).render(
  <ProgressProvider>
    <App />
  </ProgressProvider>,
);
