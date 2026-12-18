export const TAB_PARAM = "tab";

export function parseTab<T extends string>(
  tabs: readonly T[],
  value: string | string[] | null | undefined,
  fallback: T,
): T {
  return typeof value === "string" && (tabs as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

export function tabUrl(currentHref: string, tab: string, fallback: string): string {
  const url = new URL(currentHref);
  if (tab === fallback) url.searchParams.delete(TAB_PARAM);
  else url.searchParams.set(TAB_PARAM, tab);
  return `${url.pathname}${url.search}${url.hash}`;
}
