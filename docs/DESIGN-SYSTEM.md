# Design System & Mobile-First UI

> Back to [Documentation Index](./README.md) | [AGENTS.md](../AGENTS.md)

The Tarhino design system follows the **Chaharsooq** admin-panel design language and is Persian, RTL-first, and mobile-first. It lives in the shared **`@tarhino/ui`** package (`packages/ui`) so every app — currently `apps/teacher-panel` and `apps/hub`, and any future project — consumes the same fonts, tokens, theme, logo, and components.

## Package Layout (`packages/ui`)

- `fonts/iran-yekan-x/` — shared woff2 files.
- `src/styles/globals.css` (+ `fonts.css`) — tokens, base styles, mobile rules, `@source` scanning for Tailwind.
- `src/components/primitives/`, `layout/`, `feedback/`, `persian/` — UI components (`Logo`, `PageHeader`, etc.).
- `src/components/theme/` — dark-only `ThemeProvider` and framework-agnostic `THEME_BOOTSTRAP_SCRIPT`.
- `src/lib/`, `src/hooks/` — Persian formatting helpers and hooks.

`apps/teacher-panel` imports `@tarhino/ui/globals.css` (Tailwind compiles it via PostCSS) and loads fonts via `next/font/local`. Bun-rendered apps like `apps/hub` serve `@tarhino/ui/compiled.css` (built by `bun run build:css` in `packages/ui`) and the shared `/fonts/*` files.

## Typography & RTL

- **UI font:** **IRANYekanX** (`packages/ui/fonts/iran-yekan-x/IRANYekanX-{Light,Regular,Medium,DemiBold,Bold,ExtraBold}.woff2`, weights `300`–`800`). Next.js loads it via `next/font/local` in `apps/teacher-panel/src/app/fonts.ts` (`--font-sans`); other apps use the shared `@font-face` rules under the internal family name `Tarhino Sans` served from `/fonts/*`. The shared family name is deliberately distinct from next/font's `iranYekanX` because CSS font-family matching is case-insensitive and the two @font-face sets would otherwise collide and fetch `/fonts/*` in Next apps. Root documents use `lang="fa" dir="rtl"`.
- Do not substitute another Persian font while IRANYekanX is available.
- Design for RTL, not just text alignment: use logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `border-s/e`) and avoid LTR hacks. Check drawers, dialogs, dropdowns, navigation, icons, and tables in RTL.
- Persian copy must use ZWNJ (`U+200C`) for suffixes (`قیمت‌گذاری`, `لینک‌ها`) and Persian letters `ی`/`ک`; never add a standalone hamza (`U+0654`) to words like `محاسبه` or `مشاهده`. Never put a hamza on `ه` (`U+0654` after `ه`, e.g. `کارنامهٔ`); write `ه‌ی` instead (`کارنامه‌ی`, `برنامه‌ی`, `درباره‌ی`).

## Icons

- **Icon pack:** `lucide-react` only (`<Icon className="size-4" aria-hidden="true" />`). Inline SVGs are used only for the IRANYekanX Toman ligature glyph.

## Design Tokens

All tokens live in `packages/ui/src/styles/globals.css` (`@theme inline` + `:root` / `.dark`), using neutral OKLCH values with stepped elevation in dark mode (`--sidebar` < `--background` < `--card` < `--popover`).

| Token                             | Light               | Dark                     | Usage                                 |
| --------------------------------- | ------------------- | ------------------------ | ------------------------------------- |
| `--background`                    | `oklch(1 0 0)`      | `oklch(0.225 0.012 285)` | Page / sidebar inset canvas           |
| `--card` / `--popover`            | `oklch(1 0 0)`      | `0.265` / `0.325`        | Cards, popovers, dialogs, sheets      |
| `--sidebar`                       | `oklch(0.985 0 0)`  | `oklch(0.18 0.01 285)`   | Navigation gutter & panel             |
| `--muted` / `--accent`            | `oklch(0.97 0 0)`   | `0.28` / `0.345`         | Subtle surfaces & interactive states  |
| `--primary`                       | `oklch(0.205 0 0)`  | `oklch(0.922 0 0)`       | Primary CTAs (inverts in dark mode)   |
| `--destructive` / `--success`     | red / teal          | lighter red / green      | Status feedback                       |
| `--border` / `--input` / `--ring` | neutral gray        | `white / 14–20%`         | Hairline borders, inputs, focus rings |
| `--chart-1…10`                    | 10 categorical hues | corresponding light hues | Charts/data viz                       |

