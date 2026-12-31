// ── APP SHELL ──────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";

import { CompanionModal } from "./components/CompanionModal";
import { HubPage } from "./components/HubPage";
import { StartOverlay } from "./components/StartOverlay";
import { TopBar } from "./components/TopBar";
import { WorldPage } from "./components/WorldPage";
import { gameAudio } from "./game/audio";
import { type Grade, WORLDS } from "./game/worlds";
import { useProgress } from "./state/progress";
import { RouterProvider, useRouter } from "./state/router";

function AppShell() {
  const { route, navigate } = useRouter();
  const { grade: storedGrade, setGrade, companion } = useProgress();
  const [pickerOpen, setPickerOpen] = useState(false);

  const activeGrade: Grade = route.grade ?? storedGrade;

  useEffect(() => {
    if (route.grade && route.grade !== storedGrade) {
      setGrade(route.grade);
    }
  }, [route.grade, storedGrade, setGrade]);

  const handleSelectGrade = useCallback(
    (nextGrade: Grade) => {
      if (nextGrade === activeGrade && route.page === "hub") return;
      gameAudio.playSfx("mode");
      setGrade(nextGrade);
      navigate(`index.html?grade=${nextGrade}`);
    },
    [activeGrade, route.page, setGrade, navigate],
  );

  const openPicker = useCallback(() => {
    gameAudio.playSfx("click");
    setPickerOpen(true);
  }, []);
  const closePicker = useCallback(() => setPickerOpen(false), []);

  const world = route.page === "world" ? WORLDS[route.worldKey] : undefined;

  const ambientIcons = [
    companion.floats[0] ?? companion.icon,
    companion.floats[1] ?? "✨",
    companion.floats[2] ?? "⭐",
    companion.icon,
    companion.floats[0] ?? "✨",
    companion.floats[1] ?? companion.icon,
  ];

  return (
    <div className="app">
      <div className="ambient-theme-layer" aria-hidden="true">
        {ambientIcons.map((icon, i) => (
          <span key={`${companion.id}-${i}`} className={`ambient-ico a${i + 1}`}>
            {icon}
          </span>
        ))}
      </div>
      <TopBar world={world} grade={activeGrade} onSelectGrade={handleSelectGrade} />
      {route.page === "hub" ? (
        <HubPage grade={activeGrade} onSelectGrade={handleSelectGrade} onOpenPicker={openPicker} />
      ) : (
        <WorldPage key={route.worldKey} worldKey={route.worldKey} />
      )}
      <CompanionModal open={pickerOpen} onClose={closePicker} />
      <StartOverlay />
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
