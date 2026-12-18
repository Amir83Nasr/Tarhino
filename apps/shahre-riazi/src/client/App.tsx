// ── APP SHELL ──────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";

import { CompanionModal } from "./components/CompanionModal";
import { HubPage } from "./components/HubPage";
import { TopBar } from "./components/TopBar";
import { WorldPage } from "./components/WorldPage";
import { gameAudio } from "./game/audio";
import { WORLDS } from "./game/worlds";
import { useProgress } from "./state/progress";
import { RouterProvider, useRouter } from "./state/router";

function AppShell() {
  const { route } = useRouter();
  const { companion } = useProgress();
  const [pickerOpen, setPickerOpen] = useState(false);

  const openPicker = useCallback(() => {
    gameAudio.playSfx("click");
    setPickerOpen(true);
  }, []);
  const closePicker = useCallback(() => setPickerOpen(false), []);

  useEffect(() => {
    document.title = `شهر ریاضی سوم | ماجراجویی با ${companion.name}`;
  }, [companion.name]);

  const world = route.page === "world" ? WORLDS[route.worldKey] : undefined;

  return (
    <div className="app">
      <TopBar world={world} onOpenPicker={openPicker} />
      {route.page === "hub" ? (
        <HubPage onOpenPicker={openPicker} />
      ) : (
        <WorldPage key={route.worldKey} worldKey={route.worldKey} />
      )}
      <CompanionModal open={pickerOpen} onClose={closePicker} />
    </div>
  );
}

export function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}
