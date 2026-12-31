// ── CONFETTI ───────────────────────────────────────────────

const DEFAULT_SYMBOLS = ["⭐", "✨", "🌈", "💜", "🎉", "🟡"];

export function burstConfetti(symbols: string[] = DEFAULT_SYMBOLS): void {
  for (let i = 0; i < 24; i++) {
    const el = document.createElement("div");
    el.className = "confetti";
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)] ?? "⭐";
    el.style.left = Math.floor(Math.random() * 101) + "vw";
    el.style.animationDelay = Math.random() * 0.5 + "s";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2700);
  }
}

export function clearConfetti(): void {
  document.querySelectorAll(".confetti").forEach((el) => el.remove());
}
