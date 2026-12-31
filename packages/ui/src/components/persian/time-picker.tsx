"use client";

import { Clock, X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

import { toPersianDigits } from "../../lib/number";
import { cn } from "../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../primitives/popover";

export interface ParsedTime {
  /** Two-digit 24-hour value, `00`–`23`. */
  hour: string;
  /** Two-digit minute value, `00`–`59`. */
  minute: string;
}

const TIME_RE = /^(\d{1,2}):(\d{2})$/;

/** Parses a 24-hour `HH:MM` machine value; returns `null` for empty/invalid input. */
export function parseTimeValue(value: string): ParsedTime | null {
  const match = TIME_RE.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return {
    hour: String(hour).padStart(2, "0"),
    minute: String(minute).padStart(2, "0"),
  };
}

function buildOptions(count: number, step = 1): string[] {
  const options: string[] = [];
  for (let value = 0; value < count; value += step) {
    options.push(String(value).padStart(2, "0"));
  }
  return options;
}

const HOURS = buildOptions(24);
/** ۰۰، ۱۰، …، ۵۰ */
const MINUTES = buildOptions(60, 10);

const ROW_HEIGHT = 40;
const VISIBLE_ROWS = 5;
const LIST_HEIGHT = ROW_HEIGHT * VISIBLE_ROWS;
const EDGE_PADDING = (LIST_HEIGHT - ROW_HEIGHT) / 2;
/** Label row (`leading-4` + `gap-1`) above each column list. */
const LABEL_HEIGHT = 20;
const SCROLL_SETTLE_MS = 120;
const PROGRAMMATIC_SCROLL_MS = 450;

function vibrate() {
  try {
    navigator.vibrate?.(8);
  } catch {
    // Vibration is unsupported or blocked; selection feedback is optional.
  }
}

const FADE_MASK =
  "linear-gradient(to bottom, transparent 0%, black 30%, black 70%, transparent 100%)";

interface TimeColumnProps {
  label: string;
  options: string[];
  value: string | null;
  onSelect: (value: string) => void;
}

function TimeColumn({ label, options, value, onSelect }: TimeColumnProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const programmaticRef = useRef(false);
  const programmaticTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  const scrollToOption = useCallback(
    (option: string, smooth: boolean) => {
      const list = listRef.current;
      const index = options.indexOf(option);
      if (!list || index < 0) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.scrollTo({
        top: index * ROW_HEIGHT,
        behavior: smooth && !reduced ? "smooth" : "auto",
      });
    },
    [options],
  );

  // Center the current value once each time the popup opens (mount).
  useEffect(() => {
    if (valueRef.current) scrollToOption(valueRef.current, false);
    return () => {
      if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    };
  }, [scrollToOption]);

  function emit(option: string) {
    if (option === valueRef.current) return;
    vibrate();
    onSelect(option);
  }

  function handleClick(option: string) {
    programmaticRef.current = true;
    if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);
    programmaticTimerRef.current = setTimeout(() => {
      programmaticRef.current = false;
    }, PROGRAMMATIC_SCROLL_MS);
    scrollToOption(option, true);
    emit(option);
  }

  function handleScroll() {
    if (programmaticRef.current) return;
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => {
      const list = listRef.current;
      if (!list) return;
      const index = Math.max(
        0,
        Math.min(options.length - 1, Math.round(list.scrollTop / ROW_HEIGHT)),
      );
      const option = options[index];
      if (option) emit(option);
    }, SCROLL_SETTLE_MS);
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
      <span className="text-muted-foreground text-[11px] leading-4 font-medium">{label}</span>
      <div
        ref={listRef}
        role="listbox"
        aria-label={label}
        onScroll={handleScroll}
        className="w-full snap-y snap-mandatory overflow-y-auto overscroll-contain"
        style={{
          height: LIST_HEIGHT,
          paddingTop: EDGE_PADDING,
          paddingBottom: EDGE_PADDING,
          maskImage: FADE_MASK,
          WebkitMaskImage: FADE_MASK,
        }}
      >
        <div className="flex flex-col">
          {options.map((option) => {
            const selected = option === value;
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => handleClick(option)}
                // `h-10` opts out of the mobile 44px touch-target rule so the row
                // height stays equal to `ROW_HEIGHT` for the scroll math.
                className={cn(
                  "focus-visible:ring-ring/50 flex h-10 w-full shrink-0 snap-center items-center justify-center rounded-xl text-base tabular-nums transition-[color,transform] duration-150 outline-none focus-visible:ring-2",
                  selected
                    ? "text-primary scale-110 font-bold"
                    : "text-muted-foreground hover:text-foreground",
                )}
                style={{ height: ROW_HEIGHT }}
              >
                {toPersianDigits(option)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export interface TimePickerProps {
  /** 24-hour `HH:MM` machine value, or `""` when unset. Never Persian digits. */
  value: string;
  onChange: (value: string) => void;
  /** Accessible label for the picker. */
  "aria-label"?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * 24-hour time picker with Persian digits (no AM/PM). The trigger looks like
 * the shared `Input`; the popup is a compact wheel-style card with centered
 * hour/minute selection, a framed selection band, and haptic feedback where
 * supported. Emits `HH:MM` with Latin digits for machine-safe storage.
 */
export function TimePicker({
  value,
  onChange,
  "aria-label": ariaLabel = "ساعت",
  className,
  disabled = false,
}: TimePickerProps) {
  const parsed = parseTimeValue(value);
  const hour = parsed?.hour ?? null;
  const minute = parsed?.minute ?? null;

  function handleHourChange(next: string) {
    onChange(`${next}:${minute ?? "00"}`);
  }

  function handleMinuteChange(next: string) {
    onChange(`${hour ?? "00"}:${next}`);
  }

  return (
    <div dir="ltr" className={cn("relative", className)}>
      <Popover>
        <PopoverTrigger
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          className="border-input bg-background text-foreground focus-visible:border-ring focus-visible:ring-ring/50 data-[popup-open]:border-ring data-[popup-open]:ring-ring/50 flex h-11 w-full items-center gap-2 rounded-2xl border px-3 pe-11 text-base transition-colors outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 md:h-10 md:pe-9 md:text-sm"
        >
          <Clock className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          <span
            className={cn(
              "flex-1 text-start tabular-nums",
              parsed ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {parsed ? `${toPersianDigits(parsed.hour)}:${toPersianDigits(parsed.minute)}` : "ساعت"}
          </span>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--anchor-width) min-w-52 p-2">
          <div dir="ltr" className="relative flex items-stretch gap-1">
            <div
              aria-hidden="true"
              className="border-primary/40 bg-primary/8 pointer-events-none absolute inset-x-0 h-10 -translate-y-1/2 rounded-xl border shadow-sm transition-[border-color,background-color] duration-200"
              style={{ top: LABEL_HEIGHT + LIST_HEIGHT / 2 }}
            />
            <TimeColumn label="ساعت" options={HOURS} value={hour} onSelect={handleHourChange} />
            <span
              aria-hidden="true"
              className="text-foreground/80 relative z-10 flex w-3 shrink-0 items-center justify-center pt-5 text-lg font-bold"
            >
              :
            </span>
            <TimeColumn
              label="دقیقه"
              options={MINUTES}
              value={minute}
              onSelect={handleMinuteChange}
            />
          </div>
        </PopoverContent>
      </Popover>

      {parsed ? (
        <button
          type="button"
          aria-label={`پاک کردن ${ariaLabel}`}
          disabled={disabled}
          onClick={() => onChange("")}
          className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 absolute end-0.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 md:end-1.5 md:size-7 md:rounded-lg"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
