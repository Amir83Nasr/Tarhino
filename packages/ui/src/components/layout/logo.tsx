import { cn } from "../../lib/utils";

type LogoProps = {
  /** Optional secondary line shown under the brand name. */
  subtitle?: string;
  /** Render as a link when provided; otherwise a plain inline block. */
  href?: string;
  size?: "sm" | "md";
  className?: string;
};

/** Shared Tarhino brand lockup (square-grid mark + wordmark). */
export function Logo({ subtitle, href, size = "md", className }: LogoProps) {
  const content = (
    <span className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "bg-primary text-primary-foreground ring-foreground/10 flex shrink-0 items-center justify-center rounded-2xl font-black shadow-sm ring-1",
          size === "sm" ? "size-8 text-sm" : "size-10 text-lg",
        )}
      >
        ط
      </span>
      <span className="sidebar-collapse-label flex min-w-0 flex-col gap-0.5 text-start">
        <span className="text-[15px] leading-5 font-extrabold tracking-tight">طرحینو</span>
        {subtitle ? (
          <span className="text-muted-foreground text-[11px] leading-4">{subtitle}</span>
        ) : null}
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <a
      href={href}
      aria-label={subtitle ? `طرحینو — ${subtitle}` : "طرحینو"}
      className="focus-visible:ring-ring/50 inline-flex rounded-2xl focus-visible:ring-3 focus-visible:outline-none"
    >
      {content}
    </a>
  );
}
