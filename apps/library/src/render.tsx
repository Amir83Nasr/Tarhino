import { buttonVariants } from "@tarhino/ui/primitives/button";
import { Card, CardContent } from "@tarhino/ui/primitives/card";
import { THEME_BOOTSTRAP_SCRIPT } from "@tarhino/ui/theme";
import { Check, ChevronDown, FolderOpen, Upload, X } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";

const KIND_OPTIONS = [
  { value: "all", label: "همه" },
  { value: "video", label: "ویدیو" },
  { value: "audio", label: "صوتی" },
  { value: "pdf", label: "پی‌دی‌اف" },
  { value: "image", label: "تصویر" },
  { value: "other", label: "سایر" },
] as const;

const TAB_BASE =
  "focus-visible:ring-ring/50 data-[active=true]:bg-card data-[active=true]:text-foreground data-[active=true]:shadow-xs data-[active=false]:text-muted-foreground data-[active=false]:hover:text-foreground inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50 md:h-10";

function LibraryDocument() {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <meta name="theme-color" content="#1b1b21" />
        <meta
          name="description"
          content="کتابخانه معلم طرحینو؛ نگهداری ویدیوها، فایل‌های صوتی، آزمون‌ها و فایل‌های کلاس"
        />
        <title>کتابخانه معلم | طرحینو</title>
        <link rel="stylesheet" href="/styles.css" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground antialiased">
        <div className="relative min-h-dvh overflow-x-clip">
          <div
            aria-hidden="true"
            className="bg-grid-pattern pointer-events-none absolute inset-0"
          />
          <div className="relative mx-auto flex min-h-dvh w-full max-w-4xl flex-col px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 md:pb-8">
            <main className="flex-1">
              <div
                role="tablist"
                aria-label="بخش‌های کتابخانه"
                className="bg-muted mb-5 hidden gap-1 rounded-2xl p-1 md:mb-6 md:grid md:grid-cols-2"
              >
                <button
                  type="button"
                  role="tab"
                  id="tab-files"
                  aria-controls="panel-files"
                  aria-selected="true"
                  data-tab="files"
                  data-active="true"
                  className={TAB_BASE}
                >
                  <FolderOpen className="size-4" aria-hidden="true" />
                  فایل‌های من
                </button>
                <button
                  type="button"
                  role="tab"
                  id="tab-upload"
                  aria-controls="panel-upload"
                  aria-selected="false"
                  data-tab="upload"
                  data-active="false"
                  className={TAB_BASE}
                >
                  <Upload className="size-4" aria-hidden="true" />
                  آپلود
                </button>
              </div>

              <section
                id="panel-upload"
                role="tabpanel"
                aria-labelledby="tab-upload"
                hidden
                className="flex flex-col gap-4"
              >
                <Card className="gap-0 p-0">
                  <CardContent className="p-5 sm:p-6">
                    <form id="upload-form" className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1">
                        <h2 className="text-lg font-bold tracking-tight">آپلود فایل جدید</h2>
                        <p className="text-muted-foreground text-sm leading-6">
                          ویدیو، فایل صوتی (مثل MP3 یا MP4 صوتی)، PDF آزمون، تصویر یا هر فایل کلاسی
                          را انتخاب کن. می‌توانی چند فایل را با هم بارگذاری کنی.
                        </p>
                      </div>

                      <div
                        id="dropzone"
                        className="border-border bg-muted/40 data-[dragging=true]:border-ring data-[dragging=true]:bg-muted flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-4 py-8 text-center transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className="bg-secondary text-secondary-foreground flex size-12 items-center justify-center rounded-2xl"
                        >
                          <Upload className="size-6" />
                        </span>
                        <div className="flex flex-col gap-1">
                          <p className="text-sm font-medium">فایل را این‌جا بکش و رها کن</p>
                          <p className="text-muted-foreground text-xs">
                            یا از دکمه‌ی زیر انتخاب کن
                          </p>
                        </div>
                        <input
                          id="file-input"
                          name="file"
                          type="file"
                          multiple
                          className="hidden"
                        />
                        <button
                          type="button"
                          id="pick-files-button"
                          className={buttonVariants({ variant: "outline", size: "default" })}
                        >
                          <FolderOpen className="size-4" aria-hidden="true" />
                          انتخاب فایل
                        </button>
                      </div>

                      <div id="selected-files" className="hidden flex-col gap-2" />

                      <button
                        type="submit"
                        id="upload-button"
                        hidden
                        className={`${buttonVariants({ size: "default" })} gap-1.5 self-start`}
                      >
                        <Upload className="size-4" aria-hidden="true" />
                        بارگذاری
                      </button>

                      <div
                        id="upload-progress"
                        className="bg-muted hidden h-2 w-full overflow-hidden rounded-full"
                        aria-hidden="true"
                      >
                        <div id="upload-progress-bar" className="bg-primary h-full w-0" />
                      </div>
                      <p
                        id="upload-status"
                        className="text-muted-foreground text-sm"
                        role="status"
                      />
                    </form>
                  </CardContent>
                </Card>
              </section>

              <section
                id="panel-files"
                role="tabpanel"
                aria-labelledby="tab-files"
                className="flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold tracking-tight">فایل‌های من</h2>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      id="summary-count"
                      className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs"
                    />
                    <span
                      id="summary-size"
                      className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    id="search-input"
                    type="search"
                    placeholder="جست‌وجو در نام فایل‌ها…"
                    aria-label="جست‌وجو در فایل‌ها"
                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-2xl border px-3 text-sm transition-colors outline-none focus-visible:ring-3 sm:w-64 md:h-10"
                  />
                  <div id="kind-filter-root" className="relative w-full sm:w-40">
                    <button
                      type="button"
                      id="kind-filter-button"
                      aria-haspopup="listbox"
                      aria-expanded="false"
                      aria-controls="kind-filter-menu"
                      aria-label="فیلتر نوع فایل"
                      className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 flex h-11 w-full items-center justify-between gap-2 rounded-2xl border px-3 text-start text-sm transition-colors outline-none select-none focus-visible:ring-3 md:h-10"
                    >
                      <span id="kind-filter-label" className="min-w-0 flex-1 truncate">
                        همه
                      </span>
                      <ChevronDown
                        className="text-muted-foreground pointer-events-none size-4 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                    <div
                      id="kind-filter-menu"
                      role="listbox"
                      aria-labelledby="kind-filter-button"
                      hidden
                      className="bg-popover text-popover-foreground ring-foreground/10 absolute start-0 top-[calc(100%+0.25rem)] z-50 min-w-full rounded-2xl p-1 shadow-md ring-1"
                    >
                      {KIND_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          role="option"
                          data-value={option.value}
                          data-label={option.label}
                          aria-selected={option.value === "all"}
                          className="hover:bg-accent focus:bg-accent focus:text-accent-foreground relative flex w-full cursor-pointer items-center gap-1.5 rounded-xl py-1.5 ps-2 pe-8 text-start text-sm outline-none select-none"
                        >
                          <span className="min-w-0 flex-1 truncate">{option.label}</span>
                          <span
                            data-check
                            hidden={option.value !== "all"}
                            className="pointer-events-none absolute end-2 flex size-4 items-center justify-center"
                          >
                            <Check className="size-4" aria-hidden="true" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div
                  id="file-list"
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                  aria-live="polite"
                >
                  <p className="text-muted-foreground col-span-full text-sm">در حال بارگذاری…</p>
                </div>
              </section>
            </main>
          </div>

          <nav
            aria-label="ناوبری اصلی"
            className="bg-popover/95 text-popover-foreground fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md md:hidden"
          >
            <div className="mx-auto grid max-w-md grid-cols-2 gap-1 px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]">
              <button
                type="button"
                data-tab="files"
                data-active="true"
                aria-current="page"
                className="focus-visible:ring-ring/50 data-[active=true]:bg-muted data-[active=true]:text-foreground text-muted-foreground hover:text-foreground flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2"
              >
                <FolderOpen className="size-5" aria-hidden="true" />
                فایل‌های من
              </button>
              <button
                type="button"
                data-tab="upload"
                data-active="false"
                className="focus-visible:ring-ring/50 data-[active=true]:bg-muted data-[active=true]:text-foreground text-muted-foreground hover:text-foreground flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2"
              >
                <Upload className="size-5" aria-hidden="true" />
                آپلود
              </button>
            </div>
          </nav>
        </div>

        <div id="preview-backdrop" className="fixed inset-0 z-60 hidden bg-black/70" />
        <div
          id="preview-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-title"
          tabIndex={-1}
          className="bg-background text-foreground border-border fixed inset-0 z-70 hidden flex-col outline-none sm:inset-3 sm:mx-auto sm:max-w-5xl sm:rounded-3xl sm:border"
        >
          <div className="border-border flex shrink-0 items-center justify-between gap-3 border-b px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 sm:pt-3">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <h2 id="preview-title" dir="auto" className="truncate text-sm font-bold" />
              <p id="preview-meta" className="text-muted-foreground truncate text-xs" />
            </div>
            <button
              type="button"
              id="preview-close"
              aria-label="بستن پیش‌نمایش"
              className={buttonVariants({
                variant: "ghost",
                size: "icon",
                className: "size-11 shrink-0 sm:size-9",
              })}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div
            id="preview-body"
            className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-black"
          />
          <div
            id="preview-footer"
            className="border-border hidden shrink-0 items-center justify-between gap-3 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-3"
          >
            <a
              id="preview-newtab"
              href="#"
              target="_blank"
              rel="noopener"
              className={buttonVariants({ variant: "outline", size: "default" })}
            >
              باز کردن در زبانه‌ی جدید
            </a>
          </div>
        </div>

        <div
          id="sheet-backdrop"
          className="fixed inset-0 z-50 hidden bg-black/10 opacity-0 backdrop-blur-xs transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] select-none data-open:opacity-100 supports-backdrop-filter:backdrop-blur-xs"
        />
        <div
          id="file-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheet-title"
          tabIndex={-1}
          className="bg-popover text-popover-foreground fixed inset-x-0 bottom-0 z-50 hidden max-h-[calc(100dvh-6rem)] w-full translate-y-[calc(100%+2px)] flex-col rounded-t-4xl border-t text-sm transition-[translate,transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none select-none data-open:translate-y-0"
        >
          <div
            id="sheet-handle"
            aria-hidden="true"
            className="group/drawer-handle relative z-10 mb-2 flex h-4 w-full shrink-0 cursor-grab touch-none items-end justify-center active:cursor-grabbing"
          >
            <span className="bg-muted block h-1.5 w-25 shrink-0 rounded-full" />
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain rounded-[inherit] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] select-text">
            <div
              id="sheet-header"
              className="bg-card text-card-foreground ring-foreground/10 flex shrink-0 touch-none flex-col items-center gap-2 rounded-2xl border p-4 text-center ring-1"
            >
              <h2 id="sheet-title" dir="auto" className="w-full truncate text-base font-bold" />
              <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-2 text-xs">
                <span
                  id="sheet-kind"
                  className="bg-secondary text-secondary-foreground rounded-md px-2 py-0.5"
                />
                <span id="sheet-size" />
                <span id="sheet-date" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                id="sheet-open"
                className={buttonVariants({ size: "default", className: "w-full" })}
              >
                باز کردن فایل
              </button>
              <p id="sheet-no-preview" className="text-muted-foreground hidden text-xs leading-6">
                پیش‌نمایش این نوع فایل در مرورگر ممکن نیست؛ برای مشاهده آن را دانلود کن.
              </p>
              <a
                id="sheet-download"
                href="#"
                className={buttonVariants({ size: "default", className: "w-full" })}
              >
                دانلود
              </a>
              <button
                type="button"
                id="sheet-rename"
                className={buttonVariants({
                  variant: "outline",
                  size: "default",
                  className: "w-full",
                })}
              >
                تغییر نام
              </button>
              <button
                type="button"
                id="sheet-delete"
                className={buttonVariants({
                  variant: "destructive",
                  size: "default",
                  className: "w-full",
                })}
              >
                حذف
              </button>
            </div>
          </div>
        </div>

        <script src="/app.js" defer />
      </body>
    </html>
  );
}

export function renderLibraryIndex(): string {
  return `<!doctype html>${renderToStaticMarkup(<LibraryDocument />)}`;
}
