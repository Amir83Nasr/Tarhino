// ── APP SHELL ──────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";

import { CompanionModal } from "./components/CompanionModal";
import { HubPage } from "./components/HubPage";
import { TopBar } from "./components/TopBar";
import { WorldPage } from "./components/WorldPage";
import { gameAudio } from "./game/audio";
import { type Grade, GRADES, WORLDS } from "./game/worlds";
import { useProgress } from "./state/progress";
import { RouterProvider, useRouter } from "./state/router";

function AppShell() {
  const { route, navigate } = useRouter();
  const { companion, grade: storedGrade, setGrade } = useProgress();
  const [pickerOpen, setPickerOpen] = useState(false);

  const activeGrade: Grade = route.grade ?? storedGrade;
  const gradeMeta = GRADES[activeGrade];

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

  useEffect(() => {
    document.title = `${gradeMeta.title} | ماجراجویی با ${companion.name}`;
  }, [gradeMeta.title, companion.name]);

  const world = route.page === "world" ? WORLDS[route.worldKey] : undefined;

  return (
    <div className="app">
      <TopBar
        world={world}
        grade={activeGrade}
        onSelectGrade={handleSelectGrade}
        onOpenPicker={openPicker}
      />
      {route.page === "hub" ? (
        <HubPage grade={activeGrade} onSelectGrade={handleSelectGrade} onOpenPicker={openPicker} />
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
