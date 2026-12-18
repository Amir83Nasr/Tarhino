"use client";

import { Clock, X } from "lucide-react";
import { useEffect, useRef } from "react";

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

interface TimeColumnProps {
  label: string;
  options: string[];
  value: string | null;
  onSelect: (value: string) => void;
}

function TimeColumn({ label, options, value, onSelect }: TimeColumnProps) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="text-muted-foreground text-center text-xs font-medium">{label}</span>
      <div
        role="listbox"
        aria-label={label}
        className="flex max-h-64 w-full flex-col gap-0.5 overflow-y-auto overscroll-contain pe-0.5"
      >
        {options.map((option) => {
          const selected = option === value;
          return (
            <button
              key={option}
              ref={selected ? selectedRef : undefined}
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => onSelect(option)}
              className={cn(
                "focus-visible:ring-ring/50 flex h-10 w-full shrink-0 items-center justify-center rounded-xl text-base tabular-nums transition-colors outline-none focus-visible:ring-2",
                selected
                  ? "bg-primary text-primary-foreground font-bold"
                  : "text-foreground hover:bg-muted",
              )}
            >
              {toPersianDigits(option)}
            </button>
          );
        })}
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
 * the shared `Input`; the popup offers scrollable hour/minute columns like the
 * native time picker. Emits `HH:MM` with Latin digits for machine-safe storage.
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
          className="border-input bg-background text-foreground focus-visible:border-ring focus-visible:ring-ring/50 data-[popup-open]:border-ring data-[popup-open]:ring-ring/50 flex h-11 w-full items-center gap-2 rounded-2xl border px-3 pe-9 text-base transition-colors outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 md:h-10 md:text-sm"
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
        <PopoverContent align="start" className="w-(--anchor-width) min-w-56">
          <div dir="ltr" className="flex items-start gap-1.5">
            <TimeColumn label="ساعت" options={HOURS} value={hour} onSelect={handleHourChange} />
            <span className="text-muted-foreground mt-7 font-medium" aria-hidden="true">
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
          className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 absolute end-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg transition-colors outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
