// ── TOP BAR ────────────────────────────────────────────────

import type { WorldConfig } from "../game/worlds";
import { useProgress } from "../state/progress";

type TopBarProps = {
  world?: WorldConfig;
  onOpenPicker: () => void;
};

export function TopBar({ world, onOpenPicker }: TopBarProps) {
  const { companion, musicOn, toggleMusic } = useProgress();

  return (
    <div className="topbar">
      {world ? (
        <div className="brand">
          <div className="brandmark" id="worldBrandMark">
            {world.icon}
          </div>
          <div>
            <span id="worldTitle">{world.title}</span>
            <small id="worldSubtitle">{world.subtitle}</small>
          </div>
        </div>
      ) : (
        <div className="brand">
          <button
            type="button"
            className="brandmark"
            id="hubBrandMark"
            onClick={onOpenPicker}
            aria-haspopup="dialog"
            title={`همراه فعلی: ${companion.name} — برای تغییر بزن`}
            aria-label={`تغییر دوست؛ همراه فعلی ${companion.name}`}
          >
            {companion.icon}
          </button>
          <div>
            شهر ریاضی سوم
            <small>بازی و یادگیری ریاضی کلاس سوم ✨</small>
          </div>
        </div>
      )}

      <div className="top-actions">
        {world && (
          <button
            type="button"
            className="pill companion-pill"
            id="worldCompanionBtn"
            onClick={onOpenPicker}
            aria-haspopup="dialog"
            title={`همراه فعال: ${companion.name} — برای تغییر بزن`}
          >
            <span id="worldCompanionIcon">{companion.icon}</span>
            <span className="hide-sm" id="worldCompanionName">
              {companion.name}
            </span>
          </button>
        )}
        <button type="button" className="pill" id="musicBtn" onClick={toggleMusic}>
          {musicOn ? "🎵 آهنگ روشن" : "🎵 آهنگ خاموش"}
        </button>
      </div>
    </div>
  );
}
