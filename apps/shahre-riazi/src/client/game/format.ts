// ── FORMAT ─────────────────────────────────────────────────

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function fa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function pad2(n: number): string {
  return (n < 10 ? "0" : "") + n;
}

export function timeFa(h: number, m: number): string {
  return `${fa(h)}:${fa(pad2(m))}`;
}
