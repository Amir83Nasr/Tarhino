import { cn } from "@tarhino/ui/lib/utils";
import { Badge } from "@tarhino/ui/primitives/badge";
import { buttonVariants } from "@tarhino/ui/primitives/button";
import { Card, CardContent } from "@tarhino/ui/primitives/card";
import {
  ArrowLeft,
  CalendarDays,
  Gamepad2,
  GraduationCap,
  Library,
  Lock,
  type LucideIcon,
} from "lucide-react";

import type { HubProject } from "./projects";

const ICONS: Record<HubProject["icon"], LucideIcon> = {
  teacher: GraduationCap,
  planner: CalendarDays,
  game: Gamepad2,
  library: Library,
};

function ProjectCard({ project }: { project: HubProject }) {
  const Icon = ICONS[project.icon];
  const content = (
    <Card
      className={cn(
        "h-full gap-0 p-0 transition-[border-color,box-shadow,translate] duration-150",
        !project.disabled &&
          "group-hover:-translate-y-0.5 group-hover:shadow-md group-active:translate-y-0 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",
      )}
    >
      <CardContent className="flex gap-4 p-5 sm:p-6">
        <span
          aria-hidden="true"
          className={cn(
            "border-border bg-secondary text-secondary-foreground flex size-12 shrink-0 items-center justify-center rounded-2xl border",
            project.disabled && "opacity-60",
          )}
        >
          <Icon className="size-6" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col items-start">
          <span className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{project.badge}</Badge>
            {project.disabled && (
              <Badge variant="outline" className="text-muted-foreground gap-1">
                <Lock className="size-3" aria-hidden="true" />
                غیرفعال
              </Badge>
            )}
          </span>
          <span
            className={cn(
              "text-card-foreground mt-2 text-lg font-bold tracking-tight",
              project.disabled && "text-muted-foreground",
            )}
          >
            {project.title}
          </span>
          <span className="text-muted-foreground mt-1 text-sm leading-6">
            {project.description}
          </span>
          {project.disabled && project.disabledReason && (
            <span className="border-border bg-muted/50 text-muted-foreground mt-3 rounded-xl border px-3 py-2 text-xs leading-5">
              {project.disabledReason}
            </span>
          )}
          <span
            className={cn(
              buttonVariants({
                size: "default",
                variant: project.disabled ? "outline" : "default",
              }),
              "mt-4 gap-1.5",
              project.disabled && "pointer-events-none opacity-60",
            )}
          >
            {project.disabled ? "موقتاً غیرفعال" : project.cta}
            {!project.disabled && <ArrowLeft className="size-4" aria-hidden="true" />}
          </span>
        </span>
      </CardContent>
    </Card>
  );

  if (project.disabled) {
    return (
      <div
        data-project={project.id}
        aria-disabled="true"
        className="cursor-not-allowed select-none"
      >
        {content}
      </div>
    );
  }

  return (
    <a
      href={project.href}
      data-project={project.id}
      className="group focus-visible:ring-ring/50 block rounded-2xl outline-none focus-visible:ring-3"
    >
      {content}
    </a>
  );
}

export function HubContent({ projects }: { projects: HubProject[] }) {
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div aria-hidden="true" className="bg-grid-pattern pointer-events-none absolute inset-0" />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6">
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
  );
}
