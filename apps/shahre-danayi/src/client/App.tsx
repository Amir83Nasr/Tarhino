// ── APP SHELL ──────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";

import { CompanionModal } from "./components/CompanionModal";
import { HubPage } from "./components/HubPage";
import { StartOverlay } from "./components/StartOverlay";
import { TopBar } from "./components/TopBar";
import { WorldPage } from "./components/WorldPage";
import { gameAudio } from "./game/audio";
import { type Grade, normalizeSubject, type Subject, WORLDS } from "./game/worlds";
import { useProgress } from "./state/progress";
import { RouterProvider, useRouter } from "./state/router";
import { hubHref } from "./state/routes";

function AppShell() {
  const { route, navigate } = useRouter();
  const {
    grade: storedGrade,
    setGrade,
    subject: storedSubject,
    setSubject,
    companion,
  } = useProgress();
  const [pickerOpen, setPickerOpen] = useState(false);

  const activeGrade: Grade = route.grade ?? storedGrade;
  const activeSubject: Subject = normalizeSubject(
    route.page === "world" ? route.subject : (route.subject ?? storedSubject),
    activeGrade,
  );

  useEffect(() => {
    if (route.grade && route.grade !== storedGrade) {
      setGrade(route.grade);
    }
  }, [route.grade, storedGrade, setGrade]);

  useEffect(() => {
    if (route.subject && route.subject !== storedSubject) {
      setSubject(route.subject);
    }
  }, [route.subject, storedSubject, setSubject]);

  const handleSelectGrade = useCallback(
    (nextGrade: Grade) => {
      if (nextGrade === activeGrade && route.page === "hub") return;
      gameAudio.playSfx("mode");
      const nextSubject = normalizeSubject(activeSubject, nextGrade);
      setGrade(nextGrade);
      setSubject(nextSubject);
      navigate(hubHref(nextGrade, nextSubject));
    },
    [activeGrade, activeSubject, route.page, setGrade, setSubject, navigate],
  );

  const handleSelectSubject = useCallback(
    (nextSubject: Subject) => {
      const normalized = normalizeSubject(nextSubject, activeGrade);
      if (normalized === activeSubject && route.page === "hub") return;
      gameAudio.playSfx("mode");
      setSubject(normalized);
      navigate(hubHref(activeGrade, normalized));
    },
    [activeGrade, activeSubject, route.page, setSubject, navigate],
  );

  const openPicker = useCallback(() => {
    gameAudio.playSfx("click");
    setPickerOpen(true);
  }, []);
  const closePicker = useCallback(() => setPickerOpen(false), []);

  const world = route.page === "world" ? WORLDS[route.worldKey] : undefined;

  const ambientIcons =
    activeSubject === "farsi"
      ? ["🔤", "📖", "✨", companion.icon, "🌸", "⭐"]
      : [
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
      <TopBar
        world={world}
        grade={activeGrade}
        subject={activeSubject}
        onSelectGrade={handleSelectGrade}
        onSelectSubject={handleSelectSubject}
      />
      {route.page === "hub" ? (
        <HubPage grade={activeGrade} subject={activeSubject} onOpenPicker={openPicker} />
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
