import { AlertCircle } from "lucide-react";

import { cn } from "../../lib/utils";

type StateProps = {
  title: string;
  hint?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
};

export function EmptyState({ title, hint, action, icon, className }: StateProps) {
  return (
    <div
      className={cn(
        "bg-card ring-foreground/5 flex flex-col items-center justify-center rounded-2xl border px-6 py-16 text-center shadow-sm ring-1",
        className,
      )}
    >
      {icon ? (
        <div className="bg-muted text-muted-foreground mb-4 rounded-full p-4">{icon}</div>
      ) : null}
      <p className="text-lg font-semibold">{title}</p>
      {hint ? <p className="text-muted-foreground mt-1 max-w-md text-sm">{hint}</p> : null}
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title, hint, action, icon, className }: StateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "bg-card ring-foreground/5 flex flex-col items-center justify-center rounded-2xl border px-6 py-16 text-center shadow-sm ring-1",
        className,
      )}
    >
      <div className="bg-muted text-destructive mb-4 flex size-14 items-center justify-center rounded-full">
        {icon ?? <AlertCircle className="size-7" />}
      </div>
      <p className="text-lg font-semibold">{title}</p>
      {hint ? <p className="text-muted-foreground mt-1 max-w-md text-sm">{hint}</p> : null}
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
