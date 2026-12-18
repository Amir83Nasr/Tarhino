import { Logo } from "@tarhino/ui/layout/logo";

export default function HomePage() {
  return (
    <main className="bg-background text-foreground flex min-h-dvh flex-col">
      <header className="pt-safe flex h-14 items-center px-4">
        <Logo size="sm" />
      </header>
      <div className="pb-safe flex flex-1 items-center justify-center px-4">
        <h1 className="text-2xl font-bold tracking-tight">معلم</h1>
      </div>
    </main>
  );
}
