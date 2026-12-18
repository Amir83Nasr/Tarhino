import { cn } from "@tarhino/ui/lib/utils";
import { Badge } from "@tarhino/ui/primitives/badge";
import { buttonVariants } from "@tarhino/ui/primitives/button";
import { Card, CardContent } from "@tarhino/ui/primitives/card";
import { THEME_BOOTSTRAP_SCRIPT } from "@tarhino/ui/theme";
import {
  ArrowLeft,
  CalendarDays,
  Gamepad2,
  GraduationCap,
  Library,
  type LucideIcon,
} from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";

import type { HubProject } from "./projects";

const ICONS: Record<HubProject["icon"], LucideIcon> = {
  teacher: GraduationCap,
  planner: CalendarDays,
  game: Gamepad2,
  library: Library,
};

function ProjectCard({ project }: { project: HubProject }) {
  const Icon = ICONS[project.icon];

  return (
    <a
      href={project.href}
      data-project={project.id}
      className="group focus-visible:ring-ring/50 block rounded-2xl outline-none focus-visible:ring-3"
    >
      <Card className="h-full gap-0 p-0 transition-[border-color,box-shadow,translate] duration-150 group-hover:-translate-y-0.5 group-hover:shadow-md group-active:translate-y-0 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        <CardContent className="flex gap-4 p-5 sm:p-6">
          <span
            aria-hidden="true"
            className="border-border bg-secondary text-secondary-foreground flex size-12 shrink-0 items-center justify-center rounded-2xl border"
          >
            <Icon className="size-6" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col items-start">
            <Badge variant="secondary">{project.badge}</Badge>
            <span className="text-card-foreground mt-2 text-lg font-bold tracking-tight">
              {project.title}
            </span>
            <span className="text-muted-foreground mt-1 text-sm leading-6">
              {project.description}
            </span>
            <span className={cn(buttonVariants({ size: "default" }), "mt-4 gap-1.5")}>
              {project.cta}
              <ArrowLeft className="size-4" aria-hidden="true" />
            </span>
          </span>
        </CardContent>
      </Card>
    </a>
  );
}

function HubDocument({ projects }: { projects: HubProject[] }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <meta name="theme-color" content="#1b1b21" />
        <meta name="application-name" content="Tarhino" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Tarhino" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="description" content="هاب پروژه‌های طرحینو" />
        <title>طرحینو</title>
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16.png" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <link rel="stylesheet" href="/styles.css" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground antialiased">
        <div className="relative min-h-dvh overflow-x-clip">
          <div aria-hidden="true" className="bg-grid-pattern" />
          <div className="relative mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6">
            <main className="flex-1">
              <section
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"
                aria-label="پروژه‌ها"
              >
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </section>
            </main>
          </div>
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: `if ("serviceWorker" in navigator) { window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {}); }); }`,
          }}
        />
      </body>
    </html>
  );
}

export function renderIndex(projects: HubProject[]): string {
  return `<!doctype html>${renderToStaticMarkup(<HubDocument projects={projects} />)}`;
}