Radii scale from `--radius: 0.625rem`: `sm`–`4xl` (`calc` multiples), default controls use `rounded-2xl`, badges/drawers `rounded-4xl` / `rounded-t-4xl`.

## Components (`packages/ui/src/components`)

Built with **`shadcn/ui` (`base-vega` style) + `@base-ui/react`** primitives (not Radix). Add new official shadcn components via `bunx shadcn add <component>` from `apps/teacher-panel` (aliases point at `@tarhino/ui/primitives`); keep the `base-vega` style and the existing tokens.

- Primitives: `button`, `input`, `textarea`, `badge`, `card`, `separator`, `scroll-area`, `skeleton`, `spinner`, `tooltip`, `dialog`, `sheet`, `drawer`, `responsive-dialog`, `sidebar`, `sonner`.
- Layout: `Logo` (shared brand mark + wordmark), `PageHeader` (centered title on mobile, start-aligned row on desktop).
- Feedback: `EmptyState`, `ErrorState`.
- Layout patterns: `Sidebar` collapses offcanvas on desktop (`≤220ms`, transform-only) and renders as a ChatGPT-style `Sheet` drawer on mobile (`md` breakpoint); `ResponsiveDialog` is a centered dialog on desktop and a swipeable bottom `Drawer` on mobile.
- Popups/overlays always use the shared primitives, never per-feature overrides.

## Persian Formatting (`packages/ui/src/lib` + `packages/ui/src/components/persian`)

Machine values stay plain (numbers, UTC dates); all display formatting is UI-only:

- **Digits:** Persian `۰–۹` with `٬` (U+066C) thousands separator via `formatPersianNumber` / `<PersianNumber />`.
- **Currency:** `<Price value={…} />`, and `<TomanGlyph />` for the standalone unit. The visible Toman word must render `تومانءء` (trailing hamzas) to trigger IRANYekanX's `tomaan` ligature; screen-reader text stays plain `تومان`.
- **Dates:** Jalali with `٫` (U+066B) separators via `formatPersianDate` / `<PersianDate />`.
- Never write digit conversion, date formatting, or raw `تومان` glyph strings in feature files.

## Mobile-First Rules

1. Root layout uses `100dvh` (`min-h-dvh`), `viewportFit: "cover"`, and `interactiveWidget: "resizes-content"`.
2. Safe-area utilities (`pt-safe`, `pb-safe`) protect headers, bottom sheets, and sticky composers.
3. Global touch-target rule (`globals.css`, `< md`): buttons/links get `min-height: 44px`, icon-only buttons also `min-width: 44px`, and inputs/selects `min-height: 44px`. Primary buttons are `h-11` on mobile and `h-8` on `md+`; icon buttons `size-9` (expanded to 44px on mobile).
4. Inputs use `text-base` (`16px`) on mobile to prevent browser auto-zoom.
5. Mobile headers are app-like: titles live in `PageHeader`; navigation uses a bottom sheet or `Sheet` drawer; sticky bars start below the `56px` mobile header zone.
6. Motion: animate only `transform`/`opacity`/specific properties (no `transition-all`, no `background-attachment: fixed`), keep sidebar motion `≤220ms`, and respect `prefers-reduced-motion`.
7. Theme: apps are **always dark** (`.dark` class, dark `theme-color` meta) with no theme toggle. `ThemeProvider` pins `next-themes` to `dark` (`defaultTheme="dark"`, `forcedTheme="dark"`), and non-Next apps use `THEME_BOOTSTRAP_SCRIPT` to apply `.dark` before first paint.
8. Phone-shaped shell (`apps/web/src/app/app-frame.css`): `apps/web` renders entirely inside `.app-frame` (`data-app-frame`), a centered `390×844` rounded phone screen on a blank transparent canvas — no background or content exists outside it. The frame has `container-type: inline-size` and acts as the containing block for fixed overlays, so the bottom tab bar, sheets, and toasts stay pinned inside it; an inner `.app-screen` (`data-app-screen`) is the scroll container. Tailwind responsive variants (`sm`/`md`/`lg`/`xl`/`2xl`/`max-md`) are remapped to container queries in `@tarhino/ui/globals.css`, so desktop windows get the mobile layout. Overlays portal into `[data-app-frame]` via `getPortalContainer()` and `useIsMobile()` measures the frame width instead of the viewport. At `≤480px` (real phones) the frame fills the screen with no chrome; printing and the standalone game are unaffected.
